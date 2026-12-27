"use strict";
/* ================= 正式遊戲的場景 =================
   照玩家蓋的牆、門窗、家具、地板畫出來（畫法在 pixel-build.js、pixel-furn.js），再加上牆上的掛畫、地毯、名牌。
   靜態的東西只在空間或用途有變時整理一次（VS.A，已依前後排序），每幀再和人物合併著畫。 */
var VS={key:"",gk:"",f:0,bd:null,C:{floor:[],wall:[]},A:[],rug:[],shade:[],runs:{},rim:{},sky:null,door:null,warn:[]};
/* 房間裡最大的長方形，掛畫、名牌、鏡頭都以它為準 */
PX.roomRect=function(k){var b=SP.reg[k].box;return {x:b[0]*TS+4,y:b[1]*TS,w:b[2]*TS-8,h:b[3]*TS-16};};
/* 房間的每一列連續格子 [x,y,長度]，與外框 */
PX.runs=function(k){
  if(VS.runs[k])return VS.runs[k];var o=[],W=BD.W,l=null;
  SP.reg[k].r.cells.slice().sort(function(a,b){return a-b;}).forEach(function(c){var x=c%W,y=(c-x)/W;if(l&&l[1]===y&&l[0]+l[2]===x)l[2]++;else o.push(l=[x,y,1]);});
  return VS.runs[k]=o;
};
PX.rim=function(k){
  if(VS.rim[k])return VS.rim[k];var o=[],F=SP.fl[SP.reg[k].f],id=F.D.id,W=BD.W,v=SP.reg[k].r.id;
  SP.reg[k].r.cells.forEach(function(c){var x=c%W,y=(c-x)/W;
    if(!y||id[c-W]!==v)o.push([x*32,y*32-6,32,0,"h"]);if(y===BD.H-1||id[c+W]!==v)o.push([x*32,y*32+28,32,0,"h"]);
    if(!x||id[c-1]!==v)o.push([x*32,y*32-6,0,34,"l"]);if(x===W-1||id[c+1]!==v)o.push([x*32+32,y*32-6,0,34,"r"]);});
  return VS.rim[k]=o;
};
/* 屋外的範圍：下雨下雪只畫在這裡 */
PX.sky=function(){
  if(VS.sky)return VS.sky;var p=new Path2D();p.rect(-3000,-3000,9000,9000);
  floorKeys(curFloor()).forEach(function(k){PX.runs(k).forEach(function(q){p.rect(q[0]*32,q[1]*32,q[2]*32,32);});});return VS.sky=p;
};
/* 「全區」要看到的範圍：自己的地，一樓再加上門前的路 */
PX.home=function(){
  if(typeof UI!=="undefined"&&UI.campus||!G||!SP.fl[curFloor()])return null;
  var L=SP.fl[curFloor()].B.land,a=99,b=99,c=0,d=0;for(var i=0;i<L.length;i++)if(L[i]){var x=i%BD.W,y=(i-x)/BD.W;a=Math.min(a,x);b=Math.min(b,y);c=Math.max(c,x+1);d=Math.max(d,y+1);}
  return c?{x:a*32-16,y:b*32-24,w:(c-a)*32+32,h:(d-b)*32+(curFloor()>1?56:88)}:null;
};

