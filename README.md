# La Goffinerie — lagoffinerie.be

Marketing site of La Goffinerie (websites and dedicated solutions for Belgian small businesses).
Static HTML/CSS/JS with English at the root, French under `/fr/` and Dutch under `/nl/`.
Each language has ten core pages and eight articles, local pages and case studies under `/read/{lang}/`.

- **Prod**: <https://lagoffinerie.be/> — GitHub Pages from `main`, custom domain in `CNAME`.
  A push to `main` deploys in 1–2 minutes.
- **Files**: `index.html` (home: hero, the work as a carousel, one project at a time, each in the colour of its main service with a chip per service, the scroll-driven method, the three packages in `#pricing`,
  FAQ, contact and its form), `work.html` (all the work, one case per project), `pricing.html` (retired: a tiny
  `noindex` page that sends old links to `./#pricing`, by meta refresh and `location.replace`, out of the
  sitemap; the former full page is in the git history), `about.html`, the legal pages
  (`mentions-legales.html`, `cgu.html`, `donnees-personnelles.html`, `cookies.html` — keep it true),
  `404.html`, `robots.txt`, `sitemap.xml`.
- **Translations**. Edit the English source pages, their embedded French dictionaries, and
  `tools/nl.json` for Dutch. Keep legal text in `tools/cgu-nl.html.tpl` and `tools/donnees-personnelles-nl.html.tpl`.
  Edit articles and case studies in `tools/extra.mjs`. Never edit generated pages in `fr/`, `nl/`
  or `read/{lang}/` by hand. Keep dynamic strings in the relevant navigation, estimator, consent,
  maintenance and form scripts in sync. After a change run the following from the repository root.

  ```sh
  node tools/prerender-prices.mjs && node tools/build-fr.mjs && node tools/extra.mjs
  node tools/prerender-prices.mjs --check && node tools/build-fr.mjs --check && node tools/extra.mjs --check
  node tools/check-pages.mjs && node tools/check-language.mjs
  ```

  The shared script `language.js` tries an explicit lang parameter, the language of a localized
  path, a manual selection saved in lg_lang, the browser's ordered preferences and finally French.
  An invalid or conflicting explicit language parameter falls back to French. The error page
  uses the same decision in place, without redirecting the missing path.
  Only switches store a preference. Legacy unmarked values mixed guesses and manual choices.
  Every language switch preserves the current document, parameters and fragment.
  Legacy Dutch anchors still resolve to their matching sections.
- **Site state**: `site-state.js`, loaded by every page — reads the public `GET /api/gf/config` of Jarvis
  (the call the home page already makes for its logo intro) and renders what the owner switched on there:
  a full-screen maintenance screen (fresh answers only, re-checked every 60 s, fail-open) and an announcement
  banner above the top bar (three tones, optional link, period, × for the visit). Keys `lg_site_cfg` and
  `lg_banner` are listed on `cookies.html`. `404.html` is the GitHub Pages not-found page, in the site's style.
- **Config**: `config.js` holds **every price** of the site (euros, no VAT added: the business is VAT-exempt, `[TBC]` marks the defaults
  still to confirm): `packages` (the three packages shown on the home page: Essentiel and Pro, a build
  price and an indicative monthly fee each; Sur mesure on quote), `addons` (SEO basics, visual identity,
  professional e-mail), `rates` (hourly rate, 5-hour pack, domain name) and
  `BOOKING_URL` (shows the « choose a slot now » buttons). The amounts are **pre-rendered** in the HTML, so
  they are in the page source (search engines, link previews, « view source »): every element carrying
  `data-price="…"`, the French dictionaries, the `<meta data-price-tpl="… {key} …">` descriptions, the
  JSON-LD and `llms.txt`. **After any price change in `config.js`, run `node tools/prerender-prices.mjs`, then
  `node tools/build-fr.mjs`** (`--check` changes nothing and exits 1 if a page is out of date; it checks the
  French pages too, in French format). `estimator.js` writes the same amounts at run time, in the language's format.
  `assets/work/*.jpg` are the project screenshots of the home page's work section (in a browser window) and of the cases;
  `assets/work/*-mobile.jpg` are the real phone pages shown in the phone frame (390×830 at 2x, JPEG; each project run
  locally with its fictional demo data, Bravo Reno taken from bravoreno.be itself, cookie banner refused).
