"use strict";
/* ================= 資安應變、教育學院新玩法：沿用舊 BZ 機制，專屬空間給真實效果 =================
   載入順序：sys-ind.js 之後（IN2／IND_OLD 已存在）、main.js 之前。
   舊機制在 sys-arts.js（BZ.cyber）和 sys-ops.js（BZ.edu），這裡只包裝，不改舊檔。
   舊機制認的是舊職位（cyber 看 eng、edu 看 crew），新職位的 out 已對齊（tech／fld），
   剩下 roleSkill 的部分在 week 裡用新職位能力補回來，幅度保守（±5~20%）。
   L.c2／L.e2 是這裡新增的欄位，不覆蓋既有 BZ 欄位。 */
function c2avg(l,f){return l.length?sum(l,f)/l.length:0;}
function c2lic(L,id){return !!(L.lic&&L.lic[id]);}

/* ---------- 資安應變 ---------- */
function cyStaff(){return staffOf("soc").length+staffOf("ir").length+staffOf("pent").length;}
function cySkill(){return Math.max(roleSkill("soc"),roleSkill("ir"));}
IN2.cyber={
  stat:["fee","cl","sc","sat"],
  init:function(L){if(!isObj(L.c2))L.c2={res:0,miss:0};},
  fix:function(L){if(!isObj(L.c2))L.c2={res:0,miss:0};L.c2.res=numOr(L.c2.res,0,0);L.c2.miss=numOr(L.c2.miss,0,0);L.on=numOr(L.on,1,0,99);},
  goal:function(L){return IND_OLD.cyber.goal(L);},
  love:function(L){if(!L.cl.length)return 55;return clamp(c2avg(L.cl,function(c){return c.s;})*.6+c2avg(L.cl,function(c){return c.sc;})*.4-(cyTired(L)?6:0),0,100);},
  duty:function(L){var d=IND_OLD.cyber.duty(L);if(L.cl.length)d.sup=Math.max(d.sup||0,L.cl.length*1.5);return d;},
  open:function(L){if(!L.cl.length)cySign(L,clientName(0));},
  day:function(L){
    var n=cyStaff();if(L.on>n)L.on=Math.max(n?1:0,n);if(n&&L.on<1)L.on=1;
    /* 空間效果：監控牆、鑑識實驗室、備援機房、地圖牆讓客戶安全分數慢慢爬升（一天最多 +0.12） */
    var drift=Math.min(.12,.02*Math.min(3,indItem("wallscr"))+.03*Math.min(1,roomsOf("forlab").length)+.02*Math.min(1,roomsOf("srvroom").length)+.02*Math.min(2,indItem("mapwall"))+(c2lic(L,"gov")?.02:0));
    var sat=.03*covOf("sup")+(roomsOf("warroom").length?.01:0);
    L.cl.forEach(function(c){c.sc=clamp(c.sc+drift,0,100);c.s=clamp(c.s+sat,0,100);});
    var m=L.m;m.fee+=sum(L.cl,function(c){return c.f;});m.cl+=L.cl.length;m.sc+=c2avg(L.cl,function(c){return c.sc;});m.sat+=c2avg(L.cl,function(c){return c.s;});
    L.c2.res=L.res;L.c2.miss=L.miss;
  },
  week:function(L){
    var n=cyStaff();if(L.on>n)L.on=Math.max(n?1:0,n);
    IND_OLD.cyber.week(L);
    /* 舊機制用 eng 能力算救援與疲勞，這裡用 SOC／應變能力補回來 */
    var comp=clamp((cySkill()-roleSkill("eng")-45)*.03,-.8,1.2);
    var scB=Math.min(1.4,(indItem("wallscr")>=2?.4:0)+(roomsOf("forlab").length?.3:0)+cov("thi")*.5+(c2lic(L,"iso")?.3:0));
    L.cl.forEach(function(c){c.s=clamp(c.s+comp,0,100);c.sc=clamp(c.sc+scB,0,100);});
    /* 待命人數少於 SOC 人手就有人輪休；有值班休息室，疲勞退得快一點 */
    if(L.on<n)L.dw=0;else if(roomsOf("cyduty").length&&L.dw>0)L.dw--;
    if(cov("ciso")>0&&L.dw>0)L.dw--;
    /* 戰情室和客戶成功經理帶來新客戶（顧得住才簽） */
    if(L.cl.length<cyCan(L)&&chance(.04+.08*covOf("sup")+(roomsOf("warroom").length?.03:0)))cySign(L,clientName(G.stage>=2&&chance(.4)?2:0));
  },
  month:function(L){
    IND_OLD.cyber.month(L);
    var fee=sum(L.cl,function(c){return c.f;});
    if(c2lic(L,"iso")&&fee)bizInc("cyber",fee*.05,true,"ISO 認證加成");
    var up=indItem("wallscr")*60+roomsOf("srvroom").length*200+indItem("mapwall")*40;
    if(up)bizPay("cyber",up,"監控與機房維護");
  },
  quarter:function(L){if(roomsOf("thiroom").length)L.cl.forEach(function(c){c.sc=clamp(c.sc+1,0,100);});HOOK.log("這一季駭客最愛打"+(L.cl.length&&c2avg(L.cl,function(c){return c.sc;})<50?"還沒補漏洞的客戶，先把安全分數拉起來":"有備份又沒演練過的客戶，記得辦演練"),"");},
  why:function(L){
    if(L.cl.length>cyCan(L))return "待命的人顧不住 "+L.cl.length+" 位客戶（大約顧得住 "+cyCan(L)+" 位），多派人待命或多找 SOC 分析師。";
    if(!cyStaff())return "沒有 SOC 分析師或應變工程師，出事時沒人能去救。";
    return IND_OLD.cyber.why(L);
  },
  busy:function(){return "";},
  fx:function(L,q){if(q.sat)L.cl.forEach(function(c){c.s=clamp(c.s+q.sat,0,100);});if(IND_OLD.cyber.fx)IND_OLD.cyber.fx(L,q);},
  insp:function(L){return .35+.25*cov("aud")+.15*(roomsOf("forlab").length?1:0)+.15*(c2lic(L,"iso")?1:0)+.1*covOf("sup");},
  fail:function(L){L.cl.forEach(function(c){c.s=clamp(c.s-4,0,100);c.sc=clamp(c.sc-3,0,100);});}
};

