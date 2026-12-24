"use strict";
/* ================= 戶外的畫法 =================
   步道從每一扇對外的門鋪到馬路；自己的空地是修整過的草坪，外圍有圍籬；外牆有牆板、石頭基座和雨遮。
   樓上看得到下面樓層的外牆。會擋住人的東西都不放，人照原本的路線走。
   前半（PX.paths、PX.yardCell、PX.siding）只看傳進來的空間，後半（PX.yardDecor）用在正式遊戲。 */

/* ---------- 步道：從門口沿著空地走最短的路到街上 ---------- */
PX.paths=function(B,D){
  var W=BD.W,id=D.id,pv=new Uint8Array(W*BD.H),far=new Int16Array(W*BD.H),m=BD.itemMap(B),q=[],h=0,x,c,L=[];
  function out(i){return B.land[i]&&!id[i]&&!m[i];}
  /* 四個方向：[隔壁的格子, 中間那段格線有沒有東西] */
  function near(i){var u=i%W,v=(i-u)/W,o=[];if(!B.H[(v+1)*W+u])o.push(i+W);if(v&&!B.H[v*W+u])o.push(i-W);if(u&&!B.V[v*(W+1)+u])o.push(i-1);if(u<W-1&&!B.V[v*(W+1)+u+1])o.push(i+1);return o;}
  for(x=0;x<W;x++){c=(BD.STREET-1)*W+x;if(out(c)){far[c]=1;q.push(c);}}
  while(h<q.length){c=q[h++];near(c).forEach(function(i){if(!far[i]&&out(i)){far[i]=far[c]+1;q.push(i);}});}
  D.rooms.forEach(function(r){r.doors.forEach(function(e){if(BD.outer(D,e))BD.sides(e).forEach(function(i){if(i>=0&&far[i])L.push(i);});});});
  if(B.core)[0,1].forEach(function(i){c=B.core.y*W+B.core.x+i;if(far[c])L.push(c);});
  L.sort(function(a,b){return far[a]-far[b]||a-b;}).forEach(function(i){
    for(var g=0;i>=0&&g<400;g++){pv[i]=1;if(far[i]===1)break;var n=near(i).filter(function(j){return far[j]===far[i]-1;}),k=n.filter(function(j){return pv[j];});i=k.length?k[0]:n.length?n[0]:-1;}});
  return pv;
};
/* 沒有房間的一格：步道、草坪，樓上則是還沒隔間的樓板 */
PX.yardCell=function(c,p,x,y,B,K){
  var W=BD.W,i=y*W+x,X=x*32,Y=y*32,S=PX.SC.walk,P=B.pave,a;
  if(B.gate){PX.fill(c,X,Y,32,32,"cement");return;}
  if(P&&P[i]){
    PX.fill(c,X,Y,32,32,"walk");
    var l=!P[i-1]&&!K[i-1],r=!P[i+1]&&!K[i+1],t=!P[i-W]&&!K[i-W],b=!P[i+W]&&!K[i+W]&&y<BD.STREET-1;
    if(l){p(X,Y,2,32,S[3]);p(X+2,Y,2,32,S[0]);}if(r){p(X+30,Y,2,32,S[3]);p(X+28,Y,2,32,S[2]);}if(t){p(X,Y,32,2,S[3]);p(X,Y+2,32,1,S[0]);}if(b){p(X,Y+30,32,2,S[3]);p(X,Y+28,32,2,S[2]);}
    if(y===BD.STREET-1){p(X,Y+32-3,32,1,S[2]);}
    return;
  }
  p(X,Y,32,32,(x>>1)%2?"rgba(255,255,222,.2)":"rgba(255,255,222,.09)");
  a=(x*73+y*151+x*y*7)%23;if(P&&a<3&&PX.item)PX.put(c,PX.item("flower",["white","gold","pink"][a]),X+4+(x*11+y*5)%16,Y+6+(x*3+y*7)%12);
  if(P&&a===7){p(X+9,Y+18,2,4,PX.SC.grass[3]);p(X+12,Y+16,2,6,PX.SC.grass[3]);p(X+15,Y+19,2,3,PX.SC.grass[3]);}
  if(!P)for(a=2;a<32;a+=8){if(!B.land[i-1])p(X,Y+a,2,5,PX.PAL.wood[0]);if(!B.land[i+1])p(X+30,Y+a,2,5,PX.PAL.wood[0]);if(!B.land[i-W])p(X+a,Y,5,2,PX.PAL.wood[0]);if(!B.land[i+W])p(X+a,Y+30,5,2,PX.PAL.wood[0]);}
};

