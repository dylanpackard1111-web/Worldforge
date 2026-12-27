/* G232: the cards of Live a Life. The people and small events are invented; wars, rulers, hunger and plague come from the game's world.
   k key; a [youngest, oldest age]; w what must be true (see wfLifeFits); scene the picture; t title; x text; o answers [label, small print, result].
   A result is either plain effects or {p chance, up what helps, yes, no}. Effects: c savings (months of food), h health, s standing, k skill, j spirits, b {who: closeness},
   die (chance of dying), do (a step the engine takes), say (what happened). Names in {braces} are filled in from the life. */
const WF_LIFE_CARDS=[
/* ---- childhood ---- */
{k:"lost",a:[4,7],scene:"trade",t:"Lost in the crowd",x:"There are people everywhere today. You let go of your mother's hand to look at something, and now you cannot see her.",o:[
 ["Stay where you are and shout","",{j:2,b:{mother:4},say:"She hears you and pushes through the crowd. She holds your hand so tight that it hurts"}],
 ["Go and look for her","",{p:.55,yes:{j:4,k:1,say:"You find her yourself. You feel ten feet tall"},no:{j:-5,h:-2,say:"You walk the wrong way. A stranger brings you home after dark, cold and crying"}}],
 ["Follow the music instead","",{j:6,b:{mother:-4},say:"You watch the dancers until your father finds you. It is the best day you can remember, and the worst scolding"}]]},
{k:"fever",a:[3,9],w:"",scene:"hunger",t:"You burn with fever",x:"You have not eaten for two days. Your mother sits beside you and wets your lips. The old people say these fevers take one child in every few.",o:[
 ["Fight it","",{p:.8,up:"health",yes:{h:4,b:{mother:6},say:"On the fourth morning you ask for food, and your mother cries"},no:{h:-14,say:"You live, but you are thin and slow for a long time after"}}],
 ["Ask for a story","",{h:-4,j:5,b:{mother:8},say:"Your mother tells you every story she knows. You get better slowly, and you never forget them"}]]},
{k:"chore",a:[6,11],w:"free",scene:"harvest",t:"The first real work",x:"Your father says you are old enough to help. He shows you how once, and then he walks away.",o:[
 ["Copy exactly what he did","",{k:5,b:{father:6},say:"Your hands hurt, but the work is right. He nods, which he does not often do"}],
 ["Try to find a faster way","",{p:.4,yes:{k:7,j:3,b:{father:4},say:"It works. He looks at it for a long time and then does it your way too"},no:{k:3,c:-.3,b:{father:-4},say:"You ruin a day's work. He makes you do it all again, and you learn why it is done his way"}}],
 ["Slip away and play","",{j:6,b:{father:-6},say:"You spend the day in the sun. He says nothing at supper, and that is worse than shouting"}]]},
{k:"bully",a:[7,13],scene:"battle",t:"The older boy again",x:"The biggest of the older boys has pushed your friend {friend} into the mud. He looks at you to see what you will do.",o:[
 ["Hit him","He is much bigger.",{p:.4,up:"health",yes:{s:5,j:6,b:{friend:12},say:"You hit him once and he sits down in the mud. Nobody pushes your friend again"},no:{h:-7,s:3,b:{friend:12},say:"He knocks you down twice. But you got up twice, and everyone saw it"}}],
 ["Talk him out of it","",{p:.55,yes:{s:4,k:2,b:{friend:8},say:"You make him laugh, and the moment passes"},no:{j:-4,b:{friend:3},say:"He laughs at you, not with you. Your friend is grateful all the same"}}],
 ["Walk away","",{j:-5,b:{friend:-15},say:"You keep walking. You hear your friend call your name"}]]},
{k:"elder",a:[7,14],scene:"record",t:"The old one with the stories",x:"The oldest person you know remembers things that happened before your grandparents were born. They have noticed that you listen.",o:[
 ["Come back every evening","",{k:4,j:4,s:1,say:"You learn old songs, old quarrels and the names of the dead. Some of it will be useful one day"}],
 ["Ask how to become important","",{s:3,say:"\"Keep your word and be seen keeping it,\" the old one says. You think about that for days"}],
 ["You would rather be outside","",{h:3,j:3,say:"You run until dark. The old one dies that winter, and you wish you had asked more"}]]},
{k:"animal",a:[5,12],scene:"harvest",t:"A hurt animal",x:"You find a young animal with a hurt leg. Your father says it will not live, and that there is no food to spare.",o:[
 ["Hide it and feed it from your own plate","",{p:.6,yes:{j:9,h:-1,say:"It lives. It follows you everywhere, and even your father pretends he always wanted it"},no:{j:-6,k:2,say:"It dies on the fifth night. You bury it yourself"}}],
 ["Do as your father says","",{j:-4,b:{father:4},say:"You leave it where it was. You do not go back to look"}]]},
{k:"river",a:[8,14],scene:"sea",t:"A dare",x:"The others dare you to swim across. The water is brown and faster than it looks.",o:[
 ["Swim","",{p:.72,up:"health",yes:{s:4,j:6,h:2,say:"You reach the other side and lie on the bank laughing. They will talk about it all summer"},no:{h:-12,j:-3,die:.03,say:"The water takes you under. Someone's father pulls you out by the hair"}}],
 ["Say it is a stupid idea","",{s:-1,k:1,say:"They call you a coward. Then the smallest one says you are right, and nobody swims"}]]},
{k:"newborn",a:[4,12],w:"free",scene:"festival",t:"A new baby in the house",x:"Your mother has had another child. The house is louder, and nobody has time for you.",o:[
 ["Help look after the baby","",{do:"sibling",b:{mother:8},say:"You learn to hold a baby, and to do things before you are asked"}],
 ["Complain","",{do:"sibling",j:-3,b:{mother:-3},say:"Your father says that you were louder"}]]},
/* ---- growing up ---- */
{k:"firstpay",a:[15,20],w:"working",scene:"trade",t:"Something of your own",x:"For the first time you have a little more than you need, and nobody has told you what to do with it.",o:[
 ["Give it to your parents","",{c:-.5,s:2,b:{mother:8,father:8},say:"They try to refuse it. Then they take it, and your mother turns away so that you do not see her face"}],
 ["Save it","",{c:.7,say:"You hide it where only you know. You check it more often than you need to"}],
 ["Spend it on one good day","",{c:-.6,j:9,b:{friend:6},say:"You and {friend} eat too much and sing on the way home"}]]},
{k:"friendleaves",a:[15,30],w:"friend",scene:"envoys",t:"{friend} is leaving",x:"{friend} is going away to look for a better life and wants you to come too.",o:[
 ["Help them pack, and stay","",{j:-3,b:{friend:6},say:"You walk with them as far as the last houses. They look back once"}],
 ["Ask them to stay","",{p:.45,up:"bond:friend",yes:{j:6,b:{friend:8},say:"They unpack. Neither of you speaks about it again"},no:{j:-6,do:"friendgone",say:"They leave in the night, so as not to say goodbye"}}],
 ["Go with them","You leave your home for {N}.",{do:"movenear",j:5,b:{friend:14},say:"You are gone before the sun is up"}]]},
{k:"insult",a:[15,60],scene:"assembly",t:"An insult in front of everyone",x:"{rival} has called you a liar with half the neighbours listening. It is very quiet.",o:[
 ["Answer with words","",{p:.55,up:"standing",yes:{s:5,b:{rival:-8},say:"You answer slowly and well. People laugh, and not at you"},no:{s:-4,j:-4,say:"You cannot find the words. You find them that night in bed, when it is too late"}}],
 ["Fight","You could be hurt.",{p:.5,up:"health",yes:{s:3,h:-3,b:{rival:-14},say:"You win. It does not feel as good as you thought it would"},no:{h:-9,s:-2,b:{rival:-10},say:"You lose two teeth and most of the argument"}}],
 ["Let it pass","",{s:-2,j:-2,k:1,say:"You go home. The next day two people tell you that you did the right thing"}]]},
{k:"master",a:[15,45],w:"working",scene:"build",t:"Someone better than you",x:"{master} does your work better than anyone you have ever seen, and is looking for someone to teach. The hours would be long.",o:[
 ["Learn from them","You earn less for a while.",{c:-1.2,k:12,j:-2,b:{master:14},say:"They say nothing kind for a month. Then one morning they hand you their own tools"}],
 ["Watch from a distance and copy","",{k:4,say:"You learn some of the tricks, but not the reasons"}],
 ["You are good enough","",{j:2,say:"You are proud, and perhaps you are right"}]]},
{k:"cheat",a:[16,65],w:"working settled",scene:"trade",t:"Easy gain",x:"You could cheat a customer today, and they would never know. The gain would feed you for a month.",o:[
 ["Do it","If you are caught, people will remember.",{p:.65,yes:{c:1.6,j:-2,say:"Nobody notices. You notice"},no:{s:-9,c:-.5,say:"You are caught. You give it all back and more, and people count twice when they deal with you now"}}],
 ["Deal honestly","",{s:3,say:"They come back the next month and bring their neighbour"}]]},
{k:"loan",a:[18,65],w:"friend rich",scene:"assembly",t:"{friend} needs help",x:"{friend} stands in your doorway and cannot look at you. They have nothing left and ask you to lend them two months of food.",o:[
 ["Give it, and never speak of it","",{c:-2,s:2,j:4,b:{friend:18},say:"They try to thank you and cannot. They will not forget it"}],
 ["Lend it, and agree a day to pay it back","",{c:-2,do:"lend",b:{friend:6},say:"You shake hands on it"}],
 ["Say no","",{j:-4,b:{friend:-20},say:"They nod and say they understand. They do not come by any more"}]]},
{k:"feast",a:[15,80],scene:"festival",t:"The great feast",x:"The whole place has stopped work for the feast. There is music, and more food than anyone has seen since last year.",o:[
 ["Eat, drink and dance","",{j:10,h:-2,c:-.3,b:{friend:4,spouse:4},say:"You dance badly and are happy"}],
 ["Help to run it","",{s:5,j:2,say:"You carry, pour and tidy until morning. The people who matter saw you doing it"}],
 ["Pray while it is quiet elsewhere","",{j:5,s:1,say:"The holy place is empty. For a little while you feel that someone is listening"}]]},
{k:"courting",a:[18,45],w:"single",scene:"festival",t:"Someone new",x:"You have seen {match} three times now. The third time, they came over and talked to you for no reason at all.",o:[
 ["Find a reason to meet again","",{do:"court",j:8,say:"You talk until it is dark. You remember all of it"}],
 ["Ask their family for the marriage","Families often decided these things.",{p:.5,up:"standing",yes:{do:"marrymatch",c:-1,j:9,say:"The two families talk for three evenings and agree. You are married before the season ends"},no:{j:-7,s:-1,say:"Their family has someone better in mind, and they say so"}}],
 ["Keep to yourself","",{j:-2,say:"You smile and walk on"}]]},
{k:"dream",a:[16,70],scene:"funeral",t:"A dream you cannot shake",x:"You dreamed of someone who died long ago. They were trying to tell you something, and you woke before they finished.",o:[
 ["Ask someone who reads dreams","",{c:-.3,j:4,say:"They say it means a journey, or a child, or money. You feel better all the same"}],
 ["Make an offering for the dead","",{c:-.2,j:5,s:1,say:"You say their name aloud. The dream does not come back"}],
 ["Forget it","",{j:-1,say:"You do not quite forget it"}]]},
{k:"stranger",a:[16,75],w:"settled",scene:"envoys",t:"A stranger at the door",x:"A traveller from {N} asks to sleep under your roof for one night. Their shoes are worn through.",o:[
 ["Let them in and feed them","",{c:-.2,j:4,k:2,say:"They tell you about roads and cities you will never see. In the morning they are gone, and the floor is swept"}],
 ["Let them in, and hide what you own","",{p:.85,yes:{j:1,say:"They notice. They thank you anyway"},no:{c:-1,j:-4,say:"You did not hide it well enough"}}],
 ["Send them on","",{j:-2,say:"You hear them knock at the next house"}]]},
{k:"theft",a:[16,75],w:"notpoor settled",scene:"revolt",t:"You have been robbed",x:"Someone has been in your house. Part of your savings is gone. {rival} was seen nearby.",o:[
 ["Accuse {rival} in public","",{p:.45,up:"standing",yes:{c:.4,s:4,b:{rival:-20},say:"The things are found under their floor. You get most of it back"},no:{c:-1.2,s:-5,b:{rival:-20},say:"Nothing is found. Now you are the one people whisper about"}}],
 ["Ask around quietly","",{p:.5,yes:{c:-.3,k:1,say:"A child saw everything. You get most of it back without a word being said"},no:{c:-1.2,say:"Nobody saw anything. They never do"}}],
 ["Accept the loss","",{c:-1.2,j:-3,say:"You mend the door and start again"}]]},
{k:"sickself",a:[20,80],scene:"hunger",t:"You fall ill",x:"It started as a cough. Now you cannot stand without holding the wall.",o:[
 ["Rest until it passes","You earn nothing meanwhile.",{p:.82,up:"health",yes:{c:-1,h:-2,say:"It takes three weeks. You are weak, but you are up"},no:{c:-1.5,h:-15,die:.05,say:"It settles in your chest and stays for months"}}],
 ["Pay the healer","",{p:.88,up:"health",yes:{c:-1.4,h:3,say:"Bitter drinks, clean water and sleep. Something in it worked"},no:{c:-1.4,h:-10,die:.04,say:"The healer does everything they know. It is not enough to do much"}}],
 ["Keep working","",{p:.5,up:"health",yes:{h:-5,s:1,say:"You sweat it out on your feet"},no:{h:-20,die:.07,say:"You fall down in the middle of the day"}}]]},
{k:"accident",a:[16,70],w:"working",scene:"build",t:"An accident at work",x:"It happens very quickly. There is blood, and people are shouting your name.",o:[
 ["Bind it and rest","",{c:-.8,h:-6,say:"It heals crooked, but it heals"}],
 ["Bind it and go on","",{p:.55,yes:{h:-7,s:3,say:"People tell the story for years, and each time there is more blood"},no:{h:-18,j:-3,die:.03,say:"The wound goes bad. You are in bed until the season turns"}}]]},
{k:"song",a:[15,80],scene:"festival",t:"A song about you",x:"Children are singing a song in the street. It takes you a moment to understand that it is about you, and that it is not kind.",o:[
 ["Laugh and sing along","",{s:4,j:4,say:"By the evening it is the most popular song in the street, and you are too"}],
 ["Find out who made it","",{p:.5,yes:{b:{rival:-6},s:1,say:"It was {rival}. Of course it was {rival}"},no:{s:-2,j:-2,say:"The more you ask, the louder they sing"}}]]},
{k:"house",a:[20,60],w:"rich settled",scene:"build",t:"A better house",x:"A good house nearby is empty. It has a dry floor and room for a family. It would take four months of your savings.",o:[
 ["Take it","",{c:-4,j:8,h:4,s:5,do:"house",say:"The first night you lie awake listening to how quiet it is"}],
 ["Wait until you have more","",{j:-1,say:"Another family moves in before the month is out"}]]},
{k:"dispute",a:[25,80],w:"standing",scene:"assembly",t:"They ask you to judge",x:"Two families cannot agree about a wall, a goat and something that was said ten years ago. They have both agreed to accept what you decide.",o:[
 ["Split everything down the middle","",{s:4,say:"Nobody is happy, and nobody is angry. People call that wisdom"}],
 ["Decide for the poorer family","",{p:.6,yes:{s:6,j:3,say:"The richer family grumbles. Everyone else remembers"},no:{s:-3,say:"The richer family has long arms and a long memory"}}],
 ["Refuse","",{s:-3,say:"You say that you are nobody's judge. They had hoped for more from you"}]]},
{k:"youngfool",a:[30,80],w:"working",scene:"build",t:"Someone wants to learn from you",x:"A clumsy, eager youngster called {pupil} wants you to teach them everything you know.",o:[
 ["Take them on","",{c:-.4,s:4,j:5,do:"pupil",say:"They break things. They ask why, all day long. After a year you would not be without them"}],
 ["Send them to someone else","",{say:"They thank you politely. You see them later, learning from {rival}"}]]},
{k:"oldwound",a:[45,90],scene:"funeral",t:"Your body complains",x:"Your knees tell you when it will rain. You used to carry twice this much.",o:[
 ["Slow down","You will earn a little less.",{c:-.6,h:6,say:"You sit more. You find you like watching people work"}],
 ["Work as you always have","",{h:-6,c:.6,s:1,say:"You keep up with the young ones, and pay for it at night"}],
 ["Teach instead of doing","",{s:4,j:3,h:2,say:"It turns out that you know a great deal"}]]},
{k:"remember",a:[55,99],scene:"record",t:"They want to hear about the old days",x:"The children ask you to tell them about the old days. You realise that they mean your days.",o:[
 ["Tell it as it was","",{j:6,s:3,say:"They go quiet at the right places"}],
 ["Make it a better story","",{j:8,s:2,say:"There were never that many enemies. But nobody left who was there will say so"}]]},
{k:"peacewith",a:[40,99],w:"rival",scene:"peace",t:"{rival} comes to see you",x:"{rival} is standing outside, older than you remember. \"We have been fools long enough,\" they say.",o:[
 ["Let them in","",{j:9,s:2,do:"rivalfriend",say:"You talk until morning. Neither of you can remember how it began"}],
 ["Shut the door","",{j:-5,b:{rival:-5},say:"You stand behind the door for a long time. So do they"}]]},
/* ---- family ---- */
{k:"spousefight",a:[18,80],w:"married",scene:"assembly",t:"A hard word at home",x:"You and {spouse} have not spoken since yesterday. It began with something small.",o:[
 ["Say you were wrong","",{b:{spouse:10},j:3,say:"{spouse} says it was their fault too. It was not, but it is kind of them to say so"}],
 ["Wait for {spouse} to speak first","",{b:{spouse:-7},j:-4,say:"It takes nine days. You are both good at this"}],
 ["Bring home something nice","",{c:-.4,b:{spouse:7},j:3,say:"{spouse} tries to stay angry and cannot"}]]},
{k:"childsick",a:[18,60],w:"smallchild",scene:"hunger",t:"{child} is ill",x:"{child} is hot and will not eat. {spouse2} has been awake for two nights.",o:[
 ["Pay for the best healer there is","",{c:-1.6,p:.9,yes:{j:6,b:{child:8},say:"On the third day {child} asks for something sweet"},no:{do:"childdies",j:-22,say:"The healer comes every day. It is not enough. {child} dies before the week is out"}}],
 ["Sit with {child} and pray","",{p:.8,yes:{j:5,b:{child:12},say:"The fever breaks in the night. You were both asleep when it happened"},no:{do:"childdies",j:-22,say:"{child} dies in your arms just before morning"}}]]},
{k:"childask",a:[22,70],w:"child",scene:"record",t:"{child} asks you a question",x:"{child} looks up at you and asks, \"What is the most important thing?\"",o:[
 ["\"Look after your own.\"","",{b:{child:7},do:"value:family",say:"{child} thinks about it and then holds your hand"}],
 ["\"Be good at something.\"","",{b:{child:4},do:"value:skill",say:"The next day you find {child} copying everything you do"}],
 ["\"Never let them see that you are afraid.\"","",{b:{child:4},s:1,do:"value:brave",say:"{child} nods, very seriously, and looks a little afraid"}]]},
{k:"childwork",a:[28,80],w:"growingchild",scene:"build",t:"What will {child} become?",x:"{child} is growing up fast. It is time to decide what they will learn.",o:[
 ["Teach {child} your own work","",{b:{child:6},do:"teachchild",say:"{child} has your hands. You had not noticed before"}],
 ["Let {child} choose","",{b:{child:12},j:3,do:"childchoose",say:"It is not what you would have picked. {child} is happier than you have ever seen them"}],
 ["Ask someone important to take {child} in","It needs standing.",{p:.4,up:"standing",yes:{s:5,do:"childrise",say:"They agree. {child} leaves with clean clothes and a serious face"},no:{s:-1,b:{child:-3},say:"They are polite about it. {child} pretends not to have heard"}}]]},
{k:"childtrouble",a:[32,85],w:"teenchild",scene:"revolt",t:"{child} is in trouble",x:"{child} broke something, or hit someone, or both. An angry neighbour wants to know what you are going to do about it.",o:[
 ["Pay for it, and speak to {child} later","",{c:-.8,b:{child:5},s:1,say:"You speak quietly. That worries {child} more than shouting would"}],
 ["Make {child} work it off","",{b:{child:-3},s:3,say:"It takes a whole season. In the end the neighbour is sorry to see {child} go"}],
 ["Defend {child}","",{b:{child:10},s:-3,say:"{child} never forgets that you stood in the doorway"}]]},
{k:"parentold",a:[25,65],w:"oldparent",scene:"funeral",t:"{parent} cannot manage alone",x:"{parent} left the fire burning again and forgot your name for a moment. Someone has to look after them.",o:[
 ["Take {parent} into your home","",{c:-.8,b:{parent:14},s:3,j:2,do:"carehome",say:"{parent} tells you the same three stories every evening. You will miss them one day"}],
 ["Send food and visit often","",{c:-.4,b:{parent:3},say:"You go as often as you can. It never feels often enough"}],
 ["Say that you cannot","",{b:{parent:-15},s:-4,j:-4,say:"{parent} says that they understand"}]]},
{k:"inherit",a:[20,70],w:"sibling",scene:"record",t:"A quarrel with {sibling}",x:"{sibling} says that you were always the favourite, and that you took more than your share.",o:[
 ["Give {sibling} something","",{c:-1,b:{sibling:14},say:"{sibling} takes it, and then stays for supper"}],
 ["Tell {sibling} the truth, all of it","",{p:.5,yes:{b:{sibling:12},j:4,say:"You both shout. Then you both laugh. Then you both cry a little"},no:{b:{sibling:-16},j:-4,say:"Some of it should not have been said"}}],
 ["Walk away","",{b:{sibling:-8},say:"You do not speak for a year"}]]},
{k:"matchmaker",a:[18,40],w:"single",scene:"envoys",t:"Your family has found someone",x:"Your family has spoken to another family about {match}. They seem kind, and they have good teeth. Everyone is waiting for your answer.",o:[
 ["Agree","",{do:"marrymatch",j:4,s:2,c:-.6,say:"You hardly know each other on the day. That will change"}],
 ["Ask for time to know them first","",{do:"court",j:3,say:"You walk together, with an aunt ten steps behind"}],
 ["Refuse","",{j:3,b:{mother:-6,father:-6},say:"There is a long silence, and then everyone speaks at once"}]]},
/* ---- by work ---- */
{k:"dryfield",a:[16,75],w:"work:farmer",scene:"harvest",t:"The rain does not come",x:"Your plants are curling at the edges. The stream is low, and your neighbour has dug a ditch that takes most of what is left.",o:[
 ["Carry water day and night","",{h:-5,c:.8,k:2,say:"You save most of it. Your back will not be the same"}],
 ["Break the neighbour's ditch in the dark","",{p:.6,yes:{c:1.2,b:{rival:-6},say:"By morning the water runs your way, and nobody can prove a thing"},no:{s:-7,c:-.4,say:"They were waiting for you"}}],
 ["Agree to share it, turn by turn","",{p:.6,up:"standing",yes:{c:.6,s:4,say:"You sit down together and work it out on your fingers"},no:{c:-.8,say:"They agree to everything and change nothing"}}]]},
{k:"goodyear",a:[16,75],w:"work:farmer",scene:"harvest",t:"More than you can carry",x:"It is the best crop you have ever seen. If you do not bring it in quickly, the birds and the rain will have it.",o:[
 ["Bring in everything yourself","",{c:2,h:-4,say:"You work by moonlight. You smell of it for weeks"}],
 ["Pay others to help","",{c:1.4,s:2,j:3,say:"It is done in four days, and there is singing"}],
 ["Let the poor take what is left standing","",{c:1.2,s:5,j:4,say:"They come at sunset with baskets. Some of them kiss your hands, and you do not know where to look"}]]},
{k:"straying",a:[15,75],w:"work:herder",scene:"harvest",t:"Six animals are missing",x:"You count again. There are still six missing, and the tracks go toward {N}.",o:[
 ["Follow the tracks","",{p:.6,up:"skill",yes:{c:1,k:3,s:2,say:"You find them in a valley with someone else's mark half painted on them. You bring all six home"},no:{h:-6,c:-.8,say:"You find only bones, and wolves that are not afraid of you"}}],
 ["Take six from someone else","",{p:.5,yes:{c:1,j:-2,say:"You tell yourself that it all evens out"},no:{s:-8,h:-4,say:"They come for them at dawn, and there are more of them than of you"}}],
 ["Count the loss and guard the rest","",{c:-.9,say:"You sleep among the herd until the season turns"}]]},
{k:"storm",a:[15,70],w:"atsea",scene:"sea",t:"The sky turns black",x:"The wind drops all at once, and then it comes back from the other side. The land is a long way off.",o:[
 ["Run for the shore","",{p:.75,up:"skill",yes:{k:4,j:3,say:"You hit the beach so hard that you laugh"},no:{h:-14,c:-1.5,die:.06,say:"The boat breaks up in the surf. You wake with sand in your mouth"}}],
 ["Turn into the wind and ride it out","",{p:.7,up:"skill",yes:{k:7,s:3,say:"It lasts all night. In the morning the sea is as flat as a plate, and everyone aboard looks at you differently"},no:{h:-14,c:-1.5,die:.09,say:"A wave takes the side off the boat. Not everyone comes home"}}]]},
{k:"bigcatch",a:[15,75],w:"work:fisher",scene:"sea",t:"The nets are too heavy to lift",x:"You have never felt a net like it. If it tears, you lose the fish and the net.",o:[
 ["Pull it in slowly","",{p:.7,up:"skill",yes:{c:1.8,k:2,say:"Silver, up to your knees"},no:{c:-.7,say:"The net tears from one side to the other"}}],
 ["Call the other boats to help","You share it.",{c:.9,s:4,say:"Everyone eats well tonight, and everyone knows who called them"}]]},
{k:"greatorder",a:[17,75],w:"work:maker|smith",scene:"build",t:"An order from someone powerful",x:"A servant of {ruler} has seen your work. They want something finer than anything you have ever made, and they want it soon.",o:[
 ["Take it on","",{p:.5,up:"skill",yes:{c:2.6,s:8,k:4,say:"You hardly sleep. When you see it finished you do not quite believe that you made it"},no:{c:-1,s:-3,k:4,say:"It cracks on the last day. They are not angry, only disappointed, and that is worse"}}],
 ["Say honestly that you are not ready","",{s:1,say:"The servant looks surprised. Not many people say that"}],
 ["Buy someone else's work and call it yours","",{p:.55,yes:{c:1.6,s:5,j:-3,say:"They are delighted. You cannot enjoy it"},no:{s:-10,say:"The real maker comes to look, and says so"}}]]},
{k:"newway",a:[18,75],w:"work:maker|smith",scene:"build",t:"A new way of doing it",x:"You have an idea in the night. It might be better than the way everyone has always done it. It might also waste a month.",o:[
 ["Try it","",{p:.4,up:"skill",yes:{k:10,s:4,c:1,say:"It works. By the next year people are copying you"},no:{c:-1,k:4,say:"It does not work, but now you know why not"}}],
 ["Keep to the old way","",{c:.3,say:"The old way has fed people for a long time"}]]},
{k:"longroad",a:[17,65],w:"work:trader",scene:"trade",t:"A long road to {N}",x:"In {N} your goods would sell for three times as much. The road is long, and people have disappeared on it.",o:[
 ["Go","Two months away.",{p:.68,up:"skill",yes:{c:4,k:4,s:2,say:"You come home with more than you can carry and stories you only half tell"},no:{c:-2.2,h:-8,die:.02,say:"They come out of the trees on the ninth day. You get away with your life and one shoe"}}],
 ["Send someone else and share the gain","",{p:.6,yes:{c:1.8,say:"They come back, and they are honest"},no:{c:-1.4,say:"You never hear from them again"}}],
 ["Stay on roads you know","",{c:.4,say:"A small gain, and your own bed"}]]},
{k:"famineprice",a:[17,75],w:"work:trader hungry",scene:"hunger",t:"You have food, and they do not",x:"People are hungry, and your store is full. You could ask any price you like.",o:[
 ["Ask any price you like","",{c:4,s:-14,j:-3,say:"They pay. They do not look at you while they do it"}],
 ["Sell at the old price","",{c:.8,s:10,j:5,say:"There is a line outside your door before dawn. An old woman blesses you every day for a month"}],
 ["Give some away","",{c:-1.2,s:15,j:8,say:"People you have never met know your name now"}]]},
{k:"officer",a:[17,55],w:"work:soldier",scene:"muster",t:"The captain is watching you",x:"Your captain needs somebody to lead ten others. The other person who wants it is {rival}.",o:[
 ["Work harder than anyone","",{p:.55,up:"skill",yes:{s:6,do:"promote",say:"Ten people now have to do what you say. Some of them do"},no:{s:1,k:4,say:"{rival} gets it. You are a better soldier than you were"}}],
 ["Tell the captain what {rival} did last week","",{p:.5,yes:{s:2,do:"promote",b:{rival:-25},say:"You get it. Nobody sits near you for a while"},no:{s:-7,b:{rival:-25},say:"The captain does not like people who tell"}}],
 ["Keep your head down","",{h:2,say:"Those who lead ten are the first ones over the wall"}]]},
{k:"boredguard",a:[16,60],w:"work:soldier peace",scene:"muster",t:"Nothing to guard",x:"It has been quiet for months. The others play games for their food.",o:[
 ["Play","",{p:.45,yes:{c:1.2,j:4,say:"You win, and you stop at the right moment"},no:{c:-1,j:2,say:"You lose, but it passed the time"}}],
 ["Train","",{k:6,h:3,say:"They laugh at you. The captain does not"}],
 ["Go home for a few days","You have not asked.",{p:.7,yes:{j:8,b:{spouse:6,mother:6},say:"Nobody noticed that you were gone"},no:{s:-5,h:-4,say:"Somebody noticed that you were gone"}}]]},
{k:"cure",a:[17,80],w:"work:healer",scene:"hunger",t:"A powerful patient",x:"Someone from the household of {ruler} is very ill, and the other healers have given up. If you try and fail, they may blame you.",o:[
 ["Try","",{p:.5,up:"skill",yes:{s:13,c:2.5,k:4,say:"The patient sits up on the fifth day and asks who you are. Now everybody knows who you are"},no:{s:-7,k:3,j:-4,say:"You did what could be done. The family does not see it that way"}}],
 ["Say truthfully that nothing can be done","",{s:1,j:-3,say:"They are angry at first. Later they thank you for not pretending"}]]},
{k:"herbs",a:[16,80],w:"work:healer",scene:"harvest",t:"A plant you do not know",x:"An old woman shows you a plant that her family has always used. She says it stops pain, if you do not take too much.",o:[
 ["Try it on yourself first","",{p:.75,yes:{k:9,say:"You sleep for a day and wake up knowing exactly how much is too much"},no:{h:-10,k:5,die:.01,say:"That was too much"}}],
 ["Write it down or learn it by heart, and wait","",{k:3,say:"You remember it. One day you will need it"}]]},
{k:"sign",a:[18,85],w:"work:priest",scene:"assembly",t:"They want a sign",x:"The people are frightened and want to know what the gods intend. You have looked for a sign, and there was nothing to see.",o:[
 ["Tell them what they need to hear","",{s:7,j:-3,say:"They go home comforted. You sit alone for a while"}],
 ["Tell them there was no sign","",{p:.5,up:"standing",yes:{s:5,j:4,say:"There is a long silence. Then an old man says that at least somebody is honest"},no:{s:-7,say:"They wanted more from you than the truth"}}]]},
{k:"offering",a:[18,85],w:"work:priest",scene:"festival",t:"A gift with a string on it",x:"A rich family offers a fine gift to the holy place. They would like you to say that the gods favour their son.",o:[
 ["Take the gift and say so","",{c:2,s:-2,j:-2,say:"The son is a fool. The roof no longer leaks"}],
 ["Refuse","",{s:5,say:"The family is offended. The poor hear about it by nightfall"}],
 ["Take the gift and pray for everybody's sons","",{p:.6,up:"standing",yes:{c:2,s:4,say:"They cannot really complain"},no:{c:.5,s:-1,say:"They can, and they do"}}]]},
{k:"greatsong",a:[16,85],w:"work:singer",scene:"festival",t:"They want you to sing for {ruler}",x:"There will be a hundred people, and all of them have heard better singers than you.",o:[
 ["Sing an old song perfectly","",{p:.7,up:"skill",yes:{c:1.6,s:5,say:"They know every word and sing with you"},no:{s:-3,say:"You forget the third part. Everybody knows the third part"}}],
 ["Sing the new one you made yourself","",{p:.45,up:"skill",yes:{c:2.5,s:12,j:8,say:"There is silence at the end, and then there is not"},no:{s:-4,j:-4,k:4,say:"Somebody starts talking in the middle"}}]]},
{k:"secretletter",a:[18,80],w:"work:scribe",scene:"record",t:"Something you should not have read",x:"You are copying a letter for the household of {ruler}. It says that an important man is stealing from the stores.",o:[
 ["Tell the household","",{p:.6,up:"standing",yes:{s:10,c:1.5,say:"They already suspected it. Now they know, and they know who told them"},no:{s:-6,j:-4,say:"The man has friends. Your work dries up for a season"}}],
 ["Tell the man, and let him be grateful","",{p:.55,yes:{c:3,s:-2,j:-3,say:"He is grateful, and nervous. You sleep badly"},no:{h:-10,c:-1,say:"Two people wait for you on the way home"}}],
 ["Copy the letter and say nothing","",{k:3,say:"The letter goes where it was going. You were only ever the hand"}]]},
{k:"mistress",a:[14,70],w:"work:servant|slave",scene:"assembly",t:"Something valuable is broken",x:"It was not you. But you were the one standing next to it, and the one who broke it is a child.",o:[
 ["Take the blame","",{h:-3,j:-2,s:3,b:{friend:4},say:"You are shouted at for a long time. The child never forgets it, and in the end nor does anyone else"}],
 ["Say who it was","",{j:-3,say:"The child cries. The matter is over in a moment, but not for you"}],
 ["Say that it was already broken","",{p:.5,yes:{j:3,say:"They look at it, and at you, and choose to believe it"},no:{s:-4,h:-3,say:"They do not believe it"}}]]},
{k:"freedom",a:[16,75],w:"slave",scene:"record",t:"A chance to be free",x:"The one who owns you is in a good mood, and has spoken of letting you buy your freedom. The price is three months of food.",o:[
 ["Pay it","You need 3 months of savings.",{need:3,c:-3,do:"free",j:25,s:6,say:"You walk out of the door, and then you walk back in, and then out again, because you can"}],
 ["Ask to be freed for good service","",{p:.25,up:"standing",yes:{do:"free",j:25,s:4,say:"They think about it for a long time. Then they send for witnesses"},no:{j:-5,say:"\"Next year,\" they say. They said that last year"}}],
 ["Run in the night","If you are caught it will go badly.",{p:.45,up:"health",yes:{do:"runaway",j:20,say:"You run until you cannot hear the dogs"},no:{h:-16,j:-12,say:"They find you before noon"}}]]},
{k:"family_office",a:[20,75],w:"work:noble",scene:"assembly",t:"A place close to {ruler}",x:"A place has come free among those who advise {ruler}. Your family could put you there, but it would take gifts.",o:[
 ["Send the gifts","",{c:-3,p:.65,up:"standing",yes:{s:12,do:"promote",say:"You sit in the room where things are decided. It is colder than you expected"},no:{s:-1,say:"They keep the gifts and choose someone else"}}],
 ["Ask for it openly, on your merits","",{p:.4,up:"skill",yes:{s:14,do:"promote",say:"It has not been done that way for a long time. It works"},no:{s:-3,say:"People smile when you leave the room"}}],
 ["Stay out of it","",{j:3,say:"The one who gets the place is dead within two years. Nobody says how"}]]},
{k:"plot",a:[20,70],w:"work:noble standing",scene:"revolt",t:"A quiet conversation",x:"Three people you trust have come to see you after dark. They want {ruler} gone, and they want to know where you stand.",o:[
 ["Join them","If it fails, you may die.",{p:.35,up:"standing",yes:{s:15,do:"plotwin",say:"It is over in one night. In the morning everyone acts as though they had expected it"},no:{s:-25,h:-10,die:.35,c:-6,say:"One of the three was not to be trusted"}}],
 ["Tell {ruler}","",{s:9,c:3,j:-8,b:{friend:-10},say:"You are thanked. You do not ask what happened to the three"}],
 ["Say that they were never here","",{j:-3,say:"They leave one by one. You do not sleep"}]]},
{k:"hunt",a:[14,65],w:"work:hunter",scene:"harvest",t:"The biggest tracks you have ever seen",x:"The tracks are fresh, and they are deep. It would feed everyone for weeks. It could also kill you.",o:[
 ["Follow it alone","",{p:.5,up:"skill",yes:{c:2.5,s:9,k:5,say:"You sit beside it afterwards for a long time before you call the others"},no:{h:-18,die:.07,k:3,say:"It hears you first"}}],
 ["Fetch the others","",{p:.75,up:"skill",yes:{c:1.6,s:4,b:{friend:6},say:"Everyone has a part in it, and everyone tells it differently"},no:{c:-.2,say:"By the time you are back it has gone"}}],
 ["Leave it be","",{j:2,say:"You watch it cross the open ground at dusk. You never tell anyone"}]]},
{k:"forage",a:[12,80],w:"gath",scene:"harvest",t:"A place nobody knows",x:"You have found a place with more food than you have ever seen in one spot.",o:[
 ["Show everyone","",{s:7,c:.8,j:4,say:"They name the place after you"}],
 ["Keep it for your family","",{c:1.8,b:{spouse:4,mother:4},s:-1,say:"You go there by a different way each time"}]]},
/* ---- the wider world, small ---- */
{k:"sellertales",a:[14,85],w:"settled",scene:"trade",t:"News from {N}",x:"A trader is telling everyone about {N}. Half of it cannot be true, but people are leaning in to hear.",o:[
 ["Buy them a drink and listen","",{c:-.1,j:4,k:2,say:"You learn which half is true"}],
 ["Ask what sells there","",{c:.5,say:"It is a useful answer, and you act on it"}],
 ["Go and see it yourself","You leave for {N}.",{do:"movenear",j:6,say:"You are ready by morning. Nobody quite believes that you mean it"}]]},
{k:"levytax",a:[18,75],w:"state free",scene:"envoys",t:"The collectors are here",x:"The people who collect for {ruler} are going from house to house. They want more than last year.",o:[
 ["Pay","",{c:-.8,say:"They count it twice and leave without a word"}],
 ["Hide some of it","",{p:.65,yes:{c:-.3,j:2,say:"They look everywhere except the right place"},no:{c:-1.8,s:-3,h:-3,say:"They look in the right place"}}],
 ["Speak for your poorer neighbours","",{c:-.8,p:.45,up:"standing",yes:{s:10,j:4,say:"The collectors take less from the whole street, and the street knows why"},no:{s:4,h:-4,say:"They do not take less. But everyone heard you ask"}}]]},
{k:"works",a:[17,55],w:"state free commoner",scene:"build",t:"Called to work for {ruler}",x:"Everyone must send someone to work on the walls, the roads or the ditches. This time it is your turn.",o:[
 ["Go and do your share","",{h:-3,c:-.4,s:2,b:{friend:3},say:"It is a hard month. You make two friends and one strong opinion about stone"}],
 ["Pay someone to go for you","",{c:-1.2,say:"He is glad of it. He has four children"}],
 ["Do not turn up","",{p:.5,yes:{j:3,say:"They have lost the list"},no:{s:-5,h:-5,say:"They have not lost the list"}}]]},
{k:"wise",a:[14,85],scene:"assembly",t:"A teacher in the shade",x:"A teacher is talking to anyone who will sit down. They say that most of what people want is not worth having.",o:[
 ["Sit down","",{j:6,k:2,say:"You stay until evening. Some of it will come back to you years from now"}],
 ["Argue","",{p:.5,up:"skill",yes:{s:4,j:4,say:"The teacher laughs and says that you are right. It is very annoying"},no:{k:2,j:-1,say:"You lose, politely and completely"}}],
 ["You have work to do","",{c:.2,say:"You can still hear them as you walk away"}]]}
];
