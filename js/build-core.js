"use strict";
/* ================= 自由建造：格子空間模型 =================
   不碰 DOM，也不碰遊戲狀態 G，Node 可以直接測。接到正式遊戲的部分在 sys-space.js。
   牆蓋在格線上，不佔格子：H 是橫向格線（第 y 條、第 x 格），V 是直向格線（第 x 條、第 y 格）。
   房間不存檔，每次由牆重新算：被牆、門圍起來、碰不到外面的一塊，就是一間。
   所有建造都走「先試算 plan → 再 commit」，復原就是把 commit 記下的反向改動套回去。 */
var BD={W:46,H:34,STREET:31,Q:4,WALL:1,DOOR:2,WIN:3,REFUND:.3};      // 拆除退三成，和現在遊戲拆房間一樣
BD.COST={wall:180,door:500,win:400};
BD.LIT=9;                                                       // 一扇窗照亮幾格
/* r=0 的樣子；seat 是椅子中心，solid 是擋路的範圍 [x,y,寬,高]，單位都是格。轉向由 BD.turn 換算。
   這裡只放基本的幾種，其他家具在 data-furn.js 加進來 */
BD.ITEMS={
  desk:{name:"辦公桌",cost:600,w:2,h:2,seat:[1,1.2],solid:[[0,0,2,1],[.6,1.1,.8,.5]],turns:4},
  shelf:{name:"書架",cost:300,w:2,h:1,solid:[[0,0,2,1]],turns:4},
  cooler:{name:"飲水機",cost:250,w:1,h:1,solid:[[.15,.15,.7,.75]],turns:1},
  plant:{name:"盆栽",cost:80,w:1,h:1,solid:[[.15,.2,.7,.7]],turns:1,out:1},
  lift:{name:"電梯",cost:0,w:2,h:1,solid:[[0,0,2,1]],turns:1,fix:1}      // 有樓上才有，規則在 sys-stairs.js
};

/* ---------- 資料 ---------- */
BD.create=function(money){
  var W=BD.W,H=BD.H;
  return {money:money,land:new Uint8Array(W*H),floor:new Uint8Array(W*H),H:new Uint8Array(W*(H+1)),V:new Uint8Array((W+1)*H),items:[],nid:1,undo:[],redo:[]};
};
BD.addLand=function(B,x,y,w,h){for(var j=y;j<y+h;j++)for(var i=x;i<x+w;i++)B.land[j*BD.W+i]=1;};
BD.ei=function(e){return e.o==="h"?e.y*BD.W+e.x:e.y*(BD.W+1)+e.x;};
BD.edge=function(B,e){return (e.o==="h"?B.H:B.V)[BD.ei(e)];};
BD.has=function(e){return e.x>=0&&e.y>=0&&(e.o==="h"?e.x<BD.W&&e.y<=BD.H:e.x<=BD.W&&e.y<BD.H);};
/* 格線兩側的格子，超出地圖是 -1 */
BD.sides=function(e){
  function c(x,y){return x<0||y<0||x>=BD.W||y>=BD.H?-1:y*BD.W+x;}
  return e.o==="h"?[c(e.x,e.y-1),c(e.x,e.y)]:[c(e.x-1,e.y),c(e.x,e.y)];
};
BD.canStand=function(B,i){return i>=0&&(B.land[i]===1||Math.floor(i/BD.W)===BD.STREET);};

/* 順時針轉 r 次之後的矩形與點 */
BD.turn=function(T,r,a){
  var x=a[0],y=a[1],w=a[2]||0,h=a[3]||0,W=T.w,H=T.h,t;
  for(;r>0;r--){t=[H-y-h,x,h,w];x=t[0];y=t[1];w=t[2];h=t[3];t=W;W=H;H=t;}
  return [x,y,w,h];
};
BD.size=function(it){var T=BD.ITEMS[it.t];return it.r%2?[T.h,T.w]:[T.w,T.h];};
BD.cells=function(it){var s=BD.size(it),out=[];for(var j=0;j<s[1];j++)for(var i=0;i<s[0];i++)out.push((it.y+j)*BD.W+it.x+i);return out;};
BD.solids=function(it){var T=BD.ITEMS[it.t];return T.solid.map(function(q){var a=BD.turn(T,it.r,q);return [it.x+a[0],it.y+a[1],a[2],a[3]];});};
BD.seatOf=function(it){var T=BD.ITEMS[it.t];if(!T.seat)return null;var a=BD.turn(T,it.r,T.seat);return {x:it.x+a[0],y:it.y+a[1]};};
BD.itemMap=function(B){var m=new Int32Array(BD.W*BD.H);B.items.forEach(function(it){BD.cells(it).forEach(function(c){m[c]=it.id;});});return m;};
BD.find=function(B,id){for(var i=0;i<B.items.length;i++)if(B.items[i].id===id)return B.items[i];return null;};

/* ---------- 房間偵測 ----------
   id：每一格屬於哪一間，0 是室外。loose：兩側都是室外的牆，也就是還沒圍起來的牆 */