/* ---------- 外牆：跟著公司的主題換色 ---------- */
PX.OUTER={tech:["#cfe0ee","#9db9d2","#eef6fc"],design:["#f7d3df","#dd9db4","#fdeaf0"],finance:["#c9ab80","#97734a","#e4cda6"],gamey:["#d3c1ee","#a78fcb","#ece2fa"],eco:["#c5dba0","#8fb06a","#e3f0c9"],future:["#c4e6d2","#85bd9f","#e6f7ec"]};
PX.outerCols=function(){var t=typeof G!=="undefined"&&G&&PX.OUTER[G.theme]||PX.WOODFACE;return [t[0],t[1],t[2],"#b5a68e","#d2c5ab","#857760"];};
/* 牆板的橫線和石頭基座的接縫 */
PX.siding=function(p,x0,x1,Y){
  var C=PX.outerCols(),x,F=PX.FACE;p(x0,Y+1,x1-x0,1,C[1]);p(x0,Y+2,x1-x0,1,C[2]);
  for(x=Math.ceil((x0+2)/11)*11;x<x1-2;x+=11)p(x,Y+F-6,1,5,C[5]);
};
/* 外窗上面的小雨遮，用公司的代表色 */
PX.awning=function(p,x,y){var K=PX.tone(typeof G!=="undefined"&&G&&G.color||"#f0a874"),N=PX.PAL.grey;p(x+1,y-8,30,6,PX.EDGE);for(var i=0;i<7;i++)p(x+2+i*4,y-7,4,4,i%2?N[0]:K.b);p(x+2,y-7,28,1,K.hi);};

