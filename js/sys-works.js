"use strict";
/* ================= 建造工程 =================
   工程案多一個 p.site：ph 工序清單、cur 現在做哪一道、crew 工班、mat 材料。
   每天收工時把當天做完的施工點數記到目前的工序，再決定明天做哪一道。天氣只影響室外的工序。 */
function trustAdd(n,v){var c=clientBy(n);if(c)c.trust=clamp(c.trust+v,0,100);}
function siteCapN(L){return 1+L.lv+(L.eq.truck?1:0);}
function siteOf(id){return G.projects.filter(function(p){return p.id===+id&&p.site;})[0]||null;}
/* 這道工序現在的速度 */
function phMult(p,ph,wx){
  var L=bizL("build"),W=WPH[ph.k],m=wx==="sun"||wx==="cloud"?1:W[wx]==null?1:W[wx];
  m*=WCREW[p.site.crew].m*(L.eq.crane?1.1:1)*(L.spec==="mass"?1.25:1);if(L.eq.digger&&ph.k==="base")m*=1.4;return m;
}
function phOpen(p,i){var a=p.site.ph;if(a[i].d>=a[i].n-1e-6)return false;for(var j=0;j<i;j++)if((a[j].k==="demo"||a[j].k==="base")&&a[j].d<a[j].n-1e-6)return false;return true;}
function phNext(p,smart,wx){
  var a=p.site.ph,l=[];a.forEach(function(x,i){if(phOpen(p,i))l.push(i);});if(!l.length)return -1;
  if(smart)l.sort(function(x,y){return phMult(p,a[y],wx)-phMult(p,a[x],wx)||x-y;});return l[0];
}
function matCost(p,i){var L=bizL("build"),s=G.biz.steel||1,f=p.site.quote===2?1:p.site.quote===1?s:1+(s-1)*.5;return Math.round(p.pay*(WMAT[i].c*(roomLvSum("warehouse")>=1?.95:1)*(i===2&&L.spec==="craft"?.85:1)*f+.05)/10)*10;}
BZ.build={
  init:function(L){L.safe=60;L.eq={};L.war=[];L.dev=[];L.rent=0;L.quote=0;L.ok=0;L.built=0;L.calm=0;},
  fix:function(L){if(!L.eq||typeof L.eq!=="object")L.eq={};L.dev=L.dev.filter(function(d){return d&&WDEV[d.k];});},
  busy:function(L){return L.dev.some(function(d){return d.st==="build";})?"自己的建案還沒蓋完":"";},
  goal:function(L){return L.ok>=3;},
  duty:function(L){var n=0;L.dev.forEach(function(d){if(d.st==="build")n+=WDEV[d.k].days*.4*bizScale()/3;});return n?{con:n}:{};},
  start:function(p,L){
    var t=TPL[p.tpl],s=sum(Object.keys(t.ph),function(k){return t.ph[k];});
    p.site={ph:Object.keys(t.ph).map(function(k){return {k:k,n:p.need.con*t.ph[k]/s,d:0};}),cur:0,crew:0,mat:-1,quote:L.quote,seen:0,rainD:0,ext:-1,eq:0};
    p.pay=Math.round(p.pay*WQUOTE[L.quote].m/100)*100;bizAsk("build","wmat",p.id,2);
  },
  mult:function(p,t){if(t!=="con"||!p.site)return 1;var x=p.site.ph[p.site.cur];return x?phMult(p,x,G.wx):1;},
  day:function(L,wk){
    var next=G.biz.fc[0]||G.wx,run=0;
    bizProj("build").forEach(function(p){
      var S=p.site;if(!S)return;var add=(p.prog.con||0)-S.seen,x=S.ph[S.cur];S.seen=p.prog.con||0;
      if(wk&&x&&phMult(p,x,G.wx)<=0){S.rainD++;}
      if(add>0){run++;var c=WCREW[S.crew];if(c.c)bizPay("build",add*18*c.c);if(wk)L.safe=clamp(L.safe+(c.s<0?c.s:L.safe<60?c.s:0)/Math.max(1,bizProj("build").length),0,100);}
      while(add>1e-9&&S.cur>=0){x=S.ph[S.cur];var g=Math.min(add,x.n-x.d);x.d+=g;add-=g;if(x.d>=x.n-1e-6){if(x.k==="demo")workMore(p);var q=phNext(p,!!leadOf("build"),next);if(q<0)break;S.cur=q;}}
      if(leadOf("build")){var z=phNext(p,true,next);if(z>=0)S.cur=z;S.crew=L.sty==="rush"&&!TPL[p.tpl].norush?1:0;}
      if(S.quote===0&&!p.got&&p.term==="std"&&(p.prog.con||0)>=p.need.con*.5){p.got=Math.round(p.pay*.4/10)*10;addMoney(p.got,"contract");HOOK.log("「"+p.client+"」分期付款，先收 "+fmtMoney(p.got),"good");}
    });
    if(run&&wk){L.calm++;if(chance((.0004+Math.max(0,50-L.safe)*.0002*(L.sty==="rush"&&leadOf("build")?2:1))*run)){L.calm=0;L.safe=clamp(L.safe+15,0,100);bizProj("build").forEach(function(p){if(p.site)p.stop=irand(5,9);});var s=pick(staffOf("wrk"));if(s)s.sick=Math.max(s.sick,14);mor(-4);bizAsk("build","wacc",s?s.name:"外包師傅",3);}}
    L.dev.forEach(function(d){if(d.st==="build")devDay(L,d,wk);});
  },
  pre:function(p,L){
    var S=p.site,t=TPL[p.tpl];if(!S)return;if(S.mat<0)matBuy(p,1);
    addQ(p,WMAT[S.mat].q+(L.spec==="craft"?8:0)-(S.ext>=0?4:0)-(S.crew===2?3:S.crew===1?1.5:0));
    if(L.spec==="mass"&&projQuality(p)>80)p.qs=80*p.qn;
    if(t.fix&&p.left<0)p.pay=Math.round(p.pay*.3);if(p.tpl==="shopfit"&&p.left>=p.days*.25)p.pay=Math.round(p.pay*1.05);if(p.tpl==="smart"&&combo("build","aico"))p.pay=Math.round(p.pay*1.2);
  },
  fin:function(p,L,q,pay){
    L.built++;if(p.left>=0){L.ok++;if(p.site&&p.site.rainD>=6)G.stats.rainOk=1;}
    L.war.push({n:p.name,c:p.client,v:pay,r:WMAT[p.site?Math.max(0,p.site.mat):1].w,u:G.day+336});if(L.war.length>40)L.war.shift();
    if(p.tpl==="showflat"&&q>=p.minQ+10)addOffer(G.stage>=2?2:1);
    if(chance(.4))bizAsk("build","wchk",{c:p.client,v:pay},3);
  },
  month:function(L){
    G.biz.steel=clamp((G.biz.steel||1)+rand(-.08,.08)+(1-(G.biz.steel||1))*.2,.85,1.3);
    L.war=L.war.filter(function(w){return w.u>G.day;});L.war.slice().some(function(w){if(!chance(w.r/12))return false;L.war.splice(L.war.indexOf(w),1);bizAsk("build","wwar",w,3);return true;});
    L.dev.forEach(function(d){if(d.st==="sell")devSell(L,d);});if(L.rent)bizInc("build",L.rent,true);
  }
};
function matBuy(p,i){var c=matCost(p,i);p.site.mat=i;addMoney(-c,"contract");return "買了"+WMAT[i].name+"材料 "+fmtMoney(c);}
function workMore(p){if(!TPL[p.tpl].more||p.site.eq||!chance(TPL[p.tpl].more))return;p.site.eq=1;var last=p.site.ph[p.site.ph.length-1],n=p.need.con*.18;p.need.con+=n;last.n+=n;p.days+=3;p.left+=3;bizAsk("build","wmore",p.id,3);}
function byWork(a){return siteOf(a.ref);}
ASK.wmat={safe:1,rush:2,title:"備料：要用哪一種材料？",text:function(a){var p=byWork(a);return p?"「"+p.client+"」的"+p.name+"要開工了。現在材料行情是平常的 "+Math.round((G.biz.steel||1)*100)+"%。":"這個工程已經結束了。";},
  ch:function(a){var p=byWork(a);if(!p||p.site.mat>=0)return [{t:"好",fn:function(){return "";}}];return [1,2,0].map(function(i){var M=WMAT[i];return {t:M.name+"　"+fmtMoney(matCost(p,i)),sub:"品質 "+(M.q>0?"+":"")+M.q+"，保固期出問題的機率 "+Math.round(M.w*100)+"%",fn:function(){return matBuy(p,i);}};});}};
