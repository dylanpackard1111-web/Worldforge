// G95: outside Sumer, a kingdom's news comes from its court, a people's from its chiefs and elders, a city-state's from its council; panels speak of
// lands, not cities, and drop the Sumer note on donkey wagons; "city defence" stays a Sumer phrase. Run: node dev-tests/wf_g95_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const sumer=await p.evaluate(()=>{wfAncientChooseScenario('sumer');return {lev:WF_ANCIENT_ORDERS.raise_levy.label,def:wfDefW(),lead:wfAncientToldWords("Palace accounts: ")}});
ok(sumer.lev==="Raise the city levy"&&sumer.def==="city defence"&&sumer.lead==="Palace accounts: ",'Sumer keeps its words',JSON.stringify(sumer));
const look=id=>p.evaluate(id=>{wfAncientChooseScenario('greece');(gameState.settings??={}).stewards=false;gameState.settings.useAI=false;wfAncientCreateCampaign(id);
 const txt=k=>{const c=wfAncientPanelContent(k);const d=document.createElement('div');d.innerHTML=c.html;return {title:c.title,text:d.textContent.replace(/\s+/g,' ')}};
 return {lead:wfAncientToldWords("Palace accounts: "),word:wfAncientToldWords("Word from the palace: "),trade:wfAncientToldWords("At the quay: "),mil:txt('military'),dip:txt('diplomacy'),adv:txt('advisor'),chats:(WFChatView='list',txt('chats')),lev:WF_ANCIENT_ORDERS.raise_levy.label,wall:WF_ANCIENT_ORDERS.fortify_city.label}},id);
const mag=await look('MAG'),cel=await look('CEL'),ath=await look('ATH'),per=await look('PER');
ok(mag.lead==="Court accounts: "&&mag.word==="Word from the court: ",'a kingdom or state hears from its court',mag.lead+' / '+mag.word);
ok(cel.lead==="The elders' tally: "&&cel.word==="Word from the chiefs: ",'a people hears from its chiefs and elders',cel.lead+' / '+cel.word);
ok(ath.lead==="Council accounts: "&&ath.word==="Word from the council: ",'Athens hears from its council',ath.lead);
ok(mag.trade==="At the market: "&&ath.trade==="At the quay: ",'far-off lands trade at the market, Athens at the quay',mag.trade+' / '+ath.trade);
ok(!/donkey|between neighbouring cities|At an enemy city/.test(mag.mil.text)&&/between neighbouring lands/.test(mag.mil.text),'the levy note speaks of lands and drops the Sumer monuments',mag.mil.text.slice(-500));
ok(/No land may be allied/.test(cel.dip.text)&&!/No city may be allied/.test(cel.dip.text),'the agreements note speaks of lands');
ok(/No chats yet/.test(cel.chats.text)&&!/\b(city|cities)\b/i.test(cel.chats.text),'the empty chats page speaks of rulers and nations, not cities',cel.chats.text.slice(0,300));
ok(per.adv.title==="Royal advisor"&&ath.adv.title==="Your advisor"&&mag.adv.title==="Your advisor",'advisor title fits the land',[per.adv.title,ath.adv.title,mag.adv.title].join(' / '));
ok(!/city defence/i.test(mag.adv.text+mag.mil.text+cel.adv.text),'no "city defence" for a far-off land');
ok(mag.lev==="Raise the levy"&&mag.wall==="Strengthen the defences",'Greek-period order names',mag.lev+' / '+mag.wall);
const r=await p.evaluate(async()=>{wfAncientChooseScenario('greece');wfAncientCreateCampaign('MAG');const o={};for(const t of ['put the people on lean rations','put everyone on full rations']){const pl=await wfAncientMakePlan(t,'actions');o[t]={types:(pl.orders||[]).map(x=>x.type).join(),left:(pl.notUnderstood||[]).join(';')}}return o});
ok(Object.values(r).every(x=>x.types==='set_rations'&&!x.left),'"put the people on lean rations" is understood in full',JSON.stringify(r));
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nG95 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
