/* G571 (end of relief/fresh.js): the book of your reign: an account of the player's own months, told by the Advisor, and two cards */
const {chromium,devices}=require("playwright"),path=require("path");
(async()=>{const b=await chromium.launch(),errs=[];let bad=0;const ok=(c,m)=>{if(!c)bad++;console.log((c?"PASS ":"FAIL ")+m)};
const p=await(await b.newContext({...devices[process.argv[3]||"iPhone 13"],deviceScaleFactor:1})).newPage();p.on("pageerror",e=>errs.push(e.message));await p.goto("file://"+path.resolve(__dirname,process.argv[2]||"../index.html"));await p.waitForTimeout(700);
const r=await p.evaluate(()=>{persist=()=>{};const o={c:[],keys:[]},S=gameState,ask=q=>wfAncientAdvisorPlain(q).entry;wfAncientChooseScenario("samurai");wfAncientCreateCampaign("TAK");enterGameplay();
 o.new=ask("tell me the story of my reign");const f0=JSON.stringify(S.nations.TAK.economy);ask("what went wrong");o.same=f0===JSON.stringify(S.nations.TAK.economy);
 for(let i=0;i<80;i++){const ord=i%5===2?[{type:"custom_action",title:"Roads and tracks",category:"economy",scale:"small",nationId:"TAK",label:"y"}]:[];Object.assign(S,resolveTurn(S,ord));const M=wfMatterNext(S);if(M&&/^reign/.test(M.key)){o.keys.push(M.key);if(M.text.length<250)o.c.push("short "+M.key);for(const w of M.opts)if(w.order.title.length>60||!WF_OUTCOME_MORE.some(x=>x[3]&&x[0].test(w.order.title)&&x[1].length===2&&[...x[1],...x[2]].every(y=>y.length>=170)))o.c.push("ending "+w.order.title)}}
 o.told=S.reign.told;o.size=JSON.stringify(S.reign).length;o.story=ask("tell me the story of my reign");o.name=ask("how will history remember me");o.year=ask("what has changed in the last year?");
 S.nations.TAK.stats.stability=90;S.reign.m.at(-1).st=99;Object.assign(S,resolveTurn(S,[]));o.wrong=ask("what were my biggest mistakes");o.lately=ask("what did I do last month").title;return o});
ok(/only just been opened/.test(r.new.lines[0])&&r.same,"at the start: "+r.new.lines[0]);
ok(!r.c.length&&r.told?.book&&r.told?.name,"both cards come, with endings: "+JSON.stringify(r.told)+r.c);
ok(/6 years and 8 months ago/.test(r.story.lines[0])&&r.story.lines.some(x=>/Roads and tracks/.test(x)),"the story: "+r.story.lines.join(" / ").slice(0,300));
ok(/the Builder/.test(r.name.lines[0])&&/guess of the game/.test(r.name.lines.join()),"the name: "+r.name.lines[0]);ok(/^In the last year: /.test(r.year.lines[0]),"a year ago: "+r.year.lines[0]);
ok(/hardest months/.test(r.wrong.lines[0])&&/stability -/.test(r.wrong.lines[1]),"what went wrong: "+r.wrong.lines[1]);ok(r.lately==="What you did lately","last month's orders keep their answer");ok(r.size<6000,"small in the save: "+r.size);
ok(!errs.length,"no page errors "+errs.slice(0,2));console.log(bad+" failed");await b.close();process.exit(bad?1:0)})();
