/* G232: names for Live a Life. They are drawn from names recorded for the culture and roughly the age they stand for (inscriptions, chronicles, tax lists); the people who
   carry them in the game are invented. Where no personal names survive from a people, WF_LIFE_PLAIN gives plain words instead, and the start page says so. */
const WF_LIFE_PLAIN="Rain Dawn Stone River Cloud Star Ember Storm Hill Sand Moon Shell Feather Reed Wind Thorn Root Spark Shade Pebble Drift Thunder Ash Clay Leaf Dusk";
/* key: [men, women, family names put first (optional)] */
const WF_LIFE_NAMES={
 sumer:["Dudu Lugalanda Enentarzi Akurgal Lummatur Enakale Mesanepada Ur-Igalim Lugalkigala Subur","Shasha Baranamtara Dimtur Ninbanda Geme-Bau Puabi Ninhilisu Ashag"],
 greek:["Nikias Demetrios Philon Kallias Lysias Theodoros Timon Aristides Kleon Xanthos Diodoros Hermon Euthymides Phaidros Simon Leon","Myrrhine Lysistrate Kallisto Theano Melitta Archippe Phile Hegeso Mnesarete Nikarete Phanostrate Chairestrate"],
 roman:["Gaius Lucius Marcus Publius Quintus Titus Aulus Gnaeus Sextus Decimus Servius Spurius","Fabia Cornelia Claudia Valeria Julia Tullia Licinia Aemilia Sempronia Terentia Hortensia Servilia"],
 etruscan:["Arnth Larth Vel Aule Laris Avle Sethre Velthur","Ramtha Thana Velia Larthia Thanchvil Fasti Hastia"],
 punic:["Hanno Mago Bomilcar Himilco Gisco Adherbal Bostar Hamilcar Carthalo Maharbal","Arishat Batbaal Elissa Sophonisba Muttunbaal Amotmilqart"],
 persian:["Bagapates Artapanes Farnaka Mithradates Ariaramnes Hydarnes Artabazos Megabyzos Datis Otanes","Artystone Parmys Atossa Amestris Rhodogune Irdabama Stateira Parysatis"],
 parthian:["Orodes Mithridates Pacorus Surena Vologases Monaeses Tiridates Phraates Artabanus","Rhodogune Azate Rinnu Aspasa Ispubarza Siyake"],
 egypt:["Petosiris Pasherenptah Harkhebi Djedhor Wennefer Petiese Ankhhor Nesmin Imhotep Harsiese","Taimhotep Isetweret Tahebet Nitocris Herankh Arsinoe Berenike"],
 gaul:["Dumnorix Divico Lucterius Viridovix Cotus Eporedorix Litaviccus Critognatus Commius Vertico Gutuater Drappes","Litugena Banona Vimpia Adbugissa Epotsorovida Nertomara"],
 briton:["Cassivellaunus Mandubracius Cingetorix Carvilius Segovax Taximagulus Lugotorix","Cartimandua Boudica Senovara Veloriga"],
 german:["Ariovistus Nasua Cimberius Segestes Maroboduus Segimerus Inguiomerus Catualda","Thusnelda Veleda Ganna Albruna"],
 thracian:["Seuthes Sitalces Cotys Medocus Sparadocus Bithus Dizas Mucatra Rhesus Teres","Zia Brila Bendidora"],
 illyrian:["Bato Pinnes Plator Epicadus Gentius Scerdilaidas Verzo Dazas","Teuta Triteuta Etuta Birkenna Temeia Tatta"],
 judea:["Yohanan Yehuda Shimon Eleazar Yonatan Mattityahu Yosef Hillel Menahem Hananiah","Shelamzion Miriam Shlomit Marta Hannah Yohana Shappira"],
 nabatean:["Malichus Obodas Haretat Rabbel Wahballahi Taymu Shullai Aslah","Shaqilat Gamilat Hagiru Huldu Wushuh Kamkam"],
 zhou:["Yan Hui|Zhong You|Ran Geng|Zai Yu|Bu Shang|Min Sun|Gao Chai|Qidiao Kai|Fan Xu|Yuan Xian","Zheng Dan|Xia Ji|Meng Jiang|Qi Jiang|Xuan Jiang|Zhuang Jiang|Bo Ji"],
 han:["An Ping Sheng Wen Fu Yan Guang Cheng Shi Wu","E Ying Yan Zhi Lan Mei Luofu Yi","Zhang Wang Li Zhao Liu Chen Yang Zhou Wu"],
 china:["An Ping Sheng Wen Fu Yi Gui De Zhong Xing","Lan Ying Mei Juan Hui Zhen Yun Lian Rong","Zhang Wang Li Zhao Liu Chen Yang Zhou Wu Xu"],
 india:["Ananda Upali Sudatta Citta Jivaka Assaji Channa Kassapa Sariputta Nanda Punna","Visakha Khema Sujata Patacara Ambapali Nanda Uppalavanna Kisa Soma Dhammadinna"],
 indiamid:["Govinda Narayana Madhava Kesava Vasudeva Damodara Sridhara Mahidhara Harsha Vishnu","Lakshmi Ganga Parvati Kamala Tara Gauri Padma Yashodhara Rudra"],
 tamil:["Nambi Kannan Tevan Cattan Kuttan Arangan Kari Nakkan Aiyan","Nangai Andal Kundavai Avvai Ponni Kuttai Umai"],
 mughal:["Rahim Bayram Salim Farid Ibrahim Yusuf Khusrau Hasan Abdullah Mirza","Gulbadan Salima Hamida Maham Ruqayya Gulrukh Khanzada"],
 norse:["Halfdan Ketil Thorstein Ulf Bjorn Gunnar Sigurd Hastein Orm Thorolf Eyvind Grim","Aud Gudrun Thora Astrid Ragnhild Sigrid Asa Thyra Hallgerd Yngvild"],
 saxon:["Wulfstan Beorhtric Ceolwulf Eadwulf Osric Cuthred Aldred Wiglaf Leofric Eadric","Aethelburh Eadgyth Wynflaed Hild Cyneburh Leofgifu Aelfgifu Osburh"],
 frank:["Odo Robert Hugh Lambert Adalhard Gerard Bernard Warin Thierry Fulk","Ermentrude Judith Richildis Adelaide Gisela Engelberga Bertha Waldrada"],
 gael:["Aed Niall Conchobar Cormac Flann Donnchad Muirchertach Colman Fergal","Gormlaith Eithne Muirenn Brigit Derbforgaill Dunlaith Cacht Ailbhe"],
 welsh:["Rhodri Merfyn Anarawd Cadell Gwriad Hywel Idwal Meurig","Nest Angharad Prawst Elen Gwenllian Tangwystl"],
 slavic:["Rostislav Mojmir Slavomir Pribina Trpimir Domagoj Mutimir Vlastimir Borivoj","Ludmila Draga Mila Radoslava Desislava Ljuba Vesna"],
 byzantine:["Theodore Nikephoros Leo Constantine Michael Basil Photios John Stephen Symeon","Theodora Irene Eudokia Thekla Anna Zoe Helena Euphrosyne"],
 armenian:["Ashot Smbat Bagrat Grigor Sahak Vahan Tigran Gagik","Mariam Shushan Sahakanush Sophia Hripsime Katranide"],
 georgian:["Luarsab Svimon Giorgi David Levan Bagrat Ashot Guaram","Ketevan Tamar Nestan Mariam Elene Rusudan"],
 arabic:["Ahmad Yusuf Hasan Ali Ibrahim Umar Khalid Jafar Sulayman Dawud Musa Salih","Fatima Zaynab Maryam Khadija Aisha Safiyya Rayhana Layla Umm-Kulthum"],
 berber:["Maysara Yunus Aflah Midrar Salih Ilyas Tashfin Yusuf","Kahina Fatima Kanza Tamima Zaynab Maryam"],
 japan9:["Narihira Yukihira Muneyori Tokihira Kiyomaro Yoshinari Tsunesada Okikaze","Komachi Ise Takaiko Yoshiko Kusuko Akirakeiko"],
 sengoku:["Jirō Tarō Saburō Tōkichirō Magoichi Shinzaemon Genzaburō Hikosaburō Kansuke Yosuke Matabei Gorō","Nene Matsu Ichi Kichō Hatsu Tsuru Tatsu Sen Kiku Kame Yuki"],
 joseon:["Dolsoe Makdong Eokswe Mongdol Chunsam Mansu Kkeutsoe","Samwol Owol Gannan Eonnyeon Guwol","Kim Yi Pak Choe Jeong"],
 silla:["Bogo Yeon Myeong Ujing Gyunjeong Wihong","Uimyeong Jeonghwa Jeongmok Munui"],
 vietnam:["Văn Hùng|Văn An|Văn Lương|Văn Khoan|Bá Thông|Đình Kiên","Thị Lan|Thị Hoa|Thị Mai|Thị Bích|Thị Ngọc|Thị Thanh","Nguyễn Trần Lê Phạm Đặng Vũ"],
 spain:["Juan Pedro Diego Alonso Francisco Miguel Hernando Lope Martín Cristóbal","Isabel Catalina Ana Juana María Leonor Beatriz Teresa Inés"],
 portugal:["João Pedro Duarte Manuel Vasco Fernão Diogo Álvaro Gaspar","Beatriz Isabel Maria Catarina Inês Leonor Guiomar"],
 italian:["Giovanni Marco Lorenzo Pietro Antonio Cosimo Francesco Matteo Bartolomeo","Lucrezia Caterina Giulia Bianca Maddalena Isabella Ginevra Lucia"],
 deutsch:["Hans Jörg Heinrich Klaus Ulrich Peter Martin Konrad Matthes","Anna Barbara Margarethe Katharina Ursula Elisabeth Apollonia Dorothea"],
 dutch:["Jan Willem Pieter Cornelis Dirk Adriaan Hendrik Gerrit","Griet Anna Katelijne Maria Lijsbeth Neeltje Margriet"],
 english:["John Thomas William Richard Robert Henry Edward Nicholas Hugh Ralph","Elizabeth Agnes Joan Alice Margaret Anne Katherine Cecily"],
 french:["Jean Pierre Jacques Guillaume Antoine François Nicolas Étienne","Marie Jeanne Marguerite Catherine Françoise Anne Perrette"],
 russian:["Ivan Fyodor Vasily Andrei Semyon Grigory Mikhail Yakov","Anastasia Marfa Evdokia Ulyana Praskovya Irina Agrafena"],
 polish:["Jan Stanisław Mikołaj Andrzej Jakub Wojciech Maciej","Zofia Katarzyna Anna Barbara Jadwiga Agnieszka Elżbieta"],
 nordic:["Nils Lars Erik Olof Peder Jens Anders Knut","Karin Kerstin Anna Birgitta Margareta Ingeborg Elin"],
 romanian:["Ion Petru Ștefan Radu Vlad Mircea Toma Stan","Elena Maria Ruxandra Chiajna Ana Stanca Neaga"],
 magyar:["János Mihály István György Péter András Balázs","Anna Borbála Erzsébet Ilona Katalin Dorottya"],
 ottoman:["Mehmed Ahmed Hasan Mustafa Hüseyin Murad Yusuf İbrahim Ali","Ayşe Fatma Hatice Mihrimah Emine Zeynep Hüma"],
 safavid:["Ismail Rustam Abbas Husayn Yaqub Farrukh Sam Qasim Haydar","Golnar Maryam Zaynab Shahrbanu Khadija Pari Mahin"],
 mongol:["Altan Bayan Barsbolad Engke Batu Dayan Buyan Khutughtai","Mandukhai Altani Alaghai Khulan Checheyigen Temülün"],
 ethiopian:["Galawdewos Minas Yohannes Tekle Gebre Sarsa Zara Yaqob","Eleni Sabla Walatta Maryam Seble Amata"],
 sahel:["Musa Idris Dawud Ali Umar Kanta Ishaq Mahmud","Amina Aisha Fatima Zaynab Kasa Maryam"],
 kongo:["Afonso Diogo Pedro Álvaro Henrique Bernardo","Isabel Leonor Maria Ana Catarina"],
 inca:["Titu Sayri Tupac Poma Huaman Rumi Atoc Manco","Cusi Chimpu Ocllo Cura Quispe Anahuarque"],
 malay:["Ahmad Ali Mansur Mahmud Ibrahim Umar Hassan","Fatimah Aminah Puteh Halimah Zaynab Maryam"]
};
/* Which names fit a land: by its own id first, then by its culture group (the same groups as the pictures), for each age. Anything not listed uses the plain words. */
const WF_LIFE_WHOSE={
 sumer:{"*su":"sumer"},
 greece:{"*":"greek","*it":"etruscan",ROM:"roman",ITA:"",VEN:"",SIC:"","*ph":"punic",PER:"persian",ODR:"thracian",GET:"thracian",TRI:"thracian",ILL:"illyrian","*cn":"zhou",SHU:"","*in":"india",SIN:"",KAL:"",LKA:""},
 alexander:{"*":"greek",ETR:"etruscan",ROM:"roman",SAM:"","*ph":"punic",PER:"persian",ODR:"thracian",GET:"thracian",TRI:"thracian",ILL:"illyrian",TAU:"illyrian",EGY:"egypt","*cn":"zhou",SHU:"","*in":"india",SIN:"",KAL:"",LKA:""},
 caesar:{"*it":"roman","*":"greek",AED:"gaul",ARV:"gaul",SEQ:"gaul",HEL:"gaul",BEL:"gaul",VNT:"gaul",CEL:"gaul",NOR:"gaul",GLT:"gaul",BOI:"gaul",CAT:"briton",BRI:"briton",SUE:"german",GER:"german",DAC:"thracian",ODR:"thracian",ILL:"illyrian",PAN:"illyrian",EGY:"egypt",PTH:"parthian",ELY:"parthian",CHC:"parthian",ADI:"parthian",ATR:"parthian",ARN:"parthian",COM:"parthian",JUD:"judea",NAB:"nabatean",NUM:"punic",HAN:"han",MAG:"india",SAT:"india",KAL:"india",LKA:"india",GAN:"india",PDY:"tamil",CHO:"tamil",CHE:"tamil"},
 vikings:{"*no":"norse",KYV:"slavic",EIR:"gael",SCT:"gael",NHU:"saxon",MCI:"saxon",EAG:"saxon",WES:"saxon",FRW:"frank",FRE:"frank",LOT:"frank",ITK:"frank",WAL:"welsh",CNW:"welsh",STC:"welsh",BRT:"welsh",BYZ:"byzantine",CRS:"byzantine",CLB:"byzantine",GMV:"slavic",HRV:"slavic",SRB:"slavic",PNN:"slavic",BLG:"slavic",BOH:"slavic",GEO:"georgian",ABK:"georgian",ARM:"armenian","*is":"arabic",MDR:"berber",IDR:"berber",RST:"berber",BRG:"berber",LIB:"berber",ARB:"arabic",TNG:"china",GYI:"china",ANN:"china",PJB:"indiamid",NPL:"indiamid",ECH:"indiamid",KSL:"indiamid",BHM:"indiamid",PRA:"indiamid",RAS:"indiamid",PLA:"indiamid",KMP:"indiamid",KSM:"indiamid",WGA:"indiamid",PLV:"tamil",CHO:"tamil",CRA:"tamil",PDY:"tamil",JPN:"japan9",SLL:"silla"},
 samurai:{"*jp":"sengoku",RYU:"","*mu":"mughal","*is":"arabic",MNG:"china",MAC:"vietnam",LEE:"vietnam",JOS:"joseon",SPA:"spain",NAV:"spain",NSP:"spain",PER:"spain",GOA:"portugal",POR:"portugal",MZB:"portugal",BZL:"portugal",MIL:"italian",SAV:"italian",NAP:"italian",FLO:"italian",POP:"italian",VEN:"italian",SWI:"deutsch",HRE:"deutsch",SAX:"deutsch",PRU:"deutsch",HAB:"deutsch",LIV:"deutsch",LOW:"dutch",FRA:"french",ENG:"english",SCO:"english",IRL:"gael",RUS:"russian",DCS:"russian",POL:"polish",SWE:"nordic",DEN:"nordic",MOL:"romanian",WLC:"romanian",TRA:"magyar",KRT:"georgian",IMR:"georgian",OTT:"ottoman",CRI:"ottoman",SAF:"safavid",BUK:"safavid",KHV:"safavid",TUM:"mongol",CHA:"mongol",ETH:"ethiopian",SON:"sahel",MLI:"sahel",BOR:"sahel",HAU:"sahel",KON:"kongo",INC:"inca",JOH:"malay",BNT:"malay",DMK:"malay",ACH:"malay",TER:"malay",BRU:"malay",SUL:"malay",MGD:"malay",ALG:"ottoman",RAJ:"indiamid",ORI:"indiamid",VIJ:"indiamid",NPL:"indiamid",MDU:"tamil",JAF:"tamil",GON:"indiamid",KCH:"indiamid"}
};
function wfLifePool(id){const M=WF_LIFE_WHOSE[WFScenarioKey]||{},st=wfSceneStyle(id)??"-",k=M[id]??M["*"+st]??"";return WF_LIFE_NAMES[k]?k:""}
function wfLifeNameList(id,sex){const P=WF_LIFE_NAMES[wfLifePool(id)],t=P?P[sex==="f"?1:0]:WF_LIFE_PLAIN;return t.split(t.includes("|")?"|":" ").map(x=>x.replace("Umm-Kulthum","Umm Kulthum"))}
/* family: the family name to keep (a child or brother shares it), used only where it is written first. */
function wfLifeName(id,sex,taken=[],family){const P=WF_LIFE_NAMES[wfLifePool(id)],L=wfLifeNameList(id,sex),free=L.filter(x=>!taken.some(t=>t===x||t.endsWith(" "+x))),g=(free.length?free:L)[Math.floor(Math.random()*(free.length||L.length))];
 if(!P?.[2])return g;const F=P[2].split(" ");return (family||F[Math.floor(Math.random()*F.length)])+" "+g}
function wfLifeFamilyName(id,name){return WF_LIFE_NAMES[wfLifePool(id)]?.[2]?String(name).split(" ")[0]:null}
