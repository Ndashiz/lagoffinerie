// Run from the site root. The static server serves these URLs from /.
import fs from "node:fs";
import { strict as assert } from "node:assert";
import path from "node:path";
const byURL = new Map();
for (const file of ["sitemap.xml", "extra-sitemap.xml"]) {
  const xml = fs.readFileSync(file, "utf8");
  for (const [, loc] of xml.matchAll(/<loc>(.*?)<\/loc>/g)) {
    const url = new URL(loc);
    const local =
      url.pathname.slice(1) + (url.pathname.endsWith("/") ? "index.html" : "");
    assert(!byURL.has(loc), "Duplicate URL " + loc);
    byURL.set(loc, fs.readFileSync(local, "utf8"));
  }
}
for (const [loc, html] of byURL) {
  assert(
    html.includes('rel="canonical" href="' + loc + '"'),
    "Canonical " + loc,
  );
  // Every indexed document must form a complete, reciprocal language group.
  const current = new URL(loc);
  const read = /^\/read\/(en|fr|nl)\//.test(current.pathname);
  const content = current.pathname.replace(/^\/(?:read\/(?:en|fr|nl)\/|fr\/|nl\/)?/, "");
  const language = current.pathname.match(/^\/(?:read\/)?(fr|nl|en)\//)?.[1] || "en";
  assert(html.includes('<html lang="' + language + '">'), "Language " + loc);
  for (const code of ["en", "fr", "nl", "x-default"]) {
    const lang = code === "x-default" ? "en" : code;
    const prefix = read ? "/read/" + lang + "/" : lang === "en" ? "/" : "/" + lang + "/";
    const target = current.origin + prefix + content;
    assert(byURL.has(target), "Missing translation " + target);
    assert(html.includes('hreflang="' + code + '" href="' + target + '"'), "Alternate " + loc + " → " + target);
  }
  for (const [, json] of html.matchAll(
    /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g,
  ))
    JSON.parse(json);
  const visible = html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, "")
    .replace(/<!--[\s\S]*?-->/g, "");
  for (const [, ref] of visible.matchAll(/\s(?:src|href|poster)="([^"]+)"/g)) {
    const u = new URL(ref, loc);
    if (u.origin !== "https://lagoffinerie.be") continue;
    const filename = path.join(
      ".",
      u.pathname,
      u.pathname.endsWith("/") ? "index.html" : "",
    );
    assert(fs.existsSync(filename), loc + " → " + ref);
  }
}
console.log(
  byURL.size +
    " canonical pages checked, including structured data and local files",
);
