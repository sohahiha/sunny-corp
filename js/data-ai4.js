"use strict";
/* ================= 模型工坊（階段 2，資料） =================
   自己取名、選規模和做法、混搭訓練資料、訓練、看評測報告。規則在 sys-ai3.js，畫面在 ui-ai3.js。
   規模在 data-biz.js 的 ASIZE（cap 比市場高多少、ud 要多少算力、lv 事業幾級），開源微調在 data-team.js。 */
var AINM=["夢想","星雲","七號","織女","小燈","晨星","阿福","波波","北斗","白鯨"];       // 建議的名字，玩家可以改
var AINM_MAX=8;
/* 規模的細節：ep 訓練幾輪、lat 回答一次要幾毫秒、inf 客戶用起來多吃算力、lab 自己標註要幾天、d 說明 */
var AISZ={ft:{ep:8,lat:320,inf:.95,lab:3,d:"拿別人公開的模型來改，最快"},s:{ep:20,lat:260,inf:.9,lab:5,d:"練得快，回答快"},m:{ep:40,lat:380,inf:1,lab:8,d:"什麼都剛剛好"},l:{ep:80,lat:620,inf:1.05,lab:12,d:"比市場強，要練很久"},x:{ep:160,lat:980,inf:1.15,lab:18,d:"衝第一名，非常吃算力"}};
var AISZ_KEYS=["ft","s","m","l","x"];
/* 上下文長度：long 是文件、知識庫這類案子的能力，ud 訓練要多少算力 */
var AICTX=[{n:"短",long:-4,inf:.9,lat:.9,ud:.95,d:"省算力，長文件會忘記前面"},{n:"中",long:0,inf:1,lat:1,ud:1,d:"一般的案子都夠用"},{n:"長",long:4,inf:1.25,lat:1.25,ud:1.15,d:"文件和知識庫的案子能力 +4"}];
var AILONG=["ai_doc","ai_kb","ai_tutor","ai_exp","ai_lang"];
/* 量化：把模型變小、變快 */
var AIQZ=[{n:"高精度",cap:1.5,inf:1.25,lat:1.5,d:"品質全滿，慢，算力 +25%"},{n:"平衡",cap:0,inf:1,lat:1,d:"品質約 −3%"},{n:"快速",cap:-3,inf:.75,lat:.6,d:"品質約 −8%，快，算力 −25%"}];
/* 資料量 */
var AIAMT=[{n:"少一點",cap:-3,c:.6,ud:.8,d:"便宜，練得快"},{n:"剛剛好",cap:0,c:1,ud:1,d:"一般的量"},{n:"多一點",cap:3,c:1.7,ud:1.2,d:"能力 +3，貴一點，練比較久"}];
var AISP2=3;                                         // 第二專長的案子能力加多少（主專長是 +10）

/* ---------- 訓練途中會遇到的事 ---------- */
var AIEV={over:"achk",dirty:"adirt",gpu:"agpu",luck:"aluck"};
/* 評測報告裡，為什麼跟預估不一樣。每一種一句話 */
var AIWHY={
  dq:["資料品質不夠","資料裡有錯的和重複的，模型也一起學進去了。多用授權或自己標註的資料會好很多。"],
  fit:["回饋資料不對口","客戶給的資料大多是別的專長，對這個模型幫助不大。"],
  qz:["量化的損失","把模型變小的時候，有些細節不見了。選「平衡」或「高精度」會比較穩。"],
  ep:["輪數不夠","提早停下來，還沒有學完。"],
  over:["過擬合","它把答案背起來了，遇到沒看過的題目就不會。"],
  dirty:["資料裡有髒東西","混進去的錯誤資料沒有清掉，能力和安全都受影響。"],
  adj:["重新整理過資料","中途停下來調整，後面學得比較穩。"],
  wow:["意外的突破","訓練到一半，工程師找到一個新做法。"],
  luck:["訓練的運氣","每次訓練都會有一點上下，同樣的做法也不會完全一樣。"]
};

/* ---------- 事件和故事裡，模型的名字 ----------
   {M} 行業故事裡陪羅伯伯的那個模型、{N} 後來上線的新模型、{A} 現在的主力模型。
   字用到的時候才換，所以玩家改名以後，故事也會跟著改。沒有自家模型的時候有另外的叫法。 */
var AINONE="小幫手",AINONE2="你們的模型";
function aiSagaNm(s){
  var S=G&&G.saga&&G.saga.l.aico,L=G&&G.biz&&bizL("aico"),a=S&&S.m1!==undefined?S.m1:L&&L.models.length?[L.models[0].nm,L.models[0].v]:0,b=S&&S.m2||0,same=a&&b&&a[0]===b[0];
  if(s==="N")return b&&(!same||a[1]!==b[1])?"新的「"+b[0]+"-"+b[1]+"」":"新版本";
  return !a?AINONE:same&&a[1]!==b[1]?a[0]+"-"+a[1]:a[0];
}
function aiSay(s){return s.replace(/\{([MNA])\}/g,function(x,k){if(k!=="A")return aiSagaNm(k);var L=typeof G!=="undefined"&&G&&G.biz&&bizL("aico"),m=L&&(aiModel(L.use)||aiBest(L));return m?"「"+m.n+"」":AINONE2;});}
/* 把一包資料裡有 {M}、{N}、{A} 的字，換成「要看的時候才填名字」 */
function aiFill(o){Object.keys(o).forEach(function(k){var v=o[k];if(v&&typeof v==="object")aiFill(v);else if(typeof v==="string"&&/\{[MNA]\}/.test(v))Object.defineProperty(o,k,{enumerable:true,configurable:true,get:function(){return aiSay(v);}});});}
/* 模型的名字，看的時候才填進去（data-ai4.js） */
BIZEV.filter(function(e){return e[0]==="aico";}).forEach(aiFill);
