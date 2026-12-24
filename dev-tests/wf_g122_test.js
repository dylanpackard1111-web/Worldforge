// G122: map names where markers crowd. Seen from Korea, the small states of the North China plain drew their names over each other's
// markers ("Zhou royal domain" across Lu and Zhu) and cut off at the screen edge ("eng"); other lands' names now show only where they fit
// fully on screen and clear of markers, bigger lands first, while the player's, its allies' and its enemies' names always show. Site
// names and the wider world's names are hidden rather than cut off at the edge (Mytilene, "yrians"); every Greek power still shows in
// the Athenian home view. Possessives read right: "Scythians' storehouses", "Thebes's" (not "Thebes (Boeotian League)'s").
// Run: node dev-tests/wf_g122_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const view=id=>p.evaluate(async id=>{wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;wfAncientCreateCampaign(id);gameState.ui.guideOff=true;enterGameplay();if(typeof wfAncientRenderActionLog==='function')wfAncientRenderActionLog();await new Promise(r=>setTimeout(r,1500));
 const hit=(a,b)=>a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1,on=r=>r.width>0&&r.right>0&&r.left<innerWidth&&r.bottom>0&&r.top<innerHeight,P=gameState.playerNation;
 const cities=[...document.querySelectorAll('#ancientWorldLayer .ancient-map-city')].map(g=>({home:g.dataset.territory,id:wfCityOf(g.dataset.territory),t:g.querySelector('text'),core:g.querySelector('.city-core')})).filter(c=>c.t&&c.core);
 const shown=cities.filter(c=>c.t.getAttribute('visibility')!=='hidden'&&on(c.t.getBoundingClientRect()));
 const overMarker=[],cut=[];for(const c of shown){const r=c.t.getBoundingClientRect();if(c.id===P)continue;if(r.left<0||r.right>innerWidth)cut.push(c.t.textContent);for(const d of cities)if(d!==c&&on(d.core.getBoundingClientRect())&&hit(r,d.core.getBoundingClientRect()))overMarker.push(c.t.textContent+' x '+d.t.textContent)}
 const edge=[...document.querySelectorAll('#ancientWorldLayer .wf-site-label,#ancientWorldLayer .wf-world-labels text')].filter(t=>t.getAttribute('visibility')!=='hidden'&&getComputedStyle(t).display!=='none').map(t=>({t:t.textContent,r:t.getBoundingClientRect()})).filter(x=>x.r.width&&on(x.r)&&(x.r.left<0||x.r.right>innerWidth)).map(x=>x.t);
 return {shown:shown.map(c=>c.id),overMarker,cut,edge,player:shown.some(c=>c.id===P)}},id);
const k=await view('KOR');
ok(k.player&&k.shown.includes('QI')&&k.shown.includes('YAN'),'as Gojoseon, its own name and the big neighbours (Qi, Yan) show',JSON.stringify(k.shown));
ok(!k.overMarker.length&&!k.cut.length,'no other land\'s name lies over another marker or is cut off at the edge',JSON.stringify(k));
const a=await view('ATH');
ok(['ATH','SPA','COR','THE','ARG','CRC','MAC','ODR'].every(x=>a.shown.includes(x)),'every Greek power still shows in the Athenian home view',JSON.stringify(a.shown));
ok(!a.edge.length&&!k.edge.length,'site names and the wider world\'s names are hidden rather than cut off at the edge',JSON.stringify([a.edge,k.edge]));
const w=await p.evaluate(async()=>{wfAncientChooseScenario('greece');(gameState.settings??={}).stewards=false;wfAncientCreateCampaign('KOR');gameState.ui.guideOff=true;enterGameplay();await new Promise(r=>setTimeout(r,800));
 const P=gameState.playerNation,G=gameState,on=r=>r.width>0&&r.left>0&&r.right<innerWidth&&r.top>120&&r.bottom<innerHeight-170;
 const cand=[...document.querySelectorAll('#ancientWorldLayer .ancient-map-city')].filter(g=>wfCityOf(g.dataset.territory)!==P&&(g.classList.contains('wf-crowd')||on(g.querySelector('.city-core').getBoundingClientRect())));const hid=cand.filter(g=>g.classList.contains('wf-crowd')||g.querySelector('text').getAttribute('visibility')==='hidden');
 const t=wfCityOf((hid[0]||cand[0]).dataset.territory),was=!!hid.length;G.nations[P].diplomacy.atWarWith=[...(G.nations[P].diplomacy.atWarWith||[]),t];G.nations[t].diplomacy.atWarWith=[...(G.nations[t].diplomacy.atWarWith||[]),P];
 wfAncientPlaceLabels();const g=document.querySelector(`#ancientWorldLayer .ancient-map-city[data-territory="${wfHome(t)}"] text`);return {t,was,vis:!!g&&g.getAttribute('visibility')!=='hidden'&&!g.closest('.wf-crowd')}});
ok(w.vis&&w.was,'a land at war with the player always shows its name, even where it was hidden',JSON.stringify(w));
const ev=await p.evaluate(()=>{const out=[];for(const id of ['SCY','KOR']){wfAncientChooseScenario('greece');(gameState.settings??={}).stewards=false;wfAncientCreateCampaign(id);let S=gameState;for(let m=0;m<3;m++){S=resolveTurn(S,[]);for(const e of S.lastTurnEvents||[])out.push(String(e.text||'')+' '+String(e.headline||''))}}return out});
ok(ev.some(t=>/Scythians' storehouses/.test(t))&&!ev.some(t=>/Scythians's|\)'s\b/.test(t)),'possessives read "Scythians\' storehouses", never "Scythians\'s" or "(Boeotian League)\'s"',JSON.stringify(ev.filter(t=>/storehouses/.test(t)).slice(0,4)));
ok(!errs.length,'no page errors',errs.join(' | '));
console.log(`G122 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
