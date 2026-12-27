"use strict";
/* ================= 旅宿新玩法（五）：競爭和班表 =================
   內容和數字在 data-inn3.js，畫面在 ui-inn4.js。做法是接在 sys-inn3.js 的 ihDemand（客人）、ihRent（房租）、ihGoal（評價）、ihCleanM（打掃）後面。
   L.cp 競爭：re 有人降價時怎麼應對、ad 訂房網站廣告、mv／mvD 搶客手段到哪一天／哪一天用的、
        du 口碑對決 {n 對手, i 比到第幾項, me, op 各贏幾項, up 這週有沒有加把勁, h 每一項的結果}、duD 上次比完的日子、fame 名聲加成到哪一天、
        bd 上次有人來問包棟的日子、bw／bl 搶到／沒搶到幾張、dw／dl 口碑贏／輸幾次
   L.sh 班表：on 有沒有照表上班、r {員工編號:"EEEOOEE"} 一到日、x 臨時請假 [[員工編號, 哪一天]]。關掉就跟以前一樣，大家自己喬。
        au 有館長的時候，每週自動重排 */
function ihcNew(){return {re:0,ad:0,mv:{},mvD:{},du:null,duD:-99,fame:0,bd:-99,bw:0,bl:0,dw:0,dl:0};}
var _c6Init=ihInit;ihInit=function(L){_c6Init(L);L.cp=ihcNew();L.sh={on:0,au:0,r:{},x:[]};};
var _c6Fix=ihFix;ihFix=function(L){
  var c0=L.cp,s0=L.sh,Z=ihcNew(),C,S;_c6Fix(L);C=L.cp=isObj(c0)?c0:Z;
  if(!IHRE[C.re])C.re=0;if(!IHAD[C.ad])C.ad=0;["mv","mvD"].forEach(function(f){if(!isObj(C[f]))C[f]={};Object.keys(C[f]).forEach(function(k){if(!IHMV[k]||!isFinite(C[f][k])||typeof C[f][k]!=="number")delete C[f][k];});});
  ["duD","bd"].forEach(function(f){C[f]=numOr(C[f],-99);});["fame","bw","bl","dw","dl"].forEach(function(f){C[f]=numOr(C[f],0,0);});
  var d=C.du;if(!isObj(d)||typeof d.n!=="string"||!Array.isArray(d.h))C.du=null;else{d.h=d.h.filter(function(x){return Array.isArray(x)&&x.length===2&&x.every(function(v){return typeof v==="number"&&isFinite(v);});}).slice(0,4);d.i=d.h.length;d.me=d.h.filter(function(x){return x[0]>=x[1];}).length;d.op=d.i-d.me;d.up=d.up?1:0;}
  S=L.sh=isObj(s0)?s0:{on:0,au:0,r:{},x:[]};S.on=S.on?1:0;S.au=S.au?1:0;if(!isObj(S.r))S.r={};Object.keys(S.r).forEach(function(i){if(typeof S.r[i]!=="string"||!/^[MENO]{7}$/.test(S.r[i]))delete S.r[i];});
  S.x=(Array.isArray(S.x)?S.x:[]).filter(function(x){return Array.isArray(x)&&x.length===2&&isFinite(x[0])&&isFinite(x[1]);}).slice(0,20);
};
function ihcOn(){var L=v2L("inn");return L&&L.open&&L.cp?L:null;}

