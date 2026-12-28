"use strict";
/* ================= 資安應變部門樹：資料（六大系、22 部門） =================
   載入順序：cfg-cyber.js 之後、cfg-ind.js 之前。這裡只把部門專門職位、部門空間、
   部門家具、部門案子與指標併進 CFG.cyber，cfg-ind.js 會照一般流程裝進遊戲表。
   規則在 sys-cyber3.js，畫面在 ui-cyber3.js，家具像素在 pixel-cyber.js。
   分階段解鎖（lv＝事業等級）：1 小型 SOC 起步（SOC 監控／事件應變 DFIR／資安意識），
   2 成長（GRC 風險與合規稽核／端點與網路防禦／滲透／弱點管理／IAM／基礎設施），
   3 後期（治理策略／威脅情資 CTI／紅隊演練／密碼學／AppSec／雲端／實體），
   4 旗艦（逆向漏洞研究／DevSecOps／AI 模型安全／OT 工控）。
   每部門欄位：id、sys 六大系、name、lv、room 專屬空間、role 主力職位（算人數與量能）、
   tags 特色標籤、rev 收入特性、cost 正式開設成本、dem 每月案量需求基數、
   cap 每位主力每月量能、fee 每案平均收入、fx 與 cy2 玩法的整合加成說明。
   部門狀態（sys-cyber3）：未解鎖 → 可開設（等級到了）→ 試營運（蓋好空間＋招到主力，
   收入半額）→ 已開設（付開設成本，收入全額＋整合加成生效）。SOC 監控開局自動開設。 */
