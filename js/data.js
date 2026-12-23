"use strict";
/* ================= 數值表與共用工具 =================
   只放資料和純函式，瀏覽器與 Node 模擬工具都會載入。 */
var TS=32;                         // 辦公室地圖一格的像素
var DAY_START=450, WORK_START=540, LUNCH=720, LUNCH_END=780, DAY_END=1260;  // 07:30 起床、09:00 上班、12:00 午餐、21:00 收工
var MONTH_DAYS=28;                 // 一個月 4 週
var DOW=["週一","週二","週三","週四","週五","週六","週日"];

/* ---------- 亂數 ---------- */
var _seed=Date.now()%2147483647;
function srand(s){_seed=(s%2147483646)+1;}
function rnd(){_seed=_seed*16807%2147483647;return (_seed-1)/2147483646;}
function rand(a,b){return a+rnd()*(b-a);}
function irand(a,b){return Math.floor(rand(a,b+1));}
function pick(a){return a[Math.floor(rnd()*a.length)];}
function chance(p){return rnd()<p;}
function clamp(v,a,b){return v<a?a:v>b?b:v;}
function wpick(list,wf){
  var tot=0,i;for(i=0;i<list.length;i++)tot+=Math.max(0,wf(list[i]));
  if(tot<=0)return list[0];
  var r=rnd()*tot;
  for(i=0;i<list.length;i++){r-=Math.max(0,wf(list[i]));if(r<=0)return list[i];}
  return list[list.length-1];
}
function shuffle(a){for(var i=a.length-1;i>0;i--){var j=Math.floor(rnd()*(i+1)),t=a[i];a[i]=a[j];a[j]=t;}return a;}
function gauss(){return (rnd()+rnd()+rnd()-1.5)/1.5;}
function sum(a,f){var s=0;for(var i=0;i<a.length;i++)s+=f?f(a[i]):a[i];return s;}

/* ---------- 格式 ---------- */
function fmtMoney(v){
  var s=v<0?"-":"",a=Math.abs(Math.round(v));
  if(a>=1e9)return s+"$"+(a/1e9).toFixed(2)+"B";
  if(a>=1e7)return s+"$"+(a/1e6).toFixed(1)+"M";
  if(a>=1e6)return s+"$"+(a/1e6).toFixed(2)+"M";
  if(a>=1e5)return s+"$"+Math.round(a/1e3)+"K";
  return s+"$"+a.toLocaleString("en-US");
}
function fmtNum(v){
  v=Math.round(v);
  if(v>=1e6)return (v/1e6).toFixed(v>=1e7?0:1)+"M";
  if(v>=1e5)return Math.round(v/1e3)+"K";
  return v.toLocaleString("en-US");
}
function fmtClock(m){m=Math.floor(m);return ("0"+Math.floor(m/60)).slice(-2)+":"+("0"+m%60).slice(-2);}
function pct(v){return Math.round(v*100)+"%";}

/* ---------- 顏色 ---------- */
function hexRGB(hex){var n=parseInt(hex.slice(1),16);return [n>>16,(n>>8)&255,n&255];}
function hexHSL(hex){
  var c=hexRGB(hex).map(function(v){return v/255;}),mx=Math.max.apply(null,c),mn=Math.min.apply(null,c),l=(mx+mn)/2,h=0,s=0,d=mx-mn;
  if(d){s=l>.5?d/(2-mx-mn):d/(mx+mn);h=mx===c[0]?(c[1]-c[2])/d+(c[1]<c[2]?6:0):mx===c[1]?(c[2]-c[0])/d+2:(c[0]-c[1])/d+4;h/=6;}
  return [h,s,l];
}
function hslHex(h,sa,l){
  function f(n){var k=(n+h*12)%12,a=sa*Math.min(l,1-l);return Math.round(255*(l-a*Math.max(-1,Math.min(k-3,9-k,1))));}
  return "#"+[f(0),f(8),f(4)].map(function(v){return ("0"+v.toString(16)).slice(-2);}).join("");
}
function shadeHex(hex,dl){var c=hexHSL(hex);return hslHex(c[0],c[1],clamp(c[2]+dl,0,1));}
function mixHex(a,b,t){
  var A=hexRGB(a),B=hexRGB(b);
  return "#"+[0,1,2].map(function(i){return ("0"+Math.round(A[i]+(B[i]-A[i])*t).toString(16)).slice(-2);}).join("");
}
function rgbaHex(hex,a){var c=hexRGB(hex);return "rgba("+c[0]+","+c[1]+","+c[2]+","+a+")";}
function lum(hex){var c=hexRGB(hex).map(function(v){v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4);});return .2126*c[0]+.7152*c[1]+.0722*c[2];}
function textOn(hex){var L=lum(hex);return (1.04/(L+.05))>((L+.05)/.076)?"#fffdf8":"#2f2620";}

