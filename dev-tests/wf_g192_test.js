// G192: the empty inhabited parts of the world of 431 BCE get peoples (the Horn of Africa, East Africa, the central African forest,
// southern Africa, the Guinea coast, Tibet, mainland Southeast Asia, Sa Huỳnh, Siberia, Manchuria, Kalinga, New Guinea, the Americas
// from the Basin of Mexico to Patagonia, the Caribbean, the far north of Europe). Each is playable, with honest notes and neighbours.
// Run: node dev-tests/wf_g192_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
const IDS=['HRN','EAF','BAN','KHS','WAF','TIB','SEA','SHY','SIB','MAN','KAL','PAP','BOM','EWD','PLN','WCO','NAN','AND','AMZ','BRA','SAN','CRB','FIN'];
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const r=await p.evaluate(async(IDS)=>{wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;gameState.settings.stewards=false;const out={bad:[],run:{}};
 const W=WF_ANCIENT.world;for(const id of IDS){const w=W.find(x=>x.id===id);if(!w||!w.nb?.length||!/Approximate\.$/.test(w.note)||w.kind!=='people')out.bad.push(id)}
 const inPoly=(x,y,ring)=>{let c=false;for(let i=0,j=ring.length-1;i<ring.length;j=i++){const [xi,yi]=ring[i],[xj,yj]=ring[j];if(((yi>y)!==(yj>y))&&(x<(xj-xi)*(y-yi)/(yj-yi)+xi))c=!c}return c};
 const who=(x,y)=>W.filter(w=>(wfWorldRings(w.r)||[]).some(r=>inPoly(x,y,r))).map(w=>w.id);
 out.pts={congo:who(20,-3),peru:who(-76,-10),thailand:who(101,15),siberia:who(85,58),mexico:who(-99,19.5),tibet:who(91,31)};
 for(const [id,rg] of [['KHS','africa'],['SIB','steppe'],['CRB','americas'],['KAL','india']]){wfAncientSetWorldRegions([rg]);wfAncientCreateCampaign(id);for(let m=0;m<3;m++){const S=resolveTurn(gameState,[]);Object.assign(gameState,S)}out.run[id]=gameState.nations[id]?.economy?.grain}
 const popOf=id=>wfWorldPolity(W.find(x=>x.id===id)).pop,of=WF_BORDERS.greece.lands,pops=[popOf('SIB'),popOf('PLN'),W.filter(x=>x.id==='CEL'||of[x.id]?.of==='CEL').reduce((n,x)=>n+popOf(x.id),0)];out.pops=pops;
 wfAncientSetWorldRegions(['americas']);wfAncientCreateCampaign('MAY');const pl=await wfAncientMakePlan('send envoys to Cuba','actions');out.alias=(pl.orders||[]).map(o=>o.targetNation).join(',');
 return out},IDS);
ok(r.bad.length===0,'23 new peoples, each with neighbours and an honest note',r.bad.join(','));
ok(Object.values(r.pts).every(x=>x.length>=1),'the Congo, Peru, Thailand, Siberia, the Basin of Mexico and Tibet are no longer empty',JSON.stringify(r.pts));
ok(Object.values(r.run).every(g=>g>0),'three months as Khoe and San, Siberians, Caribbean peoples and Kalinga',JSON.stringify(r.run));
ok(r.pops[0]<=45&&r.pops[1]<=45&&r.pops[2]>45,'vast hunting lands are thinly peopled (Siberia, the Plains) next to the Celts',r.pops.join(','));
ok(r.alias==='CRB','alias: Cuba means the Caribbean peoples',r.alias);
ok(errs.length===0,'no page errors',errs.join('; '));
console.log(`G192 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
