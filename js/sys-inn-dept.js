"use strict";
/* ================= 旅宿部門樹：規則 =================
   資料在 data-inn-dept.js，畫面在 ui-inn-dept.js。狀態在 L.idp（舊存檔沒有就補，
   並依既有空間與員工自動對應已開部門，不重複收費）。
   與既有旅宿機制整合，不另做一套：部門正式開設後，透過包裝既有函數給加成——
   收益管理／行政樓層／禮賓／Spa／餐廳 → innLift（ADR、RevPAR），
   業務／行銷公關／禮賓／親子 → innOcc2（OCC，淡季額外補），
   訂房中心／收益管理／行銷公關／資訊室 → ihFee（OTA 佣金）與 innDirect（直接訂房），
   客房清潔／PA／洗衣 → innClean（打掃速度），各服務部門 → innGoal（評價目標），
   機電／弱電／節能 → innPower（水電維護費），洗衣／採購／倉儲 → ihLinen／ihCostM（成本），
   業務／宴會 → dressOffer（團體訂單價錢），安管／人資／弱電／健身 → 稽查。
   部門收入：每月依案量需求（客房數與淡旺季縮放）與主力人力量能結算
   （試營運半額、開設全額），部門訂單結案也歸戶到該部門。隨機不新增：
   部門事件用固定輪替，避免影響其他系統亂數順序。 */
/* 部門訂單的住宿型態：t 客人類型、n 住幾晚、m 比平常房價多少、k 房間數打折、all 整棟 */
Object.assign(IHORD,{
  idp_wed:{t:"婚宴賓客",n:[1,2],m:1.3,all:1},idp_corp:{t:"簽約企業",n:[1,3],m:1.05,k:.8},
  idp_tour:{t:"旅行社團體",n:[1,2],m:1},idp_fest:{t:"節慶旅客",n:[2,4],m:1.15},
  idp_kol:{t:"KOL 團隊",n:[1,2],m:1.2,k:.5},idp_exec:{t:"行政樓層貴賓",n:[2,3],m:1.6,k:.5},
  idp_spa:{t:"Spa 假期團",n:[2,3],m:1.25,k:.7},idp_kids:{t:"親子家庭團",n:[2,4],m:1.1,k:.8},
  idp_dine:{t:"餐廳包場客",n:[1,2],m:1.2,k:.7},idp_cake:{t:"喜餅試吃客",n:[1,2],m:1.1,k:.5},
  idp_mice:{t:"會議代表",n:[2,3],m:1.15},idp_onsen:{t:"溫泉養生團",n:[1,3],m:1.2,k:.8},
  idp_vip:{t:"國際貴賓",n:[2,3],m:1.55,k:.5},idp_long:{t:"企業派駐",n:[7,14],m:.9,k:.6}});
