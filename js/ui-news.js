"use strict";
/* ================= 事件報紙：復古報紙版面＋中央主圖 =================
   每次事件發生，彈窗變成舊報紙：報頭依職業、粗黑標題=事件標題、
   中央主圖=事件主軸（程式繪製灰階像素插圖，網點半色調＋紙紋，
   依職業＋部門/科別＋類型＋標題關鍵字對應場景）、兩側欄位=內文、
   選項=報紙風按鈕。套用所有走 UI.showEvent 的事件（含五職業各100）。 */
var NEWS_PAPER={vet:["醫院日報","THE HOSPITAL CHRONICLE"],cyber:["資安快報","THE SECURITY CHRONICLE"],
 inn:["旅宿時報","THE GRAND HOTEL TIMES"],soft:["軟體日報","THE SOFTWARE CHRONICLE"],
 aico:["AI 前沿","THE AI FRONTIER"],food:["餐飲日報","THE GOURMET CHRONICLE"],
 farm:["田園時報","THE FARM CHRONICLE"],build:["營建日報","THE BUILDER CHRONICLE"],
 ship:["物流快報","THE LOGISTICS CHRONICLE"],toy:["玩具時報","THE TOY CHRONICLE"],
 esport:["電競快報","THE ESPORTS CHRONICLE"],edu:["教育時報","THE EDUCATION CHRONICLE"],
 space:["太空前沿","THE SPACE FRONTIER"]};
var NEWS_SUB={"危機":"突發狀況考驗應變，管理層必須立刻拍板","里程碑":"值得登上頭版的一刻，全體同仁與有榮焉",
 "季節":"時令變化牽動營運，現場已繃緊神經","連鎖":"事件餘波未平，後續發展備受關注","日常":"看似平常的一天，藏著不平常的抉擇"};
/* 部門/科別 → 主圖場景 */
var NEWS_DEPT={
 vet:{gim:"clinic",fam:"clinic",cardio:"heart",cvs:"heart",gi:"clinic",pulm:"lungs",neph:"dialysis",endo:"lab",hemeonc:"lab",rheum:"bone",infect:"virus",neuro:"brain",neurosurg:"brain",geri:"ward",dementia:"ward",gensurg:"surgery",ortho:"bone",uro:"surgery",breast:"clinic",obgyn:"baby",repro:"baby",nicu:"baby",peds:"baby",ent:"ear",ophth:"eye",derm:"skin",psych:"couch",sleep:"couch",rehab:"rehab",emerg:"ambulance",trauma:"ambulance",anes:"surgery",dent:"tooth",peddent:"tooth",orthod:"tooth",oms:"tooth",prostho:"tooth",tcmint:"tcm",tcmgyn:"tcm",acu:"tcm",pharmacy:"pharmacy",healthmgmt:"doc",critical:"icu",nursing:"nurse",labmed:"lab",pathanat:"lab",genetics:"lab",raddx:"xray",proton:"xray",social:"people",intlmed:"people",transplant:"surgery"},
 cyber:{soc:"soc",edr:"shield",net:"network",dfir:"forensic",aware:"class",vm:"bug",iam:"key",comp:"doc",risk:"radar",pent:"hacker",red:"hacker",cti:"radar",appsec:"code",cloud:"cloud",infra:"server",crypto:"lock",gov:"doc",phys:"camera",ot:"factory",aisec:"robotshield",devsec:"code",rev:"bug"},
 inn:{front:"frontdesk",concierge:"bell",operator:"phone",hk:"housekeep",pa:"housekeep",laundry:"laundry",lost:"suitcase",floral:"garden",buffet:"restaurant",cafe:"cafe",resvctr:"phone",revenue:"chart",kids:"kids",shops:"shop",mech:"engine",weak:"engine",finance:"doc",purch:"warehouse",warehouse:"warehouse",hr:"people",security:"camera",it:"server",exec:"suite",cnrest:"restaurant",westrest:"restaurant",bar:"bar",rmsvc:"suite",banquet:"banquet",bakery:"bakery",stew:"kitchen",fitness:"pool",spatherapy:"spa",carp:"workshop",energy:"engine",nightaudit:"doc",cnkit:"kitchen",jpkit:"kitchen",westkit:"kitchen",banqkit:"kitchen",butcher:"kitchen",empcant:"cafe",jprest:"restaurant",sales:"handshake",mktpr:"camera"},
 soft:{arch:"whiteboard",dist:"network",datast:"database",nfr:"gauge",ddd:"map",oop:"blocks",patterns:"blocks",api:"api",uiux:"ux",hci:"ux",code:"code",state:"flow",testable:"bug",secdesign:"shield",perf:"gauge",oper:"server"},
 aico:{collect:"datapipe",clean:"datapipe",label:"label",pipe:"datapipe",select:"chart",finetune:"robot",eval:"chart",trainflow:"gpu",compress:"gpu",serve:"server",rag:"books",monitor:"soc",prodeng:"ux",integr:"api",qa:"bug",compute:"gpu",aisec:"robotshield",govern:"doc",bizdev:"handshake",pmdept:"doc",cs:"handshake"}};
var NEWS_CO_SCENE={vet:"clinic",cyber:"hacker",inn:"frontdesk",soft:"whiteboard",aico:"robot"};
/* 標題/內文關鍵字 → 場景（優先於部門，讓主圖貼事件主軸） */
var NEWS_KW=[
 [/救護車|大量傷患|急診|檢傷/,"ambulance"],[/手術|開刀|移植|麻醉/,"surgery"],[/產房|生產(?!系統|環境)|嬰兒|新生兒|孕婦/,"baby"],
 [/洗腎|透析/,"dialysis"],[/心臟|心導管|胸痛/,"heart"],[/流感|病毒|感染|疫情|腸病毒/,"virus"],[/牙科|植牙|牙痛/,"tooth"],
 [/眼睛|眼科|視力/,"eye"],[/藥局|藥師|藥品|處方/,"pharmacy"],[/X光|醫學影像|放射|斷層/,"xray"],[/加護|重症|呼吸器/,"icu"],
 [/針灸|中醫|三伏貼/,"tcm"],[/復健|物理治療/,"rehab"],[/健保|核刪|評鑑|稽核|問卷|合規|法規|訴訟|合約/,"doc"],
 [/勒索|駭客|入侵|後門|暗網|釣魚|深偽|越獄|注入攻擊/,"hacker"],[/告警|SIEM|SOC|監控|看板|漂移/,"soc"],
 [/雲端|儲存桶|金鑰外洩/,"cloud"],[/漏洞|CVSS|bug|測試|flaky|誤報/,"bug"],[/密碼|帳號|權限|憑證|鑰匙/,"key"],
 [/婚宴|婚禮|宴會/,"banquet"],[/泳池|溫泉|水質/,"pool"],[/Spa|芳療|按摩/,"spa"],[/醉客|酒吧|調酒/,"bar"],
 [/客房|床蝨|打掃|房務|床單/,"housekeep"],[/櫃檯|入住|退房|超賣|No-show|住客/,"frontdesk"],[/餐廳|百匯|早餐|上菜/,"restaurant"],
 [/廚房|廚師|烘焙|麵包/,"kitchen"],[/颱風|暴雨|淹水|天氣/,"storm"],[/行李|失物/,"suitcase"],[/洗衣/,"laundry"],
 [/資料庫|主庫|Sharding|Redis/,"database"],[/Kafka|微服務|分散式|腦裂|節點/,"network"],[/白板|架構|事件風暴/,"whiteboard"],
 [/API|介面|版本/,"api"],[/UX|改版|使用者|介面設計/,"ux"],[/部署|上線|回滾|發布/,"deploy"],[/效能|壓測|瓶頸|回應變慢/,"gauge"],
 [/GPU|算力|訓練|Loss|模型|微調|幻覺/,"gpu"],[/標註|資料集|語料|去重/,"label"],[/RAG|知識庫|檢索/,"books"],
 [/Agent|機器人|Deepfake|合成資料/,"robot"],[/挖角|離職|招募|面試|人力/,"people"],[/大單|續約|POC|簽約|握手/,"handshake"],
 [/獎|冠軍|破紀錄|第一|里程碑|週年|破十萬|破萬/,"trophy"],[/咖啡/,"cafe"],[/機房|伺服器|主機|叢集/,"server"],
 [/相機|監視|KOL|媒體|採訪|新聞|發布會/,"camera"],[/錢|收入|漲價|月費|成本|預算|投資|募資/,"money"]];
