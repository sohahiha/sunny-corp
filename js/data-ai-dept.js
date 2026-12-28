"use strict";
/* ================= AI 公司部門樹：資料（六大系、21 中域部門） =================
   載入順序：data-ai5.js 之後（ROLES／ROOMS／BD.ITEMS／AIROOMS／AIROLES 都在了）。
   規則在 sys-ai-dept.js，畫面在 ui-ai-dept.js，家具像素在 pixel-ai-dept.js。
   分階段解鎖（lv 對應公司階級 G.stage：1 小工作室 stage0、2 成長期 stage1、3 後期 stage2）：
     1 小工作室：資料清洗預處理、資料標註品質、微調與對齊、AI 產品互動設計、
       前後端系統整合（開設成本 0，空間＋主力齊了自動開設）
     2 成長期：資料蒐集、資料儲存管線、問題定義選型、模型評估實驗、模型壓縮加速、
       服務化部署、提示詞與 RAG Agent、測試品質保證、專案管理交付、客戶成功支援
     3 後期：資料切分分散式訓練、監控迭代 CI/CD、算力雲端基礎設施、
       AI 安全防禦、法規合規倫理治理、商務開發 POC
   每部門：id、sys 六大系、name、lv、room 專屬空間、alt 替代空間、role 主力職位、
   tags 小項、rev 收入特性、cost 開設成本、dem 每月案量需求基數、
   cap 每位主力每月量能、fee 每案平均收入、fx 與既有 AI 機制的整合加成。
   狀態：未解鎖 → 可開設 → 試營運（蓋空間＋招主力，收入半額）→ 已開設（付成本，
   收入全額＋加成生效）。舊存檔依既有空間與員工自動對應已開部門，不重複收費。 */
var ADP_SYS=["一、資料與資料工程","二、模型研發與訓練","三、推論、部署與 MLOps",
  "四、應用、產品與工程","五、算力、基礎設施與資安合規","六、商業、營運與客戶成功"];
