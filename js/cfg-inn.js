"use strict";
/* ================= 行業設定檔：旅宿 =================
   格式見 cfg-core.js。這一行另外有：
     goods       賣的東西（客房等級），只給畫面和檢查用，不會變成軟體產品
     licenses    證照：cost 多少錢、days 幾天、need() 回傳還缺什麼、gives 拿到之後可以做什麼
     happen      這一行的小事件，格式跟 BIZEV 一樣
     tutorial.build  開張前要蓋的東西，照順序 */
CFG.inn={
  info:{name:"旅宿",ic:"bed",tone:"#d5e4f5",d:"自己蓋客房和接待大廳，把房間打掃乾淨、訂好價錢，讓客人願意再來。",start:"兩塊空地和一筆開辦費，客房、大廳都要自己蓋",goal:"撐過第一個淡季",hard:2},
  start:{log:"先把接待大廳和客房蓋好，再開張吧",need:["recep","maid"],first:"in2_tour",team:["recep","maid","resv"],skill:[46,45,42],land:["33"],
    shop:{cash:22000,d:"接手一間小旅宿，把房間打掃乾淨、訂好價錢，讓客人願意再來。",flow:"店已經能營業。先定房價，等第一組客人上門",start:"一間能營業的小旅宿：接待大廳、兩間雙人房、一間家庭房、布草清潔間、員工休息室，還有停車格",log:"前一位老闆把鑰匙交給你，三間客房都打掃好了",
      rooms:[
        {t:"guest",at:[0,0,3,3],door:[["h",2,3]],win:[["h",0,3]],put:"dbed gbath"},
        {t:"guest",at:[3,0,3,3],door:[["h",5,3]],win:[["h",3,3]],put:"dbed gbath"},
        {t:"guest",at:[7,0,4,3],door:[["h",10,3]],win:[["h",7,3]],put:"dbed sbed gbath"},
        {t:"linen",at:[11,0,3,3],door:[["h",13,3]],put:"mcart linensh"},
        {t:"staffrm",at:[10,4,4,3],door:[["h",13,7]],win:[["h",11,7]],put:"locker dine cooler"},
        {t:"ihall",at:[3,4,5,3],door:[["h",7,7]],win:[["h",4,7],["h",5,7]],put:"recdesk:2 armchair"}],
      items:[["parkc",15,4]],
      take:[
        {t:"定今晚的房價",x:"房價太高沒人來，太低賺不到錢。到「專案 → 事業」看平日、週末、旺季各賣多少。",go:"proj:biz",keep:"用現在的房價",now:function(L){return [L.price,Object.keys(L.tp||{}).map(function(g){return L.tp[g].p;})];}},
        {t:"迎接第一組客人",x:"時間開始走了。今天晚上客人會到大廳辦入住，不用你操作。",run:1,go:"proj:biz",ok:function(L){return L.m.s>0||!!L.tn&&L.tn.sold>0;}},
        {t:"退房後，打掃房間",x:"客人退房之後，房務人員會去打掃。還沒打掃的房間不能再賣。",go:"proj:biz",ok:function(L,T){return G.day>T.d&&L.dk.length<Math.max(1,L.rooms);}},
        {t:"看看團體訂單",x:"到「專案 → 案子」。接了訂單會先收訂金，那幾天的房間要留給他們。",go:"proj:offer",keep:"知道了"}]}},
  roles:[
    {id:"recep",layer:"core",w:2.4,pay:.85,wear:"vest",hue:"blue",skills:{desk:"櫃台",lang:"外語",calm:"應變",sell:"加購"},name:"櫃台接待",short:"櫃台",color:"#6f9fd0",out:"rec",outName:"接待",ic:"bell",desc:"辦入住、退房，客人有問題都找他。人手夠，評價才會高"},
    {id:"maid",layer:"core",w:2.4,pay:.72,wear:"maid",hue:"green",skills:{bed:"鋪床",bath:"清潔",fast:"速度",eye:"細心"},name:"房務人員",short:"房務",color:"#7cc0a2",out:"hkp",outName:"房務",ic:"bed",desc:"打掃客房、換床單。沒打掃的房間不能賣"},
    {id:"resv",layer:"core",desk:1,w:1.8,pay:.95,wear:"headset",hue:"purple",skills:{price:"訂價",web:"訂房網站",talk:"業務",data:"數據"},name:"訂房專員",short:"訂房",color:"#9a8fd8",out:"rsv",outName:"訂房",ic:"calendar",desc:"接電話、管訂房網站，讓房間賣得更滿"},
    {id:"fixer",layer:"support",w:1,pay:1,wear:"cap",hue:"orange",skills:{pipe:"水電",ac:"冷氣",wood:"木工",fire:"消防"},name:"維修技師",short:"維修",color:"#d98b3e",out:"fixr",outName:"維修",ic:"tool",desc:"房間不容易變舊，評價 +，水電費 −",when:"有 4 間客房",cov:function(){return 20+indN("guest")*4;},when2:function(){return indN("guest")>=4;}},
    {id:"bfcook",layer:"support",w:1,pay:.9,wear:"chef",hue:"grey",skills:{egg:"蛋料理",bread:"烘焙",soup:"湯品",fresh:"食材"},name:"早餐廚師",short:"早餐",color:"#e6c15a",out:"bfc",outName:"早餐",ic:"dish",desc:"做早餐。有早餐餐廳才派得上用場，房價和評價都 +",when:"蓋好早餐餐廳",cov:function(){return 20+indN("guest")*2.5;},when2:function(){return roomsOf("bfroom").length>0;}},
    {id:"nite",layer:"support",w:1,pay:.9,wear:"vest",hue:"purple",skills:{desk:"櫃台",safe:"安全",calm:"應變",lang:"外語"},name:"夜班櫃台",short:"夜班",color:"#5f6fa8",out:"ngt",outName:"夜班",ic:"moon",desc:"半夜也有人幫忙，評價 +，比較少出事",when:"有 5 間客房",cov:function(){return 42;},when2:function(){return indN("guest")>=5;}},
    {id:"innmgr",layer:"mgmt",w:.5,pay:1.5,wear:"suit",hue:"gold",skills:{lead:"帶人",serv:"服務",cost:"成本",rev:"收益"},name:"館長",short:"館長",color:"#c5872a",out:"imgr",outName:"管理",ic:"key",desc:"大家做事更順，接待和房務都更有效率",when:"拿到旅館業登記",cov:function(){return 40+indN("guest")*1.5;},when2:function(){return indLic("hotel");}},
    {id:"innbr",layer:"mgmt",w:.4,pay:1.7,wear:"suit",hue:"pink",skills:{brand:"品牌",pr:"公關",ota:"通路",exp:"體驗"},name:"旅宿品牌總監",short:"品牌",color:"#df6a93",out:"ibr",outName:"品牌",ic:"star",desc:"直接來訂房的人變多，少付訂房網站的抽成",when:"中型企業",cov:function(){return 55+G.stage*10;},when2:function(){return G.stage>=2;}},
    {id:"sal",layer:"support"},{id:"mkt",layer:"support"},{id:"hrs",layer:"support"},{id:"law",layer:"support"},{id:"fin",layer:"support"}
  ],
  rooms:[
    {id:"ihall",layer:"core",size:[15,3,4],good:44,need:"recdesk:2 armchair",plus:"recdesk*2 sofa*2 armchair*3 keyrack*1 lugg*2 tea*1 coffee*1 d_plant",dim:[5,3],
      name:"接待大廳",office:true,roles:["recep","resv","nite","innmgr","innbr","mkt","sal"],bonus:.15,cost:1500,up:120,stage:0,tone:"#d5e4f5",ic:"bell",desc:"客人在這裡辦入住。沒有大廳就不能營業"},
    {id:"guest",layer:"core",size:[9,3,3],good:28,need:"sbed gbath",plus:"dbed*2 sbed*2 tvset*1 gdesk*1 sofa*1 armchair*1 aircon*1 d_lamp d_plant",dim:[3,3],auto:"dbed gbath",
      name:"客房",cost:400,up:45,stage:0,tone:"#f3dfc6",ic:"bed",desc:"一間就是一間房。床和大小決定是單人房、雙人房、家庭房還是套房"},
    {id:"linen",layer:"core",size:[9,3,3],good:30,need:"mcart linensh",plus:"mcart*3 linensh*2 washm*2 cabinet*1",dim:[3,3],
      name:"布草清潔間",office:true,roles:["maid"],bonus:.15,cost:800,up:90,stage:0,tone:"#d8f1df",ic:"bed",desc:"放乾淨的床單、毛巾和房務推車，房務人員在這裡準備"},
    {id:"laundry",layer:"support",size:[12,3,4],good:36,need:"washm:2",plus:"washm*4 linensh*2 rackl*1",dim:[4,3],
      name:"洗衣房",cost:4000,up:200,stage:0,tone:"#cfe6ee",ic:"drop",desc:"自己洗床單：每間的備品費 −35%，房務多清一成"},
    {id:"bfroom",layer:"support",size:[15,3,4],good:48,need:"bfbar dine",plus:"dine*4 bfbar*1 coffee*1 fridge*1 d_plant",dim:[5,3],
      name:"早餐餐廳",office:true,roles:["bfcook"],bonus:.15,cost:4500,up:220,stage:0,tone:"#fce0c0",ic:"dish",desc:"可以提供早餐，房價和評價都 +"},
    {id:"fixroom",layer:"support",size:[9,3,3],good:28,need:"wbench",plus:"wbench*1 tool*1 cabinet shelf",dim:[3,3],
      name:"維修間",office:true,roles:["fixer"],bonus:.15,cost:2000,up:110,stage:0,tone:"#f6dcb8",ic:"tool",desc:"維修技師的地方，房間壞了馬上修"},
    {id:"staffrm",layer:"support",size:[9,3,3],good:30,need:"locker dine cooler",plus:"locker*6 dine*1 cooler*1 vending*1 sofa*1 armchair*2 coffee*1 d_plant",dim:[4,3],
      name:"員工休息室",cost:1200,up:80,stage:0,tone:"#e6dcf0",ic:"staff",desc:"員工換衣服、吃飯、休息的地方。每多一個更衣櫃，就能多聘 4 個人，也會多一點人來應徵"},
    {id:"gift",layer:"front",size:[9,3,3],good:30,need:"souvsh:2",plus:"souvsh*4 glass*1 d_plant",dim:[3,3],
      name:"伴手禮區",cost:2500,up:120,stage:0,tone:"#f8da8a",ic:"gift",desc:"住一晚的客人，平均會多買一些東西"},
    {id:"spa",layer:"front",size:[20,4,5],good:60,need:"onsen",plus:"onsen*1 bench2*2 d_plant tree*1 light*1",dim:[5,4],
      name:"溫泉池",cost:22000,up:700,stage:1,tone:"#a3dbb6",ic:"drop",desc:"所有房間的房價 +12%，評價 +，冬天的客人變多"},
    {id:"banq",layer:"front",size:[30,5,6],good:80,need:"dinel:2 podium",plus:"dinel*4 speaker*2 light*2 bdrop*1 d_plant",dim:[6,5],
      name:"宴會廳",cost:48000,up:1300,stage:2,tone:"#e8def6",ic:"star",desc:"團體訂單的價錢 +20%，每週有人來辦喜酒"},
    {id:"open",layer:"support"},{id:"boss",layer:"front"},{id:"meeting",layer:"support"},{id:"sales",layer:"support"},{id:"mkt",layer:"support"},{id:"pantry",layer:"support"},{id:"lounge",layer:"support"},{id:"canteen",layer:"support"},{id:"hr",layer:"support"},{id:"finroom",layer:"support"},{id:"legal",layer:"support"},{id:"gym",layer:"support"},{id:"garden",layer:"front"}
  ],
  /* st：站著工作的地方（seat 是站的位置、face 面向哪裡）；yard：只能放室外 */
  furniture:[
    {id:"recdesk",name:"接待櫃台",cost:700,w:2,h:2,seat:[1,.62],face:2,stand:1,wall:1,solid:[[0,1,2,.95]]},
    {id:"sbed",name:"單人床",cost:320,w:1,h:2,wall:1},{id:"dbed",name:"雙人床",cost:500,w:2,h:2,wall:1},
    {id:"gbath",name:"衛浴",cost:600,w:1,h:2},{id:"tvset",name:"電視",cost:350,w:1,h:1},{id:"gdesk",name:"小書桌",cost:220,w:1,h:1},
    {id:"mcart",name:"房務推車",cost:380,w:2,h:2,seat:[1,1.5],face:0,stand:1,wall:1,solid:[[.1,0,1.8,1]]},
    {id:"linensh",name:"布草架",cost:420,w:2,h:1},{id:"washm",name:"洗衣機",cost:900,w:1,h:1},
    {id:"bfbar",name:"早餐台",cost:1300,w:2,h:2,seat:[1,.62],face:2,stand:1,wall:1,solid:[[0,1,2,.95]]},
    {id:"wbench",name:"維修台",cost:700,w:2,h:2,seat:[1,1.5],face:0,stand:1,wall:1,solid:[[0,0,2,1]]},
    {id:"locker",name:"更衣櫃",cost:260,w:1,h:1,wall:1},{id:"aircon",name:"冷氣",cost:1600,w:1,h:1,wall:1},{id:"keyrack",name:"鑰匙櫃",cost:260,w:1,h:1,pt:.4},{id:"lugg",name:"行李車",cost:240,w:1,h:1},
    {id:"souvsh",name:"伴手禮架",cost:650,w:2,h:1,pt:.4},{id:"onsen",name:"岩石浴池",cost:8000,w:4,h:3,pt:2,solid:[[.1,.2,3.8,2.6]]},
    {id:"innsign",name:"旅館招牌",cost:1000,w:2,h:1,out:1,yard:1,solid:[[.1,.4,1.8,.5]]},{id:"parkc",name:"停車格",cost:600,w:2,h:3,out:1,yard:1,solid:[]}
  ],
  /* 客房等級：r 一晚多少錢、n 住幾個人 */
  goods:[
    {id:"single",name:"單人房",r:120,n:1,d:"一張單人床"},{id:"double",name:"雙人房",r:185,n:2,d:"一張雙人床，或兩張單人床"},
    {id:"family",name:"家庭房",r:265,n:4,d:"12 格以上，雙人床再加一張床"},{id:"suite",name:"套房",r:410,n:2,d:"16 格以上，雙人床加沙發"}
  ],
  contracts:[
    {id:"in2_tour",name:"旅行團訂房",need:{rsv:.6,rec:.4},sizes:[0,1],lv:1,want:{rsv:"talk",rec:"desk"}},
    {id:"in2_guide",name:"在地導覽行程",need:{rec:.7,rsv:.3},sizes:[0,1],lv:1,soc:1,want:{rec:"lang",rsv:"web"}},
    {id:"in2_crew",name:"劇組包房",need:{hkp:.6,rec:.4},sizes:[0,1],lv:1,want:{hkp:"fast",rec:"calm"}},
    {id:"in2_long",name:"商務長住",need:{rsv:.5,hkp:.5},sizes:[0,1],lv:1,want:{rsv:"talk",hkp:"eye"}},
    {id:"in2_corp",name:"公司員工旅遊",need:{hkp:.5,rsv:.5},sizes:[1],lv:2,want:{hkp:"bed",rsv:"talk"}},
    {id:"in2_wed",name:"婚禮包棟",need:{rec:.5,hkp:.5},sizes:[1,2],lv:2,want:{rec:"calm",hkp:"eye"}},
    {id:"in2_conf",name:"研討會住宿",need:{rsv:.5,rec:.5},sizes:[2],lv:3,want:{rsv:"data",rec:"desk"}},
    {id:"in2_vip",name:"貴賓接待",need:{rec:.7,hkp:.3},sizes:[2,3],lv:3,want:{rec:"lang",hkp:"eye"}},
    {id:"in2_fest",name:"城市節慶住宿",need:{hkp:.6,rsv:.4},sizes:[3],lv:4,ind:"gov",soc:3,want:{hkp:"fast",rsv:"web"}},
    {id:"in2_game",name:"國際賽事選手村",need:{hkp:.6,rec:.4},sizes:[4],lv:5,ind:"gov",want:{hkp:"bath",rec:"lang"}}
  ],
  products:[],
  licenses:[
    {id:"home",name:"民宿登記",cost:0,days:0,auto:1,gives:"最多可以賣 5 間房"},
    {id:"hotel",name:"旅館業登記",cost:5000,days:10,gives:"最多可以賣 14 間房，可以找館長",need:function(L){return L.rooms<5?"先蓋到 5 間客房":!staffOf("recep").length?"要有櫃台接待":"";}},
    {id:"fire",name:"消防安檢",cost:15000,days:14,gives:"客房數量沒有上限",need:function(L){return !indLic("hotel")?"先拿到旅館業登記":!staffOf("fixer").length?"要有維修技師":"";}},
    {id:"food",name:"食品衛生登記",cost:800,days:5,gives:"可以供應早餐",need:function(){return roomsOf("bfroom").length?"":"先蓋早餐餐廳";}},
    {id:"spring",name:"溫泉標章",cost:6000,days:14,gives:"溫泉池可以開放",need:function(){return roomsOf("spa").length?"":"先蓋溫泉池";}}
  ],
  happen:[
    ["inn","客人把房卡沖進馬桶","他說：「我只是想看看會不會浮起來。」",[["請人來通馬桶","花錢，評價 +",{m:-.5,q:{rv:2}}],["用鐵絲自己勾","士氣 +，評價 −",{mor:3,q:{rv:-1}}]]],
    ["inn","一隻貓住進了接待大廳","牠睡在登記簿上面，誰來都不讓開。",[["讓牠當館長","評價 +、知名度 +",{q:{rv:3},bra:2}],["幫牠找一個家","社會形象 +",{soc:3}]]],
    ["inn","客人說枕頭太高","換了四種，他最後說：「還是家裡的好。」",[["準備枕頭菜單","花錢，評價 +",{m:-1,q:{rv:4}}],["請他把枕頭帶來","",{mor:1}]]],
    ["inn","半夜的消防警報","有人在房間裡烤魷魚。",[["請大家喝熱巧克力","花錢，評價不會掉",{m:-.6,soc:1}],["請他開窗戶","評價 −",{q:{rv:-3}}]]],
    ["inn","旅遊部落客來住了","他一進門就先拍了四十張照片。",[["升等成最好的房間","花錢，知名度 +",{m:-1,bra:4,q:{rv:2}}],["跟平常一樣招待","評價 +",{q:{rv:1},rep:1}]]],
    ["inn","退房之後，房間多了一幅畫","客人在便條紙上寫：「謝謝，這幾天我又會笑了。」",[["裱起來掛在大廳","士氣 +、評價 +",{mor:4,q:{rv:2}}],["寫一封信回他","社會形象 +",{soc:3}]]]
  ],
  events:[{id:"raise"},{id:"poach"},{id:"angel"},{id:"seriesA"},{id:"press"},{id:"typhoon"},{id:"trip"},{id:"flu"},{id:"coffee"},{id:"party"},{id:"holiday"},{id:"power"},{id:"cityfest"},{id:"conflict"},{id:"safety"}],
  kpis:[
    {id:"revpar",name:"每間房每晚收入",f:"money",tip:"把沒賣掉的房間也算進去，平均一間一晚收多少（RevPAR）。這是旅宿最重要的數字。",get:function(){var m=indM("inn");return m&&m.n?m.r/m.n:null;}},
    {id:"occ",name:"入住率",f:"pct",lv:[.45,.65],tip:"可以賣的房間，有幾成住了人。",get:function(){var m=indM("inn");return m&&m.n?m.s/m.n:null;}},
    {id:"adr",name:"平均房價",f:"money",tip:"賣出去的房間，平均一晚多少錢（ADR）。",get:function(){var m=indM("inn");return m&&m.s?m.r/m.s:null;}},
    {id:"gop",name:"每間房每晚獲利",f:"money",tip:"扣掉備品、抽成和薪水之後，平均一間一晚賺多少（GOPPAR）。",get:function(){var m=indM("inn");return m&&m.n?(m.r-m.x)/m.n:null;}},
    {id:"rate",name:"住客評分",f:" 分",lv:[55,75],tip:"滿分 100。看打掃、服務和房間設備。",get:function(){var L=v2L("inn");return L&&L.open?L.rv:null;}},
    {id:"direct",name:"直接訂房",f:"pct",lv:[.3,.5],tip:"沒有經過訂房網站、直接跟你訂的比例。越高，付的抽成越少。",get:function(){var m=indM("inn");return m&&m.s?m.d/m.s:null;}},
    {id:"cancel",name:"取消率",f:"pct",lv:[.15,.08],tip:"訂了又取消的比例。颱風天會變高。",get:function(){var m=indM("inn");return m&&m.b?m.c/m.b:null;}},
    {id:"clean",name:"每人每天打掃",f:" 間",lv:[6,11],tip:"一位房務人員一天能清幾間。12 間以上算很快。",get:function(){return staffOf("maid").length?innClean()/staffOf("maid").length:null;}},
    {id:"svc",name:"每晚服務收入",f:"money",tip:"每賣出一間房，客人另外買了多少服務方案。",get:function(){var m=indM("inn");return m&&m.s?m.v/m.s:null;}},
    {id:"energy",name:"水電占收入",f:"pct",lv:[.12,.07],tip:"水電費佔房租的幾成。有維修技師會降低。",get:function(){var m=indM("inn");return m&&m.r?m.e/m.r:null;}}
  ],
  milestones:{
    steps:[
      {name:"小民宿",goal:"撐過第一個淡季",open:"信心，還有一筆獎金",test:function(){return !!G.biz.goal.inn;}},
      {name:"民宿",goal:"蓋到 5 間客房，拿到旅館業登記",open:"更多房間、館長",test:function(){return indLic("hotel");}},
      {name:"小型旅館",goal:"有 10 間客房",open:"溫泉池（小型公司）",test:function(){return indN("guest")>=10;}},
      {name:"旅館",goal:"通過消防安檢，公司升到中型企業",open:"宴會廳、品牌總監",test:function(){return indLic("fire")&&G.stage>=2;}},
      {name:"旅館品牌",goal:"事業升到 5 級",open:"專精",test:function(){var L=bizL("inn");return !!L&&L.lv>=5;}}
    ],
    quarter:[
      {id:"in_occ",make:function(st){return {t:"這個月的入住率達到 "+(60+st*3)+"%",n:60+st*3,cash:3000+st*6000};},get:function(){var m=indM("inn");return m&&m.n>20?Math.round(m.s/m.n*100):0;}},
      {id:"in_rv",make:function(st){return {t:"住客評分達到 "+(70+st*3)+" 分",n:70+st*3,cash:3000+st*5000};},get:function(){var L=v2L("inn");return L?Math.round(L.rv):0;}},
      {id:"in_room",make:function(st){var n=Math.max(3,indN("guest"))+2;return {t:"客房增加到 "+n+" 間",n:n,cash:4000+st*8000};},get:function(){return indN("guest");}},
      {id:"in_sv",make:function(st){var L=v2L("inn"),n=Math.min(6,(L?L.sv.filter(function(s){return s.st==="live";}).length:0)+1);return {t:"有 "+n+" 種正式推出的服務",n:n,cash:2500+st*5000};},get:function(){var L=v2L("inn");return L?L.sv.filter(function(s){return s.st==="live";}).length:0;}},
      {id:"morale"},{id:"income"},{id:"staff"}
    ]
  },
  tutorial:{
    build:[{r:"ihall",t:"蓋接待大廳",d:"客人要有地方辦入住。放兩個接待櫃台和一張椅子。"},{r:"guest",t:"蓋第一間客房",d:"一間房至少 3×3 格，要有床和衛浴。"},{r:"linen",t:"蓋布草清潔間",d:"房務人員在這裡準備床單和推車。"},{r:"guest",n:3,t:"再蓋兩間客房",d:"三間房才夠付薪水。錢不夠的話，可以先開張再蓋。",skip:1}],
    tips:[
      {id:"in_dirty",t:"有房間還沒打掃",x:"沒打掃的房間今晚不能賣。多找一位房務人員，或蓋洗衣房。",when:function(){var L=v2L("inn");return !!L&&L.dk.length>=2;}},
      {id:"in_price",t:"可以調房價了",x:"到「專案 → 事業」看人潮。淡季降一點，旺季和週末可以貴一點。",when:function(){var L=v2L("inn");return !!L&&L.open&&G.day-L.open>7;}},
      {id:"in_lic",t:"房間超過登記的數量",x:"民宿只能賣 5 間。到「專案 → 事業」申請旅館業登記，10 天會好。",when:function(){var L=v2L("inn");return !!L&&L.rooms>=5&&!indLic("hotel");}},
      {id:"in_food",t:"早餐還差一張登記",x:"早餐餐廳蓋好了。到「在地市場 → 法規」辦食品衛生登記，5 天後就能供應早餐。",when:function(){var L=v2L("inn");return !!L&&!!L.open&&roomsOf("bfroom").length>0&&!L.lic.food&&!L.licW.food;}},
      {id:"in_type",t:"替房型加設施",x:"到「房型與服務」看哪些客人會來。設施要放客人喜歡的，房間才容易賣。",when:function(){var L=v2L("inn");return !!L&&!!L.open&&G.day-L.open>10&&!IHTYPE.some(function(g){return ihAms(L,g).length;});}},
      {id:"in_idea",t:"住客留了一些意見",x:"到「服務創新」選一項來做。客人越多，意見累積得越快。",when:function(){var L=v2L("inn");return !!L&&!!L.open&&!L.io.cur&&L.io.pt>=20&&!Object.keys(L.io.done).length;}},
      {id:"in_cap",t:"員工休息區不夠了",x:"現在不能再聘人。蓋員工休息室，或在裡面多放更衣櫃，一個可以多 4 個人。",when:function(){var L=v2L("inn");return !!L&&!!L.open&&!!ihFull(CFG.inn.start.need[0]);}},
      {id:"in_ord",t:"有團體想訂房",x:"到「專案 → 案子」看訂單。接了之後，那幾天的房間會先留給他們，散客就住不到。",when:function(){var L=v2L("inn");return !!L&&!!L.open&&G.offers.some(function(o){return o.st&&!offerBlock(o);});}},
      {id:"land"},{id:"cash"},{id:"mgr"}
    ],
    guide:{flow:["蓋接待大廳、客房和布草清潔間，按「開張」","每天晚上客人入住，隔天房務打掃，乾淨的房間才能再賣","看人潮訂平日、週末、旺季的房價","評價變好，直接訂房的人變多，再蓋更多、更好的房間"],
      l:[["客房等級","床和大小決定等級：單人房、雙人房、家庭房、套房。加電視、冷氣、沙發會更貴"],["房務清潔","一位房務一天大約清 9 到 15 間。清不完的房間，今晚不能賣"],["員工上限","一開始 3 位。每 2 間客房多 1 位，員工休息室每個更衣櫃多 4 位"],["團體訂單","先收訂金，那幾天的房間就留給他們，退房那天收尾款。取消條款越鬆，總價越高，但是比較多人取消"],["訂房網站","客人變多，但是要抽 18%。評價越高，直接訂房的越多"],["早餐","蓋早餐餐廳、請早餐廚師、辦食品衛生登記，房價和評價都會變好"],["房型設計","七種客人喜歡不一樣的房間。每種房型可以放幾樣設施，也能自己訂價"],["服務方案","機場接送、手作體驗、長住方案等 12 種。先籌備，再試營運兩週，看評價決定要不要推出"],["服務創新","用住客意見做 15 種改進，還能登記商標、拿好客民宿和星級評鑑"],["在地市場","附近的旅宿會降價搶客人，也可以互相介紹。洗滌、食材、訂房網站都能換、能談"],["證照","5 間以上要旅館業登記，14 間以上要消防安檢",1],["超賣","多賣幾間，抵掉臨時取消的，訂單也能多收一成。全部都來的話，要賠客人"],["溫泉池、宴會廳","公司變大之後可以蓋，房價和訂單都會更好",2]],
      tip:["三月、九月、十一月是淡季，先存一點錢。","颱風天會有很多人取消。","房間太舊，評價會慢慢掉，記得整修。"]}
  }
};
