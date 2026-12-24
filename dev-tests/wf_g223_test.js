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
/* from three more wars: Maya, Macedon and Carthage */
const war=(id,ords,n)=>p.evaluate(async([id,ords,n])=>{wfAncientChooseScenario('greece');gameState.settings.useAI=false;gameState.settings.stewards=false;wfAncientCreateCampaign(id);const out=[];for(let m=0;m<n;m++){const q=ords[m]?(await wfAncientMakePlan(ords[m],'actions')).orders:[];const n0=gameState.chronicle.length;Object.assign(gameState,resolveTurn(gameState,q.map(o=>({...o,nationId:id}))));out.push(...wfAncientPlaybackEvents(gameState.chronicle.slice(n0),id).map(e=>({h:e.headline||'',t:e.text||'',tl:wfCardTldr(e)})))}return out},[id,ords,n]);
let ev=await war('MAY',{0:'raise the levy',1:'attack the Olmecs'},6);
ok(ev.some(e=>/^Maya raise their levy/.test(e.h)),'The Maya raise their levy, not its',JSON.stringify(ev.slice(0,2)));
ok(ev.some(e=>/peace offer lapses.*The war goes on/.test(e.tl)),'When a peace offer lapses the war goes on',JSON.stringify(ev.filter(e=>/lapse/.test(e.h))));
ev=await war('MAC',{0:'attack Thrace',3:'make peace with Thrace'},5);
ok(!ev.some(e=>/(^|[^e] )Odrysian kingdom/.test(e.t+e.tl)),'"the Odrysian kingdom"',JSON.stringify(ev.find(e=>/(^|[^e] )Odrysian kingdom/.test(e.t+e.tl))||''));
ok(!ev.some(e=>/Scythians (proposes|offers)/.test(e.t+e.tl)),'Scythians propose');
ev=await war('ODR',{},2);
ok(ev.some(e=>/lands propose trade to Thrace/.test(e.h)&&/want to trade\. Answer in Chats/.test(e.tl))&&ev.filter(e=>/propose[s]? trade to Thrace/.test(e.h)).length<=3,'Many trade proposals in a month share one card',JSON.stringify(ev.filter(e=>/trade/.test(e.h)).map(e=>e.h)));
r=await p.evaluate(async()=>{wfAncientChooseScenario('greece');wfAncientCreateCampaign('CAR');gameState.ui.guideOff=true;enterGameplay();await wfAncientDoIt('attack Syracuse by sea');await new Promise(r=>setTimeout(r,300));const q=WFAncientPlan,c=q.choices[0],n=await wfAncientMakePlan(c.text,'actions');return {txt:$('contextContent').innerText,hid:$('ancientConfirm').offsetParent===null,c:c.label,o:n.checked.map(x=>x.order.type+(x.err?'!':'')).join(' ')}});
ok(r.o==='declare_war'&&/raid next month/.test(r.c)&&r.hid&&!/I'll do/i.test(r.txt),'An attack by sea says the raid comes after the war is declared, with no empty plan below the question',JSON.stringify({...r,txt:r.txt.slice(0,200)}));
ok(require('fs').statSync(path.resolve(path.dirname(file.slice(7)),'relief/clay.webp')).size>1000,'The clay picture is there');
ok(!errs.length,'No page errors',errs.join(' | '));
console.log(pass+' passed, '+fail+' failed');await b.close();process.exit(fail?1:0)})();
