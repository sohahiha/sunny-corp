"use strict";
/* ================= 擴充規則（七）：房間效果、採光、辦公室分數、裝飾 =================
   房間不再有等級。效果 = 必要家具齊全的比例 ×（100% + 面積加成 + 家具加成），最多 300%。
   100% 等於以前的 1 級，300% 等於以前的 3 級，所以其他規則的數字都沿用。需求表在 data-furn.js。
   不碰 DOM。舊存檔的房間記著以前的等級 r.keep，效果不會比以前低。 */
var POW_AREA=.8,POW_FURN=1.2,POW_MAX=3;

/* ---------- 房間裡有什麼 ---------- */
SP.count=function(k){
  var R=SP.reg[k];if(!R)return {};if(R.cnt)return R.cnt;var c=R.cnt={},B=SP.fl[R.f].B,by=SP.byId(R.f);
  R.r.items.forEach(function(i){var it=by[i];if(it)c[it.t]=(c[it.t]||0)+1;});return c;
};
SP.byId=function(f){var F=SP.fl[f];if(F.idv!==SP.ver){F.idv=SP.ver;F.ids={};F.B.items.forEach(function(it){F.ids[it.id]=it;});}return F.ids;};

/* ---------- 效果：把這一間當作 type 來用，會有幾成效果，還缺什麼 ---------- */
function roomCalc(k,type){return furnCalc(type,SP.reg[k]?SP.reg[k].n:0,SP.count(k));}
/* n 是格數，c 是 {家具:件數} */
function furnCalc(type,n,c){
  var q=RNEED[type],used={},o={need:[],plus:[],base:0,area:0,furn:0,pow:0,min:q.min[0],good:q.good,n:n};
  q.need.forEach(function(x){
    var a=Math.min(x.n,c[x.id]||0),h=a;used[x.id]=a;
    for(var y in FURN_AS)if(FURN_AS[y][0]===x.id&&h<x.n&&c[y]){var z=Math.min(c[y],Math.ceil((x.n-h)/FURN_AS[y][1]));used[y]=z;h=Math.min(x.n,h+z*FURN_AS[y][1]);}
    o.need.push({id:x.id,n:x.n,have:h});o.base+=h/x.n/q.need.length;});
  q.plus.forEach(function(x){var h=Math.min(x.n,(c[x.id]||0)-(used[x.id]||0)+(x.id==="aircon"&&c.ac||0)),v=BD.ITEMS[x.id].pw/100;o.plus.push({id:x.id,n:x.n,have:h,v:v});o.furn+=h*v;});
  o.raw=o.furn;o.furn=Math.min(POW_FURN,o.furn);o.area=POW_AREA*clamp((n-q.min[0])/(q.good-q.min[0]),0,1);
  if(o.need[0].have)o.pow=Math.round(o.base*(1+o.area+o.furn)*100)/100;return o;
}
/* 目前的效果，1 就是 100%。開放辦公區和老闆辦公室沒有大小之分。
   舊存檔的房間從以前的等級 keep 開始，k0 是轉換當時算出來的效果，之後加家具、擴大的部分再往上加 */
