import fs from "node:fs";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
process.chdir(fileURLToPath(new URL("../", import.meta.url)));
const sandbox = { window: {} };
vm.runInNewContext(fs.readFileSync("config.js", "utf8"), sandbox);
const { essentiel, pro } = sandbox.window.LG_CONFIG.packages;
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
    path = nl ? home : "/read/" + lang + "/" + slug + ".html";
  const url = base + path;
  const languages = ["en", "fr", "nl"].map(code => {
    const target = code === "nl" ? "/nl/" : nl ? (code === "fr" ? "/fr/" : "/?lang=en") : path.replace("/"+lang+"/", "/"+code+"/");
    const state = code === lang ? ' aria-current="page"' : '';
    return `<a href="${target}" lang="${code}" hreflang="${code}"${state}>${code.toUpperCase()}</a>`;
  }).join("");
  const contact = nl ? "mailto:info@lagoffinerie.be" : home + "#contact";
  const back = fr ? "Accueil" : nl ? "Start" : "Home",
    quote = fr
      ? "Parler de mon projet"
      : nl
        ? "Mail Simon"
        : "Discuss my project";
  const alt = nl
    ? ["en", "fr", "nl", "x-default"]
        .map(
          (l) =>
            '<link rel="alternate" hreflang="' +
            l +
            '" href="' +
            base +
            (["nl", "fr"].includes(l) ? "/" + l + "/" : "/") +
            '">',
        )
        .join("")
    : ["en", "fr"]
        .map(
          (l) =>
            '<link rel="alternate" hreflang="' +
            l +
            '" href="' +
            base +
            path.replace("/" + lang + "/", "/" + l + "/") +
            '">',
        )
        .join("");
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
  const html = `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><script src="/language.js"></script><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)} · La Goffinerie</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${url}">${alt}
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:image" content="${base}/assets/og.png">
<link rel="icon" href="/favicon.svg"><link rel="stylesheet" href="/read/layout.css?v=252"><script type="application/ld+json">${JSON.stringify(data)}</script></head>
<body><header><a class="brand" href="${home}"><img width="34" height="34" src="/favicon.svg" alt="">La Goffinerie</a><nav><span class="languages">${languages}</span> <a href="${home}#contact">Contact ↗</a></nav></header>
<main><p class="label">${fr ? "Belgique" : nl ? "België" : "Belgium"} / ${type === "CreativeWork" ? (fr ? "Réalisations" : "Work") : type === "Article" ? (fr ? "Conseils" : "Guides") : "La Goffinerie"}</p><h1>${esc(title)}</h1><p class="intro">${esc(desc)}</p>${content}
<a class="primary" href="${contact}">${quote} →</a></main>
<footer><a href="${home}">${back}</a>${nl ? "" : `<a href="${home}work.html">${fr ? "Réalisations" : "Work"}</a><a href="/read/${lang}/guide.html">${fr ? "Conseils" : "Guides"}</a>`}<a href="${nl ? "/" : home}donnees-personnelles.html">${fr ? "Vie privée" : "Privacy"}</a><a href="${nl ? "/" : home}mentions-legales.html">${fr ? "Mentions légales" : nl ? "Legal (EN)" : "Legal"}</a></footer></body></html>\n`;
  urls.push(url);
  save(nl ? "nl/index.html" : path.slice(1), html.replace(/[ ]+$/gm, ""));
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
for (const lang of ["fr", "en"]) {
  const f = lang === "fr",
    home = f ? "/fr/" : "/",
    r = "/read/" + lang + "/";
  for (const [id, name, kind, ...texts] of projects) {
    const [need, solution, result] = texts.slice(f ? 0 : 3);
    const img = (mobile) =>
      `<img width="${mobile ? 390 : 960}" src="/assets/work/${id}${mobile ? "-mobile" : ""}.jpg" alt="${name} · ${mobile ? "mobile" : f ? "ordinateur" : "desktop"}">`;
    write(
      lang,
      id,
      name,
      need,
      `<figure>${img(false)}${img(true)}</figure>
 <h2>${f ? "La solution" : "The solution"}</h2><p>${solution}</p><h2>${f ? "Au quotidien" : "In practice"}</h2><p>${result}</p>
 ${kind === "auto" ? `<video controls playsinline preload="none" poster="/assets/work/${id}.jpg" aria-label="${name} demo" src="/assets/${id}-${lang}.mp4"></video><p>${f ? "Illustration du fonctionnement avec des données fictives." : "Illustration of the workflow with fictional data."}</p>` : ""}
 ${id === "bravoreno" ? '<a href="https://www.bravoreno.be/">bravoreno.be ↗</a>' : ""}
 <p><a href="${home}work.html#${id}">${f ? "Voir les fonctionnalités" : "Explore the features"}</a> · <a href="${home}?project=${encodeURIComponent(name)}#contact">${f ? "Un projet similaire" : "A similar project"} →</a></p>`,
      "CreativeWork",
    );
  }
  for (const city of ["Bruxelles", "Liège"]) {
    const b = city === "Bruxelles",
      en = b ? "Brussels" : city;
    write(
      lang,
      b ? "bruxelles" : "liege",
      f ? "Création de sites web à " + city : "Web design in " + en,
      f
        ? b
          ? "Vous travaillez en français et en néerlandais ? Vos clients doivent trouver le bon service et vous joindre dans leur langue."
          : "Vous vous déplacez entre Liège et Huy ? Aidez le client à vérifier votre zone d’intervention avant de demander un devis."
        : b
          ? "Working in both French and Dutch? Customers need to find the right service and reach you in their language."
          : "Covering Liège and Huy? Help customers check your service area before requesting a quote.",
      `<h2>${f ? "Un exemple concret" : "A practical example"}</h2><p>${f ? (b ? "Pour un cabinet bruxellois, je propose des pages distinctes par langue, un accès clair en transports en commun et un formulaire qui conserve la langue de la demande. Le changement de langue garde la page consultée." : "Pour un artisan, je propose une liste des communes desservies, un bouton d’appel sur mobile et un champ code postal pour préparer les déplacements. Pour Bravo Reno, le travail de référencement local a ciblé Huy et ses environs.") : b ? "For a Brussels practice I would build separate pages per language, add transit directions and preserve the chosen language with every enquiry. Switching languages keeps visitors on the same page." : "For a tradesperson I would list covered towns, add a mobile call button and ask for the postcode to plan visits. For Bravo Reno, local search work focused on Huy and nearby towns."}</p>
 <h2>${f ? "Que préparer pour notre appel ?" : "What to bring to our call"}</h2><p>${f ? (b ? "Vos langues de travail, les services disponibles dans chaque langue et les indications pour accéder à vos locaux." : "Les communes couvertes, vos conditions de déplacement et deux exemples de chantiers que vous pouvez publier.") : b ? "Your working languages, the services available in each and directions to your premises." : "The towns you cover, travel terms and two examples of jobs you have permission to publish."}</p>
 <a href="${r}bravoreno.html">Bravo Reno →</a> · <a href="${home}#pricing">${f ? "Tarifs" : "Pricing"}</a>`,
      "Service",
    );
  }
  write(
    lang,
    "guide",
    f
      ? "Votre site aide-t-il vos clients à vous joindre ?"
      : "Can customers reach you from your website?",
    f
      ? "Ouvrez votre site sur un téléphone. Testez ces quatre points comme si vous découvriez votre entreprise."
      : "Open your site on a phone. Try these four checks as a first-time customer.",
    `<div id="checks">${(f ? ["Dès le premier écran, je comprends le métier et la zone desservie.", "Je peux appeler sans recopier le numéro.", "Le tarif ou la façon de demander un devis est facile à trouver.", "Après un message de test, je reçois la demande et le client voit une confirmation."] : ["The first screen tells me what the business does and where.", "I can call without copying a number.", "I can find prices or see how to get a quote.", "After a test message the business receives the enquiry and the customer sees confirmation."]).map((t) => '<label><input type="checkbox"> ' + t + "</label>").join("")}<output aria-live="polite">0 / 4</output></div>
 <script>const box=document.querySelector('#checks');function tally(){box.querySelector('output').value=box.querySelectorAll(':checked').length+' / 4'}box.onchange=tally;tally()</script>
 <p>${f ? "Commencez par le premier point non coché. Si une demande se perd, testez chaque étape du formulaire jusqu’à la boîte de réception avant de dépenser davantage en publicité." : "Start with the first unchecked point. If an enquiry disappears, trace the form submission through to the inbox before increasing your ad spend."}</p>
 <h2>${f ? "Pour aller plus loin" : "Next steps"}</h2><p><a href="${r}bruxelles.html">Bruxelles</a> · <a href="${r}liege.html">Liège</a> · <a href="${home}ai-automation.html#roi">${f ? "Calculer le temps valorisé" : "Value your time"}</a></p>
 <a href="${home}?audit=1#contact">${f ? "Faire le point pendant l’appel gratuit" : "Discuss the results on a free call"} →</a>`,
  );
}
write(
  "nl",
  "",
  "Websites en automatisering voor Belgische kmo’s",
  "Ik ben Simon Goffin. Ik bouw websites en toepassingen voor zelfstandigen en kleine bedrijven. Je krijgt vooraf een vaste prijs op papier en behoudt de code, de gegevens en de toegang tot je site.",
  `<p><a href="#diensten">Diensten</a> · <a href="#prijzen">Prijzen</a> · <a href="#werk">Projecten</a> · <a href="#contact">Contact</a></p>
<h2 id="diensten">Waarmee kan ik je helpen?</h2>
<h3>Websites en apps</h3><p>Van een overzichtelijke website met contactformulier tot een toepassing op maat. Ik zorg ook voor de hosting en kan het onderhoud overnemen.</p>
<h3>Automatisering met AI</h3><p>Laat aanvragen in je klantenbestand opnemen, offertes voorbereiden of je mailbox elke ochtend samenvatten. We bepalen samen wat je zelf wilt controleren.</p>
<h3>Online vindbaarheid</h3><p>Ik verbeter de structuur van je website en je Google-bedrijfsprofiel. We volgen op welke zoekopdrachten bezoekers en aanvragen opleveren.</p>
<h2 id="prijzen">Wat kost het?</h2><p>De maandbedragen zijn indicatief. Er komt geen btw bij. Het jaarbedrag omvat de bouw en twaalf maandbetalingen.</p>
<h3>Essentiel · € ${essentiel.build}</h3><p>Eén pagina op maat, contactformulier, back-ups en drie maanden onderhoud. Hosting en domeinnaam kosten ongeveer € ${essentiel.monthly} per maand. Eerste jaar circa € ${essentiel.firstYear}.</p>
<h3>Pro · € ${pro.build}</h3><p>Alles van Essentiel, met permanente bewaking, technisch onderhoud en elk kwartaal een nieuwe functie. Ongeveer € ${pro.monthly} per maand. Eerste jaar circa € ${pro.firstYear}.</p>
<h3>Op maat · offerte</h3><p>Voor webshops, reserveringen, koppelingen met Odoo, chatbots of andere automatiseringen.</p>
<section id="vergelijk"><h3>Vergelijk je budget</h3>
<label>Looptijd <select id="months"><option value="12">12 maanden</option><option value="24">24 maanden</option><option value="36">36 maanden</option></select></label>
<output aria-live="polite" id="budget"></output><p>Inclusief de bouw en de maandelijkse kosten bij gelijkblijvende tarieven, zonder extra opties.</p>
<script>
const duration=document.querySelector('#months');
function showBudget(){
 const n=Number(duration.value),eur=new Intl.NumberFormat('nl-BE',{style:'currency',currency:'EUR',maximumFractionDigits:0});
 document.querySelector('#budget').value='Essentiel '+eur.format(${essentiel.build}+n*${essentiel.monthly})+' · Pro '+eur.format(${pro.build}+n*${pro.monthly});
}
duration.onchange=showBudget;showBudget();
</script></section>
<h2 id="werk">Van aanvraag tot opvolging</h2><figure><img src="/assets/work/bravoreno.jpg" alt="Website van Bravo Reno"><img src="/assets/work/bravoreno-mobile.jpg" alt="Mobiele versie van Bravo Reno"></figure>
<p>Bij Bravo Reno wordt elk ingevuld formulier een nieuwe aanvraag in het opvolgsysteem. De elektricien past zijn teksten zelf aan. Bij LazySyndic maakt een vrijwillige syndicus financiële verslagen en organiseert hij vergaderingen in dezelfde toepassing.</p>
<h3>Meer projecten</h3><p>Henry brengt beleggingsrekeningen samen in één dagrapport. Met Scrum Poker vergelijkt een team zijn inschattingen van taken. Virtual Coffee is mijn eigen interactieve cv in een virtueel café.</p>
<p><a href="/fr/work.html">Projecten in het Frans</a> · <a href="/work.html?lang=en">Projecten in het Engels</a></p>
<h2>Hoe verloopt een project?</h2><p>We starten met een vrijblijvend gesprek van 30 minuten. Na je akkoord op de offerte en de planning bouw ik de oplossing. Je volgt het werk en test alles vóór de oplevering. Een project duurt doorgaans drie tot zes weken.</p>
<h2 id="contact">Bespreek je project</h2><p>Vertel me wat je wilt bereiken. Ik antwoord binnen één werkdag. Je kunt me op werkdagen van 9 tot 20 uur bellen.</p><p><a href="tel:+32479487608">+32 479 48 76 08</a> · <a href="https://wa.me/32479487608?text=Hallo%20Simon%2C%20ik%20wil%20graag%20mijn%20project%20bespreken.">WhatsApp</a></p>`,
  "WebPage",
);
save(
  "extra-sitemap.xml",
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    urls.map((u) => "  <url><loc>" + u + "</loc></url>").join("\n") +
    "\n</urlset>\n",
);