function newsSceneFor(co,dept,type,title,text){
  /* 標題關鍵字優先（事件主軸）→ 部門場景 → 內文關鍵字 → 職業預設 */
  for(var i=0;i<NEWS_KW.length;i++)if(NEWS_KW[i][0].test(title||""))return NEWS_KW[i][1];
  if(dept&&NEWS_DEPT[co]&&NEWS_DEPT[co][dept])return NEWS_DEPT[co][dept];
  for(var j=0;j<NEWS_KW.length;j++)if(NEWS_KW[j][0].test(text||""))return NEWS_KW[j][1];
  return NEWS_CO_SCENE[co]||"office";
}
var NEWS_CAPTION={ambulance:"救護車抵達急診門口，醫護人員嚴陣以待",surgery:"手術室無影燈下，團隊屏息以待",baby:"產房與新生兒照護區傳來好消息與挑戰",
 dialysis:"洗腎室排程緊湊，護理人員來回奔走",heart:"心臟監測螢幕跳動著關鍵數字",virus:"防疫人員全面戒備，消毒作業不停歇",tooth:"牙科診療椅前，療程正要開始",
 eye:"眼科檢查室裡，精密儀器對準焦點",pharmacy:"藥局櫃檯前，藥師逐筆核對處方",xray:"影像判讀室，片子在燈箱上亮起",icu:"加護病房監護儀整夜未曾停歇",
 tcm:"中醫診間藥櫃飄著淡淡藥香",rehab:"復健室裡，病人一步步找回力量",doc:"文件堆滿桌面，每一頁都關係重大",hacker:"兜帽身影坐在螢幕牆前，威脅迫在眉睫",
 soc:"戰情室大螢幕告警不斷，值班人員盯緊每一筆",cloud:"雲端架構圖上，異常流量悄悄攀升",bug:"白板上圈滿問題，團隊逐一拆解",key:"權限與帳號盤點，鑰匙該交給誰",
 banquet:"宴會廳燈火通明，賓客即將入席",pool:"泳池水面波光粼粼，水質檢測進行中",spa:"芳療室靜謐安詳，預約表排得滿滿",bar:"吧檯燈光昏黃，夜還很長",
 housekeep:"房務推車停在走廊，客房整理分秒必爭",frontdesk:"櫃檯前旅客往來，第一印象就在此刻",restaurant:"餐廳出餐口熱氣騰騰，服務人員穿梭其間",
 kitchen:"廚房爐火正旺，主廚盯著每一道菜",storm:"窗外風雨交加，營運面臨考驗",suitcase:"行李與失物招領處，故事各有主人",laundry:"洗衣房機器轟隆，布巾堆成小山",
 database:"資料庫機櫃指示燈閃爍，查詢量節節攀升",network:"節點連線圖錯綜複雜，一處斷裂全盤受影響",whiteboard:"架構白板前爭論不休，方案逐漸成形",
 api:"介面串接圖上，兩端系統等待接通",ux:"原型牆貼滿線框稿，使用者流程反覆推敲",deploy:"部署倒數計時，上線按鈕即將按下",gauge:"效能儀表逼近紅線，瓶頸呼之欲出",
 gpu:"GPU 叢集全速運轉，訓練曲線牽動人心",label:"標註台前，資料一筆筆被賦予意義",books:"知識庫書牆高聳，檢索結果決定答案品質",
 robot:"AI 助理站在螢幕前，能力與風險並存",people:"團隊齊聚會議室，人事動向牽動士氣",handshake:"雙方握手言歡，合作能否長久就看這一步",
 trophy:"榮耀時刻到來，彩帶與掌聲齊飛",cafe:"咖啡香瀰漫，喘息之間藏著轉機",server:"機房冷氣嗡嗡作響，指示燈如星河閃爍",
 camera:"鎂光燈聚焦，所有目光都在這裡",money:"帳本攤開在桌上，數字說了算",clinic:"診間門外候診人潮，叫號聲此起彼落",lungs:"呼吸照護區，氧氣與監測不曾中斷",
 bone:"骨科診間，X 光片顯示關鍵部位",brain:"神經科檢查進行中，腦波圖緩緩描繪",ward:"病房走廊安靜，護理站燈火通明",nurse:"護理站交班時刻，紀錄一筆不漏",
 lab:"檢驗室試管排列整齊，結果即將出爐",ear:"耳鼻喉科診間，檢查儀器就定位",skin:"皮膚科診間，病灶在燈下無所遁形",couch:"諮商室沙發上，對話緩緩展開",
 shield:"防護盾牌高舉，攻擊被擋在門外",network2:"",forensic:"鑑識實驗室裡，證據逐一封存",class:"訓練教室座無虛席，資安意識從這裡開始",
 radar:"威脅情資雷達掃描中，暗處動靜盡收眼底",code:"螢幕上程式碼滾動，問題藏在細節裡",lock:"加密鎖頭緊閉，密鑰保管至關重要",camera2:"",
 factory:"產線運轉中，工控系統不容有失",robotshield:"AI 防線築起，攻防在看不見的地方進行",bell:"禮賓櫃檯服務鈴響起，貴賓需求即刻響應",
 phone:"電話鈴聲不斷，訂房與詢問接踵而至",garden:"花藝與庭園維護，門面煥然一新",chart:"收益圖表起伏，數字背後是策略",kids:"親子區笑聲不斷，安全把關不可鬆懈",
 shop:"賣店貨架整齊，伴手禮是門面也是收入",engine:"機電室管線交錯，維修人員鑽進鑽出",warehouse:"倉庫貨架高聳，盤點與出貨同步進行",
 suite:"行政樓層套房，貴賓體驗再升級",bakery:"烘焙坊香氣四溢，新鮮出爐最搶手",workshop:"木工坊鋸聲陣陣，修繕工程進行中",map:"領域地圖攤開，邊界劃分引發討論",
 blocks:"模組積木堆疊，結構好壞決定未來",flow:"資料流向圖單向奔流，狀態一目了然",datapipe:"資料管線匯流成河，品質決定模型上限",
 office:"辦公室日常，抉擇就在眼前"};
