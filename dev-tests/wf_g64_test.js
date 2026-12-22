// G64 (whole world of 431 BCE, step 1: islands): the Greek territories now include the islands and coasts of Athens' league
// (Thucydides 2.9) but not Melos, Thera or Crete; Leucas is Corinthian; Carthage holds south-west Sardinia and Malta; the map key says so.
// Run: node dev-tests/wf_g64_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
const places={Euboea:[23.85,38.6,'ATH'],Aegina:[23.49,37.72,'ATH'],Naxos:[25.42,37.05,'ATH'],Andros:[24.85,37.86,'ATH'],Lesbos:[26.25,39.2,'ATH'],Chios:[26.06,38.36,'ATH'],Samos:[26.75,37.73,'ATH'],
 Rhodes:[28.0,36.2,'ATH'],Lemnos:[25.25,39.9,'ATH'],Thasos:[24.7,40.68,'ATH'],Zacynthus:[20.85,37.78,'ATH'],Halicarnassus:[27.43,37.06,'ATH'],Miletus:[27.28,37.53,'ATH'],
 Melos:[24.42,36.71,null],Thera:[25.43,36.4,null],Crete:[24.9,35.25,null],Corsica:[9.1,42.1,null],Leucas:[20.65,38.7,'COR'],SardiniaSW:[8.75,39.15,'CAR'],Malta:[14.43,35.88,'CAR'],Cyprus:[33.2,35.1,'PER']};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
const r=await p.evaluate(async(places)=>{localStorage.clear();wfAncientUseScenario('greece');gameState.settings={difficulty:'standard',stewards:false};wfAncientCreateCampaign('ATH');gameState.ui.guideOff=true;
 const inR=(r,[x,y])=>{let c=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const [xi,yi]=r[i],[xj,yj]=r[j];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c}return c};
 const near=(rings,pt,d)=>rings.some(r=>inR(r,pt)||r.some(q=>Math.hypot(q[0]-pt[0],q[1]-pt[1])<d));
 const out={};for(const [n,[x,y]] of Object.entries(places)){out[n]=Object.entries(WF_ANCIENT.territories).filter(([k,rs])=>rs.some(r=>inR(r,[x,y]))).map(([k])=>k)}
 out._nearMelos=Object.entries(WF_ANCIENT.territories).filter(([k,rs])=>near(rs,[24.42,36.71],0.08)).map(([k])=>k);
 enterGameplay();await new Promise(r=>setTimeout(r,500));const key=document.querySelector('.map-hint.wf-key, .wf-key');if(key){key.click();await new Promise(r=>setTimeout(r,200))}
 out._key=document.querySelector('.map-hint.wf-key')?.innerText||'';out._note=WF_ANCIENT.territoryNote||'';
 wfAncientUseScenario('sumer');out._sumer=!!WF_ANCIENT.territories||!!WF_ANCIENT.territoryNote;return out},places);
for(const [n,[,,own]] of Object.entries(places))ok(own?r[n].includes(own)&&r[n].length===1:r[n].length===0,`${n} → ${r[n].join(',')||'unshaded'}${own?'':' (expected unshaded)'}`,JSON.stringify(r[n]));
ok(!r._nearMelos.length,'nothing is drawn over Melos',JSON.stringify(r._nearMelos));
ok(/Thucydides 2\.9/.test(r._note)&&/Melos(,| and) Thera/.test(r._note),'the territory note cites Thucydides 2.9 and names Melos and Thera',r._note);
ok(!r._key||/Melos(,| and) Thera/.test(r._key),'the open map key shows the note',r._key.slice(0,300));
ok(!r._sumer,'Sumer has no territories or territory note');
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nG64 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
