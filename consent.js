/* =========================================================
   LA GOFFINERIE — consent.js (site v2.40)
   The cookie choice, Google Analytics 4 and the Google Ads conversion
   measurement, loaded by every page.
     · GA_ID below is the GA4 measurement id (G-…); ADS_ID is the Google
       Ads conversion id (AW-…) and ADS_LEAD the label of its « lead »
       conversion action. A tool whose id is empty does not exist: no
       switch for it, nothing sent. Both empty → this file does nothing:
       no banner, no link, nothing sent to Google (cookies.html then
       says that neither is on).
     · Two separate choices: « audience measurement » (Google Analytics)
       and « advertising measurement » (Google Ads). Nothing reaches
       Google before the visitor accepts at least one: gtag.js is not
       even loaded until then (Consent Mode « basic »). Refusing, or a
       Do Not Track / Global Privacy Control signal, keeps Google out
       entirely; the site works the same.
     · Google Ads hears one thing, and only from who accepted it: a
       request was sent (generate_lead → the ADS_LEAD conversion). No
       remarketing hit, ad personalization always denied, nothing of
       what the visitor typed. Google Analytics never serves ads: its
       events go to GA_ID only.
     · The banner asks once. The choice is kept in localStorage
       lg_consent for 6 months, then asked again (or when VERSION
       changes: bump it when the policy adds a tool). It can be changed
       at any time from « Cookie settings », added by this file to
       every footer next to « Cookies », or from any [data-consent-open]
       element (the button of cookies.html).
     · Withdrawing stops the tool on the spot (ga-disable + consent
       update) and deletes its cookies (_ga / _ga_* for Google
       Analytics, _gcl_* / _gac_* for Google Ads).
     · Simon's devices (localhost, lg_crew) send with traffic_type
       « internal » and debug_mode: GA's data filters keep them out of
       the reports, DebugView still shows them. They never send the
       Google Ads conversion.
     · Events: page_view (automatic), cta_click {cta_id} for any
       [data-track], contact_click {method} for tel:, mailto:, wa.me and
       LinkedIn links, and what the pages hand to window.lgGa(name,
       params): generate_lead {lead_source} (contact form sent, estimate
       e-mailed), estimator_open / estimator_result_shown /
       estimator_to_booking {detail}. Before consent lgGa drops them.
   The storage key and the cookies are listed on cookies.html; the setup
   on Google's side is in docs/google-analytics.md and docs/google-ads.md.
   ========================================================= */
