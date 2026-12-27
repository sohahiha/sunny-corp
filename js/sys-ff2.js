"use strict";
/* ================= 餐飲和農場：用語、成就、目標、結局、顧問、自動化 =================
   作法跟旅宿的 sys-inn5.js 一樣，換字用同一套（WDT）。字在 data-ff2.js。
   新的紀錄放在 G.stats：ffBest 最高評分、ffGood 評分 70 以上連續幾天、ffFull 客滿的日子、ffKg 累計收成公斤、ffKind 種過幾種作物、ffIn 做好幾項升級、ffGd 推出幾種招牌菜或加工品、ffAc 搶到幾次通路、ffMv 辦過幾次活動。 */
FF_KEYS.forEach(function(k,i){
  var w=FFWORD.map(function(x){return [x[0],x[i+1]];}).filter(function(x){return x[1];}).concat(FFEXTRA),has={};w.forEach(function(x){has[x[0]]=1;});FFWORD.forEach(function(x){has[x[0]]=1;});FFSKIP.forEach(function(x){has[x]=1;});
  // 旅宿表裡跟住宿無關的字直接沿用
  IHWORD.forEach(function(x){if(!has[x[0]])w.push(x);});
  WDT[k]={word:w,full:FFFULL[k],tab:FFTAB.map(function(t){return [t[0],t[1],t[2+i],t[4+i]];}),posi:FFPOS[k],cult:FFCULT[k],inno:FFINNO[k],auto:FFAUTO[k],foe:FFFOE[k],suf:FFSUF[k],near:k==="food"?["waiter","cook","cashr","dishw"]:["farmer","picker","agron","fdrv"],ach:function(){return FFACH[k];}};
});

/* 餐飲和農場用不到的職位不會來應徵 */
var FFNOROLE=["wrk","crew"];
var _ffOpen=openRoles;openRoles=function(){var l=_ffOpen();return ffK()&&wdPure()?l.filter(function(r){return FFNOROLE.indexOf(r)<0;}):l;};

/* 旅宿、店和農場開張以後，房間、菜色和作物就是商品，商戰的試賣準備不用另外有軟體產品 */
var _ffPrep=prepAdd;prepAdd=function(k){
  var L=k==="ver"&&wdPure()&&wdKey()?v2L(wdKey()):null;if(!L||!L.open||liveProducts().length)return _ffPrep(k);
  var o=liveProducts;liveProducts=function(){return [{}];};try{return _ffPrep(k);}finally{liveProducts=o;}
};

/* 商戰：旅宿、店和農場的人也能上場（旅宿的名單在 sys-inn6.js），房間、菜色和作物的評分就是產品實力。只在算的時候換名單，算完換回來 */
var FFWROLE={
  food:{prod:["hchef","cook","rdchef","barten"],price:["buyer","cashr","smgr"],brand:["fdbr","waiter"],client:["smgr","waiter"],chan:["rider","buyer","amgr"],talent:["smgr","amgr"],supply:["buyer","fstore"]},
  farm:{prod:["farmer","agron","picker"],price:["fsale","farmgr"],brand:["farmbr","fsale"],client:["fsale","farmgr"],chan:["fsale","fdrv","farmbr"],talent:["farmgr"],tech:["agron"],supply:["fwh","fdrv","fmech"]}
};
var _ffWarOn=0;
function ffWar(fn){
  return function(){
    var L=!_ffWarOn&&wdPure()&&wdKey()?v2L(wdKey()):null;if(!L||!L.open)return fn.apply(null,arguments);
    var M=FFWROLE[wdKey()],old={};_ffWarOn=1;
    try{Object.keys(M).forEach(function(t){old[t]=WTYPE[t].roles;WTYPE[t].roles=M[t].concat(old[t]);});return fn.apply(null,arguments);}
    finally{Object.keys(old).forEach(function(t){WTYPE[t].roles=old[t];});_ffWarOn=0;}
  };
}
warTeam=ffWar(warTeam);starPerk=ffWar(starPerk);
var _ffComp=ffWar(myComp);myComp=function(ty,k,o){
  var c=_ffComp(ty,k,o),L=wdPure()&&wdKey()?v2L(wdKey()):null;
  if(L&&L.open&&!liveProducts().length)c.prod=clamp(L.rv*.85-14+2*(L.ff&&L.ff.gd||(L.sv||[]).slice(0,4)).filter(function(g){return g.st==="live";}).length,10,90);
  return c;
};
var _ffType=typeBlock;typeBlock=function(ty){var L=ty==="prod"&&wdPure()&&wdKey()?v2L(wdKey()):null;return L&&L.open&&WTYPE.prod.lv<=W().lv?"":_ffType(ty);};

