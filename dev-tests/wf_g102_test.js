// G102: wars with peoples read properly: a people's seat is named ("march on the Rong heartland", "the Bituriges' heartland"), plural peoples
// surrender and keep their own rulers, ask to reduce their tribute, and a people's war is declared "by decision of the chiefs".
// Run: node dev-tests/wf_g102_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const war=(id,foe)=>p.evaluate(async([id,foe])=>{wfAncientChooseScenario('greece');(gameState.settings??={}).stewards=false;gameState.settings.useAI=false;wfAncientCreateCampaign(id);
 const typed=async t=>{const pl=await wfAncientMakePlan(t,'actions');return (pl.orders||[]).map(o=>wfAncientFinishOrder(o)).filter(Boolean).map(o=>({...o,nationId:id}))};
 let S=gameState;const out=[];const script=[['raise the levy','raise the levy'],['declare war on '+wfShort(foe),'march the levy on '+wfShort(foe)],[],[]];
 for(const list of script){Object.assign(gameState,S);let orders=[];for(const t of list)orders.push(...await typed(t));S=resolveTurn(S,orders);for(const e of S.lastTurnEvents||[])if((e.actors||[]).includes(id)||e.nationId===id)out.push(e.text)}return out},[id,foe]);
const q=await war('QIN','RON');
ok(q.some(t=>/march on the Rong heartland \(approx\.\)/.test(t)),'Qin marches on the Rong heartland',q.filter(t=>/march/.test(t)).join(' | '));
ok(q.some(t=>/cutting Rong and Di peoples off from their fields/.test(t))||!q.some(t=>/lays siege/.test(t)),'the Rong are cut off from their fields',q.filter(t=>/siege/.test(t)).join(' | '));
ok(!q.some(t=>/(^|[^a-zA-Z'])heartland \(approx\.\)/.test(t.replace(/the [A-Z][\w ]*'? heartland \(approx\.\)/g,''))),'no bare "heartland" left',q.filter(t=>/heartland/.test(t)).join(' | '));
const rm=await war('ROM','VEI');ok(rm.some(t=>/Reason: by decision of the council and assembly\./.test(t)),'a republic declares war by decision of the council and assembly',rm.filter(t=>/declare/.test(t)).join(' | '));
const l=await war('LIG','CEL');
ok(l.some(t=>/Reason: by decision of the chiefs\./.test(t)),'a people declares war by decision of the chiefs',l.filter(t=>/declare/.test(t)).join(' | '));
ok(l.some(t=>/Ligurians order their levy to march on the Bituriges' heartland/.test(t)),'the Ligurians order their levy to the Celts\' heartland',l.filter(t=>/march/.test(t)).join(' | '));
const syn=await p.evaluate(()=>{wfAncientChooseScenario('greece');wfAncientCreateCampaign('QIN');const d={...gameState.date};const ev=[
 {type:'surrender',nationId:'RON',actors:['RON','QIN'],date:d,text:'Rong and Di peoples surrenders to Qin after a blockade cuts it off from its fields. Rong and Di peoples becomes a tributary of Qin: it keeps its own rulers but pays 15% of each harvest.'},
 {type:'diplomacy',nationId:'RON',actors:['RON','QIN'],date:d,text:'Rong and Di peoples ask you to reduce its tribute for the coming harvest (to 8% instead of 15%). Answer in Chats.'}];wfWorldPolishEvents(gameState,ev);return ev.map(e=>e.text)});
ok(/surrender to Qin after a blockade cuts them off from their fields/.test(syn[0])&&/they keep their own rulers but pay/.test(syn[0]),'plural peoples surrender and keep their own rulers',syn[0]);
ok(/reduce their tribute/.test(syn[1]),'plural peoples ask to reduce their tribute',syn[1]);
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nG102 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
