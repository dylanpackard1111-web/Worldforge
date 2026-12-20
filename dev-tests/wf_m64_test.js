// M64: a rival besieging the player's city may burn its fields or cut its canals. Wars between rivals are unchanged.
// Run: node dev-tests/wf_m64_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
const r=await p.evaluate(()=>{localStorage.clear();gameState.settings={difficulty:'standard',stewards:false};wfAncientCreateCampaign('LAG');let S=gameState;
 wfAncientStartWar(S,'UMM','LAG','test',()=>{});const a=wfAncientArmy(S,'UMM');a.provinceId=wfHome('LAG');a.status='besieging';a.destination=null;S.nations.UMM.economy.levy=3;S.nations.UMM.economy.grain=60;S.nations.LAG.economy.walls=3;
 const chk1=wfAncientCheckOrder(S,'UMM',{type:'raid_fields',nationId:'UMM',targetNation:'LAG',mode:'burn'});const chk2=wfAncientCheckOrder(S,'UMM',{type:'raid_fields',nationId:'UMM',targetNation:'URK',mode:'burn'});
 let raids=[],orders=0;for(let i=0;i<12;i++){const o=wfAncientAIMilitaryOrder(S,'UMM');if(o?.type==='raid_fields')orders++;const g0=S.nations.LAG.economy.grain;S=resolveTurn(S,[]);const ev=(S.lastTurnEvents||[]).filter(e=>/raids?|burns crops|cuts the canals/.test(e.text||'')&&/Umma/.test(e.text||''));raids.push(...ev.map(e=>e.text));if(!wfAtWar(S,'UMM','LAG'))break;const a2=wfAncientArmy(S,'UMM');if(a2.provinceId!==wfHome('LAG'))break}
 const turns=raids.length;const gaps=true;
 // rival vs rival: never raids
 S=gameState;const s2=JSON.parse(JSON.stringify(S));
 return {chk1,chk2,raids,orders,favour:raids.every(t=>/in Umma's favour/.test(t))}});
ok(!r.chk1,'a besieging rival may raid the city it besieges',r.chk1);
ok(!!r.chk2,'a rival cannot raid a city it is not besieging',r.chk2);
ok(r.raids.length>=1,'a rival besieging you raids your fields within a year',JSON.stringify(r.raids));
ok(r.favour,'the record says the war score moves in Umma\'s favour, not "your"',JSON.stringify(r.raids));
const rv=await p.evaluate(()=>{localStorage.clear();wfAncientCreateCampaign('LAG');const S=gameState;wfAncientStartWar(S,'UMM','URK','test',()=>{});const a=wfAncientArmy(S,'UMM');a.provinceId=wfHome('URK');a.status='besieging';S.nations.UMM.economy.levy=3;S.nations.UMM.economy.grain=60;let n=0;for(let i=0;i<40;i++){S.date.turn=i;const o=wfAncientAIMilitaryOrder(S,'UMM');if(o?.type==='raid_fields')n++}return n});
ok(rv===0,'a rival besieging another rival never raids (rival wars unchanged)',rv);
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nM64 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
