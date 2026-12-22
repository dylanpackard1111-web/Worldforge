// G107: a year as steppe herders and as the Maya: the Massagetae (who "sow nothing", Herodotus 1.216) improve pastures and wells, the
// Jōmon clear garden plots, the Scythians take plural verbs in every Greek game, a plural people "bring in a harvest", and raising horse
// archers raises the levy (training them drills it). Run: node dev-tests/wf_g107_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const dig=(sc,me,who)=>p.evaluate(([sc,me,who])=>{wfAncientChooseScenario(sc);(gameState.settings??={}).useAI=false;gameState.settings.stewards=false;wfAncientCreateCampaign(me);const s=gameState;s.nations[who].economy.grain+=20;s.nations[who].economy.labour=(s.nations[who].economy.labour||0)+20;
 const out=[];wfAncientApplyOrder(s,who,{type:'build_irrigation',nationId:who},(t,a,pr,ty,n,x)=>out.push({text:t,headline:x?.headline||''}));const ev=out.map(x=>({nationId:who,actors:[who],text:x.text,headline:x.headline}));wfWorldPolishEvents(s,ev);return ev.map(x=>x.text+' || '+x.headline).join(' ## ')},[sc,me,who]);
const mas=await dig('greece','MAS','MAS');
ok(/Massagetae and Saka improve pastures and wells/.test(mas)&&/Pasture rises to level/.test(mas)&&!/farmland/i.test(mas),'the Massagetae improve pastures and wells',mas);
const jom=await dig('greece','JOM','JOM');
ok(/clear new garden plots/.test(jom)&&!/drain/.test(jom),'the Jōmon clear new garden plots',jom);
const scy=await dig('greece','ATH','SCY');
ok(/^Scythians clear and drain new farmland/.test(scy),'the Scythians take plural verbs in a Greek game with no wider world',scy);
const sum=await dig('sumer','LAG','UMM');
ok(/Irrigation rises to level/.test(sum),'Sumer still says irrigation',sum);
const st=await p.evaluate(()=>{wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;gameState.settings.stewards=true;wfAncientCreateCampaign('MAY');const start=wfAncientFigures(gameState);let all=[],S=gameState;
 for(let m=0;m<12;m++){Object.assign(gameState,S);S=resolveTurn(S,wfAncientStewardOrders(gameState)||[]);all=all.concat(S.lastTurnEvents||[])}Object.assign(gameState,S);return wfAncientSummaryCard(start,all,null,12,'month').story||''});
ok(/Maya bring in a harvest/.test(st)&&!/Maya brings/.test(st),'"Maya bring in a harvest"',st);
const ph=await p.evaluate(async()=>{wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;wfAncientCreateCampaign('MAS');const out={};for(const t of ['raise horse archers','train archers','recruit more riders']){const pl=await wfAncientMakePlan(t,'actions');out[t]=(pl.orders||[]).map(o=>o.type+(o.title?':'+o.title:'')).join(',')}return out});
ok(ph['raise horse archers']==='raise_levy'&&ph['recruit more riders']==='raise_levy','raising horse archers or riders raises the levy',JSON.stringify(ph));
ok(ph['train archers']==='custom_action:Drill the levy','training archers drills the levy',JSON.stringify(ph));
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nG107 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
