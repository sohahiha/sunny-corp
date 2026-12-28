"use strict";
/* ================= 行業設定檔：教育學院 ================= 格式見 cfg-core.js 和 cfg-food.js
   核心機制沿用 BZ.edu（開班、招生、畢業，sys-ops.js），IN2.edu 在 sys-ind2-c.js。
   專屬職位的 out 對齊舊機制：tchr／headt／tutor 產出 fld（班級人手看它），couns 產出 sup。 */
CFG.edu={
  info:{name:"教育學院",ic:"book",tone:"#fbeab8",d:"最慢的生意，也是最長久的。學生會用各種方式回來。",start:"一間小學院：教室、櫃台和自習室，已經有一班 15 位學生",goal:"第一屆畢業",hard:0},
  start:{log:"先把教室和櫃台蓋好，再開張吧",need:["tchr"],first:"ed2_mat",team:["tchr","tutor","couns"],skill:[47,42,42],land:[],
    shop:{cash:58000,d:"接手一間小學院，排課、招生，把學生教到畢業。",flow:"店已經能營業。先看這一班的學生，再決定怎麼招生",start:"一間能營業的小學院：教室、教師辦公室、櫃台與家長等候區、自習室",log:"前一位校長把鑰匙交給你，教室裡已經坐了 15 位學生",
      rooms:[
        {t:"clsroom",at:[0,0,6,4],door:[["h",5,4]],win:[["v",0,1],["v",0,2]],put:"tchdesk clsdesk:6"},
        {t:"tchroom",at:[6,0,4,3],door:[["h",9,3]],put:"tchdesk:2 cabinet"},
        {t:"frontd",at:[0,4,6,3],door:[["h",3,7]],win:[["h",1,7]],put:"edcounter bench2"},
        {t:"studyrm",at:[6,3,4,4],door:[["h",8,7]],put:"tchdesk clsdesk:4"}],
      items:[["edsign",6,7]],
      take:[
        {t:"看看這一班",x:"到「課程」看程式小班有幾位學生、還剩幾天畢業。教室的課桌椅決定坐得下多少人。",go:"prod",keep:"看過了"},
        {t:"決定怎麼招生",x:"靠口碑免費但看口碑，網路廣告每位學生花一點錢，免費試聽老師比較累但退費少。",go:"prod",keep:"用現在的方式",now:function(L){return [L.how,L.auto];}},
        {t:"上第一週的課",x:"時間開始走了。學費每週結算，品質看老師能力和班級大小。",run:1,go:"prod",ok:function(L){return !!L.m&&L.m.day>=3;}},
        {t:"看口碑和續報",x:"教得好，畢業生會續報、會介紹朋友，還會有人回來應徵當老師。",go:"prod",keep:"知道了"}]}},
  roles:[
    {id:"tchr",layer:"core",w:2.4,pay:1.05,wear:"clip",hue:"leaf",skills:{teach:"教學",exam:"評量",care:"輔導",subj:"學科"},name:"教師",short:"教師",color:"#7fae4e",out:"fld",outName:"教學",ic:"book",desc:"站在講台上的人。能力越高，班級品質越好、退費越少"},
    {id:"tutor",layer:"core",w:2,pay:.75,wear:"apron",hue:"gold",skills:{help:"陪練",home:"作業",care:"輔導",fast:"速度"},name:"助教",short:"助教",color:"#d9a840",out:"fld",outName:"教學",ic:"people",desc:"改作業、陪學生練習。人手夠，老師才顧得住每一位學生"},
    {id:"headt",layer:"core",w:1.2,pay:1.3,wear:"vest",hue:"green",skills:{teach:"教學",curri:"課綱",lead:"帶人",exam:"評量"},name:"主任教師",short:"主任",color:"#5f9e6e",out:"fld",outName:"教學",ic:"star",desc:"帶老師、排課綱。班級品質整體往上拉",when:"事業 2 級",when2:function(){var L=bizL("edu");return !!L&&L.lv>=2;}},
    {id:"couns",layer:"core",w:1.4,pay:.9,wear:"headset",hue:"purple",skills:{adv:"諮詢",sell:"招生",comm:"溝通",plan:"規劃"},name:"課程顧問",short:"顧問",color:"#9a6fb0",out:"sup",outName:"服務",ic:"headset",desc:"在櫃台接待家長和學生，招生和續報靠他"},
    {id:"matdev",layer:"support",w:1,pay:1,wear:"clip",hue:"blue",skills:{write:"編寫",des:"設計",exam:"題庫",med:"影音"},name:"教材研發",short:"教材",color:"#6f9fd0",out:"mat",outName:"教材",ic:"pen",desc:"寫教材和題庫。教材不跟著時代走，品質會掉",when:"蓋好教材研發室",cov:function(){return 40;},when2:function(){return roomsOf("matroom").length>0;}},
    {id:"onl",layer:"support",w:1,pay:.95,wear:"headset",hue:"pink",skills:{vid:"錄製",edit:"剪輯",live:"直播",med:"影音"},name:"線上課程製作",short:"線上",color:"#df6a93",out:"mat",outName:"教材",ic:"camera",desc:"把課錄成線上課程，賣給來不了教室的人",when:"蓋好線上錄製室",cov:function(){return 40;},when2:function(){return roomsOf("recroom").length>0;}},
    {id:"adm",layer:"support",w:1,pay:.8,wear:"clip",hue:"grey",skills:{sched:"排課",rec:"紀錄",comm:"溝通",count:"統計"},name:"教務行政",short:"教務",color:"#8f8478",out:"adm",outName:"教務",ic:"cal",desc:"排課表、管名冊和考試。檢查的時候比較容易過",when:"蓋好教師辦公室",cov:function(){return 40;},when2:function(){return roomsOf("tchroom").length>0;}},
    {id:"princ",layer:"mgmt",w:.5,pay:1.6,wear:"suit",hue:"gold",skills:{lead:"帶人",brand:"品牌",fin:"財務",reg:"法規"},name:"校長",short:"校長",color:"#c5872a",out:"emg",outName:"管理",ic:"crown",desc:"招生、師資和口碑都看他。學院的門面",when:"事業 3 級",cov:function(){return 45;},when2:function(){var L=bizL("edu");return !!L&&L.lv>=3;}},
    {id:"sal",layer:"support"},{id:"mkt",layer:"support"},{id:"hrs",layer:"support"},{id:"law",layer:"support"},{id:"fin",layer:"support"}
  ],
  rooms:[
    {id:"clsroom",layer:"core",size:[20,4,5],good:64,need:"tchdesk clsdesk:6",plus:"clsdesk*12 tchdesk*1 whiteb*2 edboard*1 cubby*2 d_plant",dim:[6,4],
      name:"教室",office:true,roles:["tchr","headt","tutor","princ"],bonus:.15,cost:2500,up:160,stage:0,tone:"#fbeab8",ic:"classroom",desc:"課桌椅越多，坐得下的學生越多。沒有教室就不能開班"},
    {id:"frontd",layer:"core",size:[12,3,4],good:36,need:"edcounter bench2",plus:"edcounter*2 bench2*2 edboard*1 edaward*1 cooler*1 d_plant",dim:[5,3],
      name:"櫃台與家長等候區",office:true,roles:["couns","adm","princ","sal","mkt"],bonus:.15,cost:1800,up:120,stage:0,tone:"#f7e6c8",ic:"people",desc:"家長在這裡問課程、等下課。課程顧問在這裡工作"},
    {id:"studyrm",layer:"front",size:[12,3,4],good:36,need:"tchdesk clsdesk:4",plus:"clsdesk*8 tchdesk*1 shelf*2 d_lamp*2 cooler*1",dim:[5,3],
      name:"自習室",office:true,roles:["tutor"],bonus:.15,cost:2000,up:120,stage:0,tone:"#e8f0dc",ic:"book",desc:"學生下課自己讀書的地方，也多坐得下一些人"},
    {id:"tchroom",layer:"support",size:[12,3,4],good:36,need:"tchdesk:2 cabinet",plus:"tchdesk*4 cabinet shelf edtoy*1 coffee*1",dim:[5,3],
      name:"教師辦公室",office:true,roles:["tchr","headt","adm"],bonus:.15,cost:3000,up:180,stage:0,tone:"#f3e2c6",ic:"desk",desc:"老師備課、改作業的地方，教務行政也在這裡排課"},
    {id:"matroom",layer:"support",size:[12,3,4],good:36,need:"matdesk shelf",plus:"matdesk*3 shelf*2 whiteb*1 edtoy*1",dim:[4,3],
      name:"教材研發室",office:true,roles:["matdev"],bonus:.15,cost:5000,up:260,stage:0,tone:"#dfe8f5",ic:"pen",desc:"寫教材和題庫。教材研發在這裡工作，口碑慢慢漲"},
    {id:"libcorner",layer:"front",size:[12,3,4],good:32,need:"shelf:2 armchair",plus:"shelf*4 armchair*2 sofa*1 d_lamp*1 d_plant",dim:[4,3],
      name:"圖書角落",cost:2500,up:140,stage:0,tone:"#ead7b4",ic:"library",desc:"學生等上課的時候有書看，家長看了也安心"},
    {id:"recroom",layer:"support",size:[12,3,4],good:36,need:"recdsk camera light",plus:"recdsk*2 camera*2 light*2 bdrop*1 edpiano*1",dim:[4,3],
      name:"線上錄製室",office:true,roles:["onl"],bonus:.2,cost:8000,up:380,stage:1,tone:"#e9d3e8",ic:"camera",desc:"錄線上課程。學費之外多一筆線上收入"},
    {id:"examr",layer:"front",size:[20,4,5],good:60,need:"tchdesk clsdesk:8",plus:"clsdesk*12 podium*1 tchdesk*1 whiteb*1 edboard*1",dim:[6,4],
      name:"考試中心",office:true,roles:["adm","tchr"],bonus:.15,cost:10000,up:420,stage:1,tone:"#d9e8f0",ic:"check",desc:"檢定和模擬考的地方。考得好，榜單就是最好的招生"},
    {id:"open",layer:"support"},{id:"boss",layer:"front"},{id:"meeting",layer:"support"},{id:"sales",layer:"support"},{id:"mkt",layer:"support"},{id:"pantry",layer:"support"},{id:"lounge",layer:"support"},{id:"hr",layer:"support"},{id:"finroom",layer:"support"},{id:"legal",layer:"support"},{id:"classroom",layer:"support"},{id:"gym",layer:"support"},{id:"garden",layer:"front"}
  ],
  furniture:[
    {id:"tchdesk",name:"講台桌",cost:700,w:2,h:2,seat:[1,1.5],face:2,stand:1,wall:1,solid:[[0,0,2,1]]},
    {id:"clsdesk",name:"課桌椅",cost:240,w:1,h:1,sit:[[.5,.65,0]],solid:[[.1,.05,.8,.55]]},
    {id:"edcounter",name:"招生櫃台",cost:750,w:2,h:2,seat:[1,.62],face:2,stand:1,wall:1,solid:[[0,1,2,.95]]},
    {id:"matdesk",name:"教材桌",cost:800,w:2,h:2,seat:[1,1.2],face:0,wall:1,solid:[[0,0,2,1]]},
    {id:"recdsk",name:"錄製台",cost:950,w:2,h:2,seat:[1,1.2],face:0,wall:1,solid:[[0,0,2,1]]},
    {id:"edboard",name:"公布欄",cost:300,w:2,h:1,pt:.4,wall:1},
    {id:"edaward",name:"榜單牆",cost:500,w:2,h:1,pt:.6,wall:1},
    {id:"cubby",name:"學生置物櫃",cost:420,w:2,h:1,wall:1},
    {id:"edtoy",name:"教具櫃",cost:560,w:1,h:1,wall:1},
    {id:"edpiano",name:"鋼琴",cost:3800,w:2,h:1,pt:.8},
    {id:"edsign",name:"學院招牌",cost:900,w:2,h:1,out:1,yard:1,solid:[[.1,.4,1.8,.5]]}
  ],
  goods:[{id:"cls",name:"實體班",d:"坐在教室裡上課，看座位和老師"},{id:"onl",name:"線上課",d:"錄好的課，賣給來不了的人"},{id:"corp",name:"企業包班",d:"整班包給一家公司，不怕招不滿"}],
  contracts:[
    {id:"ed2_mat",name:"教材設計",need:{mat:.6,fld:.4},sizes:[0,1],lv:1,want:{mat:"write",fld:"teach"}},
    {id:"ed2_corp",name:"企業內訓",need:{fld:.7,sup:.3},sizes:[0,1],lv:1,want:{fld:"teach",sup:"adv"}},
    {id:"ed2_old",name:"銀髮族手機班",need:{fld:.6,sup:.4},sizes:[0],lv:1,soc:1,want:{fld:"care",sup:"comm"}},
    {id:"ed2_camp",name:"兒童創作營",need:{fld:.6,sup:.4},sizes:[1],lv:1,want:{fld:"teach",sup:"sell"}},
    {id:"ed2_exam",name:"檢定衝刺班",need:{fld:.8,adm:.2},sizes:[0,1],lv:2,want:{fld:"exam",adm:"sched"}},
    {id:"ed2_online",name:"線上課程製作",need:{mat:.7,fld:.3},sizes:[1,2],lv:2,want:{mat:"vid",fld:"teach"}},
    {id:"ed2_school",name:"學校社團課",need:{fld:.7,sup:.3},sizes:[1,2],lv:2,soc:2,want:{fld:"teach",sup:"plan"}},
    {id:"ed2_gov",name:"職訓計畫",need:{fld:.7,sup:.3},sizes:[2,3],lv:3,ind:"gov",want:{fld:"teach",sup:"comm"}},
    {id:"ed2_chain",name:"分校師資培訓",need:{fld:.6,adm:.4},sizes:[3],lv:4,want:{fld:"curri",adm:"rec"}}
  ],
  products:[],
  licenses:[
    {id:"reg",name:"短期補習班立案",cost:0,days:0,auto:1,gives:"可以開班招生"},
    {id:"fire",name:"消防安檢申報",cost:4000,days:10,gives:"稽查比較容易過，家長更安心",need:function(){return indN("clsroom")>=2?"":"先蓋到 2 間教室";}},
    {id:"iso",name:"ISO 21001 教育品質認證",cost:10000,days:21,gives:"口碑慢慢漲，企業包班更願意找你",need:function(){return staffOf("headt").length||staffOf("princ").length?"":"先有主任教師或校長";}}
  ],
  happen:[
    ["edu","學生把課本忘在教室","他媽媽打電話來，說那是他這學期第三次了。",[["請助教幫他送到櫃台","口碑 +",{q:{w:2}}],["放在公布欄下面","士氣 +",{mor:1}]]],
    ["edu","家長問：保證考上嗎","櫃台前站了三位家長，都在等你回答。",[["老實說：我們陪他努力","口碑 +，社會形象 +",{q:{w:2},soc:2}],["說：歷屆通過率很高","口碑 +",{q:{w:1}}]]],
    ["edu","畢業生回來看老師","他帶了自己開的店的產品，說是謝謝老師當年沒放棄他。",[["請他跟學弟妹分享","口碑 +，知名度 +",{q:{w:3},bra:2}],["留他吃午餐","士氣 +",{mor:3}]]],
    ["edu","教室的冷氣壞了","三十位學生一起看著你，汗在流。",[["馬上叫人來修","花錢，口碑 +",{m:-.7,q:{w:2}}],["開窗戶，發扇子","口碑 −",{q:{w:-2}}]]],
    ["edu","有人在網路上寫負評","說櫃台態度不好，已經有兩百個讚了。",[["親自回覆，請他來談","口碑 +",{q:{w:2}}],["不理他","口碑 −",{q:{w:-3}}]]],
    ["edu","學生考上第一志願","榜單還沒貼，家長已經帶著水果來了。",[["把榜單貼在櫃台旁邊","知名度 +，口碑 +",{bra:3,q:{w:3}}],["低調一點","社會形象 +",{soc:2}]]]
  ],
  events:[{id:"raise"},{id:"poach"},{id:"angel"},{id:"seriesA"},{id:"press"},{id:"typhoon"},{id:"trip"},{id:"flu"},{id:"party"},{id:"holiday"},{id:"power"},{id:"cityfest"},{id:"conflict"},{id:"safety"}],
  kpis:[
    {id:"stu",name:"在學學員",f:" 位",tip:"現在所有班級的學生加起來。",get:function(){var L=v2L("edu");return L&&L.open?L.cls.reduce(function(a,c){return a+c.st;},0):null;}},
    {id:"clsn",name:"班級數",f:" 班",tip:"同時開幾班。事業升級才能開更多班。",get:function(){var L=v2L("edu");return L&&L.open?L.cls.length:null;}},
    {id:"w",name:"口碑",f:" 分",lv:[45,70],tip:"口碑好，靠口碑招生就招得到人，續報也多。",get:function(){var L=v2L("edu");return L&&L.open?L.w:null;}},
    {id:"q",name:"平均班級品質",f:" 分",lv:[50,70],tip:"看老師能力、班級大小和教材新不新。",get:function(){var L=v2L("edu");if(!L||!L.open)return null;var l=L.cls.filter(function(c){return c.qn>0;});return l.length?l.reduce(function(a,c){return a+c.qs/c.qn;},0)/l.length:null;}},
    {id:"grad",name:"累計畢業生",f:" 位",tip:"從這裡畢業的學生總數。",get:function(){var L=v2L("edu");return L?L.grad:null;}},
    {id:"seat",name:"座位使用率",f:"pct",lv:[1.05,.85],tip:"學生和課桌椅的比例。超過 100% 代表坐不下，要多擺課桌椅或蓋教室。",get:function(){var L=v2L("edu");if(!L||!L.open)return null;var cap=Math.max(20,indItem("clsdesk")*3),st=L.cls.reduce(function(a,c){return a+c.st;},0);return st/cap;}},
    {id:"ratio",name:"師生比",f:" 位/師",lv:[25,15],tip:"一位教師和助教要顧幾位學生。越低，品質越好。",get:function(){var L=v2L("edu");if(!L||!L.open)return null;var t=staffOf("tchr").length+staffOf("headt").length+staffOf("tutor").length,st=L.cls.reduce(function(a,c){return a+c.st;},0);return t?st/t:null;}},
    {id:"back",name:"退費率",f:"pct",lv:[.1,.04],tip:"學費退回去的比例。品質差、招太多人，退費就高。",get:function(){var L=v2L("edu");if(!L||!L.open||!L.cls.length)return null;return L.cls.reduce(function(a,c){return a+eduBackP(L,c);},0)/L.cls.length;}},
    {id:"re",name:"續報意願",f:" 位",tip:"快畢業的班裡，願意續報下一期的學生。",get:function(){var L=v2L("edu");return L&&L.open?Object.keys(L.re).reduce(function(a,k){return a+(L.re[k]||0);},0):null;}},
    {id:"fee",name:"每位學員學費",f:"money",tip:"一位學生一期（八週）大約付多少。",get:function(){var L=v2L("edu");return L&&L.open?eduFee():null;}}
  ],
  milestones:{
    steps:[
      {name:"補習班",goal:"第一屆畢業",open:"信心，還有一筆獎金",test:function(){return !!G.biz.goal.edu;}},
      {name:"學苑",goal:"口碑達到 70 分",open:"靠口碑就招得到學生",test:function(){var L=v2L("edu");return !!L&&L.w>=70;}},
      {name:"學院",goal:"累計 100 位畢業生",open:"畢業生會回來應徵和介紹",test:function(){var L=v2L("edu");return !!L&&L.grad>=100;}},
      {name:"企業大學",goal:"開滿 8 期班",open:"企業包班找上門",test:function(){var L=v2L("edu");return !!L&&L.term>=8;}},
      {name:"半個產業的老師",goal:"事業升到 5 級",open:"專精",test:function(){var L=bizL("edu");return !!L&&L.lv>=5;}}
    ],
    quarter:[
      {id:"ed_stu",make:function(st){var L=v2L("edu"),n=(L?L.cls.reduce(function(a,c){return a+c.st;},0):15)+10+st*5;return {t:"在學學員達到 "+n+" 位",n:n,cash:3000+st*6000};},get:function(){var L=v2L("edu");return L?L.cls.reduce(function(a,c){return a+c.st;},0):0;}},
      {id:"ed_w",make:function(st){return {t:"口碑達到 "+(65+st*3)+" 分",n:65+st*3,cash:3000+st*5000};},get:function(){var L=v2L("edu");return L?Math.round(L.w):0;}},
      {id:"ed_grad",make:function(st){var L=v2L("edu"),n=(L?L.grad:0)+20;return {t:"累計畢業生達到 "+n+" 位",n:n,cash:4000+st*7000};},get:function(){var L=v2L("edu");return L?L.grad:0;}},
      {id:"morale"},{id:"income"},{id:"staff"}
    ]
  },
  tutorial:{
    build:[{r:"clsroom",t:"蓋教室",d:"放講台桌和課桌椅。課桌椅越多，坐得下的學生越多。"},{r:"frontd",t:"蓋櫃台與家長等候區",d:"家長在這裡問課程，課程顧問在這裡工作。"}],
    tips:[
      {id:"ed_seat",t:"座位快坐不下了",x:"學生比課桌椅能坐的還多。多擺課桌椅、蓋自習室或第二間教室。",when:function(){var L=v2L("edu");return !!L&&L.open&&L.cls.reduce(function(a,c){return a+c.st;},0)>Math.max(20,indItem("clsdesk")*3);}},
      {id:"ed_mat",t:"教材過時了",x:"這一科的教材跟不上時代，品質會掉。到「教學研發」更新教材。",when:function(){var L=v2L("edu");return !!L&&L.open&&Object.keys(ESUB).some(function(s){return eduStale(L,s);});}},
      {id:"ed_two",t:"可以開第二班了",x:"口碑不錯、座位也夠。到「課程」選一科熱門的開新班。",when:function(){var L=v2L("edu");return !!L&&L.open&&L.w>=62&&L.cls.length<2&&G.money>8000;}},
      {id:"land"},{id:"cash"},{id:"seat"},{id:"mgr"}
    ],
    guide:{flow:["蓋教室和櫃台，按「開張」","選科目開班，決定怎麼招生","上課八週，看品質和退費","畢業生續報、介紹朋友，再開更多班"],
      l:[["開班","先招生兩週，再上課八週。班級越大賺越多，品質越差"],["座位","課桌椅決定坐得下多少人。坐不下，招生會被擋下來"],["品質","老師能力、班級大小、教材新舊和人手都影響品質"],["招生","靠口碑免費、網路廣告花錢、免費試聽老師累但退費少"],["教材","時代變了教材會過時，更新一次就好",1],["企業包班","口碑和信任夠了，公司會整班包下來",2]],
      tip:["小班品質好但賺得少，大班相反。","畢業生會回來應徵當老師。","寒暑假想上課的人比較多。"]}
  }
};
