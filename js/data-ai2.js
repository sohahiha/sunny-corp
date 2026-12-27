"use strict";
/* ================= AI 公司自己的內容（資料） =================
   只給「開局就選 AI 公司」的公司用。規則在 sys-aico.js 和 sys-ai2.js，畫面在 ui-ai2.js，換字的表在 data-ai3.js。
   階段 1：收費照用量、差額寫清楚、案子池、模型研發、AI 市場、年度目標。 */
/* 每千次使用收多少錢，看專長。用租來的模型只拿得到一半 */
var AIU={lang:2,vis:4,voi:3,dec:5};
/* 案子的六大類：接案卡片上的標籤，和「案子只出這六類」的依據 */
var AIKIND={ai_bot:"客服機器人",ai_doc:"文件整理",ai_menu:"文件整理",ai_see:"影像辨識",ai_line:"影像辨識",ai_med:"影像辨識",ai_voice:"語音助理",ai_fore:"決策分析",ai_dec:"決策分析",ai_warn:"決策分析",ai_kb:"知識庫問答",ai_tutor:"知識庫問答",ai_exp:"知識庫問答",ai_lang:"知識庫問答"};
/* 只有 AI 公司本業接得到的案子：[代號, 名稱, 工作, 大小, 事業幾級, 其他, 專長] */
var AITPL=[
  ["ai_see","影像辨識",{mod:.6,tech:.4},[0,1,2],1,{cap:-18,sp:"vis"},{mod:"vis",tech:"ai"}],
  ["ai_kb","知識庫問答",{mod:.6,tech:.4},[0,1,2],1,{cap:-18,sp:"lang"},{mod:"lang",tech:"ai"}],
  ["ai_dec","決策分析",{mod:.7,tech:.3},[1,2,3],2,{cap:-12,sp:"dec"},{mod:"dec",tech:"ai"}]
];
(function(){AITPL.forEach(function(x){
  var t={id:x[0],name:x[1],need:x[2],sizes:x[3],biz:"aico",lv:x[4],rate:1.15,ai2:1},k;for(k in x[5])t[k]=x[5][k];CONTRACT_TYPES.push(t);TPL[t.id]=t;WANT[t.id]=x[6];
});})();

/* ================= 模型研發 =================
   沿用原本的研究代號（舊存檔做過的研究都算數），換成 AI 公司的名字、分支和效果。
   b 分支、n 名字、d 效果、need 要先完成哪些。沒有列在這裡的研究，AI 公司用不到。 */
var AIBR={data:"資料工程",train:"訓練技術",eval:"評測方法",infer:"推理最佳化",org:"公司管理"};
var AIRES={
  data:{b:"data",n:"資料清洗",d:"訓練資料的費用 −15%",need:[]},design:{b:"data",n:"標註工具",d:"設計產出 +10%",need:[]},ux:{b:"data",n:"使用紀錄分析",d:"新客戶上線時的滿意度 +4",need:["design"]},
  privacy:{b:"data",n:"資料去識別",d:"2 位客戶同意就能用客戶資料訓練，隱私法規更容易合規",need:["data"]},reco:{b:"data",n:"資料飛輪",d:"之後訓練的模型，能力 +1",need:["ux","data"]},
  agile:{b:"train",n:"訓練排程",d:"訓練速度 +5%，技術產出 +10%",need:[]},ai:{b:"train",n:"預訓練方法",d:"之後訓練的模型，能力 +2",need:["agile","data"]},ml:{b:"train",n:"微調方法",d:"之後訓練的模型，能力 +2",need:["data"]},
  gen:{b:"train",n:"生成式模型",d:"之後訓練的模型，能力 +2",need:["ai","ml"]},agent:{b:"train",n:"會用工具的 AI",d:"之後訓練的模型，能力 +2",need:["gen"]},quantum:{b:"train",n:"量子訓練",d:"研究點數 +25%，公司專業形象大增",need:["agent"]},
  sp_soft:{b:"train",n:"專精：工程文化",d:"技術產出 +8%",need:["ci","micro"]},sp_ai:{b:"train",n:"專精：前沿研究",d:"之後訓練的模型，能力 +2",need:["gen"]},
  qa:{b:"eval",n:"自動評測",d:"AI 案的品質 +3",need:[]},vision:{b:"eval",n:"影像評測集",d:"影像模型做影像案，能力 +3",need:["qa"]},nlp:{b:"eval",n:"語言評測集",d:"語言模型做語言案，能力 +3",need:["qa"]},
  secu:{b:"eval",n:"找漏洞小組",d:"上線客戶出狀況的機率 −15%，可以蓋資安中心",need:["qa"]},aisafe:{b:"eval",n:"安全對齊",d:"出狀況的機率 −30%，之後訓練的模型能力 +2，AI 法規更容易合規",need:["secu"]},
  cloud:{b:"infer",n:"算力調度",d:"全部算力 +5%",need:[]},ci:{b:"infer",n:"自動部署",d:"交付前測試的天數 −20%",need:["cloud"]},micro:{b:"infer",n:"模型量化",d:"客戶佔用的算力 −8%",need:["cloud","ci"]},
  edge:{b:"infer",n:"模型蒸餾",d:"客戶佔用的算力再 −8%",need:["micro"]},pricing:{b:"infer",n:"用量計費",d:"月費收入 +4%",need:["data"]},green:{b:"infer",n:"機房散熱",d:"機櫃電費 −15%，房間維護費 −20%",need:[]},energy:{b:"infer",n:"省電運算",d:"機櫃電費再 −15%",need:["green"]},
  brand:{b:"org",n:"技術品牌",d:"行銷產出 +25%",need:[]},talent:{b:"org",n:"頂尖人才計畫",d:"應徵者能力 +6",need:["brand"]},divers:{b:"org",n:"多元招募",d:"應徵者 +2，海外人才願意加入",need:["talent"]},lead:{b:"org",n:"領導力培訓",d:"每位主管多帶 3 人",need:["talent"]},
  remote:{b:"org",n:"遠端協作",d:"開放混合與遠端辦公，遠端產出 +",need:[]},know:{b:"org",n:"知識管理",d:"組織能力 +6，有人離職時影響較小",need:["remote"]},exp:{b:"org",n:"員工體驗",d:"士氣 +3，離職率 −15%",need:["know"]},
  gbrand:{b:"org",n:"全球品牌",d:"海外品牌成長 +30%",need:["brand"]},sp_org:{b:"org",n:"專精：理想職場",d:"組織能力 +10、士氣 +3",need:["exp","lead"]}
};
var AIRES_KEYS=Object.keys(AIRES);

