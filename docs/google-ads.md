# Google Ads: the conversion measurement

The site part is done in `consent.js` (loaded by every page), next to Google Analytics (see
[`google-analytics.md`](google-analytics.md)). It stays dormant until `ADS_ID` holds a real conversion id
(`AW-…`): no switch for it, nothing sent, and the status line of `cookies.html` says that Google Ads is not
switched on. Once the id is in, it works like this:

- The banner names Google Ads next to Google Analytics, and « Customize » shows a second switch,
  « Advertising measurement · Google Ads », off by default. The two choices are independent: « Accept » and
  « Refuse » answer both, the switches answer one by one. The choice is `ad` in `localStorage.lg_consent`
  (`{v, a, ad, t}`).
- Until the visitor accepts it, nothing of Google Ads exists on the page: `ad_storage` and `ad_user_data` stay
  denied, and `gtag.js` is not loaded at all if Google Analytics is refused too. A Do Not Track / Global Privacy
  Control signal counts as a refusal.
- Once accepted: `gtag('config', ADS_ID, {send_page_view:false, …})` keeps the click id of the ad in `_gcl_aw`
  (and `_gcl_au`), 90 days, **without** the remarketing hit; `ad_personalization` is always denied.
- Google Ads hears **one** thing: when a page calls `window.lgGa('generate_lead', …)` (contact form reached
  Simon, estimate e-mailed), `consent.js` also sends `gtag('event', 'conversion', {send_to: ADS_ID/ADS_LEAD})`.
  Every other event goes to Google Analytics only (`send_to: GA_ID`).
- Simon's devices (localhost, or armed with `?crew=goffinerie`) never send the conversion.
- Withdrawing denies the two ad signals at once and deletes `_gcl_*` and `_gac_*`.

## On Google's side (once)

The labels of the Google Ads console move often; the path below is the idea.

1. **Account**: <https://ads.google.com>, in Expert mode, country Belgium, time zone Brussels, currency EUR.
2. **Conversion action**: Goals → Conversions → New conversion action → Website → `lagoffinerie.be` → add a
   conversion action manually. Category « Submit lead form », name « Lead (site) », no value (or one value for
   all), count **One**, click-through window 30 days. Mark it as a **primary** action.
3. **The two values**: choose « Install the tag yourself ». The snippet shows
   `gtag('config', 'AW-1234567890')` and `send_to: 'AW-1234567890/AbCdEf…'`. Copy `AW-1234567890` into
   `ADS_ID` and what follows the slash into `ADS_LEAD`, at the top of `consent.js`. Paste nothing else: the
   site already loads the tag, after consent.
4. **One source for the lead**: do not also import `generate_lead` from Google Analytics as a primary
   conversion, or every lead counts twice. (If the Analytics property is ever linked to Google Ads, the
   sentence « never used for advertising » of the Google Analytics switch and of `cookies.html` must be
   reviewed first.)
5. **Auto-tagging**: Admin → Account settings → Auto-tagging on (it is by default): it adds the `gclid` the
   conversion needs to the landing address.
6. **Consent**: accept the EU user consent policy when Google Ads asks; the site sends Consent Mode v2 signals.

## Checking it

- Locally the conversion is never sent (localhost is a crew device); the rest can be read in the console:
  after « Accept », `dataLayer` holds `['consent','default',{…ad_storage:'granted'…}]` and
  `['config','AW-…',…]`; with the Google Ads switch off, `ad_storage` is `denied` and there is no `AW-` config.
- In prod, from a device that is not armed: open the site in a private window with `?gclid=test` at the end
  of the address, accept, send the contact form with a test message; the network tab shows a request to
  `googleadservices.com/pagead/conversion/…` (or `google.com/pagead/…`). The conversion action then leaves
  « Inactive » in Google Ads within a day.
- `localStorage.removeItem('lg_consent')` brings the banner back.
