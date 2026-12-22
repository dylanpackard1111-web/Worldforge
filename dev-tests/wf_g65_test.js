// G65 (first iPhone play-test, 21 Dec): a queued peace offer no longer makes the war "disappear" (Sparta besieging Athens said "there is no war with Sparta");
// "I prefer men to fight the war" to an ally asks it to join; "break the siege"; auto-play waits for each card's reading time (and a speed setting);
// cards carry a "For Athens" line and the month card a season line.
// Run: node dev-tests/wf_g65_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
const r=await p.evaluate(async()=>{localStorage.clear();wfAncientUseScenario('greece');gameState.settings={difficulty:'standard',stewards:false};wfAncientCreateCampaign('ATH');gameState.ui.guideOff=true;const out={};
 const s=gameState,r0=wfAncientNewReserved();wfAncientReserve(r0,{type:"make_peace",targetNation:"SPA",terms:{}},"ATH",s);
 out.dup=wfAncientCheckOrder(s,"ATH",{type:"make_peace",targetNation:"SPA",terms:{}},r0);
 out.sally=wfAncientCheckOrder(s,"ATH",{type:"sally_out",targetNation:"SPA"},r0);
 out.peaceFresh=wfAncientCheckOrder(s,"ATH",{type:"make_peace",targetNation:"SPA",terms:{}},wfAncientNewReserved());
 out.noWar=wfAncientCheckOrder(s,"ATH",{type:"make_peace",targetNation:"ARG",terms:{}},wfAncientNewReserved());
 const plan=async(t,w)=>{const pl=await wfAncientMakePlan(t,w);return {o:(pl.orders||[]).map(o=>o.type+':'+(o.targetNation||'')+':'+(o.ally||'')),q:pl.question?.text||pl.question||'',a:(pl.advice||[]).join(' ')}};
 out.men=await plan("Thank you but I prefer men to fight the war","chat:CRC");
 out.menNonAlly=await plan("send soldiers to help us","chat:MAC");
 out.siege=await plan("break the siege","actions");
 out.speedSel=(openContextPanel('ancientSettings'),!!document.getElementById('wfAutoSpeed'));closeContextPanel&&closeContextPanel();
 return out});
ok(/already in this month's orders/.test(r.dup)&&/war goes on/.test(r.dup),'a second peace offer says one is already queued and the war goes on',r.dup);
ok(/offered peace to Sparta/.test(r.sally)&&!/not besieging/.test(r.sally),'a sally with a peace offer queued explains the offer, not "not besieging"',r.sally);
ok(r.peaceFresh===null||r.peaceFresh===''||r.peaceFresh===undefined,'a first peace offer to Sparta is allowed',r.peaceFresh);
ok(/There is no war with Argos/.test(r.noWar||''),'peace with a city you are not at war with still says so',r.noWar);
ok(r.men.o.includes('call_to_arms:SPA:CRC')&&!/start a war/.test(r.men.q),'"I prefer men to fight the war" to ally Corcyra asks it to join against Sparta',JSON.stringify(r.men));
ok(!r.menNonAlly.o.length&&/only allies/.test(r.menNonAlly.a),'asking a non-ally for soldiers explains alliances first',JSON.stringify(r.menNonAlly));
ok(/no enemy army is camped/.test(r.siege.a),'"break the siege" with no besiegers says so',JSON.stringify(r.siege));
ok(r.speedSel,'Settings has an auto-play speed choice');
// play two months through the real Advance and look at the cards
await p.evaluate(()=>{enterGameplay()});await p.waitForTimeout(400);
const c=await p.evaluate(async()=>{const res={cards:[],meanings:0,season:''};for(let m=0;m<2;m++){wfAncientStopAuto();$("eventSequence").hidden=true;gameState.ui.eventPlayback={active:false,index:0,events:[]};await wfAncientAdvance({unit:"month",count:1});await new Promise(r=>setTimeout(r,300));wfAncientStopAuto();
  const pb=gameState.ui.eventPlayback;for(let i=0;i<pb.events.length;i++){wfAncientShowEvent(i);const e=pb.events[i];if(e.meaning)res.meanings++;if(document.querySelector('#eventCopy .wf-meaning'))res.cards.push(document.querySelector('#eventCopy .wf-meaning').textContent);const se=document.querySelector('#eventCopy .wf-season');if(se)res.season=se.textContent}}
 // reading time
 const pb=gameState.ui.eventPlayback;wfAncientShowEvent(0);res.ms=wfAncientReadMs();gameState.settings.autoSpeed='slow';res.slow=wfAncientReadMs();gameState.settings.autoSpeed='normal';
 res.idx0=pb.index;wfAncientStartAuto();await new Promise(r=>setTimeout(r,3200));res.idx1=pb.index;res.running=!!WFAncientPlaybackTimer;wfAncientStopAuto();return res});
ok(c.meanings>=1&&c.cards.some(t=>/^For Athens: /.test(t)),'cards carry a "For Athens" line',JSON.stringify(c.cards.slice(0,3)));
ok(/\(Skirophorion\)|\(Thargelion\)|\(Hekatombaion\)|\(Mounichion\)/.test(c.season),'the month card has a Greek season line',c.season);
ok(c.ms>=6000&&c.slow>c.ms,'each card stays up at least 6 s, longer on slow',c.ms+' / '+c.slow);
ok(c.idx1===c.idx0&&c.running,'auto-play does not move on within 3 seconds',c.idx0+'→'+c.idx1);
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nG65 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
