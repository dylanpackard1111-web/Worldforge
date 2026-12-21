// G62 (Greek look pass at iPhone size): persona lines agree with "the leaders of …" and name the gods in Greece, chronicle lead-ins
// lose Sumerian scribes/palace/canals in Greece, no "News from Corcyra: Corcyra …" doubling, and city names stay on screen when they can.
// Run: node dev-tests/wf_g62_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
const r=await p.evaluate(async()=>{localStorage.clear();wfAncientUseScenario('greece');gameState.settings={difficulty:'standard',stewards:false};wfAncientCreateCampaign('ATH');gameState.ui.guideOff=true;enterGameplay();
 await new Promise(r=>setTimeout(r,900));
 const out={};const k=wfAncientPersonaKey(gameState,'CRC');out.crc=k?wfAncientPersonaWhy(gameState,'CRC'):'';out.personaPlural=Object.keys(WF_ANCIENT_PERSONAS).filter(x=>WF_ANCIENT_PERSONAS[x].line).map(x=>wfAncientPersonaLine('the leaders of Corinth',x));
 out.greekLeads=Object.values(WF_ANCIENT_TOLD).flat().map(wfAncientToldWords);
 out.told=wfAncientTold({type:'diplomacy',nationId:'CRC',text:'Corcyra sends envoys with gifts to Athens (1 silver).',date:{year:-431,month:3}});
 const t=document.querySelector('#ancientWorldLayer .ancient-map-city[data-territory="'+wfHome('CRC')+'"] text');const rr=t?.getBoundingClientRect();out.crcLabel=rr?{l:rr.left,r:rr.right,w:innerWidth}:null;
 wfAncientUseScenario('sumer');out.sumerLeads=Object.values(WF_ANCIENT_TOLD).flat().map(wfAncientToldWords);out.sumerLine=wfAncientPersonaLine('the leaders of Umma','pious');
 return out});
ok(!r.crc||/the leaders of Corcyra (weigh|seek|put|count|never forget) /.test(r.crc),'Corcyra’s persona sentence agrees with “the leaders”',r.crc);
ok(r.personaPlural.every(l=>!/\b(weighs|seeks|puts|counts|forgets|hates|prefers)\b/.test(l))&&r.personaPlural.some(l=>/the gods and their temples/.test(l)),'plural persona lines, gods named in Greece',r.personaPlural.join(' | '));
ok(r.greekLeads.every(l=>!/scribe|palace|canal|\blev(y|ies)\b/i.test(l)),'Greek chronicle lead-ins have no scribes, palace, canals or levies',r.greekLeads.filter(l=>/scribe|palace|canal|lev/i.test(l)).join(' | '));
ok(!/News from Corcyra: Corcyra/.test(r.told)&&/Corcyra sends envoys/.test(r.told),'no “News from Corcyra: Corcyra …” doubling',r.told);
ok(r.crcLabel&&r.crcLabel.l>=0&&r.crcLabel.r<=r.crcLabel.w,'Corcyra’s name is fully on screen on the Greek home view',JSON.stringify(r.crcLabel));
ok(r.sumerLeads.some(l=>/scribes/.test(l))&&/city god/.test(r.sumerLine)&&/\bput\b/.test(r.sumerLine),'Sumer keeps its scribes and city god',r.sumerLine);
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nG62 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