/* 建造家具分類補部門空間，部門家具才會出現在建造清單（依系分組，sys 擋未解鎖） */
if(typeof IHFCAT!=="undefined"){
  IHFCAT[0][2].push("concroom","execlounge","telroom");
  IHFCAT[2][2].push("cnrest","westrest","jprest","barroom","caferoom","rmsroom","cnkit",
    "westkit","bakeroom","banqkit","empcant","butchroom","jpkit","stewroom");
  IHFCAT[3][2].push("paroom","lostroom","floroom","salesoff","yieldroom","mktroom","weakroom",
    "carproom","energyroom","finoff","auditroom","purchroom","whroom","hroff","secroom","itroom");
  IHFCAT[4][2].push("poolroom","sparoom","kidsroom");
}
function idpDef(){return {dept:{},seenLv:0,log:[],evN:0,evD:0};}
function idpFix(L){
  var fresh=!isObj(L.idp);
  if(fresh)L.idp=idpDef();var X=L.idp;
  if(!isObj(X.dept))X.dept={};
  Object.keys(X.dept).forEach(function(id){if(!IDP_DEPT[id])delete X.dept[id];});
  IDP_KEYS.forEach(function(id){
    var d=X.dept[id];if(!isObj(d))d=X.dept[id]={open:0,cases:0,rev:0,lastRev:0,lastCases:0};
    d.open=d.open?1:0;d.cases=numOr(d.cases,0,0);d.rev=numOr(d.rev,0,0);
    d.lastRev=numOr(d.lastRev,0,0);d.lastCases=numOr(d.lastCases,0,0);});
  X.seenLv=Math.floor(numOr(X.seenLv,L.lv||1,0,5));
  X.evN=Math.floor(numOr(X.evN,0,0));X.evD=Math.floor(numOr(X.evD,0,0));
  X.log=Array.isArray(X.log)?X.log.filter(function(s){return typeof s==="string";}).slice(0,8):[];
  /* 舊存檔第一次讀入：已經蓋好空間、招到主力的部門，視為早就開設，不重複收費 */
  if(fresh&&L.open&&typeof roomsOf==="function"){
    var got=[];
    IDP_KEYS.forEach(function(id){
      var d=IDP_DEPT[id];
      if(idpRoomN(d)&&staffOf(d.role).length){X.dept[id].open=1;got.push(d.name);}
    });
    if(got.length)X.log.unshift("依既有空間與員工，自動對應已開部門："+got.join("、"));
  }
}
lineMore("inn",function(L){L.idp=idpDef();idpFix(L);},function(L){idpFix(L);});
function idp(L){if(!isObj(L.idp))idpFix(L);return L.idp;}
function idpOn(L){return !!(L&&L.v2&&L.open);}
function idpStaff(d){return staffOf(d.role).length;}
function idpRoomN(d){return roomsOf(d.room).length+(d.alt?roomsOf(d.alt).length:0);}
/* 狀態：lock 未解鎖／ready 等級到了但空間或主力未齊／trial 試營運／open 已開設 */
function idpState(L,d){
  if(idp(L).dept[d.id].open)return "open";
  if(L.lv<d.lv||(d.rm&&L.rooms<d.rm))return "lock";
  if(idpRoomN(d)&&idpStaff(d))return "trial";
  return "ready";
}
function idpIsOpen(L,id){var d=IDP_DEPT[id];return !!d&&!!L&&idpOn(L)&&idpState(L,d)==="open";}
function idpOpenCount(L){return IDP_KEYS.filter(function(id){return idpIsOpen(L,id);}).length;}
function idpTrialCount(L){return IDP_KEYS.filter(function(id){return idpState(L,IDP_DEPT[id])==="trial";}).length;}
/* 主力職位被多個部門共用時（餐飲服務員顧三間餐廳），量能分攤，不重複計算 */
function idpStaffEff(L,d){
  var share=IDP_KEYS.filter(function(id){var x=IDP_DEPT[id];
    return x.role===d.role&&["trial","open"].indexOf(idpState(L,x))>=0;}).length;
  return idpStaff(d)/Math.max(1,share);
}
/* 案量需求跟著客房數與淡旺季走：房間越多、旺季，餐飲宴會 Spa 的客人越多 */
function idpDemand(L,d){
  var season=typeof INS!=="undefined"?clamp(INS[G.month-1],.65,1.35):1;
  return d.dem*(.45+L.rooms/11)*season;
}
function idpServed(L,d){return Math.min(idpDemand(L,d),idpStaffEff(L,d)*d.cap);}
/* 廚房與後勤支援餐廳：支援部門開設，本部門收入加成（真實生效在月結） */
var IDP_SYN={cnrest:[["cnkit",.15],["stew",.1],["butcher",.05]],
  westrest:[["westkit",.15],["stew",.1],["butcher",.05]],
  jprest:[["jpkit",.15],["stew",.1],["butcher",.05]],
  buffet:[["westkit",.08],["stew",.1]],banquet:[["banqkit",.15],["cnkit",.1],["stew",.1]],
  cafe:[["bakery",.1]],bar:[["stew",.1]]};