/* ---------- 戶外的小東西 ---------- */
PX.yard=function(k,v){
  var N=PX.PAL.grey,B=PX.PAL,W=B.wood,E=PX.EDGE,S=PX.SC,L=B.leaf,i;
  var A={
    fence:[32,20,function(p){var a=v?N[1]:"#fff6e2",b=v?N[2]:"#e3d0a8",d=v?N[3]:"#b99f73";p(0,6,32,3,b);p(0,8,32,1,d);p(0,12,32,3,b);p(0,14,32,1,d);for(i=0;i<4;i++){var x=2+i*8;p(x,3,5,15,a);p(x+1,1,3,2,a);p(x+4,3,1,15,d);p(x,17,5,1,d);}}],
    fenceV:[8,46,function(p){var a=v?N[1]:"#fff6e2",b=v?N[2]:"#e3d0a8",d=v?N[3]:"#b99f73";p(3,2,2,40,b);p(5,2,1,40,d);for(i=0;i<4;i++){p(2,1+i*8,5,5,a);p(6,1+i*8,1,5,d);}p(2,26,5,18,a);p(6,26,1,18,d);p(2,43,5,1,d);}],
    bed:[32,16,function(p){var q=[[B.pink[1],B.pink[2]],[B.gold[1],B.gold[2]],[N[0],N[2]],[B.red[0],B.red[1]]];p(1,8,30,7,"#7a5236");p(1,8,30,1,"#97694a");p(1,13,30,2,"#5d3c26");for(i=0;i<7;i++){var x=2+i*4,y=5+(i*5+v)%3;p(x+1,y+3,2,5,L[2]);p(x,y+5,4,2,L[3]);p(x,y,4,4,q[(i+v)%4][0]);p(x+1,y+1,2,2,q[(i+v)%4][1]);}}],
    shrub:[32,18,function(p){PX.leaves(p,8,10,7,7,16,71+v);PX.leaves(p,23,10,8,7,18,83+v);PX.leaves(p,16,9,8,7,18,97+v);}],
    lamp:[22,72,function(p){p(9,18,4,48,N[5]);p(9,18,1,48,N[3]);p(6,64,10,6,N[5]);p(6,64,10,1,N[3]);p(5,69,12,2,N[6]);p(4,14,14,4,N[5]);p(4,14,14,1,N[3]);p(5,4,12,10,B.gold[1]);p(6,5,4,8,N[0]);p(4,4,1,10,N[5]);p(17,4,1,10,N[5]);p(3,2,16,3,N[5]);p(3,2,16,1,N[3]);p(9,1,4,1,N[5]);}],
    porch:[14,34,function(p){p(6,14,2,16,N[5]);p(4,29,6,3,N[5]);p(4,29,6,1,N[3]);p(3,4,8,9,B.gold[1]);p(4,5,3,6,N[0]);p(2,2,10,3,N[5]);p(2,12,10,2,N[5]);p(2,2,10,1,N[3]);}],
    bench:[56,30,function(p){for(i=0;i<3;i++){p(2,2+i*5,52,4,W[2]);p(2,2+i*5,52,1,W[1]);p(2,5+i*5,52,1,W[3]);}p(2,17,52,5,W[2]);p(2,17,52,1,W[1]);p(2,21,52,1,W[4]);p(6,22,4,6,N[5]);p(46,22,4,6,N[5]);p(2,12,3,8,N[5]);p(51,12,3,8,N[5]);}],
    mail:[18,34,function(p){p(7,18,4,13,N[5]);p(4,31,10,2,N[5]);p(2,3,14,16,B.red[0]);p(3,2,12,2,"#ec7a6c");p(2,3,2,16,"#ec7a6c");p(14,3,2,16,B.red[1]);p(5,7,8,2,E);p(5,11,8,5,N[0]);p(6,12,6,1,N[3]);p(6,14,4,1,N[3]);}],
    hydrant:[16,24,function(p){p(5,2,6,3,B.gold[2]);p(4,5,8,14,B.gold[2]);p(4,5,2,14,B.gold[1]);p(10,5,2,14,B.gold[3]);p(1,9,14,4,B.gold[2]);p(1,9,3,4,B.gold[1]);p(3,19,10,3,B.gold[3]);p(7,10,2,2,E);}],
    bus:[92,72,function(p){var K=B.blue;p(2,1,88,8,K[2]);p(2,1,88,2,K[1]);p(2,8,88,2,K[3]);p(5,10,3,58,N[4]);p(84,10,3,58,N[4]);p(8,14,76,38,"#d6eaf5");p(8,14,76,2,N[0]);p(12,18,3,30,N[0]);p(18,18,1,30,N[0]);p(45,14,2,38,N[3]);p(8,51,76,2,N[3]);
      p(14,54,46,4,W[2]);p(14,54,46,1,W[1]);p(18,58,3,8,N[4]);p(53,58,3,8,N[4]);p(63,18,17,28,N[0]);p(65,20,13,12,B.gold[1]);p(67,22,9,3,B.orange[2]);p(65,34,13,1,N[3]);p(65,37,9,1,N[3]);p(65,40,11,1,N[3]);p(4,67,5,3,N[5]);p(83,67,5,3,N[5]);}],
    sale:[36,40,function(p){p(6,22,3,16,W[3]);p(27,22,3,16,W[3]);p(1,1,34,22,W[2]);p(1,1,34,2,W[1]);p(1,21,34,2,W[4]);p(4,4,28,16,B.gold[0]);p(13,5,10,14,B.gold[2]);p(12,7,12,10,B.gold[2]);p(14,7,8,10,B.gold[1]);p(17,6,2,12,B.gold[3]);p(15,8,6,2,B.gold[3]);p(15,11,6,2,B.gold[3]);p(15,14,6,2,B.gold[3]);}],
    stake:[10,20,function(p){p(4,3,3,15,W[2]);p(6,3,1,15,W[3]);p(4,2,3,1,W[1]);p(1,4,8,4,B.red[0]);p(1,4,8,1,"#ec7a6c");}]
  }[k];
  return PX.asset("yard_"+k+(v||"")+(k==="shrub"?PX.season||"":""),A[0],A[1],A[2]);      // 樹叢跟著季節變色
};
/* 門口的腳踏墊 */
PX.mat=function(){var K=PX.tone(G.color);return PX.asset("mat|"+G.color,28,14,function(p){p(1,1,26,12,K.lo);p(1,1,26,1,K.hi);p(3,3,22,8,K.b);p(5,5,18,1,K.hi);p(5,8,18,1,K.hi);});};