BD.detect=function(B){
  var W=BD.W,H=BD.H,id=new Int16Array(W*H).fill(-1),rooms=[],q=new Int32Array(W*H),i;
  function flood(s,v){
    var a=0,b=0,n=0;q[b++]=s;id[s]=v;
    while(a<b){
      var c=q[a++],x=c%W,y=(c-x)/W;n++;
      if(x+1<W&&id[c+1]<0&&!B.V[y*(W+1)+x+1]){id[c+1]=v;q[b++]=c+1;}
      if(x>0&&id[c-1]<0&&!B.V[y*(W+1)+x]){id[c-1]=v;q[b++]=c-1;}
      if(y+1<H&&id[c+W]<0&&!B.H[(y+1)*W+x]){id[c+W]=v;q[b++]=c+W;}
      if(y>0&&id[c-W]<0&&!B.H[y*W+x]){id[c-W]=v;q[b++]=c-W;}
    }
    return n;
  }
  for(i=0;i<W*H;i++)if(!B.land[i]&&id[i]<0)flood(i,0);
  for(i=0;i<W*H;i++)if(id[i]<0){var v=rooms.length+1,n=flood(i,v);rooms.push({id:v,first:i,n:n,cells:Array.prototype.slice.call(q,0,n),doors:[],items:[],seats:0,open:0});}
  var D={id:id,rooms:rooms,loose:[]};
  BD.eachEdge(B,function(e,v){
    var s=BD.sides(e),a=s[0]<0?0:id[s[0]],b=s[1]<0?0:id[s[1]];
    if(!a&&!b)D.loose.push(e);
    if(v===BD.DOOR){if(a)rooms[a-1].doors.push(e);if(b&&b!==a)rooms[b-1].doors.push(e);}
  });
  B.items.forEach(function(it){var r=id[it.y*W+it.x];if(r){rooms[r-1].items.push(it.id);if(BD.ITEMS[it.t].seat)rooms[r-1].seats++;}});
  return D;
};
BD.eachEdge=function(B,f){
  var W=BD.W,i;
  for(i=0;i<B.H.length;i++)if(B.H[i])f({o:"h",x:i%W,y:Math.floor(i/W)},B.H[i]);
  for(i=0;i<B.V.length;i++)if(B.V[i])f({o:"v",x:i%(W+1),y:Math.floor(i/(W+1))},B.V[i]);
};
BD.outer=function(D,e){var s=BD.sides(e),a=s[0]<0?0:D.id[s[0]],b=s[1]<0?0:D.id[s[1]];return !a||!b;};

/* ---------- 可走範圍：每格切 4 份 ----------
   free：站得下一個人；reach：從街上走得到。牆的南面看得到壁面，人可以貼近；北面要離遠一點，腳才不會被牆頂蓋住 */
