/* G233: events that belong to one place and time. The person and the moment are invented; the custom, building, law or event behind the card is recorded.
   on = {period: [lands]}, mo = months of the year (0 is January), y = [first year, last year], sx = only for a man (m) or a woman (f). Everything else is as in cards.js.
   What each rests on is in the last line of each group. */
WF_LIFE_CARDS.push(
/* ---- Sumer, about 2500 BCE ---- */
{k:"t-tablet",on:{sumer:"*"},a:[7,13],w:"free",scene:"record",t:"Marks in wet clay",x:"A scribe is teaching a few children to press signs into clay with a cut reed. There is room for one more, and your parents are looking at you.",o:[
 ["Learn the signs","",{k:9,s:3,j:-2,say:"You press the sign for barley two hundred times. In the end it looks like barley"}],
 ["Say that you would rather be outside","",{h:3,j:4,say:"You catch a frog. Nobody has ever caught a frog with a reed and some clay"}],
 ["Draw the teacher in the clay","",{p:.4,yes:{j:8,b:{friend:6},say:"Everybody laughs, and the teacher laughs too, but later"},no:{j:-3,h:-2,say:"You make forty new tablets before you may go home"}}]]},
{k:"t-canal",on:{sumer:"*"},a:[16,58],w:"free",scene:"build",t:"The canal is full of mud",x:"Every year the water brings mud, and every year it has to be dug out again. If nobody digs, the fields at the end of the canal stay dry.",o:[
 ["Dig with the others","",{h:-3,s:6,b:{friend:5},say:"By the evening you are the same colour as the canal"}],
 ["Dig only as far as your own field","",{c:.8,s:-5,say:"Your barley is green. The people further down have noticed"}],
 ["Bring beer for the ones who dig","",{c:-.4,s:5,j:5,say:"You all sit round one big jar and drink through long reeds"}]]},
{k:"t-statue",on:{sumer:"*"},a:[22,75],w:"free notpoor",scene:"festival",t:"Someone to pray for you",x:"You cannot stand before the god all day. But a small stone figure with folded hands and wide open eyes can, if you have one made and leave it in the temple.",o:[
 ["Have one made","It costs a month of food.",{need:1,c:-1,j:9,s:4,say:"It does not look like you at all. The priest puts it near the front"}],
 ["Go and pray yourself","",{j:4,say:"Your knees hurt. A hundred stone faces look over your head"}],
 ["Say that the god knows where to find you","",{j:1,s:-1,say:"Your mother would have had something to say about that"}]]},
{k:"t-seal",on:{sumer:"*"},a:[20,65],w:"work:trader|scribe|noble|priest",scene:"trade",t:"A seal of your own",x:"A cutter has shown you a small stone cylinder. Roll it over wet clay and it leaves a row of heroes and lions, the same every time. With a seal, nobody could open your jars without you knowing.",o:[
 ["Have one cut","It costs two months of food.",{need:2,c:-2,s:9,k:3,say:"You roll it on everything for a week"}],
 ["Borrow your family's old one","",{s:2,say:"One of the lions has lost its head. It works"}]]},
/* School tablets from Shuruppak; canal digging and beer jars with drinking reeds; praying figures from temples such as Tell Asmar; cylinder seals. */

/* ---- Greece, 431 BCE ---- */
{k:"t-theatre",mo:[2,3],on:{greece:["ATH"],alexander:["ATH"]},a:[16,80],w:"free",sx:"m",scene:"festival",t:"The plays of Dionysus",x:"It is spring, and half of Athens is climbing to the theatre before sunrise. There will be three tragedies today, and then something rude with satyrs.",o:[
 ["Go, and stay for all of it","",{c:-.15,j:11,say:"You cry in the second play and hope that nobody saw. Everybody else was crying too"}],
 ["Sell figs to the crowd","",{c:.8,j:3,say:"The sad ones sell best during the third tragedy"}],
 ["Shout when it is bad","",{p:.5,yes:{j:7,s:3,say:"Soon a thousand people are shouting with you"},no:{s:-4,say:"It was not bad. It was the best line of the day"}}]]},
{k:"t-jury",on:{greece:["ATH"]},a:[30,80],w:"free",sx:"m",scene:"assembly",t:"Your name is on the jury list",x:"There are two hundred of you on the benches today, and a man stands accused of moving his neighbour's boundary stone. The pay is a couple of coins, and it is warm in the sun.",o:[
 ["Listen to every word, and vote for the one you believe","",{s:3,k:2,c:.1,say:"You drop your vote into the jar and hear it fall. It is a good sound"}],
 ["Vote for the one who speaks best","",{j:4,c:.1,say:"What a speech! On the way home you are not so sure"}],
 ["Take a gift from the neighbour","",{p:.55,yes:{c:1.2,j:-3,say:"Nobody asks. It was only one vote"},no:{s:-14,c:-1,say:"Somebody saw, and now you are the one on trial"}}]]},
{k:"t-rower",on:{greece:["ATH"]},a:[18,50],w:"free",sx:"m",scene:"sea",t:"The fleet needs arms",x:"The ships are going out, and they want rowers. Three rows of men sit one above another, and the sweat of the top row falls on you. But they pay.",o:[
 ["Take an oar","",{c:1.6,h:-5,k:3,s:4,say:"For a month you do everything at the same moment as a hundred and sixty-nine others. Afterwards it is strange to do things alone"}],
 ["Say that your back is bad","",{s:-3,j:-1,say:"It is, a little. You watch them go from the harbour wall"}]]},
{k:"t-mysteries",mo:[8,9],on:{greece:["ATH"],alexander:["ATH"]},a:[18,80],scene:"festival",t:"The road to Eleusis",x:"In autumn thousands walk to Eleusis to be shown the secret of Demeter. Women may go, and slaves too, if they speak Greek. Nobody who has seen it may ever say what it was.",o:[
 ["Go and be shown","",{c:-.4,j:14,say:"You may not say what you saw. You are not afraid of dying any more"}],
 ["Ask someone who has been","",{j:2,b:{friend:3},say:"They smile and talk about the weather"}],
 ["Tell people a secret that you have made up","",{p:.4,yes:{s:2,j:5,say:"They half believe it"},no:{s:-12,j:-5,say:"Laughing at the Mysteries is a crime here. You get away with a fine and a fright"}}]]},
{k:"t-socrates",on:{greece:["ATH"]},y:[-431,-399],a:[14,70],w:"free",scene:"assembly",t:"A man with too many questions",x:"A man with bare feet and a flat nose has stopped you in the market. His name is Socrates, and he wants to know what courage is. He seems really not to know.",o:[
 ["Tell him","",{k:5,j:-2,say:"After an hour you do not know what courage is either. You think about it for years"}],
 ["Ask him instead","",{p:.5,up:"skill",yes:{j:9,s:3,say:"He is delighted. A circle of young men gathers to listen to the two of you"},no:{j:2,say:"He answers with another question"}}],
 ["Say that you have work to do","",{c:.2,say:"\"What is work?\" he calls after you"}]]},
{k:"t-agoge",on:{greece:["SPA"],alexander:["SPA"]},a:[7,8],w:"free",sx:"m",scene:"muster",t:"They have come for you",x:"You are seven. Like every son of a Spartan citizen, you leave your mother's house today and go to live with the other boys. They will give you too little food on purpose.",o:[
 ["Do not cry","",{h:4,k:5,s:4,j:-6,say:"You do not cry until it is dark, and then you hear that you are not the only one"}],
 ["Learn to steal food without being caught","",{p:.6,yes:{h:6,k:6,say:"They would beat you for being caught, not for stealing"},no:{h:-7,k:4,say:"They beat you for being caught"}}]]},
{k:"t-olympics",on:{greece:["ATH","SPA","COR","THE","ARG","CRC","SYR"],alexander:["ATH","SPA","COR","THE","ARG","CRC","SYR","MAC"]},a:[18,60],w:"free",sx:"m",olym:true,scene:"festival",t:"The games at Olympia",x:"It is the summer of the great games. For the festival of Zeus the roads are safe even in wartime, and every city sends its best. There is dust, noise, too little water, and the fastest men in the world.",o:[
 ["Go and watch","It costs half a month of food.",{need:.5,c:-.5,j:13,say:"You sleep on the ground and are bitten by everything. You will talk about it for the rest of your life"}],
 ["Go and run","",{p:.12,up:"health",yes:{s:30,j:25,say:"You win. They put a crown of wild olive on your head, and at home you will never pay for a meal again"},no:{h:-3,j:4,s:2,say:"You come in somewhere in the middle. But you ran at Olympia"}}],
 ["Stay and work while the others are gone","",{c:.7,say:"It is very quiet. You get a lot done"}]]},
/* The Dionysia (whether women could attend is argued over, so the card is for men); jury pay; paid rowers, 170 to a trireme; the Mysteries; Socrates, who died in 399; the Spartan upbringing; Olympic games every fourth summer. */

/* ---- Alexander, 336 BCE ---- */
{k:"t-crossing",on:{alexander:["MAC"]},y:[-336,-333],a:[17,45],w:"free",sx:"m",scene:"muster",t:"They are choosing men for Asia",x:"Everybody at the well is talking about the great war against Persia. They say that a foot soldier can come home rich. They also say that it is a long way.",o:[
 ["Carry the long pike","",{do:"t-soldier",h:3,s:5,say:"It is longer than three men, and you have to learn to turn round with it"}],
 ["Stay, and sell them boots","",{c:1.8,say:"Twelve thousand men, twenty-four thousand feet. It is a very good winter"}],
 ["Ask them to take a letter","",{j:2,say:"You do not know anybody in Asia. You only wanted to send something so far"}]]},
{k:"t-aristotle",on:{alexander:["ATH"]},y:[-335,-323],a:[15,60],w:"free",sx:"m",scene:"record",t:"The walking teacher",x:"Aristotle, who once taught the king of Macedon, has opened a school at the Lyceum. He collects everything: maps, laws, fish. Today he needs somebody who has looked at real bees.",o:[
 ["Tell him what you know about bees","",{k:6,s:4,j:5,say:"He writes it down. Something that you said is in a book now"}],
 ["Stay and listen","",{k:7,say:"He talks while he walks. By noon you have learned a great deal and need new shoes"}],
 ["Walk on. He is a friend of Macedon","",{s:3,j:-1,say:"Your neighbours nod. You wonder what he wanted to know"}]]},
{k:"t-grain",on:{alexander:["ATH"]},y:[-331,-326],a:[16,80],w:"free",scene:"hunger",t:"Grain is dear again",x:"The ships from the north are late, and a loaf costs three times what it did. In the harbour somebody is selling from the back of a cart, at night.",o:[
 ["Buy from the cart","",{c:-.8,h:2,s:-2,say:"It is half sand. The other half is bread"}],
 ["Wait for the city's share","",{h:-4,s:2,say:"You stand in line from before dawn. A friendly city has sent grain, and there is enough for everyone who waited"}],
 ["Report the cart","",{p:.6,yes:{s:8,say:"They pour his grain into the public store and thank you by name"},no:{s:-3,h:-3,say:"The man has friends in the harbour"}}]]},
{k:"t-ibis",on:{alexander:["EGY"],caesar:["EGY"]},a:[16,80],w:"notpoor",scene:"funeral",t:"A gift for Thoth",x:"At the temple you can buy an ibis wrapped in linen to be laid under the ground, where it will carry your wish to the god Thoth. There are already more of them down there than anyone could count.",o:[
 ["Buy one, and whisper your wish","",{c:-.3,j:8,say:"A priest carries it down into the dark with forty others"}],
 ["Ask whether there is really a bird inside","",{p:.5,yes:{j:4,k:2,say:"The seller laughs. Sometimes it is only feathers, he says"},no:{s:-3,say:"Nobody is amused"}}]]},
{k:"t-stars",on:{alexander:["PER"],caesar:["PTH"]},a:[15,70],w:"work:priest|scribe",scene:"record",t:"The watchers of the sky",x:"In Babylon they have written down the sky every night for hundreds of years, with the price of barley beside it. They could use another pair of eyes.",o:[
 ["Watch with them","",{k:9,h:-2,s:4,say:"You write: clouds, clouds, clouds, Jupiter"}],
 ["Ask them what will happen to you","",{j:4,say:"They look it up. \"It depends,\" they say, very seriously"}]]},
/* The crossing to Asia in 334; Aristotle at the Lyceum from 335 and his books on animals; grain shortages at Athens and the gift from Cyrene; buried ibises (some bundles hold no bird); the Babylonian astronomical diaries. */

/* ---- Caesar, 58 BCE ---- */
{k:"t-dole",on:{caesar:["ROM"]},y:[-58,-44],a:[16,80],w:"free",sx:"m",scene:"trade",t:"Free grain",x:"The tribune Clodius has made a law: every citizen in the city may fetch grain each month, and pay nothing. The line goes round the building twice.",o:[
 ["Stand in line","",{c:.9,h:-1,say:"You carry it home on your shoulder. It weighs about as much as a child, and nobody has ever given you anything so heavy"}],
 ["Say that nothing is free","",{s:1,j:-1,say:"You are right. You are also hungry"}],
 ["Buy grain from people who have too much","",{c:1.4,s:-3,say:"It is not quite allowed. Nobody has written down exactly why"}]]},
{k:"t-gangs",on:{caesar:["ROM"]},y:[-58,-53],a:[15,70],w:"free",scene:"revolt",t:"Clodius's men and Milo's men",x:"Two gangs are walking towards each other down your street, and you are in the middle with a basket of eggs. In Rome this year they settle elections with clubs.",o:[
 ["Get inside","",{j:-2,say:"You bar the door. In the morning you find a sandal, a tooth, and all your eggs"}],
 ["Shout for Clodius","",{p:.5,yes:{s:4,c:.5,say:"They cheer you, and somebody pays for the eggs"},no:{h:-14,say:"Those were Milo's men"}}],
 ["Throw the eggs","",{p:.55,up:"health",yes:{j:12,s:3,say:"You hit both sides. It is the bravest and most stupid thing you have ever done"},no:{h:-10,j:3,say:"You hit both sides, and then they both hit you"}}]]},
{k:"t-fire",on:{caesar:["ROM"]},y:[-58,-55],a:[16,80],w:"free",scene:"siege",t:"Fire on the stairs",x:"Your building is burning from the third floor up. A man in a clean toga has come with five hundred builders. They stand and watch. He will buy the house, he says, for very little, and only then will they put it out. His name is Crassus.",o:[
 ["Carry your neighbours out","",{h:-7,s:14,j:4,b:{friend:8},say:"You go up four times. The fifth time there are no more stairs"}],
 ["Save your own things","",{c:-.4,say:"You save the pan, the good blanket and somebody else's cat"}],
 ["Beg the owner to sell","",{p:.6,yes:{s:2,say:"He sells, and he cries, and the water comes at once"},no:{c:-1.5,j:-6,say:"He argues about the price until there is nothing left to argue about"}}]]},
{k:"t-pompey",on:{caesar:["ROM"]},y:[-55,-55],a:[6,85],scene:"festival",t:"Pompey opens his theatre",x:"It is the first theatre in Rome that is made of stone, and Pompey is opening it with games. On the last day they bring elephants into the ring, and the elephants lift their trunks as if they were asking for something.",o:[
 ["Cheer","",{j:3,say:"You cheer. Later you do not like to think about it"}],
 ["Shout for the elephants to be spared","",{j:-3,s:3,say:"The whole crowd is on its feet, crying and cursing Pompey. You have never seen Rome feel sorry before"}],
 ["Look at the building","",{k:3,j:4,say:"You count the arches. So this is what he did with all that gold"}]]},
{k:"t-druid",on:{caesar:["AED","ARV","SEQ","BEL","VNT","CEL"]},a:[12,17],w:"free",scene:"assembly",t:"The druids are looking for pupils",x:"It takes up to twenty years to become a druid. Everything has to be learned by heart: the stars, the gods, the laws. They could write it down, but they do not want to.",o:[
 ["Learn from them for a year","",{k:11,s:5,j:-3,say:"You learn four hundred verses. You are told that this is the beginning"}],
 ["Ask why they do not write it down","",{k:4,j:4,say:"\"Because then you would stop remembering it,\" the old one says. You remember that"}],
 ["Stay with your friends","",{j:7,b:{friend:6},say:"Twenty years! You will be old by then"}]]},
{k:"t-wine",on:{caesar:["AED","ARV","SEQ","BEL","VNT","CEL","HEL"]},a:[18,70],w:"free notpoor",scene:"trade",t:"A trader with Roman wine",x:"A trader from the south has tall jars of wine on his cart. People here love it and drink it without water. He knows that, and so does his price.",o:[
 ["Buy a jar and invite everybody","",{c:-1.2,j:12,s:6,b:{friend:7},say:"The jar is empty by midnight. You use it as a chair for the next ten years"}],
 ["Buy it to sell again further north","",{p:.6,up:"skill",yes:{c:2.2,say:"The further you go, the better they think it is"},no:{c:-1.2,j:3,say:"You taste it, only to be sure. There is not much left to sell"}}],
 ["Send him away","",{s:2,say:"Some of the old people nod. The Nervii in the north do not let it in at all, they say"}]]},
{k:"t-cat",on:{caesar:["EGY"]},y:[-58,-40],a:[15,80],w:"free",scene:"revolt",t:"A dead cat in the street",x:"A cart has run over a cat. In Alexandria that is worse than running over a man, and the driver is a foreigner. People are coming out of every door.",o:[
 ["Get the driver away","",{p:.55,up:"standing",yes:{s:5,j:6,say:"You push him through a side door and out at the back. He never learns your name"},no:{h:-13,say:"They let you go when they see that you are not him. It takes them a while to see it"}}],
 ["Mourn with the family of the cat","",{s:4,j:-2,say:"They have shaved off their eyebrows. You bring bread"}],
 ["Go home","",{j:-6,say:"You hear it from your roof. The king's officers come, and nobody listens to them"}]]},
/* Clodius's grain law of 58; the gangs of Clodius and Milo (Clodius was killed in 52); Crassus and his builders (Plutarch); the elephants of 55 (Cicero, Pliny); twenty years of learning, and the Nervii keeping wine out (Caesar); a jar of wine for a slave (Diodorus); a Roman killed over a cat, which Diodorus saw. */

/* ---- Vikings, 865 ---- */
{k:"t-west",on:{vikings:["DAN","NWY"]},a:[16,40],w:"free",sx:"m",scene:"sea",t:"Room for one more at the oars",x:"A ship is going west to join the great army in England. They have shields for the side and a sail as red as meat, and one of the rowers has broken his foot.",o:[
 ["Go with them","",{p:.62,up:"health",yes:{c:3.5,s:9,k:4,h:-4,say:"You come home a year older with silver sewn into your coat. You do not tell your mother everything"},no:{h:-22,s:4,c:.4,die:.1,say:"You come home on another ship, lying down"}}],
 ["Sell them dried fish","",{c:1.3,say:"They eat it before they are out of the fjord"}],
 ["Stay on the farm","",{c:.6,j:-1,say:"Somebody has to milk the cows. You watch the red sail for a long time"}]]},
{k:"t-thing",on:{vikings:["DAN","NWY","SVE"]},a:[18,80],w:"free",scene:"assembly",t:"The thing is meeting",x:"All the free people of the valley have come to the meeting place. Your neighbour says that the pig in your yard is his pig. He has brought witnesses. So should you have done.",o:[
 ["Speak for yourself","",{p:.55,up:"standing",yes:{c:.6,s:7,say:"They rattle their weapons, which means yes. It is your pig"},no:{c:-.8,s:-2,say:"It is his pig. You were fond of it"}}],
 ["Offer him half of the pig","",{c:-.2,s:5,b:{rival:6},say:"You eat it together. It is a very good pig, whoever it belonged to"}],
 ["Settle it with your fists","",{p:.5,up:"health",yes:{s:3,h:-4,say:"You win the fight and pay a fine that is worth two pigs"},no:{h:-12,s:-3,say:"You lose the fight, the pig and a tooth"}}]]},
{k:"t-iceland",on:{vikings:["NWY"]},y:[872,900],a:[18,45],w:"free",scene:"sea",t:"An empty land in the west",x:"People say that there is a great island far out in the sea, with grass, fish and birch woods, and nobody to tell you what to do. Whole families are loading their sheep into ships.",o:[
 ["Buy a place for your family","It costs three months of food.",{need:3,c:-3,p:.75,yes:{j:18,s:8,do:"t-iceland",say:"You see smoke rising from the ground and think that it is on fire. Then you see the grass. You stay for three summers, and sell your land well before you come home"},no:{h:-12,j:-5,say:"A storm turns the ship back. The sheep are the only ones who are pleased"}}],
 ["Let the others go first","",{j:-1,say:"A few of them come back. Most of them do not, and send word that you should come"}]]},
{k:"t-tafl",mo:[11,0,1],on:{vikings:["DAN","NWY","SVE","DUB","ORK"]},a:[10,85],scene:"peace",t:"The king in the middle",x:"The snow is up to the window. Your {friendword} has put the board on the table: a king in the middle with a few men, and twice as many all round who want to catch him.",o:[
 ["Play the king","",{p:.5,up:"skill",yes:{j:8,k:2,say:"The king runs through the smallest gap, and you are unbearable for the whole evening"},no:{j:2,k:3,b:{friend:4},say:"The king is caught. \"Again,\" you say"}}],
 ["Play the attackers, and bet a cloak","",{p:.5,up:"skill",yes:{c:.7,j:6,say:"It is a very warm cloak"},no:{c:-.7,j:-3,say:"It is a very cold walk home"}}]]},
{k:"t-monks",on:{vikings:["NHU","MCI","EAG","WES","EIR","FRW","SCT"]},a:[12,80],scene:"war",t:"The monks are digging",x:"There are sails on the river, or somebody has said that there are. At the monastery they are burying the silver cups in the garden. A young monk is standing there with a book as big as a door and does not know where to put it.",o:[
 ["Hide the book in your house","",{s:8,j:4,h:-1,say:"It lies under your bed for a year, and you sleep above four hundred painted animals"}],
 ["Remember where they are digging","",{p:.5,yes:{c:3,j:-9,say:"The monks never come back for it. You do"},no:{s:-12,say:"The monks come back sooner than you thought"}}],
 ["Take your family into the woods","",{h:-2,j:2,say:"You sleep under wet leaves for nine nights. Nobody comes. This time"}]]},
{k:"t-money",on:{vikings:["WES","MCI","EAG","NHU"]},y:[865,880],a:[18,80],w:"free",scene:"trade",t:"Silver to make them go away",x:"The kingdom is buying peace from the Danes, and every house has to give something. Your neighbour says that it is cheaper than burning. The old woman opposite says that they will be back for more.",o:[
 ["Pay your share","",{c:-1,s:3,say:"They weigh it without looking at you"}],
 ["Bury your silver and say that you have none","",{p:.6,yes:{c:.2,j:-3,say:"You put a stone over it. Now you have to remember which stone"},no:{c:-1.6,s:-4,say:"They have seen a lot of people who have none"}}],
 ["Say in public that you should fight","",{p:.5,up:"standing",yes:{s:9,say:"There is a long silence, and then other people say it too"},no:{s:-3,say:"\"With what?\" somebody asks"}}]]},
{k:"t-races",on:{vikings:["BYZ"]},a:[10,75],w:"free",scene:"festival",t:"Blue or green",x:"It is race day in Constantinople. Four horses, seven rounds and as many people as a whole city anywhere else, and half of them would hit the other half over a colour.",o:[
 ["Shout for the Blues","",{p:.5,yes:{j:10,say:"Blue wins by a nose, and strangers kiss you"},no:{j:-3,say:"Green. It is always Green when it matters"}}],
 ["Shout for the Greens","",{p:.5,yes:{j:10,say:"Green wins by a wheel, and strangers kiss you"},no:{j:-3,say:"Blue. They must have done something to the horses"}}],
 ["Sell cushions","",{c:.8,say:"The seats are made of marble. You are the cleverest person in the building"}]]},
{k:"t-exam",on:{vikings:["TNG"],samurai:["MNG"]},a:[18,60],w:"free",sx:"m",scene:"record",t:"The examination",x:"Almost any man who passes may serve the emperor. You have learned the old books by heart since you were small. Now you sit there with your brush, your ink and a cold dumpling, and cannot remember your own name.",o:[
 ["Write what the old books say","",{p:.3,up:"skill",yes:{s:26,c:2,k:6,do:"t-scribe",say:"Your name is on the list. It hangs on a wall, and your father reads it aloud eleven times"},no:{j:-8,k:4,say:"Your name is not on the list. There are men of seventy here who are trying again"}}],
 ["Write what you really think","",{p:.12,up:"skill",yes:{s:34,c:2,k:6,do:"t-scribe",say:"One examiner fights for you against all the others, and wins"},no:{j:-4,k:5,s:2,say:"You fail, and are strangely proud of it. Copies are passed around"}}],
 ["Look at your neighbour's paper","",{p:.3,yes:{s:8,j:-6,say:"You do well enough to be a teacher in a small place. You know why"},no:{s:-18,j:-12,say:"They take you out in front of everyone"}}]]},
{k:"t-paper",on:{vikings:["ABB"]},a:[15,75],w:"free",scene:"trade",t:"The street of the booksellers",x:"In this city there is a whole street where they sell nothing but paper and books: stars, medicine, poems, and how to win at chess. One seller lets people read all night for a small coin.",o:[
 ["Read all night","",{k:9,c:-.1,h:-1,say:"In the morning you know how far away the moon is, according to a Greek"}],
 ["Copy a book, and sell the copy","",{p:.7,up:"skill",yes:{c:1.3,k:3,say:"You make four mistakes. In a hundred years scholars will argue about them"},no:{k:3,j:-3,say:"You knock over the ink on the last page"}}],
 ["Buy the one about chess","",{c:-.4,j:6,b:{friend:4},say:"You lose just as often, but now you know the name of how you lost"}]]},
/* The army of 865 and later crews; the thing; Iceland settled from the 870s; tafl boards; hidden treasure and books; Kent's promised money of 865 and later payments; chariot racing in Constantinople; the state examinations of Tang and Ming; the booksellers of Abbasid cities. */

/* ---- Samurai, 1560 ---- */
{k:"t-gun",on:{samurai:"japan"},a:[17,50],w:"work:soldier|hunter|noble",scene:"muster",t:"The iron pipe",x:"It came from the Portuguese less than twenty years ago, and now smiths here make it too. It is slow, it stinks, and it does not work in the rain. It can also kill a great swordsman at fifty paces.",o:[
 ["Learn to shoot","",{k:9,s:3,say:"Powder, ball, ramrod, match, breathe. The first time, you close your eyes. By the hundredth time you do not"}],
 ["Say that it is not a weapon for people of honour","",{s:4,k:-1,say:"The old ones agree with you. The young ones are looking at the hole in the armour"}],
 ["Ask how it is made","",{k:5,c:-.2,say:"The hardest part is the screw at the end, says the smith. For that they gave the Portuguese something very dear"}]]},
{k:"t-tea",on:{samurai:"japan"},a:[18,85],w:"free",scene:"peace",t:"A small room and a bowl of tea",x:"The door is so low that everyone has to bow to come in. There is one flower. Your host hands you a bowl that looks as if a child had made it, and it is worth more than a horse.",o:[
 ["Say nothing, and drink","",{j:9,s:4,say:"For as long as the water boils there is no war anywhere"}],
 ["Praise the bowl","",{p:.6,up:"standing",yes:{s:7,say:"You find the right word. Your host turns the bowl a little, so that you can see the crack"},no:{s:-3,say:"It was the wrong bowl to praise. The good one was behind you"}}],
 ["Drop the bowl","",{p:.35,yes:{s:10,j:6,say:"There is a silence. \"Now it is really beautiful,\" says your host, and has it mended with lacquer"},no:{s:-9,c:-1.5,j:-6,say:"There is a silence. It does not end"}}]]},
{k:"t-tax",mo:[7,8,9],on:{samurai:"japan"},a:[18,80],w:"work:farmer|fisher|servant",scene:"harvest",t:"The lord's men are measuring the fields",x:"They walk along your rice field with a rope and write down how much it can give. They have not seen the small field behind the trees.",o:[
 ["Show them the small field","",{c:-.6,s:4,say:"They write it down. The one with the brush looks surprised"}],
 ["Say nothing","",{p:.65,yes:{c:1.2,j:-1,say:"They walk past the trees. The whole village breathes again"},no:{c:-1.6,s:-5,h:-4,say:"A bird flies up from behind the trees, and they go to look"}}],
 ["Give them a very good lunch","",{c:-.4,p:.7,yes:{c:.9,j:5,say:"In the afternoon the rope seems to be a little longer than before"},no:{say:"They eat everything and measure every last corner"}}]]},
{k:"t-funai",on:{samurai:["OTO"]},y:[1560,1583],a:[14,80],w:"",scene:"funeral",t:"The strangers' hospital",x:"In Funai the foreign priests have a house where they take in the sick, even those whom nobody wants to touch. One of them, a Portuguese called Almeida, cuts people open to make them well.",o:[
 ["Help there for a month","",{k:6,s:4,h:-3,j:6,say:"You wash wounds that you did not want to look at. After a week you see the people and not the wounds"}],
 ["Let him look at your bad tooth","",{p:.75,yes:{h:8,say:"It is over before you have finished screaming"},no:{h:-5,say:"It is the wrong tooth"}}],
 ["Keep away from the strangers","",{s:1,say:"They eat cows, people say. You cross the road"}]]},
{k:"t-gion",mo:[5,6,7],on:{samurai:["KYO"]},a:[6,85],scene:"festival",t:"The great floats of Gion",x:"It is the hottest week of summer, and Kyoto is pulling its festival towers through the streets again, as high as houses and full of boys with drums. After the long war people here built them up again themselves.",o:[
 ["Pull with your street","",{h:-2,j:12,s:4,b:{friend:5},say:"At the corner the whole tower groans and leans, and four hundred people hold their breath"}],
 ["Sell cold noodles","",{c:.9,j:3,say:"By noon you have sold everything, including your own lunch"}],
 ["Sit on a roof and watch","",{p:.85,yes:{j:9,say:"From up here it looks as if the houses were walking"},no:{h:-9,j:3,say:"It is somebody else's roof, and it is an old one"}}]]},
{k:"t-coffee",on:{samurai:["OTT"]},a:[18,85],w:"free",sx:"m",scene:"assembly",t:"A black drink that keeps you awake",x:"Two men from Syria opened the first houses for it in Istanbul a few years ago. People sit there half the night over a cup, play chess, read poems aloud and say things about the government.",o:[
 ["Stay until morning","",{j:10,k:2,b:{friend:5},say:"You make three friends and one enemy, and do not sleep for two days"}],
 ["Read them a poem of your own","",{p:.5,up:"skill",yes:{s:7,j:8,say:"Someone writes it down. Someone else pays for your cup"},no:{j:-4,say:"They go back to their chess"}}],
 ["Open one yourself","It costs three months of food.",{need:3,c:-3,p:.65,up:"standing",yes:{s:8,do:"t-inn",say:"By spring there is a line outside. The preachers hate it, and send their students to see whether it is as bad as they hoped"},no:{j:-6,say:"You burn the beans. All of them"}}]]},
{k:"t-pirates",on:{samurai:["MNG"]},y:[1560,1567],a:[15,75],w:"free",scene:"war",t:"Pirates on the coast",x:"They call them dwarf pirates from Japan, but half of them speak your own language. Trade with the sea is forbidden, and so the traders have become robbers. Tonight there are lights on the water.",o:[
 ["Go to the wall with a pole","",{p:.68,up:"health",yes:{s:9,h:-3,say:"They look at the wall, and at you, and row on to the next village"},no:{h:-17,s:6,die:.08,say:"There are more of them than there were lights"}}],
 ["Sell them rice in the dark","",{p:.6,yes:{c:2.8,j:-3,say:"They pay in silver, and are very polite"},no:{s:-14,c:-1,say:"Somebody has seen your lamp"}}],
 ["Take your family inland","",{c:-.5,j:2,say:"When you come back, your door is gone, but everything behind it is still there"}]]},
{k:"t-prayer",on:{samurai:["ENG"]},y:[1560,1575],a:[14,85],w:"free",scene:"assembly",t:"The church has been painted white",x:"When you were younger, the saints looked down from every wall. Then they were painted over, then they came back, and now they are gone again. The new queen wants everyone at the new service on Sunday, or there is a fine.",o:[
 ["Go, and sing","",{s:2,j:1,say:"The words are in English. For the first time you understand all of it, and are not sure that you wanted to"}],
 ["Stay at home and pay","",{c:-.4,j:3,say:"Twelve pence. You light a candle behind a closed shutter"}],
 ["Hide the old statue in your barn","",{p:.7,yes:{j:7,s:1,b:{mother:6,father:4},say:"She stands behind the hay with a chicken on her head. You feel that she does not mind"},no:{s:-6,c:-1.2,say:"Somebody has told them about the barn"}}]]},
{k:"t-indies",on:{samurai:["SPA"]},a:[17,45],w:"free",sx:"m",scene:"sea",t:"The fleet for the Indies",x:"In Seville the ships are being loaded for the other side of the world. Every man at the harbour has a cousin who became rich there. Nobody has a cousin who came back.",o:[
 ["Go for a few years","",{p:.42,up:"health",yes:{c:6,s:9,k:5,h:-9,say:"You come back brown, thin and rich, and wake up at night from things that you did not stop"},no:{h:-24,c:-.6,die:.16,say:"The fever finds you before the gold does"}}],
 ["Work on the docks","",{c:1,h:-1,say:"You carry wine and nails out, and silver in. You are allowed to touch it with both hands"}],
 ["Listen to the priest who speaks against it","",{k:4,j:-2,s:1,say:"He tells you what is done to the people over there. After that you cannot look at the silver in the same way"}]]}
/* Guns from 1543, soon made in Japan; the tea of the Sakai and Kyoto masters; land surveys; Almeida's hospital at Funai from 1557; the Gion festival brought back by the townspeople in 1500; the coffee houses of Hakam and Shams, about 1555; the pirates of the 1550s and 1560s and the trade ban lifted in 1567; the English prayer book of 1559 with its twelvepence fine; the Indies fleet of Seville and the followers of Las Casas. */
);
/* Which of these belong here and now. They come first while they are new, and only once in a life. */
const WFLifeTimesFits=wfLifeFits;wfLifeFits=function(L,c,now,N){if(c.on){const O=c.on[WFScenarioKey],y=gameState.date.year;if(!O)return null;if(O==="japan"?!(wfWorldEntry(L.land)?wfWorldEntry(L.land).region==="japan":!!WF_ANCIENT.polities[L.land]):O!=="*"&&!O.includes(L.land))return null;if(c.y&&(y<c.y[0]||y>c.y[1])||c.mo&&!c.mo.includes(gameState.date.month)||c.sx&&c.sx!==L.sex||L.levy||now.siege)return null;
  if(c.olym&&(((-y)%4+4)%4!==0||![5,6,7].includes(gameState.date.month)))return null}
 const x=WFLifeTimesFits(L,c,now,N);if(x&&c.on)x.friendword=wfLifeOne(L,"sibling")?wfLifeOne(L,"sibling").rel:"neighbour";return x};
const WFLifeTimesStep=wfLifeStep;wfLifeStep=function(L,d,x={}){if(d==="t-soldier"){wfLifeStartWork(L,"soldier");return}if(d==="t-scribe"){wfLifeStartWork(L,"scribe","official");L.rank=1;L.floor=1;return}if(d==="t-inn"){wfLifeStartWork(L,"trader","keeper of a coffee house");L.rank=1;L.floor=1;return}if(d==="t-iceland"){L.c+=5;return}return WFLifeTimesStep(L,d,x)};
