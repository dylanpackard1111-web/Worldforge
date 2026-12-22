// G75: event wording for the wider world: plural peoples take plural verbs ("Jōmon peoples storm", "clear and drain"), and an attack on a
// people with no city reads as an attack on its villages and strongholds. Greek and singular names are unchanged.
// Run: node dev-tests/wf_g75_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const r=await p.evaluate(()=>{wfAncientChooseScenario('greece');wfAncientCreateCampaign('YAY');const J=WF_ANCIENT.polities.JOM.name,Y=WF_ANCIENT.polities.YAY.name;
 const ev=[{text:J+" orders an assault on the walls of heartland (approx.).",nationId:"JOM",provinceId:"ancient:yay",actors:["JOM","YAY"]},
  {text:J+" clears and drains new farmland (4 grain).",nationId:"JOM"},{text:J+" has no allies.",nationId:"JOM"},{text:J+" marches on the Yayoi.",nationId:"JOM"},
  {text:"Sparta strengthens the walls of Sparta (Laconia).",nationId:"SPA"},{text:"Athens sends envoys to Sparta.",nationId:"ATH"}];
 wfWorldPolishEvents(gameState,ev);const o=ev.map(e=>e.text);wfAncientCreateCampaign('QIN');const q=[{text:"Qin storms the walls of Yong.",nationId:"QIN"}];wfWorldPolishEvents(gameState,q);o.push(q[0].text);o.push(Y);return o});
ok(r[0].startsWith(r[0].split(' order ')[0]+' order an assault on the villages and strongholds of '+r[7]),'an attack on a people reads as an attack on its villages and strongholds',r[0]);
ok(/ clear and drain new farmland/.test(r[1]),'both verbs agree with a plural people',r[1]);
ok(/ have no allies/.test(r[2])&&/ march on the Yayoi/.test(r[3]),'"has" becomes "have" and "marches" becomes "march"',r[2]+' | '+r[3]);
ok(r[4]==='Sparta strengthens the walls of Sparta (Laconia).'&&r[5]==='Athens sends envoys to Sparta.','Greek events are unchanged');
ok(r[6]==='Qin storms the walls of Yong.','singular world states are unchanged',r[6]);
// in a real run, no plural people uses a singular verb at the start of its own news
const bad=await p.evaluate(()=>{wfAncientCreateCampaign('YAY');wfAncientOpenRegion('europe');let S=gameState;const out=[];for(let i=0;i<24;i++){S=resolveTurn(S,[]);for(const e of S.lastTurnEvents||[]){const pa=WF_ANCIENT.polities[e.nationId];if(pa?.world&&wfWorldPlural(e.nationId)&&new RegExp('^'+pa.name.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+' (clears|organises|orders|storms|sends|raises|declares|marches|has|is) ').test(e.text))out.push(e.text.slice(0,80))}}return out});
ok(!bad.length,'two years of news use plural verbs for peoples',bad.slice(0,3).join(' | '));
// river floods of the wider world: they happen in Qin and India games, never in a Greek-only one
const fl=await p.evaluate(()=>{wfAncientCreateCampaign('QIN');wfAncientOpenRegion('india');let S=gameState,n=0,why='';for(let i=0;i<240;i++){S=resolveTurn(S,wfAncientStewardOrders(S)||[]);for(const e of S.lastTurnEvents||[])if(/^The (Yellow River|Ganges|Yangtze) floods /.test(e.headline||'')){n++;why=e.text}}
 wfAncientCreateCampaign('ATH');let T=gameState,g=0;for(let i=0;i<120;i++){T=resolveTurn(T,[]);for(const e of T.lastTurnEvents||[])if(/^The (Yellow River|Ganges|Yangtze) floods /.test(e.headline||''))g++}return {n,g,why}});
ok(fl.n>=2&&/a game event/.test(fl.why),'the Yellow River, Ganges or Yangtze flood in twenty years of a Qin game ('+fl.n+')',fl.why);
ok(fl.g===0,'no world river floods in a Greek-only game',fl.g);
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nG75 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
