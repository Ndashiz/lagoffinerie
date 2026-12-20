/* Run before rendering. Only a deliberate selection may update lg_lang.
   Old unmarked values mixed browser guesses with choices. */
(function(){
  const url = new URL(location.href);
  if (!/^https?:$/.test(url.protocol)) return;
  const known = ['fr','nl','en'];
  const normalize = value => String(value || '').trim().toLowerCase().split(/[-_]/)[0];
  const query = normalize(url.searchParams.get('lang'));
  const explicit = known.includes(query) ? query : null;
  let saved;
  try {
    const value = localStorage.getItem('lg_lang') || '';
    if (value.startsWith('choice:')) saved = value.slice(7);
  } catch {}
  function remember(lang){
    try { localStorage.setItem('lg_lang','choice:'+lang); } catch {}
  }
  const browser = Array.from(navigator.languages || [],normalize);
  browser.push(normalize(navigator.language));
  const path = url.pathname;
  const read = /^\/read\/(fr|en|nl)\//.exec(path);
  const local = read ? read[1] : /^\/fr\//.test(path) ? 'fr' : /^\/nl\//.test(path) ? 'nl' : null;
  const home = /^\/(?:fr\/|nl\/)?(?:index\.html)?$/.test(path);
  const legacy = {'#prijzen':'#pricing','#werk':'#work','#diensten':'#services'};
  function target(code){
    const dest = new URL(location.href);
    dest.pathname = read ? path.replace(/^\/read\/(fr|en|nl)\//,'/read/'+code+'/')
      : (code==='en'?'/':'/'+code+'/')+(home?'':path.split('/').pop());
    if(home && legacy[dest.hash]) dest.hash=legacy[dest.hash];
    return dest;
  }
  const selected = [explicit,local,saved,...browser,'en'].find(code=>known.includes(code));
  // A shared link overrides the choice for this visit only.
  if(document.documentElement.lang!==selected || (home && legacy[url.hash])){
    const dest=target(selected);
    window.LG_LEAVING=true;
    location.replace(dest.href);
    return;
  }
  function choose(code){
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