/* ---------- 公司代表色 ---------- */
var BRAND_COLORS=[
  {id:"sun",name:"晴光橘",c:"#f0a874"},{id:"mint",name:"薄荷綠",c:"#7cc0a2"},{id:"sky",name:"天空藍",c:"#7fb2d8"},
  {id:"rose",name:"玫瑰粉",c:"#e9a0b8"},{id:"lav",name:"薰衣草",c:"#ae9bd6"},{id:"honey",name:"蜂蜜黃",c:"#efc160"},
  {id:"coral",name:"珊瑚紅",c:"#e48f7e"},{id:"navy",name:"深海藍",c:"#5f7fae"}
];

/* ================= 員工 ================= */
var ROLES={
  eng:{name:"工程師",short:"工程",color:"#7fb2d8",out:"tech",outName:"技術",ic:"code",desc:"寫程式，產出技術點數"},
  des:{name:"設計師",short:"設計",color:"#e9a0b8",out:"des",outName:"設計",ic:"pen",desc:"介面與美術，產出設計點數"},
  sal:{name:"業務",short:"業務",color:"#efc160",out:"sal",outName:"業績",ic:"brief",desc:"開發客戶，帶來外包案"},
  mkt:{name:"行銷",short:"行銷",color:"#f0a874",out:"mkt",outName:"行銷",ic:"mega",desc:"累積產品熱度與品牌知名度"},
  sup:{name:"客服",short:"客服",color:"#7cc0a2",out:"sup",outName:"服務",ic:"headset",desc:"處理使用者問題，降低流失"}
};
var ROLE_KEYS=Object.keys(ROLES);
var TITLES=[[0,"實習生"],[35,"專員"],[50,"資深專員"],[65,"主管"],[80,"總監"],[92,"傳奇"]];
function titleOf(skill){var t=TITLES[0][1];TITLES.forEach(function(x){if(skill>=x[0])t=x[1];});return t;}
function fairWage(skill){return Math.round(1800*Math.pow(1.034,skill-30)*sty("wage",1)/50)*50;}   // 月薪
var TRAITS={
  genius:{name:"天才",desc:"成長速度 +60%"},
  night:{name:"夜貓子",desc:"加班不太會累"},
  social:{name:"開心果",desc:"同事士氣 +"},
  perfect:{name:"完美主義",desc:"品質 +，速度 −10%"},
  fast:{name:"快手",desc:"速度 +15%，品質 −"},
  iron:{name:"鐵人",desc:"疲勞累積 −35%"},
  fragile:{name:"玻璃心",desc:"士氣起伏大"},
  mentor:{name:"好老師",desc:"同部門新人成長 +"},
  hopper:{name:"跳槽王",desc:"比較容易被挖角"},
  loyal:{name:"死忠",desc:"幾乎不會離職"}
};
var TRAIT_KEYS=Object.keys(TRAITS);

/* 工時與福利 */
var HOURS=[
  {name:"準時下班",end:1080,out:1,fat:1,mor:.6,desc:"18:00 下班，大家最喜歡"},
  {name:"偶爾加班",end:1170,out:1.16,fat:1.45,mor:-.15,desc:"19:30 下班，產出 +16%"},
  {name:"爆肝模式",end:1260,out:1.34,fat:2.1,mor:-.9,desc:"21:00 下班，產出 +34%，士氣和健康很傷"}
];
var PERKS=[
  {name:"無",cost:0,mor:-.25},{name:"零食咖啡",cost:120,mor:.15},{name:"員工旅遊",cost:380,mor:.45},{name:"頂級福利",cost:900,mor:.85}
];

/* ================= 辦公室地圖 =================
   46×34 格：外牆 x1~44、y1~30；底下是人行道與馬路。
   走廊：H1 y13~14、H2 y23~24、V x22~23 y2~24。
   房間格 [x,y,w,h] 含牆；door 為牆上的門格（兩格寬）。stage 為租下這塊需要的公司階級。 */