function roomPow(k){
  var r=G.rooms[k],R=SP.reg[k];if(!r||!R)return 0;
  if(R.pT!==r.type||R.pK!==r.keep){R.pT=r.type;R.pK=r.keep;R.pV=r.type==="open"||r.type==="boss"?r.keep||1:Math.min(POW_MAX,r.keep?r.keep+Math.max(0,roomCalc(k,r.type).pow-(r.k0||0)):roomCalc(k,r.type).pow);}
  return R.pV;
}
/* 佈局試算用：還沒蓋的也算得出來，至少當作 100% */
function layPow(k,r){return r===G.rooms[k]?Math.max(1,roomPow(k)):Math.max(1,r.keep||0,r.type==="open"||r.type==="boss"?1:roomCalc(k,r.type).pow);}
function powText(p){return Math.round(p*100)+"%";}
/* 以前每一級一個數字的表，中間的用比例算 */
function powAt(A,p){p=clamp(p,0,A.length-1);var i=Math.min(A.length-2,Math.floor(p));return A[i]+(A[i+1]-A[i])*(p-i);}
/* 還缺的必要家具 [{id,n}] */
function roomMiss(k,type){return roomCalc(k,type).need.filter(function(x){return x.have<x.n;}).map(function(x){return {id:x.id,n:x.n-x.have};});}
function missText(l){return l.map(function(x){return BD.ITEMS[x.id].name+(x.n>1?" ×"+x.n:"");}).join("、");}
/* 這一間現在能不能發揮作用；空字串是可以 */
function roomIdle(k){
  var r=G.rooms[k];if(!r||r.build||r.type==="open"||r.keep)return "";var m=roomMiss(k,r.type);if(!m.length)return "";
  return (r.type!=="boss"&&roomPow(k)>0?"家具不齊，效果打折：缺 ":"還不能用，缺 ")+missText(m);
}
/* 這間每月的設備保養，st 是公司階級（不寫就是現在） */
function roomUp(k,st){var r=G.rooms[k];if(!r||r.type==="boss"||!r.lv)return 0;return ROOMS[r.type].up*(1+.7*(Math.max(1,roomPow(k))-1))*(careNew()?CARE_ROOM[st===undefined?G.stage:st]:1);}

/* ---------- 自動擺家具 ----------
   靠牆的沿著北面的牆放，桌子放中間，門口前面盡量留空。先整間擺好再檢查一次走道，不通才一件一件試 */
SP.arrange=function(B,D,N,R,list){
  var W=BD.W,box=SP.rect(R).box,cx=box[0]+box[2]/2,cy=box[1]+box[3]/2,hold={},g=B.gate||B.core;
  function inn(c){return c>=0&&D.id[c]===R.id;}
  R.doors.forEach(function(e){var s=BD.sides(e),d=e.o==="h"?W:1;if(inn(s[0])){hold[s[0]]=3;if(inn(s[0]-d))hold[s[0]-d]=1;}if(inn(s[1])){hold[s[1]]=3;if(inn(s[1]+d))hold[s[1]+d]=1;}});
  if(g)for(var gy=g.y;gy<g.y+g.h+1;gy++)for(var gx=g.x;gx<g.x+g.w;gx++)hold[gy*W+gx]=3;
  var L=list.map(function(t,i){return {t:t,i:i,a:BD.ITEMS[t].w*BD.ITEMS[t].h};}).sort(function(a,b){return b.a-a.a||a.i-b.i;});
  function run(safe){
    var X={money:1e12,land:B.land,floor:B.floor,H:B.H,V:B.V,gate:B.gate,core:B.core,nid:B.nid,items:B.items.slice()},m=BD.itemMap(B),add=[],no=[];
    L.forEach(function(q){
      var t=q.t,T=BD.ITEMS[t],mid=T.w>1&&T.h>1&&!T.boss&&t!=="desk"&&!T.wall||t==="toys"||t==="tea",c=[];
      R.cells.forEach(function(c0){
        var x=c0%W,y=(c0-x)/W,s=0,up=true,lf=true,i,j,n;if(x+T.w>W||y+T.h>BD.H)return;
        for(j=0;j<T.h;j++)for(i=0;i<T.w;i++){n=(y+j)*W+x+i;if(!inn(n)||m[n])return;if(hold[n])s+=hold[n]*12;}
        for(i=0;i<T.w;i++){n=y*W+x+i;if(!B.H[n])up=false;if(m[n-W])s+=9;n=(y+T.h)*W+x+i;if(m[n])s+=9;else if(!inn(n))s+=mid?4:9;}
        for(j=0;j<T.h;j++){n=(y+j)*W+x;if(!B.V[(y+j)*(W+1)+x]&&!B.V[(y+j)*(W+1)+x+T.w])lf=false;if(mid){if(m[n-1])s+=6;if(m[n+T.w])s+=6;}}
        if(mid)s+=Math.abs(x+T.w/2-cx)+Math.abs(y+T.h/2-cy)*1.3;else if(t==="desk")s+=(y-box[1])*2+(x-box[0])*.2;
        else s+=(up?0:lf?7:16)+Math.min(x-box[0],box[0]+box[2]-x-T.w)*.3;
        c.push([s,x,y]);
      });
      c.sort(function(a,b){return a[0]-b[0]||a[2]-b[2]||a[1]-b[1];});
      for(var i=0,k=0;i<c.length&&k<14;i++){
        var it={id:X.nid,t:t,x:c[i][1],y:c[i][2],r:0};if(BD.canPut(B,D,m,it))continue;k++;
        if(safe&&!BD.planItem(X,D,N,t,it.x,it.y,0,1).ok)continue;
        X.items.push(it);X.nid++;BD.cells(it).forEach(function(n){m[n]=it.id;});add.push(it);return;
      }
      no.push(t);
    });
    return {add:add,no:no,X:X};
  }
  var o=run(false);if(o.add.length&&!SP.clear(B,N,o.X))o=run(true);return o;
};
/* 原本走得到的門和座位，現在是不是都還走得到 */
SP.clear=function(B,N,X){
  var N2=BD.nav(X),ok=true;BD.eachEdge(B,function(e,v){if(v!==BD.DOOR||!ok)return;var a=BD.doorOk(N,e),b=BD.doorOk(N2,e);if(a[0]&&!b[0]||a[1]&&!b[1])ok=false;});
  if(ok&&B.core)ok=!BD.coreOk(B,N)||BD.coreOk(X,N2);
  return ok&&!X.items.some(function(q){return BD.ITEMS[q.t].seat&&BD.seatNode(X,N2,q)<0&&(B.items.indexOf(q)<0||BD.seatNode(B,N,q)>=0);});
};
function needList(k,type){var o=[];roomMiss(k,type).forEach(function(x){for(var i=0;i<x.n;i++)o.push(x.id);});return o;}

