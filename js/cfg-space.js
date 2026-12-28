"use strict";
/* ================= 行業設定檔：太空公司 ================= 格式見 cfg-core.js 和 cfg-food.js
   核心沿用既有 BZ.space（sys-orbit.js）：火箭 L.rk、訂單 L.od、自有衛星 L.sat、經驗 L.kn。
   火箭組裝室 cleanroom 是既有專用房間（data-new4），這裡以共用引用列為核心並給 dim 供自動建造；
   組裝速度、成功率加成由專屬空間在 sys-ind2-d 的 day/week 包裝裡疊加。 */
CFG.space={
  info:{name:"太空公司",ic:"rocket",tone:"#d5d6f0",d:"自己蓋組裝廠房和任務控制室，造火箭、送衛星上天，一次比一次可靠。",start:"一塊空地和一筆開辦費，組裝室和控制室都要自己蓋",goal:"第一次發射成功",hard:3},
  start:{log:"先把組裝室和任務控制室蓋好，再開張吧",need:["rkt","scctl"],first:"sc2_part",team:["rkt","scctl","scasm"],skill:[48,45,42],land:[],
    shop:{cash:58000,d:"接手一間車庫火箭隊：火箭組裝到一半，學校的衛星等著上天。",flow:"廠房已經能運作。先看火箭和訂單，準備把第一顆衛星送上去",start:"一間能運作的小廠房：組裝室、任務控制室、零件倉庫、酬載整合間",log:"前一位創辦人把鑰匙交給你，火箭上還貼著「加油」的紙條",
      rooms:[
        {t:"cleanroom",at:[0,0,5,3],door:[["h",4,3]],win:[["v",0,1]],put:"desk:2 mctrl"},
        {t:"scctlr",at:[5,0,3,3],door:[["v",5,2]],put:"sccon scscr"},
        {t:"scstore",at:[0,3,4,3],door:[["h",2,6]],put:"scrack:2 crate"},
        {t:"scpay",at:[4,3,4,3],door:[["v",4,4],["h",7,6]],put:"scpayt rockmod"}],
      items:[],
      take:[
        {t:"看看火箭和訂單",x:"到「專案 → 事業」。火箭組裝到一半，學校的衛星已經裝上去了，運費等發射成功才拿得到。",go:"proj:biz",keep:"知道了",now:function(L){return L.rk?[L.rk.k,L.rk.st]:null;}},
        {t:"決定組裝速度",x:"拚命趕工比較快，但大家比較累；慢慢來比較穩。也可以決定要不要買保險。",go:"proj:biz",keep:"就這樣組裝",now:function(L){return [L.eff,L.ins];}},
        {t:"等火箭組裝好",x:"時間開始走了。組裝看火箭工程師的人手，組裝室和零件倉庫齊全會快一點。",run:1,go:"proj:biz",ok:function(L){return !L.rk||L.rk.st!=="build"||L.fly>0;}},
        {t:"測試，或直接發射",x:"測試花錢花時間，但會找到沒發現的問題。成功率看經驗、測試和任務控制室。",go:"proj:biz",keep:"去看看"}]}},
  roles:[
    {id:"rkt",layer:"core",w:2.4,wear:"cap",hue:"blue"},
    {id:"scasm",layer:"core",w:2.2,pay:.95,wear:"helmet",hue:"orange",skills:{asm:"組裝",weld:"焊接",torque:"扭力",safe:"安全"},name:"組裝技師",short:"組裝",color:"#e97b34",out:"aer",outName:"航太",ic:"tool",desc:"把零件一顆一顆鎖上火箭。人手夠，組裝就快",cov:function(){return 42;}},
    {id:"scctl",layer:"core",w:1.6,pay:1.05,wear:"headset",hue:"purple",skills:{tele:"遙測",track:"追蹤",comm:"通訊",calm:"冷靜"},name:"任務控制員",short:"控制",color:"#9a6fb0",out:"sct",outName:"任務控制",ic:"headset",desc:"盯著遙測數據喊倒數。控制室有人顧，發射成功率比較穩",cov:function(){return 40;}},
    {id:"scprop",layer:"support",w:1,pay:1.15,wear:"cap",hue:"red",skills:{eng:"引擎",fuel:"燃料",test:"測試",safe:"安全"},name:"推進工程師",short:"推進",color:"#c9584e",out:"spr",outName:"推進",ic:"spark",desc:"引擎和燃料是他的地盤，試車的時候他在場比較安心",when:"蓋好測試區",cov:function(){return 45;},when2:function(){return roomsOf("sctest").length>0;}},
    {id:"scpayl",layer:"support",w:1,pay:1.1,wear:"clip",hue:"green",skills:{pay:"酬載",elec:"電子",test:"測試",doc:"文件"},name:"酬載工程師",short:"酬載",color:"#5fb08a",out:"spl",outName:"酬載",ic:"box",desc:"把客人的衛星安全裝上火箭，介面對不上是他的惡夢",when:"蓋好酬載整合間",cov:function(){return 42;},when2:function(){return roomsOf("scpay").length>0;}},
    {id:"scqa",layer:"support",w:1,pay:1.05,wear:"clip",hue:"gold",skills:{insp:"檢驗",doc:"文件",risk:"風險",audit:"稽核"},name:"品保工程師",short:"品保",color:"#d9a840",out:"sqa",outName:"品保",ic:"shield",desc:"每一顆螺絲都要簽名。品保顧得好，稽查和發射都比較穩",when:"蓋好測試區",cov:function(){return 45;},when2:function(){return roomsOf("sctest").length>0;}},
    {id:"scsat",layer:"support",w:1,pay:1.2,wear:"coat",hue:"blue",skills:{sat:"衛星",elec:"電子",soft:"軟體",test:"測試"},name:"衛星工程師",short:"衛星",color:"#5f8fc0",out:"sst",outName:"衛星",ic:"globe",desc:"做自己的衛星，送上天之後每個月都有月費",when:"蓋好衛星製造間",cov:function(){return 45;},when2:function(){return roomsOf("scsatrm").length>0;}},
    {id:"scdir",layer:"mgmt",w:.6,pay:1.7,wear:"suit",hue:"purple",skills:{lead:"帶人",plan:"規劃",risk:"風險",calm:"冷靜"},name:"任務總監",short:"總監",color:"#8d6fc0",out:"sdr",outName:"指揮",ic:"flag",desc:"發射當天他說了算，喊停的權力也在他手上",when:"事業 3 級",cov:function(){return 50;},when2:function(){var L=bizL("space");return !!L&&L.lv>=3;}},
    {id:"scbr",layer:"mgmt",w:.4,pay:1.6,wear:"suit",hue:"pink",skills:{brand:"品牌",pr:"公關",deal:"談約",trend:"趨勢"},name:"客戶與品牌經理",short:"客戶",color:"#df6a93",out:"sbr",outName:"客戶",ic:"star",desc:"把發射直播做成節目，客戶和訂單一起變多",when:"中型企業",cov:function(){return 55+G.stage*10;},when2:function(){return G.stage>=2;}},
    {id:"sal",layer:"support"},{id:"mkt",layer:"support"},{id:"hrs",layer:"support"},{id:"law",layer:"support"},{id:"fin",layer:"support"}
  ],
  rooms:[
    {id:"cleanroom",layer:"core",dim:[5,3]},
    {id:"scctlr",layer:"core",size:[9,3,3],good:32,need:"sccon scscr",plus:"sccon*3 scscr*2 screens*1 scclock*1",dim:[3,3],
      name:"任務控制室",office:true,roles:["scctl","scdir","scbr","mkt","sal"],bonus:.15,cost:6000,up:260,stage:0,tone:"#d5d6f0",ic:"headset",desc:"倒數和遙測都在這裡。控制員顧得好，發射成功率比較穩"},
    {id:"scstore",layer:"support",size:[9,3,3],good:30,need:"scrack:2",plus:"scrack*4 rackl*2 crate carton",dim:[4,3],
      name:"零件倉庫",office:true,roles:["scasm","scqa"],bonus:.15,cost:3500,up:160,stage:0,tone:"#eceef3",ic:"box",desc:"零件找得到，組裝就不會停下來等。組裝速度小幅提升"},
    {id:"scpay",layer:"support",size:[12,3,4],good:40,need:"scpayt rockmod",plus:"scpayt*2 rockmod*2 scsatm*2 cabinet",dim:[4,3],
      name:"酬載整合間",office:true,roles:["scpayl","scsat","rkt"],bonus:.15,cost:9000,up:340,stage:0,tone:"#d8f1df",ic:"box",desc:"客人的衛星在這裡裝上火箭，乾淨、安靜、不能掉東西"},
    {id:"sctest",layer:"support",size:[15,3,4],good:48,need:"sctstand sccon",plus:"sctstand*1 sccon*2 scfuel*2 cabinet",dim:[5,3],
      name:"測試區",office:true,roles:["scprop","scqa","rkt"],bonus:.2,cost:16000,up:560,stage:1,tone:"#f8bc8e",ic:"spark",desc:"引擎點火和震動測試。測試做得完整，沒發現的問題就少"},
    {id:"sclab",layer:"support",size:[12,3,4],good:42,need:"sccon scscr",plus:"sccon*3 scscr*2 whiteb*1 screens*1",dim:[4,3],
      name:"軌道分析室",office:true,roles:["scctl","scsat"],bonus:.15,cost:12000,up:420,stage:1,tone:"#d9ebf7",ic:"globe",desc:"算軌道、排窗口。發射窗口抓得準，成功率比較穩"},
    {id:"scsatrm",layer:"support",size:[15,3,4],good:48,need:"scpayt scsatm",plus:"scpayt*2 scsatm*3 cabinet screens*1",dim:[5,3],
      name:"衛星製造間",office:true,roles:["scsat","scpayl"],bonus:.2,cost:22000,up:700,stage:1,tone:"#e8def6",ic:"globe",desc:"做自己的衛星。天氣、通訊、觀測，送上天每個月收月費"},
    {id:"screc",layer:"front",size:[15,3,4],good:46,need:"screcp scrack",plus:"screcp*1 scrack*3 sccrane*1 crate",dim:[5,3],
      name:"回收整備場",office:true,roles:["scasm","scprop"],bonus:.15,cost:14000,up:480,stage:2,tone:"#f7e6c8",ic:"tool",desc:"回收回來的箭體在這裡整備，下一發不用全部重做"},
    {id:"open",layer:"support"},{id:"boss",layer:"front"},{id:"meeting",layer:"support"},{id:"sales",layer:"support"},{id:"mkt",layer:"support"},{id:"pantry",layer:"support"},{id:"lounge",layer:"support"},{id:"hr",layer:"support"},{id:"finroom",layer:"support"},{id:"legal",layer:"support"},{id:"gym",layer:"support"},{id:"garden",layer:"front"}
  ],
  furniture:[
    {id:"sccon",name:"任務控制台",cost:1500,w:2,h:2,seat:[1,1.5],face:0,stand:1,wall:1,solid:[[0,0,2,1]]},
    {id:"scscr",name:"軌道螢幕牆",cost:900,w:2,h:1,pt:.4},
    {id:"scrack",name:"零件架",cost:600,w:2,h:1},
    {id:"scpayt",name:"酬載整合台",cost:1800,w:2,h:2,seat:[1,1.5],face:0,stand:1,wall:1,solid:[[0,0,2,1]]},
    {id:"scsatm",name:"衛星模型",cost:700,w:1,h:1,pt:.4},
    {id:"sctstand",name:"試車台",cost:4500,w:2,h:2},
    {id:"scfuel",name:"燃料槽",cost:1200,w:1,h:1},
    {id:"screcp",name:"回收平台",cost:3800,w:2,h:2},
    {id:"sccrane",name:"吊車",cost:2600,w:2,h:2},
    {id:"scclock",name:"倒數鐘",cost:500,w:1,h:1,pt:.4},
    {id:"scsuit",name:"太空衣架",cost:800,w:1,h:1,pt:.4},
    {id:"scsign",name:"太空公司招牌",cost:1100,w:2,h:1,out:1,yard:1,solid:[[.1,.4,1.8,.5]]}
  ],
  goods:[{id:"launch",name:"衛星發射",d:"把客人的衛星送上天，運費看重量和成功率"},{id:"own",name:"自有衛星",d:"自己的衛星上天後，每個月收月費"},{id:"test",name:"測試服務",d:"幫別人做引擎點火和震動測試"}],
  contracts:[
    {id:"sc2_part",name:"零件加工委託",need:{aer:.8,sct:.2},sizes:[0,1],lv:1,want:{aer:"asm",sct:"tele"}},
    {id:"sc2_school",name:"學校衛星計畫",need:{aer:.7,sct:.3},sizes:[0,1],lv:1,soc:1,want:{aer:"stru",sct:"track"}},
    {id:"sc2_ball",name:"高空氣球觀測",need:{aer:.6,sct:.4},sizes:[0,1],lv:1,want:{aer:"navi",sct:"comm"}},
    {id:"sc2_eng",name:"引擎試車委託",need:{aer:.8,sct:.2},sizes:[1,2],lv:2,want:{aer:"eng",sct:"tele"}},
    {id:"sc2_track",name:"地面站追蹤服務",need:{aer:.4,sct:.6},sizes:[1,2],lv:2,want:{aer:"navi",sct:"track"}},
    {id:"sc2_cube",name:"立方衛星星座",need:{aer:.7,sct:.3},sizes:[2],lv:3,want:{aer:"stru",sct:"comm"}},
    {id:"sc2_show",name:"太空展主秀",need:{aer:.6,sct:.4},sizes:[2,3],lv:3,soc:1,want:{aer:"asm",sct:"calm"}},
    {id:"sc2_map",name:"國土觀測衛星",need:{aer:.8,sct:.2},sizes:[3],lv:4,ind:"gov",want:{aer:"navi",sct:"track"}},
    {id:"sc2_base",name:"月球基地補給",need:{aer:.8,sct:.2},sizes:[4],lv:5,ind:"gov",want:{aer:"eng",sct:"tele"}}
  ],
  products:[],
  licenses:[
    {id:"sclic",name:"發射載具許可",cost:0,days:0,auto:1,gives:"可以造火箭、送衛星上天"},
    {id:"scrange",name:"射場安全許可",cost:9000,days:14,gives:"測試和發射更安全，稽查比較容易過",need:function(){return !roomsOf("sctest").length?"先蓋測試區":roleSkill("rkt",1)<48?"火箭工程師能力要到 48":"";}},
    {id:"scfreq",name:"無線電頻率執照",cost:5000,days:10,gives:"自有衛星的通訊加值月費",need:function(){return !roomsOf("scctlr").length?"先蓋任務控制室":!indLic("sclic")?"先有發射載具許可":"";}}
  ],
  happen:[
    ["space","發射窗口只剩十分鐘","雲層正在靠近，客戶在直播間裡看著。",[["照計畫發射","成功率小降，士氣 +",{q:{r:-1},mor:3}],["延後一天","花錢，成功率 +",{m:-.6,q:{r:2}}]]],
    ["space","學校寄來一封信","「我們的衛星在天上還好嗎？」附了一張全班的合照。",[["回傳一張地球的照片","評價 +，社會形象 +",{soc:3,bra:2}],["邀他們來參觀廠房","常客和訂單 +",{m:.5,soc:2}]]],
    ["space","試車台的雞又不生蛋了","隔壁村長站在門口，手裡拿著一籃空的蛋盒。",[["賠他一年的雞蛋錢","花錢，社會形象 +",{m:-.4,soc:3}],["請他來看下一次試車","士氣 +",{mor:3}]]],
    ["space","一位工程師把螺絲排成火箭的形狀","他說這是祈福。品保說這是未登記的零件。",[["拍照留念，再登記","士氣 +，經驗 +",{mor:2,q:{kn:1}}],["全部收回零件倉庫","成功率 +",{q:{r:1}}]]],
    ["space","客戶想在衛星上貼廣告","貼紙要耐三百度，還不能擋太陽能板。",[["接下來，收廣告費","收入 +",{m:1.2}],["婉拒，怕影響散熱","成功率 +",{q:{r:1}}]]],
    ["space","老工程師說他夢到火箭說話","火箭說：「我準備好了。」他說這通常很準。",[["相信他，提前檢查一次","經驗 +",{q:{kn:1},mor:2}],["照流程走完所有檢查","成功率 +",{q:{r:2}}]]]
  ],
  events:[{id:"raise"},{id:"poach"},{id:"angel"},{id:"seriesA"},{id:"press"},{id:"typhoon"},{id:"trip"},{id:"flu"},{id:"coffee"},{id:"party"},{id:"holiday"},{id:"power"},{id:"cityfest"},{id:"conflict"},{id:"safety"}],
  kpis:[
    {id:"rate",name:"發射成功率",f:"pct",lv:[.7,.9],tip:"發射過的火箭裡，成功上天的比例。",get:function(){var L=v2L("space");return L&&L.fly?L.ok/L.fly:null;}},
    {id:"say",name:"預估成功率",f:"pct",lv:[.75,.92],tip:"現在這支火箭，大家以為的成功率。測試會找到沒發現的問題。",get:function(){var L=v2L("space");return L&&L.open&&L.rk?scSay(L):null;}},
    {id:"row",name:"連續成功",f:" 發",tip:"連續成功幾發了。客戶最愛看這個數字。",get:function(){var L=v2L("space");return L&&L.open?L.row:null;}},
    {id:"kn",name:"飛行經驗",f:" 點",tip:"飛過、測過累積的經驗，直接加在成功率上。",get:function(){var L=v2L("space");return L&&L.open?L.kn:null;}},
    {id:"prog",name:"組裝進度",f:"pct",tip:"現在這支火箭做好幾成了。",get:function(){var L=v2L("space");return L&&L.open&&L.rk?L.rk.f:null;}},
    {id:"od",name:"待送酬載",f:" 件",tip:"等著上火箭的衛星和貨物。",get:function(){var L=v2L("space");return L&&L.open?L.od.length:null;}},
    {id:"fee",name:"待收運費",f:"money",tip:"訂單的運費加起來，發射成功才拿得到。",get:function(){var L=v2L("space");return L&&L.open?sum(L.od,function(o){return o.fee||0;}):null;}},
    {id:"sat",name:"自有衛星",f:" 顆",tip:"自己的衛星在天上幾顆，每個月收月費。",get:function(){var L=v2L("space");return L&&L.open?L.sat.length:null;}},
    {id:"satinc",name:"衛星月費",f:"money",tip:"自有衛星每個月帶來的收入。",get:function(){var L=v2L("space");return L&&L.open?sum(L.sat,function(s){return SCOWN[s.k]?SCOWN[s.k].inc:0;}):null;}},
    {id:"found",name:"找到的問題",f:" 個",tip:"測試時找到的隱藏問題。找到越多，發射越安心。",get:function(){var L=v2L("space");return L&&L.open?L.found:null;}}
  ],
  milestones:{
    steps:[
      {name:"車庫火箭隊",goal:"第一次發射成功",open:"更大的火箭",test:function(){return !!G.biz.goal.space;}},
      {name:"可靠的隊伍",goal:"連續成功 3 發",open:"客戶更信任",test:function(){var L=v2L("space");return !!L&&L.row>=3;}},
      {name:"自己的衛星",goal:"送一顆自有衛星上天",open:"每月月費",test:function(){var L=v2L("space");return !!L&&L.sat.length>=1;}},
      {name:"中型火箭",goal:"事業升到 3 級",open:"任務總監",test:function(){var L=bizL("space");return !!L&&L.lv>=3;}},
      {name:"星星的鄰居",goal:"事業升到 5 級",open:"登月火箭",test:function(){var L=bizL("space");return !!L&&L.lv>=5;}}
    ],
    quarter:[
      {id:"sc_ok",make:function(st){var L=v2L("space"),n=(L?L.ok:0)+1;return {t:"累計成功發射 "+n+" 發",n:n,cash:6000+st*12000};},get:function(){var L=v2L("space");return L?L.ok:0;}},
      {id:"sc_sat",make:function(st){var L=v2L("space"),n=(L?L.sat.length:0)+1;return {t:"自有衛星增加到 "+n+" 顆",n:n,cash:8000+st*14000};},get:function(){var L=v2L("space");return L?L.sat.length:0;}},
      {id:"sc_rate",make:function(st){return {t:"預估成功率達到 "+(85+st*2)+"%",n:85+st*2,cash:5000+st*9000};},get:function(){var L=v2L("space");return L&&L.rk?Math.round(scSay(L)*100):0;}},
      {id:"morale"},{id:"income"},{id:"staff"}
    ]
  },
  tutorial:{
    build:[{r:"cleanroom",t:"蓋火箭組裝室",d:"放兩張桌子和一台控制機。火箭在這裡組裝，組裝室越多成功率越穩。"},{r:"scctlr",t:"蓋任務控制室",d:"放任務控制台和軌道螢幕牆。倒數和遙測都在這裡。"},{r:"scpay",t:"蓋酬載整合間",d:"客人的衛星在這裡裝上火箭。可以晚一點蓋。",skip:1}],
    tips:[
      {id:"sc_ready",t:"火箭準備好了",x:"組裝完成。先做測試找到隱藏問題，再挑天氣好的日子發射。",when:function(){var L=v2L("space");return !!L&&L.open&&L.rk&&L.rk.st!=="build";}},
      {id:"sc_due",t:"有訂單快到期了",x:"客戶等太久會把衛星交給別家。先裝快到期的，或趕快組裝下一支火箭。",when:function(){var L=v2L("space");return !!L&&L.open&&L.od.some(function(o){return o.due-G.day<30;});}},
      {id:"sc_test",t:"測試區能讓發射更穩",x:"蓋測試區、找品保工程師，測試找到的問題越多，真正的成功率越高。",when:function(){var L=v2L("space");return !!L&&L.lv>=2&&!roomsOf("sctest").length;}},
      {id:"land"},{id:"cash"},{id:"seat"},{id:"mgr"}
    ],
    guide:{flow:["蓋組裝室和任務控制室，按「開張」","組裝火箭，把客人的衛星裝上去","測試找到隱藏問題，挑好天氣發射","成功率和經驗變高，造更大的火箭、送自己的衛星"],
      l:[["組裝","組裝看火箭工程師和組裝技師的人手，零件倉庫齊全會快一點"],["訂單","運費看重量，發射成功才拿得到。等太久客戶會走"],["測試","引擎點火、震動測試、全系統演練，會找到沒發現的問題"],["成功率","經驗、工程師能力、組裝室、測試和控制室一起決定"],["自有衛星","天氣、通訊、觀測衛星送上天後，每個月收月費"],["保險","發射前可以買保險，失敗的時候賠一部分",1]],
      tip:["暴風雨天不要發射，成功率直接歸零。","連續成功是客戶最愛看的數字。","登月火箭是最後的目標。"]}
  }
};
