"use strict";
/* ================= 電梯：多台、分區、尖峰、保養、故障 =================
   4 樓以下照 sys-layout.js 的老規則。5 樓以上：每一台可以選停哪些樓，照「要搭的人 ÷ 可以載的人」算有多擠。
   G.lift 本身是 1 號電梯 {lv,down 停幾天,t 種類,s 停哪些樓（沒寫就是每層）,c 狀況,x 故障,fire}，G.lift.more 是第二台以後，多一個 dx（在樓梯右邊幾格）；
   fr 貨梯 {dx}、mode 調度方式、stag 錯開上班、svc 保養合約、man 是自己排的（沒寫就自動分區）。不碰 DOM。 */
BD.ITEMS.shaft={name:"電梯",cost:0,w:1,h:1,solid:[[0,0,1,1]],turns:1,fix:1,out:1};
function liftTall(){return towTall();}
function liftAll(){var L=G.lift;if(!Array.isArray(L.more))L.more=[];return [L].concat(L.more);}
function liftT(L){return LTYPE[L.t]||LTYPE.std;}
function liftDxs(){var L=G.lift,o=(L.more||[]).map(function(q){return q.dx;});if(L.fr)o.push(L.fr.dx);return o;}
function liftDx(i){if(!i)return 0;if(i===99)return G.lift.fr?G.lift.fr.dx-1:0;var L=(G.lift.more||[])[i-1];return L?L.dx-1:0;}
function liftAtX(x){var o=SP.liftAt(1),d=o?x-o.x:0,r=99;(G.lift.more||[]).forEach(function(q,i){if(q.dx===d)r=i+1;});return r;}
function liftLobby(){var r=0;if(G.floors>=15)Object.keys(G.tow.use).forEach(function(f){if(G.tow.use[f]==="lobby")r=+f;});return r;}
function liftStops(L){if(L.s)return L.s.filter(function(f){return f<=G.floors;});var a=[];for(var f=1;f<=G.floors;f++)a.push(f);return a;}
function liftMode(){return LMODE[G.lift.mode]||LMODE.avg;}
function liftOff(L){return L.down>0&&(!LFAULT[L.x]||LFAULT[L.x].m===0);}
/* 一台可以載多少人。s 是停哪些樓，from 從哪一層出發 */
function liftRaw(L,s,from){
  var top=0,n=0;s.forEach(function(f){if(f>=from){n++;top=Math.max(top,f);}});if(n<2)return 0;var T=liftT(L),skip=T.skip===0?0:top-from+1-n;
  return LIFT_CAP[clamp(L.lv||1,1,3)]*T.m/(1+.06*Math.max(0,n-4)+.02*skip);
}
/* 現在真的載得動多少（故障、停電、調度方式）。p：am 早上 pm 中午 */
function liftCapOf(L,p){
  if(liftOff(L))return 0;var s=liftStops(L),v=liftRaw(L,s,s.indexOf(1)>=0?1:s[0]||1)*liftMode()[p]*(G.lift.stag&&p==="am"?1.15:1);if(L.down>0&&LFAULT[L.x])v*=LFAULT[L.x].m;
  var C=G.dis&&G.dis.cur;if(C&&C.id==="power"&&C.st===2)v*=L.fire?.6:G.dis.prep.power?.35:0;return v;
}
/* 每一層要搭電梯的人 */
function liftDemand(p){
  var d=[],f;for(f=0;f<=G.floors;f++)d[f]=0;G.staff.forEach(function(s){if(s.seat&&SP.reg[s.seat.k])d[floorOf(s.seat.k)]++;});
  for(f=2;f<=G.floors;f++){
    var t=G.tow.ten[f],T=t&&TENANT[t.t];d[f]+=floorPop(f);if(p==="pm"){d[f]*=.8*(roomsOf("canteen").concat(roomsOf("pantry")).some(function(k){return floorOf(k)===f;})?.5:1);if(T)d[f]+=T.noon||0;}else if(T)d[f]+=T.am||0;
    d[f]*=f===2?.5:f===3?stairNice()?.7:.9:1;}
  if(p==="pm"&&G.tow.roof==="deck")d[G.floors]+=40;if(p==="pm"&&G.tow.roof==="spin")d[G.floors]+=30;d[1]=0;return d;
}
/* 把每一層的人分給有停的電梯，誰比較空就先搭誰 */
function liftSim(p,lifts,dem){
  var L=lifts||liftAll(),d=dem||liftDemand(p),lob=liftLobby(),S=L.map(liftStops),C=L.map(function(q){return liftCapOf(q,p);}),load=L.map(function(){return 0;}),o={f:[],l:[],un:[],c:C,d:d,help:[]},f,F=[],top=G.floors;
  function has(i,g){return S[i].indexOf(g)>=0;}
  for(f=2;f<=top;f++){
    var a=[],dead=false;L.forEach(function(q,i){if(!has(i,f))return;var g=has(i,1);if(!g&&!(lob&&has(i,lob)&&f!==1))return;if(!C[i]){dead=true;return;}a.push(i);});
    if(!a.length&&dead){L.forEach(function(q,i){if(C[i]&&has(i,1))a.push(i);});if(a.length)o.help[f]=1;}
    F.push({f:f,a:a,n:a.length});if(!a.length)o.un.push(f);
  }
  F.slice().sort(function(x,y){return x.n-y.n;}).forEach(function(q){
    if(!q.n)return;var u=d[q.f]*(o.help[q.f]?1.25:1)/8;if(u<=0)return;
    for(var k=0;k<8;k++){
      var b=-1,bv=1e9,bs=-1;q.a.forEach(function(i){var v=(load[i]+u)/C[i],s=-1;if(!has(i,1)&&!o.help[q.f]){var sv=1e9;L.forEach(function(z,j){if(C[j]&&has(j,1)&&has(j,lob)&&(load[j]+u)/C[j]<sv){sv=(load[j]+u)/C[j];s=j;}});if(s<0)return;v=Math.max(v,sv);}if(v<bv){bv=v;b=i;bs=s;}});
      if(b<0){if(!k)o.un.push(q.f);return;}load[b]+=u;if(bs>=0)load[bs]+=u;q.s=q.s||{};q.s[b]=(q.s[b]||0)+1;if(bs>=0)q.b=bs;
    }
  });
  o.l=L.map(function(q,i){return C[i]?load[i]/C[i]:0;});o.load=load;
  F.forEach(function(q){var v=0,n=0;Object.keys(q.s||{}).forEach(function(i){v+=o.l[i]*q.s[i];n+=q.s[i];});o.f[q.f]=n?Math.max(v/n,q.b!==undefined?o.l[q.b]:0):0;});return o;
}
function liftAm(){return dayMemo("liftam",function(){return liftSim("am");});}
function liftPm(){return dayMemo("liftpm",function(){return liftSim("pm");});}
function liftRatio(f){if(!liftTall()||f<2)return 0;return liftUn(f)?2:Math.max(liftAm().f[f]||0,liftPm().f[f]||0);}
function liftUn(f){return liftAm().un.indexOf(f)>=0;}
function liftWorst(){if(!liftTall())return 0;var d=liftAm().d,w=0;for(var f=2;f<=G.floors;f++)if(d[f]>0||liftPm().d[f]>0)w=Math.max(w,liftRatio(f));return w;}
/* 太擠會少做多少：100% 以下不影響，最多 −8% */
function crowdLoss(r){return r<=1?0:r<=1.5?(r-1)*.1:Math.min(.08,.05+(r-1.5)*.06);}
function crowdWord(r,un){return un?"沒有電梯停":r<=.8?"很順":r<=1?"剛好":r<=1.5?"有點擠":"很擠";}
var _fSlowAt=liftSlowAt;liftSlowAt=function(f){return !liftTall()?_fSlowAt(f):f<2?0:liftUn(f)?.08:crowdLoss(liftRatio(f));};
var _fSlow=liftSlow;liftSlow=function(){if(!liftTall())return _fSlow();return dayMemo("liftsl",function(){var n=0,v=0;G.staff.forEach(function(s){if(!s.seat||!SP.reg[s.seat.k])return;var f=floorOf(s.seat.k);if(f>1){n++;v+=liftSlowAt(f);}});return n?v/n:0;});};
function liftMor(){return liftAll().some(function(L){return L.t==="view"&&!liftOff(L);})?1:0;}
function liftBrand(){return liftMor();}
function liftFireOn(){return !!G.lift&&liftAll().some(function(L){return L.fire&&!liftOff(L);});}
/* 樓梯旁邊放了植物、燈、畫，大家比較願意走 */
function stairNice(){
  return dayMemo("stairs",function(){if(!liftTall())return false;var n=0;for(var f=1;f<=Math.min(4,G.floors);f++){var o=SP.liftAt(f);if(!o)continue;if(SP.fl[f].B.items.some(function(i){var T=BD.ITEMS[i.t];return !T.fix&&(T.gr||T.pt||T.deco||i.t==="plant")&&Math.abs(i.x-o.x)<=3&&Math.abs(i.y-o.y)<=3;}))n++;}return n>=3;});
}
/* 不同的分區有幾個 */
function liftZones(){var m={};liftAll().forEach(function(L){m[liftStops(L).join()]=1;});return Object.keys(m).length;}
function liftRange(L){                                          // 「1、9～14 樓」
  var s=liftStops(L),o=[],a=0,b=0;s.forEach(function(f){if(b&&f===b+1){b=f;return;}if(a)o.push(a===b?a:a+"～"+b);a=b=f;});if(a)o.push(a===b?a:a+"～"+b);return o.join("、")+" 樓";
}

