"use strict";
/* ================= 高樓：蓋樓、出租、頂樓、事件 =================
   1～4 樓是裙樓，規則和以前一樣（sys-core.js、sys-stairs.js）。5 樓以上是塔樓：比較瘦，要先做準備，蓋的時候要花時間。電梯在 sys-lift.js。
   G.tow：pl 塔樓的位置和大小 {k,x,y,w,h}、sk 外牆、pre 準備 {代號:完成的日子, gv 地質結果}、job 正在蓋 {n 還有幾層,d 這一層做了幾天,need 一層幾天,rush,sum,tot}、
   use[樓] 這一層的用途（let 招租 mech 設備 ref 避難 lobby 空中大廳）、ten[樓] 租客 {t,n,m 租金倍數,left 剩幾個月,y 幾年,hap 滿意,riv}、off 想來租的人、auto 自動招租、nm 樓層名字、tpl 樣板、
   roof 頂樓、star 避雷針上的星星、damp 減震器、spr 幾層有灑水、xl 聖誕燈圖案、st 租客故事走到哪、free 樓層月費免到哪天、old 舊大樓。不碰 DOM。 */
FIN_NAMES.let="樓層出租";INCOME_KEYS.push("let");FIN_NAMES.tower="大樓管理";SAVE_VER=9;
memFurn("t_beam","簽了名的鋼樑",2,1);
function towOn(){return !!(G&&G.tow&&G.bd&&!G.bd.old);}
function towCap(){return !towOn()?TOW_BASE:TOW_CAP[Math.min(G.stage,TOW_CAP.length-1)];}
function towCells(){var P=G.tow&&G.tow.pl;return P?P.w*P.h:TPLATE.std.w*TPLATE.std.h;}
function towTop(){return G.floors||1;}
function towDisc(){var L=bizL("build");return L&&L.lv>0?L.lv>=3?.8:.9:1;}
/* 一層的造價（還沒打折） */
function floorCost(f,cells){return f<=TOW_BASE?FLOORS[f].cost:Math.round((cells||towCells())*TOW_CELL*towMul(f)/1000)*1000;}
for(var _tf=5;_tf<=TOW_MAX;_tf++)(function(f){var o={stage:0};while(o.stage<9&&TOW_CAP[o.stage]<f)o.stage++;Object.defineProperty(o,"cost",{get:function(){return G&&G.tow?floorCost(f):TPLATE.std.w*TPLATE.std.h*TOW_CELL*towMul(f);},enumerable:true});FLOORS[f]=o;})(_tf);

/* ---------- 塔樓放在哪裡 ----------
   要包住樓梯和電梯，全部在自己的地上。右邊或左邊多留一點，之後才放得下更多電梯 */
function towSpot(k){
  var S=TPLATE[k],o=SP.liftAt(1),B=SP.fl[1].B,W=BD.W,best=null,miss=1e9;if(!S||!o)return {why:"要先有二樓"};
  for(var y=Math.max(0,o.y+2-S.h);y<=o.y&&y+S.h<=30;y++)for(var x=Math.max(0,o.x+2-S.w);x<=o.x&&x+S.w<=W;x++){
    var m=0,j,i;for(j=y;j<y+S.h&&m<miss+1;j++)for(i=x;i<x+S.w;i++)if(!B.land[j*W+i])m++;
    if(m){miss=Math.min(miss,m);continue;}var r=x+S.w-o.x-2,v=Math.min(8,r)*3+Math.min(5,o.x-x)-Math.abs(y+S.h/2-o.y)*.6;if(!best||v>best.v)best={v:v,k:k,x:x,y:y,w:S.w,h:S.h};
  }
  return best||{why:"要有一塊 "+S.w+"×"+S.h+" 的地包住樓梯和電梯，"+(miss<1e9?"現在還差 "+miss+" 格。先買旁邊的地":"把樓梯和電梯搬到比較中間的地方")};
}
function towPlate(k){
  if(!towOn())return "老租約的大樓不能往上蓋";if(G.floors>TOW_BASE||G.tow.job)return "已經開始蓋了，不能再改大小";var p=towSpot(k);if(p.why)return p.why;
  G.tow.pl={k:k,x:p.x,y:p.y,w:p.w,h:p.h};memoClear();return "";
}
/* 大小還在不在自己的地上（樓梯可能搬走過） */
function towPlateOk(){var P=G.tow.pl,o=SP.liftAt(1);if(!P)return "先選塔樓的大小";if(G.floors<=TOW_BASE&&(!o||o.x<P.x||o.x+2>P.x+P.w||o.y<P.y||o.y+2>P.y+P.h)){var q=towSpot(P.k);if(q.why)return q.why;P.x=q.x;P.y=q.y;}return "";}
/* 新的塔樓樓板：四面都是窗，只有樓梯和電梯 */
var _tNew=SP.newFloor;SP.newFloor=function(L,at,f){
  var P=G.tow&&G.tow.pl;if(f<=TOW_BASE||G.bd.old||!P)return _tNew(L,at,f);
  var B=BD.create(0),W=BD.W,lab=new Uint8Array(W*BD.H),x,y;for(y=P.y;y<P.y+P.h;y++)for(x=P.x;x<P.x+P.w;x++)B.land[y*W+x]=lab[y*W+x]=1;
  SP.fence(B,lab);for(x=P.x;x<P.x+P.w;x++)if((x-P.x)%5!==4){B.H[P.y*W+x]=BD.WIN;B.H[(P.y+P.h)*W+x]=BD.WIN;}for(y=P.y;y<P.y+P.h;y++)if((y-P.y)%5!==4){B.V[y*(W+1)+P.x]=BD.WIN;B.V[y*(W+1)+P.x+P.w]=BD.WIN;}
  at=at||SP.LIFT;SP.put(B,"lift",at.x,at.y);liftDxs().forEach(function(d){SP.put(B,"shaft",at.x+d,at.y);});return SP.finish(B);
};

/* ---------- 準備 ---------- */
function prepDone(k){var d=G.tow.pre[k];return d>0&&G.day>=d;}
function towPrepCost(k){return Math.round(TPREP[k].c*(k==="base"&&prepDone("geo")?TGEO[G.tow.pre.gv||2].m:1)/1000)*1000;}
function prepBlock(k){
  var Q=TPREP[k],P=G.tow.pre;if(!Q)return "沒有這件事";if(P[k]>0)return prepDone(k)?"已經做完了":"還要 "+(P[k]-G.day)+" 天";
  if(G.stage<5)return "要先成為"+STAGES[5].name;if(G.floors<TOW_BASE)return "先蓋到 4 樓";if(Q.need&&!prepDone(Q.need))return "先做「"+TPREP[Q.need].n+"」";if(k==="deep"&&G.floors<9)return "蓋到 9 樓以後再做";
  return G.money<towPrepCost(k)?"資金不足，需要 "+fmtMoney(towPrepCost(k)):"";
}
function prepGo(k){
  var e=prepBlock(k);if(e)return e;addMoney(-towPrepCost(k),"floor");G.tow.pre[k]=G.day+TPREP[k].d;if(k==="geo")G.tow.pre.gv=own(function(){return wpick([1,2,3],function(v){return [.3,.45,.25][v-1];});});
  if(k==="permit"&&G.pol&&(G.pol.ang.hood||0)>60)kitAsk("towhear",{f:5},{pri:1});HOOK.log("開始"+TPREP[k].n+"，"+TPREP[k].d+" 天後完成","");return "";
}
/* 蓋到 n 樓還缺哪些準備 */
function prepNeed(n){return TPREP_KEYS.filter(function(k){return TPREP[k].from<=n&&!prepDone(k);});}
function refNeed(n){return n>=13?Math.floor((n-1)/12):0;}
function useCount(u){return Object.keys(G.tow.use).filter(function(f){return G.tow.use[f]===u;}).length;}

