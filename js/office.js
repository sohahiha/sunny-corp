"use strict";
/* ================= 辦公室地圖：鏡頭、員工走路、點選 =================
   空間（牆、門、家具、哪裡能走）由 sys-space.js 算好，畫面由 pixel-space.js 畫。
   這裡決定鏡頭看哪裡、每個人現在要去哪裡，以及點到了什麼。 */
var WORLD_W=MAP_W*TS,WORLD_H=MAP_H*TS;
var cv,cx,DPR=1,CAM={x:WORLD_W/2,y:WORLD_H/2,z:1},VIEW={w:800,h:600};
var OFF={people:[],sel:null,selP:null,t:0,nav:null,ver:0,paths:{},seats:{},boss:null,peopleSync:0};

function initCanvas(){
  cv=document.getElementById("game");cx=cv.getContext("2d");
  window.addEventListener("resize",resizeCanvas);
  resizeCanvas();fitCamera();bindInput();
}
function resizeCanvas(){
  var r=cv.getBoundingClientRect();DPR=Math.min(2,window.devicePixelRatio||1);
  VIEW.w=Math.max(10,r.width);VIEW.h=Math.max(10,r.height);
  cv.width=Math.round(VIEW.w*DPR);cv.height=Math.round(VIEW.h*DPR);
  clampCam();
}
function minZoom(){return Math.min(VIEW.w/WORLD_W,VIEW.h/WORLD_H)*.98;}
function fitCamera(){CAM.z=minZoom()*1.08;CAM.x=WORLD_W/2;CAM.y=WORLD_H/2-TS*.5;clampCam();}
function clampCam(){
  CAM.z=clamp(CAM.z,minZoom(),2.4);
  var hw=VIEW.w/2/CAM.z,hh=VIEW.h/2/CAM.z;
  CAM.x=hw*2>=WORLD_W?WORLD_W/2:clamp(CAM.x,hw,WORLD_W-hw);
  CAM.y=hh*2>=WORLD_H?WORLD_H/2:clamp(CAM.y,hh,WORLD_H-hh);
}
function toWorld(sx,sy){return {x:(sx-VIEW.w/2)/CAM.z+CAM.x,y:(sy-VIEW.h/2)/CAM.z+CAM.y};}

function pr(k){var P=PLOTS[k];return {x:P.x*TS,y:P.y*TS,w:P.w*TS,h:P.h*TS};}

/* 目前畫面上看的是哪一層樓；員工只在自己的樓層出現 */
function curFloor(){return typeof UI!=="undefined"&&UI.floor||1;}
function onView(s){return !away(s)&&(s.seat?floorOf(s.seat.k)===curFloor():curFloor()===1);}
function viewRooms(type){return roomsOf(type).filter(function(k){return floorOf(k)===curFloor();});}

/* ---------- 走路 ----------
   位置 p.x、p.y 是像素；路線是一串格子座標。先決定要去哪一點（p.to），再排隊找路。
   OFF.nav 是畫面用的可走範圍：牆、門、家具，再加上房間裡的擺設（pixel-space.js 建立）。 */
