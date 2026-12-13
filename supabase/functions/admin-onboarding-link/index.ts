import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function respond(status: number, body: Record<string, unknown>) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

Deno.serve(async (request: Request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (request.method !== "POST") return respond(405, { error: "method_not_allowed" });

  const authorization = request.headers.get("authorization") || "";
  const tokenMatch = authorization.match(/^Bearer\s+(.+)$/i);
  if (!tokenMatch) return respond(401, { error: "authentication_required" });

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const siteUrl = Deno.env.get("SITE_URL");
  if (!supabaseUrl || !anonKey || !serviceRoleKey || !siteUrl) {
    return respond(500, { error: "server_configuration_missing" });
  }

  let leadId: string;
  try {
    const body = await request.json();
    leadId = typeof body.lead_id === "string" ? body.lead_id : "";
  } catch {
    return respond(400, { error: "invalid_request" });
  }
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(leadId)) {
    return respond(400, { error: "invalid_lead_id" });
  }

  const caller = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: authorization } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: userResult, error: userError } = await caller.auth.getUser(tokenMatch[1]);
  if (userError || !userResult.user) return respond(401, { error: "invalid_session" });
  const { data: adminRow, error: adminError } = await caller
    .from("admins")
    .select("user_id")
    .eq("user_id", userResult.user.id)
    .maybeSingle();
  if (adminError) return respond(500, { error: "admin_check_failed" });
  if (!adminRow) return respond(403, { error: "admin_required" });

  const admin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: lead, error: leadError } = await admin
    .from("submissions")
    .select("id, form_type, status, email, name, country, data")
    .eq("id", leadId)
    .maybeSingle();
  if (leadError) return respond(500, { error: "lead_lookup_failed" });
  if (!lead || lead.form_type !== "eligibility" || lead.status !== "approved") {
    return respond(409, { error: "lead_must_be_approved" });
  }
  if (typeof lead.email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(lead.email)) {
    return respond(422, { error: "lead_email_invalid" });
  }

  let redirectTo: string;
  try {
    const configuredSite = new URL(siteUrl);
    if (configuredSite.protocol !== "https:" && configuredSite.hostname !== "localhost") {
      return respond(500, { error: "invalid_site_url" });
    }
    redirectTo = new URL("/onboarding/index.html", configuredSite).toString();
  } catch {
    return respond(500, { error: "invalid_site_url" });
  }

  const { data: existing, error: existingError } = await admin
    .from("onboarding_applications")
    .select("user_id")
    .eq("lead_id", leadId)
    .maybeSingle();
  if (existingError) return respond(500, { error: "onboarding_lookup_failed" });

  let userId = existing && existing.user_id;
  let createdUserId: string | null = null;
  if (!userId) {
    const leadData = lead.data && typeof lead.data === "object" ? lead.data : {};
    const fullName = typeof lead.name === "string" ? lead.name.slice(0, 100) : "";
    const firstName = fullName.split(/\s+/)[0] || "";
    const { data: created, error: createError } = await admin.auth.admin.createUser({
      email: lead.email,
      email_confirm: true,
      user_metadata: {
        first_name: firstName,
        country: typeof lead.country === "string" ? lead.country : null,
        onboarding_submission_id: lead.id,
      },
    });
    if (createError || !created.user) {
      return respond(createError && /already|registered/i.test(createError.message) ? 409 : 500, {
        error: createError && /already|registered/i.test(createError.message)
          ? "account_exists_not_linked"
          : "account_creation_failed",
      });
    }

    userId = created.user.id;
    createdUserId = userId;
    const profile = {
      full_name: fullName,
      email: lead.email,
      country: typeof lead.country === "string" ? lead.country : "",
      age_range: typeof leadData.age_range === "string" ? leadData.age_range : "",
      retirement_stage: typeof leadData.retirement_stage === "string" ? leadData.retirement_stage : "",
      starting_amount: typeof leadData.starting_amount === "string" ? leadData.starting_amount : "",
      portfolio: typeof leadData.portfolio === "string" ? leadData.portfolio : "",
      notes: "",
    };
    const { error: insertError } = await admin.from("onboarding_applications").insert({
      lead_id: leadId,
      user_id: userId,
      profile,
    });
    if (insertError) {
      await admin.auth.admin.deleteUser(userId);
      return respond(500, { error: "onboarding_setup_failed" });
    }
  }

  let actionLink: string | null = null;
  try {
    const result = await admin.auth.admin.generateLink({
      type: "recovery",
      email: lead.email,
      options: { redirectTo },
    });
    if (result.error) {
      console.error("admin-onboarding-link: Supabase Auth link generation failed", {
        code: result.error.code || "unknown",
        status: result.error.status || 0,
      });
    } else {
      actionLink = result.data?.properties?.action_link || null;
    }
  } catch {
    console.error("admin-onboarding-link: Supabase Auth link generation request failed");
  }
  if (!actionLink) {
    if (createdUserId) {
      await admin.from("onboarding_applications").delete().eq("lead_id", leadId);
      await admin.auth.admin.deleteUser(createdUserId);
    }
    return respond(500, { error: "secure_link_generation_failed" });
  }

  return respond(200, { setup_url: actionLink });
});