var MAP_W=46, MAP_H=34;
var PLOTS={
  T1:{x:2,y:2,w:9,h:11,stage:3,doors:[[6,12]]},
  T2:{x:11,y:2,w:11,h:11,stage:1,doors:[[16,12]]},
  T3:{x:24,y:2,w:10,h:11,stage:1,doors:[[28,12]]},
  T4:{x:34,y:2,w:10,h:11,stage:3,doors:[[38,12]]},
  M1:{x:2,y:15,w:9,h:8,stage:2,doors:[[6,15],[6,22]]},
  M2:{x:11,y:15,w:11,h:8,stage:0,doors:[[16,15],[16,22]]},
  M3:{x:24,y:15,w:10,h:8,stage:0,doors:[[28,15],[28,22]]},
  M4:{x:34,y:15,w:10,h:8,stage:2,doors:[[38,15],[38,22]]},
  L1:{x:2,y:25,w:8,h:5,stage:1,doors:[[5,25]]},
  L2:{x:10,y:25,w:8,h:5,stage:0,doors:[[13,25]],fixed:"boss"},
  L3:{x:28,y:25,w:8,h:5,stage:0,doors:[[31,25]]},
  L4:{x:36,y:25,w:8,h:5,stage:2,doors:[[39,25]]}
};
var PLOT_KEYS=Object.keys(PLOTS);
var LOBBY={x:18,y:25,w:10,h:5};
var CORRIDORS=[[2,13,42,2],[2,23,42,2],[22,2,2,23]];

/* 房間種類。office:true 的房間放辦公桌，roles 為可以坐的職位。big:true 只能蓋在大空間（高度 ≥ 8） */
var ROOMS={
  open:{name:"開放辦公區",office:true,roles:ROLE_KEYS,cost:5000,up:180,stage:0,big:true,tone:"#e8d6b9",ic:"desk",desc:"什麼職位都能坐，彈性最大"},
  dev:{name:"工程部",office:true,roles:["eng"],bonus:.2,cost:11000,up:380,stage:0,big:true,tone:"#bcd6ea",ic:"code",desc:"工程師產出 +20%，研究點數 +"},
  studio:{name:"設計工作室",office:true,roles:["des"],bonus:.2,cost:11000,up:380,stage:0,big:true,tone:"#f3cdd9",ic:"pen",desc:"設計師產出 +20%，產品品質 +"},
  sales:{name:"業務部",office:true,roles:["sal"],bonus:.2,cost:9000,up:320,stage:1,big:true,tone:"#f4dea4",ic:"brief",desc:"業務產出 +20%，接到的案子更大"},
  mkt:{name:"行銷部",office:true,roles:["mkt"],bonus:.2,cost:9000,up:320,stage:1,big:true,tone:"#f6cfb0",ic:"mega",desc:"行銷產出 +20%，品牌成長更快"},
  support:{name:"客服中心",office:true,roles:["sup"],bonus:.25,cost:8000,up:280,stage:1,big:true,tone:"#c3e3d3",ic:"headset",desc:"客服產出 +25%"},
  meeting:{name:"會議室",cost:6000,up:200,stage:0,tone:"#d9d0ea",ic:"meeting",desc:"接中型以上外包案的必要條件；等級越高，能接的案子越大"},
  pantry:{name:"茶水間",cost:4500,up:160,stage:0,tone:"#f3dfc1",ic:"coffee",desc:"休息時恢復疲勞，士氣 +；每 12 人需要 1 級"},
  lounge:{name:"休憩室",cost:9000,up:300,stage:1,tone:"#cfe5c4",ic:"sofa",desc:"按摩椅與桌遊，士氣 ++、離職率 −"},
  lab:{name:"研發實驗室",cost:16000,up:600,stage:1,tone:"#d6e7f0",ic:"flask",desc:"產出研究點數，解鎖新產品類型"},
  server:{name:"機房",cost:18000,up:700,stage:1,tone:"#d4d9e2",ic:"server",desc:"自有伺服器，線上產品不必付雲端費"},
  hr:{name:"人資室",cost:8000,up:260,stage:1,tone:"#f2d4c7",ic:"people",desc:"應徵者更多更強，新人成長 +"},
  media:{name:"攝影棚",cost:22000,up:700,stage:2,big:true,tone:"#e9d3e8",ic:"camera",desc:"行銷活動效果 +50%，每級再 +10%，品牌知名度 +"},
  boss:{name:"老闆辦公室",cost:0,up:0,stage:0,tone:"#e8d2a6",ic:"crown",fixed:true,desc:"你的辦公室。點這裡可以看公司升級條件"},
  canteen:{name:"員工餐廳",cost:26000,up:900,stage:2,big:true,tone:"#f7e2b5",ic:"food",desc:"午餐時間士氣大幅 +，疲勞恢復"}
};
var ROOM_KEYS=Object.keys(ROOMS).filter(function(k){return !ROOMS[k].fixed;});
var ROOM_LV_COST=[0,1,1.9,3.4];       // 升到 lv 的造價倍率
var ROOM_DAYS=[0,3,5,8];

