"use strict";
/* ================= 更像現實：共用規則 =================
   一條線的帳記在 L.ac（這個月）和 L.acl（上個月）：{名字: 金額}，收入是正的、花費是負的。
   G.biz.r0：舊存檔從哪天開始套用新規則（0 是新遊戲）；G.biz.mk：食材與廣告行情。
   新規則的收入用 realMix(舊算法, 新算法) 混在一起，所以剛開局、舊存檔、輕鬆難度都會比較溫和。 */
function realRamp(){var r=G.biz.r0;return r?clamp((G.day-r)/REAL_DAYS,0,1):G.day>=REAL_FREE?1:0;}
function realF(){return realRamp()*(REAL_DIFF[G.diff]||1);}
function realMix(o,n){var d=n-o;return o+d*realRamp()*(d<0?REAL_DIFF[G.diff]||1:1);}

/* ---------- 這個月的帳 ---------- */
function bizAcc(k,t,v){var L=bizL(k);if(L&&v)L.ac[t]=Math.round((L.ac[t]||0)+v);}
/* 一週的帳：rows 是 [名字, 金額]，old 是舊算法的淨利，div 用來抵掉已經算過的倍率。回傳實際進帳 */
function bizBook(k,rows,old,div){
  var n=0;rows.forEach(function(r){n+=r[1];bizAcc(k,r[0],r[1]);});
  var m=old==null?n:realMix(old,n),v=bizInc(k,m>0?m/(div||1):m,m<0,0);bizAcc(k,"景氣與其他調整",v-n);return v;
}
function accRows(a){var l=Object.keys(a||{}).map(function(t){return [t,a[t]];}).filter(function(x){return Math.abs(x[1])>=1;});return {inc:l.filter(function(x){return x[1]>0;}).sort(function(x,y){return y[1]-x[1];}),out:l.filter(function(x){return x[1]<0;}).sort(function(x,y){return x[1]-y[1];}),net:sum(l,function(x){return x[1];})};}
/* 用一句話說這條線現在最大的問題 */
function accWhy(k){
  var L=bizL(k),w=BZ[k].why&&BZ[k].why(L);if(w)return w;var a=accRows(L.ac),i=sum(a.inc,function(x){return x[1];}),o=a.out[0];
  return o&&i?"花最多的是"+o[0]+"，佔收入的 "+pct(-o[1]/i)+"。":"";
}

/* ---------- 行情 ---------- */
function mkOf(k){return G.biz.mk[k]||1;}
function adsPx(){return mkOf("ads")*(G.month>=11?ADS_PEAK:1)*(roleSkill("mkt")>=60?.8:1);}
function mkMonth(){Object.keys(MKT).forEach(function(k){var M=MKT[k],v=mkOf(k);G.biz.mk[k]=clamp(v+rand(-.08,.08)+(1-v)*.22,M.lo,M.hi);});}
function mkStorm(){if(G.wx==="storm")G.biz.mk.food=Math.min(MKT.food.hi,mkOf("food")+.05);}

/* ---------- 呆帳：到期還說再等等 ----------
   r：d 哪天到期、v 金額、c 客戶、n 拖過一次、q 正在問玩家、w 慢慢催、law 請法務。回傳 true 表示這筆先留著 */
function debtOf(c){return G.recv.filter(function(r){return r.c===c&&r.q;})[0]||null;}
function debtHold(r){
  if(G.diff==="easy"&&!r.n)return false;
  return own(function(){
    if(!r.n){
      if(G.recv.some(function(x){return x!==r&&x.c===r.c&&x.n;})||!chance(DEBT.p*(G.econ.k==="slow"||G.econ.k==="crisis"?2:1)*realRamp()*(1-cov("law")*.7)))return false;
      r.n=1;r.d=G.day+DEBT.wait;HOOK.log("「"+r.c+"」說尾款再等等（"+fmtMoney(r.v)+"）","bad");return true;
    }
    if(r.w||r.law){
      if(chance(r.law?DEBT.law:DEBT.slow))return false;
      HOOK.log("「"+r.c+"」的尾款 "+fmtMoney(r.v)+" 收不回來了","bad");G.stats.debtBad=(G.stats.debtBad||0)+1;r.v=0;return false;
    }
    if(r.q||!chance(DEBT.ask)){r.q=0;return false;}
    r.q=1;r.d=G.day+9;jobAsk("debt",{c:r.c},6,true);return true;
  });
}

/* ---------- 有人被挖角：老師、顧問、AI 工程師 ---------- */
var HPO={edu:{t:"名師收到對面的邀請",x:"對面的補習班開了很好的條件，還說可以自己選教室。"},consult:{t:"客戶想把你的顧問挖走",x:"客戶說：「他太懂我們了，可以讓給我嗎？」"},aico:{t:"別家公司想挖你的工程師",x:"對方開了很高的薪水，信裡還附了一張辦公室海景照。"}};
function headhunt(k,s){if(!s||G.biz.todo.some(function(a){return a.kind==="hpoach";}))return;G.biz.hpD=G.day;bizAsk(k,"hpoach",{id:s.id},5);}
function hpGo(k,s){
  var L=bizL(k);leaveCompany(s,"被挖角");
  if(k==="edu")L.cls.forEach(function(c){if(c.star){c.star=0;c.st=Math.max(1,Math.round(c.st*.5));}});
  if(k==="consult"){G.rep=clamp(G.rep+1.5,0,100);G.bdim.pro=clamp(G.bdim.pro+2,0,100);}
  memoClear();return s.name+" 離開了，走之前把筆記都留了下來";
}
var ASK_HP={title:function(a){return HPO[a.line].t;},text:function(a){var s=findStaff(a.ref.id);return s?HPO[a.line].x+"他們要的是"+ROLES[s.role].name+" "+s.name+"（能力 "+s.skill+"）。":"他已經不在公司了。";},
  ch:function(a){
    var s=findStaff(a.ref.id),up;if(!s)return [{t:"好",fn:function(){return "";}}];up=Math.round(s.wage*.15/50)*50||50;
    var l=[{t:"幫他加薪",sub:"每月多 "+fmtMoney(up)+"，士氣 +12",fn:function(){s.wage+=up;s.mor=clamp(s.mor+12,0,100);return s.name+" 說：「其實我也不想走。」";}}];
    if(a.line==="aico")l.push({t:"給他自己的研究時間",sub:"一成算力給他一年，研究點數 +",fn:function(){bizL("aico").give=G.day+336;s.mor=clamp(s.mor+18,0,100);return "他開心到忘了下班";}});
    l.push({t:"祝福他",sub:a.line==="edu"?"名師班的學生會走一半":a.line==="consult"?"名聲 +，客戶會更信任你們":"",fn:function(){return hpGo(a.line,s);}});return l;
  }};
ASK.hpoach=ASK_HP;
/* 每個月看看有沒有人來挖角：全公司最快 120 天一次 */
function hpMonth(k,role,sk,p){if(realRamp()<1||G.day-(G.biz.hpD||-99)<120||!chance(p))return;var l=staffOf(role).filter(function(s){return s.skill>=sk&&present(s)&&!s.site;});if(l.length)headhunt(k,pick(l));}
