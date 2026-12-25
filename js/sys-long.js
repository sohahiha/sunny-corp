"use strict";
/* ================= 上市之後的十年：規則 =================
   G.lng：th 今年的主題 {id,y,b 開始時的數字}、dn 做到的主題 {id:年}、chs 這一局會遇到的四個篇章、ci 走到第幾個、ch 進行中的篇章 {id,st 0 開頭 1 轉折 2 結果,k 選了哪一個,d 下一次的日子}、
   chd 走完的篇章 {id:選擇}、late 看過的後期事件、dy 王朝等級、q 今年離職人數、rest 休息年的加成到哪天。 */
function yDone(k){return !!(G&&G.lng&&G.lng.dn[k]);}
function yCount(){return {c:countryCount(),m:ROLE_KEYS.filter(function(r){return mgrOf(r);}).length,p:G.stats.prot||0,a:G.stats.maN||0,s:G.stats.smallC||0,d:G.day,env:polV("env")>0?1:0};}
/* 目前做到多少：[現在, 目標, 說法] */
function yProg(){
  var T=G.lng.th;if(!T)return null;var b=T.b,l=liveProducts().concat([]).filter(function(p){return p.launched>=b.d;});
  switch(T.id){
    case "debt":return [G.loan>0?0:1,1,"貸款還有 "+fmtMoney(G.loan)];case "abroad":return [countryCount()-b.c,3,"新的市場"];case "best":return [l.some(function(p){return p.score>=9;})&&!l.some(function(p){return p.score<7;})?1:0,1,"今年推出 "+l.length+" 個，最高 "+(l.length?Math.max.apply(null,l.map(function(p){return p.score;})).toFixed(1):"—")];
    case "keep":return [G.lng.q<=3?1:0,1,"今年離職 "+G.lng.q+" 人"];case "calm":return [(G.stats.prot||0)===b.p?1:0,1,"上街 "+((G.stats.prot||0)-b.p)+" 次"];case "buy":return [G.integ>10?Math.min(1,(G.stats.maN||0)-b.a):(G.stats.maN||0)-b.a,2,"整合壓力 "+Math.round(G.integ)];
    case "street":return [(G.stats.smallC||0)-b.s,60,"小案子"];case "green":return [T.ok!==0&&polV("env")>0?1:0,1,polV("env")>0?"維持在最好":"現在不是最好"];case "hand":return [yCount().m-b.m,3,"新的主管"];
    case "second":var f=G.lastReport&&G.lastReport.fin||{};return [(f.biz||0)>(f.product||0)+(f.contract||0)?1:0,1,"事業線 "+fmtMoney(f.biz||0)+"，其他 "+fmtMoney((f.product||0)+(f.contract||0))];
    case "retail":return [isPub()&&G.ipo.h&&G.ipo.h.retail.w>=.4?1:0,1,"散戶 "+(isPub()&&G.ipo.h?pct(G.ipo.h.retail.w):"—")];default:return [yFat()<25?1:0,1,"平均疲勞 "+Math.round(yFat())];}
}
function yFat(){return G.staff.length?sum(G.staff,function(s){return s.fat;})/G.staff.length:0;}
function yOk(k){return {debt:G.loan>0,abroad:G.stage>=5||countryCount()>0,buy:G.stage>=4,second:bizKeys().length>0,retail:isPub(),best:liveProducts().length>0,green:polV("env")<=0}[k]!==false;}
KIT.ytheme=function(a){
  if(G.lng.th&&G.lng.th.y===G.year)return null;var l=a.d.l.filter(function(k){return YTH[k];});return {kick:"第 "+G.year+" 年",title:"今年想要怎麼過？",text:"年初的會議，桌上有三張紙，每一張寫著一個方向。選一張，另外兩張收進抽屜。",ic:"flag",tone:"#fcf1d8",snd:"stk_bell",
    choices:l.map(function(k){var Y=YTH[k];return {t:Y.n,sub:Y.g+"。做到之後："+Y.r,say:Y.x,fn:function(){G.lng.th={id:k,y:G.year,b:yCount()};G.lng.q=0;return "在「目標」可以看到進度";}};})};
};
function yEnd(){
  var L=G.lng,T=L.th;if(!T)return;var Y=YTH[T.id],p=yProg(),ok=p&&p[0]>=p[1];L.th=null;
  if(ok){L.dn[T.id]=G.year;kitStat("ythOk");if(T.id==="calm")G.bdim.trust=clamp(G.bdim.trust+5,0,100);if(T.id==="rest")L.rest=G.day+337;mor(4);memoClear();}
  kitTell({kick:"第 "+G.year+" 年結束了",title:Y.n+(ok?"：做到了":"：差了一點"),text:ok?"年底的最後一天，有人把那張紙從牆上拿下來，在背面簽了名，傳給下一個人。":"那張紙還貼在牆上。有人在旁邊寫了一行小字：「明年再說。」",note:ok?Y.r+"・士氣 +4":"沒有損失。這個主題以後還會再出現",good:ok?1:undefined,ic:"flag",tone:ok?"#e6f3e2":"#fcf1d8",snd:ok?"victory":"click"});
}
/* 主題的獎勵 */
var _lLoan=loanRate;loanRate=function(){return _lLoan()*(yDone("debt")?.9:1);};
var _lQuit2=quitMult;quitMult=function(s){return _lQuit2(s)*(yDone("keep")?.9:1);};
var _lLine=lineCap;lineCap=function(){return _lLine()+(yDone("second")?1:0);};
var _lUpk=upkeepMonthly;upkeepMonthly=function(){return Math.round(_lUpk()*(yDone("green")?.95:1)*(dynOn(5)?1.1:1));};
var _lLaunch=launchProduct;launchProduct=function(p){var r=_lLaunch(p),q=yDone("best")?G.products.filter(function(x){return x.id===p.id;})[0]:null;if(q)q.score=Math.min(10,Math.round((q.score+.1)*10)/10);return r;};
var _lPaid=contractPaid;contractPaid=function(p,pay,q,late){return _lPaid(p,p.size<=1&&yDone("street")?Math.round(pay*1.1/10)*10:pay,q,late);};
var _lFin=finishContract;finishContract=function(p){if(p.size<=1)G.stats.smallC=(G.stats.smallC||0)+1;return _lFin(p);};
var _lAcq=acquireCo;acquireCo=function(id,sub){var e=_lAcq(id,sub);if(!e)kitStat("maN");return e;};
var _lLeave=leaveCompany;leaveCompany=function(s,why){if(G.lng)G.lng.q++;return _lLeave(s,why);};
var _lRaid=raidStart;raidStart=function(by){var e=_lRaid(by);if(G.ipo.raid&&yDone("retail"))G.ipo.raid.ex+=.05;return e;};
KOUT.push(function(){var L=G.lng;if(!L)return 1;return (yDone("hand")?1.015:1)*(L.rest>G.day?1.12:1)*(1+chMod("out"))*(dynOn(10)?.95:1);});

