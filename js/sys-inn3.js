"use strict";
/* ================= 旅宿新玩法（二）：房型與服務、服務創新、在地市場 =================
   內容和數字在 data-inn.js，畫面在 ui-inn.js。sys-inn2.js 算房租、客人、評價的時候會來問這裡的加成。
   新欄位（都在 L 裡，舊的旅宿存檔讀進來會自動補上）：
     tp 房型 {single:{p 價位, am:{設施:裝了幾間}}}、tm／tml 這個月／上個月每種房型賣了幾晚
     sv 服務方案 [{k, st:prep 籌備／trial 試營運／live 推出, d 到哪一天, q 品質, p 價位, n 本月賣幾份, ln 上月, v 累計賺多少}]
     io 服務創新 {pt 住客意見, cur 正在做, done}、mk 商標、ct 認證（到期日）、ctW 審查中、star 幾顆星
     nb 附近的旅宿、nn 在地消息、su 供應商、ne 談到的折扣、nd 上次談的日子、rk 應變措施（到哪一天） */
function ihInit(L){
  L.oa=0;                                         // 1 是自動接訂單
  L.tp={};L.tm={};L.tml={};L.sv=[];L.io={pt:0,cur:null,done:{}};L.mk=[];L.ct={};L.ctW={};L.star=0;L.nn=[];L.su={};L.ne={};L.nd={};L.rk={};
  IHTYPE.forEach(function(g){L.tp[g]={p:1,am:{}};});IHSU_KEYS.forEach(function(k){L.su[k]=1;L.ne[k]=0;L.nd[k]=-99;});
  L.nb=IHNB.map(function(x){return {n:x.n,t:x.t,rm:x.rm,p:x.p,rv:x.rv,s:x.s,d:x.d,rel:10,pact:0,war:0,seen:-99};});
}
function ihFix(L){
  L.oa=L.oa?1:0;                                  // 自動接訂單
  var Z={};ihInit(Z);if(!isObj(L.io)&&L.open){L.lic.food=1;L.lic.spring=1;}                     // 先開張的旅宿：早餐和溫泉已經在用，直接給證照
  ["tp","tm","tml","io","ct","ctW","su","ne","nd","rk"].forEach(function(f){if(!isObj(L[f]))L[f]=Z[f];});["sv","mk","nn","nb"].forEach(function(f){if(!Array.isArray(L[f]))L[f]=Z[f];});
  IHTYPE.forEach(function(g){var t=L.tp[g];if(!isObj(t))t=L.tp[g]=Z.tp[g];if(!IHP[t.p])t.p=1;if(!isObj(t.am))t.am={};Object.keys(t.am).forEach(function(a){t.am[a]=Math.floor(numOr(t.am[a],0,0,999));if(!IHAM[a]||!t.am[a])delete t.am[a];});});
  [L.tm,L.tml].forEach(function(m){Object.keys(m).forEach(function(g){if(!IHSLOT[g]||!Array.isArray(m[g]))delete m[g];else m[g]=[0,1,2].map(function(i){return numOr(m[g][i],0,0);});});});
  L.sv=L.sv.filter(function(s,i,a){return isObj(s)&&IHSV[s.k]&&a.map(function(x){return x&&x.k;}).indexOf(s.k)===i;});L.sv.forEach(function(s){if(["prep","trial","live"].indexOf(s.st)<0)s.st="live";s.d=numOr(s.d,0);s.q=numOr(s.q,55,5,99);if(!IHSP[s.p])s.p=1;["n","ln","v"].forEach(function(f){s[f]=numOr(s[f],0);});});
  L.io.pt=numOr(L.io.pt,0,0);if(!isObj(L.io.done))L.io.done={};if(!IHIN[L.io.cur]||L.io.done[L.io.cur])L.io.cur=null;
  L.mk=L.mk.filter(function(m){return isObj(m)&&(IHMK[m.k]||IHSLOT[m.k]);});L.mk.forEach(function(m){m.d=numOr(m.d,0);m.ok=m.ok?1:0;});
  [L.ct,L.ctW].forEach(function(o){Object.keys(o).forEach(function(k){if(!IHCT[k]||!isFinite(o[k]))delete o[k];});});L.star=Math.floor(numOr(L.star,0,0,5));if(!L.ct.star)L.star=0;
  IHSU_KEYS.forEach(function(k){if(!IHSU[k].o[L.su[k]])L.su[k]=1;L.ne[k]=numOr(L.ne[k],0,0,.2);L.nd[k]=numOr(L.nd[k],-99);});Object.keys(L.rk).forEach(function(k){L.rk[k]=numOr(L.rk[k],0);});
  L.nb=L.nb.filter(function(b){return isObj(b)&&typeof b.n==="string";});if(!L.nb.length)L.nb=Z.nb;L.nb.forEach(function(b){b.rm=numOr(b.rm,10,1,300);b.p=numOr(b.p,1,.4,3);b.rv=numOr(b.rv,60,20,98);if(!IHNB_S[b.s])b.s="plain";b.rel=numOr(b.rel,10,-50,100);["pact","war"].forEach(function(f){b[f]=numOr(b[f],0,0);});b.seen=numOr(b.seen,-99);if(typeof b.t!=="string")b.t="旅店";if(typeof b.d!=="string")b.d="";});
  L.nn=L.nn.filter(function(x){return isObj(x)&&typeof x.t==="string";}).slice(0,8);L.nn.forEach(function(x){x.d=numOr(x.d,0);});
}
/* 花多少錢：跟著公司大小走 */
function ihU(v){return Math.max(100,Math.round(n4Cost(v*opsMul(.6))/50)*50);}
function ihDone(L,id){return !!(L.io&&L.io.done[id]);}
function ihLive(L,k){return L.sv.filter(function(s){return s.k===k&&s.st==="live";})[0]||null;}
function ihSpa(L){return roomsOf("spa").length>0&&!!L.lic.spring;}
function ihBfNeed(){return !roomsOf("bfroom").length?"先蓋早餐餐廳":!indLic("food")?"要有食品衛生登記":!staffOf("bfcook").length?"要有早餐廚師":"";}
/* 每種房型有幾間，一天只數一次 */
function ihCounts(){return dayMemo("ihc"+SP.ver+"|"+innCapL(),function(){var o={all:0};innKeys().forEach(function(k){var g=innGrade(k).id;o[g]=(o[g]||0)+1;o.all++;});return o;});}
function ihCount(g){return ihCounts()[g]||0;}
/* 全館平均的房型倍數 */
function ihFitAll(L,wk){var c=ihCounts();return c.all?sum(IHTYPE,function(g){return c[g]?c[g]*ihFit(L,g,wk):0;})/c.all:1;}
function ihLow(){return INS[G.month-1]<.85;}
function ihNews(L,t){L.nn.unshift({d:G.day,t:t});if(L.nn.length>8)L.nn.length=8;}

