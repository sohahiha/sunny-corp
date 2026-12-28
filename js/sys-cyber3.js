"use strict";
/* ================= 資安應變部門樹：規則 =================
   資料在 data-cyber3.js，畫面在 ui-cyber3.js。狀態在 L.cy3（舊存檔沒有就補預設）。
   與 cy2 十項玩法整合，不另做一套：部門正式開設後，透過包裝 cy2 的函數給加成——
   CTI→情資費與暗網、DFIR→救援成功率、紅隊／滲透→演練冷卻、GRC→通報時限與成熟度輔導、
   端點／基礎設施／AppSec／雲端→產品線採用與收入、SOC→告警誤報與夜班疲勞。
   部門收入：每月依案量需求與主力人力量能結算（試營運半額、開設全額），
   部門案子結案也歸戶到該部門的案量與收入。隨機不新增，避免影響其他系統亂數順序。 */
function cy3Def(){return {dept:{},seenLv:0,log:[]};}
function cy3Fix(L){
  if(!isObj(L.cy3))L.cy3=cy3Def();var X=L.cy3;
  if(!isObj(X.dept))X.dept={};
  Object.keys(X.dept).forEach(function(id){if(!CY3_DEPT[id])delete X.dept[id];});
  CY3_KEYS.forEach(function(id){
    var d=X.dept[id];if(!isObj(d))d=X.dept[id]={open:0,cases:0,rev:0,lastRev:0,lastCases:0};
    d.open=d.open?1:0;d.cases=numOr(d.cases,0,0);d.rev=numOr(d.rev,0,0);
    d.lastRev=numOr(d.lastRev,0,0);d.lastCases=numOr(d.lastCases,0,0);});
  X.seenLv=Math.floor(numOr(X.seenLv,L.lv||1,0,5));
  X.log=Array.isArray(X.log)?X.log.filter(function(s){return typeof s==="string";}).slice(0,8):[];
}
lineMore("cyber",function(L){L.cy3=cy3Def();cy3Fix(L);},function(L){cy3Fix(L);});
function cy3(L){if(!isObj(L.cy3))cy3Fix(L);return L.cy3;}
function cy3On(L){return !!(L&&L.v2&&L.open);}
function cy3Staff(d){return staffOf(d.role).length;}
function cy3Room(d){return roomsOf(d.room).length;}
/* 狀態：lock 未解鎖／ready 等級到了但空間或主力未齊／trial 試營運／open 已開設 */
function cy3State(L,d){
  if(L.lv<d.lv)return "lock";
  if(cy3(L).dept[d.id].open)return "open";
  if(cy3Room(d)&&cy3Staff(d))return "trial";
  return "ready";
}
function cy3IsOpen(L,id){var d=CY3_DEPT[id];return !!d&&cy3State(L,d)==="open";}
function cy3OpenCount(L){return CY3_KEYS.filter(function(id){return cy3IsOpen(L,id);}).length;}
function cy3TrialCount(L){return CY3_KEYS.filter(function(id){return cy3State(L,CY3_DEPT[id])==="trial";}).length;}
/* 主力職位被多個部門共用時（SOC 分析師顧 SOC／端點／網路），量能分攤，不重複計算 */
function cy3StaffEff(L,d){
  var share=CY3_KEYS.filter(function(id){var x=CY3_DEPT[id];
    return x.role===d.role&&["trial","open"].indexOf(cy3State(L,x))>=0;}).length;
  return cy3Staff(d)/Math.max(1,share);
}
function cy3Demand(L,d){return d.dem*(.6+L.cl.length/8);}
function cy3Served(L,d){return Math.min(cy3Demand(L,d),cy3StaffEff(L,d)*d.cap);}
function cy3RevMul(){return .7+.3*Math.min(3,bizScale());}
function cy3MonthRev(L,d){
  var st=cy3State(L,d);if(st!=="trial"&&st!=="open")return 0;
  return Math.round(cy3Served(L,d)*d.fee*cy3RevMul()*(st==="trial"?.5:1));
}
function cy3Upkeep(d){return Math.round(d.cost*.018)+80;}
function cy3Block(L,id){
  var d=CY3_DEPT[id];if(!d)return "沒有這個部門";
  var st=cy3State(L,d);
  if(st==="lock")return "事業 "+d.lv+" 級（"+CY3_LV[d.lv]+"）解鎖，現在 "+L.lv+" 級";
  if(st==="open")return "已經開設了";
  if(!cy3Room(d))return "先蓋"+ROOMS[d.room].name+"（部門總覽或 SOC 與機房）";
  if(!cy3Staff(d))return "先招一位"+ROLES[d.role].name;
  if(G.money<d.cost)return "資金不足，開設要 "+fmtMoney(d.cost);
  return "";
}
function cy3Open(id){
  var L=v2L("cyber");if(!L)return "";var e=cy3Block(L,id);if(e)return e;
  var d=CY3_DEPT[id];
  if(d.cost)bizPay("cyber",d.cost,"部門開設");
  cy3(L).dept[id].open=1;
  var X=cy3(L);X.log.unshift("開設「"+d.name+"」部門");if(X.log.length>8)X.log.pop();
  HOOK.log("「"+d.name+"」部門正式開設："+d.fx,"good");
  chron("開設資安部門「"+d.name+"」","stage");bizXp("cyber",1.5);memoClear();
  return "";
}
/* SOC 監控中心開局就有空間與人手，自動開設（開設成本 0） */
function cy3Sync(L){
  if(!cy3On(L))return;var d=CY3_DEPT.soc;
  if(!cy3(L).dept.soc.open&&cy3Room(d)&&cy3Staff(d))cy3(L).dept.soc.open=1;
}
function cy3RoleOpen(deptId){
  var L=v2L("cyber"),d=CY3_DEPT[deptId];
  return !!L&&!!d&&L.lv>=d.lv&&cy3Room(d)>0;
}
function cy3Kpi(k){
  var L=v2L("cyber");if(!L||!L.open)return null;cy3Sync(L);
  if(k==="dept")return cy3OpenCount(L);
  if(k==="rev")return sum(CY3_KEYS,function(id){return cy3(L).dept[id].lastRev;});
  return null;
}