/* ---------- 幫我分區 ----------
   把 2 樓到頂樓切成幾段，每一段分幾台，選最擠的那一段最不擠的切法。有空中大廳的時候，也試試從大廳出發 */
function zoneSolve(lo,hi,ls,w,from){
  var best=null,N=ls.length;if(!N)return lo>hi?{r:0,t:0,p:[]}:null;if(lo>hi)return {r:0,t:0,p:ls.map(function(i){return {i:i,s:[from]};})};
  var A=liftAll(),pre=[0],f;for(f=1;f<=hi;f++)pre[f]=pre[f-1]+(f>=lo?w[f]:0);var memoC={};
  function cap(i,a,b){var k=i+"|"+a+"|"+b;if(memoC[k])return memoC[k];var L=A[i],T=liftT(L),n=b-a+2,sk=T.skip===0?0:a-from-1;return memoC[k]=LIFT_CAP[L.lv||1]*T.m/(1+.06*Math.max(0,n-4)+.02*sk);}
  function go(k,a,j,mx,t,p){                                    // 還要切幾段、從哪一層開始、用到第幾台
    if(best&&mx>best.r+1e-9)return;
    var b0=k===1?hi:a,b1=k===1?hi:hi-k+1,n0=k===1?N-j:1,n1=k===1?N-j:N-j-k+1;
    for(var b=b0;b<=b1;b++){var W=pre[b]-pre[a-1];for(var n=n0,c;n<=n1;n++){c=0;for(var i=j;i<j+n;i++)c+=cap(ls[i],a,b);var r=W/c,m=Math.max(mx,r),q=p.concat([[a,b,j,n]]);
      if(k===1){if(!best||m<best.r-1e-9||Math.abs(m-best.r)<=1e-9&&t+c>best.t)best={r:m,t:t+c,z:q};}else go(k-1,b+1,j+n,m,t+c,q);}}
  }
  for(var K=1;K<=Math.min(N,3,hi-lo+1);K++)go(K,lo,0,0,0,[]);
  best.p=[];best.z.forEach(function(q){for(var i=q[2];i<q[2]+q[3];i++){var s=[from];for(var f=q[0];f<=q[1];f++)s.push(f);best.p.push({i:ls[i],s:s});}});return best;
}
function liftPlan(){
  var A=liftAll(),d=liftDemand("am"),w=d.map(function(v,f){return f<2?0:v+2;}),lob=liftLobby(),ls=A.map(function(L,i){return i;}).sort(function(x,y){return (A[x].t==="fast"?1:0)-(A[y].t==="fast"?1:0)||A[x].lv-A[y].lv;}),b=zoneSolve(2,G.floors,ls,w,1);
  if(lob&&ls.length>=3)for(var sh=1;sh<=2;sh++)for(var up=1;up+sh<ls.length;up++){
    var S=ls.slice(-sh),U=ls.slice(-sh-up,-sh),D=ls.slice(0,ls.length-sh-up),x=zoneSolve(2,lob,D,w,1),y=zoneSolve(lob+1,G.floors,U,w,lob),W=0,c=0,f;if(!x||!y)continue;for(f=lob+1;f<=G.floors;f++)W+=w[f];S.forEach(function(i){c+=liftRaw(A[i],[1,lob],1);});
    var r=Math.max(x.r,y.r,W/c);if(r<b.r)b={r:r,t:0,p:x.p.concat(y.p,S.map(function(i){return {i:i,s:[1,lob]};}))};
  }
  return b;
}
function liftAuto(){
  if(!liftTall())return "5 樓以上才需要分區";var A=liftAll(),b=liftPlan(),all=G.floors;b.p.forEach(function(q){if(q.s.length>=all)delete A[q.i].s;else A[q.i].s=q.s;});G.lift.man=0;memoClear();return "";
}
function liftAutoIf(){if(liftTall()&&!G.lift.man)liftAuto();}
/* 自己選停哪幾樓：至少要有一樓或空中大廳 */
function liftSetStops(i,s){
  var L=liftAll()[i];if(!L)return "找不到這台電梯";s=s.filter(function(f,j){return f>=1&&f<=G.floors&&s.indexOf(f)===j;}).sort(function(a,b){return a-b;});if(s.length<2)return "至少要停兩層";var lob=liftLobby();if(s.indexOf(1)<0&&!(lob&&s.indexOf(lob)>=0))return lob?"要停一樓或空中大廳":"一定要停一樓";
  if(s.length===G.floors)delete L.s;else L.s=s;G.lift.man=1;memoClear();return "";
}
function liftGrow(){
  if(!liftTall())return;if(!G.lift.man)return liftAuto();var f=G.floors;liftAll().forEach(function(L){if(L.s&&L.s.indexOf(f-1)>=0)L.s.push(f);});memoClear();
}

