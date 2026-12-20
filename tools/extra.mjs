import fs from "node:fs";
import { fileURLToPath } from "node:url";
process.chdir(fileURLToPath(new URL("../", import.meta.url)));
const base = "https://lagoffinerie.be",
  urls = [];
const esc = (x) =>
  x.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");
function save(path, s) {
  if (process.argv.includes("--check")) {
    if (fs.readFileSync(path, "utf8") !== s) throw Error(path + " is outdated");
  } else fs.writeFileSync(path, s);
}
function write(lang, slug, title, desc, content, type = "Article") {
  const fr = lang === "fr",
    nl = lang === "nl",
    home = fr ? "/fr/" : nl ? "/nl/" : "/",
    path = "/read/" + lang + "/" + slug + ".html";
  const url = base + path;
  const languages = ["en", "fr", "nl"].map(code => {
    const target = path.replace("/"+lang+"/", "/"+code+"/");
    const state = code === lang ? ' aria-current="page"' : '';
    return `<a href="${target}" lang="${code}" hreflang="${code}"${state}>${code.toUpperCase()}</a>`;
  }).join("");
  const contact = home + "#contact";
  const back = fr ? "Accueil" : nl ? "Start" : "Home",
    quote = fr
      ? "Parler de mon projet"
      : nl
        ? "Mijn project bespreken"
        : "Discuss my project";
  const alt = ["en","fr","nl","x-default"].map(code => {
    const target=path.replace("/"+lang+"/", "/"+(code==="x-default"?"en":code)+"/");
    return `<link rel="alternate" hreflang="${code}" href="${base+target}">`;
  }).join("");
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": type,
        name: title,
        description: desc,
        url,
        inLanguage: lang,
        ...(type === "Service"
          ? {
              areaServed: slug === "liege" ? "Liège" : "Bruxelles",
              provider: {
                "@type": "ProfessionalService",
                name: "La Goffinerie",
                url: base + "/",
              },
            }
          : { author: { "@type": "Person", name: "Simon Goffin" } }),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [back, title].map((name, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name,
          item: i ? url : base + home,
        })),
      },
    ],
  };
  const html = `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><script src="/language.js?v=253"></script><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)} · La Goffinerie</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${url}">${alt}
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:image" content="${base}/assets/og.png">
<link rel="icon" href="/favicon.svg"><link rel="stylesheet" href="/read/layout.css?v=252"><script type="application/ld+json">${JSON.stringify(data)}</script></head>
<body><header><a class="brand" href="${home}"><img width="34" height="34" src="/favicon.svg" alt="">La Goffinerie</a><nav><span class="languages">${languages}</span> <a href="${home}#contact">Contact ↗</a></nav></header>
<main><p class="label">${fr ? "Belgique" : nl ? "België" : "Belgium"} / ${type === "CreativeWork" ? (fr ? "Réalisations" : nl ? "Projecten" : "Work") : type === "Article" ? (fr ? "Conseils" : nl ? "Gidsen" : "Guides") : "La Goffinerie"}</p><h1>${esc(title)}</h1><p class="intro">${esc(desc)}</p>${content}
<a class="primary" href="${contact}">${quote} →</a></main>
<footer><a href="${home}">${back}</a><a href="${home}work.html">${fr ? "Réalisations" : nl ? "Projecten" : "Work"}</a><a href="/read/${lang}/guide.html">${fr ? "Conseils" : nl ? "Gidsen" : "Guides"}</a><a href="${home}donnees-personnelles.html">${fr ? "Vie privée" : "Privacy"}</a><a href="${home}mentions-legales.html">${fr ? "Mentions légales" : nl ? "Wettelijke vermeldingen" : "Legal"}</a></footer></body></html>\n`;
  urls.push(url);
  save(path.slice(1), html.replace(/[ ]+$/gm, ""));
}
const projects = [
  [
    "bravoreno",
    "Bravo Reno",
    "site",
    "Quand une porte est bloquée, le visiteur doit pouvoir appeler immédiatement.",
    "Un site mobile met l’appel en évidence. Le professionnel modifie ses contenus et les demandes écrites créent une fiche de suivi.",
    "L’électricien reçoit un e-mail et retrouve la demande dans son outil de suivi sans la recopier.",
    "Someone locked out needs to call immediately.",
    "The mobile site gives calls priority. The electrician edits the content and enquiries create leads.",
    "Each form submission reaches the electrician by email and enters the follow-up tool without retyping.",
  ],
  [
    "lazysyndic",
    "LazySyndic",
    "auto",
    "Un syndic bénévole doit réunir comptes, rapports et assemblées sans multiplier les fichiers.",
    "Les transactions sont classées par catégorie. Les données alimentent les rapports et la plateforme gère les convocations.",
    "Le syndic prépare ses rapports et organise les assemblées depuis le même espace.",
    "A volunteer building manager needs to handle accounts, reports and meetings without juggling files.",
    "Transactions are categorised for financial reports. The same platform handles meeting invitations.",
    "The manager prepares reports and runs meetings from one workspace.",
  ],
  [
    "henry",
    "Henry",
    "auto",
    "Les comptes d’un investisseur sont répartis entre plusieurs plateformes.",
    "Henry regroupe les comptes, conserve les mouvements et prépare un rapport quotidien.",
    "Chaque matin, une seule synthèse permet de consulter les positions et leur historique.",
    "An investor has accounts on several platforms.",
    "Henry consolidates the accounts, records transactions and prepares a daily report.",
    "One morning summary brings positions and their history together.",
  ],
  [
    "scrumpoker",
    "Scrum Poker",
    "app",
    "Une équipe informatique souhaite structurer ses estimations de tâches.",
    "Les participants choisissent une carte de la suite de Fibonacci, puis comparent leurs estimations.",
    "Les écarts deviennent le point de départ de la discussion. L’historique sert de référence pour les prochaines tâches.",
    "An IT team needs a consistent way to estimate tasks.",
    "Participants pick Fibonacci cards and compare estimates.",
    "Differences start the discussion. Previous scores provide a reference for the next task.",
  ],
  [
    "virtualcoffee",
    "Virtual Coffee",
    "app",
    "Pour mon CV personnel, je voulais laisser le visiteur choisir ce qu’il découvre.",
    "Un café virtuel en 3D sert de décor à une présentation interactive de mon parcours.",
    "Le visiteur explore les sujets qui l’intéressent à son rythme.",
    "For my own résumé, I wanted visitors to choose what to explore.",
    "A virtual 3D café hosts an interactive tour of my background.",
    "Visitors can explore the subjects they care about at their own pace.",
  ],
];
const projectsNL={
  bravoreno:["Wie voor een geblokkeerde deur staat, wil meteen kunnen bellen.","De mobiele website zet de belknop centraal. De vakman beheert zelf de inhoud. Schriftelijke aanvragen worden automatisch geregistreerd.","De elektricien krijgt een e-mail en ziet de aanvraag in zijn opvolgingssysteem zonder iets over te typen."],
  lazysyndic:["Een vrijwillige syndicus beheert de rekeningen en vergaderingen van een mede-eigendom.","Transacties worden ingedeeld en verwerkt in financiële rapporten. Hetzelfde platform verstuurt uitnodigingen voor vergaderingen.","De syndicus bereidt rapporten voor en organiseert vergaderingen vanuit één omgeving."],
  henry:["Een belegger heeft rekeningen op verschillende platformen.","Henry brengt de rekeningen samen, bewaart de verrichtingen en maakt een dagrapport.","Elke ochtend krijgt de belegger één overzicht van zijn posities en hun historiek."],
  scrumpoker:["Een IT-team wil taken op een consistente manier inschatten.","De deelnemers kiezen een kaart uit de Fibonacci-reeks en vergelijken hun schattingen.","Verschillen brengen het gesprek op gang. De vorige scores dienen als referentie voor nieuwe taken."],
  virtualcoffee:["Voor mijn cv wilde ik bezoekers zelf laten kiezen wat ze ontdekken.","Een virtueel 3D-café vormt het decor voor een interactieve kennismaking met mijn loopbaan.","Bezoekers verkennen de onderwerpen die hen interesseren op hun eigen tempo."]
};
if (!process.argv.includes("--check")) fs.mkdirSync("read/nl",{recursive:true});
for (const lang of ["fr", "en", "nl"]) {
  const nl=lang==="nl";
  const f = lang === "fr",
    home = nl ? "/nl/" : f ? "/fr/" : "/",
    r = "/read/" + lang + "/";
  for (const [id, name, kind, ...texts] of projects) {
    const [need, solution, result] = nl ? projectsNL[id] : texts.slice(f ? 0 : 3);
    const img = (mobile) =>
      `<img width="${mobile ? 390 : 960}" src="/assets/work/${id}${mobile ? "-mobile" : ""}.jpg" alt="${name} · ${mobile ? (nl ? "smartphone" : "mobile") : f ? "ordinateur" : "desktop"}">`;
    write(
      lang,
      id,
      name,
      need,
      `<figure>${img(false)}${img(true)}</figure>
 <h2>${nl ? "De oplossing" : f ? "La solution" : "The solution"}</h2><p>${solution}</p><h2>${nl ? "In de praktijk" : f ? "Au quotidien" : "In practice"}</h2><p>${result}</p>
 ${kind === "auto" ? `<video controls playsinline preload="none" poster="/assets/work/${id}.jpg" aria-label="${name} demo" src="/assets/${id}-${lang}.mp4"></video><p>${nl ? "Voorbeeld van de werking met fictieve gegevens." : f ? "Illustration du fonctionnement avec des données fictives." : "Illustration of the workflow with fictional data."}</p>` : ""}
 ${id === "bravoreno" ? '<a href="https://www.bravoreno.be/">bravoreno.be ↗</a>' : ""}
 <p><a href="${home}work.html#${id}">${nl ? "Bekijk de functies" : f ? "Voir les fonctionnalités" : "Explore the features"}</a> · <a href="${home}?project=${encodeURIComponent(name)}#contact">${nl ? "Een gelijkaardig project" : f ? "Un projet similaire" : "A similar project"} →</a></p>`,
      "CreativeWork",
    );
  }
  for (const city of ["Bruxelles", "Liège"]) {
    const b = city === "Bruxelles",
      en = b ? "Brussels" : city;
    write(
      lang,
      b ? "bruxelles" : "liege",
      nl ? "Webdesign in "+(b?"Brussel":"Luik") : f ? "Création de sites web à " + city : "Web design in " + en,
      nl ? (b ? "Werk je in het Nederlands en het Frans? Klanten moeten in hun eigen taal de juiste dienst vinden en je kunnen contacteren." : "Werk je tussen Luik en Hoei? Laat klanten vóór hun offerteaanvraag zien waar je actief bent.") : f
        ? b
          ? "Vous travaillez en français et en néerlandais ? Vos clients doivent trouver le bon service et vous joindre dans leur langue."
          : "Vous vous déplacez entre Liège et Huy ? Aidez le client à vérifier votre zone d’intervention avant de demander un devis."
        : b
          ? "Working in both French and Dutch? Customers need to find the right service and reach you in their language."
          : "Covering Liège and Huy? Help customers check your service area before requesting a quote.",
      `<h2>${nl ? "Een praktisch voorbeeld" : f ? "Un exemple concret" : "A practical example"}</h2><p>${nl ? (b ? "Voor een Brusselse praktijk maak ik aparte pagina’s per taal, met een routebeschrijving voor het openbaar vervoer en een formulier dat de taal van de aanvraag onthoudt. Wie van taal wisselt, blijft op dezelfde pagina." : "Voor een vakman vermeld ik de gemeenten waar hij werkt, voeg ik een mobiele belknop toe en vraag ik de postcode om verplaatsingen te plannen. Voor Bravo Reno richtte ik de lokale SEO op Hoei en omstreken.") : f ? (b ? "Pour un cabinet bruxellois, je propose des pages distinctes par langue, un accès clair en transports en commun et un formulaire qui conserve la langue de la demande. Le changement de langue garde la page consultée." : "Pour un artisan, je propose une liste des communes desservies, un bouton d’appel sur mobile et un champ code postal pour préparer les déplacements. Pour Bravo Reno, le travail de référencement local a ciblé Huy et ses environs.") : b ? "For a Brussels practice I would build separate pages per language, add transit directions and preserve the chosen language with every enquiry. Switching languages keeps visitors on the same page." : "For a tradesperson I would list covered towns, add a mobile call button and ask for the postcode to plan visits. For Bravo Reno, local search work focused on Huy and nearby towns."}</p>
 <h2>${nl ? "Wat bereid je voor op ons gesprek?" : f ? "Que préparer pour notre appel ?" : "What to bring to our call"}</h2><p>${nl ? (b ? "Je werktalen, de diensten per taal en de route naar je praktijk." : "De gemeenten waar je werkt, de verplaatsingsvoorwaarden en twee voorbeelden van opdrachten die je mag publiceren.") : f ? (b ? "Vos langues de travail, les services disponibles dans chaque langue et les indications pour accéder à vos locaux." : "Les communes couvertes, vos conditions de déplacement et deux exemples de chantiers que vous pouvez publier.") : b ? "Your working languages, the services available in each and directions to your premises." : "The towns you cover, travel terms and two examples of jobs you have permission to publish."}</p>
 <a href="${r}bravoreno.html">Bravo Reno →</a> · <a href="${home}#pricing">${nl ? "Tarieven" : f ? "Tarifs" : "Pricing"}</a>`,
      "Service",
    );
  }
  write(
    lang,
    "guide",
    nl ? "Kunnen klanten je via je website bereiken?" : f
      ? "Votre site aide-t-il vos clients à vous joindre ?"
      : "Can customers reach you from your website?",
    nl ? "Open je website op een smartphone en test deze vier punten alsof je je zaak voor het eerst ontdekt." : f
      ? "Ouvrez votre site sur un téléphone. Testez ces quatre points comme si vous découvriez votre entreprise."
      : "Open your site on a phone. Try these four checks as a first-time customer.",
    `<div id="checks">${(nl ? ["Ik zie meteen wat de zaak doet en waar.","Ik kan bellen zonder het nummer over te typen.","Ik vind de tarieven of zie hoe ik een offerte aanvraag.","Na een testbericht ontvangt de zaak de aanvraag en ziet de klant een bevestiging."] : f ? ["Dès le premier écran, je comprends le métier et la zone desservie.", "Je peux appeler sans recopier le numéro.", "Le tarif ou la façon de demander un devis est facile à trouver.", "Après un message de test, je reçois la demande et le client voit une confirmation."] : ["The first screen tells me what the business does and where.", "I can call without copying a number.", "I can find prices or see how to get a quote.", "After a test message the business receives the enquiry and the customer sees confirmation."]).map((t) => '<label><input type="checkbox"> ' + t + "</label>").join("")}<output aria-live="polite">0 / 4</output></div>
 <script>const box=document.querySelector('#checks');function tally(){box.querySelector('output').value=box.querySelectorAll(':checked').length+' / 4'}box.onchange=tally;tally()</script>
 <p>${nl ? "Begin met het eerste punt dat je niet hebt aangevinkt. Gaat een aanvraag verloren? Controleer elke stap van het formulier tot de mailbox vóór je meer uitgeeft aan advertenties." : f ? "Commencez par le premier point non coché. Si une demande se perd, testez chaque étape du formulaire jusqu’à la boîte de réception avant de dépenser davantage en publicité." : "Start with the first unchecked point. If an enquiry disappears, trace the form submission through to the inbox before increasing your ad spend."}</p>
 <h2>${nl ? "Volgende stappen" : f ? "Pour aller plus loin" : "Next steps"}</h2><p><a href="${r}bruxelles.html">${nl?"Brussel":"Bruxelles"}</a> · <a href="${r}liege.html">${nl?"Luik":"Liège"}</a> · <a href="${home}ai-automation.html#roi">${nl ? "Bereken je tijdwinst" : f ? "Calculer le temps valorisé" : "Value your time"}</a></p>
 <a href="${home}?audit=1#contact">${nl ? "Bespreek het resultaat in een gratis gesprek" : f ? "Faire le point pendant l’appel gratuit" : "Discuss the results on a free call"} →</a>`,
  );
}
save(
  "extra-sitemap.xml",
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    urls.map((u) => "  <url><loc>" + u + "</loc></url>").join("\n") +
    "\n</urlset>\n",
);