function idpSynMul(L,d){
  var m=1;(IDP_SYN[d.id]||[]).forEach(function(a){if(idpIsOpen(L,a[0]))m+=a[1];});
  return m;
}
function idpMonthRev(L,d){
  var st=idpState(L,d);if(st!=="trial"&&st!=="open")return 0;
  return Math.round(idpServed(L,d)*d.fee*opsMul(.6)*idpSynMul(L,d)*(st==="trial"?.5:1));
}
function idpUpkeep(d){return Math.round(d.cost*.015)+60;}
function idpLockWhy(L,d){
  if(L.lv<d.lv)return "事業 "+d.lv+" 級（"+IDP_LV[d.lv]+"）解鎖，現在 "+L.lv+" 級";
  if(d.rm&&L.rooms<d.rm)return "要有 "+d.rm+" 間客房，現在 "+L.rooms+" 間";
  return "";
}
function idpBlock(L,id){
  var d=IDP_DEPT[id];if(!d)return "沒有這個部門";
  var st=idpState(L,d);
  if(st==="lock")return idpLockWhy(L,d);
  if(st==="open")return "已經開設了";
  if(!idpRoomN(d))return "先蓋"+ROOMS[d.room].name+"（部門總覽或館舍）";
  if(!idpStaff(d))return "先招一位"+ROLES[d.role].name;
  if(G.money<d.cost)return "資金不足，開設要 "+fmtMoney(d.cost);
  return "";
}
function idpOpen(id){
  var L=v2L("inn");if(!L)return "";var e=idpBlock(L,id);if(e)return e;
  var d=IDP_DEPT[id];
  if(d.cost)bizPay("inn",d.cost,"部門開設");
  idp(L).dept[id].open=1;
  var X=idp(L);X.log.unshift("開設「"+d.name+"」部門");if(X.log.length>8)X.log.pop();
  HOOK.log("「"+d.name+"」部門正式開設："+d.fx,"good");
  chron("開設旅宿部門「"+d.name+"」","stage");bizXp("inn",1.5);memoClear();
  return "";
}
/* 開局就有的基本部門（前廳櫃檯／客房清潔／訂房中心）自動開設，開設成本 0 */
function idpSync(L){
  if(!idpOn(L))return;
  ["front","hk","resvctr"].forEach(function(id){
    var d=IDP_DEPT[id];
    if(!idp(L).dept[id].open&&idpRoomN(d)&&idpStaff(d))idp(L).dept[id].open=1;
  });
}
function idpRoleOpen(deptId){
  var L=v2L("inn"),d=IDP_DEPT[deptId];
  return !!L&&!!d&&L.lv>=d.lv&&(!d.rm||L.rooms>=d.rm)&&idpRoomN(d)>0;
}
function idpKpi(k){
  var L=v2L("inn");if(!L||!L.open)return null;idpSync(L);
  if(k==="dept")return idpOpenCount(L);
  if(k==="rev")return sum(IDP_KEYS,function(id){return idp(L).dept[id].lastRev;});
  return null;
}

