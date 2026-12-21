/* Run before rendering. Only a deliberate selection may update lg_lang.
   Old unmarked values mixed browser guesses with choices. */
(function(){
  const url = new URL(location.href);
  if (!/^https?:$/.test(url.protocol)) return;
  const known = ['fr','nl','en'];
  const fallback = 'fr';
  const notFound = document.documentElement.dataset?.notFound !== undefined;
  function normalize(value){
    try {
      const tag = new Intl.Locale(String(value).trim().replaceAll('_','-'));
      return known.includes(tag.language) ? tag.language : null;
    } catch { return null; }
  }
  // Ambiguous or invalid explicit requests must not pick a language by accident.
  const requested = url.searchParams.getAll('lang').map(normalize);
  const explicit = requested.length
    ? (requested[0] && requested.every(code=>code===requested[0]) ? requested[0] : fallback)
    : null;
  let saved;
  try {
    const value = localStorage.getItem('lg_lang') || '';
    if (value.startsWith('choice:')) saved = value.slice(7);
  } catch {}
  function remember(lang){
    try { localStorage.setItem('lg_lang','choice:'+lang); } catch {}
  }
  function browserPreference(){
    try {
      const list = navigator.languages;
      if (Array.isArray(list) && list.length) return list.map(normalize).find(Boolean);
      return normalize(navigator.language);
    } catch { return null; }
  }
  const path = url.pathname;
  const read = /^\/read\/(fr|en|nl)\//.exec(path);
  const local = read ? read[1] : /^\/fr\//.test(path) ? 'fr' : /^\/nl\//.test(path) ? 'nl' : null;
  const home = /^\/(?:fr\/|nl\/)?(?:index\.html)?$/.test(path);
  const legacy = {'#prijzen':'#pricing','#werk':'#work','#diensten':'#services'};
  function target(code){
    const dest = new URL(location.href);
    if(notFound) return dest;
    dest.pathname = read ? path.replace(/^\/read\/(fr|en|nl)\//,'/read/'+code+'/')
      : (code==='en'?'/':'/'+code+'/')+(home?'':path.split('/').pop());
    if(home && legacy[dest.hash]) dest.hash=legacy[dest.hash];
    return dest;
  }
  const selected = explicit || local || (known.includes(saved) && saved) || browserPreference() || fallback;
  // A shared link overrides the choice for this visit only.
  if(notFound){
    // Localize the error page in place, never redirect an unknown URL.
    document.documentElement.lang=selected;
  } else if(document.documentElement.lang!==selected || (home && legacy[url.hash])){
    const dest=target(selected);
    window.LG_LEAVING=true;
    location.replace(dest.href);
    return;
  }
  function choose(code){
    if(!known.includes(code)) return;
    window.dispatchEvent(new Event('lg:language-change'));
    remember(code);
    const dest=target(code);
    dest.searchParams.set('lang',code);
    location.assign(dest.href);
  }
  window.chooseSiteLanguage=choose;
  document.addEventListener('click',event=>{
    const link=event.target.closest('.languages a[lang],a.nl-link,#nl-offer');
    if(link && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey){
      event.preventDefault();
      choose(link.lang);
    }
  },true);
  // Keep the current language on internal links even with storage disabled.
  document.addEventListener('DOMContentLoaded',()=>{
    for(const a of document.querySelectorAll('a[href]')){
      if(a.origin!==url.origin || a.closest('.languages') || a.classList.contains('nl-link')) continue;
      if(a.getAttribute('href').startsWith('#') || a.id==='nl-offer') continue;
      const next=new URL(a.href);
      if(selected==='en' && !/^\/(fr|nl|read)\//.test(next.pathname) && !next.searchParams.has('lang')){
        next.searchParams.set('lang','en');
        a.search=next.search;
      }
    }
  });

  // Retain the page's original links, keyboard controls and language handlers.
  document.addEventListener('DOMContentLoaded',()=>{
    const names={fr:'Français',nl:'Nederlands',en:'English'};
    const labels={fr:'Changer de langue',nl:'Taal wijzigen',en:'Change language'};
    const style=document.createElement('style');
    style.textContent=`
    .flag-fr::before{background:linear-gradient(90deg,#002395 33.33%,#fff 33.33% 66.66%,#ed2939 66.66%)}
    .flag-nl::before{background:linear-gradient(#ae1c28 33.33%,#fff 33.33% 66.66%,#21468b 66.66%)}
    .flag-en::before{background:linear-gradient(90deg,transparent 41%,#cf142b 41% 59%,transparent 59%),linear-gradient(transparent 38%,#cf142b 38% 62%,transparent 62%),linear-gradient(90deg,transparent 35%,#fff 35% 65%,transparent 65%),linear-gradient(transparent 29%,#fff 29% 71%,transparent 71%),linear-gradient(34deg,transparent 43%,white 43% 47%,#cf142b 47% 53%,white 53% 57%,transparent 57%),linear-gradient(-34deg,#012169 43%,white 43% 47%,#cf142b 47% 53%,white 53% 57%,#012169 57%)}

      .language-picker{position:relative;display:inline-flex;flex:none;align-items:center}
      .language-picker .language-trigger{display:inline-flex;justify-content:center;align-items:center;gap:6px;min-height:36px;width:46px;padding:0;-webkit-tap-highlight-color:transparent;border:1px solid #1515152b;border-radius:12px;background:#fff;color:#151515;cursor:pointer}
      .language-trigger::after{content:"";width:5px;height:5px;border-right:1.75px solid;border-bottom:1.75px solid;transform:translateY(-1px) rotate(45deg)}
      .language-trigger[aria-expanded=true]::after{transform:translateY(1px) rotate(225deg)}
      .language-picker .language-trigger:is(:hover,[aria-expanded=true]){border-color:#2823ee}
      .language-picker :is(.language-trigger,.language-option)::before{content:"";flex:none;width:20px;height:14px;border-radius:3px;box-shadow:0 0 0 1px #15151524}
      html body .language-picker .language-options{position:absolute;z-index:20;right:0;top:calc(100% + 8px);display:grid;grid-template-columns:1fr;gap:2px;box-sizing:border-box;width:174px;padding:5px;border:1.5px solid #151515;border-radius:14px;background:white;box-shadow:0 8px 26px #15151520,0 3px 0 #151515;overflow:visible}
      html body .language-picker .language-options .language-option{display:flex;align-items:center;box-sizing:border-box;gap:12px;width:100%;min-height:44px;background:white;color:#151515;border:0;border-radius:9px;padding:8px 12px;text-align:left;text-decoration:none;letter-spacing:normal;text-transform:none;font:600 14px/1.3 "Sora",system-ui,sans-serif;cursor:pointer}
      html body .language-picker .language-options .language-option:is(:hover,:focus-visible){background:#eeedff;color:#2823ee}
      html body .language-picker :is(button,a):focus-visible{outline:2px solid #2823ee;outline-offset:-2px}
      html body .language-picker [hidden]{display:none!important}
      .ns-lang .language-picker .language-options{top:auto;bottom:calc(100% + 8px)}
      @media(max-width:900px){
        html .topnav .nright{gap:6px}
        .language-picker .language-trigger{width:40px;min-height:40px;gap:4px}
        html .topnav .nquote{padding-inline:11px}
      }
      @media(max-width:410px){html .topnav .nquote .ndoc{display:none}html .topnav .logo-txt{font-size:14px}}
      @media(max-width:365px){html .topnav .logo-txt{display:none}}
      @media(forced-colors:active){.language-picker .language-trigger::before{content:attr(data-code);width:auto;height:auto}}
    `;
    document.head.append(style);
    const quote=document.querySelector('.topnav .nquote');
    let main=document.querySelector('.topnav .langsw');
    if(!main && quote){
      main=document.createElement('div');
      for(const code of known){
        const option=document.createElement('button');
        option.lang=code;
        option.onclick=()=>choose(code);
        main.append(option);
      }
    }
    if(quote && main) quote.after(main);
    [main,document.querySelector('.ns-sw'),document.querySelector('header .languages')].forEach(installPicker);
    function installPicker(panel,index){
      if(!panel) return;
      const picker=document.createElement('div');
      picker.className='language-picker';
      const trigger=document.createElement('button');
      trigger.type='button';
      trigger.className='language-trigger flag-'+selected;
      trigger.dataset.code=selected.toUpperCase();
      trigger.title=labels[selected]+' · '+names[selected];
      trigger.setAttribute('aria-label',trigger.title);
      panel.id='language-options-'+index;
      // Retire the inline switch styles, including the floating header’s light text.
      panel.classList.remove('langsw');
      panel.classList.add('language-options');
      trigger.setAttribute('aria-controls',panel.id);
      panel.before(picker);
      picker.append(trigger,panel);
      const options=[];
      for(const option of panel.querySelectorAll('button,a')){
        const code=option.lang || option.id.slice(5);
        option.hidden=code===selected;
        option.lang=code;
        option.classList.add('language-option','flag-'+code);
        option.textContent=names[code];
        if(!option.hidden) options.push(option);
      }
      function toggle(open){
        panel.hidden=!open;
        trigger.setAttribute('aria-expanded',String(open));
      }
      toggle(false);
      trigger.addEventListener('click',()=>toggle(panel.hidden));
      picker.addEventListener('keydown',event=>{
        if(event.key==='Escape' && !panel.hidden){
          event.preventDefault();
          event.stopPropagation();
          toggle(false);
          trigger.focus();
        }
        if(event.key==='ArrowDown' || event.key==='ArrowUp'){
          event.preventDefault();
          toggle(true);
          const i=options.indexOf(event.target);
          const step=event.key==='ArrowDown'?1:-1;
          options[((i<0 && step<0?0:i)+step+options.length)%options.length].focus();
        }
      });
      picker.addEventListener('focusout',event=>{
        if(event.relatedTarget && !picker.contains(event.relatedTarget)) toggle(false);
      });
      document.addEventListener('click',event=>{
        if(!picker.contains(event.target) || panel.contains(event.target)) toggle(false);
      },true);
      window.addEventListener('pagehide',()=>toggle(false));
    }
  });
})();
