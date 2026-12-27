// Tests worker/worker.js (the AI proxy) with a fake OpenAI, then plays the game against it end to end. No network, no key.
// Run: node dev-tests/wf_worker_test.mjs ../index.html "iPhone 13"
import http from 'node:http';import path from 'node:path';import {fileURLToPath,pathToFileURL} from 'node:url';import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);const {chromium,devices}=require('playwright');
const here=path.dirname(fileURLToPath(import.meta.url));const game='file://'+path.resolve(here,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
const W=(await import(pathToFileURL(path.resolve(here,'../worker/worker.js')).href));const worker=W.default;
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x??'')}};
/* Fake OpenAI */
const realFetch=globalThis.fetch;let calls=[],answer=null,status=200,rejectReasoning=false;
globalThis.fetch=async(url,init)=>{if(String(url)!=='https://api.openai.com/v1/responses')return realFetch(url,init);const b=JSON.parse(init.body);calls.push({b,auth:init.headers.Authorization});
 if(rejectReasoning&&b.reasoning)return new Response(JSON.stringify({error:{message:"Unsupported parameter: 'reasoning.effort' is not supported with this model."}}),{status:400});
 const a=typeof answer==='function'?answer(b):answer;return new Response(JSON.stringify(a),{status})};
const msg=text=>({status:'completed',output:[{type:'reasoning',summary:[]},{type:'message',content:[{type:'output_text',text}]}]});
const env={OPENAI_API_KEY:'sk-test',PASSPHRASE:'copper-reed',ALLOWED_MODELS:'gpt-5.4-mini, gpt-4o-mini',DAILY_LIMIT:'500'};
const req=(body,{pass='copper-reed',method='POST',origin='https://dylanpackard1111-web.github.io'}={})=>new Request('https://proxy.example/',{method,headers:{'Content-Type':'application/json','X-WorldForge-Passphrase':pass,Origin:origin},body:method==='POST'?(typeof body==='string'?body:JSON.stringify(body)):undefined});
const ORDERS=JSON.stringify({orders:[{type:'build_irrigation',targetNation:null,ally:null,title:null,category:null,scale:null,treatyType:null,terms:null,kind:null,amount:null,policy:null,policyKind:null,policyId:null,treatyId:null,decision:null,mode:null},{type:'propose_treaty',targetNation:'UR',ally:null,title:null,category:null,scale:null,treatyType:'trade',terms:null,kind:null,amount:null,policy:null,policyKind:null,policyId:null,treatyId:null,decision:null,mode:null}],notUnderstood:[],question:null,choices:null,advice:[],reply:'The canal-diggers and envoys are made ready.'});
answer=msg(ORDERS);
/* 1. Schemas follow the strict rules */
const strictErr=(s,p='$')=>{if(s.anyOf)return s.anyOf.map((x,i)=>strictErr(x,p+'|'+i)).find(Boolean)||null;const ty=[].concat(s.type);if(ty.includes('object')){if(s.additionalProperties!==false)return p+' additionalProperties';const ks=Object.keys(s.properties||{});if(JSON.stringify([...ks].sort())!==JSON.stringify([...(s.required||[])].sort()))return p+' required';for(const k of ks){const e=strictErr(s.properties[k],p+'.'+k);if(e)return e}}if(ty.includes('array'))return strictErr(s.items,p+'[]');return null};
for(const [n,s] of [['interpret',W.INTERPRET_SCHEMA],['voice',W.VOICE_SCHEMA],['chronicle',W.CHRONICLE_SCHEMA]])ok(!strictErr(s),`${n} schema meets strict Structured Outputs rules`,strictErr(s));
/* 2. Gatekeeping */
let r=await worker.fetch(req(null,{method:'OPTIONS'}),env);ok(r.status===204&&/X-WorldForge-Passphrase/.test(r.headers.get('Access-Control-Allow-Headers')),'CORS preflight answered');
r=await worker.fetch(req({model:'gpt-5.4-mini',text:'x',facts:{}},{pass:'wrong'}),env);ok(r.status===401,'wrong passphrase → 401');
r=await worker.fetch(req({model:'gpt-5.5',text:'x',facts:{}}),env);ok(r.status===400,'model not allowed → 400');
r=await worker.fetch(req({model:'gpt-5.4-mini',text:'x',facts:{}}),{...env,OPENAI_API_KEY:''});ok(r.status===500,'missing key → 500');
r=await worker.fetch(req('x'.repeat(50000)),env);ok(r.status===413,'oversized request refused');
r=await worker.fetch(req({model:'gpt-5.4-mini',text:'x',facts:{}},{origin:'https://evil.example'}),{...env,ALLOWED_ORIGINS:'https://dylanpackard1111-web.github.io'});ok(r.status===403,'other origins refused when ALLOWED_ORIGINS is set');
r=await worker.fetch(req({model:'gpt-5.4-mini',task:'hack'}),env);ok(r.status===400,'unknown task refused');
/* 3. The OpenAI request */
calls=[];r=await worker.fetch(req({model:'gpt-5.4-mini',text:'Fix the canals and propose trade with Ur',facts:{player:{id:'LAG'}}}),env);const body=await r.text();
ok(r.status===200&&JSON.parse(body).orders.length===2,'interpreter answer passed back as JSON');
const c=calls[0]?.b;ok(c&&c.text.format.type==='json_schema'&&c.text.format.strict===true&&c.store===false&&c.reasoning?.effort==='low'&&calls[0].auth==='Bearer sk-test','Responses API call: strict json_schema, store false, low reasoning, key only in the header');
ok(/Fix the canals/.test(c.input[0].content)&&/"LAG"/.test(c.input[0].content)&&/never invent/i.test(c.instructions),'player words and facts sent, with the no-invention rule');
ok(!body.includes('sk-test'),'the key never comes back');
calls=[];await worker.fetch(req({model:'gpt-4o-mini',text:'x',facts:{}}),env);ok(calls[0]&&!calls[0].b.reasoning,'no reasoning setting sent to a non-reasoning model');
calls=[];rejectReasoning=true;r=await worker.fetch(req({model:'gpt-5.4-mini',text:'x',facts:{}}),env);rejectReasoning=false;ok(r.status===200&&calls.length===2&&!calls[1].b.reasoning,'retries once without reasoning when a model refuses it');
answer={status:'completed',output:[{type:'message',content:[{type:'refusal',refusal:'no'}]}]};r=await worker.fetch(req({model:'gpt-5.4-mini',text:'x',facts:{}}),env);ok(r.status===502,'refusal → 502 (game falls back to its parser)');
answer={status:'incomplete',incomplete_details:{reason:'max_output_tokens'},output:[]};r=await worker.fetch(req({model:'gpt-5.4-mini',text:'x',facts:{}}),env);ok(r.status===502,'cut-off answer → 502');
status=401;answer={error:{message:'bad key'}};r=await worker.fetch(req({model:'gpt-5.4-mini',text:'x',facts:{}}),env);ok(r.status===502,'OpenAI error → 502');status=200;
calls=[];answer=b=>msg(JSON.stringify({reply:'Ningirsu watches.'}));r=await worker.fetch(req({model:'gpt-5.4-mini',task:'voice',text:'Peace?',facts:{city:{ruler:'X'}}}),env);ok(r.status===200&&calls[0].b.text.format.name==='worldforge_voice'&&/Never promise/.test(calls[0].b.instructions),'voice task uses its own schema and the no-promise rule');
calls=[];answer=b=>msg(JSON.stringify({entries:[{id:'e0',text:'t'}]}));r=await worker.fetch(req({model:'gpt-5.4-mini',task:'chronicle',events:[{id:'e0',type:'harvest',text:'The harvest came in.'}]}),env);ok(r.status===200&&calls[0].b.text.format.name==='worldforge_chronicle','chronicle task uses its own schema');
r=null;let last;for(let i=0;i<4;i++)last=await worker.fetch(req({model:'gpt-5.4-mini',task:'voice',text:'x',facts:{}}),{...env,DAILY_LIMIT:'1'});ok(last.status===429,'daily limit → 429');
/* 4. The schema's enums match the game */
const b=await chromium.launch();const pg=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
await pg.goto(game);await pg.waitForTimeout(400);
const g=await pg.evaluate(()=>({types:WF_ANCIENT_PLAYER_ORDER_TYPES,trig:WF_ANCIENT_TRIGGER_TYPES,pol:Object.keys(WF_ANCIENT_POLICIES).filter(k=>k!=="plan")/* G250: read by the rules only, never offered to the AI */,fields:WF_ANCIENT_ORDER_FIELDS,cat:Object.keys(WF_ANCIENT_CUSTOM)}));
const O=W.INTERPRET_SCHEMA.properties.orders.items.properties;
ok(JSON.stringify(O.type.enum)===JSON.stringify(g.types),'order types in the schema match the game');
ok(JSON.stringify(O.policy.anyOf[0].properties.then.items.properties.type.enum)===JSON.stringify(g.trig)&&JSON.stringify(O.policyKind.enum.filter(Boolean))===JSON.stringify(g.pol),'trigger and policy kinds match the game');
ok(JSON.stringify(Object.keys(O))===JSON.stringify(g.fields),'order fields match the game');ok(JSON.stringify(O.category.enum.filter(Boolean))===JSON.stringify(g.cat),'creative-action categories match the game');
/* 5. End to end: the game talks to the worker on localhost */
answer=b=>{const inp=b.input[0].content;if(b.text.format.name==='worldforge_voice')return msg(JSON.stringify({reply:'Relations stand where they stand.'}));if(b.text.format.name==='worldforge_chronicle'){const es=JSON.parse(inp).entries;return msg(JSON.stringify({entries:es.slice(0,1).map(e=>({id:e.id,text:e.text}))}))}return msg(ORDERS)};
const srv=http.createServer(async(q,s)=>{let d='';q.on('data',x=>d+=x);q.on('end',async()=>{const R=new Request('http://localhost'+q.url,{method:q.method,headers:q.headers,body:q.method==='POST'?d:undefined});const out=await worker.fetch(R,env);s.writeHead(out.status,Object.fromEntries(out.headers));s.end(await out.text())})});
await new Promise(res=>srv.listen(0,'127.0.0.1',res));const url=`http://127.0.0.1:${srv.address().port}/`;
await pg.evaluate(()=>{localStorage.clear();gameState.settings={difficulty:'standard'};wfAncientCreateCampaign('LAG');enterGameplay();if(!$('eventSequence').hidden)wfAncientDismissEvents()});
await pg.evaluate(u=>wfAncientSaveAISettings({enabled:true,engine:'remote',url:u,model:'gpt-5.4-mini',passphrase:'copper-reed',voices:true,chronicler:true}),url.replace('127.0.0.1','localhost'));
await pg.evaluate(async()=>{if(gameState.ui.activePanel!=='actions'){openContextPanel('actions');await new Promise(r=>setTimeout(r,300))}});await pg.fill('#ancientPrompt','Fix the canals and propose trade with Ur');await pg.click('#wfCommandSend');await pg.waitForTimeout(1200);
let st=await pg.evaluate(()=>({q:gameState.pendingOrders.map(o=>o.type),log:$('wfActionLog')?.innerText||''}));
ok(st.q.join()==='build_irrigation,propose_treaty','typed order read by the AI through the proxy and queued straight in',JSON.stringify(st));
ok(/✨ AI/.test(st.log)&&/canal-diggers and envoys/.test(st.log),'the action log marks the entry as read by the AI and shows its one-line reply',st.log);
ok(await pg.evaluate(()=>!JSON.stringify(gameState).includes('copper-reed')&&!localStorage.getItem('worldforge-country-1914')?.includes('copper-reed')),'passphrase never stored in the game state or save');
const v=await pg.evaluate(()=>wfAncientVoice('UR','Will you trade?'));ok(v.by==='ai'&&/Relations stand/.test(v.text),'rival voice comes from the AI and passes the game\'s check',JSON.stringify(v));
const ch=await pg.evaluate(()=>wfAncientChronicle([{type:'harvest',text:'The harvest brings 40 grain into the storehouses.'}]));ok(ch.used&&ch.accepted.length===1,'chronicle rewording comes back and passes the check',JSON.stringify(ch));
env.PASSPHRASE='changed';await pg.evaluate(()=>{gameState.pendingOrders=[];renderLedger()});await pg.evaluate(async()=>{if(gameState.ui.activePanel!=='actions'){openContextPanel('actions');await new Promise(r=>setTimeout(r,300))}});await pg.fill('#ancientPrompt','Dig new canals');await pg.click('#wfCommandSend');await pg.waitForTimeout(1200);
st=await pg.evaluate(()=>({q:gameState.pendingOrders.map(o=>o.type),note:WFAncientPlan?.note||''}));ok(st.q.join()==='build_irrigation','with the proxy refusing (401) the built-in parser still queues the order',JSON.stringify(st));
ok(await pg.evaluate(()=>/wrong passphrase/.test($('wfToast')?.textContent||'')),'the fallback note gives the proxy\'s reason (here: wrong passphrase)');
ok(await pg.evaluate(()=>/Offline: used the built-in parser/.test($('wfToast')?.textContent||'')&&!/✨ AI/.test($('wfActionLog').innerText)),'when the proxy fails, a toast says the built-in parser was used and the entry has no AI mark');
/* M19: an AI-read war declaration still gets the game's odds and march offers, and confirming it keeps the ✨ AI mark. */
env.PASSPHRASE='copper-reed';const WAR=JSON.parse(ORDERS);WAR.orders=[{...WAR.orders[0],type:'declare_war',targetNation:'UMM'}];WAR.advice=['The gods will judge.'];WAR.reply='The heralds go to the gate.';
answer=b=>b.text.format.name==='worldforge_orders'?msg(JSON.stringify(WAR)):msg(JSON.stringify({reply:'So be it.'}));
await pg.evaluate(()=>{gameState.pendingOrders=[];renderLedger()});await pg.evaluate(async()=>{if(gameState.ui.activePanel!=='actions'){openContextPanel('actions');await new Promise(r=>setTimeout(r,300))}});await pg.fill('#ancientPrompt','War with umma');await pg.click('#wfCommandSend');await pg.waitForTimeout(1500);
st=await pg.evaluate(()=>({adv:(WFAncientPlan?.advice||[]).join(' | '),offers:(WFAncientPlan?.offers||[]).map(o=>o.label).join(' | '),panel:$('contextPanel')?.innerText||''}));
ok(/does not move your levy/.test(st.adv)&&/gods will judge/.test(st.adv),'AI war plan shows the game\'s odds first and keeps the AI\'s line',st.adv);
ok(/March the levy on Umma/.test(st.offers)&&/March the levy on Umma/.test(st.panel),'AI war plan still offers the march',st.offers);
await pg.evaluate(()=>wfAncientPlanConfirm());st=await pg.evaluate(()=>({q:gameState.pendingOrders.map(o=>o.type+':'+o.via),log:(gameState.ui.activePanel&&closeContextPanel&&closeContextPanel(),renderLedger(),$('wfActionLog').innerHTML)}));
ok(st.q.join()==='declare_war:ai','confirming an AI plan from the card queues it marked as read by the AI',JSON.stringify(st.q));
/* M22: AI credit counter from the proxy's token report */
calls=[];answer=b=>({...msg(JSON.stringify({...JSON.parse(ORDERS),orders:[JSON.parse(ORDERS).orders[0]]})),usage:{input_tokens:4000,output_tokens:1000,input_tokens_details:{cached_tokens:0}}});
let rr=await worker.fetch(req({model:'gpt-5.4-mini',text:'Dig canals',facts:{}}),env);ok(rr.headers.get('X-WorldForge-Usage')==='4000,1000,0'&&/X-WorldForge-Usage/.test(rr.headers.get('Access-Control-Expose-Headers')||''),'worker passes OpenAI token counts in a readable header',rr.headers.get('X-WorldForge-Usage'));
await pg.evaluate(()=>{localStorage.removeItem('worldforge-ai-usage');gameState.pendingOrders=[];renderLedger()});
let coin=await pg.evaluate(()=>({vis:!$('wfAICoin').hidden,t:$('wfAICoin').textContent}));ok(coin.vis&&/\$0\.000 used/.test(coin.t),'with the AI on, a coin chip shows spending',JSON.stringify(coin));
await pg.evaluate(()=>{openContextPanel('ancientSettings','ai')});await pg.waitForTimeout(200);await pg.fill('#wfAIBudget','5');await pg.click('#wfAIBudgetSave');await pg.evaluate(()=>closeContextPanel());
await pg.evaluate(async()=>{if(gameState.ui.activePanel!=='actions'){openContextPanel('actions');await new Promise(r=>setTimeout(r,300))}});await pg.fill('#ancientPrompt','Dig canals');await pg.click('#wfCommandSend');await pg.waitForTimeout(1200);
coin=await pg.evaluate(()=>({t:$('wfAICoin').textContent,u:JSON.parse(localStorage.getItem('worldforge-ai-usage')),save:localStorage.getItem('worldforge-country-1914')||''}));
ok(coin.u.calls===1&&coin.u.inTok===4000&&coin.u.outTok===1000&&Math.abs(coin.u.spent-0.0075)<1e-9&&/🪙 \$4\.99[23]/.test(coin.t),'one AI call at 4,000 in + 1,000 out on gpt-5.4-mini takes $0.0075 off a $5 balance',coin.t);
ok(!coin.save.includes('worldforge-ai-usage')&&!coin.save.includes('"budget"'),'the counter is kept apart from the save');
await pg.evaluate(()=>{openContextPanel('ancientSettings','ai')});await pg.waitForTimeout(200);ok(/1 AI call · 4,000 tokens in · 1,000 out ≈ \$0\.008 of \$5\.000/.test(await pg.evaluate(()=>$('wfAIUsage').textContent)),'settings explain the count, the prices and that it is an estimate',await pg.evaluate(()=>$('wfAIUsage').textContent));
await pg.evaluate(()=>{closeContextPanel();wfAncientSaveAISettings({...wfAncientAISettings(),enabled:false})});await pg.evaluate(()=>renderLedger());ok(await pg.evaluate(()=>$('wfAICoin').hidden),'with the AI off the chip is hidden');
ok(errs.length===0,'no page errors '+errs.join(' | '));
srv.close();await b.close();console.log(`\nWorker checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0);
