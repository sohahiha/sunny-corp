"use strict";
/* ================= AI 公司：賺錢、部署、算力（階段 3 到 5，資料） =================
   規則在 sys-ai4.js（會員、定價、部署）和 sys-ai5.js（機房、其他收入、估值、教學），畫面在 ui-ai4.js。想調平衡改這裡就好。 */

/* ---------- 定價 ----------
   API 的價錢用「同級均價的幾成」表示：100 就是跟大家一樣。模型比市場強，客戶願意付的就多一點。 */
var AIPR={min:40,max:250,step:10};
/* 每位客戶每個月前幾千次不用錢 */
var AIFREE=[{n:"不送",q:0},{n:"5 千次",q:5},{n:"15 千次",q:15},{n:"40 千次",q:40}];
/* 速率限制：pk 尖峰的時候用量變成幾倍、big 大客戶的服務分數、d 說明 */
var AIRATE=[{n:"不限",pk:1.5,big:0,d:"尖峰用量 ×1.5"},{n:"一般",pk:1.3,big:-2,d:"尖峰用量 ×1.3"},{n:"嚴格",pk:1.1,big:-16,d:"尖峰用量 ×1.1，大客戶不開心"}];
/* 套餐：fee 每月固定多收平常月費的幾成、cap 用量最多長到幾倍、pri 算力不夠時先給他、sla 出狀況要賠一個月 */
var AIPLAN=[{n:"入門",fee:0,cap:1.2,u:1,d:"沒有固定費，用量有上限"},{n:"專業",fee:.12,cap:1.7,u:1,pri:1,d:"固定費是用量的一成二，算力不夠時優先"},{n:"企業",fee:.3,cap:9,u:1.15,pri:1,sla:1,d:"固定費是用量的三成，專屬算力，出狀況要賠一個月"}];
/* 每種大小的案子，轉成客戶以後，月費是案款的幾成 */
var AIFEE_SZ=[.25,.17,.115,.085,.08],AIPAYM=.92;                 // AIPAYM：月費變多，一次性的案款少一點
/* 滿意度由四項組成 */
var AISAT=[["q","品質",.4,"模型能力和幻覺率"],["p","價格",.2,"跟同級均價比"],["s","穩定",.25,"算力夠不夠、有沒有出狀況"],["v","服務",.15,"AI 工程師和客服有沒有空"]];

/* 算力不夠的懲罰：「穩定」低於 at 時，總分最高只有 base＋穩定×k；低於 bad 就算慢到受不了 */
var AISLOW={at:50,base:28,k:.84,bad:40};

/* ---------- 會員 ----------
   用整群計算。u 是每 1,000 人要多少算力，pr 是標準月費，step 每次調多少。 */
var AIMB={free:{n:"免費會員",u:.5},paid:{n:"付費會員",u:6,pr:20,step:2,min:8,max:60},pro:{n:"進階會員",u:30,pr:120,step:10,min:60,max:300,lv:2}};
var AIMBQ=[{n:"很少",get:.6,conv:1.25,u:.5,d:"來的人少，但比較多人付費"},{n:"剛剛好",get:1,conv:1,u:1,d:"一般"},{n:"很大方",get:1.6,conv:.72,u:2.2,d:"來的人多，很吃算力"}];

/* ---------- 收入分類：[帳上的名字, 哪一層, 每個月都會有嗎] ---------- */
var AIINC=[["會員訂閱","會員",1],["API 用量","企業客戶",1],["企業座位","企業客戶",1],["企業合約","企業客戶",1],["模型授權","企業客戶",1],["平台分潤","平台",1],["免費版廣告","平台",0],["算力出租","其他",0],["批次處理","其他",0],["資料與評測","其他",0],["案子","接案",0]];

/* ---------- 部署新版本 ---------- */
var AIGRAY=[10,50,100],AIOBS=10;                        // 切多少客戶過去、觀察幾天

/* ---------- 企業座位、合約、授權 ---------- */
var AISEAT={size:[10,50,200],pr:30,step:5,min:15,max:90,u:.03,lv:2};
var AIENT={lv:3,rep:40,saf:55,who:["城東銀行","青山醫院","市政府資訊局","海港保險","北區電力","國家圖書館","和平航空","中央氣象站"]};
var AILIC={lv:3,cap:-4,who:["手機廠「小方塊」","車廠「慢慢開」","家電廠「好日子」","相機廠「快門」","手錶廠「滴答」","玩具廠「木馬」"]};
/* 平台：抽成越高，開發者越少 */
var AICUT=[{v:.15,g:1.25},{v:.2,g:1.05},{v:.25,g:.8},{v:.3,g:.55}];