/* ================= 公司階級 ================= */
var STAGES=[
  {name:"新創工作室",rent:2500,loan:20000,desc:"幾個人、一間小辦公室，什麼都要自己來"},
  {name:"小型公司",rent:9000,loan:60000,fee:15000,req:{staff:6,rep:22,products:1,revenue:18000},desc:"租下北側中間兩間大辦公室和南側最左的小間，可以成立各部門"},
  {name:"中型企業",rent:26000,loan:200000,fee:60000,req:{staff:14,rep:38,products:3,revenue:120000},desc:"租下中排左右兩間大辦公室和南側最右的小間，房間可以升到 3 級"},
  {name:"大型企業",rent:70000,loan:600000,fee:220000,req:{staff:26,rep:52,products:6,revenue:450000},desc:"租下北側左右兩間大辦公室，整層樓都在你手上"},
  {name:"上市集團",rent:150000,loan:2000000,fee:800000,req:{staff:40,rep:66,revenue:1500000,valuation:60000000},desc:"敲鐘上市！資金與名氣都到頂"}
];
function maxRoomLv(stage){return stage>=2?3:2;}

/* ================= 外包案 ================= */
var CONTRACT_TYPES=[
  {id:"site",name:"形象官網",need:{tech:.55,des:.45},sizes:[0,1]},
  {id:"brand",name:"品牌識別設計",need:{des:.9,tech:.1},sizes:[0,1]},
  {id:"shop",name:"電商網站",need:{tech:.6,des:.4},sizes:[1,2]},
  {id:"app",name:"手機 App",need:{tech:.62,des:.38},sizes:[0,1,2]},
  {id:"system",name:"企業內部系統",need:{tech:.9,des:.1},sizes:[1,2,3]},
  {id:"campaign",name:"行銷企劃",need:{mkt:1},sizes:[0,1,2]},
  {id:"art",name:"遊戲美術外包",need:{des:1},sizes:[0,1,2]},
  {id:"cs",name:"客服代營運",need:{sup:1},sizes:[0,1,2]},
  {id:"platform",name:"大型平台建置",need:{tech:.7,des:.3},sizes:[2,3]}
];
/* pts 點數範圍、days 期限、ppp 每點報酬、lead 需要的案源點數、room 會議室等級 */
var CSIZE=[
  {name:"小型",pts:[90,170],days:[7,11],ppp:18,lead:30,room:0,stage:0,rep:1.2},
  {name:"中型",pts:[320,620],days:[14,21],ppp:20,lead:95,room:1,stage:0,rep:2.5},
  {name:"大型",pts:[1200,2400],days:[28,40],ppp:23,lead:320,room:2,stage:2,rep:5},
  {name:"超大型",pts:[5000,9000],days:[50,70],ppp:26,lead:950,room:3,stage:3,rep:9}
];
var CLIENT_A=["晨光","海風","綠野","小森","金穗","雲朵","北嶺","河濱","白沙","松林","楓谷","青石","鐵橋","星河","月光","好日子","阿明","大同","宏遠","光華","向陽","春田"];
var CLIENT_S=["咖啡","民宿","書店","診所","烘焙","花店","補習班","單車行","豆花","牙醫","瑜珈"];
var CLIENT_L=["建設","食品","物流","旅行社","銀行","百貨","電信","航空","製藥","汽車","保險","醫院"];
function clientName(size){return pick(CLIENT_A)+(size>=2?pick(CLIENT_L):size===1&&chance(.5)?pick(CLIENT_L):pick(CLIENT_S));}

/* ================= 自家產品 =================
   base 第一年滿市占的使用者數、arpu 每位使用者每天的收入、load 伺服器負載、decay 每天新鮮度下降 */
