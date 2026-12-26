/* G239: words laid over the lands of a period after its borders: who rules, the seat with its place on the map, and a short note.
   A row is [seat, lon, lat, leader, note]; an empty entry keeps what is there. Written by hand, so it survives a rebuild of KEY.js.
   Where no ruler of the year is known the page says so. */
window.WF_BORDERS_NOTES=(()=>{
 const own=x=>"No single ruler ("+x+")",kings=x=>x+" (name uncertain)";
 const greeks={
  CLC:["Vani",42.52,42.08],
  OLB:["Olbia",31.9,46.69,own("a Greek city; who governed it in these years is not certain")],
  MSL:["Massalia (Marseille)",5.37,43.3,own("council of six hundred")],
  CRO:["Croton",17.12,39.08,own("each city governs itself")],
  PHO:["Elateia",22.77,38.63,own("leagues of small towns")],
  ACA:["Stratos",21.32,38.67,own("a league of cities with elected generals")],
  CRE:["Gortyn",24.95,35.06,own("each city has its own magistrates, the kosmoi")],
  ELI:["Elis",21.37,37.89,own("council and assembly")],
  DDN:["Dedan (al-ʿUla)",37.92,26.65,kings("King of Dedan or Lihyan")],
  GRR:["Gerrha (place debated)","","",own("merchant towns")]};
 return {
 greece:{...greeks,
  HAD:["","","","","The easternmost of the incense kingdoms. Frankincense trees grow on its hills, and the resin goes by camel to Shabwa and on to the Mediterranean."],
  SAB:["","","","","The kingdom of the later story of the Queen of Sheba. The dam at Marib held back the seasonal floods and watered some of the driest land on earth for a thousand years."],
  OLM:["","","","","La Venta was left empty about 400 BCE. What its people called themselves is unknown; Olmec is a much later Aztec word."],
  ZAP:["","","","","Monte Albán was founded about 500 BCE on a bare hilltop between three valleys. Its carved stones show slain captives, some with signs that may be their names."],
  CHU:["","","","","Chu rulers had called themselves king for almost three centuries, while the northern lords were still dukes. It lost its capital to Wu in 506 and won it back."],
  YUE:["","","","","King Goujian destroyed Wu in 473 and was the last great hegemon of his age. His grandsons still rule the coast."],
  QI:["","","","","A minister of the Tian family killed Duke Jian in 481, and the dukes have been guests in their own palace since. The Tian take the title itself in 386."],
  YAN:["","","","","The records say very little about Yan in this century, and even the names of its dukes are uncertain."],
  LU:["","","","","Confucius died here in 479. Three noble families hold more power than the duke."],
  WEY:["","","","","An old Zhou state on the Yellow River, now leaning on the Zhao family of Jin. Not to be confused with Wei, one of the three states that Jin breaks into."],
  SNG:["","","","","Its dukes descend from the kings of Shang. In 546 a peace meeting of all the great states was held in its capital, because Song suffered from every one of their wars."],
  ZHE:["","","","","Zheng had written laws cast on a bronze vessel in 536, the first state known to show its laws to the people. The state of Han conquers it in 375."],
  ZHO:["","","","","The kings of Zhou have ruled only the land around Luoyang since 771, but only they can grant a title. In 403 they recognise the three families that divide Jin."],
  ZHU:["","","","","Also called Zou. Mencius will be born here about sixty years from now."],
  XU:["","","","","The old Xu state on the Huai was destroyed by Wu in 512; this entry stands for the small communities left in the area. Approximate."],
  ASM:["","","","","Also called Assaka: the only one of the sixteen great realms of the Buddhist lists that lay south of the Vindhya hills, on the Godavari."],
  MAT:["","","","","One of the sixteen great realms of the Buddhist lists. In the Mahabharata the five brothers hide for a year at its court."],
  AVA:["","","","","One of the four strongest kingdoms of the Buddha’s day. Magadha swallowed it in this century or the next; the dates are disputed."],
  SUR:["","","","","One of the sixteen great realms. Greek writers after Alexander knew its people as the Sourasenoi and its city as Methora."],
  KUR:["","","","","The heart of the late Vedic world around Hastinapura and Indraprastha (Delhi). By the Buddha’s day it was a minor power."],
  PAN2:["","","","","One of the sixteen great realms, in two halves with the Ganges between them: Ahichchhatra in the north, Kampilya in the south."],
  BOS:["Panticapaeum (Kerch)",36.47,45.35],
  NEA:["Cumae",14.05,40.85,own("each city governs itself")],
  TAR:["Taras (Taranto)",17.24,40.47,own("a democracy with yearly generals")],
  THS:["Larisa",22.42,39.64,own("great families such as the Aleuads of Larisa")],
  AET:["Thermon",21.67,38.56,own("three hill peoples, each with its own chiefs")],
  ACH:["Helike",22.13,38.22,own("a league of twelve towns")],
  ARK:["Mantinea",22.39,37.62,own("each city governs itself")],
  AKR:["Akragas (Agrigento)",13.58,37.29,own("each city governs itself")],
  CYR:["Cyrene",21.86,32.82,own("a city without a king since about 440")],
  QDR:["Dumah (Dumat al-Jandal)",39.87,29.81,"King of Qedar (Gashmu or his son Qainu; dates uncertain)"],
  KSL:["Shravasti",82.05,27.52,kings("King of Kosala")],
  VTS:["Kaushambi",81.39,25.34,kings("King of Vatsa"),"The kingdom of Kaushambi on the Yamuna. Stories tell how its king Udayana, a master of the lute, ran off with the princess of Avanti in the Buddha’s day."],
  VRJ:["Vaishali",85.13,25.99,own("an assembly of clan chiefs")]},
 alexander:{...greeks,
  HAD:["","","","","The easternmost of the incense kingdoms. Frankincense trees grow on its hills, and the resin goes by camel to Shabwa and on to the Mediterranean."],
  ZAP:["","","","","Monte Albán rules the three valleys below it. More than three hundred of its carved stones show slain captives."],
  ASM:["","","","","Also called Assaka, on the Godavari: the southernmost realm of the Buddhist lists. Whether the Nanda kings held it is debated."],
  SNI:["Sena (Senigallia)",13.2,43.7],
  PAU:["Between the Jhelum and the Chenab (seat unknown)","",""],
  NEA:["Neapolis (Naples)",14.25,40.85,own("a Greek city governed together with its Campanian neighbours")],
  ACH:["Aigion",22.08,38.25,own("a league of twelve towns")],
  ARK:["Megalopolis",22.14,37.4,own("a divided league of cities")],
  QDR:["Dumah (Dumat al-Jandal)",39.87,29.81,kings("King of Qedar")]},
 caesar:{
  CTB:["heartland (approx.)",-4.2,43.15],DSO:["hills of the upper Ma river (approx.)",104.6,20.4],
  PNC:["Ahichchhatra",79.13,28.37,kings("King of Panchala")],
  KSL:["Ayodhya",82.2,26.8,kings("King at Ayodhya")],
  VTS:["Kaushambi",81.39,25.34,kings("King at Kaushambi")],
  GRR:["Gerrha (place debated)","","",own("a city of merchants")],
  VDS:["Vidisha",77.81,23.53,own("local kings; their names are uncertain")],
  VLC:["","","","","The chalk country on both sides of the lower Seine. In 57 they are counted among the Belgae who arm against Caesar (Gallic War 2.4)."],
  CSL:["","","","","Two peoples of eastern Brittany, around Corseul and Rennes. Caesar’s officer Crassus takes their submission in 57 (Gallic War 2.34)."],
  NMN:["","","","","The people of the Loire mouth, who gave Nantes its name. They side with the Veneti in 56 (Gallic War 3.9)."]},
 vikings:{
  ULD:["Mag Line (near Antrim)",-6.1,54.7,"Lethlobar mac Loingsig (king of the Ulaid 857–873, at first with a co-king)"],
  CNN:["Cruachan (Rathcroghan)",-8.3,53.8],
  LGN:["Maistiu (Mullaghmast)",-6.82,52.99,"Dúnlaing mac Muiredaig (king 863–869)"],
  MUN:["Cashel",-7.89,52.52],
  BAR:["Bari",16.87,41.13],
  TRN:["Taranto",17.24,40.47,own("Muslim captains; their names are not certain")]},
 samurai:{
  HRE:["Berlin and Cölln",13.4,52.52],DCS:["Razdory on the lower Don",40.65,47.55],
  HAN2:["Lübeck",10.69,53.87,own("free cities, and the dukes of Holstein")],
  BRU2:["Wolfenbüttel",10.53,52.16,"Henry the Younger (duke of Brunswick-Wolfenbüttel, until 1568; others rule beside him)"],
  CLV:["Düsseldorf",6.77,51.23],HES:["Kassel",9.5,51.32],LRR:["Nancy",6.18,48.69],PAL:["Heidelberg",8.71,49.41],WUR:["Stuttgart",9.18,48.78],BAV:["Munich",11.58,48.14],
  FRC:["Nuremberg",11.08,49.45,own("bishops, margraves and a free city")],
  WLF:["","","",own("five kingdoms, each with its own king")],
  MSS2:["Wagadugu",-1.53,12.37],
  DRF:["Uri (approx.)",24.33,14.27,kings("Tunjur king")],
  ADJ:["Allada",2.15,6.67,kings("King of Allada")],
  LOA:["Buali (Loango)",11.85,-4.65],
  BRT2:["Khami",28.42,-20.15,kings("Torwa king")]}}})();