BD.NW=BD.W*BD.Q+1;BD.NH=BD.H*BD.Q+1;
BD.nav=function(B){
  var Q=BD.Q,NW=BD.NW,NH=BD.NH,W=BD.W,H=BD.H,free=new Uint8Array(NW*NH),reach=new Uint8Array(NW*NH),i,j;
  // 一格裡面的點看那一格，邊上的點兩側的格子都要能站
  var L=B.land,ok=L;if(BD.STREET<H){ok=L.slice();ok.fill(1,BD.STREET*W,(BD.STREET+1)*W);}
  for(j=1;j<NH-1;j++){
    var y1=(j/Q|0)*W,y0=j%Q?y1:y1-W,o=j*NW;
    for(i=0;i<W;i++){
      var c=ok[y0+i]&&ok[y1+i];if(!c)continue;
      if(i&&ok[y0+i-1]&&ok[y1+i-1])free[o+i*Q]=1;
      for(var z=1;z<Q;z++)free[o+i*Q+z]=1;
    }
  }
  function blk(x0,x1,y0,y1){
    var a=Math.max(0,Math.floor(x0*Q+1e-6)+1),b=Math.min(NW-1,Math.ceil(x1*Q-1e-6)-1),c=Math.max(0,Math.floor(y0*Q+1e-6)+1),d=Math.min(NH-1,Math.ceil(y1*Q-1e-6)-1);
    for(var v=c;v<=d;v++)for(var u=a;u<=b;u++)free[v*NW+u]=0;
  }
  BD.eachEdge(B,function(e,v){
    var x=e.x,y=e.y;
    if(e.o==="h"){if(v!==BD.DOOR)blk(x-.3,x+1.3,y-.3,y+.1);else{blk(x-.3,x+.3,y-.3,y+.1);blk(x+.7,x+1.3,y-.3,y+.1);}}
    else if(v!==BD.DOOR)blk(x-.3,x+.3,y-.3,y+1.1);else{blk(x-.3,x+.3,y-.3,y+.1);blk(x-.3,x+.3,y+.7,y+1.1);}
  });
  B.items.forEach(function(it){BD.solids(it).forEach(function(q){blk(q[0]-.22,q[0]+q[2]+.22,q[1]-.2,q[1]+q[3]);});});
  // 一樓從街上走進來，樓上從電梯口走出來
  var st=[],row=Math.round((BD.STREET+.5)*Q)*NW,g=B.gate;
  function seed(n){if(free[n]){reach[n]=1;st.push(n);}}
  if(!g)for(i=1;i<NW-1;i++)seed(row+i);
  else for(j=g.y*Q+1;j<=(g.y+g.h)*Q-1;j++)for(i=g.x*Q+1;i<=(g.x+g.w)*Q-1;i++)seed(j*NW+i);
  var any=st.length>0;
  while(st.length){var n=st.pop();[1,-1,NW,-NW].forEach(function(d){if(free[n+d]&&!reach[n+d]){reach[n+d]=1;st.push(n+d);}});}
  return {free:free,reach:reach,gate:any};
};
/* 一樓的樓梯和電梯口走不走得到 */
BD.coreOk=function(B,N){var g=B.core;return !g||BD.nearNode(B,N,g.x+.5,g.y+.5,.6)>=0&&BD.nearNode(B,N,g.x+1.5,g.y+.5,.6)>=0;};
/* 兩點連線有沒有穿過牆或門 */
BD.crosses=function(B,x0,y0,x1,y1){
  var px=Math.floor(x0),py=Math.floor(y0),i;if(px===Math.floor(x1)&&py===Math.floor(y1))return false;      // 都在同一格裡，不可能穿牆
  var n=Math.max(1,Math.ceil(Math.hypot(x1-x0,y1-y0)/.05));
  for(i=1;i<=n;i++){
    var x=Math.floor(x0+(x1-x0)*i/n),y=Math.floor(y0+(y1-y0)*i/n);
    if(x!==px&&B.V[py*(BD.W+1)+Math.max(x,px)])return true;
    if(y!==py&&B.H[Math.max(y,py)*BD.W+x])return true;
    px=x;py=y;
  }
  return false;
};
/* 離某一點最近、中間沒有牆的可走點；hard 是不能穿過的矩形（桌子） */
BD.nearNode=function(B,N,x,y,rad,hard,any){
  var Q=BD.Q,ci=Math.round(x*Q),cj=Math.round(y*Q),L=BD.around(x-ci/Q,y-cj/Q,rad),A=any?N.free:N.reach;
  for(var m=0;m<L.length;m+=2){                                  // 由近到遠，第一個合格的就是答案
    var i=ci+L[m],j=cj+L[m+1];if(i<0||j<0||i>=BD.NW||j>=BD.NH||!A[j*BD.NW+i])continue;
    var nx=i/Q,ny=j/Q;if(BD.crosses(B,x,y,nx,ny))continue;
    if(hard){var hit=false;for(var k=1;k<10&&!hit;k++){var tx=x+(nx-x)*k/10,ty=y+(ny-y)*k/10;hit=tx>hard[0]&&tx<hard[0]+hard[2]&&ty>hard[1]&&ty<hard[1]+hard[3];}if(hit)continue;}
    return j*BD.NW+i;
  }
  return -1;
};
/* 半徑內的點，由近到遠排好。同樣的椅子位置會一直用到，所以記起來 */
BD.ring={};BD.rings=0;
BD.around=function(dx,dy,rad){
  var Q=BD.Q,k=Math.round(dx*1e6)+","+Math.round(dy*1e6)+","+rad,o=BD.ring[k],r=Math.ceil(rad*Q),l=[];if(o)return o;
  for(var j=-r;j<=r;j++)for(var i=-r;i<=r;i++){var d=Math.hypot(i/Q-dx,j/Q-dy);if(d<=rad)l.push([Math.round(d*1e9),i,j]);}
  l.sort(function(a,b){return a[0]-b[0]||a[2]-b[2]||a[1]-b[1];});o=new Int16Array(l.length*2);l.forEach(function(q,n){o[n*2]=q[1];o[n*2+1]=q[2];});
  if(++BD.rings>400){BD.ring={};BD.rings=1;}return BD.ring[k]=o;
};
/* 坐到這張椅子之前要先走到哪一點；走不到就是 -1 */
BD.seatNode=function(B,N,it){var s=BD.seatOf(it);return s?BD.nearNode(B,N,s.x,s.y,1.1,BD.solids(it)[0]):-1;};
/* 門的兩側是不是都走得到 */
BD.doorOk=function(N,e){
  var Q=BD.Q,x=e.o==="h"?e.x+.5:e.x,y=e.o==="h"?e.y:e.y+.5,a=e.o==="h"?[[x,y-.5],[x,y+.5]]:[[x-.5,y],[x+.5,y]];
  return a.map(function(q){return N.reach[Math.round(q[1]*Q)*BD.NW+Math.round(q[0]*Q)]===1;});
};