/* ================= 搶客人 ================= */
function ihcWar(L){return L.nb.filter(function(b){return b.war>0;});}
function ihcMv(L,m){return L.cp.mv[m]>G.day;}
/* 訂房網站的排名分數和名次 */
function ihcOtaS(L){return clamp((L.rv-40)/50,0,1)*.5+L.occ*.2+IHAD[L.cp.ad][1]+[0,.03,.07][L.su.ota];}
function ihcOtaRank(L){return Math.max(1,Math.round(IHOTA.all-(IHOTA.all-1)*Math.pow(clamp(ihcOtaS(L)/.95,0,1),1.1)));}
function ihcOtaX(L){return L.ota?clamp((ihcOtaS(L)-IHOTA.mid)*IHOTA.k,IHOTA.lo,IHOTA.hi):0;}
function ihcAdCost(L,i){return Math.round(IHAD[i===undefined?L.cp.ad:i][2]*Math.max(1,L.rooms)*opsMul(.6)/10)*10;}
/* 客人的倍數 */
function ihcDem(L){
  var v=1+ihcOtaX(L)+(L.cp.fame>G.day?.04:0);if(ihcWar(L).length)v+=IHRE[L.cp.re].dem;
  IHMV_KEYS.forEach(function(m){if(ihcMv(L,m))v+=IHMV[m].dem;});return clamp(v,.85,1.35);
}
function ihcRentX(L){var v=1;if(ihcWar(L).length)v-=IHRE[L.cp.re].rent;IHMV_KEYS.forEach(function(m){if(IHMV[m].rent&&ihcMv(L,m))v+=IHMV[m].rent;});return v;}
var _c6Dem=ihDemand;ihDemand=function(L,wk){return _c6Dem(L,wk)*(L.cp?ihcDem(L):1);};
var _c6Rent=ihRent;ihRent=function(L){return _c6Rent(L)*(L.cp?ihcRentX(L):1);};
var _c6Goal=ihGoal;ihGoal=function(L){return _c6Goal(L)+(L.cp&&ihcWar(L).length?IHRE[L.cp.re].rv:0)+ihsGoal(L);};
var _c6Clean=ihCleanM;ihCleanM=function(L){return _c6Clean(L)*ihsClean(L);};

function ihcReSet(i){var L=ihcOn();if(L&&IHRE[i])L.cp.re=+i;return "";}
function ihcAdSet(i){var L=ihcOn();if(!L||!IHAD[i])return "";if(+i&&!L.ota)return "先打開訂房網站";if(+i&&!L.cp.ad&&G.money<ihcAdCost(L,i))return "資金不足";L.cp.ad=+i;return "";}
function ihcMvCost(m){return ihU(IHMV[m].c);}
function ihcMvBlock(L,m){
  var M=IHMV[m],d=L.cp.mvD[m];if(ihcMv(L,m))return "正在進行";if(d!==undefined&&G.day-d<M.cd)return "還要 "+(M.cd-(G.day-d))+" 天才能再用";
  var e=M.need?M.need(L):"";return e||(G.money<ihcMvCost(m)?"資金不足":"");
}
function ihcMvGo(m){
  var L=ihcOn(),M=IHMV[m];if(!L||!M)return "";var e=ihcMvBlock(L,m);if(e)return e;bizPay("inn",ihcMvCost(m),"搶客活動");L.cp.mv[m]=G.day+M.day;L.cp.mvD[m]=G.day;memoClear();bizXp("inn",.6);
  if(M.rel)L.nb.forEach(function(b){b.rel=clamp(b.rel+M.rel,-50,100);});
  if(M.war)own(function(){L.nb.forEach(function(b){if(b.war<=0&&b.pact<=0&&(b.s==="cheap"||b.s==="plain")&&chance(M.war)){b.war=irand(3,5);ihNews(L,b.n+"看到你們打折，也跟著降價了");}});});
  if(m==="kol"){if(L.rv>=60){L.rv=clamp(L.rv+1.5,5,99);G.brand=clamp(G.brand+.8,0,100);HOOK.log("部落客寫：「我本來只訂一晚。」文章被轉了很多次","good");}else{L.rv=clamp(L.rv+ihHurt(L,-1.5),5,99);L.cp.mv[m]=G.day+7;HOOK.log("部落客照實寫了：「房間還可以，服務還要再加油。」","bad");}}
  return "";
}

