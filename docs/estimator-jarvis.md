# Project estimator: the Jarvis side

The local three-service estimator extends contract v3. Verify that Jarvis accepts the new service,
site choices and item keys before deployment. The existing `text.answers` and `text.mail` include
the relevant workflow, equipment, quantities, visit preference and optional details. Do not send
these to the events endpoint.

## The questions (for reading the answers)

Question 1 ticks one or more services; the next questions depend on them. Each step has a fixed id, but its number
on screen is its rank in the visitor's path (the statistics use that number, see §5).

| Id | Question | Asked when | Answer |
|---|---|---|---|
| 1 | De quoi avez-vous besoin ? (several) | always, required | `services` |
| 2 | Quel projet ? | `sites` ticked, required | `type` |
| 3 | Votre identité visuelle | `sites` + `website`, optional | `branding` |
| 4 | Existing site and link | Website or SEO | `existing`, `url` |
| 5 | Website needs | Website | `needs`, `needs_other` |
| 6 | Launch options | Website or explicitly requested new site / rebuild | `pro_email`, `seo`, `after`, `domain` |
| 7 | Tasks and software | AI and automation, at least one task | `text.answers` |
| 8 | Equipment and optional quantities | Home, at least one device type | `text.answers` |
| 9 | Controls and models | Home | `text.answers` |
| 10 | Routines, assistance, optional postcode for visits | Home | `text.answers` |
| 11 | Search basics, campaign or both, target area | SEO, required choice | `text.answers` |
| 12 | Audience and workflow | Application or tool | `text.answers` |

The path follows 1 → 2 → 3 → 4 → 5 → 12 → 7 → 11 → 8 → 9 → 10 → 6, skipping irrelevant steps.

Same rules as the leads (`docs/17-goffinerie-tracking.md`): public route, CORS **simple request** (the body is JSON
sent as `Content-Type: text/plain`, never a preflight), no cookie, origin `https://lagoffinerie.be`.

## 1. `POST /api/gf/estimates`

Sent when the visitor clicks **Recevoir mon estimation / Send me my estimate** (name, e-mail and the consent box
are required by the form). Body:

