// G140: the month brief. Gifts between lands with names of more than one word ("Matsya sends gifts to Peoples of the eastern Punjab") were
// listed one by one; the same news from several lands is now one clause ("Matsya, Śūrasena, Kuru and Pañcāla send gifts to Peoples of
// the Ganges"). Lines about a people with a plural name take a plural verb ("Peoples of the eastern Punjab are now wary").
// Run: node dev-tests/wf_g140_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const r=await p.evaluate(()=>{wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;gameState.settings.stewards=false;wfAncientCreateCampaign('MAG');const stories=[];
 for(let m=0;m<6;m++){const S=resolveTurn(gameState,[]);Object.assign(gameState,S);stories.push(wfAncientStory(gameState.lastTurnEvents,'MAG',null))}
 const sep=stories.filter(t=>(t.match(/sends gifts to Peoples of the eastern Punjab/g)||[]).length>1);
 const merged=stories.filter(t=>/(, | and )[A-ZĀ-Ž][^;.]* (send gifts|propose trade) to /.test(t));
 const ev={type:'diplomacy',nationId:'PNJ',actors:['PNJ','MAG'],headline:'Peoples of the eastern Punjab send gifts to Magadha',text:'x',date:{...gameState.date}};
 return {sep,merged:merged.length,ex:stories[2],mean:wfAncientMeaning(ev,gameState)}});
ok(r.sep.length===0,'no brief lists two lands\' gifts to the Peoples of the eastern Punjab one by one',JSON.stringify(r.sep.slice(0,1)));
ok(r.merged>=1,'the same gifts or offers from several lands are one clause',r.ex);
ok(/Peoples of the eastern Punjab are /.test(r.mean),'a people with a plural name takes a plural verb',r.mean);
ok(errs.length===0,'no page errors',errs.join(' | '));
console.log(`G140 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