/* ---------- 大時代篇章：開頭 → 轉折 → 結果，大約兩年 ---------- */
function chMod(f){var C=G.lng&&G.lng.ch,X=C&&CHAP[C.id];return X&&C.k>=0&&X.a[2][C.k][2][f]||0;}
KIT.chapA=function(a){var X=CHAP[a.d.id],C=G.lng.ch;if(!X||!C||C.st!==0)return null;return {kick:"大時代・"+X.n,title:X.a[0],text:X.a[1],note:"這件事會影響所有的公司，大約兩年",ic:"globe",tone:"#e4eef7",snd:"era_open",
  choices:X.a[2].map(function(c,i){var m=c[2],t=[];if(m.inc)t.push("這兩年收入 "+(m.inc>0?"+":"−")+pct1n(m.inc));if(m.out)t.push("產出 "+(m.out>0?"+":"−")+pct1n(m.out));if(m.wage)t.push("薪資 +"+pct1n(m.wage));return {t:c[0],sub:[kitHint(c[1])].concat(t).filter(Boolean).join("、"),fx:c[1],say:c[3],fn:function(){C.k=i;C.st=1;C.d=G.day+irand(200,280);memoClear();return t.join("・");}};})};};
function pct1n(v){return (Math.abs(v)*100).toFixed(1).replace(/\.0$/,"")+"%";}
KIT.chapB=function(a){var X=CHAP[a.d.id],C=G.lng.ch;if(!X||!C||C.st!==1)return null;return {kick:"大時代・"+X.n,title:X.b[0],text:X.b[1],ic:"globe",tone:"#e4eef7",snd:"era_open",choices:X.b[2].map(function(c){return {t:c[0],fx:c[1],say:c[2],fn:function(){C.st=2;C.d=G.day+irand(200,280);return "";}};})};};
KIT.chapC=function(a){var X=CHAP[a.d.id],C=G.lng.ch;if(!X||!C||C.st!==2)return null;var c=X.c[clamp(C.k,0,2)];return {kick:"大時代・"+X.n,title:"後來",text:c[0],ic:"globe",tone:"#e6f3e2",snd:"era_open",choices:[{t:"翻到下一頁",fx:c[1],fn:function(){var L=G.lng;L.chd[C.id]=C.k+1;L.ch=null;L.cn=G.day+irand(110,220);memoClear();kitStat("chap");chron("走過了「"+X.n+"」","world");return "";}}]};};
function chDay(){
  var L=G.lng,C=L.ch;if(!C){if(G.stage>=4&&L.ci<L.chs.length&&G.day>=L.cn&&G.day>=1008){L.ch={id:L.chs[L.ci++],st:0,k:-1,d:G.day};kitAsk("chapA",{id:L.ch.id},{});}return;}
  var k=["chapA","chapB","chapC"][C.st];if(G.day>=C.d&&!kitHas(k))kitAsk(k,{id:C.id},{});
}