- **Brand guidelines**: `docs/charte-graphique.md` (in French) is the reference for the logo, colours, type,
  components and writing rules; the logo files (SVG, transparent PNG, a 4K title card) are in `assets/brand/`.
- **Estimator**: `estimator.js`, loaded by the home and service pages right after `config.js` (on the other
  pages, `nav.js` loads both on the first click of « Get a quote » in the top bar) — a pop-up
  that starts from the three services (several can be ticked) and asks only the questions they need, up to six
  (any `data-estimator` element opens it, never by itself; `data-estimator-service`
  pre-ticks a service)
  that recommends one of the three packages (Sur mesure as soon as the project needs tools, automation or an
  app) with its price and the ticked add-ons, then sends the detail by e-mail (`POST /api/gf/estimates` on
  Jarvis, FormSubmit as fallback) or hands over to the contact form of the home page, pre-filled and scrolled
  into view (`/?book=1` from the other pages and from the estimate e-mail). Answers are kept for the tab in
  `lg_estimate`. The Jarvis side is specified in `docs/estimator-jarvis.md`.
- **Services**: one page per service, `websites.html`, `digital-strategy.html` and `ai-automation.html`, each with
  its own editorial FAQ (six questions at most) and FAQPage JSON-LD. `nav.js`, loaded on every page, runs the
  top bar (Services · Work · Pricing · FAQ, then « Get a quote » / « Demander un devis », which opens the estimator;
  « Pricing » leads to `./#pricing` on the home page, `/#pricing` from the 404):
  it turns « Services » into a menu of the three pages, loads the estimator where the page lacks it, and floats
  the bar once the page has moved. On a phone (900 px and below) the bar keeps the logo and its name, a short
  « Quote » / « Devis » pill and a menu button; the menu is a full-screen sheet built by `nav.js` (the three
  services, Work, Pricing, FAQ, the language switch, « Get a quote » and « Book my free call »), and each page's
  bottom bar (`.bottombar`) becomes a floating dark dock whose entry lights up for the page (Work) or, on the
  home page, for the section in view (#work, #pricing, #contact). The buttons are flat with a soft shadow; the offset
  block shadows stay on cards, panels and illustrations.
- **Contact form**: always in the page (`#contact`, no pop-up): every « Book my free call » button scrolls to it
  (the packages pre-fill « What can I help with? »), the day and time of the call are optional, and a sent request
  folds into a paper plane before the thanks show in the card. FormSubmit (AJAX with a plain-POST fallback
  returning to `/?sent=1#contact`) plus a copy posted to Jarvis.
- **Audience & leads**: posted from the visitor's browser to Jarvis (`jarvis.ndashiz.be/api/gf/*`)
  as CORS *simple requests* (`Content-Type: text/plain`, never JSON — Jarvis's global CORS refuses
  every preflight). The owner console is Jarvis → « La Goffinerie »; the contract is documented in
  the Jarvis repo, `docs/17-goffinerie-tracking.md`.
- **Own devices**: open `https://lagoffinerie.be/?crew=goffinerie` once per device to keep your
  visits out of the statistics (`?crew=off` to disarm). `localhost` is always excluded.
- **SEO**: each language is its own indexable page: `/x.html` in English, `/fr/x.html` in French and `/nl/x.html` in Dutch, with translated
  text in the HTML itself (search engines, AI crawlers and link previews read it without JavaScript), each with a
  self-canonical and hreflang en / fr / nl / x-default (French), all listed in `sitemap.xml` with their alternates; never
  link `?lang=` URLs again. Every `<img>` carries an alt that says what the picture shows and for whom (« an electrician… »,
  « a volunteer syndic… »), in English in the HTML and in French under `data-i18n-alt="key"` in the page's `FR`
  dictionary; the phone screenshots too (their frame is `aria-hidden`, so screen readers skip them, but image
  search reads them). Titles lead with the service and Belgium, the brand comes last. Structured data: the home
  page has `ProfessionalService` (`@id` `#org`, the one `prerender-prices.mjs` keeps in step) and `WebSite` (the
  site name Google shows), each service page a `Service`, `about.html` a `ProfilePage`. `sitemap.xml` lists the
  images of each page: add a new screenshot to the English entry, with the same `?v=` as in the page (`build-fr.mjs`
  copies it to the French one).
- **IndexNow (Bing)**: `789eedeea81e85056bf6e63230b1037b.txt` at the root is the IndexNow key (its content is its
  name); keep it published, the engines fetch it to check each ping. After a push that changes pages, once it is live,
  run `node tools/indexnow.mjs` (every page of the sitemap) or `node tools/indexnow.mjs fr/ websites.html` (only those;
  `--dry-run` sends nothing): Bing, whose index also feeds ChatGPT search, Copilot and DuckDuckGo, comes to read them
  within days. Only for pages that really changed. Google ignores IndexNow: the sitemap and Search Console are its way.
- **llms.txt**: the summary of the site for AI assistants (llmstxt.org format, in French: who, the packages and their
  prices, the services, the work, contact), at `https://lagoffinerie.be/llms.txt`. It is **written** by
  `prerender-prices.mjs` from `tools/llms.txt.tpl` (every `{key}` becomes a French amount from `config.js`): edit the
  template, never `llms.txt`. Keep it true when a service, a case, the contact details or the area change. No engine has
  said it reads it; it costs nothing and some AI tools fetch it.

- **Cookies, Google Analytics & Google Ads**: `consent.js`, loaded by every page, asks before Google Analytics 4 runs: a banner
  (Refuse and Accept alike, Customize opens a settings panel), `gtag.js` only loaded after « Accept », the choice in
  `lg_consent` for six months, « Cookie settings » added to every footer and a button on `cookies.html#choices`.
  `GA_ID` at the top of the file is the measurement id: empty, the whole thing is dormant. Pages send their own
  events through `window.lgGa()` (`generate_lead` from the contact form and the estimator). The events and the
  setup on Google's side are in `docs/google-analytics.md`. The same file holds the Google Ads conversion
  measurement, a second and separate choice: `ADS_ID` and `ADS_LEAD` empty, it does not exist; set, a visitor who
  accepts it lets Google Ads know that a request was sent (and nothing else, no remarketing). See `docs/google-ads.md`.

Whatever changes in what the page measures must first be reflected in `cookies.html`.

### Additional public pages

After the usual price and French builds, run `node tools/extra.mjs` to refresh the Dutch overview, the English and French project pages, the local guides and their separate sitemap. Edit the source in that script. The generated files in `read/en`, `read/fr` and `nl` are published directly. The shared stylesheet for those pages is `read/layout.css`. The main site also uses `enhance.css`.

Before publishing, run the following checks from the repository root.

```sh
node tools/prerender-prices.mjs --check
node tools/build-fr.mjs --check
node tools/extra.mjs --check
node tools/check-pages.mjs
```

The home page film is `assets/film-{en,fr,nl}` (`.mp4` 1280 × 720 with its voice, `.jpg` poster taken at 3.6 s, `.vtt` captions); the English page names the `en` files and `tools/build-fr.mjs` swaps the language. When a film is replaced under the same name, raise its number in `FILM_CUT` there (for English, add `?v=` in `index.html`), since browsers cache them.

The silent MP4 illustrations use fictional data. Keep their text equivalents near the videos. The five suggested weekdays in the contact form use Brussels time. A request requires confirmation. A real booking link can be configured through `BOOKING_URL` in the site configuration.
