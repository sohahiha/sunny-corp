"use strict";
/* ================= 行業專屬玩法 D 組：醫院（vet）、太空公司（space） =================
   載入順序：sys-ind.js 之後（IN2／IND_OLD／INSP 已存在），且在 sys-vet.js／sys-orbit.js 之後。
   核心沿用既有 BZ 機制，IN2 只在 day/week/month 包裝裡疊加專屬空間的真實效果（幅度保守 ±5~20%），
   不改任何既有 sys 檔。init 只補自有欄位，不覆蓋既有 BZ 欄位。
   醫院欄位映射（BZ.vet 既有欄位 → 醫院語意）：
   L.rm 診間數、L.bed 住院床位、L.inp 住院病人、L.reg 固定就診人次基數、L.rv 滿意度、
   L.wait 候診擁擠、L.ok 出院治癒數、L.turn 轉院數、L.nt 夜間急診、L.eq 醫療設備、
   L.pr 收費檔、L.care 夜間照顧檔、L.tri/triN 檢傷分級正確數/總數。 */
if(typeof INSP!=="undefined"){
  INSP.vet=["醫療機構稽查","衛生局的人來了。他先看消毒供應室，再翻醫療廢棄物的清運紀錄。"];
  INSP.space=["射場安全檢查","檢查員戴著安全帽走進來，先看燃料槽的距離，再看試車台的紀錄。"];
}
function dRooms(t){return roomsOf(t).length;}
function dCov(r){return typeof COV_NEED!=="undefined"&&COV_NEED[r]?cov(r):0;}