/* ================= 客人喜歡什麼 ================= */
/* 今天來的是哪些客人，加起來是 1 */
function ihShare(L,wk){
  var o={},m=G.month,s=0;IHSEG_KEYS.forEach(function(k){
    var v=IHSEG[k][wk?"we":"wd"];if(k==="fam"&&(m===7||m===8||m===1||m===2))v*=1.6;if(k==="cpl"&&(m===2||m===12))v*=1.25;if(k==="old"&&ihLow())v*=1.4;if(k==="intl"){if(ihDone(L,"lang"))v*=1.5;if(L.su.ota===2&&L.ota)v*=1.4;}if((k==="old"||k==="fam")&&ihDone(L,"acc"))v*=1.3;o[k]=v;s+=v;});
  IHSEG_KEYS.forEach(function(k){o[k]/=s;});return o;
}
/* 這種房型的設施，有幾成的房間裝好了 */
function ihAmF(L,g,a){var n=ihCount(g);return n?Math.min(1,(L.tp[g].am[a]||0)/n):0;}
function ihAms(L,g){return Object.keys(L.tp[g].am);}
/* 一種客人有多喜歡這種房型：1 是普通 */
function ihLike(L,g,s){return IHSEG[s].like[g]*(1+sum(ihAms(L,g),function(a){return IHAM[a].like.indexOf(s)>=0?.09*ihAmF(L,g,a):0;}));}
function ihWant(L,g,wk){var S=ihShare(L,wk);return sum(IHSEG_KEYS,function(s){return S[s]*ihLike(L,g,s);});}
/* 房型的訂房倍數：喜歡的人多會變高，賣得貴會變低 */
function ihFit(L,g,wk,p){return (.5+.5*ihWant(L,g,wk))*Math.pow(IHP[p===undefined?L.tp[g].p:p][1],-1.15);}
/* 房型的房租倍數：價位、設施、商標 */
function ihRate(L,g){return IHP[L.tp[g].p][1]*(1+.015*sum(ihAms(L,g),function(a){return ihAmF(L,g,a);}))*(ihMark(L,g)?1.03:1);}
/* 全館的房租倍數 */
function ihRent(L){return 1+(ihDone(L,"dyn")?.04:0)+.015*L.star;}
/* 全館的客人倍數 */
function ihDemand(L,wk){
  var f=ihFitAll(L,wk),low=ihLow(),v=1;
  if(ihDone(L,"lang"))v+=.02;if(ihDone(L,"acc"))v+=.02;if(ihMark(L,"sign"))v+=.01;if(L.ct.host)v+=.025;if(L.ct.green)v+=.015;if(ihLive(L,"pet"))v+=IHSV.pet.dem;
  if(low){if(ihLive(L,"stay"))v+=IHSV.stay.low;if(ihDone(L,"loyal"))v+=.05;if(L.rk.sale>G.day)v+=.06;}v+=.01*Math.min(3,L.nb.filter(function(b){return b.pact>0;}).length);
  if(L.ota)v*=IHSU.ota.o[L.su.ota][4];if(gevOn("pandemic"))v*=L.rk.mask>G.day?.85:.7;
  return f*v*ihRival(L);
}

