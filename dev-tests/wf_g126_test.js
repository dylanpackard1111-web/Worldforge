// G126: wartime commands. At war, "them", "their" and "the enemy" mean your only enemy (or the leader of the other side in your oldest
// war): "make them pay tribute", "ambush them", "attack their capital" did nothing. A truce is a peace offer; an ambush is a battle in the
// field; storming the walls is an assault; starving a city out or a blockade is a siege. "Veii's" leaves no stray word. Chats and
// peacetime are not rewritten. Run: node dev-tests/wf_g126_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const plans=(me,foe,lines)=>p.evaluate(async([me,foe,lines])=>{wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;wfAncientCreateCampaign(me);if(foe&&!wfAtWar(gameState,me,foe))wfAncientStartWar(gameState,me,foe,'a test quarrel',()=>{});const out={};
 for(const t of lines){const pl=await wfAncientMakePlan(t,'actions');out[t]={o:(pl.orders||[]).map(o=>o.type+(o.targetNation?':'+o.targetNation:'')+(o.terms?.tribute?'+tribute':'')).join(','),q:pl.question||'',nu:(pl.notUnderstood||[]).join(' '),adv:(pl.advice||[]).join(' '),text:pl.text}}return out},[me,foe,lines]);
const r=await plans('ROM','VEI',['make them pay tribute','ambush them','attack their capital','ask for a truce','storm the walls','starve them out','blockade Veii']);
ok(r['make them pay tribute'].o==='make_peace:VEI+tribute','"make them pay tribute" asks Veii for tribute in the peace',JSON.stringify(r['make them pay tribute']));
ok(r['ambush them'].o==='march_levy:VEI'&&/meet Veii/.test(r['ambush them'].adv)&&r['ambush them'].text==='ambush them','an ambush is the levy meeting Veii in the field (and the plan keeps your words)',JSON.stringify(r['ambush them']));
ok(r['attack their capital'].o==='march_levy:VEI'&&!r['attack their capital'].nu,'"attack their capital" marches on Veii with no words over',JSON.stringify(r['attack their capital']));
ok(r['ask for a truce'].o==='make_peace:VEI'&&/24 months/.test(r['ask for a truce'].adv),'a truce is a peace offer, with the truce length',JSON.stringify(r['ask for a truce']));
/* G146: with the levy at home, the walls can only be stormed from a siege, so the plan marches on Veii first */
ok(r['storm the walls'].o==='assault_city:VEI'||(r['storm the walls'].o==='march_levy:VEI'&&/stormed from a siege/.test(r['storm the walls'].adv)),'storming the walls is an assault on Veii',JSON.stringify(r['storm the walls']));
ok(r['starve them out'].o==='march_levy:VEI'&&r['blockade Veii'].o==='march_levy:VEI'&&/siege/.test(r['starve them out'].adv),'starving them out and a blockade are a siege',JSON.stringify([r['starve them out'],r['blockade Veii']]));
const a=await plans('ATH',null,['ambush them','ask for a truce']);
ok(a['ambush them'].o==='march_levy:SPA'&&a['ask for a truce'].o==='make_peace:SPA','with several enemies, "them" is Sparta, the leader of the other side',JSON.stringify(a));
const k=await p.evaluate(()=>{wfAncientChooseScenario('greece');wfAncientCreateCampaign('ROM');const peace=wfAncientFoeText('ambush them','actions');wfAncientStartWar(gameState,'ROM','VEI','x',()=>{});return {peace,chat:wfAncientFoeText('tell them we are friends','chat:ETR'),war:wfAncientFoeText('burn their fields','actions')}});
ok(k.peace==='ambush them'&&k.chat==='tell them we are friends'&&/Veii's fields/.test(k.war),'peacetime and chats are not rewritten; at war "their fields" are Veii\'s',JSON.stringify(k));
ok(!errs.length,'no page errors',errs.join(' | '));
console.log(`G126 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
