// G142: the advisor as a land outside Greece. The game summary reads "under the Haryanka king"; "how do I grow stronger?" gets strategic
// advice (it used to get the summary); the news names trade agreements among the lands you know and last month's trade and gifts,
// the same news from several lands as one line.
// Run: node dev-tests/wf_g142_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const ask=(me,months,qs)=>p.evaluate(async([me,months,qs])=>{wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;gameState.settings.stewards=false;wfAncientCreateCampaign(me);
 for(let m=0;m<months;m++){const S=resolveTurn(gameState,[]);Object.assign(gameState,S)}enterGameplay();const out={};
 for(const q of qs){gameState.ui.advisorLog=[];await wfAncientAdvisorAsk(q);const l=gameState.ui.advisorLog.at(-1)||{};out[q]={title:l.title||'',lines:(l.lines||[]).map(x=>String(x).replace(/<[^>]+>/g,''))}}return out},[me,months,qs]);
let r=await ask('MAG',5,['Game summary','how do I grow stronger?','what is happening in the world?']);
ok(/Magadha under the Haryanka king/.test(r['Game summary'].lines[0]),'the summary reads "under the Haryanka king"',r['Game summary'].lines[0]);
ok(r['how do I grow stronger?'].title==='Strategic advice','"how do I grow stronger?" gets strategic advice',JSON.stringify(r['how do I grow stronger?']));
const nl=r['what is happening in the world?'].lines.join(' ');
ok(/Trade agreements among them: [^.]+–[^.]+/.test(nl)&&/Last month: /.test(nl),'the news names trade among the lands you know and last month\'s news',nl);
ok(!/(\b[A-ZĀ-Ž][^.;]* proposes trade to Peoples of the Ganges\. ){2}/.test(nl),'the same news from several lands is one line',nl);
r=await ask('ATH',0,['news']);
ok(/At war: Athens and Sparta/.test(r['news'].lines.join(' ')),'Athens still hears its wars first',JSON.stringify(r['news']));
ok(errs.length===0,'no page errors',errs.join(' | '));
console.log(`G142 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
