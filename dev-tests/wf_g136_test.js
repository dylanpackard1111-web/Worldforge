// G136: Rome, Magadha and the Scythians. "ask the senate for war on Veii" declares war (the council's vote is part of the order);
// a triumph needs a battle won in the past year (nation.lastVictoryTurn, set by the battle code); auspices and omens are rites;
// gifts to Jain ascetics, monks or brahmins are their own action; taming wild horses tends the herds; Herodotus' skull cups get an honest
// answer; "protect our land from Veii" names Veii in the defence note.
// Run: node dev-tests/wf_g136_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const start=me=>p.evaluate(me=>{wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;gameState.settings.stewards=false;wfAncientCreateCampaign(me)},me);
const plans=lines=>p.evaluate(async lines=>{const out={};for(const t of lines){const pl=await wfAncientMakePlan(t,'actions');const o0=(pl.orders||[])[0];
 out[t]={o:(pl.orders||[]).map(o=>o.type+(o.targetNation?':'+o.targetNation:'')).join(','),title:o0?.title||'',tag:o0?.type==='custom_action'?wfAncientHistoryTag(o0).text:'',q:pl.question||'',adv:(pl.advice||[]).join(' ')}}return out},lines);
await start('ROM');
let r=await plans(['ask the senate for war on Veii','ask the senate for war','ask the assembly to make peace with Veii','hold a triumph','take the auspices','protect our land from Veii']);
ok(r['ask the senate for war on Veii'].o==='declare_war:VEI'&&/which land/.test(r['ask the senate for war'].q)&&r['ask the assembly to make peace with Veii'].o==='propose_pact:VEI','asking the senate or assembly for war or peace is the order itself',JSON.stringify([r['ask the senate for war on Veii'],r['ask the senate for war'],r['ask the assembly to make peace with Veii']]));
ok(!r['hold a triumph'].o&&/won none in the past year/.test(r['hold a triumph'].adv),'no triumph without a victory',JSON.stringify(r['hold a triumph']));
ok(r['take the auspices'].title==='Take the auspices'&&/rites, offerings and festivals/.test(r['take the auspices'].tag),'Rome takes the auspices (a rite)',JSON.stringify(r['take the auspices']));
ok(/Veii \(Etruscans\) \(relations -?\d+\) has levy strength/.test(r['protect our land from Veii'].adv)&&!/likeliest threat/.test(r['protect our land from Veii'].adv),'the defence note names the land you named',JSON.stringify(r['protect our land from Veii']));
const won=await p.evaluate(()=>{let S=gameState;wfAncientStartWar(S,'ROM','VEI','test',()=>{});S.nations.ROM.economy.levy=8;for(let m=0;m<8&&S.nations.ROM.lastVictoryTurn==null&&S.nations.VEI.lastVictoryTurn==null;m++){S=resolveTurn(S,[{type:'march_levy',targetNation:'VEI',nationId:'ROM'}]);Object.assign(gameState,S)}return {rom:gameState.nations.ROM.lastVictoryTurn,vei:gameState.nations.VEI.lastVictoryTurn,turn:gameState.date.turn}});
ok(won.rom!=null||won.vei!=null,'a battle records the winner\'s victory turn',JSON.stringify(won));
await p.evaluate(()=>{gameState.nations.ROM.lastVictoryTurn=gameState.date.turn});
r=await plans(['hold a triumph']);
ok(r['hold a triumph'].title==='A triumph through the city','after a victory Rome holds a triumph',JSON.stringify(r['hold a triumph']));
await start('MAG');
r=await plans(['support the Jains','honour the brahmins','honour the gods','read the omens','tame wild horses']);
ok(r['support the Jains'].title==='Gifts and protection for Jain ascetics'&&r['honour the brahmins'].title==='Gifts and protection for the brahmins'&&/^Hold rites and offerings to the gods$/.test(r['honour the gods'].title),'gifts to holy men are their own action; honouring the gods stays a rite',JSON.stringify([r['support the Jains'],r['honour the brahmins'],r['honour the gods']]));
ok(r['read the omens'].title==='Read the omens'&&r['tame wild horses'].title==='Tend and breed the herds','omens are read; wild horses join the herds',JSON.stringify([r['read the omens'],r['tame wild horses']]));
await start('SCY');
r=await plans(['drink from the skulls of enemies']);
ok(!r['drink from the skulls of enemies'].o&&/Herodotus \(4\.65\)/.test(r['drink from the skulls of enemies'].adv),'skull cups get an honest answer from Herodotus',JSON.stringify(r['drink from the skulls of enemies']));
ok(errs.length===0,'no page errors',errs.join(' | '));
console.log(`G136 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