var ADP_LV=["","小工作室","成長期","後期","平台期"];
/* [id,sys,name,lv,room,alt,role,tags,rev,cost,dem,cap,fee,fx] */
var ADP_RAW=[
["collect",0,"資料蒐集與來源整合",2,"collectr","datalab","deng","爬蟲與公開資料集、API 串接、感測器／IoT／影像／影音／語音／文本日誌擷取、客戶授權資料、合成資料產生","資料蒐集與合成資料專案",8000,12,14,95,"訓練資料費 −10%，合成資料品質 +，案子資料來源更廣"],
["clean",0,"資料清洗與預處理",1,"cleanr","labelr","deng","缺失值與異常值處理、去重與格式標準化、語音降噪／切片、影像裁切／增強、文本分詞與去識別化","資料清洗與預處理專案",0,16,18,65,"訓練資料品質 +，髒資料事件後果 −，隱私外洩風險 −"],
["label",0,"資料標註與品質控管",1,"labelr","datalab","labl","標註規範制定、Bounding Box／Segmentation／關鍵點、ASR 逐字稿、RLHF 偏好標註、多人交叉審核與一致性檢驗 IAA","資料標註專案",0,16,18,70,"自行標註更快品質更好，RLHF 對齊讓幻覺率 −"],
["pipe",0,"資料儲存與管線維運",2,"piper","datalab","deng","資料湖與資料倉儲、向量資料庫、特徵儲存 Feature Store、ETL／ELT 排程管線、資料版本控管與血緣追蹤","資料管線與向量庫建置",11000,10,12,130,"訓練資料費 −8%，RAG 檢索品質 +，資料事故 −"],
["select",1,"問題定義與模型選型",2,"selectr","modellab","mle","任務拆解（分類、偵測、分割、生成、推薦、預測、控制）、開源與閉源模型評估、基準測試 Benchmark 建立","模型選型與 Benchmark 顧問",9000,10,12,125,"案子專長對口判斷更準，基準榜名次更穩"],
["trainflow",1,"資料切分與訓練流程",3,"trainr2","modellab","mle","訓練／驗證／測試集切分、損失函數與最佳化器、分散式訓練、學習率排程、過擬合防範與早停","分散式訓練平台導入",18000,8,10,190,"訓練速度 +15%，過擬合後果 −，大型模型更穩"],
["finetune",1,"微調與對齊技術",1,"fineroom","modellab","mle","全量微調、LoRA／QLoRA、監督式微調 SFT、DPO／RLHF 偏好對齊、領域知識注入","模型微調與對齊專案",0,16,18,80,"新模型幻覺率 −，安全分數 +，專用模型案價錢更好"],
["eval",1,"模型評估與實驗管理",2,"evalab","lab","mle","準確率／召回率／F1／mAP／BLEU／幻覺率追蹤、誤差分析、實驗紀錄與超參數管理、模型權重版本控管","模型評測與實驗管理",10000,10,12,125,"部署出問題機率 −，評測報告更可信，大客戶更放心"],
["compress",2,"模型壓縮與加速",2,"compressr","modellab","infe","量化 INT8／INT4／FP8、剪枝與知識蒸餾、TensorRT／vLLM／ONNX／GGUF 推論引擎最佳化","模型壓縮與推論加速",11000,10,12,135,"客戶佔用算力 −10%，延遲 −，每千次成本 −"],
["serve",2,"服務化與架構部署",2,"serverr","server","mlops","模型 API 封裝、邊緣／本地／雲端部署、自動擴縮容、多模型路由與備援機制","API 部署與多模型路由",12000,10,12,140,"尖峰塞車 −，API 授權收入 +，大客戶服務分數 +"],
["rag",2,"提示詞與檢索增強系統",2,"ragr","dev","prmpt","System Prompt 設計與版本管理、RAG 切塊與檢索策略、重排序、工具呼叫與 Agent 工作流編排","RAG 導入與 Agent 客製",12000,11,13,150,"客戶留存 +，月費 +5%，知識庫案品質 +"],
["monitor",2,"監控、迭代與 CI／CD",3,"monr","dutyr","mlops","線上延遲與吞吐量監控、資料漂移與模型退化偵測、使用者回饋收集、自動化重訓與灰度發布","MLOps 監控與灰度發布導入",16000,8,10,175,"出狀況機率 −，部署事故 −，客戶滿意度 +"],
["prodeng",3,"AI 產品與互動設計",1,"prodroom","studio","aipm","使用者流程、AI 不確定性與錯誤提示設計、串流輸出體驗、人機協作與審核機制","AI 產品設計與體驗改版",0,14,16,75,"會員轉換 +，滿意度 +，幻覺抱怨 −"],
["integr",3,"前後端與系統整合",1,"integr","dev","eng","前端介面開發、後端業務邏輯與權限控管、外部系統／資料庫／第三方 API 串接、高併發與非同步任務處理","AI 系統整合專案",0,16,18,80,"交付速度 +，企業案價錢更好"],
["qa",3,"測試與品質保證",2,"qar","evalab","aiqa","功能測試、模型輸出穩定性與回歸測試、壓力與效能測試、端到端驗收","AI 品質測試與驗收",9000,11,13,105,"部署 bug −，案子品質 +，客訴 −"],
["compute",4,"算力與雲端基礎設施",3,"gpuroom","datacenter","infra","GPU／TPU 叢集調度、容器與編排管理、網路與儲存架構、算力成本監控與用量最佳化","算力叢集與成本最佳化顧問",20000,7,9,210,"全部算力 +8%，機櫃電費 −10%，故障 −"],
["aisec",4,"AI 安全與防禦",3,"aisecr","seccenter","aisec","Prompt Injection 防護、越獄攻擊防禦、敏感資料外洩防範、輸出內容安全過濾、模型與權重存取控管","AI 安全檢測與紅隊測試",17000,8,10,185,"注入與越獄事故 −，企業合約門檻更容易過"],
["govern",4,"法規合規與倫理治理",3,"govr","legal","compl","著作權與授權合規、隱私保護與個資合規、偏見與公平性檢測、可解釋性與稽核紀錄","合規審查與倫理治理顧問",15000,8,10,170,"著作權訴訟風險 −，法規合規更容易，大客戶信任 +"],
["bizdev",5,"商務開發與方案設計",3,"pocr","demor","bizd","目標產業切入、POC 概念驗證規劃與範疇界定、授權／API 計費／訂閱制商業模式設計","企業 POC 與方案設計",14000,8,10,180,"大客戶詢價 +，POC 轉正式合約 +，授權收入 +"],
["pmdept",5,"專案管理與交付",2,"pmroom","meeting","pm","需求盤點、里程碑與時程控管、跨團隊協調、客戶驗收與上線導入","AI 專案交付管理",8000,12,14,95,"案子逾期 −，驗收一次過機率 +"],
["cs",5,"客戶成功與維運支援",2,"csr","support","csmgr","操作教學與文件、技術支援與問題排查、客戶使用成效追蹤與續約擴充","客戶成功與維運支援",9000,12,14,100,"客戶流失 −，續約與擴充 +，滿意度 +"]
];
var ADP_DEPT={},ADP_KEYS=[];
ADP_RAW.forEach(function(a){
  ADP_DEPT[a[0]]={id:a[0],sys:a[1],name:a[2],lv:a[3],room:a[4],alt:a[5],role:a[6],
    tags:a[7].split("、"),rev:a[8],cost:a[9],dem:a[10],cap:a[11],fee:a[12],fx:a[13]};
  ADP_KEYS.push(a[0]);
});
/* 部門專屬空間（新蓋的）：[id,sys,name,lv,dim,station,stationName,feature,featureName,kind,cost,up,desc]
   既有空間（labelr 標註室、evalab 評測室、pmroom）不重複定義，只補家具與座位。 */
