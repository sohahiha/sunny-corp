"use strict";
/* ================= 軟體設計部門樹：資料（五大系、16 中域部門） =================
   載入順序：cfg-soft.js 之後、data.js 之前。這裡只把部門職位、部門空間、
   部門家具、部門案子與指標併進 CFG.soft，後面的 data.js／data2.js／
   data-furn.js 會照一般流程裝進遊戲表（ROLES／ROOMS／BD.ITEMS／CONTRACT_TYPES）。
   規則在 sys-soft-dept.js，畫面在 ui-soft-dept.js，家具像素在 pixel-soft-dept.js。
   分階段解鎖（lv 對應公司階級 G.stage：1 小工作室 stage0、2 成長期 stage1、
   3 後期 stage2）：
     1 小工作室：API 介面設計、UI/UX 設計、程式碼結構與品質（開局自動開設）
     2 成長期：架構風格、DDD、物件導向模組化、設計模式、人機互動狀態、
       狀態管理資料流、可測試性、安全設計、效能設計
     3 後期：分散式系統、資料儲存、非功能性需求、維運部署友善
   每部門欄位：id、sys 五大系、name、lv、room 專屬空間、alt 替代空間、
   role 主力職位（算人數與量能）、tags 小項（清單內容／技能／案型）、
   rev 收入特性、cost 正式開設成本、dem 每月案量需求基數、cap 每位主力每月量能、
   fee 每案平均收入、fx 與既有軟體機制的整合加成說明。
   狀態（sys-soft-dept）：未解鎖 → 可開設（階級到了）→ 試營運（蓋好空間＋
   招到主力，收入半額）→ 已開設（付開設成本，收入全額＋整合加成生效）。
   舊存檔第一次讀入時，依既有空間與員工自動對應已開部門，不重複收費。 */
var SDP_SYS=["一、系統與架構設計","二、領域與模組設計","三、介面與互動設計",
  "四、程式碼層級與品質設計","五、安全、效能與維運友善設計"];