/* ---------- 買、升級、改種類 ---------- */
function liftVal(L){return LIFT_NEW+LIFT_STOP*liftStops(L).length+liftT(L).c+(L.lv>1?LIFT_COST[2]:0)+(L.lv>2?LIFT_COST[3]:0);}
function liftNewCost(t){return t==="fr"?LIFT_FR+LIFT_STOP*G.floors:LIFT_NEW+LIFT_STOP*G.floors+LTYPE[t].c;}
/* 新電梯可以放在樓梯旁邊的哪一格：每一層那一格和前面一格都不能有牆。家具可以搬走 */
function shaftScan(dx,cx,cy,mine){
  var W=BD.W,x=cx+dx,n=0,o={dx:dx,mv:0,why:""};if(x<0||x>=W)return {why:"沒有位置"};
  for(var f=1;f<SP.fl.length;f++){
    var B=SP.fl[f].B,cs=[cy*W+x,(cy+1)*W+x];if(cs.some(function(c){return !B.land[c];}))return {why:f+" 樓那邊沒有樓板"};if(B.H[(cy+1)*W+x]||f===1&&B.H[(cy+2)*W+x]&&0)return {why:f+" 樓有牆擋著"};
    var c=cs[0];if([B.H[c],B.H[c+W],B.V[cy*(W+1)+x],B.V[cy*(W+1)+x+1]].indexOf(BD.DOOR)>=0)return {why:f+" 樓那邊是門"};
    B.items.forEach(function(it){if(BD.cells(it).some(function(q){return cs.indexOf(q)>=0;})){if(BD.ITEMS[it.t].fix){if(!mine)o.why="旁邊已經是電梯";}else o.mv++;}});
    if(f===1){var F=SP.fl[1],v=F.D.id[c],k=v&&F.key[v],r=k&&G.rooms[k];if(r&&r.type!=="open")return {why:"一樓那邊是「"+ROOMS[r.type].name+"」"};}
  }
  return o;
}
function liftSpot(){
  var o=SP.liftAt(1),L=[],why="";if(!o)return {why:"還沒有樓梯和電梯"};for(var d=2;d<=9;d++)[d,1-d].forEach(function(dx){var q=shaftScan(dx,o.x,o.y);if(q.why){why=why||q.why;return;}q.v=Math.abs(dx-.5)+q.mv*1.5;L.push(q);});
  L.sort(function(a,b){return a.v-b.v;});for(var i=0;i<L.length&&i<8;i++)if(shaftWalk(L[i].dx,o))return L[i];return {why:L.length?"放在樓梯旁邊會擋住走道，先把走道留寬一點":"樓梯旁邊沒有空位（"+why+"）。先拆掉旁邊的牆，或把樓梯搬到寬一點的地方"};
}
/* 放下去以後，一樓的門和樓梯口還走得到，新的電梯口也走得到 */
function shaftWalk(dx,o){
  return [1,2,TOW_BASE+1].filter(function(f){return SP.fl[f];}).every(function(f){
    var F=SP.fl[f],B=F.B,X=BD.trial(B,{edges:[],del:[],add:[{id:-1,t:"shaft",x:o.x+dx,y:o.y,r:0}]}),cs=[o.y*BD.W+o.x+dx,(o.y+1)*BD.W+o.x+dx];X.items=X.items.filter(function(i){return BD.ITEMS[i.t].fix||!BD.cells(i).some(function(c){return cs.indexOf(c)>=0;});});
    var N=BD.nav(X);if(X.core&&BD.coreOk(B,F.N)&&!BD.coreOk(X,N))return false;var bad=false;BD.eachEdge(B,function(e,v){if(v!==BD.DOOR||bad)return;var a=BD.doorOk(F.N,e),b=BD.doorOk(N,e);bad=a[0]&&!b[0]||a[1]&&!b[1];});
    return !bad&&BD.nearNode(X,N,o.x+dx+.5,o.y+1.5,.7)>=0;});
}
/* 把每一層的電梯井照 G.lift 重新擺好，擋到的家具退三成 */
function shaftPut(){
  var o=SP.liftAt(1),D=liftDxs(),back=0,n=0;if(!o)return 0;
  SP.fl.forEach(function(F,f){
    if(!F||!f)return;var B=F.B,W=BD.W,m={};D.forEach(function(d){m[o.y*W+o.x+d]=m[(o.y+1)*W+o.x+d]=1;});
    B.items=B.items.filter(function(i){if(i.t==="shaft")return false;if(BD.ITEMS[i.t].fix||!BD.cells(i).some(function(c){return m[c];}))return true;back+=Math.round(BD.ITEMS[i.t].cost*BD.REFUND);n++;if(BD.ITEMS[i.t].mem&&G.xm)G.xm.free[i.t]=(G.xm.free[i.t]||0)+1;return false;});
    D.forEach(function(d){SP.put(B,"shaft",o.x+d,o.y);});F.src=SP.pack(B);G.bd.f[f]=F.src;F.D=BD.detect(B);F.N=BD.nav(B);SP.bind(f);});
  SP.undo=[];SP.redo=[];SP.index();SP.auto();if(back)addMoney(back,"build");memoClear();assignSeats();return n;
}
function liftBuyBlock(t){
  if(!liftTall())return "5 樓以上才能裝第二台";if(t==="fr"){if(G.lift.fr)return "一棟只要一台貨梯";}else if(liftAll().length>=liftMax(G.floors))return G.floors+" 樓的大樓最多 "+liftMax(G.floors)+" 台客梯";
  return G.money<liftNewCost(t)?"資金不足，需要 "+fmtMoney(liftNewCost(t)):"";
}
function liftAdd(t){
  if(t!=="fr"&&!LTYPE[t])return "";var e=liftBuyBlock(t);if(e)return e;var p=liftSpot();if(p.why)return p.why;addMoney(-liftNewCost(t),"build");
  if(t==="fr")G.lift.fr={dx:p.dx};else liftAll()[0].more.push({dx:p.dx,lv:1,t:t,down:LFAULT.make.d,x:"make",c:100});var n=shaftPut();if(t!=="fr")liftAutoIf();
  HOOK.log((t==="fr"?"貨梯裝好了":"第 "+liftAll().length+" 台電梯開始安裝，"+LFAULT.make.d+" 天後可以搭")+(n?"，搬走了 "+n+" 件家具":""),"good");HOOK.sfx("build");return "";
}
/* 多一台的話會變怎樣（只試算） */
function liftIf(t){
  var A=liftAll(),old=JSON.stringify(G.lift),w0=liftWorst(),w1;A[0].more.push({dx:0,lv:1,t:t,down:0,c:100});memoClear();try{if(!G.lift.man)liftAuto();w1=liftWorst();}finally{G.lift=JSON.parse(old);memoClear();}return [w0,w1];
}
function liftUpBlock(i){var L=liftAll()[i];if(!L)return "";if((L.lv||1)>=3)return "已經是最快的電梯";return G.money<LIFT_COST[L.lv+1]?"資金不足，需要 "+fmtMoney(LIFT_COST[L.lv+1]):"";}
function liftUpOne(i){var e=liftUpBlock(i),L=liftAll()[i];if(e||!L)return e;L.lv++;addMoney(-LIFT_COST[L.lv],"build");if(L.x!=="make"){L.down=0;L.x="";}L.c=Math.max(L.c===undefined?100:L.c,90);memoClear();liftAutoIf();HOOK.log((+i+1)+" 號電梯升級到 "+L.lv+" 級","good");return "";}
function liftType(i,t){var L=liftAll()[i],T=LTYPE[t];if(!L||!T)return "";if((L.t||"std")===t)return "已經是了";if(G.money<T.c)return "資金不足，需要 "+fmtMoney(T.c);if(T.c)addMoney(-T.c,"build");L.t=t;memoClear();liftAutoIf();return "";}
function liftFire(i){var L=liftAll()[i];if(!L||L.fire)return "已經有了";if(G.money<LIFT_FIRE)return "資金不足，需要 "+fmtMoney(LIFT_FIRE);addMoney(-LIFT_FIRE,"build");L.fire=1;return "";}
function liftSet(k,v){if(k==="mode"&&LMODE[v])G.lift.mode=v;if(k==="stag")G.lift.stag=+v?1:0;if(k==="svc"&&LSVC[+v])G.lift.svc=+v;memoClear();return "";}
/* 每月：電費和保養 */
function liftMonthly(){
  if(!liftTall())return 0;var S=LSVC[G.lift.svc||0],e=0;liftAll().forEach(function(L){e+=1200*liftStops(L).length*(G.lift.mode==="eco"?.7:1)*(1+G.stage*.1)+liftVal(L)*S.r;});if(G.lift.fr)e+=1500*G.floors;return Math.round(e/100)*100;
}
KMONTH.push(function(){
  if(!liftTall())return;addMoney(-liftMonthly(),"tower");var S=G.lift.svc||0;liftAll().forEach(function(L){L.c=clamp((L.c===undefined?100:L.c)+[0,7,13][S],0,100);});
  if(G.lift.mode==="vip"&&chance(.25)){mor(-1);HOOK.log("有人在電梯口貼了一張紙：「我也很重要」","");}
});
var _fBid=bidChance;bidChance=function(o,b){return clamp(_fBid(o,b)+(liftTall()&&G.lift.mode==="vip"?.01:0),.05,.95);};
KOUT.push(function(){return liftTall()&&G.lift.stag?.997:1;});            // 錯開上班：早上一小時不容易開會

