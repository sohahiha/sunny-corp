"use strict";
/* ================= 行業專屬玩法 A 組：建造工程、物流快遞、玩具工廠 =================
   核心沿用既有 BZ 機制（IND_OLD[k]，sys-ind.js 轉接），這裡只加：
   專屬空間的真實效果（幅度保守，約 ±5~20%）、評價 L.rv、月統計 L.m、稽查。
   載入順序：sys-ind.js 之後（IN2/IND_OLD 已建立），且 BZ.build/ship/toy 已定義。
   init 只加新欄位 L.rv，不覆蓋 BZ init 建立的欄位；fix 在舊 fix 之後跑。 */
function a2Lv(t){return Math.min(3,roomLvSum(t));}
function a2Rv(L,tg){L.rv=clamp(L.rv+(tg-L.rv)*.03,5,99);}
function a2Diff(L,f,s){var v=L[f]||0,d=v-(L[s]||0);L[s]=v;return Math.max(0,d);}

/* ================= 建造工程 =================
   空間效果：材料倉庫/工具間/機具維修間/預鑄工法場 → 每天多推進一點施工進度；
   工安訓練室＋工安管理員 → 安全值回穩；材料倉庫＋採購 → 每週材料損耗回收。 */
IN2.build={
  stat:["done","okd","sites","safe","rain","rev","cost","wage"],
  init:function(L){L.rv=56;},
  fix:function(L){L.rv=numOr(L.rv,56,0,99);},
  goal:function(L){return IND_OLD.build.goal(L);},
  love:function(L){return L.rv;},
  busy:function(L){return IND_OLD.build.busy(L);},
  duty:function(L){
    var d=IND_OLD.build.duty(L),n=bizProj("build").length;
    if(staffOf("siteeng").length)d.site=4+n*2.5;
    if(n)d.con=(d.con||0)+n*1.5;
    return d;
  },
  day:function(L,wk){
    var b0=L.built,o0=L.ok,i0=L.inc,e0=L.exp,m=L.m;
    IND_OLD.build.day(L,wk);
    var sites=bizProj("build"),rate=Math.min(.15,.02*a2Lv("matstore")+.03*a2Lv("toolrm")+.02*a2Lv("machrm")+.05*a2Lv("prefab"));
    if(rate>0&&sites.length){
      var g0=dailyOut("con")*rate/sites.length;
      sites.forEach(function(p){
        if(!p.site||p.stop>0||p.site.per>0)return;
        var g=Math.min(needLeft(p,"con")*.5,g0);if(g<=0)return;
        p.prog.con=(p.prog.con||0)+g;p.qn=(p.qn||0)+g;p.qs=(p.qs||0)+g*55;
      });
    }
    if(sites.length)L.safe=clamp(L.safe+.12*cov("safec")+.04*a2Lv("safetrm")-(roomsOf("safetrm").length?0:.06),0,100);
    a2Rv(L,38+L.safe*.38+(roomsOf("showrm").length?4:0)+(indLic("genlic")?3:0)+cov("pmgr")*4);
    m.done+=Math.max(0,L.built-b0);m.okd+=Math.max(0,L.ok-o0);m.sites+=sites.length;m.safe+=L.safe;
    if(sites.length&&(G.wx==="rain"||G.wx==="storm"))m.rain++;
    m.rev+=Math.max(0,L.inc-i0);m.cost+=Math.max(0,L.exp-e0);m.wage+=indWageDay();
  },
  week:function(L){
    var de=a2Diff(L,"exp","a2e"),lv=a2Lv("matstore");
    if(de>0&&lv>0){
      var r=Math.round(Math.min(de*.03*lv*(1+cov("matb")),4000*opsMul(.6)));
      if(r>50)bizInc("build",r,true,"材料損耗回收");
    }
  },
  month:function(L){IND_OLD.build.month(L);L.a2e=0;},
  quarter:function(L){if(IND_OLD.build.quarter)IND_OLD.build.quarter(L);},
  why:function(L){
    var w=IND_OLD.build.why(L);if(w)return w;
    if(L.safe<45)return "安全值只有 "+Math.round(L.safe)+"，再掉下去工地會出事。蓋工安訓練室，或先不要趕工。";
    if(!roomsOf("toolrm").length)return "還沒有工具間。蓋一間，木作和裝修會快一點。";
    return "";
  },
  fx:function(L,q,f){
    if(q.rv)L.rv=clamp(L.rv+q.rv,5,99);
    if(q.safe)L.safe=clamp(L.safe+q.safe,0,100);
    if(IND_OLD.build.fx)IND_OLD.build.fx(L,q,f);
  },
  insp:function(L){return .35+.3*(L.safe/100)+.15*cov("safec")+.1*a2Lv("safetrm")/3+(indLic("safelic")?.12:0);},
  fail:function(L){L.rv=clamp(L.rv-7,5,99);L.safe=clamp(L.safe-5,0,100);},
  up:function(L){L.rv=clamp(L.rv+2,5,99);}
};