var ADP_ROOM_RAW=[
["collectr",0,"資料蒐集中心",2,"6,4","adcollect","資料工程座位","adcrawl","爬蟲與資料來源牆","screen",15000,460,"爬蟲、API、感測器、合成資料。AI 的燃料從這裡進來"],
["cleanr",0,"資料清洗室",1,"5,4","adclean","清洗座位","adwash","清洗與去識別化牆","chart",11000,340,"缺失、異常、重複、個資，一條一條挑出來。乾淨的資料才有好模型"],
["piper",0,"資料管線與向量庫",2,"6,4","adpipe","管線工程座位","advec","向量資料庫與血緣牆","server",17000,520,"資料湖、向量庫、Feature Store、ETL 排程。資料流到哪都查得到"],
["selectr",1,"模型選型實驗室",2,"5,4","adselect","選型座位","adbench","Benchmark 基準牆","chart",14000,430,"開源還是閉源、先建基準再選模型。選錯模型，練再久都白費"],
["trainr2",1,"分散式訓練中心",3,"6,4","adtrain","訓練工程座位","adloss","Loss 曲線與節點牆","server",26000,800,"分散式訓練、學習率排程、早停。牆上的曲線往下走，大家才敢下班"],
["fineroom",1,"微調與對齊室",1,"5,4","adfine","微調座位","adrlhf","RLHF 偏好標註牆","board",12000,380,"LoRA、SFT、DPO、RLHF。讓模型不只聰明，還聽得懂人話"],
["compressr",2,"模型壓縮實驗室",2,"5,4","adcomp","壓縮座位","adquant","量化與蒸餾牆","screen",16000,500,"INT8、INT4、剪枝、蒸餾。模型變小，回答變快，帳單變少"],
["serverr",2,"推論部署機房",2,"6,4","adserve","部署座位","adroute","多模型路由牆","server",18000,560,"API 封裝、自動擴縮容、多模型路由。尖峰來了也不塞車"],
["ragr",2,"RAG 知識庫與 Agent 室",2,"6,4","adrag","Prompt 工程座位","adagent","Agent 工作流牆","board",17000,520,"切塊、檢索、重排序、工具呼叫。讓模型查得到資料、做得完事"],
["monr",2,"MLOps 監控中心",3,"6,4","admon","監控座位","addrift","漂移與延遲監控牆","chart",22000,680,"延遲、吞吐、資料漂移、灰度發布。模型退化了，這裡先知道"],
["prodroom",3,"AI 產品設計室",1,"5,4","adprod","AI 產品座位","adux","串流體驗原型牆","board",11000,340,"不確定性怎麼提示、串流怎麼呈現、人機怎麼協作審核"],
["integr",3,"系統整合室",1,"5,4","adint","整合工程座位","adapi","第三方 API 串接牆","screen",11000,340,"前後端、權限、第三方 API、高併發。AI 要接進客戶的系統才算落地"],
["qar",3,"AI 測試實驗室",2,"5,4","adqa","測試座位","adreg","回歸測試牆","screen",14000,430,"輸出穩定性、回歸、壓力、端到端驗收。模型改版前先過這一關"],
["gpuroom",4,"GPU 叢集調度中心",3,"6,4","adgpu","算力維運座位","adcluster","GPU 叢集與成本牆","server",30000,920,"GPU／TPU 調度、容器編排、成本監控。每一單位算力都要花在刀口上"],
["aisecr",4,"AI 安全紅隊室",3,"5,4","adsec","AI 安全座位","adinject","注入與越獄攻防牆","shield",21000,640,"Prompt Injection、越獄、資料外洩、內容過濾。先自己攻擊自己"],
["govr",4,"合規與倫理治理室",3,"5,4","adgov","合規座位","adaudit","稽核與公平性牆","shelf",19000,580,"著作權、個資、偏見檢測、可解釋性。跑得快也要跑得合法"],
["pocr",5,"商務與 POC 中心",3,"6,4","adpoc","商務座位","adpocwall","POC 驗證展示牆","board",18000,560,"產業切入、POC 範疇、授權與訂閱模式。先證明有用，再談大合約"],
["csr",5,"客戶成功中心",2,"5,4","adcs","客戶成功座位","adhealth","客戶健康度牆","chart",13000,400,"教學、支援、成效追蹤、續約擴充。客戶成功，公司才成功"]
];
var ADP_ROOM={},ADP_ROOM_KEYS=[];
ADP_ROOM_RAW.forEach(function(a){
  ADP_ROOM[a[0]]={id:a[0],sys:a[1],name:a[2],lv:a[3],dim:a[4].split(",").map(Number),
    station:a[5],stationName:a[6],feature:a[7],featureName:a[8],featureW:3,kind:a[9],
    cost:a[10],up:a[11],desc:a[12]};
  ADP_ROOM_KEYS.push(a[0]);
});
/* 既有空間的部門家具（標註室／評測室／專案室補工作台與招牌） */
var ADP_OLD_FURN=[["adlabel","標註品質台","labeld","標註台",0,"board"],
  ["adeval","評測座位","adevalwall","評測指標牆",1,"chart"],
  ["adpm","專案管理座位","adpmwall","里程碑牆",5,"board"]];
