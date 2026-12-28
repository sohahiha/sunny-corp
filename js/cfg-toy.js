"use strict";
/* ================= 行業設定檔：玩具工廠 ================= 格式見 cfg-core.js 和 cfg-food.js
   核心產出沿用既有的 toyw（BZ.toy 的設計/產線機制認它），新職位另外給 tyd/typ/tya 等產出。 */
CFG.toy={
  info:{name:"玩具工廠",ic:"toybear",tone:"#fbe2a8",d:"自己蓋設計室、產線和成品倉，設計玩具、請小朋友試玩，趕在聖誕節前把貨做好。",start:"一塊空地和一筆開辦費，設計室、產線都要自己蓋",goal:"一款玩具賣出 2,000 個",hard:2},
  start:{log:"先把玩具設計室和產線蓋好，再開張吧",need:["toym","toydes"],first:"ty2_gift",team:["toym","toydes","asmw"],skill:[47,45,42],land:["33"],
    shop:{cash:58000,d:"接手一間小玩具廠，設計玩具、請小朋友試玩，趕在聖誕節前把貨做好。",flow:"工廠已經能營業。先看在賣的玩具，再設計新的一款",start:"一間能營業的小玩具廠：設計室、產線、成品倉、品檢室、玩具醫院",log:"前一位老闆把鑰匙交給你，產線上還有一排沒上完色的木頭車",
      rooms:[
        {t:"toyroom",at:[0,0,5,3],door:[["h",4,3]],win:[["h",1,3]],put:"desk:2 toybench"},
        {t:"linerm",at:[5,0,7,3],door:[["h",11,3]],put:"moldmach paintbooth asmtable"},
        {t:"finstore",at:[13,0,5,3],door:[["h",17,3]],put:"finrack:2 packdesk"},
        {t:"qcroom",at:[0,4,5,3],door:[["h",4,7]],win:[["h",1,7]],put:"qctable:2 shelf"},
        {t:"toyhos",at:[6,4,4,3],door:[["h",6,7]],put:"hostable shelf"}],
      items:[],
      take:[
        {t:"看看在賣的玩具",x:"到「專案 → 事業」看每一款的好玩、安全、庫存和上週賣了幾個。賣不動的可以停掉。",go:"proj:biz",keep:"看過了"},
        {t:"設計一款新玩具",x:"選種類、主題和特色，請小朋友試玩。試玩說不好玩，就改到好玩再開模。",go:"proj:biz",keep:"先賣現在的",now:function(L){return L.t.length;}},
        {t:"讓產線跑一週",x:"時間開始走了。產線三站最慢的那站決定產量，品檢太鬆，壞玩具會賣出去。",run:1,go:"proj:biz",ok:function(L){return L.m.day>=2;}},
        {t:"看庫存和品檢",x:"倉庫滿了產線會停，沒貨了客人買不到。十二月買氣最好，秋天就要先做起來放。",go:"proj:biz",keep:"知道了"}]}},
  roles:[
    {id:"toym",layer:"core",w:2.2,wear:"apron",hue:"gold"},
    {id:"toydes",layer:"core",desk:1,w:1.8,pay:1.2,wear:"apron",hue:"pink",skills:{idea:"點子",draw:"草圖",color:"配色",kid:"懂小孩"},name:"玩具設計師",short:"設計",color:"#df6a93",out:"tyd",outName:"設計",ic:"pen",desc:"想點子、畫草圖、看小朋友試玩。好玩不好玩，他最先知道"},
    {id:"paintw",layer:"core",w:2,pay:.9,wear:"apron",hue:"purple",skills:{paint:"上色",color:"配色",fast:"速度",care:"細心"},name:"上色師傅",short:"上色",color:"#9469c4",out:"typ",outName:"上色",ic:"star",desc:"產線第二站。顏色上得準，玩具看起來就想買"},
    {id:"asmw",layer:"core",w:2.4,pay:.8,wear:"cap",hue:"green",skills:{asm:"組裝",fast:"速度",care:"細心",safe:"安全"},name:"組裝員",short:"組裝",color:"#4fb286",out:"tya",outName:"組裝",ic:"tool",desc:"產線第三站，把零件裝成一個完整的玩具"},
    {id:"moldw",layer:"support",w:1,pay:1.05,wear:"cap",hue:"grey",skills:{mold:"模具",meas:"量測",mach:"機台",safe:"安全"},name:"模具師傅",short:"模具",color:"#8c92a6",out:"tym",outName:"模具",ic:"gear",desc:"顧開模機和模具。模具準，零件才合得起來",when:"蓋好模具間",cov:function(){return 42;},when2:function(){return roomsOf("moldrm").length>0;}},
    {id:"qcinsp",layer:"support",w:1,pay:.95,wear:"coat",hue:"blue",skills:{eye:"眼力",safe:"安全",test:"檢測",data:"紀錄"},name:"品檢員",short:"品檢",color:"#5b9fd8",out:"tyq",outName:"品檢",ic:"search",desc:"檢查邊角、零件和塗料。壞玩具比較不會賣出去",when:"蓋好品檢室",cov:function(){return 42;},when2:function(){return roomsOf("qcroom").length>0;}},
    {id:"packw",layer:"support",w:1,pay:.8,wear:"cap",hue:"orange",skills:{pack:"包裝",count:"盤點",fast:"速度",care:"輕放"},name:"包裝出貨員",short:"包裝",color:"#e97b34",out:"tyk",outName:"包裝",ic:"box",desc:"裝盒、盤點、出貨。成品倉不亂，產線就不會卡住",when:"蓋好成品倉",cov:function(){return 40;},when2:function(){return roomsOf("finstore").length>0;}},
    {id:"hosw",layer:"support",w:1,pay:.9,wear:"apron",hue:"leaf",skills:{fix:"維修",care:"細心",talk:"溝通",safe:"安全"},name:"玩具醫院技師",short:"醫院",color:"#5fae4d",out:"tyh",outName:"維修",ic:"heart",desc:"修壞掉的玩具，還附一張出院證明。口碑就是這樣來的",when:"蓋好玩具醫院",cov:function(){return 40;},when2:function(){return roomsOf("toyhos").length>0;}},
    {id:"toymgr",layer:"mgmt",w:.6,pay:1.5,wear:"suit",hue:"gold",skills:{lead:"帶人",plan:"排程",cost:"成本",qual:"品質"},name:"工廠廠長",short:"廠長",color:"#c5872a",out:"tmg",outName:"管理",ic:"key",desc:"排產線、看庫存、趕聖誕節檔期。產線順不順看他",when:"事業 2 級",cov:function(){var L=bizL("toy");return 45+(L?L.t.length*3:0);},when2:function(){var L=bizL("toy");return !!L&&L.lv>=2;}},
    {id:"brandmgr",layer:"mgmt",w:.4,pay:1.7,wear:"suit",hue:"pink",skills:{brand:"品牌",nego:"談判",pr:"公關",trend:"流行"},name:"授權品牌經理",short:"授權",color:"#a43e6c",out:"tbm",outName:"授權",ic:"star",desc:"談授權和聯名，讓玩具出現在更多貨架上",when:"事業 3 級",cov:function(){return 50+G.stage*5;},when2:function(){var L=bizL("toy");return !!L&&L.lv>=3;}},
    {id:"sal",layer:"support"},{id:"mkt",layer:"support"},{id:"hrs",layer:"support"},{id:"law",layer:"support"},{id:"fin",layer:"support"}
  ],
  rooms:[
    {id:"toyroom",layer:"core",dim:[5,3],auto:"desk:2 toybench"},
    {id:"linerm",layer:"core",size:[18,3,6],good:54,need:"moldmach paintbooth asmtable",plus:"moldmach*2 paintbooth*2 asmtable*3 crate*3 carton*3",dim:[7,3],
      name:"產線區",office:true,roles:["toym","paintw","asmw","moldw"],bonus:.15,cost:3000,up:200,stage:0,tone:"#fbe2a8",ic:"gear",desc:"開模、上色、組裝三站。空間夠，產線跑得順，產量多一點"},
    {id:"finstore",layer:"core",size:[12,3,4],good:40,need:"finrack:2 packdesk",plus:"finrack*5 packdesk*2 carton*4 crate*3",dim:[5,3],
      name:"成品倉",office:true,roles:["packw","asmw","toymgr"],bonus:.15,cost:2000,up:150,stage:0,tone:"#f7e6c8",ic:"box",desc:"做好的玩具放這裡等出貨。倉庫整理好，聖誕節前囤貨比較安心"},
    {id:"moldrm",layer:"support",size:[9,3,3],good:30,need:"moldrack lathe",plus:"moldrack*3 lathe*2 tool*1 shelf",dim:[4,3],
      name:"模具間",office:true,roles:["moldw","toym"],bonus:.15,cost:4800,up:260,stage:0,tone:"#eceef3",ic:"gear",desc:"模具放在這裡保養。模具準，不良品少，開模也快"},
    {id:"qcroom",layer:"support",size:[9,3,3],good:30,need:"qctable:2",plus:"qctable*3 shelf whiteb*1 cabinet",dim:[5,3],
      name:"品檢室",office:true,roles:["qcinsp","toym","toydes"],bonus:.15,cost:2600,up:180,stage:0,tone:"#d9ebf7",ic:"search",desc:"檢查邊角、零件和塗料。安全稽查比較容易過，召回比較少"},
    {id:"toyhos",layer:"support",size:[9,3,3],good:30,need:"hostable",plus:"hostable*2 shelf sofa*1 bench2*1",dim:[4,3],
      name:"玩具醫院",office:true,roles:["hosw","qcinsp"],bonus:.15,cost:2200,up:160,stage:0,tone:"#d8f1df",ic:"heart",desc:"修壞掉的玩具。開了玩具醫院，口碑和評價都會慢慢變好"},
    {id:"toyshow",layer:"front",size:[12,3,4],good:40,need:"showcase:2",plus:"showcase*4 glass*2 sofa*1 d_poster bench2*1",dim:[5,3],
      name:"玩具展示間",office:true,roles:["sal","toydes","brandmgr"],bonus:.15,cost:4200,up:220,stage:0,tone:"#fce0e8",ic:"toybear",desc:"把玩具擺出來給買家和家長看。評價和知名度比較好"},
    {id:"rawstore",layer:"support",size:[12,3,4],good:40,need:"rackl:2 crate",plus:"rackl*5 crate*4 carton*4",dim:[5,3],
      name:"原料倉",office:true,roles:["packw","moldw"],bonus:.15,cost:2400,up:170,stage:0,tone:"#e8d6b9",ic:"box",desc:"木材、布料和顏料放這裡。原料不缺，產線不停，損耗也少"},
    {id:"iprm",layer:"support",size:[12,3,4],good:40,need:"desk drawtab",plus:"drawtab*2 desk*2 whiteb*1 shelf d_poster",dim:[5,3],
      name:"授權設計室",office:true,roles:["toydes","brandmgr","mkt"],bonus:.2,cost:9000,up:380,stage:1,tone:"#e8def6",ic:"pen",desc:"談授權、做聯名設計。新玩具的熱度比較高"},
    {id:"open",layer:"support"},{id:"boss",layer:"front"},{id:"meeting",layer:"support"},{id:"sales",layer:"support"},{id:"mkt",layer:"support"},{id:"pantry",layer:"support"},{id:"lounge",layer:"support"},{id:"hr",layer:"support"},{id:"finroom",layer:"support"},{id:"legal",layer:"support"},{id:"gym",layer:"support"},{id:"garden",layer:"front"}
  ],
  furniture:[
    {id:"moldmach",name:"開模機",cost:2600,w:2,h:2,seat:[1,1.5],face:0,stand:1,wall:1,solid:[[0,0,2,1]]},
    {id:"paintbooth",name:"上色台",cost:1500,w:2,h:2,seat:[1,1.5],face:0,stand:1,wall:1,solid:[[0,0,2,1]]},
    {id:"asmtable",name:"組裝桌",cost:900,w:2,h:2,seat:[1,1.5],face:0,stand:1,wall:1,solid:[[0,0,2,1]]},
    {id:"finrack",name:"成品貨架",cost:700,w:2,h:1},
    {id:"packdesk",name:"包裝出貨台",cost:650,w:2,h:2,seat:[1,.62],face:2,stand:1,wall:1,solid:[[0,1,2,.95]]},
    {id:"moldrack",name:"模具架",cost:800,w:2,h:1},
    {id:"lathe",name:"車床",cost:2000,w:2,h:2,seat:[1,1.5],face:0,stand:1,wall:1,solid:[[0,0,2,1]]},
    {id:"qctable",name:"檢查台",cost:750,w:2,h:2,seat:[1,1.5],face:0,stand:1,wall:1,solid:[[0,0,2,1]]},
    {id:"hostable",name:"玩具維修台",cost:850,w:2,h:2,seat:[1,.62],face:2,stand:1,wall:1,solid:[[0,1,2,.95]]},
    {id:"showcase",name:"展示櫃",cost:1100,w:2,h:1,pt:.6},
    {id:"drawtab",name:"繪圖桌",cost:950,w:2,h:2,seat:[1,1.5],face:0,stand:1,wall:1,solid:[[0,0,2,1]]},
    {id:"toysign",name:"玩具工廠招牌",cost:900,w:2,h:1,out:1,yard:1,solid:[[.1,.4,1.8,.5]]}
  ],
  goods:[{id:"wood",name:"木頭玩具",d:"耐玩、可以傳給弟弟妹妹"},{id:"plush",name:"布娃娃",d:"抱著睡覺用的，看柔軟和安全"},{id:"blind",name:"盲盒公仔",d:"賣得快，但隱藏版機率要小心"}],
  contracts:[
    {id:"ty2_gift",name:"公司紀念玩具",need:{toyw:.6,tyd:.4},sizes:[0,1],lv:1,want:{toyw:"idea",tyd:"idea"}},
    {id:"ty2_kid",name:"餐廳兒童餐玩具",need:{toyw:.7,tya:.3},sizes:[0,1],lv:1,want:{toyw:"mold",tya:"fast"}},
    {id:"ty2_fix",name:"幼兒園玩具維修",need:{toyw:.6,tyd:.4},sizes:[0,1],lv:1,soc:1,want:{toyw:"safe",tyd:"kid"}},
    {id:"ty2_model",name:"建案模型",need:{toyw:.6,tyd:.4},sizes:[1],lv:2,want:{toyw:"mold",tyd:"draw"}},
    {id:"ty2_paint",name:"模型上色",need:{typ:.7,toyw:.3},sizes:[1,2],lv:2,want:{typ:"paint",toyw:"paint"}},
    {id:"ty2_mus",name:"博物館互動教具",need:{toyw:.5,tyd:.5},sizes:[2],lv:3,want:{toyw:"idea",tyd:"kid"}},
    {id:"ty2_park",name:"兒童遊戲場",need:{toyw:.5,tya:.3,tyq:.2},sizes:[2,3],lv:3,soc:2,want:{toyw:"safe",tya:"safe",tyq:"safe"}},
    {id:"ty2_ther",name:"醫院復健玩具",need:{toyw:.6,tyq:.4},sizes:[3],lv:4,ind:"gov",soc:4,want:{toyw:"safe",tyq:"test"}},
    {id:"ty2_city",name:"全國玩具圖書館",need:{toyw:.6,tyd:.4},sizes:[4],lv:5,ind:"gov",soc:3,want:{toyw:"idea",tyd:"kid"}}
  ],
  products:[],
  licenses:[
    {id:"reg",name:"工廠登記",cost:0,days:0,auto:1,gives:"可以開產線、賣玩具"},
    {id:"stlic",name:"商品檢驗標章",cost:5000,days:14,gives:"安全稽查比較容易過，家長比較信任",need:function(L){return !roomsOf("qcroom").length?"先蓋品檢室":!staffOf("qcinsp").length?"要有品檢員":"";}},
    {id:"isolic",name:"ISO 9001 品質管理",cost:15000,days:28,gives:"品質稽查比較容易過，通路比較願意上架",need:function(L){return L.lv<3?"事業要 3 級":!indLic("stlic")?"先有商品檢驗標章":"";}}
  ],
  happen:[
    ["toy","試玩的小朋友不想回家","他抱著新玩具坐在角落，說這是他最好的朋友。",[["送他一個，拍照留念","知名度 +，評價 +",{bra:3,q:{rv:2}}],["跟他約好下次再來試玩","評價 +",{q:{rv:2},mor:2}]]],
    ["toy","顏料送錯顏色","訂的是紅色，來的是一種很難形容的粉紅色，一共四百公升。",[["全部做成限定版","收入 +，熱度 +",{m:1.2,q:{hype:5}}],["請廠商換貨","等幾天",{m:-.3,wait:2}]]],
    ["toy","老師傅要教大家做陀螺","他做了六十年的陀螺，說現在的陀螺轉得太急，沒有在想事情。",[["停線半天，全部的人都來學","花錢，玩具師能力成長",{m:-.6,grow:"toym"}],["請他錄成影片","士氣 +",{mor:2}]]],
    ["toy","隔壁學校的球飛進來","球打翻了一整箱彈珠。一萬兩千顆，正在下樓梯。",[["請小朋友一起來撿","社會形象 +，士氣 +",{soc:2,mor:2}],["停線清理","花錢",{m:-.5}]]],
    ["toy","家長寫信來","信上說玩具被弟弟摔了十次還沒壞，問你們是不是用真的木頭。",[["回信附一張木材證明","評價 +",{q:{rv:3}}],["把信貼在展示間","知名度 +",{bra:2}]]],
    ["toy","產線的機器唱歌","開模機運轉的時候，聲音剛好是生日快樂歌的節奏。",[["錄下來當工廠主題曲","士氣 +，知名度 +",{mor:3,bra:2}],["請模具師傅檢查一下","不良品 −",{q:{bad:-4}}]]]
  ],
  events:[{id:"raise"},{id:"poach"},{id:"angel"},{id:"seriesA"},{id:"press"},{id:"typhoon"},{id:"trip"},{id:"flu"},{id:"party"},{id:"holiday"},{id:"power"},{id:"cityfest"},{id:"conflict"},{id:"safety"}],
  kpis:[
    {id:"bad",name:"不良率",f:"pct",lv:[.05,.02],tip:"做出來的玩具裡，壞的佔幾成。品檢越嚴、品檢員越夠，就越低。",get:function(){var L=v2L("toy");return L&&L.open?tyBadRate(L)*(1-Math.min(.5,.12*roomsOf("qcroom").length+.2*cov("qcinsp"))):null;}},
    {id:"fun",name:"平均好玩",f:" 分",lv:[52,68],tip:"在賣的玩具平均幾分。主題和特色合不合、玩具師強不強，都會影響。",get:function(){var L=v2L("toy");return L&&L.open&&L.t.length?sum(L.t,function(t){return t.fun;})/L.t.length:null;}},
    {id:"sf",name:"平均安全",f:" 分",lv:[60,80],tip:"在賣的玩具平均安全分數。太低會被召回，稽查也過不了。",get:function(){var L=v2L("toy");return L&&L.open&&L.t.length?sum(L.t,function(t){return t.sf;})/L.t.length:null;}},
    {id:"turn",name:"庫存週轉",f:"pct",lv:[.25,.6],tip:"這個月賣掉的，佔庫存加賣掉的幾成。太低代表囤太多貨。",get:function(){var m=indM("toy");return m&&m.sold+m.stock?m.sold/(m.sold+m.stock):null;}},
    {id:"store",name:"倉庫使用率",f:"pct",lv:[.95,.7],tip:"成品倉放了幾成滿。滿了產線會停下來等。",get:function(){var L=v2L("toy");return L&&L.open?sum(L.t,function(t){return t.st;})/tyStore(L):null;}},
    {id:"perx",name:"每個玩具收入",f:"money",d2:1,tip:"這個月玩具銷售收入，除以賣出的個數。",get:function(){var m=indM("toy");return m&&m.sold?m.rev/m.sold:null;}},
    {id:"matc",name:"成本率",f:"pct",lv:[.75,.55],tip:"材料、檢查、機器和薪水，佔收入幾成。",get:function(){var m=indM("toy");return m&&m.rev?(m.cost+m.wage)/m.rev:null;}},
    {id:"rate",name:"家長評價",f:" 分",lv:[55,75],tip:"滿分 100。看好玩、安全和玩具醫院的口碑。",get:function(){var L=v2L("toy");return L&&L.open?L.rv:null;}},
    {id:"cls",name:"經典款",f:" 款",tip:"賣很久還在賣、成為經典的玩具。經典款不容易過時。",get:function(){var L=v2L("toy");return L?L.t.filter(function(t){return t.cls;}).length:null;}}
  ],
  milestones:{
    steps:[
      {name:"車庫玩具間",goal:"一款玩具賣出 2,000 個",open:"更多種類",test:function(){return !!G.biz.goal.toy;}},
      {name:"小玩具廠",goal:"事業升到 2 級",open:"桌遊、發條玩具、廠長",test:function(){var L=bizL("toy");return !!L&&L.lv>=2;}},
      {name:"玩具公司",goal:"拿到商品檢驗標章",open:"家長信任",test:function(){return indLic("stlic");}},
      {name:"玩具王國",goal:"事業升到 4 級",open:"小火車組",test:function(){var L=bizL("toy");return !!L&&L.lv>=4;}},
      {name:"每個人的童年",goal:"事業升到 5 級",open:"專精",test:function(){var L=bizL("toy");return !!L&&L.lv>=5;}}
    ],
    quarter:[
      {id:"ty_sold",make:function(st){var L=bizL("toy"),b=L?L.sum:0;return {t:"再賣出 "+(600+st*900)+" 個玩具",n:b+600+st*900,cash:3000+st*6000};},get:function(){var L=bizL("toy");return L?L.sum:0;}},
      {id:"ty_fun",make:function(st){return {t:"一款玩具好玩達到 "+(68+st*3)+" 分",n:68+st*3,cash:3000+st*5000};},get:function(){var L=v2L("toy");return L&&L.t.length?Math.max.apply(null,L.t.map(function(t){return t.fun;})):0;}},
      {id:"ty_rv",make:function(st){return {t:"家長評價達到 "+(68+st*3)+" 分",n:68+st*3,cash:3000+st*5000};},get:function(){var L=v2L("toy");return L?Math.round(L.rv):0;}},
      {id:"morale"},{id:"income"},{id:"staff"}
    ]
  },
  tutorial:{
    build:[{r:"toyroom",t:"蓋玩具設計室",d:"放辦公桌和玩具工作台。玩具師和設計師在這裡想點子。"},{r:"linerm",t:"蓋產線區",d:"放開模機、上色台和組裝桌，三站都要有。"},{r:"finstore",t:"蓋成品倉",d:"做好的玩具放這裡等出貨。",skip:1}],
    tips:[
      {id:"ty_stock",t:"倉庫快滿了",x:"成品倉滿了產線會停。少做一點、停掉賣不動的款，或蓋原料倉和成品倉擴充。",when:function(){var L=v2L("toy");return !!L&&L.open&&sum(L.t,function(t){return t.st;})>tyStore(L)*.92;}},
      {id:"ty_xmas",t:"聖誕節快到了",x:"十二月買氣是平常的兩倍。秋天先把貨做起來放，成品倉要夠大。",when:function(){var L=v2L("toy");return !!L&&L.open&&G.month>=8&&G.month<=10;}},
      {id:"ty_bad",t:"壞玩具變多了",x:"品檢太鬆或人手不夠，壞玩具會賣出去，之後可能被召回。蓋品檢室、找品檢員，或把檢查調嚴。",when:function(){var L=v2L("toy");return !!L&&L.open&&L.bad>20*L.lv;}},
      {id:"land"},{id:"cash"},{id:"seat"},{id:"mgr"}
    ],
    guide:{flow:["蓋設計室和產線區，按「開張」","設計玩具，請小朋友試玩，改到好玩","開模生產，顧好三站產線和品檢","秋天囤貨，聖誕節賣出去"],
      l:[["設計","種類、主題、特色要合。試玩會告訴你哪裡不對"],["產線","開模、上色、組裝三站，最慢的那站決定全部"],["品檢","檢查越嚴越慢，但壞玩具少，比較不會被召回"],["季節","十二月買氣兩倍，兒童節也不錯，秋天先囤貨"],["盲盒","隱藏版越難抽賣越多，但家長會生氣",2],["玩具醫院","修壞掉的玩具，口碑和評價慢慢變好",1]],
      tip:["產線區、模具間和原料倉會讓產量多一點，品檢室讓不良品少一點。","賣很久還在賣的玩具會變成經典款，不容易過時。","安全分數太低的玩具，寧可停掉也不要賣。"]}
  }
};