var SKIN=["#f3d3b5","#e8bf98","#d9a77d","#c48a63","#f6dcc4"];
var HAIR=["#5b4636","#3e3029","#8a6548","#c99b6a","#2f2620","#a3785a"];
function here(x,y,rad){return BD.nearNode(SP.fl[curFloor()].B,OFF.nav,x,y,rad||.8);}
function nodeAt(n){return {x:n%BD.NW/BD.Q,y:Math.floor(n/BD.NW)/BD.Q};}
/* 進出口：一樓是街上，樓上是電梯口。固定幾個點，走過的路線可以重複用 */
function homePoint(){
  if(curFloor()>1){var g=SP.GATE;return {x:g.x+.5+Math.floor(rnd()*3)*.5,y:g.y+.5};}
  return {x:14+Math.floor(rnd()*8)*2.5,y:BD.STREET+.5};
}
/* 座位：椅子的位置、面向、坐下前要先走到哪一點 */
function seatAt(k,i){
  var key=k+"#"+i,s=OFF.seats[key];if(s)return s;
  var q=(SP.slots[k]||[])[i];if(!q||floorOf(k)!==curFloor())return null;
  var F=SP.fl[curFloor()],n=BD.seatNode(F.B,OFF.nav,q.it);return OFF.seats[key]={x:q.x,y:q.y,r:q.r,n:n<0?BD.seatNode(F.B,F.N,q.it):n};
}
function seatPos(s){return s.seat&&G.rooms[s.seat.k]?seatAt(s.seat.k,s.seat.i):null;}
/* 房間裡隨便一個站得到的地方 */
function roomSpot(ks){
  if(typeof ks==="string")ks=[ks];ks=ks.filter(function(k){return SP.reg[k]&&SP.reg[k].open;});if(!ks.length)return null;
  for(var i=0;i<8;i++){var c=SP.reg[pick(ks)].r.cells,q=c[Math.floor(rnd()*c.length)],n=here(q%BD.W+.5,Math.floor(q/BD.W)+.5,.7);if(n>=0)return spotOf(n);}
  return null;
}
function spotOf(n){var p=nodeAt(n);p.n=n;return p;}
/* 沒有座位的人待在哪裡：走道、空房間、開放辦公區，都沒有就在門口 */
function idleSpot(){
  var ks=floorKeys(curFloor()),a=ks.filter(function(k){return SP.reg[k].hall||!G.rooms[k];}),b=ks.filter(function(k){return G.rooms[k]&&G.rooms[k].type==="open";});
  return roomSpot(a)||roomSpot(b)||roomSpot(ks)||homePoint();
}
function breakSpot(){
  var a=roomSpot(["canteen","lounge","pantry"].map(viewRooms).reduce(function(x,y){return x.concat(y);},[]));if(a)return a;
  var c=SP.fl[curFloor()].B.items.filter(function(i){return i.t==="cooler";});if(!c.length)return null;
  var q=pick(c),n=here(q.x+.5+rnd()-.5,q.y+1.2,1);return n<0?null:spotOf(n);
}
function enRoute(p){return !!p.to||p.path.length>0;}
function halt(p){p.to=null;p.path=[];}
/* t：{x,y,n 先走到的點, r 坐下的面向}。只記下目的地，路線在 findRoutes 裡一批一批算 */
function goTo(p,t){
  if(!t)return false;if(t.n===undefined)t.n=here(t.x,t.y,1.5);if(t.n<0)return false;
  p.to=t;p.path=[];p.hidden=false;return true;
}
function route(a,b){
  var P=OFF.paths,k=a+">"+b,r=P[k];if(r)return r;if((r=P[b+">"+a]))return r.slice().reverse();
  r=BD.route(OFF.nav,a,b);if(!r)return null;if(++OFF.pathN>4000){OFF.paths=P={};OFF.pathN=0;}return P[k]=r;
}
/* 每幀最多花 4 毫秒找路，人再多也不會卡；還沒輪到的先站著等 */
function findRoutes(){
  var t0=performance.now();
  OFF.people.every(function(p){
    if(!p.to)return true;
    var t=p.to,a=p.at!==undefined?p.at:here(p.x/TS,p.y/TS),r=a<0?null:route(a,t.n);p.to=null;p.at=undefined;
    if(r){p.path=r.slice();if(t.r!==undefined)p.path.push([t.x,t.y]);}else{p.x=t.x*TS;p.y=t.y*TS;}          // 真的走不到：直接出現在目的地
    return performance.now()-t0<4;
  });
}
/* 空間變了：站在牆裡、家具裡，或被圍住的人移到最近走得到的地方；走到一半的重新找路 */
function rescue(){
  var N=OFF.nav,n=0;
  OFF.people.forEach(function(p){
    if(p.hidden){halt(p);return;}
    var x=p.x/TS,y=p.y/TS,s=p.sit&&p.at!==undefined?1:0,e=p.path[p.path.length-1];
    if(s){p.at=undefined;p.sit=false;p.state="toWork";}                             // 座位會在下一次更新重新確認
    var a=here(x,y);
    if(a<0){
      var best=-1,bd=1e9;for(var i=0;i<N.reach.length;i++)if(N.reach[i]){var d=Math.hypot(i%BD.NW/BD.Q-x,Math.floor(i/BD.NW)/BD.Q-y);if(d<bd){bd=d;best=i;}}
      if(best>=0){a=best;if(bd>1.2)n++;}
    }
    if(a>=0&&!s&&!BD.sight(N,x,y,x,y)){var q=nodeAt(a);p.x=q.x*TS;p.y=q.y*TS;}
    if(e&&!p.to){p.path=[];if(p.kind==="staff"){if(p.state==="leaving"||p.state==="toLunch")goTo(p,{x:e[0],y:e[1]})||(p.state="toWork");}else goTo(p,{x:e[0],y:e[1]});}
    else if(p.to)halt(p);
  });
  if(n&&G.started)toast(n+" 位員工被圍住，已移到最近走得到的地方");
}