/* ---------- 建造與案子門檻：未解鎖部門的空間／家具不出現在清單，案子不會來 ---------- */
var CY3_FURN_DEPT={};
CY3_ROOM_KEYS.forEach(function(rid){
  var r=CY3_ROOM[rid],dept=CY3_KEYS.filter(function(id){return CY3_DEPT[id].room===rid;})[0];
  (r.need+" "+r.plus).split(" ").forEach(function(t){
    var f=t.split(/[:*]/)[0];if(CY3_FURN[f]&&dept)CY3_FURN_DEPT[f]=dept;});
});
var _cy3RoomBiz=roomBiz;
roomBiz=function(t){
  var r=CY3_ROOM[t];
  if(r&&v2co()==="cyber"){var L=v2L("cyber");if(L&&r.lv>L.lv)return false;}
  return _cy3RoomBiz(t);
};
var _cy3CanRoom=canBuildRoom;
canBuildRoom=function(k,t){
  var r=CY3_ROOM[t];
  if(r&&v2co()==="cyber"){var L=v2L("cyber");
    if(L&&r.lv>L.lv)return "事業 "+r.lv+" 級（"+CY3_LV[r.lv]+"）才能蓋"+r.name+"，部門總覽看得到條件";}
  return _cy3CanRoom(k,t);
};
var _cy3FurnOk=furnOk;
furnOk=function(id){
  var dept=CY3_FURN_DEPT[id];
  if(dept&&v2co()==="cyber"){var L=v2L("cyber"),d=CY3_DEPT[dept];
    if(L&&d&&L.lv<d.lv&&!cy3Room(d))return false;}
  return _cy3FurnOk(id);
};
var _cy3TplOpen=tplOpen;
tplOpen=function(t){
  var dept=CY3_TPL_DEPT[t.id];
  if(dept){var L=v2L("cyber");if(!L)return false;
    var st=cy3State(L,CY3_DEPT[dept]);if(st!=="trial"&&st!=="open")return false;}
  return _cy3TplOpen(t);
};

