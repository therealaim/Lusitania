/* =====================================================================
   LUSITÂNIA — CENTRAL CONFIGURATION
   Edit this one file to change brand, fees, portfolios, FAQ, backend URL,
   analytics, countries, footer links and site messages.
   Supabase connection values are in supabase-config.js (the only values you must fill in).
   ===================================================================== */
window.LUSITANIA_CONFIG = {

  /* ---------- Brand & organisation ---------- */
  brand: {
    name: "LUSITÂNIA",
    short: "Lusitânia",
    tagline: "Global Retirement & Investment",
    description:
      "A private, retirement-focused investment organization headquartered in Ontario, Canada, designed to serve an international audience where eligibility rules permit.",
    logos: { icon: "assets/img/logo-icon.webp", full: "assets/img/logo-full.webp" }
  },
  email: { adminAddress: "info.lusitania@proton.me" },

  hq: { display: "Ontario, Canada", region: "Ontario", country: "Canada" },   // no street address is shown

  /* Brand colours (applied as CSS variables at load) */
  colors: {
    forest: "#0F3D2E", forestDeep: "#0A2B20", emerald: "#1F7A5A",
    gold: "#C9A24B", champagne: "#E6D3A3", ivory: "#FAF6EC", cream: "#F3EDDC",
    ink: "#1B2A24", muted: "#55655D"
  },

  /* ---------- Defaults: country & currency ---------- */
  defaults: { country: "US", currency: "USD" },

  /* ---------- Backend: Supabase (connection values live in assets/js/supabase-config.js) ---------- */
  backend: {
    minFillSeconds: 3,               // anti-spam: submissions faster than this are rejected
    duplicateWindowSeconds: 90       // identical submissions inside this window are not re-sent
  },

  /* ---------- Live currency conversion ---------- */
  currency: {
    api: "https://open.er-api.com/v6/latest/USD",   // free, no key; USD base
    cacheHours: 12,
    timeoutMs: 8000,
    // Built-in APPROXIMATE reference rates (USD base). Used ONLY if the live API and the cache
    // are both unavailable. The site labels them clearly as "not live". Update occasionally.
    fallbackAsOf: "approximate reference values — not live",
    fallbackRates: {
      USD: 1, CAD: 1.40, EUR: 0.92, GBP: 0.79, AUD: 1.52, NZD: 1.65, CHF: 0.88, JPY: 150, CNY: 7.2,
      HKD: 7.8, SGD: 1.34, INR: 83.5, MXN: 17.5, BRL: 5.1, ZAR: 18.5, NGN: 1500, KES: 130, GHS: 15,
      AED: 3.67, SAR: 3.75, QAR: 3.64, KWD: 0.31, ILS: 3.7, TRY: 32, SEK: 10.6, NOK: 10.8, DKK: 6.9,
      PLN: 4.0, CZK: 23, HUF: 360, RON: 4.6, KRW: 1350, THB: 36, MYR: 4.7, IDR: 15800, PHP: 57,
      VND: 25000, EGP: 48, MAD: 10, COP: 3900, CLP: 950, ARS: 900, PEN: 3.75
    }
  },

  /* ---------- Analytics (Cloudflare Web Analytics) ---------- */
  analytics: {
    // Paste the token from Cloudflare dashboard → Analytics & Logs → Web Analytics → your site → "JS snippet" (data-cf-beacon token).
    // Leave empty to disable the beacon completely.
    cloudflareToken: "",
    beaconSrc: "https://static.cloudflareinsights.com/beacon.min.js",
    // First-party, anonymous action events (page views, portfolio views, calculator use, button clicks) are stored in
    // your Supabase "site_events" table. No cookies, no fingerprinting, no personal data. Skipped when the visitor's
    // browser sends Do Not Track / Global Privacy Control.
    events: { enabled: true, respectDoNotTrack: true },
    // Campaign / source parameters captured (first touch, per browser tab session) and attached to forms
    // the visitor chooses to submit, and to action events. Example links:
    //   https://yoursite.com/?utm_source=facebook&utm_medium=social&utm_campaign=launch
    //   https://yoursite.com/?src=whatsapp
    campaignParams: ["utm_source", "utm_medium", "utm_campaign", "utm_content", "src"],
    knownSources: ["facebook", "whatsapp", "youtube", "reddit", "telegram", "x", "linkedin", "instagram", "email"]
  },

  /* ---------- Feature toggles ---------- */
  features: { liveCurrency: true, countrySelector: true, assistant: true, geolocationButton: true, revealAnimations: true },

  /* ---------- Site messages ---------- */
  messages: {
    submitting: "Sending your request…",
    success: "Thank you — your request has been received. Our team will follow up using the email address you provided.",
    unavailable: "Online submission is temporarily unavailable, so your information was not sent. Please try again shortly.",
    error: "We could not send your request just now, so it was not received. Please check your connection and try again in a few minutes.",
    rateLimited: "You have sent several requests in a short time. Please wait a few minutes before trying again.",
    duplicate: "This exact request was already sent a moment ago, so we did not send it again.",
    spam: "Please take a moment to complete the form and try again.",
    invalid: "Please correct the highlighted fields.",
    currencyNote: "Currency conversion is for information only. It does not mean investments, transfers or deposits can be made in this currency.",
    calcDisclaimer: "Illustrative estimates only. Actual investment performance is not guaranteed. This calculator does not constitute financial advice.",
    riskShort: "Investing involves risk, including the possible loss of principal. Values can rise or fall, and past performance does not guarantee future results."
  },

  /* ---------- Crypto education ---------- */
  crypto: {
    navLabel: "Crypto",
    footerLabel: "Crypto",
    cardTitle: "Crypto Investing & Guidance",
    cardBody: "Learn about crypto investing risks, independent platforms, and ways to protect yourself.",
    exploreLabel: "Explore Crypto",
    image: "assets/img/crypto-education.webp",
    pageTitle: "Crypto Guidance",
    pageDescription: "Plain-language information about crypto risks and ways to protect yourself.",
    intro: "Crypto assets can change in value quickly and may be difficult to recover if something goes wrong.",
    highRisk: "Crypto is high risk. You could lose all the money you put into it.",
    investmentTitle: "Considering crypto as an investment?",
    investmentIntro: "Crypto services and investment products differ. Lusitânia does not currently offer crypto investments, accounts, trading, custody, payments, or transfers.",
    investmentItems: [
      { title: "Understand the product", body: "Find out what asset or service you would actually receive, how it is held, what it costs, and what protections apply. A payment feature is not the same as an investment." },
      { title: "Check providers independently", body: "Grey and Binance are independent third-party examples, not Lusitânia products or partners, and are not recommendations. Check current services, local availability, and applicable protections directly with each provider." },
      { title: "Plan for a total loss", body: "Do not invest money you cannot afford to lose. Crypto prices can fall sharply, and you may not be able to recover funds or access an account." }
    ],
    investmentDisclaimer: "This information is educational, not an offer, recommendation, or financial advice. Lusitânia does not facilitate crypto transactions.",
    riskItems: [
      { title: "Scams", body: "Scammers may promise quick profits, impersonate people you trust, or pressure you to act fast. Pause and verify independently before sharing information or money." },
      { title: "Fake platforms", body: "A website or app can look real and still be fraudulent. Check the service through trusted, independent sources; an attractive website is not proof that it is legitimate." },
      { title: "Wrong-address transfers", body: "Crypto transfers can be difficult or impossible to reverse. A mistake in the destination details can mean the funds do not reach the intended person." },
      { title: "Lost access", body: "If you lose access to a wallet or account, recovery may not be possible. Never share passwords, private keys, or recovery phrases with anyone." },
      { title: "Sharp price swings", body: "Prices can rise or fall sharply in a short time. You may not be able to sell when you want, or at the price you expect." }
    ],
    imageNote: "Education only. This page does not offer crypto trading or custody.",
    formTitle: "Ask for crypto guidance",
    formIntro: "Tell us what you would like to understand. Do not include passwords, wallet keys, recovery phrases, or payment details.",
    nameLabel: "Name",
    emailLabel: "Email address",
    countryLabel: "Country",
    countryPlaceholder: "Select your country",
    questionLabel: "What would you like to learn about?",
    questionPlaceholder: "Select",
    questionOptions: [
      { value: "scams", label: "Recognising scams" },
      { value: "platforms", label: "Checking platforms" },
      { value: "transfers", label: "Transfer risks" },
      { value: "access", label: "Protecting account access" },
      { value: "volatility", label: "Price changes and volatility" },
      { value: "general", label: "General questions" }
    ],
    submitLabel: "Request guidance",
    messages: {
      invalid: "Please check the highlighted fields.",
      required: "This field is required.",
      invalidEmail: "Please enter a valid email address.",
      tooLong: "This field is too long.",
      tooFast: "Please take a moment to review the form before sending.",
      spam: "We could not accept this request. Please check the form and try again.",
      duplicate: "A similar request was submitted recently. Please wait before trying again.",
      rateLimited: "Too many requests were submitted recently. Please try again later.",
      unavailable: "The form is temporarily unavailable. Your request was not sent.",
      success: "Thank you. Your request has been received.",
      error: "We could not submit your request. Please try again later."
    }
  },

  /* ---------- Loan inquiry ---------- */
  loans: {
    navLabel: "Loans",
    cardTitle: "Loan Options",
    cardBody: "Register interest in loan options; this is not a credit application.",
    exploreLabel: "Explore Loan Options",
    pageTitle: "Loan Options Inquiry",
    pageDescription: "Register general interest in loan options with Lusitânia.",
    intro: "Tell us what kind of loan options you are interested in. Do not include sensitive financial or identity details.",
    notice: "Lusitânia is not a bank or lender and does not currently offer, arrange, or approve loans. This is a general interest inquiry, not a credit application, quote, or promise of service.",
    formTitle: "Register your interest",
    formIntro: "Share only the general details below. If a suitable service becomes available, we may contact you using the email address provided.",
    nameLabel: "Full name",
    emailLabel: "Email address",
    countryLabel: "Country of residence",
    loanTypeLabel: "Type of loan options",
    loanTypeOptions: ["Personal", "Home or mortgage", "Auto", "Education", "Small business", "Debt consolidation", "Other"],
    purposeLabel: "Main purpose",
    purposeOptions: ["Purchase", "Refinance", "Consolidate debt", "Education", "Business costs", "Personal expenses", "Other"],
    amountLabel: "Approximate amount range (optional, USD)",
    amountOptions: ["Prefer not to say", "Under $5,000", "$5,000–$24,999", "$25,000–$99,999", "$100,000 or more"],
    termLabel: "Preferred repayment term (optional)",
    termOptions: ["No preference", "Less than 1 year", "1–3 years", "3–5 years", "More than 5 years", "Not sure"],
    timelineLabel: "When are you exploring options?",
    timelineOptions: ["Just researching", "Within 3 months", "In 3–12 months", "Later than 12 months"],
    compareLabel: "What would you like to compare? (optional)",
    compareOptions: ["Repayment flexibility", "Estimated total cost", "Application steps", "Available timeframes", "Not sure yet"],
    consentLabel: "I agree to be contacted about this inquiry.",
    submitLabel: "Register interest",
    submitSuccess: "Thank you. Your loan-options inquiry has been received. This is not a loan application or approval.",
    privacyNote: "Do not enter your Social Security or tax number, bank or card details, income documents, passwords, or identity documents."
  },

  /* ---------- Portfolios ----------
     Minimums, management fees and target allocations below are the live settings shown on the site.
     Edit them here to change what the site shows. Do not add performance claims unless legally cleared.  */
  portfolios: [
    {
      id: "secure-income", name: "LUSITÂNIA SECURE INCOME", short: "Secure Income",
      icon: "shield", image: "assets/img/portfolio-secure-income.webp",
      risk: "Low to moderate", riskLevel: 2,
      riskNote: "Depends on the actual underlying investments.",
      purpose: "Steady income and capital preservation.",
      objective: "Regular income with a high priority on preserving capital.",
      audience: "Retired people and investors who prioritize stability and income.",
      horizon: "3 years or longer",
      minUsd: 1000, mgmtFeePct: 0.50,
      otherFees: "Management fee only from Lusitânia. Fund costs, taxes and bank charges may apply.",
      withdrawal: "Withdrawals can be requested at any time and are processed in scheduled windows. Regular income withdrawals can be arranged.",
      liquidity: "Designed with relatively high liquidity, which is not guaranteed. Selling investments in stressed markets may take longer.",
      restrictions: ["Eligibility varies by country of residence.", "Withdrawing early may reduce the value you receive.", "Not available where local law prohibits."],
      allocation: [ { label: "High-quality bonds & fixed income", pct: 55 }, { label: "Dividend-oriented equities", pct: 20 }, { label: "Cash & equivalents", pct: 15 }, { label: "Real-asset income", pct: 10 } ]
    },
    {
      id: "balanced", name: "LUSITÂNIA BALANCED", short: "Balanced",
      icon: "scale", image: "assets/img/portfolio-balanced.webp",
      risk: "Moderate", riskLevel: 3, riskNote: "Subject to the underlying investments.",
      purpose: "Income and growth in balance.",
      objective: "Blend steady income with measured growth across asset classes.",
      audience: "Investors seeking a balance between growth and risk.",
      horizon: "5 years or longer",
      minUsd: 1000, mgmtFeePct: 0.60,
      otherFees: "Management fee only from Lusitânia. Fund costs, taxes and bank charges may apply.",
      withdrawal: "Withdrawals can be requested at any time and are processed in scheduled windows, with processing time depending on the underlying holdings.",
      liquidity: "Moderate liquidity. Some holdings may take longer to sell in stressed markets.",
      restrictions: ["Eligibility varies by country of residence.", "Withdrawing early may reduce the value you receive.", "A short suitability questionnaire is completed before investing."],
      allocation: [ { label: "Global equities", pct: 40 }, { label: "Bonds & fixed income", pct: 35 }, { label: "Real assets", pct: 15 }, { label: "Cash & equivalents", pct: 10 } ]
    },
    {
      id: "retirement-growth", name: "LUSITÂNIA RETIREMENT GROWTH", short: "Retirement Growth",
      icon: "trending", image: "assets/img/portfolio-retirement-growth.webp",
      risk: "Moderate to high", riskLevel: 4, riskNote: "Depends on the actual allocation.",
      purpose: "Long-term growth before retirement.",
      objective: "Capital growth, accepting meaningful short-term swings.",
      audience: "People approaching retirement with a longer investment horizon.",
      horizon: "7 years or longer",
      minUsd: 2500, mgmtFeePct: 0.70,
      otherFees: "Management fee only from Lusitânia. Fund costs, taxes and bank charges may apply.",
      withdrawal: "Withdrawals are processed in scheduled windows. Selling growth-oriented holdings may take longer in volatile markets.",
      liquidity: "Liquidity can be limited in volatile markets, and some holdings may take longer to sell.",
      restrictions: ["Eligibility varies by country of residence.", "Withdrawing early may reduce the value you receive.", "A short suitability questionnaire is completed before investing."],
      allocation: [ { label: "Global equities", pct: 60 }, { label: "Bonds & fixed income", pct: 20 }, { label: "Real assets", pct: 12 }, { label: "Cash & equivalents", pct: 8 } ]
    },
    {
      id: "wealth-builder", name: "LUSITÂNIA WEALTH BUILDER", short: "Wealth Builder",
      icon: "leaf", image: "assets/img/portfolio-wealth-builder.webp",
      risk: "High", riskLevel: 5, riskNote: "Expect greater volatility and the possibility of significant loss.",
      purpose: "Maximum long-term growth.",
      objective: "Long-term growth for investors who accept higher volatility.",
      audience: "Investors seeking long-term growth and willing to accept greater volatility.",
      horizon: "10 years or longer",
      minUsd: 5000, mgmtFeePct: 0.80,
      otherFees: "Management fee only from Lusitânia. Fund costs, taxes and bank charges may apply.",
      withdrawal: "Withdrawals are processed in scheduled windows and may take longer in volatile markets. Best suited to money you will not need soon.",
      liquidity: "Lower liquidity than income-oriented portfolios. Some holdings may be harder to sell quickly.",
      restrictions: ["Eligibility varies by country of residence.", "Not suitable for money needed in the short term.", "A short suitability questionnaire is completed before investing."],
      allocation: [ { label: "Global equities", pct: 70 }, { label: "Growth & emerging-market equities", pct: 15 }, { label: "Real assets", pct: 10 }, { label: "Cash & equivalents", pct: 5 } ]
    },
    {
      id: "flexible-income", name: "LUSITÂNIA FLEXIBLE INCOME", short: "Flexible Income",
      icon: "coins", image: "assets/img/portfolio-flexible-income.webp",
      risk: "Moderate", riskLevel: 3, riskNote: "Subject to the underlying investments.",
      purpose: "Income you can adjust as needs change.",
      objective: "Flexible income that adapts to changing needs.",
      audience: "Retirees and people seeking income-focused financial strategies.",
      horizon: "3 to 7 years",
      minUsd: 2500, mgmtFeePct: 0.55,
      otherFees: "Management fee only from Lusitânia. Fund costs, taxes and bank charges may apply.",
      withdrawal: "Flexible scheduled income withdrawals can be set up and changed. One-off withdrawals are processed in scheduled windows.",
      liquidity: "Moderate liquidity. Income flexibility depends on market conditions and available cash.",
      restrictions: ["Eligibility varies by country of residence.", "Income is not guaranteed and may change.", "Withdrawing early may reduce the value you receive."],
      allocation: [ { label: "Income-oriented bonds", pct: 40 }, { label: "Dividend-oriented equities", pct: 25 }, { label: "Real-asset income", pct: 20 }, { label: "Cash & equivalents", pct: 15 } ]
    }
  ],
  allocationNote: "Target allocation reflects the portfolio’s strategy design. Actual holdings change with markets and may differ. Allocations are not a promise of performance.",

  /* ---------- Fees (edit freely; shown on the home and investments pages) ---------- */
  fees: {
    status: "Fee schedule for new accounts. Full terms are provided before you invest.",
    items: [
      { icon: "check", label: "Account-opening fee", usd: 0, text: "", note: "No account-opening fee." },
      { icon: "scale", label: "Management fee", usd: null, text: "From 0.50% per year", note: "Shown per portfolio below. Charged as a percentage of the invested balance." },
      { icon: "file", label: "Administration fee", usd: null, text: "None separate", note: "Account administration is included in the management fee." },
      { icon: "send", label: "Withdrawal fee", usd: null, text: "None from Lusitânia", note: "Your own bank may charge for receiving transfers or converting currency." },
      { icon: "info", label: "Other costs", usd: null, text: "Third-party only", note: "Costs inside underlying funds, taxes, and your bank’s charges may apply. We list them before you invest." }
    ],
    example: { balanceUsd: 50000, portfolioId: "balanced" },
    promise: "Our commitment is plain-language pricing with no hidden fees. Every charge is listed before you invest."
  },

  /* ---------- Calculator defaults (USD) ---------- */
  calculator: { age: 55, retireAge: 65, savingsUsd: 150000, contributionUsd: 500, frequency: "monthly", annualUsd: 0, growthPct: 5, targetUsd: 1000000 },

  /* ---------- Branch / location inquiry ----------
     Add VERIFIED branches here only. While empty, the site shows an inquiry form, never a fake directory.
     Example: { name:"Toronto Office", country:"CA", city:"Toronto", address:"…", lat:43.65, lng:-79.38, verified:true }  */
  branches: [],


  /* ---------- Footer / social ---------- */
  social: [],  // e.g. { name:"LinkedIn", url:"https://…" } — add ONLY real accounts; nothing is shown while empty
  footer: {
    explore: [ ["Investment Opportunities", "investments.html"], ["Retirement Planning", "planning.html"], ["Crypto", "crypto.html"], ["Loans", "loans.html"], ["About Us", "about.html"], ["Find Lusitânia Near You", "locations.html"] ],
    support: [ ["FAQ & Assistant", "support.html"], ["Contact Support", "support.html#human"], ["Get Started", "get-started.html"] ],
    legal:   [ ["Privacy Policy", "legal.html#privacy"], ["Cookies & Storage", "legal.html#storage"], ["Terms & Conditions", "legal.html#terms"], ["Investment Risk Disclosure", "legal.html#risk"], ["Fee Disclosure", "legal.html#fees"], ["Eligibility & Jurisdiction", "legal.html#eligibility"] ]
  },

  /* ---------- FAQ & assistant (predefined answers; {{usd:1000}} is converted to the selected currency) ---------- */
  faq: [
    { id: "what", q: "What is Lusitânia?", keywords: ["what", "lusitania", "company", "about", "who are"],
      a: "Lusitânia is a private, retirement-focused investment organization based in Ontario, Canada." },
    { id: "who", q: "Who can invest?", keywords: ["who", "eligible", "eligibility", "invest", "age", "resident"],
      a: "People approaching or enjoying retirement. Eligibility depends on your country; see Eligibility &amp; Jurisdiction." },
    { id: "portfolios", q: "What investment portfolios are available?", keywords: ["portfolio", "portfolios", "options", "secure", "balanced", "growth", "wealth", "flexible", "income"],
      a: "Five: Secure Income, Balanced, Retirement Growth, Wealth Builder and Flexible Income, from lower to higher risk." },
    { id: "planning", q: "How does retirement planning work?", keywords: ["planning", "plan", "calculator", "retire", "retirement", "save", "savings"],
      a: "Use the calculator on the Planning page. It is an illustration, not a forecast or advice, and nothing is saved." },
    { id: "risks", q: "What are the investment risks?", keywords: ["risk", "risks", "loss", "safe", "guarantee", "guaranteed", "volatile"],
      a: "All investing carries risk. Values can fall, returns are not guaranteed and you may get back less than you invest." },
    { id: "fees", q: "What fees are charged?", keywords: ["fee", "fees", "cost", "price", "pricing", "charge", "expensive", "cheap"],
      a: "No account-opening fee. Management fees start from 0.50% a year; minimums start from {{usd:1000}}. See the Investments page." },
    { id: "start", q: "How do I get started?", keywords: ["start", "begin", "sign", "signup", "register", "open", "account", "join"],
      a: "Tap Get Started and complete the short eligibility form. We review it and email you. Approved applicants receive a secure link to set their password." },
    { id: "branch", q: "How do I find a branch near me?", keywords: ["branch", "location", "office", "near", "nearby", "local"],
      a: "Use the Locations page. Tell us your country and city and we will follow up. We only list verified locations." },
    { id: "withdraw", q: "How do withdrawals work?", keywords: ["withdraw", "withdrawal", "withdrawals", "liquidity", "access", "cash out", "redeem"],
      a: "Requests are processed in scheduled windows. Lusitânia charges no withdrawal fee, though your bank may. Terms are on each portfolio." },
    { id: "countries", q: "What countries are supported?", keywords: ["country", "countries", "supported", "international", "global", "currency", "currencies"],
      a: "Browse in many countries and currencies. Currency display is for information; investing depends on local law." },
    { id: "contact", q: "How do I contact support?", keywords: ["contact", "support", "help", "human", "representative", "speak", "email", "phone"],
      a: "Use the form on the Support page and we will reply by email." }
  ],

  /* ---------- Legal info shown on legal.html header ---------- */
  legal: { lastUpdated: "Last updated 29 November 2026" },

  /* ---------- Countries: ISO2|Name|Currency (sorted A–Z at runtime) ---------- */
  countries: [
"AF|Afghanistan|AFN","AL|Albania|ALL","DZ|Algeria|DZD","AD|Andorra|EUR","AO|Angola|AOA","AR|Argentina|ARS","AM|Armenia|AMD","AU|Australia|AUD","AT|Austria|EUR","AZ|Azerbaijan|AZN",
"BS|Bahamas|BSD","BH|Bahrain|BHD","BD|Bangladesh|BDT","BB|Barbados|BBD","BE|Belgium|EUR","BZ|Belize|BZD","BJ|Benin|XOF","BO|Bolivia|BOB","BA|Bosnia and Herzegovina|BAM","BW|Botswana|BWP",
"BR|Brazil|BRL","BG|Bulgaria|BGN","KH|Cambodia|KHR","CM|Cameroon|XAF","CA|Canada|CAD","CL|Chile|CLP","CN|China|CNY","CO|Colombia|COP","CR|Costa Rica|CRC","HR|Croatia|EUR",
"CY|Cyprus|EUR","CZ|Czechia|CZK","DK|Denmark|DKK","DO|Dominican Republic|DOP","EC|Ecuador|USD","EG|Egypt|EGP","SV|El Salvador|USD","EE|Estonia|EUR","ET|Ethiopia|ETB","FJ|Fiji|FJD",
"FI|Finland|EUR","FR|France|EUR","GE|Georgia|GEL","DE|Germany|EUR","GH|Ghana|GHS","GR|Greece|EUR","GT|Guatemala|GTQ","GY|Guyana|GYD","HN|Honduras|HNL","HK|Hong Kong|HKD",
"HU|Hungary|HUF","IS|Iceland|ISK","IN|India|INR","ID|Indonesia|IDR","IE|Ireland|EUR","IL|Israel|ILS","IT|Italy|EUR","JM|Jamaica|JMD","JP|Japan|JPY","JO|Jordan|JOD",
"KZ|Kazakhstan|KZT","KE|Kenya|KES","KW|Kuwait|KWD","LV|Latvia|EUR","LB|Lebanon|LBP","LT|Lithuania|EUR","LU|Luxembourg|EUR","MY|Malaysia|MYR","MT|Malta|EUR","MU|Mauritius|MUR",
"MX|Mexico|MXN","MC|Monaco|EUR","MA|Morocco|MAD","MZ|Mozambique|MZN","NA|Namibia|NAD","NP|Nepal|NPR","NL|Netherlands|EUR","NZ|New Zealand|NZD","NG|Nigeria|NGN","NO|Norway|NOK",
"OM|Oman|OMR","PK|Pakistan|PKR","PA|Panama|USD","PY|Paraguay|PYG","PE|Peru|PEN","PH|Philippines|PHP","PL|Poland|PLN","PT|Portugal|EUR","QA|Qatar|QAR","RO|Romania|RON",
"RW|Rwanda|RWF","SA|Saudi Arabia|SAR","SN|Senegal|XOF","RS|Serbia|RSD","SG|Singapore|SGD","SK|Slovakia|EUR","SI|Slovenia|EUR","ZA|South Africa|ZAR","KR|South Korea|KRW","ES|Spain|EUR",
"LK|Sri Lanka|LKR","SE|Sweden|SEK","CH|Switzerland|CHF","TW|Taiwan|TWD","TZ|Tanzania|TZS","TH|Thailand|THB","TT|Trinidad and Tobago|TTD","TN|Tunisia|TND","TR|Türkiye|TRY","UG|Uganda|UGX",
"UA|Ukraine|UAH","AE|United Arab Emirates|AED","GB|United Kingdom|GBP","US|United States|USD","UY|Uruguay|UYU","VN|Vietnam|VND","ZM|Zambia|ZMW","ZW|Zimbabwe|USD"
  ]
};