/* ================= 物流快遞 =================
   空間效果：分揀區/月台/轉運倉儲＋調度員 → 本週準時率加成（暫時加進 L.bo，結算後還原）；
   車輛維修角＋維修員 → 車輛磨損回復；充電站＋電動車 → 每週省油錢；冷藏區 → 生鮮路線名氣。 */
IN2.ship={
  stat:["x","dem","rev","cost","idle","wear","wage"],
  init:function(L){L.rv=56;},
  fix:function(L){L.rv=numOr(L.rv,56,0,99);},
  goal:function(L){return IND_OLD.ship.goal(L);},
  love:function(L){return L.rv;},
  busy:function(L){return "";},
  duty:function(L){
    var d=IND_OLD.ship.duty(L);
    if(staffOf("sorter").length)d.srt=Math.max(6,L.v.length*2.2);
    if(staffOf("dispat").length)d.dsp=4+L.v.length*1.2;
    return d;
  },
  day:function(L){
    IND_OLD.ship.day(L);
    var m=L.m;
    m.idle+=L.v.filter(function(v){return !v.r;}).length;
    m.wear+=L.v.length?sum(L.v,function(v){return v.w;})/L.v.length:0;
    m.wage+=indWageDay();
    a2Rv(L,30+L.ot*58+(roomsOf("retrm").length?3:0)+cov("retproc")*4);
  },
  week:function(L){
    var t0=L.tot2,i0=L.inc,e0=L.exp,m=L.m,bo0=L.bo;
    var dem=sum(lgOpen(L),function(r){return lgDem(L,r)*5;});
    var bonus=Math.min(.05,.015*a2Lv("sortrm")+.01*a2Lv("dockrm")+.01*a2Lv("hubrm")+.015*cov("dispat"));
    L.bo=clamp(bo0+bonus,-.1,.08);
    IND_OLD.ship.week(L);                       // 舊 week 會把 bo 乘 .9 衰減，下面還原成原本的 bo
    L.bo=clamp(L.bo/.9-bonus,-.1,.08);
    var ml=a2Lv("maintrm");
    if(ml>0||cov("mech")>0)L.v.forEach(function(v){v.w=clamp(v.w-(1.5*ml+3*cov("mech")),0,100);});
    if(roomsOf("coldrm").length&&L.nm.cool!==undefined&&lgOn(L,"cool").length)L.nm.cool=clamp(L.nm.cool+.02,.35,2);
    var de=a2Diff(L,"exp","a2e"),cl=a2Lv("chargerm");
    if(de>0&&cl>0&&L.v.some(function(v){return VEH[v.t].soc;})){
      var r=Math.round(Math.min(de*.02*cl,3000*opsMul(.6)));
      if(r>50)bizInc("ship",r,true,"充電省下的油錢");
    }
    m.x+=Math.max(0,L.tot2-t0);m.dem+=dem;
    m.rev+=Math.max(0,L.inc-i0);m.cost+=Math.max(0,L.exp-e0);
  },
  month:function(L){IND_OLD.ship.month(L);L.a2e=0;},
  quarter:function(L){
    var s=lgSeason();
    HOOK.log(s>1.2?"這一季包裹量很大，先準備車和人手":s<.9?"這一季包裹比較少，可以把車送去保養":"這一季包裹量跟平常差不多","");
  },
  why:function(L){
    var w=IND_OLD.ship.why(L);if(w)return w;
    if(!roomsOf("maintrm").length&&L.v.some(function(v){return v.w>50;}))return "車子磨損在累積。蓋車輛維修角，或找一位車輛維修員。";
    return "";
  },
  fx:function(L,q,f){
    if(q.rv)L.rv=clamp(L.rv+q.rv,5,99);
    if(IND_OLD.ship.fx)IND_OLD.ship.fx(L,q,f);
  },
  insp:function(L){return .35+.25*L.ot+.15*cov("mech")+.1*a2Lv("maintrm")/3+(roomsOf("drivrm").length?.08:0)+(indLic("safelic")?.1:0)+(indLic("coldlic")?.05:0);},
  fail:function(L){L.rv=clamp(L.rv-7,5,99);L.bo=clamp(L.bo-.02,-.1,.08);},
  up:function(L){L.rv=clamp(L.rv+2,5,99);}
};