/* ---------- 試算：窗戶、地板、搬家具、一次補齊；裝飾先用倉庫裡的 ---------- */
var _uPlan=SP.plan;
SP.plan=function(f,kind,a,c,d,e){
  var F,P,k,T,D;
  if(kind==="window"){F=SP.buy(f);return BD.planWindow(F.B,F.D,a);}
  if(kind==="floor"){F=SP.buy(f);return BD.planFloor(F.B,F.D,a,c,BD.FLOORS[c].cost);}
  if(kind==="move"){
    F=SP.buy(f);P=BD.planMove(F.B,F.D,F.N,a,c,d,e);var it=P.add[0];if(!it)return P;
    k=F.key[F.D.id[d*BD.W+c]];if(BD.ITEMS[it.t].seat&&k&&P.ok)SP.deskOk(P,k);return P;
  }
  if(kind==="furnish"){
    F=SP.buy(f);P=BD.plan();var R=SP.reg[a],l=c||needList(a,G.rooms[a].type);if(!R||!l.length)return BD.fail(P,"必要的家具都放好了");
    var o=SP.arrange(F.B,F.D,F.N,R.r,l),st=Object.assign({},G.store);P.add=o.add;P.no=o.no;P.store=[];
    o.add.forEach(function(q){var t=BD.ITEMS[q.t];if(t.deco&&st[t.deco]>0){st[t.deco]--;P.store.push([t.deco,-1]);}else P.cost+=t.cost;});
    if(!o.add.length)return BD.fail(P,"放不下"+BD.ITEMS[o.no[0]].name+"，先清出空間或擴大房間");
    return BD.pay(F.B,P);
  }
  if(kind==="item"){
    T=BD.ITEMS[a];D=T.deco&&DECO[T.deco];
    if(D){
      var own=G.store[T.deco]>0,m=G.money;F=SP.buy(f);
      P=BD.planItem(F.B,F.D,F.N,a,c,d,e,own);if(own)P.store=[[T.deco,-1]];else if(D.war&&!decoOk(T.deco))BD.fail(P,"解鎖條件："+D.how);return P;
    }
  }
  P=_uPlan(f,kind,a,c,d,e);
  if(kind==="remove"||kind==="raze"){          // 拆下來的裝飾收進倉庫，不退錢
    P.store=[];P.del.forEach(function(id){var t=BD.ITEMS[BD.find(SP.fl[f].B,id).t];if(!t.deco)return;P.cost+=Math.round(t.cost*BD.REFUND);P.store.push([t.deco,1]);});
    if(Object.is(P.cost,-0))P.cost=0;
  }
  return P;
};
/* 一次放一件裝飾到指定房間（事件、測試、清單上的「放一件」） */
function addDeco(k,id){
  var D=DECO[id],R=SP.reg[k];if(!R||!D)return "";if(D.war&&!decoOk(id)&&!(G.store[id]>0))return "解鎖條件："+D.how;
  var P=SP.plan(R.f,"furnish",k,[D.it]);return P.ok?SP.commit(R.f,P):P.why;
}
function decoCount(){return sum(SP.fl,function(F){return F?sum(F.B.items,function(it){return BD.ITEMS[it.t].deco?1:0;}):0;});}

