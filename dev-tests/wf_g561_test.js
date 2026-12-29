/* G561, G562 (end of relief/fresh.js): a tax on one thing is not read as relief from taxes; the stories of a road, a count of the households and coins of one's own */
const {chromium,devices}=require("playwright"),path=require("path");
(async()=>{const b=await chromium.launch(),errs=[];let bad=0;const ok=(c,m)=>{if(!c)bad++;console.log((c?"PASS ":"FAIL ")+m)};
const page=async()=>{const p=await(await b.newContext({...devices[process.argv[3]||"iPhone 13"],deviceScaleFactor:1})).newPage();p.on("pageerror",e=>errs.push(e.message));await p.goto("file://"+path.resolve(__dirname,process.argv[2]||"../index.html"));await p.waitForTimeout(700);return p};
const p=await page(),r=await p.evaluate(async()=>{persist=()=>{};wfAncientChooseScenario("greece");wfAncientCreateCampaign("ATH");enterGameplay();const o={t:{},c:[]};
 for(const t of ["tax the salt","set up a tax on salt","bring in a new tax on imports","tax fishing","put a tax on the rich","collect more taxes from the nobles","charge a fee to use the harbour","make everyone pay a small tax","bring in a land tax","lower taxes on farmers","stop the tax on salt"]){const q=await wfAncientMakePlan(t,"actions");o.t[t]=(q.orders||[]).map(x=>x.title||x.type).join()||q.question||""}
 const s=gameState,P=s.playerNation;for(const [k,title] of [["road","Roads and tracks"],["count","Census of households"],["coins","Coins with a sign of our own"]]){const d=WF_PLOTS[k];if(!d.re.test(title))o.c.push("title "+k);for(const part of d.parts){if(part.say.length!==2||part.say.some(x=>x[1].length<250))o.c.push("short "+k+part.k);for(const w of part.opts()){if(w.order.title.length>60)o.c.push("long "+w.order.title);if(!WF_OUTCOME_MORE.some(x=>x[3]&&x[0].test(w.order.title)&&x[1].length===2&&[...x[1],...x[2]].every(y=>y.length>=170)))o.c.push("ending "+w.order.title);const q=await wfAncientMakePlan(w.label,"actions");if(!(q.orders||[]).length&&!q.question)o.c.push("not read "+w.label)}}s.plots={[k]:{at:s.date.turn,told:{}}};if(!WF_BUSY[k](s))o.c.push("busy "+k)}
 s.plots={};const z=wfAncientApplyOrder.length;o.z=z;return o});
const T=r.t,relief=x=>/^Relief/.test(T[x]);
ok(["tax the salt","set up a tax on salt"].every(x=>/^A toll on .*salt/i.test(T[x])),"a tax on salt is a toll: "+T["tax the salt"]);
ok(/^A toll on/.test(T["bring in a new tax on imports"])&&/^A toll on fish/i.test(T["tax fishing"])&&/^Tolls at the harbours/.test(T["charge a fee to use the harbour"]),"imports, fish, harbour: "+[T["bring in a new tax on imports"],T["tax fishing"],T["charge a fee to use the harbour"]].join(" | "));
ok(/great families|share/i.test(T["put a tax on the rich"])&&T["put a tax on the rich"]===T["collect more taxes from the nobles"],"the rich pay their share: "+T["put a tax on the rich"]);
ok(/no tax rate/.test(T["make everyone pay a small tax"])&&/no tax rate/.test(T["bring in a land tax"]),"a general tax: told that there is no tax rate");
ok(relief("lower taxes on farmers")&&relief("stop the tax on salt"),"relief stays relief");
ok(!r.c.length,"stories, choices and endings whole: "+r.c.join(" | "));
ok(!errs.length,"no page errors "+errs.slice(0,2));console.log(bad+" failed");await b.close();process.exit(bad?1:0)})();