/* ---------- 後期事件：第 4 年以後，看過的比較不會再來 ---------- */
KIT.late=function(a){
  var E=LATE_BY[a.d.id];if(!E)return null;var o=ipoOld(),rv=rivAll().slice().sort(function(x,y){return y.val-x.val;})[E[0].length%3]||{name:"對面的公司"};function T(s){return s.replace(/\{old\}/g,o?o.name:"最資深的同事").replace(/\{riv\}/g,rv.name);}
  return {kick:E[1],title:E[2],text:T(E[3]),ic:{老員工:"staff",大公司病:"office",名氣:"crown",城市:"globe",對手:"war",錢:"coin",科技:"lab",家人:"heart"}[E[1]],tone:"#fcf1d8",snd:"paper",choices:E[4].map(function(c){return {t:c[0],fx:c[1],say:T(c[2]),fn:function(){G.lng.late[E[0]]=G.year;kitStat("late");return "";}};})};
};
function lateDay(){
  var L=G.lng;if(G.year<4||G.stage<3||G.day<(L.ln||0)||kitHas("late"))return;L.ln=G.day+irand(20,46);var l=LATE.filter(function(e){return !L.late[e[0]];});if(!l.length)l=LATE.filter(function(e){return G.year-L.late[e[0]]>=4;});if(l.length)kitAsk("late",{id:pick(l)[0]},{days:20});
}

/* ---------- 王朝模式 ---------- */
function dynOn(n){return !!(G&&G.lng&&G.lng.dy>=n);}
KIT.dyn=function(){
  var L=G.lng;if(G.stage<9||L.dy>=10||L.dyy===G.year)return null;var D=DYN[L.dy];return {kick:"傳奇之後",title:L.dy?"第 "+(L.dy+1)+" 級傳奇":"還想繼續嗎？",text:(L.dy?"又過了一年。":"你已經站在最高的地方了，往下看，第一間工作室小得像一個火柴盒。\n想繼續的話，每一年會多一條規則，最多 10 級。")+"\n下一條規則：「"+D[0]+"」。"+D[1]+"。",ic:"crown",tone:"#fcf1d8",snd:"stk_open",
    choices:[{t:"再走一年",sub:"傳奇等級 "+(L.dy+1)+"，名聲 +2、士氣 +3",fx:{rep:2,mor:3},fn:function(){L.dy++;L.dyy=G.year;if(L.dy===1)G.riv.more=Math.max(G.riv.more,10);if(L.dy===6)G.dis.md=2;memoClear();kitStat("dyn");chron("傳奇第 "+L.dy+" 級","stage");return "多了一條規則："+D[0];}},{t:"今年維持這樣就好",sub:"明年再問你",fn:function(){L.dyy=G.year;return "";}}]};
};
var _dPol=polSet;polSet=function(k,v){if(dynOn(2)&&G.lng.py===G.year&&G.lng.pn>=2)return "傳奇的規則：政策一年只能改 2 項";var a=polV(k),e=_dPol(k,v);if(!e&&polV(k)!==a){if(G.lng.py!==G.year){G.lng.py=G.year;G.lng.pn=0;}G.lng.pn++;}return e;};
var _dGuide=guideSet;guideSet=function(k){return _dGuide(dynOn(3)?"high":k);};
KMONTH.push(function(inc){
  var L=G.lng;if(!L)return;var v=inc*chMod("inc")-monthlyWages()*chMod("wage")+(yDone("abroad")?inc*overseasShare()*.05:0)-(dynOn(8)?monthlyWages()*.05:0)-(dynOn(9)?inc*.05:0);if(Math.abs(v)>=10)addMoney(Math.round(v/10)*10,"pol");
  if(yDone("buy")&&G.integ>0)G.integ*=.95;if(dynOn(4))POLG_KEYS.forEach(function(g){polAng(g,1);});if(dynOn(7))HOLD_KEYS.forEach(function(k){holdSat(k,-1);});if(L.th&&L.th.id==="green"&&polV("env")<=0&&G.month>3)L.th.ok=0;if(G.month===12)yEnd();
});
KDAWN.push(function(){
  var L=G.lng;if(!L)return;scDay();if(G.stage>=4&&G.month===1&&G.dom===3&&G.year>=2&&(!L.th||L.th.y!==G.year)&&!kitHas("ytheme")){var l=YTH_KEYS.filter(function(k){return !L.dn[k]&&yOk(k);});if(l.length)kitAsk("ytheme",{l:shuffle(l).slice(0,3)},{days:25});}
  if(G.stage>=9&&G.month===1&&G.dom===6&&L.dy<10&&L.dyy!==G.year)kitAsk("dyn",null,{});chDay();lateDay();
});