/* 兩間房間的用途對調時，家具跟著搬（辦公桌留著）。必要的家具在新的房間放不下就不搬；放不下的其他家具，裝飾收進倉庫、一般家具退三成 */
SP.swap=function(a,b){
  var A=SP.reg[a],C=SP.reg[b],FA=SP.fl[A.f],FB=SP.fl[C.f],base={},back=0,stay=[];
  function take(R,F){var by=SP.byId(R.f);return R.r.items.map(function(i){return by[i];}).filter(function(it){return !BD.ITEMS[it.t].seat&&!BD.ITEMS[it.t].fix;});}
  var ta=take(A,FA),tb=take(C,FB),gone=ta.concat(tb);
  [A.f,C.f].forEach(function(f){if(!base[f])base[f]=Object.assign({},SP.fl[f].B,{items:SP.fl[f].B.items.filter(function(it){return gone.indexOf(it)<0;})});});
  function put(R,F,l,type){
    if(!l.length)return "";var X=base[R.f],o=SP.arrange(X,F.D,F.N,R.r,l.map(function(it){return it.t;}));X.items=X.items.concat(o.add);o.add.forEach(function(it){X.nid=Math.max(X.nid,it.id+1);});
    var need=type&&RNEED[type]?RNEED[type].need.map(function(x){return x.id;}):[],w=o.no.filter(function(t){return need.indexOf(t)>=0;})[0];
    stay=stay.concat(o.no);return w?"那間放不下"+BD.ITEMS[w].name:"";
  }
  var rA=G.rooms[a],rB=G.rooms[b],e=put(C,FB,ta,rA&&rA.type)||put(A,FA,tb,rB&&rB.type);if(e)return e;
  stay.forEach(function(t){var T=BD.ITEMS[t];if(T.deco)storeAdd(T.deco);else back+=Math.round(T.cost*BD.REFUND);});if(back)addMoney(back,"build");
  Object.keys(base).forEach(function(f){var F=SP.fl[f];F.B.items=base[f].items;F.B.nid=base[f].nid;F.src=SP.pack(F.B);G.bd.f[f]=F.src;F.D=BD.detect(F.B);F.N=BD.nav(F.B);});
  SP.undo=[];SP.redo=[];return "";
};

