"use strict";
/* ================= 醫院科別系統：規則 =================
   載入順序：sys-ind2-d.js 之後（IN2.vet 已存在）。這裡包裝 IN2.vet 的 init/fix/week/month/
   quarter/why/insp/duty，不動太空公司（space）與其他行業。
   科別是醫院的主要成長軸：事業等級決定解鎖階段（1 級診所、2 級地區醫院、3 級區域醫院、
   4 級醫學中心），蓋好專科空間＋招到專科醫師就能試營運（收入 35%），
   付開設成本正式開設後收入全額、轉診與評鑑加分。
   狀態存在 L.hosp={d:{科別id:{o:2 正式開設,seen,rev,wait,tot}},ref,rev,seen}，
   舊存檔沒有 hosp 時，fix 會依既有空間與員工自動對應已開科別，不收開設成本。 */
function hospTier(L){L=L||v2L("vet");return L?clamp((L.lv||1)-1,0,3):0;}
function hospOpenCount(L){var n=0;if(L&&L.hosp&&L.hosp.d)HOSP_KEYS.forEach(function(id){if(L.hosp.d[id]&&L.hosp.d[id].o>=2)n++;});return n;}
function hospIsOpen(L,id){return !!(L&&L.hosp&&L.hosp.d&&L.hosp.d[id]&&L.hosp.d[id].o>=2);}
function hospDocs(d){
  var n=staffOf(d.role).length;
  if(d.id==="fam"||d.id==="gim")n+=staffOf("vetd").length;      // 開局的醫師先兼家醫與一般內科
  return n;
}
function hospDeptState(L,d){
  var docs=hospDocs(d),rooms=roomsOf(d.room).length,tier=hospTier(L),miss=[];
  if(tier<d.tier)miss.push("事業 "+(d.tier+1)+" 級（"+HOSP_TIER[d.tier]+"）");
  if(d.lic&&!indLic(d.lic))miss.push("通過醫院評鑑");
  if(!rooms)miss.push("蓋好"+ROOMS[d.room].name);
  if(!docs)miss.push("招到"+ROLES[d.role].name);
  var st=hospIsOpen(L,d.id)?"open":!miss.length?"trial":tier>=d.tier&&(!d.lic||indLic(d.lic))?"ready":"lock";
  return {st:st,docs:docs,rooms:rooms,miss:miss};
}
function hospRoleOpen(id){
  var L=v2L("vet"),d=HOSP_DEPT[id];if(!L||!d)return false;
  return hospTier(L)>=d.tier&&(roomsOf(d.room).length>0||hospIsOpen(L,id));
}
function hospTherapistOpen(room){return !!v2L("vet")&&roomsOf(room).length>0;}
function hospOpenBlock(id){
  var L=v2L("vet"),d=HOSP_DEPT[id];if(!L||!d)return "還沒有開業";
  if(hospIsOpen(L,id))return "已經正式開設了";
  var s=hospDeptState(L,d);
  if(s.miss.length)return "還差："+s.miss.join("、");
  if(G.money<d.cost)return "資金不足，開設要 "+fmtMoney(d.cost);
  return "";
}
function hospOpenDept(id){
  var e=hospOpenBlock(id);if(e)return e;
  var L=v2L("vet"),d=HOSP_DEPT[id];
  bizPay("vet",d.cost,"科別開設");
  if(!isObj(L.hosp.d[id]))L.hosp.d[id]={};
  L.hosp.d[id].o=2;
  bizXp("vet",6+d.tier*6);G.rep=clamp(G.rep+.4,0,100);L.reg=clamp(L.reg+6+d.tier*4,5,9e4);
  HOOK.log("「"+d.name+"」正式開設了！"+d.tags.join("、")+"開始收病人","good");HOOK.sfx("fanfare");
  chron("開設"+d.name,"stage");memoClear();
  return "";
}
/* 舊存檔自動對應：有空間或有專科員工的科別，視為已經開設 */
var HOSP_LEGACY={petroom:["fam","gim"],hppharm:["pharmacy"],hplab:["labmed"],hpward:["nursing"],hpstation:["nursing"],
  hper:["emerg"],hpop:["gensurg","anes"],hpicu:["critical"],hpimg:["raddx"],hprehabr:["rehab"],
  hpcheck:["healthmgmt"],hpmoon:["obgyn"]};
