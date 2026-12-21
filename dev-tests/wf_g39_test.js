// G39 (look, as in Pax): city and nation names stand out in bold on event cards.
// Run: node dev-tests/wf_g39_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
let r=await p.evaluate(()=>({a:wfAncientBoldNames(escapeText("Lagash sends envoys to Umma; Ur's harvest fails. Urukagina rules.")),b:wfAncientBoldNames(escapeText("<Umma> & co"))}));
ok(/<b class="wf-name">Lagash<\/b> sends envoys to <b class="wf-name">Umma<\/b>; <b class="wf-name">Ur<\/b>&#39;s/.test(r.a),'Sumer names are bolded as whole words',r.a);
ok(!/<b class="wf-name">Ur<\/b>ukagina/.test(r.a),'a name inside a longer word is left alone',r.a);
ok(/^&lt;<b class="wf-name">Umma<\/b>&gt; &amp; co$/.test(r.b),'escaped text stays escaped',r.b);
r=await p.evaluate(()=>{localStorage.clear();wfAncientUseScenario('greece');gameState.settings={difficulty:'standard',stewards:false};wfAncientCreateCampaign('ATH');gameState.ui.guideOff=true;
 const t=wfAncientBoldNames(escapeText("Sparta marches on Athens with Corinth."));
 enterGameplay();wfAncientSetStep({kind:'month'});wfAncientAdvance({force:true});if(typeof wfAncientStopAuto==='function')wfAncientStopAuto();return {t}});
ok(/<b class="wf-name">Sparta<\/b> marches on <b class="wf-name">Athens<\/b> with <b class="wf-name">Corinth<\/b>/.test(r.t),'Greek names are bolded',r.t);
await p.waitForTimeout(400);
r=await p.evaluate(async()=>{const seen=[];for(let i=0;i<14;i++){const el=document.getElementById('eventCopy');if(el){const bs=[...el.querySelectorAll('p:first-child b.wf-name')].map(x=>x.textContent);if(bs.length)seen.push(bs.join(','))}const nx=document.querySelector('#eventNext,#eventSequence [data-next]');if(!nx)break;nx.click();await new Promise(r=>setTimeout(r,60))}return {seen,col:(()=>{const x=document.querySelector('#eventCopy b.wf-name');return x?getComputedStyle(x).fontWeight:null})()}});
ok(r.seen.length>0,'a real event card shows bold names',JSON.stringify(r));
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nG39 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
