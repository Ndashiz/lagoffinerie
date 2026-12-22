# AGENTS.md

Working notes for agent sessions on La Goffinerie (<https://lagoffinerie.be>), whatever the tool (Codex,
Claude Code…). Read [`README.md`](README.md) for the tour; this file is the checklist. Like every `.md`
here, it is published as is by GitHub Pages: never put a secret in it.

## A push to `main` is production

`main` is served by GitHub Pages at lagoffinerie.be a minute or two after the push. **Never push without
Simon's explicit yes**, after listing what ships. Several sessions may work at once, each in its own
worktree: fetch before you start and again before you push, and take the next free version number only at
push time (a line at the top of the comment in `index.html`'s `<style>`, and « (v2.xx) » at the end of the
commit message). A commit that changes no page (docs, tools) takes no version number.

## Where to work on Simon's Mac

- The clone is `~/dev/lagoffinerie`, outside iCloud. Keep worktrees outside iCloud too.
- The older clones under `~/Documents/` (`lagoffinerie`, `lagoffinerie-git`, `lagoffinerie-wt/`) are stale
  and their git commands hang on iCloud: never work in them.
- No build step and no dependencies: Node (for `tools/`) and a static server are enough.
- Preview: `python3 -m http.server 8244` at the root, then <http://localhost:8244/> (French under `/fr/`).
  On localhost, CORS errors towards `jarvis.ndashiz.be` in the console are expected, and visits are not counted.
- Check a change in the browser, in English and in French, at desktop width and at 390 px, before saying it works.

## After any change to a page, in this order

1. `node tools/prerender-prices.mjs`: the prices of `config.js` into the pages, and into `llms.txt`.
2. `node tools/build-fr.mjs`: writes `fr/*.html`, the hreflang links and `sitemap.xml`. Never edit `fr/` by hand.
3. **Bring `tools/llms.txt.tpl` up to date** (next section).
4. Both tools with `--check` must pass before the commit.
5. Once the push is live: `node tools/indexnow.mjs <the pages that changed>` (Bing).

## The look follows the brand guidelines

[`docs/charte-graphique.md`](docs/charte-graphique.md) is the brand reference, in French: the logo and its
files (`assets/brand/`), the colours and what each one is for, the type styles, borders and shadows, the
components and their classes, the writing rules, the use in video. Read it before any change to how a page
looks or reads, and before making an image or a video for La Goffinerie.

- Reuse the colours, type styles and classes it lists; do not add a hue, a font or a new kind of shadow.
- The code in production wins: a change to a colour, a font, a component or the logo updates the guidelines
  **in the same commit**.
- Never redraw or recolour the logo: take the inline SVG or a file of `assets/brand/`.

## `llms.txt` must follow the site

`llms.txt` (<https://lagoffinerie.be/llms.txt>) is the summary of the site that AI assistants read: who
La Goffinerie is, the packages and their prices, the services, the work, the contact details. It is
**written** by `prerender-prices.mjs` from `tools/llms.txt.tpl`: edit the template, never `llms.txt`.

Any change that makes one of its sentences false updates the template **in the same commit**:

- a package: its name, what it includes, what the monthly fee covers (the amounts follow `config.js` by
  themselves; a new amount needs its `{key}`, one of `PRICE` in `estimator.js`);
- a service or a service page: added, removed, renamed, what it covers;
- a case: added, removed, renamed, what it shows, its anchor in `work.html`;
- the contact details, the hours, the area served, the languages, the lead time, the payment terms;
- the about page (Simon's role and status) and the topics of the home page FAQ;
- the address of any page it links to.

When in doubt, read the template through: if a sentence is no longer true, fix it. A wrong `llms.txt` is
worse than none, because the assistants repeat it as fact.

## Other traps

- Every price lives in `config.js`; never type an amount in the HTML.
- Every `<img>` has an English `alt` and a French one under `data-i18n-alt` in the page's `FR` dictionary.
- The IndexNow key file at the root (`<key>.txt`) stays published; deleting it breaks every ping.
- Anything that changes what the site measures or stores goes into `cookies.html` first.