function hospFresh(L,legacy){
  L.hosp={d:{},ref:0,rev:0,seen:0,evD:0};
  ["fam","gim","pharmacy","nursing","labmed"].forEach(function(id){L.hosp.d[id]={o:2,seen:0,rev:0,wait:0,tot:0};});
  if(legacy){
    Object.keys(HOSP_LEGACY).forEach(function(r){
      if(roomsOf(r).length)HOSP_LEGACY[r].forEach(function(id){if(!L.hosp.d[id])L.hosp.d[id]={o:2,seen:0,rev:0,wait:0,tot:0};});
    });
    HOSP_KEYS.forEach(function(id){
      var d=HOSP_DEPT[id];
      if(!L.hosp.d[id]&&(roomsOf(d.room).length&&staffOf(d.role).length))L.hosp.d[id]={o:2,seen:0,rev:0,wait:0,tot:0};
    });
  }
}
function hospFix(L){
  if(!isObj(L.hosp)||!isObj(L.hosp.d)){hospFresh(L,true);return;}
  Object.keys(L.hosp.d).forEach(function(id){
    if(!HOSP_DEPT[id]||!isObj(L.hosp.d[id])){delete L.hosp.d[id];return;}
    var x=L.hosp.d[id];x.o=x.o>=2?2:0;
    ["seen","rev","wait","tot"].forEach(function(f){x[f]=numOr(x[f],0,0);});
  });
  ["ref","rev","seen","evD"].forEach(function(f){L.hosp[f]=numOr(L.hosp[f],0,0);});
}
function hospSeason(d){
  var m=G.month;
  if((m===12||m===1||m===2)&&["peds","pulm","infect","fam","gim","emerg"].indexOf(d.id)>=0)return 1.45;   // 流感季
  if((m===7||m===8)&&["derm","peds","emerg"].indexOf(d.id)>=0)return 1.15;
  if(m===9&&d.id==="healthmgmt")return 1.3;                                                                // 企業健檢季
  return 1;
}
var HOSP_TUMOR=["hemeonc","radonc","pathanat","gensurg","breast","colorectal"];
function hospCalc(L,d,s){
  var scale=clamp(.38+(L.reg||0)/320,.45,1.55)*clamp(.75+(L.rv||60)/220,.8,1.25);
  var ref=1;
  if(d.tier>=1&&(hospIsOpen(L,"fam")||hospIsOpen(L,"gim")))ref*=1.12;                 // 家醫篩檢轉專科
  if(hospIsOpen(L,"emerg")&&d.inp>.05)ref*=1.1;                                       // 急診分流
  if(HOSP_TUMOR.indexOf(d.id)>=0&&HOSP_TUMOR.filter(function(x){return hospIsOpen(L,x);}).length>=3)ref*=1.18;  // 腫瘤多科團隊
  var dem=d.dem*scale*ref*hospSeason(d);
  var cap=s.docs*d.cap+s.rooms*d.cap*.35;
  if(d.sys===8&&d.tier===0)cap=Math.max(cap,s.rooms*d.cap*.6);                        // 藥劑部、護理部靠空間量能
  var seen=Math.min(dem,cap),feeMul=.65+.35*VTUP[L.lv];
  var nhiF=indLic("hpnhi")||d.self>.7?1:.82;                                           // 沒健保特約，健保科別病人少
  var rev=seen*d.fee*feeMul*nhiF*.8*(s.st==="open"?1:.35);
  var cost=rev*(d.sys===8&&d.tier===0?.35:.18+.25*d.op);
  return {dem:dem,cap:cap,seen:seen,wait:cap?dem/cap:9,rev:rev,net:rev-cost,selfRev:rev*d.self,ref:seen*(d.tier>=1?.18:.05)};
}
function hospWeek(L){
  hospFix(L);
  var rows={},totRev=0,selfRev=0,totSeen=0,totRef=0,waitSum=0,waitN=0,inpAdd=0,opAdd=0,heal=0;
  HOSP_KEYS.forEach(function(id){
    var d=HOSP_DEPT[id],s=hospDeptState(L,d);
    if(s.st!=="open"&&s.st!=="trial")return;
    var c=hospCalc(L,d,s);
    if(!isObj(L.hosp.d[id]))L.hosp.d[id]={o:0,seen:0,rev:0,wait:0,tot:0};
    var x=L.hosp.d[id];x.seen=c.seen;x.rev=c.net;x.wait=c.wait;x.tot=(x.tot||0)+c.seen;
    var tag=HOSP_SYS[d.sys].slice(2)+"門診與處置";
    rows[tag]=(rows[tag]||0)+c.net;
    totRev+=c.rev;selfRev+=c.selfRev;totSeen+=c.seen;totRef+=c.ref;
    if(c.wait>1){waitSum+=c.wait;waitN++;}
    inpAdd+=c.seen*d.inp*.12;opAdd+=c.seen*d.op*.5;
    if(id==="rehab"||id==="critical"||id==="nursing")heal+=1.2;
  });
  var list=Object.keys(rows).map(function(t){return [t,rows[t]];}).filter(function(r){return Math.abs(r[1])>=1;});
  if(list.length)bizBook("vet",list);
  L.hosp.rev=totRev;L.hosp.seen=totSeen;L.hosp.ref=totRef;
  if(totRev>0&&L.hp2)L.hp2.nhi=indLic("hpnhi")?clamp(1-selfRev/totRev,.05,.95):.15;
  if(L.m)L.m.op=(L.m.op||0)+opAdd;
  /* 科別帶來的住院需求與恢復 */
  var n=Math.floor(inpAdd)+(chance(inpAdd%1)?1:0);
  while(n-->0&&L.inp.length<L.bed)L.inp.push(vtSick());
  if(heal>0)L.inp.forEach(function(p){if(p.hp<82)p.hp=Math.min(96,p.hp+heal);});
  /* 科別齊全：固定就診緩升；候診太擠：滿意度緩跌 */
  var open=hospOpenCount(L);
  L.reg=clamp(L.reg+open*.3*(L.rv/70),5,9e4);
  if(waitN&&waitSum/waitN>1.6)L.rv=clamp(L.rv-.3,5,99);
  if(open>=20)L.rv=clamp(L.rv+.1,5,99);
  hospEvent(L);
}
/* ---------- 科別事件 ---------- */
var HOSP_EV=[
 {id:"flu",dept:"peds",title:"流感季，兒科候診爆滿",text:"候診區坐滿抱著孩子的家長，掛號號碼已經排到下午。",ch:[
   ["加開夜間兒科門診","士氣 −，滿意度 +，固定就診 +",function(L){mor(-2);L.rv=clamp(L.rv+3,5,99);L.reg+=8;return "夜診開到九點，最後一位家長說了三次謝謝";}],
   ["照常看診，請家長耐心等","滿意度 −",function(L){L.rv=clamp(L.rv-3,5,99);return "有人等到睡著，孩子在椅子上咳了一下午";}]]},
 {id:"dial",dept:"neph",title:"洗腎長期合約找上門",text:"附近的洗腎診所要整修，想把二十位長期病人轉來你們透析室半年。",ch:[
   ["接下來，排班表重排","收入 +，士氣 − 一點",function(L){bizInc("vet",bizUnit()*2.2,true,"洗腎長期合約");mor(-1);return "透析室的燈從早亮到晚，合約金先進帳了";}],
   ["婉拒，怕排擠原本的病人","滿意度 +",function(L){L.rv=clamp(L.rv+2,5,99);return "原本的洗腎病人聽說了，說這家醫院有良心";}]]},
 {id:"birth",dept:"obgyn",title:"產婦半夜生產",text:"凌晨兩點，產房電話響了。值班醫師已經連續工作十八小時。",ch:[
   ["院長親自到場支援","士氣 +，滿意度 +",function(L){mor(2);L.rv=clamp(L.rv+3,5,99);return "天亮前寶寶出生了，哭聲傳遍整個樓層";}],
   ["照值班表處理","士氣 −",function(L){mor(-2);return "母子平安，但值班醫師在休息室睡著了";}]]},
 {id:"mass",dept:"emerg",title:"大量傷患送達",text:"高速公路連環車禍，救護車一台接一台，急診門口全是擔架。",ch:[
   ["啟動大量傷患機制，全院支援","花錢，社會形象 +，名聲 +",function(L){bizPay("vet",bizUnit()*1.2,"大量傷患應變");G.bdim.soc=clamp(G.bdim.soc+3,0,100);G.rep=clamp(G.rep+1.5,0,100);return "新聞跑馬燈寫著：這家醫院收了最多傷患，全部穩定";}],
   ["分級處理，輕傷轉診","滿意度 − 一點",function(L){L.rv=clamp(L.rv-2,5,99);return "輕傷病人被轉去別家，有人在門口抱怨";}]]},
 {id:"eval",dept:null,title:"評鑑委員看科別齊全度",text:"評鑑委員翻著科別清單，問你們還打算開哪些科。",ch:[
   ["端出科別發展計畫","科別越齊全，名聲加越多",function(L){var n=hospOpenCount(L);G.rep=clamp(G.rep+clamp(n*.08,0,2.5),0,100);return "委員點點頭，在表格上寫了「發展方向明確」";}],
   ["老實說還在規劃","沒什麼影響",function(L){return "委員嗯了一聲，繼續往下翻";}]]},
 {id:"donor",dept:"transplant",title:"器官捐贈家屬的決定",text:"一位腦死病人的家屬簽下捐贈同意書，移植團隊要連夜手術。",ch:[
   ["全院配合，手術室優先","花錢，社會形象 +，名聲 +",function(L){bizPay("vet",bizUnit()*1.5,"移植手術");G.bdim.soc=clamp(G.bdim.soc+4,0,100);G.rep=clamp(G.rep+2,0,100);return "三位病人因此重生，家屬在走廊上鞠躬";}],
   ["照排程進行","士氣 − 一點",function(L){mor(-1);return "手術順利，但團隊覺得可以做得更好";}]]},
 {id:"tcmfest",dept:"tcmint",title:"中醫養生講座爆滿",text:"社區里長邀請中醫師去講節氣養生，現場來了兩百人。",ch:[
   ["派中醫師去，還帶藥膳試吃","花錢，固定就診 +",function(L){bizPay("vet",bizUnit()*.4,"社區講座");L.reg+=10;return "講座結束，掛號櫃台多了好多新面孔";}],
   ["婉拒，門診太忙","沒什麼影響",function(L){return "里長說下次再約";}]]},
 {id:"dentcheck",dept:"dent",title:"校園牙科檢查邀約",text:"附近三所小學想請牙醫師去做口腔檢查和塗氟。",ch:[
   ["派牙醫師去學校","花錢，固定就診 +，社會形象 +",function(L){bizPay("vet",bizUnit()*.5,"校園牙科檢查");L.reg+=8;G.bdim.soc=clamp(G.bdim.soc+2,0,100);return "小朋友排隊張嘴，家長開始預約回診";}],
   ["請學校帶學生來醫院","固定就診 + 一點",function(L){L.reg+=3;return "來了半個班，候診區很熱鬧";}]]}
];
function hospEvent(L){
  if(G.day<(L.hosp.evD||0)||!chance(.16))return;
  var l=HOSP_EV.filter(function(e){return !e.dept||hospIsOpen(L,e.dept);});
  if(!l.length)return;
  L.hosp.evD=G.day+irand(21,42);
  bizAsk("vet","hospEv",pick(l).id,3);
}
ASK.hospEv={
  title:function(a){var e=HOSP_EV.filter(function(x){return x.id===a.ref;})[0];return e?e.title:"醫院的事";},
  text:function(a){var e=HOSP_EV.filter(function(x){return x.id===a.ref;})[0];return e?e.text:"";},
  ch:function(a,L){
    var e=HOSP_EV.filter(function(x){return x.id===a.ref;})[0];
    if(!e)return IND_NO;
    return e.ch.map(function(c){return {t:c[0],sub:c[1],fn:function(){return c[2](L);}};});
  }
};
function hospKpi(kind){
  var L=v2L("vet");if(!L||!L.open||!L.hosp)return null;
  if(kind==="dept")return hospOpenCount(L);
  if(kind==="ref")return Math.round(L.hosp.ref||0);
  if(kind==="rev")return Math.round(L.hosp.rev||0);
  return null;
}
/* ---------- 建造清單：只出現已解鎖階段的科別空間與家具 ---------- */
var HOSP_FURN_TIER={};
HOSP_ROOM_KEYS.forEach(function(id){
  var r=HOSP_ROOM[id];
  (r.need+" "+r.plus).split(" ").forEach(function(t){
    var f=t.split(/[:*]/)[0];
    if(HOSP_FURN_TIER[f]===undefined||r.tier<HOSP_FURN_TIER[f])HOSP_FURN_TIER[f]=r.tier;
  });
});
var _hospRoomBiz=roomBiz;
roomBiz=function(t){
  var r=HOSP_ROOM[t];
  if(r&&v2co()==="vet"&&r.tier>hospTier())return false;
  return _hospRoomBiz(t);
};
var _hospCanRoom=canBuildRoom;
canBuildRoom=function(k,t){
  var r=HOSP_ROOM[t];
  if(r&&v2co()==="vet"&&r.tier>hospTier())return "事業 "+(r.tier+1)+" 級（"+HOSP_TIER[r.tier]+"）才能蓋"+r.name;
  return _hospCanRoom(k,t);
};
var _hospAutoRoom=autoRoom;
autoRoom=function(t,f){
  var r=HOSP_ROOM[t];
  if(r&&v2co()==="vet"&&r.tier>hospTier())return "事業 "+(r.tier+1)+" 級（"+HOSP_TIER[r.tier]+"）才能蓋"+r.name;
  return _hospAutoRoom(t,f);
};
var _hospFurnOk=furnOk;
furnOk=function(id){
  if(v2co()==="vet"&&HOSP_FURN[id]&&HOSP_FURN_TIER[id]!==undefined&&HOSP_FURN_TIER[id]>hospTier())return false;
  return _hospFurnOk(id);
};
/* 專科醫師在既有空間也要有位置坐 */
(function(){
  var add={petroom:["hd_fam","hd_gim"],hper:["hd_emerg"],hpicu:["hd_critical"],hpop:["hd_cvs","hd_thoracic","hd_colorectal","hd_pedsurg","hd_anes"],
    hpcheck:["hd_healthmgmt"],hprehabr:["hd_pt","hd_ot"],hpspec:["hd_cardio","hd_neurosurg","hd_transplant","hd_repro","hd_intlmed"]};
  Object.keys(add).forEach(function(r){
    if(!ROOMS[r]||!ROOMS[r].roles)return;
    add[r].forEach(function(role){if(ROOMS[r].roles.indexOf(role)<0)ROOMS[r].roles.push(role);});
  });
})();
/* ---------- 包裝 IN2.vet ---------- */
(function(){
  var V=IN2.vet,_init=V.init,_fix=V.fix,_week=V.week,_month=V.month,_quarter=V.quarter,_why=V.why,_insp=V.insp,_duty=V.duty;
  V.init=function(L){_init(L);hospFresh(L,false);};
  V.fix=function(L){_fix(L);hospFix(L);};
  V.week=function(L){_week(L);if(!indShut("vet"))hospWeek(L);};
  V.month=function(L){
    _month(L);
    var n=HOSP_ROOM_KEYS.filter(function(t){return roomsOf(t).length;}).length;
    if(n)bizPay("vet",n*180*opsMul(.6),"科別設備保養");
  };
  V.quarter=function(L){
    _quarter(L);
    HOOK.log("科別總覽：已正式開設 "+hospOpenCount(L)+" 科（共 "+HOSP_KEYS.length+" 科），"+HOSP_TIER[hospTier(L)]+"階段","");
  };
  V.why=function(L){
    var w=_why(L);if(w)return w;
    var ready=HOSP_KEYS.map(function(id){return HOSP_DEPT[id];}).filter(function(d){
      return hospDeptState(L,d).st==="trial"&&G.money>=d.cost;})[0];
    if(ready)return "「"+ready.name+"」試營運中，到「醫療服務」付 "+fmtMoney(ready.cost)+" 正式開設，收入就全額進來。";
    var jam=HOSP_KEYS.map(function(id){return HOSP_DEPT[id];}).filter(function(d){
      var x=L.hosp&&L.hosp.d[d.id];return x&&x.wait>1.6;})[0];
    if(jam)return "「"+jam.name+"」候診太擠了，多招一位"+ROLES[jam.role].name+"或再蓋一間"+ROOMS[jam.room].name+"。";
    return "";
  };
  V.insp=function(L){return _insp(L)+Math.min(.12,hospOpenCount(L)*.004);};
  V.duty=function(L){
    var d=_duty(L);
    d.med=(d.med||0)+Math.min(18,hospOpenCount(L)*.9);
    return d;
  };
})();
