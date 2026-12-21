import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
const script=readFileSync(new URL('../language.js',import.meta.url),'utf8');
const base='https://lagoffinerie.be';
function navigate(route,languages,stored,language,notFound=false) {
  let final=route;
  const url=new URL(route,base);
  const lang=url.pathname.match(/^\/(?:read\/)?(en|fr|nl)\//)?.[1]||'en';
  const env={URL,Event,window:{dispatchEvent(){}},navigator:{languages,language},location:{href:url.href,replace:go,assign:go},
    document:{documentElement:{lang,dataset:notFound?{notFound:''}:{}},addEventListener(){}},
    localStorage:{getItem(){if(stored===false)throw Error();return stored},setItem(_,v){if(stored===false)throw Error();stored=v}}};
  function go(href){final=href.slice(base.length)}
  runInNewContext(script,env);
  return {final,stored,lang:env.document.documentElement.lang,select(code){env.window.chooseSiteLanguage(code);return {final,stored}}};
}
const cases=[
  ['/read/nl/guide.html',['fr'],null,'/read/nl/guide.html'],
  ['/read/fr/henry.html?lang=nl#demo',[],false,'/read/nl/henry.html?lang=nl#demo'],
  ['/nl/#prijzen',[],null,'/nl/#pricing'],
  ['/?book=1#contact',['nl-NL'],false,'/nl/?book=1#contact'],
  ['/',['de','nl-BE','fr'],null,'/nl/'],
  ['/',['nl-BE'],'choice:fr','/fr/'],
  ['/',['fr'],'choice:en','/'],
  ['/',['fr'],'en','/fr/'],
  ['/fr/',['en'],'choice:nl','/fr/'],
  ['/read/en/henry.html',['fr'],null,'/read/en/henry.html'],
  ['/work.html',['nl','fr-CA'],null,'/nl/work.html'],
  ['/?project=Henry#contact',['nl','fr'],null,'/nl/?project=Henry#contact'],
  ['/#pricing',['nl'],null,'/nl/#pricing'],
  ['/nl/?lang=fr#werk',['nl'],null,'/fr/?lang=fr#work'],
  ['/?lang=FR-be&c=abc#contact',['en'],false,'/fr/?lang=FR-be&c=abc#contact'],
  ['/',['de','it'],null,'/fr/'],
  ['/',[],null,'/fr/'],
  ['/work.html?c=test#henry',undefined,false,'/fr/work.html?c=test#henry'],
  ['/',['de','es','en-GB'],false,'/'],
  ['/',['NL_be'],null,'/nl/'],
  ['/',['en-US'],'choice:nl','/nl/'],
  ['/',['en-US'],'choice:es','/'],
  ['/',['en-','nl-???'],false,'/fr/'],
  ['/nl/?lang=en&lang=nl#contact',['en'],'choice:nl','/fr/?lang=en&lang=nl#contact'],
  ['/?lang=NL&lang=nl-BE',[],false,'/nl/?lang=NL&lang=nl-BE'],
  ['/?lang=de',['en'],'choice:nl','/fr/?lang=de'],
  ['/?lang=',['en'],null,'/fr/?lang='],
  ['/nl/?lang=en#pricing',['fr'],'choice:fr','/?lang=en#pricing'],
  ['/read/en/guide.html?lang=xx',['nl'],null,'/read/fr/guide.html?lang=xx'],
  ['/?sent=1#contact',['es'],false,'/fr/?sent=1#contact'],
  ['/?audit=1#contact',[],false,'/fr/?audit=1#contact']
];
for(const [route,languages,stored,expected] of cases){
 const result=navigate(route,languages,stored);
 assert.equal(result.final,expected);
 assert.equal(result.stored,stored);
 assert.equal(navigate(expected,languages,stored).final,expected,'redirect loop');
}
assert.deepEqual(navigate('/fr/?c=test#pricing',[],null).select('nl'),{final:'/nl/?c=test&lang=nl#pricing',stored:'choice:nl'});
assert.equal(navigate('/',undefined,false,'nl-BE').final,'/nl/');
assert.equal(navigate('/',[],false,'en-GB').final,'/');
assert.deepEqual(navigate('/nl/work.html?c=abc#henry',[],false).select('en'),{final:'/work.html?c=abc&lang=en#henry',stored:false});
for (const [path,langs,expected] of [
  ['/missing',undefined,'fr'],['/missing',['es'],'fr'],['/missing',['nl-BE'],'nl'],
  ['/read/en/missing',['nl'],'en'],['/nl/missing?lang=fr',['en'],'fr']
]) {
  const page=navigate(path,langs,false,undefined,true);
  assert.equal(page.lang,expected);
  assert.equal(page.final,path);
  assert.equal(page.select("nl").final,path.split("?")[0]+"?lang=nl");
}
console.log(cases.length+' routes, browser fallback, manual choices, 404s and redirect stability passed');