/* ---------- 採光 ---------- */
var SUN_NO=["server","datacenter","warehouse","media","livestudio","solar","boss"];           // 不需要陽光的房間，不列入分數
/* 照到光的比例 0～1：一扇對外的窗照亮 BD.LIT 格；落地燈最多補到一半 */
function roomLight(k){
  var R=SP.reg[k],r=G.rooms[k];if(!R)return 0;if(r&&r.type==="garden")return 1;
  if(R.lit===undefined){var c=SP.count(k),l=0;for(var t in c)if(BD.ITEMS[t].lit)l+=BD.ITEMS[t].lit*c[t];R.lit=Math.min(1,(R.win*BD.LIT+Math.min(l,R.n/2))/R.n);}
  return R.lit;
}
var _uIndex=SP.index;SP.index=function(){
  _uIndex();SP.fl.forEach(function(F,f){if(!F)return;var w=BD.windows(F.B,F.D);(SP.keys[f]||[]).forEach(function(k){SP.reg[k].win=w[SP.reg[k].r.id]||0;});});
};

/* ---------- 辦公室分數：採光 25、綠化 20、裝飾 25、擁擠度 15、噪音 15，合計 100 ---------- */
var OS_MAX={sun:25,green:20,deco:25,space:15,quiet:15},OS_NAME={sun:"採光",green:"綠化",deco:"裝飾",space:"擁擠度",quiet:"噪音"},OS_KEYS=Object.keys(OS_MAX);
function officeBase(){
  var o={area:0,sa:0,sl:0,pt:0,gr:roomLvSum("garden")*2+(done("green")?2:0),hush:0,rooms:0,noise:0,why:[],n:0},c={},T=THEMES[G.theme]||{};
  PLOT_KEYS.forEach(function(k){
    var R=SP.reg[k],r=G.rooms[k];o.area+=R.n;if(!r||R.hall)return;o.rooms++;
    if(SUN_NO.indexOf(r.type)<0){o.sa+=R.n;o.sl+=R.n*roomLight(k);}
    if(ROOMS[r.type].office&&R.desks>12){o.noise+=(R.desks-12)*.12;}});
  SP.fl.forEach(function(F){if(F)F.B.items.forEach(function(it){c[it.t]=(c[it.t]||0)+1;});});
  Object.keys(c).forEach(function(t){var I=BD.ITEMS[t],n=c[t];if(I.pt)o.pt+=I.pt*(Math.min(n,3)+Math.max(0,n-3)*.5);if(I.gr)o.gr+=I.gr*n;if(I.hush)o.hush+=I.hush*n;});
  o.pt+=T.pt||0;o.gr+=T.gr||0;
  layNow().links.forEach(function(l){if(l.bad)o.noise+=3;});
  LAY_EDGE.forEach(function(e){var a=roomReady(e[0]),b=roomReady(e[1]);if(a&&b&&(LAY_LOUD.indexOf(a.type)>=0&&ROOMS[b.type].office||LAY_LOUD.indexOf(b.type)>=0&&ROOMS[a.type].office))o.noise+=1.2;});
  o.noise=Math.max(0,o.noise*8/Math.max(8,o.rooms)-o.hush*.25);
  o.grNeed=.5*Math.sqrt(o.area);o.ptNeed=1.1*Math.sqrt(o.area);return o;
}
/* 房間和家具一天算一次，坐了幾個人每次重數 */
function officeRaw(){
  var o=Object.assign({},dayMemo("ob",officeBase));
  o.n=sum(G.staff,function(s){return s.seat?1:0;});o.per=o.area/Math.max(2,o.n);return o;
}
/* 後面五個（com、eff、cre、brd、grn，0～50）是其他規則讀的：擁擠度→士氣、採光→產出、噪音→新人成長、裝飾→品牌、綠化→社會形象 */
function officeScore(){return memo("os",function(){
  var q=officeRaw(),o={raw:q};
  o.sun=Math.round(25*(q.sa?q.sl/q.sa:0));o.green=Math.round(20*clamp(q.gr/Math.max(1,q.grNeed),0,1));o.deco=Math.round(25*clamp(q.pt/Math.max(1,q.ptNeed),0,1));
  o.space=Math.round(15*clamp((q.per-6)/8,0,1));o.quiet=Math.round(clamp(15-q.noise,0,15));
  o.total=o.sun+o.green+o.deco+o.space+o.quiet;
  o.com=50*o.space/15;o.eff=50*o.sun/25;o.cre=50*o.quiet/15;o.brd=50*o.deco/25;o.grn=50*o.green/20;
  var s=G.bd&&G.bd.os;if(Array.isArray(s)){["com","eff","cre","brd","grn","total"].forEach(function(k,i){if(s[i]>o[k])o[k]=s[i];});}      // 舊存檔：不會比改版前低
  return o;});}
