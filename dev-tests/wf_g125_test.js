// G125: chats and advisor questions as a world land. In a chat "we want peace" is an oath of peace with the land you speak to; threats
// ("your lands will be ours") are answered like insults and count with them (two send the envoys home); news from a ruler covers the
// lands it knows, not "Sumer"; words the envoys cannot answer get a fallback that is not called a question. The advisor answers
// "who is the strongest?", "who can we trade with?" and "what is happening in the world?" (they gave the game summary), outside Sumer
// for the lands within reach only. Run: node dev-tests/wf_g125_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const chat=await p.evaluate(async()=>{wfAncientChooseScenario('greece');(gameState.settings??={}).stewards=false;gameState.settings.useAI=false;wfAncientCreateCampaign('QI');const out={};
 for(const t of ['we want peace','what news?','send us your scholars','your lands will be ours','you will fall']){const pl=await wfAncientMakePlan(t,'chat:LU');const r=wfAncientChatReply('LU',pl);out[t]={o:pl.orders.map(o=>o.type+':'+(o.targetNation||'')).join(','),r:String(typeof r==='string'?r:JSON.stringify(r))}}
 out.closed=Number(gameState.chatClosed?.LU||0)>gameState.date.turn;return out});
ok(chat['we want peace'].o==='propose_pact:LU','in a chat with Lu, "we want peace" is an oath of peace with Lu',JSON.stringify(chat['we want peace']));
ok(/among the lands we know/.test(chat['what news?'].r)&&!/Sumer/.test(chat['what news?'].r),'a ruler\'s news covers the lands it knows, not Sumer',chat['what news?'].r);
ok(/^(We hear you|Our envoys wrote that down|Say it more plainly)/.test(chat['send us your scholars'].r)&&!/question/.test(chat['send us your scholars'].r),'words the envoys cannot answer are not called a question',chat['send us your scholars'].r);
ok(/words do not move/.test(chat['your lands will be ours'].r)&&/envoys are leaving/.test(chat['you will fall'].r)&&chat.closed,'threats are answered like insults, and a second one sends the envoys home',JSON.stringify([chat['your lands will be ours'].r,chat['you will fall'].r]));
const adv=await p.evaluate(async()=>{wfAncientChooseScenario('greece');(gameState.settings??={}).stewards=false;gameState.settings.useAI=false;wfAncientCreateCampaign('GER');enterGameplay();const out={};
 for(const q of ['who is the strongest?','who can we trade with?','what is happening in the world?']){gameState.ui.advisorLog=[];await wfAncientAdvisorAsk(q);out[q]=gameState.ui.advisorLog.at(-1)}return out});
const st=adv['who is the strongest?'],tw=adv['who can we trade with?'],nw=adv['what is happening in the world?'];
ok(/strongest lands you know/.test(st.title)&&st.lines.some(l=>/Cherusci \(you\)/.test(l))&&!st.lines.some(l=>/Persia|Athens|Sparta|Carthage/.test(l)),'"who is the strongest?" ranks the lands within reach, with you among them',JSON.stringify(st));
ok(/Who you can trade with/.test(tw.title)&&tw.lines.some(l=>/would likely (accept|refuse)/.test(l))&&!tw.lines.some(l=>/Persia|Athens|Sparta/.test(l)),'"who can we trade with?" lists partners within reach and whether they would accept',JSON.stringify(tw));
ok(/News of the lands you know/.test(nw.title)&&nw.lines.some(l=>/beyond your reach/.test(l)),'"what is happening in the world?" gives the news of the lands within reach',JSON.stringify(nw));
const sm=await p.evaluate(async()=>{wfAncientChooseScenario('sumer');(gameState.settings??={}).stewards=false;gameState.settings.useAI=false;wfAncientCreateCampaign('LAG');enterGameplay();gameState.ui.advisorLog=[];await wfAncientAdvisorAsk('who is the strongest?');return gameState.ui.advisorLog.at(-1)});
ok(/strongest cities you know/.test(sm.title),'in Sumer the answer speaks of cities',JSON.stringify(sm));
ok(!errs.length,'no page errors',errs.join(' | '));
console.log(`G125 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