/* ================= 收成紀錄：直接賣、收進冷藏、之後再賣，都記在同一份成績 ================= */
var _ffStore=faStore;faStore=function(L,f){
  var c=f.c,q=f.q,x=ffOn("farm",L)&&CROP[c]?{c:c,q:q,kg:fmKg(L,f)}:null,e=_ffStore(L,f);if(!e&&x){var r=L.ff.cr[c]=L.ff.cr[c]||[0,0,0];r[0]++;r[2]+=q;ffKg(L,c,x.kg);L.ff.raw=Math.min(ffRawMax(L),L.ff.raw+x.kg*(q<62?.22:.08)*(1+ffE("raw")));}return e;
};
var _ffOut=faOut;faOut=function(i){var L=ffL(),s=L&&ffK()==="farm"&&L.stock[i],b=G.money,e=_ffOut(i);if(s&&!e&&CROP[s.c])(L.ff.cr[s.c]=L.ff.cr[s.c]||[0,0,0])[1]+=G.money-b;return e;};
function ffRawMax(L){return 300*faBig(L)*(1+L.f.length*.2);}
function ffKg(L,c,kg){var S=G.stats;S.ffKg=(S.ffKg||0)+kg;if(!isObj(S.ffCrop))S.ffCrop={};S.ffCrop[c]=1;}
var _ffCrop=ffCrop;ffCrop=function(L,f,v){_ffCrop(L,f,v);if(ffOn("farm",L)&&CROP[f.c])ffKg(L,f.c,fmKg(L,f));};
/* 頂列的數字：餐飲是累計來客，農場是累計收成 */
function ffTotal(){return Math.round(ffK()==="food"?G.stats.bowls||0:G.stats.ffKg||0);}
/* 一天服務多少人：海外的客人數用這個估 */
function ffPplDay(L){var t=L.t;return ffK()==="food"?t?t.lu.g+t.di.g+(t.out||0):0:L.m.day?L.m.kg/L.m.day/2:L.ml&&L.ml.day?L.ml.kg/L.ml.day/2:0;}

/* ================= 每天的紀錄 ================= */
FF_KEYS.forEach(function(k){var d=IN2[k].day;IN2[k].day=function(L){
  d(L);if(!L.ff)return;var S=G.stats,t=L.t;if(!S.ffBest||L.rv>S.ffBest)S.ffBest=L.rv;S.ffGood=L.rv>=70?(S.ffGood||0)+1:0;if(k==="food"&&t&&t.di.g>=30&&t.di.g>=t.di.s*.97)S.ffFull=(S.ffFull||0)+1;ffAchCheck();
};});
KMONTH.push(function(){
  var L=ffL(),F=G.flags,n,c,k=ffK();if(!L||!L.open)return;var p=ffOurP(L);if(p>1.12)posAdd("lux",2);else if(p<.95)posAdd("cost",2);if(k==="food"?L.t&&L.t.out>(L.t.lu.g+L.t.di.g)*.35:Object.keys(L.ff.ac).filter(function(a){return ffAcHold(L,a);}).length>=3)posAdd("plat",1.5);
  n=Object.keys(L.ff.done).length;if(n>(F.ffpi||0))posAdd("inno",3*(n-(F.ffpi||0)));F.ffpi=n;c=G.stats.contracts;if(c>(F.ffpc||0))posAdd("ent",Math.min(4,c-(F.ffpc||0)));F.ffpc=c;
});
var _ffMor=moraleAdd;moraleAdd=function(s){return _ffMor(s)+(ffK()&&!swOn()&&G.progs.fail?2:0);};