/* ================= 醫院 ================= */
function hpSync(L){
  var rm=dRooms("petroom");if(rm>0)L.rm=clamp(rm,1,12);
  var bed=indItem("hpbed")+indItem("hpicub");
  L.bed=clamp(Math.max(bed,L.inp?L.inp.length:0),0,24);
}
IN2.vet={
  stat:["see","come","rev","op","turn","reg"],
  init:function(L){if(!isObj(L.hp2))L.hp2={ok:L.ok||0,turn:L.turn||0,nhi:.25};},
  fix:function(L){if(!isObj(L.hp2))L.hp2={};L.hp2.ok=numOr(L.hp2.ok,L.ok||0,0);L.hp2.turn=numOr(L.hp2.turn,L.turn||0,0);L.hp2.nhi=numOr(L.hp2.nhi,.25,0,1);},
  goal:function(L){return IND_OLD.vet.goal?IND_OLD.vet.goal(L):L.ok>0;},
  love:function(L){return clamp(L.rv||0,0,100);},
  duty:function(L){
    hpSync(L);
    var d=IND_OLD.vet.duty?IND_OLD.vet.duty(L):{med:0};
    d.hrc=Math.min(8,2+(L.reg||0)*.02);
    return d;
  },
  day:function(L){hpSync(L);},
  week:function(L){
    if(indShut("vet"))return;
    hpSync(L);
    var c=vtCalc(L),ok0=L.ok||0,tn0=L.turn||0;
    if(IND_OLD.vet.week)IND_OLD.vet.week(L);
    hpSync(L);
    L.m.see+=c.see;L.m.come+=c.come;L.m.rev+=c.rev+c.bed;
    L.m.turn+=Math.max(0,(L.turn||0)-tn0);L.m.reg=L.reg;
    /* 手術室 → 手術量與處置收入；外科醫師人力決定量能 */
    var opR=dRooms("hpop"),op=0;
    if(opR>0){op=Math.min(c.see*.06+L.inp.length*.5,opR*6*(.4+.6*dCov("hpsur")));L.m.op+=op;}
    /* 健保給付／自費比例：有健保特約給付進來，沒有就靠自費、滿意度小跌 */
    var nhi=indLic("hpnhi"),rows=[];
    L.hp2.nhi=nhi?clamp(.72+(dRooms("hpcheck")+dRooms("hpmoon"))*-.04,.45,.85):.25;
    if(nhi)rows.push(["健保給付",(c.rev+c.bed)*.06]);
    else{rows.push(["自費門診",c.rev*.03]);L.rv=clamp(L.rv-.2,5,99);}
    if(op>0)rows.push(["手術與處置",op*60*VTUP[L.lv]]);
    var pharm=dRooms("hppharm"),lab=dRooms("hplab");
    if(pharm||lab)rows.push(["藥品與檢驗",c.see*(pharm*.7*(.5+dCov("hppha"))+lab*.8*(.5+dCov("hplb")))]);
    if(dRooms("hper"))rows.push(["急診處置",c.see*.5*(.5+dCov("hpns"))]);
    if(dRooms("hpcheck"))rows.push(["健康檢查",c.see*.9*dRooms("hpcheck")]);
    if(dRooms("hpmoon"))rows.push(["月子中心",dRooms("hpmoon")*420*(.5+dCov("hpns"))]);
    if(rows.length)bizBook("vet",rows);
    /* 手術室／加護／檢驗／護理人力 → 住院恢復更快（不直接觸發出院，交給下週結算） */
    var heal=(opR?3:0)+(dRooms("hpicu")?2:0)+(lab?1.5:0)+dCov("hpns")*2+(dRooms("hpstation")?.8:0);
    if(heal>0)L.inp.forEach(function(p){if(p.hp<82)p.hp=Math.min(96,p.hp+heal);});
    /* 掛號行政 → 固定就診人次緩升；感控不足 → 滿意度緩跌 */
    L.reg=clamp(L.reg*(1+.01*dCov("hpreg")),5,9e4);
    if(L.inp.length&&!dRooms("hpster"))L.rv=clamp(L.rv-.2,5,99);
    if(indLic("hpeval"))L.rv=clamp(L.rv+.15,5,99);
    L.hp2.ok=L.ok||0;L.hp2.turn=L.turn||0;
  },
  month:function(L){
    if(IND_OLD.vet.month)IND_OLD.vet.month(L);
    var n=dRooms("hpimg")+dRooms("hpop")+dRooms("hpicu");
    if(n)bizPay("vet",n*650*opsMul(.6),"醫療設備保養");
  },
  quarter:function(L){
    if(IND_OLD.vet.quarter)IND_OLD.vet.quarter(L);
    HOOK.log(indLic("hpnhi")?"健保申報季結算完成，核刪率在可接受範圍":"還沒有健保特約，病人自付比較高，就診意願受影響","");
  },
  why:function(L){
    /* 不沿用舊 why：舊文案是改版前的用語，這裡全部用醫院說法 */
    if(L.wait>1.15)return "候診太擠了，有些病人等不下去。多一間診間，或多找一位醫師。";
    var w=L.inp.filter(function(p){return p.hp<30;})[0];
    if(w)return "有住院病人情況不太好，護理人力要顧緊一點。";
    if(!L.bed)return "還沒有住院床位。蓋一般病房放病床，才能收住院病人。";
    if(L.inp.length>=L.bed)return "住院床位滿了，重症病人只能轉院。蓋一般病房多放病床。";
    return covOf("med")<.65?"醫師和護理人力不夠，看得慢，住院病人也好得慢。":"";
  },
  busy:function(L){return L.inp.length?"還有病人住院，等他們出院":"";},
  fx:function(L,q,f){if(IND_OLD.vet.fx)IND_OLD.vet.fx(L,q,f);},
  insp:function(L){
    return .42+(covOf("med")-.5)*.25+.14*dCov("hpclean")+.1*dCov("hpns")
      +(dRooms("hpster")?.12:0)+(dRooms("hpwaste")?.06:0)
      +(indLic("hpnhi")?.06:0)+(indLic("hpeval")?.1:0);
  },
  fail:function(L){L.rv=clamp(L.rv-7,5,99);L.reg=clamp(L.reg*.97,5,9e4);}
};

