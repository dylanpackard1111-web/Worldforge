/* G328 (relief/seasons.js): the season line on the month's summary. It was written for the Greeks and stood on the page of every land that has no
   world entry: Takeda Shingen read of the Panathenaia, and Viking Dublin of olives and Athenian month names. Now each people reads of its own year.
   Sources: Ovid, Fasti; Varro and Scullard for the Roman feasts; Bede, De temporum ratione 15; Orkneyinga saga on Svein Asleifsson. No AI. */
const WF_SEASON_ROME=["Midwinter: ships stay in harbour and the armies in winter quarters. Magistrates take their seats, and the stores are counted.",
 "Late winter: in the middle of the month the Luperci run through Rome, and women let themselves be struck for luck (Ovid, Fasti 2).",
 "The month of Mars: his priests, the Salii, dance through Rome with their shields, and the season of war begins (Ovid, Fasti 3).",
 "Spring: the wheat stands green, and on the feast of Ceres the city prays for it (Ovid, Fasti 4). The sea opens.",
 "Late spring: roads and seas are open, and armies are on the march.",
 "Early summer: the wheat ripens, and the bakers garland their mills for Vesta (Ovid, Fasti 6).",
 "High summer: threshing, heat, and dust on every road. The height of the season of war.",
 "Late summer: those who can leave the hot city. The army lives off ripe fields.",
 "Early autumn: the grapes are picked, and Rome holds its great games for Jupiter.",
 "Autumn: the arms are cleansed and hung up on the Armilustrium, the 19th, which ended the season of war in old Rome. Ploughs go out.",
 "Late autumn: the winter wheat is sown and the olives are picked. The sea closes.",
 "Winter: at the Saturnalia, from the 17th, masters and slaves dine together, and nobody works."];
const WF_SEASON_NORSE=["Midwinter: the ships lie under their roofs, and people live on what the autumn slaughter left.",
 "Late winter: short days and empty hooks in the smoke room. Sails are mended and ropes are twisted.",
 "Early spring: the ice goes, the lambs come, and the hulls are tarred.",
 "The summer half of the year begins in the middle of the month. First comes the sowing, and then the ships.",
 "Early summer: seed is in the ground and the crews are out. So lived Svein of Orkney three centuries later: sow, raid, reap, and raid again (Orkneyinga saga).",
 "Light nights: the best weeks of the year for a long voyage.",
 "Midsummer is past, and the hay has to come in. Many crews are home for it.",
 "The barley is cut, wherever it ripens.",
 "The corn is in, and those who want more sail once again before the storms.",
 "Winter begins in the middle of the month: the Norse year had only two halves. The last ships come home.",
 "The time of slaughter: animals that cannot be fed through the winter are killed and salted.",
 "The darkest weeks: Yule, with ale and guests. Nobody sails."];
const WF_SEASON_WEST=["Midwinter: after Twelfth Night work begins again. Roads are deep in mud, and armies stay where they are.",
 "Late winter: the stores grow thin, and Lent is near.",
 "Lent: no meat until Easter. Ploughs go out for the spring barley.",
 "Spring: Easter falls in these weeks, and kings hold court. The grass is not yet high enough for horses on campaign.",
 "Late spring: there is grass for the horses, and armies can be called up.",
 "Early summer: sheep are shorn, rivers are low, and longships can lie off any coast.",
 "High summer: haymaking, and the hungry weeks before the new bread.",
 "Harvest: everybody is in the fields, down to the priest. A bad month to be raided.",
 "Early autumn: threshing, and pigs in the oak woods. The last armies are in the field.",
 "Autumn: the winter wheat is sown. Raiders look for a place to spend the winter.",
 "The time of slaughter: the English had called it the month of blood offerings, when they were heathens (Bede, De temporum ratione 15).",
 "Winter: Advent, and then the twelve days of Christmas. Watch the river all the same."];
const WF_SEASON_JAPAN=["Midwinter: deep snow closes the passes of the northern provinces. In the south the roads stay open.",
 "Late winter: snow still lies on the northern passes, and the plum trees flower.",
 "Early spring: the snow melts, the rivers rise, and messengers from the north arrive again.",
 "Spring: the cherry trees flower, and the seed beds for the rice are made ready.",
 "Early summer: the fields are flooded for the rice, and every hand is needed there.",
 "The rainy season: young rice is planted out in the mud. Powder gets wet, and so does everyone else.",
 "High summer: the rains stop and the heat begins. The south wind brings the ships from the China coast.",
 "Late summer: weeding in the heat, and the first great storms.",
 "Storm season: a single night of wind can lay the rice flat.",
 "Autumn: the rice is cut and hung up to dry. When it is in, men are free to march.",
 "Late autumn: the maples are red, the tax rice is carried to the castles, and the north waits for snow.",
 "Winter: the first deep snow in the north. Whoever is on the wrong side of a pass stays there."];