/* ---------- 故障 ---------- */
function liftFail(i,x){
  var L=liftAll()[i],Q=LFAULT[x];if(!L||!Q)return;L.x=x;L.down=Q.d;G.tow.flt=(G.tow.flt||0)+1;memoClear();
  var c=G.lift.svc===2||x==="stuck"?0:Math.round(liftVal(L)*(x==="cable"?.05:.008)/100)*100;if(c)addMoney(-c,"tower");kitStat("liftBad");HOOK.log((i+1)+" 號電梯"+Q.n+"，"+Q.d+" 天"+(c?"，修理費 "+fmtMoney(c):""),"bad");if(x==="stuck")kitAsk("liftstuck",{i:i},{pri:1,days:4});
}
function liftDay(){
  if(!liftTall())return;var R=liftAm(),svc=G.lift.svc||0,A=liftAll(),busy=A.some(function(L){return L.down>0;}),mech=useCount("mech")?.85:1;
  A.forEach(function(L,i){
    if(L.c===undefined)L.c=100;if(i>0&&L.down>0||i===0&&L.down>0&&L.x){/* 1 號電梯的 down 在 sys-layout.js 每天減 1 */if(i>0)L.down--;if(L.down<=0||i===0&&L.down<=0){if(L.x==="cable")L.c=100;if(L.x==="make")HOOK.log((i+1)+" 號電梯可以搭了","good");L.x="";L.down=0;memoClear();if(i>0)return;}return;}
    if(L.x&&L.down<=0){if(L.x==="cable")L.c=100;L.x="";memoClear();}
    L.c=clamp(L.c-(.09+.006*G.floors)*(.6+.6*Math.min(2,R.l[i]||0))*[1.4,1,.8][svc]*mech,0,100);
    if(busy)return;var p=Math.pow((105-L.c)/100,2)*.03*[0,1.5,1,.3][L.lv||1]*LSVC[svc].p;
    if(chance(p)){busy=true;liftFail(i,L.c<35&&chance(.5)?"cable":wpick(["door","even","roof","stuck"],function(x){return {door:3,even:2,roof:1.5,stuck:1.5}[x];}));}
  });
  var T=G.tow;if(!T.lev)T.lev=G.day+irand(12,26);if(G.day>=T.lev&&G.staff.length>=12&&!kitHas("liftev")){T.lev=G.day+irand(26,40);var l=LIFTEV.filter(function(e){return !(T.seen["l_"+e[0]]>=G.year-1);});if(l.length)kitAsk("liftev",{id:pick(l)[0]},{days:12});}
}
KIT.liftev=function(a){
  var E=LIFTEV.filter(function(e){return e[0]===a.d.id;})[0];if(!E||!liftTall())return null;return {kick:"電梯裡",title:E[1],text:towSay(E[2]),ic:"staff",tone:"#eef0f4",snd:"tw_ding",choices:E[3].map(function(c){var x=towChoice(c);x.fn=function(){G.tow.seen["l_"+E[0]]=G.year;kitStat("liftEv");return "";};return x;})};
};
KIT.liftstuck=function(a){
  var L=liftAll()[a.d.i];if(!L)return null;var hi=clamp(Math.round(G.floors*.6),3,G.floors),c=G.lift.svc===2?0:Math.round(liftVal(L)*.006/100)*100,fast=liftFireOn()||G.tow.roof==="heli";
  function free(d){return function(){L.x="";L.down=d;if(d)L.x="roof";memoClear();return "";};}
  return {kick:(a.d.i+1)+" 號電梯",title:TRESCUE.title,text:TRESCUE.text.replace("{a}",hi-1).replace("{b}",hi),note:fast?"有消防電梯或停機坪，救人比較快":"沒有人受傷，只是有點熱",ic:"warn",tone:"#fbe0dc",snd:"dis_warn",
    choices:[{t:"請原廠馬上來",sub:(c?"花 "+fmtMoney(c):"保養合約包了")+"，今天就好",say:"師傅二十分鐘就到了。門打開的時候，蛋糕少了一角。沒有人承認。",fn:function(){if(c)addMoney(-c,"tower");return free(0)();}},
      {t:"請消防隊",sub:"不用錢，這台明天才能用"+(fast?"":"。士氣 −1"),fx:fast?{}:{mor:-1},say:"消防員把門拉開，先伸手接的是烏龜。",fn:free(1)},
      {t:"隔著門陪他們說話，等人來",sub:"這台明天才能用。士氣 +2，也許有人會變成好朋友",fx:{mor:2},say:"你坐在地上，背靠著門。你們聊了小時候最怕的東西。四個人裡面，有兩個後來每天一起吃午餐。",fn:function(){kitStat("liftTalk");return free(1)();}}]};
};

