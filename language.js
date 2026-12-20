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
    if(notFound){
      if(read) dest.pathname=path.replace(/^\/read\/(fr|en|nl)\//,'/read/'+code+'/');
      else dest.pathname=(code==='en'?'':'/'+code)+path.replace(/^\/(fr|nl)\//,'/');
      return dest;
    }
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
})();