/* ================= 成就：同一個代號，換成這一行的條件 ================= */
function ffInN(L){return Object.keys(L.ff.done).length;}
function ffTreeN(){return Object.keys(FF[ffK()].tree).length;}
function ffAll(k){return CFG[k].roles.filter(function(r){return r.name;}).every(function(r){return staffOf(r.id).length>0;});}
function ffBowl(n){return function(){return (G.stats.bowls||0)>=n;};}
function ffKgs(n){return function(){return (G.stats.ffKg||0)>=n;};}
function ffPact(L){return L.ff.nb.some(function(b){return b.pact>0;});}
function ffPal(L){return L.ff.nb.filter(function(b){return b.rel>=60;}).length>=2;}
function ffGoodN(){return (G.stats.ffGood||0)>=84;}
function ffRv(n){return function(L){return L.open&&L.rv>=n;};}
var FFACH={
food:{
  first_c:["第一位客人","第一次有客人吃完付錢",ffBowl(1)],first_p:["我們的招牌","正式推出第一道招牌菜",function(L){return ffLive(L).length>=1;}],
  hit:["巷口都在排隊","顧客評分達到 75 分",ffRv(75)],masterpiece:["三顆星的晚餐","顧客評分達到 88 分",ffRv(88)],users10k:["一萬份","累計賣出 10,000 份餐點",ffBowl(1e4)],users1m:["五萬份","累計賣出 50,000 份餐點",ffBowl(5e4)],u10m:["三十萬份","累計賣出 300,000 份餐點",ffBowl(3e5)],
  research5:["廚房不一樣了","完成 3 項廚房升級",function(L){return ffInN(L)>=3;}],r15:["很專業的廚房","完成 8 項廚房升級",function(L){return ffInN(L)>=8;}],researchAll:["夢想廚房","完成所有的廚房升級",function(L){return ffInN(L)>=ffTreeN();}],
  p10:["招牌很大塊","同時有 3 道招牌菜",function(L){return ffLive(L).length>=3;}],all_cats:["什麼都有賣","菜單上有主食、小吃、湯、清爽和甜點",function(L){return ["main","snack","soup","light","sweet"].every(function(c){return L.menu.some(function(k){return DCAT_OF[k]===c;});});}],cat10:["一條街都是我們的","同時有 3 家分店",function(L){return L.shops.length>=3;}],
  classic:["排隊名店","排隊熱度達到 70",function(L){return L.ff.heat>=70;}],syn4:["今晚客滿","晚餐時間坐到一個位子都不剩",function(){return (G.stats.ffFull||0)>=1;}],oss:["零負評一季","評分連續 84 天都在 70 分以上",ffGoodN],
  plat1:["互相介紹","跟一家附近的餐廳約好互相介紹客人",ffPact],dev500:["整條街都認識你","跟 2 家附近的餐廳交情 60 以上",ffPal],clean:["盤子都空了","每天超過 100 位客人，食材報廢不到 3%",function(L){return !!L.t&&L.t.lu.g+L.t.di.g>=100&&fdWaste(L)<.03;}],
  dev3:["外送第一名","外送平台排名進入前 5 名",function(L){return !!L.t&&L.dl&&roomsOf("takeo").length>0&&ffPlatRank(L)<=5;}],std1:["門口的貼紙","拿到一種食安認證",function(L){return Object.keys(L.ff.ct).length>=1;}],pat1:["這是我們的名字","登記第一個商標",function(L){return ffMkN(L)>=1;}],pat10:["保險箱裡的配方","商標和配方全部登記",function(L){return ffMkN(L)>=4;}],
  inno1:["新的招牌","新品牌試營運成功",function(){return (G.stats.inno||0)>=1;}],role17:["全店到齊","餐飲的每一種職位都有人",function(){return ffAll("food");}],h_flop:["一顆星","開張之後，評分掉到 25 分以下",function(L){return L.open&&L.rv<=25;}],h_debt:["客人比椅子多","一天有 80 位客人沒吃到",function(L){return !!L.t&&L.t.lost>=80;}]
},
farm:{
  first_c:["第一次收成","第一次把作物採下來",ffKgs(1)],first_p:["不只賣菜","正式推出第一種加工品",function(L){return ffLive(L).length>=1;}],
  hit:["菜市場都在問","農場評價達到 75 分",ffRv(75)],masterpiece:["夢幻農場","農場評價達到 88 分",ffRv(88)],users10k:["十噸","累計收成 10,000 公斤",ffKgs(1e4)],users1m:["五十噸","累計收成 50,000 公斤",ffKgs(5e4)],u10m:["三百噸","累計收成 300,000 公斤",ffKgs(3e5)],
  research5:["越種越會種","完成 3 項栽培技術",function(L){return ffInN(L)>=3;}],r15:["土博士","完成 8 項栽培技術",function(L){return ffInN(L)>=8;}],researchAll:["什麼都種得活","完成所有的栽培技術",function(L){return ffInN(L)>=ffTreeN();}],
  p10:["瓶瓶罐罐","同時賣 3 種加工品",function(L){return ffLive(L).length>=3;}],all_cats:["農場雜貨店","同時賣 5 種加工品",function(L){return ffLive(L).length>=5;}],cat10:["菜圖鑑","種過 8 種作物",function(){return Object.keys(G.stats.ffCrop||{}).length>=8;}],
  classic:["固定來載貨","一家通路跟你們買超過 26 週",function(L){return Object.keys(L.ff.ac).some(function(a){return L.ff.ac[a].o>0&&L.ff.ac[a].w>=26;});}],syn4:["一塊都沒空著","8 塊以上的田，全部都種了東西",function(L){return L.f.length>=8&&L.f.every(function(f){return f.c;});}],oss:["零負評一季","評價連續 84 天都在 70 分以上",ffGoodN],
  plat1:["忙不過來就叫我","跟一座附近的農場約好互相幫忙",ffPact],dev500:["整個村子都認識你","跟 2 座附近的農場交情 60 以上",ffPal],clean:["一顆都沒浪費","收成後的損耗低於 8%",function(L){return L.f.length>=4&&farmLoss()<.08;}],
  dev3:["上架了","同時供貨給 3 家通路",function(L){return Object.keys(L.ff.ac).filter(function(a){return ffAcHold(L,a);}).length>=3;}],std1:["箱子上的貼紙","拿到一種產銷認證",function(L){return Object.keys(L.ff.ct).length>=1;}],pat1:["這是我們的名字","登記第一個商標",function(L){return ffMkN(L)>=1;}],pat10:["種子也有名字","商標和品種權全部登記",function(L){return ffMkN(L)>=4;}],
  inno1:["另一座山","新農場試賣成功",function(){return (G.stats.inno||0)>=1;}],role17:["全場到齊","農場的每一種職位都有人",function(){return ffAll("farm");}],h_flop:["稻草人都走了","開張之後，評價掉到 25 分以下",function(L){return L.open&&L.rv<=25;}],h_debt:["土在嘆氣","有一塊田的土壤低於 15",function(L){return L.f.some(function(f){return f.so<15;});}]
}};
function ffAchHide(id){return !G.ach[id]&&(IHACHNO.indexOf(id)>=0||/^jb_/.test(id)||bizKeys().length<2&&(/^n[48]_/.test(id)||/^bz_/.test(id)&&["bz_open","bz_all","bz_top"].concat(ffK()==="food"?["bz_dish"]:[]).indexOf(id)<0));}
function ffAchCheck(){var L=wdKey()&&ffL(),A;if(L){A=FFACH[ffK()];Object.keys(A).forEach(function(k){if(!G.ach[k]&&A[k][2](L))unlock(k);});}}
var _ffAch=checkAch;checkAch=function(){_ffAch();ffAchCheck();};