/* ---------- 試算：回傳 {ok,why,cost,edges,add,del,rooms} ---------- */
/* 從一個格點拉到另一個格點。first 決定先走橫的還是直的 */
BD.path=function(x0,y0,x1,y1,first){
  var out=[],x,y,a=first==="v"?[x0,y1]:[x1,y0];
  function run(ax,ay,bx,by){
    if(ay===by)for(x=Math.min(ax,bx);x<Math.max(ax,bx);x++)out.push({o:"h",x:x,y:ay});
    else for(y=Math.min(ay,by);y<Math.max(ay,by);y++)out.push({o:"v",x:ax,y:y});
  }
  run(x0,y0,a[0],a[1]);run(a[0],a[1],x1,y1);return out;
};
BD.box=function(x0,y0,x1,y1){return x0===x1||y0===y1?BD.path(x0,y0,x1,y1):BD.path(x0,y0,x1,y1,"h").concat(BD.path(x0,y0,x1,y1,"v"));};
BD.fail=function(P,why){if(P.ok){P.ok=false;P.why=why;}return P;};
BD.pay=function(B,P){if(P.ok&&P.cost>B.money)BD.fail(P,"資金不夠");return P;};
/* 改完之後的樣子，只用來試算，不動到原本的資料 */
BD.trial=function(B,P){
  var T={land:B.land,H:B.H,V:B.V,items:B.items,gate:B.gate,core:B.core};
  if(P.edges.length){T.H=B.H.slice();T.V=B.V.slice();P.edges.forEach(function(q){(q[0].o==="h"?T.H:T.V)[BD.ei(q[0])]=q[1];});}
  if(P.add.length||P.del.length)T.items=B.items.filter(function(i){return P.del.indexOf(i.id)<0;}).concat(P.add);
  return T;
};
BD.plan=function(){return {ok:true,why:"",cost:0,edges:[],add:[],del:[],bad:[],rooms:[]};};
BD.planWall=function(B,D,path){
  var P=BD.plan(),m=BD.itemMap(B),g=B.gate||B.core;
  path.forEach(function(e){
    if(!BD.has(e))return;
    var s=BD.sides(e),a=s[0],b=s[1];
    if(!((a>=0&&B.land[a])||(b>=0&&B.land[b]))){P.bad.push(e);BD.fail(P,"超出自己的土地");return;}
    if(BD.edge(B,e))return;
    if(a>=0&&b>=0&&m[a]&&m[a]===m[b]){P.bad.push(e);BD.fail(P,"有家具擋著");return;}
    if(g&&(e.o==="h"?e.y===g.y&&e.x>=g.x&&e.x<g.x+g.w:e.x===g.x+1&&e.y===g.y)){P.bad.push(e);BD.fail(P,"會擋住樓梯和電梯口");return;}
    P.edges.push([e,BD.WALL]);P.cost+=BD.COST.wall;
  });
  if(!P.edges.length&&P.ok)return BD.fail(P,"這裡已經有牆了");
  var had={};D.rooms.forEach(function(r){had[r.first+":"+r.n]=1;});
  P.rooms=BD.detect(BD.trial(B,P)).rooms.filter(function(r){return !had[r.first+":"+r.n];});
  return BD.pay(B,P);
};
BD.planDoor=function(B,e){
  var P=BD.plan(),m=BD.itemMap(B),v=BD.edge(B,e),s=BD.sides(e);
  P.edges.push([e,BD.DOOR]);P.cost=BD.COST.door;
  if(v===BD.DOOR)return BD.fail(P,"這裡已經有門了");
  if(!v)return BD.fail(P,"門要裝在牆上");
  if(v===BD.WIN)P.cost-=Math.round(BD.COST.win*BD.REFUND);
  if(!BD.canStand(B,s[0])||!BD.canStand(B,s[1]))return BD.fail(P,"門外不是你的土地");
  if(m[s[0]]||m[s[1]])return BD.fail(P,"門口有家具擋著");
  return BD.pay(B,P);
};
/* 窗戶：只能裝在外牆。path 是一段牆，拖曳時一次裝一排，不能裝的那幾格跳過 */
BD.planWindow=function(B,D,path){
  var P=BD.plan(),why="";
  path.forEach(function(e){
    var v=BD.has(e)&&BD.edge(B,e),s=v&&BD.sides(e),a=v&&s[0]>=0?D.id[s[0]]:0,b=v&&s[1]>=0?D.id[s[1]]:0;
    var w=!v?"窗戶要裝在牆上":v===BD.DOOR?"這裡是門，不能裝窗戶":v===BD.WIN?"這裡已經有窗戶了":a&&b?"窗戶只能裝在外牆，這面牆的另一邊是別的房間":!a&&!b?"這段牆還沒圍成房間":"";
    if(w){why=why||w;P.bad.push(e);return;}P.edges.push([e,BD.WIN]);P.cost+=BD.COST.win;
  });
  if(!P.edges.length)return BD.fail(P,why||"窗戶要裝在牆上");P.bad=[];return BD.pay(B,P);
};
/* 地板：cells 是要換的格子，v 是地板編號。只能鋪在圍好的房間裡，已經是同一種的跳過 */
BD.planFloor=function(B,D,cells,v,cost){
  var P=BD.plan();P.floor=[];cells.forEach(function(c){if(D.id[c]&&B.floor[c]!==v){P.floor.push([c,v]);P.cost+=cost;}});
  if(!cells.some(function(c){return D.id[c];}))return BD.fail(P,"地板要鋪在圍好的房間裡");
  if(!P.floor.length)return BD.fail(P,"這裡已經是這種地板了");return BD.pay(B,P);
};
/* 只看位置合不合，不管走道會不會堵住。回傳空字串或原因；m 是 BD.itemMap */
BD.canPut=function(B,D,m,it){
  var T=BD.ITEMS[it.t],s=BD.size(it),W=BD.W,x=it.x,y=it.y,i,j;
  if(x<0||y<0||x+s[0]>W||y+s[1]>BD.H)return "超出自己的土地";
  var cs=BD.cells(it);
  if(cs.some(function(c){return !B.land[c];}))return "超出自己的土地";
  for(j=0;j<s[1];j++)for(i=0;i<s[0];i++){if(i&&B.V[(y+j)*(W+1)+x+i]||j&&B.H[(y+j)*W+x+i])return "會卡到牆";}
  if(cs.some(function(c){return m[c];}))return "和別的家具重疊";
  if(!T.out&&cs.some(function(c){return !D.id[c];}))return "要放在圍好的房間裡";
  if(cs.some(function(c){var u=c%W,v=(c-u)/W;return B.H[c]===BD.DOOR||B.H[c+W]===BD.DOOR||B.V[v*(W+1)+u]===BD.DOOR||B.V[v*(W+1)+u+1]===BD.DOOR;}))return "會擋住門";
  var g=B.gate||B.core;return g&&cs.some(function(c){var u=c%W,v=(c-u)/W;return u>=g.x&&u<g.x+g.w&&v>=g.y&&v<g.y+g.h;})?"會擋住樓梯和電梯口":"";
};
/* 搬動：同一件家具換位置、換方向，不用錢 */
BD.planMove=function(B,D,N,id,x,y,r){
  var it=BD.find(B,id),P=BD.plan();if(!it)return BD.fail(P,"找不到這件家具");if(BD.ITEMS[it.t].fix)return BD.fail(P,BD.ITEMS[it.t].name+"不能搬");
  var X={money:B.money,land:B.land,H:B.H,V:B.V,gate:B.gate,core:B.core,nid:B.nid,items:B.items.filter(function(i){return i.id!==id;})};
  P=BD.planItem(X,D,N,it.t,x,y,r,1);P.add[0].id=id;P.del=[id];P.cost=0;P.move=1;return P;
};
BD.planItem=function(B,D,N,t,x,y,r,free){
  var T=BD.ITEMS[t],it={id:B.nid,t:t,x:x,y:y,r:r%T.turns},P=BD.plan(),W=BD.W,w;
  P.add.push(it);P.cost=free?0:T.cost;
  w=BD.canPut(B,D,BD.itemMap(B),it);if(w)return BD.fail(P,w);var cs=BD.cells(it);
  // 放下去之後，原本走得到的門和座位都還要走得到
  var X=BD.trial(B,P),N2=BD.nav(X),cut=false;
  BD.eachEdge(B,function(e,v){if(v!==BD.DOOR||cut)return;var a=BD.doorOk(N,e),b=BD.doorOk(N2,e);cut=a[0]&&!b[0]||a[1]&&!b[1];});
  if(!cut)cut=B.items.some(function(q){return BD.ITEMS[q.t].seat&&BD.seatNode(X,N2,q)<0&&BD.seatNode(B,N,q)>=0;});
  if(!cut&&B.core)cut=BD.coreOk(B,N)&&!BD.coreOk(X,N2);
  if(cut)return BD.fail(P,"會把通道堵死");
  var room=D.id[cs[0]];
  if(T.seat&&room&&D.rooms[room-1].open&&BD.seatNode(X,N2,it)<0)return BD.fail(P,"員工走不到這張椅子");
  return BD.pay(B,P);
};
BD.back1=function(v){return v===BD.DOOR?Math.round(BD.COST.door*BD.REFUND):v===BD.WIN?Math.round(BD.COST.win*BD.REFUND):0;};
/* 拆牆：會讓房間直接對室外敞開的拆法不行。單點一扇門或窗只拆門窗、留下牆 */
BD.planUnwall=function(B,D,path,tap){
  var P=BD.plan();
  path.forEach(function(e){
    var v=BD.has(e)&&BD.edge(B,e);if(!v)return;
    P.cost-=BD.back1(v);
    if(v!==BD.WALL&&tap){P.edges.push([e,BD.WALL]);return;}
    P.edges.push([e,0]);P.cost-=Math.round(BD.COST.wall*BD.REFUND);
  });
  if(!P.edges.length)return BD.fail(P,"這裡沒有牆");
  var id=BD.detect(BD.trial(B,P)).id;
  if(D.rooms.some(function(r){return r.cells.some(function(c){return !id[c];});}))BD.fail(P,"外牆拆了房間會敞開");
  return P;
};
BD.planRemove=function(B,id){
  var P=BD.plan(),it=BD.find(B,id);if(!it)return BD.fail(P,"沒有東西可以拆");
  if(BD.ITEMS[it.t].fix)return BD.fail(P,BD.ITEMS[it.t].name+"不能拆");
  P.del.push(id);P.cost=-Math.round(BD.ITEMS[it.t].cost*BD.REFUND);return P;
};
/* 整間拆掉：只拆靠室外的牆和裡面的東西，和別間共用的牆留著 */
BD.planRaze=function(B,D,rid){
  var P=BD.plan(),R=D.rooms[rid-1];if(!R)return BD.fail(P,"找不到這間房間");
  BD.eachEdge(B,function(e,v){
    var s=BD.sides(e),a=s[0]<0?0:D.id[s[0]],b=s[1]<0?0:D.id[s[1]];
    if((a!==rid&&b!==rid)||(a&&b&&a!==b))return;
    P.edges.push([e,0]);P.cost-=Math.round(BD.COST.wall*BD.REFUND)+BD.back1(v);
  });
  if(R.items.some(function(id){return BD.ITEMS[BD.find(B,id).t].fix;}))return BD.fail(P,"裡面有樓梯和電梯，不能整間拆");
  R.items.forEach(function(id){P.del.push(id);P.cost-=Math.round(BD.ITEMS[BD.find(B,id).t].cost*BD.REFUND);});
  return P;
};