/* ================= 口碑對決：五週比五項 ================= */
function ihcFoe(L){var d=L.cp.du;return d?L.nb.filter(function(b){return b.n===d.n;})[0]||null:null;}
/* 對手的五項分數：評價加上那種旅宿的強弱 */
function ihcFoeDims(b){var o=IHDU.st[b.s]||IHDU.st.plain,c=0;for(var i=0;i<b.n.length;i++)c+=b.n.charCodeAt(i);return o.map(function(v,i){return clamp(b.rv+v+(c*(i+3)%7-3),5,99);});}
function ihcMine(L){return ihDims(L).map(function(x){return x[1];});}
/* 五項裡面，現在大概會贏幾項 */
function ihcLead(L,b){var a=ihcMine(L);return ihcFoeDims(b).filter(function(v,i){return a[i]>=v;}).length;}
function ihcDuCost(){return ihU(IHDU.c);}
function ihcDuBlock(L,b){
  if(L.cp.du)return "正在跟"+L.cp.du.n+"比";var w=IHDU.cd-(G.day-L.cp.duD);if(w>0)return "還要 "+w+" 天才能再比";
  return b&&b.pact>0?"你們說好要互相介紹客人":G.money<ihcDuCost()?"資金不足":"";
}
function ihcDuGo(i){
  var L=ihcOn(),b=L&&L.nb[i];if(!b)return "";var e=ihcDuBlock(L,b);if(e)return e;bizPay("inn",ihcDuCost(),"口碑對決");
  L.cp.du={n:b.n,i:0,me:0,op:0,up:0,h:[]};ihNews(L,"大家開始拿你們跟"+b.n+"比較");HOOK.log("跟"+b.n+"的口碑對決開始了，五週比五項，先看"+IHDU.n[0],"");return "";
}
function ihcPushBlock(L){return !L.cp.du?"還沒開始比":L.cp.du.up?"這週已經加把勁了":G.money<ihU(IHDU.push)?"資金不足":"";}
function ihcPush(){var L=ihcOn();if(!L)return "";var e=ihcPushBlock(L);if(e)return e;bizPay("inn",ihU(IHDU.push),"口碑對決");L.cp.du.up=1;return "";}
function ihcDuWeek(L){
  var C=L.cp,d=C.du,b=ihcFoe(L);if(!d)return;
  if(!b){C.du=null;C.duD=G.day;HOOK.log(d.n+"歇業了，口碑對決沒有比完","");return;}
  var a=ihcMine(L)[d.i]+(d.up?IHDU.up:0)+gauss()*4,o=ihcFoeDims(b)[d.i]+gauss()*4,w=a>=o,nm=IHDU.n[d.i];d.h.push([Math.round(a),Math.round(o)]);if(w)d.me++;else d.op++;d.i++;d.up=0;
  if(d.i<5){HOOK.log("口碑對決第 "+d.i+" 週比"+nm+"："+(w?"你們贏了":b.n+"贏了")+"，現在 "+d.me+" 比 "+d.op+"。下週比"+IHDU.n[d.i],w?"good":"");return;}
  C.du=null;C.duD=G.day;
  if(d.me>=3){C.dw++;b.rv=clamp(b.rv-3,30,95);L.rv=clamp(L.rv+2.5,5,99);G.brand=clamp(G.brand+.8,0,100);C.fame=G.day+56;bizXp("inn",2);ihNews(L,"你們的口碑比"+b.n+"好，"+d.me+" 比 "+d.op);HOOK.log("口碑對決贏了"+b.n+"，"+d.me+" 比 "+d.op+"！接下來八週客人會多一點","good");HOOK.sfx("fanfare");}
  else{C.dl++;b.rv=clamp(b.rv+1.5,30,95);L.rv=clamp(L.rv+ihHurt(L,-1.5),5,99);ihNews(L,b.n+"的口碑比你們好，"+d.op+" 比 "+d.me);HOOK.log("口碑對決輸給"+b.n+"，"+d.me+" 比 "+d.op+"。看看輸在哪幾項","bad");}
}

