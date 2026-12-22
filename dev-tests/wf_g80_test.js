// G80: rulers with a known accession reign from that year (Duke You of Jin from 433, Duke Zao of Qin from 442, Archidamus II c. 469).
// Run: node dev-tests/wf_g80_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const r=await p.evaluate(async()=>{wfAncientChooseScenario('greece');const st=(gameState.settings??={});st.stewards=false;st.useAI=false;wfAncientCreateCampaign('QIN');
 const yrs=id=>Math.floor((gameState.date.turn-gameState.rulers[id].since)/12),ask=async(to,t)=>{const pl=await wfAncientMakePlan(t,'chat:'+to);return String(wfAncientChatReply(to,pl))};
 const o={jin:yrs('JIN'),qin:yrs('QIN'),zho:yrs('ZHO'),qi:yrs('QI'),chu:yrs('CHU'),jinChat:await ask('JIN','who rules you?'),yanChat:await ask('YAN','who rules you?')};
 wfAncientChooseScenario('greece');wfAncientCreateCampaign('ATH');o.spa=yrs('SPA');o.per=yrs('PER');return o});
ok(r.jin===2&&r.qin===11&&r.zho===9&&r.qi===24&&r.chu===0,'Chinese rulers reign from their recorded accession years',JSON.stringify(r));
ok(r.spa===38&&r.per===34,'Archidamus II and Artaxerxes I reign from c. 469 and 465',r.spa+' '+r.per);
ok(/reigned 2 years \(dated from the sources\)/.test(r.jinChat),'Jin\'s envoys say Duke You has reigned 2 years, dated from the sources',r.jinChat.slice(0,160));
ok(/\(game estimate\)/.test(r.yanChat)||!/reigned/.test(r.yanChat),'a ruler without a recorded accession is still a game estimate',r.yanChat.slice(0,160));
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nG80 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