/* ---------- 每天／每週／每月 ---------- */
lineWrap("cyber","day",function(L){if(cy3On(L)){cy3Fix(L);cy3Sync(L);}});
lineWrap("cyber","week",function(L){
  if(!cy3On(L)||indShut("cyber"))return;cy3Sync(L);var X=cy3(L);
  /* 事業升級：通知新解鎖的部門 */
  if(L.lv>X.seenLv){
    var fresh=CY3_KEYS.filter(function(id){var d=CY3_DEPT[id];return d.lv>X.seenLv&&d.lv<=L.lv;})
      .map(function(id){return CY3_DEPT[id].name;});
    X.seenLv=L.lv;
    if(fresh.length)HOOK.log("部門樹解鎖："+fresh.join("、")+"。到「防禦技術 → 部門總覽」蓋空間、招主力、開設部門","good");
  }
  if(!L.cl.length)return;
  /* 部門日常效果（已開設才生效，幅度保守、總量封頂） */
  var sc=0,sat=0;
  if(cy3IsOpen(L,"risk"))sc+=.07;
  if(cy3IsOpen(L,"vm"))sc+=.07;
  if(cy3IsOpen(L,"aware")){sc+=.04;sat+=.06;}
  if(cy3IsOpen(L,"ot"))sat+=.04;
  sc=Math.min(sc,.16);
  if(sc||sat)L.cl.forEach(function(c){c.sc=clamp(c.sc+sc,0,100);c.s=clamp(c.s+sat,0,100);});
  /* SOC 部門排班成熟：夜班疲勞退得快（cy2 排班系統） */
  if(cy3IsOpen(L,"soc")&&isObj(L.cy2))L.cy2.night=clamp(L.cy2.night-2,0,100);
  /* CTI／紅隊部門持續壓制駭客組織（cy2 對手系統） */
  if(isObj(L.cy2)&&L.cy2.gang&&(cy3IsOpen(L,"cti")||cy3IsOpen(L,"red"))){
    L.cy2.gang.hp=clamp(L.cy2.gang.hp-1,0,130);
    if(typeof cy2GangCheck==="function")cy2GangCheck(L);
  }
  /* 產品相關部門推採用率（cy2 產品線） */
  if(isObj(L.cy2)&&L.cy2.prod){
    [["edr","edr"],["infra","bak"],["appsec","plat"],["cloud","plat"]].forEach(function(a){
      var p=L.cy2.prod[a[1]];
      if(p&&p.lv&&cy3IsOpen(L,a[0]))p.ad=clamp(p.ad+.008,0,1);});
  }
});
lineWrap("cyber","month",function(L){
  if(!cy3On(L))return;cy3Sync(L);var X=cy3(L),rev=0,up=0;
  CY3_KEYS.forEach(function(id){
    var d=CY3_DEPT[id],st=cy3State(L,d),r=cy3MonthRev(L,d),e=X.dept[id];
    e.lastRev=r;e.lastCases=st==="trial"||st==="open"?Math.round(cy3Served(L,d)):0;
    if(r>0){e.cases+=cy3Served(L,d);e.rev+=r;rev+=r;}
    if(st==="open"&&d.cost>0)up+=cy3Upkeep(d);
  });
  if(rev>0)bizInc("cyber",rev,true,"部門收入");
  if(up>0)bizPay("cyber",up,"部門營運成本");
});
/* 部門案子與既有案子結案歸戶：案量與收入記到對應部門 */
var CY3_TPL_OLD={cy2_check:"vm",cy2_class:"aware",cy2_phish:"aware",cy2_save:"dfir",
  cy2_pen:"pent",cy2_iso:"comp",cy2_soc:"soc",cy2_key:"infra",cy2_nat:"red"};
lineWrap("cyber","fin",function(p,L,q,pay){
  if(!L||!L.v2||!p)return;
  var dept=CY3_TPL_DEPT[p.tpl]||CY3_TPL_OLD[p.tpl];if(!dept)return;
  cy3Fix(L);var e=cy3(L).dept[dept];
  e.cases+=1;e.rev+=Math.max(0,Math.round(pay||p.pay||0));
});
/* 合規／實體部門讓稽查更容易過 */
if(typeof IN2!=="undefined"&&IN2.cyber&&IN2.cyber.insp){
  var _cy3Insp=IN2.cyber.insp;
  IN2.cyber.insp=function(L){
    var v=_cy3Insp(L);
    if(cy3IsOpen(L,"comp"))v+=.07;
    if(cy3IsOpen(L,"phys"))v+=.05;
    if(cy3IsOpen(L,"gov"))v+=.05;
    return v;
  };
}