/* ---------- GPU 三級 ----------
   cost 買一櫃、u 幾單位、fee 每月電費、lv 事業幾級、bad 每週故障的機率 */
var AIGPU=[{k:"racks",n:"入門",u:10,lv:1,bad:.006,d:"便宜，電費低"},{k:"rack2",n:"專業",c:2.3,u:25,f:2.3,lv:2,bad:.005,d:"速度和電費都剛好"},{k:"rack3",n:"旗艦",c:6,u:70,f:6.6,lv:3,bad:.004,d:"最快，也最耗電"}];
/* 每種機房能放幾櫃（每 100% 效果） */
var AISLOT={aihall:4,modellab:4,server:8,datacenter:36,aiinst:8};

/* ================= 職位、家具、房間（只有 AI 公司用得到） ================= */
(function(){
  function role(k,n,sh,c,out,on,ic,d,sup,when){ROLES[k]={name:n,short:sh,color:c,out:out,outName:on,ic:ic,desc:d,when:when||"開 AI 公司",support:sup,unlock:function(){return typeof aiCo==="function"&&aiCo()&&(k!=="infe"||bizL("aico").lv>=2);}};ROLE_KEYS.push(k);}
  role("labl","標註員","標註","#6fae8f","labl","標註","file","標註資料，讓自行標註更快、品質更好",true);
  role("infe","推理最佳化工程師","推理","#4f9fb8","infe","推理","bolt","讓模型回答更快，客戶少吃一點算力",true,"AI 事業 2 級");
  Object.assign(SKILLS,{labl:{care:"細心",data:"資料處理",img:"看圖",word:"語言"},infe:{fast:"加速",cloud:"雲端",data:"資料處理"}});
  COV_NEED.labl=function(n){return 60+n*.8;};COV_NEED.infe=function(n){return 70+n;};
  COV_NEED.sal=function(n){return 60+n;};COV_NEED.sup=function(n){return 50+n*1.2;};COV_NEED.mkt=function(n){return 60+n;};   // 會員、座位、客戶滿意度會看這三種人夠不夠
  function F(cat,id,name,cost,w,o){var T=BD.ITEMS[id]={name:name,cost:cost,w:w,h:1,cat:cat,solid:[[0,0,w,1]],turns:1,pw:cost<300?3:cost<800?5:cost<1600?8:cost<3200?12:16,aico:1};for(var k in o||{})T[k]=o[k];FURN_KEYS.push(id);FURN_BIZ.push(id);}
  F("tech","demos","展示螢幕",1500,2,{pt:1});
  F("work","labeld","標註台",900,2);
  F("tech","chipb","晶片測試台",3400,2);
  function P(s,d){return s.split(" ").map(function(x){var a=x.split(/[:*]/);return {id:a[0],n:+a[1]||d};});}
  function R(k,o,min,good,need,plus){o.biz=["aico"];o.aico=1;ROOMS[k]=o;ROOM_KEYS.push(k);RNEED[k]={min:min,good:good,need:P(need,1),plus:P(plus,4)};}
  R("aihall",{name:"小型機房",cost:7000,up:260,stage:0,tone:"#c3d2e6",ic:"bolt",desc:"可以放 4 櫃 GPU，效果越高放越多"},[8,2,4],30,"srv","srv*6 ac*2 screens*1 ups*1");
  R("labelr",{name:"資料標註室",office:true,roles:["labl","data"],bonus:.2,cost:9000,up:300,stage:0,tone:"#d5e6dc",ic:"file",desc:"自行標註的時間減半、品質 +4，可以接標註案"},[12,3,4],48,"desk:2 labeld","labeld*3 cabinet shelf whiteb*1 cooler*1 d_plant");
  R("evalab",{name:"評測實驗室",cost:12000,up:380,stage:0,tone:"#d3ddf0",ic:"target",desc:"新版本出問題的機會減半，可以接評測案"},[12,3,4],48,"screens labeld","screens*2 labeld*2 whiteb*2 srv*2 cooler*1 d_plant");
  R("demor",{name:"客戶會議室",cost:9000,up:300,stage:0,tone:"#cfe4ee",ic:"people",desc:"試用的客戶比較願意付月費，也比較多人想當會員"},[12,3,4],54,"demos meet","demos*2 meet*1 sofa*2 coffee*1 d_plant d_poster");
  R("dutyr",{name:"值班室",cost:8000,up:260,stage:1,tone:"#c9d3e4",ic:"moon",desc:"機器壞得少，修得快，尖峰比較不會塞車"},[9,3,3],36,"screens sofa","screens*1 sofa*2 cooler*1 bed*1 coffee*1");
  R("chiplab",{name:"晶片合作實驗室",cost:180000,up:5200,stage:4,tone:"#c7cfe8",ic:"chip",desc:"所有機櫃的算力 +12%，電費 −10%"},[24,4,6],72,"chipb:2 bench","chipb*3 srv*3 whiteb*2 ac*2 screens*1");
  R("aiinst",{name:"AI 研究院",cost:320000,up:9000,stage:5,tone:"#c4d6ee",ic:"flask",desc:"之後訓練的模型能力 +3，研究點數 +，可以多放 8 櫃"},[48,6,6],110,"srv:3 bench:2 screens","srv*4 bench*2 screens*4 whiteb*3 shelf*3");
  LAY_OFFICE.push("labelr");LAY_OF.labelr=LAY_OF.lab;
  /* 小型機房也算機房：隔壁的搭配和大的機房一樣 */
  ["rack","gpu","power"].forEach(function(id){LAYS[id].b.push("aihall");LAYS[id].a.forEach(function(a){[a+"|aihall","aihall|"+a].forEach(function(p){(LAY_PAIR[p]=LAY_PAIR[p]||[]).push(id);});});});
  /* AI 公司的「機櫃」只有「算力」頁買的那一種。家具裡的是放機櫃的「機架」；監控牆也只有一種，價錢用便宜的 */
  function alt(id,k,v){var o=BD.ITEMS[id][k];Object.defineProperty(BD.ITEMS[id],k,{enumerable:true,configurable:true,get:function(){return typeof aiCo==="function"&&aiCo()?v:o;}});}
  alt("srv","name","機架");alt("screens","cost",2600);
})();
/* AI 公司的建造清單只列用得到的，招募也是 */
var AIROOMS=["open","aihall","modellab","labelr","evalab","demor","dutyr","dev","studio","sales","support","mkt","meeting","pantry","lounge","lab","server","hr","pmroom","opsroom","datalab","seccenter","legal","finroom","canteen","gym","library","classroom","clinic","nursery","garden","solar","press","innolab","museum","datacenter","board","gops","boss","media","content","uxlab","showroom","chiplab","aiinst"];
var AIROLES=["mle","data","labl","infe","eng","des","pm","sup","sal","ops","mkt","hrs","fin","law","sec","res","exe","prod"];