/* ================= 自動化：排升級、改良、補人 ================= */
var _ffAuto=autoDay;autoDay=function(){
  _ffAuto();var L=wdKey()&&ffL(),A=G.auto,k=ffK();if(!L||!L.open)return;
  if(A.research&&!L.ff.cur){var D=FF[k].tree,t=Object.keys(D).filter(function(x){return !ffTreeBlock(L,x);}).sort(function(a,b){return D[a].pt-D[b].pt;})[0];if(t&&autoSpend(ffTreeCost(t))&&!ffTreeGo(t))autoNote("開始做「"+D[t].n+"」");}
  if(A.update)ffLive(L).filter(function(g){return g.q<58;}).slice(0,1).forEach(function(g){if(autoSpend(ffGdUpCost(g))&&!ffGdUp(g.k))autoNote("改良「"+ffGdName(g.k)+"」");});
  if(A.hire&&G.dow===0&&wdPure()&&totalSeats()>seatedStaff().length){
    var d=(k==="food"?[["cok","cook"],["srv","waiter"]]:[["gro","farmer"],["har","picker"]]).map(function(x){return [covOf(x[0]),x[1]];}).sort(function(a,b){return a[0]-b[0];})[0],c=d[0]<.85&&G.cands.filter(function(x){return x.role===d[1];}).sort(function(a,b){return (b.skill+b.pot*.3)/b.wage-(a.skill+a.pot*.3)/a.wage;})[0];
    if(c&&profitAvg()>c.wage&&autoSpend(hireFee(c))&&!hire(c.id))autoNote("錄取"+ROLES[c.role].name+" "+c.name);
  }
};