ASK.wmore={title:"拆開牆才發現，裡面都爛了",text:function(a){var p=byWork(a);return "「"+(p?p.client:"客戶")+"」的老屋比想像中糟，多出不少工作，期限也延了 3 天。";},
  ch:function(a){var p=byWork(a);return [{t:"說明清楚，請客戶加錢",sub:"六成機率答應，多收 12%",fn:function(){if(!p)return "";if(chance(.6)){p.pay=Math.round(p.pay*1.12/10)*10;return "客戶理解，報酬 +12%";}trustAdd(p.client,-3);return "客戶不太高興，沒有加錢";}},{t:"自己吸收",sub:"客戶信任 +5",fn:function(){if(p)trustAdd(p.client,5);return "客戶很感動";}}];}};
ASK.wacc={rush:1,title:"工地出了意外",text:function(a){return a.ref+" 受傷了，幸好沒有大礙，需要休養兩週。所有工地先停工檢查。";},ch:function(){var c=bizUnit()*2;return [{t:"付醫療費，大家一起去探望",sub:fmtMoney(c)+"，士氣 +5",fn:function(){bizPay("build",c);mor(5);return "他說：「你們帶的水果也太多了」";}},{t:"照規定處理",sub:fmtMoney(c*.5),fn:function(){bizPay("build",c*.5);G.rep=clamp(G.rep-1,0,100);return "照流程處理完了";}}];}};
ASK.wchk={rush:2,title:"驗收：客戶挑出幾個小毛病",text:function(a){return "「"+a.ref.c+"」說牆角有一點不平，插座也歪了一點點。";},ch:function(a){var v=a.ref.v;return [{t:"免費修好",sub:"花 "+fmtMoney(v*.03)+"，信任 +5",fn:function(){bizPay("build",v*.03);trustAdd(a.ref.c,5);return "修好了，客戶很滿意";}},{t:"收一點工本費",sub:"",fn:function(){return "雙方都能接受";}},{t:"拿合約出來講",sub:"多收 "+fmtMoney(v*.02)+"，信任 −6",fn:function(){bizInc("build",v*.02,true);trustAdd(a.ref.c,-6);return "客戶默默記下來了";}}];}};
ASK.wwar={rush:1,title:"保固：客戶打電話來",text:function(a){return "「"+a.ref.c+"」的"+a.ref.n+"出了問題，還在一年保固內。";},ch:function(a){var v=a.ref.v;return [{t:"馬上派人去修",sub:"花 "+fmtMoney(v*.06)+"，信任 +6",fn:function(){bizPay("build",v*.06);trustAdd(a.ref.c,6);return "當天就修好，他跟鄰居誇了好幾次";}},{t:"說最近很忙","sub":"名聲 −2.5，信任 −10",fn:function(){G.rep=clamp(G.rep-2.5,0,100);trustAdd(a.ref.c,-10);return "他上網寫了一篇長文";}}];}};