var CATS={
  tool:{name:"工具 App",ic:"phone",need:{tech:.6,des:.4},pts:.8,base:9000,arpu:.06,load:0,decay:.26,aud:{stu:1.1,work:1.2,fam:.9,biz:.8},desc:"記帳、筆記、行事曆。穩定好做"},
  game:{name:"手機遊戲",ic:"game",need:{tech:.42,des:.58},pts:1,base:14000,arpu:.05,load:1,decay:.38,aud:{stu:1.3,work:1,fam:.9,biz:.4},desc:"爆紅就賺翻，退燒也快"},
  web:{name:"電商平台",ic:"cart",need:{tech:.58,des:.42},pts:1.05,base:6000,arpu:.1,load:.5,decay:.2,aud:{stu:.8,work:1.1,fam:1.25,biz:.9},desc:"使用者少一點，但每人賺比較多",res:"ecom"},
  social:{name:"社群 App",ic:"chat",need:{tech:.5,des:.5},pts:1.2,base:28000,arpu:.02,load:1,decay:.3,aud:{stu:1.35,work:1,fam:.85,biz:.5},desc:"用戶量大、靠廣告，吃伺服器",res:"social"},
  saas:{name:"企業雲端服務",ic:"cloud",need:{tech:.78,des:.22},pts:1.15,base:150,arpu:3.6,load:20,decay:.14,aud:{stu:.3,work:.9,fam:.3,biz:1.45},desc:"客戶是公司，收入穩、壽命長",res:"cloud"},
  hw:{name:"智慧硬體",ic:"chip",need:{tech:.62,des:.38},pts:1.35,base:4500,arpu:.15,load:0,decay:.42,aud:{stu:1,work:1.05,fam:1.3,biz:.8},desc:"一次賣斷，利潤高，生命週期短",res:"hw",stage:2},
  ai:{name:"AI 助理",ic:"spark",need:{tech:.8,des:.2},pts:1.6,base:22000,arpu:.08,load:3,decay:.22,aud:{stu:1.1,work:1.3,fam:1,biz:1.2},desc:"未來的主流，非常吃伺服器",res:"ai",stage:3}
};
var CAT_KEYS=Object.keys(CATS);
var AUDS={stu:"學生",work:"上班族",fam:"家庭",biz:"企業"};
var AUD_KEYS=Object.keys(AUDS);
var PSIZE=[{name:"小品",pts:320,pot:.45,score:-.3},{name:"標準",pts:1000,pot:1,score:0},{name:"大作",pts:3000,pot:2,score:.45},{name:"旗艦",pts:8000,pot:3.4,score:.9,stage:3}];
var PNAME_A=["小","晴","喵","快","樂","星","雲","噗","嗨","好","泡泡","叮咚","暖暖","米米","阿光"];
var PNAME_B={tool:["記帳","筆記","鬧鐘","翻譯","日曆","相機","待辦"],game:["農場","冒險","消消樂","賽車","寵物","塔防","料理"],
  web:["商城","市集","好物","優選","購"],social:["圈","聊聊","日記","樹洞","Live"],saas:["雲","管家","會計","排班","雲端"],
  hw:["手環","音箱","檯燈","掃地機","耳機"],ai:["助理","小幫手","大腦","AI"]};
function productName(cat){return uniqueName(pick(PNAME_A)+pick(PNAME_B[cat]));}   // 跟現有產品重名會加序號
var SERVER_CAP=[0,30000,80000,170000];   // 機房各級可承載的負載

/* ================= 研究 ================= */
var RESEARCH={
  agile:{name:"敏捷開發",cost:40,desc:"技術產出 +10%"},
  design:{name:"設計系統",cost:40,desc:"設計產出 +10%"},
  ecom:{name:"電商技術",cost:70,desc:"解鎖產品「電商平台」",need:[]},
  social:{name:"社群技術",cost:110,desc:"解鎖產品「社群 App」",need:["agile"]},
  cloud:{name:"雲端架構",cost:150,desc:"解鎖「企業雲端服務」，機房容量 +50%",need:["agile"]},
  data:{name:"數據分析",cost:170,desc:"所有產品的市場潛力 +15%",need:["ecom"]},
  qa:{name:"自動化測試",cost:160,desc:"產品評分 +0.4",need:["agile","design"]},
  brand:{name:"品牌行銷學",cost:130,desc:"行銷產出 +25%",need:[]},
  bot:{name:"客服機器人",cost:220,desc:"客服處理量 +50%",need:["cloud"]},
  hw:{name:"硬體實驗室",cost:260,desc:"解鎖「智慧硬體」（中型企業起）",need:["qa"]},
  talent:{name:"頂尖人才計畫",cost:260,desc:"應徵者能力 +6",need:["brand"]},
  green:{name:"永續辦公室",cost:200,desc:"房間維護費 −20%",need:[]},
  ai:{name:"人工智慧",cost:480,desc:"解鎖「AI 助理」（大型企業起）",need:["cloud","data"]},
  global:{name:"跨國市場",cost:600,desc:"所有市場規模 +30%",need:["data","brand"]}
};
var RES_KEYS=Object.keys(RESEARCH);
var LAB_RP=[0,3,6,10];

/* ================= 競爭對手 ================= */
var RIVALS=[
  {name:"藍鯨科技",color:"#5f7fae",val:4e6,grow:.034,str:{tool:6.2,saas:6.4,cloud:6,web:5.6,game:5,social:5.2,hw:5.4,ai:6}},
  {name:"麥穗數位",color:"#d8a94a",val:1.5e6,grow:.04,str:{tool:5.6,web:6.3,social:5.4,game:5.2,saas:5.6,hw:5.2,ai:5.4}},
  {name:"星火互動",color:"#e48f7e",val:2.2e6,grow:.045,str:{game:6.4,social:6,tool:5.2,web:5,saas:4.8,hw:5,ai:5.2}},
  {name:"北極狐軟體",color:"#7cb0c9",val:8e5,grow:.05,str:{tool:5.8,saas:5.8,game:5.4,web:5.2,social:5,hw:5,ai:5.8}},
  {name:"巨石集團",color:"#8f8478",val:2.4e7,grow:.022,str:{hw:6.6,web:6,saas:6,tool:5.4,game:5,social:5.4,ai:6.2}}
];