/* ================= 包棟搶單 ================= */
/* 有沒有一段日子，房間夠給他們包 */
function ihcFree(d,n){var all=innKeys().length,m=0;for(var i=0;i<n;i++)m=Math.max(m,ihBooked(d+i));return all-m;}
function ihcBidMake(L){
  var all=innKeys().length,g=0,d,n,r;if(all<3)return null;
  do{d=G.day+irand(10,24);n=irand(1,2);r=Math.max(2,Math.round(all*rand(.6,1)));}while(ihcFree(d,n)<r&&++g<10);if(ihcFree(d,n)<r)return null;
  var v=0;for(var i=0;i<n;i++)v+=ihOrdNight(L,d+i)*r;var f=L.nb.map(function(b,i){return [i,Math.abs(b.rm-r)+rnd()*12];}).sort(function(a,b){return a[1]-b[1];}).slice(0,2).map(function(x){return L.nb[x[0]].n;});
  return {k:irand(0,IHBB.length-1),d:d,n:n,r:r,v:Math.max(100,Math.round(v*1.12*(roomsOf("banq").length?1.15:1)/10)*10),f:f};
}
function ihcBidP(L,a,i){
  var l=L.nb.filter(function(b){return a.f.indexOf(b.n)>=0;}),av=l.length?sum(l,function(b){return b.rv+(b.war>0?4:0);})/l.length:55;
  return clamp(.5+(L.rv-av)*.013+(1-IHBP[i][2])*1.9+(covOf("rsv")-.5)*.16+(ihLive(L,"whole")?.1:0),.08,.92);
}
function ihcBidPay(a,i){return Math.round(a.v*IHBP[i][1]/10)*10;}
function ihcBidGo(L,a,i){
  var B=IHBB[a.k];if(!B||a.d<=G.day||ihcFree(a.d,a.n)<a.r){L.cp.bl++;return "那幾天的房間已經給別人了，只好說抱歉";}
  if(!own(function(){return chance(ihcBidP(L,a,i));})){L.cp.bl++;var w=own(function(){return pick(a.f);})||"別家";ihNews(L,B[0]+"的包棟被"+w+"搶走了");HOOK.log(B[0]+"最後選了"+w,"bad");return B[0]+"最後選了"+w+"。";}
  var n=G.offers.length;addOffer(0,"in2_tour");if(G.offers.length<=n)return "對方改變主意了";var o=G.offers.pop();
  o.tpl=TPL[B[2]]?B[2]:o.tpl;o.name="包棟";o.client=B[0];o.expire=5;delete o.pack;delete o.ser;delete o.pitch;o.bid=0;o.st={d:a.d,n:a.n,r:a.r,pol:"std",x:1};o.pay=ihcBidPay(a,i);G.offers.push(o);memoClear();
  var e=acceptOffer(o.id);if(e){G.offers=G.offers.filter(function(x){return x!==o;});L.cp.bl++;return e;}
  if(IHBP[i][3])bizPay("inn",ihU(IHBP[i][3]),"歡迎晚會");L.cp.bw++;bizXp("inn",1.5);HOOK.sfx("deal");return "搶到了！"+B[0]+"要來住，訂金已經收到";
}
ASK.ihbid={safe:1,rush:2,title:function(a){return (IHBB[a.ref.k]||IHBB[0])[0]+"想包下 "+a.ref.r+" 間房";},
  text:function(a){var r=a.ref;return (IHBB[r.k]||IHBB[0])[1]+"。"+ihDate(r.d)+" 入住 "+r.n+" 晚。"+(r.f.length?r.f.join("、")+"也在搶。":"");},
  ch:function(a,L){
    if(!L.cp||!IHBB[a.ref.k])return IND_NO;return IHBP.map(function(P,i){return {t:P[0],sub:fmtMoney(ihcBidPay(a.ref,i))+(P[3]?"，晚會花 "+fmtMoney(ihU(P[3])):"")+"，"+pct(ihcBidP(L,a.ref,i))+" 會選你們",fn:function(){return ihcBidGo(L,a.ref,i);}};}).concat([{t:"這次不搶",sub:"把房間留給散客",fn:function(){return "祝他們玩得開心";}}]);}};