/* ---------- 建造與訂單門檻：未解鎖部門的空間／家具不出現在清單，訂單不會來 ---------- */
var IDP_FURN_DEPT={};
IDP_ROOM_KEYS.forEach(function(rid){
  var r=IDP_ROOM[rid],dept=IDP_KEYS.filter(function(id){return IDP_DEPT[id].room===rid;})[0];
  if(dept){IDP_FURN_DEPT[r.station]=dept;IDP_FURN_DEPT[r.feature]=dept;}
});
[["hdfx","front"],["hdlinen","hk"],["hdiron","laundry"],["hdbuffet","buffet"],
 ["hdwedding","banquet"],["hdgallery","shops"],["hdsauna","fitness"],["hdmech","mech"]
].forEach(function(a){IDP_FURN_DEPT[a[0]]=a[1];});
function idpRoomLocked(t){
  var r=IDP_ROOM[t];
  if(!r||v2co()!=="inn")return "";
  var L=v2L("inn");if(!L)return "";
  var d=IDP_DEPT[IDP_KEYS.filter(function(id){return IDP_DEPT[id].room===t;})[0]];
  return d&&idpState(L,d)==="lock"?idpLockWhy(L,d):"";
}
var _idpRoomBiz=roomBiz;
roomBiz=function(t){
  if(IDP_ROOM[t]&&v2co()==="inn"&&idpRoomLocked(t))return false;
  return _idpRoomBiz(t);
};
var _idpCanRoom=canBuildRoom;
canBuildRoom=function(k,t){
  var why=IDP_ROOM[t]?idpRoomLocked(t):"";
  if(why)return why+"，才能蓋"+ROOMS[t].name+"，部門總覽看得到條件";
  return _idpCanRoom(k,t);
};
var _idpFurnOk=furnOk;
furnOk=function(id){
  var dept=IDP_FURN_DEPT[id];
  if(dept&&v2co()==="inn"){var L=v2L("inn"),d=IDP_DEPT[dept];
    if(L&&d&&idpState(L,d)==="lock"&&!idpRoomN(d))return false;}
  return _idpFurnOk(id);
};
var _idpTplOpen=tplOpen;
tplOpen=function(t){
  var dept=IDP_TPL_DEPT[t.id];
  if(dept){var L=v2L("inn");if(!L)return false;
    var st=idpState(L,IDP_DEPT[dept]);if(st!=="trial"&&st!=="open")return false;}
  return _idpTplOpen(t);
};

