// G32 (play-test as Athens): the same kind of peace terms is not put to you again within a year, and a council set on fighting on does not ask you to talk peace.
// Run: node dev-tests/wf_g32_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
let r=await p.evaluate(()=>{localStorage.clear();wfAncientUseScenario('greece');gameState.settings={difficulty:'standard',stewards:false};wfAncientCreateCampaign('ATH');gameState.worldState.randomSeed=7;
 let S=gameState;const offers=[];for(let i=0;i<30;i++){S=resolveTurn(S,[]);for(const t of S.treaties)if(t.type==='peace'&&t.proposedBy==='SPA'&&t.proposedTo==='ATH'&&t.createdTurn===S.date.turn-1)offers.push({turn:t.createdTurn,sig:[!!t.terms?.tributary,!!t.terms?.fields].join()})}
 const gaps=[];for(let i=1;i<offers.length;i++)if(offers[i].sig===offers[i-1].sig)gaps.push(offers[i].turn-offers[i-1].turn);return {n:offers.length,gaps}});
ok(r.n>=2&&r.gaps.every(g=>g>=12),'Sparta does not repeat the same kind of terms to you within a year',JSON.stringify(r));
r=await p.evaluate(()=>{const s=structuredClone(gameState);s.date.turn+=14;const w=s.wars.find(x=>!x.ended&&x.sides.B.includes('ATH'));w.peaceAskTurn=null;w.askTurn=s.date.turn;const out=[];const add=(id,text)=>out.push({id,text});
 const d=wfAncientPeaceDesire(s,'SPA','ATH').value;wfAncientAsks(s,out,add,id=>wfShort(id));const asked=out.some(m=>m.ask&&/talk peace/.test(m.ask.q));
 w.resolve={};s.nations.SPA.economy.grain=0;s.nations.SPA.stats.stability=30;const d2=wfAncientPeaceDesire(s,'SPA','ATH').value;const out2=[];wfAncientAsks(s,out2,(id,text)=>out2.push({id,text}),id=>wfShort(id));return {d,asked,d2,asked2:out2.some(m=>m.ask&&/talk peace/.test(m.ask.q))}});
ok(r.d<-10&&!r.asked,'Sparta, set on fighting on, does not ask whether you will talk peace',JSON.stringify(r));
ok(r.d2>=-10&&r.asked2,'a weary enemy still does',JSON.stringify(r));
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nG32 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
