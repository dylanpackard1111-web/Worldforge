// G212: the example orders outside Sumer name one of your own neighbours (not Ur), and every example really becomes an order.
const {chromium,devices}=require('playwright');const path=require('path');
const idx=path.resolve(process.argv[2]||path.join(__dirname,'..','index.html')),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch(),p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto('file://'+idx);await p.waitForTimeout(500);
for(const [sc,id] of [['greece','ATH'],['greece','QIN'],['greece','YAY'],['greece','MAY'],['sumer','LAG']]){const r=await p.evaluate(async([sc,id])=>{wfAncientChooseScenario(sc);wfAncientCreateCampaign(id);const out=[];for(const t of wfAncientExampleList()){const q=await wfAncientMakePlan(t,'actions');out.push([t,(q.orders||[]).length,q.orders?.find(o=>o.targetNation)?.targetNation||''])}return {out,war:gameState.nations[id].diplomacy.atWarWith}},[sc,id]);
 ok(r.out.length>=6&&r.out.every(x=>x[1]>0),id+': every example becomes an order',JSON.stringify(r.out.filter(x=>!x[1])));
 ok(sc==='sumer'?r.out.some(x=>/Ur /.test(x[0])):!r.out.some(x=>/\bUr\b|canals/.test(x[0]))&&!r.out.some(x=>r.war.includes(x[2])),id+': the examples fit the land',r.out.map(x=>x[0]).join(' | '))}
ok(await p.evaluate(()=>{wfAncientChooseScenario('greece');wfAncientCreateCampaign('YAY');return wfTheShort('KOR')==='Gojoseon'&&/from 428/.test(JSON.stringify(WF_LAND_INFO.greece.PER))&&/Duke Yuan/.test(JSON.stringify(WF_LAND_INFO.greece.LU))}),'uncertain dates are said to be uncertain');
ok(!errs.length,'no page errors',errs.join());console.log(`G212 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
