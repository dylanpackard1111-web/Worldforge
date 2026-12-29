/* G565 (end of relief/fresh.js): what one has in a life can be asked about and used: dog, cat, shop, boat, music, hiding place, pipe */
const {chromium,devices}=require("playwright"),path=require("path");
(async()=>{const b=await chromium.launch(),errs=[];let bad=0;const ok=(c,m)=>{if(!c)bad++;console.log((c?"PASS ":"FAIL ")+m)};
const p=await(await b.newContext({...devices[process.argv[3]||"iPhone 13"],deviceScaleFactor:1})).newPage();p.on("pageerror",e=>errs.push(e.message));await p.goto("file://"+path.resolve(__dirname,process.argv[2]||"../index.html"));await p.waitForTimeout(700);
const r=await p.evaluate(()=>{persist=()=>{};wfAncientChooseScenario("greece");wfAncientCreateCampaign("ATH");enterGameplay();const o={};
 const run=(name,age,P,Q)=>{const L=gameState.life=wfLifeNew({land:"ATH",sex:"m",name:"T",age,work:age>14?"farmer":undefined});L.c=9;L.plots={};for(const k of P)L.plots[k]={at:0,land:"ATH",told:{0:1}};o[name]=Q.map(q=>{const A=wfLifeRead(q);if(A.say)return A.say;const s=String(A.run());return "["+A.head+"] "+s})};
 run("own",30,["dog","shop","boat","music"],["how is my dog","how is the inn doing","how's my boat?","play with my dog","train my dog","go fishing with my boat","work in my shop","sell my dog","sell my shop","how is my shop","sell my boat","how is my boat"]);
 run("none",30,[],["how is my dog","how is my inn","how is my cat"]);run("kid",8,["cat","den","pipe"],["how is my cat","go to my hiding place","play my pipe","how is my hiding place"]);
 const M=gameState.life=wfLifeNew({land:"ATH",sex:"f",name:"T",age:8});M.menu=typeof WF_CHILD_DO!=="undefined"&&WF_CHILD_DO.some(c=>/^zq/.test(c.k)&&!c.d);o.menu=M.menu;return o});
const W=[/knows your step/,/known now/,/weather/,/^\[Out with the dog\]/,/^\[The dog learns/,/^\[Out on the water\]/,/^\[A day in your own place\]/,/not for sale/,/^\[You sell your place\]/,/no shop of your own/,/^\[You sell the boat\]/,/You have no boat/];
ok(W.every((w,i)=>w.test(r.own[i])),"a grown person: "+W.map((w,i)=>w.test(r.own[i])?"":r.own[i].slice(0,90)).filter(Boolean).join(" | "));
ok(/no dog/.test(r.none[0])&&/no inn .*open an inn/.test(r.none[1])&&/find a cat/.test(r.none[2]),"whoever has none is told how to get one: "+r.none.join(" | "));
ok(/fatter/.test(r.kid[0])&&/^\[In your hiding place\]/.test(r.kid[1])&&/^\[You play your pipe\]/.test(r.kid[2])&&/smaller/.test(r.kid[3]),"a child: "+r.kid.map(x=>x.slice(0,40)).join(" | "));ok(!r.menu,"no empty line in the list of things to do");
ok(!errs.length,"no page errors "+errs.slice(0,2));console.log(bad+" failed");await b.close();process.exit(bad?1:0)})();