/* ---------- 主圖繪製（灰階像素＋網點半色調） ---------- */
function newsHash(s){var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
function newsDraw(cv,scene,type,seedStr){
  var x=cv.getContext("2d"),W=420,H=240,seed=newsHash(seedStr||scene);if(cv.width!==W||cv.height!==H)x.setTransform(cv.width/W,0,0,cv.height/H,0,0);
  function rnd(){seed=(Math.imul(seed,1103515245)+12345)>>>0;return seed/4294967296;}
  var INK="#1c1a17",D="#3a372f",M="#6f6a5e",L="#a49c8a",P="#d8d0ba",BG="#c9c0a4";
  function R(a,b,w,h,c){x.fillStyle=c;x.fillRect(a|0,b|0,w|0,h|0);}
  function person(px,py,s,coat,hat){ /* 像素人物：頭、身、腿 */
    R(px-3*s,py-14*s,6*s,6*s,L);R(px-3*s,py-14*s,6*s,2*s,INK);
    if(hat)R(px-5*s,py-15*s,10*s,2*s,INK);
    R(px-4*s,py-8*s,8*s,9*s,coat||D);R(px-4*s,py+1*s,3*s,7*s,INK);R(px+1*s,py+1*s,3*s,7*s,INK);}
  function screen(px,py,w,h,lines){R(px,py,w,h,INK);R(px+3,py+3,w-6,h-6,D);
    for(var i=0;i<(lines||5);i++)R(px+6,py+6+i*((h-12)/(lines||5)),(w-14)*(.35+rnd()*.6),2,rnd()>.25?P:M);}
  function window_(px,py,w,h){R(px,py,w,h,INK);R(px+3,py+3,w-6,h-6,P);R(px+w/2-1,py+3,2,h-6,INK);R(px+3,py+h/2-1,w-6,2,INK);}
  function bed(px,py,w){R(px,py,w,8,L);R(px,py-8,14,8,P);R(px,py+8,4,10,INK);R(px+w-4,py+8,4,10,INK);R(px,py-3,w,3,M);}
  function cross(px,py,s,c){R(px-s,py-s/3,2*s,2*s/3,c||INK);R(px-s/3,py-s,2*s/3,2*s,c||INK);}
  function shield(px,py,s){x.fillStyle=D;x.beginPath();x.moveTo(px,py-s);x.lineTo(px+s*.8,py-s*.6);x.lineTo(px+s*.8,py+s*.2);
    x.lineTo(px,py+s);x.lineTo(px-s*.8,py+s*.2);x.lineTo(px-s*.8,py-s*.6);x.closePath();x.fill();
    x.strokeStyle=INK;x.lineWidth=3;x.stroke();cross(px,py-s*.05,s*.38,P);}
  function rack(px,py,w,h){R(px,py,w,h,INK);for(var i=0;i<6;i++){R(px+4,py+5+i*(h-8)/6,w-8,(h-8)/6-4,D);
    for(var j=0;j<4;j++)R(px+7+j*8,py+8+i*(h-8)/6,3,3,rnd()>.3?P:M);}}
  function desk(px,py,w){R(px,py,w,6,D);R(px+3,py+6,5,20,INK);R(px+w-8,py+6,5,20,INK);}
  /* 背景：牆面網點漸層＋地板 */
  R(0,0,W,H,BG);for(var gy=0;gy<H*.72;gy+=6)for(var gx=(gy/6%2)*3;gx<W;gx+=6)
    if(rnd()>.55+gy/(H*2))R(gx,gy,2,2,M);
  R(0,H*.72,W,H*.28,M);for(var fx=0;fx<W;fx+=26)R(fx,H*.72,2,H*.28,D);
  R(0,H*.72,W,3,INK);
  var cx=W/2,fl=H*.72;
  switch(scene){
   case "hacker": /* 兜帽駭客＋螢幕牆（比照使用者參考圖主軸） */
     screen(26,26,86,58,7);screen(W-112,26,86,58,7);screen(52,96,64,42,5);screen(W-116,96,64,42,5);
     x.fillStyle=INK;x.beginPath();x.moveTo(cx,44);x.quadraticCurveTo(cx+52,52,cx+58,fl);x.lineTo(cx-58,fl);
     x.quadraticCurveTo(cx-52,52,cx,44);x.fill();
     x.fillStyle="#0d0c0a";x.beginPath();x.ellipse(cx,86,26,30,0,0,7);x.fill();
     R(cx-16,80,10,3,P);R(cx+7,80,10,3,P); /* 眼睛反光 */
     desk(cx-72,fl-16,144);screen(cx-34,fl-52,68,38,5);
     for(var i=0;i<26;i++)R(14+rnd()*(W-28),10+rnd()*120,2,7,rnd()>.5?D:M);break;
   case "soc": screen(30,24,W-60,86,8);desk(50,fl-14,W-100);person(cx-70,fl-8,1.15,D);person(cx+6,fl-8,1.15,INK);person(cx+78,fl-8,1.15,M);
     R(30,24,W-60,8,INK);for(var i2=0;i2<9;i2++)R(44+i2*((W-88)/9),26,10,4,i2%3?P:"#efe6c8");break;
   case "ambulance": R(52,fl-64,220,52,P);R(272,fl-44,58,32,P);R(282,fl-40,30,20,D);R(52,fl-64,220,6,INK);
     cross(140,fl-44,17,"#4a4438");R(60,fl-30,196,7,D);
     [96,238,300].forEach(function(wx){x.fillStyle=INK;x.beginPath();x.arc(wx,fl-8,15,0,7);x.fill();
       x.fillStyle=L;x.beginPath();x.arc(wx,fl-8,6,0,7);x.fill();});
     R(96,fl-76,26,10,INK);R(100,fl-74,8,6,P);R(112,fl-74,8,6,M);
     window_(W-86,26,58,52);cross(W-57,52,12,D);person(40,fl-4,1.2,P);break;
   case "surgery": case "icu": bed(cx-90,fl-26,180);screen(cx+96,40,66,52,4);
     x.fillStyle=INK;x.beginPath();x.moveTo(cx-8,18);x.lineTo(cx+8,18);x.lineTo(cx+42,58);x.lineTo(cx-42,58);x.closePath();x.fill();
     R(cx-42,56,84,7,P);for(var li=0;li<7;li++)R(cx-36+li*12,58,5,3,INK);
     person(cx-118,fl-4,1.3,P,1);person(cx+122,fl-4,1.3,P,1);cross(48,44,13,D);break;
   case "baby": bed(cx-110,fl-24,150);R(cx+52,fl-34,74,30,P);R(cx+52,fl-34,74,5,INK);
     for(var b2=0;b2<6;b2++)R(cx+58+b2*12,fl-29,3,20,M);
     x.fillStyle=L;x.beginPath();x.arc(cx+89,fl-40,11,0,7);x.fill();R(cx+78,fl-52,22,5,INK);
     person(cx-136,fl-4,1.25,P);person(cx+150,fl-4,1.25,D);cross(cx,42,14,D);break;
   case "clinic": case "ward": case "nurse": bed(56,fl-24,150);bed(W-206,fl-24,150);
     window_(cx-34,28,68,62);cross(cx,58,13,D);person(cx-8,fl-4,1.3,P);R(cx+18,fl-34,4,30,INK);R(cx+12,fl-40,16,10,L);break;
   case "heart": screen(cx-80,30,160,104,3);x.strokeStyle=P;x.lineWidth=4;x.beginPath();
     var pts=[[0,0],[26,0],[36,-22],[48,18],[58,0],[92,0],[102,-30],[114,14],[124,0],[150,0]];
     pts.forEach(function(p,i3){var px2=cx-75+p[0],py2=84+p[1];i3?x.lineTo(px2,py2):x.moveTo(px2,py2);});x.stroke();
     person(cx-128,fl-4,1.25,P);person(cx+128,fl-4,1.25,D);break;
   case "lungs": case "brain": case "bone": case "eye": case "ear": case "skin":
     R(cx-62,24,124,128,P);R(cx-62,24,124,6,INK);
     if(scene==="lungs"){x.fillStyle=D;x.beginPath();x.ellipse(cx-30,92,24,40,.25,0,7);x.fill();
       x.beginPath();x.ellipse(cx+30,92,24,40,-.25,0,7);x.fill();R(cx-3,44,6,44,INK);}
     else if(scene==="brain"){x.fillStyle=M;x.beginPath();x.ellipse(cx,86,42,32,0,0,7);x.fill();
       x.strokeStyle=INK;x.lineWidth=3;for(var br=0;br<5;br++){x.beginPath();x.arc(cx-24+br*13,72+(br%2)*24,10,0,4);x.stroke();}}
     else if(scene==="bone"){x.save();x.translate(cx,88);x.rotate(.7);R(-9,-52,18,104,L);
       [[-12,-52],[12,-52],[-12,52],[12,52]].forEach(function(p){x.fillStyle=L;x.beginPath();x.arc(p[0],p[1],13,0,7);x.fill();});
       R(-2,-40,4,80,M);x.restore();}
     else if(scene==="eye"){x.fillStyle=P;x.beginPath();x.ellipse(cx,88,52,28,0,0,7);x.fill();x.strokeStyle=INK;x.lineWidth=4;x.stroke();
       x.fillStyle=D;x.beginPath();x.arc(cx,88,17,0,7);x.fill();x.fillStyle=INK;x.beginPath();x.arc(cx,88,8,0,7);x.fill();}
     else if(scene==="ear"){x.strokeStyle=D;x.lineWidth=11;x.beginPath();x.arc(cx,84,34,-1.2,2.4);x.stroke();
       x.lineWidth=7;x.beginPath();x.arc(cx+4,88,17,-1,2.2);x.stroke();}
     else{for(var sk=0;sk<16;sk++){x.fillStyle=sk%3?M:D;x.beginPath();x.arc(cx-42+rnd()*84,48+rnd()*84,3+rnd()*7,0,7);x.fill();}}
     person(cx-118,fl-4,1.25,P);person(cx+118,fl-4,1.25,D);break;
   case "tooth": x.fillStyle=P;x.beginPath();x.moveTo(cx-38,52);x.quadraticCurveTo(cx,34,cx+38,52);
     x.quadraticCurveTo(cx+44,96,cx+26,140);x.quadraticCurveTo(cx+12,104,cx,104);x.quadraticCurveTo(cx-12,104,cx-26,140);
     x.quadraticCurveTo(cx-44,96,cx-38,52);x.fill();x.strokeStyle=INK;x.lineWidth=4;x.stroke();
     R(cx+18,58,14,10,M);person(cx-112,fl-4,1.25,P);desk(cx+70,fl-14,86);break;
   case "pharmacy": case "tcm": case "books":
     for(var sh=0;sh<3;sh++){R(52,34+sh*44,W-104,6,INK);
       for(var bt=0;bt<11;bt++){var bh=18+rnd()*16;R(62+bt*((W-124)/11),34+sh*44-bh,13,bh,bt%3?D:M);R(65+bt*((W-124)/11),34+sh*44-bh+4,7,6,P);}}
     desk(cx-80,fl-12,160);person(cx,fl-4,1.25,P);if(scene!=="books")cross(W-52,40,11,D);break;
   case "lab": case "forensic": desk(52,fl-16,W-104);
     for(var tb=0;tb<7;tb++){var tx=78+tb*((W-156)/6);R(tx,fl-58,12,42,L);R(tx+2,fl-58+14+rnd()*14,8,26,tb%2?D:M);R(tx-2,fl-62,16,5,INK);}
     screen(W-118,26,72,50,5);person(66,fl-4,1.2,P);break;
   case "xray": R(cx-70,22,140,132,INK);R(cx-62,30,124,116,D);
     x.fillStyle=P;for(var rb=0;rb<5;rb++){x.beginPath();x.ellipse(cx,58+rb*19,40-rb*3,9,0,0,Math.PI);x.fill();}
     R(cx-4,36,8,104,P);person(cx-122,fl-4,1.25,P);person(cx+122,fl-4,1.25,D);break;
   case "dialysis": bed(52,fl-24,170);R(252,fl-96,86,96,P);R(252,fl-96,86,7,INK);screen(264,fl-84,62,40,4);
     x.strokeStyle=D;x.lineWidth=4;x.beginPath();x.moveTo(210,fl-30);x.quadraticCurveTo(240,fl-64,264,fl-52);x.stroke();
     x.beginPath();x.moveTo(210,fl-18);x.quadraticCurveTo(244,fl-34,264,fl-30);x.stroke();person(40,fl-4,1.2,P);break;
   case "virus": for(var vi=0;vi<6;vi++){var vx=70+rnd()*(W-140),vy=44+rnd()*96,vr=16+rnd()*20;
       x.strokeStyle=D;x.lineWidth=4;for(var sp=0;sp<8;sp++){var an=sp/8*6.28;x.beginPath();
         x.moveTo(vx+Math.cos(an)*vr,vy+Math.sin(an)*vr);x.lineTo(vx+Math.cos(an)*(vr+11),vy+Math.sin(an)*(vr+11));x.stroke();
         x.fillStyle=INK;x.beginPath();x.arc(vx+Math.cos(an)*(vr+13),vy+Math.sin(an)*(vr+13),3.5,0,7);x.fill();}
       x.fillStyle=M;x.beginPath();x.arc(vx,vy,vr,0,7);x.fill();x.fillStyle=D;x.beginPath();x.arc(vx-5,vy-4,4,0,7);x.fill();}
     person(cx,fl-2,1.35,P,1);shield(cx+92,fl-46,30);break;
   case "rehab": R(70,fl-70,6,70,INK);R(W-76,fl-70,6,70,INK);R(70,fl-70,W-146,6,D);R(70,fl-44,W-146,5,M);
     person(cx-16,fl-2,1.35,M);person(cx+52,fl-2,1.25,P);window_(cx-36,24,72,48);break;
   case "couch": R(cx-110,fl-44,220,30,D);R(cx-122,fl-62,26,52,INK);R(cx+96,fl-62,26,52,INK);R(cx-110,fl-66,220,26,M);
     person(cx-52,fl-34,1.1,L);person(cx+118,fl-4,1.25,P);window_(cx-40,22,80,54);break;
   case "shield": case "robotshield": shield(cx,88,58);screen(34,34,84,60,6);screen(W-118,34,84,60,6);
     if(scene==="robotshield"){R(cx-20,58,40,34,INK);R(cx-12,70,8,8,P);R(cx+5,70,8,8,P);R(cx-3,44,6,14,INK);}
     person(cx-104,fl-4,1.2,D);person(cx+104,fl-4,1.2,D);break;
   case "server": case "gpu": rack(56,30,76,fl-30);rack(cx-38,22,76,fl-22);rack(W-132,30,76,fl-30);
     if(scene==="gpu"){R(cx-30,44,60,34,INK);R(cx-22,52,44,18,M);for(var gp=0;gp<5;gp++)R(cx-18+gp*9,56,4,10,P);}
     person(cx+112,fl-4,1.15,D);break;
   case "cloud": x.fillStyle=P;[[cx-70,86,44],[cx-16,66,56],[cx+48,84,42],[cx+2,98,52]].forEach(function(c){
       x.beginPath();x.arc(c[0],c[1],c[2],0,7);x.fill();});
     x.strokeStyle=INK;x.lineWidth=4;x.beginPath();x.moveTo(cx-104,124);x.lineTo(cx+104,124);x.stroke();
     screen(40,fl-66,86,52,5);screen(W-126,fl-66,86,52,5);person(cx,fl-2,1.25,D);break;
   case "network": case "flow": case "datapipe":
     var nodes=[[cx,52],[cx-118,84],[cx+118,84],[cx-70,140],[cx+70,140],[cx,128]];
     x.strokeStyle=D;x.lineWidth=4;[[0,1],[0,2],[0,5],[1,3],[2,4],[3,5],[4,5],[1,2]].forEach(function(e){
       x.beginPath();x.moveTo(nodes[e[0]][0],nodes[e[0]][1]);x.lineTo(nodes[e[1]][0],nodes[e[1]][1]);x.stroke();});
     nodes.forEach(function(n,ni){R(n[0]-24,n[1]-15,48,30,ni?D:INK);R(n[0]-16,n[1]-7,32,4,P);R(n[0]-16,n[1]+2,22,4,L);});
     person(cx-150,fl-4,1.15,D);person(cx+150,fl-4,1.15,D);break;
   case "database": [0,1,2].forEach(function(di){var dx=92+di*104;
       x.fillStyle=di===1?D:M;x.beginPath();x.ellipse(dx,58,40,15,0,0,7);x.fill();R(dx-40,58,80,76,di===1?D:M);
       x.beginPath();x.ellipse(dx,134,40,15,0,0,7);x.fill();x.strokeStyle=INK;x.lineWidth=3;
       [84,108].forEach(function(yy){x.beginPath();x.ellipse(dx,yy,40,13,0,0,Math.PI);x.stroke();});});
     person(cx,fl-2,1.25,INK);break;
   case "whiteboard": case "map": R(56,26,W-112,116,P);R(56,26,W-112,7,INK);
     x.strokeStyle=D;x.lineWidth=4;[[110,70,150,70],[150,70,150,104],[150,104,220,104],[220,104,220,66],[220,66,300,66]].forEach(function(l){
       x.beginPath();x.moveTo(l[0],l[1]);x.lineTo(l[2],l[3]);x.stroke();});
     [[86,52],[196,86],[282,48],[120,112]].forEach(function(bx){R(bx[0],bx[1],44,26,L);R(bx[0],bx[1],44,4,INK);});
     person(cx-96,fl-4,1.25,D);person(cx+30,fl-4,1.25,INK);person(cx+118,fl-4,1.25,M);break;
   case "code": case "bug": screen(cx-118,24,236,122,9);
     if(scene==="bug"){x.fillStyle=INK;x.beginPath();x.ellipse(cx,88,30,36,0,0,7);x.fill();
       x.strokeStyle=INK;x.lineWidth=5;for(var lg=0;lg<3;lg++){x.beginPath();x.moveTo(cx-26,66+lg*22);x.lineTo(cx-58,52+lg*26);x.stroke();
         x.beginPath();x.moveTo(cx+26,66+lg*22);x.lineTo(cx+58,52+lg*26);x.stroke();}
       R(cx-3,52,6,72,P);R(cx-14,64,8,8,P);R(cx+7,64,8,8,P);}
     desk(cx-90,fl-12,180);person(cx-132,fl-4,1.2,D);person(cx+132,fl-4,1.2,D);break;
   case "api": R(64,58,120,72,D);R(W-184,58,120,72,INK);screen(76,68,96,52,5);screen(W-172,68,96,52,5);
     R(184,86,52,16,M);R(224,78,18,32,INK);for(var ap=0;ap<4;ap++)R(190+ap*13,90,6,8,P);
     person(cx,fl-2,1.25,D);break;
   case "ux": R(cx-96,22,72,132,P);R(cx-96,22,72,10,INK);R(cx-86,42,52,34,L);R(cx-86,84,52,7,M);R(cx-86,98,38,7,M);R(cx-86,126,52,16,D);
     R(cx+28,22,72,132,P);R(cx+28,22,72,10,INK);for(var ux2=0;ux2<4;ux2++)R(cx+38,42+ux2*27,52,18,ux2%2?L:M);
     person(cx-140,fl-4,1.2,D);person(cx+140,fl-4,1.2,INK);break;
   case "deploy": x.fillStyle=D;x.beginPath();x.moveTo(cx,20);x.quadraticCurveTo(cx+34,66,cx+28,124);x.lineTo(cx-28,124);
     x.quadraticCurveTo(cx-34,66,cx,20);x.fill();x.fillStyle=P;x.beginPath();x.arc(cx,72,15,0,7);x.fill();
     x.fillStyle=INK;x.beginPath();x.moveTo(cx-28,104);x.lineTo(cx-58,148);x.lineTo(cx-26,140);x.closePath();x.fill();
     x.beginPath();x.moveTo(cx+28,104);x.lineTo(cx+58,148);x.lineTo(cx+26,140);x.closePath();x.fill();
     x.fillStyle=M;x.beginPath();x.moveTo(cx-14,126);x.lineTo(cx,168);x.lineTo(cx+14,126);x.closePath();x.fill();
     screen(36,fl-70,80,54,5);screen(W-116,fl-70,80,54,5);break;
   case "gauge": x.strokeStyle=INK;x.lineWidth=10;x.beginPath();x.arc(cx,118,76,Math.PI,0);x.stroke();
     x.strokeStyle=M;x.lineWidth=16;x.beginPath();x.arc(cx,118,64,Math.PI,Math.PI*1.55);x.stroke();
     x.strokeStyle=D;x.beginPath();x.arc(cx,118,64,Math.PI*1.55,Math.PI*1.86);x.stroke();
     x.strokeStyle=INK;x.lineWidth=6;x.beginPath();x.moveTo(cx,118);x.lineTo(cx+46,72);x.stroke();
     x.fillStyle=INK;x.beginPath();x.arc(cx,118,10,0,7);x.fill();
     person(cx-128,fl-4,1.2,D);person(cx+128,fl-4,1.2,D);break;
   case "robot": R(cx-42,52,84,72,D);R(cx-42,52,84,8,INK);R(cx-26,76,16,16,P);R(cx+11,76,16,16,P);
     R(cx-20,106,40,6,P);R(cx-4,28,8,24,INK);x.fillStyle=INK;x.beginPath();x.arc(cx,24,9,0,7);x.fill();
     R(cx-72,66,26,10,D);R(cx+46,66,26,10,D);R(cx-30,124,22,34,INK);R(cx+9,124,22,34,INK);
     screen(30,40,78,56,6);screen(W-108,40,78,56,6);person(cx-118,fl-4,1.15,M);person(cx+118,fl-4,1.15,M);break;
   case "label": R(cx-110,26,150,112,P);R(cx-110,26,150,6,INK);
     x.fillStyle=M;x.beginPath();x.arc(cx-58,74,24,0,7);x.fill();R(cx-92,104,96,26,D);
     x.strokeStyle=INK;x.lineWidth=4;x.strokeRect(cx-88,44,66,76);
     [[cx-88,44],[cx-22,44],[cx-88,120],[cx-22,120]].forEach(function(p){R(p[0]-5,p[1]-5,10,10,INK);});
     R(cx+58,52,74,44,L);x.fillStyle=INK;x.beginPath();x.arc(cx+72,66,7,0,7);x.fill();R(cx+86,60,36,5,D);R(cx+86,72,28,5,M);
     person(cx+96,fl-4,1.25,D);desk(cx-110,fl-12,170);break;
   case "chart": R(64,24,W-128,124,P);R(64,24,W-128,6,INK);
     [0,1,2,3,4,5].forEach(function(bi){var bh=26+bi*13+rnd()*12;R(92+bi*44,140-bh,26,bh,bi%2?D:M);});
     x.strokeStyle=INK;x.lineWidth=5;x.beginPath();x.moveTo(84,122);x.lineTo(176,88);x.lineTo(248,96);x.lineTo(332,48);x.stroke();
     person(cx-140,fl-4,1.2,D);person(cx+140,fl-4,1.2,INK);break;
   case "blocks": [[cx-92,fl-52,58,52],[cx-28,fl-52,58,52],[cx+36,fl-52,58,52],[cx-60,fl-104,58,52],[cx+4,fl-104,58,52],[cx-28,fl-156,58,52]]
     .forEach(function(b,bi){R(b[0],b[1],b[2],b[3],bi%2?M:D);R(b[0],b[1],b[2],6,INK);R(b[0]+10,b[1]+18,38,6,P);R(b[0]+10,b[1]+32,26,6,L);});
     person(cx-140,fl-4,1.2,INK);person(cx+140,fl-4,1.2,INK);break;
   case "frontdesk": case "bell": R(cx-130,fl-52,260,52,D);R(cx-130,fl-60,260,10,INK);
     for(var fd=0;fd<5;fd++)R(cx-112+fd*50,fl-40,34,28,M);
     x.fillStyle=P;x.beginPath();x.arc(cx-70,fl-66,13,Math.PI,0);x.fill();R(cx-86,fl-66,32,4,INK);
     screen(cx+52,fl-98,64,40,4);person(cx+6,fl-52,1.25,INK);person(cx-150,fl-4,1.2,M);person(cx+152,fl-4,1.2,M);
     window_(52,24,62,56);window_(W-114,24,62,56);break;
   case "housekeep": bed(52,fl-26,190);R(272,fl-78,66,86,D);R(280,fl-70,50,16,P);R(280,fl-48,50,16,L);R(280,fl-26,50,16,M);
     [286,326].forEach(function(wx){x.fillStyle=INK;x.beginPath();x.arc(wx,fl+2,9,0,7);x.fill();});
     person(262,fl-4,1.25,M);window_(70,24,74,58);break;
   case "restaurant": case "cafe": case "bakery":
     [110,210,310].forEach(function(tx2){R(tx2-42,fl-34,84,8,P);R(tx2-42,fl-34,84,3,INK);R(tx2-4,fl-26,8,26,INK);
       x.fillStyle=L;x.beginPath();x.arc(tx2,fl-42,17,Math.PI,0);x.fill();R(tx2-3,fl-64,6,7,INK);});
     person(62,fl-4,1.25,INK);person(W-62,fl-4,1.25,D);window_(cx-44,20,88,54);
     if(scene==="cafe"){R(cx-14,fl-96,28,20,P);x.strokeStyle=D;x.lineWidth=4;x.beginPath();x.arc(cx+20,fl-86,9,-1.2,1.2);x.stroke();}
     break;
   case "banquet": R(cx-150,fl-30,300,12,P);R(cx-150,fl-30,300,4,INK);
     for(var bn=0;bn<6;bn++){R(cx-132+bn*50,fl-44,26,14,L);R(cx-122+bn*50,fl-58,5,14,D);}
     x.strokeStyle=INK;x.lineWidth=4;x.beginPath();x.moveTo(cx-120,fl-30);x.quadraticCurveTo(cx,26,cx+120,fl-30);x.stroke();
     for(var bl=0;bl<7;bl++){x.fillStyle=bl%2?M:P;x.beginPath();x.arc(cx-108+bl*36,52+Math.sin(bl/6*Math.PI)*-16+22,11,0,7);x.fill();}
     person(cx-168,fl-4,1.2,INK);person(cx+168,fl-4,1.2,INK);break;
   case "bar": R(52,30,W-104,64,D);for(var bt2=0;bt2<12;bt2++){R(66+bt2*((W-132)/12),44-(bt2%3)*4,11,34-(bt2%3)*4,bt2%3?M:P);R(69+bt2*((W-132)/12),38-(bt2%3)*4,5,8,INK);}
     R(cx-140,fl-48,280,48,INK);R(cx-140,fl-56,280,9,D);person(cx-60,fl-48,1.2,P);person(cx+90,fl-4,1.25,M);break;
   case "kitchen": R(52,fl-58,W-104,58,D);for(var st=0;st<4;st++){x.fillStyle=INK;x.beginPath();x.arc(96+st*76,fl-44,17,0,7);x.fill();
       x.fillStyle=M;x.beginPath();x.arc(96+st*76,fl-44,8,0,7);x.fill();}
     [110,210,310].forEach(function(px3){R(px3-24,fl-92,48,26,L);R(px3-24,fl-92,48,5,INK);
       x.strokeStyle=M;x.lineWidth=4;x.beginPath();x.moveTo(px3-8,fl-98);x.quadraticCurveTo(px3-16,fl-116,px3-6,fl-128);x.stroke();});
     person(66,fl-4,1.3,P,1);person(W-66,fl-4,1.3,P,1);break;
   case "pool": case "spa": R(46,fl-56,W-92,56,L);R(46,fl-56,W-92,6,INK);
     x.strokeStyle=D;x.lineWidth=4;for(var wv=0;wv<4;wv++){x.beginPath();
       for(var wx2=56;wx2<W-56;wx2+=8)x.lineTo(wx2,fl-40+wv*11+Math.sin(wx2/22+wv)*3);x.stroke();}
     R(W-108,26,6,74,INK);x.fillStyle=D;x.beginPath();x.moveTo(W-152,34);x.lineTo(W-64,34);x.lineTo(W-108,8);x.closePath();x.fill();
     person(76,fl-56,1.1,D);if(scene==="spa"){bed(cx-70,fl-84,140);person(cx+96,fl-56,1.15,P);}break;
   case "laundry": [92,196,300].forEach(function(lx){R(lx-42,fl-96,84,96,P);R(lx-42,fl-96,84,7,INK);
       x.fillStyle=D;x.beginPath();x.arc(lx,fl-46,27,0,7);x.fill();x.fillStyle=L;x.beginPath();x.arc(lx,fl-46,19,0,7);x.fill();
       x.strokeStyle=M;x.lineWidth=5;x.beginPath();x.arc(lx,fl-46,12,rnd()*3,rnd()*3+3);x.stroke();});
     person(cx,fl-2,1.2,M);break;
   case "suite": bed(cx-120,fl-26,190);R(cx+86,fl-70,64,70,D);R(cx+96,fl-60,44,30,P);
     window_(cx-150,22,84,64);window_(cx+66,22,84,64);person(cx+40,fl-4,1.25,INK);break;
   case "kids": x.fillStyle=D;x.beginPath();x.moveTo(80,fl);x.lineTo(170,fl-92);x.lineTo(196,fl-92);x.lineTo(150,fl);x.closePath();x.fill();
     R(158,fl-108,64,16,M);[262,306,350].forEach(function(bx2,bi2){x.fillStyle=bi2%2?M:P;x.beginPath();x.arc(bx2,66+bi2*16,17,0,7);x.fill();});
     person(cx-40,fl-2,.95,M);person(cx+16,fl-2,.95,D);person(cx+96,fl-4,1.2,INK);break;
   case "garden": R(0,fl-8,W,8,D);for(var tr=0;tr<5;tr++){var trx=56+tr*78;R(trx-4,fl-56,8,48,INK);
       x.fillStyle=tr%2?D:M;x.beginPath();x.arc(trx,fl-76,27,0,7);x.fill();x.beginPath();x.arc(trx-20,fl-60,17,0,7);x.fill();
       x.beginPath();x.arc(trx+20,fl-60,17,0,7);x.fill();}
     for(var fl2=0;fl2<18;fl2++){R(24+rnd()*(W-48),fl-16-rnd()*10,5,5,P);}
     person(cx,fl-2,1.2,M,1);break;
   case "shop": case "warehouse": for(var sh2=0;sh2<3;sh2++){R(52,40+sh2*46,W-104,6,INK);
       for(var bx3=0;bx3<6;bx3++)R(64+bx3*((W-128)/6),40+sh2*46-32,42,32,bx3%2?M:L);}
     person(cx,fl-2,1.25,D);break;
   case "engine": case "workshop": case "factory":
     R(cx-120,fl-96,240,96,D);R(cx-120,fl-96,240,8,INK);
     [cx-66,cx,cx+66].forEach(function(gx2){x.strokeStyle=P;x.lineWidth=9;x.beginPath();x.arc(gx2,fl-48,24,0,7);x.stroke();
       for(var gt=0;gt<6;gt++){var ga=gt/6*6.28;x.beginPath();x.moveTo(gx2+Math.cos(ga)*24,fl-48+Math.sin(ga)*24);
         x.lineTo(gx2+Math.cos(ga)*33,fl-48+Math.sin(ga)*33);x.stroke();}});
     R(cx+84,fl-140,22,46,INK);for(var sm=0;sm<4;sm++){x.fillStyle=L;x.beginPath();x.arc(cx+95+sm*9,fl-152-sm*13,10+sm*3,0,7);x.fill();}
     person(cx-152,fl-4,1.2,INK,1);person(cx+152,fl-4,1.2,INK,1);break;
   case "camera": R(cx-86,52,172,104,D);R(cx-86,52,172,10,INK);R(cx-30,34,60,20,INK);
     x.fillStyle=INK;x.beginPath();x.arc(cx,104,38,0,7);x.fill();x.fillStyle=M;x.beginPath();x.arc(cx,104,25,0,7);x.fill();
     x.fillStyle=P;x.beginPath();x.arc(cx-8,96,8,0,7);x.fill();R(cx+52,66,20,12,P);
     person(cx-140,fl-4,1.2,INK);person(cx+140,fl-4,1.2,INK);break;
   case "phone": R(cx-34,26,68,126,D);R(cx-26,40,52,84,P);R(cx-26,40,52,12,INK);
     for(var ph=0;ph<4;ph++)R(cx-18,62+ph*16,36-ph*5,6,M);x.fillStyle=INK;x.beginPath();x.arc(cx,140,7,0,7);x.fill();
     x.strokeStyle=D;x.lineWidth=5;[46,66].forEach(function(rr){x.beginPath();x.arc(cx+52,52,rr,-.9,.7);x.stroke();
       x.beginPath();x.arc(cx-52,52,rr,2.4,4);x.stroke();});
     person(cx-118,fl-4,1.2,M);person(cx+118,fl-4,1.2,M);break;
   case "suitcase": R(cx-84,fl-96,168,96,D);R(cx-84,fl-96,168,10,INK);R(cx-84,fl-52,168,8,M);
     R(cx-34,fl-122,68,28,INK);R(cx-24,fl-114,48,14,BG);R(cx-58,fl-84,20,26,P);R(cx+38,fl-84,20,26,L);
     person(cx-140,fl-4,1.25,INK);person(cx+140,fl-4,1.25,INK);break;
   case "storm": x.fillStyle=D;[[cx-80,62,46],[cx-10,44,58],[cx+62,62,44]].forEach(function(c){
       x.beginPath();x.arc(c[0],c[1],c[2],0,7);x.fill();});
     x.strokeStyle=M;x.lineWidth=4;for(var rn=0;rn<22;rn++){var rx=30+rnd()*(W-60);x.beginPath();
       x.moveTo(rx,104+rnd()*30);x.lineTo(rx-9,132+rnd()*34);x.stroke();}
     x.fillStyle=P;x.beginPath();x.moveTo(cx+16,92);x.lineTo(cx-14,146);x.lineTo(cx+4,146);x.lineTo(cx-20,196);
     x.lineTo(cx+30,134);x.lineTo(cx+10,134);x.lineTo(cx+36,92);x.closePath();x.fill();
     R(52,fl-72,84,72,M);R(W-136,fl-72,84,72,M);window_(66,fl-60,26,26);window_(W-122,fl-60,26,26);break;
   case "trophy": x.fillStyle=M;x.beginPath();x.moveTo(cx-44,36);x.lineTo(cx+44,36);x.quadraticCurveTo(cx+40,104,cx,112);
     x.quadraticCurveTo(cx-40,104,cx-44,36);x.fill();x.strokeStyle=INK;x.lineWidth=5;x.stroke();
     x.beginPath();x.arc(cx-52,58,20,1.2,4.4);x.stroke();x.beginPath();x.arc(cx+52,58,20,-1.3,1.9);x.stroke();
     R(cx-9,110,18,30,D);R(cx-36,140,72,14,INK);R(cx-3,58,7,34,P);
     for(var cf=0;cf<34;cf++)R(24+rnd()*(W-48),18+rnd()*130,6,3,cf%2?D:M);
     person(cx-116,fl-4,1.3,INK);person(cx+116,fl-4,1.3,INK);break;
   case "money": R(cx-110,fl-70,220,70,L);R(cx-110,fl-70,220,8,INK);x.fillStyle=P;
     x.beginPath();x.ellipse(cx,fl-35,34,24,0,0,7);x.fill();x.strokeStyle=D;x.lineWidth=4;x.stroke();
     R(cx-3,fl-52,6,34,D);R(cx-14,fl-44,28,5,D);R(cx-14,fl-32,28,5,D);
     [70,W-118].forEach(function(mx){for(var cn=0;cn<4;cn++){x.fillStyle=cn%2?M:D;
       x.beginPath();x.ellipse(mx+24,fl-8-cn*11,24,8,0,0,7);x.fill();}});
     person(cx-152,fl-4,1.2,INK);person(cx+152,fl-4,1.2,INK);break;
   case "handshake": person(cx-72,fl-4,1.45,INK);person(cx+72,fl-4,1.45,D);
     x.strokeStyle=INK;x.lineWidth=11;x.beginPath();x.moveTo(cx-58,fl-44);x.lineTo(cx-6,fl-30);x.stroke();
     x.beginPath();x.moveTo(cx+58,fl-44);x.lineTo(cx+6,fl-30);x.stroke();
     x.fillStyle=L;x.beginPath();x.arc(cx,fl-30,13,0,7);x.fill();window_(cx-44,20,88,52);desk(cx-120,fl-12,240);break;
   case "people": case "class": desk(cx-130,fl-12,260);screen(cx-70,24,140,74,6);
     person(cx-128,fl-4,1.25,D);person(cx-52,fl-4,1.35,INK);person(cx+34,fl-4,1.25,M);person(cx+116,fl-4,1.35,D);break;
   case "doc": R(cx-66,18,132,140,P);R(cx-66,18,132,8,INK);
     for(var dl=0;dl<8;dl++)R(cx-48,42+dl*13,96-(dl%3)*22,5,dl%3?M:D);
     x.strokeStyle=INK;x.lineWidth=6;x.beginPath();x.arc(cx+34,128,24,0,7);x.stroke();
     x.beginPath();x.moveTo(cx+18,140);x.lineTo(cx+30,150);x.lineTo(cx+52,118);x.stroke();
     person(cx-126,fl-4,1.25,D);person(cx+126,fl-4,1.25,INK);break;
   case "key": case "lock": x.strokeStyle=D;x.lineWidth=13;x.beginPath();x.arc(cx-46,84,36,0,7);x.stroke();
     R(cx-16,78,118,13,D);R(cx+72,91,13,30,D);R(cx+40,91,13,22,D);
     if(scene==="lock"){R(cx-58,fl-78,116,78,INK);x.strokeStyle=D;x.lineWidth=12;
       x.beginPath();x.arc(cx,fl-78,36,Math.PI,0);x.stroke();x.fillStyle=P;x.beginPath();x.arc(cx,fl-44,12,0,7);x.fill();R(cx-5,fl-44,10,24,P);}
     person(cx-140,fl-4,1.2,INK);person(cx+140,fl-4,1.2,INK);break;
   case "radar": x.strokeStyle=D;x.lineWidth=4;[34,62,90].forEach(function(rr2){
       x.beginPath();x.arc(cx,104,rr2,0,7);x.stroke();});
     R(cx-96,103,192,2,M);R(cx-1,14,2,180,M);
     x.fillStyle="rgba(28,26,23,.35)";x.beginPath();x.moveTo(cx,104);x.arc(cx,104,90,-.7,.15);x.closePath();x.fill();
     [[cx+44,66],[cx-58,128],[cx+20,150]].forEach(function(p){x.fillStyle=INK;x.beginPath();x.arc(p[0],p[1],7,0,7);x.fill();});
     person(cx-142,fl-4,1.2,INK);person(cx+142,fl-4,1.2,INK);break;
   default: /* office */ window_(52,26,80,66);window_(W-132,26,80,66);desk(cx-120,fl-14,240);
     screen(cx-96,fl-62,66,48,5);screen(cx+30,fl-62,66,48,5);
     person(cx-52,fl-4,1.25,D);person(cx+76,fl-4,1.25,INK);
  }
  /* 類型疊加：危機警示、里程碑彩帶、季節、連鎖 */
  if(type==="危機"){for(var hz=0;hz<W;hz+=28){x.fillStyle=hz/28%2?INK:P;x.beginPath();
      x.moveTo(hz,H-14);x.lineTo(hz+14,H-14);x.lineTo(hz+22,H);x.lineTo(hz+8,H);x.closePath();x.fill();}
    x.fillStyle=P;x.beginPath();x.moveTo(W-44,14);x.lineTo(W-14,62);x.lineTo(W-74,62);x.closePath();x.fill();
    x.strokeStyle=INK;x.lineWidth=4;x.stroke();R(W-47,32,6,18,INK);R(W-47,54,6,6,INK);}
  else if(type==="里程碑"){for(var cf2=0;cf2<40;cf2++)R(16+rnd()*(W-32),12+rnd()*150,7,3,cf2%2?INK:M);}
  else if(type==="季節"){x.fillStyle=P;x.beginPath();x.arc(44,40,20,0,7);x.fill();x.strokeStyle=D;x.lineWidth=4;
    for(var sr=0;sr<8;sr++){var sa=sr/8*6.28;x.beginPath();x.moveTo(44+Math.cos(sa)*26,40+Math.sin(sa)*26);
      x.lineTo(44+Math.cos(sa)*34,40+Math.sin(sa)*34);x.stroke();}}
  else if(type==="連鎖"){x.strokeStyle=INK;x.lineWidth=6;[0,1].forEach(function(ci){
      x.beginPath();x.ellipse(W-58+ci*30,36+ci*16,20,12,.7,0,7);x.stroke();});}
  /* 照片感後製：螢幕光暈、煙霧、前景剪影、細網點、強對比 */
  var glow=x.createRadialGradient(cx,H*.42,10,cx,H*.42,W*.55);
  glow.addColorStop(0,"rgba(246,240,220,.34)");glow.addColorStop(.55,"rgba(246,240,220,.10)");glow.addColorStop(1,"rgba(246,240,220,0)");
  x.fillStyle=glow;x.fillRect(0,0,W,H);
  for(var smk=0;smk<9;smk++){var sx2=30+rnd()*(W-60),sy2=16+rnd()*90;
    var sg=x.createRadialGradient(sx2,sy2,2,sx2,sy2,26+rnd()*30);
    sg.addColorStop(0,"rgba(240,234,214,.20)");sg.addColorStop(1,"rgba(240,234,214,0)");
    x.fillStyle=sg;x.beginPath();x.arc(sx2,sy2,56,0,7);x.fill();}
  /* 前景底部剪影（人物頭肩/設備輪廓，增加層次） */
  x.fillStyle="rgba(16,14,11,.88)";
  [26,W-58].forEach(function(fx2){x.beginPath();x.arc(fx2+16,H-34,17,0,7);x.fill();
    x.beginPath();x.ellipse(fx2+16,H+6,34,26,0,Math.PI,0);x.fill();});
  R(0,H-9,W,9,"rgba(16,14,11,.75)");
  /* 細網點半色調（依亮度近似：下半與邊緣更密） */
  for(var hy=2;hy<H;hy+=4)for(var hx=(hy/4%2)*2+2;hx<W;hx+=4){
    var dens=.34+(hy/H)*.34+Math.abs(hx-cx)/W*.22;
    if(rnd()<dens){x.fillStyle="rgba(24,21,17,"+(0.10+rnd()*0.20).toFixed(2)+")";
      x.beginPath();x.arc(hx,hy,.7+rnd()*1.1,0,7);x.fill();}}
  for(var gr=0;gr<900;gr++)R(rnd()*W,rnd()*H,1.4,1.4,rnd()>.5?"rgba(24,21,17,.30)":"rgba(244,238,220,.34)");
  x.strokeStyle="rgba(240,234,214,.35)";x.lineWidth=1;
  for(var sc=0;sc<5;sc++){x.beginPath();var sx=rnd()*W;x.moveTo(sx,0);x.lineTo(sx+14-rnd()*28,H);x.stroke();}
  var vg=x.createRadialGradient(cx,H/2,H*.32,cx,H/2,W*.62);
  vg.addColorStop(0,"rgba(0,0,0,0)");vg.addColorStop(1,"rgba(16,12,7,.58)");
  x.fillStyle=vg;x.fillRect(0,0,W,H);x.strokeStyle=INK;x.lineWidth=5;x.strokeRect(2,2,W-4,H-4);
}

/* 內文不足時補報導式段落，填滿多欄版面（不掩蓋選項） */
var NEWS_FILL={
 vet:["院方表示，相關單位已第一時間掌握狀況，後續處置將以病人安全為最高原則，並同步檢視流程是否有可再精進之處。","候診區民眾受訪時說，醫院這幾年的變化大家都看在眼裡，遇到事情願意出面說明，比什麼都重要。","醫療品質專家指出，評鑑與健保制度雙重壓力下，院所的應變速度與溝通誠意，往往決定外界評價。","護理站交班紀錄顯示，夜班人力仍是最吃緊的一環，院方承諾將持續招募並調整排班。"],
 cyber:["資安專家指出，攻擊手法日新月異，防護不能只靠單一產品，監控、應變與員工意識缺一不可。","客戶代表受訪時表示，事件發生當下最怕的是沒人接電話，這次的回應速度讓人安心不少。","主管機關提醒，個資外洩通報有法定時限，企業平時就該把演練做足，臨陣磨槍往往來不及。","威脅情資顯示，近期同業也陸續傳出類似攻擊，業界正串聯分享指標，共同築起防線。"],
 inn:["旅客受訪時笑說，住飯店圖的就是一個安心，遇到狀況有人處理、態度誠懇，下次還會再來。","觀光業者分析，淡旺季落差越來越大，服務品質與收益管理必須同時到位，才能站穩市場。","房務領班表示，客房整理看似小事，卻是評價裡最常被提到的關鍵，一點都馬虎不得。","地方商圈指出，大型活動與婚宴訂單回溫，帶動周邊餐飲與交通，旅宿業是火車頭。"],
 soft:["資深工程師受訪時說，系統上線只是開始，真正的考驗是半夜出事時，有沒有人知道該怎麼辦。","客戶代表表示，需求會變是常態，怕的是溝通斷線；這次的處理方式讓雙方都鬆了一口氣。","業界觀察，技術債累積到一定程度就會反噬交付速度，定期重構已是成熟團隊的共識。","產品經理指出，使用者不在乎架構多漂亮，只在乎快不快、穩不穩、好不好用。"],
 aico:["研究團隊表示，模型能力提升的同時，幻覺與安全問題也必須同步治理，兩者不能偏廢。","企業客戶受訪時說，導入 AI 最怕的是效果不可預測，能量測、能稽核，才敢擴大使用。","算力市場觀察，GPU 供應仍緊俏，推論成本控管已成各家比拚的關鍵戰場。","法規專家提醒，著作權與個資合規是 AI 公司的基本功，越早建立制度，越能取得大客戶信任。"]};
var NEWS_FILL_DEF=["現場人員表示，狀況已在掌握之中，後續將視發展隨時對外說明。","業界人士指出，這類事件考驗的不只是應變速度，更是平日累積的信任。","公司內部士氣未受太大影響，同仁表示會把手邊工作做好，陪公司度過這一關。","後續發展如何，端看管理層接下來的抉擇，本報將持續追蹤報導。"];
function newsFiller(co,seedStr,n){
  var pool=(NEWS_FILL[co]||NEWS_FILL_DEF).slice(),seed=newsHash(seedStr||co),out=[];
  function r(){seed=(Math.imul(seed,1103515245)+12345)>>>0;return seed/4294967296;}
  while(out.length<n&&pool.length)out.push(pool.splice(Math.floor(r()*pool.length),1)[0]);
  return out;
}
/* ---------- 版面組裝 ---------- */
function newsSplit(text){ /* 內文分兩欄（左右欄位，中央主圖） */
  var parts=String(text||"").split(/(?<=[。！？；])/).filter(function(s){return s.trim();});
  if(parts.length<2)return [text||"",""];
  var half=Math.ceil(parts.join("").length/2),a="",i=0;
  while(i<parts.length&&a.length<half)a+=parts[i++];
  return [a,parts.slice(i).join("")];
}
if(typeof UI!=="undefined"&&typeof document!=="undefined"){
  var _newsPrev=UI.showEvent;
  UI.showEvent=function(ev){
    _newsPrev(ev);
    try{
      var b=document.getElementById("eventBody");if(!b)return;
      var meta=ev.news||{},co=meta.co||(ev.saga&&ev.saga.k)||(typeof G!=="undefined"&&G&&G.co)||"soft";
      var paper=NEWS_PAPER[co]||["白日夢想家日報","THE DREAMER CHRONICLE"];
      var scene=newsSceneFor(co,meta.dept,meta.type,ev.title,ev.text);
      var kick=b.querySelector(".kicker"),title=b.querySelector("#eventTitle"),para=b.querySelector("p");
      var kickText=kick?kick.textContent:"公司消息";
      var extras=[]; /* saga/kit 附加節點（人物列、建議）保留 */
      b.querySelectorAll(".sg-top,.kt-ic,.advice").forEach(function(n){extras.push(n);});
      var choices=[];b.querySelectorAll("button.choice").forEach(function(n){choices.push(n);});
      var cols=newsSplit(ev.text);
      var date=(typeof G!=="undefined"&&G)?"第 "+G.year+" 年 "+G.month+" 月 "+(G.dom||1)+" 日":"今日";
      var issue=(typeof G!=="undefined"&&G&&G.day)?"第 "+(G.day+1)+" 期":"號外";
      var coName=(typeof G!=="undefined"&&G&&G.name)?G.name:"本公司";
      var sub=NEWS_SUB[meta.type]||kickText;
      b.innerHTML=
       '<article class="news-paper" data-scene="'+scene+'" data-co="'+co+'">'+
       '<header class="news-mast"><div class="news-mast-en">'+paper[1]+'</div>'+
       '<div class="news-mast-name">'+paper[0]+'</div>'+
       '<div class="news-meta"><span>'+date+'</span><span>'+issue+'</span><span>'+esc(coName)+' 專題報導</span><span>售價：一個抉擇</span></div></header>'+
       '<div class="news-kick">'+esc(kickText)+(meta.type?'・'+esc(meta.type)+"新聞":"")+'</div>'+
       '<h1 id="eventTitle" class="news-headline">'+esc(ev.title)+'</h1>'+
       '<p class="news-sub">'+esc(sub)+'</p><div class="news-extras"></div>'+
       '<div class="news-grid"><div class="news-col">'+esc(cols[0])+'</div>'+
       '<figure class="news-photo"><canvas width="840" height="480" role="img" aria-label="事件主圖：'+esc(NEWS_CAPTION[scene]||ev.title)+'"></canvas>'+
       '<figcaption><b>【本報訊】</b>'+esc(NEWS_CAPTION[scene]||"事件現場直擊")+'。　攝影／本報記者　圖說／編輯部</figcaption></figure>'+
       '<div class="news-col">'+esc(cols[1]||"（續見下欄）")+'</div></div>'+
       '<div class="news-body"><p class="news-byline">本報記者 綜合報導</p>'+
       newsFiller(co,ev.title,4).map(function(t){return '<p>'+esc(t)+'</p>';}).join("")+
       '<p class="news-pull">「接下來怎麼做，決定這件事的結局。」</p>'+
       '<p>編輯部按：以上為事件發生當下的現場報導。管理層的回應將直接影響公司後續發展，讀者可於下方公告欄作出抉擇，本報將於明日版面追蹤結果。</p></div>'+
       '<div class="news-choose"><div class="news-choose-t">— 公告欄・讀者抉擇 —</div>'+
       '<div class="news-choose-sub">請圈選一項回應，刊登後即刻生效</div><div class="news-choices"></div>'+
       '<div class="news-foot">選擇一項回應，即可合上這份報紙，繼續經營。　'+esc(paper[0])+' 編輯部 敬啟</div></div></article>';
      var ex=b.querySelector(".news-extras");extras.forEach(function(n){ex.appendChild(n);});
      var ch=b.querySelector(".news-choices");choices.forEach(function(n){ch.appendChild(n);});
      var cv=b.querySelector("canvas");if(cv)newsDraw(cv,scene,meta.type,ev.title);
      var sheet=b.closest?b.closest(".sheet"):null;if(sheet)sheet.scrollTop=0;
    }catch(e){/* 版面失敗時保留原彈窗，不影響事件進行 */}
  };
}
if(typeof module!=="undefined"&&module.exports)module.exports={newsSceneFor:newsSceneFor,NEWS_DEPT:NEWS_DEPT,NEWS_CAPTION:NEWS_CAPTION,newsDraw:newsDraw,newsSplit:newsSplit,newsFiller:newsFiller};
