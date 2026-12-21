// G10: Pax-style event cards: the headline is the title, the kind sits in the eyebrow, and chips name the nations and the place.
// Run: node dev-tests/wf_g10_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
const show=evs=>p.evaluate(evs=>{gameState.ui.guideOff=true;gameState.ui.eventPlayback={active:true,index:0,events:evs.map(e=>({...e,date:{...gameState.date}}))};wfAncientShowEvent(0);
 const tags=[...document.querySelectorAll('#eventDate .wf-ev-tag')].map(t=>({id:t.dataset.tag||'',txt:t.textContent.trim(),place:t.classList.contains('wf-ev-place'),dot:!!t.querySelector('i')}));
 return {title:$('eventTitle').textContent.trim(),kind:($('eventKind')||$('eventSequence').querySelector('.eyebrow,.wf-ev-kind'))?.textContent||'',seq:$('eventSequence').textContent,tags}},evs);
let r=await p.evaluate(()=>{localStorage.clear();wfAncientUseScenario('greece');gameState.settings={difficulty:'standard',stewards:false};wfAncientCreateCampaign('ATH');return Object.keys(gameState.provinces||{}).slice(0,3)});
let c=await show([{text:'Macedon sends gifts to Athens to win its goodwill.',nationId:'MAC',type:'diplomacy',actors:['MAC','ATH'],headline:'macedon sends gifts to Athens'}]);
ok(c.title==='Macedon sends gifts to Athens','the headline (capitalised) is the card title',c.title);
ok(c.tags.length===2&&c.tags.every(t=>t.dot&&!t.place)&&c.tags.map(t=>t.id).join()==='MAC,ATH','one chip with a colour dot per nation, in order',JSON.stringify(c.tags));
ok(/431 BCE/.test(c.seq)&&/DIPLOMA|Diploma/i.test(c.seq),'the eyebrow names the kind and the month',c.seq.slice(0,120));
c=await p.evaluate(()=>{const pid=Object.keys(gameState.provinces).find(k=>{const n=gameState.provinces[k].name;return n&&!Object.keys(gameState.nations).some(id=>wfShort(id)===n||wfAncientPolityName(id)===n)});return {pid,name:gameState.provinces[pid]?.name}});
let d=await show([{text:'The harvest is in.',nationId:'ATH',provinceId:c.pid,type:'harvest',actors:['ATH'],headline:'a good harvest'}]);
ok(d.tags.some(t=>t.place&&t.txt.includes(c.name)),'a place chip names the province when it differs from the nations',JSON.stringify(d.tags)+' '+c.name);
ok(/The harvest/i.test(d.seq)&&!/barley/i.test(d.seq),'Greece uses its own word for the harvest (no barley)',d.seq.slice(0,120));
d=await show([{text:'Something happens.',nationId:'ATH',type:'diplomacy',actors:['ATH','ATH','SPA','COR','THE','ARG','CRC','MAC']}]);
ok(d.tags.length===5,'at most 5 nation chips, duplicates removed',d.tags.length);
ok(d.title.length>0&&!/undefined/.test(d.title),'a card with no headline still has a kind title',d.title);
r=await p.evaluate(()=>{wfAncientUseScenario('sumer');wfAncientCreateCampaign('LAG');return {sum:wfAncientEventKind('summary'),harv:wfAncientEventKind('harvest')}});
ok(r.sum==='Elsewhere in Sumer'&&/barley/.test(r.harv),'Sumer keeps its own kind words',JSON.stringify(r));
d=await show([{text:'Umma raids.',nationId:'UMM',type:'military',actors:['UMM','LAG'],headline:'Umma raids the fields of Lagash'}]);
ok(d.title==='Umma raids the fields of Lagash'&&d.tags.length===2,'Sumer cards use headlines and chips too',JSON.stringify(d));
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nG10 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