/* ================= 年度目標 ================= */
var _ffGoals=makeYearGoals;makeYearGoals=function(){
  _ffGoals();var L=wdKey()&&ffL();if(!L)return;var k=ffK(),left=ffTreeN()-ffInN(L),st=G.stage,have=[];G.flags.ffy=ffInN(L);G.flags.ffyt=ffTotal();
  function rv(o){o.k="ffrv";o.n=Math.min(88,Math.max(62+st*2,Math.round(L.rv)+3));o.t="年底"+(k==="food"?"顧客評分 ":"農場評價 ")+o.n+" 分以上";o.end=1;}
  function sell(o){var d=Math.max(k==="food"?60:20,ffPplDay(L)*(k==="food"?1:2));o.k="ffsell";o.n=Math.max(1000,Math.round(d*336*1.1/1000)*1000);o.t=k==="food"?"今年賣出 "+fmtNum(o.n)+" 份餐點":"今年收成 "+fmtNum(o.n)+" 公斤";delete o.end;}
  function up(o){o.k="ffin";o.n=Math.min(left,2+(st>1?1:0));o.t="今年完成 "+o.n+" 項"+FF[k].lab;}
  G.yearGoals.forEach(function(o){if(o.k==="yscore")rv(o);else if(o.k==="yres"){if(left<1)rv(o);else up(o);}else if(o.k==="ypat")sell(o);if(have.indexOf(o.k)>=0){if(have.indexOf("ffsell")<0)sell(o);else rv(o);}have.push(o.k);});
};
var _ffProg=yearProgress;yearProgress=function(o){var L=/^ff/.test(o.k)&&ffL();if(!L)return _ffProg(o);return [o.k==="ffrv"?Math.round(L.rv):o.k==="ffsell"?Math.max(0,ffTotal()-(G.flags.ffyt||0)):Math.max(0,ffInN(L)-(G.flags.ffy||0)),o.n];};

