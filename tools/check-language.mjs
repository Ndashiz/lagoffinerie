import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
const script=readFileSync(new URL('../language.js',import.meta.url),'utf8');
const base='https://lagoffinerie.be';
function navigate(route,languages,stored) {
  let final=route;
  const url=new URL(route,base);
  const lang=url.pathname.match(/^\/(?:read\/)?(en|fr|nl)\//)?.[1]||'en';
  const env={URL,window:{},navigator:{languages},location:{href:url.href,replace:go,assign:go},
    document:{documentElement:{lang},addEventListener(){}},
    localStorage:{getItem(){if(stored===false)throw Error();return stored},setItem(_,v){stored=v}}};
  function go(href){final=href.slice(base.length)}
  runInNewContext(script,env);
  return {final,stored,select(code){env.window.chooseSiteLanguage(code);return {final,stored}}};
}
const cases=[
  ['/',['de','nl-BE','fr'],null,'/nl/'],
  ['/',['nl-BE'],'choice:fr','/fr/'],
  ['/',['fr'],'choice:en','/'],
  ['/',['fr'],'en','/fr/'],
  ['/fr/',['en'],'choice:nl','/fr/'],
  ['/read/en/henry.html',['fr'],null,'/read/en/henry.html'],
  ['/work.html',['nl','fr-CA'],null,'/fr/work.html'],
  ['/?project=Henry#contact',['nl','fr'],null,'/fr/?project=Henry#contact'],
  ['/#pricing',['nl'],null,'/nl/#prijzen'],
  ['/nl/?lang=fr#werk',['nl'],null,'/fr/?lang=fr#work'],
  ['/?lang=FR-be&c=abc#contact',['en'],false,'/fr/?lang=FR-be&c=abc#contact'],
  ['/',['de','it'],null,'/']
];
for(const [route,languages,stored,expected] of cases){
 const result=navigate(route,languages,stored);
 assert.equal(result.final,expected);
 assert.equal(result.stored,stored);
 assert.equal(navigate(expected,languages,stored).final,expected,'redirect loop');
}
assert.deepEqual(navigate('/fr/?c=test#pricing',[],null).select('nl'),{final:'/nl/?c=test&lang=nl#prijzen',stored:'choice:nl'});
console.log('Language routes, persistence and redirect stability passed');