var SDP_LV=["","小工作室","成長期","後期","平台期"];
/* [id,sys,name,lv,room,alt,role,tags,rev,cost,dem,cap,fee,fx] */
var SDP_RAW=[
["arch",0,"軟體架構風格",2,"archroom","dev","swarch","單體式、微服務、事件驅動、Serverless、分層架構、六邊形架構、整潔架構","架構顧問與系統重構案",9000,10,12,120,"產品穩定與擴展 +，技術債累積 −10%，大型案價錢更好"],
["dist",0,"分散式系統設計",3,"distroom","server","disteng","服務發現與負載平衡、Kafka／RabbitMQ 訊息佇列、分散式事務 Saga、CAP／PACELC、冪等性、限流與熔斷","分散式平台建置與顧問",18000,9,10,190,"伺服器容量 +25%，產品使用者上限 +，當機風險 −"],
["datast",0,"資料與儲存設計",3,"dataroom","datalab","dbarch","正規化與反正規化、分庫分表 Sharding、讀寫分離、Redis 快取、時序與搜尋引擎、Event Sourcing 與 CQRS","資料庫架構與遷移案",17000,9,10,180,"雲端費用 −20%，產品收入 +3%，資料量再大也不卡"],
["nfr",0,"非功能性需求設計",3,"nfrroom","server","releng","高可用 HA、可擴展性、可觀測性 Logging／Metrics／Tracing、容錯與災難復原","可靠性工程與災難復原演練",16000,8,10,170,"當機與事故 −，客服工單 −15%，使用者流失 −"],
["ddd",1,"領域驅動設計 DDD",2,"dddroom","dev","dddexp","限界上下文、實體、值物件、聚合根、領域事件、倉儲模式","領域建模工作坊與顧問",10000,10,12,130,"技術債累積 −15%，專案品質 +，大型案價錢更好"],
["oop",1,"物件導向與模組化設計",2,"modroom","dev","fulleng","SOLID 原則、介面與抽象契約、高內聚低耦合、模組邊界與相依性反轉、插件擴充機制","模組化改造與插件平台案",8000,12,14,95,"開發速度 +5%，技術債累積 −8%"],
["patterns",1,"設計模式",2,"patroom","dev","beeng","建立型（工廠、單例、建造者、原型）、結構型（轉接器、裝飾者、代理、組合、門面）、行為型（策略、觀察者、命令、狀態、責任鏈）","模式導入與程式碼健檢",7000,12,14,85,"專案品質 +，維護成本 −，新人上手快"],
["api",2,"API 與服務介面設計",1,"apiroom","dev","apides","RESTful 規範、GraphQL Schema、gRPC／Protobuf、WebSocket 即時通訊、版本控管、錯誤碼與分頁規範","API 平台與介面設計案",0,16,18,70,"接案價錢 +5%，平台型產品收入 +，合作夥伴自己找上門"],
["uiux",2,"UI／UX 設計",1,"uxroom","studio","uxdes","資訊架構 IA、使用者流程、線框圖與原型、設計系統與元件庫、無障礙 WCAG、響應式 RWD","UX 改版與設計系統案",0,16,18,75,"產品評分 +，使用者留存 +，設計案價錢更好"],
["hci",2,"人機互動與狀態設計",2,"hciroom","uxlab","feeng","載入／空／錯誤狀態、樂觀更新、表單驗證與防呆、鍵盤快捷鍵、操作回饋","互動體驗優化案",8000,12,14,90,"使用者滿意度 +，客服工單 −10%，流失 −"],
["code",3,"程式碼結構與可讀性",1,"coderoom","dev","fulleng","函式職責拆分、命名規範、Early Return 與巢狀控制、防禦性程式設計、註解與文件規範","程式碼審查與技術債清理",0,18,20,60,"bug −，技術債累積 −10%，維護成本 −"],
["state",3,"狀態管理與資料流",2,"stateroom","dev","feeng","單向資料流、全域／區域狀態、不可變資料、副作用隔離","前端架構改造案",8000,12,14,90,"前端 bug −，開發速度 +4%，產品穩定 +"],
["testable",3,"可測試性與可維護性",2,"qroom","lab","qae","相依注入 DI、純函式與副作用抽離、單元測試友善結構、重構策略、技術債控管","測試導入與品質顧問",9000,12,14,95,"產品評分 +0.2，bug 與維護成本 −，更新版本更快"],
["secdesign",4,"安全設計",2,"secroom2","seccenter","seceng","最小權限、輸入驗證與輸出編碼、RBAC／ABAC 權限控管、敏感資料保護、稽核紀錄","安全審查與合規導入",11000,10,12,140,"漏洞與外洩事故 −，企業案價錢更好"],
["perf",4,"效能與資源設計",2,"perfroom","lab","perfe","演算法與複雜度控制、批次處理、懶載入、連線池、記憶體洩漏防範","效能優化與壓測案",10000,10,12,130,"雲端費用 −15%，產品收入 +2%，使用者滿意度 +"],
["oper",4,"維運與部署友善設計",3,"opsroom2","server","sre","12-Factor 設定外部化、Health Check、Graceful Shutdown、Feature Flag、向後相容遷移","SRE 顧問與部署流水線案",16000,9,10,175,"事故 −，更新版本不中斷服務，維護成本 −"]
];
var SDP_DEPT={},SDP_KEYS=[];
SDP_RAW.forEach(function(a){
  SDP_DEPT[a[0]]={id:a[0],sys:a[1],name:a[2],lv:a[3],room:a[4],alt:a[5],role:a[6],
    tags:a[7].split("、"),rev:a[8],cost:a[9],dem:a[10],cap:a[11],fee:a[12],fx:a[13]};
  SDP_KEYS.push(a[0]);
});
/* 部門專屬空間：[id,sys,name,lv,dim,station,stationName,feature,featureName,featureW,kind,cost,up,desc]
   station 是主力職位的工作台（2×2，有座位），feature 是部門招牌家具。 */