/* ================= 結局和評分 ================= */
function ffEnd(k){return wdKey()===k&&G.over!=="bankrupt"&&G.over!=="sold"?ffL():null;}
(function(){
  var i=ENDINGS.findIndex(function(e){return e.id==="ih_resort";}),j;
  ENDINGS.splice(i<0?0:i,0,
    {id:"fd_chain",name:"世界的一碗飯",d:"三個國家、五個子品牌。每一家店的飯，都是同樣的溫度",t:function(){return !!ffEnd("food")&&countryCount()>=3&&G.subs.length>=5;}},
    {id:"fd_old",name:"三代人的老店",d:"開了十二年以上，評分 75 分。第一位客人帶著孫子來，點了一樣的菜",t:function(){var L=ffEnd("food");return !!L&&G.year>=12&&L.rv>=75;}},
    {id:"fd_local",name:"巷口的傳奇",d:"第 5 年以後還是只有一家店，評分 85 分。導航上沒有寫，大家都找得到",t:function(){var L=ffEnd("food");return !!L&&G.year>=5&&!L.shops.length&&!L.fr&&L.rv>=85;}},
    {id:"fa_union",name:"田連著田",d:"十戶契作農家、三個國家的貨架。整座山谷都跟著你們的季節走",t:function(){var L=ffEnd("farm");return !!L&&L.ff.pf>=10&&countryCount()>=3;}},
    {id:"fa_old",name:"土地記得你",d:"種了十二年以上，土壤還有 65 分。田邊那棵樹，現在可以乘涼了",t:function(){var L=ffEnd("farm");return !!L&&G.year>=12&&L.f.length>0&&ffSoil(L)>=65;}},
    {id:"fa_local",name:"小田大味道",d:"第 5 年以後還是 12 塊田以下，評價 85 分。主廚自己開車上山來買",t:function(){var L=ffEnd("farm");return !!L&&G.year>=5&&L.f.length>0&&L.f.length<=12&&L.rv>=85;}});
  j=ENDINGS.findIndex(function(e){return e.id==="ih_fall";});
  ENDINGS.splice(j<0?ENDINGS.length:j,0,{id:"fd_fall",name:"最後一碗湯",d:"店收起來了。還是有人在中午的時候，走到門口才想起來",t:function(){return wdKey()==="food"&&G.over==="bankrupt"&&(G.stats.ffBest||0)>=75;}},
    {id:"fa_fall",name:"明年春天",d:"農場收起來了。隔年春天，沒有人種的田裡，自己長出了一排番茄",t:function(){return wdKey()==="farm"&&G.over==="bankrupt"&&(G.stats.ffBest||0)>=75;}});
})();
var _ffScore=scoreParts;scoreParts=function(){
  var l=_ffScore(),L=wdKey()&&ffL(),f=ffK()==="food";if(!L)return l;
  l[1]=[f?"餐點口碑":"農產口碑",clamp((G.stats.ffBest||L.rv)*.7+Math.log(Math.max(1,ffTotal()))/Math.LN10*(f?6:5.5),0,100)];l[3]=[f?"客人滿意度":"買家滿意度",clamp(L.rv,0,100)];l[4]=[FF[ffK()].lab,clamp(ffInN(L)*4+Object.keys(L.ff.ct).length*8+ffMkN(L)*3,0,100)];return l;
};