/* 牆上掛的東西、地毯 */
PX.hang=function(k,F){
  var r=G.rooms[k];if(!r||r.build)return;var R=PX.roomRect(k),b=SP.reg[k].box,t=r.type;
  function wall(s,x,dy){PX.onWall(F,s,x,b[1],dy);}
  function rug(key,w,h,x,y,fn){if(w>R.w-8||h>R.h-24)return;VS.rug.push({s:PX.sprite("rug_"+key+w+"x"+h,w,h,fn,null),x:Math.round(x-w/2),y:Math.round(Math.min(y,R.y+R.h-h/2-4)-h/2)});}
  var B=PX.PAL,mx=R.x+R.w/2,my=R.y+R.h/2+10;
  function round(c,rx,ry,x,y){rug(t+"r",rx*2+4,ry*2+4,x,y,function(p){PX.roundRug(p,rx+2,ry+2,rx,ry,c);});}
  function rect(c,w,h,x,y){rug(t,w,h,x,y,function(p){PX.rug(p,0,0,w,h,c);});}
  if(t==="boss"){wall(PX.item("frame"),R.x+154,-7);wall(PX.item("map"),R.x+177,-9);}
  if(t==="meeting"||t==="classroom")wall(PX.item("white"),t==="meeting"?R.x+12:mx-42,-16);
  if(t==="hr")wall(PX.item("frame"),R.x+R.w-26,-6);
  if(t==="lounge")round([B.leaf[2],B.leaf[1]],46,20,mx,my+8);
  if(t==="nursery")round([B.pink[1],B.gold[1]],48,20,mx,my+6);
  if(t==="library"||t==="museum")rect([B.gold[2],B.red[0],B.red[1]],120,46,mx,R.y+R.h-39);
  if(t==="museum"||t==="board"){wall(PX.item("paint"),mx-15,-7);wall(PX.item("frame"),mx+40,-7);wall(PX.item("frame"),mx-60,-7);}
  if(ROOMS[t].office)wall(PX.item("frame"),R.x+18,-8);
};
/* 掛在第 y 條格線的牆上：整段都要是實心的牆，不能壓到門 */
PX.onWall=function(F,s,x,y,dy){
  for(var c=Math.floor(x/32);c<=Math.floor((x+s.width-1)/32);c++)if(c<0||c>=BD.W||F.B.H[y*BD.W+c]!==BD.WALL)return false;
  VS.A.push({k:y*32+.2,s:s,x:Math.round(x),y:Math.round(y*32+dy)});return true;
};
/* 走道：背牆每隔幾格掛一樣東西 */
PX.hallway=function(k,F){
  var W=BD.W,id=F.D.id,v=SP.reg[k].r.id,n=0,WL=["board","frame","clock","paint","exting","frame"];
  SP.reg[k].r.cells.slice().sort(function(a,b){return a-b;}).forEach(function(c){var x=c%W,y=(c-x)/W;if(F.B.H[c]!==BD.WALL||x%4!==1||y+1>=BD.H||id[c+W]!==v)return;var q=PX.item(WL[n++%6]);PX.onWall(F,q,x*32+16-q.width/2,y,-7);});
};
/* ---------- 整理場景 ---------- */
function staticKey(){
  var f=curFloor();return [SP.ver,f,G.theme,G.name,G.color,yardMax(),PX.seasonOf(),G.month===12?"x":G.month<=2?"l":"",floorKeys(f).map(function(k){var r=G.rooms[k];return r?r.type+(r.build?"b":""):"-";}).join(",")].join("|");
}
/* 節慶擺設也不能踩過；門口因此走不出去的話，就當作可以跨過去 */
function viewNav(F,props){
  var N=F.N,NW=BD.NW,Q=BD.Q,skip={},O;
  function run(){
    var free=N.free.slice(),reach=new Uint8Array(free.length),st=[],i,n;
    props.forEach(function(o){if(skip[o.k]||o.thin)return;var a=Math.ceil((o.x/32-.12)*Q),b=Math.floor(((o.x+o.s.width)/32+.12)*Q),c=Math.ceil(((o.base-o.deep)/32-.15)*Q),d=Math.floor((o.base-2)/32*Q);for(var v=c;v<=d;v++)for(var u=a;u<=b;u++)free[v*NW+u]=0;});
    var g=F.B.gate,y0=g?g.y*Q+1:Math.round((BD.STREET+.5)*Q),y1=g?(g.y+g.h)*Q-1:y0,x0=g?g.x*Q+1:1,x1=g?(g.x+g.w)*Q-1:NW-2;
    for(var v=y0;v<=y1;v++)for(var u=x0;u<=x1;u++){n=v*NW+u;if(N.reach[n]&&free[n]){reach[n]=1;st.push(n);}}
    while(st.length){n=st.pop();for(i=0;i<4;i++){var o=n+[1,-1,NW,-NW][i];if(free[o]&&!reach[o]){reach[o]=1;st.push(o);}}}
    return {free:free,reach:reach};
  }
  O=run();var bad=false,has={};props.forEach(function(o){has[o.k]=1;});
  F.D.rooms.forEach(function(r){
    var k=F.key[r.id];if(!has[k])return;
    var no=r.doors.some(function(e){var a=BD.doorOk(N,e),b=BD.doorOk(O,e);return a[0]&&!b[0]||a[1]&&!b[1];})||r.seats&&r.items.some(function(i){var it=BD.find(F.B,i);return BD.ITEMS[it.t].seat&&BD.seatNode(F.B,N,it)>=0&&BD.seatNode(F.B,O,it)<0;});
    if(no){skip[k]=1;bad=true;}
  });
  return bad?run():O;
}
function buildStatic(){
  var f=curFloor(),F=SP.fl[f],B=F.B,D=F.D,K=[],i,A,props=[],slot={},W=BD.W;
  VS.key=staticKey();PX.beforeStatic();
  for(i=0;i<D.id.length;i++){var k=D.id[i]&&F.key[D.id[i]];K[i]=!k?"":SP.reg[k].hall?"hall":G.rooms[k]?G.rooms[k].type:"empty";}
  var land=SP.fl[1].B.land,gk=PX.season+"|"+SP.rle(land);      // 戶外每層樓共用一張
  if(gk!==VS.gk||!PX.layer){
    VS.gk=gk;var M=PX.M,s=PX.layer=document.createElement("canvas");s.width=WORLD_W+M*2;s.height=WORLD_H+M*2;var c=s.getContext("2d",{willReadFrequently:true});c.imageSmoothingEnabled=false;c.translate(M,M);var p=PX.painter(c);
    PX.outdoor(c,p);PX.wildTrees(c,p,land);
    [.5,.75].forEach(function(z,i){setTimeout(function(){if(PX.layer===s)PX.mip(s,z);},400+i*300);});      // 趁空檔先備好縮圖，第一次縮放才不會頓
  }
  if(VS.f!==f||VS.bd!==G.bd){VS.f=f;OFF.door=0;VS.bd=G.bd;VS.C={floor:[],wall:[]};OFF.boss=null;}
  B.pave=f>1?null:PX.paths(B,D);PX.drawSpace(VS.C,B,D,K,G.theme+G.color);
  VS.runs={};VS.rim={};VS.sky=null;VS.A=[];VS.rug=[];VS.shade=[];OFF.nav=F.N;OFF.boss=null;OFF.sofa=null;
  // 家具、擺設
  floorKeys(f).forEach(function(k){(SP.slots[k]||[]).forEach(function(q,j){slot[q.id]=[k+"#"+j,q.r];});});
  B.items.forEach(function(it){
    var k=F.key[D.id[it.y*W+it.x]],t=k&&G.rooms[k],T=PX.theme(t?t.type:"open"),d=slot[it.id];
    PX.furn(it,false,null,0,T).forEach(function(q,j){
      var o={k:it.y*32+(q[4]||q[2]),s:q[0],x:it.x*32+q[1]-q[0].width/2,y:it.y*32+q[2]-q[0].height,f:!!q[3]};
      if(d&&j===[1,1,2,1][it.r]){o.seat=d[0];o.r=it.r;}if(q[5]==="rack")o.rack=it.id;if(it.t==="lift")o.lift=1;if(it.t==="shaft")o.shaft=liftAtX(it.x);VS.A.push(o);if(!q[4])VS.shade.push([o.x+3,it.y*32+q[2]-4,q[0].width-2]);
    });
    if(BD.ITEMS[it.t].boss&&t&&t.type==="boss"&&!t.build&&!OFF.boss){var bs=BD.ITEMS[it.t].boss;OFF.boss={x:it.x+bs[0],y:it.y+bs[1],r:2};}
  });
  floorKeys(f).forEach(function(k){if(SP.reg[k].hall)PX.hallway(k,F);PX.hang(k,F);});
  VS.door=mainDoor(F);PX.yardDecor(F,K);feast(F,props);
  props.forEach(function(o){VS.A.push({k:o.base,s:o.s,x:o.x,y:o.y,rack:o.rack});VS.shade.push([o.x+3,o.base-4,o.s.width-2]);});
  for(i=0;i<=BD.H;i++)if(VS.C.wall[i].s)VS.A.push({k:i*32,s:VS.C.wall[i].s,x:0,y:i*32-54,w:1});
  VS.A.forEach(function(o,i){o.n=i;});VS.A.sort(function(a,b){return a.k-b.k||a.n-b.n;});
  // 走路用的範圍；老闆的椅子要等範圍算好才知道從哪裡坐下
  OFF.nav=viewNav(F,props);OFF.paths={};OFF.pathN=0;OFF.seats={};OFF.ver++;OFF.moved=true;
  if(OFF.boss){var n=here(OFF.boss.x,OFF.boss.y,1.6);if(n<0)n=BD.nearNode(B,F.N,OFF.boss.x,OFF.boss.y,1.6);if(n<0)OFF.boss=null;else OFF.boss.n=n;}
  VS.warn=floorKeys(f).filter(function(k){return roomShut(k);});
}
/* 大門：對著室外、走得到、最靠近馬路的那一扇 */
function mainDoor(F){
  var b=null,bv=-1e9;F.D.rooms.forEach(function(r){r.doors.forEach(function(e){if(!BD.outer(F.D,e)||!BD.doorOk(F.N,e).every(Boolean))return;var v=(e.o==="h"?e.y:e.y+.3)*10-Math.abs(e.x-22.5)-(e.o==="v"?6:0);if(v>bv){bv=v;b=e;}});});return b;
}
/* 節慶：十二月放聖誕樹、過年掛燈籠，擺在大門旁邊 */
function feast(F,props){
  var m=G.month,s=m===12?"xmas":m<=2?"lantern":"",e=VS.door;if(!s||curFloor()>1||!e||e.o!=="h")return;
  [-2,3,-3,4].some(function(d){var x=e.x+d,y=e.y,c=y*BD.W+x;if(x<0||x>=BD.W||y>=BD.H||!F.B.land[c]&&y!==BD.STREET||F.D.id[c]||BD.itemMap(F.B)[c])return false;var q=PX.extra(s);props.push({s:q,x:x*32+16-q.width/2+(d<0?-6:6),y:y*32+30-q.height+(s==="xmas"?4:0),base:y*32+34,deep:14,k:"yard"});return true;});
}

