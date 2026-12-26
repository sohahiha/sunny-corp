"use strict";
/* ================= 物流快遞：買車、排路線、準時或裝滿 =================
   L.v 每一台車 {t 車種, r 跑哪條路線（空白是停在停車場）, w 磨損 0～100, off 還要修幾天}
   L.nm 每條路線的名氣（1 是平常，準時就會長）、L.ot 最近的準時率、L.pol 發車方式、L.fix 保養、L.fu 油價、L.wk 每條路線上週的結果 */
function lgNew(t,r){return {t:t,r:r||"",w:0,off:0};}
function lgOn(L,r){return L.v.filter(function(v){return v.r===r;});}
function lgRun(v,r){var T=VEH[v.t],R=ROUTE[r];return !!T&&!!R&&(!R.cold||!!T.cold)&&(!R.no||R.no.indexOf(v.t)<0);}
function lgOpen(L){return ROUTE_KEYS.filter(function(r){return ROUTE[r].lv<=L.lv;});}
function lgSeason(){return G.month===11?1.45:G.month===12?1.3:G.month===1?1.12:G.month===2?.85:1;}
function lgDem(L,r){return ROUTE[r].dem*LGDEM[L.lv]*(L.nm[r]||1)*lgSeason()*(combo("ship","shop")?1.15:1);}
function lgCapOf(L,v){return VEH[v.t].cap*(L.spec==="full"?1.18:1)*(v.off>0?0:1);}
/* 一條路線一天的結果：D 有幾件、C 載得了幾件、x 送出幾件、ot 準時率、ld 裝了幾成 */
function lgCalc(L,r){
  var R=ROUTE[r],P=LGPOL[L.pol],l=lgOn(L,r),cv=covOf("dlv"),D=lgDem(L,r),C=sum(l,function(v){return lgCapOf(L,v);})*Math.min(1,.35+cv*.7),x=Math.min(D,C*P.load);
  var w=l.length?sum(l,function(v){return v.w;})/l.length:0,ot=P.ot+(cv-.8)*.16+(roleSkill("drv")-46)*.0022+Math.min(.04,roomLvSum("dispatch")*.012)+(L.spec==="fast"?.05:0)+L.bo-Math.max(0,w-25)*.003-(C&&D>C*P.load?Math.min(.12,(D/(C*P.load)-1)*.1):0)-({rain:.025,storm:.12,cold:.015}[G.wx]||0);
  return {n:l.length,D:D,C:C,x:x,ot:clamp(ot,.3,.995),ld:C?Math.min(1,x/C):0};
}
function lgFee(L){return (L.spec==="fast"?1.08:1)*opsMul();}
function lgMoney(L,r,c,days){
  var R=ROUTE[r],o=opsMul(),f=R.fee*lgFee(L),l=lgOn(L,r),rev=c.x*days*f*(1+Math.max(0,c.ot-.9)*1.5),late=c.x*days*(1-c.ot)*f*(R.strict?1:.45),fuel=sum(l,function(v){return v.off>0?0:VEH[v.t].fu;})*R.km*8.5*days*o*L.fu*LGPOL[L.pol].fu*(L.spec==="full"?.8:1);
  return {rev:rev,late:n4Cost(late),fuel:n4Cost(fuel)};
}
function lgRunCost(L,v){return n4Cost((VEH[v.t].run+VEH[v.t].run*.35*LGFIX[L.fix].c)*opsMul());}
/* 這條路線一個月大約賺多少（扣掉油錢、賠償、車子的固定花費） */
function lgNet(L,r){var c=lgCalc(L,r),m=lgMoney(L,r,c,20);return m.rev-m.late-m.fuel-sum(lgOn(L,r),function(v){return lgRunCost(L,v);});}
BZ.ship={
  init:function(L,start){L.v=[lgNew("van","city")];if(start)L.v.push(lgNew("moto","sub"));L.nm={};ROUTE_KEYS.forEach(function(r){L.nm[r]=.8;});L.nm.city=.95;L.ot=.9;L.ok=0;L.pol=0;L.fix=1;L.fu=1;L.bo=0;L.wk={};L.tot2=0;L.bkD=14;L.say="";L.rush=0;L.sd=0;},
  fix:function(L){
    L.v=L.v.filter(function(v){return v&&VEH[v.t];}).slice(0,LGCAP[5]);L.v.forEach(function(v){if(!(v.w>=0&&v.w<=100))v.w=20;if(!(v.off>=0))v.off=0;if(v.r&&!lgRun(v,v.r))v.r="";if(typeof v.r!=="string")v.r="";});
    ROUTE_KEYS.forEach(function(r){if(!(L.nm[r]>=.3&&L.nm[r]<=2.2))L.nm[r]=.8;});if(!LGPOL[L.pol])L.pol=0;if(!LGFIX[L.fix])L.fix=1;L.ot=clamp(L.ot,.3,1);L.fu=clamp(L.fu,.6,1.7);L.bo=clamp(L.bo,-.1,.08);Object.keys(L.wk).forEach(function(r){if(!ROUTE[r]||!isObjN4(L.wk[r]))delete L.wk[r];});
  },
  goal:function(L){return L.ok>=4;},
  duty:function(L){var n=sum(L.v,function(v){return v.r&&!(v.off>0)?VEH[v.t].duty:0;});return n?{dlv:n}:{};},
  day:function(L){
    L.v.forEach(function(v){if(v.off>0)v.off--;});if(G.wx==="storm")L.sd=(L.sd||0)+1;
    if(G.day>=L.bkD){var l=L.v.filter(function(v){return v.r&&!(v.off>0)&&v.w>38;});if(l.length&&chance(.02+Math.max.apply(null,l.map(function(v){return v.w;}))*.0017)){L.bkD=G.day+16;var v=l.sort(function(a,b){return b.w-a.w;})[0];bizAsk("ship","lgbrk",{i:L.v.indexOf(v),c:irand(0,LGCAR.length-1)},2);}}
    if(G.month===11&&G.dom===4&&L.rush!==G.year){L.rush=G.year;bizAsk("ship","lg11",null,4);}
  },
  week:function(L){
    var S={rev:0,late:0,fuel:0},X=0,O=0,sd=L.sd||0;L.sd=0;
    lgOpen(L).forEach(function(r){
      var R=ROUTE[r],c=lgCalc(L,r);if(!c.n){L.nm[r]+=(.8-L.nm[r])*.04;delete L.wk[r];return;}
      var days=Math.max(1,5-(R.close?sd:0)),m=lgMoney(L,r,c,days);S.rev+=m.rev*rand(.95,1.05);S.late+=m.late;S.fuel+=m.fuel;X+=c.x*days;O+=c.x*days*c.ot;
      var fill=c.D>0?c.x/c.D:1,goal=clamp(.35+(c.ot-.6)*2.3+(fill-.8)*.5,.35,1.9);L.nm[r]=clamp(L.nm[r]+(goal-L.nm[r])*.07,.35,2);
      L.wk[r]={x:Math.round(c.x*days),ot:+c.ot.toFixed(3),ld:+c.ld.toFixed(3),net:Math.round(m.rev-m.late-m.fuel)};
      lgOn(L,r).forEach(function(v){v.w=clamp(v.w+VEH[v.t].w*LGFIX[L.fix].w*(R.rough?1.8:1)-(L.fix===2?1:0),0,100);});
    });
    var fixed=sum(L.v,function(v){return lgRunCost(L,v)/4;});if(L.v.length)bizBook("ship",[["運費",S.rev],["遲到賠償",-S.late],["油錢",-S.fuel],["保險、保養與停車",-fixed]]);
    if(X){var o=O/X;L.ot+=(o-L.ot)*.45;L.ok=o>=.9?L.ok+1:0;L.tot2+=X;G.stats.parcels=(G.stats.parcels||0)+Math.round(X*opsMul());if(o>=.97)G.stats.lgOn=(G.stats.lgOn||0)+1;G.rep=clamp(G.rep+(o-.86)*1.4,0,100);}
    if(L.v.some(function(v){return v.r&&VEH[v.t].soc;}))G.bdim.soc=clamp(G.bdim.soc+.12,0,100);L.bo*=.9;if(chance(.3))L.say=pick(LGSAY);if(leadOf("ship"))lgAuto(L);
  },
  month:function(L){L.fu=clamp(L.fu+rand(-.09,.09)+(1-L.fu)*.2,.75,1.45);},
  why:function(L){
    var i=L.v.filter(function(v){return !v.r;}).length,w=L.v.filter(function(v){return v.w>70;}).length;if(i)return "有 "+i+" 台車停在停車場，沒有路線可以跑。";if(w)return "有 "+w+" 台車很舊了，隨時可能壞在路上。";
    if(L.ot<.82)return "準時率只有 "+pct(L.ot)+"，客人會慢慢變少。";return L.fu>1.2?"油價比平常貴 "+pct(L.fu-1)+"。":"";
  },
  fx:function(L,q){if(q.ot)L.bo=clamp(L.bo+q.ot/100*2,-.1,.08);if(q.fu)L.fu=clamp(L.fu+q.fu,.75,1.45);if(q.nm)ROUTE_KEYS.forEach(function(r){L.nm[r]=clamp(L.nm[r]+q.nm,.35,2);});}
};
function isObjN4(x){return !!x&&typeof x==="object"&&!Array.isArray(x);}
/* 半路拋錨 */
ASK.lgbrk={safe:0,rush:1,title:"車子壞在路上了",text:function(a,L){var v=L.v[a.ref.i];return v&&v.r?"跑"+ROUTE[v.r].n+"的"+VEH[v.t].n+"停在路邊冒煙。車上有"+(LGCAR[a.ref.c]||LGCAR[0])+"。":"車子已經拖回來了，司機說他沒事。";},
  ch:function(a,L){
    var v=L.v[a.ref.i];if(!v||!v.r)return N4_NO;var c=n4Cost(VEH[v.t].c*.05*opsMul(.7)),ok=clamp(.3+roleSkill("drv")/140,.2,.9);
    return [{t:"馬上派另一台車去接",sub:"花 "+fmtMoney(c)+"，準時送到",fn:function(){bizPay("ship",c,"緊急支援");v.off=2;v.w=Math.max(0,v.w-30);G.stats.lgSave=(G.stats.lgSave||0)+1;return "趕在最後一分鐘送到了。收件人完全不知道發生過什麼事";}},
      {t:"請司機自己修修看",sub:"成功率 "+pct(ok)+"，失敗的話名聲 −1.5",fn:function(){if(chance(ok)){v.w=Math.max(0,v.w-18);return "他用一條橡皮筋修好了。沒有人敢問是哪裡的橡皮筋";}G.rep=clamp(G.rep-1.5,0,100);v.off=5;v.w=Math.max(0,v.w-30);L.bo=clamp(L.bo-.02,-.1,.08);return "引擎蓋打開以後，就關不起來了";}},
      {t:"打電話道歉，明天再送",sub:"不花錢，準時率會掉一點",fn:function(){v.off=3;v.w=Math.max(0,v.w-30);L.bo=clamp(L.bo-.035,-.1,.08);return "客人說沒關係。聽起來有一點關係";}}];
  }};