/* ---------- 每個人的作息 ---------- */
function syncStaffAgents(){
  var ids={},have={};G.staff.forEach(function(s){if(onView(s))ids[s.id]=s;});
  OFF.people=OFF.people.filter(function(p){return p.kind!=="staff"||ids[p.sid];});
  OFF.people.forEach(function(p){if(p.sid)have[p.sid]=1;});
  G.staff.forEach(function(s){
    if(have[s.id]||!ids[s.id])return;var h=homePoint();
    OFF.people.push({kind:"staff",sid:s.id,x:h.x*TS,y:h.y*TS,path:[],hidden:true,state:"home",walk:0,
      shirt:ROLES[s.role].color,skin:SKIN[s.face%SKIN.length],hair:HAIR[s.hair%HAIR.length],arrive:WORK_START-rand(10,45),brk:WORK_START+rand(60,200)});
  });
  var on=ceoFloor()===curFloor(),c=OFF.people.filter(function(p){return p.kind==="ceo";})[0];
  if(!on&&c)OFF.people.splice(OFF.people.indexOf(c),1);
  if(on&&!c){var d=ceoDesk()||idleSpot();OFF.people.push({kind:"ceo",x:d.x*TS,y:d.y*TS,path:[],hidden:false,state:"desk",walk:0,shirt:"#4b4037",skin:SKIN[1],hair:HAIR[1],tie:G.color,face:d.r,sit:d.r!==undefined});}
}
function staffSchedule(p,s,gm){
  var t=G.clock,end=HOURS[G.policy.hours].end,seat=seatPos(s),o;
  p.sit=false;p.bubble=null;
  if(G.dow>=5||!present(s)||t<p.arrive||t>=end){                                     // 下班：走到街上（樓上是走進電梯）
    if(p.state==="home"){p.hidden=true;return;}
    if(p.state!=="leaving"){p.state="leaving";if(p.hidden||!goTo(p,homePoint()))halt(p);}
    if(!enRoute(p)){p.state="home";p.hidden=true;}
    return;
  }
  if(p.state==="home"||p.state==="leaving"){if(p.hidden){o=homePoint();p.x=o.x*TS;p.y=o.y*TS;}p.hidden=false;p.state="toWork";halt(p);}
  var lunch=t>=LUNCH&&t<LUNCH_END;
  if(lunch&&p.state!=="lunch"&&p.state!=="toLunch"){
    o=roomSpot(viewRooms("canteen"))||breakSpot();p.out=!o;p.state="toLunch";goTo(p,o||homePoint());return;
  }
  if(p.state==="toLunch"&&!enRoute(p)){p.state="lunch";if(p.out)p.hidden=true;}
  if(p.state==="lunch"){if(lunch){p.bubble=p.out?null:"talk";return;}p.state="toWork";p.hidden=false;p.out=false;halt(p);}
  if(p.state==="work"&&t>=p.brk&&!lunch){o=breakSpot();p.brk=t+rand(90,220)*(1-s.fat/200);if(o&&goTo(p,o)){p.state="break";p.until=t+rand(10,22);return;}}
  if(p.state==="break"){if(!enRoute(p))p.bubble="cof";if(t<p.until)return;p.state="toWork";halt(p);}
  if(p.state==="toWork"){
    if(enRoute(p))return;
    if(seat){if(Math.hypot(p.x-seat.x*TS,p.y-seat.y*TS)<6)p.state="work";else goTo(p,seat);}
    else if(p.idle===OFF.ver)p.state="work";else{p.idle=OFF.ver;goTo(p,idleSpot());}
    return;
  }
  if(p.state==="work"){
    if(!seat){p.bubble="!";if(p.idle!==OFF.ver)p.state="toWork";return;}
    if(Math.hypot(p.x-seat.x*TS,p.y-seat.y*TS)>8){p.state="toWork";p.at=undefined;return;}
    p.sit=true;p.face=seat.r;p.at=seat.n;p.idle=0;
    if(s.fat>75)p.bubble="z";else if(s.mor>85&&Math.sin(OFF.t*.7+s.id)>.97)p.bubble="idea";
  }
}
/* 老闆：有老闆辦公室就在裡面；還沒蓋就借用空的辦公桌，都坐滿了就在附近走動 */
function ceoFloor(){var k=roomsOf("boss")[0];return k?floorOf(k):1;}
function ceoDesk(){
  if(OFF.boss)return OFF.boss;if(roomsOf("boss").length)return null;
  var used={},out=null;G.staff.forEach(function(s){if(s.seat)used[s.seat.k+"#"+s.seat.i]=1;});
  floorKeys(curFloor()).some(function(k){return G.rooms[k]&&!G.rooms[k].build&&seatSlots(k).some(function(q,i){if(used[k+"#"+i])return false;out=seatAt(k,i);return !!out;});});return out;
}
function ceoSchedule(p){
  if(p.state==="tour"){if(!enRoute(p)){p.wait-=1/60;if(p.wait<=0)p.state="desk";}return;}
  if(enRoute(p))return;var d=ceoDesk();
  if(d&&Math.hypot(p.x-d.x*TS,p.y-d.y*TS)>6){p.sit=false;goTo(p,d);return;}
  p.sit=!!d;if(d){p.face=d.r;p.at=d.n;}
  if(G.dow<5&&G.clock>WORK_START&&G.clock<1080&&chance(d?.0015:.01)){var o=roomSpot(floorKeys(curFloor()));if(o&&goTo(p,o)){p.state="tour";p.sit=false;p.wait=rand(4,9);}}
}
function spawnVisitors(){
  if(curFloor()>1||G.dow>=5||G.clock<WORK_START+30||G.clock>1020)return;
  var n=OFF.people.filter(function(p){return p.kind==="client";}).length;
  var active=G.projects.filter(function(p){return p.kind==="contract";}).length+G.offers.length;
  if(n>=Math.min(6,1+Math.floor(active/2))||!chance(.004*Math.max(1,active)))return;
  var h=homePoint(),p={kind:"client",x:h.x*TS,y:h.y*TS,path:[],hidden:false,state:"in",walk:0,shirt:pick(["#c9c1b6","#8f8478","#5f7fae","#3e3029","#ae9bd6"]),skin:pick(SKIN),hair:pick(HAIR),tie:pick(["#e48f7e","#7fb2d8","#efc160"]),until:G.clock+rand(40,80)};
  if(goTo(p,roomSpot(viewRooms("meeting"))||roomSpot(viewRooms("boss"))||idleSpot()))OFF.people.push(p);
}
function updatePeople(dt,gm){
  var speed=TS*clamp(gm*24,4,30);
  if(OFF.moved){OFF.moved=false;rescue();}
  if(!OFF.peopleSync||OFF.t-OFF.peopleSync>1){syncStaffAgents();OFF.peopleSync=OFF.t;}
  if(gm>0)spawnVisitors();
  var byId={};G.staff.forEach(function(s){byId[s.id]=s;});
  OFF.people.forEach(function(p){
    if(gm>0){
      if(p.kind==="staff"){if(byId[p.sid])staffSchedule(p,byId[p.sid],gm);}
      else if(p.kind==="ceo")ceoSchedule(p);
      else if(p.kind==="client"){p.sit=false;if(p.state==="in"&&!enRoute(p)){p.state="meet";p.bubble="talk";}
        if((p.state==="meet"&&G.clock>p.until||G.clock>1100)&&p.state!=="out"){p.state="out";p.bubble=null;goTo(p,homePoint());}
        if(p.state==="out"&&!enRoute(p))p.dead=true;}
    }
  });
  if(gm>0)findRoutes();
  OFF.people.forEach(function(p){
    p.moving=false;if(!p.path.length||!(gm>0))return;
    var st=speed*dt;p.moving=true;p.walk+=dt*clamp(gm/1.4,1,3);
    while(st>0&&p.path.length){
      var q=p.path[0],tx=q[0]*TS,ty=q[1]*TS,dx=tx-p.x,dy=ty-p.y,d=Math.hypot(dx,dy);
      if(d<=st){p.x=tx;p.y=ty;p.path.shift();st-=d;}else{p.x+=dx/d*st;p.y+=dy/d*st;st=0;}
    }
  });
  OFF.people=OFF.people.filter(function(p){return !p.dead;});
}
/* 上班時間切換樓層：大家直接在座位上，不用全部重新走進來 */
function seatAll(){
  OFF.people=[];syncStaffAgents();OFF.peopleSync=OFF.t;var t=G.clock;
  if(G.dow<5&&t>WORK_START+15&&t<HOURS[G.policy.hours].end)OFF.people.forEach(function(p){
    var s=p.kind==="staff"&&findStaff(p.sid);if(!s||!present(s))return;var q=seatPos(s)||idleSpot();p.x=q.x*TS;p.y=q.y*TS;p.hidden=false;p.state="toWork";p.idle=OFF.ver;
  });
}

