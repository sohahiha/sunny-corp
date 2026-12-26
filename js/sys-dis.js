"use strict";
/* ================= 天災：規則 =================
   G.dis：md 0 關閉 1 很少 2 常常、last 上次哪一天、cur 正在發生的 {id,st 1 預警 2 當天 3 復原,d 哪一天發生,hit 受影響幾種行業,sc {p,m,c} 選了幾次,i 第幾題,cut 損失比例,till 復原到哪天,rec 1 慢慢修 2 趕工}、
   prep 準備好的東西、hist 發生過的 [{id,y,hit,p}]。
   損失最多是三個月的利潤，也不會超過手上現金的三成五，所以不會因為天災倒閉。 */
var DISK={p:{fx:{mor:2.5},loss:.03,ang:-7},m:{fx:{mor:-2,soc:-1},loss:-.09,ang:5},c:{fx:{trust:1.5,like:1},loss:.01,ang:-2}};
function disHit(id){return DIS[id].hit.filter(disLine);}
function disGood(id){return DIS[id].good.filter(disLine);}
function disLine(b){return b===G.co||(b==="soft"?liveProducts().length>0:!!bizL(b));}
function disMonth(){
  var D=G.dis;if(G.month&&D.prep.ins)addMoney(-Math.round(avgRevenue3()*.004),"event");
  if(!D.md||D.cur||G.day<336||G.day-D.last<(D.md===2?140:336)||G.gev||modeOf().nodis)return;
  if(!chance(D.md===2?.09:.02))return;var l=DIS_KEYS.filter(function(k){return DIS[k].mo.indexOf(G.month)>=0;});
  disStart(wpick(l,function(k){return D.hist.some(function(h){return h.id===k;})?.4:1.2;}));
}
function disStart(id){
  var X=DIS[id],D=G.dis;if(!X||D.cur)return "";D.last=G.day;D.cur={id:id,st:1,d:G.day+(X.warn||1),hit:disHit(id).length,sc:{p:0,m:0,c:0},i:0,cut:0,till:0,rec:0};D.seen[id]=G.year;kitStat("dis");
  if(!D.cur.hit){kitAsk("disnews",{id:id},{days:10});D.hist.push({id:id,y:G.year,hit:0,p:0});D.cur=null;return "news";}
  if(X.warn)kitAsk("diswarn",{id:id},{pri:1,days:X.warn});return "";
}
KIT.disnews=function(a){
  var X=DIS[a.d.id];if(!X)return null;return {kick:"新聞",title:X.n,text:X.x+"\n你們公司沒有受到影響，可是電視上有很多熟悉的地方。",ic:"warn",tone:"#e6e9ef",snd:"dis_wind",
    choices:[{t:"捐一筆錢",fx:{u:-2,soc:5,like:2},say:"收據寄來了，上面寫著：「謝謝，收到了。」下面有很多人的簽名。"},{t:"讓想去幫忙的人去，薪水照算",fx:{fat:3,soc:6,mor:3},say:"去了十一個人，回來的時候都曬黑了。他們說明年還想去。",fn:function(){kitAnger("hood",-6);kitStat("disHelp");return "";}},{t:"這次先不用",say:"你把電視關掉，過了一會兒又打開。"}]};
};
KIT.diswarn=function(a){
  var C=G.dis.cur,X=DIS[a.d.id];if(!C||C.id!==a.d.id||C.st!==1)return null;return {kick:"預警・還有 "+Math.max(1,C.d-G.day)+" 天",title:X.n+"要來了",text:X.w+"\n受影響的有："+disHit(a.d.id).map(function(b){return b==="soft"?"軟體設計":BIZ[b].name;}).join("、")+"。",ic:"warn",tone:"#fdeedd",snd:"dis_warn",
    choices:[{t:"停工，讓大家先回家準備",sub:"少賺幾天，員工和鄰居會記得",fx:{u:-1.5,mor:3,stk:-.01},say:"有人把陽台的花盆搬進來，有人去接爸媽。辦公室的燈，下午四點就關了。",fn:function(){C.cut+=.18;kitAnger("staff",-15);kitAnger("hood",-8);kitStat("disHome");return "損失 −18%";}},
      {t:"先搬貨，把窗戶貼好",sub:"花一點錢，損失比較少",fx:{u:-1},say:"膠帶貼成米字形。有人貼成了自己名字的筆畫。",fn:function(){C.cut+=.24;return "損失 −24%";}},{t:"一個一個通知客戶",sub:"信用會變好",fx:{trust:3},say:"大部分的客戶說：「我也正要打給你。」",fn:function(){C.cut+=.08;return "損失 −8%";}},{t:"照常上班",sub:"多賺幾天",fx:{u:1.5,mor:-2},say:"窗外的天空變成很奇怪的顏色。大家一直看外面。",fn:function(){kitAnger("staff",8);return "";}}]};
};
KIT.disday=function(a){
  var C=G.dis.cur,X=C&&DIS[C.id];if(!C||C.st!==2||C.i>=3||a.d.i!==C.i)return null;var q=X.q[C.i],l=q[2].map(function(c){
    var K=DISK[c[1]],free=c[1]==="p"&&G.dis.prep.drill;return {t:c[0],sub:{p:"先顧人。士氣 +"+(free?"，而且大家演練過，很快就好":"，會多花一點錢"),m:"先顧錢。損失比較少，士氣 −",c:"先顧信用。信任和好感 +"}[c[1]],fn:function(){
      C.sc[c[1]]++;C.i++;kitFx(K.fx);C.cut-=free?0:K.loss;kitAnger("staff",K.ang);if(c[1]==="p"&&C.i===3)kitAnger("hood",-6);if(C.i<3)kitAsk("disday",{i:C.i},{pri:1,now:1});else kitAsk("disrec",null,{pri:1,now:1});
      kitTell({kick:X.n,title:q[0],text:c[2],note:kitHint(K.fx),ic:"heart",tone:"#fdeedd",snd:"click"},true);return "";}};});
  if(C.id==="power"&&C.i===1&&G.xm&&G.xm.candle>0)l.unshift({t:"點上聖誕節留下來的蠟燭",sub:"不用電。整層樓都看得到",fn:function(){G.xm.candle=0;C.sc.p++;C.i++;C.cut+=.1;mor(6);kitStat("candle");kitAsk("disday",{i:C.i},{pri:1,now:1});kitTell({kick:X.n,title:"蠟燭",text:"那根蠟燭放在抽屜裡，原本沒有人知道什麼時候會用到。\n大家圍著它坐。有人說，好像又是十二月。",note:"士氣 +6・電池省下來給伺服器用，損失 −10%",good:1,ic:"heart",tone:"#fcf1d8",snd:"xm_choir"},true);return "";}});
  return {kick:X.n+"・"+(C.i+1)+"／3",title:q[0],text:(C.i===0?X.x+"\n\n":"")+q[1],ic:"warn",tone:"#fbe0dc",snd:C.i===0?(X.fx==="shake"?"dis_quake":"dis_wind"):"paper",choices:l};
};
/* 損失：平均月收入的一個比例，用準備和決定打折，最後再壓在上限以內 */
function disLoss(){
  var C=G.dis.cur,P=G.dis.prep,b=avgRevenue3()*(.35+.17*Math.min(4,C.hit)),m=clamp(1-C.cut,.35,1.3),cap=Math.max(profitAvg()*3,avgRevenue3()*.25);
  if(P.power&&(C.id==="power"||C.id==="typhoon"))m*=.6;if(P.store&&["flood","snow","slide","smoke"].indexOf(C.id)>=0)m*=.65;if(polV("sup")<0)m*=1.2;if(polV("sup")>0)m*=.85;
  return Math.max(0,Math.round(Math.min(b*m,cap,Math.max(0,G.money)*.35)/100)*100);
}
KIT.disrec=function(){
  var C=G.dis.cur;if(!C||C.st!==2||C.i<3)return null;var X=DIS[C.id],L=disLoss(),ins=G.dis.prep.ins?Math.round(L*.6):0,fast=Math.round(L*.35),wk=G.dis.prep.pact?.5:1;
  function go(k){return function(){addMoney(-L-(k===2?fast:0),"event");if(ins)addMoney(ins,"invest");C.st=3;C.rec=k;C.lose=L;C.till=G.day+Math.round((k===2?14:49)*wk);memoClear();return (ins?"保險賠了 "+fmtMoney(ins)+"・":"")+"大約 "+Math.ceil((C.till-G.day)/7)+" 週後復原";};}
  return {kick:X.n,title:"要怎麼復原？",text:"算了一下，損失大約 "+fmtMoney(L)+"。"+(ins?"保險會賠 "+fmtMoney(ins)+"。":"")+"\n房間和家具都還在，只是有些地方暫時不能用。",note:"復原的時候，產出 −12%",ic:"hammer",tone:"#fdeedd",snd:"build",
    choices:[{t:"慢慢修",sub:"大約 "+Math.round(7*wk)+" 週，不用多花錢",say:"每個星期五，大家一起修一個地方。修到後來，比原本還好看。",fn:go(1)},{t:"趕工",sub:"大約 "+Math.max(1,Math.round(2*wk))+" 週，多花 "+fmtMoney(fast),say:"工人和同事一起搬。有人搬到一半，發現自己以前弄丟的雨傘。",fn:go(2)}]};
};
KIT.disend=function(a){
  var X=DIS[a.d.id];if(!X)return null;var p=a.d.p;return {kick:X.n+"・之後",title:"都修好了",text:(p>=2?"客戶、鄰居和離職的同事都來了。大家站在門口拍了一張照片，有人的眼睛是閉著的。":"門口的牌子重新掛上去了。比以前歪了一點，沒有人想調整。")+"\n後來新來的人問起，大家都會說：「我是"+X.n+"那年來的。」",ic:"heart",tone:"#e6f3e2",snd:"pr_deal",good:1,
    choices:[{t:"把照片掛起來",fx:p>=2?{soc:6,trust:4,like:3,mor:4}:{mor:2},say:p>=2?"照片掛在大廳。那個月，來應徵的人裡面，有三位說是因為那張照片。":"照片掛在茶水間，旁邊是咖啡機。",fn:function(){return memGive(a.d.id==="flood"||a.d.id==="typhoon"?"d_line":"d_photo");}}]};
};
function disDay(){
  var D=G.dis,C=D.cur;if(!C)return;var X=DIS[C.id];if(!X){D.cur=null;return;}
  if(C.st===1&&G.day>=C.d){C.st=2;C.i=0;kitDrop("diswarn");kitAsk("disday",{i:0},{pri:1});if(X.fx==="storm"||X.fx==="flood")G.wx="storm";if(X.fx==="snow")G.wx="cold";memoClear();newsPush(X.n+"，"+(C.hit?"很多公司暫停營業":"各地都有災情"));
    if(G.riv)G.riv.l.filter(function(r){return X.hit.indexOf(r.b)>=0;}).slice(0,8).forEach(function(r){r.val*=rand(.8,.95);});
    var h=G.riv&&G.riv.l.filter(function(r){return X.hit.indexOf(r.b)>=0&&rivNear(r);})[0];if(h&&!kitHas("rvhelp"))kitAsk("rvhelp",{n:h.name},{days:20});}
  if(C.st===2&&C.i<3&&!kitHas("disday"))kitAsk("disday",{i:C.i},{pri:1});if(C.st===2&&C.i>=3&&!kitHas("disrec"))kitAsk("disrec",null,{pri:1});
  if(C.st===2&&G.day-C.d>10){C.i=3;C.st=3;C.rec=1;C.till=G.day+49;addMoney(-disLoss(),"event");kitDrop("disday");kitDrop("disrec");}
  if(C.st===3&&G.day>=C.till){D.hist.push({id:C.id,y:G.year,hit:C.hit,p:C.sc.p});kitAsk("disend",{id:C.id,p:C.sc.p},{});if(C.sc.p>=2)G.stats.disP=(G.stats.disP||0)+1;D.cur=null;memoClear();chron(X.n+"之後，公司重新站起來","crisis");}
}
/* 當天和復原的時候產出下降；反過來忙起來的行業，那段時間收入變好 */
KOUT.push(function(){var C=G.dis&&G.dis.cur;return !C||C.st<2?1:C.st===2?.7:.88;});
KDAWN.push(function(){if(G.dis)disDay();});
KMONTH.push(function(inc){if(!G.dis)return;var C=G.dis.cur;if(C&&C.st>=2){var g=disGood(C.id).length;if(g){var v=Math.round(inc*.04*g);addMoney(v,"fest");HOOK.log(DIS[C.id].n+"的時候，"+DIS[C.id].good.filter(disLine).map(function(b){return b==="soft"?"軟體設計":BIZ[b].name;}).join("、")+"接到很多求助，多了 "+fmtMoney(v),"good");}}disMonth();});
function disPrepCost(k){return Math.round(DPREP[k].cap*capU()/100)*100;}
function disPrep(k){
  var P=G.dis.prep,Q=DPREP[k];if(!Q)return "";if(k==="ins"){P.ins=P.ins?0:1;return "";}if(P[k])return "已經準備好了";if(G.stage<1)return STAGES[1].name+"以後才需要";var c=disPrepCost(k);if(G.money<c)return "資金不足，需要 "+fmtMoney(c);addMoney(-c,"event");P[k]=G.day;if(k==="drill")mor(1);kitStat("prep");return "";
}
kitAch([["di_home","四點就關燈","天災來之前，讓大家先回家",function(){return (G.stats.disHome||0)>=1;}],["di_people","先去接人","一次天災裡，至少兩次先顧到人",function(){return (G.stats.disP||0)>=1;}],["di_candle","好像又是十二月","停電的時候，點上聖誕節的蠟燭",function(){return (G.stats.candle||0)>=1;}],["di_prep","都準備好了","五種準備都做好",function(){return !!G.dis&&DPREP_KEYS.every(function(k){return G.dis.prep[k];});}]]);
kitState("dis",function(){return {md:1,last:0,cur:null,prep:{},hist:[],seen:{}};},function(S){
  S.md=numOr(S.md,1,0,2);S.last=numOr(S.last,0);if(!isObj(S.prep))S.prep={};if(!isObj(S.seen))S.seen={};if(!Array.isArray(S.hist))S.hist=[];S.hist=S.hist.filter(function(h){return isObj(h)&&DIS[h.id];});
  var C=S.cur;if(C&&(!isObj(C)||!DIS[C.id]||!isObj(C.sc)))S.cur=null;else if(C){C.st=numOr(C.st,1,1,3);C.i=numOr(C.i,0,0,3);C.cut=numOr(C.cut,0,-1,1);C.d=numOr(C.d,0);C.till=numOr(C.till,0);C.hit=numOr(C.hit,1,0,9);}
});
