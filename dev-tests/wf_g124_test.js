// G124: everyday commands outside Sumer. "Improve relations with everyone" sends envoys only to lands within reach (Qi sent them to
// Athens and Sparta); "make friends with our neighbours" goes to the neighbours; "promote trade" asks with whom; "encourage farming" and
// "invest in agriculture" are the economy plan, worded for farmland, not canals; "become the strongest state" is the expansion plan;
// the likeliest threat in "prepare for war" is a land within reach, neighbours first (the Celts were warned of Corcyra), with "Defence",
// not "City defence"; "move south into Italy" is the migration rule; "build up our defences" leaves no words over. Sumer keeps its wording.
// Run: node dev-tests/wf_g124_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const plans=(sc,me,lines)=>p.evaluate(async([sc,me,lines])=>{wfAncientChooseScenario(sc);(gameState.settings??={}).useAI=false;wfAncientCreateCampaign(me);const out={};
 for(const t of lines){const pl=await wfAncientMakePlan(t,'actions');out[t]={o:(pl.orders||[]).map(o=>o.type+(o.targetNation?':'+o.targetNation:'')).join(','),q:pl.question||'',c:(pl.choices||[]).map(c=>c.text),nu:(pl.notUnderstood||[]).join(' '),adv:(pl.advice||[]).join(' ')}}
 out._nb=wfAncientNeighbourIds(gameState,me);return out},[sc,me,lines]);
const q=await plans('greece','QI',['improve relations with everyone','make friends with our neighbours','promote trade','encourage farming','invest in agriculture','become the strongest state','build up our defences','improve the economy']);
ok(!/ATH|SPA|COR|PER|CAR/.test(q['improve relations with everyone'].o)&&q['improve relations with everyone'].o.split(',').length===3,'Qi\'s envoys to everyone go to lands within reach, not to Greece',JSON.stringify(q['improve relations with everyone']));
ok(q['make friends with our neighbours'].o&&q['make friends with our neighbours'].o.split(',').every(x=>q._nb.includes(x.split(':')[1])),'friends with our neighbours means Qi\'s neighbours',JSON.stringify([q['make friends with our neighbours'],q._nb]));
ok(/With whom/.test(q['promote trade'].q)&&q['promote trade'].c.some(x=>/^Propose trade with /.test(x)),'promoting trade asks with whom',JSON.stringify(q['promote trade']));
ok(['encourage farming','invest in agriculture'].every(t=>/build_irrigation/.test(q[t].o)&&/improve_harvest/.test(q[t].o))&&/New farmland raises/.test(q['improve the economy'].adv)&&!/Canals/.test(q['improve the economy'].adv),'farming and agriculture are the economy plan, worded for farmland',JSON.stringify([q['encourage farming'],q['improve the economy'].adv]));
ok(/Expanding our land/.test(q['become the strongest state'].q),'becoming the strongest state is the expansion plan',JSON.stringify(q['become the strongest state']));
ok(q['build up our defences'].o==='fortify_city'&&!q['build up our defences'].nu,'building up the defences leaves no words over',JSON.stringify(q['build up our defences']));
const c=await plans('greece','CEL',['prepare for war','move south into Italy']);
ok(/^Defence now/.test(c['prepare for war'].adv)&&!/Corcyra|Athens|Sparta|Corinth|Persia/.test(c['prepare for war'].adv),'the Celts\' likeliest threat is a land within reach, and the note says "Defence"',JSON.stringify(c['prepare for war'].adv));
ok(/whole people cannot move/.test(c['move south into Italy'].adv),'moving south into Italy is the migration rule',JSON.stringify(c['move south into Italy']));
const sm=await plans('sumer','LAG',['prepare for war','improve the economy']);
ok(/^City defence now/.test(sm['prepare for war'].adv)&&/Canals raise/.test(sm['improve the economy'].adv),'Sumer keeps "City defence" and "Canals"',JSON.stringify([sm['prepare for war'].adv,sm['improve the economy'].adv]));
ok(!errs.length,'no page errors',errs.join(' | '));
console.log(`G124 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