/* Runs at the end of wfBordersApply. A seat keeps its old place on the map when the new one falls outside the drawn land. */
function wfBordersWords(key,D){const N=window.WF_BORDERS_NOTES[key]||{};
 for(const w of D.WF_ANCIENT.world||[]){
  if(w.note)w.note=w.note.replace(/\s*Outline (from|hand-drawn)[^.]*\.\s*/," ").trim();
  const n=N[w.id];if(!n)continue;const [site,lon,lat,leader,note]=n;
  if(site)w.site=site;if(leader)w.leader=leader;if(note)w.note=note;
  if(lon!==""&&lon!=null){const L=window.WF_BORDERS[key].lands[w.id],R=L?.r?wfBorderRings(L.r):w._rings||w.r;if(Array.isArray(R)){const near=[[0,0],...[.03,.06,.1].flatMap(d=>[[d,0],[-d,0],[0,d],[0,-d],[d,d],[-d,d],[d,-d],[-d,-d]])].find(([a,b])=>wfRingsHold(R,lon+a,lat+b));if(near){w.slon=Math.round((lon+near[0])*100)/100;w.slat=Math.round((lat+near[1])*100)/100}}}}}
function wfRingsHold(R,x,y){let c=false;for(const r of R)for(let i=0,j=r.length-1;i<r.length;j=i++){const [a,b]=r[i],[e,f]=r[j];if((b>y)!==(f>y)&&x<(e-a)*(y-b)/(f-b)+a)c=!c}return c}
