# Charte graphique de La Goffinerie

La référence visuelle et éditoriale du site, pour toute personne ou tout agent (Claude Code, Codex…) qui
touche à une page, à une image ou à une vidéo de La Goffinerie.

- Les valeurs viennent de la feuille de style d'`index.html` (bloc `:root` et règles) ; `enhance.css` et
  `read/layout.css` reprennent la même palette. Si la charte et le code divergent, le code en production fait foi : corriger la charte dans le même commit.
- Les règles marquées **(charte)** ne sont pas dans le code : ce sont des conventions fixées ici.
- Les fichiers du logo sont dans [`assets/brand/`](../assets/brand/).

La Goffinerie est le studio indépendant de Simon, en Belgique : sites web, IA et automatisation, domotique.
Son identité s'appelle « papier et formes » : un fond crème, trois formes géométriques en couleurs franches,
des bords nets et des ombres décalées, dans un esprit Bauhaus.

## 1. Principes

- **Le papier d'abord.** La page est en `--paper`, le texte en `--ink`. La couleur vient en accent, jamais en
  fond général, sauf pour une section entière qui porte la couleur d'un service.
- **Trois formes, trois couleurs.** Le triangle est `--yellow`, le carré arrondi est `--blue`, le rond est
  `--red`. Ces trois formes servent de logo, de pictogrammes et d'ornement.
- **Des bords nets.** Une carte se dessine avec une bordure `--ink` de 2 px et, au survol, une ombre décalée
  sans flou. Aucun dégradé décoratif.
- **Une action par écran.** Un seul bouton `--blue` à la fois ; les autres boutons restent blancs.
- **Toujours clair.** L'identité n'a qu'un thème clair (`color-scheme: light only`). Ne pas en dériver de
  mode sombre.

## 2. Logo

Le logo se compose d'un symbole (trois formes qui se chevauchent) et du nom « La Goffinerie ».

### Construction du symbole

Le symbole se dessine dans une grille de 120 × 112 unités.

| Forme | Couleur | Géométrie |
|---|---|---|
| Triangle | `#EDAF2F` | sommet en (62, 6), base de (22, 80) à (102, 80) |
| Carré arrondi | `#2823EE` | 58 × 58, coin supérieur gauche en (12, 48), rayon 15 |
| Rond | `#E2452C` | centre en (90, 78), rayon 27 |

Les formes se superposent dans cet ordre et se mélangent en mode « produit » (`mix-blend-mode: multiply`).
Les zones de recouvrement sombres font partie du logo ; ne pas les supprimer ni les éclaircir.

| Recouvrement | Couleur obtenue |
|---|---|
| Triangle × carré | `#25182C` |
| Triangle × rond | `#D22F08` |
| Carré × rond | `#230929` |

Le symbole en ligne, tel que les pages l'utilisent :

```html
<svg viewBox="0 0 120 112" xmlns="http://www.w3.org/2000/svg" style="isolation:isolate" aria-hidden="true">
  <path d="M62 6 L102 80 L22 80 Z" fill="#EDAF2F" style="mix-blend-mode:multiply"/>
  <rect x="12" y="48" width="58" height="58" rx="15" fill="#2823EE" style="mix-blend-mode:multiply"/>
  <circle cx="90" cy="78" r="27" fill="#E2452C" style="mix-blend-mode:multiply"/>
</svg>
```

### Le nom

Le nom s'écrit « La Goffinerie », en Sora 800, avec ses deux majuscules. Il est en `--ink` sur fond clair et
en blanc sur fond sombre.

| Version | Proportions |
|---|---|
| Horizontale | corps du nom = 0,57 × hauteur du symbole ; écart = un tiers de la hauteur du symbole ; interlettrage −0,01 em. Dans la barre : symbole 32 × 30 px, écart 10 px, nom en 17 px. |
| Verticale | nom centré sous le symbole ; corps du nom = 0,176 × largeur du symbole ; écart = 0,12 × largeur du symbole ; interlettrage −0,02 em. |

### Fichiers

