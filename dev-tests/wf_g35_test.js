// G35: rulers whose deaths the sources date (Archidamus II c. 427, Sitalces 424, Artaxerxes I 424, then Xerxes II and Sogdianus) die then, and not before.
// Run: node dev-tests/wf_g35_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
let r=await p.evaluate(()=>{localStorage.clear();wfAncientUseScenario('greece');gameState.settings={difficulty:'standard',stewards:false};wfAncientCreateCampaign('COR');
 const out={};for(const seed of [3,7,11]){const s=structuredClone(gameState);s.worldState.randomSeed=seed;wfAncientEnsureRulers(s);const R=WF_ANCIENT_RULER,b0=R.base;R.base=0.2;const deaths=[];
  try{for(let i=0;i<110;i++){wfAncientSuccession(s,(t,id,pr,ty,ac,x)=>deaths.push({id,date:wfAncientDateText(s.date),y:s.date.year,m:s.date.month,t,h:x?.headline}),(u,pp)=>u<pp);s.date.turn++;s.date.month++;if(s.date.month>11){s.date.month=0;s.date.year++}}}finally{R.base=b0}
  out[seed]=deaths.filter(d=>['SPA','PER','ODR'].includes(d.id))}return out});
const all=Object.values(r).flat();
const first=id=>Object.values(r).map(l=>l.find(d=>d.id===id));
ok(first('SPA').every(d=>d&&d.y===-427&&d.m===2&&/Archidamus II dies; Agis II succeeds/.test(d.h)),'Archidamus II dies in 427 in every run, even with deaths made very likely',JSON.stringify(first('SPA').map(d=>d&&d.date)));
ok(first('ODR').every(d=>d&&d.y===-424&&/Seuthes I/.test(d.h)&&/Triballi/.test(d.t)),'Sitalces falls against the Triballi in 424, and Seuthes I succeeds',JSON.stringify(first('ODR').map(d=>d&&d.date)));
const per=Object.values(r).map(l=>l.filter(d=>d.id==='PER').map(d=>d.y+'/'+d.m).join(','));
ok(per.every(x=>x==='-424/11,-423/1,-423/7'),'Persia: Artaxerxes I dies late in 424, Xerxes II after 45 days, Sogdianus about six months later, and Darius II reigns on',JSON.stringify(per));
ok(all.filter(d=>d.id==='PER').every(d=>!/seeded game event/.test(d.t)),'dated deaths do not claim to be seeded game events',JSON.stringify(all.filter(d=>d.id==='PER').map(d=>d.t.slice(0,120))));
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nG35 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