var SDP_ROOM_RAW=[
["archroom",0,"架構設計室",2,"6,4","sdarch","架構師座位","sdarchwall","架構白板牆",3,"board",16000,480,"單體還是微服務？白板上畫滿框框和箭頭，吵完才有結論"],
["distroom",0,"分散式系統實驗室",3,"6,4","sddist","分散式工程座位","sdqueue","訊息佇列與節點牆",3,"server",30000,900,"Kafka、負載平衡、熔斷器。節點一個個亮起來，像城市夜景"],
["dataroom",0,"資料架構室",3,"6,4","sddata","資料庫架構座位","sddbwall","分庫分表與快取牆",3,"server",28000,840,"正規化、Sharding、Redis 快取。資料放對地方，查詢就快"],
["nfrroom",0,"可靠性與可觀測室",3,"6,4","sdrel","可靠性工程座位","sdobswall","監控可觀測牆",3,"chart",27000,820,"Logging、Metrics、Tracing 三面牆。半夜出事，先看這裡"],
["dddroom",1,"領域建模室",2,"6,4","sdddd","領域專家座位","sdeventwall","事件風暴牆",3,"board",17000,500,"限界上下文貼滿牆，聚合根畫紅圈。業務和工程終於講同一種話"],
["modroom",1,"模組化設計室",2,"5,4","sdmod","全端工程座位","sdmodwall","模組邊界圖牆",3,"board",14000,420,"高內聚、低耦合。模組邊界畫清楚，改一個地方不怕全倒"],
["patroom",1,"設計模式圖書室",2,"5,4","sdpat","後端工程座位","sdpatwall","設計模式圖鑑牆",3,"shelf",13000,400,"工廠、策略、觀察者、責任鏈。牆上是模式，桌上是咖啡"],
["apiroom",2,"API 設計室",1,"5,4","sdapi","API 設計座位","sdapiwall","API 規格與版本牆",3,"chart",11000,340,"RESTful、GraphQL、gRPC。介面定得好，合作夥伴自己接得上"],
["uxroom",2,"UX 原型室",1,"6,4","sdux","UX 設計座位","sduxwall","原型牆與設計系統櫃",3,"board",13000,400,"線框圖、使用者流程、元件庫。先在牆上吵完，再進程式"],
["hciroom",2,"互動設計實驗室",2,"5,4","sdhci","前端工程座位","sdhcidev","裝置測試牆",3,"screen",14000,430,"載入、空狀態、錯誤狀態都要設計。手機平板桌機一字排開測"],
["coderoom",3,"程式碼審查室",1,"5,4","sdcode","審查座位","sdcodewall","程式碼品質牆",3,"screen",10000,320,"命名、拆函式、Early Return。審查不是挑毛病，是互相救命"],
["stateroom",3,"狀態管理設計室",2,"5,4","sdstate","前端架構座位","sdflowwall","資料流圖牆",3,"board",14000,430,"單向資料流畫成河，副作用關進小房間。狀態不再到處亂跑"],
["qroom",3,"品質與測試實驗室",2,"6,4","sdqa","測試工程座位","sdtestwall","自動化測試牆",3,"screen",16000,500,"單元測試、相依注入、重構護欄。紅燈變綠燈的那一刻最療癒"],
["secroom2",4,"安全設計室",2,"5,4","sdsec","安全工程座位","sdsecwall","威脅建模牆",3,"shield",18000,560,"最小權限、輸入驗證、稽核紀錄。先想駭客會怎麼進來"],
["perfroom",4,"效能實驗室",2,"6,4","sdperf","效能工程座位","sdperfwall","壓測與火焰圖牆",3,"chart",17000,520,"複雜度、懶載入、連線池。火焰圖一攤開，慢在哪裡一目了然"],
["opsroom2",4,"SRE 維運中心",3,"6,4","sdsre","SRE 座位","sdflagwall","部署與功能開關牆",3,"server",26000,800,"Health Check、Graceful Shutdown、Feature Flag。上線不再是賭博"]
];
var SDP_ROOM={},SDP_ROOM_KEYS=[];
SDP_ROOM_RAW.forEach(function(a){
  SDP_ROOM[a[0]]={id:a[0],sys:a[1],name:a[2],lv:a[3],dim:a[4].split(",").map(Number),
    station:a[5],stationName:a[6],feature:a[7],featureName:a[8],featureW:a[9],kind:a[10],
    cost:a[11],up:a[12],desc:a[13]};
  SDP_ROOM_KEYS.push(a[0]);
});
/* 部門家具：工作台（有座位）＋招牌家具 */
var SDP_FURN={},SDP_FURN_RAW=[];
SDP_ROOM_RAW.forEach(function(a){
  var r=SDP_ROOM[a[0]];
  SDP_FURN_RAW.push([r.station,r.stationName,1100,2,2,1,r.kind]);
  SDP_FURN_RAW.push([r.feature,r.featureName,2800,r.featureW,2,0,r.kind]);
});
SDP_FURN_RAW.forEach(function(a){
  SDP_FURN[a[0]]={id:a[0],name:a[1],cost:a[2],w:a[3],h:a[4],seat:a[5]||0,kind:a[6]};
});
/* 部門案子對應部門（sys-soft-dept 用來擋未試營運部門的案子、結案歸戶） */
var SDP_TPL_DEPT={sd_arch:"arch",sd_refactor:"ddd",sd_api:"api",sd_ux:"uiux",
  sd_perf:"perf",sd_secaudit:"secdesign",sd_debt:"code",sd_dist:"dist",
  sd_db:"datast",sd_sre:"oper",sd_test:"testable",sd_front:"state",
  sd_mod:"oop",sd_nfr:"nfr"};