| Fichier | Usage |
|---|---|
| [`favicon.svg`](../favicon.svg) | symbole tel que le site le sert, en mode « produit » |
| [`assets/brand/logo-symbole.svg`](../assets/brand/logo-symbole.svg) | symbole vectoriel, recouvrements en couleurs pleines ; pour l'impression et les outils qui ignorent les modes de fusion |
| [`assets/brand/logo-symbole.png`](../assets/brand/logo-symbole.png) | symbole seul, fond transparent, 2260 × 2160 |
| [`assets/brand/logo-horizontal-encre.png`](../assets/brand/logo-horizontal-encre.png) | version horizontale, nom en noir, fond transparent, pour fond clair, 3144 × 694 |
| [`assets/brand/logo-horizontal-blanc.png`](../assets/brand/logo-horizontal-blanc.png) | version horizontale, nom en blanc, fond transparent, pour fond sombre, 3144 × 694 |
| [`assets/brand/logo-vertical-encre.png`](../assets/brand/logo-vertical-encre.png) | version verticale, nom en noir, fond transparent, 1823 × 1892 |
| [`assets/brand/logo-vertical-blanc.png`](../assets/brand/logo-vertical-blanc.png) | version verticale, nom en blanc, fond transparent, 1823 × 1892 |
| [`assets/brand/carton-4k-fond-papier.png`](../assets/brand/carton-4k-fond-papier.png) | plan 16:9 en 3840 × 2160 sur fond papier, pour ouvrir ou fermer une vidéo |

### Zone de protection et taille minimale (charte)

- Laisser autour du logo un espace vide égal au rayon du rond, soit environ un quart de la largeur du symbole.
- Avec le nom, le symbole mesure au moins 24 px de haut à l'écran. Seul, il descend jusqu'à 16 px.
- En dessous de 24 px, utiliser le symbole seul.

### Fonds

- Fond `--paper`, `--paper-2` ou blanc : version « encre ».
- Fond `--ink` ou image sombre : version « blanc ». Le symbole garde ses couleurs, mais le carré bleu y
  ressort peu (2,2:1) : préférer un fond clair quand le choix existe.
- Fond `--blue`, `--red` ou `--yellow` : ne pas poser le symbole en couleurs, une de ses formes disparaîtrait.
  Écrire le nom seul, en `--paper` sur bleu ou en `--ink` sur jaune.
- Photo ou vidéo chargée : poser le logo sur un aplat `--paper` ou `--ink`.

### À ne pas faire

- Changer la couleur d'une forme, ou passer le symbole en une seule couleur.
- Déplacer, séparer ou faire pivoter les formes.
- Étirer le logo, lui ajouter un contour, une ombre ou un dégradé.
- Écrire le nom dans une autre police, tout en capitales ou tout en minuscules.

## 3. Couleurs

### Variables du site (`:root`)

| Variable | Valeur | Rôle |
|---|---|---|
| `--blue` | `#2823EE` | carré du logo ; bouton principal ; contour de focus ; service « Sites web » |
| `--red` | `#E2452C` | rond du logo ; petits traits d'accent ; service « IA et automatisation » |
| `--yellow` | `#EDAF2F` | triangle du logo ; badges ; sélection de texte ; ombres décalées |
| `--paper` | `#FAF8F2` | fond de page |
| `--paper-2` | `#F3F0E6` | fond secondaire |
| `--ink` | `#151515` | texte, titres, bordures des cartes |
| `--ink-2` | `#3D4046` | texte secondaire, chapeaux, surtitres |
| `--line` | `#15151522` | filets et bordures fines (`--ink` à 13 %) |

### Valeurs sans variable

| Valeur | Rôle |
|---|---|
| `#FFFFFF` | fond des boutons et des cartes ; texte sur bleu |
| `#1D19D8` | bouton principal au survol |
| `#6F6F6F` | texte d'appoint des forfaits et de la FAQ |
| `#F4F3FB`, `#FBF2EF` | fond de l'accueil quand le service affiché est « Sites web » (bleuté) ou « IA » (rosé) ; nulle part ailleurs |
| `#FCFBF7` | fond d'un forfait non recommandé |
| `#F5F5F3` | fond de la section FAQ |
| `#F3BD4C` | bouton jaune du forfait recommandé, au survol |
| `#25D366`, `#0A66C2` | ronds de contact WhatsApp et LinkedIn, dans leur couleur de marque |

### Règles d'emploi

- Le fond est `--paper`. `--paper-2` distingue une zone sans la séparer par un filet.
- `--blue` porte l'action : bouton principal, lien d'action, focus clavier.
- `--red` et `--yellow` restent des accents : un trait de 26 × 2 px devant un surtitre, un badge, un
  soulignement dessiné, une ombre décalée.