function ihcBidWeek(L){
  if(G.day-L.cp.bd<20||faAsked("ihbid"))return;own(function(){if(!chance(.45))return;var r=ihcBidMake(L);if(!r)return;L.cp.bd=G.day;bizAsk("inn","ihbid",r,5);});
}

/* ================= 班表 ================= */
/* 要排班的人 */
function ihsL(){var L=ihcOn();return L&&L.sh.on?L:null;}
function ihsWho(role){return G.staff.filter(function(s){return role?s.role===role:!!IHSR[s.role];});}
function ihsAb(s){return .4+s.skill/75;}                                                     // 能力 45 的人算一個人手
function ihsRow(L,s){return L.sh.r[s.id]||"";}
/* 那個人在星期 w（0 是週一）上什麼班；day 有給的話，臨時請假也算 */
function ihsAt(L,s,w,day){var c=ihsRow(L,s).charAt(w)||"O";return day!==undefined&&L.sh.x.some(function(x){return x[0]===s.id&&x[1]===day;})?"O":c;}
function ihsWork(row){return row.replace(/O/g,"").length;}
/* 喜歡的班：夜貓子喜歡晚一點，其他人各有各的習慣 */
function ihsLike(s){return s.role!=="recep"?"":has(s,"night")?"N":["M","E",""][s.id%3];}
/* 一段班要幾個人手 */
function ihsNeed(L,w,c){return Math.max(.6,(4+L.rooms*1.7)/36*2.1*IHSN.need[c]*IHSD.desk[w]);}
/* 櫃台顧得好不好，0～1。f(s) 回傳那個人那天的班 */
function ihsDesk(L,w,l,f){
  var g={M:0,E:0,N:0};l.forEach(function(s){var c=f(s);if(g[c]!==undefined)g[c]+=ihsAb(s);});
  return sum(["M","E","N"],function(c){return IHSN.w[c]*Math.min(1,g[c]/ihsNeed(L,w,c));});
}
function ihsDeskL(){return ihsWho().filter(function(s){return s.role!=="maid";});}
/* 自己喬班的話，大概會有多好。人越少，本來就顧不到那麼多 */
function ihsBase(L){var n=0;IHSD.desk.forEach(function(_,w){["M","E","N"].forEach(function(c){n+=ihsNeed(L,w,c);});});return IHSN.mid*Math.min(1,sum(ihsDeskL(),ihsAb)*5/n);}
function ihsPlus(L,d){return (d-ihsBase(L))*IHSN.k;}
/* 今天的櫃台對評價的影響，今天的房務打掃得多快 */
function ihsGoal(L){
  if(!L.sh||!L.sh.on)return 0;var l=ihsDeskL().filter(present);return ihsPlus(L,ihsDesk(L,G.dow,l,function(s){return ihsAt(L,s,G.dow,G.day);}));
}
function ihsCleanX(v){return 1+(v-IHSN.bed)*IHSN.bk;}
function ihsClean(L){
  if(!L.sh||!L.sh.on)return 1;var l=ihsWho("maid"),t=sum(l,ihsAb);if(!t)return 1;                       // 看整週排得好不好；有人臨時請假，那天會慢一點
  return ihsCleanX(ihsWeekBed(L,L.sh.r))*(1-.5*sum(l,function(s){return L.sh.x.some(function(x){return x[0]===s.id&&x[1]===G.day;})?ihsAb(s):0;})/t);
}
/* 七天加起來，f 拿得到是第幾天 */
function ihsSum(a,f){var v=0;a.forEach(function(x,w){v+=f(x,w);});return v;}
/* 整週的分數：櫃台顧得好不好、房務有沒有排在忙的日子 */
function ihsWeekDesk(L,rows){
  var l=ihsDeskL(),W=sum(IHSD.desk,function(x){return x;});return l.length?ihsSum(IHSD.desk,function(x,w){return x*ihsDesk(L,w,l,function(s){return (rows[s.id]||"").charAt(w)||"O";});})/W:0;
}
function ihsWeekBed(L,rows){
  var l=ihsWho("maid"),t=sum(l,ihsAb);if(!t)return 0;var N=sum(IHSD.bed,function(x){return x;})/7;
  return ihsSum(IHSD.bed,function(x,w){var c=sum(l,function(s){return (rows[s.id]||"").charAt(w)==="M"?ihsAb(s)*1.4:0;})/t;return Math.min(x/N,c);})/7;
}
/* 連休兩天、班別固定的所有排法 */
function ihsOpts(role){
  var o=[];IHSR[role].filter(function(c){return c!=="O"&&!(role==="nite"&&c==="E");}).forEach(function(c){for(var d=0;d<7;d++){var r="";for(var w=0;w<7;w++)r+=w===d||w===(d+1)%7?"O":c;o.push(r);}});return o;
}
/* 一週有幾天櫃台有人 */
function ihsDays(rows){var l=ihsDeskL(),n=0;for(var w=0;w<7;w++)if(l.some(function(s){return (rows[s.id]||"OOOOOOO").charAt(w)!=="O";}))n++;return n;}
/* 替一個人找最有幫助的一種班 */
function ihsBest(L,s,rows){
  var b=null,lk=ihsLike(s),old=rows[s.id];ihsOpts(s.role).forEach(function(r){
    rows[s.id]=r;var v=(s.role==="maid"?ihsWeekBed(L,rows):ihsWeekDesk(L,rows)+.03*ihsDays(rows))+(lk&&r.indexOf(lk)>=0?.004:0);if(!b||v>b[1]+1e-9)b=[r,v];});
  if(old===undefined)delete rows[s.id];else rows[s.id]=old;return b[0];
}
/* 幫我排：一個一個排進去，再整個檢查一次 */
function ihsAuto(L){
  var rows={},l=ihsWho().sort(function(a,b){return b.skill-a.skill||a.id-b.id;});for(var k=0;k<2;k++)l.forEach(function(s){rows[s.id]=ihsBest(L,s,rows);});
  /* 櫃台兩個人互換，都比較喜歡就換 */
  var q=ihsWho("recep");function lk(s,r){return ihsFeel(s,r)[0];}q.forEach(function(a,i){q.slice(i+1).forEach(function(b){var x=rows[a.id],y=rows[b.id],v=ihsWeekDesk(L,rows);if(x===y||lk(a,y)+lk(b,x)<=lk(a,x)+lk(b,y)+.01)return;rows[a.id]=y;rows[b.id]=x;if(ihsWeekDesk(L,rows)<v-.03){rows[a.id]=x;rows[b.id]=y;}});});L.sh.r=rows;memoClear();
}
/* 新來的人自動補進班表，離職的拿掉 */
function ihsSync(L){
  var ids={},n=0;ihsWho().forEach(function(s){ids[s.id]=1;});Object.keys(L.sh.r).forEach(function(i){if(!ids[i])delete L.sh.r[i];});
  ihsWho().forEach(function(s){if(!L.sh.r[s.id]){L.sh.r[s.id]=ihsBest(L,s,L.sh.r);n++;}});L.sh.x=L.sh.x.filter(function(x){return ids[x[0]]&&x[1]>=G.day;});return n;
}
function ihsToggle(){var L=ihcOn();if(!L)return "";if(!L.sh.on&&!ihsWho().length)return "還沒有要排班的人";L.sh.on=L.sh.on?0:1;if(L.sh.on){if(!Object.keys(L.sh.r).length)ihsAuto(L);ihsSync(L);}return "";}
/* 點一格換一種班。一週至少要休一天 */
function ihsCell(id,w){
  var L=ihsL(),s=findStaff(+id);if(!L||!s||!IHSR[s.role]||!(w>=0&&w<7))return "";ihsSync(L);var r=ihsRow(L,s),l=IHSR[s.role],c=l[(l.indexOf(r.charAt(w))+1)%l.length],q=r.slice(0,+w)+c+r.slice(+w+1);
  if(ihsWork(q)>6)return s.name+"一週至少要休一天";L.sh.r[s.id]=q;return "";
}
/* 一個人這週的班好不好睡：回傳 [士氣, 疲勞, 原因] */
function ihsFeel(s,r){
  var m=0,f=0,t=[],n=ihsWork(r),lk=ihsLike(s),i,q=0,two=false;
  for(i=0;i<7;i++){var a=r.charAt(i),b=r.charAt((i+1)%7);if(a==="O"&&b==="O")two=true;if(a==="E"&&b==="M"||a==="N"&&(b==="M"||b==="E"))q++;}
  if(two){m+=.6;f-=4;t.push("連休兩天");}if(q){m-=.4*q;f+=3*q;t.push("下班沒多久又上班 "+q+" 次");}if(n>5){m-=.8;f+=6;t.push("加班一天");}if(n<4)t.push("這週班很少");
  if(lk&&n){var k=r.split(lk).length-1;if(k>=n*.6){m+=.4;t.push("喜歡"+IHSH[lk].n);}else if(k<n*.2){m-=.3;t.push("比較想上"+IHSH[lk].n);}}
  if(s.role!=="nite"&&r.split("N").length>3&&!has(s,"night")){f+=4;t.push("大夜班太多");}
  if(r.charAt(5)!=="O"&&r.charAt(6)!=="O"){m-=.25;t.push("週末都在上班");}
  return [m,f,t];
}
function ihsOt(L){return Math.round(sum(ihsWho(),function(s){return Math.max(0,ihsWork(ihsRow(L,s))-5)*s.wage/28*IHSN.ot;}));}
ASK.ihswap={safe:0,rush:2,title:function(a){var s=findStaff(a.ref.s);return (s?s.name:"同事")+"想請一天假";},
  text:function(a){var s=findStaff(a.ref.s);return s?IHSW[a.ref.t%IHSW.length].replace("{a}",s.name).replace("{d}",ihDate(a.ref.d))+"。":"這位同事已經離職了。";},
  ch:function(a,L){
    var r=a.ref,s=findStaff(r.s);if(!s||!L.sh||r.d<=G.day)return IND_NO;function mo(v){s.mor=clamp(s.mor+v,0,100);}
    return [{t:"好，那天休假",sub:"那天少一個人，"+s.name+"的士氣 +6",fn:function(){L.sh.x.push([s.id,r.d]);mo(6);return s.name+"說會帶點心回來";}},{t:"找人代班",sub:"代班費 "+fmtMoney(ihU(100))+"，人手不變，士氣 +5",fn:function(){bizPay("inn",ihU(100),"代班費");mo(5);return "隔壁班的同事說沒問題";}},{t:"這次不行",sub:s.name+"的士氣 −6",fn:function(){mo(-6);return s.name+"說「好」，聲音很小";}}];}};
