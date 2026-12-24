/* G234: after a long run, stop at any news on the way and act there (Pax Historia calls this "Intervene"). The world as it stood at the end of every
   month of the run is kept in memory only; choosing a card takes the game back to the end of that card's month, and what came later has not happened.
   "Go back one step" still undoes the whole run. Not used in Live a Life, where time already stops when something happens to you. */
let WFStopStates=[],WFStopFrom=0;
const wfStopAt=d=>d?d.year*12+d.month:null;
const WFStopBaseStep=wfAncientOneStep;wfAncientOneStep=function(unit,orders){const ev=WFStopBaseStep(unit,orders);try{const k=ev.reduce((m,e)=>Math.max(m,wfStopAt(e.date)??-1e9),-1e9);WFStopStates.push({k:k>-1e8?k:wfStopAt(gameState.date)-1,ev,raw:JSON.stringify(gameState)});if(WFStopStates.length>24)WFStopStates.shift()}catch(e){WFStopStates=[]}return ev};
const WFStopBaseAdvance=wfAncientAdvance;wfAncientAdvance=function(o){if(!WFAncientBusy){WFStopStates=[];WFStopFrom=gameState.date.turn}return WFStopBaseAdvance(o)};
/* The state to return to for a card: the first one that already holds its month. None if that is where the game stands anyway. */
function wfStopFind(e){const k=wfStopAt(e?.date);if(k==null||WFStopStates.length<2)return -1;const i=WFStopStates.findIndex(s=>s.k>=k);return i>=0&&i<WFStopStates.length-1&&WFStopStates.at(-1).k>=k?i:-1}
function wfStopHere(){const e=gameState.ui.eventPlayback?.events?.[gameState.ui.eventPlayback.index],i=wfStopFind(e);if(i<0)return false;let st;try{st=JSON.parse(WFStopStates[i].raw)}catch(x){return false}
 const from=wfAncientDateText(gameState.date),evs=WFStopStates.slice(0,i+1).flatMap(s=>s.ev);wfAncientStopAuto();wfAncientDismissEvents();for(const k of Object.keys(gameState))delete gameState[k];Object.assign(gameState,wfAncientEnsureEconomy(st));
 gameState.pendingOrders=[];gameState.ui.sentActions=null;gameState.ui.jump=null;gameState.ui.eventPlayback={active:false,index:0,events:[]};gameState.lastTurnEvents=evs;try{wfAncientAnnalsAdd(gameState,evs);wfAncientRivalMessages(evs,WFStopFrom)}catch(x){console.error(x)}
 gameState.chronicle.push({date:{...gameState.date},type:"rewind",text:"You stepped in at "+wfAncientDateText(gameState.date)+". The time up to "+from+" has not happened."});WFStopStates=[];
 mapView=gameState.map.view;renderMap();renderLedger();if(gameState.ui.activePanel)renderActivePanel();persist();wfAncientSyncStepUi();wfAncientToast("It is "+wfAncientDateText(gameState.date)+". What came later has not happened. Give your orders.");return true}
const WFStopBaseShow=wfAncientShowEvent;wfAncientShowEvent=function(i){WFStopBaseShow(i);const e=gameState.ui.eventPlayback?.events?.[gameState.ui.eventPlayback.index];if(!e||gameState.life&&!gameState.life.ruler||["brief","review","before","summary","matter"].includes(e.type)||wfStopFind(e)<0)return;
 $("eventCopy").insertAdjacentHTML("beforeend",`<button type="button" id="wfStopHere" style="display:block;min-height:44px;margin:12px 0 4px;padding:0 18px;border:1px solid #6b4a22;border-radius:22px;background:#3a2411;color:#f6e8c6;font:700 15px/1 inherit">✋ Stop here and act</button>`)};
document.addEventListener("click",e=>{if(e.target.closest?.("#wfStopHere")){e.preventDefault();e.stopPropagation();wfStopHere()}},true);
