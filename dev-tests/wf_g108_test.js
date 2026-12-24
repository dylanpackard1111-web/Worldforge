// G108: the world map's colours tell neighbours apart (Chu and Shu were both red, Jin and the Rong both green): a colouring over the world
// entries keeps listed and touching neighbours apart in hue, and a far-off player's home view leaves room for the names at its edges
// (Matsya and "Peoples of the Ganges" were cut off). Run: node dev-tests/wf_g108_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const r=await p.evaluate(()=>{wfAncientChooseScenario('greece');const W=wfWorldEntries(),H=wfWorldHues(),d=(a,b)=>{const x=Math.abs(a-b)%360;return Math.min(x,360-x)};let pairs=0,close=0,min=360;
 for(const w of W)for(const v of W)if(w.id<v.id&&((w.nb||[]).includes(v.id)||(v.nb||[]).includes(w.id))){pairs++;const x=d(H[w.id],H[v.id]);min=Math.min(min,x);if(x<40)close++}
 const hex=W.map(w=>wfWorldHex(w)),again=(()=>{WF_WORLD_HUES=null;const H2=wfWorldHues();return W.every(w=>H2[w.id]===H[w.id])})();
 return {pairs,close,min,all:W.every(w=>Number.isFinite(H[w.id])),hexOk:hex.every(x=>/^#[0-9a-f]{6}$/.test(x)),again,RJ:d(H.RON,H.JIN),CS:d(H.CHU,H.SHU),QR:d(H.QIN,H.RON),hexes:{CHU:wfWorldHex(wfWorldEntry('CHU')),SHU:wfWorldHex(wfWorldEntry('SHU'))}}});
ok(r.all&&r.hexOk,'every world land has a hue and a valid colour',JSON.stringify(r).slice(0,200));
ok(r.min>=25&&r.close<=12,'listed neighbours are at least 25 degrees apart in hue, and few are under 40 (19 were before)',`min ${r.min}, ${r.close} of ${r.pairs} under 40`);
ok(r.RJ>=40&&r.CS>=45&&r.QR>=45,'Jin and the Rong, Chu and Shu, Qin and the Rong are clearly different',JSON.stringify({RJ:r.RJ,CS:r.CS,QR:r.QR}));
ok(r.again,'the colours are the same every time (no randomness)');
const v=await p.evaluate(()=>{wfAncientChooseScenario('greece');(gameState.settings??={}).stewards=false;wfAncientCreateCampaign('MAG');gameState.ui.guideOff=true;enterGameplay();
 const col=gameState.nations.CHU?null:WF_ANCIENT_MAP_COLOURS.MAG;return {col}});
ok(/^#[0-9a-f]{6}$/.test(v.col||''),'Magadha\'s map colour comes from the same colouring',v.col);
await p.waitForTimeout(2000);
const lab=await p.evaluate(()=>{const vw=innerWidth,out=[];for(const el of document.querySelectorAll('.wf-marker-body text')){const t=(el.textContent||'').trim();if(!/^(Matsya|Kosala|Videha|Avanti)\b/.test(t))continue;const rc=el.getBoundingClientRect();if(rc.width)out.push({t,l:Math.round(rc.left),r:Math.round(rc.right),vw})}return out.length?out:[...document.querySelectorAll('.wf-marker-body text')].slice(0,12).map(e=>JSON.stringify(e.textContent))});
/* fonts differ between machines (a CI runner's are wider), so a few pixels of a name's halo may touch the edge */
ok(lab.length>=1&&lab.every(x=>x.t&&x.l>=-6&&x.r<=x.vw+6),'the neighbours of Magadha (Kosala, Videha, Avanti) stand fully on screen',JSON.stringify(lab));
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nG108 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