/* ---------- 與 cy2 十項玩法的整合加成（包裝 cy2 函數，部門開設才生效） ---------- */
if(typeof cy2Odds==="function"){
  var _cy3Odds=cy2Odds;
  /* 每種攻擊對應的部門：DFIR 全面、端點擋釣魚零日、網路擋 DDoS、CTI 擋供應鏈零日、
     IAM 擋釣魚內部、基礎設施擋勒索、AppSec／DevSecOps／雲端擋供應鏈、AI 擋深偽釣魚 */
  var CY3_ATK_DEPT={ransom:[["infra",.03],["crypto",.02]],
    phish:[["iam",.035],["edr",.025],["aware",.02],["aisec",.02]],
    ddos:[["net",.045],["cloud",.025]],
    supply:[["cti",.03],["appsec",.03],["devsec",.025],["cloud",.02],["rev",.03]],
    insider:[["iam",.035],["phys",.025]],
    zeroday:[["cti",.03],["vm",.03],["rev",.04],["edr",.02],["devsec",.02]]};
  cy2Odds=function(L,atk,slow,c){
    var p=_cy3Odds(L,atk,slow,c),bonus=0;
    if(cy3On(L)){
      if(cy3IsOpen(L,"dfir"))bonus+=.035;
      (CY3_ATK_DEPT[atk]||[]).forEach(function(a){if(cy3IsOpen(L,a[0]))bonus+=a[1];});
      bonus=Math.min(bonus,.09);
    }
    return clamp(p+bonus,.12,.97);
  };
}
if(typeof cy2Alerts==="function"){
  var _cy3Alerts=cy2Alerts;
  cy2Alerts=function(L){
    var al=_cy3Alerts(L);
    if(cy3On(L)&&(cy3IsOpen(L,"soc")||cy3IsOpen(L,"edr")||cy3IsOpen(L,"net"))){
      var cut=(cy3IsOpen(L,"soc")?.12:0)+(cy3IsOpen(L,"edr")?.06:0);
      al.fp=Math.round(al.fp*(1-cut));al.act=Math.max(0,al.total-al.fp);
      al.rate=al.total?al.fp/al.total:0;
      al.cap+=Math.round((cy3IsOpen(L,"soc")?40+cy3Staff(CY3_DEPT.soc)*10:0)+(cy3IsOpen(L,"net")?30:0));
      al.back=Math.max(0,Math.round(al.act*CY2_SHIFT[cy2(L).shift].back)-al.cap);
    }
    return al;
  };
}
if(typeof cy2IntelCost==="function"){
  var _cy3IntelCost=cy2IntelCost;
  cy2IntelCost=function(L){
    var v=_cy3IntelCost(L);
    return cy3On(L)&&cy3IsOpen(L,"cti")?Math.round(v*.8/10)*10:v;
  };
}
if(typeof cy2SetIntel==="function"){
  var _cy3SetIntel=cy2SetIntel;
  cy2SetIntel=function(i){
    var e=_cy3SetIntel(i),L=v2L("cyber");
    /* CTI 部門開設後，專屬情資分析不用另外等情資分析師到職 */
    if(e&&L&&+i===3&&cy3IsOpen(L,"cti")&&roomsOf("thiroom").length){
      cy2(L).intel=3;return "";
    }
    return e;
  };
}
if(typeof cy2Bak==="function"){
  var _cy3Bak=cy2Bak;
  cy2Bak=function(L,c){
    var v=_cy3Bak(L,c);
    return cy3On(L)&&cy3IsOpen(L,"infra")?Math.min(2,v+1):v;
  };
}
if(typeof cy2ReportAdd==="function"){
  var _cy3ReportAdd=cy2ReportAdd;
  cy2ReportAdd=function(L,c,atk){
    var n0=cy2(L).rep.length;
    _cy3ReportAdd(L,c,atk);
    /* GRC 治理／合規部門：通報時限多 2 天 */
    if(cy3On(L)&&cy2(L).rep.length>n0&&(cy3IsOpen(L,"gov")||cy3IsOpen(L,"comp")))
      cy2(L).rep[cy2(L).rep.length-1].due+=2;
  };
}
if(typeof cy2MatBlock==="function"&&typeof cy2MatUp==="function"){
  var _cy3MatBlock=cy2MatBlock,_cy3MatUp=cy2MatUp;
  cy2MatBlock=function(L,c){
    var e=_cy3MatBlock(L,c);
    /* IAM 部門開設後，零信任輔導不用先有產品或稽核師 */
    if(e&&/零信任/.test(e)&&cy3On(L)&&cy3IsOpen(L,"iam")&&c&&G.money>=c.f*.55)return "";
    return e;
  };
  cy2MatUp=function(i){
    var e=_cy3MatUp(i),L=v2L("cyber"),c=L&&L.cl[i];
    /* GRC 部門陪跑：成熟度輔導提早 3 天完成 */
    if(!e&&c&&c.matUp>G.day+7&&(cy3IsOpen(L,"gov")||cy3IsOpen(L,"risk")))c.matUp-=3;
    return e;
  };
}
if(typeof cy2RedBlock==="function"){
  var _cy3RedBlock=cy2RedBlock;
  cy2RedBlock=function(L){
    var e=_cy3RedBlock(L);
    /* 滲透／紅隊部門開設後，演練賽季冷卻 56 天縮短為 42 天 */
    if(e&&/上一季/.test(e)&&cy3On(L)&&(cy3IsOpen(L,"pent")||cy3IsOpen(L,"red"))&&
       staffOf("pent").length&&L.cl.length&&G.money>=bizUnit()*.7&&G.day-cy2(L).red.last>=42)
      return "";
    return e;
  };
}
if(typeof cy2ProdRev==="function"){
  var _cy3ProdRev=cy2ProdRev;
  cy2ProdRev=function(L){
    var v=_cy3ProdRev(L);
    if(!cy3On(L)||!v)return v;
    var n=["edr","infra","appsec","cloud"].filter(function(id){return cy3IsOpen(L,id);}).length;
    return v*(1+Math.min(.12,n*.04));
  };
}
