# What every button does — simplelusitania

## Header (every page)
| Button | What it does |
|---|---|
| Logo | Goes to the home page |
| Menu links | Home, Investment Opportunities, How It Works (home page steps), Retirement Planning, About Us |
| Country / currency button | Opens the A–Z country list. Choosing a country changes the display currency and converts every amount shown |
| **Get Started** (gold) | Opens the eligibility form |
| ☰ (mobile) | Opens the side menu (same links plus Get Started) |

## Chat button (bottom right, every page)
| Button | What it does |
|---|---|
| Speech-bubble button | Opens or closes the Lusitânia FAQ Assistant. A small hint fades in about 1 second after every page load and fades out after about 7 seconds |
| Suggested questions | Show a ready-made answer |
| Send arrow | Answers a typed question from the ready-made answers (it is not a live person and not AI) |
| ✕ / Esc | Closes the assistant |

## Home
| Button | What it does |
|---|---|
| Get Started | Opens the eligibility form |
| View Portfolios | Opens the Investments page |
| Portfolio cards → Learn more | Opens that portfolio's details |
| Open the calculator | Opens the Planning page |

## Investments
| Button | What it does |
|---|---|
| Portfolio tabs / cards | Show objective, allocation, fees, withdrawal terms and liquidity of the chosen portfolio |
| Get Started | Opens the eligibility form |

## Planning
| Button | What it does |
|---|---|
| Weekly / Monthly switch | Sets how often you contribute in the calculator |
| Calculator fields | Update the projection instantly. Nothing is saved |
| Request assistance | Sends your question (and optionally your calculator figures) to the admin Submissions list |

## Get Started
| Button | What it does |
|---|---|
| **Check my eligibility** | Sends your application (name, username, email, country, age range, stage, amount, portfolio) to the admin panel. No password is collected |

## Support / Locations
| Button | What it does |
|---|---|
| Send to support | Sends your message to the admin Submissions list |
| Use my approximate location | Optional. Asks your browser for permission and adds a rounded location to the request |
| Send location request | Sends your country and city to the admin Submissions list |

## Admin (`/admin.html`)
| Button | What it does |
|---|---|
| Sign in | Admin login (Supabase Auth, admin list checked) |
| Overview / Submissions / Users / Events tabs | Switch between statistics, applications and messages, registered users, and anonymous site events |
| Search / filters | Filter by form type, status, name or email |
| Export CSV | Downloads the filtered submissions (formula-safe) |
| Row click | Opens the full application or message |
| **Approve & email login** | Marks Approved, generates a one-time temporary password (shown once, never stored) and opens an email to the applicant with their username and the password |
| **Ask for more info** | Marks "More info needed" and opens a draft email to the applicant |
| Decline | Marks Declined |
| Save | Saves status and internal notes |
| Reply by email | Opens an email to the sender |
| Delete | Permanently deletes the submission |
| Change password | Updates the admin password (12+ characters) |
| Sign out | Ends the admin session |