- Chaque service a sa couleur : `--blue` pour les sites web, `--red` pour l'IA et l'automatisation. Une
  réalisation porte la couleur de son service principal. La domotique n'a pas de couleur propre.
- Une section entière peut passer en `--blue` ou en `--red`, avec le texte en `--paper` : c'est le cas des
  réalisations.
- Ne pas introduire de nouvelle teinte sans l'ajouter ici.

### Lisibilité

| Texte | Fond | Contraste | Emploi |
|---|---|---|---|
| `--ink` | `--paper` | 17,2:1 | tout texte |
| `--ink-2` | `--paper` | 9,8:1 | tout texte |
| blanc | `--blue` | 8,2:1 | tout texte |
| `--blue` | `--paper` | 7,7:1 | tout texte |
| `--ink` | `--yellow` | 9,4:1 | tout texte |
| `#6F6F6F` | `--paper` | 4,7:1 | tout texte |
| blanc | `--red` | 4,1:1 | titres de 24 px et plus seulement |
| `--red` | `--paper` | 3,9:1 | titres de 24 px et plus, traits et pictogrammes |
| `--yellow` | `--paper` | 1,8:1 | jamais en texte |
| `--blue` | `--ink` | 2,2:1 | jamais |

## 4. Typographie

Trois familles, chargées depuis Google Fonts.

| Famille | Variable | Emploi | Graisses chargées |
|---|---|---|---|
| Sora | `--disp` | titres, nom du logo, boutons, prix | 500, 600, 700, 800 |
| Instrument Sans | `--sans` | texte courant | 400, 500, 600, italique 400 |
| JetBrains Mono | `--mono` | surtitres, étiquettes, badges | 400, 500, 600 |

| Style | Famille | Corps | Graisse | Interligne | Interlettrage | Emploi |
|---|---|---|---|---|---|---|
| Titre d'accueil (`.hero h1`) | Sora | 34 à 63 px | 800 | 1,16 | −0,02 em | une fois, en haut de l'accueil |
| Titre de section (`h2`) | Sora | 28 à 42 px | 800 | 1,12 | −0,015 em | 24 caractères par ligne au plus |
| Prix (`.pk-price b`) | Sora | 46 à 62 px | 800 | 1 | −0,04 em | prix d'un forfait |
| Nom de forfait (`.pk h3`) | Sora | 40 px | 800 | 1,05 | −0,03 em | |
| Titre de carte (`.card h3`) | Sora | 18 px | 700 | 1,12 | −0,015 em | |
| Nom dans la barre (`.logo-txt`) | Sora | 17 px | 800 | 1 | −0,01 em | |
| Bouton (`.btn`) | Sora | 15 px | 600 | 1,2 | | |
| Chapeau (`.sub`) | Instrument Sans | 17,5 px | 400 | 1,6 | | en `--ink-2`, 58 caractères par ligne au plus |
| Texte courant (`body`) | Instrument Sans | 16 px | 400 | 1,6 | | |
| Texte de carte (`.card p`) | Instrument Sans | 15 px | 400 | 1,6 | | en `--ink-2` |
| Surtitre (`.kick`) | JetBrains Mono | 11,5 px | 600 | | 0,18 em | capitales, précédé d'un trait rouge de 26 × 2 px |
| Puce (`.chip`) | JetBrains Mono | 11,5 px | 500 | | | |
| Badge (`.pk-badge`) | JetBrains Mono | 11 px | 600 | | 0,12 em | capitales, sur `--yellow` |
| Étiquette de carte (`.card .tag`) | JetBrains Mono | 10,5 px | 600 | | 0,14 em | capitales |

- Les capitales sont réservées aux textes en JetBrains Mono.
- Le titre d'accueil met le service en avant dans un bloc de couleur (`--blue` ou `--red`, texte blanc) et
  souligne la fin de la phrase d'un trait dessiné à la main.

## 5. Formes, bordures et ombres

