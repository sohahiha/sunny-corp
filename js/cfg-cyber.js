"use strict";
/* ================= 行業設定檔：資安應變 ================= 格式見 cfg-core.js 和 cfg-food.js
   核心機制沿用 BZ.cyber（月費客戶、待命、救援，sys-arts.js），IN2.cyber 在 sys-ind2-c.js。
   專屬職位的 out 對齊舊機制：soc／ir／pent 產出 tech（待命與覆蓋看它），csm／trn 產出 sup。 */
CFG.cyber={
  info:{name:"資安應變",ic:"shield",tone:"#d3d8e6",d:"平安的時候大家覺得你沒用；出事的時候，全世界只有你。",start:"一間小型 SOC：監控室、戰情室和值班休息室，已經有兩位付月費的客戶",goal:"第一次出事時準時救援",hard:0},
  start:{log:"先把 SOC 監控室和戰情室蓋好，再開張吧",need:["soc","ir"],first:"cy2_check",team:["soc","ir","csm"],skill:[47,44,42],land:[],
    shop:{cash:24000,d:"接手一間小型 SOC，盯著監控牆，客戶出事時第一時間衝過去。",flow:"店已經能營業。先看兩位客戶的安全分數，再決定幾個人待命",start:"一間能營業的小型 SOC：監控室、客戶戰情室、值班休息室",log:"前一位老闆把鑰匙交給你，監控牆還亮著，今晚有人值班",
      rooms:[
        {t:"socroom",at:[0,0,6,3],door:[["h",4,3]],win:[["v",0,1]],put:"socdesk:2 wallscr"},
        {t:"cyduty",at:[6,0,4,3],door:[["h",9,3]],put:"bunk"},
        {t:"warroom",at:[0,3,6,4],door:[["h",3,7]],win:[["h",1,7],["h",5,7]],put:"wardesk meet"}],
      items:[["cysign",8,6]],
      take:[
        {t:"看看監控牆",x:"到「資安服務」看兩位客戶的安全分數和滿意度。分數越低的越容易出事，監控牆和補漏洞的時間分配在那裡調。",go:"prod",keep:"看過了"},
        {t:"決定幾個人待命",x:"待命的人不能做別的事，但出事時靠他們。一位待命大約顧 5 位客戶，人太少客戶會不續約。",go:"prod",keep:"就這樣待命",now:function(L){return [L.on,L.wk];}},
        {t:"接第一件健檢案",x:"時間開始走了。到「委託與救援」接一件網站健檢，做得好客戶會簽月費合約。",run:1,go:"proj:offer",ok:function(L){return G.stats.contracts>0||G.projects.length>0;}},
        {t:"等第一次告警",x:"客戶出事時會跳出救援步驟，每一步選快或選穩。救回來，名聲和月費都會漲。",go:"prod",keep:"知道了"}]}},
  roles:[
    {id:"soc",layer:"core",w:2.4,pay:1,wear:"headset",hue:"blue",skills:{mon:"監控",tri:"分級",log:"日誌分析",esc:"通報"},name:"SOC 分析師",short:"SOC",color:"#6d78a8",out:"tech",outName:"監控",ic:"shield",desc:"盯著監控牆看告警。待命的人就是他們，人手夠才顧得住客戶"},
    {id:"ir",layer:"core",w:1.6,pay:1.2,wear:"vest",hue:"red",skills:{resp:"應變",rec:"復原",foren:"鑑識",comm:"溝通"},name:"應變工程師",short:"應變",color:"#c9584e",out:"tech",outName:"監控",ic:"target",desc:"出事時衝第一線。能力越高，救援越穩、復原越快"},
    {id:"pent",layer:"core",w:1,pay:1.25,wear:"cap",hue:"purple",skills:{pen:"滲透",vuln:"漏洞",red:"紅隊",rep:"報告"},name:"滲透測試師",short:"滲透",color:"#8d6fc0",out:"tech",outName:"監控",ic:"search",desc:"假裝駭客攻擊客戶的系統，找出破口。滲透測試案靠他",when:"蓋好紅隊演練場",when2:function(){return roomsOf("redroom").length>0;}},
    {id:"csm",layer:"core",w:1.4,pay:.95,wear:"clip",hue:"leaf",skills:{succ:"客戶成功",comm:"溝通",renew:"續約",rep:"報告"},name:"客戶成功經理",short:"客戶",color:"#7fae4e",out:"sup",outName:"服務",ic:"people",desc:"陪客戶看報告、談續約。客戶比較不會跑，也比較願意簽約"},
    {id:"aud",layer:"support",w:1,pay:1.15,wear:"clip",hue:"grey",skills:{audit:"稽核",iso:"ISO",pol:"制度",evid:"證據"},name:"資安稽核師",short:"稽核",color:"#8f8478",out:"aud",outName:"稽核",ic:"scroll",desc:"幫客戶過 ISO 27001 和各種稽查，檢查時也比較容易過",when:"蓋好鑑識實驗室",cov:function(){return 40;},when2:function(){return roomsOf("forlab").length>0;}},
    {id:"thi",layer:"support",w:.9,pay:1.1,wear:"headset",hue:"purple",skills:{intel:"情資",dark:"暗網",trend:"趨勢",rep:"報告"},name:"威脅情資分析師",short:"情資",color:"#9a6fb0",out:"thi",outName:"情資",ic:"news",desc:"先知道駭客在打什麼，客戶的安全分數慢慢往上爬",when:"蓋好威脅情資中心",cov:function(){return 40;},when2:function(){return roomsOf("thiroom").length>0;}},
    {id:"trn",layer:"support",w:1,pay:.9,wear:"vest",hue:"gold",skills:{teach:"教學",comm:"溝通",sim:"模擬演練",rep:"報告"},name:"資安講師",short:"講師",color:"#d9a840",out:"sup",outName:"服務",ic:"book",desc:"教客戶員工不要點釣魚信。課程案和客戶滿意度靠他",when:"蓋好教育訓練教室",cov:function(){return 40;},when2:function(){return roomsOf("trainr").length>0;}},
    {id:"ciso",layer:"mgmt",w:.5,pay:1.8,wear:"suit",hue:"blue",skills:{lead:"帶人",risk:"風險",reg:"法規",talk:"對外"},name:"資安長",short:"資安長",color:"#4b5a8a",out:"cmg",outName:"管理",ic:"crown",desc:"排班、定制度、跟大客戶談。待命的人比較不會累垮",when:"事業 3 級",cov:function(){return 45;},when2:function(){var L=bizL("cyber");return !!L&&L.lv>=3;}},
    {id:"sal",layer:"support"},{id:"mkt",layer:"support"},{id:"hrs",layer:"support"},{id:"law",layer:"support"},{id:"fin",layer:"support"}
  ],
  rooms:[
    {id:"socroom",layer:"core",size:[15,3,5],good:44,need:"socdesk:2 wallscr",plus:"socdesk*4 wallscr*2 srv*2 whiteb*1 d_plant",dim:[6,3],
      name:"SOC 監控室",office:true,roles:["soc","ir","ciso","sal","mkt"],bonus:.15,cost:3000,up:200,stage:0,tone:"#c9cddd",ic:"shield",desc:"監控牆和值班座位。沒有監控室就不能營業，牆越多客戶越安心"},
    {id:"warroom",layer:"core",size:[12,3,4],good:36,need:"wardesk meet",plus:"wardesk*2 meet*2 whiteb*2 proj*1 sofa*1 d_plant",dim:[5,3],
      name:"客戶戰情室",office:true,roles:["csm","trn","ciso","sal","mkt"],bonus:.15,cost:2200,up:150,stage:0,tone:"#dfe4f0",ic:"meeting",desc:"跟客戶開會、報告和演練的地方。客戶成功經理在這裡工作"},
    {id:"forlab",layer:"support",size:[12,3,4],good:36,need:"fordesk evid",plus:"fordesk*2 evid*2 srv*2 cabinet shelf",dim:[4,3],
      name:"鑑識實驗室",office:true,roles:["aud","ir"],bonus:.15,cost:6000,up:300,stage:0,tone:"#d8e6df",ic:"flask",desc:"分析被入侵的硬碟和證據。稽核師在這裡工作，客戶安全分數 +"},
    {id:"trainr",layer:"front",size:[15,3,5],good:44,need:"trndesk cyseat:4",plus:"cyseat*8 trndesk*1 whiteb*2 proj*1",dim:[5,3],
      name:"教育訓練教室",office:true,roles:["trn","csm"],bonus:.15,cost:4000,up:200,stage:0,tone:"#f7e6c8",ic:"book",desc:"教客戶員工防詐和密碼管理。講師在這裡上課"},
    {id:"cyduty",layer:"support",size:[9,3,3],good:28,need:"bunk",plus:"bunk*3 sofa*1 cooler*1 coffee*1",dim:[3,3],
      name:"值班休息室",cost:1800,up:100,stage:0,tone:"#e6dcf0",ic:"home",desc:"夜班的人輪流睡一下。待命的人比較不會累垮"},
    {id:"redroom",layer:"support",size:[15,3,5],good:44,need:"reddesk:2",plus:"reddesk*4 srv*2 screens*1 whiteb*1",dim:[5,3],
      name:"紅隊演練場",office:true,roles:["pent"],bonus:.2,cost:9000,up:420,stage:1,tone:"#f3d9d9",ic:"target",desc:"滲透測試師假裝駭客的地方。演練越真，報告越有說服力"},
    {id:"thiroom",layer:"support",size:[15,3,5],good:44,need:"thidesk:2 mapwall",plus:"thidesk*4 mapwall*2 screens*1 shelf",dim:[5,3],
      name:"威脅情資中心",office:true,roles:["thi","aud"],bonus:.2,cost:12000,up:520,stage:1,tone:"#ddd3f0",ic:"news",desc:"盯著全世界的攻擊趨勢。情資分析師在這裡工作"},
    {id:"srvroom",layer:"support",size:[12,3,4],good:36,need:"srv:3 ac",plus:"srv*8 ac*2 ups*3 screens*1",dim:[4,3],
      name:"備援機房",cost:15000,up:650,stage:1,tone:"#d4d9e2",ic:"server",desc:"客戶的備份放在這裡。出事時復原更快，客戶更安心"},
    {id:"open",layer:"support"},{id:"boss",layer:"front"},{id:"meeting",layer:"support"},{id:"sales",layer:"support"},{id:"mkt",layer:"support"},{id:"pantry",layer:"support"},{id:"lounge",layer:"support"},{id:"hr",layer:"support"},{id:"finroom",layer:"support"},{id:"legal",layer:"support"},{id:"seccenter",layer:"support"},{id:"gym",layer:"support"},{id:"garden",layer:"front"}
  ],
  furniture:[
    {id:"socdesk",name:"監控座位",cost:900,w:2,h:2,seat:[1,1.2],face:0,wall:1,solid:[[0,0,2,1]]},
    {id:"wallscr",name:"監控牆",cost:3200,w:3,h:1,pt:.8,wall:1},
    {id:"wardesk",name:"戰情桌",cost:800,w:2,h:2,seat:[1,1.2],face:0,wall:1,solid:[[0,0,2,1]]},
    {id:"fordesk",name:"鑑識工作台",cost:1100,w:2,h:2,seat:[1,1.5],face:0,stand:1,wall:1,solid:[[0,0,2,1]]},
    {id:"evid",name:"證物櫃",cost:700,w:1,h:1,wall:1},
    {id:"reddesk",name:"演練座位",cost:1000,w:2,h:2,seat:[1,1.2],face:0,wall:1,solid:[[0,0,2,1]]},
    {id:"thidesk",name:"情資座位",cost:950,w:2,h:2,seat:[1,1.2],face:0,wall:1,solid:[[0,0,2,1]]},
    {id:"mapwall",name:"威脅地圖牆",cost:2400,w:3,h:1,pt:.6,wall:1},
    {id:"trndesk",name:"講師台",cost:650,w:2,h:2,seat:[1,1.5],face:2,stand:1,wall:1,solid:[[0,0,2,1]]},
    {id:"cyseat",name:"學員座位",cost:260,w:1,h:1,sit:[[.5,.6,0]],solid:[[.15,.1,.7,.6]]},
    {id:"bunk",name:"值班床",cost:550,w:1,h:2,wall:1},
    {id:"cysign",name:"資安招牌",cost:900,w:2,h:1,out:1,yard:1,solid:[[.1,.4,1.8,.5]]}
  ],
  goods:[{id:"mon",name:"監控月費",d:"每個月盯著客戶的系統，平安的時候最容易被嫌貴"},{id:"resp",name:"應變待命",d:"出事時有人衝過去，合約等級決定多快"},{id:"train",name:"教育訓練",d:"教員工不要點釣魚信，CP 值最高的防禦"}],
  contracts:[
    {id:"cy2_check",name:"網站健檢",need:{tech:.8,sup:.2},sizes:[0,1],lv:1,sign:.4,want:{tech:"mon",sup:"comm"}},
    {id:"cy2_class",name:"防詐騙課程",need:{sup:.8,tech:.2},sizes:[0,1],lv:1,sign:.25,want:{sup:"teach",tech:"mon"}},
    {id:"cy2_phish",name:"釣魚演練",need:{tech:.6,sup:.4},sizes:[0,1],lv:1,sign:.3,want:{tech:"tri",sup:"sim"}},
    {id:"cy2_save",name:"資料救援",need:{tech:.9,sup:.1},sizes:[0,1],lv:2,sign:.35,want:{tech:"rec",sup:"comm"}},
    {id:"cy2_pen",name:"滲透測試",need:{tech:1},sizes:[1,2],lv:2,sign:.45,want:{tech:"pen"}},
    {id:"cy2_iso",name:"ISO 27001 輔導",need:{aud:.6,tech:.4},sizes:[1,2],lv:2,sign:.3,want:{aud:"iso",tech:"log"}},
    {id:"cy2_soc",name:"SOC 代管導入",need:{tech:.7,aud:.3},sizes:[2,3],lv:3,sign:.5,want:{tech:"mon",aud:"audit"}},
    {id:"cy2_key",name:"關鍵設施防護",need:{tech:.9,sup:.1},sizes:[2,3],lv:3,ind:"gov",sign:.5,want:{tech:"resp",sup:"succ"}},
    {id:"cy2_nat",name:"國家級資安演習",need:{tech:.7,aud:.3},sizes:[4],lv:5,ind:"gov",want:{tech:"resp",aud:"pol"}}
  ],
  products:[],
  licenses:[
    {id:"reg",name:"資安服務登記",cost:0,days:0,auto:1,gives:"可以簽月費監控合約"},
    {id:"iso",name:"ISO/IEC 27001 認證",cost:12000,days:21,gives:"客戶更信任，月費多收 5%，稽查比較容易過",need:function(){return staffOf("aud").length?"":"先找一位資安稽核師（蓋鑑識實驗室）";}},
    {id:"gov",name:"資安服務機構能量登錄",cost:20000,days:28,gives:"可以接政府和關鍵設施的案子，客戶安全分數 +",need:function(){return !indLic("iso")?"先拿到 ISO/IEC 27001 認證":!roomsOf("forlab").length?"先蓋鑑識實驗室":"";}}
  ],
  happen:[
    ["cyber","客戶的密碼是 1234","健檢報告第一頁就寫著它，客戶老闆的臉綠了。",[["陪他全部換掉，再上課","評價 +，安全分數 +",{q:{sat:3,sc:3}}],["寫進報告寄過去","安全分數 +",{q:{sc:2}}]]],
    ["cyber","半夜三點的告警","監控牆跳出紅點。值班的人揉揉眼睛，是客戶的備份在跑。",[["打電話跟客戶確認","士氣 −，評價 +",{mor:-2,q:{sat:2}}],["記錄下來，早上再說","士氣 +",{mor:2}]]],
    ["cyber","有人在論壇賣客戶名單","情資分析師截圖傳來，賣家說是你們客戶的。",[["立刻通知客戶，全面檢查","花錢，安全分數 +",{m:-.8,q:{sc:4}}],["先查清楚是不是真的","評價 −",{q:{sat:-2}}]]],
    ["cyber","客戶問：平安為什麼還要付錢","他說這半年什麼事都沒有，是不是不用買了。",[["拿出擋下的攻擊紀錄","評價 +",{q:{sat:4}}],["給他打折","花錢，評價 +",{m:-.6,q:{sat:2}}]]],
    ["cyber","白帽駭客寄來漏洞報告","他說你們自己的網站有個小破口，還附上修法。",[["修好，寄獎金和感謝信","花錢，名聲 +",{m:-.5,rep:2}],["默默修好","安全分數 +",{q:{sc:2}}]]],
    ["cyber","演練時把客戶網站弄掛了","滲透測試太認真，客戶首頁變成一隻貓。",[["立刻復原，親自道歉","評價 −，士氣 +",{q:{sat:-3},mor:2}],["說這是演練的一部分","評價 −−",{q:{sat:-5},rep:-1}]]]
  ],
  events:[{id:"raise"},{id:"poach"},{id:"angel"},{id:"seriesA"},{id:"press"},{id:"typhoon"},{id:"trip"},{id:"flu"},{id:"party"},{id:"holiday"},{id:"power"},{id:"cityfest"},{id:"conflict"},{id:"safety"}],
  kpis:[
    {id:"cln",name:"月費客戶",f:" 家",tip:"簽了月費合約的客戶。待命的人顧得住，才留得住。",get:function(){var L=v2L("cyber");return L&&L.open?L.cl.length:null;}},
    {id:"fee",name:"月費收入",f:"money",tip:"所有客戶一個月的月費加起來。",get:function(){var L=v2L("cyber");return L&&L.open?L.cl.reduce(function(a,c){return a+c.f;},0):null;}},
    {id:"sc",name:"平均安全分數",f:" 分",lv:[45,65],tip:"客戶系統有多安全。補漏洞和教客戶的時間花得多，分數就高。",get:function(){var L=v2L("cyber");return L&&L.open&&L.cl.length?L.cl.reduce(function(a,c){return a+c.sc;},0)/L.cl.length:null;}},
    {id:"sat",name:"客戶滿意度",f:" 分",lv:[50,70],tip:"低於 38 的客戶可能會不續約。",get:function(){var L=v2L("cyber");return L&&L.open&&L.cl.length?L.cl.reduce(function(a,c){return a+c.s;},0)/L.cl.length:null;}},
    {id:"risk",name:"高風險客戶",f:" 家",lv:[3,0],tip:"安全分數低於 40 的客戶，最容易出事。",get:function(){var L=v2L("cyber");return L&&L.open?L.cl.filter(function(c){return c.sc<40;}).length:null;}},
    {id:"resr",name:"救援成功率",f:"pct",lv:[.5,.8],tip:"出事之後救回來的比例。",get:function(){var L=v2L("cyber");return L&&(L.res+L.miss)>0?L.res/(L.res+L.miss):null;}},
    {id:"mttr",name:"平均應變時限",f:" 小時",tip:"出事後要在幾小時內處理完。待命人手和監控時間會影響它。",get:function(){var L=v2L("cyber");return L&&L.open?cyTime(L):null;}},
    {id:"cover",name:"待命覆蓋",f:"pct",lv:[.6,1],tip:"待命的人顧得住幾成客戶。超過 100% 是顧得住，低於 60% 客戶會跑。",get:function(){var L=v2L("cyber");return L&&L.open&&L.cl.length?cyCan(L)/L.cl.length:null;}},
    {id:"per",name:"每位客戶月費",f:"money",tip:"平均一位客戶一個月付多少。合約等級越高，收得越多。",get:function(){var L=v2L("cyber");return L&&L.open&&L.cl.length?L.cl.reduce(function(a,c){return a+c.f;},0)/L.cl.length:null;}},
    {id:"renew",name:"續約風險",f:"pct",lv:[.3,.1],tip:"滿意度低於 55 的客戶比例，這些人下次可能不續約。",get:function(){var L=v2L("cyber");return L&&L.open&&L.cl.length?L.cl.filter(function(c){return c.s<55;}).length/L.cl.length:null;}}
  ],
  milestones:{
    steps:[
      {name:"值班小隊",goal:"第一次出事時準時救援",open:"信心，還有一筆獎金",test:function(){return !!G.biz.goal.cyber;}},
      {name:"應變中心",goal:"月費客戶達到 6 家",open:"紅隊演練場、威脅情資中心",test:function(){var L=v2L("cyber");return !!L&&L.cl.length>=6;}},
      {name:"防護公司",goal:"拿到 ISO/IEC 27001 認證",open:"月費 +5%，大客戶更信任",test:function(){return indLic("iso");}},
      {name:"國家隊",goal:"月費客戶達到 18 家",open:"關鍵設施的案子",test:function(){var L=v2L("cyber");return !!L&&L.cl.length>=18;}},
      {name:"看不見的盾牌",goal:"事業升到 5 級",open:"專精",test:function(){var L=bizL("cyber");return !!L&&L.lv>=5;}}
    ],
    quarter:[
      {id:"cy_cl",make:function(st){var L=v2L("cyber"),n=(L?L.cl.length:2)+2+st;return {t:"月費客戶達到 "+n+" 家",n:n,cash:3000+st*6000};},get:function(){var L=v2L("cyber");return L?L.cl.length:0;}},
      {id:"cy_sc",make:function(st){return {t:"客戶平均安全分數達到 "+(60+st*3)+" 分",n:60+st*3,cash:3000+st*5000};},get:function(){var L=v2L("cyber");return L&&L.cl.length?Math.round(L.cl.reduce(function(a,c){return a+c.sc;},0)/L.cl.length):0;}},
      {id:"cy_res",make:function(st){var L=v2L("cyber"),n=(L?L.res:0)+2;return {t:"成功救援累計 "+n+" 次",n:n,cash:4000+st*7000};},get:function(){var L=v2L("cyber");return L?L.res:0;}},
      {id:"morale"},{id:"income"},{id:"staff"}
    ]
  },
  tutorial:{
    build:[{r:"socroom",t:"蓋 SOC 監控室",d:"放監控座位和監控牆。值班的人坐在這裡看告警。"},{r:"warroom",t:"蓋客戶戰情室",d:"跟客戶開會和報告的地方，客戶成功經理在這裡工作。"}],
    tips:[
      {id:"cy_on",t:"待命的人夠嗎",x:"一位待命大約顧 5 位客戶。客戶變多，就要多派人待命，或先把監控時間拉高。",when:function(){var L=v2L("cyber");return !!L&&L.open&&L.cl.length>cyCan(L);}},
      {id:"cy_sc",t:"安全分數太低的客戶",x:"分數低於 40 的客戶最容易出事。到「資安服務」幫他更新，或把補漏洞的時間拉高。",when:function(){var L=v2L("cyber");return !!L&&L.open&&L.cl.some(function(c){return c.sc<40;});}},
      {id:"cy_iso",t:"準備拿 ISO 認證",x:"蓋鑑識實驗室、找一位稽核師，就能申請 ISO/IEC 27001，月費會多收 5%。",when:function(){var L=v2L("cyber");return !!L&&L.open&&L.cl.length>=5&&!indLic("iso");}},
      {id:"land"},{id:"cash"},{id:"seat"},{id:"mgr"}
    ],
    guide:{flow:["蓋 SOC 監控室和戰情室，按「開張」","決定幾個人待命、時間怎麼分（監控／補漏洞／教客戶）","接健檢和課程案，做得好客戶簽月費","出事時救援，救回來名聲和月費都漲"],
      l:[["待命","待命的人不能做案子。一位大約顧 5 位客戶，顧不住客戶會不續約"],["時間分配","監控讓救援時間變長，補漏洞讓安全分數漲，教客戶讓滿意度漲"],["安全分數","分數越低越容易出事。幫客戶更新、補漏洞、情資中心都能拉高"],["合約等級","上班時間、全天候、緊急優先。等級越高月費越多，沒救回來賠得也越多"],["認證","ISO/IEC 27001 讓月費 +5%；能量登錄可以接政府案",2],["演練","一年一次演練，成功之後下一次救援更有把握"]],
      tip:["平安的時候客戶最容易嫌貴，記得拿擋下的紀錄給他看。","值班休息室可以讓待命的人不要累垮。","滲透測試案做得好，客戶最容易簽月費。"]}
  }
};