/* ---------- 開工 ---------- */
/* 蓋 n 層要多少錢、幾天。more 是只看價錢，不檢查條件 */
function towQuote(n,rush){
  var c=0,i,d=towDisc();for(i=1;i<=n;i++)c+=floorCost(G.floors+i);c=Math.round(c*(TOW_BULK[n]||1)*d*(rush?1.25:1)/1000)*1000;
  var need=TOW_DAY*(rush?.6:1)*(d<1?d:1)*(G.tow.quiet?1.1:1);return {c:c,need:need,d:Math.ceil(need*n)};
}
function towWhy(n){
  var T=G.tow,to=G.floors+n,e;if(!towOn())return "整棟都租下來了";if(to>TOW_MAX)return "已經蓋到最高了";
  if(to>towCap()){var s=G.stage;while(s<9&&TOW_CAP[s]<to)s++;return "要先成為"+STAGES[s].name;}
  if(T.job)return "正在蓋 "+(G.floors+1)+" 樓";if((e=towPlateOk()))return e;var p=prepNeed(to);if(p.length)return "還要先做「"+TPREP[p[0]].n+"」";
  if(refNeed(to)>useCount("ref"))return "蓋到 "+to+" 樓以前，要先指定 "+refNeed(to)+" 層避難層";if(T.roof)return "先把頂樓的「"+TROOF[T.roof].n+"」收起來";return "";
}
function towStart(n,rush){
  n=clamp(Math.floor(n)||1,1,4);var T=G.tow,to=G.floors+n,e=towWhy(n);if(e)return e;var q=towQuote(n,rush);if(G.money<q.c)return "資金不足，需要 "+fmtMoney(q.c);
  if(G.pol&&(G.pol.ang.hood||0)>60&&[12,20].some(function(h){return G.floors<h&&to>=h;}))kitAsk("towhear",{f:to},{pri:1});
  var big=q.c>G.money*.4;addMoney(-q.c,"floor");T.job={n:n,all:n,d:0,need:q.need,rush:rush?1:0,cost:q.c};
  if(rush){kitAnger("hood",6);if(T.quiet){T.quiet=0;kitAnger("hood",12);HOOK.log("你答應過早上八點以前不施工。鄰居記得","bad");}}
  HOOK.log("開始往上蓋 "+n+" 層，大約 "+q.d+" 天","good");HOOK.sfx("tw_beam");kitStat("towJob");if(isPub()){stockHit(.02,"總部要蓋到 "+(G.floors+n)+" 樓");if(big)kitAsk("towboard",{c:q.c},{days:20});}memoClear();return "";
}
var _tBlock=floorBlock;floorBlock=function(){
  if(!towOn()||G.floors<TOW_BASE)return G.floors>=TOW_BASE?"整棟都租下來了":_tBlock();
  var e=towWhy(1);return e||(G.money<towQuote(1).c?"資金不足，需要 "+fmtMoney(towQuote(1).c):"");
};
var _tRent=rentFloor;rentFloor=function(x,y){return towOn()&&G.floors>=TOW_BASE?floorBlock()||towStart(1,0):_tRent(x,y);};
/* 蓋好一層 */
function towGrow(quiet){
  var T=G.tow,f;G.floors++;f=G.floors;T.spr=Math.min(T.spr||0,f);memoClear();liftGrow();T.max=Math.max(T.max||0,f);
  if(quiet)return;chron("總部蓋到 "+f+" 樓","build");HOOK.log(f+" 樓蓋好了！可以自己用，也可以租給別人","good");HOOK.sfx("tw_glass");G.stats.capex=G.stats.capex||{};
  if([8,12,20,30].indexOf(f)>=0||f===5)kitAsk("towtop",{f:f},{pri:1});if([9,12,20].indexOf(f)>=0)kitAnger("hood",8);var L=bizL("build");if(L)bizXp("build",20+f);
}
function towDay(){
  var T=G.tow,J=T.job,C=G.dis&&G.dis.cur;if(!J)return;
  var sp=C&&C.st===2||G.wx==="storm"?0:G.wx==="rain"?.6:1;J.d+=sp;
  while(T.job&&J.d>=J.need){J.d-=J.need;J.n--;towGrow();if(J.n<=0){T.job=null;T.quiet=0;memoClear();}}
}
/* 施工到哪一步：0 吊鋼樑 1 灌樓板 2 裝外牆 */
function towStep(){var J=G.tow.job;if(!J)return -1;var p=J.d/J.need;return p<.43?0:p<.72?1:2;}
var TSTEP=["吊鋼樑","灌樓板","裝外牆和電梯井"];

/* ---------- 樓層月費：5 樓以上照塔樓的格數 ---------- */
var _tFee=floorRent;
function towFee(f){if(G.tow.free>G.day)return 0;var u=G.tow.ten[f];return u?0:Math.round(towCells()*RENT_CELL[Math.min(G.stage,9)]*.35*(floorUsed(f)?1:.5)*sty("fix",1));}
floorRent=function(){
  if(!towOn()||G.floors<=TOW_BASE)return _tFee();if(G.tow.free>G.day)return 0;
  var c=Math.round(rentNow()*.35*(TOW_BASE-1));for(var f=TOW_BASE+1;f<=G.floors;f++)c+=towFee(f);return c;
};
/* 這一層自己有沒有在用 */
function floorUsed(f){return floorKeys(f).some(function(k){return !!G.rooms[k];})||["mech","ref","lobby"].indexOf(G.tow.use[f])>=0;}
var _tCells=roomCells;roomCells=function(){
  if(!towOn()||G.floors<=TOW_BASE)return _tCells();var n=0;PLOT_KEYS.forEach(function(k){var R=SP.reg[k];if(R&&(R.f<=TOW_BASE||!G.tow.ten[R.f]&&floorUsed(R.f)))n+=R.n;});return n;
};
/* 正在蓋的時候，最高兩層要安靜的房間效果少一點 */
var _tPow=roomPow;roomPow=function(k){var v=_tPow(k);if(G.tow&&G.tow.job&&v>0){var R=SP.reg[k];if(R&&R.f>1&&R.f>=G.floors-1&&LAY_QUIET.indexOf(G.rooms[k].type)>=0)v*=.85;}return v;};