/* 每間房間有幾扇對外的窗：{房間編號:扇數} */
BD.windows=function(B,D){var o={};BD.eachEdge(B,function(e,v){if(v!==BD.WIN)return;var s=BD.sides(e),a=s[0]<0?0:D.id[s[0]],b=s[1]<0?0:D.id[s[1]];if(!a!==!b)o[a||b]=(o[a||b]||0)+1;});return o;};

/* ---------- 套用、復原、重做 ---------- */
BD.apply=function(B,P){
  var R={edges:[],add:[],del:[],floor:[],cost:-P.cost},seen={};
  P.edges.forEach(function(q){var A=q[0].o==="h"?B.H:B.V,i=BD.ei(q[0]);R.edges.push([q[0],A[i]]);A[i]=q[1];});
  P.del.forEach(function(id){R.add.push(BD.find(B,id));});
  B.items=B.items.filter(function(i){return P.del.indexOf(i.id)<0;}).concat(P.add);
  P.add.forEach(function(it){R.del.push(it.id);B.nid=Math.max(B.nid,it.id+1);});
  // 圍起來的地方自動鋪上基本地板，變回室外就收掉
  (P.floor||[]).forEach(function(q){seen[q[0]]=1;R.floor.push([q[0],B.floor[q[0]]]);B.floor[q[0]]=q[1];});
  var id=BD.detect(B).id;
  for(var i=0;i<id.length;i++){var f=id[i]?B.floor[i]||1:0;if(f!==B.floor[i]){if(!seen[i])R.floor.push([i,B.floor[i]]);B.floor[i]=f;}}
  B.money-=P.cost;return R;
};
BD.commit=function(B,P){if(!P.ok)return false;B.undo.push(BD.apply(B,P));if(B.undo.length>60)B.undo.shift();B.redo=[];return true;};
BD.back=function(B,from,to){
  var P=B[from][B[from].length-1];if(!P)return "沒有可以"+(from==="undo"?"復原":"重做")+"的步驟";
  if(P.cost>B.money)return "資金不夠，要先把退款 $"+P.cost+" 補回去";
  B[from].pop();B[to].push(BD.apply(B,P));return "";
};