/* ---------- 每一幀 ----------
   節慶、天災、抗議這些另外畫的東西：fxLow 在地板上面、人的下面，fxHigh 在人的上面、天氣的下面 */
PX.fxLow=[];PX.fxHigh=[];
function drawOffice(dt,gm){
  OFF.t+=dt;if(VS.key!==staticKey())buildStatic();
  if(OFF.seatAll){OFF.seatAll=false;seatAll();}
  if(G.started||G.demo)updatePeople(dt,gm);
  var vf=curFloor(),c=cx,z=CAM.z,who={},by={},P=[],i,x0=CAM.x-VIEW.w/2/z-10,x1=CAM.x+VIEW.w/2/z+10,y0=CAM.y-VIEW.h/2/z-10,y1=CAM.y+VIEW.h/2/z+10;
  c.setTransform(1,0,0,1,0,0);c.imageSmoothingEnabled=false;c.fillStyle=PX.SC.grass[2];c.fillRect(0,0,cv.width,cv.height);
  c.setTransform(DPR*z,0,0,DPR*z,DPR*(VIEW.w/2-CAM.x*z),DPR*(VIEW.h/2-CAM.y*z));
  PX.put(c,PX.layer,-PX.M,-PX.M);PX.icons=[];
  if(curFloor()>1){c.fillStyle="rgba(217,235,247,"+Math.min(.82,.3+curFloor()*.1)+")";c.fillRect(x0,y0,x1-x0,y1-y0);if(PX.podium)PX.podium(c);}      // 樓上：地面加一層薄霧，看得出來在高處
  for(i=0;i<BD.H;i++){var s=VS.C.floor[i].s;if(s&&i*32<y1&&i*32+32>y0)PX.put(c,s,0,i*32);}
  PX.fxLow.forEach(function(f){f(c,z,dt);});if(PX.under)PX.under(c,z);
  VS.rug.forEach(function(o){PX.put(c,o.s,o.x,o.y);});
  c.fillStyle=PX.SHADE;VS.shade.forEach(function(q){if(q[1]>y0&&q[1]<y1&&q[0]<x1&&q[0]+q[2]>x0)c.fillRect(q[0],q[1],q[2],6);});
  OFF.people.forEach(function(p){if(p.f!==vf||p.core)return;if(p.kind==="staff"&&p.sit)who[p.sid]=1;if(!p.hidden)P.push({k:p.y+(p.sit&&!p.moving&&p.face===0?4:10),p:p});});
  G.staff.forEach(function(q){if(q.seat&&who[q.id])by[q.seat.k+"#"+q.seat.i]=q;});
  P.sort(function(a,b){return a.k-b.k;});
  var A=VS.A,j=0;
  for(i=0;i<=A.length;i++){
    var o=A[i],k=o?o.k:1e9;while(j<P.length&&P[j].k<k)drawPerson(c,P[j++].p);
    if(!o||o.x>x1||o.x+o.s.width<x0||o.y>y1||o.y+o.s.height<y0)continue;
    var u=o.seat&&by[o.seat],g=u?Math.floor(OFF.t*1.5+u.id)%3:0;
    PX.put(c,o.shaft?PX.shaft(o.shaft,vf,OFF.door>0&&OFF.doorI===o.shaft?OFF.door>.45?2:1:0):o.lift?PX.core(vf,G.floors||1,OFF.door>0&&!OFF.doorI?OFF.door>.45?2:1:0,G.lift.down>0):o.rack!=null?PX.server(Math.floor(OFF.t*3+o.rack*1.7)%3):!u?o.s:o.r===0?PX.monitor(u.role,g):PX.bd(o.r===2?"screenBack":"deskSide",true),o.x,o.y,o.f);
  }
  floorKeys(curFloor()).forEach(function(k){if(G.rooms[k]&&G.rooms[k].build)PX.building(c,k);});
  if(curFloor()===1)drawCars(c);
  PX.fxHigh.forEach(function(f){f(c,z,dt);});if(PX.weather)PX.weather(c,dt);
  drawLabels(c);if(PX.over)PX.over(c,z);
  c.setTransform(DPR,0,0,DPR,0,0);
  var t=G.clock,tint=null;
  if(t<510)tint="rgba(255,226,160,"+(.1*(510-t)/60)+")";
  else if(t>1050)tint="rgba(70,80,130,"+(.16*Math.min(1,(t-1050)/180))+")";
  if(tint){c.fillStyle=tint;c.fillRect(0,0,VIEW.w,VIEW.h);}
}
function drawLabels(c){
  PX.icons.forEach(function(f){f();});PX.icons=[];
  if(CAM.z<.4)return;
  var N=PX.PAL.grey,RD=PX.PAL.red;
  if(PX.hover&&PX.hover!==OFF.sel)PX.ring(c,PX.hover,2,N[0]);
  if(OFF.sel)PX.ring(c,OFF.sel,4,PX.PAL.gold[2],PX.PAL.gold[0]);
  floorKeys(curFloor()).forEach(function(k){
    var r=G.rooms[k],R=PX.roomRect(k),mx=R.x+R.w/2,hot=k===OFF.sel||k===PX.hover;
    if(VS.warn.indexOf(k)>=0)PX.sign(c,mx,R.y+R.h/2,SP.reg[k].r.doors.length?"！走不進來":"！沒有門",{alert:1});else if(r&&!r.build&&!ROOMS[r.type].office&&r.type!=="boss"&&!PX.mute&&roomPow(k)===0)PX.sign(c,mx,R.y+R.h/2,"！缺家具",{alert:1});
    if(SP.reg[k].hall||PX.mute)return;      // 正在畫牆、放家具時不要讓名牌擋住
    if(!r&&PX.towSign&&PX.towSign(c,mx,R))return;
    if(!r){if(VS.warn.indexOf(k)<0){PX.onScreen(c,mx,R.y+R.h/2-2,function(){c.drawImage(PX.item("plus"),-15,-28);});PX.sign(c,mx,R.y+R.h/2+16/CAM.z,"空房間");}return;}
    var T=ROOMS[r.type],sub=r.type==="boss"||r.type==="open"?"":r.build?"裝修中":powText(roomPow(k)),full=false;
    if(T.office&&!r.build&&!noDesk()){var n=seatedIn(k).length,m=seatCount(k);sub+=(sub?"・":"")+n+"/"+m;full=n>=m;}
    PX.plate(c,mx,R.y+7,T.name,sub,PX.theme(r.type).wall,full,hot?1e9:R.w);
  });
  // 公司招牌：掛在大門上方；樓上掛在電梯上方
  var e=VS.door,K=PX.tone(G.color),f=curFloor(),gt=f>1&&SP.fl[f].B.gate,x=gt?(gt.x+1)*32:e?e.o==="h"?e.x*32+16:e.x*32:0,y=gt?(gt.y-1)*32-26:e?e.o==="h"?e.y*32-24:e.y*32-14:0;
  if(e&&e.o==="h"&&f===1){var B=SP.fl[1].B.H,i=e.y*BD.W+e.x;if(B[i+1]===BD.DOOR)x+=16;else if(B[i-1]===BD.DOOR)x-=16;}
  var sp=PX.signAt&&f===1&&PX.signAt();if(sp){x=sp[0];y=sp[1];}
  if(x)PX.onScreen(c,x,y,function(){
    c.font="900 14px "+PX.FONT;var t=G.name.slice(0,6)+(f>1?" "+f+" 樓":""),w=2*Math.ceil((c.measureText(t).width+20)/2);
    PX.box(c,-w/2,-24,w,25,K.b,PX.PAL.gold[0],K.hi);c.fillStyle=K.dk;c.fillText(t,0,-11.5);
  });
}
