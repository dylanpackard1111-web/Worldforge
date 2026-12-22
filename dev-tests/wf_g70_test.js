// G70: dated, sourced events of the wider world (431-400 BCE): Chinese reigns (Shiji), Rome, Carthage, Egypt and the partition of Jin.
// They fire only while their state is in the game, and random ruler deaths wait until a state's dated reigns are over.
// Run: node dev-tests/wf_g70_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const run=id=>p.evaluate(id=>{wfAncientChooseScenario('greece');wfAncientCreateCampaign(id);(gameState.settings??={}).stewards=false;let S=gameState;const got=[],texts=[],dies=[];
 for(let i=0;i<12*32+1;i++){S=resolveTurn(S,[]);for(const e of S.lastTurnEvents||[]){if(WF_WORLD_HISTORY.some(h=>h.headline===e.headline)){got.push(e.headline);texts.push(e.text)}else if(/ dies$/.test(e.headline||'')&&['QIN','CHU','ZHO','JIN','QI'].includes(e.nationId))dies.push(S.date.year+' '+e.headline)}}
 return {got,texts,dies,lead:{QIN:S.nations.QIN?.government.leader,CHU:S.nations.CHU?.government.leader,JIN:S.nations.JIN?.government.leader,ZHO:S.nations.ZHO?.government.leader},jinStab:S.nations.JIN?.stats.stability}},id);
const q=await run('QIN');
const want=["Rome defeats the Aequi and Volsci","Chu destroys the state of Ju","The Yiqu Rong raid Qin","Duke Zao of Qin dies","Rome takes Fidenae","King Kao of Zhou dies","Duke Huai of Qin is driven to suicide","Duke You of Jin is murdered","Duke Ling of Qin dies","Sparta and the Persian King make a treaty","Carthage invades Sicily","King Jian of Chu dies","Cyrus the Younger comes to the coast","Rome lays siege to Veii","Carthage takes Akragas","Dionysius becomes tyrant of Syracuse","Carthage and Dionysius make peace","Duke Xuan of Qi dies","Egypt breaks away from Persia","The Zhou king recognises the partition of Jin","King Weilie of Zhou dies","King Sheng of Chu is killed","Cyrus the Younger falls at Cunaxa","Duke Jian of Qin dies"];
ok(JSON.stringify(q.got)===JSON.stringify(want),'playing Qin, the dated events of 431-400 come in order (G86: with the Yiqu raid, Fidenae, Akragas and Cunaxa; G109: Ju, the Spartan-Persian treaty, Cyrus, Dionysius; the grain tax is Qin\'s own choice)',q.got.join(' | '));
ok(q.texts.every(t=>/\((Shiji|Livy|Diodorus|Xenophon|Thucydides)|Shiji\)|uncertain|Comprehensive Mirror/.test(t)),'every event names its source or says the date is uncertain');
ok(!q.dies.length,'no made-up ruler deaths in Qin, Chu, Zhou, Jin or Qi while dated reigns remain',q.dies.join(' | '));
ok(q.lead.QIN==='Duke Hui II of Qin'&&q.lead.CHU==='King Dao of Chu'&&q.lead.JIN==='Duke Lie of Jin'&&q.lead.ZHO==='King An of Zhou','the rulers in 399 BCE follow the Shiji',JSON.stringify(q.lead));
const a=await run('ATH');
ok(a.got.includes("Carthage invades Sicily")&&a.got.includes("Rome lays siege to Veii")&&a.got.includes("Egypt breaks away from Persia"),'an Athens game hears of Carthage, Rome and Egypt',a.got.join(' | '));
ok(!a.got.some(h=>/Qin|Zhou|Jin|Chu|Qi /.test(h)),'an Athens game without East Asia gets no Chinese events',a.got.join(' | '));
// G70: every world capital lies inside its territory or within 0.2 degrees of its edge (Qin, Zhou, Zheng and Song were redrawn by hand)
const off=await p.evaluate(()=>{const inside=(x,y,rings)=>{let c=false;for(const r of rings)for(let i=0,j=r.length-1;i<r.length;j=i++){const [xi,yi]=r[i],[xj,yj]=r[j];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c}return c};
 return wfWorldEntries().filter(w=>w.slon!=null).filter(w=>{const R=wfWorldRings(w.r);if(inside(w.slon,w.slat,R))return false;let d=1e9;for(const r of R)for(const [x,y] of r)d=Math.min(d,Math.hypot(x-w.slon,y-w.slat));return d>0.2}).map(w=>w.id)});
ok(!off.length,'every world capital sits in its own territory',off.join(','));
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nG70 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
