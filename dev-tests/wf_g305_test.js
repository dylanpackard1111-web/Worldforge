/* G305: no land starts with too little grain to reach its first harvest; southern Arabia, the Black Sea and Provence reap in their own season. */
const {chromium,devices}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch(),c=await b.newContext({...devices[process.argv[3]||'iPhone 13']}),p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));
await p.goto('file://'+path.resolve(__dirname,process.argv[2]||'../index.html'));await p.waitForTimeout(900);let fail=0;const ok=(n,v,x)=>{console.log((v?'PASS ':'FAIL ')+n+(v?'':' '+JSON.stringify(x)));if(!v)fail++};
const r=await p.evaluate(()=>{persist=()=>{};const low=[],m={},months={},idle=[];
 for(const K of ['greece','alexander','caesar','vikings','samurai']){wfAncientChooseScenario(K);const ids=wfWorldEntries().map(w=>w.id);m[K]=0;
  for(const P of ids){try{wfAncientCreateCampaign(P)}catch(e){continue}m[K]++;const e=gameState.nations[P].economy;if(e.grain<wfAncientConsumption(e)*wfAncientMonthsToHarvest(gameState.date.month,P))low.push(K+' '+P)}
  if(K==='greece'||K==='alexander'){wfAncientChooseScenario(K);months[K]=['SAB','HAD','QAT','MAI','OLB','BOS','MSL','DDN'].map(i=>WF_WORLD_HARVEST[i]?.m)}}
 for(const P of ['CRE','MSL','SAB','EPI']){wfAncientChooseScenario('alexander');wfAncientCreateCampaign(P);enterGameplay();(gameState.settings??={}).stewards=false;let h=0;for(let i=0;i<14;i++){wfAncientAdvance({force:true});if(gameState.nations[P].economy.lastShortfall>0)h++;wfAncientDismissEvents()}idle.push([P,h])}
 return {low,m,months,idle}});
ok('many lands were looked at in every period',Object.values(r.m).every(n=>n>40),r.m);
ok('every land can eat until its first harvest',!r.low.length,r.low);
for(const K of ['greece','alexander'])ok('harvest months in '+K,JSON.stringify(r.months[K])==='[8,8,8,8,6,6,5,4]',r.months[K]);
ok('Crete, Massalia, Saba and Epirus do not starve in a quiet year of 336',r.idle.every(x=>!x[1]),r.idle);
const w=await p.evaluate(async()=>{const o={};const run=(K,P,n)=>{wfAncientChooseScenario(K);wfAncientCreateCampaign(P);enterGameplay();const l=[];for(let i=0;i<n;i++){wfAncientAdvance({force:true});for(const e of gameState.lastTurnEvents||[])l.push((e.headline||'')+' ~ '+e.text);wfAncientDismissEvents()}return l};
 o.g=run('greece','NEA',12);wfAncientChooseScenario('samurai');wfAncientCreateCampaign('OTT');enterGameplay();o.f=(await wfAncientMakePlan('hold a festival','actions')).checked.map(x=>x.order.title);o.s=run('samurai','OTT',9);o.pl=wfWorldPlural('ARB')&&!wfWorldPlural('HFS');return o});
ok('one place takes one verb in a headline, two places take the plural in the text',w.g.some(x=>/^(?:Neapolis|Phocis|Akragas) \w+s .* ~ (?:Neapolis and Cumae|Phocis and Locris|Akragas and Selinus) \w+[^s] /.test(x))&&!w.g.some(x=>/^(Neapolis|Phocis|Akragas) (send|clear|propose|accept|ship|raise)\b/.test(x)),w.g.filter(x=>/^Neap/.test(x)).slice(0,4));
ok('Algiers and Tunis read well',!w.s.some(x=>/^(Algiers|Tunis) (send|clear|go|raise)\b|~ Algiers and Tripoli (sends|clears|goes)\b/.test(x)),w.s.filter(x=>/^(Algiers|Tunis)/.test(x)).slice(0,4));
ok('a festival has a clean name and mosques are not temples',w.f[0]==='Festival for God'&&!w.s.some(x=>/temple offerings pause|called Allah,/.test(x)),w.f);
ok('Bedouin are many, Tunis is one',w.pl,w.pl);
ok('no page errors',!errs.length,errs);await b.close();process.exit(fail?1:0)})();