/* ---------- 整合加成（包裝既有函數，部門開設才生效，總量封頂） ---------- */
/* ADR：收益管理、行政樓層、禮賓、Spa、健身、花藝、特色餐廳 */
var _idpLift=innLift;
innLift=function(L){
  var v=_idpLift(L);if(!idpOn(L))return v;
  var m=0;
  if(idpIsOpen(L,"revenue"))m+=.04;
  if(idpIsOpen(L,"exec"))m+=.03;
  if(idpIsOpen(L,"concierge"))m+=.015;
  if(idpIsOpen(L,"spatherapy"))m+=.02;
  if(idpIsOpen(L,"fitness"))m+=.015;
  if(idpIsOpen(L,"floral"))m+=.008;
  ["cnrest","westrest","jprest","bar"].forEach(function(id){if(idpIsOpen(L,id))m+=.006;});
  return v*(1+Math.min(.12,m));
};
/* OCC：業務、行銷公關、禮賓、親子；淡季業務與行銷多補一點 */
var _idpOcc=innOcc2;
innOcc2=function(L,wkend){
  var v=_idpOcc(L,wkend);if(!idpOn(L))return v;
  var m=0;
  if(idpIsOpen(L,"sales"))m+=.03;
  if(idpIsOpen(L,"mktpr"))m+=.03;
  if(idpIsOpen(L,"concierge"))m+=.02;
  if(idpIsOpen(L,"kids"))m+=.02;
  if(typeof INS!=="undefined"&&INS[G.month-1]<.85){
    if(idpIsOpen(L,"sales"))m+=.02;
    if(idpIsOpen(L,"mktpr"))m+=.02;
  }
  return clamp(v*(1+Math.min(.1,m)),.03,1);
};
/* OTA 佣金：訂房中心控管房量、收益管理談條件、行銷公關帶直接訂房 */
var _idpFee=ihFee;
ihFee=function(L){
  var v=_idpFee(L);if(!idpOn(L))return v;
  if(idpIsOpen(L,"resvctr"))v*=.85;
  if(idpIsOpen(L,"revenue"))v*=.9;
  if(idpIsOpen(L,"mktpr"))v*=.95;
  return v;
};
var _idpDirect=innDirect;
innDirect=function(L){
  var v=_idpDirect(L);if(!idpOn(L))return v;
  if(idpIsOpen(L,"resvctr"))v+=.04;
  if(idpIsOpen(L,"mktpr"))v+=.03;
  if(idpIsOpen(L,"it"))v+=.02;
  return clamp(v,.1,.92);
};
/* 打掃速度：客房清潔組、PA、布巾洗衣房 */
var _idpClean=innClean;
innClean=function(){
  var v=_idpClean(),L=v2L("inn");if(!idpOn(L))return v;
  var m=1;
  if(idpIsOpen(L,"hk"))m+=.08;
  if(idpIsOpen(L,"pa"))m+=.04;
  if(idpIsOpen(L,"laundry"))m+=.06;
  return v*m;
};
/* 評價目標：服務部門一起把分數往上推，上限 +8 */
var _idpGoal=innGoal;
innGoal=function(L){
  var v=_idpGoal(L);if(!idpOn(L))return v;
  var m=0;
  [["front",1],["hk",2],["pa",1.5],["concierge",2],["exec",2],["floral",1],
   ["security",1],["kids",1],["cafe",.5],["rmsvc",.5],["operator",.5],["lost",.5],
   ["carp",.5],["weak",.5],["nightaudit",.5],["it",.5]
  ].forEach(function(a){if(idpIsOpen(L,a[0]))m+=a[1];});
  return clamp(v+Math.min(8,m),5,99);
};
/* 水電維護費：機電空調、弱電、節能，合計上限 −20% */
var _idpPower=innPower;
innPower=function(L){
  var v=_idpPower(L);if(!idpOn(L))return v;
  var m=0;
  if(idpIsOpen(L,"mech"))m+=.08;
  if(idpIsOpen(L,"weak"))m+=.03;
  if(idpIsOpen(L,"energy"))m+=.12;
  return v*(1-Math.min(.2,m));
};
/* 備品清洗與食材成本：洗衣、採購、倉儲、屠宰前置 */
var _idpLinen=ihLinen;
ihLinen=function(L){
  var v=_idpLinen(L);if(!idpOn(L))return v;
  if(idpIsOpen(L,"laundry"))v*=.9;
  if(idpIsOpen(L,"purch"))v*=.94;
  if(idpIsOpen(L,"warehouse"))v*=.96;
  return v;
};
var _idpCostM=ihCostM;
ihCostM=function(L,k){
  var v=_idpCostM(L,k);if(!idpOn(L)||k!=="food")return v;
  if(idpIsOpen(L,"purch"))v*=.92;
  if(idpIsOpen(L,"warehouse"))v*=.95;
  if(idpIsOpen(L,"butcher"))v*=.95;
  return v;
};
/* 取消率：總機提醒、訂房中心確認、資訊室系統 */
var _idpCancel=ihCancelM;
ihCancelM=function(L){
  var v=_idpCancel(L);if(!idpOn(L))return v;
  if(idpIsOpen(L,"operator"))v*=.92;
  if(idpIsOpen(L,"resvctr"))v*=.95;
  if(idpIsOpen(L,"it"))v*=.95;
  return v;
};
/* 整修費：機電與木工泥作自己修，比較便宜 */
var _idpFixCost=innFixCost;
innFixCost=function(L){
  var v=_idpFixCost(L);if(!idpOn(L))return v;
  if(idpIsOpen(L,"mech"))v*=.9;
  if(idpIsOpen(L,"carp"))v*=.85;
  return Math.round(v/100)*100;
};
/* 團體訂單價錢：業務談得好、宴會廳加值（宴會廳空間本身的 +20% 在 sys-inn2） */
var _idpDress=dressOffer;
dressOffer=function(o){
  _idpDress(o);
  if(o.biz!=="inn")return;
  var L=v2L("inn");if(!idpOn(L))return;
  var m=1;
  if(idpIsOpen(L,"sales"))m+=.1;
  if(idpIsOpen(L,"banquet"))m+=.08;
  if(m>1)o.pay=Math.round(o.pay*m/100)*100;
};
/* 稽查：安管、人資、弱電、健身水域讓稽查更容易過 */
if(IN2.inn&&IN2.inn.insp){
  var _idpInsp=IN2.inn.insp;
  IN2.inn.insp=function(L){
    var v=_idpInsp(L);
    if(idpIsOpen(L,"security"))v+=.06;
    if(idpIsOpen(L,"hr"))v+=.03;
    if(idpIsOpen(L,"weak"))v+=.03;
    if(idpIsOpen(L,"fitness"))v+=.02;
    if(idpIsOpen(L,"stew"))v+=.02;
    return v;
  };
}