/* ---------- 點選與操作 ---------- */
function cellOf(wx,wy){var x=Math.floor(wx/TS),y=Math.floor(wy/TS);return x<0||y<0||x>=BD.W||y>=BD.H?-1:y*BD.W+x;}
function roomAt(wx,wy){var c=cellOf(wx,wy),F=SP.fl[curFloor()];return c<0||!F||!F.D.id[c]?null:F.key[F.D.id[c]];}
function hitTest(wx,wy){
  var best=null,bd=13,k;
  OFF.people.forEach(function(p){if(p.hidden||(p.kind!=="staff"&&p.kind!=="ceo"))return;var d=Math.hypot(p.x-wx,p.y-wy-6);if(d<bd){bd=d;best=p;}});
  if(best&&best.kind==="staff")return {type:"staff",id:best.sid,p:best};
  k=roomAt(wx,wy);return k?{type:"room",k:k}:null;
}
var PTR={down:false,moved:0,pts:{},pinch:0};
function bindInput(){
  cv.addEventListener("pointerdown",function(e){
    cv.setPointerCapture(e.pointerId);PTR.pts[e.pointerId]={x:e.offsetX,y:e.offsetY};
    PTR.down=true;PTR.moved=0;PTR.lx=e.offsetX;PTR.ly=e.offsetY;
    var ids=Object.keys(PTR.pts);
    if(ids.length===2){var a=PTR.pts[ids[0]],b=PTR.pts[ids[1]];PTR.pinch=Math.hypot(a.x-b.x,a.y-b.y);PTR.pz=CAM.z;}
  });
  cv.addEventListener("pointermove",function(e){
    if(!PTR.pts[e.pointerId])return;
    PTR.pts[e.pointerId]={x:e.offsetX,y:e.offsetY};
    var ids=Object.keys(PTR.pts);
    if(ids.length===2){var a=PTR.pts[ids[0]],b=PTR.pts[ids[1]],d=Math.hypot(a.x-b.x,a.y-b.y);CAM.z=PTR.pz*d/Math.max(10,PTR.pinch);clampCam();PTR.moved=99;return;}
    var dx=e.offsetX-PTR.lx,dy=e.offsetY-PTR.ly;PTR.moved+=Math.abs(dx)+Math.abs(dy);
    CAM.x-=dx/CAM.z;CAM.y-=dy/CAM.z;clampCam();PTR.lx=e.offsetX;PTR.ly=e.offsetY;
  });
  function up(e){
    if(!PTR.pts[e.pointerId])return;
    delete PTR.pts[e.pointerId];
    if(PTR.moved<8&&!Object.keys(PTR.pts).length&&G.started){
      var w=toWorld(e.offsetX,e.offsetY),h=hitTest(w.x,w.y);
      if(h&&h.type==="staff"){OFF.selP=h.p;OFF.sel=null;UI.showStaff(h.id);}
      else if(h&&h.type==="room"){OFF.sel=h.k;OFF.selP=null;UI.showRoom(h.k);}
      else{OFF.sel=null;OFF.selP=null;UI.clearInspector();}
      tapFocus(h,w);
    }
    if(!Object.keys(PTR.pts).length)PTR.down=false;
  }
  cv.addEventListener("pointerup",up);cv.addEventListener("pointercancel",up);
  cv.addEventListener("wheel",function(e){
    e.preventDefault();
    var before=toWorld(e.offsetX,e.offsetY);
    CAM.z*=e.deltaY<0?1.12:1/1.12;clampCam();
    var after=toWorld(e.offsetX,e.offsetY);CAM.x+=before.x-after.x;CAM.y+=before.y-after.y;clampCam();
  },{passive:false});
  document.getElementById("zoomIn").onclick=function(){CAM.z*=1.25;clampCam();};
  document.getElementById("zoomOut").onclick=function(){CAM.z/=1.25;clampCam();};
  document.getElementById("zoomFit").onclick=fitCamera;
}
function tapFocus(){}      // 點了地圖之後鏡頭怎麼動，寫在 pixel.js
function focusOn(k){
  var R=pr(k);CAM.x=R.x+R.w/2;CAM.y=R.y+R.h/2;CAM.z=Math.max(CAM.z,Math.min(1.2,minZoom()*1.9));clampCam();
}
