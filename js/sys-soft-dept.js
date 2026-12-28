"use strict";
/* ================= 軟體設計部門樹：規則 =================
   資料在 data-soft-dept.js，畫面在 ui-soft-dept.js。狀態在 G.sdp（舊存檔沒有
   就補，並依既有空間與員工自動對應已開部門，不重複收費）。
   軟體設計不是 v2 行業（沒有事業線 L），部門樹直接掛在公司上：
   本業是軟體設計、或另外開了軟體事業線（swOn）時生效。
   與既有軟體機制整合，不另做一套：部門正式開設後，透過包裝既有函數給加成——
   UI/UX／人機互動／非功能性 → lossMult（使用者流失）、
   架構／分散式／UI/UX → potential（產品潛力）、API／資料儲存／效能 → dailyRev、
   DDD／設計模式／可測試性 → projQuality（專案品質）、
   分散式 → serverCap（伺服器容量）、人機互動／非功能性 → ticketsOf（客服工單）、
   API／架構／安全設計 → dressOffer（案子價錢）；每月另依部門降產品技術債。
   部門收入：每月依案量需求（員工數與產品使用者縮放）與主力人力量能結算
   （試營運半額、開設全額），部門案子結案也歸戶。隨機不新增：
   部門事件隨機抽取。 */
function sdpDef(){return {dept:{},seenLv:0,log:[],evN:0,evD:0};}
function sdpOn(){return typeof G!=="undefined"&&!!G&&G.started&&(G.co==="soft"||(typeof swOn==="function"&&swOn()));}
function sdpFix(){
  if(!G)return;
  var fresh=!isObj(G.sdp);
  if(fresh)G.sdp=sdpDef();var X=G.sdp;
  if(!isObj(X.dept))X.dept={};
  Object.keys(X.dept).forEach(function(id){if(!SDP_DEPT[id])delete X.dept[id];});
  SDP_KEYS.forEach(function(id){
    var d=X.dept[id];if(!isObj(d))d=X.dept[id]={open:0,cases:0,rev:0,lastRev:0,lastCases:0};
    d.open=d.open?1:0;d.cases=numOr(d.cases,0,0);d.rev=numOr(d.rev,0,0);
    d.lastRev=numOr(d.lastRev,0,0);d.lastCases=numOr(d.lastCases,0,0);});
  X.seenLv=Math.floor(numOr(X.seenLv,0,0,4));
  X.evN=Math.floor(numOr(X.evN,0,0));X.evD=Math.floor(numOr(X.evD,0,0));
  X.log=Array.isArray(X.log)?X.log.filter(function(s){return typeof s==="string";}).slice(0,8):[];
  /* 舊存檔第一次讀入：已經蓋好空間、招到主力的部門，視為早就開設，不重複收費 */
  if(fresh&&sdpOn()&&typeof roomsOf==="function"){
    var got=[];
    SDP_KEYS.forEach(function(id){
      var d=SDP_DEPT[id];
      if(sdpRoomN(d)&&staffOf(d.role).length){X.dept[id].open=1;got.push(d.name);}
    });
    if(got.length)X.log.unshift("依既有空間與員工，自動對應已開部門："+got.join("、"));
  }
}
var _sdpMigrate=migrate;
migrate=function(o){o=_sdpMigrate(o);var keep=G;G=o;try{sdpFix();}catch(e){}G=keep;return o;};
function sdp(){if(!isObj(G.sdp))sdpFix();return G.sdp;}
function sdpStaff(d){return staffOf(d.role).length;}
function sdpRoomN(d){return roomsOf(d.room).length+(d.alt?roomsOf(d.alt).length:0);}
/* 狀態：lock 未解鎖／ready 階級到了但空間或主力未齊／trial 試營運／open 已開設 */
function sdpState(d){
  if(sdp().dept[d.id].open)return "open";
  if(G.stage<d.lv-1)return "lock";
  if(sdpRoomN(d)&&sdpStaff(d))return "trial";
  return "ready";
}
function sdpIsOpen(id){var d=SDP_DEPT[id];return !!d&&sdpOn()&&sdpState(d)==="open";}
function sdpOpenCount(){return SDP_KEYS.filter(function(id){return sdpIsOpen(id);}).length;}
function sdpTrialCount(){return SDP_KEYS.filter(function(id){return sdpState(SDP_DEPT[id])==="trial";}).length;}
/* 主力職位被多個部門共用時（全端顧模組化與程式碼品質），量能分攤，不重複計算 */
function sdpStaffEff(d){
  var share=SDP_KEYS.filter(function(id){var x=SDP_DEPT[id];
    return x.role===d.role&&["trial","open"].indexOf(sdpState(x))>=0;}).length;
  return sdpStaff(d)/Math.max(1,share);
}
/* 案量需求跟著公司規模走：員工越多、產品使用者越多，顧問與改造案越多 */
function sdpDemand(d){
  var users=sum(G.products,function(p){return p.status==="live"?p.users:0;});
  return d.dem*(.4+G.staff.length/14+Math.min(1.2,users/60000));
}
function sdpServed(d){return Math.min(sdpDemand(d),sdpStaffEff(d)*d.cap);}
/* 支援部門開設，本部門收入加成（架構支援分散式、DDD 支援重構、測試支援品質） */
var SDP_SYN={dist:[["arch",.12],["oper",.08]],datast:[["arch",.08]],
  nfr:[["oper",.1],["dist",.08]],ddd:[["patterns",.08],["oop",.08]],
  api:[["arch",.08],["secdesign",.06]],uiux:[["hci",.1]],
  testable:[["code",.08]],oper:[["nfr",.08],["dist",.06]],
  perf:[["datast",.08]],secdesign:[["api",.06]]};