/* ================= 開局 =================
   money／rep／brand：起始值（沒寫就是 +0／8／3）；first：開局送的案子類型；tag：卡片上的短說明；
   fx：整局有效的加成，規則用 sty("名稱",預設值) 讀取；note：文件用的補充 */
var START_STYLES={
  tech:{name:"工程師創業",ic:"code",team:["eng","eng","des"],skill:[48,42,38],d:"三個寫程式的好朋友，技術底子扎實。",pro:"技術強，研究快",con:"不太會接案"},
  design:{name:"設計師創業",ic:"pen",team:["des","des","eng"],skill:[48,42,38],d:"設計系同學一起出來闖，作品很好看。",pro:"產品評分高",con:"技術慢"},
  sales:{name:"業務出身",ic:"brief",team:["sal","eng","des"],skill:[50,40,38],d:"你在大公司當過頂尖業務，人脈很廣。",pro:"案子多、名聲 +",con:"團隊技術普通",rep:14},
  rich:{name:"家裡有礦",ic:"money",team:["eng","des","mkt"],skill:[34,34,34],d:"爸媽給了一筆創業基金，但團隊都是新手。",pro:"資金 +$60,000",con:"員工能力低",money:60000},
  serial:{name:"連續創業家",ic:"spark",team:["eng","des","sal"],skill:[44,42,42],d:"第三次創業了，業界有點名氣。",pro:"名聲與知名度起步高",con:"資金少一點",money:-12000,rep:20,brand:14},
  data:{name:"數據分析師",ic:"chart",team:["eng","mkt"],skill:[50,46],first:"campaign",tag:"看得準、廣告有效",d:"習慣用數據說話，對市場變化特別敏銳。",
    pro:"資金 +$10,000、看得到下一季的市場風向、行銷活動效果 +20%、快逾期的案子提早 7 天提醒",con:"產品評分 −0.2、開發新產品的工作量 +5%",money:10000,fx:{see:1,camp:1.2,warn:7,score:-.2,dev:1.05}},
  fin:{name:"會計出身",ic:"bank",team:["sal","sup"],skill:[46,44],first:"cs",tag:"固定支出 −15%",d:"精打細算，最懂怎麼讓每一分錢都發揮價值。",
    pro:"房租、維護、福利 −15%，貸款利率 −20%，稅 −15%，帳上負債可以多撐 1 個月",con:"第一年技術、設計與研究產出 −15%；加薪多花 30%；福利低於「員工旅遊」時士氣 −5",fx:{fix:.85,loan:.8,tax:.85,debt:1,rd:.85,raise:1.3,picky:-5}},
  boss:{name:"前大廠主管",ic:"crown",team:["eng","des","sal"],skill:[42,41,41],tag:"士氣高、好招人",d:"帶過百人團隊，但很久沒自己動手做了。",
    pro:"士氣 +5、離職率 −40%、每位主管多帶 3 人、第一年應徵者能力 +6",con:"全公司產出 −6%、薪水行情 +15%、沒有茶水間或休憩室時士氣 −4",fx:{mor:5,quit:.6,span:3,cand:6,out:.94,wage:1.15,room:-4}},
  exco:{name:"離職創業",ic:"card",team:["eng","eng"],skill:[47,43],first:"site",tag:"自帶老客戶與技術",d:"從老東家出來，手裡握著一點技術和舊客戶名單。",
    pro:"開局就有一位老客戶，每月固定付維護費；已經會「敏捷開發」",con:"名聲只有 2；前兩年老東家會來挖角、削價搶案",rep:2,note:"一位老客戶（信任 70，每月維護費 $800，一年一約）、「敏捷開發」、老東家關係 −35"},
  star:{name:"網紅創業者",ic:"camera",team:["mkt","des"],skill:[46,44],first:"campaign",tag:"知名度高、行銷便宜",d:"產品還沒做好，粉絲已經在敲碗了。",
    pro:"知名度 22 起跳、行銷活動費用 −30%、產品更容易意外爆紅",con:"評分太低的產品名聲扣兩倍，知名度也會掉；市場期待 +0.15，客戶的品質要求 +4",brand:22,note:"品牌好感 +6、粉絲 8,000",fx:{adcost:.7,viral:3,flop:2,hope:.15,minq:4}}
};
/* 目前這局的創辦人背景有沒有某項加成；沒有就回傳預設值 */
function sty(k,d){var s=G&&START_STYLES[G.style];return s&&s.fx&&s.fx[k]!=null?s.fx[k]:d;}
var DIFFS={
  easy:{name:"輕鬆",money:90000,rival:-.5,exp:-.3},
  normal:{name:"標準",money:60000,rival:0,exp:0},
  hard:{name:"挑戰",money:42000,rival:.5,exp:.35,wage:1.1}
};

