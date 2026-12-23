// G189: more missing lands of 431 BCE. The Nuragic Sardinians of the interior (Carthage held only the south and west: the Padria-Flumendosa
// line), the peoples of Lanka (Mahavamsa's traditional 437 BCE, flagged uncertain) and the Dian peoples of Yunnan (Shiji 116 dates the kingdom later).
// Run: node dev-tests/wf_g189_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const r=await p.evaluate(async()=>{wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;gameState.settings.stewards=false;const out={};
 const W=WF_ANCIENT.world||[];out.ids=['SAR','LKA','DIA'].map(id=>{const w=W.find(x=>x.id===id);return w?id+':'+w.region+':'+(w.nb||[]).length+':'+/uncertain|later|Approximate/.test(w.note):id+':missing'});
 const inPoly=(x,y,ring)=>{let c=false;for(let i=0,j=ring.length-1;i<ring.length;j=i++){const [xi,yi]=ring[i],[xj,yj]=ring[j];if(((yi>y)!==(yj>y))&&(x<(xj-xi)*(y-yi)/(yj-yi)+xi))c=!c}return c};
 const car=WF_ANCIENT.territories.CAR;out.carNuoro=car.some(r=>inPoly(9.33,40.32,r));out.carNora=car.some(r=>inPoly(9.0,39.0,r));
 for(const [id,rg,phr] of [['SAR','europe','raid Carthage'],['LKA','india','send envoys to the peoples of southern India'],['DIA','eastasia','trade with Shu']]){
  wfAncientSetWorldRegions([rg]);wfAncientCreateCampaign(id);const pl=await wfAncientMakePlan(phr,'actions');
  for(let m=0;m<6;m++){const S=resolveTurn(gameState,[]);Object.assign(gameState,S)}
  out[id]={o:(pl.orders||[]).map(o=>o.type+':'+(o.targetNation||'')).join(',')+' '+(pl.question?.text||pl.question||''),grain:gameState.nations[id]?.economy?.grain}}
 wfAncientSetWorldRegions(['europe']);wfAncientCreateCampaign('ROM');const ps=await wfAncientMakePlan('send envoys to the Sardinians','actions');out.alias=(ps.orders||[]).map(o=>o.targetNation).join(',');
 return out});
ok(r.ids.every(x=>/:true$/.test(x)&&!/:0:/.test(x)),'three new lands with regions, neighbours and honest notes',r.ids.join(' '));
ok(!r.carNuoro&&r.carNora,'Carthage keeps the south of Sardinia but not the interior',r.carNuoro+' '+r.carNora);
ok(/CAR/.test(r.SAR.o)||/Carthage/.test(r.SAR.o),'Sardinians can act against Carthage',r.SAR.o);
ok(/SIN/.test(r.LKA.o),'Lanka sends envoys to southern India',r.LKA.o);
ok(/SHU/.test(r.DIA.o),'Dian trades with Shu',r.DIA.o);
ok(['SAR','LKA','DIA'].every(id=>r[id].grain>0),'six months pass with food left',['SAR','LKA','DIA'].map(id=>id+' '+r[id].grain?.toFixed?.(1)).join(', '));
ok(r.alias==='SAR','alias: Sardinians',r.alias);
ok(errs.length===0,'no page errors',errs.join('; '));
console.log(`G189 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
