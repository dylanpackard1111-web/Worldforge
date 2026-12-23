// G223: Sumer's event cards are a clay tablet in the new look, not the old blue card; other lands keep the papyrus roll.
// Run: node dev-tests/wf_g223_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev]})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto(file);await p.waitForTimeout(600);
const start=(sc,id)=>p.evaluate(([sc,id])=>{wfAncientChooseScenario(sc);(gameState.settings??={}).useAI=false;wfAncientCreateCampaign(id)},[sc,id]);
const card=async(sc,id)=>{await p.evaluate(([sc,id])=>{wfAncientChooseScenario(sc);(gameState.settings??={}).useAI=false;gameState.settings.stewards=false;wfAncientCreateCampaign(id);gameState.ui.guideOff=true;enterGameplay()},[sc,id]);await p.waitForTimeout(400);await p.evaluate(()=>wfAncientAdvance(1));await p.waitForTimeout(1500);
 return p.evaluate(()=>{const es=$('eventSequence'),c=es.querySelector('.event-card'),h=es.querySelector('h2'),cs=getComputedStyle(c),r=c.getBoundingClientRect(),lum=x=>{const a=x.match(/[\d.]+/g).slice(0,3).map(v=>(v/=255)<=.03928?v/12.92:((v+.055)/1.055)**2.4);return .2126*a[0]+.7152*a[1]+.0722*a[2]},a=lum(cs.backgroundColor),b=lum(getComputedStyle(h).color);
  return {tablet:es.classList.contains('wf-tablet'),bg:cs.backgroundImage,roll:getComputedStyle(es.querySelector('.wf-roll'),'::before').display,contrast:(Math.max(a,b)+.05)/(Math.min(a,b)+.05),fits:r.left>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight,btn:[...es.querySelectorAll('.event-controls button')].filter(x=>x.offsetParent&&x.id!=='wfMoreHint').every(x=>x.getBoundingClientRect().height>=43),h:h.innerText}})};
let r=await card('sumer','LAG');ok(r.tablet&&/clay\.webp/.test(r.bg)&&r.roll==='none','Lagash reads a clay tablet, without papyrus rods',JSON.stringify(r));
ok(r.contrast>7,'Dark letters on clay are easy to read',String(r.contrast));ok(r.fits&&r.btn,'It fits the screen and its buttons are big enough',JSON.stringify(r));
r=await card('greece','ATH');ok(!r.tablet&&/papyrus\.webp/.test(r.bg)&&r.roll!=='none','Athens keeps the papyrus roll',JSON.stringify(r));
ok(require('fs').statSync(path.resolve(path.dirname(file.slice(7)),'relief/clay.webp')).size>1000,'The clay picture is there');
ok(!errs.length,'No page errors',errs.join(' | '));
console.log(pass+' passed, '+fail+' failed');await b.close();process.exit(fail?1:0)})();