/* ---------- 名字 ---------- */
var SURN="陳林黃張李王吳劉蔡楊許鄭謝郭洪曾邱廖賴周徐蘇葉莊呂江何蕭羅高潘簡朱鍾游彭詹胡施沈余盧梁趙顏柯翁魏孫戴范方宋鄧杜傅侯曹溫薛丁馬蔣唐卓藍馮姚石董紀歐程連古汪湯姜田康白涂尤巫韓".split("");
var GIVEN=["家宇","冠廷","承翰","柏彥","俊傑","哲瑋","志明","建宏","子軒","宥辰","品睿","立揚","文凱","信安","紹恩","昱維","浩然","振宇","泓毅","奕霖",
  "怡君","雅婷","佳穎","詩涵","欣怡","宜庭","婉婷","佩珊","雅雯","思妤","筱涵","品妍","子晴","芷若","郁婷","心怡","家瑜","宛蓉","語彤","若瑜","詠晴","以晨","采潔","沛蓁"];
function makeName(){return pick(SURN)+pick(GIVEN);}

/* ================= 成就 ================= */
var ACH=[
  ["first_c","第一筆生意","完成第一個外包案"],
  ["first_p","作品上架","推出第一款自家產品"],
  ["hit","口碑爆棚","推出評分 8.5 以上的產品"],
  ["masterpiece","神作","推出評分 9.5 以上的產品"],
  ["users10k","一萬名使用者","單一產品使用者破 1 萬"],
  ["users1m","百萬用戶","單一產品使用者破 100 萬"],
  ["team10","十人小隊","員工達到 10 人"],
  ["team30","三十人大家庭","員工達到 30 人"],
  ["team50","五十人企業","員工達到 50 人"],
  ["stage1","小型公司","升級為小型公司"],
  ["stage2","中型企業","升級為中型企業"],
  ["stage3","大型企業","升級為大型企業"],
  ["ipo","敲鐘上市","公司上市"],
  ["month100k","月入十萬","單月收入達 $100,000"],
  ["month1m","月入百萬","單月收入達 $1,000,000"],
  ["big_c","大客戶","完成一個超大型外包案"],
  ["research5","研究狂","完成 5 項研究"],
  ["researchAll","科技樹全開","完成所有研究"],
  ["all_cats","全能公司","每種產品類型都推出過"],
  ["happy","幸福企業","全公司平均士氣 85 以上（10 人以上）"],
  ["no_debt","零負債","借過錢並全部還清"],
  ["owner","老闆還是我","上市時仍持有 51% 以上股份"],
  ["no1","業界第一","公司估值超越所有對手"],
  ["legend","傳奇員工","有員工能力達到 92"]
];