(function(){
  'use strict';
  var GA_ID='G-BZ0HBNF78Q';                             // the GA4 measurement id
  var ADS_ID='';                                        // the Google Ads conversion id, e.g. 'AW-1234567890'
  var ADS_LEAD='';                                      // the label of the « lead » conversion action, e.g. 'AbC-D_efG-h12_34-567'
  var KEY='lg_consent', VERSION=2, KEEP=183*864e5;      // the choice, asked again after about six months
  var COOKIE_LIFE=390*86400;                            // _ga and _ga_* live 13 months, not Google's default 2 years
  var root=document.documentElement;
  var T={
    nl:{kick:'Cookies',title:'Cookies? Alleen met jouw toestemming.',
      text:'Met je toestemming meet ik met <strong>Google Analytics</strong> welke pagina’s en knoppen nuttig zijn. Google plaatst cookies en ontvangt bezoekgegevens. Weigeren verandert niets aan de werking van de site. <a href="/nl/cookies.html">Cookiebeleid</a>',
      text_ads:'Met je toestemming meet ik met <strong>Google Ads</strong> welke advertenties tot aanvragen leiden. Google plaatst cookies en ontvangt bezoekgegevens. Weigeren verandert niets aan de werking van de site. <a href="/nl/cookies.html">Cookiebeleid</a>',
      text_both:'Met je toestemming meet ik met <strong>Google Analytics</strong> welke pagina’s en knoppen nuttig zijn en met <strong>Google Ads</strong> welke advertenties tot aanvragen leiden. Beide plaatsen cookies en sturen bezoekgegevens naar Google. Weigeren verandert niets aan de werking van de site. <a href="/nl/cookies.html">Cookiebeleid</a>',
      no:'Weigeren',yes:'Aanvaarden',custom:'Aanpassen',p_title:'Cookie-instellingen',p_intro:'Kies wat deze website op je toestel mag bewaren. Je kunt je keuze altijd wijzigen via de cookie-instellingen onderaan elke pagina.',
      c1_h:'Strikt noodzakelijk',c1_on:'Altijd actief',c1_p:'Je taal, deze keuze en je antwoorden in de calculator blijven in je browser. Ze worden niet doorgestuurd en gebruiken geen cookies.',
      c2_h:'Bezoekersstatistieken · Google Analytics',c2_p:'Bekeken pagina’s, aangeklikte knoppen, verwijzende site, toestel en geschatte locatie op basis van je IP-adres. Google bewaart dat adres niet. Cookies <code>_ga</code> en <code>_ga_…</code> blijven 13 maanden geldig. Google Ireland verwerkt deze gegevens mogelijk in de VS (EU-US Data Privacy Framework). Geen gebruik voor reclame.',
      c3_h:'Advertentiemeting · Google Ads',c3_p:'Google Ads ziet of je na een advertentie een aanvraag of raming hebt verstuurd, nooit de inhoud. De cookies <code>_gcl_au</code> en <code>_gcl_aw</code> blijven 90 dagen geldig. Google Ireland ontvangt de gegevens, mogelijk in de VS (EU-US Data Privacy Framework). Geen reclameprofiel of advertenties die je op andere sites volgen.',
      p_no:'Alles weigeren',p_yes:'Alles aanvaarden',p_save:'Mijn keuzes opslaan',p_close:'Sluiten',p_pol:'Lees het volledige <a href="/nl/cookies.html">cookiebeleid</a>.',link:'Cookie-instellingen',
      st_off:'Google Analytics en Google Ads staan uit. Je hoeft niets te aanvaarden of te weigeren.',st_none:'Je hebt nog geen keuze gemaakt. De meettools van Google blijven uit tot je toestemming geeft.',st_signal:'Je browser stuurt een privacysignaal (Do Not Track of Global Privacy Control). De meettools van Google blijven uit tot je ze zelf inschakelt.',st_choice:'Je keuze van {d} – {l}.',n_ga:'Google Analytics',n_ads:'Google Ads',w_yes:'aanvaard',w_no:'geweigerd',st_ga_off:'Google Analytics is momenteel uitgeschakeld.',st_ads_off:'Google Ads is momenteel uitgeschakeld.'},
    en:{ kick:'Cookies', title:'Cookies? Only if you agree.',
         text:'With your agreement, I use <strong>Google Analytics</strong> to see which pages are read and which buttons are useful. It sets cookies and sends your visit to Google. Refusing changes nothing on the site. <a href="/cookies.html">Cookie policy</a>',
         text_ads:'With your agreement, I use <strong>Google Ads</strong> to know which of my ads lead to a request. It sets cookies and tells Google about your visit. Refusing changes nothing on the site. <a href="/cookies.html">Cookie policy</a>',
         text_both:'With your agreement, I use <strong>Google Analytics</strong> to see which pages are read and which buttons are useful, and <strong>Google Ads</strong> to know which of my ads lead to a request. Both set cookies and send your visit to Google. Refusing changes nothing on the site. <a href="/cookies.html">Cookie policy</a>',
         no:'Refuse', yes:'Accept', custom:'Customize',
         p_title:'Cookie settings',
         p_intro:'Choose what this site may store on your device. You can change your mind at any time with « Cookie settings », at the bottom of every page.',
         c1_h:'Strictly necessary', c1_on:'Always on',
         c1_p:'Your language, this choice, the estimator\'s answers for the tab. Kept in your browser, never sent to anyone, and no cookie.',
         c2_h:'Audience measurement · Google Analytics',
         c2_p:'Pages viewed, buttons clicked, the site that sent you, your device and an approximate location (from your IP address, which Google does not keep). Cookies <code>_ga</code> and <code>_ga_…</code>, 13 months. Processed by Google Ireland, possibly in the United States (EU-US Data Privacy Framework). Never used for advertising.',
         c3_h:'Advertising measurement · Google Ads',
         c3_p:'Tells Google Ads when one of my ads has led to a request: the contact form or the estimate was sent, never what you wrote in them. Cookies <code>_gcl_au</code> and <code>_gcl_aw</code>, 90 days. Received by Google Ireland, possibly in the United States (EU-US Data Privacy Framework). No advertising profile, and no ad that follows you from site to site.',
         p_no:'Refuse all', p_yes:'Accept all', p_save:'Save my choices', p_close:'Close',
         p_pol:'Everything in detail: <a href="/cookies.html">cookie policy</a>.',
         link:'Cookie settings',
         st_off:'Neither Google Analytics nor Google Ads is switched on on this site at the moment: there is nothing to accept or refuse.',
         st_none:'You have not chosen yet: Google\'s measurement tools stay off until you accept.',
         st_signal:'Your browser sends a privacy signal (Do Not Track or Global Privacy Control): Google\'s measurement tools stay off unless you switch them on yourself.',
         st_choice:'Your choice of {d}: {l}.', n_ga:'Google Analytics', n_ads:'Google Ads', w_yes:'accepted', w_no:'refused',
         st_ga_off:'Google Analytics is not switched on on this site at the moment.',
         st_ads_off:'Google Ads is not switched on on this site at the moment.' },
    fr:{ kick:'Cookies', title:'Des cookies ? Seulement si vous êtes d\'accord.',
         text:'Avec votre accord, j\'utilise <strong>Google Analytics</strong> pour savoir quelles pages sont lues et quels boutons servent. Il dépose des cookies et transmet votre visite à Google. Refuser ne change rien au site. <a href="/fr/cookies.html">Politique cookies</a>',
         text_ads:'Avec votre accord, j\'utilise <strong>Google Ads</strong> pour savoir lesquelles de mes annonces amènent une demande. Il dépose des cookies et signale votre visite à Google. Refuser ne change rien au site. <a href="/fr/cookies.html">Politique cookies</a>',
         text_both:'Avec votre accord, j\'utilise <strong>Google Analytics</strong> pour savoir quelles pages sont lues et quels boutons servent, et <strong>Google Ads</strong> pour savoir lesquelles de mes annonces amènent une demande. Tous deux déposent des cookies et transmettent votre visite à Google. Refuser ne change rien au site. <a href="/fr/cookies.html">Politique cookies</a>',
         no:'Refuser', yes:'Accepter', custom:'Personnaliser',
         p_title:'Gérer les cookies',
         p_intro:'Choisissez ce que ce site peut enregistrer sur votre appareil. Vous pouvez changer d\'avis à tout moment avec « Gérer les cookies », en bas de chaque page.',
         c1_h:'Strictement nécessaires', c1_on:'Toujours actifs',
         c1_p:'Votre langue, ce choix-ci, les réponses de l\'outil d\'estimation pour l\'onglet. Gardés dans votre navigateur, jamais envoyés à personne, et sans cookie.',
         c2_h:'Mesure d\'audience · Google Analytics',
         c2_p:'Pages vues, boutons cliqués, le site qui vous a envoyé ici, votre appareil et une localisation approximative (déduite de votre adresse IP, que Google ne conserve pas). Cookies <code>_ga</code> et <code>_ga_…</code>, 13 mois. Traité par Google Ireland, éventuellement aux États-Unis (cadre de protection des données UE-États-Unis). Jamais utilisé pour la publicité.',
         c3_h:'Mesure publicitaire · Google Ads',
         c3_p:'Indique à Google Ads qu\'une de mes annonces a mené à une demande : le formulaire de contact ou l\'estimation a été envoyé, jamais ce que vous y avez écrit. Cookies <code>_gcl_au</code> et <code>_gcl_aw</code>, 90 jours. Reçu par Google Ireland, éventuellement aux États-Unis (cadre de protection des données UE-États-Unis). Aucun profil publicitaire, et aucune annonce qui vous suit de site en site.',
         p_no:'Tout refuser', p_yes:'Tout accepter', p_save:'Enregistrer mes choix', p_close:'Fermer',
         p_pol:'Tout le détail : <a href="/fr/cookies.html">politique relative aux cookies</a>.',
         link:'Gérer les cookies',
         st_off:'Ni Google Analytics ni Google Ads ne sont activés sur ce site pour le moment : il n\'y a rien à accepter ni à refuser.',
         st_none:'Vous n\'avez pas encore choisi : les outils de mesure de Google restent éteints tant que vous n\'acceptez pas.',
         st_signal:'Votre navigateur envoie un signal de confidentialité (Do Not Track ou Global Privacy Control) : les outils de mesure de Google restent éteints, sauf si vous les activez vous-même.',
         st_choice:'Votre choix du {d} : {l}.', n_ga:'Google Analytics', n_ads:'Google Ads', w_yes:'accepté', w_no:'refusé',
         st_ga_off:'Google Analytics n\'est pas activé sur ce site pour le moment.',
         st_ads_off:'Google Ads n\'est pas activé sur ce site pour le moment.' }
  };
  function L(){ return root.lang==='nl'?'nl':root.lang==='fr' ? 'fr' : 'en'; }
  function t(k){ return T[L()][k]; }

  var GA_ON=/^G-[A-Z0-9]{4,}$/.test(GA_ID), ADS_ON=/^AW-[0-9]{6,}$/.test(ADS_ID), ON=GA_ON || ADS_ON;
  var TEXT=GA_ON && ADS_ON ? 'text_both' : ADS_ON ? 'text_ads' : 'text';   // the banner names the tools that exist
  var started=false, gaSet=false, adsSet=false, adsLive=false;            // gtag.js loaded; each tool configured; Google Ads accepted
  /* the pages call it without waiting for this file: a no-op until the visitor has accepted */
  window.lgGa=function(name, params){
    if(!started) return;
    try{
      if(gaSet && !window['ga-disable-'+GA_ID]){
        var p={send_to:GA_ID};                            // to Google Analytics only, never to Google Ads
        for(var k in (params||{})) p[k]=params[k];
        window.gtag('event', name, p);
      }
      /* the one thing Google Ads hears: a request was sent */
      if(name==='generate_lead' && adsLive && ADS_LEAD && !crew()) window.gtag('event', 'conversion', {send_to:ADS_ID+'/'+ADS_LEAD});
    }catch(e){}
  };

  if(!ON || !document.body){
    /* nothing to choose: cookies.html says so, and its button has no reason to be there */
    var paintOff=function(){
      [].forEach.call(document.querySelectorAll('[data-consent-status]'), function(el){ el.innerHTML=t('st_off'); });
      [].forEach.call(document.querySelectorAll('[data-consent-open]'), function(el){ el.hidden=true; });
    };
    paintOff();
    if(window.MutationObserver) new MutationObserver(paintOff).observe(root, {attributes:true, attributeFilter:['lang']});
    return;
  }

  var SIGNAL=navigator.doNotTrack==='1' || navigator.globalPrivacyControl===true;
  var MEM=null;                                         // the choice of this page, when storage is blocked
  function read(){
    try{
      var c=JSON.parse(localStorage.getItem(KEY)||'null');
      if(c && c.v===VERSION && typeof c.a==='boolean' && typeof c.ad==='boolean' && typeof c.t==='number' && Date.now()-c.t < KEEP) return c;
    }catch(e){}
    return MEM;
  }
  function crew(){
    if(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)) return true;
    try{ return localStorage.getItem('lg_crew')==='1'; }catch(e){ return false; }
  }

  /* ---------- Google: loaded on the first « yes », never before; each tool follows its own switch ---------- */
  function wipe(mine){
    /* Google writes on the registrable domain (.lagoffinerie.be): try the host and each of its parents */
    var names=document.cookie.split(';').map(function(c){ return c.split('=')[0].trim(); }).filter(mine);
    if(!names.length) return;
    var parts=location.hostname.split('.'), domains=[''];
    for(var i=0;i<parts.length-1;i++) domains.push('.'+parts.slice(i).join('.'));
    names.forEach(function(n){ domains.forEach(function(d){ document.cookie=n+'=; Max-Age=0; path=/'+(d ? '; domain='+d : ''); }); });
  }
  function apply(c){
    var a=GA_ON && !!(c && c.a), ad=ADS_ON && !!(c && c.ad), load=false;
    if(GA_ON) window['ga-disable-'+GA_ID]=!a;
    adsLive=ad;
    var state={analytics_storage:a ? 'granted' : 'denied', ad_storage:ad ? 'granted' : 'denied',
               ad_user_data:ad ? 'granted' : 'denied', ad_personalization:'denied'};
    if(started) window.gtag('consent', 'update', state);
    else if(a || ad){
      started=load=true;
      window.dataLayer=window.dataLayer || [];
      window.gtag=window.gtag || function(){ window.dataLayer.push(arguments); };
      window.gtag('consent', 'default', state);
      window.gtag('js', new Date());
    }
    if(a && !gaSet){
      gaSet=true;
      var cfg={ allow_google_signals:false, allow_ad_personalization_signals:false,
                cookie_expires:COOKIE_LIFE, cookie_flags:'SameSite=Lax'+(location.protocol==='https:' ? ';Secure' : '') };
      if(crew()){ cfg.traffic_type='internal'; cfg.debug_mode=true; }
      window.gtag('config', GA_ID, cfg);
    }
    /* Google Ads: the click id of the ad is kept (_gcl_*) so the conversion can be counted; no page hit, no remarketing */
    if(ad && !adsSet){ adsSet=true; window.gtag('config', ADS_ID, {send_page_view:false, allow_ad_personalization_signals:false}); }
    if(load){
      var s=document.createElement('script');
      s.async=true; s.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(a ? GA_ID : ADS_ID);
      document.head.appendChild(s);
    }
    if(GA_ON && !a) wipe(function(n){ return n==='_ga' || n.indexOf('_ga_')===0; });
    if(ADS_ON && !ad) wipe(function(n){ return n.indexOf('_gcl_')===0 || n.indexOf('_gac_')===0; });
  }

  function choose(a, ad){
    var c={v:VERSION, a:GA_ON && !!a, ad:ADS_ON && !!ad, t:Date.now()};
    MEM=c;
    try{ localStorage.setItem(KEY, JSON.stringify(c)); }catch(e){}
    hideBanner(); closePanel();
    apply(c);
    paint();
  }

  /* ---------- the look: the site's card, its blue buttons, refuse and accept alike ---------- */
  var CSS=''
    +'.lg-cc,.lg-cc *,.lg-ccp,.lg-ccp *{box-sizing:border-box;}'
    +'.lg-cc{position:fixed;left:24px;bottom:24px;z-index:140;width:410px;max-width:calc(100vw - 48px);background:#fff;color:#151515;border:2px solid #151515;border-radius:18px;box-shadow:6px 6px 0 #EDAF2F;padding:20px 22px 14px;font-family:"Instrument Sans",system-ui,sans-serif;line-height:1.5;text-align:left;animation:lgCcIn .35s cubic-bezier(.2,.8,.2,1) both;}'
    +'.lg-cc-kick{display:flex;align-items:center;gap:10px;margin:0 0 10px;font-family:"JetBrains Mono",ui-monospace,monospace;font-size:11px;font-weight:600;letter-spacing:.18em;text-transform:uppercase;color:#3d4046;}'
    +'.lg-cc-kick::before{content:"";width:22px;height:2px;background:#E2452C;}'
    +'.lg-cc h2,.lg-ccp h2{margin:0 0 8px;font-family:"Sora",system-ui,sans-serif;font-weight:800;font-size:18px;line-height:1.25;letter-spacing:-.01em;color:#151515;}'
    +'.lg-cc p{margin:0;font-size:14.5px;color:#3d4046;}'
    +'.lg-cc a,.lg-ccp a{color:#151515;font-weight:600;text-decoration:underline;text-decoration-color:#2823EE;text-decoration-thickness:2px;text-underline-offset:3px;}'
    +'.lg-cc-row{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:16px;}'
    +'.lg-cc-btn{font-family:"Sora",system-ui,sans-serif;font-weight:600;font-size:15px;line-height:1.2;border-radius:10px;padding:13px 14px;border:1px solid #2823EE;background:#2823EE;color:#fff;cursor:pointer;box-shadow:0 1px 2px rgba(21,21,21,.2),0 10px 24px -10px rgba(40,35,238,.65);transition:transform .15s ease,background-color .2s ease,border-color .2s ease;}'
    +'.lg-cc-btn:hover{transform:translateY(-1px);background:#1d19d8;border-color:#1d19d8;}'
    +'.lg-cc-btn:active{transform:none;}'
    +'.lg-cc-more{display:block;margin:10px auto 0;padding:4px 8px;background:none;border:0;font-family:"Sora",system-ui,sans-serif;font-weight:600;font-size:13.5px;color:#3d4046;text-decoration:underline;text-underline-offset:3px;cursor:pointer;}'
    +'.lg-cc-more:hover{color:#151515;}'
    +'.lg-cc button:focus-visible,.lg-ccp button:focus-visible,.lg-cc a:focus-visible,.lg-ccp a:focus-visible{outline:3px solid #EDAF2F;outline-offset:2px;}'
    +'@keyframes lgCcIn{from{opacity:0;transform:translateY(16px);}to{opacity:1;transform:none;}}'
    +'html.lg-ccp-on{overflow:hidden;}'
    +'.lg-ccp{position:fixed;inset:0;z-index:230;display:flex;align-items:center;justify-content:center;padding:20px;overflow-y:auto;overscroll-behavior:contain;background:rgba(21,21,21,.55);-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px);font-family:"Instrument Sans",system-ui,sans-serif;color:#151515;line-height:1.5;text-align:left;}'
    +'.lg-ccp[hidden]{display:none;}'
    +'.lg-ccp-card{position:relative;width:100%;max-width:560px;margin:auto;background:#faf8f2;border:2px solid #151515;border-radius:20px;box-shadow:8px 8px 0 #2823EE;padding:26px 26px 20px;animation:lgCcIn .3s cubic-bezier(.2,.8,.2,1) both;}'
    +'.lg-ccp h2{font-size:24px;padding-right:44px;}'
    +'.lg-ccp-intro{margin:0 0 14px;font-size:15px;color:#3d4046;}'
    +'.lg-ccp-cat{margin-top:10px;padding:14px 16px;background:#fff;border:1.5px solid rgba(21,21,21,.16);border-radius:14px;}'
    +'.lg-ccp-head{display:flex;align-items:center;justify-content:space-between;gap:14px;}'
    +'.lg-ccp h3{margin:0;font-family:"Sora",system-ui,sans-serif;font-weight:700;font-size:15.5px;line-height:1.3;}'
    +'.lg-ccp-cat p{margin:6px 0 0;font-size:13.5px;color:#3d4046;}'
    +'.lg-ccp code{font-family:"JetBrains Mono",ui-monospace,monospace;font-size:12px;background:#f3f0e6;border-radius:5px;padding:1px 5px;color:#151515;}'
    +'.lg-ccp-always{flex:none;font-family:"JetBrains Mono",ui-monospace,monospace;font-size:11px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:#2823EE;white-space:nowrap;}'
    +'.lg-sw{position:relative;flex:none;width:48px;height:28px;}'
    +'.lg-sw input{position:absolute;inset:0;z-index:1;width:100%;height:100%;margin:0;opacity:0;cursor:pointer;}'
    +'.lg-sw span{position:absolute;inset:0;border-radius:999px;background:#d9d5c8;border:1.5px solid #151515;transition:background-color .2s ease;}'
    +'.lg-sw span::after{content:"";position:absolute;top:1.5px;left:1.5px;width:22px;height:22px;border-radius:50%;background:#fff;border:1.5px solid #151515;transition:transform .2s ease;}'
    +'.lg-sw input:checked + span{background:#2823EE;}'
    +'.lg-sw input:checked + span::after{transform:translateX(20px);}'
    +'.lg-sw input:focus-visible + span{outline:3px solid #EDAF2F;outline-offset:2px;}'
    +'.lg-ccp-row{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:18px;}'
    +'.lg-ccp-save{display:block;width:100%;margin-top:10px;padding:12px 14px;border-radius:10px;border:2px solid #2823EE;background:#fff;color:#2823EE;font-family:"Sora",system-ui,sans-serif;font-weight:600;font-size:15px;line-height:1.2;cursor:pointer;transition:background-color .2s ease;}'
    +'.lg-ccp-save:hover{background:#eeedfd;}'
    +'.lg-ccp-x{position:absolute;top:16px;right:16px;width:36px;height:36px;padding:0;border-radius:50%;border:1.5px solid #151515;background:#fff;color:#151515;font-family:"Sora",system-ui,sans-serif;font-weight:700;font-size:18px;line-height:1;cursor:pointer;}'
    +'.lg-ccp-pol{margin:14px 0 0;font-size:13px;color:#3d4046;text-align:center;}'
    +'@media(max-width:560px){'
    +  '.lg-cc{left:12px;right:12px;bottom:max(12px,env(safe-area-inset-bottom));width:auto;max-width:none;padding:18px 18px 12px;box-shadow:4px 4px 0 #EDAF2F;}'
    +  '.lg-cc p{font-size:14px;}'
    +  '.lg-ccp{padding:12px;align-items:flex-end;}'
    +  '.lg-ccp-card{padding:22px 18px 16px;border-radius:18px;box-shadow:5px 5px 0 #2823EE;}'
    +  '.lg-ccp h2{font-size:21px;}'
    +'}'
    +'@media(prefers-reduced-motion:reduce){.lg-cc,.lg-ccp-card{animation:none;}.lg-cc-btn,.lg-sw span,.lg-sw span::after{transition:none;}}'
    +'@media print{.lg-cc,.lg-ccp{display:none!important;}}';
  var st=document.createElement('style'); st.textContent=CSS; document.head.appendChild(st);

  /* every text carries data-cct="key" and is (re)written in the page's language by paint() */
  function el(tag, cls, key, attrs){
    var e=document.createElement(tag);
    if(cls) e.className=cls;
    if(key) e.setAttribute('data-cct', key);
    for(var a in (attrs||{})) e.setAttribute(a, attrs[a]);
    return e;
  }

  /* ---------- the banner: asks once, never blocks the page ---------- */
  var banner=null;
  function showBanner(){
    if(banner){ banner.hidden=false; return; }
    banner=el('section', 'lg-cc', null, {'aria-labelledby':'lg-cc-t'});
    banner.appendChild(el('div', 'lg-cc-kick', 'kick'));
    banner.appendChild(el('h2', '', 'title', {id:'lg-cc-t'}));
    banner.appendChild(el('p', '', TEXT));
    var row=el('div', 'lg-cc-row');
    row.appendChild(el('button', 'lg-cc-btn', 'no', {type:'button', 'data-cc':'no', 'data-track':'consent_refuse'}));
    row.appendChild(el('button', 'lg-cc-btn', 'yes', {type:'button', 'data-cc':'yes', 'data-track':'consent_accept'}));
    banner.appendChild(row);
    banner.appendChild(el('button', 'lg-cc-more', 'custom', {type:'button', 'data-cc':'custom', 'data-track':'consent_custom'}));
    banner.addEventListener('click', function(e){
      var b=e.target.closest('[data-cc]'); if(!b) return;
      var k=b.getAttribute('data-cc');
      if(k==='custom') openPanel(b); else choose(k==='yes', k==='yes');
    });
    document.body.insertBefore(banner, document.body.firstChild);   // first in the tab order
    paint();
  }
  function hideBanner(){ if(banner) banner.hidden=true; }

  /* ---------- the panel: what is always on, a switch per tool that exists, refuse / accept / save ---------- */
  var panel=null, swGa=null, swAds=null, lastFocus=null;
  function buildPanel(){
    panel=el('div', 'lg-ccp', null, {role:'dialog', 'aria-modal':'true', 'aria-labelledby':'lg-ccp-t'});
    panel.hidden=true;
    var card=el('div', 'lg-ccp-card');
    var x=el('button', 'lg-ccp-x', null, {type:'button', 'data-cc':'close'}); x.textContent='×'; x.setAttribute('data-cct-label', 'p_close');
    card.appendChild(x);
    card.appendChild(el('div', 'lg-cc-kick', 'kick'));
    card.appendChild(el('h2', '', 'p_title', {id:'lg-ccp-t'}));
    card.appendChild(el('p', 'lg-ccp-intro', 'p_intro'));
    var c1=el('div', 'lg-ccp-cat'), h1=el('div', 'lg-ccp-head');
    h1.appendChild(el('h3', '', 'c1_h')); h1.appendChild(el('span', 'lg-ccp-always', 'c1_on'));
    c1.appendChild(h1); c1.appendChild(el('p', '', 'c1_p'));
    card.appendChild(c1);
    function tool(h, p, id){                              // a category with its switch; returns the switch
      var c=el('div', 'lg-ccp-cat'), hd=el('div', 'lg-ccp-head'), lab=el('label', 'lg-sw');
      hd.appendChild(el('h3', '', h, {id:id}));
      var i=el('input', '', null, {type:'checkbox', role:'switch', 'aria-labelledby':id});
      lab.appendChild(i); lab.appendChild(el('span'));
      hd.appendChild(lab);
      c.appendChild(hd); c.appendChild(el('p', '', p));
      card.appendChild(c);
      return i;
    }
    if(GA_ON) swGa=tool('c2_h', 'c2_p', 'lg-ccp-ga');
    if(ADS_ON) swAds=tool('c3_h', 'c3_p', 'lg-ccp-ads');
    var row=el('div', 'lg-ccp-row');
    row.appendChild(el('button', 'lg-cc-btn', 'p_no', {type:'button', 'data-cc':'no', 'data-track':'consent_refuse'}));
    row.appendChild(el('button', 'lg-cc-btn', 'p_yes', {type:'button', 'data-cc':'yes', 'data-track':'consent_accept'}));
    card.appendChild(row);
    card.appendChild(el('button', 'lg-ccp-save', 'p_save', {type:'button', 'data-cc':'save', 'data-track':'consent_save'}));
    card.appendChild(el('p', 'lg-ccp-pol', 'p_pol'));
    panel.appendChild(card);
    panel.addEventListener('click', function(e){
      if(e.target===panel){ closePanel(); return; }
      var b=e.target.closest('[data-cc]'); if(!b) return;
      var k=b.getAttribute('data-cc');
      if(k==='close') closePanel();
      else if(k==='save') choose(swGa && swGa.checked, swAds && swAds.checked);
      else choose(k==='yes', k==='yes');
    });
    panel.addEventListener('keydown', function(e){
      if(e.key==='Escape'){ e.preventDefault(); closePanel(); return; }
      if(e.key!=='Tab') return;
      var f=[].filter.call(panel.querySelectorAll('button,input,a[href]'), function(n){ return n.offsetParent!==null; });
      if(!f.length) return;
      var first=f[0], last=f[f.length-1];
      if(e.shiftKey && document.activeElement===first){ e.preventDefault(); last.focus(); }
      else if(!e.shiftKey && document.activeElement===last){ e.preventDefault(); first.focus(); }
    });
    document.body.appendChild(panel);
    paint();
  }
  function openPanel(from){
    if(!panel) buildPanel();
    var c=read();
    if(swGa) swGa.checked=!!(c && c.a);
    if(swAds) swAds.checked=!!(c && c.ad);
    lastFocus=from || document.activeElement;
    hideBanner();
    panel.hidden=false; root.classList.add('lg-ccp-on');
    try{ (swGa || swAds).focus({preventScroll:true}); }catch(e){}
  }
  function closePanel(){
    if(!panel || panel.hidden) return;
    panel.hidden=true; root.classList.remove('lg-ccp-on');
    if(!read() && !SIGNAL) showBanner();                // closed without choosing: the question stays
    if(lastFocus && lastFocus.isConnected && !lastFocus.closest('.lg-cc')) try{ lastFocus.focus({preventScroll:true}); }catch(e){}
    lastFocus=null;
  }

  /* ---------- « Cookie settings » next to « Cookies » in every footer ---------- */
  [].forEach.call(document.querySelectorAll('footer a[href$="cookies.html"]'), function(a){
    var n=a.nextElementSibling;
    if(n && n.hasAttribute('data-consent-open')) return;
    var l=el('a', '', 'link', {href:a.getAttribute('href')+'#choices', 'data-consent-open':'', 'data-track':'foot_consent'});
    a.parentNode.insertBefore(l, a.nextSibling);
  });
  document.addEventListener('click', function(e){
    var o=e.target.closest && e.target.closest('[data-consent-open]');
    if(o){ e.preventDefault(); openPanel(o); }
  });

  /* ---------- what Google Analytics hears, once accepted ---------- */
  document.addEventListener('click', function(e){
    if(!gaSet || !e.target.closest) return;
    var tr=e.target.closest('[data-track]');
    if(tr) window.lgGa('cta_click', {cta_id:tr.getAttribute('data-track')});
    var a=e.target.closest('a[href]'); if(!a) return;
    var h=a.getAttribute('href')||'';
    var m=/^tel:/i.test(h) ? 'phone' : /^mailto:/i.test(h) ? 'email' : /\/\/(api\.)?wa\.me\//i.test(h) ? 'whatsapp' : /\/\/([a-z]+\.)?linkedin\.com\//i.test(h) ? 'linkedin' : '';
    if(m) window.lgGa('contact_click', {method:m});
  }, true);

  /* ---------- texts, in the page's language, and the status line of cookies.html ---------- */
  function paint(){
    [].forEach.call(document.querySelectorAll('[data-cct]'), function(n){ n.innerHTML=t(n.getAttribute('data-cct')); });
    [].forEach.call(document.querySelectorAll('[data-cct-label]'), function(n){ n.setAttribute('aria-label', t(n.getAttribute('data-cct-label'))); });
    var c=read(), s;
    if(c){
      var d=new Date(c.t).toLocaleDateString(L()==='nl'?'nl-BE':L()==='fr' ? 'fr-BE' : 'en-GB', {day:'numeric', month:'long', year:'numeric'});
      var l=[];
      if(GA_ON) l.push(t('n_ga')+' <strong>'+t(c.a ? 'w_yes' : 'w_no')+'</strong>');
      if(ADS_ON) l.push(t('n_ads')+' <strong>'+t(c.ad ? 'w_yes' : 'w_no')+'</strong>');
      s=t('st_choice').replace('{d}', d).replace('{l}', l.join(', '));
    } else s=t(SIGNAL ? 'st_signal' : 'st_none');
    if(!GA_ON) s+=' '+t('st_ga_off');
    if(!ADS_ON) s+=' '+t('st_ads_off');
    [].forEach.call(document.querySelectorAll('[data-consent-status]'), function(n){ n.innerHTML=s; });
  }

  /* ---------- start ---------- */
  var c0=read();
  if(c0) apply(c0);
  else if(!SIGNAL) showBanner();               // a privacy signal counts as a refusal: no question asked
  paint();
  if(window.MutationObserver) new MutationObserver(paint).observe(root, {attributes:true, attributeFilter:['lang']});
  /* a choice made in another tab applies here too */
  addEventListener('storage', function(e){
    if(e.key!==KEY) return;
    var c=read(); if(!c) return;
    hideBanner(); closePanel();
    apply(c);
    paint();
  });
})();