/* ---------- 部門事件：依已開部門輪替出現（婚宴、醉客、消防演習、設備故障、
   失物招領、KOL 入住、團體提前到、泳池水質、帳務差異、節慶專案） ---------- */
var IDP_EV=[
["banquet","婚宴臨時加桌","新人說親戚比預估多三桌，問能不能加。宴會廚房已經在出菜了。",
  [["加桌，廚房加班趕","花錢，評價與名聲 +",{m:-.8,q:{rv:3},rep:1}],
   ["婉拒，送新人一瓶酒","評價小掉",{m:-.2,q:{rv:-1}}]]],
["security","醉客在大廳吵鬧","酒吧的客人喝多了，站在大廳唱歌，其他客人探頭看。",
  [["安管溫和勸導，送他回房","評價 +",{q:{rv:2},mor:2}],
   ["請他到外面透透氣","評價 −",{q:{rv:-2}}]]],
["security","消防演習日","安管排了全館消防演習，住客要配合疏散到停車場。",
  [["認真演練，送住客小禮物","花錢，社會形象 +、稽查好過",{m:-.5,soc:3}],
   ["草草走個流程","省時間，士氣 −",{mor:-2}]]],
["mech","熱水主機故障","半夜熱水變冷了，幾間房的客人打電話到櫃檯。",
  [["機電連夜搶修，送早餐券","花錢，評價不掉",{m:-1.2,q:{rv:1}}],
   ["等天亮再找廠商","評價 −",{q:{rv:-4}}]]],
["lost","客人遺失貴重物品","退房的客人打電話來，說戒指可能掉在房間裡，很著急。",
  [["庫房逐間查，找到了寄回去","花錢，評價與名聲 +",{m:-.3,q:{rv:3},rep:1}],
   ["請他自己回來找","評價 −",{q:{rv:-2}}]]],
["mktpr","KOL 想來入住拍攝","一位追蹤者很多的旅宿 KOL 想免費住兩晚，換一篇介紹文。",
  [["招待行政房，認真接待","花錢，知名度 +",{m:-.8,bra:4,q:{rv:1}}],
   ["婉拒，照常收費","",{mor:1}]]],
["sales","團體提前抵達","旅行團提早三小時到，房間還沒打掃完，大廳坐滿了人。",
  [["禮賓帶去茶坊等，房務加速","花錢，評價 +",{m:-.6,q:{rv:2}}],
   ["讓他們在大廳等","評價 −",{q:{rv:-3}}]]],
["fitness","泳池水質檢測異常","救生員測出泳池餘氯偏低，今天可能要暫停開放。",
  [["立刻處理，送住客 Spa 折價券","花錢，評價不掉",{m:-.7,q:{rv:1}}],
   ["先開放，明天再處理","有風險，評價可能大掉",{risk:.5,q:{rv:-5}}]]],
["nightaudit","日結帳務有差異","夜間稽核發現餐飲帳少了一筆，金額不大，但對不起來。",
  [["逐筆核對，追回差異","追回一筆錢",{m:.6}],
   ["先記下來，明天再說","",{mor:-1}]]],
["mktpr","節慶專案邀約","市政府辦節慶活動，邀請你們做官方合作旅宿，要先投入布置。",
  [["投入布置與專案房價","花錢，知名度與評價 +",{m:-1,bra:3,q:{rv:2}}],
   ["這次先不參加","",{}]]]
];
ASK.ihdeptEv={safe:0,rush:0,
  title:function(a){return IDP_EV[a.ref][1];},
  text:function(a){return IDP_EV[a.ref][2];},
  ch:function(a){return IDP_EV[a.ref][3].map(function(c){
    return {t:c[0],sub:c[1],fn:function(){return evFx(a.line,c[2]);}};});}};