function ihsWeek(L){
  if(!L.sh.on)return;if(staffOf("innmgr").length&&L.sh.au)ihsAuto(L);ihsSync(L);
  ihsWho().forEach(function(s){var r=ihsFeel(s,ihsRow(L,s));s.mor=clamp(s.mor+r[0],0,100);s.fat=clamp(s.fat+r[1],0,100);});var o=ihsOt(L);if(o)bizPay("inn",o,"加班費");
  if(!faAsked("ihswap"))own(function(){
    if(!chance(.16))return;var l=ihsWho().filter(present),s=l.length?pick(l):null,d=G.day+irand(4,9),w=ihDow(d);if(s&&ihsAt(L,s,w,d)!=="O")bizAsk("inn","ihswap",{s:s.id,d:d,t:irand(0,IHSW.length-1)},3,-1);});
}

/* ================= 每天、每週 ================= */
var _c6Day=ihDay;ihDay=function(L){
  _c6Day(L);if(!L.cp)return;if(L.sh.on)ihsSync(L);if(!L.ota)L.cp.ad=0;
  if(ihcWar(L).length&&IHRE[L.cp.re].cost&&L.oc.length)bizPay("inn",IHRE[L.cp.re].cost*L.oc.length*opsMul(.6),"送客人的點心");
};
var _c6Week=ihWeek;ihWeek=function(L){
  _c6Week(L);if(!L.cp)return;var R=IHRE[L.cp.re];if(L.cp.ad)bizPay("inn",ihcAdCost(L),"訂房網站廣告");
  if(R.more)own(function(){ihcWar(L).forEach(function(b){if(chance(R.more))b.war=Math.min(6,b.war+1);});});
  ihcDuWeek(L);ihcBidWeek(L);ihsWeek(L);memoClear();
};