| Field | Type | Notes |
|---|---|---|
| `v` | `3` | contract version (see *Changes from v2*) |
| `s` | string | the tab's random session id (same as the events), never stored with an IP |
| `l` | `"fr"` \| `"en"` \| `"nl"` | the site language: the prospect e-mail goes out in it |
| `ts` | ISO string | browser time |
| `k` | `1` or absent | Simon's own devices (`?crew=goffinerie`, localhost): mark as test |
| `name`, `email` | string | required (≤ 120 / 160 chars); `name` is « Votre nom ou nom d'entreprise », so it can be a company |
| `phone` | string \| null | optional |
| `answers.services` | array of `sites` \| `auto` \| `home` | at least one, in this order, no duplicates |
| `answers.type` | `website` \| `seo` \| `app` \| `tool` \| null | the project type; set when `sites` is ticked, else null |
| `answers.branding` | `have` \| `refresh` \| `scratch` \| null | `sites` + `website` only |
| `answers.existing` | `none` \| `rebuild` \| `improve` \| `keep` \| `replace` \| `local` \| `newsite` \| null | when step 4 is asked |
| `answers.url` | string \| null | the current site, as typed (`www.x.be`), only with `rebuild` / `improve` / `keep` / `replace` (≤ 200 chars) |
| `answers.needs` | array of `presentation` \| `connected` \| `automation` \| `other` | when step 5 is asked (`sites` + `website`), else `[]`; may be empty (optional step) |
| `answers.needs_other` | string \| null | the free text of « Autre » (≤ 200 chars), only when `other` is in `needs` and the text is not empty |
| `answers.pro_email` | `yes` \| `no` \| `have` \| null | |
| `answers.seo` | `yes` \| `no` \| null | `yes` when the web project type is `seo` or an ongoing campaign was requested |
| `answers.after` | `hosting` \| `full` \| `unsure` \| null | « Juste l'hébergement et le nom de domaine » (→ Essentiel), « Surveillance et maintenance » (→ Pro), « Je ne sais pas encore »; null when not answered or not asked (the SEO offer alone) |
| `answers.domain` | `have` \| `reserve` \| null | only when `after` is answered |
| `estimate` | `{base, quote, min, max, from, currency, vat}` | Known one-off subtotal or null. With `quote:true` additional work is pending. |
| `monthly` | `{option, quote, min, max}` | A known plan retains its monthly amount even in a mixed project. |
| `items[]` | `{ key, label, amount, min, max, partner, quote, call, yearly }` | the line items shown on screen, already labelled in `l`, the package first; `quote` true for « sur devis » and « dans le devis » lines, `call` true for « à voir à l'appel » (the « Autre » need) |
| `text` | `{ package, build, monthly, note, answers:[[label,value]…], summary, disclaimer, mail }` | ready-made copy in `l` (see §3); `package` is the package name (« Essentiel », « Pro », « Sur mesure » / « Custom », or the SEO offer's name); `note` is the word on Pro shown with Essentiel when `after` is `unsure` or not answered, else null; `answers` starts with the services |
| `bookUrl` | string | Localized booking link for English, French or Dutch. |

A fixed website uses `pkg_essentiel` or `pkg_pro`. Website add-ons include `branding_refresh`,
`branding_scratch`, `pro_email` and `domain_reserve`. Custom items include `application`, `custom_tool`,
`website_connected`, `website_automation`, `existing_improve`, `needs_other`, `ai_automation` and `home`.

Basic SEO is part of a new website. For SEO on an existing site, `keep` qualifies for `seo_google`. Only `newsite` or `replace` explicitly requests a website
when no website build has been selected. With no confirmed website, `local` requires a quote.
A campaign adds `seo_follow`. A campaign alone omits the basic package.

The amounts come from `config.js` on the site; Jarvis must **store what it received**, not recompute it.
Validate like the leads: lengths, e-mail shape, enums above (each array entry too, `services` not empty),
honeypot already handled by the page, rate limit per IP. Accept `v: 2` bodies too for a while (a tab opened before
the update can still send one).

### Changes from v2

- `v` is `3`.
- `estimate.base` is now the package: `essentiel` \| `pro` \| `custom`, or `seo` for the SEO offer alone. The v2 bases
  (`website_presentation`, `website_connected`, `website_automation`, `application`, `custom_tool`, `ai_automation`,
  `seo_google`) are gone; the reasons for `custom` are item keys instead.
- `estimate.quote` is true for `custom` only, and `estimate.from` is always null: « Sur mesure » never shows a price.
- `answers.after` loses `self`; `hosting` now means « Juste l'hébergement et le nom de domaine » (Essentiel) and `full`
  « Surveillance et maintenance » (Pro). `after` and `domain` are null for the SEO offer alone (not asked), and
  `domain` is asked as soon as `after` is answered.
- `monthly`: `option` can be `none` (not asked); `min` = `max` = the package's « about » monthly price; `quote` true
  for `custom`. No more `self` or full-plan quote.
- Items: new `pkg_essentiel`, `pkg_pro`, `pkg_custom`; the custom reasons (`ai_automation`, `application`,
  `custom_tool`, `website_connected`, `website_automation`, `existing_improve`, `needs_other`); `existing_rebuild`
  and `website_presentation` are gone; `seo_google` is labelled « Bases du référencement et fiche Google ».
  The item `min` is no longer set for quote lines.
- `text.package` and `text.note` are new; the disclaimer now ends « …après notre appel gratuit, selon votre projet. »
- The site no longer rounds to 50 € nor applies a floor: the packages and add-ons are round already.

### Changes from v1 (to v2)

- `v` is `2`.
- New `answers.services` (array) and `answers.needs_other` (string or null).
- `answers.needs` is now an **array** (it was one value or null), with the new value `other`; it is also filled for
  `auto` without a website.
- `answers.type` can be null (no `sites` ticked); it was always set.
- `answers.existing` and `answers.url` are also set for `seo` and `auto` (step 4 is asked for them).
- `answers.seo` is `yes` when the `seo` service is ticked.
- New `estimate.base` values `ai_automation` and `seo_google`; new item keys `ai_automation`, `seo_follow`,
  `needs_other`; new item flag `call`.
- Statistics: `estimator_step` / `estimator_abandon` go up to `6` and follow the number on screen (§5).

**Answer** (JSON), the same shape as the leads:

```json
{ "ok": true, "id": "…", "mailed": { "owner": true, "prospect": true } }
```

`mailed.owner === true` is what the page waits for (8 s). Anything else → the fallback. If `mailed.prospect` is true
the fallback does not send the auto-reply again.

## 2. Storage and the « La Goffinerie » page

- A prospect with status **`estimate`**: name, e-mail, phone, language, date, the services (`answers.services`,
  handy as a filter), the package (`estimate.base`, also a good filter, and `text.package`), the answers (readable
  labels: `text.answers`), the build price (`text.build`), the monthly part (`text.monthly`), the existing site URL
  (clickable), the « Autre » need (`answers.needs_other`), the line items.
- A **« Convertir en appel »** action: when a booking lead later arrives with the same e-mail (the contact form
  is pre-filled from the estimator, its subject starts with « Estimation en ligne : » / « Online estimate: »),
  link the two and move the prospect to the booked-call status; also allow doing it by hand.
- Retention: the same as the booking requests (24 months after the last exchange; see `donnees-personnelles.html` §4).

## 3. The two e-mails (Resend)

**To the prospect**, in `l`. No dashes in the copy. `text.mail` is the plain-text version the site uses for the
FormSubmit fallback and can be sent as is:

- subject: « Votre estimation indicative, La Goffinerie » / « Your indicative estimate, La Goffinerie »;
- summary of the answers (the services first), the recommended package (and `text.note` when set), the build price
  (« Sur devis » for « Sur mesure », with « Le prix est fixé par écrit après notre appel gratuit. »), the monthly part,
  the line items;
- the disclaimer, always: « Estimation indicative. Le prix final est fixé par écrit après notre appel gratuit, selon
  votre projet. »;
- a **« Réserver mon appel gratuit »** button → `bookUrl`.

**To Simon**: the same content plus the contact details (name, e-mail, phone, language) and the existing site URL.

**Optional PDF [TBC]** attached to the prospect e-mail: titled **« Estimation indicative »**, never « Facture » and
never « Devis » (an accepted devis can bind in Belgium; the formal devis comes only after the call). The estimator
never generates an invoice.

## 4. Fallback (already on the site)

If the route is missing, slow (> 8 s) or `mailed.owner` is not true, the page re-posts the same body once with
`keepalive` and sends a FormSubmit AJAX request to `info@lagoffinerie.be`: subject « Nouvelle estimation en ligne,
lagoffinerie », a table with the package and the answers in French, and `_autoresponse` = `text.mail` for the
prospect. The estimate stays on screen either way.

## 5. Statistics: `POST /api/gf/events`

Anonymous, through the existing route and payload (`{ e, i, s, l, k }`; nothing under Do Not Track / GPC):

| `e` | `i` | When |
|---|---|---|
| `estimator_open` | where from: `home`, `faq`, a service page's own value (`pricing` from the retired pricing page) | the window opens |
| `estimator_step` | `1` … `6` | a step is shown (once per page view), numbered as on screen — the brief's `estimator_step_n` |
| `estimator_result_shown` | `range` \| `quote` | the result is shown (once per page view): `quote` for « Sur mesure », `range` for Essentiel, Pro or the SEO offer alone |
| `estimator_email_sent` | `jarvis` \| `formsubmit` | the estimate was sent |
| `estimator_to_booking` | — | « Réserver mon appel gratuit » from the estimator |
| `estimator_abandon` | `1` … `6` \| `result` | closed (or tab left) before sending, numbered as on screen — the brief's `estimator_abandon_step_n` |

The step number is the one the visitor sees (« Étape 2 sur 3 »), not the question id: step 2 is « Quel projet ? » for
`sites` but « Avez-vous déjà un site ? » for `seo` alone. Step 1 is always the services question.

Accept these names in the events whitelist and show the funnel on the « La Goffinerie » page:
opened → step 1 … step 6 → result shown → e-mail sent / to booking, with the abandons per step.
The home page also counts clicks on `data-track="cta_estimate"` and `faq_estimate`.
