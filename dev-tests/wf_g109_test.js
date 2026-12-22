// G109: more sourced history beyond the Aegean: Chu destroys Ju (Shiji), Sparta and the King's treaty (Thucydides 8.18), Cyrus the
// Younger pays the Spartan sailors (Xenophon), Dionysius becomes tyrant of Syracuse (Diodorus 13.94-96; the government changes too),
// and Carthage makes peace with him (Diodorus 13.114; an AI war ends with a truce). Run: node dev-tests/wf_g109_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const at=(me,y,m,prep)=>p.evaluate(([me,y,m,prep])=>{wfAncientChooseScenario('greece');(gameState.settings??={}).stewards=false;wfAncientCreateCampaign(me);const s=gameState;s.date.year=y;s.date.month=m;s.date.week=0;
 if(prep==='war')wfAncientStartWar(s,'CAR','SYR','test',()=>{});const rel0=wfRel(s,'PER','SPA'),sil0=s.nations.SPA?.economy.silver,out=[];
 wfAncientHistoryEvents(s,(t,a,pr,ty,n,x)=>out.push({t,h:x?.headline||''}));return {out,rel:wfRel(s,'PER','SPA')-rel0,sil:(s.nations.SPA?.economy.silver||0)-(sil0||0),syr:s.nations.SYR?.government,war:wfAtWar(s,'CAR','SYR'),truce:!!wfAncientTruce(s,'CAR','SYR')}},[me,y,m,prep||'']);
const ju=await at('QIN',-431,9);
ok(ju.out.some(x=>x.h==='Chu destroys the state of Ju'&&/簡王元年，北伐滅莒/.test(x.t)),'Chu destroys Ju in 431, quoting the Shiji',JSON.stringify(ju.out).slice(0,300));
const tr=await at('ATH',-412,6);
ok(tr.out.some(x=>x.h==='Sparta and the Persian King make a treaty'&&/Thucydides 8\.18/.test(x.t))&&tr.rel===15,'Sparta and Persia make their treaty in 412 (relations +15)',JSON.stringify(tr).slice(0,300));
const sp=await at('SPA',-412,6);
ok(!sp.out.some(x=>/Persian King/.test(x.h)),'playing Sparta, the treaty is yours to make: no news event',JSON.stringify(sp.out));
const cy=await at('ATH',-407,3);
ok(cy.out.some(x=>x.h==='Cyrus the Younger comes to the coast')&&cy.sil===3,'Cyrus comes to the coast in 407 and pays Sparta (silver +3, a game estimate)',JSON.stringify(cy).slice(0,300));
const dy=await at('ATH',-405,2);
ok(dy.out.some(x=>x.h==='Dionysius becomes tyrant of Syracuse')&&/^Dionysius I/.test(dy.syr.leader)&&/Tyranny/.test(dy.syr.name),'Dionysius becomes tyrant of Syracuse, and its government changes',JSON.stringify(dy.syr));
const dyS=await at('SYR',-405,2);
ok(!dyS.out.some(x=>/Dionysius/.test(x.h))&&/^No single ruler/.test(dyS.syr.leader),'playing Syracuse, no one seizes power for you',JSON.stringify(dyS.syr));
const pc=await at('ATH',-405,8,'war');
ok(pc.out.some(x=>x.h==='Carthage and Dionysius make peace')&&!pc.war&&pc.truce,'Carthage and Syracuse at war in 405 make peace, with a truce',JSON.stringify({war:pc.war,truce:pc.truce,h:pc.out.map(x=>x.h)}));
const hint=await p.evaluate(()=>{wfAncientChooseScenario('greece');(gameState.settings??={}).stewards=false;wfAncientCreateCampaign('SPA');const s=gameState;s.date.year=-412;s.date.month=5;s.date.week=0;return wfAncientDecisionsAhead(s)});
ok(hint.some(t=>/^In history, in July: Sparta and the Persian King make a treaty \(Thucydides 8\.18\)\. Here it is your choice\.$/.test(t)),'playing Sparta, Decisions ahead says what history did next month',JSON.stringify(hint));
const fresh=await p.evaluate(()=>{wfAncientChooseScenario('greece');wfAncientCreateCampaign('SPA');Object.assign(gameState,{historyDone:{plague430:true},plague:{ATH:{until:99}},contacts:{SPA:['QIN']},insults:{x:1}});wfAncientCreateCampaign('ATH');return JSON.stringify([gameState.historyDone||null,gameState.plague||null,gameState.contacts||null,gameState.insults||null])});
ok(fresh==='[null,null,null,null]','a new game in the same page forgets the last game\'s history, plague, contacts and insults',fresh);
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nG109 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
