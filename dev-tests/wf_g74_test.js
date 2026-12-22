// G74: chat grammar in world campaigns: no "King Jian of Chu of Chu", "The leaders of the Etruscan cities answer", and peoples with no
// single ruler say so plainly. Greek rulers keep their city ("... of Sparta"). Run: node dev-tests/wf_g74_test.js ../index.html "iPhone 13"
// G141: plural peoples now take "the" ("The leaders of the Etruscan cities answer"), so the check accepts it.
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const r=await p.evaluate(async()=>{wfAncientChooseScenario('greece');const o={},ask=async(id,t)=>wfAncientChatReply(id,await wfAncientMakePlan(t,'chat:'+id));
 wfAncientCreateCampaign('QIN');o.chu=await ask('CHU','hello, who rules you?');o.chuName=wfAncientRulerName('CHU');
 wfAncientCreateCampaign('CEL');o.etr=await ask('ETR','hello, who rules you?');o.etr2=await ask('ETR','what do you want from us?');
 wfAncientCreateCampaign('ATH');o.spaName=wfAncientRulerName('SPA');o.spa=await ask('SPA','hello, who rules you?');return o});
ok(!/of Chu of Chu/.test(r.chu)&&r.chuName==='King Jian of Chu','Chu\'s king is named once',r.chuName+' | '+r.chu.slice(0,80));
ok(/^The leaders of (the )?Etruscan cities answer: /.test(r.etr)&&/^The leaders of (the )?Etruscan cities answer: /.test(r.etr2),'peoples answer in the plural',r.etr.slice(0,60));
ok(/we have no single ruler: our chiefs and elders decide together/.test(r.etr)&&!/our ruler is No single ruler/.test(r.etr),'a people with no single ruler says so plainly',r.etr.slice(0,160));
ok(/ of Sparta$/.test(r.spaName)&&/ answers: /.test(r.spa),'Greek rulers keep their city and the singular',r.spaName+' | '+r.spa.slice(0,60));
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nG74 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