var ADP_FURN={},ADP_FURN_RAW=[];
ADP_ROOM_RAW.forEach(function(a){
  var r=ADP_ROOM[a[0]];
  ADP_FURN_RAW.push([r.station,r.stationName,1100,2,2,1,r.kind,r.sys]);
  ADP_FURN_RAW.push([r.feature,r.featureName,2800,3,2,0,r.kind,r.sys]);
});
ADP_OLD_FURN.forEach(function(a){
  ADP_FURN_RAW.push([a[0],a[1],1100,2,2,1,a[5],a[4]]);
  if(a[2]!=="labeld")ADP_FURN_RAW.push([a[2],a[3],2800,3,2,0,a[5],a[4]]);
});
ADP_FURN_RAW.forEach(function(a){
  ADP_FURN[a[0]]={id:a[0],name:a[1],cost:a[2],w:a[3],h:a[4],seat:a[5]||0,kind:a[6],sys:a[7]};
});
/* 部門案子對應部門 */
var ADP_TPL_DEPT={ad_label:"label",ad_fine:"finetune",ad_rag:"rag",ad_agent:"rag",
  ad_poc:"bizdev",ad_audit:"govern",ad_data:"collect",ad_pipe:"pipe",
  ad_eval:"eval",ad_serve:"serve",ad_sec:"aisec",ad_cs:"cs",
  ad_clean:"clean",ad_qa:"qa"};