function sdpSynMul(d){
  var m=1;(SDP_SYN[d.id]||[]).forEach(function(a){if(sdpIsOpen(a[0]))m+=a[1];});
  return m;
}
function sdpMonthRev(d){
  var st=sdpState(d);if(st!=="trial"&&st!=="open")return 0;
  return Math.round(sdpServed(d)*d.fee*sdpSynMul(d)*(st==="trial"?.5:1));
}
function sdpUpkeep(d){return Math.round(d.cost*.015)+60;}
function sdpLockWhy(d){
  return G.stage<d.lv-1?"公司升到「"+STAGES[d.lv-1].name+"」（"+SDP_LV[d.lv]+"）解鎖，現在是「"+STAGES[G.stage].name+"」":"";
}
function sdpBlock(id){
  var d=SDP_DEPT[id];if(!d)return "沒有這個部門";
  var st=sdpState(d);
  if(st==="lock")return sdpLockWhy(d);
  if(st==="open")return "已經開設了";
  if(!sdpRoomN(d))return "先蓋"+ROOMS[d.room].name+"（部門總覽或辦公室）";
  if(!sdpStaff(d))return "先招一位"+ROLES[d.role].name;
  if(G.money<d.cost)return "資金不足，開設要 "+fmtMoney(d.cost);
  return "";
}
function sdpOpen(id){
  if(!sdpOn())return "";var e=sdpBlock(id);if(e)return e;
  var d=SDP_DEPT[id];
  if(d.cost)addMoney(-d.cost,"build");
  sdp().dept[id].open=1;
  var X=sdp();X.log.unshift("開設「"+d.name+"」部門");if(X.log.length>8)X.log.pop();
  HOOK.log("「"+d.name+"」部門正式開設："+d.fx,"good");
  chron("開設軟體設計部門「"+d.name+"」","stage");memoClear();
  return "";
}
/* 開局就有的基本部門（API／UI/UX／程式碼品質）自動開設，開設成本 0 */
function sdpSync(){
  if(!sdpOn())return;
  ["api","uiux","code"].forEach(function(id){
    var d=SDP_DEPT[id];
    if(!sdp().dept[id].open&&sdpRoomN(d)&&sdpStaff(d))sdp().dept[id].open=1;
  });
}
function sdpRoleOpen(deptId){
  var d=SDP_DEPT[deptId];
  return !!d&&sdpOn()&&G.stage>=d.lv-1&&sdpRoomN(d)>0;
}
function sdpKpi(k){
  if(!sdpOn())return null;sdpSync();
  if(k==="dept")return sdpOpenCount();
  if(k==="rev")return sum(SDP_KEYS,function(id){return sdp().dept[id].lastRev;});
  return null;
}

