// G106: typed orders from India and China that did nothing in a play probe: the Licchavis and Mallas count as the Ganges peoples, Anga
// is already Magadha's, elephants and pearls are goods, a stupa or monastery is temple works, crossbowmen and swordsmen are the levy;
// outside Sumer questions ask "which land", and a navy-capable land with no boats yet reads "Ships: none yet".
// Run: node dev-tests/wf_g106_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const run=(sc,id,lines)=>p.evaluate(async([sc,id,lines])=>{wfAncientChooseScenario(sc);(gameState.settings??={}).useAI=false;wfAncientCreateCampaign(id);const out={};
 for(const t of lines){const pl=await wfAncientMakePlan(t,'actions');out[t]={o:(pl.orders||[]).map(o=>o.type+(o.targetNation?':'+o.targetNation:'')+(o.treatyType?':'+o.treatyType:'')).join(','),q:pl.question||'',a:(pl.advice||[]).join(' ')}}return out},[sc,id,lines]);
const m=await run('greece','MAG',['ally with the Licchavis','offer elephants to Kuru','build a stupa','attack Anga','make an alliance','attack the Mallas']);
ok(m['ally with the Licchavis'].o==='propose_treaty:GAN:alliance','the Licchavis are among the Ganges peoples',JSON.stringify(m['ally with the Licchavis']));
ok(m['attack the Mallas'].o.includes('declare_war:GAN'),'so are the Mallas',JSON.stringify(m['attack the Mallas']));
ok(m['offer elephants to Kuru'].o==='improve_relations:KUR','elephants offered to Kuru go as gifts',JSON.stringify(m['offer elephants to Kuru']));
ok(m['build a stupa'].o==='build_temple','a stupa is temple works',JSON.stringify(m['build a stupa']));
ok(!m['attack Anga'].o&&/Anga is already part of Magadha/.test(m['attack Anga'].a+m['attack Anga'].q),'Anga is already part of Magadha',JSON.stringify(m['attack Anga']));
ok(m['make an alliance'].q==='An alliance with which land?','outside Sumer the question asks which land',JSON.stringify(m['make an alliance']));
const c=await run('greece','CHU',['recruit crossbowmen','train swordsmen and bowmen','build a monastery for the monks']);
ok(c['recruit crossbowmen'].o==='raise_levy'&&c['train swordsmen and bowmen'].o==='custom_action','recruiting crossbowmen raises the levy; training swordsmen drills it',JSON.stringify(c));
ok(c['build a monastery for the monks'].o==='build_temple','a monastery is temple works',JSON.stringify(c['build a monastery for the monks']));
const s=await run('sumer','LAG',['make an alliance']);
ok(s['make an alliance'].q==='An alliance with which city?','Sumer still asks which city',JSON.stringify(s));
const sh=await p.evaluate(()=>{wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;gameState.settings.stewards=true;wfAncientCreateCampaign('CHU');const start=wfAncientFigures(gameState);let all=[],S=gameState;for(let m=0;m<12;m++){Object.assign(gameState,S);S=resolveTurn(S,wfAncientStewardOrders(gameState)||[]);all=all.concat(S.lastTurnEvents||[])}Object.assign(gameState,S);
 const c=wfAncientSummaryCard(start,all,null,12,'month');return JSON.stringify(c.master||[])});
ok(/Ships: none yet \(Chu can build war boats\)/.test(sh)&&!/Ships 0/.test(sh),'Chu with no boats yet reads "Ships: none yet"',sh.slice(0,400));
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nG106 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
