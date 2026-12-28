"use strict";
/* ================= 行業設定檔：電競戰隊 ================= 格式見 cfg-core.js 和 cfg-food.js
   選手不是員工（在 BZ.esport 的 L.pl），這裡的職位是教練、分析師、領隊等幕後團隊。
   經紀人 agt 是既有共用職位（產出 tal，舊機制 duty／covOf／roleSkill 都靠它），只引用不重定義。 */
CFG.esport={
  info:{name:"電競戰隊",ic:"trophy",tone:"#d9d0f2",d:"自己蓋訓練室、直播間和分析室，帶五位選手打完一整季。贏的是平常。",start:"一塊空地和一筆開辦費，訓練室、直播間都要自己蓋",goal:"打完第一季，不要墊底",hard:3},
  start:{log:"先把訓練室和直播間蓋好，再開張吧",need:["agt","escoach"],first:"es2_test",team:["agt","escoach","esanal"],skill:[47,45,42],land:[],
    shop:{cash:62000,d:"接手一支小戰隊的基地，排訓練、顧狀態，打完這一季。",flow:"基地已經能營業。先看選手名單，再決定這週練什麼",start:"一座能營業的小基地：訓練室、分析室、直播間、選手宿舍",log:"前一位領隊把基地鑰匙交給你，選手正在訓練室裡熱手",
      rooms:[
        {t:"estrain",at:[0,0,5,3],door:[["h",4,3]],win:[["v",0,1]],put:"esrig:2 esboard"},
        {t:"esdata",at:[5,0,3,3],door:[["v",5,2],["v",8,2]],put:"esreplay cabinet"},
        {t:"eslive",at:[0,3,6,4],door:[["h",3,7]],win:[["h",1,7],["h",5,7]],put:"esstream:2 escam:3 esring"},
        {t:"esdorm",at:[6,3,4,3],door:[["h",7,6]],put:"esbunk:2 eslocker"}],
      items:[],
      take:[
        {t:"看看選手名單",x:"到「專案 → 事業」看七位選手的實力、狀態和潛力。選手不是員工，不佔座位，但會累、會受傷。",go:"proj:biz",keep:"看過了"},
        {t:"決定這週練什麼",x:"練基本功長實力、練新戰術長熟練、研究對手看得到下一場的戰術、開直播長粉絲、休息回狀態。",go:"proj:biz",keep:"照現在的練",now:function(L){return [L.plan,L.tac];}},
        {t:"讓時間走一週",x:"時間開始走了。賽季在 1 月和 7 月開打，一季 14 週；休賽期就把基本功和狀態練好。",run:1,go:"proj:biz",ok:function(L,T){return G.day>T.d+6;}},
        {t:"看贊助和粉絲",x:"贊助商每季會提一個要求，做到下一季贊助變多。粉絲越多，贊助和周邊越好。",go:"market:sponsor",keep:"知道了"}]}},
  roles:[
    {id:"agt",layer:"core",wear:"headset",hue:"pink"},
    {id:"escoach",layer:"core",w:1.6,pay:1.3,wear:"headset",hue:"purple",skills:{tac:"戰術",bp:"選角",lead:"帶隊",mind:"心態"},name:"教練",short:"教練",color:"#8d6fc0",out:"coa",outName:"指導",ic:"trophy",desc:"決定怎麼練、怎麼打。能力越高，選手實力和戰術熟練長得越快",cov:function(){return 42;}},
    {id:"esanal",layer:"core",w:1.8,pay:1.05,wear:"headset",hue:"blue",skills:{data:"數據",vod:"重播",meta:"版本",scout:"偵察"},name:"分析師",short:"分析",color:"#6f9fd0",out:"ana",outName:"分析",ic:"chart",desc:"看重播、算數據。有分析室，研究對手更容易看穿下一場的戰術",cov:function(){return 42;}},
    {id:"eslead",layer:"support",w:1.2,pay:.95,wear:"vest",hue:"blue",skills:{sched:"賽程",trav:"交通",meal:"餐食",care:"照顧"},name:"領隊",short:"領隊",color:"#5f8fc0",out:"led",outName:"領隊",ic:"flag",desc:"管賽程、交通和選手的生活。宿舍有人顧，狀態恢復比較好",when:"蓋好選手宿舍",cov:function(){return 40;},when2:function(){return roomsOf("esdorm").length>0;}},
    {id:"espsy",layer:"support",w:1,pay:1.1,wear:"coat",hue:"green",skills:{mind:"心理",calm:"抗壓",sleep:"睡眠",conf:"溝通"},name:"心理師",short:"心理",color:"#7cc0a2",out:"psy",outName:"心理",ic:"heart",desc:"選手連敗或受傷時拉回狀態，比較不容易心態崩掉",when:"蓋好心理輔導室",cov:function(){return 40;},when2:function(){return roomsOf("escare").length>0;}},
    {id:"esfit",layer:"support",w:1,pay:.9,wear:"cap",hue:"orange",skills:{body:"體能",wrist:"手腕",sleep:"作息",nutri:"營養"},name:"體能教練",short:"體能",color:"#e9964c",out:"fit",outName:"體能",ic:"bolt",desc:"顧手腕、脖子和作息。選手比較不容易練到受傷",when:"蓋好健身訓練室",cov:function(){return 40;},when2:function(){return roomsOf("esgymr").length>0;}},
    {id:"escont",layer:"support",w:1.4,pay:.9,wear:"headset",hue:"pink",skills:{clip:"剪輯",live:"直播",meme:"梗圖",fan:"粉絲"},name:"內容製作",short:"內容",color:"#df6a93",out:"cnt",outName:"內容",ic:"camera",desc:"剪精華、顧直播。開直播那週，粉絲長得比較快",when:"蓋好直播間",cov:function(){return 40;},when2:function(){return roomsOf("eslive").length>0;}},
    {id:"esmgr",layer:"mgmt",w:.6,pay:1.5,wear:"suit",hue:"purple",skills:{lead:"帶人",deal:"談判",spon:"贊助",plan:"規劃"},name:"戰隊經理",short:"經理",color:"#8d6fc0",out:"emg",outName:"管理",ic:"brief",desc:"談贊助、管合約。贊助商的要求比較容易做到",when:"事業 2 級",cov:function(){return 45;},when2:function(){var L=bizL("esport");return !!L&&L.lv>=2;}},
    {id:"esdir",layer:"mgmt",w:.4,pay:1.7,wear:"suit",hue:"gold",skills:{brand:"品牌",pr:"公關",venue:"場館",fan:"粉絲"},name:"運營總監",short:"運營",color:"#d9a840",out:"eop",outName:"運營",ic:"mega",desc:"把戰隊做成品牌。粉絲和贊助都變多",when:"中型企業",cov:function(){return 55+G.stage*10;},when2:function(){return G.stage>=2;}},
    {id:"sal",layer:"support"},{id:"mkt",layer:"support"},{id:"hrs",layer:"support"},{id:"law",layer:"support"},{id:"fin",layer:"support"}
  ],
  rooms:[
    {id:"estrain",layer:"core",size:[15,3,4],good:48,need:"esrig:2 esboard",plus:"esrig*5 esboard*2 screens*1 d_neon*2 d_trophy*1 cooler*1",dim:[5,3],
      name:"訓練室",office:true,roles:["escoach","esanal","eslead","agt"],bonus:.15,cost:3500,up:220,stage:0,tone:"#d9d0f2",ic:"trophy",desc:"選手每天在這裡練。訓練桌越多，實力和戰術長得越快。沒有訓練室就不能營業"},
    {id:"eslive",layer:"core",size:[20,4,5],good:56,need:"esstream:2 escam",plus:"esstream*3 escam*3 esring*2 light*2 d_neon*2 sofa*1",dim:[6,4],
      name:"直播間",office:true,roles:["escont","mkt","agt"],bonus:.15,cost:3000,up:200,stage:0,tone:"#f3cdd9",ic:"camera",desc:"開直播那週在這裡播。設備越好，粉絲長得越快。沒有直播間就不能營業"},
    {id:"esdata",layer:"support",size:[9,3,3],good:34,need:"esreplay",plus:"esreplay*2 screens*1 whiteb*1 cabinet shelf",dim:[3,3],
      name:"分析室",office:true,roles:["esanal","escoach"],bonus:.15,cost:2800,up:180,stage:0,tone:"#d9ebf7",ic:"chart",desc:"看重播和數據。研究對手時，更容易看穿下一場的戰術"},
    {id:"esdorm",layer:"support",size:[12,3,4],good:40,need:"esbunk:2 eslocker",plus:"esbunk*4 eslocker*2 sofa*1 d_poster*2 cooler*1",dim:[4,3],
      name:"選手宿舍",cost:2600,up:160,stage:0,tone:"#e8def6",ic:"bed",desc:"選手住得近、睡得好，狀態恢復比較快"},
    {id:"escare",layer:"support",size:[9,3,3],good:30,need:"esmind",plus:"esmind*1 sofa*2 armchair*2 d_plant d_lamp",dim:[3,3],
      name:"心理輔導室",office:true,roles:["espsy"],bonus:.15,cost:3200,up:200,stage:1,tone:"#d8f1df",ic:"heart",desc:"連敗、受傷、心態崩的時候，有個地方把話說完"},
    {id:"esgymr",layer:"support",size:[12,3,4],good:40,need:"esfitst",plus:"esfitst*2 tread*2 weights*2 mirror*1",dim:[4,3],
      name:"健身訓練室",office:true,roles:["esfit"],bonus:.15,cost:3600,up:220,stage:1,tone:"#fde3c6",ic:"bolt",desc:"練體能、護手腕。狀態掉得慢，比較不容易受傷"},
    {id:"esfan",layer:"front",size:[12,3,4],good:44,need:"esstage",plus:"esstage*1 standee*3 glass*2 d_poster*2 bench2*2",dim:[4,3],
      name:"粉絲見面區",office:true,roles:["escont","mkt","sal"],bonus:.1,cost:4200,up:260,stage:1,tone:"#fce0e8",ic:"star",desc:"見面會和周邊展示。每月粉絲和周邊收入都多一點"},
    {id:"eshq",layer:"front",size:[30,5,6],good:80,need:"esstage:2 screens",plus:"screens*2 esstage*2 glass*3 d_trophy*2 d_neon*2",dim:[6,5],
      name:"主場場館",office:true,roles:["esmgr","esdir","eslead"],bonus:.2,cost:55000,up:1600,stage:2,tone:"#f8da8a",ic:"office",desc:"自己的主場。贊助和粉絲都上一個台階"},
    {id:"open",layer:"support"},{id:"boss",layer:"front"},{id:"meeting",layer:"support"},{id:"sales",layer:"support"},{id:"mkt",layer:"support"},{id:"pantry",layer:"support"},{id:"lounge",layer:"support"},{id:"hr",layer:"support"},{id:"finroom",layer:"support"},{id:"legal",layer:"support"},{id:"gym",layer:"support"},{id:"garden",layer:"front"}
  ],
  furniture:[
    {id:"esrig",name:"電競訓練桌",cost:1400,w:2,h:2,seat:[1,1.5],face:0,stand:1,wall:1,solid:[[0,0,2,1]]},
    {id:"esboard",name:"戰術板",cost:520,w:2,h:1,pt:.4},
    {id:"esreplay",name:"重播分析台",cost:1500,w:2,h:2,seat:[1,1.5],face:0,stand:1,wall:1,solid:[[0,0,2,1]]},
    {id:"esstream",name:"直播桌",cost:1100,w:1,h:2,seat:[.5,1.5],face:2,stand:1,wall:1,solid:[[0,0,1,1]]},
    {id:"escam",name:"直播攝影機",cost:900,w:1,h:1},
    {id:"esring",name:"環形燈",cost:420,w:1,h:1,pt:.3},
    {id:"esbunk",name:"選手上下舖",cost:950,w:2,h:2},
    {id:"eslocker",name:"隊服置物櫃",cost:380,w:1,h:1},
    {id:"esmind",name:"諮商椅組",cost:700,w:2,h:1,pt:.4},
    {id:"esfitst",name:"體能訓練台",cost:1200,w:2,h:2,seat:[1,1.5],face:0,stand:1,wall:1,solid:[[0,0,2,1]]},
    {id:"esstage",name:"見面會舞台",cost:2400,w:3,h:2,pt:.8},
    {id:"essign",name:"戰隊招牌",cost:900,w:2,h:1,out:1,yard:1,solid:[[.1,.4,1.8,.5]]}
  ],
  goods:[{id:"match",name:"比賽",d:"一季 14 週，名次決定獎金和升降級"},{id:"live",name:"直播",d:"粉絲和贊助的來源，看直播間和內容製作"},{id:"merch",name:"周邊",d:"粉絲越多賣得越好，見面區有幫助"}],
  contracts:[
    {id:"es2_test",name:"遊戲平衡測試",need:{ana:.6,coa:.4},sizes:[0,1],lv:1,want:{ana:"data",coa:"tac"}},
    {id:"es2_cup",name:"企業盃賽事承辦",need:{led:.5,cnt:.5},sizes:[0,1],lv:1,want:{led:"sched",cnt:"live"}},
    {id:"es2_class",name:"校園電競課",need:{coa:.6,cnt:.4},sizes:[0,1],lv:1,soc:1,want:{coa:"lead",cnt:"clip"}},
    {id:"es2_cast",name:"賽事轉播製作",need:{cnt:.6,ana:.4},sizes:[1,2],lv:2,want:{cnt:"live",ana:"vod"}},
    {id:"es2_boot",name:"青訓營",need:{coa:.5,psy:.25,fit:.25},sizes:[1,2],lv:2,want:{coa:"lead",psy:"calm",fit:"body"}},
    {id:"es2_spon",name:"贊助商內容企劃",need:{tal:.5,cnt:.5},sizes:[1,2],lv:2,want:{tal:"nego",cnt:"fan"}},
    {id:"es2_league",name:"聯賽營運支援",need:{led:.4,ana:.3,tal:.3},sizes:[2,3],lv:3,want:{led:"sched",ana:"meta",tal:"plan"}},
    {id:"es2_world",name:"國際邀請賽集訓",need:{coa:.5,ana:.3,psy:.2},sizes:[3],lv:4,want:{coa:"bp",ana:"scout",psy:"mind"}},
    {id:"es2_academy",name:"電競學院課程",need:{coa:.4,led:.3,cnt:.3},sizes:[4],lv:5,soc:2,want:{coa:"tac",led:"care",cnt:"clip"}}
  ],
  products:[],
  licenses:[
    {id:"esreg",name:"聯賽參賽登記",cost:0,days:0,auto:1,gives:"可以參加新人盃"},
    {id:"esyouth",name:"青訓與未成年選手規範",cost:2500,days:7,gives:"青訓營更順，稽查比較容易過",need:function(L){return !staffOf("espsy").length&&!staffOf("eslead").length?"先找一位心理師或領隊":"";}},
    {id:"esvenue",name:"主場場館使用許可",cost:12000,days:14,gives:"主場場館開始賣票和招商，贊助 +",need:function(){return !roomsOf("eshq").length?"先蓋主場場館":!indLic("esyouth")?"先有青訓與未成年選手規範":"";}}
  ],
  happen:[
    ["esport","選手的鍵盤進了泡麵湯","他說手感變好了，堅持不換。分析師說數據上沒有差。",[["買一把一樣的新的","花錢，狀態 +",{m:-.4,q:{fo:4}}],["讓他用舊的，湯擦一擦","士氣 +",{mor:2}]]],
    ["esport","粉絲寄來一箱應援手幅","上面寫著每個人的名字，連替補的都有。",[["貼滿訓練室","黏著 +，粉絲 +",{q:{fan:.03},mor:2}],["見面會的時候發給大家","知名度 +",{bra:2}]]],
    ["esport","版本大改，常用角色被砍","教練盯著更新公告看了一整晚。",[["全隊加練新陣容","花錢，狀態 −",{m:-.8,q:{fo:-3}}],["照原本的打法，先看看","粉絲會少一點",{q:{fan:-.02}}]]],
    ["esport","對手在直播裡放話","他說你們的快攻「閉著眼睛都擋得住」。留言區炸了。",[["剪成影片回應","知名度 +，狀態 +",{bra:3,q:{fo:3}}],["不回應，訓練室見","社會形象 +",{soc:2}]]],
    ["esport","宿舍的熱水器壞了","選手排隊去隔壁健身房洗澡，順便練了腿。",[["馬上叫人來修","花錢",{m:-.6}],["先撐一週，大家早點睡","狀態 −",{q:{fo:-4}}]]],
    ["esport","退役選手回來探班","他帶了雞排，坐在分析師旁邊看重播，講了三個以前沒人注意到的細節。",[["請他每週來講一堂","花錢，教練能力 +",{m:-.5,grow:"escoach"}],["合照發粉絲頁","粉絲 +",{q:{fan:.04}}]]]
  ],
  events:[{id:"raise"},{id:"poach"},{id:"angel"},{id:"seriesA"},{id:"press"},{id:"typhoon"},{id:"trip"},{id:"flu"},{id:"party"},{id:"holiday"},{id:"power"},{id:"cityfest"},{id:"conflict"},{id:"safety"}],
  kpis:[
    {id:"espow",name:"戰隊戰力",f:" 分",d1:1,lv:[48,58],tip:"先發五人的實力、狀態和戰術熟練算出來的。",get:function(){var L=v2L("esport");return L&&typeof esPow==="function"?esPow(L):null;}},
    {id:"eswin",name:"本季勝率",f:"pct",lv:[.35,.55],tip:"這一季贏了幾成。休賽期沒有資料。",get:function(){var L=v2L("esport");return L&&L.sea&&(L.sea.w+L.sea.l)?L.sea.w/(L.sea.w+L.sea.l):null;}},
    {id:"esrank",name:"目前名次",f:" 名",lv:[6,3],tip:"這一季目前第幾名；休賽期看上一季的成績。",get:function(){var L=v2L("esport");return !L?null:L.sea&&typeof esRank==="function"?esRank(L):L.hist.length?L.hist[0].r:null;}},
    {id:"esform",name:"平均狀態",f:" 分",lv:[45,65],tip:"全隊狀態平均。太低容易受傷，也打不好。",get:function(){var L=v2L("esport");return L&&L.pl.length?L.pl.reduce(function(s,p){return s+p.fm;},0)/L.pl.length:null;}},
    {id:"esskill",name:"先發平均實力",f:" 分",d1:1,lv:[45,58],tip:"上場五人的實力平均。練基本功會長。",get:function(){var L=v2L("esport");return L&&typeof esTop==="function"&&L.pl.length?esTop(L).reduce(function(s,p){return s+p.sk;},0)/Math.min(5,L.pl.length):null;}},
    {id:"esprof",name:"戰術熟練",f:" 分",lv:[30,60],tip:"目前戰術的熟練度。練新戰術那週會漲。",get:function(){var L=v2L("esport");return L?L.prof[L.tac]:null;}},
    {id:"esfans",name:"粉絲數",f:" 人",tip:"粉絲越多，贊助和周邊越好。",get:function(){var L=v2L("esport");return L?L.fans:null;}},
    {id:"esspon",name:"每月贊助",f:"money",tip:"贊助商每月給的錢，看聯賽等級和粉絲。",get:function(){var L=v2L("esport");return L&&typeof esSponsor==="function"?esSponsor(L)*L.spm:null;}},
    {id:"essal",name:"選手薪資占比",f:"pct",lv:[.9,.6],tip:"選手月薪吃掉贊助的幾成。太高就要靠獎金和直播補。",get:function(){var L=v2L("esport");if(!L||typeof esSponsor!=="function")return null;var s=esSponsor(L)*L.spm;return s?L.pl.reduce(function(a,p){return a+p.sk*9;},0)*(1+(L.tier-1)*.5)/s:null;}},
    {id:"esinj",name:"受傷選手",f:" 位",lv:[2,0],tip:"手受傷休息中的選手。體能教練和心理師有幫助。",get:function(){var L=v2L("esport");return L?L.pl.filter(function(p){return p.inj>0;}).length:null;}}
  ],
  milestones:{
    steps:[
      {name:"新人隊",goal:"打完第一季，不要墊底",open:"轉會市場",test:function(){var L=bizL("esport");return !!L&&L.done>=1;}},
      {name:"季後賽邊緣",goal:"一季打進前 4 名",open:"贊助變多",test:function(){var L=bizL("esport");return !!L&&L.hist.some(function(h){return h.r<=4;});}},
      {name:"次級聯賽",goal:"升上次級聯賽",open:"更好的對手和獎金",test:function(){var L=bizL("esport");return !!L&&L.tier>=2;}},
      {name:"人氣戰隊",goal:"粉絲達到 20,000 人",open:"周邊和見面會",test:function(){var L=bizL("esport");return !!L&&L.fans>=20000;}},
      {name:"世界舞台",goal:"升上世界聯賽",open:"專精",test:function(){var L=bizL("esport");return !!L&&(L.tier>=5||L.lv>=5);}}
    ],
    quarter:[
      {id:"es_win",make:function(st){return {t:"這一季贏 "+(4+st)+" 場",n:4+st,cash:3000+st*6000};},get:function(){var L=bizL("esport");return L?(L.sea?L.sea.w:L.hist.length?L.hist[0].w:0):0;}},
      {id:"es_fans",make:function(st){var L=bizL("esport"),n=Math.ceil(((L?L.fans:2500)*1.3+1000)/500)*500;return {t:"粉絲達到 "+n+" 人",n:n,cash:3000+st*5000};},get:function(){var L=bizL("esport");return L?L.fans:0;}},
      {id:"es_form",make:function(st){return {t:"全隊平均狀態 "+(62+st*2)+" 分以上",n:62+st*2,cash:2500+st*4000};},get:function(){var L=bizL("esport");return L&&L.pl.length?Math.round(L.pl.reduce(function(s,p){return s+p.fm;},0)/L.pl.length):0;}},
      {id:"morale"},{id:"income"},{id:"staff"}
    ]
  },
  tutorial:{
    build:[{r:"estrain",t:"蓋訓練室",d:"放兩張電競訓練桌和一塊戰術板。選手每天在這裡練。"},{r:"eslive",t:"蓋直播間",d:"放直播桌和攝影機。開直播那週，粉絲在這裡長。"},{r:"esdorm",t:"蓋選手宿舍",d:"上下舖和隊服置物櫃。住得好，狀態恢復比較快。",skip:1}],
    tips:[
      {id:"es_tired",t:"選手累了",x:"平均狀態低於 45，練下去容易受傷。排一週休息，或蓋宿舍、心理輔導室、健身訓練室。",when:function(){var L=v2L("esport");return !!L&&L.open&&L.pl.length&&L.pl.reduce(function(s,p){return s+p.fm;},0)/L.pl.length<45;}},
      {id:"es_sea",t:"賽季開打了",x:"一季 14 週，每週一場。研究對手那週，可以先知道下一場對手的戰術，再選克制它的打法。",when:function(){var L=v2L("esport");return !!L&&!!L.sea;}},
      {id:"es_req",t:"贊助商的要求",x:"做到這一季的要求，下一季贊助變多；沒做到會變少。在「聯賽市場 → 贊助」看。",when:function(){var L=v2L("esport");return !!L&&!!L.req;}},
      {id:"land"},{id:"cash"},{id:"seat"},{id:"mgr"}
    ],
    guide:{flow:["蓋訓練室和直播間，按「開張」","每週選一種訓練：基本功、新戰術、研究對手、直播或休息","1 月和 7 月賽季開打，一季 14 週，打進前二升級、墊底降級","粉絲和贊助長大，蓋分析室、宿舍、見面區和主場場館"],
      l:[["訓練","練基本功長實力但掉狀態；狀態太低會受傷。訓練室的桌子越多，長得越快"],["戰術","快攻剋拖後期、拖後期剋控場、控場剋快攻。研究對手或有分析室，比較容易先知道對方用哪種",1],["狀態","宿舍、心理輔導室、健身訓練室和領隊、心理師、體能教練，都讓狀態恢復比較快",1],["直播與粉絲","開直播那週粉絲和收入都漲，直播間設備和內容製作讓它漲更多。贊助商有時會要求開直播"],["轉會","1 月和 7 月開賽前有轉會市場，可以買賣選手；平常也能辦選拔找新人"],["贊助","每月贊助看聯賽等級和粉絲。做到贊助商這一季的要求，下一季會變多",2]],
      tip:["選手不是員工，不用排座位；幕後團隊才需要工作台。","連敗的時候先顧狀態，硬練只會受傷。","休賽期不是放假，是把基本功和粉絲補起來的時候。"]}
  }
};
