// G160: Persia play-test. Kush, the Arabs and the Saka (Persia's neighbours) sent "envoys on the long road" every month, arriving months
// later as a "first contact" what-if. Neighbours are never far now, and only one embassy at a time travels the long road to a court.
// Merged gift news names peoples with "the". Leaders of later years are explained (Tissaphernes, Pharnabazus, Cyrus the Younger,
// Lysander; an order they are named to carry out still goes, with the note: G59); Persia's "Greek cities of Asia" and "earth and water" get sourced answers (Thucydides 8.5, 8.18; Herodotus 6.48, 7.133).
// Run: node dev-tests/wf_g160_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const r=await p.evaluate(async()=>{const plan=async t=>{const pl=await wfAncientMakePlan(t,'actions');return {o:pl.orders.map(o=>o.type+':'+(o.targetNation||'')).join(','),q:String(pl.question?.text||pl.question||''),adv:(pl.advice||[]).join(' ')}};
 wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;gameState.settings.stewards=false;wfAncientCreateCampaign('PER');const S=gameState;
 const out={far:['KUS','ARB','MAS'].filter(x=>S.nations[x]).map(x=>x+':'+wfWorldFarMonths(S,x,'PER')).join(',')};
 // a far pair still travels, but only one embassy at a time
 const pair=Object.keys(S.nations).find(x=>x!=='PER'&&wfWorldFarMonths(S,x,'PER'));out.pair=pair||'';
 if(pair){S.expeditions=[{from:pair,to:'PER',start:S.date.turn,arrive:S.date.turn+9,months:9}];out.second=String(wfAncientCheckOrder(S,pair,{type:'improve_relations',targetNation:'PER'},wfAncientNewReserved())||'');S.expeditions=[]}
 let longRoad=0,gifts=[];for(let m=0;m<18;m++){const T=wfAncientResolveTurn?null:null;const ns=resolveTurn(S);Object.assign(gameState,ns);const ev=gameState.lastTurnEvents||[];
  longRoad+=ev.filter(e=>/on the long road to Achaemenid Persia/.test(e.text||'')&&['KUS','ARB','MAS'].includes(e.nationId)).length;
  gifts.push(...wfAncientMergeGifts(ev).filter(e=>e.mergedGifts).map(e=>e.text))}
 out.longRoad=longRoad;out.gifts=gifts.slice(0,3);
 for(const [k,t] of Object.entries({tis:'send Tissaphernes to Sardis',ion:'make the Greek cities of Asia pay tribute again',ew:'demand earth and water from Athens'}))out[k]=await plan(t);
 wfAncientCreateCampaign('SPA');out.lys=await plan('ask Lysander to command the fleet');return out});
ok(/^KUS:0,ARB:0,MAS:0$/.test(r.far),'Kush, the Arabs and the Saka are Persia\'s neighbours, not far courts',r.far);
ok(r.pair&&/already on the long road/.test(r.second),'a far court gets one embassy at a time',r.pair+' '+r.second);
ok(r.longRoad===0,'eighteen months as Persia: no "long road" embassies from its neighbours',String(r.longRoad));
ok(r.gifts.length&&r.gifts.every(t=>!/\b(from|, )(Massagetae|Arabs)\b/.test(t)),'merged gift news says "the Massagetae", "the Arabs"',JSON.stringify(r.gifts));
ok(r.tis.o===''&&/Tissaphernes first appears as satrap at Sardis about 413 BCE \(Thucydides 8\.5\)/.test(r.tis.adv),'Tissaphernes is not yet in office',r.tis.adv);
ok(r.lys.o===''&&/Lysander first commands the Spartan fleet in 407 BCE/.test(r.lys.adv),'Lysander is not yet in command',r.lys.adv);
ok(r.ion.o===''&&/^The Greek cities of Asia .*Thucydides 8\.5, 8\.18/.test(r.ion.q),'Persia: the Greek cities of Asia pay tribute to Athens\' league (not Sicily)',r.ion.q.slice(0,140));
ok(r.ew.o===''&&/^Earth and water were the tokens of submission.*Herodotus 6\.48, 7\.133/.test(r.ew.q),'"demand earth and water" explained',r.ew.q.slice(0,120));
ok(errs.length===0,'no page errors',errs.join('; '));
console.log(`G160 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