| Élément | Bordure | Rayon | Ombre |
|---|---|---|---|
| Carte (`.card`) | 2 px `--ink` | 16 px | au survol : `7px 7px 0 var(--ink)`, la carte se décale de 3 px vers le haut et la gauche |
| Bouton (`.btn`) | 1 px `--ink` à 18 % | 10 px | `0 1px 2px rgba(21,21,21,.06)` |
| Bouton principal (`.btn.primary`) | 1 px `--blue` | 10 px | `0 1px 2px rgba(21,21,21,.2), 0 10px 24px -10px rgba(40,35,238,.65)` |
| Panneau illustré (`.mart`) | 2 px `--ink` | 20 px | `8px 8px 0 var(--yellow)` |
| Film d'accueil (`.film`) | 2 px `--ink`, puis un cadre de 10 px bleu, rouge et jaune | 26 px | `8px 8px 0 var(--ink)` |
| Portrait (`.avatar`) | 2 px `--ink` | 20 px | `6px 6px 0 var(--red)` |
| Forfait (`.pk`) | 1 px `--ink` à 10 % | 28 px | `0 1px 2px rgba(21,21,21,.04), 0 24px 48px -30px rgba(21,21,21,.25)` |
| Carte du formulaire (`.ccard`) | 1 px `--ink` à 10 % | 22 px | `0 1px 2px rgba(21,21,21,.04), 0 28px 56px -32px rgba(21,21,21,.35)` |
| Champ de formulaire | 1 px `--ink` à 16 % | 10 px | aucune |
| Puce, badge | 1,5 px `--line` ou aucune | 999 px | aucune |

- Une ombre décalée n'a pas de flou et prend une couleur de la palette : `--ink`, `--red` ou `--yellow`.
- Les ombres douces sont réservées aux boutons, aux forfaits et à la carte du formulaire.
- Le focus clavier est un contour `--blue` de 3 px, décalé de 3 px (4 px sur un bouton) ; 2 px, décalé de
  1 px, sur un champ de formulaire. Sur une section bleue ou rouge, le contour est blanc.
- Les formes du logo servent d'ornement : en grand derrière un titre, en petit comme pictogramme de service.

## 6. Mise en page

- Le contenu tient dans une colonne de 1060 px (`.wrap`), avec 28 px de marge latérale.
- Chaque section a 88 px d'espace au-dessus et au-dessous.
- La barre de navigation est fixe : 66 px de haut, 60 px sous 900 px de large, où une barre basse reprend
  les liens.
- Une carte a 24 px de marge intérieure verticale et 22 px horizontale.
- Vérifier toute page à la largeur d'un ordinateur et à 390 px.

## 7. Mouvement

- Les entrées utilisent la courbe `cubic-bezier(.2,.8,.2,1)`, entre 0,45 s et 0,9 s.
- Les survols durent de 0,15 s à 0,2 s : un bouton monte de 1 px, une carte se décale de 3 px et reçoit son
  ombre.
- Les changements de couleur d'un service à l'autre durent 0,6 s.
- L'intro du site fait arriver les trois formes en volume, les pose en couches, puis les aplatit en logo.
  Elle ne joue qu'une fois par onglet.
- Avec `prefers-reduced-motion`, rien ne bouge : pas d'intro, pas de défilement automatique.

## 8. Iconographie

- Les icônes sont des tracés SVG au trait, écrits en ligne dans les pages : grille de 16 ou 24 unités,
  épaisseur 1,5 à 2,2, extrémités et angles arrondis, en `currentColor`.
- Reprendre une icône déjà présente dans `index.html` avant d'en dessiner une nouvelle.
- Les pictogrammes de service sont les formes du logo, jamais des icônes au trait : carré `--blue` pour les
  sites web, rond `--red` pour l'IA et l'automatisation, maison au trait `--ink` avec une porte bleue pour la
  domotique.
- Les ronds de contact portent chacun une couleur pleine avec l'icône en blanc : appel en `--blue`, e-mail en
  `--red`, WhatsApp et LinkedIn dans leur couleur de marque.

## 9. Composants

Les styles sont dans `index.html`. Reprendre ces classes plutôt que d'en écrire de nouvelles.

