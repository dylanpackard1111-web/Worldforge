// G118: what a far-off land hears. The year review's headlines leave out wars between lands the player has never heard of (Magadha's year
// listed Syracuse's war on Veii), and "the Greeks" (Yavanas, Yauna) asks a far-off land which Greek city it means instead of offering
// its own neighbours. Run: node dev-tests/wf_g118_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const review=id=>p.evaluate(id=>{wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;wfAncientCreateCampaign(id);const start=wfAncientFigures(gameState);
 const ev=[{type:'war',nationId:'SYR',actors:['SYR','VEI'],headline:'Syracuse declares war on Veii',text:'Syracuse declares war on Veii.'},{type:'war',nationId:'KUR',actors:['KUR','PAN2'],headline:'Kuru declares war on Pañcāla',text:'Kuru declares war on Pañcāla.'}].filter(e=>gameState.nations[e.nationId]);
 const c=wfAncientSummaryCard(start,ev,null,12,'month');return c.headlines||[]},id);
const m=await review('MAG');
ok(!m.some(h=>/Syracuse/.test(h))&&m.some(h=>/Kuru declares war on Pañcāla/.test(h)),'as Magadha, the review leaves out Syracuse\'s war but keeps a war between Indian neighbours',JSON.stringify(m));
const a=await review('ATH');
ok(a.some(h=>/Syracuse declares war on Veii/.test(h)),'as Athens, Syracuse\'s war is still news',JSON.stringify(a));
const plans=(me,lines)=>p.evaluate(async([me,lines])=>{wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;wfAncientCreateCampaign(me);const out={};
 for(const t of lines){const pl=await wfAncientMakePlan(t,'actions');out[t]={o:(pl.orders||[]).map(o=>o.type+(o.targetNation?':'+o.targetNation:'')).join(','),q:pl.question||'',c:(pl.choices||[]).map(c=>c.label+'='+c.text)}}return out},[me,lines]);
const s=await plans('SIN',['trade pearls with the Greeks']);const g=s['trade pearls with the Greeks'];
ok(/The Greeks are many cities/.test(g.q)&&g.c.includes('Athens=trade pearls with Athens')&&g.c.includes('Sparta=trade pearls with Sparta'),'a far-off land is asked which Greek city it means',JSON.stringify(g));
const pe=await plans('PER',['send envoys to the Greeks','send envoys to Athens']);
ok(/many cities/.test(pe['send envoys to the Greeks'].q)&&pe['send envoys to Athens'].o==='improve_relations:ATH','Persia is asked too; naming a city still works',JSON.stringify(pe));
const at=await plans('ATH',['send envoys to Sparta']);
ok(at['send envoys to Sparta'].o==='improve_relations:SPA','Greek players are unchanged',JSON.stringify(at));
const ch=await p.evaluate(async()=>{wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;wfAncientCreateCampaign('DMT');enterGameplay();const out={};
 for(const t of ['we want your gold','hand over your silver','hello, king of Kush','who is your king?']){const pl=await wfAncientMakePlan(t,'chat:KUS');out[t]={q:pl.question||'',reply:String(wfAncientChatReply('KUS',pl)||'')}}return out});
ok(/How much tribute should I demand from (?:the )?Kingdom of Kush/.test(ch['we want your gold'].q)&&/How much tribute/.test(ch['hand over your silver'].q),'"we want your gold" in a chat is a tribute demand, not a question about wants',JSON.stringify(ch));
ok(/greet you/.test(ch['hello, king of Kush'].reply)&&/our ruler is/.test(ch['who is your king?'].reply),'a greeting that names the king is answered as a greeting; a question about him still names him',JSON.stringify(ch));
ok(!errs.length,'no page errors',errs.join(' | '));
console.log(`G118 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
