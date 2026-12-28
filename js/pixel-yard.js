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
PX.outerCols=function(){var t=typeof G!=="undefined"&&G&&PX.OUTER[G.theme]||PX.WOODFACE;return t;};
/* ---------- 戶外的小東西 ---------- */
PX.yard=function(k,v){
  return PX.pic("yard_"+k+(v||"")+(k==="shrub"?PX.season||"summer":""));
};
/* 門口的腳踏墊 */
PX.mat=function(){return PX.pic("mat");};

/* ---------- 樓上：看得到下面樓層的外牆 ---------- */
PX.facade=function(n,f){
  return PX.sprite("fac|"+n+"|"+f+"|"+G.theme,n*32,60,function(p,c){
    PX.run(c,PX.sidePic(PX.outerCols()[0]),0,0,n*32,60);PX.run(c,PX.pic("cap_out_h"),0,0,n*32,8);
    for(var x=0;x<n;x++)if(x%4!==3)c.drawImage(PX.pic((x*7+f*3)%5===0?"window_lit":"window_mid"),x*32,13);
    p(0,59,n*32,1,PX.EDGE);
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
