// G79: news from elsewhere. Lands you have no contact with send no news, and headlines put wars and battles before field work, nearest first.
// Run: node dev-tests/wf_g79_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const r=await p.evaluate(()=>{wfAncientChooseScenario('greece');(gameState.settings??={}).stewards=true;wfAncientCreateCampaign('QIN');const o={};let S=gameState;const sums=[];
 for(let m=0;m<3;m++){S=resolveTurn(S,[]);const pb=wfAncientPlaybackEvents(S.lastTurnEvents,'QIN');const su=pb.find(e=>e.type==='summary');sums.push((su?.headlines||[]).join(' | ')+' '+JSON.stringify((su?.pins||[]).map(x=>x.id)))}
 o.qin=sums;
 const d={...gameState.date},ev=(t,n,a,txt)=>({date:d,type:t,nationId:n,actors:a,text:txt,headline:txt});
 const fake=[ev('economy','JIN',['JIN'],'Jin organises field work'),ev('war','CHU',['CHU','YUE'],'Chu declares war on Yue'),ev('diplomacy','ATH',['ATH','COR'],'Athens makes an alliance with Corinth'),ev('battle','SPA',['SPA','ATH'],'Sparta beats Athens')];
 Object.assign(gameState,S);const all=pb=>pb.flatMap(e=>e.type==='summary'?(e.headlines||[]):[e.headline||e.text]);let pb=wfAncientPlaybackEvents(fake,'QIN');o.fake1=all(pb);
 wfWorldAddContact(gameState,'QIN','ATH');pb=wfAncientPlaybackEvents(fake,'QIN');o.fake2=all(pb);
 wfAncientChooseScenario('greece');wfAncientCreateCampaign('COR');const d2={...gameState.date},ev2=(t,n,a,txt)=>({date:d2,type:t,nationId:n,actors:a,text:txt,headline:txt});
 pb=wfAncientPlaybackEvents([ev2('economy','ARG',['ARG'],'Argos organises field work'),ev2('diplomacy','MAC',['MAC','ODR'],'Macedon sends gifts to Thrace'),ev2('siege','SPA',['SPA','ATH'],'Sparta besieges Athens')],'COR');o.cor=all(pb);
 return o});
ok(r.qin.every(t=>!/Athens|Sparta|Corinth|Thebes|Persia|\"ATH\"|\"SPA\"/.test(t))&&r.qin.some(t=>t.trim().length>2)/* G358: a month of routine has no such card */,'a Qin player hears no news from Greece (no contact)',r.qin.join(' // '));
ok(r.fake1.some(t=>/Chu declares war/.test(t))&&!r.fake1.some(t=>/Athens|Sparta/.test(t)),'Chu\'s war is told and Greek news (even a battle) is left out',JSON.stringify(r.fake1));
ok(r.fake2.some(t=>/Sparta beats Athens/.test(t))&&r.fake2.some(t=>/Athens makes an alliance/.test(t)),'once Qin has contact with Athens, Greek news arrives',JSON.stringify(r.fake2));
ok(/Sparta besieges Athens/.test(r.cor[0]||'')&&!r.cor.some(t=>/organises? field work/.test(t)),'in a Greek game a siege comes first, and field work of others stays in the Chronicle (G344)',JSON.stringify(r.cor));
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nG79 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