/* ---------- 整座搬走、擺家具：不能擋到電梯口 ---------- */
var _fWhy=SP.coreWhy;SP.coreWhy=function(x,y,first){
  var w=_fWhy(x,y,first);if(w||first)return w;if(towTall()){var P=G.tow.pl;if(x<P.x||y<P.y||x+2>P.x+P.w||y+2>P.y+P.h)return "塔樓沒有這麼大，換個位置";}
  var D=liftDxs();for(var i=0;i<D.length;i++){var q=shaftScan(D[i],x,y,true);if(q.why)return "電梯放不下："+q.why;if(q.mv)return "其他電梯的位置有家具，先搬走";}return "";
};
var _fPut=SP.putCore;SP.putCore=function(x,y){_fPut(x,y);if(liftDxs().length)shaftPut();};
var _fCan=BD.canPut;BD.canPut=function(B,D,m,it){
  var w=_fCan(B,D,m,it);if(w||it.t==="shaft"||it.t==="lift")return w;var cs=null;for(var i=0;i<B.items.length;i++){var s=B.items[i];if(s.t!=="shaft")continue;cs=cs||BD.cells(it);if(cs.indexOf((s.y+1)*BD.W+s.x)>=0)return "會擋住電梯口";}return "";
};
var _fWall=BD.planWall;BD.planWall=function(B,D,path){var P=_fWall(B,D,path);if(P.ok&&B.items.some(function(s){return s.t==="shaft"&&path.some(function(e){return e.o==="h"&&e.x===s.x&&e.y===s.y+1;});}))BD.fail(P,"會擋住電梯口");return P;};
var _fUpBlk=liftUp;liftUp=function(){return liftTall()?liftUpOne(0):_fUpBlk();};