/* ---------- 教育學院 ---------- */
function edSeats(){return Math.max(20,indItem("clsdesk")*3);}
function edStu(L){return sum(L.cls,function(c){return c.st;});}
function edTeach(){return staffOf("tchr").length+staffOf("headt").length+staffOf("tutor").length;}
IN2.edu={
  stat:["stu","cls","fee","back"],
  init:function(L){if(!isObj(L.e2))L.e2={};},
  fix:function(L){if(!isObj(L.e2))L.e2={};},
  goal:function(L){return IND_OLD.edu.goal(L);},
  love:function(L){var l=L.cls.filter(function(c){return c.qn>0;});return clamp(l.length?L.w*.7+c2avg(l,function(c){return c.qs/c.qn;})*.3:L.w,0,100);},
  duty:function(L){var d=IND_OLD.edu.duty(L);if(L.cls.length)d.sup=Math.max(d.sup||0,L.cls.length*2);return d;},
  open:function(L){if(!L.cls.length&&!eduBlock("code",0,0))eduOpen("code",0,{});},
  day:function(L){
    IND_OLD.edu.day(L);
    /* 教室座位決定招生上限：課桌椅坐不下，招生目標就被擋下來 */
    var cap=edSeats(),total=sum(L.cls,function(c){return c.rec?c.aim:c.st;}),over=total-cap;
    if(over>0)L.cls.forEach(function(c){if(c.rec&&over>0){var cut=Math.min(over,Math.max(0,c.aim-c.st));c.aim-=cut;over-=cut;}});
    var m=L.m;m.stu+=edStu(L);m.cls+=L.cls.length;
  },
  week:function(L){
    IND_OLD.edu.week(L);
    /* 舊機制用 crew 能力算班級品質，這裡用教師能力補回來 */
    var comp=clamp(roleSkill("tchr")*.95-roleSkill("crew")*.95,0,65)+clamp(roleSkill("headt")*.2,0,12)+(roomsOf("examr").length?2:0);
    L.cls.forEach(function(c){if(!c.rec&&c.qn>0)c.qs+=comp;});
    /* 空間效果：教材研發室、圖書角落漲口碑；錄製室多一筆線上收入 */
    L.w=clamp(L.w+.15*cov("matdev")+(roomsOf("libcorner").length?.05:0)+(c2lic(L,"iso")?.1:0),5,100);
    var fee=sum(L.cls,function(c){return c.rec?0:c.st;})*EREAL.fee/8;
    if(roomsOf("recroom").length&&fee)bizInc("edu",fee*(.03+.05*cov("onl")),true,"線上課程收入");
    var m=L.m;m.fee+=fee;m.back+=sum(L.cls,function(c){return c.rec?0:c.st*EREAL.fee/8*eduBackP(L,c);});
  },
  month:function(L){
    IND_OLD.edu.month(L);
    if(c2lic(L,"iso"))L.w=clamp(L.w+.5,5,100);
    var up=roomsOf("clsroom").length*120+roomsOf("recroom").length*200;
    if(up)bizPay("edu",up,"教室與設備維護");
  },
  quarter:function(L){IND_OLD.edu.quarter(L);if(roomsOf("recroom").length)L.w=clamp(L.w+.5,5,100);},
  why:function(L){
    if(edStu(L)>edSeats())return "學生 "+edStu(L)+" 位，課桌椅大約坐得下 "+edSeats()+" 位。多擺課桌椅或蓋教室、自習室。";
    if(L.cls.length&&!edTeach())return "有班級在上課，卻沒有教師或助教。";
    return IND_OLD.edu.why(L);
  },
  busy:function(){return "";},
  fx:function(L,q){if(q.q)L.cls.forEach(function(c){c.mx=(c.mx||0)+q.q;});if(IND_OLD.edu.fx)IND_OLD.edu.fx(L,q);},
  insp:function(L){return .4+.2*cov("adm")+.15*(c2lic(L,"fire")?1:0)+.15*(c2lic(L,"iso")?1:0)+.1*(roomsOf("frontd").length?1:0);},
  fail:function(L){L.w=clamp(L.w-5,5,100);}
};
