// G145: small talk with a far-off land in Chats, as Magadha with the peoples of the eastern Punjab. "we accept your offer" with nothing waiting
// names "the peoples of the eastern Punjab" (not "Peoples of the eastern Punjab" mid-sentence); "we decline your alliance" says there is nothing to
// decline (it fell to "we have heard your words"); "what do you offer?" answers from their stores and trade terms; "who is the
// strongest?" speaks of lands, among the lands Magadha knows (not all 82 nations of the world). Order labels give plural peoples "the":
// "Propose trade agreement to the peoples of the eastern Punjab".
// Run: node dev-tests/wf_g145_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const r=await p.evaluate(async()=>{wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;gameState.settings.stewards=false;wfAncientCreateCampaign('MAG');
 const say=async t=>{const pl=await wfAncientMakePlan(t,'chat:PNJ');return {n:pl.orders.length,reply:String(wfAncientChatReply('PNJ',pl))}};
 const acc=await say('we accept your offer'),dec=await say('we decline your alliance'),off=await say('what do you offer?'),str=await say('who is the strongest?');
 const tr=await wfAncientMakePlan('yes, let us trade','chat:PNJ'),trReply=String(wfAncientChatReply('PNJ',tr));
 const known=WFAncientIds.filter(x=>gameState.nations[x]&&(x==='MAG'||x==='PNJ'||wfAncientInReach(gameState,x,'MAG'))).map(x=>wfShort(x));
 return {acc,dec,off,str,known,trLabel:tr.orders[0]?.label||'',trReply,grain:wfFmt(gameState.nations.PNJ.economy.grain)}});
ok(r.acc.n===0&&/nothing from the peoples of the eastern Punjab is waiting for your answer just now/.test(r.acc.reply),'"we accept your offer" with nothing waiting names the peoples of the eastern Punjab',r.acc.reply.slice(0,160));
ok(r.dec.n===0&&/so there is nothing to decline/.test(r.dec.reply)&&!/we have heard your words/.test(r.dec.reply),'"we decline your alliance" says there is nothing to decline',r.dec.reply.slice(0,160));
ok(r.off.n===0&&new RegExp('our storehouses hold '+r.grain.replace('.','\\.')+' grain and [\\d.]+ silver').test(r.off.reply)&&/One trade agreement covers all goods/.test(r.off.reply)&&/we trade at relations of -?\d+ or more \(now -?\d+\)/.test(r.off.reply),'"what do you offer?" answers from their stores and trade terms',r.off.reply.slice(0,300));
const m=r.str.reply.match(/the strongest land is (.+?) \([\d.]+\) and the weakest (.+?) \(/);
ok(m&&r.known.includes(m[1])&&r.known.includes(m[2]),'"who is the strongest?" ranks lands Magadha knows',r.str.reply.slice(0,200)+' | known '+r.known.join(', '));
ok(r.trLabel==='Propose trade agreement to the peoples of the eastern Punjab'&&/formal proposal: Propose trade agreement to the peoples of the eastern Punjab/.test(r.trReply),'order labels: "to the peoples of the eastern Punjab"',r.trLabel+' | '+r.trReply.slice(0,120));
ok(errs.length===0,'no page errors',errs.join('; '));
console.log(`G145 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