/* ================= 附近的旅宿 ================= */
function ihBase(L){return 185*opsMul(.85)*(1.04+(L.lv-1)*.17);}           // 這一帶雙人房的行情
function ihVal(rv,p){return rv/Math.pow(p,.6);}
/* 我們的價錢，跟同房型的行情比 */
function ihOurP(L){var l=innKeys(),b=ihBase(L)/185;return l.length?sum(l,function(k){return innNight(L,k,innSlot(false))/(b*innGrade(k).r);})/l.length:1;}
function ihNbP(b){return b.p*(b.war>0?.8:1)*(ihLow()?.92:innPeak()?1.15:1);}
function ihNbOcc(b){return clamp(.52*INS[G.month-1]*Math.pow(b.rv/60,.9)*Math.pow(ihNbP(b),-.7),.08,.98);}
function ihRival(L){
  var w=0,v=0;L.nb.forEach(function(b){var z=Math.sqrt(b.rm);w+=z;v+=z*ihVal(b.rv,ihNbP(b));});if(!w)return 1.08;
  return clamp(1+(ihVal(L.rv,ihOurP(L))/(v/w)-1)*.3,.86,1.1);
}
/* 照評價排名 */
function ihRank(L){return 1+L.nb.filter(function(b){return b.rv>L.rv;}).length;}
function ihNbWeek(L){own(function(){
  L.nb.forEach(function(b){
    var T={cheap:57,warm:68,plain:61,biz:65,style:74,lux:80}[b.s];b.rv=clamp(b.rv+(T-b.rv)*.04+gauss()*.9,30,95);b.p=clamp(b.p+(({cheap:.75,warm:.95,plain:1,biz:1.1,style:1.25,lux:1.6})[b.s]-b.p)*.06+gauss()*.01,.5,2.2);
    if(b.pact>0&&!--b.pact)ihNews(L,"你們和"+b.n+"互相介紹客人的約定到期了");if(b.war>0&&!--b.war)ihNews(L,b.n+"的降價活動結束了");b.rel=clamp(b.rel-.15,-50,100);
    if(!b.war&&b.pact<=0&&chance((b.s==="cheap"?.02:.006)*(ihLow()?2:1))){b.war=irand(3,6);ihNews(L,b.n+"降價兩成，大概會持續 "+b.war+" 週");HOOK.log("附近的"+b.n+"開始降價搶客人","warn");}
    else if(b.s==="style"&&chance(.02)){b.rv=clamp(b.rv+4,30,95);ihNews(L,b.n+"重新裝潢，評價變高了");}
  });
  if(chance(.22))ihNews(L,pick(IHSAY_NB).replace("{a}",pick(L.nb).n));
  if(L.nb.length>4&&chance(.006)){var w=L.nb.slice().sort(function(a,b){return a.rv-b.rv;})[0];L.nb.splice(L.nb.indexOf(w),1);ihNews(L,w.n+"貼出「謝謝大家」的紙條，收起來不做了");HOOK.log("附近的"+w.n+"歇業了","");}
  if(L.nb.length<8&&chance(.012)){var u=IHNB_NEW.filter(function(n){return !L.nb.some(function(b){return b.n===n;});});if(u.length){var s=pick(Object.keys(IHNB_S));L.nb.push({n:pick(u),t:{cheap:"青年旅館",warm:"民宿",plain:"旅店",biz:"商務旅館",style:"精品旅店",lux:"度假村"}[s],rm:irand(5,30),p:1,rv:irand(54,64),s:s,d:"剛開幕，油漆味還在",rel:0,pact:0,war:0,seen:-99});ihNews(L,L.nb[L.nb.length-1].n+"在附近開幕了");HOOK.log("附近開了一家新旅宿："+L.nb[L.nb.length-1].n,"warn");}}
  // 沒有登記的房型設計，可能被學走；登記過的，同業要付授權費
  IHTYPE.forEach(function(g){
    if(ihAms(L,g).length<2||!ihCount(g))return;var b;if(ihMark(L,g)){if(chance(.05)){b=pick(L.nb);bizInc("inn",ihU(700),true,"設計授權");ihNews(L,b.n+"想用你們的"+cfgItem("inn","goods",g).name+"設計，付了授權費");}}
    else if(chance(.012)){b=pick(L.nb);b.rv=clamp(b.rv+3,30,95);ihNews(L,b.n+"做了一間跟你們一模一樣的"+cfgItem("inn","goods",g).name);HOOK.log(b.n+"學走了你們的房型設計。登記商標就不會再發生","warn");}
  });
});}
/* 對附近的旅宿可以做的事 */
var IHNA={look:{n:"去住一晚",d:"看清楚他們的入住率，也帶回一些想法（住客意見 +6）"},eat:{n:"請老闆吃飯",d:"關係 +15"},pact:{n:"互相介紹客人",d:"12 週內客人 +1%，最多跟三家約定"}};
function ihNaCost(L,b,a){return a==="look"?Math.round(ihBase(L)*b.p/10)*10:a==="eat"?ihU(180):0;}
function ihNaBlock(L,b,a){
  if(!b)return "這家已經不在了";if(a==="look"&&G.day-b.seen<28)return "這個月住過了";if(a==="eat"&&b.rel>=60)return "你們已經很熟了";
  if(a==="pact")return b.pact>0?"已經在互相介紹":b.rel<30?"關係到 30 才願意":L.nb.filter(function(x){return x.pact>0;}).length>=3?"最多跟三家約定":L.rv<b.rv-15?"他們覺得你們的評價還不夠好":"";return G.money<ihNaCost(L,b,a)?"資金不足":"";
}
function ihNaGo(i,a){
  var L=v2L("inn"),b=L&&L.nb[i];if(!L||!IHNA[a])return "";var e=ihNaBlock(L,b,a),c;if(e)return e;c=ihNaCost(L,b,a);if(c)bizPay("inn",c,"和同業往來");
  if(a==="look"){b.seen=G.day;L.io.pt+=6;b.rel=clamp(b.rel+3,-50,100);}else if(a==="eat")b.rel=clamp(b.rel+15,-50,100);else{b.pact=12;b.war=0;ihNews(L,"你們和"+b.n+"約好，滿了就介紹客人給對方");}return "";
}

