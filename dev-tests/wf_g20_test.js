// G20: several rival levies at one city share one shield with a colour stripe for each city and their total; your own levy keeps its own shield.
// Run: node dev-tests/wf_g20_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
let r=await p.evaluate(async()=>{localStorage.clear();wfAncientUseScenario('greece');gameState.settings={difficulty:'standard',stewards:false};wfAncientCreateCampaign('THE');enterGameplay();gameState.ui.guideOff=true;if(!$('eventSequence').hidden)wfAncientDismissEvents();
 const s=gameState;for(const id of ['SPA','COR','THE']){const a=wfAncientArmy(s,id);a.provinceId=wfHome('ATH');a.status='besieging';a.destination=null}
 const m=wfAncientArmy(s,'MAC');s.nations.MAC.economy.levy=3;m.provinceId=wfHome('ODR');m.status='stationed';
 wfAncientRenderMapLayer();await new Promise(r=>setTimeout(r,100));
 const groups=[...document.querySelectorAll('#worldMap .wf-army-group')].map(g=>({ids:g.dataset.army,label:g.querySelector('.wf-army-label')?.textContent,stripes:g.querySelectorAll('.wf-army-stripe').length,aria:g.getAttribute('aria-label')}));
 const singles=[...document.querySelectorAll('#worldMap .wf-army:not(.wf-army-group)')].map(g=>g.dataset.army);
 return {groups,singles,sum:Math.round(s.nations.SPA.economy.levy+s.nations.COR.economy.levy)}});
ok(r.groups.length===1&&r.groups[0].ids==='SPA,COR'&&r.groups[0].stripes===2,'Sparta and Corinth at Athens share one shield with two stripes',JSON.stringify(r));
ok(r.groups[0]&&+r.groups[0].label===r.sum&&/^2 levies at Athens: Sparta \d/.test(r.groups[0].aria),'the shield shows their total and says who is there',JSON.stringify(r.groups[0]));
ok(r.singles.includes('THE')&&r.singles.includes('MAC')&&!r.singles.includes('SPA'),'your own levy and a lone rival levy keep their own shields',JSON.stringify(r.singles));
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nG20 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
