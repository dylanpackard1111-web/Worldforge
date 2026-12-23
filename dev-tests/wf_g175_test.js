// G175: Magadha. Month cards read "Matsya ships grain to Peoples of the Ganges": peoples' names now read "the peoples of ..." mid-sentence
// and "The peoples of ..." at the start. "build a fort at Pataligrama" carries the Mahaparinibbana Sutta note; a new capital explains
// that seats cannot move, with the Pataliputra tradition for Magadha.
// Run: node dev-tests/wf_g175_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const r=await p.evaluate(async()=>{wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;gameState.settings.stewards=false;wfAncientCreateCampaign('MAG');
 const plan=async t=>{const pl=await wfAncientMakePlan(t,'actions');return {o:(pl.orders||[]).map(o=>o.type).join(','),a:(pl.advice||[]).join(' ')+' '+(pl.question?.text||pl.question||'')}};
 const out={fort:await plan('build a fort at Pataligrama'),cap:await plan('build a new capital on the Ganges')};
 const fx=wfWorldPeoplesCase([{text:"Matsya ships grain to Peoples of the Ganges. Peoples of southern India send gifts to Aśmaka.",headline:"Peoples of the Ganges propose trade to Persia"}]);out.fx=fx[0];
 const all=[];for(let i=0;i<3;i++){const S=resolveTurn(gameState,[]);Object.assign(gameState,S);const ev=wfAncientPlaybackEvents(gameState.lastTurnEvents||[],'MAG');for(const e of ev)all.push(String(e.text||'')+' '+String(e.headline||''))}
 out.bad=all.filter(t=>/[a-z,] Peoples of /.test(t)).slice(0,2);out.n=all.length;return out});
ok(r.fort.o==='fortify_city'&&/Mahaparinibbana/.test(r.fort.a),'fort at Pataligrama: stronger walls with the source',r.fort.a.slice(0,150));
ok(r.cap.o===''&&/cannot move/.test(r.cap.a)&&/Udayin/.test(r.cap.a),'new capital: seats cannot move, with the Pataliputra tradition',r.cap.a.slice(0,200));
ok(r.fx.text==="Matsya ships grain to the peoples of the Ganges. The peoples of southern India send gifts to Aśmaka."&&r.fx.headline==="The peoples of the Ganges propose trade to Persia",'peoples\' names read naturally',JSON.stringify(r.fx));
ok(r.n>0&&r.bad.length===0,'no "Peoples of" mid-sentence in three months of cards',JSON.stringify(r.bad));
ok(errs.length===0,'no page errors',errs.join('; '));
console.log(`G175 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