/* ================= 房型設計 ================= */
function ihAmCost(L,g,a){return Math.max(1,ihCount(g)-(L.tp[g].am[a]||0))*ihU(IHAM[a].c);}
function ihAmBlock(L,g,a){
  var n=ihCount(g),t=L.tp[g],h=t.am[a]||0;if(!n)return "還沒有這種房間";if(h>=n)return "每一間都有了";if(!h&&ihAms(L,g).length>=IHSLOT[g])return "這種房間最多放 "+IHSLOT[g]+" 樣";return G.money<ihAmCost(L,g,a)?"資金不足":"";
}
function ihAmGo(g,a){var L=v2L("inn");if(!L||!IHAM[a]||!L.tp[g])return "";var e=ihAmBlock(L,g,a);if(e)return e;bizPay("inn",ihAmCost(L,g,a),"房間設施");if(!L.tp[g].am[a])bizXp("inn",.6);L.tp[g].am[a]=ihCount(g);return "";}
function ihAmOff(g,a){var L=v2L("inn");if(L&&L.tp[g])delete L.tp[g].am[a];return "";}
function ihPrice(g,p){var L=v2L("inn");if(L&&L.tp[g]&&IHP[p])L.tp[g].p=+p;return "";}
/* 估一估：這個價位大約住幾成、一間一晚收多少 */
function ihGuess(L,g,p){
  var l=innKeys(),k=l.filter(function(x){return innGrade(x).id===g;})[0];if(!k)return null;function occ(wk){var d=ihDemand(L,wk),f=ihFitAll(L,wk);return clamp(innOcc2(L,wk)/Math.max(.05,d)*(d/Math.max(.05,f))*ihFit(L,g,wk,p),.02,1);}
  var a=occ(false),b=occ(true),r=IHP[p][1]/IHP[L.tp[g].p][1];return {o:(a*5+b*2)/7,v:(a*5*innNight(L,k,innSlot(false))+b*2*innNight(L,k,innSlot(true)))/7*r};
}
function ihBest(L,g){var b=null;IHP.forEach(function(x,i){var q=ihGuess(L,g,i);if(q&&(!b||q.v>b[1]))b=[i,q.v];});return b?b[0]:1;}
/* 上個月（月初看上個月）的房型成績 [可賣, 賣出, 收入] */
function ihTm(L,g){var m=L.tm[g];return m&&m[0]>=5?m:L.tml[g]||m||null;}