/* ---------- 每天／每週／每月 ---------- */
lineWrap("inn","day",function(L){if(idpOn(L)){idpFix(L);idpSync(L);}});
lineWrap("inn","week",function(L){
  if(!idpOn(L)||indShut("inn"))return;idpSync(L);var X=idp(L);
  /* 事業升級：通知新解鎖的部門 */
  if(L.lv>X.seenLv){
    var fresh=IDP_KEYS.filter(function(id){var d=IDP_DEPT[id];return d.lv>X.seenLv&&d.lv<=L.lv;})
      .map(function(id){return IDP_DEPT[id].name;});
    X.seenLv=L.lv;
    if(fresh.length)HOOK.log("部門樹解鎖："+fresh.join("、")+"。到「服務創新 → 部門總覽」蓋空間、招主力、開設部門","good");
  }
  /* 員工餐廳與人資：士氣慢慢回來；木工泥作：每週修掉一點老舊 */
  if(idpIsOpen(L,"empcant"))mor(.4);
  if(idpIsOpen(L,"hr"))mor(.3);
  if(idpIsOpen(L,"carp"))L.wr=clamp(L.wr-.4,0,100);
  /* 部門事件：每三週從已開部門事件隨機抽一件 */
  if(G.day-X.evD>=21){
    var ok=IDP_EV.map(function(e,i){return i;}).filter(function(i){
      return idpIsOpen(L,IDP_EV[i][0]);});
    if(ok.length){
      X.evD=G.day;
      bizAsk("inn","ihdeptEv",pick(ok),3);
      X.evN++;
    }
  }
});
lineWrap("inn","month",function(L){
  if(!idpOn(L))return;idpSync(L);var X=idp(L),rev=0,up=0;
  IDP_KEYS.forEach(function(id){
    var d=IDP_DEPT[id],st=idpState(L,d),r=idpMonthRev(L,d),e=X.dept[id];
    e.lastRev=r;e.lastCases=st==="trial"||st==="open"?Math.round(idpServed(L,d)):0;
    if(r>0){e.cases+=idpServed(L,d);e.rev+=r;rev+=r;}
    if(st==="open"&&d.cost>0)up+=idpUpkeep(d);
  });
  if(rev>0)bizInc("inn",rev,true,"部門收入");
  if(up>0){
    if(idpIsOpen(L,"finance"))up=Math.round(up*.9);   // 財務會計成本控制
    bizPay("inn",up,"部門營運成本");
  }
  /* 夜間稽核：每月追回約 1.5% 房租的帳務差異（漏收、錯帳） */
  var rentBase=(L.ml&&L.ml.r)||(L.m&&L.m.r)||0;   // 月結後 L.m 已歸零，上月房租在 L.ml
  if(idpIsOpen(L,"nightaudit")&&rentBase>0){
    var back=Math.round(rentBase*.015);
    if(back>0){bizInc("inn",back,true,"帳務追回");
      var e=X.dept.nightaudit;e.rev+=back;e.lastRev+=back;}
  }
});
/* 部門訂單與既有訂單結案歸戶：案量與收入記到對應部門 */
lineWrap("inn","fin",function(p,L,q,pay){
  if(!L||!L.v2||!p)return;
  var dept=IDP_TPL_DEPT[p.tpl]||IDP_TPL_OLD[p.tpl];if(!dept)return;
  idpFix(L);var e=idp(L).dept[dept];
  e.cases+=1;e.rev+=Math.max(0,Math.round(pay||p.pay||0));
});
