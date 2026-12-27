"use strict";
/* ================= 行業設定檔：餐飲品牌 ================= 格式見 cfg-core.js 和 cfg-inn.js */
CFG.food={
  info:{name:"餐飲品牌",ic:"dish",tone:"#fce0c0",d:"自己蓋廚房、用餐區和吧台，排菜單、備料，撐過午餐和晚餐的尖峰。",start:"一塊空地和一筆開辦費，廚房、用餐區都要自己蓋",goal:"開出第二家店",hard:1},
  start:{log:"先把廚房和用餐區蓋好，再開張吧",need:["hchef","waiter"],first:"fd2_box",team:["hchef","waiter","cashr"],skill:[47,44,42],land:[],
    shop:{cash:20000,d:"接手一間小食堂，排菜單、備料，撐過午餐和晚餐的尖峰。",flow:"店已經能營業。先看菜單和價錢，準備迎接午餐",start:"一間能營業的小食堂：廚房、用餐區、吧台、小倉庫",log:"前一位老闆把店交給你，爐火還是熱的",
      rooms:[
        {t:"kitch",at:[0,0,5,3],door:[["h",4,3]],win:[["v",0,1]],put:"cstove:2 prept"},
        {t:"fcold",at:[5,0,3,3],door:[["v",5,2],["v",8,2]],put:"ckdesk coldcab"},
        {t:"dining",at:[0,3,6,4],door:[["h",3,7]],win:[["h",1,7],["h",5,7]],put:"wstat:2 table2:5"},
        {t:"bbar",at:[6,3,4,3],door:[["v",6,3],["h",9,6]],put:"barct:2 menub"}],
      items:[],
      take:[
        {t:"看看菜單",x:"到「專案 → 事業」的菜單。人氣高的菜客人喜歡，出餐快的尖峰才不會塞車。標愛心的是這一季流行的。",go:"proj:biz",keep:"就賣這幾道",now:function(L){return L.menu;}},
        {t:"決定賣多少錢",x:"便宜客人多，偏貴賺得多。也可以選每天要準備多少料。",go:"proj:biz",keep:"用現在的價錢",now:function(L){return [L.pr,L.prep,L.foc];}},
        {t:"撐過第一個尖峰",x:"時間開始走了。午餐和晚餐客人會一起進來，打烊後會告訴你卡在座位、廚房還是外場。",run:1,go:"proj:biz",ok:function(L){return !!L.t;}},
        {t:"看昨天卡在哪裡",x:"「昨天的兩個尖峰」會寫有多少人沒吃到、原因是什麼。先補最缺的那一個。",go:"proj:biz",keep:"知道了"}]}},
  roles:[
    {id:"hchef",layer:"core",w:1.6,pay:1.25,wear:"chef",hue:"grey",skills:{wok:"熱炒",sauce:"醬汁",menu:"菜單",lead:"帶人"},name:"主廚",short:"主廚",color:"#e6c15a",out:"cok",outName:"出餐",ic:"dish",desc:"決定味道。能力越高，菜越好吃、出餐越快"},
    {id:"cook",layer:"core",w:2.4,pay:.9,wear:"chef",hue:"orange",skills:{wok:"熱炒",cold:"冷盤",bake:"烘焙",fast:"速度"},name:"廚師",short:"廚師",color:"#e9964c",out:"cok",outName:"出餐",ic:"dish",desc:"顧爐台。尖峰時間能出幾份餐，看有幾位廚師"},
    {id:"waiter",layer:"core",w:2.4,pay:.72,wear:"apron",hue:"red",skills:{serv:"服務",fast:"速度",sell:"推薦",calm:"應變"},name:"服務生",short:"服務",color:"#d9766a",out:"srv",outName:"外場",ic:"people",desc:"帶位、送餐、收桌子。人手夠，客人才不用等"},
    {id:"cashr",layer:"core",w:1.4,pay:.75,wear:"apron",hue:"gold",skills:{cash:"結帳",calm:"應變",sell:"推薦",serv:"服務"},name:"收銀",short:"收銀",color:"#d9a840",out:"srv",outName:"外場",ic:"coin",desc:"站在吧台點餐結帳，翻桌更快",cov:function(){return 38;}},
    {id:"barten",layer:"core",w:1.2,pay:.85,wear:"apron",hue:"purple",skills:{cof:"咖啡",tea:"茶飲",mix:"調飲",art:"拉花"},name:"吧台手",short:"吧台",color:"#9a6fb0",out:"brw",outName:"飲料",ic:"coffee",desc:"做飲料。客人會多點一杯，利潤很好"},
    {id:"buyer",layer:"support",w:1,pay:.95,wear:"clip",hue:"leaf",skills:{nego:"議價",fresh:"挑食材",plan:"規劃",net:"人脈"},name:"採購",short:"採購",color:"#7fae4e",out:"byr",outName:"採購",ic:"cart",desc:"食材便宜一成，行情漲的時候也比較穩",when:"蓋好食材倉庫",cov:function(L){return 40+(bizL("food")?bizL("food").shops.length*8:0);},when2:function(){return roomsOf("fcold").length>0;}},
    {id:"fstore",layer:"support",w:1,pay:.8,wear:"cap",hue:"blue",skills:{fifo:"先進先出",cold:"冷藏",count:"盤點",lift:"搬運"},name:"食材倉管",short:"倉管",color:"#6f9fd0",out:"fst",outName:"倉管",ic:"box",desc:"丟掉的食材變少",when:"蓋好食材倉庫",cov:function(){return 40;},when2:function(){return roomsOf("fcold").length>0;}},
    {id:"dishw",layer:"support",w:1,pay:.65,wear:"apron",hue:"green",skills:{wash:"洗碗",floor:"清潔",fast:"速度",bug:"防蟲"},name:"清潔人員",short:"清潔",color:"#5fb0a8",out:"dsh",outName:"清潔",ic:"drop",desc:"碗盤洗得快，翻桌更快，也比較不會被衛生單位罰",when:"蓋好洗碗區",cov:function(){return 40;},when2:function(){return roomsOf("washr").length>0;}},
    {id:"rider",layer:"support",w:1,pay:.8,wear:"helmet",hue:"orange",skills:{road:"認路",fast:"速度",keep:"保溫",safe:"安全"},name:"外送員",short:"外送",color:"#e97b34",out:"rid",outName:"外送",ic:"truck",desc:"自己送餐，不用被外送平台抽三成",when:"蓋好外帶窗口",cov:function(){return 45;},when2:function(){return roomsOf("takeo").length>0;}},
    {id:"smgr",layer:"mgmt",w:.6,pay:1.4,wear:"suit",hue:"blue",skills:{lead:"帶人",plan:"排班",cost:"成本",serv:"服務"},name:"店長",short:"店長",color:"#5f8fc0",out:"smg",outName:"管理",ic:"key",desc:"總店更順，分店的生意也 +",when:"事業 2 級",cov:function(){return 45+(bizL("food")?bizL("food").shops.length*10:0);},when2:function(){var L=bizL("food");return !!L&&L.lv>=2;}},
    {id:"amgr",layer:"mgmt",w:.5,pay:1.7,wear:"suit",hue:"purple",skills:{lead:"帶人",audit:"巡店",data:"數據",plan:"展店"},name:"區經理",short:"區經理",color:"#8d6fc0",out:"amg",outName:"督導",ic:"map",desc:"巡視分店，分店越多越需要",when:"3 家分店",cov:function(){return 40+(bizL("food")?bizL("food").shops.length*7:0);},when2:function(){var L=bizL("food");return !!L&&L.shops.length>=3;}},
    {id:"fdbr",layer:"mgmt",w:.4,pay:1.7,wear:"suit",hue:"pink",skills:{brand:"品牌",pr:"公關",design:"設計",trend:"流行"},name:"餐飲品牌總監",short:"品牌",color:"#df6a93",out:"fbr",outName:"品牌",ic:"star",desc:"總店和分店的客人都變多",when:"中型企業",cov:function(){return 55+G.stage*10;},when2:function(){return G.stage>=2;}},
    {id:"rdchef",layer:"mgmt",w:.5,pay:1.5,wear:"chef",hue:"red",skills:{taste:"味覺",new:"創意",cost:"成本",sci:"科學"},name:"研發主廚",short:"研發",color:"#c9584e",out:"rdc",outName:"研發",ic:"flask",desc:"更容易想出招牌菜",when:"蓋好研發廚房",cov:function(){return 50;},when2:function(){return roomsOf("rdkit").length>0;}},
    {id:"sal",layer:"support"},{id:"mkt",layer:"support"},{id:"hrs",layer:"support"},{id:"law",layer:"support"},{id:"fin",layer:"support"}
  ],
  rooms:[
    {id:"kitch",layer:"core",size:[15,3,4],good:44,need:"cstove:2 prept",plus:"cstove*4 prept*2 ovenb*2 fridge*2 kitchen*1",dim:[5,3],
      name:"廚房",office:true,roles:["hchef","cook","rdchef"],bonus:.15,cost:2500,up:180,stage:0,tone:"#fde3c6",ic:"dish",desc:"一座爐台站一位廚師。沒有廚房就不能營業"},
    {id:"dining",layer:"core",size:[20,4,5],good:64,need:"table2:5 wstat:2",plus:"table2*8 dine*6 dinel*2 wstat*2 d_plant d_poster menub*1",dim:[6,4],
      name:"用餐區",office:true,roles:["waiter","smgr","amgr","fdbr","mkt","sal"],bonus:.15,cost:2000,up:160,stage:0,tone:"#f7e6c8",ic:"people",desc:"桌子越多，同時能坐的客人越多"},
    {id:"bbar",layer:"core",size:[9,3,3],good:30,need:"barct",plus:"barct*2 coffee*1 menub*1 fridge*1 glass*1",dim:[4,3],auto:"barct:2 menub",
      name:"吧台",office:true,roles:["cashr","barten"],bonus:.15,cost:1500,up:120,stage:0,tone:"#e8def6",ic:"coffee",desc:"點餐、結帳、做飲料"},
    {id:"fcold",layer:"support",size:[9,3,3],good:34,need:"ckdesk coldcab",plus:"coldcab*4 ckdesk*1 rackl*1 shelf crate",dim:[3,3],
      name:"食材倉庫",office:true,roles:["buyer","fstore"],bonus:.15,cost:2500,up:180,stage:0,tone:"#d9ebf7",ic:"box",desc:"食材放得更久，丟掉的變少。冷藏櫃越多越好"},
    {id:"washr",layer:"support",size:[9,3,3],good:28,need:"sinkw",plus:"sinkw*2 rackl*1 shelf",dim:[3,3],
      name:"洗碗區",office:true,roles:["dishw"],bonus:.15,cost:1800,up:120,stage:0,tone:"#d8f1df",ic:"drop",desc:"碗盤不夠用的時候，翻桌會卡住"},
    {id:"takeo",layer:"front",size:[9,3,3],good:28,need:"pickw",plus:"pickw*2 crate menub*1",dim:[3,3],
      name:"外帶窗口",office:true,roles:["rider"],bonus:.15,cost:2200,up:120,stage:0,tone:"#f8bc8e",ic:"truck",desc:"可以開始做外送和外帶"},
    {id:"waita",layer:"front",size:[6,2,3],good:20,need:"bench2",plus:"bench2*2 menub*1 cooler*1 d_plant",dim:[3,2],
      name:"候位區",cost:900,up:60,stage:0,tone:"#eceef3",ic:"clock",desc:"排隊的客人有地方坐，比較不會走掉"},
    {id:"rdkit",layer:"support",size:[15,3,4],good:44,need:"cstove prept",plus:"cstove*1 ovenb*2 fridge*1 whiteb*1 dine*1",dim:[5,3],
      name:"研發廚房",office:true,roles:["rdchef"],bonus:.2,cost:9000,up:380,stage:1,tone:"#fce0e8",ic:"flask",desc:"試吃新菜更容易成功"},
    {id:"ckit",layer:"support",size:[30,5,6],good:80,need:"cstove:3 prept:2 coldcab:2",plus:"cstove*4 coldcab*4 ovenb*3 rackl*2",dim:[6,5],
      name:"中央廚房",office:true,roles:["hchef","cook"],bonus:.2,cost:55000,up:1600,stage:2,tone:"#f8da8a",ic:"office",desc:"分店的食材成本 −12%，味道更穩"},
    {id:"open",layer:"support"},{id:"boss",layer:"front"},{id:"meeting",layer:"support"},{id:"sales",layer:"support"},{id:"mkt",layer:"support"},{id:"pantry",layer:"support"},{id:"lounge",layer:"support"},{id:"hr",layer:"support"},{id:"finroom",layer:"support"},{id:"legal",layer:"support"},{id:"gym",layer:"support"},{id:"garden",layer:"front"}
  ],
  furniture:[
    {id:"cstove",name:"快炒爐台",cost:1100,w:2,h:2,seat:[1,1.5],face:0,stand:1,wall:1,solid:[[0,0,2,1]]},
    {id:"prept",name:"備料台",cost:480,w:2,h:1},{id:"ovenb",name:"烤箱",cost:1600,w:1,h:1},
    {id:"table2",name:"雙人桌",cost:280,w:1,h:2,solid:[[.1,.6,.8,.85]],sit:[[.5,.4,2],[.5,1.8,0]]},
    {id:"wstat",name:"服務站",cost:320,w:1,h:2,seat:[.5,1.5],face:2,stand:1,wall:1,solid:[[0,0,1,1]]},
    {id:"barct",name:"吧台櫃",cost:850,w:2,h:2,seat:[1,.62],face:2,stand:1,wall:1,solid:[[0,1,2,.95]]},
    {id:"menub",name:"菜單看板",cost:240,w:1,h:1,pt:.4},
    {id:"ckdesk",name:"點貨台",cost:380,w:2,h:2,seat:[1,1.5],face:0,stand:1,wall:1,solid:[[0,0,2,1]],also:["farm"]},
    {id:"coldcab",name:"冷藏櫃",cost:1000,w:1,h:1,also:["farm"]},
    {id:"sinkw",name:"洗碗槽",cost:560,w:2,h:2,seat:[1,1.5],face:0,stand:1,wall:1,solid:[[0,0,2,1]]},
    {id:"pickw",name:"取餐台",cost:650,w:2,h:2,seat:[1,.62],face:2,stand:1,wall:1,solid:[[0,1,2,.95]]},
    {id:"foodsign",name:"店面招牌",cost:900,w:2,h:1,out:1,yard:1,solid:[[.1,.4,1.8,.5]]}
  ],
  goods:[{id:"in",name:"內用",d:"客人坐下來吃，看座位和翻桌"},{id:"drink",name:"飲料",d:"吧台手做的，利潤最好"},{id:"out",name:"外送",d:"不佔座位，但是平台要抽成"}],
  contracts:[
    {id:"fd2_box",name:"公司便當訂單",need:{cok:.8,srv:.2},sizes:[0,1],lv:1,want:{cok:"fast",srv:"serv"}},
    {id:"fd2_party",name:"生日包場",need:{cok:.5,srv:.5},sizes:[0,1],lv:1,want:{cok:"menu",srv:"calm"}},
    {id:"fd2_class",name:"親子料理課",need:{cok:.6,srv:.4},sizes:[0,1],lv:1,soc:1,want:{cok:"bake",srv:"serv"}},
    {id:"fd2_cater",name:"婚宴外燴",need:{cok:.6,srv:.4},sizes:[1,2],lv:2,want:{cok:"wok",srv:"fast"}},
    {id:"fd2_frz",name:"冷凍調理包開發",need:{cok:1},sizes:[1,2],lv:2,want:{cok:"sauce"}},
    {id:"fd2_school",name:"學校營養午餐",need:{cok:.9,srv:.1},sizes:[2],lv:3,soc:2,want:{cok:"menu",srv:"serv"}},
    {id:"fd2_air",name:"飛機餐",need:{cok:1},sizes:[2,3],lv:3,want:{cok:"cold"}},
    {id:"fd2_state",name:"國宴",need:{cok:.6,srv:.4},sizes:[3],lv:4,ind:"gov",want:{cok:"sauce",srv:"calm"}},
    {id:"fd2_fest",name:"世界美食節",need:{cok:.6,srv:.4},sizes:[4],lv:5,want:{cok:"menu",srv:"sell"}}
  ],
  products:[],
  licenses:[
    {id:"reg",name:"食品業者登錄",cost:0,days:0,auto:1,gives:"可以開店營業"},
    {id:"hyg",name:"衛生管理人員",cost:4000,days:7,gives:"可以開分店，衛生稽查比較容易過",need:function(L){return roleSkill("hchef",1)<48&&!staffOf("smgr").length?"主廚能力要到 48，或找一位店長":"";}},
    {id:"fac",name:"食品工廠登記",cost:20000,days:14,gives:"中央廚房開始供應分店，分店食材 −12%",need:function(){return !roomsOf("ckit").length?"先蓋中央廚房":!indLic("hyg")?"先有衛生管理人員":"";}}
  ],
  happen:[
    ["food","客人說湯裡有一隻蒼蠅","走近一看，是一顆黑胡椒。但是他已經拍照了。",[["換一碗，再送小菜","花錢，評價 +",{m:-.3,q:{rv:2}}],["請他用放大鏡看","評價 −，士氣 +",{q:{rv:-2},mor:3}]]],
    ["food","有人一次點了四十碗","他說他們公司今天慶生，三十分鐘後來拿。",[["全體進廚房","收入 +，大家很累",{m:1.5,mor:-2}],["請他分兩批來拿","評價 +",{m:.6,q:{rv:1}}]]],
    ["food","主廚想在每道菜加香菜","他說香菜是靈魂。外場說客人會哭。",[["做一份香菜特餐","知名度 +",{bra:3}],["放在桌上自己加","評價 +",{q:{rv:2}}]]],
    ["food","隔壁開了一家一樣的店","連招牌的字都一樣，只是左右相反。",[["過去打招呼，交換菜單","社會形象 +",{soc:3}],["辦一次試吃活動","花錢，客人 +",{m:-1,q:{fm:.12}}]]],
    ["food","停電了","冰箱裡還有兩天份的肉。",[["全部拿出來烤，請街坊吃","花錢，評價 +",{m:-.8,q:{rv:4},soc:2}],["租一台發電機","花錢",{m:-1.2}]]],
    ["food","一位奶奶說味道不對","她說三十年前這條街也有一家，湯頭要先炒過蔥。",[["請她進廚房教大家","品質 +",{q:{q:4},mor:2}],["記在筆記本裡","主廚能力 +",{grow:"hchef"}]]]
  ],
  events:[{id:"raise"},{id:"poach"},{id:"angel"},{id:"seriesA"},{id:"press"},{id:"typhoon"},{id:"trip"},{id:"flu"},{id:"party"},{id:"holiday"},{id:"power"},{id:"cityfest"},{id:"conflict"},{id:"safety"}],
  kpis:[
    {id:"turn",name:"翻桌率",f:" 轉",d1:1,lv:[2.5,4],tip:"一個座位一天坐了幾輪客人。",get:function(){var m=indM("food");return m&&m.st?m.g/m.st:null;}},
    {id:"foodc",name:"食材成本率",f:"pct",lv:[.38,.33],tip:"食材花掉營業額的幾成。28% 到 38% 之間算正常。",get:function(){var m=indM("food");return m&&m.r?m.f/m.r:null;}},
    {id:"labor",name:"人事成本率",f:"pct",lv:[.4,.32],tip:"薪水花掉營業額的幾成。35% 以下算好。",get:function(){var m=indM("food");return m&&m.r?m.w/m.r:null;}},
    {id:"rentc",name:"租金占比",f:"pct",lv:[.2,.12],tip:"土地租金花掉營業額的幾成。",get:function(){var m=indM("food");return m&&m.r&&m.day?rentNow()/28*m.day/m.r:null;}},
    {id:"check",name:"客單價",f:"money",tip:"一位客人平均花多少。",get:function(){var m=indM("food");return m&&m.g?m.ri/m.g:null;}},
    {id:"guest",name:"每天來客數",f:" 位",tip:"平均一天有幾位客人坐下來吃。",get:function(){var m=indM("food");return m&&m.day?m.g/m.day:null;}},
    {id:"wait",name:"出餐時間",f:" 分",lv:[24,16],tip:"點餐之後要等多久。廚房忙不過來就會變長。",get:function(){var L=v2L("food");return L&&L.open&&L.t?L.t.wait:null;}},
    {id:"rate",name:"顧客評分",f:" 分",lv:[55,75],tip:"滿分 100。看味道、等多久和價格。",get:function(){var L=v2L("food");return L&&L.open?L.rv:null;}},
    {id:"waste",name:"食材報廢率",f:"pct",lv:[.12,.06],tip:"買了沒用到、最後丟掉的食材。",get:function(){var m=indM("food");return m&&m.f?m.ws/m.f:null;}},
    {id:"deliv",name:"外送占比",f:"pct",tip:"營業額有幾成來自外送。",get:function(){var m=indM("food");return m&&m.r?m.ro/m.r:null;}}
  ],
  milestones:{
    steps:[
      {name:"一家小店",goal:"開出第二家店",open:"分店、店長",test:function(){return !!G.biz.goal.food;}},
      {name:"社區名店",goal:"總店評分 75 分以上",open:"更多回頭客",test:function(){var L=v2L("food");return !!L&&L.rv>=75;}},
      {name:"連鎖品牌",goal:"有 4 家分店",open:"區經理",test:function(){var L=bizL("food");return !!L&&L.shops.length>=4;}},
      {name:"區域連鎖",goal:"中央廚房開始供應分店",open:"分店的成本下降",test:function(){return indLic("fac");}},
      {name:"全國品牌",goal:"事業升到 5 級",open:"專精",test:function(){var L=bizL("food");return !!L&&L.lv>=5;}}
    ],
    quarter:[
      {id:"fd_guest",make:function(st){var m=indM("food"),n=Math.max(50,Math.round((m&&m.day?m.g/m.day:40)*1.2/5)*5);return {t:"平均一天有 "+n+" 位客人",n:n,cash:3000+st*6000};},get:function(){var m=indM("food");return m&&m.day>4?Math.round(m.g/m.day):0;}},
      {id:"fd_rv",make:function(st){return {t:"顧客評分達到 "+(70+st*3)+" 分",n:70+st*3,cash:3000+st*5000};},get:function(){var L=v2L("food");return L?Math.round(L.rv):0;}},
      {id:"fd_shop",make:function(st){var L=v2L("food"),n=(L?L.shops.length:0)+1;return {t:"分店增加到 "+n+" 家",n:n,cash:5000+st*9000};},get:function(){var L=v2L("food");return L?L.shops.length:0;}},
      {id:"morale"},{id:"income"},{id:"staff"}
    ]
  },
  tutorial:{
    build:[{r:"kitch",t:"蓋廚房",d:"放兩座爐台和一張備料台。一座爐台站一位廚師。"},{r:"dining",t:"蓋用餐區",d:"放桌子和服務站。桌子越多，同時能坐的客人越多。"},{r:"bbar",t:"蓋吧台",d:"客人在這裡點餐和結帳。"}],
    tips:[
      {id:"fd_neck",t:"看看卡在哪裡",x:"「專案 → 事業」會寫今天是座位不夠、廚房太慢，還是客人太少。先補最缺的那個。",when:function(){var L=v2L("food");return !!L&&L.open&&G.day-L.open>4;}},
      {id:"fd_menu",t:"可以換菜單了",x:"菜單 3 到 8 道。人氣高的客人喜歡，出餐快的尖峰不會塞車。",when:function(){var L=v2L("food");return !!L&&L.open&&G.day-L.open>10;}},
      {id:"fd_two",t:"準備開第二家店",x:"先申請衛生管理人員，再存一筆錢，就能開分店了。",when:function(){var L=v2L("food");return !!L&&L.rv>=62&&G.money>25000&&!L.shops.length;}},
      {id:"land"},{id:"cash"},{id:"seat"},{id:"mgr"}
    ],
    guide:{flow:["蓋廚房、用餐區和吧台，按「開張」","排菜單、決定備多少料","每天有午餐和晚餐兩個尖峰，看卡在座位、廚房還是外場","評價變好，客人變多，再開分店"],
      l:[["尖峰","客人都在午餐和晚餐來。可以決定把人手放在中午、晚上，或平均"],["翻桌","收銀、清潔人員和外場人手，會讓桌子空出來得更快"],["菜單","人氣、成本、速度都要顧。跟上這一季的流行，客人會更多"],["備料","備太多會丟掉，備太少會賣完。冷藏櫃可以放更久"],["外送","蓋外帶窗口就能做。平台抽三成，自己有外送員就不用"],["分店","要先有衛生管理人員。分店看品質、菜單和管理的人",1],["中央廚房","分店多了以後，成本會下降",3]],
      tip:["下雨天客人變少，外送會變多。","評價低於 50，可能會有衛生單位來檢查。","吧台手的飲料利潤最高。"]}
  }
};