/* ---------- 給畫面用：一個人要搭哪一台、到哪一層下 ---------- */
function liftHop(a,b){
  if(!liftTall())return {i:0,f:b};var A=liftAll(),lob=liftLobby();
  function by(x,y){var c=[],R=liftAm().l;A.forEach(function(L,i){if(liftOff(L))return;var s=liftStops(L);if(s.indexOf(x)>=0&&s.indexOf(y)>=0)c.push(i);});c.sort(function(p,q){return (R[p]||0)-(R[q]||0);});return c.length?{i:c[Math.floor(rnd()*Math.min(2,c.length))],f:y}:null;}
  var h=by(a,b);if(h)return h;if(a!==1&&lob&&a!==lob&&b>lob&&(h=by(a,lob)))return h;if(a!==1&&(h=by(a,1)))return h;if(lob&&a!==lob&&(h=by(a,lob)))return h;return null;
}
function liftHow(a,b){var d=Math.abs(a-b),p=d===1?.5:d===2?stairNice()?.3:.1:0;return rnd()<p||!liftHop(a,b)&&d<9?"stair":"lift";}
function liftWait(a,b){if(!liftTall())return liftSlow()>0?16:5;return 4+clamp((liftRatio(Math.max(a,b))-.8)*20,0,18);}
/* 顧問和提醒 */
function liftTip(){
  if(!liftTall())return null;var A=liftAll(),un=liftAm().un.filter(function(f){return liftAm().d[f]>0;}),w=liftWorst();if(un.length)return {t:un.join("、")+" 樓沒有電梯停",d:"那一層的人產出 −8%",act:["liftAuto","","幫我分區"]};
  if(w<=1)return null;if(G.lift.man){var p=liftPlan();if(p.r<w*.85)return {t:"重新分區會順很多",d:"現在最擠的地方是 "+Math.round(w*100)+"%",act:["liftAuto","","幫我分區"]};}
  var i=A.map(function(L,j){return j;}).filter(function(j){return A[j].lv<3;}).sort(function(x,y){return A[x].lv-A[y].lv;})[0];if(i!==undefined)return {t:(i+1)+" 號電梯可以升級",d:"最擠的地方是 "+Math.round(w*100)+"%，升級後可以載 "+LIFT_CAP[A[i].lv+1]+" 人",act:["liftUpI",i,"升級"]};
  if(A.length<liftMax(G.floors))return {t:"再加一台會變順",d:"最擠的地方是 "+Math.round(w*100)+"%",act:["liftNew","","加一台"]};if(!G.lift.stag)return {t:"試試錯開上班",d:"早上可以多載 15%",act:["liftSet","stag:1","錯開上班"]};return {t:"電梯已經很多了，還是很擠",d:"高樓層蓋餐廳或茶水間，中午會少很多人",act:null};
}
var _fAdv=advisors;advisors=function(){var o=_fAdv(),t=liftTip();if(t)o.push({who:"營運長",t:t.t,why:t.d,eff:"電梯不擠，大家才不會遲到",tab:"office",lv:1});return o.sort(function(a,b){return b.lv-a.lv;});};
function liftFix(L,floors){
  if(!isObj(L))return;if(L.more!==undefined&&!Array.isArray(L.more))delete L.more;var seen={0:1,1:1};
  function one(q){if(q.t!==undefined&&!LTYPE[q.t])delete q.t;if(q.s!==undefined){q.s=Array.isArray(q.s)?q.s.filter(function(f){return Math.floor(f)===f&&f>=1&&f<=floors;}):[];if(q.s.length<2)delete q.s;}if(q.c!==undefined)q.c=numOr(q.c,100,0,100);if(q.x&&!LFAULT[q.x])q.x="";}
  one(L);if(L.more){L.more=L.more.filter(function(q){if(!isObj(q)||Math.floor(q.dx)!==q.dx||Math.abs(q.dx)>12||seen[q.dx])return false;seen[q.dx]=1;q.lv=numOr(Math.floor(q.lv),1,1,3);q.down=numOr(Math.floor(q.down),0,0,30);one(q);return true;}).slice(0,5);}
  if(L.fr&&(!isObj(L.fr)||Math.floor(L.fr.dx)!==L.fr.dx||seen[L.fr.dx]))delete L.fr;if(L.mode&&!LMODE[L.mode])delete L.mode;if(L.svc&&!LSVC[L.svc])L.svc=0;
}
/* 貨梯：裝修和家具便宜一點 */
var _fRoomCost=roomCost;roomCost=function(t,l){var c=_fRoomCost(t,l);return G.lift&&G.lift.fr&&liftTall()?Math.round(c*.9/100)*100:c;};
