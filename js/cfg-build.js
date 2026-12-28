"use strict";
/* ================= 行業設定檔：建造工程 ================= 格式見 cfg-core.js 和 cfg-food.js
   核心產出沿用既有的 con（BZ.build 的工序/工地機制認它），新職位另外給 site/est/arc 等產出，
   案子 need 混用兩者。案子一定要帶 ph（工序）和 rate，sys-works.js 開工時會讀。 */
CFG.build={
  info:{name:"建造工程",ic:"hammer",tone:"#f6dcb8",d:"自己蓋工務所、材料倉庫和工具間，接裝修和新建工程，看天氣、材料和安全把工地做完。",start:"一塊空地和一筆開辦費，工務所、材料倉庫都要自己蓋",goal:"準時完成 3 件工程",hard:1},
  start:{log:"先把工務所和材料倉庫蓋好，再開張吧",need:["wrk","siteeng"],first:"bd2_fit",team:["wrk","siteeng","carp"],skill:[47,45,42],land:["33"],
    shop:{cash:34000,d:"接手一間小工程行，接裝修和新建工程，看天氣、材料和安全把工地做完。",flow:"工程行已經能營業。先看第一件工程，再決定怎麼計價",start:"一間能營業的小工程行：工務所、材料倉庫、工具間、工安訓練室",log:"前一位老闆把鑰匙和安全帽交給你，圖桌上還攤著一張圖",
      rooms:[
        {t:"siteoffice",at:[0,0,5,3],door:[["h",4,3]],win:[["h",1,3]],put:"desk:2 draft"},
        {t:"matstore",at:[5,0,5,3],door:[["h",9,3]],put:"matrack:2 boardpile paintcab"},
        {t:"toolrm",at:[11,0,4,3],door:[["h",14,3]],win:[["h",12,3]],put:"sawbench toolwall scaff"},
        {t:"safetrm",at:[0,4,5,3],door:[["h",4,7]],win:[["h",1,7]],put:"desk safesign bench2"}],
      items:[],
      take:[
        {t:"看看第一件工程",x:"到「專案 → 案子」看找上門的工程。工序、天氣和期限都寫在上面，接了就要先決定用哪一種材料。",go:"proj:offer",keep:"看過了"},
        {t:"決定怎麼計價",x:"到「專案 → 事業」選計價方式。分期計價做到一半先收錢，總價承包報酬高但材料漲價自己吸收。",go:"proj:biz",keep:"用現在的計價",now:function(L){return L.quote;}},
        {t:"讓工地動起來",x:"時間開始走了。下雨天室外的工序會停，先排水電和裝修。安全值太低，工地會出事。",run:1,go:"proj:biz",ok:function(L){return L.m.day>=1;}},
        {t:"看安全和材料",x:"「專案 → 事業」會寫安全值、材料行情和保固中的工程。材料倉庫和工具間會讓施工快一點。",go:"proj:biz",keep:"知道了"}]}},
  roles:[
    {id:"wrk",layer:"core",w:2.2,wear:"helmet",hue:"orange"},
    {id:"siteeng",layer:"core",w:1.8,pay:1.15,wear:"helmet",hue:"gold",skills:{sched:"排程",stru:"結構",qual:"品質",safe:"工安"},name:"現場工程師",short:"現場",color:"#c5872a",out:"site",outName:"工程",ic:"hammer",desc:"盯進度、排工序、顧品質。工地順不順，看他"},
    {id:"carp",layer:"core",w:2.2,pay:.95,wear:"cap",hue:"wood",skills:{wood:"木作",fit:"裝修",meas:"放樣",fast:"速度"},name:"木作師傅",short:"木作",color:"#b07a45",out:"con",outName:"施工",ic:"tool",desc:"木作和裝修的主力。手藝好，驗收時少被挑毛病"},
    {id:"elecw",layer:"core",w:1.8,pay:1,wear:"cap",hue:"blue",skills:{elec:"水電",pipe:"配管",test:"檢測",safe:"工安"},name:"水電技師",short:"水電",color:"#5f8fc0",out:"con",outName:"施工",ic:"gear",desc:"水電工序的專家。下雨天別的不能做，他還能做"},
    {id:"estm",layer:"support",desk:1,w:1,pay:1.05,wear:"clip",hue:"grey",skills:{qty:"數量",price:"行情",plan:"規劃",nego:"議價"},name:"估算工程師",short:"估算",color:"#8c92a6",out:"est",outName:"估算",ic:"chart",desc:"算數量、抓預算。報價準，材料就不會買太多或太少",when:"事業 2 級",cov:function(){return 42;},when2:function(){var L=bizL("build");return !!L&&L.lv>=2;}},
    {id:"safec",layer:"support",w:1,pay:1,wear:"vest",hue:"red",skills:{safe:"工安",train:"教育訓練",insp:"巡檢",calm:"應變"},name:"工安管理員",short:"工安",color:"#d94f45",out:"saf",outName:"安衛",ic:"shield",desc:"巡工地、上安全課。安全值掉得慢，稽查也比較容易過",when:"蓋好工安訓練室",cov:function(){return 40;},when2:function(){return roomsOf("safetrm").length>0;}},
    {id:"matb",layer:"support",w:1,pay:.95,wear:"clip",hue:"leaf",skills:{nego:"議價",price:"行情",plan:"備料",net:"人脈"},name:"材料採購",short:"採購",color:"#7fae4e",out:"mtb",outName:"採購",ic:"cart",desc:"材料買得便宜，行情漲的時候也比較穩",when:"蓋好材料倉庫",cov:function(){return 40;},when2:function(){return roomsOf("matstore").length>0;}},
    {id:"archi",layer:"support",desk:1,w:.9,pay:1.25,wear:"clip",hue:"purple",skills:{draw:"繪圖",space:"空間",code:"法規",talk:"溝通"},name:"建築設計師",short:"建築",color:"#9469c4",out:"arc",outName:"設計",ic:"pen",desc:"畫圖、送審、跟客戶談空間。設計案要靠他",when:"蓋好設計繪圖室",cov:function(){return 45;},when2:function(){return roomsOf("designrm").length>0;}},
    {id:"pmgr",layer:"mgmt",w:.6,pay:1.5,wear:"helmet",hue:"blue",skills:{lead:"帶人",sched:"排程",cost:"成本",qual:"品質"},name:"工地主任",short:"主任",color:"#2f6fb0",out:"pmg",outName:"管理",ic:"key",desc:"同時顧好幾個工地，進度和品質都更穩",when:"事業 2 級",cov:function(){return 40+bizProj("build").length*6;},when2:function(){var L=bizL("build");return !!L&&L.lv>=2;}},
    {id:"devmgr",layer:"mgmt",w:.4,pay:1.7,wear:"suit",hue:"gold",skills:{land:"土地",fin:"財務",nego:"談判",plan:"規劃"},name:"開發經理",short:"開發",color:"#c5872a",out:"dvm",outName:"開發",ic:"land",desc:"看地、算投報、談合建。自己蓋房子來賣的時候最需要他",when:"事業 4 級",cov:function(){return 55+G.stage*5;},when2:function(){var L=bizL("build");return !!L&&L.lv>=4;}},
    {id:"sal",layer:"support"},{id:"mkt",layer:"support"},{id:"hrs",layer:"support"},{id:"law",layer:"support"},{id:"fin",layer:"support"}
  ],
  rooms:[
    {id:"siteoffice",layer:"core",dim:[5,3],auto:"desk:2 draft"},
    {id:"matstore",layer:"core",size:[12,3,4],good:40,need:"matrack:2",plus:"matrack*4 boardpile*3 paintcab*2 scaff*2 crate*3 carton*2",dim:[5,3],
      name:"材料倉庫",office:true,roles:["matb","wrk","siteeng"],bonus:.15,cost:2200,up:160,stage:0,tone:"#e8d6b9",ic:"box",desc:"板材、水泥和油漆放這裡。材料不用等，施工快一點，月底還有損耗回收"},
    {id:"toolrm",layer:"support",size:[9,3,3],good:30,need:"sawbench toolwall",plus:"sawbench*2 toolwall*2 scaff*2 tool*1 helmet*2",dim:[4,3],
      name:"工具間",office:true,roles:["wrk","carp","elecw","siteeng"],bonus:.15,cost:1800,up:130,stage:0,tone:"#f3dfc1",ic:"tool",desc:"鋸台和工具牆。工具順手，木作和裝修都快一點"},
    {id:"safetrm",layer:"support",size:[9,3,3],good:30,need:"desk safesign",plus:"desk*2 safesign*2 bench2*2 whiteb*1 cooler*1",dim:[5,3],
      name:"工安訓練室",office:true,roles:["safec","siteeng","pmgr"],bonus:.15,cost:1600,up:120,stage:0,tone:"#f8d8d0",ic:"shield",desc:"上安全課、看工安看板。安全值比較不會掉，稽查比較容易過"},
    {id:"designrm",layer:"support",size:[12,3,4],good:40,need:"desk modelt",plus:"desk*3 modelt*2 draft*2 whiteb*1 shelf d_model*1",dim:[5,3],
      name:"設計繪圖室",office:true,roles:["archi","estm","devmgr"],bonus:.2,cost:6500,up:300,stage:0,tone:"#e8def6",ic:"pen",desc:"畫圖、做模型、送審。建築設計師和估算工程師在這裡工作"},
    {id:"showrm",layer:"front",size:[12,3,4],good:40,need:"samplewall",plus:"samplewall*3 glass*2 sofa*1 desk*1 d_model*1 d_poster",dim:[5,3],
      name:"樣品展示間",office:true,roles:["sal","archi","devmgr"],bonus:.15,cost:4200,up:220,stage:0,tone:"#f7e6c8",ic:"star",desc:"建材樣品和工法展示。客戶看得到摸得到，評價比較好"},
    {id:"machrm",layer:"support",size:[12,3,4],good:40,need:"toolwall scaff",plus:"toolwall*2 scaff*3 tool*2 crate*2 helmet*2",dim:[5,3],
      name:"機具維修間",office:true,roles:["wrk","elecw","matb"],bonus:.15,cost:5200,up:280,stage:1,tone:"#d9ebf7",ic:"gear",desc:"修機具、保養鷹架。機具不容易在工地罷工，施工快一點"},
    {id:"prefab",layer:"support",size:[18,3,6],good:56,need:"moldbed:2",plus:"moldbed*4 scaff*2 matrack*2 crate*3",dim:[6,3],
      name:"預鑄工法場",office:true,roles:["siteeng","wrk","carp"],bonus:.2,cost:16000,up:560,stage:1,tone:"#e0eec4",ic:"hammer",desc:"先在場裡把構件做好再吊去工地。天氣影響小，施工明顯快一點"},
    {id:"open",layer:"support"},{id:"boss",layer:"front"},{id:"meeting",layer:"support"},{id:"sales",layer:"support"},{id:"mkt",layer:"support"},{id:"pantry",layer:"support"},{id:"lounge",layer:"support"},{id:"hr",layer:"support"},{id:"finroom",layer:"support"},{id:"legal",layer:"support"},{id:"gym",layer:"support"},{id:"garden",layer:"front"}
  ],
  furniture:[
    {id:"matrack",name:"材料貨架",cost:650,w:2,h:2,seat:[1,1.5],face:0,stand:1,wall:1,solid:[[0,0,2,1]]},
    {id:"boardpile",name:"板材堆",cost:420,w:2,h:1},
    {id:"paintcab",name:"油漆防火櫃",cost:780,w:1,h:1},
    {id:"scaff",name:"鷹架管架",cost:560,w:2,h:1},
    {id:"sawbench",name:"鋸台",cost:1100,w:2,h:2,seat:[1,1.5],face:0,stand:1,wall:1,solid:[[0,0,2,1]]},
    {id:"toolwall",name:"工具牆",cost:520,w:2,h:1},
    {id:"safesign",name:"工安看板",cost:300,w:2,h:1,pt:.4},
    {id:"modelt",name:"建築模型台",cost:1400,w:2,h:2,seat:[1,1.5],face:0,stand:1,wall:1,solid:[[0,0,2,1]]},
    {id:"samplewall",name:"建材樣品牆",cost:900,w:2,h:1,pt:.5},
    {id:"moldbed",name:"預鑄模具台",cost:2400,w:2,h:2,seat:[1,1.5],face:0,stand:1,wall:1,solid:[[0,0,2,1]]},
    {id:"buildsign",name:"工程行招牌",cost:900,w:2,h:1,out:1,yard:1,solid:[[.1,.4,1.8,.5]]}
  ],
  goods:[{id:"fit",name:"裝修工程",d:"店面和住家裝修，看木作、水電和工期"},{id:"new",name:"新建工程",d:"從地基蓋起，看結構、天氣和材料"},{id:"public",name:"公共工程",d:"學校、活動中心和橋梁，看執照和品質"}],
  contracts:[
    {id:"bd2_fit",name:"店面裝潢",need:{con:.6,site:.4},sizes:[0,1],lv:1,rate:1.6,ph:{demo:2,elec:3,fit:5},want:{con:"wood",site:"sched"}},
    {id:"bd2_old",name:"老屋翻新",need:{con:.7,site:.3},sizes:[0,1],lv:1,rate:1.6,ph:{demo:3,wall:3,elec:2,fit:2},more:.3,want:{con:"fit",site:"qual"}},
    {id:"bd2_pipe",name:"水電工程",need:{con:.8,site:.2},sizes:[0,1],lv:1,rate:1.6,ph:{elec:8,fit:2},want:{con:"elec",site:"safe"}},
    {id:"bd2_home",name:"透天新建",need:{con:.6,site:.4},sizes:[1,2],lv:2,rate:1.6,ph:{base:4,wall:3,elec:2,fit:3},want:{con:"wood",site:"stru"}},
    {id:"bd2_office",name:"辦公室裝修",need:{con:.5,site:.3,est:.2},sizes:[1,2],lv:2,rate:1.6,ph:{demo:2,elec:3,fit:5},want:{con:"fit",site:"sched",est:"qty"}},
    {id:"bd2_school",name:"校舍補強",need:{con:.6,site:.4},sizes:[2],lv:3,rate:1.6,ph:{demo:2,wall:6,fit:2},soc:2,want:{con:"elec",site:"stru"}},
    {id:"bd2_design",name:"建築設計與監造",need:{arc:.5,site:.5},sizes:[2,3],lv:3,rate:1.6,ph:{elec:2,fit:6,wall:2},want:{arc:"draw",site:"qual"}},
    {id:"bd2_center",name:"社區活動中心",need:{con:.5,site:.3,est:.2},sizes:[2,3],lv:4,rate:1.6,ph:{base:4,wall:3,fit:3},soc:3,pay:.88,want:{con:"wood",site:"stru",est:"price"}},
    {id:"bd2_bridge",name:"橋梁與車站",need:{con:.5,site:.3,arc:.2},sizes:[3,4],lv:5,rate:1.6,ph:{base:5,wall:3,elec:2},ind:"gov",want:{con:"elec",site:"stru",arc:"code"}}
  ],
  products:[],
  licenses:[
    {id:"reg",name:"土木包工業登記",cost:0,days:0,auto:1,gives:"可以接工程、開工"},
    {id:"safelic",name:"職業安全衛生管理員",cost:5000,days:10,gives:"工安稽查比較容易過，安全值比較穩",need:function(L){return !staffOf("safec").length&&roleSkill("siteeng",1)<48?"要有工安管理員，或現場工程師能力到 48":"";}},
    {id:"genlic",name:"綜合營造業登記",cost:30000,days:28,gives:"可以接大型公共工程，客戶比較信任",need:function(L){return L.lv<3?"事業要 3 級":!staffOf("pmgr").length?"要有工地主任":!indLic("safelic")?"先有職業安全衛生管理員":"";}}
  ],
  happen:[
    ["build","鄰居說灰塵太多","隔壁阿姨拿著掃把站在門口，看著你們的鷹架。",[["裝防塵網，每天灑水","花錢，評價 +",{m:-.4,q:{rv:3},soc:2}],["送她一盒口罩","評價 −",{q:{rv:-2}}]]],
    ["build","師傅說牆是歪的","木作師傅拿水平尺量了三次，說這面牆從四十年前就歪了。",[["照歪的牆做，家具跟著歪","品質 +，士氣 +",{q:{rv:2},mor:2}],["打掉重砌","花錢，工期變長",{m:-.8,wait:2}]]],
    ["build","材料行送錯板材","訂的是防潮板，來的是普通板，顏色還特別好看。",[["請他們連夜換","花錢",{m:-.5}],["用在不潮濕的地方","省錢，品質 −",{m:.4,q:{rv:-2}}]]],
    ["build","客戶想改格局","牆都砌好了，客戶說他夢到廚房應該在另一邊。",[["說明清楚，請他加錢","收入 +",{m:1.2}],["免費幫他改一面牆","評價 +，大家很累",{q:{rv:3},mor:-2}]]],
    ["build","工地來了一隻貓","牠每天睡在板材堆上，師傅們都繞著牠走。",[["幫牠做一個小窩","士氣 +，知名度 +",{mor:3,bra:2}],["請牠去隔壁睡","",{mor:-1}]]],
    ["build","下雨下不停","連下五天，室外的工序全部停下來，師傅在工務所泡茶。",[["先做室內的水電和裝修","安全 +",{q:{safe:3}}],["大家輪流放假","士氣 +，工期變長",{mor:3,wait:2}]]]
  ],
  events:[{id:"raise"},{id:"poach"},{id:"angel"},{id:"seriesA"},{id:"press"},{id:"typhoon"},{id:"trip"},{id:"flu"},{id:"party"},{id:"holiday"},{id:"power"},{id:"cityfest"},{id:"conflict"},{id:"safety"}],
  kpis:[
    {id:"safe",name:"安全值",f:" 分",lv:[45,70],tip:"滿分 100。太低容易出意外，工地會停工檢查。",get:function(){var L=v2L("build");return L&&L.open?L.safe:null;}},
    {id:"ontime",name:"準時完工率",f:"pct",lv:[.6,.85],tip:"這個月完工的工程，沒有逾期的佔幾成。",get:function(){var m=indM("build");return m&&m.done?m.okd/m.done:null;}},
    {id:"sites",name:"同時進行的工地",f:" 個",d1:1,tip:"平均一天有幾個工地在做。太多會顧不過來。",get:function(){var m=indM("build");return m&&m.day?m.sites/m.day:null;}},
    {id:"margin",name:"工程毛利率",f:"pct",lv:[.05,.2],tip:"這個月事業收入扣掉支出，佔收入幾成。材料和下包都在支出裡。",get:function(){var m=indM("build");return m&&m.rev?(m.rev-m.cost)/m.rev:null;}},
    {id:"matp",name:"材料行情",f:"pct",lv:[1.15,1],tip:"100% 是平常的價錢。貴的時候，總價承包會很痛。",get:function(){return v2L("build")?(G.biz.steel||1):null;}},
    {id:"rain",name:"雨天停工天數",f:" 天",tip:"這個月因為下雨或颱風，室外工序停下來的天數。",get:function(){var m=indM("build");return m?m.rain:null;}},
    {id:"war",name:"保固中的工程",f:" 件",tip:"完工一年內還在保固的工程。材料用越差，越容易被打電話。",get:function(){var L=v2L("build");return L&&L.open?L.war.length:null;}},
    {id:"rate",name:"客戶評價",f:" 分",lv:[55,75],tip:"滿分 100。看安全、準時和完工品質。",get:function(){var L=v2L("build");return L&&L.open?L.rv:null;}},
    {id:"per",name:"每人產值",f:"money",tip:"這個月事業收入，平均一位員工做出多少。",get:function(){var m=indM("build");return m&&m.rev&&G.staff.length?m.rev/G.staff.length:null;}}
  ],
  milestones:{
    steps:[
      {name:"裝修隊",goal:"準時完成 3 件工程",open:"更多案子",test:function(){return !!G.biz.goal.build;}},
      {name:"工程行",goal:"事業升到 2 級",open:"估算工程師、工地主任",test:function(){var L=bizL("build");return !!L&&L.lv>=2;}},
      {name:"營造廠",goal:"拿到綜合營造業登記",open:"大型公共工程",test:function(){return indLic("genlic");}},
      {name:"建設公司",goal:"事業升到 4 級，自己蓋房子來賣",open:"開發經理、買地自建",test:function(){var L=bizL("build");return !!L&&L.lv>=4;}},
      {name:"城市建造者",goal:"事業升到 5 級",open:"專精",test:function(){var L=bizL("build");return !!L&&L.lv>=5;}}
    ],
    quarter:[
      {id:"bd_done",make:function(st){var L=bizL("build"),b=L?L.n:0;return {t:"再完成 "+(2+st*2)+" 件工程",n:b+2+st*2,cash:3000+st*6000};},get:function(){var L=bizL("build");return L?L.n:0;}},
      {id:"bd_safe",make:function(st){return {t:"安全值達到 "+(70+st*3)+" 分",n:70+st*3,cash:3000+st*5000};},get:function(){var L=v2L("build");return L?Math.round(L.safe):0;}},
      {id:"bd_rv",make:function(st){return {t:"客戶評價達到 "+(68+st*3)+" 分",n:68+st*3,cash:3000+st*5000};},get:function(){var L=v2L("build");return L?Math.round(L.rv):0;}},
      {id:"morale"},{id:"income"},{id:"staff"}
    ]
  },
  tutorial:{
    build:[{r:"siteoffice",t:"蓋工務所",d:"放辦公桌和工程圖桌。工務和現場工程師在這裡看圖、排進度。"},{r:"matstore",t:"蓋材料倉庫",d:"放材料貨架。材料先備好，施工不用等料。"},{r:"toolrm",t:"蓋工具間",d:"放鋸台和工具牆，木作和裝修會快一點。",skip:1}],
    tips:[
      {id:"bd_safe",t:"安全值在掉",x:"趕工和兩班制會消耗安全。蓋工安訓練室、找工安管理員，或按安全訓練，安全值才穩得住。",when:function(){var L=v2L("build");return !!L&&L.open&&L.safe<48;}},
      {id:"bd_rain",t:"下雨先做室內的",x:"拆除、地基和外牆怕雨，水電和裝修不怕。在事業頁把工序換到室內的，工人就不會白等。",when:function(){var L=v2L("build");return !!L&&L.open&&G.wx==="rain"&&bizProj("build").length>0;}},
      {id:"bd_mat",t:"材料變貴了",x:"材料行情比平常貴很多。總價承包的案子漲價自己吸收，下次報價可以考慮分期計價或實報實銷。",when:function(){var L=v2L("build");return !!L&&L.open&&(G.biz.steel||1)>1.12;}},
      {id:"land"},{id:"cash"},{id:"seat"},{id:"mgr"}
    ],
    guide:{flow:["蓋工務所和材料倉庫，按「開張」","接工程，決定材料和計價方式","照工序施工：拆除、地基、外牆、水電、裝修","顧安全和天氣，準時完工，再接更大的工程"],
      l:[["工序","拆除和地基要先做完，其他工序可以照天氣換順序"],["天氣","下雨時室外工序變慢或停工，先排水電和裝修"],["材料","省料便宜但保固容易出問題，好料貴但品質好"],["安全","趕工消耗安全。安全太低會出意外，全部工地停工檢查"],["下包","把一道工序包給熟識的師傅，不佔自己人的時間",1],["計價","分期計價先收錢，總價承包報酬高，實報實銷不怕漲價"],["自建","事業 4 級可以買地自己蓋房子來賣",3]],
      tip:["材料倉庫和工具間會讓施工快一點，預鑄工法場更快。","驗收挑的小毛病，免費修好最划算，信任會回來。","保固期內客戶打電話來，馬上派人去修，鄰居都會聽說。"]}
  }
};