/* ---------- 建造與案子門檻：未解鎖部門的空間／家具不出現在清單，案子不會來；
   不是軟體公司（也沒開軟體事業線）時，部門空間與家具不開放 ---------- */
var SDP_FURN_DEPT={};
SDP_ROOM_KEYS.forEach(function(rid){
  var r=SDP_ROOM[rid],dept=SDP_KEYS.filter(function(id){return SDP_DEPT[id].room===rid;})[0];
  if(dept){SDP_FURN_DEPT[r.station]=dept;SDP_FURN_DEPT[r.feature]=dept;}
});
function sdpRoomLocked(t){
  var r=SDP_ROOM[t];if(!r)return "";
  if(!sdpOn())return "軟體設計公司的部門空間";
  var d=SDP_DEPT[SDP_KEYS.filter(function(id){return SDP_DEPT[id].room===t;})[0]];
  return d&&sdpState(d)==="lock"?sdpLockWhy(d):"";
}
var _sdpRoomBiz=roomBiz;
roomBiz=function(t){
  if(SDP_ROOM[t]&&sdpRoomLocked(t))return false;
  return _sdpRoomBiz(t);
};
var _sdpCanRoom=canBuildRoom;
canBuildRoom=function(k,t){
  var why=SDP_ROOM[t]?sdpRoomLocked(t):"";
  if(why)return why+"，才能蓋"+ROOMS[t].name+"，部門總覽看得到條件";
  return _sdpCanRoom(k,t);
};
var _sdpFurnOk=furnOk;
furnOk=function(id){
  var dept=SDP_FURN_DEPT[id];
  if(dept){
    if(!sdpOn())return false;
    var d=SDP_DEPT[dept];
    if(d&&sdpState(d)==="lock"&&!sdpRoomN(d))return false;
  }
  return _sdpFurnOk(id);
};
var _sdpTplOpen=tplOpen;
tplOpen=function(t){
  var dept=SDP_TPL_DEPT[t.id];
  if(dept){
    if(!sdpOn())return false;
    var st=sdpState(SDP_DEPT[dept]);if(st!=="trial"&&st!=="open")return false;
  }
  return _sdpTplOpen(t);
};