| Composant | Classes | Règles |
|---|---|---|
| Barre de navigation | `.topnav`, `.nlinks`, `.langsw` | Fond papier translucide, filet `--ink` de 2 px en bas. Quatre liens d'un mot au plus. Au survol, un trait bleu de 2 px se trace sous le lien. Un seul bouton bleu. |
| Bouton | `.btn`, `.btn.primary` | Plat, fine bordure, ombre douce. Le bouton principal est bleu, une seule fois par écran. Libellé à l'infinitif. Jamais rouge ni jaune. |
| Surtitre | `.kick` | Deux à quatre mots au-dessus d'un titre, sans point final. Trait rouge par défaut ; sur l'accueil, il prend la couleur du service affiché. |
| Titre d'accueil | `.hero h1 .rot b`, `.u` | Le service dans un bloc bleu ou rouge, texte blanc ; fin de phrase soulignée d'un trait dessiné. Jamais de bloc jaune. |
| Film d'accueil | `.film`, `.film-btn` | Le film de présentation, dans la langue de la page. Il tourne sans le son, s'arrête hors de l'écran et avec « Mettre en pause ». Le bouton le relance du début avec la voix et les commandes du navigateur. Immobile avec `prefers-reduced-motion`. |
| Carte | `.card`, `.card .tag` | Blanche, bordure `--ink` de 2 px. Une étiquette facultative, un titre court, une ou deux phrases. Pas d'ombre floue, pas de bordure colorée sur un seul côté. |
| Puce et badge | `.chip`, `.pk-badge` | Deux à cinq mots. Un seul badge jaune par vue. |
| Formulaire | `.ccard`, `.lform`, `.frow` | Une étiquette au-dessus de chaque champ, un exemple en texte d'aide, « (facultatif) » sur les champs non requis. Bouton bleu pleine largeur. Une note dit qui répond et sous quel délai. |
| Ronds de contact | `.clinks` | Ronds de 48 px, icône blanche. Chaque lien porte un nom accessible complet. |
| FAQ | `.faq-ed`, `.fq`, `.fe-*` | Questions numérotées, formulées comme le visiteur les poserait, une seule ouverte à la fois. Le rond « + » tourne de 45° et passe en blanc sur noir. |
| Forfait | `.pk`, `.pk.rec`, `.pk-*` | Nom, phrase, prix en très grand avec « TTC », coût mensuel, bouton, liste. Un seul forfait recommandé : bleu, bouton jaune, badge « Recommandé ». Les prix viennent de `config.js`. |
| Réalisation | `.wk`, `.wk-*` | Section entière dans la couleur du service. Capture 16:9 dans un cadre de navigateur, capture de téléphone, étiquette, nom, deux phrases, trois points, lien. La barre du projet en cours se remplit en 6 s. |

## 10. Rédaction

- Simon parle à la première personne et vouvoie le lecteur : « Je suis Simon. Je crée votre site, développe
  vos outils IA, automatise vos tâches et connecte votre maison. »
- Les titres sont des phrases courtes, en minuscules après la première lettre, terminées par un point :
  « Votre projet en six étapes. »
- Les boutons commencent par un verbe à l'infinitif : « Décrire mon projet », « Voir des exemples »,
  « Demander un devis ».
- Les prix sont écrits en chiffres, dès le premier écran : « Un site vitrine dès 700 € ».
- Les promesses sont concrètes et vérifiables : « Premier échange gratuit · Prix fixé par écrit avant de
  commencer ».
- Le point médian sépare deux mentions courtes : « Studio indépendant · Belgique ».
- Les citations et les noms de boutons prennent des guillemets français.
- Chaque texte existe en anglais, en français et en néerlandais.

## 11. Vidéo (charte)

- Utiliser les fichiers PNG d'`assets/brand/` : ils ont un fond transparent et se posent en incrustation.
- Ouvrir ou fermer une vidéo avec `carton-4k-fond-papier.png`.
- En incrustation, placer le logo dans un coin, à 5 % des bords de l'image, avec une hauteur de 6 à 8 % de
  celle de l'image.
- Sur une image sombre, prendre une version « blanc » ; sur une image claire, une version « encre ».
- Sur une image chargée, glisser un aplat papier ou noir sous le logo.
- Les titres incrustés sont en Sora 800, les sous-titres en Instrument Sans, sur fond papier ou noir.

## 12. Écarts connus

Ces valeurs sont en production et restent sous les seuils d'accessibilité habituels (4,5:1 pour le texte,
3:1 pour un contour de champ). Ne pas les reprendre ailleurs ; les corriger si la page concernée est
retravaillée.

| Élément | Valeur | Contraste |
|---|---|---|
| Texte d'aide des champs | `#8A8D96` sur `--paper` | 3,1:1 |
| Bordure des champs | `--ink` à 16 % sur blanc | 1,4:1 |
| Numéros de la FAQ | `#A3A3A0` sur `#F5F5F3` | 2,3:1 |
| Liste « Non inclus » des forfaits | `--ink` à 50 % sur `#FCFBF7` | 3,4:1 |
| Texte courant blanc sur une réalisation rouge | blanc sur `--red` | 4,1:1 |
