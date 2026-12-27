/* G265 (relief/life/then.js): what happens after you have chosen. The player said that the cards are too short: half of the results of a choice were one line of under sixty characters.
   Every result of every ordinary and historical card has a continuation here, written for that result alone. One block per card: "#card", then "option text", where the option is its
   number and + or - when it can go well or badly. It is added to the result when the game loads, so chances and numbers stay as they are. No AI, no cost.
   A new card needs a block here (test wf_g265). What the texts say about real places and people keeps to what the card itself says. Loaded after times.js and child.js. */
const WF_LIFE_THEN=`
#lost
0 All the way home she tells you what could have happened to you, and at the door she suddenly lifts you up, although you are much too big for it. From that day on you know the name of your street by heart
1+ She is standing by the well with a white face, and you ask her where she has been. She laughs and cries at the same time. In the evening you hear how she tells it to the neighbours, and in her story you are even smaller
1- The stranger does not ask your name, but gives you half of an apple. When the door opens, everybody in the house is awake. You are washed, fed and put to bed between your parents, and nobody says a word about it until the morning
2 One of the dancers let you hold her bells. Your father carries you home on his shoulders and scolds you upwards. You hold on to his ears and still hear the drums
#fever
0+ She gives you broth with a spoon, three drops at a time. The neighbours come to the door to see you, one after the other, and put something on the step. You had not known that so many people knew your name
0- The others have grown while you were lying there, and they run ahead without noticing it. In the evenings your mother still puts her hand on your forehead, long after there is any need to
1 In one of them there is a child who talks Death into waiting outside the door. You ask for that one every night. Much later you understand why she told it so often
#chore
0 At supper he gives you your bowl before the others. You can hardly hold the spoon. Nobody mentions it, but your brother or the neighbour's boy looks at your blisters as if they were medals
1+ He does not say that you were right. But some days later you hear him explain it to a neighbour, and he says "we". You repeat that word to yourself in the dark until you fall asleep
1- The second time you ask before each step, and he answers, and that is the longest conversation that you have had with him so far. The third time you do not have to ask
2 The next morning he is gone before you wake up, and he has done your part as well. You run after him. He gives you the tool without looking at you, and you do not put it down until it is dark
#bully
0+ You are even more surprised than he is. Your friend wipes the mud off and walks home beside you, very close. That evening your hand is thick and blue, and you keep looking at it
0- Your friend helps you home, and you help your friend, and it is not clear who is holding whom. A few days later the older boy nods at you across the street. It is not much, but you understand it
1+ Nobody else has noticed how near it was. Your friend asks you later how you thought of it so quickly. You do not know. Your knees only begin to shake when you are home
1- You both get a push, and then it is over, because he is bored. On the way home you invent all the clever answers that you could have given him, and they become better and better
2 You turn the corner and stand still, but you do not go back. In the evening you put your best stone in front of {friend}'s door. It is still lying there in the morning
#elder
0 There is a winter when nobody else can sing the long song to the end. You sing it, and the old people move their lips with you. One of them holds your sleeve afterwards and does not let go for some time
1 You try it out. You promise a neighbour to come at sunrise, and you come at sunrise, in the rain. It is astonishing how few people do that, and how quickly they notice the one who does
2 At the burial somebody says that a whole house full of things has burned down with that head. You remember one story, and only half of it. You tell it to yourself often, so that at least that half stays
#animal
0+ It limps all its life, and it is always a little faster than you think. When you are sad, it knows before you do. Your father saves the bones for it and says that they were lying about
0- You dig the hole deep, with your hands and a broken pot. When you come in, there is a full bowl in your place, fuller than usual. Your father looks at his own and says that it was a good try
1 At night you listen for it. In the morning your father has gone out very early, and there is fresh earth on his spade. He says nothing, and you do not ask him
#river
0+ You have to go back too, and nobody had thought of that. You walk to the bridge, an hour each way, in wet clothes. You would not have missed one step of it
0- He turns you over and hits you on the back until the water comes out. Then he shouts at you, and then he holds you so tight that you cannot breathe again. The others have all gone very quiet
1 You all sit on the bank and throw stones into it instead. A whole tree comes past, turning round and round, and goes under where you would have swum. Nobody says anything for a while
#newborn
0 At night, when the others are too tired, it is you who walks up and down with it. It has a very small hand that closes round your finger and does not check first whose it is
1 You go outside and stay there until you are hungry. When you come in, the baby is asleep, and your mother moves over and makes room for you on her other side
#firstpay
0 A week later you find some of it in your own bed, under the blanket, wrapped in a cloth. You put it back into their jar. It goes to and fro three times, and then it stays with them
1 It is not much, but it changes something. When a man shouts at you in the street, you think of the place behind the third stone, and you find that you can stay quite calm
2 Somebody throws a shoe at you out of a window. You remember the taste of the roast meat for years, and also how light your bag was the next morning, and that it did not trouble you at all
#friendleaves
0 You stay there until there is nothing to see on the road any more, and then a little longer. On the way back you pass three places where you would normally have turned round to say something
1+ But a week later {friend} brings you something, a knife or a cup, and says that it would only have been a weight on the road. You use it every day. You both know what it is
1- On your step lies something that you had once lent and had long forgotten. You sit down beside it. The road is quite empty, and there are fresh marks on it
2 At the first hill you both look back. The smoke is just beginning to rise from the houses, and somebody will now be calling your name. Neither of you says anything, and then {friend} begins to whistle
#insult
0+ {rival} says something else, but nobody listens any more. People come up to you afterwards and repeat your own words to you. In the evening you try to be modest, and it does not quite work
0- They are perfect. You say them to the ceiling, with pauses. Then you lie there and wonder whether people believed it, and the next day you watch how they greet you
1+ They have to pull you off. {rival} sits on the ground and holds a sleeve to a bloody nose, and suddenly looks quite young. You go home alone, and nobody walks with you
1- Somebody puts your hat back on your head for you. At home they give you soup, because you cannot bite. Everybody has seen it, so at least you do not have to tell it
2 It was much harder than hitting would have been, and your hands are still cold when you get home. {rival} goes on talking for a while, but talking alone is difficult, and people drift away
#master
0 They are worn thin where the hand goes, and they fit you. {master} looks out of the window while you try them. From then on you are allowed to be asked questions too
1 You can make it look right from two steps away. Sometimes at night you turn it over and see exactly where it is wrong, and you do not know what one would have to do about it
2 For some weeks you work as if somebody were standing behind you. Then somebody else goes to {master}, somebody younger, and you tell everybody that it does not concern you
#cheat
0+ You eat well that month. The customer greets you in the street, quite friendly, and asks after your family. You begin to go home by another road
0- They stand in front of your door while you count it out. The worst is that they are not even angry; they look as though they had always thought so. It takes years to build such a thing, and you know now how long it takes to lose it
1 You hear by chance that they had weighed it at home, and that they had known at once if something had been wrong. You go hot and cold. You say nothing, and give them a little extra
#loan
0 {friend} goes home with it by the back way. In spring you find that somebody has mended your fence, and has done it at night, and badly. You leave it exactly as it is
1 {friend} would rather have it so, and says it: something that has a day is easier to carry than something that has none. You both drink to it. Then you count what is left, and count it again
2 You had good reasons, and you go through all of them in the evening. There is still food in the jar. Every time you take some out, you see {friend} standing in the door and looking at the floor
#feast
0 Somebody whom you hardly know pulls you into the ring and shows you the step, and treads on your foot. For one night it is not important what each of you owns. In the morning there is a flower in your shoe, and you do not know from whom
1 You eat what is left, standing up, with the others who have worked, and that is the merriest table of the whole feast. One of the old ones asks for your name and says it twice, so as to remember it
2 You can hear the drums through the wall, quite softly, like a heart. You say thank you for some things and ask for one. When you go out, the feast is still there, and you go to it after all
#courting
0 On the way home you run into a cart, although it is standing still. You think of eleven things that you should have said. The next day you both happen to need water at the same time, and it is not a time when anybody needs water
1+ On the last evening you are allowed to sit side by side, with a grandmother between you. She falls asleep, or she pretends to. {match} smiles at you behind her back, and you think that you will remember this when you are old
1- You thank them for their time, as one does. When you cross the yard, {match} is standing at the window, and does not wave, and does not go away either. You walk round the village twice before you can go home
2 For a few days you take the other road. Then you hear that {match} has asked who you are, and has been told, and has said: "I see". You think about these two words more than you would like
#dream
0 The woman who read it for you took an egg for it and asked what the dead one had been like. You talked for an hour. Perhaps it was that which helped, and not the journey, the child or the money
1 You put down a little food, and salt, and something that they had liked. It is quiet there. You tell them what has become of everybody, and it takes longer than you had thought
2 It comes to you while you are working: a hand, and a mouth that opens. You think that it was perhaps nothing important, only that the door should be closed, or that the soup was good
#stranger
0 There is a small thing lying on the table that was not there before, a coin with a face on it or a carved bird. You turn it over and over. For weeks you look down the road in the evening
1+ They sleep by the fire with their shoes under their head, as people do who have been robbed often. You lie awake and listen to them, and they lie awake and listen to you. In the morning you are both a little ashamed
1- In the morning the bed is cold and the back door is open. It was not very much. What annoys you most is that they had folded the blanket so neatly
2 A light goes on there, and you hear voices, and then somebody laughs. You go to bed early. The next day your neighbour tells you about places that you have never heard of, and does not stop for a week
#theft
0+ {rival} says that somebody must have put them there, and says it more and more loudly. Nobody answers. You carry your things home through the middle of the street, and you do not hurry
0- You say that they must have hidden it well, and you hear yourself how it sounds. {rival} stands in the doorway with folded arms. The apology that you owe now lies in your mouth like a stone
1+ You go there in the evening and say what you know. It is put into your hands without a word. You have told nobody, and that is worth something too: from now on somebody in this place is afraid of what you know
1- But you notice that three people begin to talk of something else, and all of them at the same point. You remember that. You put the rest of your savings in another place, and tell nobody where, not even at home
2 The new bar is as thick as your arm. For some weeks you wake up at every sound, and then no longer. It was grain and metal, you tell yourself, and nobody was at home
#sickself
0+ The first day outside is like a feast. The light hurts, and everybody says how thin you are. You sit on the wall in the sun like an old cat, and somebody brings you an egg
0- You learn to breathe in small pieces. People do your work, and at first they do it gladly. At night you hear them talk softly next door, and you know that they are doing sums
1+ The healer comes once more, although it has been paid for already, looks at your tongue and is satisfied. You ask what was in the bitter one. "You would not have drunk it," is the answer
1- At the end the healer sits down on the edge of the bed and talks with you about other things. You notice that it does you good. The bill is a small one, and you understand what that means
2+ You do not remember much of those days: a wall, a bucket, somebody's voice. On the sixth morning your head is clear, and you find that you have done half of the work wrong, and you do it again
2- You see the sky, and faces round it. They carry you home on a door. You try to explain that there is still something to finish, and they say yes, yes, and do not stop walking
#accident
0 You learn to do with one hand what needed two, and to ask for help with the rest, and the second is the harder part. When the weather changes, you know it a day before the others
1+ There was a good deal in fact, and you were as white as chalk; but nobody tells that. At night, when you are alone, you unwind the cloth and look at it and have to sit down
1- It smells, and you know what that means, and so does everybody who comes in and then talks so cheerfully. You had wanted to save a day. Now you lie and count the beams above you
#song
0 You add a verse of your own, and it is worse than all the others. The children fall about laughing. After a week the song is worn out, but they still greet you when you pass, all of them, in chorus
1+ You had thought of it at the second verse, because nobody else knew about the goat. You stand in front of each other. "The rhyme is bad," you say, and there is nothing that could have hurt more
1- By the evening there are two new verses, and you are asking questions in both of them. In the end your neighbour takes you aside and says that a song is like a dog: it only runs after those who run
#house
0 You had not known how much noise you had got used to. In the morning you walk through it barefoot, from wall to wall. You hang up the old pot, and now it begins to look like yours
1 They have children who climb on the wall, and they wave to you. You count your savings again; they have grown a little. You tell yourself that the roof was bad, and you have a good look at it every time you pass
#dispute
0 There is the question of the goat, and you give it to the priest. They both complain to you about it for years, each of them separately, and in the same words. The wall stands, and they repair it together
1+ You had to look at your own feet while you said it. When you go home, a jar of oil is standing at your door, and it is not from the rich house. Nobody will say who it was
1- First it is only that they do not greet you. Then a buyer does not come, then another one. The poorer family is sorry for you, but they cannot do anything about it, and that was the reason for it all
2 They go to somebody else, who decides it quickly and wrongly. You hear about it for the rest of the year. Each time you say that you had kept out of it, and it sounds less good each time
#youngfool
0 {pupil} breaks the good jar on the very first day and cries more than you do. Then there is an evening when you are tired, and {pupil} has already done it all, and has done it your way, even the part that nobody else can see
1 {pupil} drops something in {rival}'s yard, and you hear {rival} shout, and then laugh. You had expected to be glad about the shouting. Later {pupil} becomes rather good, and never forgets to greet you
#oldwound
0 You tell them where to put their feet, and sometimes they do it. The sun comes round to your bench at midday. There are things that you only see now, because you used to be too busy: how the light falls, for example
1 They have begun to give you the lighter end without mentioning it, and you have begun not to notice. At night your back tells you the whole day once more, from the beginning. In the morning you are the first one there again
2 You had thought that everybody knew these things. They write nothing down, they only watch your hands, and sometimes one of them says "oh". You go home less tired than you have been for years
#remember
0 At the end one of them asks whether you were afraid. "All the time," you say. They look at you as if you had only now become real. The smallest one puts a hand on your knee and leaves it there
1 You do the voices too. The wife of one of the grandsons looks at you over her sewing and knows exactly what you are doing, and says nothing. When you come to the end, you nearly believe it yourself
#peacewith
0 It was something about a rope, one of you thinks, and the other one says no, it was a girl. You laugh until somebody knocks on the wall. All those years, for a rope. You see each other home, twice
1 You hear breathing, and you know that {rival} hears yours. You have your hand on the bar. Then the steps go away, slower than they used to be, and you go on standing there, and the soup burns
#spousefight
0 After that you both say much more than you had wanted to, and most of it is good. The small thing with which it began is still lying in the middle of the room. You both step over it for days and laugh
1 You communicate through the pots, and they become very loud. On the ninth evening {spouse} asks you to pass the salt. You pass it. Nobody has won, but the salt has never tasted so good
2 {spouse} says that it is the wrong size, and that it was too dear, and puts it on at once. You ask nothing and are asked nothing. When you wake up in the night, there is an arm lying across you
#childsick
0+ There is nothing sweet in the house. You run through half of the place at night and knock on doors, and nobody is angry with you. {child} eats two spoonfuls and falls asleep, and you both sit there and watch
0- You had paid for hope, and you would do it again. The house is full of people who carry things in and out and speak softly. In the evening you find a small shoe, and you hold it until it is light
1+ You wake up because it is so quiet, and for one moment you cannot move. Then you hear the breathing, slow and even. {spouse2} is already awake and looking at you, and neither of you says a word
1- You go on holding {child} for a long time. Outside the birds begin, as they do every day. Somebody comes and puts a hand on your back and does not say anything, because there is nothing to say
#childask
0 You sit there like that for a while and look at the road. Weeks later, at table, you see that {child} pushes the bigger piece across to somebody else and watches you to see whether you have noticed
1 It is done with a stick instead of a tool, and with the tongue between the teeth. You go on working and do not turn round, so as not to disturb it. You work a little more slowly than usual, so that everything can be seen
2 That night {child} goes out alone into the dark, to the end of the yard and back again. You stand behind the door and count the steps. You wonder whether it was the right answer, and what your own father would have said
#childwork
0 You had wanted to be patient, and you are, mostly. You hear your father's sentences come out of your mouth. One evening you find that {child} has put away the tools for you, each in its place, and in the right order
1 You need some weeks to get used to it. You ask questions about it and understand half of the answers. Then a stranger tells you in the market how good {child} is, and you say, as if by the way, whose child that is
2+ You had packed the bag yourself and unpacked it twice. At the corner {child} turns round and lifts a hand, quite like a grown person. The house is very tidy that evening, and nobody can bear it
2- You walk home side by side. After a while {child} asks what there will be for supper, and you know that this is a present. You say that they have missed something there, and you mean it
#childtrouble
0 In the evening you hear the story from the other side, and it is not much better, but it is different. {child} waits for the blow, and when it does not come, there are tears after all. The money, you say, will be paid back, a little every week
1 At first {child} comes home angry, then tired, then hungry, and in the end with stories. When it is over, the neighbour brings something to eat, and asks whether next year perhaps, for pay
2 You are not even sure that you were right. The neighbour goes away and says things that you will have to hear for a long time. When you turn round, {child} is standing behind you, and looks at you quite differently from this morning
#parentold
0 Sometimes you are called by your own name, and sometimes by the name of somebody who has been dead for thirty years. You answer to both. On good evenings {parent} sings, and still knows every word
1 There is always something that you have forgotten to bring, and {parent} always says that it does not matter. When you leave, the light stays on until you have reached the corner. You know it, because you always look back there
2 The neighbours look in on {parent} now. They tell you about it, and are quite friendly, and there is always a pause at the end. You send what you can. You do not go there as often as you had meant to
#inherit
0 You eat out of the same pot, as you used to. {sibling} looks round and says that everything seems smaller here. When it is late, you both make up the old bed without asking, and you still know who sleeps by the wall
1+ It turns out that each of you had thought the same thing about the other one all these years. You divide it all up again, from the beginning, and then neither of you wants the big jar. It is still standing between you
1- You see in {sibling}'s face the moment at which it became too much, and you go on for one sentence more. After that it is very quiet. You both know that one cannot take such things back, one can only wait until they are old
2 Whoever comes from there tells you, without being asked, how {sibling} is. You say that you do not want to know, and you listen carefully. On the feast day you put out one bowl too many
#matchmaker
0 You are both dressed up like dolls, and somebody's aunt cries the whole time. In the evening, when at last nobody is looking at you, {match} takes off the tight shoes and groans aloud. You laugh, and that is the beginning
1 The aunt has good ears and bad feet, so you both walk a little faster. You talk about food, about dead grandmothers, and about what you are afraid of. At the corner you wait for the aunt, and she is not in a hurry either
2 You let them talk. Your mother asks what is wrong with those teeth. You do not know how to explain it; you only know that you saw the whole of your life in front of you like a swept room, and that you did not want to go in
#dryfield
0 You know each plant, and you hate some of them. When it rains at last, you stand in the middle of the field with your mouth open. The neighbours look out of their doors, and one of them does the same
1+ You lie awake and hear it run. Your neighbour stands at his empty ditch the next day and looks at the ground, and then across to you, for quite a long time. You greet him. He greets you back
1- There are three of them, and they have a lantern and sticks. They do not hit you often, only so that you remember it. The next morning everybody knows why you limp, and your plants are no greener for it
2+ You each cut a notch into a stick, so that nobody can lose count. It is too little for both fields, but it is the same too little. In autumn you help each other to bring in what there is
2- When it is your turn, there is always something: a cow, a sick aunt, a stone in the ditch. You learn to sit by the water at night with a lamp. He calls you mistrustful, and he is right
#goodyear
0 You fall asleep standing up, against the cart. On the last night it begins to rain just as you close the door. You sit down on the full sacks in the dark and listen to it, and begin to laugh, quite alone
1 It costs you a good part of it, but they sing in the fields until it is dark, and one of the songs is about you, and it is a kind one. Next year they will ask you first where there is work
2 One of the baskets is carried by somebody who used to have a field next to yours. You talk about the weather. In the morning the stubble is as clean as a floor, and on the stone at the edge lies a bunch of herbs
#straying
0+ The paint is still wet. You wash it off in the stream and do not make any noise. Whoever it was can see you, you are quite sure of that, and lets you go. You do not sleep before you see your own hut
0- You throw stones, and they go a few steps back and sit down. So you go home the way you came, slowly, without running, and you feel them behind you until it is light. In the evening you count the others three times
1+ They look at you with other people's eyes and always stand together, a little apart from yours. You cut a new mark over the old one. For the first few weeks you look at the horizon more often than usual
1- They take back the six, and two more for their trouble, and one of them breaks your stick over his knee and gives you the pieces. It is all done very calmly. You would perhaps have done it the same way
2 You know them by their breath in the dark. At first you are angry, then you are only cold, and then something else comes that is nearly happiness. You lose no more of them. In spring there are nine young ones
#storm
0+ Then your legs give way, and you sit in the wet sand and hold on to it with both hands. You pull the boat up higher than it has ever been. The others come running with ropes, and you cannot stop talking
0- You look for the others, and you find them, one after the other, except for the oars and the nets. Behind you the sea is throwing pieces of your boat on to the beach, quite tidily, one at a time
1+ You had shouted all night long, and you do not know what. Now you have no voice left. The oldest of them sits down beside you without a word and gives you the first drink, and he has never done that for anybody
1- You hold on to a plank and to somebody's collar. When it gets light, you count, and you count again. In the village they are standing on the shore already, and they are counting too
#bigcatch
0+ You stand in them and cannot move your feet. The gulls scream as if they were being robbed. On the way back the boat lies so deep in the water that nobody dares to sneeze
0- It makes a sound like cloth, and for a moment the whole sea shines, and then it is only water. Nobody says anything on the way home. You will be sitting over that net for the whole of the winter
1 There are five boats round one net, and everybody gives orders. You get less than you could have had alone, if it had held. But the next time that somebody's net is too heavy, they will call you
#greatorder
0+ You walk round it once more before they fetch it, and touch the place that only you know about. When it is carried down the street, people come out of their houses. You go home, and your hands do not know what to do
0- The servant puts the two pieces on the table and looks at them for some time. "It would have been beautiful," he says. You keep the pieces. Years later you still take them out when you are too pleased with yourself
1 He comes back after some months and asks whether you are ready now. You had not expected that, and you had been practising all the time. This time you say: nearly
2+ They ask you how you did the difficult part at the edge, and you say that it is a secret, and that is true. You avoid the street where the real one lives. It was the best work that you have ever sold
2- Nobody shouts. The real maker turns it over and shows them a small sign underneath, no bigger than a grain of barley. You had not even seen it. You are not asked to sit down again
#newway
0+ They all say that they had thought of it themselves, only they had never had the time. You find that you do not mind. In the evening you see it in windows where you have never been, and you walk a little more slowly
0- You have a corner full of things that nearly worked. A neighbour asks what they are for, and you begin to explain it, and in the middle of the sentence you understand it. You run home. It will be next year, perhaps
1 You think about it all the same, mostly just before you fall asleep. A few years later you hear that somebody in another place does it exactly like that. You say that it will not last. You say it rather often
#longroad
0+ The other half you keep for the nights when you cannot sleep. At home everything is in its place, even the cup on the hook, and it surprises you. You give each of the children something that smells of far away
0- You had always thought that you would be brave. You think about that on the way back, for nine days, on one shoe. At the last bend you see your own roof, and you have to sit down for a while
1+ They count it out in front of you, down to the smallest piece, and are thinner than they were. You had been afraid the whole time and had told nobody. You give them more than you had agreed on
1- For a year you look up whenever somebody comes along that road. Perhaps they are rich now, in {N}, and laugh about you. Perhaps they are lying under a bush. You do not know which of the two you would prefer
2 In the evening you sit in front of your house and hear the others talk about {N}, about gold on the roofs and streets full of fruit. Two of them went. One of them is sitting here and telling it, and he has only one ear now
#famineprice
0 By the end of the month you have rings, a good bed, and somebody's plough. You lock your door now, for the first time. When the next harvest comes, they buy from others, even if it costs them more
1 You let them in one at a time. Some of them had brought more than it costs, because they had thought that they would have to. You can see how they stand there and do not know where to put it
2 It is a strange feeling when a child whom you have never seen points at you in the street. You had less yourself that winter than you had planned. You find that you think of it as a good winter
#officer
0+ One of them is older than your father. You learn that a quiet voice reaches further than a loud one, and that they watch what you eat, and whether you eat before them. After a month the ten walk in step without being told
0- You stand in the row and hear {rival}'s first orders, and they are not even bad. That makes it worse. The captain stops in front of you in the evening and says "next time", and goes on before you can answer
1+ They obey, because they have to. {rival} is still there, two places further along, and says nothing at all, and does everything exactly right. You eat alone. You had imagined it differently
1- He goes on sharpening his knife while you talk. Then he looks up and says that he had seen it himself, and that he had been waiting to see whether {rival} would come and say so. {rival} did. You are allowed to go
2 {rival} gets it, and wears it like a new coat. You sleep well. But in the evenings, when the ten of them sit together and laugh at something, you look across to them a little longer than you have to
#boredguard
0+ You give a part of it back at once, as a round for everybody, so that nobody has to hate you. Somebody has kept count and says that you have now slept for two hundred nights beside the same wall. You all drink to the wall
0- You owe two of them your breakfast until the new moon. It is not so bad: they are good at telling stories, and they feel that they have to give you something for your bread
1 He says nothing about it either. But when a message comes one night and he needs somebody at once, he walks along the row of sleepers with the lamp and stops at your feet
2+ At home they had put a bowl out for you, as if they had known. You mend the door, sleep in your own bed and hear everything that has happened. When you are back at your place, it is as if you had only been round the corner
2- The captain has let the others wait for you, standing, in the rain. He does not have to punish you after that; they do it for him. It takes a good while until somebody sits down beside you again
#cure
0+ They bring you gifts that you do not know what to do with, and people wait in front of your house who only want a look at you. You are a little afraid of it. You know how much of it was you, and how much was the fifth day
0- They do not say it, but they talk behind the door, and they stop when you come in. You go through it at night, hour by hour. You find nothing that you should have done differently, and that does not help you
1 You stay there all the same, and show them how to turn the pillow and how to wet the lips. It takes four more days. At the end they take your hand, one after the other, and the last one does not want to let go
#herbs
0+ The old woman was sitting beside you when you woke up, and she had counted your breaths. She shows you with her thumb nail how much it should have been. From now on you will remember it better than anything that one could have told you
0- Your heart beats like somebody at a door, and the walls come nearer and go away again. The old woman pours salt water into you and scolds. You hear her from very far away, and hold on to her voice
1 The old woman nods, as if you had passed a test. She tells you where it grows, and that one must not pick the first one, and that one has to thank it. You learn that part by heart as well, to be sure
#sign
0 You had said it so well that you nearly saw it yourself. An old woman thanks you with tears in her eyes. You put out the lamps, one after the other, and leave the last one burning, in case somebody should look in after all
1+ They stay a little longer, all of them together, in the half dark. Somebody begins to hum. You had thought that you would lose them tonight, and now you have the feeling that they have only just come
1- They go away one by one, and some of them go to the man by the bridge, who sees a sign in every onion. You are left with the ones who are too old to walk that far. You sweep the floor, although it is clean
#offering
0 When it rains, you hear that you hear nothing, and that is a fine sound. The boy walks through the place with his chin up, because the gods love him. You had wanted to help forty people and have ruined one
1 The roof goes on dripping into the bowl. On the next feast day the place is so full that people are standing outside, and they have brought what they have: an egg, a little lamp oil, a tile. It is not enough for a roof, but for a corner of it
2+ They stand in the front row and hear the name of their son between the son of the potter and the son of the beggar woman. The father looks straight ahead. But the mother, you think, was smiling a little
2- They take the gift back, in daylight, with a cart, and talk about it at every corner on the way. A few people think that you were clever, and a few that you were stupid. The bowl under the roof is full again
#greatsong
0+ You could have stopped, and it would have gone on without you. {ruler} looks into the fire and moves one finger to the beat. Somebody tells you afterwards that the old nurse used to sing that song
0- They sing it for you, all hundred of them, and that is kind, and it is the worst thing that has ever happened to you. You bow at the right place. Outside you find it again at once, every word of it
1+ You had looked at one single face the whole time, a kitchen boy by the door, and he had forgotten to put down his bowl. Now they are banging on the tables. {ruler} asks who made it, and you have to say it twice
1- It is only one, and then it is three. You sing it to the end, because it does have an end, and it is even a good one. A servant gives you your fee at the back door and says that he liked it
#secretletter
0+ You are given more letters now, and more important ones, and you are looked at a little longer when you come in. The man from the stores is no longer there. Nobody asks where he has gone, and nor do you
0- He greets you as politely as ever, and that is how you know. Your ink dries up. You write letters for people in the market, for lovers and for mothers, and in these at least there is nothing that one would have to report
1+ He gives you something every month without saying what it is for. You notice that you listen for steps in the evening. A man like that has two ways of making somebody keep silent, and he is only trying the cheaper one
1- They do not want your money. One holds your right hand flat against the wall and looks at it, and the other one says that it is such a useful hand. That is all. You bar your door that night and write nothing for a week
2 Two weeks later you hear that an important man has gone on a long journey. You sharpen your pen. You had known it before everybody else and told nobody, and nobody will ever know that. You are not sure whether you are proud of it
#mistress
0 In the evening it sits down beside you, quite close, and does not say anything. The cook, who has never been friendly, gives you the good end of the bread. You had not known that so many people had seen how it really was
1 It is sent to bed without supper. You lie in the dark and hear it sob through the wall, and you think that you were right, and that you had no choice. You go through that several times
2+ The mistress of the house runs her finger along the edge and says that such things happen to old jars. The child looks at you with very round eyes. You do not look back. You are both going to be very careful for a while
2- "A jar that breaks itself," says the master, and has it repeated for the guests. You have to sweep it up in front of everybody. The child brings you the last piece, and its hand is shaking, and you shake your head: say nothing
#freedom
0 Then you stand in the street and do not know in which direction. Nobody is waiting for you, and nobody is calling you. You go to the left, because you have never been allowed to go to the left
1+ They say your name three times aloud, and then it belongs to you. One of the witnesses gives you his hand. You had known for years what you would say on this day, and now you say nothing at all
1- You carry on with the work that you were doing, and your hands know it so well that you can think of something else. You think about it very precisely. You begin to put something aside, a little every day, where nobody looks
2+ You lie in a ditch until your heart is quiet. Then you get up and go on, by the stars, as somebody once explained it to you in a whisper. With the first light you see people in a field, and they look up, and they go on working
2- You are brought back through the middle of the street so that everybody can see it. The others look at the ground. In the night somebody puts something to drink beside you, and a hand rests on your shoulder for as long as a breath
#family_office
0+ Everybody speaks softly here, and nobody finishes a sentence. On the first day you say something clear, and it becomes very quiet. {ruler} looks at you as if you were a chair that had begun to talk, and then nods
0- They thank you for them with a speech, and it is a beautiful speech. Your family works out what it has cost. You see one of the gifts again at a feast, on somebody else's arm, and praise it
1+ You had written nothing down and offered nothing, you had only said what you can do and what you cannot. {ruler} had someone repeat it. Now half of the hall wants to know who is behind you, and nobody believes you when you say: nobody
1- One of them gives you good advice at the door. That is not how it is done, he says, and he means it kindly. You hear them begin to talk again before you have reached the stairs
2 You remember how you congratulated him, and how he looked past you at the door. In the evening you sit under your own tree. Your family thinks that you have no ambition, and you let them think it
#plot
0+ People take down one picture and put up another. You see the three of them again in daylight, in better clothes, and you greet each other as if you had only just met. You had never known before how easy it is, and it does not let you sleep
0- You notice it by the silence in the street, which is too deep. Then there are torches. You have as much time as one needs to put on a pair of shoes, and you spend it looking at your own room
1 There is a gift, and it is a large one, and you put it in the chest with the front to the wall. In the evenings you hear whether three chairs are standing round your table, and you move them. Nobody visits you after dark any more
2 You wash four cups and put them away. In the weeks that follow you are startled by every knock. If it goes well, they will remember that you did not help, and if it goes badly, somebody will ask who was at home that night
#hunt
0+ It is still warm. You say something to it that your father used to say, and you had thought that you had forgotten it. Then you call, and you hear them come through the bushes, laughing, and then they see it and are quiet
0- You feel the ground shake before you see anything. You are thrown into the air, and that lasts strangely long. When you can hear again, it is quite still, and there is a deep track right beside your hand
1+ In one story it was you who held the last spear, and in another one you were sitting in a tree. The fires burn for four days. The children wear the teeth. Nobody goes to bed hungry, and nobody goes to bed early
1- They look at the tracks and whistle through their teeth, and somebody lays his whole arm into one of them. At least they have seen that. For the whole of the winter they ask you, whenever the soup is thin, how large it was
2 It stopped once and turned its head, and you are sure that it had known the whole time that you were there. You go home with empty hands and say that there was nothing. It is the only secret that you are really proud of
#forage
0 They come with baskets and with the old people on their backs, and for a few weeks it is like a feast. The next year there is less, and people begin to quarrel about whose place it really is. But it has your name, and you are asked
1 You cover up your steps and come home with only half a basket, so that nobody asks. Your family wonders why you are always the lucky one. When you are old, you will take one of them there, with the eyes tied up, for fun, and because it is safer
#sellertales
0 The other half is better, and you let him tell it twice. He draws you the road with a finger in spilled beer. When you wake up, he has gone, and the table has been wiped, and you try to remember whether it was two rivers or three
1 He looks at you with new respect, and then he looks at your hands. Salt, he says, and anything that is red. You send some there with the next one who goes, not very much. It comes back as twice as much, and with greetings
2 You leave the pot upside down on the hook, so that no dust gets into it. At the last house somebody calls after you when you will be back, and you call that you will see. It is the first time in years that you do not know it
#levytax
0 You know what it would have been: a coat, a new roof beam, meat on feast days. They stick a small mark on your door post. It looks clean and quiet, and the door is safe for one more year
1+ One of them leans against it while he counts. You offer him some water, and you have to hold the cup with both hands. When they have gone, you all sit there in silence, and then the smallest one begins to laugh
1- He taps on it with his foot, listens, and looks at you almost with pity. They take that, and the fine, and the good blanket as well. "Everybody uses the oven," he says at the door
2+ You had only wanted to say one sentence, and then it was a good many. The one with the list had a mother in a street like this one, he says to you quietly. In the evening there are seven bowls standing on your step, and every one of them has something in it
2- One of them writes down your name, separately, on the edge. Your knees shake afterwards. But at night there is a knock, and your neighbour is standing there with half a loaf, and says that nobody has ever done that for them before
#works
0 You carry the same stone in your dreams. When it is finished, you go up there once more on your own, and you put your hand on the place that is yours. It will still be standing when nobody knows your name any more, and you like that
1 He comes back with a cough and with money for shoes, and he shows you with his arms how large the stones were. You had a quiet month. When you use that road later, you always look to see which part of it could be his
2+ You stay at home, and you hardly dare to go out of the door. At the end of the month the others come back, brown and thin, and tell each other things that you do not understand. They ask you where you were working
2- They come at supper time. You do your month, and then a second one, at the place where the ground is wettest. The man beside you is there for the third time, and he shows you how to stand so that your back holds out
#wise
0 A shepherd was sitting next to you, and a rich woman, and a dog. Nobody had to pay anything. On the way home you see all the things in the market, and it seems to you for a whole hour that you do not need any of them
1+ You wanted a fight, and you have been given a present. People look at you with interest. On the way home you try to work out at what point you were right, and you cannot find it, and you suspect that this was the lesson
1- At the end you are holding the opposite opinion and do not know how you got there. The teacher offers you some water. You drink it. You will come back tomorrow, only in order to win, and the day after tomorrow as well
2 You do your work, and you do it well. But one half sentence has come along with you, like a burr on a coat: "And when you have got it, what then?" You tell it that you have no time
#t-tablet
0 The scribe turns your tablet to the light and grunts, and one of the older boys tells you that this is praise. In the evening you scratch the sign into the wall at home. Your father asks what it is, and you read it to him, and he looks at the wall for a long time
1 You put it into your sister's basket. When you come past the school, you hear them count aloud, all of them together. For a moment you stand still. Then the frog gets out, and there are more important things to do
2+ It has his big nose, and even the wart. He breaks it up and throws it back into the clay, because clay is dear. But for weeks he walks past you a little more slowly, and once he shows you how to do hair
2- By the thirtieth your thumb is raw, and by the thirty-fifth you notice that the signs have become quite straight. He looks at them all. The last one he does not throw back into the clay, but puts on the shelf
#t-canal
0 There are four hundred of you, and somebody sings the time. When the water comes at last, it is brown and slow and pushes a roll of straw in front of it, and everybody runs along beside it and cheers it on, as if it were a race
1 They have to carry theirs in jars, all through the hot months. Nobody says a word to you. But when your roof blows off in winter, you go and ask for help, and it takes a surprisingly long time until somebody has time
2 It is thick and sour, and there is chaff in it, and that is what the reeds are for. Somebody makes up a song about the lazy people at the lower end. They are sitting beside him and sing it with him. You never have to dig in the wettest place again
#t-statue
0 You visit it now and then. It has large eyes, and they never close, and that is just what you wanted. When things are going badly, you think of it standing there with its hands folded and not getting tired, and that helps a little
1 You last until midday. Then you look along the row and see that they all have the same patient mouth, and that some of them have been standing here since the time of your great-grandparents. You ask them to put in a word for you
2 You hear her voice exactly. You put a handful of dates down at the door of the temple as you pass by, not for yourself, only for the sake of peace. The next day you do it again
#t-seal
0 On the bread, on your arm, on the neighbour's child. Then the first jar goes away with your lions on it, and somebody whom you have never met will see them and know that it was you. You wear it round your neck and touch it when you are thinking
1 Your grandfather had used it, and his father too. When you roll it out, the lion without a head walks along behind the others and does not seem to miss anything. A trader tells you that he knows that lion, and gives you a better price
#t-theatre
0 A potter two rows in front of you blew his nose into his cloak. After that the satyrs came, and you laughed so much that your ribs hurt. You walk home in the dark with thousands of others, and everybody is talking, and nobody is talking about the price of oil
1 They do not look at what they are eating, and hand you the coins without taking their eyes off the stage. You have heard all of it with your back to it. At night you find that you know whole pieces by heart, and you say them to the empty basket
2+ They drum their heels against the benches, and somebody throws an olive. The actor takes off his mask and looks as if he would like to be somewhere else. You feel powerful for a moment, and then you see his face again on the way home
2- An old man with a stick turns round and looks at you, only that. You make yourself as small as one can on a bench of stone. The next day you hear a donkey driver say that line aloud to his donkey, and it really is good
#t-jury
0 You had changed your mind three times, and that was honest work. When the count is read out, you cannot see from his face whether he moved the stone or not. You buy a small fish with your pay and eat it as slowly as if it were a large one
1 He had tears in his eyes at exactly the right places. At the city gate you meet the other one, who had stammered, and who is now carrying his boundary stone home. You look at the coins in your hand and find them rather heavy
2+ There are two hundred of you, and it was decided by eleven. You work that out at night. The neighbour greets you from now on with a small nod, and you would give a good deal if he would stop doing it
2- You stand where he stood yesterday, and there are two hundred faces and a water clock. You had thought yourself a good speaker. You hear your own voice, and the water runs, and it runs faster than it did for the others
#t-rower
0 You have a cushion of your own, a blister on each finger, and a song in your head that has only two notes. When the flute stops, everybody lets go of the oars at once, and in that silence you can hear the water run along the wood
1 All of them dip at once, and it looks like one animal with many legs. Women are standing beside you, and old men, and nobody waves for long. You carry a sack home that is really too heavy for a man with a bad back, and you hope that nobody sees it
#t-mysteries
0 You remember torches, and a great many people who all breathed in at the same moment, and more than that you do not tell anybody, not even at home. Something in you has become quiet. When you walk over a field, you look at the grain differently
1 You try it with wine, and you try it with a trick. They tell you about blisters on their feet and about how good the bread was on the way back. And then for one moment they look as if somebody had called them from another room
2+ You become more and more careful, for you can see that one of them does not believe you, and he has been there. He does not say anything. He only looks at you in a friendly and rather sad way, and you begin to talk about something else
2- You stand there and hear your own joke read out word for word by a clerk who does not laugh. It is no longer funny. You pay, and you walk home close to the wall, and for some time you do not tell any jokes at all
#t-socrates
0 He thanks you, and seems to mean it, and goes on to the next one. You had known it when you got up that morning. You tell your wife or your neighbour about it, quite angrily, and in the middle of it you begin to ask questions too
1+ It is as though somebody were playing ball with you, and each time he throws it a little higher. Once he has to think. You will tell people about that later: that he stood there with his head on one side, and you could hear a fly
1- And that answers yours, and yours turns out to have been quite a different one. When you leave, you have a feeling as though somebody had tidied up your house and put everything in the street. He waves to you
2 You do not turn round. You load your cart, tie the rope, and stand still with the rope in your hand. It is the rope, you tell yourself, that is work. But the ass is working too, and does it know that? You drive home furious
#t-agoge
0 Somebody in the row next to you counts under his breath. The straw pricks, and you have only one cloak, for summer and winter. You do not say anything to each other. But the next morning you stand side by side, and it stays like that
1+ You have learned to walk on the outside of your feet, and that dogs like dried meat. You share it with the boy who kept watch. It is not stealing, says the older one, it is war, and he almost smiles, and that is the most dangerous thing about him
1- You do not make a sound, for you have seen that they are waiting for that. Afterwards a boy whose name you do not know yet pushes a crust across to you with his foot, without turning his head. You eat it without turning yours
#t-olympics
0 You saw a man from a tiny island run past one from Athens, and thirty thousand people stood up. You saw the great Zeus of ivory and gold sitting in the half dark of his temple, and thought that if he stood up, he would take the roof with him
1+ You remember nothing of the race itself, only the sand, and somebody's breath, and then no longer hearing it. Your father had walked all the way there. He says nothing and keeps touching the leaves with one finger, to see whether they are real
1- It was over in the time that one needs to say a prayer. You had trained for ten months. In the evening you sit beside the one who won, and he is so tired that he falls asleep on your shoulder, and you do not move
2 You hear your own steps in the street. When they come back, they are hoarse, burnt and bitten, and for weeks they talk of nothing else, and you nod. Your barn is full, your roof is tight, and somehow you are the one who has missed something
#t-crossing
0 At first they are only a forest that falls over. After some weeks somebody shouts one word, and sixteen rows turn round like a door, and you are a part of it, and it gives you a cold feeling down your back. In the spring you are to go across
1 They stand in line in front of your shop, boys, most of them, and want them wide, because of the long way. You work at night as well. When the column goes past, you do not look at the faces. You look at the feet, and you know a good many of them
2 "To whom?" asks the soldier. "To whoever can read it," you say. He laughs and puts it in with his bread. You had written what the weather was like here, and what the bread costs, and that you are well. For years you think of it now and then
#t-aristotle
0 He wants to know everything: whether they sleep, who leads them, what they do in the rain. When you do not know something, he is not annoyed, he writes that down as well. You have never thought so much about your own bees as on the way home
1 He stops in front of a puddle and talks about it for as long as it takes to boil an egg. There are young men there from every city in the world. One of them lends you his place in the shade, and you understand every third sentence, and that one stays
2 "That was right," says the one with the broken arm, who was at Chaeronea. You sweep your yard. You know something about bees that perhaps nobody else has noticed, and now it will stay in your yard
#t-grain
0 Your teeth grate on every bite. The children pick out the little stones and lay them in a row on the table, and the smallest one has the most and is proud of it. You had paid a week's wages for it. You do not go there again, or not at once
1 The old man in front of you falls asleep standing up, and you hold on to him by his belt and push him along. When they pour it into your sack, it sounds like rain. You carry it home in front of you with both arms, and you go through the middle of the street
2+ You are not sure that you like it, being thanked so loudly. Among the people standing there is the man's wife. The bread that is baked from it is good and white. You eat it, and you think about her face
2- For a week nobody unloads your goods. Then somebody breaks your shutter in the night, and then it is quiet again, and that is how you know that you have understood each other. The next cart is standing two streets further on
#t-ibis
0 You had bent down quite close to the linen, and it smelled of resin and dust. You hear his steps on the stairs for a long time. You do not tell anybody what you wished for. The way home goes along the river, and there the living ones are walking in the mud
1+ And if there are only feathers, he says, then Thoth will read the feathers. You like him for that, and buy one after all. You weigh it in your hand and are not going to say what you think is in it
1- It becomes quiet round the stall. An old woman draws her shawl over the one that she has just bought, as if it could hear you. You go away without one, and all the way home you have the feeling that something with a long beak is walking behind you
#t-stars
0 The old one next to you has been doing it for forty years, as his father did, and he has never told anybody what it is for. "So that they know it later," he says. In the gap between two clouds you see it, small and very clear, and you write it down, and the price of the barley
1 They have a shelf full of tablets for that. If the moon is dark at the edge, then this; if a dog lies down in front of the gate, then that. You ask whether it is ever wrong. They look at each other. "The sky is never wrong," says one of them. "We are"
#t-dole
0 In front of you is a baker, and behind you a man with a slave to carry it for him. Both of them say that they are really only passing by. At home you put it on the table, and you all stand round it for a while without saying anything
1 You sit on the steps and watch them carry it past. A neighbour whom you have never thought much of comes back again and puts down a bowl of it beside you, without a word. You do not say again that nothing is free
2 He opens the back door at night and measures it out to you with his own hands, and yours are not the only ones held out. You ask whose it was. "The people's," he says, "and you are the people". It bakes like any other grain
#t-gangs
0 You had heard them go past, and then come back faster. The basket was standing in the middle of the street, quite untouched, as though everybody had walked round it. You boil two of them. The tooth is a good one, and you do not know what one does with a tooth
1+ You are given a drink, and a stick, and suddenly you are walking along with them. At the next corner you put the stick down against a wall, tie your shoe very thoroughly, and let them all go past you
1- You learn how fast one can run with a basket. You do not learn how many eggs survive that. In the evening you are sitting on the stairs, with a wet cloth on your eye, and your neighbour tells you that you have to look at the colour of their belts
2+ For the time that one needs to breathe in, nobody in the whole street moves. Yolk runs down somebody's beard. Then a woman laughs up at a window, and then another one, and the two gangs look at each other, and at you, and you run
2- They are united for the first time this year, and one ought to be able to do something with that, you think, lying in the gutter. Somebody picks up the last whole egg, looks at it, and puts it into your hand
#t-fire
0 You hear it fall, and you are standing at the bottom with a child on your arm that is not yours. A woman takes it from you and does not say anything, she only holds on to your sleeve. Nobody can count properly. You go round and ask for names until it is light
1 The cat scratches you from the elbow to the wrist and is alive. You sit on your blanket in the street with everything you own. When it begins to get light, somebody goes from one person to the next and asks about a grey cat, and cries when she sees it
2+ The builders are good, you have to admit that. Half of the house is still standing. In the spring it is built up again, one floor higher, and the rent is higher too, and you pay it to a man whom you have only ever seen in a clean toga
2- One of the five hundred, quite a young one, takes a step forward with his bucket and is held back by the arm. The man in the toga shrugs his shoulders and goes home to his dinner. You will never forget the sound of that night, nor how polite it was
#t-pompey
0 Everybody is cheering, and it carries you along like water. At night you hear the other thing again. Your neighbour says that they were only animals. You say yes. You both look at the wall
1 You see Pompey stand up in his box and sit down again. It does not help the elephants. But you walk home among strangers who have wet faces and are ashamed of it, and nobody talks loudly, and that is rare in this city
2 They stand one above the other, and behind them there is a garden with fountains, and shade that belongs to everybody who sits down in it. You lay your hand on the stone. It is cool. He will not be able to take it with him, you think, and that is a comfort
#t-druid
0 They are about how the soul moves on from one body into another, and about the size of the world, and about who owns the water in a dry year. When you come home, your friends ask you something quite simple, and you catch yourself thinking about it for the length of a verse
1 He says it in such a way that you do not know whether it was an answer or a verse. He has two hundred years of law in his head and picks acorns while he talks. You try to imagine how it all goes out like a lamp if somebody hits that head
2 One of the boys from your village goes. You see him again at a feast, years afterwards; he is standing among the old ones, and he knows you, and nods. You had shared an apple once. Now even the chiefs are silent when he raises his hand
#t-wine
0 It is as high as your hip and has a pointed foot, so you dig that into the ground. Somebody sang, somebody fell into the stream, and two families who had not spoken to each other for years did so. You find that it was a fair price for a chair
1+ In the last village an old man smells it, closes his eyes, and gives you a dog for one cup. You look at him, and you look at the dog. You begin to understand the trader from the south, and it does not make you like him any better
1- It was a cold evening, and then there was a second one. You explain it to the mule. You reach the north with empty jars, a headache and a song that you had not known before, and the jars at least can be sold
2 He shrugs his shoulders and drives on to the next village, and in the evening you can hear them sing there. The old ones say that a man who drinks sweet things sells his field in the end. You all sit and listen, and it is a very good song
#t-cat
0+ He had held on to your arm so tightly that you still see his fingers there in the evening. You go back out of the front door and shout with the others, louder than most of them, so that nobody asks you anything
0- Your cloak is torn, and one of your teeth is loose. They even apologise to you, and one of them brushes off the dust. You do not see the driver again. The cart is still standing there in the evening, and nobody touches it
1 They sit on the floor. The mother holds the empty basket on her knees. She tells you that it was called Honey, and that it always slept on the feet of the one who was ill. You had come out of politeness, and now you have to wipe your eyes yourself
2 You draw the shutter to. The next morning the street has been washed, and everybody is selling onions again. You ask nobody. A small thing is lying in the gutter, a foreigner's sandal, and people step over it
#t-west
0+ She finds the silver when she washes the coat. She sits down with it on her lap, and looks at you, and then goes on washing. At night you are awake when the wind turns, and you listen for something, and it is only the cows
0- You see the mountains of home from below, upside down, past somebody's knees. They carry you up from the shore. Your place at the oar went to a boy whose name you never learned. The farm smells of milk, and you turn your face to the wall for a while
1 One of them calls back that it is the best that he has ever had, and that he will bring you a silver cup for it from an English church. You laugh and count your money. In the autumn you catch yourself looking out to sea all the same, because of the cup
2 It becomes as small as a leaf, and then it is only a place in the water. The cow turns her head and looks at you. "Yes, yes," you say to her. In the winter three families hear what has become of their sons, and yours is sitting at the table and eating
#t-thing
0+ The pig does not thank you for it. Your neighbour comes up to you and gives you his hand, because everybody can see it, and because one has to live next door to each other. You both go home the same way, with the pig between you
0- You had only told the truth, and he had brought witnesses. The old man who knows the law by heart says that you should learn it, he does not say it unkindly. When you walk past his yard, it lifts its head, and that nearly breaks your heart
1 He brings the beer. In the course of the evening it comes out that his pig had been a sow. You both look at the bones for a while. Then he fills up your cup, and you decide that this does not have to come before the thing
2+ He goes home with one eye and you go home with an empty purse, and the pig has got out while all that was going on. It takes you both until dark to find it, and then neither of you is quite sure whose turn it is to be angry
2- The lawspeaker counts it off for you on his fingers, what each blow would have cost if you had been the one who landed it. It would have been cheaper to buy a pig. You suck at the gap and find that he is right
#t-iceland
0+ You had put your own posts into the ground there and knew every stone in the stream. In the summer the sun hardly went down, and your children had red cheeks and wild hair. You still sometimes wake up at home and wonder what is missing, and it is the wind
0- You had been sick for nine days, and you had seen a whale, as long as the ship, and it had looked at you. Everything that you had sold is sold. Your neighbour lets you have your own table back again, for a little more than he had paid for it
1 There are no wolves there, they send word, and there are fish as long as an arm, but there is hardly any timber: bring your door with you. You turn that message over and over in your mind. You look at your door. It is a good door
#t-tafl
0+ You show them once more how you did it, although nobody has asked. In the end somebody puts a mitten over the king. Outside the snow is still falling, and there is nothing in the world that you would have to do before the spring
0- Again it is, and again you see too late that the door on the left had been open the whole time. By midnight you have lost eleven kings. You dream of small men who come from all four sides and are quite friendly about it
1+ You wear it on the way to the cowshed, and on the way back you go once round the house so that it can be seen. After three days you give it back, because it is really very cold, and because one wants to have somebody to play with
1- You run. At home they ask you where your cloak is, and you say that you had been too warm. It hangs on the hook over there for three days, and every time you come in, it hangs so that you have to see it
#t-monks
0 There are lions in it, as somebody draws them who has never seen a lion, and a small cat that eats the letters. You wash your hands before you open it. When the young monk comes for it, he counts the pages, and then he kisses you on both cheeks
1+ You go there at night with a lamp under your cloak. They are heavy, and the light runs round the edge of them. You had only wanted to look at them. You put one back, the smallest one, so that you can say that you did not take everything
1- You are standing there with a spade. "For the turnips," you say. The oldest monk looks at the spade, and at the moon, and then he says that turnips need company, and prays with you beside the hole until sunrise
2 On the tenth day you go back, and everything is as it was, even the bread is still lying on the table, with a mouse beside it. You are all a little ashamed, and very happy. You leave the bundle packed and put it next to the door
#t-money
0 It is your mother's brooch, and the two spoons. The scale goes down, a boy scratches a line, and it is the next one's turn. On the way home you count up how long you would have to work for it again. The old woman opposite is standing at her door and only lifts one eyebrow
1+ It was the third from the well, or the fourth. You go past it every day and do not look at it, and you do that so carefully that your son asks you what is wrong with that stone
1- They do not even get angry. One of them pokes about in the ashes, the second one in the well, and the third one looks where you are looking. You had looked. They leave you one spoon, and he says that it is for your honesty
2+ The first one is the smith, and that counts. By the evening there are thirty who have a spear or something that looks like one from far away. Nobody has decided anything. But nobody walks home with his head down
2- Nobody laughs. You look round: there are scythes, and boys, and one old helmet with a hen's nest in it. You pay like everybody else. But the one who had asked comes to you afterwards and wants to know how one holds a spear
#t-races
0+ You have lost your voice, your hat, and the friend with whom you came. A senator hugs a man who sells fish. For the whole evening the city is blue, and the Greens have closed their shutters, and you sing in front of every one of them
0- You go home through streets that are full of green cloths, and look at your feet. Somebody has the bad taste to be kind to you. You know exactly how it was: the inside horse, at the fifth turn, and you explain it to a wall
1+ In the last round he had been the third, and then a gap opened that was not wider than a door. You shout until something in your neck tears. On the way home everybody is your brother, and in the morning you have eleven new friends and do not know one name
1- That is the only explanation. You all go through it again on the steps, wheel by wheel, until it is dark, and by then you have really won. One of you says that next time one ought to bring stones. You go home before he explains it
2 By the third race they give you what you ask. By the sixth you ask for more. The last one you keep for yourself and sit down on it, and see how the four horses come round the bend, all of them at once, and you forget that you had wanted to go home early
#t-exam
0+ Then he sits down on the pavement, in his good coat. People you do not know congratulate you and tell you about their daughters. You think of the lamp in your room, and of all the winters, and are surprised how small the characters are that make up your name
0- One of them pats you on the arm and says that it is quicker the ninth time. You buy the same cold dumpling at the same stall. On the way home you begin again, with the first line of the first book, and it is still beautiful
1+ You meet him later. He is small and ill-tempered and says that your handwriting is a disgrace. Then he pours you some tea, and says that he had been waiting for thirty years to be able to put up a fight for a paper, and that you should not let it go to your head
1- An old teacher whom you do not know sends you his copy, with remarks in red in the margin, and most of the remarks are: yes. You hang it over your desk. Your family asks you to write down something quite ordinary the next time
2+ The village has forty families and a school with a hole in the roof. You are strict about one thing: that each of them looks at his own paper. They think that you were born like that. In the evenings you read the books once more, and this time properly
2- It is raining, and there are a good many people. You are still holding the brush. The one whose paper it was looks up only for a moment, and there is no anger in his face, only the wish to go on writing. You will never be allowed to sit there again
#t-paper
0 You also know how one takes a stone out of a bladder, and a poem about a garden that you will never get out of your head. The seller lifts your feet up in order to sweep under them. Outside they are calling to prayer, and you walk home as though on deep sand
1+ You see them only when it has been sold, three in the same line. The buyer has already gone round the corner. You think of running after him, and then you think of it lying on a shelf, with your four mistakes in it, when nobody knows any more who you were
1- You watch how it runs, quite slowly, across all that you have written since the new moon. You do not even shout. The seller next door brings you a cloth, and then a new sheet, and says that he had once done it to a book that was not even his own
2 There are openings with names like battles, and one of them is called after a man who had won with it blindfold. Your opponent, who cannot read, takes your vizier while you are telling him about it. He asks whether that has a name too
#t-gun
0 Your cheek is black, and in one ear a cricket is singing that never stops. Beside you a farmer's son is standing who has been doing it for a month and hits a pine cone. You think of the swordsmen with their twenty years of practice, and neither of you says anything
1 You bow to each other. Then you all look at the armour again, for it had belonged to somebody whom you knew by sight. The hole is quite round and no larger than a plum. "Honour," says the oldest one, and puts his finger into it, and goes home
2 He shows it to you, and it does not look like much. He had sawed three of those pipes open before he understood it. "They only had to bring us two of them," he says and hangs it on the wall beside the ploughshares, "and now we make the rest ourselves"
#t-tea
0 You hear the water, and a sleeve, and outside a drop that falls from the roof. One of the guests has burnt down a village; you know that, and he knows that you know it. He turns the bowl twice in his hands and passes it to you. It is still warm
1+ It has been mended, and just there the glaze runs together like rain. You see that he has shown this place to very few people. When you crawl out through the low door, the evening outside seems to you to have been arranged by somebody
1- He thanks you so politely that you only notice it at the gate. There your friend explains it to you, and does it for the whole of the way home. You ask yourself what a bad bowl is doing in such a room, and you suspect that it was waiting for you
2+ When you are invited again, it is standing there with thin golden veins, as though lightning had run through it. It has been given a name, and in the name there is a joke about you. You hold it with both hands, and with your elbows on the ground
2- The water boils. The flower stands there. You see your own knees very clearly. Later you will reckon up how many horses it was, but just now you only hope that somebody will say something, or that there will be an earthquake
#t-tax
0 He asks you why, and you say that he would have found it anyway. "No," he says. He makes the stroke a little shorter than the rope is long. You both look at the rice for a while, as people do who have understood each other
1+ In the evening they bring you some of what grows there, one after the other, as though by chance, because more than one of them has a small field behind some trees. Nobody mentions it. The best way of keeping a secret is that everybody has one
1- It was a heron, and he had always been sitting there. The rope goes in among the trees, and comes out again longer. The one with the brush does not even look at you while he writes. On the next day the heron is there again, and you throw a stone at him
2+ The one with the brush had asked for the recipe for the pickled radish. When they have gone, you walk along the edge of the field with your own rope. They had measured very precisely, only that a rope can hang down a little in the middle, if somebody is full
2- They praise the fish and ask for more of it. Then they take off their sandals and climb down into the lowest corner, where even you have not been since the spring. It was an expensive meal, and you carry the bowls into the kitchen and do not say a word
#t-funai
0 An old man whom nobody had touched for nine years held on to your hand while you did it, and looked at it. At the end of the month you go home, and your family makes you wash at the well for a long time. You let them. You go back there when the leaves fall
1+ He shows it to you, and it is much smaller than the pain was. He says something in his language and hits you on the shoulder, and you understand it exactly. For three days you go about with a thick cheek and tell everybody that it was nothing
1- He is very sorry, and he says so in two languages. Then he takes out the right one as well. When you come home, they ask you how it was, and you hold up two fingers, and they think that you mean it was two coins
2 From the other side you see them carry somebody in, a woman with a cloth over her face, and one of the strangers is holding the cloth so that it does not slip. You go on. You tell it at home, about the cows, and the other thing you do not tell
#t-gion
0 Then it swings back, and the wheels scream, and you are pulling again, and everybody is shouting. Your hands are open from the rope. Your grandmother had told you about the years when there were no towers at all, only burnt ground. You hold up your hands to her when you come home
1 A man with a painted face pays you with a fan. You sit down in the gutter behind your empty tub and see the towers go by above you, with coloured cloths on their sides that move in the wind, and a boy up there drops a flower, right into the tub
2+ The drums come up to you through the tiles, right into your teeth. Somebody next to you, whom you do not know either, passes you half a melon. You see over all the roofs, and between them there are still empty places where nothing has been built again, and the towers go past them
2- You hear it before you feel it. Then you are sitting in a kitchen, in a tub of soaked beans, and a family is looking at you. "It has already begun," says the grandmother after a while. "Come and eat something, and then you can mend that"
#t-coffee
0 The enemy is a student of law, and he plays chess like one. When the call to prayer comes, you all stand up and are surprised that it is getting light. You go to your work, and you have never worked so fast in your life, and nothing of it can be used
1+ Your hands had been shaking so much that the cup rattled. Afterwards an old man with ink on his fingers says that the fourth line is not yours. It is not. He names the poet, and pushes his own cup across to you, and says that they had all begun like that
1- Somebody says "check" just at the most beautiful place. You read it to the end, and more softly, for yourself, and for the boy with the tray, who has stopped behind you. "And then?" he asks. You go home and write down what happened then
2+ They stay for a long time in order to see it all properly, and they order a second one. You sleep in the afternoons. You hear more in one night than the judge does in a month, and you learn to wipe the tables just at the point where you ought not to hear it
2- The smoke rolls down the street, and the whole quarter comes, some with buckets and some only to look. The man from Syria sniffs at your pan and says kindly that there are people who are meant to be guests. He pours you one of his
#t-pirates
0+ You had stood there, thirty farmers with bamboo poles and a gong, and had looked like a hundred. You hear the oars for a while longer. Nobody cheers. In the direction of the next village the sky turns red towards morning, and you put the pole away, and take it out again, and begin to run
0- They come over the wall at the place where it had always been going to be repaired. You remember the gong, and somebody's back, and that you had thought: he does speak like my uncle. Then you are lying among the cabbages, and it is over you like a wave
1+ One of them asks after his mother, who lives two villages further on, and whether her roof still holds. You say that you do not know. He gives you something for her. You have never been so afraid of anybody who said thank you, and you do take it to her
1- At the first cock's crow the soldiers are standing in the yard and ask you what you wanted out there at night with four sacks. You say that you had been fishing. They look at the sacks. It costs you more than the silver was worth, and the silver as well
2 Your neighbour, who had stayed, had been sitting in his well for the whole of the night. He tells you that they had tried your door for a raft. You hang up a mat. In the evening you hear the sea through it, and you put the children to sleep at the back
#t-prayer
0 The boards are bare, and one can still see through the white, if the sun falls on it from the side, that somebody is standing there with a sword and wings. You are not the only one who is looking at that place. Then you all stand up and sing
1 Your wife or your neighbour does not say anything about it, but the next Sunday there are three of you behind the shutter, and the time after that five. You lay out the coins in a row on the table. Somebody says that God must be the only one who is getting nothing out of it
2+ When you milk, you tell her what is new: who is married, who is ill, and who is queen. In the winter your aunt asks to see the hay, and stays in there for a long time, and has straw on her knees when she comes back. Nobody asks anybody anything
2- Two of them carry her out, and it is the churchwarden himself who takes the chicken off her head first, and sets it down quite carefully. You have to say in front of everybody that you are sorry. You are looking at the empty place in the hay while you say it
#t-indies
0+ You build a house with a balcony, and people take their hats off to you. Your nephews want to hear about it, and you tell them about the birds. When they ask what the people there had been like, you get up and see to the fire, although it is burning
0- You lie in a shed by the harbour, and a woman whom you do not know, whose language you do not know either, puts something cool on your forehead. You do not know why she does it. You think of her hand when you think of the Indies, and of nothing else
1 It is grey and lies there in bars like bread, and for each one of them somebody has signed. In the evening you sit on the empty barrels and see how the river carries the big ships down, so slowly that one can walk beside them. You walk along with them as far as the last house
2 He had been there himself, he says, and had owned people himself. He reads out numbers, and then a name, and he stays with that name for a long time. Some go out. When you pass the gold on the altar on your way to the door, you look at it for a while and ask yourself where it came from
#c-lostthing
2- He is not angry about the pot, he says, but about the dog. You have to say sorry to the dog, out loud, in front of everybody. Then he helps you to look for the last piece, which has rolled behind the door
#c-market
1+ At home they ask you what it is for, and you do not understand the question. Your father shakes his head, but in the evening you see him hold it up to the light himself. Years later you will still know exactly where that woman stood
#c-ruler
0- Then the dust settles, and everybody talks at once about what they have seen. Your neighbour swears that {ruler} looked straight at her. You say that you saw the shoe, and for a few days the other children want to hear about nothing else
#c-game
0- The others look at the ground, because they want to go on playing. {rival} wins, and grins at you over their heads. On the way home one of the smaller ones walks beside you for a while and says, very quietly, that they saw it too
1- Everybody shouts at once, and {rival} shouts loudest of all. You have to sit out the next three games on the wall and watch. The worst of it is that until then you had been right
#c-gift
2 The next day you go past again, slowly, on the other side. The person is there and working, and does not look up. But there is a second stool beside the first one, and you are almost sure that it was not there before
#c-hungry
2- You come home with a swollen ear and empty hands. Your mother washes your face and does not ask, because she can see it all. That night she tells you to eat slowly, and she sits beside you until the bowl is empty
#c-war
2- You stand at the corner until you cannot tell his back from the others any more. Then you go in and sit down in his place. Your mother sees it and lets you sit there, that evening and all the evenings after it
#c-river
2+ They lay him on the bank and turn him on his side, and it takes far too long, and then he coughs. His mother holds him so tightly that he complains. Then she sees you, and pulls you in too, wet clothes and all
2- In the evening there is a light in that house, and it burns all night. You stand outside and do not know whether you may go in. An old woman takes your hand and says that you did what you could, and you hold on to that sentence for years
#c-leave
2- Your mother is more cheerful that evening than she has been for weeks. Your brothers and sisters never hear that you asked. Only your father says something about it, much later, when the two of you are alone. He says that he was proud
#empty
0+ One brings a handful of flour, one an onion, and one only salt and a great deal of advice. You make one pot out of it all, and it lasts for longer than you thought. You keep a list in your head of who came, because one day it will be your turn
0- They stand in the door so that you cannot see past them, and you understand that they do not want you to see how little there is. You go from house to house until it is dark. At the last one an old man gives you hot water with something green in it, and you drink it standing
1+ The next morning you hear the shouting two streets away, and somebody else is blamed for it. You could say something. You look at what is left in the bag, and you do not say anything, and it does not taste of much after that
1- They hold you there until everybody has come out to look. In the end somebody says that you are only hungry, and they let you go, but they keep the bread. For weeks people move their baskets to the other side when you walk by
2 You take every job that nobody else wants, and you do it slowly, because your hands shake. In the evening somebody pays you with half of what was agreed, and you are too tired to argue. But there is something in the pot that night, and it is yours
#call
0 You sleep that night among people who snore, pray, or tell the same joke again. In the morning you all walk out past the last houses, and those who stay behind walk beside you for as long as they can. You look back once. Then the road bends
1 You show him how to tie the straps, although you hardly know it yourself. His mother stands beside him and looks at you, not at him. When the war is mentioned after that, you find that you have something to do in another room
2+ You stay where you are until the drums cannot be heard any more, and then for another hour. At home nobody says anything about it. But the woman next door, whose son has gone, does not greet you that day, nor the day after
2- They do not even shout. One of them holds out his hand and pulls you up, and says that everyone tries it once. On the march nobody wants to walk next to you, until the first night of rain, when nobody cares about it any more
#home
0 You learn where they keep their tools, which of their animals bites, and how much they had never told anyone about. Their family brings you food at midday and asks if there is any news. There is none, so you tell them about the animal instead
1 You sit with the others until the light goes, and people talk about everything except the war. Somebody has put a small charm into one of the shoes. You pretend that you have not seen it, and tie up the bundle
2 You count the jars twice and then hide three of them where nobody would look. One neighbour asks you straight out how much you have, and you say less than it is. That night you lie awake and work out how many weeks it would last
#battle
0+ Nobody cheers at first. People sit down where they are and drink, and look at their hands. Then the one beside you begins to laugh and cannot stop, and holds on to your shoulder, and you find out that you do not even know their name
0- You see the sky, and feet, and then the sky again. When you wake up it is evening, and somebody has tied a strip of cloth round you, much too tightly. They tell you that the line held. You try to be glad about it
1+ You drag them by the belt, and they curse you with every step. Behind the line somebody takes them from you, and your arms go on shaking for an hour. That evening they send for you, only to ask what you are called
1- Something hits you from the side, and you both go down. You lie there side by side and hold on to each other until the noise has moved away. When they come with a stretcher, there is only one, and your friend waves them over to you
2+ In a ditch you find three others who have also run, and none of you looks at the rest. After dark you go back one at a time, each with a story. Nobody believes the stories, and nobody asks, because almost everyone has run once
2- You feel the blow before you hear the steps. Then you lie with your face in the grass and do not move, and somebody steps over you. It is night before you dare to lift your head, and you crawl back towards the fires, and hope that they are the right ones
#siege
0 Somebody brings a drum, and somebody has a story that nobody has heard yet. When a child asks when it will be over, all the grown people answer at the same time, and each one says something different. You go home hungry, but you sleep
1 By day you complain about hunger with all the others, and you are good at it. The child next door has begun to stare at your mouth. You wash your face twice before you go out, and still you feel that everybody can smell it on you
2+ From up there you can see their fires, and there are more of them than you had thought. An old man shows you how to breathe when you carry something heavy. When the light comes, nobody has got in, and he divides his piece of bread with you
2- You hear somebody call out, and then you are sitting against the wall, and there is dust in your mouth. They carry you down the same steps that you have carried others down. From your bed you can hear every blow, and you count them
3+ Twice you lie still while somebody walks past, so close that you can hear them chew. When the sun comes up, you look back, and from there it all looks quite small. You think of everybody who is still inside, and then you go on
3- You run, and things fly past you in the dark that you would rather not know about. The ones at the gate pull you in by your clothes, and they are furious. In the morning they show you the holes in your cloak, and there are three
#taken
0+ They go through the house from one end to the other, and one of them eats standing up while he looks round. When they have gone, you put everything back in its place, and there is less of it than before. In the street people nod to each other without a word
0- You are pushed into a line with others, and somebody counts you like animals. You see faces you know at the windows, and nobody waves. You try to remember the street, house by house, while you walk away from it
1+ You show them which well is good and who owns which field, and you tell yourself that somebody has to do it. They are neither kind nor cruel, only busy. In the evening there is more food on your table than before the war, and it is very quiet there
1- One of them asks you to turn round, looks you up and down, and says something to the others in his own language. You walk home through the middle of the street, because all the walls seem to have eyes. It is a long time before you hear the end of it
2+ On the first hill you turn round and look for your roof, and you cannot find it. The road is full of people with bundles, and somebody carries a door. In the first village they give you water, and ask you what happened, and you do not know where to start
2- You leave the road and run for the trees, but horses are faster. They tie your hands in front of you, quite calmly, as if they had done it a hundred times. Behind you your bundle lies open on the road, and somebody is already looking through it
3+ You never meet more than two of the others, and you do not know what they are really called. One night the men with weapons search the whole street, and they search your house too, and they drink your water. After that a stranger puts something into your hand in passing, and it is bread
3- They come before it is light, and they know exactly where to look. They want names from you, and it goes on for a long time. When you are thrown out into the street again, you know that you gave them none, and that somebody else had
#plague
0+ You talk to your neighbour through the wall, every evening at the same time, about nothing much. One evening there is no answer, and then the next evening there is. When you open the door again, the light hurts your eyes, and the street is wider than you remember it
0- It begins with a headache, and by the evening you no longer know what day it is. Somebody holds a cup to your mouth, and you do not see who it is. When you can stand again, your clothes are too big for you
1+ You learn to tell from the door how bad it is in a house. Some of them get well, and you never find out why it was those. A woman whom you had never spoken to before puts a cloth round your shoulders and tells you to go home and sleep, and stands there until you do it
1- Now they come to you, the ones you had carried water to, one in the morning and one in the evening. You hear them talk in the doorway about whether you will live. You would like to know that too. On the fourteenth day you ask for something to eat, and somebody begins to cry
2 In the first village they do not let you in, and they put bread down on the road and step back. You sleep in the open and listen to your own breathing. Every time that somebody coughs, all the others stop talking
#hunger
0 You know now how long you can chew a piece of bread. Everybody has become slow, and even the children sit instead of running about. When somebody says that the ears are filling out, people walk to the edge of the field to see it for themselves
1 The seller does not look at you while he measures it, and you hold the bag closed with both hands all the way home. Three people ask you what you have there. You say that it is sand, and all three know that it is not
2 There is a girl among them who puts half of it away for somebody at home. You act as if you had not seen it, and give her a little more. You go to bed with a stomach that hurts, and yet it is the best evening for weeks
3 They walk in silence, and now and then somebody sits down at the edge and says that they will come after you in a moment. You share your last bread with a stranger who carries a child. When you see the first smoke in front of you, everybody walks faster
#wish-money
0 You put it into two bags, so that it looks like less, and you talk about the weather while you do it. {who} stops at the corner and stands still there for a while. The next morning your step has been swept, and nobody says who did it
1 You carry it over after dark, so that the neighbours have nothing to talk about. {who} makes a mark for every measure, and makes you look at each one of them. At the door you both say at the same moment that there is no hurry
2 You hear the steps go away, more slowly than they had come. It was the truth, or most of it. That evening you count what you have, and then you count it again, and you are no happier for knowing it
#wish-trade
0 For a whole evening {who} talks about nothing but tools, and masters, and what could go wrong. You understand half of it. The others still laugh, but not so loudly now, and one of them asks in secret how you begin such a thing
1 The teacher is strict and says hardly anything, and when a thing is good, says nothing at all. After some weeks {who} brings you the first piece of work, and it is crooked. You put it where everybody who comes in has to see it
2 The matter does not come up again, and that is what is wrong with it. When somebody of that trade walks past, {who} stops talking for a moment. You had good reasons, and you go through them again on the way home
#wish-love
0 {mate} is so nervous that everything has to be said twice, and that is when you begin to like them. There is singing, and somebody old dances who has not danced for years. Late at night {who} comes to sit beside you and only says, "Well?"
1+ {who} speaks about it once more, in the autumn, and laughs, and then does not laugh. You ask if you did wrong. {who} says that you were the only one who said anything at all, and that the others only told it afterwards
1- Nobody is unkind to you. They only stop talking when you come nearer. {mate} brings you the food in person, puts it down in front of you, and says very politely that they hope it is good enough
2 You see the two of them standing at the well together, for much longer than it takes to fetch water. Nobody has given up anything. {who} has begun to count the months, and tells you the number whether you ask or not
#wish-leave
0 You have told each other everything that matters, so you talk about shoes. Then {who} goes on alone, and turns round twice, and you wave both times. At home there is one cup too many on the table, and nobody wants to be the one to put it away
1+ For a time you are very careful with each other. Then one evening {who} tells you what it was like to stand on the road that morning with a bundle, and turn round. You had not known that it had been so close
1- The bed is made, and that is how you know that it is not a mistake. A neighbour saw somebody with a bundle before it was light. You are angry for a week, and after that you begin to ask every traveller which way they have come
2+ They are well, the traveller says, and thinner, and they talk too much about home. You ask him to tell it all again from the beginning. He does it, and adds a little to it, and you know that he does, and you let him
2- All winter you hear how wide the roads are, and how cheap everything is over there. In spring {who} mends the roof. You hold the ladder and say nothing about it, and {who} looks down at you and says, "Next year"
#wish-quarrel
0 You hear the story three more times, and each time {other} is a little worse in it. Some of it cannot be true. When you meet {other} in the street, you have already decided to greet them, and then they are past you
1+ Afterwards both of them claim that they were never really angry. You clear the table and let them talk. {other} stays until late, and at the door the two of them make plans for something, and forget to ask you to come
1- One gets up, then the other does, and the food stands there untouched. You eat it on your own, for three days. What hurts most is that for a moment they agreed with each other, and it was about you
2 You learn to visit one of them in the morning and the other in the evening, and to say nothing about either. It is a great deal of work to stay out of something. In the end you see them laughing together, and nobody has told you about it
#wish-grudge
0+ You say it badly, and you say it twice, and the second time is better. {who} tells you how it looked from the other side, and you had not known half of it. When you leave, it is dark, and {who} gives you a light to take home
0- You stand there for a moment longer with your empty hands. Behind the door somebody asks who it was, and {who} says your name, without a bad word before it or after it. You turn that over in your mind the whole way home
1+ You had meant to say much more, but you see that it is enough and you stop. {who} goes away between two others and does not look back. An old man taps your arm and says that the hard part is not winning, but keeping quiet about it now
1- On the way home you think of three things that would have been good answers. Somebody imitates you behind your back, and somebody laughs, and you do not turn round. It will be a while before you can cross that place without walking faster
2 For a few days people stop talking when you come in, and you say good morning a little louder than usual. Those who know you do not ask. Those who do ask did not want to hear the answer, and you learn to tell the two apart
#debt-own
0 You had put it aside, a little at a time, and had not told anybody how hard it was. Now the place where it stood is empty, and so is the place in your head. {who} offers you something to drink, and for the first time in months you talk about something else
1+ You make a new mark beside the old one, and it stands a little higher. {who} says that it is all right, and looks past you at the wall. You walk home and work out what you could do without, and it is more than you had thought
1- You stand there and look at your feet until it is over. A child asks what you have done, and its mother pulls it away. You have your half a year, and you know that you would have paid almost anything to be given it quietly
2 They come one after the other and say what they saw, and on which day, and what you were wearing. You go on saying no, long after nobody listens any more. {who} does not shout at all, but only looks at you, and then takes the mark off the wall
#debt-other
0 You talk about other things, and {who} stays for longer than either of you had planned. Weeks later there is something in front of your door, wrapped in a cloth, and it is worth far less than the debt. You put it in the best place in the house
1 {who} goes away more upright than they had come. You tell nobody about it, and you ask them to do the same. Now and then you meet, and then {who} tells you, without being asked, how much is there already
2 There was a cooking pot, and a blanket, and something that had belonged to somebody's grandmother. It was your right, and nobody says that it was not. At home you put the things down in a corner, and nobody in your house wants to use them
#vow
0 You nearly put it off once more, and then you just begin. When it is done, the two of you stand beside each other and look at it. You notice how long you had been carrying it about with you, and how light it is to walk home
1 You had prepared a whole speech, and you need only the first sentence of it. {who} is polite for the rest of the visit, and that is hard to bear. At the door you want to promise something else instead, and you bite your tongue just in time
2+ You talk about the harvest, and about somebody's new roof. Once {who} takes a breath as if to say something, and then does not. You go home relieved, and halfway there it comes to you that perhaps they had only wanted to spare you
2- You say that you must have misunderstood each other, and you can hear how that sounds. The others look into their cups. {who} gets up and says that it is good to know such a thing, and you find no answer to that, not even later in bed
`;
(()=>{const M={};let k=null;for(const l of WF_LIFE_THEN.split("\n")){if(!l)continue;if(l[0]==="#"){k=l.slice(1);M[k]={};continue}const i=l.indexOf(" ");M[k][l.slice(0,i)]=l.slice(i+1)}
 window.wfThenAdd=(c,k=c.k)=>{const m=M[k];if(m)(c.o||[]).forEach((o,i)=>{const r=o[2];if(!r)return;for(const [t,x] of [["",r],["+",r.yes],["-",r.no]])if(x?.say&&m[i+t]&&!x.then){x.then=true;x.short=x.say;x.say=x.say+". \u2060"+m[i+t]+"\u2061"}})};
 /* G266: also the cards that the world brings (war, siege, plague, hunger) and the ones made on the spot (wishes of your family, debts, promises) */
 for(const c of WF_LIFE_CARDS.concat(Object.values(WF_LIFE_SPECIAL)))wfThenAdd(c);
 window.WF_LIFE_THEN_MAP=M})();
/* the diary keeps the short line: what stands between the two invisible marks is only for the card */
const wfThenClean=t=>String(t??"").replace(/[\u2060\u2061]/g,""),wfThenShort=t=>String(t??"").replace(/\.?\s*\u2060[^\u2061]*\u2061/g,""),WFThenLog=wfLifeLog;wfLifeLog=function(L,t){return WFThenLog(L,wfThenShort(t))};
const WFThenCard=wfLifeCard;wfLifeCard=function(c,x,L){if(/^(wish-|debt$|vow$)/.test(c.k))wfThenAdd(c,c.k==="debt"?/^You borrowed/.test(c.x)?"debt-own":"debt-other":c.k);return WFThenCard(c,x,L)};
