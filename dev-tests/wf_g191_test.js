// G191: Zhongshan (the Xianyu Di) is its own land in the Taihang foothills, carved out of Jin's area (Wei conquered it only about 407-406).
// Run: node dev-tests/wf_g191_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const r=await p.evaluate(async()=>{wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;gameState.settings.stewards=false;const out={};
 const W=WF_ANCIENT.world;const z=W.find(x=>x.id==='ZSH');out.z=z?z.region+':'+z.nb.join(',')+':'+/407/.test(z.note):'missing';out.jinNb=W.find(x=>x.id==='JIN').nb.includes('ZSH');
 wfAncientSetWorldRegions(['eastasia']);wfAncientCreateCampaign('JIN');const pl=await wfAncientMakePlan('attack the Xianyu','actions');out.atk=(pl.orders||[]).map(o=>o.type+':'+(o.targetNation||'')).join(',')+' '+(pl.question?.text||pl.question||'');
 wfAncientCreateCampaign('ZSH');const p2=await wfAncientMakePlan('make friends with Yan','actions');out.fr=(p2.orders||[]).map(o=>o.type+':'+(o.targetNation||'')).join(',');
 for(let m=0;m<6;m++){const S=resolveTurn(gameState,[]);Object.assign(gameState,S)}out.g=gameState.nations.ZSH.economy.grain;return out});
ok(/^eastasia:JIN,YAN:true$/.test(r.z)&&r.jinNb,'Zhongshan borders Jin and Yan, with its dates',r.z);
ok(/ZSH|Zhongshan/.test(r.atk),'Jin can act against the Xianyu',r.atk);
ok(/YAN/.test(r.fr),'Zhongshan makes friends with Yan',r.fr);
ok(r.g>0,'six months as Zhongshan with food left',r.g);
ok(errs.length===0,'no page errors',errs.join('; '));
console.log(`G191 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