/* ---------- 併進 CFG.soft ---------- */
(function(){
  var C=CFG.soft;
  /* 部門主力與專門職位：產出對齊既有機制（tech 技術／des 設計／pm 統籌／
     sec 防護／sup 服務），部門還沒到階級或空間沒蓋好就招不到，招募頁寫明條件。
     補齊先前缺的測試工程師、行政、技術長、產品總監。 */
  function role(id,dept,name,short,color,out,outName,ic,wear,hue,pay,w,skills,desc,core){
    var d=SDP_DEPT[dept],roomName=SDP_ROOM[d.room].name;
    C.roles.push({id:id,layer:core?"core":"support",w:w,pay:pay,wear:wear,hue:hue,
      skills:skills,name:name,short:short,color:color,out:out,outName:outName,ic:ic,
      desc:desc,support:!core,
      when:SDP_LV[d.lv]+"、蓋好"+roomName,
      when2:(function(dd){return function(){
        return typeof sdpRoleOpen==="function"&&sdpRoleOpen(dd);};})(dept),
      unlock:(function(dd){return function(){
        return typeof sdpRoleOpen==="function"&&sdpRoleOpen(dd);};})(dept)});
  }
  role("swarch","arch","軟體架構師","架構","#5a7ab0","tech","技術","code","suit","blue",1.5,.5,
    {style:"架構風格",trade:"取捨權衡",evol:"演進設計",review:"架構審查"},"單體、微服務、事件驅動、整潔架構都懂。先畫好地圖，再蓋房子",1);
  role("disteng","dist","分散式系統工程師","分散","#4a8ab8","tech","技術","server","headset","blue",1.45,.45,
    {queue:"訊息佇列",saga:"分散式事務",cap:"CAP 權衡",limit:"限流熔斷"},"Kafka、Saga、冪等性、熔斷器。系統再大也不怕一個節點倒下",1);
  role("dbarch","datast","資料庫架構師","資料庫","#6a9a8a","tech","技術","server","clip","green",1.4,.45,
    {norm:"正規化",shard:"分庫分表",cache:"快取策略",cqrs:"CQRS"},"Sharding、讀寫分離、Redis、Event Sourcing。資料放對，查詢就快",1);
  role("releng","nfr","可靠性工程師","可靠","#5f8fc0","tech","技術","shield","vest","blue",1.35,.5,
    {ha:"高可用",obs:"可觀測性",dr:"災難復原",scale:"擴展設計"},"HA、可觀測性、災難復原。半夜被告警叫醒的次數，靠他變少",1);
  role("dddexp","ddd","DDD 領域專家","領域","#8a6ab8","tech","技術","target","vest","purple",1.35,.5,
    {ctx:"限界上下文",agg:"聚合根",evt:"領域事件",repo:"倉儲模式"},"限界上下文、聚合根、領域事件。讓程式的語言跟業務一樣",1);
  role("fulleng","oop","全端工程師","全端","#7fb2d8","tech","技術","code","cap","blue",1.15,.9,
    {solid:"SOLID",mod:"模組化",front:"前端",back:"後端"},"前後端都寫，模組邊界和程式碼品質也顧。工作室的萬用鑰匙",1);
  role("beeng","patterns","後端工程師","後端","#6a8ac0","tech","技術","code","cap","grey",1.15,.9,
    {pat:"設計模式",api:"API 實作",db:"資料庫",perf:"效能"},"設計模式、API、資料庫。看不見的地方，他都顧好了",1);
  role("apides","api","API 設計師","API","#4fb2c9","tech","技術","code","clip","blue",1.2,.6,
    {rest:"RESTful",gql:"GraphQL",grpc:"gRPC",ver:"版本控管"},"RESTful、GraphQL、gRPC、版本控管。介面定得好，十年不用改",1);
  role("uxdes","uiux","UI／UX 設計師","UX","#e9a0b8","des","設計","pen","apron","pink",1.15,.7,
    {ia:"資訊架構",flow:"使用者流程",dsys:"設計系統",a11y:"無障礙"},"資訊架構、使用者流程、設計系統、無障礙。好看也要好用",1);
  role("feeng","hci","前端工程師","前端","#5fb8c9","tech","技術","code","cap","green",1.1,.9,
    {state:"狀態管理",inter:"互動設計",rwd:"響應式",perf:"前端效能"},"狀態管理、互動狀態、RWD。使用者摸到的地方，都是他的戰場",1);
  role("qae","testable","測試工程師","測試","#7cc0a2","tech","技術","search","clip","green",1.05,.7,
    {unit:"單元測試",auto:"自動化測試",di:"相依注入",refac:"重構護欄"},"單元測試、自動化、重構護欄。有他在，改程式不用拜拜",1);
  role("seceng","secdesign","安全工程師","安全","#6d78a8","sec","防護","lock","vest","grey",1.3,.5,
    {auth:"權限控管",valid:"輸入驗證",audit:"稽核紀錄",threat:"威脅建模"},"最小權限、輸入驗證、RBAC、稽核。先想駭客會怎麼進來",0);
  role("perfe","perf","效能工程師","效能","#e9964c","tech","技術","chart","cap","orange",1.3,.5,
    {algo:"演算法",lazy:"懶載入",pool:"連線池",prof:"效能分析"},"複雜度、批次、懶載入、連線池。慢在哪裡，他一眼就知道",1);
  role("sre","oper","SRE 工程師","SRE","#5a9a8a","tech","技術","server","headset","green",1.35,.5,
    {deploy:"部署流水線",health:"健康檢查",flag:"功能開關",incident:"事故應變"},"12-Factor、Health Check、Feature Flag。上線不再是賭博",1);
  role("cto","arch","技術長","技術長","#4b4a6a","tech","技術","crown","suit","purple",1.9,.3,
    {strat:"技術策略",arch:"架構決策",team:"帶工程團隊",debt:"技術債治理"},"技術策略與架構決策的最後一關。技術債和新功能，他來平衡",0);
  role("proddir","uiux","產品總監","產品總監","#ae9bd6","pm","統籌","target","suit","purple",1.7,.35,
    {road:"產品路線",user:"使用者洞察",metric:"數據決策",team:"跨部門協調"},"產品路線、使用者洞察、數據決策。做什麼、不做什麼，他說了算",0);
  role("admin","code","行政專員","行政","#a8a29a","sup","服務","scroll","clip","grey",.8,.7,
    {doc:"文件管理",meet:"會議安排",asset:"資產管理",care:"員工照顧"},"文件、會議、資產、庶務。公司運轉的潤滑油，少了他大家都卡",0);
  /* 部門空間：roles 補部門主力＋相關職位，每種職位都有地方坐 */
  var EXTRA={archroom:["swarch","cto","eng"],distroom:["disteng","sre","eng"],
    dataroom:["dbarch","data","beeng"],nfrroom:["releng","sre","seceng"],
    dddroom:["dddexp","pm","swarch"],modroom:["fulleng","beeng","eng"],
    patroom:["beeng","fulleng","eng"],apiroom:["apides","beeng","fulleng"],
    uxroom:["uxdes","des","proddir"],hciroom:["feeng","uxdes","des"],
    coderoom:["fulleng","qae","admin"],stateroom:["feeng","fulleng"],
    qroom:["qae","fulleng","beeng"],secroom2:["seceng","sec"],
    perfroom:["perfe","beeng","data"],opsroom2:["sre","releng","ops"]};
  SDP_ROOM_KEYS.forEach(function(id){
    var r=SDP_ROOM[id];
    C.rooms.push({id:id,layer:"support",size:[r.dim[0]*r.dim[1],Math.min(r.dim[0],r.dim[1]),Math.max(r.dim[0],r.dim[1])],
      good:r.dim[0]*r.dim[1]+8,need:r.station+":2 "+r.feature,plus:r.station+"*4 "+r.feature+"*2 sofa*1 d_plant",
      dim:r.dim,name:r.name,office:true,roles:EXTRA[id]||[],bonus:.15,cost:r.cost,up:r.up,
      stage:r.lv-1,
      tone:["#d5e4f5","#e6dcf0","#fce0e8","#d8f1df","#f6dcb8"][r.sys],
      ic:["server","target","pen","search","shield"][r.sys],desc:r.desc});
  });
  /* 既有空間補上部門職位座位 */
  var SEAT={dev:["swarch","disteng","dbarch","releng","dddexp","fulleng","beeng","apides","feeng","qae","perfe","sre"],
    studio:["uxdes","proddir"],pmroom:["proddir","cto"],boss:["cto","proddir","admin"],
    lab:["qae","perfe","releng"],server:["sre","disteng","releng"],
    seccenter:["seceng"],uxlab:["uxdes","feeng"],datalab:["dbarch","perfe"],
    open:["admin","fulleng","feeng"],meeting:["admin","proddir","cto"],hr:["admin"]};
  C.rooms.forEach(function(x){
    if(x.name&&SEAT[x.id]){x.roles=x.roles||[];SEAT[x.id].forEach(function(r){
      if(x.roles.indexOf(r)<0)x.roles.push(r);});}
  });
  /* 部門家具 */
  SDP_FURN_RAW.forEach(function(a){
    var f={id:a[0],cat:"tech",name:a[1],cost:a[2],w:a[3],h:a[4]};
    if(a[5]){f.seat=[a[3]/2,a[4]-.8];f.face=0;f.wall=1;f.solid=[[0,0,a[3],a[4]-1]];}
    else{f.pt=.7;f.wall=1;}
    C.furniture.push(f);
  });
  /* 部門案子：部門試營運／開設後才會出現（sys-soft-dept 擋），結案歸戶部門案量與收入 */
  [["sd_arch","架構顧問",{tech:.85,des:.15},[1,2,3],2,{tech:"style",des:"ui"},1.2],
   ["sd_refactor","系統重構與領域建模",{tech:.9,des:.1},[1,2,3],2,{tech:"ctx",des:"ui"},1.15],
   ["sd_api","API 平台建置",{tech:.8,des:.2},[1,2,3],1,{tech:"rest",des:"ui"},1.1],
   ["sd_ux","UX 改版與設計系統",{des:.75,tech:.25},[1,2],1,{des:"flow",tech:"front"},1.15],
   ["sd_perf","效能優化與壓測",{tech:1},[1,2,3],2,{tech:"algo"},1.2],
   ["sd_secaudit","安全審查與合規導入",{tech:.7,sec:.3},[1,2,3],2,{tech:"back",sec:"audit"},1.25],
   ["sd_debt","技術債清理",{tech:.95,des:.05},[0,1,2],1,{tech:"solid",des:"ui"},1.05],
   ["sd_dist","分散式平台建置",{tech:.9,des:.1},[2,3],3,{tech:"queue",des:"ui"},1.35],
   ["sd_db","資料庫架構與遷移",{tech:.95,des:.05},[1,2,3],3,{tech:"shard",des:"ui"},1.3],
   ["sd_sre","SRE 與部署流水線導入",{tech:.9,des:.1},[1,2,3],3,{tech:"deploy",des:"ui"},1.3],
   ["sd_test","測試導入與品質顧問",{tech:.9,des:.1},[0,1,2],2,{tech:"unit",des:"ui"},1.1],
   ["sd_front","前端架構改造",{tech:.6,des:.4},[1,2],2,{tech:"state",des:"ui"},1.1],
   ["sd_mod","模組化與插件平台",{tech:.85,des:.15},[1,2,3],2,{tech:"mod",des:"ui"},1.15],
   ["sd_nfr","可靠性與災難復原演練",{tech:.9,des:.1},[2,3],3,{tech:"ha",des:"ui"},1.3]
  ].forEach(function(a){
    C.contracts.push({id:a[0],name:a[1],need:a[2],sizes:a[3],stage:a[4]-1,want:a[5],rate:a[6]});
  });
  /* 部門指標 */
  C.kpis.push(
    {id:"sddept",name:"已開設部門",f:" 個",tip:"正式開設的設計部門數（五大系共 16 個）。試營運收入半額，開設後全額＋整合加成。",
      get:function(){return typeof sdpKpi==="function"?sdpKpi("dept"):null;}},
    {id:"sdrev",name:"部門月收入",f:"money",tip:"上個月各設計部門帶進來的收入（架構顧問、API 平台、UX 改版、效能優化等部門服務＋部門案子）。",
      get:function(){return typeof sdpKpi==="function"?sdpKpi("rev"):null;}});
  /* 玩法說明補一列部門 */
  C.tutorial.guide.l.push(["部門樹","五大系 16 個設計部門分公司階級解鎖：小工作室先有 API 介面設計、UI/UX 設計、程式碼結構與品質；小型公司加架構風格、DDD、物件導向模組化、設計模式、人機互動狀態、狀態管理、可測試性、安全設計、效能設計；中型企業加分散式系統、資料儲存、非功能性需求、維運部署友善。蓋好部門空間、招到主力職位先試營運（收入半額），付開設成本後收入全額，加成也才生效（架構與 DDD 降技術債、UX 拉留存、品質部門降 bug 與維護成本、安全效能降事故與雲端費）。到「研發 → 部門總覽」看條件。",1]);
})();