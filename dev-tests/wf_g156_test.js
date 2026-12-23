// G156: Corinth in the first year of the war. "ask Sparta to invade Attica" and "ask Thebes for help" were drafted as calls to arms
// and refused when time advanced ("Sparta already fights in this war"). The plan now says the ally already fights beside you (with
// the note on the Attic invasions, Thucydides 2.19, 2.47) and offers a joint blow. Asking an ally not yet at war still calls it.
// Chats with old Greek enemies name the quarrel the sources record (Corcyra: Epidamnus and Sybota, Thucydides 1.24-55).
// Run: node dev-tests/wf_g156_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const r=await p.evaluate(async()=>{const plan=async t=>{const pl=await wfAncientMakePlan(t,'actions');return {o:pl.orders.map(o=>o.type+':'+(o.targetNation||'')+(o.ally?':'+o.ally:'')).join(','),q:pl.question||'',ch:(pl.choices||[]).map(c=>c.text)}};
 wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;gameState.settings.stewards=false;wfAncientCreateCampaign('COR');
 const out={spa:await plan('ask Sparta to invade Attica'),the:await plan('ask Thebes for help')};
 const pc=await wfAncientMakePlan('why do you hate us?','chat:CRC');out.feud=String(wfAncientChatReply('CRC',pc));out.fd=[wfWorldFeud('SPA','ARG'),wfWorldFeud('THE','ATH')].map(Boolean);
 wfAncientCreateCampaign('ATH');out.crc=await plan('ask Corcyra for help against Sparta');return out});
ok(r.spa.o===''&&/^Sparta already fights beside you against Athens\. Its levy invades Attica in the campaigning season \(Thucydides 2\.19, 2\.47\)/.test(r.spa.q)&&r.spa.ch.includes('March the levy on Athens'),'"ask Sparta to invade Attica": Sparta already fights; march with it',JSON.stringify(r.spa));
ok(r.the.o===''&&/^Thebes already fights beside you against Athens\./.test(r.the.q),'"ask Thebes for help": Thebes already fights beside you',JSON.stringify(r.the));
ok(/^call_to_arms:SPA/.test(r.crc.o)&&!r.crc.q,'Athens asking Corcyra (not yet at war) still calls it to arms',JSON.stringify(r.crc));
ok(/We remember Epidamnus, and the sea battle of Sybota in 433 BCE/.test(r.feud)&&!/Old quarrels/.test(r.feud)&&r.fd.every(Boolean),'Corcyra names the quarrel over Epidamnus and Sybota; Argos-Sparta and Athens-Thebes feuds exist',r.feud.slice(0,300));
ok(errs.length===0,'no page errors',errs.join('; '));
console.log(`G156 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