/* ================= AI 市場：基準榜 =================
   [名字, 種類, 比市場水準高多少, 每季上下幾分, 擅長]。market 是全部共用的市場水準，在 sys-aico.js 的 aiMarket() */
var AIBOARD=[["深井智慧「井」","大廠",9,3,"lang"],["白塔雲「瞭望」","大廠",5,2,"dec"],["北光研究所「極光」","大廠",2,3,"vis"],["慢慢練「第三版」","同業",-2,1,"lang"],["開源模型「苔原」","開源",-5,2,"lang"],["開源模型「小河」","開源",-9,2,"voi"]];
/* 客戶需求：每一季有一種專長特別多人找 */
var AIWANT={lang:"很多公司想把客服和文件交給 AI",vis:"工廠和店家想用鏡頭幫忙看東西",voi:"大家想用講的，不想打字",dec:"老闆們想先知道下個月會怎樣"};

/* ================= 用不到的東西 ================= */
var AINOROOM=["proto","hwtest","warehouse","livestudio"];
var AINOROLE=["hwe","scm"];
var AINOACH=["cat22","std1","space","fact","auto3","indall","role17","spec3","patopen","ip_own"];
var AINOEND=["standard","change","legendp"];

/* ================= 市場上的名字 ================= */
/* 原本 22 種軟體產品，換成 AI 應用。內部創業、併購、海外偏好都用這一份 */
var AICAT={tool:["個人助理","記事、排行程，每天都用得到"],game:["遊戲角色 AI","會聊天的角色，紅得快也退得快"],web:["購物推薦 AI","猜客人想買什麼，用一次賺一次"],social:["聊天夥伴","用量很大，很吃算力"],saas:["企業知識庫","客戶是公司，收入穩定"],hw:["裝置上的 AI","裝在機器裡，不用連網"],
  ai:["通用 AI 助理","什麼都能問，非常吃算力"],edu:["教學 AI","學校和補習班長期訂閱"],creator:["繪圖 AI","幫人畫圖和排版，競爭很多"],health:["醫療影像 AI","很有意義，法規比較嚴"],wear:["隨身語音 AI","戴在身上，用講的就好"],video:["影片生成","用量大，算力成本很高"],
  live:["即時翻譯","要很快，慢一秒都不行"],fintech:["風險評估 AI","收入高，最看信任"],home:["家庭語音 AI","客廳一台，臥室又一台"],energy:["用電預測 AI","企業和政府會長期使用"],car:["駕駛輔助 AI","跟車廠合作，安全要求很高"],entai:["企業專用模型","合約金額高，很在意資料安全"],
  robot:["機器人視覺","讓機器看得懂，出錯很嚴重"],gplat:["模型市集","開發者越多越熱鬧"],cgame:["算力出租","把多的算力租給別人，機器很貴"],sat:["衛星影像 AI","從天上看地面，投入非常大"]};
