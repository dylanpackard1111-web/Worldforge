// G188: missing lands of 431 BCE. Qataban and Maʿin (South Arabia), the Epirote peoples (Thucydides 2.80), the Triballi (2.96, 4.101)
// and the Paeonians (2.96, 2.98) are playable world lands with seats inside their territory, neighbours, gods and aliases.
// Run: node dev-tests/wf_g188_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const r=await p.evaluate(async()=>{wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;gameState.settings.stewards=false;const out={};
 const W=WF_ANCIENT.world||WF_SCENARIOS.greece.data.WF_ANCIENT?.world||[];out.ids=['QAT','MAI','EPI','TRI','PAE'].map(id=>{const w=W.find(x=>x.id===id);return w?id+':'+w.region+':'+(w.nb||[]).length:id+':missing'});
 out.nbSAB=(W.find(x=>x.id==='SAB')?.nb||[]).join(',');
 for(const [id,rg,phr] of [['QAT','africa','trade with Saba'],['MAI','africa','trade with Saba'],['EPI','europe','make friends with Macedon'],['TRI','europe','raid the Getae'],['PAE','europe','send envoys to the Illyrians']]){
  wfAncientSetWorldRegions([rg]);wfAncientCreateCampaign(id);const n=gameState.nations[id];const pl=await wfAncientMakePlan(phr,'actions');
  for(let m=0;m<6;m++){const S=resolveTurn(gameState,[]);Object.assign(gameState,S)}
  out[id]={name:n?.name,o:(pl.orders||[]).map(o=>o.type+':'+(o.targetNation||'')).join(',')+' '+(pl.question?.text||pl.question||''),grain:gameState.nations[id]?.economy?.grain,turn:gameState.date?.month}}
 wfAncientSetWorldRegions(['africa','europe']);wfAncientCreateCampaign('SAB');const pq=await wfAncientMakePlan('propose trade with the Qatabanians','actions');out.alias=(pq.orders||[]).map(o=>o.targetNation).join(',');
 wfAncientCreateCampaign('MAC');const pe=await wfAncientMakePlan('send envoys to the Molossians','actions');out.alias2=(pe.orders||[]).map(o=>o.targetNation).join(',');
 return out});
ok(r.ids.every(x=>!/missing/.test(x)&&!/:0$/.test(x)),'five new lands with regions and neighbours',r.ids.join(' '));
ok(/MAI/.test(r.nbSAB)&&/QAT/.test(r.nbSAB),'Saba borders Maʿin and Qataban',r.nbSAB);
ok(r.QAT.o.trim()==='propose_treaty:SAB'&&r.MAI.o.trim()==='propose_treaty:SAB','Qataban and Maʿin can trade with Saba',r.QAT.o+' / '+r.MAI.o);
ok(/improve_relations:MAC|propose_treaty:MAC/.test(r.EPI.o),'Epirotes deal with Macedon',r.EPI.o);
ok(/Getae/.test(r.TRI.o),'Triballi: raiding the Getae asks about war',r.TRI.o);
ok(/ILL/.test(r.PAE.o),'Paeonians send envoys to the Illyrians',r.PAE.o);
ok(['QAT','MAI','EPI','TRI','PAE'].every(id=>r[id].grain>0),'six months pass with food left for each',['QAT','MAI','EPI','TRI','PAE'].map(id=>id+' '+r[id].grain?.toFixed?.(1)).join(', '));
ok(r.alias==='QAT'&&r.alias2==='EPI','aliases: Qatabanians, Molossians',r.alias+' / '+r.alias2);
ok(errs.length===0,'no page errors',errs.join('; '));
console.log(`G188 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