/* ---------- 樓上：看得到下面樓層的外牆 ---------- */
PX.facade=function(n,f){
  return PX.sprite("fac|"+n+"|"+f+"|"+G.theme+"|"+G.color,n*32,60,function(p){
    var C=PX.outerCols(),W=PX.PAL.wood,E=PX.EDGE,B=PX.PAL.blue,w=n*32,x,i;
    p(0,0,w,60,E);p(1,1,w-2,5,W[2]);p(1,1,w-2,1,W[1]);p(1,5,w-2,1,W[3]);p(1,7,w-2,44,C[0]);p(1,7,w-2,3,C[1]);for(i=15;i<50;i+=6){p(1,i,w-2,1,C[1]);p(1,i+1,w-2,1,C[2]);}
    for(x=0;x<n;x++){
      if(x%4===3){p(x*32+13,7,6,44,C[1]);p(x*32+13,7,1,44,C[2]);continue;}
      var X=x*32,lit=(x*7+f*3)%5===0;p(X+4,16,24,24,E);p(X+5,17,22,22,W[1]);p(X+7,19,8,18,lit?PX.PAL.gold[1]:B[2]);p(X+17,19,8,18,lit?PX.PAL.gold[1]:B[2]);p(X+7,19,8,6,lit?PX.PAL.gold[0]:B[1]);p(X+17,19,8,6,lit?PX.PAL.gold[0]:B[1]);p(X+9,21,1,8,"#ffffff");p(X+19,21,1,8,"#ffffff");p(X+3,40,26,2,W[1]);p(X+3,42,26,1,E);
    }
    p(1,51,w-2,8,C[3]);p(1,51,w-2,2,C[4]);p(1,58,w-2,1,C[5]);for(x=10;x<w-2;x+=13)p(x,53,1,5,C[5]);
  },null);
};