/* ---------- 玩家可以做的事 ---------- */
function workPhase(id,i){var p=siteOf(id);if(!p||!p.site.ph[i])return "";if(!phOpen(p,i))return "要先把拆除或地基做完";p.site.cur=i;return "";}
function workCrew(id,c){var p=siteOf(id);if(!p||!WCREW[c])return "";if(c&&TPL[p.tpl].norush)return "古蹟不能趕工";p.site.crew=c;return "";}
function extCost(){return Math.round(60*bizScale()*14/10)*10;}
function workExt(id){
  var p=siteOf(id),x;if(!p)return "";if(p.stop>0)return "停工中";x=p.site.ph[p.site.cur];if(!x)return "";if(p.site.ext===G.day)return "今天已經找過了，明天再說";if(phMult(p,x,G.wx)<=0)return "這種天氣，外面的工班也不能做";
  var c=extCost();if(G.money<c)return "資金不足";bizPay("build",c);p.site.ext=G.day;var g=Math.min(60*bizScale(),needLeft(p,"con"));p.prog.con=(p.prog.con||0)+g;if(!p.qn){p.qn=1;p.qs=45;}p.qs+=45*g;p.qn+=g;return "";
}
function workSafe(){var L=bizL("build"),c=Math.round(1500*bizScale());if(L.safe>=95)return "已經很安全了";if(G.money<c)return "資金不足";bizPay("build",c);L.safe=clamp(L.safe+10,0,100);return "";}
function workQuote(q){if(WQUOTE[q])bizL("build").quote=q;return "";}
function workEq(k){var L=bizL("build"),E=WEQ[k];if(!E||L.eq[k])return "";if(L.lv<E.lv)return "事業 "+E.lv+" 級才買得到";if(G.money<E.cost)return "資金不足";bizPay("build",E.cost);L.eq[k]=G.day+1;HOOK.log("買了"+E.name,"good");return "";}
var _wkBlock=offerBlock;offerBlock=function(o,b){if(o.biz==="build"&&bizL("build")&&bizProj("build").length>=siteCapN(bizL("build")))return "工地太多，顧不過來（最多 "+siteCapN(bizL("build"))+" 個）";return _wkBlock(o,b);};

