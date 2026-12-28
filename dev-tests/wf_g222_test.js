// G222: event cards from a four-month play-test: the short version is about this card's own offer, news from elsewhere says what happened, and offers that lapse together share a card.
// Run: node dev-tests/wf_g222_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev]})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto(file);await p.waitForTimeout(600);
const start=(sc,id)=>p.evaluate(([sc,id])=>{wfAncientChooseScenario(sc);(gameState.settings??={}).useAI=false;wfAncientCreateCampaign(id)},[sc,id]);
const play=async(id,months)=>{await p.evaluate(id=>{wfCalmKind=()=>null;/* G357: routine offers no longer get a card each; this test is about how such a card reads */wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;gameState.settings.stewards=false;wfAncientCreateCampaign(id);gameState.ui.guideOff=true;enterGameplay()},id);const out=[];
 for(let m=0;m<months;m++){out.push(...await p.evaluate(m=>{const n0=gameState.chronicle.length,S=resolveTurn(gameState,[]);Object.assign(gameState,S);const ev=wfAncientPlaybackEvents(gameState.chronicle.slice(n0),gameState.playerNation);return ev.map(e=>({m,type:e.type,h:e.headline||'',t:e.text||'',meaning:e.meaning||'',tl:wfCardTldr(e),n:(e.actors||[]).length}))},m))}return out};
let ev=await play('COR',9);
const lapse=ev.filter(e=>/lapse/.test(e.h)),three=await p.evaluate(()=>wfMergeLapses(['SPA','THE','ARG'].map(x=>({type:'diplomacy',nationId:x,actors:[x,'COR'],date:{...gameState.date},headline:wfShort(x)+"'s trade proposal lapses",text:wfShort(x)+"'s trade proposal to Corinth lapses without an answer."}))).map(e=>e.headline)); /* G328: gifts come less often, so which lands offer trade in the same month varies: the three are given directly, and the played months must share a card too */
ok(three.length===1&&/Sparta/.test(three[0])&&/Argos/.test(three[0])&&/Thebes/.test(three[0])&&lapse.some(e=>/ and .* lapse$/.test(e.h)),'Three lapsed offers share one card',JSON.stringify(lapse));
ok(lapse.every(e=>/lapse/.test(e.tl)),'Its short version speaks of the lapse',JSON.stringify(lapse.map(e=>e.tl)));
const sum=ev.filter(e=>e.type==='summary');ok(sum.some(e=>/besiege/.test(e.tl))&&sum.every(e=>/Nothing here needs an answer/.test(e.tl)),'News from elsewhere says what happened',JSON.stringify(sum.map(e=>e.tl)));
ok(!ev.some(e=>/ now (your ally|wary|hostile|friendly)/.test(e.meaning)),'An unchanged attitude is not called new');
{const one=ev.filter(e=>/lapses$/.test(e.h));ok(one.length&&one.every(e=>/(offer|proposal).*lapses without an answer/.test(e.tl)),'A single lapsed offer is summed up as a lapse',JSON.stringify(one.map(e=>e.tl)))}
ev=ev.concat(await play('SCY',3),await play('YUE',3));
const bad=ev.filter(e=>/proposes? (a )?trade/.test(e.h)&&/oath/.test(e.tl)||/oath of peace/.test(e.h)&&/trade/.test(e.tl));ok(!bad.length,'The short version matches the card\'s own offer',JSON.stringify(bad[0]||''));
ok(ev.length>15&&!ev.some(e=>/undefined|NaN/.test(e.h+e.t+e.tl)),'Ten months of cards read cleanly',String(ev.length));
ok(!errs.length,'No page errors',errs.join(' | '));
console.log(pass+' passed, '+fail+' failed');await b.close();process.exit(fail?1:0)})();
