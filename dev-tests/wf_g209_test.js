// G209 (the owner's pick "2 and 4"): the last page before the game. The land's treasure stands in a gate or view of its own part of the world, with its allies, enemies and the difficulty.
const {chromium,devices}=require('playwright');const path=require('path'),fs=require('fs');
const idx=path.resolve(process.argv[2]||path.join(__dirname,'..','index.html')),dir=path.dirname(idx),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch(),errs=[];
const open=async(d,age='greece',opt={})=>{const p=await (await b.newContext({...devices[d],deviceScaleFactor:1,...opt})).newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto('file://'+idx);await p.waitForTimeout(500);await p.click('#newGame');await p.click('#modeCountry');if(age==='sumer'){await p.click('#ageNext');await p.waitForTimeout(900)}await p.click('.wf-age-'+age+' em');await p.waitForTimeout(500);return p};
const go=(p,id)=>p.evaluate(id=>{setScreen('setupScreen');selectSetupCountry(id);$('reviewCampaign').click()},id);
let p=await open(dev);
// every land has a gate with a file, a note and a credit
const r=await p.evaluate(()=>{const g={},no=[];for(const key of ['greece','sumer']){wfAncientChooseScenario(key);for(const id of Object.keys(WF_LAND_INFO[key])){const k=wfGateOf(id),st=wfSceneStyle(id);(g[k]=g[k]||[]).push(id);if(!WF_GATE_NOTE[k]||!WF_GATE_LAND[id]&&!(( st??'?') in WF_GATE_STYLE))no.push(id+':'+st)}}wfAncientChooseScenario('greece');return {g,no}});
ok(!r.no.length,'every land is given a gate or view on purpose',r.no.join());
const credits=fs.readFileSync(path.join(dir,'relief/gates/CREDITS.txt'),'utf8'),miss=Object.keys(r.g).filter(k=>!fs.existsSync(path.join(dir,'relief/gates',k+'.webp'))||!credits.includes(k+'.webp:'));
ok(!miss.length&&Object.keys(r.g).length>=12,'each of the '+Object.keys(r.g).length+' pictures is there, with its source',miss.join());
ok(r.g.temple.includes('ATH')&&r.g.persepolis.includes('PER')&&r.g.china.includes('CHU')&&r.g.andes.includes('CHV')&&r.g.pillars.includes('MAG'),'Greece, Persia, China, the Andes and India get their own');
// what it says
await go(p,'ATH');let t=await p.evaluate(()=>['confirmNation','gateLeader','confirmPeriod','gateFriends','gateFriendNames','gateFoes','gateFoeNames','gateCredit'].map(i=>$(i).textContent));
ok(t[0]==='Athens'&&/Pericles/.test(t[1])&&t[2]==='431 BCE'&&t[3]==='1 ally'&&t[4]==='Corcyra'&&t[5]==='3 enemies'&&/Sparta/.test(t[6])&&/Paestum/.test(t[7]),'Athens: leader, date, ally, enemies and the source of the picture',t.join(' | '));
await go(p,'ARG');t=await p.evaluate(()=>[$('gateFoes').textContent,$('gateFoeNames').textContent]);ok(!/enem/.test(t[0]),'Argos has no enemies at the start',t.join());
await go(p,'MAY');t=await p.evaluate(()=>[$('gateFriends').textContent,$('gateFoes').textContent]);ok(t[0]==='No allies'&&t[1]==='At peace','a land with no recorded ties says so',t.join());
// difficulty
await go(p,'ATH');ok(await p.evaluate(()=>getComputedStyle($('setupSettings')).display==='none'&&document.querySelector('[data-level=standard]').getAttribute('aria-pressed')==='true'),'Normal is chosen at first');
await p.click('[data-level=challenging]');ok(await p.evaluate(()=>$('setupSettings').value==='challenging'&&/one tenth smaller/.test($('gateLevelNote').textContent)&&Math.abs(wfR.challengingYield-.9)<1e-9),'Hard says what it does, and that is what the game does');
await p.click('#startCampaign');ok(await p.evaluate(()=>!!document.querySelector('.wf-gate-through')&&$('gameScreen').classList.contains('active')),'Enter history opens the map and the gate swings past');
await p.waitForTimeout(1800);ok(await p.evaluate(()=>!document.querySelector('.wf-gate-through')&&gameState.campaign.difficulty==='challenging'),'the gate is gone afterwards and the campaign is on Hard',await p.evaluate(()=>gameState.campaign.difficulty));
p=await open(dev,'greece',{reducedMotion:'reduce'});await go(p,'SPA');await p.click('#startCampaign');ok(await p.evaluate(()=>!document.querySelector('.wf-gate-through')&&$('gameScreen').classList.contains('active')),'no movement when the phone asks for less of it');
p=await open(dev,'sumer');await p.click('#reviewCampaign');ok(await p.evaluate(()=>/2500 BCE/.test($('confirmPeriod').textContent)&&/Lagash/.test($('confirmNation').textContent)),'Sumer: date and city');
ok(await p.evaluate(()=>Object.keys(WF_GATE_NOTE).every(k=>WF_GATE_SPOT[k])),'every picture says where the treasure stands');
// it fits, for the longest names too
for(const d of [dev,'iPhone SE','iPhone 13 landscape','iPhone 13 Pro Max']){p=await open(d);const bad=await p.evaluate(()=>{const out=[];for(const id of Object.keys(WF_LAND_INFO.greece)){selectSetupCountry(id);setScreen('confirmScreen');wfGate(id);const W=innerWidth,H=innerHeight;for(const s of ['#confirmNation','#gateLeader','#startCampaign','#gateCredit','.wf-gate-facts','.wf-gate-level']){const e=document.querySelector(s),q=e.getBoundingClientRect();if(q.left<-1||q.right>W+1||q.top<0||q.bottom>H+1||e.scrollWidth>e.clientWidth+1)out.push(id+s)}const a=$('gateArt').getBoundingClientRect(),v=$('gateView').getBoundingClientRect(),st=$('gateStage').getBoundingClientRect();if(wfLandArt(id)&&(a.height<54||a.width>v.width*.3+1||a.left<st.left-1||a.right>st.right+1||a.top<st.top||a.bottom>st.bottom+1))out.push(id+' treasure '+[a.left,a.top,a.width,a.height].map(Math.round));if(v.left>st.left+1||v.right<st.right-1||v.top>st.top+1)out.push(id+' picture has a gap');const k=$('backToSetup').getBoundingClientRect(),n=$('gateLeader').getBoundingClientRect();if(n.top<k.bottom&&n.left<k.right)out.push(id+' back')}return out});
 ok(!bad.length,d+': every land fits, with a small treasure standing inside the picture',bad.slice(0,8).join())}
p=await open(dev);await go(p,'PER');await p.waitForTimeout(300);await p.screenshot({path:path.join(__dirname,'g209-gate.png')});await p.click('#backToSetup');ok(await p.evaluate(()=>$('setupScreen').classList.contains('active')&&$('setupCountry').value==='PER'),'Back keeps your choice');
ok(!errs.length,'no page errors',errs.join());console.log(`G209 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
