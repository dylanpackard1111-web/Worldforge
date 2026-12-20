const {chromium,devices}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices['iPhone 13']})).newPage();await p.goto('file://'+path.resolve('../index.html'));await p.waitForTimeout(500);
const r=await p.evaluate(([ph,CW])=>{localStorage.clear();gameState.settings={difficulty:'standard'};wfAncientCreateCampaign('LAG');const F=wfAncientFacts(gameState,{chatWith:CW});
return ph.map(t=>{const x=wfAncientRulesInterpret(t,F);return t+' => '+(x.orders.map(o=>o.type+(o.treatyType?'/'+o.treatyType:'')+(o.targetNation?'@'+o.targetNation:'')+(o.amount?' '+o.amount:'')+(o.kind?' '+o.kind:'')).join(', ')||'-')+(x.question?' Q:'+x.question:'')+(x.notUnderstood.length?' NU:'+x.notUnderstood.join('|'):'')})},[process.argv.slice(2),process.env.CW||null]);
console.log(r.join('\n'));await b.close()})();