/* ---------- 每一層的用途 ---------- */
var TUSE={own:"自己用",let:"出租",mech:"設備層",ref:"避難層",lobby:"空中大廳"};
function floorUse(f){return G.tow.ten[f]?"let":G.tow.use[f]||"own";}
function floorName(f){return G.tow&&G.tow.nm[f]?f+" 樓「"+G.tow.nm[f]+"」":f+" 樓";}
function useBlock(f,u){
  var T=G.tow,has=floorKeys(f).some(function(k){return G.rooms[k];});if(f<=TOW_BASE||f>G.floors)return "5 樓以上才能改用途";if(T.ten[f])return "租約還沒到期";
  if(floorUse(f)===u)return "已經是了";if((u==="let"||u==="mech"||u==="ref")&&has)return "先把這層的房間清空";if(T.use[f]==="ref"&&refNeed(G.floors)>useCount("ref")-1)return "這棟樓至少要有 "+refNeed(G.floors)+" 層避難層";
  if(u==="ref"&&f>=G.floors&&f<9)return "";if(u==="lobby"){if(G.floors<15||f<8)return "15 樓以上的大樓，8 樓以上才能設";if(useCount("lobby"))return "一棟只要一個";}return "";
}
function useSet(f,u){
  f=+f;var e=useBlock(f,u);if(e)return e;if(u==="own")delete G.tow.use[f];else G.tow.use[f]=u;memoClear();liftAutoIf();if(u==="let"&&!G.tow.off.length)towOffers(2);return "";
}
var _tDesk=SP.deskOk;SP.deskOk=function(P,k){_tDesk(P,k);var u=G.tow&&G.tow.use[SP.reg[k].f];if(P.ok&&(u==="ref"||u==="mech")){P.ok=false;P.why=TUSE[u]+"不能放辦公桌";}};
var _tCommit=SP.commit;SP.commit=function(f,P){if(G.tow&&f>TOW_BASE&&(G.tow.ten[f]||G.tow.use[f]==="let"))return G.tow.ten[f]?"這一層租給「"+G.tow.ten[f].n+"」了":"這一層正在招租，先改成自己用";return _tCommit(f,P);};
function floorPop(f){var t=G.tow&&G.tow.ten[f];return t?t.t==="blank"?0:Math.round(towCells()/9):0;}
function nameFloor(f,s){s=String(s||"").replace(/[<>&"]/g,"").slice(0,12);if(s)G.tow.nm[f]=s;else delete G.tow.nm[f];}

/* ---------- 照抄一層、樣板 ---------- */
function floorTpl(f){
  var F=SP.fl[f],k=[];if(!F)return null;floorKeys(f).forEach(function(q){var r=G.rooms[q],R=SP.reg[q];if(r&&r.type!=="boss"||R.hall)k.push([R.r.first,r&&r.type!=="boss"?r.type:"",R.hall?1:0]);});
  var s=SP.pack(F.B);s.i=s.i.filter(function(a){var T=BD.ITEMS[a[1]];return !T.fix&&!T.mem&&!(T.deco&&DECO[T.deco]&&DECO[T.deco].war);});return {n:floorName(f),s:s,k:k};
}
/* 要多少錢：家具、隔間、裝修都照價，九五折 */
function tplCost(t){
  var B=SP.unpack(t.s,1),c=0,D;if(!B)return 0;t.s.i.forEach(function(a){c+=BD.ITEMS[a[1]].cost;});D=BD.detect(B);
  BD.eachEdge(B,function(e,v){if(!BD.outer(D,e))c+=v===BD.DOOR?BD.COST.door:BD.COST.wall;});t.k.forEach(function(q){if(q[1]&&ROOMS[q[1]]&&q[1]!=="open")c+=roomCost(q[1],1);});return Math.round(c*.95/100)*100;
}
function tplBlock(t,f){
  var F=SP.fl[f];if(!t||!F)return "找不到這一層";if(f<2)return "一樓不能貼";if(G.tow.ten[f]||["let","mech","ref"].indexOf(G.tow.use[f])>=0)return "這一層現在是"+TUSE[floorUse(f)];
  if(floorKeys(f).some(function(k){return G.rooms[k];}))return "那一層已經有房間了";if(SP.rle(F.B.land)!==t.s.l)return "樓板大小不一樣";
  var l=t.k.filter(function(q){return q[1]&&q[1]!=="open"&&(!ROOMS[q[1]]||ROOMS[q[1]].stage>G.stage||ROOMS[q[1]].res&&!done(ROOMS[q[1]].res));});if(l.length)return "有房間還沒解鎖";
  return G.money<tplCost(t)?"資金不足，需要 "+fmtMoney(tplCost(t)):"";
}
function tplPaste(t,f){
  f=+f;var e=tplBlock(t,f);if(e)return e;var F=SP.fl[f],B=SP.unpack(t.s,1),W=BD.W,c=tplCost(t),o=SP.liftAt(f),g=F.B.gate,b=G.bd,m={},X;
  // 樓梯、電梯和出入口的位置不能放東西、不能有牆
  var core=[{t:"lift",x:o.x,y:o.y}].concat(liftDxs().map(function(d){return {t:"shaft",x:o.x+d,y:o.y};}));
  core.forEach(function(q){for(var i=0;i<(q.t==="lift"?2:1);i++){m[q.y*W+q.x+i]=m[(q.y+1)*W+q.x+i]=1;B.H[(q.y+1)*W+q.x+i]=0;}});B.V[(g.y)*(W+1)+g.x+1]=0;
  B.items=B.items.filter(function(it){return !BD.cells(it).some(function(q){return m[q];});});core.forEach(function(q){SP.put(B,q.t,q.x,q.y);});
  addMoney(-c,"build");Object.keys(b.k).forEach(function(k){if(b.k[k].f===f){delete b.k[k];delete G.rooms[k];}});b.f[f]=SP.pack(B);SP.undo=[];SP.redo=[];SP.load();
  F=SP.fl[f];t.k.forEach(function(q){var k=F.key[F.D.id[q[0]]];if(!k)return;if(q[2])b.k[k].h=1;else delete b.k[k].h;if(q[1]==="open")G.rooms[k]={type:"open",lv:1,build:null};else if(q[1])G.rooms[k]={type:q[1],lv:0,build:{to:1,left:ROOM_DAYS[1],total:ROOM_DAYS[1]}};});
  SP.index();SP.auto();memoClear();assignSeats();liftAutoIf();HOOK.log(f+" 樓照著「"+t.n+"」蓋好了","good");return "";
}
function tplSave(f){var T=G.tow,t=floorTpl(f);if(!t||!t.k.length)return "這一層還是空的";if(T.tpl.length>=6)return "最多存 6 個，先刪掉一個";T.tpl.push(t);return "";}

/* ---------- 出租 ---------- */
function tens(f){return Object.keys(G.tow&&G.tow.ten||{}).filter(function(q){return !f||f(G.tow.ten[q]);});}
function tenSum(p){var s=0;if(!towOn())return 0;tens().forEach(function(f){s+=TENANT[G.tow.ten[f].t].pas[p]||0;});return s;}
function econMul(){return {boom:1.08,slow:.9,crisis:.78,reco:.96}[G.econ.k]||1;}
function towRent(f,t){
  t=t||G.tow.ten[f];if(!t)return 0;var n=tens().length;return Math.round(floorCost(f)*.016*TENANT[t.t].r*t.m*econMul()*Math.max(.7,1-.015*Math.max(0,n-1))*(G.tow.old?.4:1)/100)*100;
}
function towRentAll(){return sum(tens(),function(f){return towRent(+f);});}
function towFree(){var l=[];for(var f=TOW_BASE+1;f<=G.floors;f++)if(G.tow.use[f]==="let"&&!G.tow.ten[f])l.push(f);return l;}
function towOffers(n){
  var T=G.tow;for(var i=0;i<n&&T.off.length<5;i++){
    var l=TENANT_KEYS.filter(function(k){return tens(function(t){return t.t===k;}).length<(k==="blank"||k==="emb"||k==="riv"?1:3)&&!T.off.some(function(o){return o.t===k;})&&(k!=="blank"||G.floors>=10)&&(k!=="riv"||rivAll().length>0);});if(!l.length)return;
    var k=wpick(l,function(q){return tens(function(t){return t.t===q;}).length?.4:q==="blank"?.4:1;}),o={t:k,n:pick(TENNAME[k]||["新租客"]),m:Math.round(rand(.92,1.1)*100)/100,y:irand(1,3),d:G.day+56};
    if(k==="riv"){var r=rivAll().slice().sort(function(a,b){return b.val-a.val;}).slice(0,8);r=pick(r);o.n=r.name;o.riv=1;}T.off.push(o);
  }
}
function towLet(i,f){
  var T=G.tow,o=T.off[i];f=+f;if(!o)return "他們已經找到別的地方了";if(!f)f=towFree()[0];if(!f)return "先把一層樓改成「出租」";if(T.ten[f]||T.use[f]!=="let")return "這一層不能租";
  T.off.splice(i,1);T.ten[f]={t:o.t,n:o.n,m:o.m,y:o.y,left:o.y*12,hap:70,riv:o.riv?1:0};if(o.t==="tv")G.brand=clamp(G.brand+2,0,100);kitStat("let");memoClear();liftAutoIf();HOOK.log("「"+o.n+"」搬進 "+f+" 樓，每月租金 "+fmtMoney(towRent(f)),"good");HOOK.sfx("money");
  if(tens().length===1)chron("第一位租客「"+o.n+"」搬進 "+f+" 樓","build");return "";
}
function towOut(f,why){var t=G.tow.ten[f];if(!t)return;delete G.tow.ten[f];memoClear();liftAutoIf();HOOK.log("「"+t.n+"」搬走了"+(why?"："+why:""),"bad");}
/* 請租客提早離開：賠三個月租金 */
function towKick(f){var t=G.tow.ten[f];if(!t)return "";var c=towRent(+f)*3;if(G.money<c)return "資金不足，要賠 "+fmtMoney(c);addMoney(-c,"tower");towOut(f,"你賠了三個月的租金");return "";}
/* 這位租客為什麼開心或不開心 */
function tenFeel(f){
  f=+f;var T=G.tow,t=T.ten[f],l=[],r=liftRatio(f);if(!t)return l;
  if(r>1)l.push([-Math.min(10,Math.round((r-1)*20)),"電梯太擠"]);else if(r<.8)l.push([2,"電梯很順"]);var n=T.flt||0;if(n)l.push([-(t.t==="law"?6:3)*Math.min(3,n),"電梯壞了 "+n+" 次"]);
  [f-1,f+1].forEach(function(g){var o=T.ten[g];if(o&&TENANT[o.t].loud)l.push([TENANT[t.t].calm?-6:-1,"隔壁有點吵"]);if(T.use[g]==="mech"&&TENANT[t.t].calm)l.push([-5,"設備層嗡嗡叫"]);});
  if(T.job&&f>=G.floors-1)l.push([-3,"樓上在施工"]);if(T.roof==="garden"||T.roof==="spin")l.push([1,"喜歡頂樓"]);return l;
}
function tenMonth(){
  var T=G.tow,inc=0;
  tens().forEach(function(f){
    f=+f;var t=T.ten[f],c=towRent(f);if(t.t==="food")c=Math.round(c*rand(.7,1.35)/100)*100;
    if(t.t==="nova"&&chance(.12)){c=0;T.stk=(T.stk||0)+1;HOOK.log("「"+t.n+"」這個月付不出房租，拿了一張股票來","");}inc+=c;
    if(t.riv&&!rivAll().some(function(r){return r.name===t.n;}))return towOut(f,"他們的公司不在了");
    t.hap=clamp(t.hap+sum(tenFeel(f),function(x){return x[0];})+(70-t.hap)*.05,0,100);t.left--;
    if(t.hap<12)return towOut(f,"他們說住不下去了");if(["slow","crisis"].indexOf(G.econ.k)>=0&&chance(G.econ.k==="crisis"?.05:.02))return towOut(f,"景氣不好，他們換了小一點的地方");
    if(t.left<=0){if(chance(clamp(t.hap/100+.12,.05,.97))){t.left=t.y*12;HOOK.log("「"+t.n+"」續約 "+t.y+" 年","good");}else towOut(f,"租約到期了");}
    if(t.riv&&t.left%3===0){var r=rivAll().filter(function(q){return q.name===t.n;})[0];if(r)HOOK.log("電梯裡聽到的：「"+r.name+"」大約值 "+fmtMoney(r.val),"");}
  });
  if(inc)addMoney(inc,"let");T.inc=inc;T.off=T.off.filter(function(o){return o.d>G.day&&(!o.riv||rivAll().some(function(r){return r.name===o.n;}));});
  if(towFree().length){towOffers((G.econ.k==="crisis"?0:1)+(chance(.6)?1:0)+(G.rep>60?1:0));if(T.auto)towAutoLet();}T.flt=0;
}
function towAutoLet(){var T=G.tow,n=0;towFree().forEach(function(f){if(!T.off.length||n>=3)return;var b=0;T.off.forEach(function(o,i){if(TENANT[o.t].r*o.m>TENANT[T.off[b].t].r*T.off[b].m)b=i;});if(!towLet(b,f))n++;});return n;}

/* ---------- 頂樓和安全設備 ---------- */
function roofBlock(k){var R=TROOF[k];if(!R)return "";if(G.tow.roof===k)return "已經蓋好了";if(G.tow.job)return "正在往上蓋";if(G.tow.roof)return "先把現在的收起來";if(G.floors<R.f)return "要有 "+R.f+" 樓";return G.money<R.c?"資金不足，需要 "+fmtMoney(R.c):"";}
function roofSet(k){var e=roofBlock(k);if(e)return e;addMoney(-TROOF[k].c,"build");G.tow.roof=k;memoClear();chron("頂樓開了「"+TROOF[k].n+"」","build");return "";}
function roofOff(){var k=G.tow.roof;if(!k)return "";addMoney(Math.round(TROOF[k].c*.7),"build");G.tow.roof="";memoClear();return "";}
function roofInc(){return G.tow.roof==="deck"?Math.round(110*G.floors*Math.max(10,G.brand)*econMul()/100)*100:0;}
function safeCost(k){return k==="damp"?TDAMP:k==="spr"?Math.max(0,G.floors-(G.tow.spr||0))*TSPR:TSTAR;}
function safeBuy(k){var T=G.tow,c=safeCost(k);if(k==="spr"?T.spr>=G.floors:T[k])return "已經有了";if(G.floors<=TOW_BASE)return "5 樓以上才需要";if(G.money<c)return "資金不足，需要 "+fmtMoney(c);addMoney(-c,"build");if(k==="spr")T.spr=G.floors;else T[k]=1;memoClear();return "";}
/* 全部的人走到街上要幾分鐘 */
function evacMin(){
  var p=sum(G.staff,function(s){return s.seat&&floorOf(s.seat.k)>1?1:0;})+sum(tens(),function(f){return floorPop(+f);}),v=3+G.floors*.75+p/45;
  if(G.dis&&G.dis.prep.drill)v*=.5;v*=Math.max(.7,1-.1*useCount("ref"));if(liftFireOn())v*=.85;return Math.max(3,Math.round(v));
}

/* ---------- 接到士氣、研究、生病、罰款 ---------- */
function bossFloor(){var k=PLOT_KEYS.filter(function(q){return G.rooms[q]&&G.rooms[q].type==="boss";})[0];return k?floorOf(k):0;}
function towTall(){return towOn()&&G.floors>TOW_BASE;}
var _tMor=moraleAdd;moraleAdd=function(s){
  var v=_tMor(s);if(!towTall()||away(s))return v;v+=dayMemo("towmor",function(){var b=bossFloor();return Math.min(6,tenSum("mor"))+(G.tow.roof==="garden"?2:0)+(b>0&&b<4?1:0)+(lobbyNice()?1:0)+liftMor();});
  var f=s.seat&&SP.reg[s.seat.k]?floorOf(s.seat.k):1;return v+(f>=21?1.5:f>=15?1:f>=9?.5:0)+(f>1&&liftRatio(f)<.8?.5:0);
};
var _tLab=labRP;labRP=function(){return _tLab()*(towTall()?1+Math.min(.09,tenSum("rp"))+(G.tow.roof==="dome"?.04:0):1);};
var _tSick=sickMult;sickMult=function(){return _tSick()*(towTall()?Math.max(.85,1+tenSum("sick")):1);};
KFAT.push(function(){return towTall()?Math.max(.88,1+tenSum("fat"))*(stairNice()?.98:1):1;});
var _tFine=fineMult;fineMult=function(){return _tFine()*(towTall()?Math.max(.7,1+tenSum("fine")):1);};
var _tUp=upkeepMult;upkeepMult=function(){return _tUp()*(towTall()?1-.03*Math.min(2,useCount("mech")):1);};
var _tCamp=campCalc;campCalc=function(b,plan){var o=_tCamp(b,plan);if(G&&G.camp&&b===G.camp.b&&G.floors>=20)o.att+=20;return o;};
var _tLoss=disLoss;disLoss=function(){
  var v=_tLoss(),C=G.dis.cur;if(!towTall()||!C||["quake","typhoon"].indexOf(C.id)<0)return v;return Math.round(Math.min(v*(1+.02*(G.floors-TOW_BASE)*(G.tow.damp?.5:1)),Math.max(0,G.money)*.35)/100)*100;
};

/* ---------- 每天、每月 ---------- */
KDAWN.push(function(){
  var T=G.tow;if(!T||!towOn())return;TPREP_KEYS.forEach(function(k){if(T.pre[k]===G.day){HOOK.log(TPREP[k].n+"完成了"+(k==="geo"?"："+TGEO[T.pre.gv||2].n+"。"+TGEO[T.pre.gv||2].t:""),"good");HOOK.sfx("good");}});
  towDay();liftDay();if(!towTall())return;
  if(!T.ev)T.ev=G.day+irand(20,40);
  if(G.day>=T.ev&&!kitHas("towev")){
    T.ev=G.day+irand(48,72);var l=TOWEV.filter(function(e){return G.floors>=e[1]&&(!e[5]||e[5].indexOf(G.month)>=0)&&!(T.seen[e[0]]>=G.year-3)&&(e[0]!=="lamp"||G.staff.length>20);});if(l.length)kitAsk("towev",{id:pick(l)[0]},{days:20});}
  var C=G.dis&&G.dis.cur;if(C&&C.st===2&&C.d===G.day&&["quake","typhoon","power"].indexOf(C.id)>=0&&!kitHas("towevac"))kitAsk("towevac",{id:C.id},{pri:1,days:3});
  if(T.spr!==undefined&&!T.fire&&G.floors>=8&&chance(.0006)){T.fire=G.day;kitAsk("towfire",{f:irand(5,G.floors)},{pri:1,days:3});}
  TSTORY.forEach(function(S){var st=T.st[S.id]||[0,0];if(st[0]>=3||!tens(function(t){return t.t===S.t;}).length)return;if(!st[1]){T.st[S.id]=[st[0],G.day+irand(20,60)];return;}if(G.day>=st[1]&&!kitHas("towsto")){st[1]=G.day+irand(80,130);T.st[S.id]=st;kitAsk("towsto",{id:S.id},{});}});
});
KMONTH.push(function(inc){
  var T=G.tow;if(!T||!towTall())return;tenMonth();
  var h=tenSum("hood");if(h)kitAnger("hood",Math.max(-4,h));if(T.roof==="garden")kitAnger("hood",-2);if(T.roof==="deck")addMoney(roofInc(),"let");if(T.roof==="spin")G.clients.forEach(function(c){c.trust=clamp(c.trust+.5,0,100);});
  var L=G.fin.last||{},x=(L.overseas||0)*(tenSum("sea")+(T.roof==="heli"?.03:0))+(T.roof==="mast"?(L.product||0)*.02:0);if(x>=100)addMoney(Math.round(x/10)*10,"let");
  G.brand=clamp(G.brand+tenSum("bra")+(bossFloor()===G.floors&&G.floors>TOW_BASE?1:0)+liftBrand(),0,100);
  T.nice=liftWorst()<=1?(T.nice||0)+1:0;if(T.star&&G.month===12)mor(2);
});

/* ---------- 事件 ---------- */
function towSay(s){var r=rivAll().slice().sort(function(a,b){return b.val-a.val;})[(G.year+G.floors)%3];return s.replace(/\{riv\}/g,r?"「"+r.name+"」":"對面的公司").replace(/\{top\}/g,G.floors).replace(/\{mid\}/g,Math.max(3,Math.round(G.floors*.7))).replace(/\{low\}/g,Math.max(2,Math.round(G.floors*.4)));}
function towKey(k){
  var T=G.tow,m;if(!k)return "";if((m=/^hood(-?\d+)$/.exec(k))){kitAnger("hood",+m[1]);return "鄰居怒氣 "+(+m[1]>0?"+":"−")+Math.abs(+m[1]);}
  if(k==="bird"){if(T.bird!==G.year){T.bird=G.year;kitStat("bird");}return "";}if(k==="nova1"){T.stk=(T.stk||0)+2;return "你有一張歪掉的股票";}
  if(k==="nova3"){var v=T.stk?Math.round((avgRevenue3()*.25*Math.min(4,T.stk)+200000)/1000)*1000:Math.round(50000*(1+G.stage)/1000)*1000;T.stk=0;addMoney(v,"invest");return "收到 "+fmtMoney(v);}return "";
}
function towChoice(c){return {t:c[0],fx:c[1],say:towSay(c[2]),fn:function(){return towKey(c[3]);}};}
KIT.towev=function(a){
  var E=TOWEV.filter(function(e){return e[0]===a.d.id;})[0];if(!E||G.floors<E[1])return null;
  return {kick:"高樓",title:E[2],text:towSay(E[3]),ic:"office",tone:"#e4eef7",snd:E[0]==="wind"||E[0]==="sway"||E[0]==="cloud"?"tw_wind":"paper",choices:E[4].map(function(c){var x=towChoice(c),f=x.fn;x.fn=function(){G.tow.seen[E[0]]=G.year;kitStat("towEv");return f();};return x;})};
};
KIT.towsto=function(a){
  var S=TSTORY.filter(function(s){return s.id===a.d.id;})[0],T=G.tow,st=S&&T.st[S.id];if(!S||!st||st[0]>=3)return null;var f=tens(function(t){return t.t===S.t;})[0];if(!f)return null;var E=S.s[st[0]];
  return {kick:"租客・"+T.ten[f].n,title:E[0],text:towSay(E[1]),dots:[st[0],3],ic:"heart",tone:"#fdeedd",who:T.ten[f].n,role:f+" 樓",snd:"paper",choices:E[2].map(function(c){var x=towChoice(c),g=x.fn;x.fn=function(){st[0]++;var t=T.ten[f];if(t)t.hap=clamp(t.hap+12,0,100);if(st[0]>=3)kitStat("towSto");return g();};return x;})};
};
KIT.towtop=function(a){
  var f=a.d.f;return {kick:"上樑典禮",title:"蓋到 "+f+" 樓了",text:"最後一根鋼樑放在地上，長得像一枝很大的鉛筆。工頭說，上去以後就看不到了，要寫什麼，現在寫。",ic:"hammer",tone:"#fcf1d8",good:1,note:"簽過名的鋼樑會留在樓裡，也會多一件紀念品",snd:"tw_top",
    choices:TTOP.map(function(c,i){var x=towChoice(c),g=x.fn;x.fn=function(){var n=g(),m="";if(i<2){kitStat("beam");m=memGive("t_beam");}return [n,m].filter(Boolean).join("・");};return x;})};
};
KIT.towhear=function(){return {kick:"說明會",title:"鄰居有話要說",text:"一共來了六十個人，椅子只有四十張。前排的人帶了自己做的模型，你們的樓在模型裡是黑色的。",ic:"staff",tone:"#e8def6",snd:"pr_shout",choices:THEAR.slice(0,G.tow.job&&G.tow.job.n>2?2:3).map(function(h){return {t:h[0],sub:"鄰居怒氣 −"+Math.abs(h[1])+(h[2]?"。工期多一成，趕工就是沒守約":""),say:h[3],fn:function(){kitAnger("hood",h[1]);if(h[2])G.tow.quiet=1;return "";}};}).concat(G.tow.job&&G.tow.job.n>2?[{t:"降低兩層",sub:"少蓋兩層，退八成的錢。鄰居怒氣 −22",say:"模型少了兩層。前排的人把拿下來的那兩塊，送給你當紀念。",fn:function(){var J=G.tow.job;if(J&&J.n>2){var c=Math.round(J.cost*2/J.all*.8/1000)*1000;J.n-=2;J.all-=2;J.cost-=c;addMoney(c,"floor");}kitAnger("hood",-22);return "";}}]:[])};};
KIT.towboard=function(a){
  if(!isPub())return null;return {kick:"董事會",title:"這筆錢花得很大",text:"這次蓋樓花了 "+fmtMoney(a.d.c)+"。董事們看著圖紙，有人問：「我們需要這麼高嗎？」",ic:"coin",tone:"#fcf1d8",snd:"stk_gavel",
    choices:[{t:"把出租的計畫給他們看",sub:"可以出租的樓層，大約五年回本",fx:{hs:{fund:2}},say:"有人拿出計算機，按了很久，然後點點頭。"},{t:"說我們要讓全城的人看得到",fx:{bra:2,hs:{fund:-3}},say:"有人小聲說，他家的陽台看得到。"}]};
};
KIT.towevac=function(a){
  var m=evacMin(),bad=m>20;return {kick:"疏散",title:"全部的人走到樓下",text:"廣播響了。樓梯間裡都是腳步聲，沒有人用跑的。\n從最高的一層走到街上，大約要 "+m+" 分鐘。",note:bad?"有點久。避難層、消防電梯和「員工避難演練」可以縮短時間":"很快，大家都知道要怎麼走",good:bad?0:1,ic:"warn",tone:"#fbe0dc",snd:"dis_warn",
    choices:[{t:"你最後一個走",fx:{mor:bad?1:3,trust:1},say:"你檢查了每一層。最後關燈的時候，整棟樓安靜得像在等你。"},{t:"先扶走得慢的人",fx:{soc:3,mor:bad?0:2},say:"有人揹著同事下了十層樓。後來他說，其實不重，重的是那台電腦。"},{t:"站在門口數人數",fx:{trust:2,mor:bad?-1:1},say:"少一個。數了三次，才發現沒有數到自己。"}]};
};
KIT.towfire=function(a){
  var T=G.tow,ok=T.spr>=a.d.f,c=Math.round(Math.min(avgRevenue3()*.2*(ok?.5:1),Math.max(0,G.money)*.2)/100)*100;return {kick:"失火",title:a.d.f+" 樓有煙",text:"有人在茶水間烤了一片吐司，然後忘了它。煙從門縫跑出來。\n"+(ok?"灑水器打開了，兩分鐘就熄了。吐司濕濕的。":"消防員帶著水管爬樓梯上去，花了十一分鐘。")+"大家都平安。",note:"修理要 "+fmtMoney(c)+(ok?"（灑水器少付了一半）":"。裝灑水和防煙門可以少付一半"),good:ok?1:0,ic:"warn",tone:"#fbe0dc",snd:"dis_warn",
    choices:[{t:"修好，買一台會自己停的烤麵包機",sub:"−"+fmtMoney(c),fn:function(){addMoney(-c,"event");mor(1);return "";},say:"新的烤麵包機很謹慎，每一片都有點白。"},{t:"修好，謝謝消防隊",sub:"−"+fmtMoney(c)+"，再請他們喝飲料",fx:{u:-1,soc:3},fn:function(){addMoney(-c,"event");return "";},say:"他們說，最喜歡的樓是有電梯的。大家笑了。"}]};
};
KIT.towroof=function(a){
  var E=TROOFEV[a.d.k];if(!E||G.tow.roof!==(a.d.k==="star"?"dome":"mast"))return null;return {kick:TROOF[G.tow.roof].n,title:E[0],text:E[1],ic:a.d.k==="star"?"star":"warn",tone:"#e4eef7",good:1,snd:a.d.k==="star"?"xm_bell":"tw_wind",choices:E[2].map(towChoice)};
};
KIT.towjob=function(){
  var L=bizL("build");if(!L||!L.lv)return null;return {kick:"建造",title:TOWJOB[0],text:TOWJOB[1],ic:"hammer",tone:"#fcf1d8",good:1,snd:"paper",choices:TOWJOB[2].map(function(c){var x=towChoice(c);x.fn=function(){if(c[3]==="build")bizXp("build",60);return "";};return x;})};
};
KDAWN.push(function(){
  var T=G.tow;if(!T||!towTall())return;if(T.roof==="dome"&&G.month===8&&G.dom===12)kitAsk("towroof",{k:"star"},{days:3});
  var C=G.dis&&G.dis.cur;if(T.roof==="mast"&&C&&C.id==="typhoon"&&!(T.seen.mast===C.d)){T.seen.mast=C.d;kitAsk("towroof",{k:"mast"},{pri:1,days:5});}
  var L=bizL("build");if(L&&L.lv>0&&G.floors>=8&&G.dom===9&&G.day>=(T.seen.job||0)&&chance(.25)){T.seen.job=G.day+300;kitAsk("towjob",{},{days:20});}
});
/* 停電時被困的人，用真的樓層 */
Object.keys(KIT).filter(function(k){return k.indexOf("dis")===0;}).forEach(function(k){var f=KIT[k];KIT[k]=function(a){var x=f(a);if(x&&x.text&&towTall())x.text=x.text.replace("四樓和五樓中間",Math.round(G.floors*.6)+" 樓和 "+(Math.round(G.floors*.6)+1)+" 樓中間");return x;};});
/* 出租、設備層、避難層不能指定房間 */
var _tCan=canBuildRoom;canBuildRoom=function(k,t){var R=SP.reg[k],u=R&&R.f>TOW_BASE?floorUse(R.f):"own";return ["let","mech","ref"].indexOf(u)>=0?"這一層現在是"+TUSE[u]:_tCan(k,t);};
/* 空中大廳放了沙發、咖啡或盆栽 */
function lobbyNice(){var f=liftLobby();return !!f&&SP.fl[f].B.items.filter(function(i){return ["sofa","arm","coffee","plant","d_plant"].indexOf(i.t)>=0;}).length>=3;}
/* 兩種新的抗議 */
[{id:"tshade",g:"hood",biz:"",pol:"com",t:"他們坐在你們大樓的影子裡",x:"影子從早上的菜市場，走到下午的小學。他們跟著影子一起移動，每到一個地方就坐下來。",sign:"影子好長",rep:"賣菜的阿珠",req:["早上九點以前把燈牌轉開","在屋頂開放一個花園","送每戶一台烘衣機"],real:1,why:"「我不是要你們拆掉。我想上去看一次，看我的攤子在哪裡。」",cond:function(){return towTall()&&G.floors>=9;}},
 {id:"tnoise",g:"hood",biz:"",pol:"com",t:"施工的聲音太大了",x:"有人把每天的聲音畫成一張圖，從早上六點開始。他說最高的那一根，是他女兒哭的時候。",sign:"還沒七點",rep:"新手爸爸",req:["早上八點以後再開工","補貼住旅館的錢","送每戶耳塞"],real:0,why:"「她一天睡四次。你們剛好也開工四次。」",cond:function(){return !!(G.tow&&G.tow.job);}}
].forEach(function(p){PROT.push(p);PROT_BY[p.id]=p;});

/* ---------- 成就、劇本、結局 ---------- */
kitAch([["tw_5","比樹還高","蓋到 5 樓",function(){return towOn()&&G.floors>=5;}],["tw_25","在雲裡","蓋到 25 樓",function(){return towOn()&&G.floors>=25;}],["tw_30","三十樓","蓋滿 30 樓",function(){return towOn()&&G.floors>=30;}],
  ["tw_lift","門一開就進去","10 樓以上，全部的電梯連續半年不擠",function(){return towOn()&&G.floors>=10&&G.staff.length>=40&&G.tow.nice>=6;}],["tw_zone","各走各的","有三個以上的電梯分區",function(){return towTall()&&liftZones()>=3;}],["tw_door","隔著門聊天","陪被困的人等到救援",function(){return (G.stats.liftTalk||0)>=1;}],
  ["tw_let","房東","同時有 8 層出租",function(){return tens().length>=8;}],["tw_riv","樓下的老對手","對手公司是你的租客",function(){return tens(function(t){return t.riv;}).length>=1;}],["tw_beam","簽了名的鋼樑","辦過 3 次上樑典禮",function(){return (G.stats.beam||0)>=3;}],["tw_bird","十月不開燈","幫候鳥關燈 3 年",function(){return (G.stats.bird||0)>=3;}]]);
SCENARIOS.push(
  {id:"onelift",name:"只有一台電梯",d:"公司在一棟 12 樓的大樓裡，電梯只有 1 台，還是最舊的那種。",goal:"第 2 年結束前，讓電梯連續 6 個月不擠",set:{stage:4,money:16000000,rep:62,brand:50,staff:64,res:["agile","design","ecom","cloud","data","qa","brand"]},test:function(){return G.tow.nice>=6;},limit:2},
  {id:"empty16",name:"空了十年的大樓",d:"你接手了一棟 16 樓的舊大樓。公司只有 9 個人，燈只亮了一層。",goal:"第 4 年結束前，讓 5 樓以上每一層都有人用",set:{stage:3,money:9000000,rep:45,brand:30,staff:9,res:["agile","design","ecom","brand"]},test:function(){for(var f=5;f<=G.floors;f++)if(!G.tow.ten[f]&&!floorUsed(f))return false;return true;},limit:4}
);
ENDINGS.unshift({id:"lights",name:"整座城市的燈",d:"蓋滿 30 樓、租出 10 層，大家都開心，然後退休。從頂樓看得到第一間工作室的窗戶",t:function(){return !!G.flags.retired&&towOn()&&G.floors>=30&&tens().length>=10&&avgMorale()>=75;}});
/* 直接蓋好一棟（劇本、沙盒）。yards 是哪些地 */
function towGift(n,k,yards){
  G.rooms={};G.bd=null;G.floors=1;startOffice();memoClear();SP.grow(function(x,y){return YARD.some(function(q){return yards(q)&&x>=q.x&&x<q.x+q.w&&y>=q.y&&y<q.y+q.h;});});
  var p=SP.coreSpot();SP.putCore(p.x,p.y);G.floors=Math.min(n,TOW_BASE);memoClear();G.tow.pl=null;var e=towPlate(k);if(e)return e;while(G.floors<n)towGrow(true);TPREP_KEYS.forEach(function(q){if(TPREP[q].from<=n)G.tow.pre[q]=.5;});G.tow.pre.gv=2;return "";
}
/* 在某一層排 n 張桌子，變成開放辦公區 */
function towDesks(f,n){
  var F=SP.fl[f],P=G.tow.pl,B=F.B,c=0,W=BD.W,o=SP.liftAt(f);floorKeys(f).forEach(function(k){delete G.bd.k[k].h;});
  for(var y=P.y+1;y+3<=P.y+P.h&&c<n;y+=3)for(var x=P.x+1;x+2<=P.x+P.w-1&&c<n;x+=3){if(y<=o.y+2&&y+2>=o.y-1&&x<=o.x+9&&x+2>=o.x-1)continue;if(BD.canPut(B,F.D,BD.itemMap(B),{id:0,t:"desk",x:x,y:y,r:0}))continue;SP.put(B,"desk",x,y);c++;}
  F.src=null;SP.save();F.D=BD.detect(B);F.N=BD.nav(B);SP.bind(f);return c;
}
KNEW.push(function(){
  var mid=function(q){return q.i>=1&&q.i<=3&&q.j>=1;},f,gf=G.flags.towGift;
  if(gf){delete G.flags.towGift;towGift(gf,"std",mid);for(f=12;f<gf;f+=12)G.tow.use[f]="ref";while(liftAll().length<Math.ceil(liftMax(gf)/2)){var p=liftSpot();if(p.why)break;G.lift.more.push({dx:p.dx,lv:1,t:"std",down:0,x:"",c:100});shaftPut();}SP.index();SP.auto();memoClear();assignSeats();liftAuto();return;}
  if(!scIs("onelift")&&!scIs("empty16"))return;
  if(scIs("onelift")){towGift(12,"std",mid);for(f=5;f<=12;f++)towDesks(f,9);G.tow.free=G.day+672;G.lift.lv=1;}else{towGift(16,"std",mid);G.tow.use[9]="ref";for(f=5;f<=16;f++)if(f!==9)G.tow.use[f]="let";G.tow.old=1;G.tow.free=G.day+1344;}
  SP.index();SP.auto();memoClear();assignSeats();liftAuto();
});

/* ---------- 存檔 ---------- */
kitState("tow",function(){return {pl:null,sk:"glass",pre:{},job:null,use:{},ten:{},off:[],auto:0,nm:{},tpl:[],roof:"",star:0,damp:0,spr:0,xl:0,st:{},seen:{},stk:0,free:0,old:0,ev:0,lev:0,nice:0,flt:0,max:0,quiet:0,bird:0,fire:0,inc:0};},function(S,o){
  ["pre","use","ten","nm","st","seen"].forEach(function(k){if(!isObj(S[k]))S[k]={};});["off","tpl"].forEach(function(k){if(!Array.isArray(S[k]))S[k]=[];});
  ["auto","star","damp","spr","xl","stk","free","old","ev","lev","nice","flt","max","quiet","bird","fire","inc"].forEach(function(k){S[k]=numOr(S[k],0);});S.xl=clamp(Math.floor(S.xl),0,3);if(!TSKIN[S.sk])S.sk="glass";if(S.roof&&!TROOF[S.roof])S.roof="";
  var P=S.pl;if(!isObj(P)||!TPLATE[P.k]||![P.x,P.y,P.w,P.h].every(function(v){return Math.floor(v)===v&&v>=0;})||P.w<4||P.h<4||P.x+P.w>BD.W||P.y+P.h>30)S.pl=null;
  // 塔樓的位置壞掉了：從 5 樓的樓板量回來，量不到就退回 4 樓
  if(o.floors>TOW_BASE&&!S.pl&&o.bd&&!o.bd.old){var B=o.bd.f[5]&&SP.unpack(o.bd.f[5],5),a=99,b=99,c=0,d=0;if(B)B.land.forEach(function(v,i){if(!v)return;var x=i%BD.W,y=(i-x)/BD.W;a=Math.min(a,x);b=Math.min(b,y);c=Math.max(c,x+1);d=Math.max(d,y+1);});if(c>a+3&&d>b+3)S.pl={k:"std",x:a,y:b,w:c-a,h:d-b};}
  if(o.floors>TOW_BASE&&o.bd&&(o.bd.old||!S.pl)){o.floors=TOW_BASE;o.bd.f.length=Math.min(o.bd.f.length,TOW_BASE+1);Object.keys(o.bd.k).forEach(function(k){if(o.bd.k[k].f>TOW_BASE){delete o.bd.k[k];delete o.rooms[k];}});}
  Object.keys(S.pre).forEach(function(k){if(!TPREP[k]&&k!=="gv"||!(S.pre[k]>0))delete S.pre[k];});if(S.pre.geo&&!TGEO[S.pre.gv])S.pre.gv=2;
  var J=S.job;if(J&&(!isObj(J)||!(J.n>0)||!(J.need>0)||o.floors+J.n>TOW_MAX||!S.pl))S.job=null;else if(J)J.d=numOr(J.d,0,0,99);
  Object.keys(S.use).forEach(function(f){if(!TUSE[S.use[f]]||!(f>TOW_BASE&&f<=o.floors))delete S.use[f];});
  Object.keys(S.ten).forEach(function(f){var t=S.ten[f];if(!isObj(t)||!TENANT[t.t]||!(f>TOW_BASE&&f<=o.floors)||typeof t.n!=="string"){delete S.ten[f];return;}t.m=numOr(t.m,1,.5,2);t.y=numOr(t.y,1,1,5);t.left=numOr(t.left,12,1,99);t.hap=numOr(t.hap,70,0,100);S.use[f]="let";});
  S.off=S.off.filter(function(q){return isObj(q)&&TENANT[q.t]&&q.m>0&&typeof q.n==="string";});S.tpl=S.tpl.filter(function(q){return isObj(q)&&isObj(q.s)&&Array.isArray(q.k)&&!!SP.unpack(q.s,1);}).slice(0,6);
  Object.keys(S.nm).forEach(function(f){if(typeof S.nm[f]!=="string")delete S.nm[f];else S.nm[f]=S.nm[f].replace(/[<>&"]/g,"").slice(0,12);});Object.keys(S.st).forEach(function(k){var q=S.st[k];if(!Array.isArray(q)||!(q[0]>=0))delete S.st[k];});
  liftFix(o.lift,o.floors);
});