var CY3_SYS=["一、GRC 治理風險合規","二、藍隊防禦","三、紅隊攻擊","四、架構與工程","五、AppSec・雲端・DevSecOps","六、新興科技與實體"];
var CY3_LV=["","小型 SOC","成長期","後期","旗艦期","國家隊"];
/* [id,sys,name,lv,room,role,tags,rev,cost,dem,cap,fee,fx] */
var CY3_RAW=[
["gov",0,"資安治理與策略",3,"govroom","ciso","政策制度、CISO 辦公室、供應鏈資安管理","合規輔導年約",18000,8,6,260,"法規通報時限 +2 天，客戶成熟度輔導提早 3 天完成"],
["risk",0,"風險管理",2,"riskroom","grc","資產盤點、風險評鑑、威脅建模、BIA 營運衝擊分析","風險評鑑專案",9000,10,7,180,"客戶安全分數緩升，成熟度輔導提早完成"],
["comp",0,"法規合規稽核",2,"compaudit","aud","ISO 27001、個資法／GDPR、PCI-DSS、SOC 2、資安法","合規輔導年約",10000,9,6,240,"通報時限 +2 天、遲報罰款減輕，稽查更容易過"],
["aware",0,"資安意識與文化",1,"trainr","trn","釣魚演練、教育訓練、資安文化推廣","課程與演練費",4000,14,10,90,"釣魚入侵救援成功率 +，客戶滿意度緩升"],
["soc",1,"SOC 監控中心",1,"socroom","soc","SIEM、24/7 告警監控、告警分級派單","監控月費",0,22,12,70,"告警誤報率 −、處理量能 +，夜班疲勞退得快"],
["edr",1,"端點與主機防護",2,"edrroom","soc","EDR／XDR、防勒索、應用程式白名單","產品代理月費",9000,16,10,110,"EDR 產品採用與收入 +，釣魚／零日救援 +"],
["net",1,"網路與邊界防禦",2,"netroom","soc","NGFW、IDS／IPS、DDoS 防護、VPN、網路隔離","監控月費",10000,14,9,120,"DDoS 救援成功率 +，告警處理量能 +"],
["dfir",1,"事件應變與 DFIR",1,"forlab","dfir","止血復原、惡意程式分析、數位鑑識、BCP／DRP","應變待命費",6000,10,7,200,"六種攻擊救援成功率全面 +，勒索還原更有把握"],
["cti",1,"威脅情資 CTI",3,"thiroom","thi","暗網監控、APT 追蹤、IOC 情資分享","情資訂閱分成",16000,12,8,170,"情資訂閱費 −20%，暗網與預警更準，壓制駭客組織"],
["pent",2,"滲透測試",2,"redroom","pent","網站／API、App、內網、無線網路滲透","滲透專案費",9000,8,5,320,"紅隊演練賽季冷卻縮短，演練翻車機率 −"],
["red",2,"紅隊演練",3,"redroom","redt","全範圍演練、實體入侵、社交工程、橫向移動","紅隊演練專案",18000,6,4,480,"演練找漏洞更多，持續壓制駭客組織氣勢"],
["vm",2,"弱點管理 VM",2,"vmroom","vmgr","弱點掃描、CVSS 分級、修補追蹤、Bug Bounty","弱點管理月費",9000,16,11,100,"客戶安全分數緩升，零日漏洞救援 +"],
["rev",2,"逆向工程與漏洞研究",4,"revroom","pent","Fuzzing、0-day 研究、Exploit 開發","漏洞研究專案",30000,5,3,650,"零日／供應鏈攻擊救援成功率大幅 +"],
["iam",3,"身分與存取 IAM",2,"iamroom","iam","零信任、MFA、SSO、PAM 特權管理、最小權限","IAM 導入專案",11000,10,7,210,"釣魚／內部威脅救援 +，零信任成熟度輔導門檻放寬"],
["crypto",3,"密碼學與資料安全",3,"cryptoroom","cryp","KMS／HSM、PKI 憑證、DLP、去識別化","資料安全專案",18000,8,5,300,"個資外洩通報與罰款減輕，勒索還原 +"],
["infra",3,"系統與基礎設施安全",2,"infraroom","ir","虛擬化安全、3-2-1 備份、高可用架構","備份與還原月費",11000,12,8,130,"備份就緒度 +1，備份產品採用與收入 +"],
["appsec",4,"應用程式安全 AppSec",3,"appsecroom","appsec","SAST／DAST／SCA、API 安全、OWASP Top 10","AppSec 檢測專案",16000,10,6,260,"供應鏈攻擊救援 +，監控平台產品收入 +"],
["devsec",4,"DevSecOps 與 CI/CD",4,"devsecroom","devsec","容器／K8s 安全、IaC 掃描、Secrets 掃描、流水線防護","DevSecOps 導入專案",28000,8,5,380,"供應鏈／零日救援 +，產品支援更穩"],
["cloud",4,"雲端安全",3,"cloudroom","cloud","CSPM 態勢管理、CWPP 工作負載防護、CIEM 權限治理","雲端健檢專案",20000,10,6,300,"DDoS／供應鏈救援 +，監控平台採用與收入 +"],
["aisec",5,"AI 模型安全",4,"aisecroom","aisec","Prompt Injection 防護、模型投毒偵測、Deepfake 偵測","AI 安全評估專案",32000,7,4,520,"釣魚（深偽）救援 +，情資預警更準"],
["ot",5,"工控與物聯網 OT／ICS／IoT",4,"otroom","otsec","SCADA／PLC、醫療設備、車聯網、韌體安全","OT 工控健檢專案",34000,7,4,560,"關鍵設施客戶更安心，勒索／供應鏈救援 +"],
["phys",5,"實體與環境安全",3,"physroom","aud","門禁監視、消防與 UPS、設備銷毀、機房環控","實體安全稽核專案",14000,9,6,190,"內部威脅救援 +，稽查更容易過"]
];
var CY3_DEPT={},CY3_KEYS=[];
CY3_RAW.forEach(function(a){
  CY3_DEPT[a[0]]={id:a[0],sys:a[1],name:a[2],lv:a[3],room:a[4],role:a[5],
    tags:a[6].split("、"),rev:a[7],cost:a[8],dem:a[9],cap:a[10],fee:a[11],fx:a[12]};
  CY3_KEYS.push(a[0]);
});
/* 部門專屬空間：[id,sys,name,lv,need,plus,dim,cost,up,desc]；roles 由部門與相關職位自動補。
   既有空間（socroom／forlab／trainr／redroom／thiroom）直接沿用，不重複定義。 */
