// G133: your own land always stands out on the map. A peoples' territory has a faint fill and a dotted edge, so the Austronesians'
// islands vanished on green land: the player's territory now gets a gold edge (like the marker's ring), and the map key says so.
// G195: the owner chose the Painted atlas map, whose borders are solid lines, so the gold edge is solid too.
// Run: node dev-tests/wf_g133_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const look=id=>p.evaluate(async ID=>{wfAncientChooseScenario('greece');(gameState.settings??={}).stewards=false;wfAncientCreateCampaign(ID);gameState.ui.guideOff=true;enterGameplay();await new Promise(r=>setTimeout(r,1200));
 const me=[...document.querySelectorAll('path.wf-terr-me')],cs=me[0]?getComputedStyle(me[0]):null;wfAncientMapKey(true);const key=document.querySelector('#gameScreen .map-hint')?.textContent||'';wfAncientMapKey(false);
 return {n:me.length,ids:[...new Set(me.map(e=>e.dataset.control))],stroke:cs?.stroke||'',dash:cs?.strokeDasharray||'',width:cs?.strokeWidth||'',key:/Gold edge: your own land/.test(key)}},id);
const a=await look('AUN');
ok(a.n===1&&a.ids.join()==='AUN','the Austronesians\' territory is marked as yours',JSON.stringify(a));
ok(/255, 226, 122/.test(a.stroke)&&a.dash==='none'&&parseFloat(a.width)>=1.8,'it has a gold edge',JSON.stringify(a));
ok(a.key,'the map key explains the gold edge',JSON.stringify(a));
const t=await look('ATH');
ok(t.n===1&&t.ids.join()==='ATH','in Greece, Athens\' territory is marked as yours and no other land is',JSON.stringify(t));
ok(errs.length===0,'no page errors',errs.join(' | '));
console.log(`G133 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
