// G97: with many neighbours, oath offers reach you one a month (at most two waiting), and gifts from several lands in one month make one card
// that names each land and how it now feels. Run: node dev-tests/wf_g97_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const r=await p.evaluate(()=>{wfAncientChooseScenario('greece');(gameState.settings??={}).stewards=true;gameState.settings.useAI=false;wfAncientCreateCampaign('CHU');let S=gameState;const P='CHU',per=[],open=[];let gifts=null;
 for(let m=0;m<6;m++){Object.assign(gameState,S);const t=S.date.turn;S=resolveTurn(S,[]);per.push(S.treaties.filter(x=>x.type==='pact'&&x.proposedTo===P&&x.proposedBy!==P&&x.createdTurn===t).length);open.push(S.treaties.filter(x=>x.type==='pact'&&x.status==='proposed'&&x.proposedTo===P&&x.proposedBy!==P).length);
  if(!gifts){const ev=(S.lastTurnEvents||[]).filter(e=>e.type==='diplomacy'&&e.nationId!==P&&(e.actors||[]).includes(P)&&/envoys with gifts to Chu \(1 silver\)/.test(e.text));if(ev.length>=2){Object.assign(gameState,S);gifts={n:ev.length,shown:wfAncientMergeGifts(ev.concat([{type:'economy',nationId:P,text:'x'}])).map(e=>({text:e.text,headline:e.headline,meaning:e.meaning||'',merged:e.mergedGifts||null}))}}}}
 return {per,open,gifts}});
ok(r.per.every(x=>x<=1),'at most one new oath offer reaches you a month',JSON.stringify(r.per));
ok(r.open.every(x=>x<=2),'no more than two oath offers wait at once',JSON.stringify(r.open));
ok(r.gifts&&r.gifts.shown.length===2,'gifts from several lands in one month make one card',JSON.stringify(r.gifts).slice(0,300));
const g=r.gifts?.shown?.[0]||{};
ok(/^Envoys with gifts arrive from .+ and .+/.test(g.text||'')&&/^Gifts arrive from/.test(g.headline||''),'the card names the senders',g.text+' / '+g.headline);
ok(g.merged&&g.merged.every(id=>(g.meaning||'').includes(id==='SNG'?'Song':''))&&(g.meaning.match(/·/g)||[]).length===g.merged.length-1,'the card says how each sender now feels',g.meaning);
const one=await p.evaluate(()=>wfAncientMergeGifts([{type:'diplomacy',nationId:'QIN',actors:['QIN','CHU'],text:'Qin sends envoys with gifts to Chu (1 silver). Relations improve by 8 points.'}]).length);
ok(one===1,'a single gift keeps its own card');
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nG97 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