/* ================= 服務方案 ================= */
function ihSvCap(L){return 2+L.lv;}
function ihSvCost(k,ef){return ihU(IHSV[k].c*.75*IHEF[ef][1]);}
function ihSvBlock(L,k,ef){
  var S=IHSV[k],n;if(!L.open)return "先開張";if(L.sv.some(function(s){return s.k===k;}))return "已經在做了";if(S.lv>L.lv)return "事業 "+S.lv+" 級";n=S.need?S.need():"";if(n)return n;
  if(L.sv.length>=ihSvCap(L))return "現在最多做 "+ihSvCap(L)+" 種，事業升級可以再多一種";return G.money<ihSvCost(k,ef||0)?"資金不足":"";
}
function ihSvGo(k,ef){
  var L=v2L("inn");ef=+ef;if(!L||!IHSV[k]||!IHEF[ef])return "";var e=ihSvBlock(L,k,ef);if(e)return e;bizPay("inn",ihSvCost(k,ef),"籌備服務");
  var q=own(function(){return clamp(46+IHEF[ef][2]+(roleSkill("recep")-45)*.3+(covOf("rec")-.6)*14+gauss()*7,12,96);});L.sv.push({k:k,st:"prep",d:G.day+IHSV[k].day,q:Math.round(q),p:1,n:0,ln:0,v:0});HOOK.log("開始籌備「"+IHSV[k].n+"」，"+IHSV[k].day+" 天後試營運","");return "";
}
/* 改進：品質變好，再試一週 */
function ihSvUpCost(s){return ihU(IHSV[s.k].c*.4);}
function ihSvUp(k){var L=v2L("inn"),s=L&&L.sv.filter(function(x){return x.k===k;})[0];if(!s||s.st==="prep")return "";if(s.q>=92)return "已經很好了";if(G.day-(s.u||-99)<14)return "兩週才能改一次";var c=ihSvUpCost(s);if(G.money<c)return "資金不足";bizPay("inn",c,"改進服務");s.u=G.day;s.q=clamp(s.q+own(function(){return irand(8,14);}),5,96);if(s.st==="trial")s.d=G.day+7;return "";}
function ihSvLive(k){var L=v2L("inn"),s=L&&L.sv.filter(function(x){return x.k===k;})[0];if(!s||s.st!=="trial")return "";s.st="live";s.d=G.day;bizXp("inn",1.5);G.stats.ihSv=(G.stats.ihSv||0)+1;ihNews(L,"你們推出「"+IHSV[k].n+"」");HOOK.log("「"+IHSV[k].n+"」正式推出","good");return "";}
function ihSvOff(k){var L=v2L("inn");if(L)L.sv=L.sv.filter(function(s){return s.k!==k;});return "";}
function ihSvPrice(k,p){var L=v2L("inn"),s=L&&L.sv.filter(function(x){return x.k===k;})[0];if(s&&IHSP[p])s.p=+p;return "";}
/* 住一晚的客人有幾成會買 */
function ihTake(L,s,S){
  var X=IHSV[s.k];S=S||ihShare(L,false);if(X.need&&X.need())return 0;var a=sum(X.like,function(k){return S[k];});
  return clamp(.5*a*Math.pow(s.q/60,1.2)*Math.pow(IHSP[s.p][1],-1.4)*(ihDone(L,"ally")?1.2:1)*(s.st==="trial"?.5:1),0,.6);
}
function ihSvUnit(L,s){return IHSV[s.k].p*IHSP[s.p][1]*opsMul(.6)*1.25;}
/* 每天的服務收入：回傳 [收入, 成本] */
function ihSvDay(L,sold,wk){
  var S=ihShare(L,wk),a=0,b=0;L.sv.forEach(function(s){if(s.st==="prep")return;var n=sold*ihTake(L,s,S),u=ihSvUnit(L,s),c=IHSV[s.k].p*opsMul(.6)*1.25*IHSV[s.k].cost*(1+Math.max(0,s.q-60)*.003);s.n+=n;s.v+=n*(u-c);a+=n*u;b+=n*c;});return [a,b];
}
ASK.ihtrial={safe:0,rush:0,title:function(a){return "「"+(IHSV[a.ref.k]||{}).n+"」試營運結束了";},
  text:function(a,L){var s=L.sv&&L.sv.filter(function(x){return x.k===a.ref.k;})[0];if(!s)return "這項服務已經停了。";return "這兩週的客人平均給 "+Math.round(s.q)+" 分。有人在意見卡上寫：「"+(s.q>=60?IHSV[s.k].good:IHSV[s.k].bad)+"。」";},
  ch:function(a,L){
    var k=a.ref.k,s=L.sv&&L.sv.filter(function(x){return x.k===k;})[0];if(!L.v2||!s||s.st!=="trial")return IND_NO;
    return [{t:"正式推出",sub:s.q>=60?"客人喜歡，可以放心賣":"評價普通，買的人會比較少",fn:function(){ihSvLive(k);return "櫃台多了一張新的牌子";}},{t:"再改一改",sub:"花 "+fmtMoney(ihSvUpCost(s))+"，品質 +8～14，再試一週",fn:function(){return ihSvUp(k)||"大家圍著桌子，又試做了一次";}},{t:"先不做了",sub:"籌備費不會退",fn:function(){ihSvOff(k);return "東西收進倉庫，也許明年再試";}}];}};