/* ---------- 自己蓋房子來賣（4 級） ---------- */
function devMul(){return WECO[G.econ.k]||1;}
function devBlock(k){var L=bizL("build"),D=WDEV[k];if(!L||!D)return "";if(L.lv<4)return "事業 4 級才能自己蓋來賣";if(L.dev.filter(function(d){return d.st==="build";}).length>=L.lv-2)return "先蓋完手上的";return G.money<D.cost*.4?"要先準備四成的錢 "+fmtMoney(D.cost*.4):"";}
function devStart(k,pre){
  var e=devBlock(k);if(e)return e;var L=bizL("build"),D=WDEV[k],P=D.safe?{p:1,cut:0}:WPRE[pre]||WPRE[1];
  bizPay("build",D.cost*.4);var d={k:k,st:"build",f:0,pre:P.p,cut:P.cut,sold:P.p,name:pick(CLIENT_A)+D.name,day:G.day};L.dev.push(d);
  if(!D.safe)bizInc("build",D.inc*P.p*(1-P.cut)*.4,true);HOOK.log("自己的建案「"+d.name+"」動工了","good");chron("動工興建「"+d.name+"」","stage");return "";
}
function devDay(L,d,wk){
  if(!wk)return;var D=WDEV[d.k],w=G.wx==="storm"?0:G.wx==="rain"?.6:1,f=(G.biz.need.con?clamp((G.biz.got.con||0)/G.biz.need.con,0,1):1)*w*(L.eq.crane?1.18:1)*(L.spec==="mass"?1.25:1)/(D.days*5/7);
  f=Math.min(f,1-d.f);d.f+=f;bizPay("build",D.cost*.6*f);if(d.f<1-1e-9)return;
  d.st="sell";L.built++;bizXp("build",D.cost/20000);HOOK.log("「"+d.name+"」蓋好了！","good");HOOK.sfx("fanfare");chron("「"+d.name+"」落成","stage");
  if(D.safe){bizInc("build",D.inc,true);G.bdim.soc=clamp(G.bdim.soc+8,0,100);d.sold=1;G.stats.devDone=1;}else bizInc("build",D.inc*d.pre*(1-d.cut)*.6,true);
  L.dev=L.dev.filter(function(x){return x.sold<1;});
}
function devSell(L,d){
  var D=WDEV[d.k],e=devMul();if(D.big)e=1+(e-1)*2;var x=Math.min(1-d.sold,.32*e);if(x<=0)return;d.sold+=x;bizInc("build",D.inc*x*e,true);
  if(d.sold>=1-1e-6){G.stats.devDone=1;L.dev=L.dev.filter(function(y){return y!==d;});HOOK.log("「"+d.name+"」全部賣完了！","good");if(d.k==="park"&&G.clients.length)G.clients.forEach(function(c){c.trust=clamp(c.trust+2,0,100);});}
}
function devRent(i){var L=bizL("build"),d=L.dev[i];if(!d||d.st!=="sell")return "";L.rent+=Math.round(WDEV[d.k].cost*(1-d.sold)*.008);L.dev.splice(i,1);HOOK.log("「"+d.name+"」剩下的改成出租","");return "";}