/* ---------- 整合加成（包裝既有函數，部門開設才生效，總量封頂） ---------- */
/* 使用者流失：UI/UX、人機互動、非功能性讓人留下來 */
var _sdpLoss=lossMult;
lossMult=function(p){
  var v=_sdpLoss(p);if(!sdpOn())return v;
  var m=0;
  if(sdpIsOpen("uiux"))m+=.06;
  if(sdpIsOpen("hci"))m+=.05;
  if(sdpIsOpen("nfr"))m+=.05;
  if(sdpIsOpen("oper"))m+=.04;
  return clamp(v*(1-Math.min(.18,m)),.4,2.4);
};
/* 產品潛力：架構與分散式撐得起大流量，UI/UX 讓人想試 */
var _sdpPotential=potential;
potential=function(p){
  var v=_sdpPotential(p);if(!sdpOn())return v;
  var m=0;
  if(sdpIsOpen("arch"))m+=.04;
  if(sdpIsOpen("dist"))m+=.05;
  if(sdpIsOpen("uiux"))m+=.04;
  return v*(1+Math.min(.12,m));
};
/* 產品收入：API 平台、資料儲存、效能讓每一位使用者更值錢 */
var _sdpDailyRev=dailyRev;
dailyRev=function(p){
  var v=_sdpDailyRev(p);if(!sdpOn()||p.status!=="live")return v;
  var m=0;
  if(sdpIsOpen("api"))m+=.03;
  if(sdpIsOpen("datast"))m+=.03;
  if(sdpIsOpen("perf"))m+=.02;
  return v*(1+Math.min(.08,m));
};
/* 專案品質：DDD、設計模式、可測試性讓交付更穩 */
var _sdpQuality=projQuality;
projQuality=function(p){
  var v=_sdpQuality(p);if(!sdpOn())return v;
  var m=0;
  if(sdpIsOpen("ddd"))m+=2;
  if(sdpIsOpen("patterns"))m+=1.5;
  if(sdpIsOpen("testable"))m+=2;
  if(sdpIsOpen("code"))m+=1;
  return v+Math.min(6,m);
};
/* 伺服器容量：分散式設計把機器用得更有效率 */
var _sdpServerCap=serverCap;
serverCap=function(){
  var v=_sdpServerCap();
  return sdpOn()&&sdpIsOpen("dist")?v*1.25:v;
};
/* 客服工單：人機互動防呆、非功能性穩定，工單自然少 */
var _sdpTickets=ticketsOf;
ticketsOf=function(p){
  var v=_sdpTickets(p);if(!sdpOn())return v;
  if(sdpIsOpen("hci"))v*=.9;
  if(sdpIsOpen("nfr"))v*=.85;
  return v;
};
/* 案子價錢：API、架構、安全設計是客戶願意多付錢的專業 */
var _sdpDress=dressOffer;
dressOffer=function(o){
  _sdpDress(o);
  if(o.biz||!sdpOn())return;
  var m=1;
  if(sdpIsOpen("api"))m+=.05;
  if(sdpIsOpen("arch"))m+=.04;
  if(sdpIsOpen("secdesign"))m+=.04;
  if(m>1)o.pay=Math.round(o.pay*m/100)*100;
};
/* 部門案子結案歸戶：案量與收入記到對應部門 */
var _sdpFinish=finishContract;
finishContract=function(p){
  var dept=p&&SDP_TPL_DEPT[p.tpl],before=dept?G.money:0;
  _sdpFinish(p);
  if(dept&&sdpOn()){
    sdpFix();var e=sdp().dept[dept];
    e.cases+=1;e.rev+=Math.max(0,Math.round(G.money-before));
  }
};

/* ---------- 部門事件：依已開部門輪替出現（架構爭論、API 版本、UX 測試、
   技術債、資安審查、效能事故、部署之夜、領域建模） ---------- */
function sdpEvFx(f){
  var m=[];
  if(f.m){var v=Math.round(f.m*1000);addMoney(v,"event");m.push((v>0?"+":"−")+fmtMoney(Math.abs(v)));}
  if(f.risk&&!chance(f.risk))return "幸好沒事";
  if(f.rep){G.rep=clamp(G.rep+f.rep,0,100);m.push("名聲 "+(f.rep>0?"+":"−")+Math.abs(f.rep));}
  if(f.bra){G.brand=clamp(G.brand+f.bra,0,100);m.push("知名度 +"+f.bra);}
  if(f.mor){mor(f.mor);m.push("士氣 "+(f.mor>0?"+":"−")+Math.abs(f.mor));}
  if(f.debt)G.products.forEach(function(p){if(p.status==="live")p.debt=clamp(p.debt+f.debt,0,100);});
  return m.join("，");
}
var SDP_EV=[
["arch","架構會議吵翻天","微服務派和單體派在白板前對峙，誰也不讓誰。產品經理看著你。",
  [["辦一場架構評審，用數據決定","花錢，士氣與名聲 +",{m:-1.2,mor:2,rep:1}],
   ["先照現況做，之後再拆","技術債 +",{debt:3}]]],
["api","大客戶要求 API 改版","合作夥伴說舊版 API 要停用了，給你們一個月遷移，順便問能不能多開幾個端點。",
  [["做版本並行，舊版維護半年","花錢，名聲 +",{m:-1.5,rep:2}],
   ["直接切換新版","有風險，名聲可能掉",{risk:.5,rep:-3}]]],
["uiux","使用者測試翻車","五位受測者有四位找不到結帳按鈕，設計師的臉綠了。",
  [["立刻改版，設計系統一起補","花錢，知名度 +",{m:-1,bra:3}],
   ["加一個教學提示就好","士氣 −",{mor:-2}]]],
["code","祖傳程式碼沒人敢碰","核心模組的作者離職三年了，註解只有一句「不要動這裡」。",
  [["排一個重構衝刺，補測試護欄","花錢，技術債 −",{m:-1.8,debt:-6}],
   ["繼續繞過去寫","技術債 +",{debt:4}]]],
["secdesign","客戶資安審查","企業客戶派稽核來查權限控管和稽核紀錄，問得很細。",
  [["拿出威脅模型和紀錄，逐項說明","名聲 +",{rep:2,mor:1}],
   ["臨時補文件","花錢，士氣 −",{m:-1,mor:-2}]]],
["perf","大促流量衝垮服務","行銷活動太成功，使用者湧進來，頁面開始轉圈圈。",
  [["效能團隊連夜優化與擴容","花錢，名聲 +",{m:-2,rep:1}],
   ["先限流，保住核心功能","名聲小掉",{rep:-1}]]],
["oper","部署之夜","今晚要上大版本，SRE 排了回滾計畫，咖啡也煮好了。",
  [["照計畫灰度發布","士氣 +，名聲 +",{mor:2,rep:1}],
   ["一次全上，拚了","有風險，技術債與名聲可能掉",{risk:.4,rep:-3,debt:3}]]],
["ddd","領域語言對不起來","業務說的「訂單」和工程說的「訂單」根本是兩件事，會議開了三小時。",
  [["辦事件風暴工作坊，統一語言","花錢，士氣 +，技術債 −",{m:-1.2,mor:2,debt:-3}],
   ["各自理解，之後再說","技術債 +",{debt:3}]]]
];
function sdpEvent(){
  var ok=SDP_EV.map(function(e,i){return i;}).filter(function(i){
    return sdpIsOpen(SDP_EV[i][0]);});
  if(!ok.length)return;
  var X=sdp(),e=SDP_EV[pick(ok)];X.evN++;X.evD=G.day;
  G.queue.push({type:"event",ev:{title:e[1],text:e[2],
    choices:e[3].map(function(c){return {t:c[0],sub:c[1],
      fn:function(){return sdpEvFx(c[2]);}};})}});
}