/* ================= 接手教學：六步 =================
   go 帶去哪個分頁、keep 按鈕的字（看過就算完成）、ok(L) 做到了沒 */
var AITAKE=[
  {t:"認識你的公司",x:"左邊是辦公區，旁邊是小型機房，門口有展示螢幕。現在用的是租來的模型：不用算力，但是案款要分兩成給別人。",go:"prod:model",keep:"看完了"},
  {t:"接第一個 AI 案",x:"卡片上會寫需要哪種專長、抽成以後實際拿到多少。先接一件看看。",go:"proj:offer",ok:function(L){return G.projects.length>0||L.n>0;}},
  {t:"交件，讓客戶試用",x:"案子做完會問你要測試多久。測得越久，客戶越可能留下來每個月付費。",go:"proj:run",ok:function(L){return L.live.length>0;},run:1},
  {t:"做自己的模型",x:"先在「算力」買一櫃 GPU，再到「工坊」取名字，選「開源微調」，幾天就好。用自己的模型，錢不用再分給別人。",go:"prod:shop",ok:function(L){return L.models.length>0;},run:1},
  {t:"調一次價錢",x:"會員和 API 的價錢都可以調。調高一點，看看客戶的用量和滿意度怎麼變。",go:"prod:price",ok:function(L){return L.pp!==100||L.mb.pr!==AIMB.paid.pr||L.fq>0;}},
  {t:"第一個目標",x:"讓 3 位客戶每個月付費。事業升到 2 級，就能練大型模型、賣進階會員和企業座位。",go:"prod:fee",ok:function(L){return L.live.length>=3;},run:1}
];