/* 哪一項最值得改善，給面板和顧問用 */
function officeTip(){
  var o=officeScore(),q=o.raw,l=OS_KEYS.map(function(k){return [OS_MAX[k]-o[k],k];}).sort(function(a,b){return b[0]-a[0];})[0];if(l[0]<4)return "";
  return {sun:"多在外牆裝窗戶，還缺大約 "+Math.max(1,Math.ceil((q.sa-q.sl)/BD.LIT))+" 扇",green:"多放盆栽、花圃，或蓋一間屋頂花園",deco:"擺一些裝飾，不同種類效果比較好",space:"平均每人 "+q.per.toFixed(1)+" 格，擴大空間或加蓋樓層",quiet:"吵的房間離辦公室遠一點，或放隔音屏風"}[l[1]];
}

/* ---------- 舊存檔：等級變成效果下限，自動補家具、窗戶，裝飾擺回房間裡 ----------
   o 是存檔，b=o.bd。施工中的升級當作完工後就是那一級 */
SP.refit=function(o,os){
  var b=o.bd;
  Object.keys(o.rooms).forEach(function(k){var r=o.rooms[k],lv=Math.max(r.lv||0,r.build?r.build.to||1:0);if(lv>1||r.lv)r.keep=clamp(Math.floor(lv),1,3);r.lv=r.lv?1:0;if(r.build)r.build.to=1;});
  for(var f=1;f<b.f.length;f++){
    var B=SP.unpack(b.f[f],f);if(!B)continue;var D=BD.detect(B),N=BD.nav(B),key=[];
    Object.keys(b.k).forEach(function(k){if(b.k[k].f===f){var v=D.id[Math.floor(b.k[k].c)];if(v&&!key[v])key[v]=k;}});
    SP.glaze(B,D);
    D.rooms.forEach(function(R){
      var k=key[R.id],r=o.rooms[k],d=o.decor&&o.decor[k]||[],l=[],c={},left=[];if(!r)return;
      R.items.forEach(function(i){var t=BD.find(B,i).t;c[t]=(c[t]||0)+1;});
      var q=RNEED[r.type];q.need.forEach(function(x){if(x.id!=="desk")for(var i=c[x.id]||0;i<x.n;i++)l.push(x.id);});
      if(r.keep>1)q.plus.slice(0,(r.keep-1)*3).forEach(function(x){if(BD.ITEMS[x.id].cost<=3600)l.push(x.id);});
      var deco=d.filter(function(x){return x&&DECO[x.id];}),P=SP.arrange(B,D,N,R,l.concat(deco.map(function(x){return DECO[x.id].it;})));
      P.add.forEach(function(it){B.items.push(it);R.items.push(it.id);B.nid=it.id+1;});
      left=P.no.slice();deco.forEach(function(x){var i=left.indexOf(DECO[x.id].it);if(i<0)return;left.splice(i,1);o.store[x.id]=(o.store[x.id]||0)+1;});
      if(o.decor)delete o.decor[k];if(P.add.length)N=BD.nav(B);
      if(r.keep){c={};R.items.forEach(function(i){var t=BD.find(B,i).t;c[t]=(c[t]||0)+1;});r.k0=furnCalc(r.type,R.n,c).pow;}
    });
    b.f[f]=SP.pack(B);
  }
  Object.keys(o.decor||{}).forEach(function(k){(o.decor[k]||[]).forEach(function(x){if(x&&DECO[x.id])o.store[x.id]=(o.store[x.id]||0)+1;});});
  o.decor={};if(os)b.os=os;return o;
};
/* 朝南的外牆每隔一格裝一扇窗：以前畫面上就有，現在變成真的窗戶 */
SP.glaze=function(B,D,neu){
  var W=BD.W;for(var y=1;y<=BD.H;y++)for(var x=0;x<W;x+=2){var i=y*W+x,a=D.id[i-W],b=y<BD.H?D.id[i]:0;if(B.H[i]===BD.WALL&&a&&!b&&B.H[i-1]!==BD.DOOR&&B.H[i+1]!==BD.DOOR&&(!neu||neu[i-W]))B.H[i]=BD.WIN;}
  if(neu)BD.eachEdge(B,function(e,v){if(v===BD.WIN&&!BD.outer(D,e))(e.o==="h"?B.H:B.V)[BD.ei(e)]=BD.WALL;});      // 窗外蓋了新房間，窗戶封起來
};
/* 改版前的辦公室分數，照當時的算法，只在轉換舊存檔時算一次 */
SP.oldScore=function(o){
  var s={com:0,eff:0,cre:0,brd:0,grn:0},TH={tech:{eff:3},design:{cre:3},finance:{brd:3},gamey:{com:3},eco:{grn:3},future:{cre:2,eff:2}},K=["com","eff","cre","brd","grn"];
  function add(q){K.forEach(function(k){if(q&&q[k])s[k]+=q[k];});}
  Object.keys(o.decor||{}).forEach(function(k){if(o.rooms[k]&&Array.isArray(o.decor[k]))o.decor[k].forEach(function(d){add(d&&DECO[d.id]);});});add(TH[o.theme]);
  function L(t){return sum(Object.keys(o.rooms),function(k){var r=o.rooms[k];return r.type===t&&r.lv&&!r.build?r.lv:0;});}
  s.com+=L("pantry")*2+L("lounge")*3+L("canteen")*2+L("gym")*2+L("garden")*3;s.cre+=L("studio")*2+L("library")*2+L("innolab")*3+L("uxlab")*2;s.eff+=L("dev")+L("opsroom")*2+L("meeting");s.brd+=L("showroom")*3+L("museum")*4+L("press")*3+L("media");s.grn+=L("solar")*4+L("garden")*3+(o.research&&o.research.done&&o.research.done.green?4:0);
  var a=K.map(function(k){return clamp(Math.round(s[k]),0,50);}),t=sum(a)/2.5;a.push(t>=70?88:t>=50?75:t>=30?62:t>=15?50:0);return a;
};
SAVE_VER=4;
var _uMigrate=migrate;migrate=function(o){
  var old=(o.v||1)<4,own=o.bd&&typeof o.bd==="object"?o.bd.os:null;o=_uMigrate(o);
  Object.keys(o.rooms).forEach(function(k){var r=o.rooms[k];if(!RNEED[r.type]){delete o.rooms[k];return;}if(r.keep!==undefined&&!(r.keep>=1&&r.keep<=3))delete r.keep;if(!(r.k0>=0&&r.k0<=9))delete r.k0;});
  if(old){var os=null;try{os=SP.oldScore(o);}catch(e){}SP.refit(o,os);}
  else{if(o.bd&&own&&!(Array.isArray(own)&&own.length===6&&own.every(function(v){return typeof v==="number"&&isFinite(v)&&v>=0&&v<=100;})))delete o.bd.os;o.decor={};}
  o.v=SAVE_VER;return o;
};
/* 租現成的辦公大樓：同一套轉換，家具都已經配好 */
var _uLease=SP.lease;SP.lease=function(rooms){
  _uLease(rooms);G.store=G.store||{};SP.refit(G,null);SP.g=null;memoClear();
};
