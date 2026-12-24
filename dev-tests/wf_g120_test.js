// G120: play-test of Saba, the Germanic peoples and Lu. Trade with a far land names the reachable land on the way; friendly words aimed at a
// name not on the map ask which land is meant; houses and longhouses settle new land; a thing or moot is an assembly of the chiefs; a war
// leader with no name is asked for, never invented; rites are religion (Lu's Zhou rites with the Zuo zhuan saying); Lu's Three Huan
// families are curbed at home; Phoenicia is part of Persia; temple notes no longer cite Lagash outside Sumer.
// Run: node dev-tests/wf_g120_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const plans=(me,lines)=>p.evaluate(async([me,lines])=>{wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;wfAncientCreateCampaign(me);const out={};
 for(const t of lines){const pl=await wfAncientMakePlan(t,'actions');out[t]={o:(pl.orders||[]).map(o=>o.type+(o.targetNation?':'+o.targetNation:'')).join(','),titles:(pl.orders||[]).map(o=>o.title||'').join(','),ex:(pl.orders||[]).map(o=>o.explanation||'').join(' '),q:pl.question||'',c:(pl.choices||[]).map(c=>c.text),nu:(pl.notUnderstood||[]).join(' '),adv:(pl.advice||[]).join(' ')}}return out},[me,lines]);
const s=await plans('SAB',['make an alliance with Tartessos','send envoys to Atlantis','trade with the Phoenicians','build a temple to Almaqah']);
const why=await p.evaluate(()=>wfAncientCheckOrder(gameState,'SAB',{nationId:'SAB',type:'propose_treaty',targetNation:'ATH',treatyType:'trade'},wfAncientNewReserved()));
ok(/too far/.test(why)&&/nearest land on the way that you can trade with is (the )?Lihyan and Dedan/.test(why),'trade with far-off Athens names Lihyan and Dedan on the way',why);
ok(/“Tartessos” is not a state or people on this game's map/.test(s['make an alliance with Tartessos'].q)&&s['make an alliance with Tartessos'].c.length&&s['make an alliance with Tartessos'].c.every(x=>/^Propose an alliance with /.test(x)),'an alliance with a name not on the map asks which land, with alliance choices',JSON.stringify(s['make an alliance with Tartessos']));
ok(/“Atlantis” is not/.test(s['send envoys to Atlantis'].q)&&s['send envoys to Atlantis'].c.every(x=>/^Send envoys to /.test(x)),'envoys to a name not on the map ask which land',JSON.stringify(s['send envoys to Atlantis']));
ok(/PER/.test(s['trade with the Phoenicians'].o)||/Persia/.test(s['trade with the Phoenicians'].q+s['trade with the Phoenicians'].adv),'the Phoenician cities are read as part of Persia',JSON.stringify(s['trade with the Phoenicians']));
ok(s['build a temple to Almaqah'].o==='build_temple'&&!/Lagash|Ur-Nanshe/.test(s['build a temple to Almaqah'].ex),'a temple in Saba no longer cites Lagash',JSON.stringify(s['build a temple to Almaqah']));
const g=await plans('GER',['build longhouses','hold a thing at the sacred grove','elect a war leader','hold the ancestral rites']);
ok(g['build longhouses'].o==='build_irrigation'&&/farmland \+1/.test(g['build longhouses'].adv),'longhouses settle new land',JSON.stringify(g['build longhouses']));
ok(g['hold a thing at the sacred grove'].titles==='Assembly of the chiefs and elders','a thing is an assembly of the chiefs and elders',JSON.stringify(g['hold a thing at the sacred grove']));
ok(!g['elect a war leader'].o&&/person you name/.test(g['elect a war leader'].q),'a war leader with no name is asked for, not invented',JSON.stringify(g['elect a war leader']));
ok(g['hold the ancestral rites'].titles==='Rites for the ancestors'&&!/Panathenaia|Lagash/.test(g['hold the ancestral rites'].ex),'ancestral rites are religion, with no Greek or Sumerian example',JSON.stringify(g['hold the ancestral rites']));
const l=await plans('LU',['perform the rites of Zhou','the three Huan families must obey me','build walls around Qufu','worship heaven with rites']);
ok(l['perform the rites of Zhou'].titles==='The rites of Zhou'&&/the rites of Zhou are all in Lu/.test(l['perform the rites of Zhou'].adv)&&!/ZHO/.test(l['perform the rites of Zhou'].o),'the rites of Zhou are held at home, with the Zuo zhuan saying',JSON.stringify(l['perform the rites of Zhou']));
ok(l['the three Huan families must obey me'].titles==='Curb the great clans'&&/Three Huan families/.test(l['the three Huan families must obey me'].adv),'the Three Huan families are curbed at home',JSON.stringify(l['the three Huan families must obey me']));
ok(l['build walls around Qufu'].o==='fortify_city'&&!l['build walls around Qufu'].nu,'walls around the capital leave no words over',JSON.stringify(l['build walls around Qufu']));
ok(l['worship heaven with rites'].titles==='Hold rites and offerings to Heaven','worship of Heaven gets a clean title',JSON.stringify(l['worship heaven with rites']));
ok(!errs.length,'no page errors',errs.join(' | '));
console.log(`G120 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