/* ================= 顧問 ================= */
var _ffAdv=advisors;advisors=function(){
  var l=_ffAdv(),L=wdKey()&&ffL(),k=ffK(),X;if(!L)return l;function add(who,t,why,eff,tab,lv){l.push({who:who,t:t,why:why,eff:eff,tab:tab,lv:lv});}
  l=l.filter(function(a){return !/^快進入「/.test(a.t);});l.forEach(function(a){a.who=FFADV[k][a.who]||a.who;});if(!L.open)return l;X=L.ff;
  if(k==="food"){
    var t=L.t,mx=FFING_KEYS.slice().sort(function(a,b){return X.ig[b]-X.ig[a];})[0];
    if(t&&t.lost>8)add("店務顧問","昨天有 "+t.lost+" 位客人沒吃到","因為"+FD_NECK[t.neck],({cook:"多一位廚師，或換出餐快的菜",seat:"多擺桌子，或蓋候位區",serve:"多一位服務生",prep:"多備一點料"})[t.neck]||"讓更多人吃到",t.neck==="seat"?"office":t.neck==="prep"?"proj":"staff",3);
    if(covOf("cok")<.65)add("店務顧問","廚房忙不過來","人手只夠做 "+pct(covOf("cok")),"多一位廚師","staff",2);
    if(L.rv<55)add("店務顧問","評分偏低，只有 "+Math.round(L.rv)+" 分","到「客人數據」看哪一項最低","評分越高，來的客人越多","prod",2);
    if(X.ig[mx]>1.2)add("採購顧問",FFING[mx][0]+"貴了 "+pct(X.ig[mx]-1),"到「商圈市場」看這一週的價格","先換幾道不用"+FFING[mx][0]+"的菜","market",1);
    if(fdWaste(L)>.1)add("採購顧問","食材丟掉太多","每 100 元的菜，有 "+Math.round(fdWaste(L)*100)+" 元進了垃圾桶","少備一點料、買冷藏櫃","proj",1);
    if(!ffLive(L).length&&L.m.day>14&&!X.gd.length)add("菜單顧問","還沒有招牌菜","客人不知道該點哪一道","試做一道招牌菜，客人會變多","prod",1);
  }else{
    var r=faRipe(L).length,b=L.f.filter(function(f){return f.so<40;}).length,e=L.f.filter(function(f){return !f.c;}).length;
    if(r>2)add("農場顧問","有 "+r+" 塊田熟了還沒收","放太久會老掉","到「田區」採收","proj",3);if(covOf("gro")<.6)add("農場顧問","農夫忙不過來","人手只夠顧 "+pct(covOf("gro")),"多一位農夫，作物長得比較快","staff",3);if(covOf("har")<.6)add("農場顧問","採收的人不夠","有 "+pct(farmLoss())+" 的作物在路上壞掉","多一位採收工人","staff",2);
    if(b)add("栽培顧問","有 "+b+" 塊田的土壤累了","土壤低於 40，品質會變差","種毛豆，或讓它休息","proj",2);if(e>2)add("農場顧問","有 "+e+" 塊田空著","空著的田不會賺錢","選好作物播種","proj",2);
    if(fmGlut(L)<.93)add("行銷顧問","貨太多，價錢被壓低了","通路吃得下 "+Math.round(fmRoom(L))+" 塊田的貨","去談新的通路客戶","market",2);if(!X.gd.length&&X.raw>120)add("農產顧問","加工原料堆著沒用","有 "+Math.round(X.raw)+" 公斤","做成蔬菜箱或果乾","prod",1);
    var A=Object.keys(X.ac).filter(function(a){return X.ac[a].o>0&&X.ac[a].o<35;})[0];if(A)add("行銷顧問","「"+FF.farm.ac[A].n+"」想換別家","忠誠度剩 "+Math.round(X.ac[A].o),"把品質顧好，田不要空著","market",2);
  }
  if(IN2[k].insp(L)<.5)add(k==="food"?"食安顧問":"法規顧問",k==="food"?"突然來稽查，可能過不了":"突然來抽檢，可能過不了","通過的機會大約 "+pct(clamp(IN2[k].insp(L),0,1)),"到「"+FF[k].lab+"」和認證看看能做什麼","lab",1);
  if(worldOpen()&&!countryCount())add("行銷顧問",k==="food"?"可以到海外開店了":"可以把農產品賣到國外了","現在一天大約收 "+fmtMoney(ihNightly()),"從新加坡或日本開始","world",1);
  return l.sort(function(a,b){return b.lv-a.lv;});
};
/* 帳上實際會收到的倍數：畫面上的錢要乘這個才會跟收入一致 */
function ffX(){var k=ffK();return leadMul(k)*bizMul(k)/(k==="food"?BIZ.food.eco[G.econ.k]||1:1);}