/* 雙十一 */
ASK.lg11={safe:2,rush:0,title:"雙十一要來了",text:"倉庫的人說，包裹會多四成。去年有一間同業，箱子從三樓堆到馬路上。",ch:function(a,L){
  var c=n4Cost(Math.max(400,sum(L.v,function(v){return VEH[v.t].run;})*.9)*opsMul());
  return [{t:"租車、請工讀生",sub:"花 "+fmtMoney(c)+"，準時率 +5%",fn:function(){bizPay("ship",c,"旺季支援");L.bo=clamp(L.bo+.05,-.1,.08);return "工讀生裡面，有一位是國手，搬得特別快";}},{t:"大家加班撐過去",sub:"司機會很累",fn:function(){staffOf("drv").forEach(function(s){s.fat=clamp(s.fat+16,0,100);});L.bo=clamp(L.bo+.02,-.1,.08);return "最後一件送完，天已經亮了";}},{t:"每天只收固定的量",sub:"客人少一點，不會亂掉",fn:function(){lgOpen(L).forEach(function(r){L.nm[r]=clamp(L.nm[r]-.08,.35,2);});L.bo=clamp(L.bo+.03,-.1,.08);return "你們是那個月唯一準時下班的物流公司";}}];}};

/* ---------- 玩家可以做的事 ---------- */
function lgCost(t){return Math.round(n4Cost(VEH[t].c*opsMul(.7))/100)*100;}
function lgBlock(t){var L=bizL("ship"),T=VEH[t];if(!L||!T)return "";if(L.lv<T.lv)return "事業 "+T.lv+" 級才能買"+T.n;if(L.v.length>=LGCAP[L.lv])return "最多 "+LGCAP[L.lv]+" 台車，事業升級才能再買";return G.money<lgCost(t)?"資金不足":"";}
/* 這台車放在哪條路線最賺 */
function lgBestR(L,v){
  var b="",bv=0,r0=v.r;v.r="";lgOpen(L).forEach(function(r){if(!lgRun(v,r))return;var a=lgOn(L,r).length?lgNet(L,r):0;v.r=r;var d=lgNet(L,r)-a+lgRunCost(L,v);v.r="";if(d>bv){bv=d;b=r;}});v.r=r0;return b;
}
function lgBuy(t){var e=lgBlock(t);if(e)return e;var L=bizL("ship"),v=lgNew(t);bizPay("ship",lgCost(t),"買車");L.v.push(v);v.r=lgBestR(L,v);bizXp("ship",VEH[t].c/9000);return "";}
/* 把一台車放上路線（d=1）或拿下來（d=−1） */
function lgMove(r,t,d){
  var L=bizL("ship"),R=ROUTE[r];if(!R||!VEH[t])return "";if(d<0){var v=L.v.filter(function(x){return x.r===r&&x.t===t;})[0];if(v)v.r="";return "";}
  if(R.lv>L.lv)return "事業 "+R.lv+" 級才能開這條路線";var f=L.v.filter(function(x){return !x.r&&x.t===t;})[0];if(!f)return "停車場沒有空的"+VEH[t].n;if(!lgRun(f,r))return R.cold?"這條路線要冷藏車":VEH[t].n+"不能跑"+R.n;f.r=r;return "";
}
/* 幫忙排路線：大車先挑，一台一台放到最賺的地方 */
function lgAuto(L){L=L||bizL("ship");L.v.forEach(function(v){v.r="";});L.v.slice().sort(function(a,b){return (VEH[b.t].cold||0)-(VEH[a.t].cold||0)||VEH[b.t].cap-VEH[a.t].cap;}).forEach(function(v){v.r=lgBestR(L,v);});return "";}
function lgSellV(i){var L=bizL("ship"),v=L.v[i];if(!v)return "";if(L.v.length<2)return "至少要留一台車";bizInc("ship",lgCost(v.t)*.45*(1-v.w/150),true,"賣掉舊車");L.v.splice(i,1);return "";}
function lgFixCost(L){return n4Cost(sum(L.v,function(v){return VEH[v.t].c*.0011*v.w;})*opsMul(.7));}
function lgService(){var L=bizL("ship"),c=lgFixCost(L);if(L.v.every(function(v){return v.w<12;}))return "每一台都很好";if(G.money<c)return "資金不足";bizPay("ship",c,"進廠大保養");L.v.forEach(function(v){v.w=Math.min(v.w,5);v.off=Math.max(v.off,1);});return "";}
function lgPol(v){if(LGPOL[v])bizL("ship").pol=+v;return "";}
function lgFixSet(v){if(LGFIX[v])bizL("ship").fix=+v;return "";}