/* ================= 服務創新、商標、認證 ================= */
function ihPtDay(L){var t=L.tn,p=t&&t.sold?t.sold*1.7:0;return .4+.55*Math.sqrt(p)*(.7+.35*covOf("rec"))+.5*cov("innmgr");}
function ihInCost(id){return ihU(IHIN[id].c);}
function ihInBlock(L,id){var X=IHIN[id];if(!X)return "";if(ihDone(L,id))return "做好了";if(L.io.cur===id)return "正在做";if(L.io.cur)return "一次只能做一項";if(X.need&&!ihDone(L,X.need))return "先完成「"+IHIN[X.need].n+"」";return G.money<ihInCost(id)?"資金不足":"";}
function ihInGo(id){var L=v2L("inn");if(!L||!IHIN[id])return "";var e=ihInBlock(L,id);if(e)return e;bizPay("inn",ihInCost(id),"服務創新");L.io.cur=id;ihInDone(L);return "";}
function ihInDone(L){var c=L.io.cur;if(!c||L.io.pt<IHIN[c].pt)return;L.io.pt-=IHIN[c].pt;L.io.done[c]=1;L.io.cur=null;memoClear();bizXp("inn",2+IHIN[c].pt/40);G.stats.ihIn=(G.stats.ihIn||0)+1;HOOK.log("服務創新「"+IHIN[c].n+"」完成了："+IHIN[c].d,"good");HOOK.sfx("good");chron("旅宿完成「"+IHIN[c].n+"」","tech");}
/* 商標 */
function ihMark(L,k){return L.mk.some(function(m){return m.k===k&&m.ok;});}
function ihMkName(k){return IHMK[k]?IHMK[k].n:cfgItem("inn","goods",k).name+"的設計";}
function ihMkCost(k){return ihU(IHMK[k]?IHMK[k].c:3800);}
function ihMkBlock(L,k){if(L.mk.some(function(m){return m.k===k;}))return "已經申請了";if(IHSLOT[k]&&(!ihCount(k)||ihAms(L,k).length<2))return "這種房型先放兩樣設施";return G.money<ihMkCost(k)?"資金不足":"";}
function ihMkGo(k){var L=v2L("inn");if(!L||!IHMK[k]&&!IHSLOT[k])return "";var e=ihMkBlock(L,k);if(e)return e;bizPay("inn",ihMkCost(k),"商標");L.mk.push({k:k,d:G.day+28,ok:0});HOOK.log("送出「"+ihMkName(k)+"」的商標申請，28 天後會有結果","");return "";}
/* 認證 */
function ihStars(L){var n=0;while(n<5&&IHSTAR[n].every(function(q){return q[1](L);}))n++;return n;}
function ihStarNext(L){var n=ihStars(L),l=[],i;for(i=0;i<Math.min(5,Math.max(n,L.star)+1);i++)IHSTAR[i].forEach(function(q){l.push([q[0],q[1](L),i+1]);});return l;}
function ihCtOk(L,k){return k==="star"?ihStars(L)>0:IHCT[k].get(L).every(function(q){return q[1];});}
function ihCtBlock(L,k){
  if(L.ctW[k])return "評審中，還有 "+Math.max(1,L.ctW[k]-G.day)+" 天";var n=ihStars(L);if(L.ct[k]&&L.ct[k]-G.day>56&&!(k==="star"&&n>L.star))return "還有效，到期前兩個月可以複評";
  if(!ihCtOk(L,k))return "條件還沒達成";return G.money<ihU(IHCT[k].c)?"資金不足":"";
}
function ihCtGo(k){var L=v2L("inn");if(!L||!IHCT[k])return "";var e=ihCtBlock(L,k);if(e)return e;bizPay("inn",ihU(IHCT[k].c),"認證與評鑑");L.ctW[k]=G.day+IHCT[k].day;HOOK.log("送出「"+IHCT[k].n+"」的申請，"+IHCT[k].day+" 天後評審","");return "";}
function ihCtDay(L){
  Object.keys(L.ctW).forEach(function(k){
    if(L.ctW[k]>G.day)return;delete L.ctW[k];var X=IHCT[k],n=ihStars(L),first=!L.ct[k];if(!ihCtOk(L,k)){HOOK.log("「"+X.n+"」這次沒有通過，條件要維持到評審那一天","bad");return;}
    L.ct[k]=G.day+IHCT_DAYS;var up=k==="star"?Math.max(0,n-L.star):first?1:0;if(k==="star")L.star=n;G.rep=clamp(G.rep+(k==="host"?2*up:k==="star"?up:0),0,100);if(k==="green"&&up)G.bdim.soc=clamp(G.bdim.soc+4,0,100);
    HOOK.log("拿到「"+X.n+"」"+(k==="star"?"："+n+" 顆星":"")+"！兩年內有效","good");HOOK.sfx("fanfare");if(up)chron("旅宿拿到"+X.n+(k==="star"?" "+n+" 顆星":""),"stage");
  });
  Object.keys(L.ct).forEach(function(k){var left=L.ct[k]-G.day;if(left===56)HOOK.log("「"+IHCT[k].n+"」兩個月後到期，記得申請複評","warn");if(left<=0){delete L.ct[k];if(k==="star")L.star=0;HOOK.log("「"+IHCT[k].n+"」到期了，加成停止","bad");}});
}