/* ---------- 正式遊戲：擺戶外的東西 ---------- */
PX.yardDecor=function(F,K){
  var f=curFloor(),B=F.B,W=BD.W,L=B.land,m=BD.itemMap(B),P=B.pave,x,y,c,o,n,r;
  function add(s,X,base,k,sh){VS.A.push({k:k===undefined?base:k,s:s,x:Math.round(X),y:Math.round(base)-s.height});if(sh)VS.shade.push([Math.round(X)+2,Math.round(base)-4,s.width-2]);}
  function own(a,b){return a>=0&&b>=0&&a<W&&b<BD.H&&!!L[b*W+a];}
  function wall(o,a,b){return o==="h"?B.H[b*W+a]:B.V[b*(W+1)+a];}
  // 圍籬（樓上是欄杆）：自己的地和外面的交界，已經有牆的地方不用；臨街那一側留空
  for(y=0;y<BD.STREET;y++)for(x=0;x<=W;x++){
    if(x<W&&own(x,y-1)!==own(x,y)&&!wall("h",x,y))add(PX.yard("fence",f>1?1:0),x*32,y*32+5,y*32+.3);
    if((f>1||y<BD.STREET-1)&&own(x-1,y)!==own(x,y)&&!wall("v",x,y))add(PX.yard("fenceV",f>1?1:0),x*32-4,y*32+36,y*32+31);
  }
  if(f>1){                                                       // 樓板南緣：畫出下面一層的外牆
    for(y=1;y<BD.STREET;y++)for(x=0;x<W;x++){
      if(!own(x,y-1)||own(x,y))continue;n=1;while(x+n<W&&own(x+n,y-1)&&!own(x+n,y))n++;
      VS.A.push({k:y*32-.5,s:PX.facade(n,f),x:x*32,y:y*32+(wall("h",x,y)?13:2)});VS.shade.push([x*32+2,y*32+72,n*32-4]);x+=n-1;
    }
    return;
  }
  // 外牆腳的花圃和矮樹叢
  for(y=1;y<BD.STREET;y++)for(x=0;x<W;x++){
    c=y*W+x;if(!K[c-W]||K[c]||!L[c]||P[c]||m[c]||(B.H[c]!==BD.WALL&&B.H[c]!==BD.WIN)||y===BD.STREET-1&&P[c-1]+P[c+1]>1)continue;
    n=(x*7+y*13)%6;if(n<3)add(PX.yard("shrub",n),x*32,y*32+27,y*32+24);else if(n<5)add(PX.yard("bed",n-3),x*32,y*32+25,y*32+24);
  }
  // 門口：腳踏墊；大門旁邊各一盞門燈
  F.D.rooms.forEach(function(q){q.doors.forEach(function(e){if(e.o!=="h"||!BD.outer(F.D,e)||!K[(e.y-1)*W+e.x])return;VS.rug.push({s:PX.mat(),x:e.x*32+2,y:e.y*32+17});});});
  o=VS.door;if(o&&o.o==="h"&&K[(o.y-1)*W+o.x]){var a=o.x,b=o.x+1;while(B.H[o.y*W+a-1]===BD.DOOR)a--;while(B.H[o.y*W+b]===BD.DOOR)b++;add(PX.yard("porch"),a*32-15,o.y*32+26,o.y*32+25);add(PX.yard("porch"),b*32+1,o.y*32+26,o.y*32+25);}
  // 隔壁買得到的地：木牌和界樁
  if(!G.bd.old&&yardOwn().length<yardMax())yardOpen().forEach(function(q){
    add(PX.yard("sale"),(q.x+q.w/2)*32-18,(q.y+q.h/2)*32+16,undefined,1);
    [[q.x+.5,q.y+1],[q.x+q.w-.5,q.y+1],[q.x+.5,q.y+q.h-.4],[q.x+q.w-.5,q.y+q.h-.4]].forEach(function(s){add(PX.yard("stake"),s[0]*32-5,s[1]*32);});
  });
  // 街道：路燈、長椅、郵筒、公車站。門前的步道要留空
  function clear(X,w){for(var a=Math.floor((X-w/2)/32);a<=Math.floor((X+w/2)/32);a++)if(P[(BD.STREET-1)*W+a])return false;return true;}
  for(x=-592;x<WORLD_W+640;x+=256)if(x<640||x>820)add(PX.yard("lamp"),x-11,1021,undefined,1);
  // 公車站和長椅在別人的地前面；那塊地買下來以後，公車站往旁邊移，長椅收掉
  function open(X,w){for(var a=Math.floor((X-w/2)/32);a<=Math.floor((X+w/2)/32);a++)if(own(a,BD.STREET-1)||own(a,BD.STREET-2))return false;return true;}
  var used=[];
  [["mail",[592],1001],["bus",[1072,1328,304,48,1584],1003],["bench",[352],1001],["bench",[1290],1001],["hydrant",[872],1019],["bench",[-140],1001],["mail",[1660],1001]].forEach(function(q){
    var s=PX.yard(q[0]),w=s.width,X=q[1].filter(function(X){return !used.some(function(u){return Math.abs(u[0]-X)<(u[1]+w)/2+6;})&&(q[0]==="hydrant"||clear(X,w))&&(q[0]==="bus"||q[0]==="bench"?open(X,w):true);})[0];
    if(X===undefined)return;used.push([X,w]);add(s,X-w/2,q[2],undefined,1);});
};
