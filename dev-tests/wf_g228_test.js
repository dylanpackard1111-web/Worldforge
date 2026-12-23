// G228: the third period, Alexander the Great, 336 BCE: its own world, people, wars and rules (an empire that must be beaten heartland by heartland, and one that breaks apart without a named heir). The other two periods stay as they were.
// Run: node dev-tests/wf_g228_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path'),fs=require('fs');
const idx=path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev]})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto('file://'+idx);await p.waitForTimeout(700);
await p.evaluate(()=>{window.wfT=(sc,id)=>{wfAncientChooseScenario(sc);(gameState.settings??={}).useAI=false;wfAncientCreateCampaign(id);gameState.ui.guideOff=true;enterGameplay()};
 window.wfMonth=(own)=>Object.assign(gameState,resolveTurn(gameState,[...(own||[]),...wfAncientStewardOrders(gameState).filter(o=>!['declare_war','make_peace','march','march_levy','propose_treaty','recall_levy'].includes(o.type))]))});
const w0=await p.evaluate(()=>{wfT('greece','ATH');return {n:WFAncientIds.length,per:wfAncientPolityName('PER'),year:gameState.date.year,sites:JSON.stringify(WF_ANCIENT.towns||WF_ANCIENT.sites||[]).length,mag:!!gameState.nations.MAG}});
const o=await p.evaluate(()=>{wfT('alexander','MAC');const s=gameState,war=(a,b)=>s.nations[a].diplomacy.atWarWith.includes(b);
 return {date:s.date.year+'/'+s.date.month,ids:Object.keys(WF_LAND_INFO.alexander).length,mac:s.nations.MAC.government.leader,per:s.nations.PER.government.leader,war:war('MAC','PER')&&war('PER','EGY'),ally:['COR','ARG','EPI'].every(x=>s.nations.MAC.diplomacy.allies.includes(x)),trib:s.nations.ODR.overlord==='MAC'&&s.nations.PAE.overlord==='MAC',
 blank:WFAncientIds.filter(id=>!s.nations[id].government?.leader||!wfLandInfo(id).t),stale:WFAncientIds.filter(id=>/Pericles|Archidamus|Artaxerxes I\b|\b43[01]\b(?! BCE to)/.test(s.nations[id].government.leader)),
 noart:WFAncientIds.filter(id=>!WF_SCENE_ART[wfSceneStyle(id)]&&wfSceneStyle(id)!=='greek'&&!wfSceneStyle(id))}});
ok(o.date==='-336/9','the campaign opens in October 336 BCE',o.date);ok(o.ids>=115,'the whole world is there: '+o.ids+' lands');
ok(/Alexander III/.test(o.mac)&&/Darius III/.test(o.per),'Alexander and Darius rule',o.mac+' / '+o.per);ok(o.war&&o.ally&&o.trib,'Macedon and Persia are at war, Egypt is in revolt, the league and the tributaries stand',JSON.stringify(o));
ok(!o.blank.length&&!o.stale.length,'every land has a ruler line and a page of its own, none from 431',JSON.stringify([o.blank,o.stale]));ok(!o.noart.length,'every land has its own picture style',o.noart.join());
/* the Advisor and the rulers */
const say=q=>p.evaluate(async q=>{await wfAncientAdvisorAsk(q);const L=gameState.ui.advisorLog||gameState.advisorLog||WFAncientAdvisorLog;const e=L.at(-1);return (e.title||'')+': '+(e.lines||[]).join(' ')},q);
let r=await say('Who is Darius?');ok(/Persia is led by Darius III/.test(r),'"Who is Darius?" names him',r);r=await say('who rules Rome');ok(/Papirius Crassus/.test(r),'"Who rules Rome?" names the consuls',r);
r=await say('how strong is our army');ok(/Our levy is 13/.test(r),'"How strong is our army?" gives the figures',r);r=await say('who is Pericles');ok(!/led by/.test(r),'Pericles does not rule anyone here',r);
/* a large empire falls heartland by heartland */
const c=await p.evaluate(async()=>{const out={stages:[],town:[],hungry:0,wait:null};wfT('alexander','MAC');
 for(let i=0;i<60&&gameState.nations.PER.overlord!=='MAC';i++){const pl=await wfAncientMakePlan('march on Persia','actions'),mine=[];for(const x of pl.checked){if(!x.err)mine.push({nationId:'MAC',...x.order});else if(/road to/.test(x.err))out.wait=x.err}
  const st=gameState.nations.PER.lostStages||0;wfMonth(i%2?[]:mine);const e=gameState.nations.PER;if((e.lostStages||0)>st){out.stages.push(gameState.date.turn);out.town.push(gameState.provinces['ancient:per'].name)}if((e.lostStages||0)<3&&e.economy.blockaded)out.hungry++}
 out.end=gameState.nations.PER.overlord;out.turn=gameState.date.turn;return out});
