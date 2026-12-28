// G139: the news card on a phone. Magadha's card said "Elsewhere in Greece" and "News from 5 other cities": outside the Greek cities it
// is "Elsewhere in the world" and "other lands" (Sumer keeps cities). A news tag by a land at the screen edge was cut off
// ("les of the Ganges +2"): tags now fit on screen or wait for the list.
// Run: node dev-tests/wf_g139_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(800);
const card=async ID=>{await p.evaluate(ID=>{wfCalmDull=()=>false;wfCalmKind=()=>null;/* G358: routine is only counted now; this test is about the card and its tags */wfAncientChooseScenario('greece');(gameState.settings??={}).stewards=false;gameState.settings.useAI=false;wfAncientCreateCampaign(ID);gameState.ui.guideOff=true;enterGameplay()},ID);await p.waitForTimeout(700);
 await p.evaluate(()=>{if(!$('eventSequence').hidden)wfAncientDismissEvents();wfAncientAdvance({force:true})});await p.waitForTimeout(2200);
 await p.evaluate(()=>{if(window.WFAncientPlaybackTimer){clearTimeout(WFAncientPlaybackTimer);WFAncientPlaybackTimer=null}});
 return p.evaluate(()=>{const W=window.innerWidth,vis=[...document.querySelectorAll('#worldMap .wf-news-pin')].filter(g=>g.getAttribute('visibility')!=='hidden').map(g=>g.querySelector('rect').getBoundingClientRect()).map(r=>({l:r.left,r:r.right,t:r.top,b:r.bottom}));
  const over=vis.some((a,i)=>vis.some((c,j)=>j>i&&a.l<c.r&&c.l<a.r&&a.t<c.b&&c.t<a.b));return {/* G406: the title says what happened; the kind of card stands above it */title:/^ELSEWHERE IN THE WORLD/.test(document.querySelector('#eventSequence .eyebrow').textContent)?'Elsewhere in the world':$('eventTitle').textContent,copy:$('eventCopy').innerText,pins:vis.length,all:document.querySelectorAll('#worldMap .wf-news-pin').length,off:vis.filter(r=>r.l<0||r.r>W).length,over}})};
let r;for(const id of ['MAG','AVA','KUS','QIN','CHU','SUR','OLM']){r=await card(id);if(r.title==='Elsewhere in the world'&&r.all>=2)break}
ok(r.title==='Elsewhere in the world'&&/News from \d+ other lands, tagged on the map\./.test(r.copy),'a far-off land\'s news card speaks of the world and of lands',JSON.stringify(r));
ok(r.all>=2&&r.off===0&&!r.over,'every news tag shown fits on the screen and none overlap ('+r.pins+' of '+r.all+' shown)',JSON.stringify(r));
const k=await p.evaluate(()=>{const out={};for(const id of ['ATH','ROM']){wfAncientChooseScenario('greece');wfAncientCreateCampaign(id);out[id]=wfAncientEventKind('summary')}wfAncientChooseScenario('sumer');wfAncientCreateCampaign('LAG');out.LAG=wfAncientEventKind('summary');return out});
ok(k.ATH==='Elsewhere in Greece'&&k.ROM==='Elsewhere in the world'&&k.LAG==='Elsewhere in Sumer','Athens keeps "Elsewhere in Greece", Rome hears of the world, Sumer is unchanged',JSON.stringify(k));
ok(errs.length===0,'no page errors',errs.join(' | '));
console.log(`G139 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
