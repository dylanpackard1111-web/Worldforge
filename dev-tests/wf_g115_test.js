// G115: the Maya, the Andes, Kush and the desert. The ball game, a carved stela, clearing jungle, terraces on a mountainside and cacao
// are orders; a raid on a name that is not on the map asks which land you mean (nearest first); mining and smelting are works on the land;
// the Arab peoples improve pastures and wells (herders) and the Garamantes their wells and oasis fields.
// Run: node dev-tests/wf_g115_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const plans=(me,lines)=>p.evaluate(async([me,lines])=>{wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;wfAncientCreateCampaign(me);const out={};
 for(const t of lines){const pl=await wfAncientMakePlan(t,'actions');out[t]={o:(pl.orders||[]).map(o=>o.type+(o.targetNation?':'+o.targetNation:'')).join(','),titles:(pl.orders||[]).map(o=>o.title||'').join(','),q:pl.question||'',c:(pl.choices||[]).map(c=>c.label+'='+c.text),nu:(pl.notUnderstood||[]).join(' ')}}return out},[me,lines]);
const m=await plans('MAY',['play the ball game','carve a stela of our king','clear the jungle for maize','trade cacao with the Olmec']);
ok(m['play the ball game'].titles==='Hold games and a feast','playing the ball game is games and a feast',JSON.stringify(m['play the ball game']));
ok(/stele/i.test(m['carve a stela of our king'].titles),'a carved stela is a monument to the ruler',JSON.stringify(m['carve a stela of our king']));
ok(m['clear the jungle for maize'].o==='build_irrigation'&&!m['clear the jungle for maize'].nu,'clearing jungle is new farmland, with no word left over',JSON.stringify(m['clear the jungle for maize']));
ok(m['trade cacao with the Olmec'].o==='propose_treaty:OLM','cacao is a trade good',JSON.stringify(m['trade cacao with the Olmec']));
const c=await plans('CHV',['build terraces on the mountainside']);
ok(c['build terraces on the mountainside'].o==='build_irrigation'&&!c['build terraces on the mountainside'].nu,'terraces on the mountainside are farmland',JSON.stringify(c));
const k=await plans('KUS',['raid the Blemmyes','smelt iron at Meroe','raid Egypt']);
const rb=k['raid the Blemmyes'];
ok(/“Blemmyes” is not a state or people on this game's map/.test(rb.q)&&rb.c.length>=2&&rb.c.every(x=>/^Raid (.+)=raid \1$/.test(x)),'a raid on a name not on the map asks which land, nearest first',JSON.stringify(rb));
ok(k['smelt iron at Meroe'].titles==='Mines and smelting','smelting iron is mines and smelting',JSON.stringify(k['smelt iron at Meroe']));
ok(/Raiding its lands means war/.test(k['raid Egypt'].q),'a raid on a land on the map is unchanged',JSON.stringify(k['raid Egypt']));
const dig=await p.evaluate(()=>{wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;wfAncientCreateCampaign('CAR');let S=gameState;for(const id of ['ARB','GAR']){S.nations[id].economy.grain=99;S.nations[id].economy.labour=20}
 Object.assign(gameState,S);S=resolveTurn(S,['ARB','GAR'].map(id=>({type:'build_irrigation',nationId:id})));return (S.lastTurnEvents||[]).filter(e=>/rises to level/.test(e.text||'')&&/^(Arab peoples|Garamantes)/.test(e.text)).map(e=>e.text)});
ok(dig.some(t=>/^Arab peoples improve pastures and wells .*Pasture rises/.test(t))&&dig.some(t=>/^Garamantes improve wells and oasis fields .*Farmland rises/.test(t)),'Arabs improve pastures and wells; the Garamantes their oasis fields',JSON.stringify(dig));
ok(!errs.length,'no page errors',errs.join(' | '));
console.log(`G115 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