const WF_SEASON_NORTH=["Midwinter: short days and bad roads. The stores have to last.","Late winter: the stores grow thin, and everybody waits for the thaw.","Early spring: thaw, high rivers, and mud.","Spring: the grass comes back, and with it the travellers.","Late spring: the young animals are out, and the roads are dry again.","Early summer: long days. Armies and traders are on the road.","High summer: the warmest weeks, and the best roads of the year.","Late summer: berries and grain ripen.","Early autumn: people gather in whatever will keep.","Autumn: the leaves fall, and the last travellers hurry home.","Late autumn: first frosts. Wood is stacked and doors are mended.","Winter: long nights, and stories by the fire."];
const WF_SEASON_DRY=["Midwinter is the season of rain here: the hills turn green.","Late winter: the last good rains, if they come.","Spring: a few green weeks, and good grazing.","Spring ends early: the grass turns yellow.","The dry half of the year begins, and wells are cleaned.","Early summer: heat, and dust on the roads.","High summer: people travel at night and rest at noon.","Late summer: the wells are low.","Early autumn: the heat breaks slowly, and work begins again.","Autumn: everybody looks at the sky and waits for the first rain.","The first rains: the ground softens, and the plough goes in where people plough.","Winter: rain, cold nights, and new grass."];
/* G501: the farming year of the river plain. Barley was sown in autumn, watered in winter and cut in spring, when the rivers rose (The Farmer's Instructions; Postgate, Early Mesopotamia, 1992) */
const WF_SEASON_SUMER=["Midwinter: cold wind from the north and a little rain. The barley stands a hand high and gets its water from the canal.", "Late winter: the barley shoots up, and the fields are watered again. Ewes have their lambs.", "Early spring: the ears are filling. Children with slings are sent out against the birds.", "The barley harvest: everybody is in the fields with sickles of baked clay, and in the mountains the snow melts.", "The rivers are in flood, just when the corn lies on the threshing floor. The dykes are watched day and night.", "Early summer: threshing and carrying. The barley is measured, and the scribes sit beside it with wet clay.", "High summer: the heat stands over the plain. People work before sunrise and sleep on the roofs.", "The hottest weeks: the canals are low, and what has silted up is dug out now.", "Late summer: the dates turn yellow on the palms, and the ground is as hard as brick.", "The dates are cut. The fields are flooded once so that the plough can get into them.", "Late autumn: teams of oxen go out with the seed plough, which drops the barley into the furrow.", "Winter: the seed is in the ground, and the oxen may rest. Wool is spun, and walls are mended."];
/* which year a land lives by; null = no line rather than a wrong one */
function wfSeasonOf(id){const K=WFScenarioKey,w=wfWorldEntry(id),reg=wfWorldMacro(id);
 if(K==="sumer")return "sumer";
 if(["greece","alexander"].includes(K)&&wfGreekPolis(id))return "greek";
 if(K==="alexander"&&id==="MAC")return "north";
 if((id==="ROM"&&K!=="samurai"&&K!=="vikings")||(K==="caesar"&&["HSP","MCE","AFV"].includes(id)))return "rome";
 if(K==="vikings"&&["DAN","NWY","SVE","DUB","GHA","GTL","GTR","SML","RGL","TRD","UPL","ORK"].includes(id))return "norse";
 if(K==="vikings"&&["NHU","MCI","EAG","WES","FRW","FRE"].includes(id))return "west";
 if(K==="samurai"&&(reg==="japan"||!w&&!WF_ANCIENT.polities[id]?.world))return ["AIN","RYU"].includes(id)?null:"japan";
 if(wfWorldSeasonText(id,{month:0}))return "world";
 if(["SCY"].includes(id))return "world";
 const la=Number(gameState.provinces?.[wfHome(id)]?.lat);if(!Number.isFinite(la))return null;
 if(["americas","oceania","southeast","india"].includes(reg)&&la<38&&la>-38)return null;
 if(la>=43&&la<66||["eastasia","japan"].includes(reg)&&la>=33&&la<66||reg==="americas"&&la>=38&&la<66)return "north";
 if(la>=30&&la<43&&["med","europe","africa","neareast"].includes(reg))return "dry";
 return null}
function wfSeasonLine(id,d){const k=d&&wfSeasonOf(id);if(!k)return "";const m=d.month;
 if(k==="greek")return (WF_GREEK_SEASONS[m]||"")+(m===7&&Math.abs(d.year)%4===0?" This is an Olympic year: the Games at Olympia bring a sacred truce for travellers.":"");
 if(k==="world"){const w=wfWorldSeasonText(id,d);if(WFScenarioKey==="greece"||WFScenarioKey==="alexander")return w; /* later ages: the season is the same, but not what Herodotus and the Vinaya say about it */
  return w.replace(", and the monks of the Buddha and of the Jains stay in one place for the rains retreat","").replace(", and the frozen sea and rivers can be crossed with wagons","").replace(". Hunts and drills were meant to be held between the farm seasons, not in them",".").replace("; the season for great hunts and drills","").replace(/ \((?:Vinaya|Zuo zhuan|Herodotus)[^)]*\)/g,"").replace("..",".")}
 return ({sumer:WF_SEASON_SUMER,rome:WF_SEASON_ROME,norse:WF_SEASON_NORSE,west:WF_SEASON_WEST,japan:WF_SEASON_JAPAN,north:WF_SEASON_NORTH,dry:WF_SEASON_DRY})[k][m]||""}
wfAncientSeasonHtml=function(d){if(typeof WFScenarioKey==="undefined"||!wfAncientMode())return "";const t=wfSeasonLine(gameState.playerNation,d);return t?`<p class="wf-season">${escapeText(t)}</p>`:""};
