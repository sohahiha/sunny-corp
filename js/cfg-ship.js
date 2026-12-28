"use strict";
/* ================= 行業設定檔：物流快遞 ================= 格式見 cfg-core.js 和 cfg-food.js
   核心產出沿用既有的 dlv（BZ.ship 的路線/車輛機制認它），新職位另外給 srt/dsp 等產出。 */
CFG.ship={
  info:{name:"物流快遞",ic:"truck",tone:"#fbdcb4",d:"自己蓋分揀區、月台和調度室，買車、排路線，把包裹準時送到。",start:"一塊空地和一筆開辦費，調度室、分揀區都要自己蓋",goal:"連續四週，準時率都在九成以上",hard:1},
  start:{log:"先把調度室和分揀區蓋好，再開張吧",need:["drv","sorter"],first:"lg2_move",team:["drv","sorter","dispat"],skill:[47,44,42],land:["33"],
    shop:{cash:26000,d:"接手一間小配送站，買車、排路線，把包裹準時送到。",flow:"配送站已經能營業。先看路線和車，再決定怎麼發車",start:"一間能營業的小配送站：調度室、分揀區、月台、退件處理區、司機休息室",log:"前一位老闆把車鑰匙交給你，月台上已經堆了一排包裹",
      rooms:[
        {t:"dispatch",at:[0,0,5,3],door:[["h",4,3]],win:[["h",1,3]],put:"desk:2 routemap"},
        {t:"sortrm",at:[5,0,6,3],door:[["h",10,3]],put:"belt:2 scanst"},
        {t:"dockrm",at:[12,0,5,3],door:[["h",16,3]],put:"docklev crate:2"},
        {t:"retrm",at:[0,4,5,3],door:[["h",4,7]],win:[["h",1,7]],put:"retdesk:2 shelf"},
        {t:"drivrm",at:[6,4,4,3],door:[["h",6,7]],put:"locker2:2 bench2"}],
      items:[],
      take:[
        {t:"看看路線和車",x:"到「專案 → 事業」看每條路線有幾件包裹、車載不載得完。車停在停車場沒有跑，就是在花錢。",go:"proj:biz",keep:"看過了"},
        {t:"決定怎麼發車",x:"準時就走客人願意多付錢，裝滿才走最省油但常常遲到。在同一頁選一種。",go:"proj:biz",keep:"用現在的方式",now:function(L){return L.pol;}},
        {t:"讓車跑起來",x:"時間開始走了。每週五結算運費、油錢和遲到賠償，準時率會慢慢變成名氣。",run:1,go:"proj:biz",ok:function(L){return L.m.day>=2;}},
        {t:"看準時率",x:"準時率低於八成，客人會慢慢變少。分揀區、月台和調度員都會讓準時率好一點。",go:"proj:biz",keep:"知道了"}]}},
  roles:[
    {id:"drv",layer:"core",w:2.4,wear:"cap",hue:"orange"},
    {id:"sorter",layer:"core",w:2.4,pay:.75,wear:"vest",hue:"blue",skills:{sort:"分揀",scan:"掃碼",fast:"速度",care:"輕放"},name:"分揀員",short:"分揀",color:"#5b9fd8",out:"srt",outName:"分揀",ic:"box",desc:"把包裹分到對的路線。分得快又準，車才能準時出發"},
    {id:"dispat",layer:"core",desk:1,w:1.6,pay:1,wear:"headset",hue:"purple",skills:{route:"路線",plan:"排班",data:"數據",calm:"應變"},name:"調度員",short:"調度",color:"#9469c4",out:"dsp",outName:"調度",ic:"map",desc:"排路線、看路況、接司機電話。準時率有一半是他的功勞"},
    {id:"mech",layer:"support",w:1,pay:1,wear:"cap",hue:"grey",skills:{fix:"修車",tire:"輪胎",elec:"電系",safe:"安全"},name:"車輛維修員",short:"維修",color:"#8c92a6",out:"mec",outName:"維修",ic:"tool",desc:"車子磨損得慢，比較不會壞在路上",when:"蓋好車輛維修角",cov:function(){return 40;},when2:function(){return roomsOf("maintrm").length>0;}},
    {id:"coldop",layer:"support",w:1,pay:.95,wear:"coat",hue:"blue",skills:{cold:"冷藏",temp:"溫度紀錄",fifo:"先進先出",hyg:"衛生"},name:"冷鏈管理員",short:"冷鏈",color:"#4fa8c0",out:"cln",outName:"冷鏈",ic:"drop",desc:"顧冷藏區的溫度紀錄。生鮮路線和稽查都靠他",when:"蓋好冷藏區",cov:function(){return 40;},when2:function(){return roomsOf("coldrm").length>0;}},
    {id:"retproc",layer:"support",desk:1,w:1,pay:.85,wear:"headset",hue:"pink",skills:{talk:"溝通",solve:"解決問題",scan:"掃碼",calm:"應變"},name:"退件客服",short:"退件",color:"#df6a93",out:"ret",outName:"退件",ic:"chat",desc:"處理退件和客訴。客人打來罵人，他聽完還能讓對方說謝謝",when:"蓋好退件處理區",cov:function(){return 42;},when2:function(){return roomsOf("retrm").length>0;}},
    {id:"fleetmgr",layer:"mgmt",w:.6,pay:1.5,wear:"suit",hue:"blue",skills:{lead:"帶人",route:"路線",cost:"成本",safe:"安全"},name:"車隊經理",short:"車隊",color:"#2f6fb0",out:"flm",outName:"管理",ic:"truck",desc:"管車、管人、管保養。車越多越需要他",when:"事業 2 級",cov:function(){var L=bizL("ship");return 45+(L?L.v.length*2:0);},when2:function(){var L=bizL("ship");return !!L&&L.lv>=2;}},
    {id:"netmgr",layer:"mgmt",w:.4,pay:1.7,wear:"suit",hue:"purple",skills:{plan:"規劃",nego:"談判",data:"數據",expand:"展站"},name:"網路經理",short:"網路",color:"#5f3f8e",out:"ntm",outName:"網路",ic:"globe",desc:"談轉運站和企業合約，把配送網越織越大",when:"事業 4 級",cov:function(){return 55+G.stage*5;},when2:function(){var L=bizL("ship");return !!L&&L.lv>=4;}},
    {id:"sal",layer:"support"},{id:"mkt",layer:"support"},{id:"hrs",layer:"support"},{id:"law",layer:"support"},{id:"fin",layer:"support"},{id:"sup",layer:"support"}
  ],
  rooms:[
    {id:"dispatch",layer:"core",dim:[5,3],auto:"desk:2 routemap"},
    {id:"sortrm",layer:"core",size:[15,3,5],good:48,need:"belt:2 scanst",plus:"belt*3 parcels*3 crate*4 carton*4 scanst*2",dim:[6,3],
      name:"分揀區",office:true,roles:["sorter","drv","dispat"],bonus:.15,cost:2400,up:170,stage:0,tone:"#fbdcb4",ic:"box",desc:"包裹在輸送帶上分到各條路線。分揀越順，車越準時出發"},
    {id:"dockrm",layer:"core",size:[12,3,4],good:40,need:"docklev",plus:"docklev*2 crate*4 carton*4 parcels*2",dim:[5,3],
      name:"月台",office:true,roles:["drv","sorter","mech"],bonus:.15,cost:2000,up:150,stage:0,tone:"#e8d6b9",ic:"truck",desc:"車靠過來裝貨的地方。月台順，裝車快，準時率好一點"},
    {id:"coldrm",layer:"support",size:[12,3,4],good:40,need:"coldunit coldrack",plus:"coldrack*4 coldunit*2 desk*1 crate*2",dim:[5,3],
      name:"冷藏區",office:true,roles:["coldop","sorter"],bonus:.15,cost:6800,up:340,stage:0,tone:"#d9ebf7",ic:"drop",desc:"生鮮包裹先放這裡，溫度有紀錄。冷鏈稽查比較容易過"},
    {id:"retrm",layer:"support",size:[9,3,3],good:30,need:"retdesk:2",plus:"retdesk*3 shelf*2 crate*3 carton*2",dim:[5,3],
      name:"退件處理區",office:true,roles:["retproc","sup","sorter"],bonus:.15,cost:1700,up:130,stage:0,tone:"#fce0e8",ic:"chat",desc:"退件在這裡拆、查、重新上架或退回。客人評價比較不會掉"},
    {id:"maintrm",layer:"support",size:[12,3,4],good:40,need:"carlift",plus:"carlift*2 tool*2 crate*2 shelf",dim:[5,3],
      name:"車輛維修角",office:true,roles:["mech","drv"],bonus:.15,cost:5600,up:300,stage:0,tone:"#eceef3",ic:"tool",desc:"自己的維修角。車子磨損得慢，比較不會壞在路上"},
    {id:"drivrm",layer:"support",size:[9,3,3],good:30,need:"locker2:2 bench2",plus:"locker2*6 bench2*2 sofa*1 vending*1 cooler*1",dim:[4,3],
      name:"司機休息室",cost:1300,up:100,stage:0,tone:"#e6dcf0",ic:"staff",desc:"司機換衣服、吃飯、瞇一下的地方。休息夠，開車比較安全"},
    {id:"chargerm",layer:"support",size:[9,3,3],good:30,need:"charger:2",plus:"charger*6 crate*2",dim:[4,3],
      name:"充電站",office:true,roles:["mech","drv"],bonus:.15,cost:7200,up:260,stage:1,tone:"#e0eec4",ic:"spark",desc:"電動貨車在這裡充電。油錢省下來，月底看得到"},
    {id:"hubrm",layer:"support",size:[24,4,6],good:72,need:"belt highrack",plus:"highrack*4 belt*3 parcels*4 crate*4 carton*4",dim:[6,4],
      name:"轉運倉儲",office:true,roles:["sorter","dispat","fleetmgr","netmgr"],bonus:.2,cost:24000,up:760,stage:2,tone:"#f8da8a",ic:"office",desc:"大批包裹先進轉運倉再分出去。旺季爆量比較撐得住，準時率也好"},
    {id:"open",layer:"support"},{id:"boss",layer:"front"},{id:"meeting",layer:"support"},{id:"sales",layer:"support"},{id:"mkt",layer:"support"},{id:"support",layer:"support"},{id:"pantry",layer:"support"},{id:"lounge",layer:"support"},{id:"hr",layer:"support"},{id:"finroom",layer:"support"},{id:"legal",layer:"support"},{id:"gym",layer:"support"},{id:"garden",layer:"front"}
  ],
  furniture:[
    {id:"belt",name:"分揀輸送帶",cost:1600,w:3,h:1},
    {id:"scanst",name:"掃碼台",cost:700,w:2,h:2,seat:[1,1.5],face:0,stand:1,wall:1,solid:[[0,0,2,1]]},
    {id:"docklev",name:"月台升降台",cost:1800,w:2,h:2,seat:[1,1.5],face:0,stand:1,wall:1,solid:[[0,0,2,1]]},
    {id:"coldunit",name:"冷藏機組",cost:2200,w:2,h:1},
    {id:"coldrack",name:"冷藏貨架",cost:800,w:2,h:1},
    {id:"retdesk",name:"退件處理台",cost:650,w:2,h:2,seat:[1,.62],face:2,stand:1,wall:1,solid:[[0,1,2,.95]]},
    {id:"carlift",name:"車輛升降機",cost:3200,w:3,h:2,seat:[1.5,1.5],face:0,stand:1,wall:1,solid:[[0,0,3,1]]},
    {id:"locker2",name:"司機更衣櫃",cost:260,w:1,h:1,wall:1},
    {id:"charger",name:"充電樁",cost:1500,w:1,h:1},
    {id:"highrack",name:"高層貨架",cost:1200,w:3,h:1},
    {id:"shipsign",name:"配送站招牌",cost:900,w:2,h:1,out:1,yard:1,solid:[[.1,.4,1.8,.5]]}
  ],
  goods:[{id:"day",name:"同日達",d:"市區當天送到，看準時率"},{id:"cold",name:"冷鏈配送",d:"生鮮低溫送，看冷藏車和冷藏區"},{id:"corp",name:"企業合約",d:"固定客戶的大批包裹，看車隊和轉運倉"}],
  contracts:[
    {id:"lg2_move",name:"搬家服務",need:{dlv:.7,srt:.3},sizes:[0,1],lv:1,want:{dlv:"load",srt:"care"}},
    {id:"lg2_day",name:"當日快遞",need:{dlv:.8,srt:.2},sizes:[0,1],lv:1,want:{dlv:"city",srt:"fast"}},
    {id:"lg2_frag",name:"易碎品運送",need:{dlv:.7,srt:.3},sizes:[0,1],lv:1,want:{dlv:"load",srt:"care"}},
    {id:"lg2_cold",name:"低溫配送",need:{dlv:.7,dsp:.3},sizes:[1],lv:2,want:{dlv:"city",dsp:"route"}},
    {id:"lg2_store",name:"超商補貨",need:{dlv:.7,srt:.3},sizes:[1,2],lv:2,want:{dlv:"city",srt:"scan"}},
    {id:"lg2_art",name:"美術館搬運",need:{dlv:.6,dsp:.4},sizes:[2],lv:3,want:{dlv:"load",dsp:"calm"}},
    {id:"lg2_ret",name:"電商退貨回收",need:{dlv:.5,ret:.5},sizes:[2,3],lv:3,want:{dlv:"city",ret:"solve"}},
    {id:"lg2_aid",name:"救災物資運送",need:{dlv:.7,dsp:.3},sizes:[2,3],lv:4,ind:"gov",soc:4,want:{dlv:"long",dsp:"calm"}},
    {id:"lg2_net",name:"全國配送網",need:{dlv:.6,dsp:.4},sizes:[4],lv:5,want:{dlv:"long",dsp:"data"}}
  ],
  products:[],
  licenses:[
    {id:"reg",name:"汽車貨運業登記",cost:0,days:0,auto:1,gives:"可以跑路線、接貨運案"},
    {id:"coldlic",name:"食品業者登錄（運輸）",cost:6000,days:10,gives:"冷鏈稽查比較容易過，生鮮客戶比較信任",need:function(L){return !roomsOf("coldrm").length?"先蓋冷藏區":!staffOf("coldop").length?"要有冷鏈管理員":"";}},
    {id:"safelic",name:"駕駛人安全教育訓練",cost:8000,days:7,gives:"交通安全稽查比較容易過，司機比較穩",need:function(L){return !roomsOf("drivrm").length?"先蓋司機休息室":L.lv<2?"事業要 2 級":"";}}
  ],
  happen:[
    ["ship","包裹裡有活的東西","箱子在月台上自己動了一下，裡面傳出很小的叫聲。",[["打電話給寄件人，請他來接","評價 +",{q:{rv:3},soc:2}],["小心送到，註明輕放","",{q:{rv:1}}]]],
    ["ship","收件人不在家","按了三次門鈴，鄰居說他去旅行了，要下週才回來。",[["放管理室，拍照傳給他","評價 +",{q:{rv:2}}],["明天再送一次","準時率 −",{q:{ot:-2}}]]],
    ["ship","司機的女兒畫了路線圖","她把爸爸每天跑的路畫成一張藏寶圖，貼在調度室牆上。",[["裱起來掛好","士氣 +，知名度 +",{mor:3,bra:2}],["請她下次畫大一點","士氣 +",{mor:2}]]],
    ["ship","巷口在施工","整條巷子封起來，車進不去，包裹還剩三十件。",[["用推車一趟一趟送","花錢，評價 +",{m:-.5,q:{rv:3},mor:-2}],["打電話請客人到巷口拿","評價 −",{q:{rv:-3}}]]],
    ["ship","有人寄了一箱磚頭","收件人打開，說這是他訂的，蓋狗屋要用。",[["幫他搬到院子裡","評價 +，士氣 −",{q:{rv:2},mor:-2}],["放在門口就好","",{}]]],
    ["ship","雙十一提前爆量","月台的包裹堆到天花板，分揀員說他夢到輸送帶。",[["請臨時人員來幫忙","花錢，準時率 +",{m:-1,q:{ot:3}}],["大家加班撐過去","士氣 −，準時率 +",{mor:-3,q:{ot:2}}]]]
  ],
  events:[{id:"raise"},{id:"poach"},{id:"angel"},{id:"seriesA"},{id:"press"},{id:"typhoon"},{id:"trip"},{id:"flu"},{id:"party"},{id:"holiday"},{id:"power"},{id:"cityfest"},{id:"conflict"},{id:"safety"}],
  kpis:[
    {id:"ot",name:"準時率",f:"pct",lv:[.82,.93],tip:"最近送出的包裹，準時到的佔幾成。九成以上客人才會留下來。",get:function(){var L=v2L("ship");return L&&L.open?L.ot:null;}},
    {id:"fill",name:"路線送完率",f:"pct",lv:[.55,.85],tip:"這個月想送的包裹，真的送出去的佔幾成。車不夠就會掉。",get:function(){var m=indM("ship");return m&&m.dem?m.x/m.dem:null;}},
    {id:"perx",name:"每件運費",f:"money",d2:1,tip:"這個月運費收入，除以送出的件數。",get:function(){var m=indM("ship");return m&&m.x?m.rev/m.x:null;}},
    {id:"costx",name:"每件成本",f:"money",d2:1,tip:"油錢、賠償、保養和薪水，除以送出的件數。",get:function(){var m=indM("ship");return m&&m.x?(m.cost+m.wage)/m.x:null;}},
    {id:"idle",name:"閒置車輛",f:" 台",d1:1,tip:"平均一天有幾台車停在停車場沒有跑。閒著的車也在花錢。",get:function(){var m=indM("ship");return m&&m.day?m.idle/m.day:null;}},
    {id:"wear",name:"車輛平均磨損",f:" 分",lv:[65,35],tip:"0 是新車，100 快壞了。磨損高，準時率會掉，還會壞在路上。",get:function(){var L=v2L("ship");return L&&L.open&&L.v.length?sum(L.v,function(v){return v.w;})/L.v.length:null;}},
    {id:"fuel",name:"油價",f:"pct",lv:[1.2,1],tip:"100% 是平常的價錢。電動貨車和充電站可以少受影響。",get:function(){var L=v2L("ship");return L?L.fu:null;}},
    {id:"rate",name:"客戶評價",f:" 分",lv:[55,75],tip:"滿分 100。看準時率、退件處理和司機態度。",get:function(){var L=v2L("ship");return L&&L.open?L.rv:null;}},
    {id:"tot",name:"累計送達",f:" 件",tip:"從開張到現在，總共送了幾件包裹。",get:function(){var L=v2L("ship");return L?L.tot2:null;}}
  ],
  milestones:{
    steps:[
      {name:"一台小貨車",goal:"連續四週準時率九成以上",open:"更多路線",test:function(){return !!G.biz.goal.ship;}},
      {name:"社區車隊",goal:"事業升到 2 級，開生鮮路線",open:"冷藏車、車隊經理",test:function(){var L=bizL("ship");return !!L&&L.lv>=2;}},
      {name:"區域物流",goal:"拿到食品業者登錄（運輸）",open:"冷鏈客戶",test:function(){return indLic("coldlic");}},
      {name:"全國物流",goal:"事業升到 4 級",open:"聯結車、網路經理",test:function(){var L=bizL("ship");return !!L&&L.lv>=4;}},
      {name:"路的主人",goal:"事業升到 5 級",open:"專精",test:function(){var L=bizL("ship");return !!L&&L.lv>=5;}}
    ],
    quarter:[
      {id:"lg_ot",make:function(st){return {t:"準時率達到 "+(88+st*2)+"%",n:88+st*2,cash:3000+st*5000};},get:function(){var L=v2L("ship");return L?Math.round(L.ot*100):0;}},
      {id:"lg_x",make:function(st){var L=bizL("ship"),b=L?Math.round(L.tot2):0;return {t:"再送出 "+(800+st*1200)+" 件包裹",n:b+800+st*1200,cash:3000+st*6000};},get:function(){var L=bizL("ship");return L?Math.round(L.tot2):0;}},
      {id:"lg_rv",make:function(st){return {t:"客戶評價達到 "+(68+st*3)+" 分",n:68+st*3,cash:3000+st*5000};},get:function(){var L=v2L("ship");return L?Math.round(L.rv):0;}},
      {id:"morale"},{id:"income"},{id:"staff"}
    ]
  },
  tutorial:{
    build:[{r:"dispatch",t:"蓋調度室",d:"放辦公桌和路線圖。調度員在這裡排路線。"},{r:"sortrm",t:"蓋分揀區",d:"放分揀輸送帶和掃碼台。包裹先分好，車才能準時出發。"},{r:"dockrm",t:"蓋月台",d:"車靠過來裝貨的地方。",skip:1}],
    tips:[
      {id:"lg_idle",t:"有車沒在跑",x:"停在停車場的車也在花保養費。到「專案 → 事業」把車放到路線，或按自動排路線。",when:function(){var L=v2L("ship");return !!L&&L.open&&L.v.some(function(v){return !v.r;});}},
      {id:"lg_wear",t:"車子很舊了",x:"磨損太高的車會壞在路上。進廠大保養，或蓋車輛維修角、找維修員，磨損會慢一點。",when:function(){var L=v2L("ship");return !!L&&L.open&&L.v.some(function(v){return v.w>65;});}},
      {id:"lg_peak",t:"旺季快到了",x:"十一、十二月包裹會多很多。先買車、蓋轉運倉儲，或準備請臨時人員，才不會爆量。",when:function(){var L=v2L("ship");return !!L&&L.open&&G.month===10;}},
      {id:"land"},{id:"cash"},{id:"seat"},{id:"mgr"}
    ],
    guide:{flow:["蓋調度室和分揀區，按「開張」","買車，把車放到路線","選發車方式：準時就走或裝滿才走","顧準時率和車況，開更多路線"],
      l:[["路線","每條路線件數、運費和路程都不同。冷藏路線一定要冷藏車"],["發車","準時就走運費高，裝滿才走省油但遲到賠償多"],["準時率","準時，路線名氣就長，包裹變多；遲到，客人慢慢走"],["車況","磨損高會壞在路上。保養方式和維修角都有用"],["旺季","十一、十二月包裹大增，先準備車和人手",1],["退件","退件處理區和退件客服，讓評價比較不會掉"]],
      tip:["分揀區、月台和調度員都會讓準時率好一點。","山線和離島颱風天不能走，那幾天先把車調去別的路線。","電動貨車幾乎不用油錢，充電站蓋好月底更省。"]}
  }
};