/* ================= 玩具工廠 =================
   空間效果：產線區/模具間/原料倉 → 每週多做一點庫存（材料照價扣）；
   品檢室＋品檢員＋模具間 → 壞玩具累積變慢；授權設計室 → 熱度慢慢長。 */
IN2.toy={
  stat:["sold","rev","cost","stock","ret","wage"],
  init:function(L){L.rv=56;},
  fix:function(L){L.rv=numOr(L.rv,56,0,99);},
  goal:function(L){return IND_OLD.toy.goal(L);},
  love:function(L){return L.rv;},
  busy:function(L){return L.d?"有一款玩具正在設計中":"";},
  duty:function(L){
    var d=IND_OLD.toy.duty(L);
    if(staffOf("qcinsp").length)d.tyq=4+L.t.length*1.5;
    if(staffOf("toydes").length&&L.d)d.tyd=5;
    return d;
  },
  day:function(L){
    L.m.wage+=indWageDay();
    var fun=L.t.length?sum(L.t,function(t){return t.fun;})/L.t.length:55;
    var sf=L.t.length?sum(L.t,function(t){return t.sf;})/L.t.length:70;
    a2Rv(L,26+fun*.42+sf*.22+(L.hos?4:0)+(roomsOf("toyshow").length?3:0));
  },
  week:function(L){
    var s0=L.sum,i0=L.inc,e0=L.exp,m=L.m;
    IND_OLD.toy.week(L);
    var rate=Math.min(.08,.02*a2Lv("linerm")+.02*a2Lv("moldrm")+.02*a2Lv("rawstore"));
    if(rate>0)L.t.forEach(function(t){
      var b=Math.round(t.wk*rate);if(b<=0)return;
      t.st+=b;bizPay("toy",b*tyMat(L,t),"材料");
    });
    L.bad*=1-Math.min(.45,.1*a2Lv("qcroom")+.18*cov("qcinsp")+.05*a2Lv("moldrm"));
    var ip=a2Lv("iprm");
    if(ip>0)L.t.forEach(function(t){t.hy=clamp(t.hy+.01*ip,.3,3);});
    var sold=Math.max(0,L.sum-s0);
    m.sold+=sold;m.ret+=sold*tyBadRate(L);
    m.rev+=Math.max(0,L.inc-i0);m.cost+=Math.max(0,L.exp-e0);
    m.stock=sum(L.t,function(t){return t.st;});
  },
  month:function(L){L.a2e=0;},
  quarter:function(L){
    var s=TYSEA[G.month]||1;
    HOOK.log(s>1.3?"這一季買氣很好，貨要先做起來放":s<.9?"這一季買氣比較淡，可以設計新玩具":"這一季買氣跟平常差不多","");
  },
  why:function(L){
    var w=IND_OLD.toy.why(L);if(w)return w;
    if(!roomsOf("qcroom").length)return "還沒有品檢室。蓋一間，壞玩具會少一點，稽查也比較容易過。";
    return "";
  },
  fx:function(L,q,f){
    if(q.rv)L.rv=clamp(L.rv+q.rv,5,99);
    if(IND_OLD.toy.fx)IND_OLD.toy.fx(L,q,f);
  },
  insp:function(L){
    var sf=L.t.length?sum(L.t,function(t){return t.sf;})/L.t.length:70;
    return .35+.3*(sf/100)+.15*cov("qcinsp")+.1*a2Lv("qcroom")/3+(indLic("stlic")?.12:0);
  },
  fail:function(L){L.rv=clamp(L.rv-7,5,99);L.bad+=6;},
  up:function(L){L.rv=clamp(L.rv+2,5,99);}
};