ok(c.stages.length===3&&c.town.join()==='Tyre,Babylon,Persepolis','Persia falls back on Tyre, Babylon and Persepolis',JSON.stringify(c));ok(c.end==='MAC'&&c.turn>=24,'and surrenders only after the last of them, after '+c.turn+' months');
ok(/The road to (Tyre|Babylon|Persepolis) is long/.test(c.wait||''),'the army must wait for supplies between them',c.wait);ok(!c.hungry,'one siege does not cut the whole empire off');
/* the heir */
const heir=async name=>p.evaluate(async name=>{wfT('alexander','MAC');const s=gameState;for(const id of ['ODR','PAE','PER']){s.nations[id].overlord='MAC';s.nations[id].diplomacy.atWarWith=[]}for(const w of s.wars)w.ended=true;for(const id of WFAncientIds)s.nations[id].diplomacy.atWarWith=[];s.nations.MAC.lostStages=0;
 if(name)s.nations.MAC.heir={name};s.date.year=-323;s.date.month=4;s.date.turn=150;const L=[];for(let i=0;i<4;i++){wfMonth();for(const e of gameState.chronicle)if(/empire|dies/.test(e.headline||''))L.push(e.headline)}return {L:[...new Set(L)],held:Object.keys(gameState.nations).filter(x=>gameState.nations[x].overlord==='MAC')}},name);
r=await heir(null);ok(r.L.some(x=>/breaks apart/.test(x))&&r.held.length<3,'without an heir Alexander\'s empire breaks apart in 323',JSON.stringify(r));
r=await heir('Hephaestion');ok(!r.L.some(x=>/breaks apart/.test(x)),'with a named heir it does not break apart',JSON.stringify(r));
/* goals, saving, and going back to the other periods */
const g=await p.evaluate(()=>{wfT('alexander','MAC');wfMonth();const a=wfAncientAmbitionProgress(gameState,'tributary').pct,nm=(gameState.ambitions.names||[]).length;const save=JSON.parse(JSON.stringify(gameState));return {a,nm,key:save.scenarioKey||save.worldState?.scenario||save.scenario||'',size:JSON.stringify(save).length}});
ok(g.a<100&&!g.nm,'tributaries inherited from Philip do not count as your own conquests',JSON.stringify(g));
const w1=await p.evaluate(()=>{wfT('greece','ATH');return {n:WFAncientIds.length,per:wfAncientPolityName('PER'),year:gameState.date.year,sites:JSON.stringify(WF_ANCIENT.towns||WF_ANCIENT.sites||[]).length,mag:!!gameState.nations.MAG}});
ok(JSON.stringify(w0)===JSON.stringify(w1),'431 BCE is unchanged after playing 336 BCE',JSON.stringify([w0,w1]));
ok(await p.evaluate(()=>{wfT('sumer','LAG');return WFAncientIds.length===9}),'and Sumer still has its nine cities');
r=await p.evaluate(()=>{wfT('alexander','PER');const m=document.querySelector('#wfSumerMarker').getAttribute('transform').match(/[\d.]+/g).map(Number),a=project(23.7,38),q=project(28,38);return {d:Math.hypot(m[0]-a[0],m[1]-a[1]),u:Math.hypot(q[0]-a[0],q[1]-a[1]),t:document.querySelector('#wfSumerMarker .sumer-sub').textContent}});
ok(r.d<r.u&&r.t==='13 powers','far out, the Greece marker stands in Greece',JSON.stringify(r));
ok(fs.statSync(idx).size<1434*1024,'the page stays under its size limit');
ok(!errs.length,'no page errors',errs.join('; '));console.log(`${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