/* ================= 供應和應變 ================= */
function ihSup(L,k){return IHSU[k].o[L.su[k]];}
function ihCostM(L,k){return ihSup(L,k)[1]*(1-L.ne[k]);}
function ihFee(L){return ihSup(L,"ota")[1]*(1-L.ne.ota);}
/* 一晚的清洗和備品 */
function ihLinen(L){return .6*ihCostM(L,"lin")+.4*ihCostM(L,"amen");}
function ihSuSet(k,i){var L=v2L("inn");if(!L||!IHSU[k]||!IHSU[k].o[i]||L.su[k]===+i)return "";L.su[k]=+i;L.ne[k]=0;return "";}
function ihNegP(L,k){return clamp(.3+.35*covOf(IHSU[k].out==="bfc"?"rec":IHSU[k].out)+L.rooms*.006,.2,.85);}
function ihNegBlock(L,k){return G.day-L.nd[k]<56?"還要 "+(56-(G.day-L.nd[k]))+" 天才能再談":L.ne[k]>=.195?"已經談到最低了":"";}
function ihNeg(k){var L=v2L("inn");if(!L||!IHSU[k])return "";var e=ihNegBlock(L,k);if(e)return e;L.nd[k]=G.day;own(function(){if(chance(ihNegP(L,k))){L.ne[k]=Math.min(.2,L.ne[k]+rand(.04,.08));HOOK.log(ihSup(L,k)[0]+"答應算便宜一點，現在 −"+pct(L.ne[k]),"good");}else HOOK.log(ihSup(L,k)[0]+"說：「現在什麼都漲，我也沒辦法。」","");});return "";}
var IHRK={sale:{n:"淡季促銷",c:420,day:28,d:"四週內，淡季的客人 +6%"},storm:{n:"颱風準備",c:500,day:140,d:"備好水和手電筒、幫客人免費改期，颱風天的取消少一半。這一季都有效"},reply:{n:"回覆每一則評論",c:260,day:28,d:"四週內，評價會往上 3 分"},mask:{n:"加強消毒",c:900,day:140,d:"疫情的時候，客人比較敢來"}};
function ihRkGo(k){var L=v2L("inn"),R=IHRK[k];if(!L||!R)return "";if(L.rk[k]>G.day)return "還有 "+(L.rk[k]-G.day)+" 天";var c=ihU(R.c);if(G.money<c)return "資金不足";bizPay("inn",c,"應變措施");L.rk[k]=G.day+R.day;return "";}