/* ---------- 新劇本 ---------- */
SCENARIOS.push(
  {id:"bellrush",name:"敲鐘倒數",d:"一家大型企業，還有 12 個月可以上市，帳目有 4 個問題。",goal:"第 1 年結束前上市，而且沒有隱瞞任何問題",set:{stage:3,money:3200000,rep:68,brand:40,staff:26,res:["agile","design","ecom","cloud","data","qa","brand"]},test:function(){return isPub()&&!IPO_AUDK.some(function(k){return G.ipo.au[k]&&G.ipo.au[k].a===3;});},limit:1},
  {id:"strikeeve",name:"罷工前夜",d:"你接手了一家公司，六種人都很生氣。",goal:"第 2 年結束前，讓六種人的怒氣都低於 20",set:{stage:4,money:5200000,rep:44,brand:42,trust:26,staff:28,res:["agile","design","ecom","cloud","data","qa","brand"]},test:function(){return POLG_KEYS.every(function(g){return G.pol.ang[g]<20;})&&!G.pol.on.length;},limit:2},
  {id:"rebuild",name:"重建家園",d:"天災剛過，整座城市都需要幫忙。",goal:"第 3 年結束前完成 12 件案子，平均士氣 70 以上",set:{stage:1,money:180000,rep:30,staff:8,res:["agile","design"]},test:function(){return G.stats.contracts>=12&&avgMorale()>=70;},limit:3},
  {id:"rivals45",name:"四十五家對手",d:"公司還很小，但是全國的對手一開始就都在。",goal:"活過 5 年",set:{money:60000},test:function(){return G.year>5&&G.over!=="bankrupt";},limit:5,atEnd:1},
  {id:"only12",name:"只有十二月",d:"每一年只有 12 月營業，其他時間大家都回家。",goal:"靠聖誕節活過 10 個十二月",set:{stage:2,money:300000,rep:40,staff:12,res:["agile","design"]},test:function(){return G.year>10&&G.over!=="bankrupt";},limit:10,atEnd:1},
  {id:"noshare",name:"一股都不賣",d:"不能上市，也不能募資。每一塊錢都要自己賺。",goal:"第 12 年結束前升級為全球集團",set:{money:80000},test:function(){return G.stage>=7;},limit:12}
);
function scIs(id){return !!(G&&G.scen&&G.scen.id===id);}
var _lScen=applyScenario;applyScenario=function(S){
  _lScen(S);if(S.id==="strikeeve")G.lng.sc0=1;if(S.id==="rivals45")G.riv.more=27;if(S.id==="rebuild"){G.lng.sc0=1;if(!bizL("build"))openLine("build");}
};
/* 開局第一天才設定的東西：資料那時候都準備好了 */
KNEW.push(function(){
  if(scIs("bellrush")){Object.assign(G.ipo,ipoFresh(),{st:1,d0:G.day,step:"uw"});kitAsk("ipouw",null,{pri:1});}
  if(scIs("strikeeve")){G.ipo.st=3;POLG_KEYS.forEach(function(g){G.pol.ang[g]=75;});["wage","price","env","com"].forEach(function(k){G.pol.v[k]=G.pol.ef[k]=-1;});}
});
var _lUw=ipoUw;ipoUw=function(k){var r=_lUw(k);if(scIs("bellrush")){["acct","law","staff","client"].forEach(function(q,i){G.ipo.au[q].lv=i<2?2:1;});G.ipo.aq=IPO_AUDK.filter(function(q){return G.ipo.au[q].lv>0;});}return r;};
var _lBlock=ipoBlock;ipoBlock=function(){return scIs("noshare")?"這個劇本不能上市":_lBlock();};
var _lRaise=raiseFund;raiseFund=function(k){return scIs("noshare")?"這個劇本不能募資":_lRaise(k);};
var _lStage=stageUp;stageUp=function(){if(scIs("noshare")&&G.stage===3&&!IPO_GO)return ipoPrivate();return _lStage();};
/* 只有十二月：其他月份直接跳過 */
function scDay(){if(!scIs("only12")||G.month===12)return;var n=12-G.month;G.day+=n*28;G.month=12;G.staff.forEach(function(s){s.fat=Math.min(s.fat,20);s.sick=0;});G.projects.forEach(function(p){if(p.kind==="contract")p.left=Math.max(p.left,20);});memoClear();HOOK.log("大家從各地回來，十二月開始了","good");}

