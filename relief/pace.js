/* G245: a long jump shows the months going by and can be stopped. The turn code hands over after every month (a generator); called without `live` it runs
   straight through, as tests and short steps do. With `live` the screen is drawn between months, a clear sheet keeps taps off the game, and the date and
   a Stop button appear when the jump takes longer than a moment. Stopping keeps every month already played. */
let WFPaceHalt=false;
function wfPaceSheet(){let el=document.getElementById("wfPace");if(!el){document.head.insertAdjacentHTML("beforeend",`<style>
#wfPace{position:fixed;inset:0;z-index:95;display:flex;align-items:center;justify-content:center;touch-action:none}#wfPace[hidden]{display:none}
#wfPace>div{min-width:220px;padding:16px 20px;border:1.5px solid #c9964b;border-radius:16px;background:#1d120af5;color:#fdeec6;text-align:center;box-shadow:0 10px 30px #000a;visibility:hidden}
#wfPace.on>div{visibility:visible}#wfPace b{display:block;font:600 20px/1.3 Cinzel,Georgia,serif;letter-spacing:.03em}#wfPace span{display:block;margin:2px 0 10px;font-size:13px;opacity:.85}
#wfPace i{display:block;height:4px;margin:0 0 14px;border-radius:2px;background:#ffffff22;overflow:hidden}#wfPace i u{display:block;height:100%;width:0;background:#e0b45c}
#wfPace button{min-height:44px;padding:0 22px;border:1px solid #c9964b;border-radius:22px;background:#3a2411;color:#f6e8c6;font:700 15px/1 inherit}#wfPace button:disabled{opacity:.6}</style>`);
 el=document.createElement("div");el.id="wfPace";el.hidden=true;el.innerHTML=`<div role="status"><b></b><span></span><i><u></u></i><button type="button">Stop here</button></div>`;document.body.appendChild(el);
 el.querySelector("button").onclick=e=>{WFPaceHalt=true;e.target.disabled=true;e.target.textContent="Stopping…"}}
 return el}
/* run: the generator; it yields {done, count, unit} after each month and is told whether the player pressed Stop. */
function wfPace(run,live){if(!live){let r;do r=run.next(false);while(!r.done);return}
 WFPaceHalt=false;const el=wfPaceSheet(),btn=el.querySelector("button"),t0=performance.now();btn.disabled=false;btn.textContent="Stop here";el.classList.remove("on");el.hidden=false;
 const step=()=>{const t=performance.now();let r;try{do r=run.next(WFPaceHalt);while(!r.done&&performance.now()-t<30)}catch(e){el.hidden=true;throw e}
  if(r.done){el.hidden=true;return}
  const v=r.value||{};if(performance.now()-t0>300)el.classList.add("on");el.querySelector("b").textContent=wfAncientDateText(gameState.date);el.querySelector("span").textContent=v.count?(v.unit==="week"?"Week ":"Month ")+v.done+" of "+v.count:"Time goes by";el.querySelector("u").style.width=(v.count?v.done/v.count*100:0)+"%";setTimeout(step,16)};
 step()}