/* ================= 圖示 ================= */
var SV='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">';
var ICONS={
  home:SV+'<path d="M4 11l8-7 8 7v9H4z"/><path d="M10 20v-5h4v5"/></svg>',
  people:SV+'<circle cx="9" cy="8" r="3.2"/><path d="M3 20c.6-3.4 3-5.2 6-5.2s5.4 1.8 6 5.2"/><circle cx="17" cy="9" r="2.4"/><path d="M16.5 14.5c2.4.2 4 1.8 4.5 4.5"/></svg>',
  project:SV+'<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 10h6M9 14h6M9 18h3"/></svg>',
  box:SV+'<path d="M3.5 7.5L12 3l8.5 4.5v9L12 21l-8.5-4.5z"/><path d="M3.5 7.5L12 12l8.5-4.5M12 12v9"/></svg>',
  office:SV+'<rect x="4" y="3" width="16" height="18" rx="1.5"/><path d="M8 7h2M14 7h2M8 11h2M14 11h2M8 15h2M14 15h2M10 21v-3h4v3"/></svg>',
  flask:SV+'<path d="M10 3h4M11 3v6l-5.5 9A2 2 0 0 0 7.2 21h9.6a2 2 0 0 0 1.7-3L13 9V3"/><path d="M8 15h8"/></svg>',
  money:SV+'<circle cx="12" cy="12" r="9"/><path d="M12 6v12M15 8.5c-.6-1-1.7-1.5-3-1.5-1.8 0-3 1-3 2.4 0 3.4 6 1.7 6 4.4 0 1.4-1.3 2.4-3 2.4-1.4 0-2.6-.6-3.2-1.7"/></svg>',
  chart:SV+'<path d="M4 20V4M4 20h16"/><path d="M7 15l4-4 3 3 5-6"/></svg>',
  target:SV+'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/></svg>',
  code:SV+'<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/></svg>',
  pen:SV+'<path d="M15 4l5 5L9 20H4v-5z"/><path d="M13 6l5 5"/></svg>',
  brief:SV+'<rect x="3" y="8" width="18" height="12" rx="2"/><path d="M9 8V6a3 3 0 0 1 6 0v2M3 13h18"/></svg>',
  mega:SV+'<path d="M4 10v4h3l7 4V6L7 10z"/><path d="M17.5 9a4 4 0 0 1 0 6M7 14l1.5 5h2.5l-1-4.5"/></svg>',
  headset:SV+'<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="13" width="4" height="6" rx="1.5"/><rect x="17" y="13" width="4" height="6" rx="1.5"/><path d="M19 19c0 1.5-2 2.5-5 2.5"/></svg>',
  desk:SV+'<rect x="3" y="4" width="18" height="11" rx="1.5"/><path d="M8 20h8M12 15v5"/></svg>',
  meeting:SV+'<rect x="6" y="8" width="12" height="8" rx="4"/><circle cx="5" cy="5" r="1.6"/><circle cx="12" cy="4.5" r="1.6"/><circle cx="19" cy="5" r="1.6"/><circle cx="5" cy="19" r="1.6"/><circle cx="19" cy="19" r="1.6"/></svg>',
  coffee:SV+'<path d="M4 9h13v6a5 5 0 0 1-5 5h-3a5 5 0 0 1-5-5zM17 10h2a2.5 2.5 0 0 1 0 5h-2M8 3v3M12 3v3"/></svg>',
  sofa:SV+'<path d="M4 11V8a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v3"/><path d="M2 12a2 2 0 0 1 4 0v2h12v-2a2 2 0 0 1 4 0v6H2zM5 18v2M19 18v2"/></svg>',
  server:SV+'<rect x="4" y="3" width="16" height="7" rx="1.5"/><rect x="4" y="14" width="16" height="7" rx="1.5"/><path d="M8 6.5h.01M8 17.5h.01M12 6.5h4M12 17.5h4"/></svg>',
  camera:SV+'<path d="M3 8h4l2-3h6l2 3h4v11H3z"/><circle cx="12" cy="13" r="3.5"/></svg>',
  food:SV+'<path d="M4 17h16M5 17a7 7 0 0 1 14 0M12 10V8M10 8h4M3 21h18"/></svg>',
  crown:SV+'<path d="M3 8l4 4 5-7 5 7 4-4-2 11H5z"/></svg>',
  phone:SV+'<rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M11 18.5h2"/></svg>',
  game:SV+'<path d="M7 8h10a4 4 0 0 1 4 4.5l-.6 4a2.6 2.6 0 0 1-4.6 1.2L14.5 16h-5l-1.3 1.7a2.6 2.6 0 0 1-4.6-1.2l-.6-4A4 4 0 0 1 7 8z"/><path d="M8 11v3M6.5 12.5h3M15.5 12h.01M17.5 13.5h.01"/></svg>',
  cart:SV+'<path d="M3 4h2.5l2 11h11l2-8H7"/><circle cx="9" cy="19" r="1.5"/><circle cx="17" cy="19" r="1.5"/></svg>',
  chat:SV+'<path d="M4 5h16v11H10l-5 4v-4H4z"/><path d="M8 10h.01M12 10h.01M16 10h.01"/></svg>',
  cloud:SV+'<path d="M7 18a4.5 4.5 0 0 1-.6-9A6 6 0 0 1 18 9.5a4.3 4.3 0 0 1-.5 8.5z"/></svg>',
  chip:SV+'<rect x="6" y="6" width="12" height="12" rx="2"/><rect x="9.5" y="9.5" width="5" height="5" rx="1"/><path d="M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3"/></svg>',
  spark:SV+'<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/></svg>',
  star:SV+'<path d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8 6.6 19.7l1.1-6.1L3.2 9.4l6.1-.8z"/></svg>',
  up:SV+'<path d="M12 19V6M6 11l6-6 6 6"/></svg>',
  down:SV+'<path d="M12 5v13M6 13l6 6 6-6"/></svg>',
  lock:SV+'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
  logo:SV+'<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.4M12 19.1v2.4M2.5 12h2.4M19.1 12h2.4M5.3 5.3l1.7 1.7M17 17l1.7 1.7M5.3 18.7L7 17M17 7l1.7-1.7"/></svg>'
};
function icon(k,cls){return (ICONS[k]||ICONS.box).replace("<svg ",'<svg aria-hidden="true"'+(cls?' class="'+cls+'"':"")+" ");}
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