/* ================= 太空公司 ================= */
function scRoomBo(L){
  return clamp(dRooms("scctlr")*1.2+dRooms("sclab")*1+dRooms("sctest")*1.2+dCov("scctl")*2+dCov("scqa")*1.5+(indLic("scrange")?1:0),0,6);
}
IN2.space={
  stat:["fly","ok","od","sat","fee"],
  init:function(L){if(!isObj(L.sc2))L.sc2={fly:L.fly||0,ok:L.ok||0,boRoom:0};},
  fix:function(L){if(!isObj(L.sc2))L.sc2={};L.sc2.fly=numOr(L.sc2.fly,L.fly||0,0);L.sc2.ok=numOr(L.sc2.ok,L.ok||0,0);L.sc2.boRoom=numOr(L.sc2.boRoom,0,-6,8);},
  goal:function(L){return IND_OLD.space.goal?IND_OLD.space.goal(L):L.ok>0;},
  love:function(L){
    var base=L.fly?35+(L.ok/L.fly)*50:55;
    return clamp(base+(L.row||0)*3+(L.sat?L.sat.length:0)*2,5,98);
  },
  duty:function(L){
    var d=IND_OLD.space.duty?IND_OLD.space.duty(L):{};
    d.sct=L.rk?6:2;
    return d;
  },
  day:function(L,wk){
    /* 任務控制室／軌道分析室／測試區／品保 → 成功率加成 L.bo（保留事件給的臨時加成） */
    var bo=scRoomBo(L),extra=clamp((L.bo||0)-(L.sc2.boRoom||0),-3,3);
    L.bo=clamp(bo+extra,-6,8);L.sc2.boRoom=bo;
    /* 組裝廠房與零件倉庫 → 組裝速度小幅提升（在舊 day 結算前先補進度） */
    var r=L.rk;
    if(r&&r.st==="build"){
      var got=dutyGot("space","aer"),sp=Math.min(.2,.04*Math.max(0,dRooms("cleanroom")-1)+.05*(dRooms("scstore")?1:0)+.08*dCov("scasm"));
      if(got>0&&sp>0&&RSZ[r.k])r.f=Math.min(1,r.f+got/RSZ[r.k].p*sp);
    }
    if(IND_OLD.space.day)IND_OLD.space.day(L,wk);
    L.m.fly+=Math.max(0,(L.fly||0)-L.sc2.fly);L.m.ok+=Math.max(0,(L.ok||0)-L.sc2.ok);
    L.sc2.fly=L.fly||0;L.sc2.ok=L.ok||0;
    L.m.od=L.od.length;L.m.sat=L.sat.length;L.m.fee=sum(L.od,function(o){return o.fee||0;});
  },
  week:function(L){
    if(indShut("space"))return;
    if(IND_OLD.space.week)IND_OLD.space.week(L);
    L.m.od=L.od.length;L.m.sat=L.sat.length;L.m.fee=sum(L.od,function(o){return o.fee||0;});
  },
  month:function(L){
    if(IND_OLD.space.month)IND_OLD.space.month(L);
    if(indLic("scfreq")&&L.sat.length)bizBook("space",[["衛星通訊加值",L.sat.length*300*opsMul()]]);
    var n=dRooms("sctest")+dRooms("scsatrm");
    if(n)bizPay("space",n*700*opsMul(.6),"測試與製造設備保養");
  },
  quarter:function(L){
    if(IND_OLD.space.quarter)IND_OLD.space.quarter(L);
    HOOK.log(L.row>=2?"連續成功 "+L.row+" 發，客戶開始主動來談訂單":"這一季的發射窗口排好了，測試不要省","");
  },
  why:function(L){
    var w=IND_OLD.space.why?IND_OLD.space.why(L):"";if(w)return w;
    var soon=L.od.filter(function(o){return o.due-G.day<30;})[0];
    if(soon)return "「"+soon.c+"」的酬載快到期了，先裝上去或趕快組裝下一支火箭。";
    if(L.rk&&L.rk.st!=="build")return "火箭準備好了。先做測試，再挑天氣好的日子發射。";
    return "";
  },
  busy:function(L){return IND_OLD.space.busy?IND_OLD.space.busy(L):"";},
  fx:function(L,q,f){if(IND_OLD.space.fx)IND_OLD.space.fx(L,q,f);},
  insp:function(L){
    return .42+(covOf("aer")-.5)*.2+.18*dCov("scqa")+.1*dCov("scprop")
      +(dRooms("sctest")?.12:0)+(indLic("scrange")?.12:0);
  },
  fail:function(L){L.bo=clamp((L.bo||0)-3,-6,8);L.kn=Math.max(0,(L.kn||0)-1);}
};
