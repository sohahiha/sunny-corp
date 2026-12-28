"use strict";
/* ================= 行業設定檔：醫院 ================= 格式見 cfg-core.js 和 cfg-food.js
   內部代號保留 vet（舊存檔相容），顯示名稱全部是人類醫院。
   核心沿用既有 BZ.vet（sys-vet.js）狀態欄位映射：
   L.rm 診間數、L.bed 住院床位、L.inp 住院病人、L.reg 固定就診人次基數、L.rv 滿意度、
   L.wait 候診擁擠、L.ok 出院治癒數、L.turn 轉院數、L.nt 夜間急診、L.eq 醫療設備。
   診間 petroom 是既有專用房間（data-new4），這裡以共用引用列為核心並給 dim 供自動建造；
   診間數由 petroom 間數同步、床位由病床 hpbed＋加護床 hpicub 件數同步（sys-ind2-d）。 */
CFG.vet={
  info:{name:"醫院",ic:"heart",tone:"#d9ebf7",d:"自己蓋診間、候診區、病房和手術室，從小型診所做到醫學中心。",start:"一塊空地和一筆開辦費，診間、候診區、藥局都要自己蓋",goal:"把一位住院病人治好，送他出院回家",hard:0},
  start:{log:"先把診間、候診區和藥局蓋好，再開業吧",need:["vetd","hpns"],first:"hp2_check",team:["vetd","hpns","hpreg"],skill:[47,44,42],land:[],
    shop:{cash:20000,d:"接手一間小型診所：兩間診間、候診區、藥局和檢驗室，先把附近居民顧好。",flow:"診所已經能營業。先看掛號費和夜間照顧，準備迎接第一批病人",start:"一間能營業的小型診所：2 間診間、候診區、藥局、檢驗室",log:"前一位院長把鑰匙交給你，候診區已經有人在量血壓",
      rooms:[
        {t:"petroom",at:[0,0,4,3],door:[["h",3,3]],win:[["v",0,1]],put:"desk:2 examt"},
        {t:"petroom",at:[4,0,4,3],door:[["h",7,3]],win:[["h",5,0]],put:"desk:2 examt"},
        {t:"hplab",at:[0,3,4,3],door:[["h",2,6]],put:"hplabt hpmon"},
        {t:"hppharm",at:[4,3,3,3],door:[["v",4,4],["h",6,6]],put:"hpcount hpmeds"},
        {t:"hpwait",at:[7,3,3,4],door:[["h",8,7]],win:[["h",9,7]],put:"hpreg armchair"}],
      items:[],
      take:[
        {t:"看看掛號費和照顧方式",x:"到「專案 → 事業」。便宜病人多，偏貴賺得多；住院病人晚上有人巡房，好得比較快。",go:"proj:biz",keep:"就這樣開始",now:function(L){return [L.pr,L.care];}},
        {t:"迎接第一批病人",x:"時間開始走了。候診太擠，病人會走掉；病情重的會需要住院床位。",run:1,go:"proj:biz",ok:function(L){return L.inp.length>0||L.ok>0||(L.m&&L.m.see>0);}},
        {t:"蓋一般病房收住院",x:"現在還沒有病床。在建造選單蓋一般病房放病床，才能收住院病人、邁向地區醫院。",go:"office",keep:"知道了"},
        {t:"接一張社區的案子",x:"到「專案 → 接案」。健檢專案、社區巡迴醫療這類案子，能讓更多人認識這間醫院。",go:"proj:offer",keep:"去看看"}]}},
  roles:[
    {id:"vetd",layer:"core",w:2.2,wear:"coat",hue:"blue"},
    {id:"hpns",layer:"core",w:2.4,pay:.85,wear:"apron",hue:"green",skills:{care:"照護",wound:"傷口",drip:"點滴",calm:"安撫"},name:"護理師",short:"護理",color:"#5fb08a",out:"med",outName:"醫療",ic:"heart",desc:"量血壓、打點滴、顧病房。護理人力夠，住院病人好得比較快",cov:function(){return 42;}},
    {id:"hpreg",layer:"core",w:1.4,pay:.72,wear:"headset",hue:"gold",skills:{desk:"掛號",triage:"分級",talk:"說明",calm:"安撫"},name:"掛號行政",short:"掛號",color:"#d9a840",out:"hrc",outName:"掛號",ic:"headset",desc:"掛號、批價、提醒回診。櫃台顧得好，固定就診的人會慢慢變多",cov:function(){return 38;}},
    {id:"hppha",layer:"support",w:1,pay:.95,wear:"coat",hue:"blue",skills:{drug:"調劑",dose:"劑量",stock:"庫存",talk:"用藥說明"},name:"藥師",short:"藥師",color:"#6f9fd0",out:"hph",outName:"調劑",ic:"flask",desc:"調劑和用藥指導。藥局有人顧，藥品收入和用藥安全都比較穩",when:"蓋好藥局",cov:function(){return 42;},when2:function(){return roomsOf("hppharm").length>0;}},
    {id:"hplb",layer:"support",w:1,pay:.95,wear:"coat",hue:"purple",skills:{blood:"血檢",micro:"鏡檢",data:"數據",care:"細心"},name:"檢驗師",short:"檢驗",color:"#9a6fb0",out:"hlb",outName:"檢驗",ic:"flask",desc:"抽血和檢驗快一點，醫師判斷就準一點，住院病人好得更快",when:"蓋好檢驗室",cov:function(){return 42;},when2:function(){return roomsOf("hplab").length>0;}},
    {id:"hprad",layer:"support",w:1,pay:1,wear:"coat",hue:"grey",skills:{xray:"X 光",echo:"超音波",ct:"電腦斷層",safe:"輻射安全"},name:"放射師",short:"放射",color:"#8a93a5",out:"hrd",outName:"影像",ic:"camera",desc:"X 光、超音波、電腦斷層的操作者，影像品質看他",when:"蓋好影像室",cov:function(){return 42;},when2:function(){return roomsOf("hpimg").length>0;}},
    {id:"hprehab",layer:"support",w:1,pay:.9,wear:"apron",hue:"orange",skills:{move:"活動度",pain:"疼痛",plan:"計畫",calm:"鼓勵"},name:"復健師",short:"復健",color:"#e97b34",out:"hrh",outName:"復健",ic:"spark",desc:"陪病人一步一步走回來，術後和中風復健都靠他",when:"蓋好復健室",cov:function(){return 40;},when2:function(){return roomsOf("hprehabr").length>0;}},
    {id:"hpclean",layer:"support",w:1.2,pay:.65,wear:"cap",hue:"green",skills:{clean:"清潔",ster:"消毒",move:"傳送",safe:"感控"},name:"傳送與清潔人員",short:"傳送",color:"#7fae4e",out:"hcl",outName:"傳送清潔",ic:"drop",desc:"推床、送檢體、清病房。感控做得好，院內感染就少",when:"蓋好消毒供應室",cov:function(){return 40;},when2:function(){return roomsOf("hpster").length>0;}},
    {id:"hpsur",layer:"mgmt",w:.6,pay:1.7,wear:"coat",hue:"red",skills:{surg:"外科",anes:"麻醉",calm:"冷靜",lead:"帶人"},name:"外科醫師",short:"外科",color:"#c9584e",out:"hsu",outName:"手術",ic:"shield",desc:"手術室的主角。手術量和術後恢復都看他",when:"蓋好手術室，事業 2 級",cov:function(){return 45;},when2:function(){var L=bizL("vet");return !!L&&L.lv>=2&&roomsOf("hpop").length>0;}},
    {id:"hpmgr",layer:"mgmt",w:.6,pay:1.55,wear:"suit",hue:"blue",skills:{lead:"帶人",plan:"排班",cost:"成本",talk:"溝通"},name:"院長",short:"院長",color:"#5f8fc0",out:"hmg",outName:"管理",ic:"key",desc:"排班、評鑑、健保申報，整個醫院的節奏看他",when:"事業 2 級",cov:function(){return 45+(bizL("vet")?Math.min(20,bizL("vet").reg/25):0);},when2:function(){var L=bizL("vet");return !!L&&L.lv>=2;}},
    {id:"sal",layer:"support"},{id:"mkt",layer:"support"},{id:"hrs",layer:"support"},{id:"law",layer:"support"},{id:"fin",layer:"support"}
  ],
  rooms:[
    {id:"petroom",layer:"core",dim:[4,3]},
    {id:"hpwait",layer:"core",size:[9,3,3],good:36,need:"hpreg armchair",plus:"hpreg*2 armchair*4 bench2*2 d_plant cooler*1",dim:[4,3],
      name:"候診區",office:true,roles:["hpreg","hpmgr","mkt","sal"],bonus:.15,cost:1800,up:110,stage:0,tone:"#f7e6c8",ic:"clock",desc:"掛號和等候的地方。櫃台站一位掛號行政，固定就診的人會慢慢變多"},
    {id:"hppharm",layer:"core",size:[9,3,3],good:32,need:"hpcount hpmeds",plus:"hpmeds*4 hpcount*1 fridge*1 cabinet",dim:[3,3],
      name:"藥局",office:true,roles:["hppha"],bonus:.15,cost:3500,up:160,stage:0,tone:"#d9ebf7",ic:"flask",desc:"調劑和用藥指導。藥師在這裡站調劑台，沒有藥局就不能開業"},
    {id:"hplab",layer:"support",size:[9,3,3],good:34,need:"hplabt hpmon",plus:"hplabt*2 hpmon*2 cabinet fridge*1",dim:[4,3],
      name:"檢驗室",office:true,roles:["hplb"],bonus:.15,cost:8000,up:300,stage:0,tone:"#e8def6",ic:"flask",desc:"抽血、血檢、鏡檢。報告快一點，診斷就準一點"},
    {id:"hpward",layer:"support",size:[12,3,4],good:42,need:"hpbed:3 hpdrip",plus:"hpbed*6 hpdrip*3 hpmon*2 cabinet",dim:[5,3],
      name:"一般病房",office:true,roles:["hpns"],bonus:.15,cost:9000,up:380,stage:0,tone:"#d8f1df",ic:"heart",desc:"一張病床收一位住院病人。床位就是住院容量，滿床就只能轉院"},
    {id:"hpstation",layer:"support",size:[9,3,3],good:30,need:"desk hpmon",plus:"desk*2 hpmon*2 cabinet whiteb*1",dim:[3,3],
      name:"護理站",office:true,roles:["hpns","hpmgr"],bonus:.15,cost:4000,up:180,stage:0,tone:"#d8f1df",ic:"heart",desc:"護理師交班和監看病房的地方，病房旁邊有一間比較安心"},
    {id:"hper",layer:"front",size:[15,3,4],good:48,need:"hpexam:2 hpmon",plus:"hpexam*3 hpmon*3 hpdrip*2 cabinet",dim:[5,3],
      name:"急診室",office:true,roles:["vetd","hpns","hpreg"],bonus:.2,cost:16000,up:620,stage:1,tone:"#fce0e8",ic:"spark",desc:"檢傷分級、急救處置。門口留救護車停靠區，半夜也收重症"},
    {id:"hpop",layer:"support",size:[15,3,4],good:50,need:"hpopbed hplamp",plus:"hpopbed*1 hplamp*2 hpmon*2 medcab*2 cabinet",dim:[5,3],
      name:"手術室",office:true,roles:["vetd","hpsur","hpns"],bonus:.2,cost:24000,up:800,stage:1,tone:"#d9ebf7",ic:"shield",desc:"無影燈和手術台。手術量看這裡，術後病人恢復也比較快"},
    {id:"hpicu",layer:"support",size:[12,3,4],good:46,need:"hpicub:2 hpmon",plus:"hpicub*4 hpmon*3 hpdrip*2 cabinet",dim:[4,3],
      name:"加護病房",office:true,roles:["hpns","vetd"],bonus:.2,cost:20000,up:760,stage:1,tone:"#eceef3",ic:"shield",desc:"重症病人住這裡，一床一台監護儀，護理人力最密集"},
    {id:"hpimg",layer:"support",size:[15,3,4],good:48,need:"hpxray hpmon",plus:"hpxray*1 hpmon*2 screens*1 cabinet",dim:[5,3],
      name:"影像室",office:true,roles:["hprad","vetd"],bonus:.2,cost:28000,up:860,stage:1,tone:"#d5d6f0",ic:"camera",desc:"X 光、超音波、電腦斷層。看得見骨頭，也看得見肚子裡的問題"},
    {id:"hprehabr",layer:"front",size:[12,3,4],good:40,need:"hpexam:2",plus:"hpexam*3 hpmon*1 d_plant bench2*1",dim:[4,3],
      name:"復健室",office:true,roles:["hprehab"],bonus:.15,cost:10000,up:360,stage:1,tone:"#f8bc8e",ic:"spark",desc:"術後和中風病人在這裡一步一步走回來"},
    {id:"hpster",layer:"support",size:[9,3,3],good:32,need:"hpsterb cabinet",plus:"hpsterb*2 cabinet rackl*1 crate",dim:[3,3],
      name:"消毒供應室",office:true,roles:["hpclean","hpns"],bonus:.15,cost:6000,up:240,stage:1,tone:"#d8f1df",ic:"drop",desc:"器械滅菌和感染管制的心臟。感控好，稽查和院內感染都比較穩"},
    {id:"hpwaste",layer:"support",size:[6,2,3],good:24,need:"cabinet crate",plus:"cabinet*2 crate carton",dim:[3,2],
      name:"醫療廢棄物暫存",office:true,roles:["hpclean"],bonus:.1,cost:3000,up:140,stage:1,tone:"#eceef3",ic:"box",desc:"感染性廢棄物先暫存在這裡，等專車來收。稽查一定會看"},
    {id:"hpcheck",layer:"front",size:[15,3,4],good:50,need:"hpexam:2 hpreg",plus:"hpexam*3 hpreg*1 armchair*3 d_plant",dim:[5,3],
      name:"健檢中心",office:true,roles:["vetd","hpns","hpreg","mkt","sal"],bonus:.2,cost:30000,up:900,stage:2,tone:"#f7e6c8",ic:"heart",desc:"自費健檢是醫院的重要收入，企業包場也來這裡"},
    {id:"hpmoon",layer:"front",size:[15,3,4],good:52,need:"hpbed:2 armchair",plus:"hpbed*4 armchair*3 d_plant cabinet",dim:[5,3],
      name:"月子中心",office:true,roles:["hpns","hpreg"],bonus:.2,cost:36000,up:1100,stage:2,tone:"#fce0e8",ic:"moon",desc:"產後護理之家，住滿一個月，口碑傳得很快"},
    {id:"hpspec",layer:"support",size:[18,4,5],good:64,need:"desk:2 hpexam hpmon",plus:"desk*3 hpexam*2 hpmon*2 screens*1 whiteb*1",dim:[6,4],
      name:"專科中心",office:true,roles:["vetd","hpsur","hpmgr"],bonus:.25,cost:60000,up:1800,stage:2,tone:"#d5d6f0",ic:"star",desc:"心臟、腦神經、癌症治療中心。醫學中心的招牌"},
    {id:"open",layer:"support"},{id:"boss",layer:"front"},{id:"meeting",layer:"support"},{id:"sales",layer:"support"},{id:"mkt",layer:"support"},{id:"pantry",layer:"support"},{id:"lounge",layer:"support"},{id:"hr",layer:"support"},{id:"finroom",layer:"support"},{id:"legal",layer:"support"},{id:"gym",layer:"support"},{id:"garden",layer:"front"}
  ],
  furniture:[
    {id:"hpreg",name:"掛號櫃台",cost:800,w:2,h:2,seat:[1,.62],face:2,stand:1,wall:1,solid:[[0,1,2,.95]]},
    {id:"hpcount",name:"調劑台",cost:900,w:2,h:2,seat:[1,1.5],face:0,stand:1,wall:1,solid:[[0,0,2,1]]},
    {id:"hpmeds",name:"藥櫃",cost:650,w:2,h:1,pt:.4},
    {id:"hplabt",name:"檢驗台",cost:1600,w:2,h:2,seat:[1,1.5],face:0,stand:1,wall:1,solid:[[0,0,2,1]]},
    {id:"hpbed",name:"病床",cost:1200,w:2,h:2},
    {id:"hpicub",name:"加護病床",cost:2600,w:2,h:2},
    {id:"hpexam",name:"診療床",cost:700,w:2,h:1},
    {id:"hpdrip",name:"點滴架",cost:300,w:1,h:1,pt:.3},
    {id:"hpmon",name:"監護儀",cost:1500,w:1,h:1,pt:.4},
    {id:"hpopbed",name:"手術台",cost:4200,w:2,h:2},
    {id:"hplamp",name:"無影燈",cost:2000,w:1,h:1,pt:.4},
    {id:"hpxray",name:"X 光機",cost:8000,w:2,h:2},
    {id:"hpsterb",name:"滅菌鍋",cost:1800,w:1,h:1,pt:.3},
    {id:"hpamb",name:"救護車",cost:9000,w:2,h:2,out:1,yard:1,solid:[[.1,.2,1.8,1.6]]},
    {id:"hpsign",name:"醫院招牌",cost:1100,w:2,h:1,out:1,yard:1,solid:[[.1,.4,1.8,.5]]}
  ],
  goods:[{id:"opd",name:"門診",d:"掛號、看診、領藥，看診間和醫師"},{id:"ward",name:"住院與手術",d:"病床、手術室、加護病房，健保給付加自費"},{id:"check",name:"健檢與自費",d:"健康檢查、月子中心，穩定的自費收入"}],
  contracts:[
    {id:"hp2_check",name:"社區健檢專案",need:{med:.6,hrc:.4},sizes:[0,1],lv:1,soc:1,want:{med:"care",hrc:"triage"}},
    {id:"hp2_school",name:"校園健康檢查",need:{med:.6,hrc:.4},sizes:[0,1],lv:1,soc:1,want:{med:"calm",hrc:"desk"}},
    {id:"hp2_vac",name:"疫苗接種站",need:{med:.7,hrc:.3},sizes:[0,1],lv:1,soc:1,want:{med:"care",hrc:"triage"}},
    {id:"hp2_corp",name:"企業健康檢查",need:{med:.6,hrc:.4},sizes:[1,2],lv:2,want:{med:"intr",hrc:"talk"}},
    {id:"hp2_tour",name:"社區巡迴醫療",need:{med:.7,hrc:.3},sizes:[1,2],lv:2,soc:1,want:{med:"care",hrc:"talk"}},
    {id:"hp2_long",name:"長照機構合作",need:{med:.8,hrc:.2},sizes:[2],lv:3,soc:1,want:{med:"care",hrc:"desk"}},
    {id:"hp2_home",name:"居家醫療計畫",need:{med:.8,hrc:.2},sizes:[2,3],lv:3,soc:2,want:{med:"calm",hrc:"talk"}},
    {id:"hp2_occ",name:"職業醫學門診",need:{med:.7,hrc:.3},sizes:[3],lv:4,want:{med:"intr",hrc:"desk"}},
    {id:"hp2_intl",name:"國際醫療中心",need:{med:.8,hrc:.2},sizes:[4],lv:5,want:{med:"surg",hrc:"talk"}}
  ],
  products:[],
  licenses:[
    {id:"hplic",name:"醫療機構開業執照",cost:0,days:0,auto:1,gives:"可以開業看診"},
    {id:"hpnhi",name:"健保特約",cost:8000,days:10,gives:"健保給付進來，病人自付變少、就診變多",need:function(){return !roomsOf("hppharm").length?"先蓋藥局":!roomsOf("hplab").length?"先蓋檢驗室":"";}},
    {id:"hpeval",name:"醫院評鑑",cost:25000,days:21,gives:"評鑑等級提升，滿意度和稽查都比較穩",need:function(){return !roomsOf("hpop").length?"先蓋手術室":!roomsOf("hpicu").length?"先蓋加護病房":!indLic("hpnhi")?"先有健保特約":"";}}
  ],
  happen:[
    ["vet","家屬在櫃台大聲說要投訴","等候時間太久，父親的檢查報告還沒出來。",[["院長親自說明，安排優先回診","花錢，滿意度 +",{m:-.5,q:{rv:3}}],["請他填意見表，照流程處理","滿意度 −",{q:{rv:-3}}]]],
    ["vet","急診突然送來五位傷患","附近發生車禍，救護車一台接一台。",[["全院支援急診，門診延後","士氣 −，社會形象 +",{mor:-2,soc:3,q:{rv:2}}],["分級處理，輕傷轉診","滿意度 − 一點",{q:{rv:-2}}]]],
    ["vet","病房出現院內感染","兩位病人發燒，感控小組說要加強消毒。",[["全病房消毒，暫停收住院","花錢，滿意度 +",{m:-1,q:{rv:2}}],["先觀察，照常收病人","滿意度 −，風險 +",{q:{rv:-4}}]]],
    ["vet","隔壁醫院來挖名醫","開出的薪水是現在的一倍半，還附研究經費。",[["加薪並給他專科中心","花錢，士氣 +",{m:-1.2,mor:3}],["祝福他，培養年輕醫師","滿意度 −",{q:{rv:-3},grow:"vetd"}]]],
    ["vet","健保核刪了一筆申報","申報的處置被認定不符合給付規定。",[["補件申覆，請病歷室協助","花錢",{m:-.6}],["認賠，檢討申報流程","滿意度 +",{m:-1,q:{rv:1}}]]],
    ["vet","老病人帶著孫子來回診","他說三十年前就是在這裡開刀的，現在換孫子來看感冒。",[["多陪他聊聊，安排健檢","滿意度 +，固定就診 +",{q:{rv:3,reg:4},soc:2}],["照常看診，提醒回診時間","固定就診 +",{q:{reg:2}}]]]
  ],
  events:[{id:"raise"},{id:"poach"},{id:"angel"},{id:"seriesA"},{id:"press"},{id:"typhoon"},{id:"trip"},{id:"flu"},{id:"coffee"},{id:"party"},{id:"holiday"},{id:"power"},{id:"cityfest"},{id:"conflict"},{id:"safety"}],
  kpis:[
    {id:"see",name:"門診人次",f:" 人次/週",tip:"平均一週看幾位門診病人。診間和醫師人力決定上限。",get:function(){var m=indM("vet");return m&&m.day?m.see/(m.day/7):null;}},
    {id:"occ",name:"佔床率",f:"pct",lv:[.95,.8],tip:"住院床位用了幾成。滿床就只能轉院，太空是浪費。",get:function(){var L=v2L("vet");return L&&L.open&&L.bed?L.inp.length/L.bed:null;}},
    {id:"los",name:"平均住院天數",f:" 天",d1:1,lv:[21,12],tip:"住院病人平均住幾天。治癒快、照顧好，天數就短。",get:function(){var L=v2L("vet");return L&&L.inp.length?sum(L.inp,function(p){return p.w||0;})/L.inp.length*7:null;}},
    {id:"op",name:"手術量",f:" 台/月",tip:"這個月開了幾台刀。手術室和外科醫師決定量能。",get:function(){var m=indM("vet");return m?m.op:null;}},
    {id:"rv",name:"滿意度",f:" 分",lv:[55,75],tip:"滿分 100。看醫師能力、候診時間和收費。",get:function(){var L=v2L("vet");return L&&L.open?L.rv:null;}},
    {id:"load",name:"醫師負荷",f:" 人次/診間",tip:"每間診間一週看多少人。太高代表候診會爆、醫師會累。",get:function(){var m=indM("vet"),L=v2L("vet");return m&&m.day&&L&&L.rm?m.see/(m.day/7)/L.rm:null;}},
    {id:"wait",name:"候診時間",f:" 分",lv:[45,25],tip:"掛號到看到醫師大約等多久。診間越多、掛號行政越穩，越短。",get:function(){var L=v2L("vet");return L&&L.open?L.wait*30:null;}},
    {id:"nhi",name:"健保占比",f:"pct",tip:"收入裡健保給付佔幾成。有健保特約才有給付。",get:function(){var L=v2L("vet");return L&&L.open&&L.hp2?L.hp2.nhi:null;}},
    {id:"self",name:"自費占比",f:"pct",tip:"健檢、月子、自費項目佔收入幾成。",get:function(){var L=v2L("vet");return L&&L.open&&L.hp2?1-L.hp2.nhi:null;}},
    {id:"reg",name:"固定就診人次",f:" 人次",lv:[80,200],tip:"固定在這裡就醫的居民基數。滿意度好、櫃台顧得好，就會變多。",get:function(){var L=v2L("vet");return L&&L.open?L.reg:null;}}
  ],
  milestones:{
    steps:[
      {name:"小型診所",goal:"把一位住院病人治好，送他出院回家",open:"夜間急診",test:function(){return !!G.biz.goal.vet;}},
      {name:"地區醫院",goal:"固定就診人次達到 150",open:"更多回診與住院",test:function(){var L=v2L("vet");return !!L&&L.reg>=150;}},
      {name:"區域醫院",goal:"蓋好手術室和加護病房",open:"外科醫師",test:function(){return roomsOf("hpop").length>0&&roomsOf("hpicu").length>0;}},
      {name:"醫學中心",goal:"通過醫院評鑑",open:"專科中心",test:function(){return indLic("hpeval");}},
      {name:"醫療體系",goal:"事業升到 5 級",open:"專精",test:function(){var L=bizL("vet");return !!L&&L.lv>=5;}}
    ],
    quarter:[
      {id:"hp_see",make:function(st){var m=indM("vet"),n=Math.max(40,Math.round((m&&m.day?m.see/(m.day/7):45)*1.2/5)*5);return {t:"平均一週門診 "+n+" 人次",n:n,cash:3000+st*6000};},get:function(){var m=indM("vet");return m&&m.day>4?Math.round(m.see/(m.day/7)):0;}},
      {id:"hp_rv",make:function(st){return {t:"滿意度達到 "+(70+st*3)+" 分",n:70+st*3,cash:3000+st*5000};},get:function(){var L=v2L("vet");return L?Math.round(L.rv):0;}},
      {id:"hp_reg",make:function(st){var L=v2L("vet"),n=Math.round(((L?L.reg:46)+40)/10)*10;return {t:"固定就診人次增加到 "+n,n:n,cash:4000+st*7000};},get:function(){var L=v2L("vet");return L?Math.round(L.reg):0;}},
      {id:"morale"},{id:"income"},{id:"staff"}
    ]
  },
  tutorial:{
    build:[{r:"petroom",t:"蓋診間",d:"放兩張桌子和一張診療床。醫師在這裡看診，診間越多門診量越大。"},{r:"hpwait",t:"蓋候診區",d:"放掛號櫃台和椅子。病人在這裡掛號等候。"},{r:"hppharm",t:"蓋藥局",d:"放調劑台和藥櫃。沒有藥局就不能開業。"}],
    tips:[
      {id:"hp_bed",t:"住院床位快滿了",x:"滿床了，重症病人就只能轉院。在一般病房多放病床，或再蓋一間病房。",when:function(){var L=v2L("vet");return !!L&&L.open&&L.bed>0&&L.inp.length>=L.bed;}},
      {id:"hp_wait",t:"候診太擠了",x:"想看診的比看得完的多。再蓋一間診間，或多找一位醫師。",when:function(){var L=v2L("vet");return !!L&&L.open&&L.wait>1.3;}},
      {id:"hp_nhi",t:"可以申請健保特約了",x:"有藥局和檢驗室就能申請健保特約，給付進來、病人自付變少。",when:function(){var L=v2L("vet");return !!L&&L.open&&!indLic("hpnhi")&&roomsOf("hplab").length>0;}},
      {id:"land"},{id:"cash"},{id:"seat"},{id:"mgr"}
    ],
    guide:{flow:["蓋診間、候診區和藥局，按「開業」","決定掛號費和夜間照顧方式","每週結算門診和住院，候診太擠就加診間","申請健保特約、蓋病房和手術室，通過評鑑成為醫學中心"],
      l:[["診間","實體蓋幾間診間，門診量就是幾間的量。醫師和護理人力也要跟上"],["住院","一張病床收一位病人。健康到 82 出院結清，滿床只能轉院"],["健保","健保特約帶來給付，病人自付變少、就診變多；健檢和月子是自費收入"],["急診","事業 2 級開夜間急診，急診室和救護車停靠區讓半夜也收重症"],["評鑑","手術室、加護病房齊全才能申請醫院評鑑，評鑑是醫學中心的門票"],["感控","消毒供應室和醫療廢棄物暫存，稽查一定會看",1]],
      tip:["掛號費便宜病人多，偏貴滿意度會掉。","住院病人晚上有人巡房，好得比較快。","檢傷分級的時候，急的先看。"]}
  }
};