var CY3_ROOM_RAW=[
["govroom",0,"資安治理辦公室",3,"govdesk:2 polwall","govdesk*4 polwall*2 meet*1 whiteb*2 shelf","5,3",12000,420,"CISO 與治理團隊定政策、管供應鏈的地方，牆上是資安政策與組織圖"],
["riskroom",0,"風險評鑑室",2,"riskdesk:2 riskmap","riskdesk*4 riskmap*2 whiteb*2 cabinet","5,3",8000,300,"資產盤點和風險熱力圖攤在牆上，哪裡最脆弱一眼就看到"],
["compaudit",0,"合規稽核室",2,"compdesk:2 evid","compdesk*4 evid*2 cabinet*2 shelf whiteb*1","5,3",8500,320,"ISO 27001、個資法、PCI-DSS 的證據和文件都在這裡整理"],
["edrroom",1,"端點防護中心",2,"edrdesk:2 edrwall","edrdesk*4 edrwall*2 srv*2 screens*1","5,3",9000,340,"每一台客戶電腦的 EDR 狀態都在牆上，紅點就是有主機在喊救命"],
["netroom",1,"網路邊界防禦室",2,"netdesk:2 ngfw","netdesk*4 ngfw*2 srv*2 screens*1","5,3",9500,360,"NGFW 和 IDS／IPS 的流量圖，邊界被打的時候這裡最吵"],
["vmroom",2,"弱點管理中心",2,"vmdesk:2 vmscan","vmdesk*4 vmscan*2 screens*1 whiteb*1","5,3",8500,320,"弱點掃描主機整天在掃，CVSS 分數高的漏洞先排修補"],
["revroom",2,"逆向漏洞研究室",4,"revdesk:2 fuzzbox","revdesk*4 fuzzbox*2 srv*2 screens*1","5,3",18000,650,"Fuzzing 測試機日夜亂丟輸入，找還沒人發現的 0-day"],
["iamroom",3,"身分存取中心",2,"iamdesk:2 mfaterm","iamdesk*4 mfaterm*2 screens*1 whiteb*1","5,3",9000,340,"MFA、SSO、PAM 的權限地圖，誰能進哪裡都在這裡管"],
["cryptoroom",3,"密碼學資料安全室",3,"crypdesk:2 hsmrack","crypdesk*4 hsmrack*2 cabinet*2 srv*1","5,3",14000,520,"HSM 金鑰機櫃鎖在裡面，PKI 憑證和 DLP 規則在這裡維護"],
["infraroom",3,"基礎設施安全室",2,"infradesk:2 srv","infradesk*4 srv*4 ups*2 screens*1","5,3",10000,400,"虛擬化主機和 3-2-1 備份的控制室，出事靠它還原"],
["appsecroom",4,"應用程式安全實驗室",3,"appdesk:2 sastscan","appdesk*4 sastscan*2 screens*1 whiteb*1","5,3",13000,480,"SAST／DAST／SCA 掃描主機排一排，程式上線前先過這關"],
["devsecroom",4,"DevSecOps 流水線室",4,"devdesk:2 pipewall","devdesk*4 pipewall*2 srv*2 screens*1","5,3",17000,620,"CI/CD 流水線牆：容器、IaC、Secrets 每一關都有掃描在擋"],
["cloudroom",4,"雲端安全戰情室",3,"clouddesk:2 cloudwall","clouddesk*4 cloudwall*2 screens*1 whiteb*1","5,3",15000,560,"CSPM 把客戶雲端設定攤開看，哪個儲存桶公開了一眼就知道"],
["aisecroom",5,"AI 模型安全實驗室",4,"aidesk:2 aimodel","aidesk*4 aimodel*2 srv*2 screens*1","5,3",19000,700,"拿 Prompt Injection 和投毒樣本餵模型，Deepfake 偵測也在這裡練"],
["otroom",5,"OT 工控測試室",4,"otdesk:2 ottest","otdesk*4 ottest*2 srv*1 cabinet","5,3",20000,740,"SCADA／PLC 測試台和韌體分析，工控設備先在這裡被打過一輪"],
["physroom",5,"實體環境安全室",3,"physdesk:2 cctvwall","physdesk*4 cctvwall*2 cabinet*2","5,3",11000,420,"門禁和監視畫面牆，消防、UPS、設備銷毀紀錄都在這裡"]
];
var CY3_ROOM={},CY3_ROOM_KEYS=[];
CY3_ROOM_RAW.forEach(function(a){
  CY3_ROOM[a[0]]={id:a[0],sys:a[1],name:a[2],lv:a[3],need:a[4],plus:a[5],
    dim:a[6].split(",").map(Number),cost:a[7],up:a[8],desc:a[9]};
  CY3_ROOM_KEYS.push(a[0]);
});
/* 部門家具：[id,name,cost,w,h,seat]，seat=1 表示有人坐在這件家具工作 */
var CY3_FURN_RAW=[
["govdesk","治理會議桌",950,2,2,1],["polwall","資安政策牆",2200,3,1],
["riskdesk","風險評鑑桌",900,2,2,1],["riskmap","風險熱力圖牆",2400,3,1],
["compdesk","合規稽核桌",900,2,2,1],
["edrdesk","端點防護座位",950,2,2,1],["edrwall","端點狀態牆",2800,3,1],
["netdesk","網路防禦座位",950,2,2,1],["ngfw","NGFW 防火牆機櫃",2600,1,1],
["vmdesk","弱點管理座位",900,2,2,1],["vmscan","弱點掃描主機",2400,1,1],
["revdesk","逆向研究桌",1100,2,2,1],["fuzzbox","Fuzzing 測試機",3000,1,1],
["iamdesk","IAM 管理座位",950,2,2,1],["mfaterm","MFA 驗證終端",1500,1,1],
["crypdesk","密碼學工作桌",1050,2,2,1],["hsmrack","HSM 金鑰機櫃",4200,1,1],
["infradesk","基礎設施座位",950,2,2,1],
["appdesk","AppSec 檢測座位",1000,2,2,1],["sastscan","程式碼掃描主機",2600,1,1],
["devdesk","DevSecOps 座位",1050,2,2,1],["pipewall","CI/CD 流水線牆",3000,3,1],
["clouddesk","雲端安全座位",1050,2,2,1],["cloudwall","雲端戰情牆",3200,3,1],
["aidesk","AI 安全座位",1150,2,2,1],["aimodel","AI 模型測試台",3600,2,1],
["otdesk","OT 安全座位",1150,2,2,1],["ottest","OT 工控測試台",3800,2,1],
["physdesk","實體安全座位",900,2,2,1],["cctvwall","門禁監視牆",2600,3,1]
];
var CY3_FURN={};
CY3_FURN_RAW.forEach(function(a){CY3_FURN[a[0]]={id:a[0],name:a[1],cost:a[2],w:a[3],h:a[4],seat:a[5]||0};});
/* 部門案子對應部門（sys-cyber3 用來擋未試營運部門的案子、結案歸戶案量收入） */
var CY3_TPL_DEPT={cy3_comp:"comp",cy3_risk:"risk",cy3_edr:"edr",cy3_net:"net",cy3_dfir:"dfir",
  cy3_cti:"cti",cy3_red:"red",cy3_vm:"vm",cy3_iam:"iam",cy3_appsec:"appsec",cy3_cloud:"cloud",
  cy3_aisec:"aisec",cy3_ot:"ot",cy3_gov:"gov"};