/* ================= 競爭的對戰：條件改成這一行做得到的 =================
   原本要有專利、硬體、平台產品才能打的類型，旅宿改看自己的東西。別的行業不變。 */
FFWROLE.inn={prod:["recep","maid","bfcook","innmgr"],price:["resv","innmgr"],brand:["innbr","recep"],client:["resv","recep","innmgr"],chan:["resv","innbr"],talent:["innmgr"],tech:["innbr","fixer"],supply:["maid","fixer","bfcook"],eco:["innbr","innmgr"]};
var WDNEED={
  inn:{client:[function(){return staffOf("resv").length>0;},"要先有訂房專員"],talent:[function(){return roomsOf("staffrm").length>0;},"要先有員工休息室"],tech:[function(L){return L.mk.some(function(m){return m.ok;});},"要先登記一個商標"],supply:[function(){return roomsOf("laundry").length>0;},"要先有洗衣房"],eco:[function(L){return ihDone(L,"ally");},"要先完成「在地聯盟」"]}
};
/* 原本的解鎖條件，對到上面哪一種 */
var WDUNL={patent:"tech",hw:"supply",plat:"eco",oss:"eco"};
function wdOpenL(){return wdPure()&&wdKey()==="inn"?ihcOn():null;}
var _c6Type=typeBlock;typeBlock=function(ty){var L=wdOpenL(),n=L&&WDNEED[wdKey()][ty];return n&&WTYPE[ty].lv<=W().lv?n[0](L)?"":n[1]:_c6Type(ty);};
var _c6Unl=hasUnl;hasUnl=function(u){var L=WDUNL[u]&&wdOpenL();return L?!!WDNEED[wdKey()][WDUNL[u]][0](L):_c6Unl(u);};
var _c6Main=mainBlock;mainBlock=function(k){var e=_c6Main(k),u=WMAIN[k].u;return e&&e===WUNL[u]&&WDUNL[u]&&wdOpenL()?WDNEED[wdKey()][WDUNL[u]][1]:e;};

/* ================= 顧問 ================= */
var _c6Adv=advisors;advisors=function(){
  var l=_c6Adv(),L=ihL();if(!L||!L.open||!L.cp)return l;var w=ihcWar(L);
  if(w.length&&!L.cp.re)l.push({who:"旅宿顧問",t:"附近有 "+w.length+" 家在降價",why:"他們的房間變便宜，客人會被搶走一些",eff:"到「競爭 → 搶客人」選好要怎麼應對",tab:"war",lv:1});
  if(L.sh.on){var d=ihsWeekDesk(L,L.sh.r);if(ihsPlus(L,d)<-1)l.push({who:"人事顧問",t:"櫃台常常沒有人",why:"這週的班表，櫃台只顧得到 "+pct(d),eff:"到「員工 → 班表」按「幫我排」，或多請一位櫃台",tab:"staff",lv:2});}
  return l.sort(function(a,b){return b.lv-a.lv;});
};