(function(){
  /* ---------- 新職位 ---------- */
  function role(k,dept,name,short,color,out,outName,ic,desc,pay,w,skills,sup){
    var d=ADP_DEPT[dept];
    ROLES[k]={name:name,short:short,color:color,out:out,outName:outName,ic:ic,desc:desc,
      pay:pay,support:!!sup,
      when:ADP_LV[d.lv]+"、蓋好"+(ROOMS[d.room]?ROOMS[d.room].name:d.room),
      unlock:function(){return typeof adpRoleOpen==="function"&&adpRoleOpen(dept);}};
    ROLE_KEYS.push(k);SKILLS[k]=skills;
    COV_NEED[k]=function(n){return 55+n;};
    if(AIROLES.indexOf(k)<0)AIROLES.push(k);
    ROLE_W[k]=w;
  }
  role("deng","clean","資料工程師","資料","#5a9a8a","data","資料","server","蒐集、清洗、管線、向量庫。沒有他，模型只能吃剩菜",1.2,.7,
    {crawl:"資料蒐集",clean:"清洗預處理",pipe:"ETL 管線",vec:"向量資料庫"});
  role("mlops","serve","MLOps 工程師","MLOps","#4f9fb8","tech","技術","bolt","部署、擴縮容、監控、灰度發布。模型上線以後靠他活著",1.3,.55,
    {deploy:"部署架構",scale:"自動擴縮容",mon:"監控告警",drift:"漂移偵測"});
  role("prmpt","rag","Prompt 工程師","Prompt","#9a8fd8","mod","模型","pen","System Prompt、RAG、Agent 工作流。問得對，模型才答得對",1.15,.6,
    {prompt:"提示詞設計",rag:"RAG 檢索",agent:"Agent 編排",eval:"效果評估"});
  role("aipm","prodeng","AI 產品經理","AI產品","#e98ab0","pm","統籌","target","使用者流程、不確定性提示、人機協作。讓 AI 好用又可信",1.25,.5,
    {flow:"使用者流程",ux:"互動設計",metric:"數據決策",trust:"信任設計"});
  role("aiqa","qa","AI 測試工程師","AI測試","#7cc0a2","tech","技術","search","輸出穩定性、回歸、壓力測試。模型改版前先過他這一關",1.1,.6,
    {reg:"回歸測試",stress:"壓力測試",stable:"輸出穩定",accept:"端到端驗收"});
  role("infra","compute","算力維運工程師","算力","#5a7ab0","ops","營運","server","GPU 叢集調度、容器編排、成本最佳化。算力就是錢",1.3,.45,
    {gpu:"叢集調度",k8s:"容器編排",cost:"成本最佳化",net:"網路儲存"});
  role("aisec","aisec","AI 安全工程師","AI安全","#6d78a8","sec","防護","lock","注入防護、越獄防禦、內容過濾、權重控管。先自己攻擊自己",1.35,.45,
    {inject:"注入防護",jail:"越獄防禦",filter:"內容過濾",weight:"權重控管"});
  role("compl","govern","合規專員","合規","#a8a29a","law","法務","scroll","著作權、個資、偏見檢測、稽核紀錄。跑得快也要跑得合法",1.15,.45,
    {copy:"著作權",privacy:"個資合規",fair:"公平性檢測",audit:"稽核紀錄"});
  role("bizd","bizdev","商務開發","商務","#e9964c","sal","業績","brief","產業切入、POC 規劃、授權與訂閱模式。先證明有用，再談大合約",1.2,.55,
    {poc:"POC 規劃",ind:"產業切入",deal:"商業模式",nego:"談判"});
  role("csmgr","cs","客戶成功經理","客戶成功","#4fb286","sup","服務","people","教學、支援、成效追蹤、續約擴充。客戶成功，公司才成功",1.1,.6,
    {teach:"操作教學",support:"技術支援",health:"成效追蹤",renew:"續約擴充"});

  /* ---------- 部門家具（BD.ITEMS，aico 標記比照 data-ai5） ---------- */
  ADP_FURN_RAW.forEach(function(a){
    var f=ADP_FURN[a[0]];
    var T=BD.ITEMS[f.id]={name:f.name,cost:f.cost,w:f.w,h:f.h,cat:"tech",
      solid:[[0,0,f.w,f.h-1]],turns:1,pw:f.cost<1600?8:12,aico:1};
    if(f.seat){T.seat=[f.w/2,f.h-.8];T.face=0;T.wall=1;}
    else{T.pt=.7;T.wall=1;}
    FURN_KEYS.push(f.id);FURN_BIZ.push(f.id);
  });

  /* ---------- 部門空間 ---------- */
  var EXTRA={collectr:["deng","data"],cleanr:["deng","labl"],piper:["deng","mlops"],
    selectr:["mle","res"],trainr2:["mle","infra"],fineroom:["mle","labl"],
    compressr:["infe","mle"],serverr:["mlops","infe","ops"],ragr:["prmpt","mle","deng"],
    monr:["mlops","infra","sup"],prodroom:["aipm","des","pm"],integr:["eng","aipm"],
    qar:["aiqa","mle"],gpuroom:["infra","ops","mlops"],aisecr:["aisec","sec"],
    govr:["compl","law"],pocr:["bizd","sal","aipm"],csr:["csmgr","sup"]};
  function P(s,d){return s.split(" ").map(function(x){var a=x.split(/[:*]/);return {id:a[0],n:+a[1]||d};});}
  ADP_ROOM_KEYS.forEach(function(id){
    var r=ADP_ROOM[id];
    ROOMS[id]={name:r.name,office:true,roles:EXTRA[id]||[],bonus:.15,cost:r.cost,up:r.up,
      stage:r.lv-1,biz:["aico"],aico:1,
      tone:["#d5e6dc","#d5e4f5","#e6dcf0","#fce0e8","#f6dcb8","#d8f1df"][r.sys],
      ic:["server","spark","bolt","pen","shield","people"][r.sys],desc:r.desc};
    ROOM_KEYS.push(id);
    RNEED[id]={min:[r.dim[0]*r.dim[1],Math.min(r.dim[0],r.dim[1]),Math.max(r.dim[0],r.dim[1])],
      good:r.dim[0]*r.dim[1]+8,
      need:P(r.station+":2 "+r.feature,1),
      plus:P(r.station+"*4 "+r.feature+"*2 sofa*1 d_plant",4)};
    if(AIROOMS.indexOf(id)<0)AIROOMS.push(id);
    LAY_OFFICE.push(id);LAY_OF[id]=LAY_OF.lab;
  });
  /* 既有空間補部門職位座位與部門家具需求 */
  var SEAT={labelr:["deng"],evalab:["aiqa","prmpt"],pmroom:["aipm","bizd"],
    modellab:["mlops","prmpt","aiqa"],datalab:["deng"],dev:["prmpt","aipm","aiqa"],
    studio:["aipm"],support:["csmgr"],sales:["bizd"],legal:["compl"],
    seccenter:["aisec"],server:["infra","mlops"],datacenter:["infra"],
    demor:["bizd","csmgr"],dutyr:["mlops","infra"],meeting:["aipm","bizd","csmgr"],
    open:["deng","aipm","csmgr"]};
  Object.keys(SEAT).forEach(function(id){
    if(!ROOMS[id])return;ROOMS[id].roles=ROOMS[id].roles||[];
    SEAT[id].forEach(function(r){if(ROOMS[id].roles.indexOf(r)<0)ROOMS[id].roles.push(r);});
  });

  /* ---------- 部門案子（biz aico，部門試營運後才出現，sys-ai-dept 擋） ---------- */
  [["ad_label","資料標註專案",{mod:.5,tech:.5},[0,1,2],1,{mod:"data",tech:"ai"},1.1],
   ["ad_clean","資料清洗與去識別化",{mod:.4,tech:.6},[0,1,2],1,{mod:"data",tech:"ai"},1.1],
   ["ad_fine","模型微調專案",{mod:.7,tech:.3},[0,1,2],1,{mod:"lang",tech:"ai"},1.2],
   ["ad_data","合成資料產生",{mod:.6,tech:.4},[1,2],2,{mod:"data",tech:"ai"},1.15],
   ["ad_pipe","資料管線與向量庫建置",{tech:.8,mod:.2},[1,2,3],2,{tech:"cld",mod:"data"},1.2],
   ["ad_eval","模型評測專案",{mod:.6,tech:.4},[1,2],2,{mod:"lang",tech:"ai"},1.15],
   ["ad_rag","RAG 知識庫導入",{mod:.6,tech:.4},[1,2,3],2,{mod:"lang",tech:"ai"},1.25],
   ["ad_agent","Agent 工作流客製",{mod:.6,tech:.4},[1,2,3],2,{mod:"lang",tech:"ai"},1.3],
   ["ad_serve","推論部署與加速",{tech:.8,mod:.2},[1,2,3],2,{tech:"cld",mod:"data"},1.2],
   ["ad_qa","AI 品質測試驗收",{tech:.7,mod:.3},[0,1,2],2,{tech:"ai",mod:"data"},1.1],
   ["ad_cs","客戶成功導入支援",{sup:.6,mod:.4},[1,2],2,{sup:"solve",mod:"lang"},1.1],
   ["ad_sec","AI 安全檢測",{mod:.6,tech:.4},[2,3],3,{mod:"lang",tech:"ai"},1.35],
   ["ad_audit","AI 合規審查",{mod:.5,tech:.5},[2,3],3,{mod:"data",tech:"ai"},1.3],
   ["ad_poc","企業 POC 驗證",{mod:.6,sal:.4},[2,3],3,{mod:"lang",sal:"nego"},1.35]
  ].forEach(function(a){
    var t={id:a[0],name:a[1],need:a[2],sizes:a[3],biz:"aico",lv:a[4],rate:a[6],ai2:1,dept:1,cap:-15};
    CONTRACT_TYPES.push(t);TPL[t.id]=t;WANT[t.id]=a[5];
  });
})();