/* ---------- 併進 CFG.cyber（cfg-ind.js 之後會裝進遊戲表） ---------- */
(function(){
  var C=CFG.cyber;
  /* 部門專門職位：主力產出對齊既有機制（tech 接案／待命覆蓋、aud 合規案），
     部門還沒到等級或空間沒蓋好就招不到，招募頁會寫明條件。 */
  function role(id,dept,name,short,color,out,outName,ic,wear,hue,pay,w,skills,desc){
    var d=CY3_DEPT[dept];
    C.roles.push({id:id,layer:"core",w:w,pay:pay,wear:wear,hue:hue,skills:skills,
      name:name,short:short,color:color,out:out,outName:outName,ic:ic,desc:desc,
      when:"事業 "+d.lv+" 級、蓋好"+(CY3_ROOM[d.room]?CY3_ROOM[d.room].name:"部門空間"),
      when2:(function(dd){return function(){
        return typeof cy3RoleOpen==="function"&&cy3RoleOpen(dd);};})(dept)});
  }
  role("grc","risk","GRC 顧問","GRC","#7a8a5a","aud","稽核","scroll","clip","leaf",1.25,.7,
    {risk:"風險評鑑",asset:"資產盤點",bia:"營運衝擊",pol:"制度"},
    "幫客戶盤資產、評風險、寫制度。風險管理和合規輔導年約靠他");
  role("dfir","dfir","DFIR 鑑識師","鑑識","#b0524a","tech","監控","search","vest","red",1.35,.6,
    {foren:"鑑識",mal:"惡意程式",rec:"復原",evid:"證據"},
    "出事後追攻擊者留下的痕跡，鑑識報告上法庭也站得住。救援成功率靠他");
  role("redt","red","紅隊員","紅隊","#a03a4a","tech","監控","target","cap","red",1.4,.5,
    {red:"紅隊演練",lat:"橫向移動",soceng:"社交工程",rep:"報告"},
    "全範圍演練的主力：實體入侵、社交工程、橫向移動，演得越真客戶越服氣");
  role("vmgr","vm","弱點管理師","弱點","#c07a3a","tech","監控","search","headset","orange",1.15,.7,
    {vuln:"弱點掃描",cvss:"CVSS 分級",patch:"修補追蹤",rep:"報告"},
    "盯著掃描結果排修補順序，Bug Bounty 的報告也由他驗證分級");
  role("iam","iam","IAM 工程師","IAM","#5a7ab0","tech","監控","shield","clip","blue",1.25,.65,
    {iam:"身分存取",mfa:"MFA／SSO",pam:"特權管理",zero:"零信任"},
    "管身分和權限：MFA、SSO、PAM、最小權限。帳號被盜的案子靠他擋");
  role("cryp","crypto","密碼學工程師","密碼","#6a5aa8","tech","監控","lock","clip","purple",1.4,.45,
    {kms:"KMS／HSM",pki:"PKI 憑證",dlp:"資料外洩防護",deid:"去識別化"},
    "金鑰、憑證和資料加密的守門人。HSM 機櫃裡的鑰匙只有他碰得到");
  role("appsec","appsec","AppSec 工程師","AppSec","#4a8a7a","tech","監控","flask","headset","green",1.3,.6,
    {sast:"程式碼檢測",api:"API 安全",owasp:"OWASP",sca:"套件風險"},
    "程式上線前先掃一輪：SAST、DAST、SCA 和 API 安全，漏洞不進正式環境");
  role("devsec","devsec","DevSecOps 工程師","DevSec","#5a9a4a","tech","監控","gear","cap","leaf",1.35,.5,
    {cicd:"CI/CD 安全",k8s:"容器安全",iac:"IaC 掃描",secret:"Secrets 管理"},
    "把安全塞進流水線：容器、IaC、Secrets 每一關自動掃，擋下才放行");
  role("cloud","cloud","雲端安全架構師","雲端","#4a7ab8","tech","監控","server","clip","blue",1.45,.45,
    {cspm:"CSPM",cwpp:"工作負載防護",ciem:"雲端權限",arch:"雲端架構"},
    "客戶的雲端設定全攤開看：公開的儲存桶、過大的權限，一個都跑不掉");
  role("aisec","aisec","AI 安全工程師","AI安全","#9a5aa8","tech","監控","flask","headset","purple",1.5,.4,
    {prompt:"Prompt Injection",poison:"模型投毒",deepfake:"Deepfake 偵測",eval:"模型評測"},
    "拿注入和投毒樣本攻擊客戶的 AI 模型，深偽影片也由他驗真假");
  role("otsec","ot","OT 安全工程師","OT","#b07a2a","tech","監控","gear","vest","orange",1.5,.4,
    {scada:"SCADA／PLC",firm:"韌體安全",iot:"物聯網",med:"醫療設備"},
    "工廠、醫院、車聯網的設備安全專家。工控系統不能停，他先在測試台打過");
  /* 部門空間：roles 補部門主力＋相關既有職位，每種職位都有地方坐 */
  var EXTRA={govroom:["ciso","grc","csm"],riskroom:["grc","aud"],compaudit:["aud","grc","ciso"],
    edrroom:["soc","dfir","ir"],netroom:["soc","ir"],vmroom:["vmgr","pent"],
    revroom:["pent","redt","vmgr"],iamroom:["iam","soc"],cryptoroom:["cryp","aud"],
    infraroom:["ir","soc","devsec"],appsecroom:["appsec","pent"],devsecroom:["devsec","appsec"],
    cloudroom:["cloud","iam"],aisecroom:["aisec","thi"],otroom:["otsec","ir"],physroom:["aud","csm"]};
  CY3_ROOM_KEYS.forEach(function(id){
    var r=CY3_ROOM[id];
    C.rooms.push({id:id,layer:"support",size:[r.dim[0]*r.dim[1],Math.min(r.dim[0],r.dim[1]),Math.max(r.dim[0],r.dim[1])],
      good:r.dim[0]*r.dim[1]+6,need:r.need,plus:r.plus,dim:r.dim,name:r.name,office:true,
      roles:EXTRA[id]||[],bonus:.15,cost:r.cost,up:r.up,stage:r.lv<=2?0:r.lv===3?1:2,
      tone:["#e3e8d8","#d3d8e6","#f3d9d9","#d8e2f0","#d8ece4","#f0e2c8"][r.sys],
      ic:["scroll","shield","target","gear","flask","lock"][r.sys],desc:r.desc});
  });
  /* 既有空間補上部門職位座位（鑑識實驗室坐 DFIR、紅隊演練場坐紅隊員等） */
  var SEAT={forlab:["dfir"],redroom:["redt","vmgr"],thiroom:["aisec"],socroom:["iam"],warroom:["grc"]};
  C.rooms.forEach(function(x){
    if(x.name&&SEAT[x.id])SEAT[x.id].forEach(function(r){
      if(x.roles.indexOf(r)<0)x.roles.push(r);});
  });
  /* 部門家具 */
  CY3_FURN_RAW.forEach(function(a){
    var f={id:a[0],name:a[1],cost:a[2],w:a[3],h:a[4]};
    if(a[5]){f.seat=[a[3]/2,a[4]-.8];f.face=0;f.wall=1;f.solid=[[0,0,a[3],a[4]-1]];}
    else if(a[3]>=3){f.pt=.7;f.wall=1;}
    C.furniture.push(f);
  });
  /* 部門案子：部門試營運／開設後才會出現（sys-cyber3 擋），結案歸戶部門案量與收入 */
  [["cy3_comp","合規輔導年約",{aud:.6,tech:.4},[1,2],2,.35,{aud:"iso",tech:"log"},1.1],
   ["cy3_risk","風險評鑑與威脅建模",{aud:.5,tech:.5},[1,2],2,.3,{aud:"risk",tech:"log"},1.1],
   ["cy3_edr","EDR 端點防護導入",{tech:.8,sup:.2},[1,2],2,.4,{tech:"mon",sup:"succ"},1.1],
   ["cy3_net","NGFW 與邊界防禦健檢",{tech:.9,sup:.1},[1,2],2,.35,{tech:"mon",sup:"comm"},1.1],
   ["cy3_dfir","數位鑑識與事件調查",{tech:.9,sup:.1},[1,2],2,.3,{tech:"foren",sup:"comm"},1.2],
   ["cy3_vm","弱點掃描與修補追蹤",{tech:.8,sup:.2},[0,1,2],2,.35,{tech:"vuln",sup:"rep"},1],
   ["cy3_iam","IAM 與零信任導入",{tech:.8,sup:.2},[1,2],2,.4,{tech:"iam",sup:"succ"},1.2],
   ["cy3_gov","供應鏈資安治理輔導",{aud:.6,sup:.4},[2,3],3,.3,{aud:"pol",sup:"succ"},1.3],
   ["cy3_cti","威脅情資訂閱與暗網監控",{tech:.7,sup:.3},[1,2],3,.4,{tech:"log",sup:"rep"},1.2],
   ["cy3_red","紅隊全範圍演練",{tech:1},[2,3],3,.45,{tech:"red"},1.4],
   ["cy3_appsec","AppSec 與 API 安全檢測",{tech:.9,sup:.1},[1,2],3,.35,{tech:"api",sup:"rep"},1.3],
   ["cy3_cloud","雲端安全健檢 CSPM",{tech:.9,sup:.1},[2,3],3,.4,{tech:"cspm",sup:"succ"},1.4],
   ["cy3_aisec","AI 模型安全評估",{tech:.9,sup:.1},[2,3],4,.35,{tech:"prompt",sup:"rep"},1.6],
   ["cy3_ot","OT 工控安全健檢",{tech:.9,sup:.1},[2,3],4,.4,{tech:"scada",sup:"succ"},1.6]
  ].forEach(function(a){
    C.contracts.push({id:a[0],name:a[1],need:a[2],sizes:a[3],lv:a[4],sign:a[5],want:a[6],rate:a[7]});
  });
  /* 賣的服務補部門型收入 */
  C.goods.push(
    {id:"govann",name:"合規輔導年約",d:"GRC 部門陪客戶過 ISO、個資法和資安法，一年一約"},
    {id:"penproj",name:"滲透與紅隊專案",d:"紅隊部門假裝駭客打客戶，報告越痛客戶越服氣"},
    {id:"cloudchk",name:"雲端與 AI 健檢",d:"雲端、AppSec、AI 安全部門的健檢專案，後期主力收入"});
  /* 部門指標 */
  C.kpis.push(
    {id:"dept",name:"已開設部門",f:" 個",tip:"正式開設的部門數（六大系共 22 個）。試營運收入半額，開設後全額＋整合加成。",
      get:function(){return typeof cy3Kpi==="function"?cy3Kpi("dept"):null;}},
    {id:"deptrev",name:"部門月收入",f:"money",tip:"上個月各部門帶進來的收入（部門服務＋部門案子）。",
      get:function(){return typeof cy3Kpi==="function"?cy3Kpi("rev"):null;}});
  /* 玩法說明補一列部門 */
  C.tutorial.guide.l.push(["部門樹","六大系 22 個部門分事業等級解鎖：小型 SOC 先有 SOC 監控、事件應變 DFIR、資安意識；成長加 GRC、滲透、弱點管理、IAM；後期紅隊、CTI、雲端、DevSecOps、AI 安全、OT 工控。蓋好部門空間、招到主力職位先試營運（收入半額），付開設成本後全額＋加成（CTI 強化情資、DFIR 強化救援、紅隊強化演練、GRC 強化通報與成熟度輔導）。到「防禦技術 → 部門總覽」看條件。",1]);
})();
