/* G354 (relief/quick.js): the same roads, found faster. A typed order asks for the way to every land, and with 170 lands that search took over a second
   on a phone. The search from one place is now made once and kept as long as the borders of that map stay the same; every way found is the same as before. */
const WFRoadAt=new WeakMap();
wfAncientPath=function(s,from,to){if(from===to)return [from];const adj=s.map.provinceAdjacency||{};let sig=0;for(const k in adj)sig+=1000+adj[k].length;let C=WFRoadAt.get(adj);if(!C||C.sig!==sig)WFRoadAt.set(adj,C={sig,from:{}});
 let prev=C.from[from];if(!prev){prev=C.from[from]={[from]:null};const q=[from];for(let i=0;i<q.length;i++)for(const nb of (adj[q[i]]||[]).slice().sort())if(!(nb in prev)){prev[nb]=q[i];q.push(nb)}}
 if(!(to in prev))return null;const path=[];for(let x=to;x;x=prev[x])path.unshift(x);return path};