/* ================= 給 sys-inn2.js 用的加成 ================= */
function ihDir(L){return (ihDone(L,"memb")?.08:0)+(ihMark(L,"name")?.03:0);}
function ihCleanM(L){return (ihDone(L,"disp")?1.15:1)*(ihLive(L,"late")?IHSV.late.clean:1)*(ihLive(L,"pet")?IHSV.pet.clean:1);}
function ihPowerM(L){return (ihDone(L,"rctl")?.8:1)*(L.ct.green?.95:1);}
function ihCancelM(L){return (ihDone(L,"elock")?.85:1)*(G.wx==="storm"&&L.rk.storm>G.day?.5:1);}
function ihSvRv(L){var l=L.sv.filter(function(s){return s.st==="live";});return clamp(sum(l,function(s){return (s.q-55)*.05;}),-5,5);}
function ihGoal(L){return (ihDone(L,"std")?2:0)+(ihDone(L,"mann")?2:0)+ihSup(L,"lin")[2]+ihSup(L,"amen")[2]+(innBrk(L)?ihSup(L,"food")[2]:0)+ihSvRv(L)+(L.rk.reply>G.day?3:0);}
/* 評價分成五項，讓玩家知道要改哪裡 */
function ihDims(L){
  var d=L.rooms?L.dk.length/L.rooms:0;return [
    ["清潔",clamp(66-d*75+(covOf("hkp")-.6)*25+(ihDone(L,"std")?8:0)+ihSup(L,"lin")[2]*3+ihSup(L,"amen")[2],5,99),"多找房務人員、換好一點的洗滌"],
    ["服務",clamp(60+(covOf("rec")-.6)*45+(roleSkill("recep")-45)*.5+(ihDone(L,"mann")?8:0)+7*cov("nite")+ihSvRv(L)*2,5,99),"多找櫃台接待，或改進服務方案"],
    ["設施",clamp(48+(innComfort(L)-1)*30-L.wr*.45+(ihSpa(L)?10:0)+(L.rooms?sum(innKeys(),function(k){return ihAms(L,innGrade(k).id).length;})/L.rooms*5:0),5,99),"整修客房，或替房型加設施"],
    ["地點",clamp(60+(indItem("parkc")?6:0)+(ihLive(L,"shut")?9:0)+(ihLive(L,"tour")?5:0)+(ihDone(L,"ally")?8:0),5,99),"放停車格、開機場接送、和附近的店合作"],
    ["划算",clamp(72-(ihOurP(L)-1)*55+(innBrk(L)?5:0),5,99),"價錢調低一點，或多給一點東西"]];
}

/* ================= 每天、每週、每月 ================= */
function ihDay(L){
  L.sv.slice().forEach(function(s){
    if(s.st==="prep"&&G.day>=s.d){s.st="trial";s.d=G.day+14;HOOK.log("「"+IHSV[s.k].n+"」開始試營運，兩週後看客人怎麼說","");}
    else if(s.st==="trial"&&G.day>=s.d&&!faAsked("ihtrial")){s.d=G.day+7;bizAsk("inn","ihtrial",{k:s.k},6);}
  });
  L.io.pt+=ihPtDay(L);ihInDone(L);ihCtDay(L);
  L.mk.forEach(function(m){if(!m.ok&&G.day>=m.d){m.ok=1;HOOK.log("「"+ihMkName(m.k)+"」登記成商標了","good");bizXp("inn",1);}});
}
function ihWeek(L){
  ihNbWeek(L);L.sv.forEach(function(s){if(s.st==="live"&&s.q>50)s.q-=.22;});if(ihDone(L,"soci"))G.brand=clamp(G.brand+.2,0,100);if(ihMark(L,"name"))G.brand=clamp(G.brand+.05,0,100);
  var ph=ihLive(L,"photo");if(ph)G.brand=clamp(G.brand+IHSV.photo.bra*ph.q/60,0,100);
}
function ihMonth(L){L.tml=L.tm;L.tm={};L.sv.forEach(function(s){s.ln=Math.round(s.n);s.n=0;});IHSU_KEYS.forEach(function(k){L.ne[k]=Math.max(0,L.ne[k]-.004);});}
/* 評價被扣的時候，有客訴流程只扣一半 */
function ihHurt(L,v){return v<0&&L.v2&&ihDone(L,"cplt")?v*.5:v;}
/* 包棟方案：旅宿的訂單報酬 +10% */
var _i3Dress=dressOffer;dressOffer=function(o){_i3Dress(o);var L=o.biz==="inn"&&v2L("inn");if(L&&L.sv&&ihLive(L,"whole"))o.pay=Math.round(o.pay*1.1/100)*100;};
/* 沒做軟體的旅宿：後期升級要的「專利」「產業標準」，改看商標和認證 */
var _i3Reqs=stageReqs;stageReqs=function(i){
  var l=_i3Reqs(i),L=v2L("inn"),q=STAGES[i]&&STAGES[i].req;if(v2co()!=="inn"||swOn()||!q)return l;
  l.forEach(function(x){var n;if(q.patents&&/項專利$/.test(x.t)){n=L.mk.filter(function(m){return m.ok;}).length;x.t="登記 5 個商標";x.ok=n>=5;x.v=n+" 個";}if(q.standards&&/項產業標準$/.test(x.t)){n=Object.keys(L.ct).length;x.t="同時有 3 種品質認證";x.ok=n>=3;x.v=n+" 種";}});return l;
};
