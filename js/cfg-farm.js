"use strict";
/* ================= 行業設定檔：農場 ================= 格式見 cfg-core.js 和 cfg-inn.js */
CFG.farm={
  info:{name:"農場",ic:"sprout",tone:"#dcebbd",d:"自己開農田、蓋溫室和育苗室，照季節種，看天氣和行情決定什麼時候賣。",start:"三塊空地和一筆開辦費，農田、溫室都要自己蓋",goal:"把一批作物賣到行情以上的好價錢",hard:1},
  start:{log:"先把農田和倉庫準備好，再開張吧",need:["farmer","picker"],first:"fa2_box",team:["farmer","picker","agron"],skill:[47,44,42],land:["33","13"],
    shop:{cash:30000,d:"接手一座小農場，照季節種，看天氣和行情決定什麼時候賣。",flow:"農場已經能營業。先看哪塊田可以收，再選要賣給誰",start:"一座能營業的小農場：四塊農田（有一塊可以收了）、育苗室、溫室、冷藏倉庫、農機具庫",log:"前一位老闆把田交給你，有一塊已經可以收了",
      rooms:[
        {t:"nursr",at:[0,0,5,4],door:[["h",4,4]],win:[["h",1,4],["h",2,4]],put:"seedt:3 seedbed"},
        {t:"ghouse",at:[5,0,4,3],door:[["h",8,3]],win:[["h",5,3],["h",6,3]],put:"gbed:2"},
        {t:"barn",at:[10,0,3,3],door:[["h",12,3]],put:"toolrk"},
        {t:"coldw",at:[13,0,4,3],door:[["h",16,3]],put:"ckdesk coldcab:2"}],
      items:[["field",18,0],["field",21,0],["field",18,2],["field",21,2]],
      after:function(L){var f=L.f.filter(function(x){return x.c&&!x.gh;})[0];if(f){f.g=1;f.st="ripe";f.rd=0;f.q=72;}},
      take:[
        {t:"看看田裡長得怎樣",x:"到「專案 → 事業」的「農場的田」。有一塊已經可以收，其他的還在長。",go:"proj:biz",keep:"看過了"},
        {t:"選要賣給誰",x:"批發照每天的行情，契作價錢穩定。在同一頁的「農場怎麼種、怎麼賣」。",go:"proj:biz",keep:"先照現在的賣",now:function(L){return L.ch;}},
        {t:"收成第一塊田",x:"按「收成賣掉」就會拿到錢，也可以先放進冷藏倉庫，等價錢好再賣。",go:"proj:biz",ok:function(L){return L.m.cut>0||!faRipe(L).length;}},
        {t:"等下一塊田長大",x:"時間開始走了。空出來的田會自動再種，作物每天會長大。看好行情和天氣再收。",run:1,go:"proj:biz",keep:"知道了"}]}},
  roles:[
    {id:"farmer",layer:"core",w:2.4,wear:"straw",hue:"leaf"},
    {id:"agron",layer:"core",w:1.6,pay:1.15,wear:"coat",hue:"leaf",skills:{seed:"育苗",bug:"病蟲害",soil:"土壤",data:"數據"},name:"栽培技師",short:"栽培",color:"#9cc25a",out:"cul",outName:"栽培",ic:"flask",desc:"育苗、看病蟲害。作物的品質看他"},
    {id:"picker",layer:"core",w:2.2,pay:.7,wear:"scarf",hue:"orange",skills:{fast:"速度",eye:"分級",care:"輕放",lift:"搬運"},name:"採收工人",short:"採收",color:"#e9964c",out:"har",outName:"採收",ic:"cart",desc:"採收、分級、裝箱。人手夠，撞壞和爛掉的就少"},
    {id:"fwh",layer:"support",w:1,pay:.85,wear:"cap",hue:"blue",skills:{cold:"冷藏",fifo:"先進先出",count:"盤點",lift:"搬運"},name:"農產倉管",short:"倉管",color:"#6f9fd0",out:"fwo",outName:"倉管",ic:"box",desc:"放在冷藏倉庫的貨，壞得比較慢",when:"蓋好冷藏倉庫",cov:function(){return 42;},when2:function(){return roomsOf("coldw").length>0;}},
    {id:"fdrv",layer:"support",w:1,pay:.9,wear:"cap",hue:"orange",skills:{road:"認路",load:"裝卸",keep:"保鮮",fix:"修車"},name:"農產司機",short:"司機",color:"#d98b3e",out:"fdo",outName:"送貨",ic:"truck",desc:"早上採、下午到，賣價 +6%",when:"蓋好冷藏倉庫",cov:function(){return 42;},when2:function(){return roomsOf("coldw").length>0;}},
    {id:"fsale",layer:"support",w:1,pay:.95,wear:"apron",hue:"red",skills:{talk:"招呼",price:"定價",show:"陳列",net:"人脈"},name:"農產銷售",short:"銷售",color:"#d9766a",out:"fso",outName:"銷售",ic:"coin",desc:"在直銷攤位賣菜，不用被中間人賺一手",when:"蓋好直銷攤位",cov:function(){return 42;},when2:function(){return roomsOf("stall").length>0;}},
    {id:"fmech",layer:"support",w:.9,pay:1.05,wear:"cap",hue:"grey",skills:{eng:"引擎",weld:"焊接",water:"灌溉",elec:"電路"},name:"農機維修",short:"農機",color:"#7a86a0",out:"fme",outName:"農機",ic:"tool",desc:"拖拉機和灌溉的效果更好，不容易故障",when:"有一台拖拉機",cov:function(){return 42;},when2:function(){return indItem("tractor")>0;}},
    {id:"farmgr",layer:"mgmt",w:.5,pay:1.5,wear:"straw",hue:"gold",skills:{plan:"輪作",lead:"帶人",cost:"成本",mkt:"行情"},name:"農場經理",short:"經理",color:"#c5872a",out:"fmg",outName:"管理",ic:"map",desc:"農務、採收都更有效率",when:"事業 2 級",cov:function(){return 45+(bizL("farm")?bizL("farm").f.length*2:0);},when2:function(){var L=bizL("farm");return !!L&&L.lv>=2;}},
    {id:"farmbr",layer:"mgmt",w:.4,pay:1.6,wear:"suit",hue:"pink",skills:{brand:"品牌",story:"故事",pack:"包裝",pr:"公關"},name:"農產品牌經理",short:"品牌",color:"#df6a93",out:"fbd",outName:"品牌",ic:"star",desc:"所有作物的賣價 +10%",when:"小型公司",cov:function(){return 50+G.stage*10;},when2:function(){return G.stage>=1;}},
    {id:"sal",layer:"support"},{id:"mkt",layer:"support"},{id:"hrs",layer:"support"},{id:"law",layer:"support"},{id:"fin",layer:"support"}
  ],
  rooms:[
    {id:"nursr",layer:"core",size:[15,3,4],good:44,need:"seedt:3 seedbed",plus:"seedt*3 seedbed*3 harvest*2 shelf cooler*1",dim:[5,4],
      name:"育苗室",office:true,roles:["agron","farmer","picker","farmgr"],bonus:.15,cost:1800,up:120,stage:0,tone:"#dcebbd",ic:"sprout",desc:"種子先在這裡長成小苗，再種到田裡。沒有育苗室就不能播種"},
    {id:"ghouse",layer:"core",size:[12,3,4],good:48,need:"gbed:2",plus:"gbed*10 sprnk*2 ac*1 light*1",dim:[4,3],
      name:"溫室",cost:2500,up:180,stage:0,tone:"#d8f1df",ic:"sprout",desc:"一年四季都能種，不怕颱風。每張植床是一小塊田"},
    {id:"barn",layer:"support",size:[9,3,3],good:34,need:"toolrk",plus:"toolrk*3 tractor*1 shelf crate*3",dim:[3,3],
      name:"農機具庫",office:true,roles:["farmer","fmech"],bonus:.2,cost:1500,up:100,stage:0,tone:"#ebd2a6",ic:"tool",desc:"農夫產出 +20%。農具有地方放，下雨不會生鏽"},
    {id:"packr",layer:"support",size:[12,3,4],good:40,need:"packt",plus:"packt*3 harvest*3 crate*4 carton*4",dim:[4,3],
      name:"包裝場",office:true,roles:["picker"],bonus:.2,cost:2500,up:150,stage:0,tone:"#fde3c6",ic:"box",desc:"採收工人產出 +20%，撞壞的作物變少"},
    {id:"coldw",layer:"support",size:[12,3,4],good:44,need:"ckdesk coldcab:2",plus:"coldcab*6 rackl*1 crate*2",dim:[4,3],
      name:"冷藏倉庫",office:true,roles:["fwh","fdrv"],bonus:.15,cost:3500,up:220,stage:0,tone:"#d9ebf7",ic:"box",desc:"一個冷藏櫃放 2 批貨，等價錢好再賣"},
    {id:"stall",layer:"front",size:[9,3,3],good:28,need:"stallt",plus:"stallt*2 harvest*4 crate*2",dim:[3,3],
      name:"直銷攤位",office:true,roles:["fsale","farmbr","sal","mkt"],bonus:.15,cost:1500,up:100,stage:0,tone:"#fcf1d8",ic:"cart",desc:"可以自己賣，價錢比批發好兩成"},
    {id:"agtour",layer:"front",size:[20,4,4],good:56,need:"tourt:2",plus:"tourt*4 bench2*2 harvest*2 flowerb*2",dim:[5,4],
      name:"觀光體驗區",cost:14000,up:500,stage:1,tone:"#a9d67c",ic:"people",desc:"假日有人來採果、挖番薯，多一筆收入"},
    {id:"procs",layer:"support",size:[30,5,6],good:80,need:"juicer:2",plus:"juicer*3 packt*0 rackl*2 carton*4",dim:[6,5],
      name:"加工廠",cost:42000,up:1300,stage:2,tone:"#f8bc8e",ic:"office",desc:"品質不好的作物做成果醬和果汁，不會賤賣"},
    {id:"open",layer:"support"},{id:"boss",layer:"front"},{id:"meeting",layer:"support"},{id:"sales",layer:"support"},{id:"mkt",layer:"support"},{id:"pantry",layer:"support"},{id:"lounge",layer:"support"},{id:"canteen",layer:"support"},{id:"hr",layer:"support"},{id:"finroom",layer:"support"},{id:"legal",layer:"support"},{id:"gym",layer:"support"},{id:"garden",layer:"front"}
  ],
  furniture:[
    {id:"field",name:"農田",cost:600,w:3,h:2,out:1,yard:1,solid:[]},
    {id:"gbed",name:"植床",cost:420,w:2,h:1},
    {id:"seedt",name:"育苗桌",cost:360,w:2,h:2,seat:[1,1.5],face:0,stand:1,wall:1,solid:[[0,0,2,1]]},
    {id:"toolrk",name:"農具架",cost:360,w:2,h:2,seat:[1,1.5],face:0,stand:1,wall:1,solid:[[0,0,2,1]]},
    {id:"tractor",name:"拖拉機",cost:4200,w:3,h:2,out:1,solid:[[.1,.6,2.8,1.2]]},
    {id:"sprnk",name:"灌溉噴頭",cost:300,w:1,h:1,out:1,solid:[[.3,.4,.4,.4]]},
    {id:"packt",name:"包裝台",cost:560,w:2,h:2,seat:[1,1.5],face:0,stand:1,wall:1,solid:[[0,0,2,1]]},
    {id:"stallt",name:"菜攤",cost:650,w:2,h:2,seat:[1,.62],face:2,stand:1,wall:1,solid:[[0,1,2,.95]]},
    {id:"farmsign",name:"農場招牌",cost:700,w:2,h:1,out:1,yard:1,solid:[[.1,.4,1.8,.5]]},
    {id:"scarec",name:"稻草人",cost:120,w:1,h:1,out:1,yard:1,solid:[[.3,.4,.4,.4]]},
    {id:"tourt",name:"體驗桌",cost:700,w:2,h:2,solid:[[.1,.3,1.8,1.4]]},
    {id:"juicer",name:"果汁機組",cost:5000,w:2,h:1}
  ],
  goods:[{id:"field",name:"露天作物",d:"便宜、產量大，看季節和天氣"},{id:"house",name:"溫室作物",d:"一年四季都能種，面積小"},{id:"tour",name:"體驗門票",d:"有觀光體驗區才有"}],
  contracts:[
    {id:"fa2_box",name:"蔬菜箱訂單",need:{har:.6,gro:.4},sizes:[0,1],lv:1,want:{har:"eye",gro:"sell"}},
    {id:"fa2_yard",name:"校園菜園",need:{gro:.6,cul:.4},sizes:[0,1],lv:1,soc:1,want:{gro:"grow",cul:"seed"}},
    {id:"fa2_seed",name:"代育小苗",need:{cul:.8,gro:.2},sizes:[0,1],lv:1,want:{cul:"seed",gro:"grow"}},
    {id:"fa2_soil",name:"土壤檢查與改良",need:{cul:.6,gro:.4},sizes:[1],lv:2,want:{cul:"soil",gro:"soil"}},
    {id:"fa2_rest",name:"餐廳專用蔬果",need:{har:.5,cul:.5},sizes:[1,2],lv:2,want:{har:"care",cul:"data"}},
    {id:"fa2_lunch",name:"學校午餐供菜",need:{gro:.4,har:.6},sizes:[2],lv:3,soc:1,want:{gro:"mach",har:"fast"}},
    {id:"fa2_exp",name:"外銷水果",need:{har:.6,cul:.4},sizes:[2,3],lv:3,want:{har:"eye",cul:"bug"}},
    {id:"fa2_keep",name:"保種計畫",need:{cul:.7,gro:.3},sizes:[3],lv:4,ind:"gov",soc:3,want:{cul:"seed",gro:"soil"}},
    {id:"fa2_plan",name:"全國糧食計畫",need:{gro:.5,har:.5},sizes:[4],lv:5,ind:"gov",want:{gro:"sell",har:"fast"}}
  ],
  products:[],
  licenses:[
    {id:"land",name:"農業登記",cost:0,days:0,auto:1,gives:"可以種田和蓋第一間溫室"},
    {id:"gh",name:"設施使用許可",cost:3500,days:10,gives:"第二間以後的溫室可以使用",need:function(L){return L.f.length<5?"先有 5 塊田或植床":!staffOf("agron").length?"要有栽培技師":"";}},
    {id:"org",name:"有機驗證",cost:4000,days:56,gives:"可以標示有機，賣價 +35%",need:function(L){return L.how!==2?"先把種法改成有機":!staffOf("agron").length?"要有栽培技師":"";}}
  ],
  happen:[
    ["farm","田裡長出一顆很像老闆的番薯","連髮型都一樣。大家排隊拍照。",[["放在大門口展示","知名度 +、士氣 +",{bra:2,mor:4}],["烤來吃","士氣 +",{mor:2}]]],
    ["farm","鵝每天準時來散步","十二隻，七點半，走同一條路，從來不繞開菜苗。",[["蓋一條鵝步道","花錢，社會形象 +",{m:-.6,soc:3}],["請農夫每天跟牠們談談","農夫能力 +",{grow:"farmer"}]]],
    ["farm","小朋友來校外教學","有人問：「牛奶是哪一顆樹長的？」",[["帶大家去擠羊奶","花錢，社會形象 +",{m:-.4,soc:4}],["請大家幫忙拔草","土壤 +",{q:{so:4}}]]],
    ["farm","採收工人唱歌唱到走音","可是那一排的草莓長得特別好。",[["裝喇叭放整天","花錢，品質 +",{m:-.5,q:{q:4}}],["請他開演唱會","士氣 +",{mor:5}]]],
    ["farm","農機半夜自己發動","監視器看到一隻貓坐在駕駛座。",[["幫貓做一頂草帽","知名度 +",{bra:3}],["請人來檢查線路","花錢",{m:-.6}]]],
    ["farm","有人想用三頭羊換一塊田","他說羊很會除草，而且很會聽人說話。",[["借羊來除草一個月","土壤 +",{q:{so:6}}],["婉拒，送他一箱菜","社會形象 +",{soc:2}]]]
  ],
  events:[{id:"raise"},{id:"poach"},{id:"angel"},{id:"seriesA"},{id:"press"},{id:"trip"},{id:"flu"},{id:"coffee"},{id:"party"},{id:"holiday"},{id:"cityfest"},{id:"conflict"},{id:"safety"}],
  kpis:[
    {id:"yield",name:"每格地產量",f:" 公斤",d1:1,tip:"收成的重量，除以種田用掉的格數。",get:function(){var m=indM("farm"),c=farmCells();return m&&m.kg&&c?m.kg/c:null;}},
    {id:"grade",name:"良品率",f:"pct",lv:[.6,.8],tip:"品質 70 以上的，佔收成的幾成。",get:function(){var m=indM("farm");return m&&m.kg?m.gd/m.kg:null;}},
    {id:"kgc",name:"每公斤成本",f:"money",d2:1,tip:"種子、肥料、水電和薪水，除以收成的重量。",get:function(){var m=indM("farm");return m&&m.kg?m.x/m.kg:null;}},
    {id:"loss",name:"採收後的損耗",f:"pct",lv:[.2,.12],tip:"採下來之後撞壞、爛掉的。一般農場是一成到三成。",get:function(){var L=v2L("farm");return L&&L.open?farmLoss():null;}},
    {id:"ontime",name:"準時交貨",f:"pct",lv:[.7,.9],tip:"接下的訂單，沒有遲交的佔幾成。",get:function(){var n=G.stats.contracts,l=G.stats.lateC||0;return n+l?clamp(1-l/Math.max(1,n),0,1):null;}},
    {id:"per",name:"每人產值",f:"money",tip:"這個月賣掉的農產品，平均一位員工做出多少。",get:function(){var m=indM("farm");return m&&m.r&&G.staff.length?m.r/G.staff.length:null;}},
    {id:"soil",name:"土壤健康",f:" 分",lv:[45,65],tip:"滿分 100。一直種一樣的作物會變差，換著種或休耕會變好。",get:function(){var L=v2L("farm");return L&&L.f.length?sum(L.f,function(f){return f.so;})/L.f.length:null;}},
    {id:"timing",name:"採收時機",f:"pct",lv:[.6,.85],tip:"熟了之後五天內就收的比例。",get:function(){var m=indM("farm");return m&&m.cut?m.ok/m.cut:null;}}
  ],
  milestones:{
    steps:[
      {name:"小農場",goal:"把一批作物賣到行情以上",open:"直銷、更多作物",test:function(){return !!G.biz.goal.farm;}},
      {name:"家庭農場",goal:"有 8 塊田或植床",open:"設施使用許可、更多溫室",test:function(){var L=v2L("farm");return !!L&&L.f.length>=8;}},
      {name:"專業農場",goal:"蓋好冷藏倉庫，賣出一批等到好價錢的貨",open:"囤貨",test:function(){return (G.stats.faKept||0)>0;}},
      {name:"農業公司",goal:"公司升到中型企業，蓋好加工廠",open:"果醬和果汁",test:function(){return roomsOf("procs").length>0;}},
      {name:"一整個產地",goal:"事業升到 5 級",open:"專精",test:function(){var L=bizL("farm");return !!L&&L.lv>=5;}}
    ],
    quarter:[
      {id:"fa_cut",make:function(st){return {t:"收成 "+(4+st*2)+" 批作物",n:4+st*2,cash:3000+st*6000};},get:function(){var L=v2L("farm");return L?L.qn||0:0;}},
      {id:"fa_top",make:function(st){return {t:"2 批作物賣到行情以上",n:2,cash:3500+st*6000};},get:function(){var L=v2L("farm");return L?L.qg||0:0;}},
      {id:"fa_soil",make:function(st){return {t:"平均土壤健康 78 分以上",n:78,cash:3000+st*5000};},get:function(){var L=v2L("farm");return L&&L.f.length?Math.round(sum(L.f,function(f){return f.so;})/L.f.length):0;}},
      {id:"morale"},{id:"income"},{id:"staff"}
    ]
  },
  tutorial:{
    build:[{r:"nursr",t:"蓋育苗室",d:"三張育苗桌、一座育苗台，大家先在這裡工作。"},{r:"ghouse",t:"蓋溫室",d:"放兩張植床，冬天也能種。"},{i:"field",n:4,t:"開四塊農田",d:"在空地上放農田，一塊是 3×2 格。"}],
    tips:[
      {id:"fa_ripe",t:"有田熟了",x:"可以馬上收，也可以等價錢再好一點。先看行情在漲還是在跌，再看這三天會不會下大雨。",when:function(){var L=v2L("farm");return !!L&&faRipe(L).length>0;}},
      {id:"fa_soil2",t:"土壤累了",x:"一直種一樣的，土壤會變差。換成毛豆，或讓它休耕。",when:function(){var L=v2L("farm");return !!L&&L.f.some(function(f){return f.so<42;});}},
      {id:"fa_cold",t:"可以囤貨",x:"蓋冷藏倉庫，就能等價錢好再賣。",when:function(){var L=v2L("farm");return !!L&&L.good>0&&G.money>15000&&!roomsOf("coldw").length;}},
      {id:"land"},{id:"cash"},{id:"seat"},{id:"mgr"}
    ],
    guide:{flow:["蓋育苗室、溫室，在空地開農田，按「開張」","選季節合適的作物種下去，每天會長大","熟了之後看行情和天氣，現在收還是再等","換著種，把土壤養好，再開更多田"],
      l:[["季節","每種作物只有幾個月能種在田裡。溫室不受季節影響"],["天氣","大雨會打壞田裡的作物，可以先蓋網子。菜價也會跟著漲"],["行情","價錢每天會變。賣到行情以上，才算一批好貨"],["採收後的損耗","採收工人、包裝場、冷藏倉庫，都會讓壞掉的變少"],["通路","批發最簡單，契作價錢穩定，自己賣要先蓋直銷攤位"],["土壤","一直種一樣的會變差。毛豆和休耕可以養回來"],["有機","賣價高，但是長得慢。要先通過 56 天的驗證",1],["觀光和加工","公司變大之後，多兩種賺錢的方法",2]],
      tip:["冬天能種的作物比較少，溫室很有用。","熟了以後，前四天會越來越好，之後會變老。","拖拉機和灌溉噴頭，會讓田長得更快。"]}
  }
};
