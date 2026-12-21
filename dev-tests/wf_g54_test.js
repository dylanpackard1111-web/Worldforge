// G54 (map look after the G43–G46 allied markers): regional markers (peoples or groups of tributary towns, not cities) show as spaced names with no dot and are
// never cut off at the screen edge; a site whose name has no room at this zoom keeps only a faint dot, so no bare nameless dots crowd the home view.
// Run: node dev-tests/wf_g54_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
await p.evaluate(()=>{localStorage.clear();wfAncientUseScenario('greece');gameState.settings={difficulty:'standard',stewards:false};wfAncientCreateCampaign('ATH');gameState.ui.guideOff=true;enterGameplay()});
await p.waitForTimeout(900);
const r=await p.evaluate(()=>{const regs=[...document.querySelectorAll('#ancientWorldLayer .wf-site-region')],sites=[...document.querySelectorAll('#ancientWorldLayer .wf-site-marker:not(.wf-site-region)')];
 const shown=t=>t.getAttribute('visibility')!=='hidden'&&getComputedStyle(t).display!=='none'&&t.getBoundingClientRect().width>0;
 const regOff=regs.map(g=>g.querySelector('text')).filter(t=>shown(t)).filter(t=>{const r=t.getBoundingClientRect();return r.left<0||r.right>innerWidth}).map(t=>t.textContent);
 const bare=sites.filter(g=>{const t=g.querySelector('text'),d=g.querySelector('.wf-site-dot');return d&&getComputedStyle(d).display!=='none'&&d.getBoundingClientRect().width>0&&!shown(t)&&!g.classList.contains('wf-site-quiet')}).map(g=>g.getAttribute('aria-label').split(':')[0]);
 return {nReg:regs.length,regDots:regs.filter(g=>g.querySelector('.wf-site-dot')).length,regOff,bare,ionia:wfAncientSiteIsRegion(WF_ANCIENT_SITES.find(s=>s.id==='IONIA_REGION')),phocis:wfAncientSiteIsRegion(WF_ANCIENT_SITES.find(s=>s.id==='PHOCIS')),sicyon:wfAncientSiteIsRegion(WF_ANCIENT_SITES.find(s=>s.id==='SICYON'))}});
ok(r.nReg>=7&&r.regDots===0,'regional markers have names but no city dot',JSON.stringify(r));
ok(r.ionia&&r.phocis&&!r.sicyon,'Ionia and Phocis count as regions; Sicyon is a city',JSON.stringify(r));
ok(r.regOff.length===0,'no region name is cut off at the screen edge',JSON.stringify(r.regOff));
ok(r.bare.length===0,'no full-size nameless dots on the home view',JSON.stringify(r.bare));
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nG54 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