/* ---------- 每週／每月 ---------- */
var _sdpExtDay=extDay;
extDay=function(wk){
  _sdpExtDay(wk);
  if(!wk||!sdpOn())return;
  sdpFix();sdpSync();var X=sdp();
  /* 公司升階：通知新解鎖的部門 */
  var lv=G.stage+1;
  if(lv>X.seenLv){
    var fresh=SDP_KEYS.filter(function(id){var d=SDP_DEPT[id];return d.lv>X.seenLv&&d.lv<=lv;})
      .map(function(id){return SDP_DEPT[id].name;});
    X.seenLv=lv;
    if(fresh.length)HOOK.log("部門樹解鎖："+fresh.join("、")+"。到「研發 → 部門總覽」蓋空間、招主力、開設部門","good");
  }
  /* 部門事件：每三週從已開部門事件隨機抽一件 */
  if(G.day-X.evD>=21)sdpEvent();
};
var _sdpMonthPre=extMonthPre;
extMonthPre=function(){
  _sdpMonthPre();
  if(!sdpOn())return;
  sdpFix();sdpSync();var X=sdp(),rev=0,up=0;
  SDP_KEYS.forEach(function(id){
    var d=SDP_DEPT[id],st=sdpState(d),r=sdpMonthRev(d),e=X.dept[id];
    e.lastRev=r;e.lastCases=st==="trial"||st==="open"?Math.round(sdpServed(d)):0;
    if(r>0){e.cases+=sdpServed(d);e.rev+=r;rev+=r;}
    if(st==="open"&&d.cost>0)up+=sdpUpkeep(d);
  });
  if(rev>0)addMoney(rev,"contract");
  if(up>0)addMoney(-up,"upkeep");
  /* 架構、DDD、程式碼品質、可測試性：每月慢慢還一點技術債 */
  var pay=0;
  if(sdpIsOpen("arch"))pay+=.8;
  if(sdpIsOpen("ddd"))pay+=1;
  if(sdpIsOpen("code"))pay+=.8;
  if(sdpIsOpen("testable"))pay+=.8;
  if(sdpIsOpen("oop"))pay+=.5;
  if(pay>0)G.products.forEach(function(p){
    if(p.status==="live")p.debt=clamp(p.debt-pay,0,100);});
};