/* ================= 員工：走路與座位 =================
   只負責走到哪、坐哪裡，沒有接案、薪水那些規則 */
BD.world=function(B){return {B:B,staff:[],sid:1,off:false,msg:function(){},rnd:BD.rng(7),jobs:0};};
BD.rng=function(s){return function(){s=(s*1103515245+12345)&0x7fffffff;return s/0x7fffffff;};};
/* 空間有變動就重算一次：房間、可走範圍、座位 */
BD.refresh=function(S){
  var B=S.B;S.D=BD.detect(B);S.N=BD.nav(B);S.seats={};S.lost=[];S.dirty=true;
  S.D.rooms.forEach(function(r){r.open=r.doors.some(function(e){return BD.doorOk(S.N,e).every(Boolean);})?1:0;});
  B.items.forEach(function(it){if(!BD.ITEMS[it.t].seat)return;var n=BD.seatNode(B,S.N,it);if(n>=0)S.seats[it.id]={it:it,n:n,p:BD.seatOf(it),who:0};else S.lost.push(it.id);});
  // 原本的座位還在就不換；沒座位的人先找回以前的位子，再找最近的空位
  S.staff.forEach(function(p){var q=S.seats[p.seat];if(q&&!q.who)q.who=p.id;else if(p.seat){p.old=p.seat;p.seat=0;}});
  S.staff.forEach(function(p){
    if(p.seat)return;var k=S.seats[p.old]&&!S.seats[p.old].who?p.old:0,bd=1e9;
    if(!k)Object.keys(S.seats).forEach(function(i){var q=S.seats[i],d=Math.hypot(q.p.x-p.x,q.p.y-p.y);if(!q.who&&d<bd){bd=d;k=+i;}});
    if(k){p.seat=k;S.seats[k].who=p.id;}
  });
  S.staff.forEach(function(p){
    if(p.st==="home")return;
    if(p.sit&&(!p.seat||p.sit!==p.seat))BD.stand(S,p);
    if(p.path.length){var a=[p.x,p.y];if(p.path.some(function(q){var bad=!BD.sight(S.N,a[0],a[1],q[0],q[1])&&!q[2];a=q;return bad;}))p.path=[];}      // 路線被擋住：重新找路
    if(!p.path.length&&p.st!=="work"&&p.st!=="rest")p.st="idle";
  });
};
BD.stand=function(S,p){p.sit=0;p.st="idle";p.path=[];};
BD.hire=function(S,look){var p={id:S.sid++,x:BD.W/2+(S.rnd()-.5)*8,y:BD.STREET+.5,path:[],st:"idle",t:0,seat:0,old:0,sit:0,dir:0,walk:0,look:look||0};S.staff.push(p);BD.refresh(S);return p;};
BD.fire=function(S){var p=S.staff.pop();if(p)BD.refresh(S);return p;};
/* 看得到：連線附近的點全部可走 */
BD.sight=function(N,x0,y0,x1,y1){
  var Q=BD.Q,n=Math.max(1,Math.ceil(Math.hypot(x1-x0,y1-y0)*Q*2));
  for(var i=0;i<=n;i++){
    var x=(x0+(x1-x0)*i/n)*Q,y=(y0+(y1-y0)*i/n)*Q,a=Math.floor(x+1e-6),b=Math.ceil(x-1e-6),c=Math.floor(y+1e-6),d=Math.ceil(y-1e-6);
    if(!N.free[c*BD.NW+a]||!N.free[c*BD.NW+b]||!N.free[d*BD.NW+a]||!N.free[d*BD.NW+b])return false;
  }
  return true;
};
/* 找路：從目的地往回算距離，算到出發點就停；再把看得到的中間點省掉 */
BD.route=function(N,from,to){
  var NW=BD.NW,R=BD._r||(BD._r={g:new Int32Array(NW*BD.NH),s:new Int32Array(NW*BD.NH),k:0}),k=++R.k,g=R.g,s=R.s,f=N.free,b=[[to]],c,i;
  if(from<0||to<0||!f[from]||!f[to])return null;
  g[to]=0;s[to]=k;
  var M=[[1,5],[-1,5],[NW,5],[-NW,5],[NW+1,7],[NW-1,7],[-NW+1,7],[-NW-1,7]],done=false;
  for(c=0;c<b.length&&!done;c++){
    var L=b[c];if(!L)continue;
    for(i=0;i<L.length;i++){
      var n=L[i];if(g[n]!==c)continue;if(n===from){done=true;break;}
      for(var m=0;m<8;m++){
        var o=n+M[m][0],v=c+M[m][1];if(!f[o]||s[o]===k&&g[o]<=v)continue;
        if(m>3){var dx=o%NW-n%NW;if(!f[n+dx]||!f[o-dx])continue;}            // 不斜切過轉角
        s[o]=k;g[o]=v;(b[v]||(b[v]=[])).push(o);
      }
    }
    b[c]=null;
  }
  if(!done)return null;
  var P=[from],cur=from;
  while(cur!==to){for(m=0;m<8;m++){o=cur+M[m][0];if(s[o]!==k||!f[o]||g[o]!==g[cur]-M[m][1])continue;if(m>3){dx=o%NW-cur%NW;if(!f[cur+dx]||!f[o-dx])continue;}break;}if(m===8)return null;cur=o;P.push(o);}
  P=P.map(function(q){return [q%NW/BD.Q,Math.floor(q/NW)/BD.Q];});
  var out=[P[0]],a=0;while(a<P.length-1){var e=Math.min(P.length-1,a+40);while(e>a+1&&!BD.sight(N,P[a][0],P[a][1],P[e][0],P[e][1]))e--;out.push(P[e]);a=e;}
  return out;
};
BD.here=function(S,p){return p.sit&&S.seats[p.sit]?S.seats[p.sit].n:BD.nearNode(S.B,S.N,p.x,p.y,.8);};
/* 走到某個可走點；end 是最後一步要坐下的位置 */
BD.go=function(S,p,node,st,end){
  var r=BD.route(S.N,BD.here(S,p),node);S.jobs++;if(!r)return false;
  if(p.sit)r[0][2]=1;                                          // 從椅子站起來的那一步不用檢查
  if(end)r.push([end.x,end.y,1]);p.path=r;p.sit=0;p.st=st;return true;
};
/* 休息去哪：有飲水機先去飲水機旁邊，沒有就在走得到的房間裡隨便走走 */
BD.spot=function(S,p){
  var c=S.B.items.filter(function(i){return i.t==="cooler";}),i,n;
  if(c.length&&S.rnd()<.6){var q=c[Math.floor(S.rnd()*c.length)];n=BD.nearNode(S.B,S.N,q.x+.5+(S.rnd()-.5),q.y+1.2,1);if(n>=0)return n;}
  var rs=S.D.rooms.filter(function(r){return r.open;});
  var best=-1,bd=1e9;
  for(i=0;i<6&&rs.length;i++){var r=rs[Math.floor(S.rnd()*rs.length)],k=r.cells[Math.floor(S.rnd()*r.n)],x=k%BD.W+.5,y=Math.floor(k/BD.W)+.5,d=Math.hypot(x-p.x,y-p.y);if(d>=bd)continue;n=BD.nearNode(S.B,S.N,x,y,.6);if(n>=0){best=n;bd=d;}}
  if(best>=0)return best;
  return BD.nearNode(S.B,S.N,BD.W/2+(S.rnd()-.5)*6,BD.STREET+.5,2);
};
/* 牆圍住、或站的地方被佔走的人，移到最近走得到的地方 */
BD.rescue=function(S){
  S.staff.forEach(function(p){
    if(p.st==="home"||p.sit)return;
    var at=BD.here(S,p);
    if(at>=0){if(!BD.sight(S.N,p.x,p.y,p.x,p.y)){p.x=at%BD.NW/BD.Q;p.y=Math.floor(at/BD.NW)/BD.Q;p.path=[];p.st="idle";S.moved=(S.moved||0)+1;}return;}      // 腳下被放了家具：往旁邊讓一步
    var best=-1,bd=1e9,N=S.N.reach;
    for(var i=0;i<N.length;i++)if(N[i]){var d=Math.hypot(i%BD.NW/BD.Q-p.x,Math.floor(i/BD.NW)/BD.Q-p.y);if(d<bd){bd=d;best=i;}}
    if(best<0)return;p.x=best%BD.NW/BD.Q;p.y=Math.floor(best/BD.NW)/BD.Q;p.path=[];p.st="idle";S.saved=(S.saved||0)+1;S.msg(p,bd);
  });
};
BD.tick=function(S,dt){
  if(S.dirty){S.dirty=false;BD.rescue(S);}
  S.jobs=0;
  S.staff.forEach(function(p){
    p.moving=false;
    if(p.path.length){
      var left=2.6*dt;p.moving=true;p.walk+=dt;
      while(left>0&&p.path.length){var q=p.path[0],dx=q[0]-p.x,dy=q[1]-p.y,d=Math.hypot(dx,dy);if(d>.02)p.dir=Math.abs(dx)>Math.abs(dy)?(dx>0?1:3):(dy>0?2:0);if(d<=left){p.x=q[0];p.y=q[1];p.path.shift();left-=d;}else{p.x+=dx/d*left;p.y+=dy/d*left;left=0;}}
      if(p.path.length)return;
    }
    if(S.jobs>=10&&p.st!=="toSeat"&&p.st!=="toRest"&&p.st!=="out")return;     // 一次最多替 10 個人找路，人多也不會卡
    var seat=S.seats[p.seat];p.t-=dt;
    if(p.st==="toSeat"){if(seat&&Math.hypot(p.x-seat.p.x,p.y-seat.p.y)<.05){p.st="work";p.sit=p.seat;p.dir=seat.it.r;p.t=12+S.rnd()*40;}else p.st="idle";return;}
    if(p.st==="toRest"){p.st="rest";p.t=2+S.rnd()*5;return;}
    if(p.st==="out"){p.st="home";return;}
    if(S.off){if(p.st!=="home"){var h=BD.nearNode(S.B,S.N,6+S.rnd()*(BD.W-12),BD.STREET+.5,2);if(!BD.go(S,p,h,"out"))p.st="home";}return;}
    if(p.st==="home"){p.x=6+S.rnd()*(BD.W-12);p.y=BD.STREET+.5;p.st="idle";p.t=S.rnd()*2;return;}
    if(p.st==="work"&&p.t>0)return;
    if(p.st==="rest"&&p.t>0)return;
    if(p.st==="work"||!seat&&p.t<=0){if(!BD.go(S,p,BD.spot(S,p),"toRest"))p.t=3;return;}
    if(seat&&p.t<=0&&!BD.go(S,p,seat.n,"toSeat",seat.p))p.t=1;
  });
};

