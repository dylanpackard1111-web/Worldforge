// G147: a siege to the end as Rome. Rome saw "52% (fair odds)" against Veii, declared war and lost five battles, because Veii called up
// its men the month war came: the advisor now says how far each side's levy can grow and the odds then. Besieged Rome no longer cites
// Thucydides 2.19 (Attica) for its fields; the Greek cities keep the note. "The palace of Rome sent no answer" is the council of Rome.
// Run: node dev-tests/wf_g147_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const r=await p.evaluate(async()=>{wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;gameState.settings.stewards=false;wfAncientCreateCampaign('ROM');enterGameplay();
 gameState.ui.advisorLog=[];await wfAncientAdvisorAsk('how do I beat Veii?');const adv=(gameState.ui.advisorLog.at(-1)?.lines||[]).join(' ');
 const orders={0:['declare war on Veii','raise the levy'],2:['march on Veii'],3:['march on Veii'],4:['march on Veii'],5:['march on Veii'],6:['march on Veii']},texts=[];
 for(let m=0;m<8;m++){const os=[];for(const t of orders[m]||[]){const pl=await wfAncientMakePlan(t,'actions');for(const o of pl.orders||[])os.push(wfAncientFinishOrder(o))}
  const S=resolveTurn(gameState,os);Object.assign(gameState,S);for(const e of gameState.lastTurnEvents)texts.push(e.text||'')}
 return {adv,blk:texts.filter(t=>/^The blockade cuts Rome/.test(t)),un:texts.filter(t=>/sent no answer to/.test(t)),gp:[wfGreekPolis('ATH'),wfGreekPolis('SPA'),wfGreekPolis('ROM'),wfGreekPolis('CAR')],harm:wfW('besiegersHarm')}});
const m1=r.adv.match(/about (\d+)% \(\w+ odds; a game estimate\)\..*?Once war comes, Veii \(Etruscans\) can call up more men: its levy can grow from 3\.0 to 5\.0 units .*?yours raised to 6\.0: your strength [\d.]+ against [\d.]+, about (\d+)%/);
ok(m1&&+m1[2]<+m1[1],'the advisor names both full levies (Veii 3.0 to 5.0, Rome to 6.0) and the lower odds then',r.adv.slice(0,600));
ok(r.blk.length>=1&&r.blk.every(t=>/the invaders lay waste the fields, vines and olive groves\.$/.test(t)&&!/Thucydides/.test(t)),'besieged Rome: fields, vines and olive groves laid waste, no Thucydides 2.19',JSON.stringify(r.blk.slice(0,1)));
ok(r.gp.join()==='true,true,false,false'&&/Thucydides 2\.19/.test(r.harm),'the Greek cities keep the Thucydides note',r.gp.join()+' '+r.harm);
ok(r.un.length>=1&&r.un.every(t=>/^The council of Rome sent no answer to Veii's terms\./.test(t)),'unanswered terms: "The council of Rome", not "The palace of Rome"',JSON.stringify(r.un.slice(0,1)));
ok(errs.length===0,'no page errors',errs.join('; '));
console.log(`G147 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