/* ---------- 新結局：放在最前面，先檢查 ---------- */
ENDINGS.unshift(
  {id:"bells",name:"鐘聲",d:"寫完 N.P. 物流的五封信，然後在十二月退休",t:function(){return G.xm&&G.xm.np.st>=5&&G.flags.retired&&G.month===12;}},
  {id:"grand",name:"股東的孫女",d:"當年收到一股的女孩長大了，來敲第二次鐘",t:function(){return isPub()&&G.ipo.date>0&&G.day-G.ipo.date>=3360&&G.ipo.h&&G.ipo.h.retail.s>=80;}},
  {id:"rebuildt",name:"一起重建",d:"三次天災，每一次都先去接人",t:function(){return (G.stats.disP||0)>=3;}},
  {id:"nostreet",name:"沒有人上街",d:"上市八年，門口一直很安靜",t:function(){return isPub()&&G.ipo.date>0&&G.day-G.ipo.date>=2688&&!(G.stats.prot>0);}},
  {id:"buyself",name:"買回自己的公司",d:"上市以後，又把每一股都買了回來",t:function(){return !G.stock&&(G.stats.delist||0)>=1&&G.equity>=.999;}}
);
kitAch([["ln_year","背面簽了名","完成 3 個年度主題",function(){return (G.stats.ythOk||0)>=3;}],["ln_chap","翻到下一頁","走過一個大時代",function(){return (G.stats.chap||0)>=1;}],["ln_late","什麼事都有","遇過 20 件後期的事",function(){return !!G.lng&&Object.keys(G.lng.late).length>=20;}],["ln_dyn","比公司還老的名字","傳奇第 10 級",function(){return dynOn(10);}]]);
kitState("lng",function(){return {th:null,dn:{},chs:own2(CHAP_KEYS).slice(0,4),ci:0,cn:0,ch:null,chd:{},late:{},ln:0,dy:0,dyy:0,q:0,rest:0,py:0,pn:0};},function(S){
  ["dn","chd","late"].forEach(function(k){if(!isObj(S[k]))S[k]={};});["ci","cn","ln","dyy","q","rest","py","pn"].forEach(function(k){S[k]=numOr(S[k],0);});S.dy=numOr(S.dy,0,0,10);if(!Array.isArray(S.chs))S.chs=CHAP_KEYS.slice(0,4);S.chs=S.chs.filter(function(k){return CHAP[k];});
  if(S.th&&(!isObj(S.th)||!YTH[S.th.id]||!isObj(S.th.b)))S.th=null;if(S.ch&&(!isObj(S.ch)||!CHAP[S.ch.id]))S.ch=null;if(S.ch){S.ch.st=numOr(S.ch.st,0,0,2);S.ch.k=numOr(S.ch.k,-1,-1,2);if(S.ch.st&&S.ch.k<0)S.ch.k=0;S.ch.d=numOr(S.ch.d,0);}
});
/* 建立預設資料的時候還沒有存檔，先用固定順序；新的一局再重新抽 */
function own2(l){return l.slice();}
KNEW.push(function(){G.lng.chs=shuffle(CHAP_KEYS.slice()).slice(0,4);});