/* ================= 場景 ================= */
/* 開局：10×8 的地，裡面一間 6×5、四張桌子的小工作室 */
BD.studio=function(big){
  var B=BD.create(big?200000:30000),x=20,y=24;
  if(big)BD.addLand(B,3,3,40,28);else BD.addLand(B,18,23,10,8);
  function go(P){if(!P.ok)throw new Error(P.why);BD.apply(B,P);}
  function item(t,a,b,r){go(BD.planItem(B,BD.detect(B),BD.nav(B),t,a,b,r));}
  var m=B.money;
  go(BD.planWall(B,BD.detect(B),BD.box(x,y,x+6,y+5)));go(BD.planDoor(B,{o:"h",x:x+4,y:y+5}));
  item("desk",x,y,0);item("desk",x+2,y,0);item("desk",x,y+2,0);item("desk",x+2,y+2,0);item("plant",x+5,y,0);
  B.money=m;return B;
};
/* 壓力測試：40×28 的地全部蓋滿 */
BD.full=function(){
  var B=BD.create(1e7);BD.addLand(B,3,3,40,28);
  function go(P){if(P.ok)BD.apply(B,P);return P.ok;}
  function wall(p){go(BD.planWall(B,BD.detect(B),p));}
  wall(BD.box(3,3,43,30));[13,23,33].forEach(function(x){wall(BD.path(x,3,x,29));});wall(BD.path(3,29,43,29));[3,13,23,33].forEach(function(x){wall(BD.path(x,16,x+10,16));});
  wall(BD.path(3,29,3,30));
  [3,13,23,33].forEach(function(x){go(BD.planDoor(B,{o:"h",x:x+8,y:16}));go(BD.planDoor(B,{o:"h",x:x+8,y:29}));go(BD.planDoor(B,{o:"h",x:x+4,y:30}));});
  [3,13,23,33].forEach(function(x){[3,16].forEach(function(y){for(var j=0;j<6;j++)for(var i=0;i<4;i++)go(BD.planItem(B,BD.detect(B),BD.nav(B),"desk",x+i*2,y+j*2,j%2*2));});});
  B.money=200000;return B;
};
if(typeof module!=="undefined")module.exports=BD;
