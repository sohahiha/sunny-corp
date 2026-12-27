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

/* 目前畫面上看的是哪一層樓；人只畫自己所在的那一層（p.f） */
function curFloor(){return typeof UI!=="undefined"&&UI.floor||1;}
function seatFloor(s){return s.seat&&SP.reg[s.seat.k]?floorOf(s.seat.k):1;}
function roomsOn(type,f){return roomsOf(type).filter(function(k){return floorOf(k)===f;});}
function viewRooms(type){return roomsOn(type,curFloor());}
/* ---------- 走路 ----------
   位置 p.x、p.y 是像素；路線是一串格子座標。先決定要去哪一點（p.to），再排隊找路。
   OFF.nav 是畫面用的可走範圍：牆、門、家具，再加上房間裡的擺設（pixel-space.js 建立）。 */
var SKIN=["#f3d3b5","#e8bf98","#d9a77d","#c48a63","#f6dcc4"];
var HAIR=["#5b4636","#3e3029","#8a6548","#c99b6a","#2f2620","#a3785a"];
function here(x,y,rad){return BD.nearNode(SP.fl[curFloor()].B,OFF.nav,x,y,rad||.8);}
function nodeAt(n){return {x:n%BD.NW/BD.Q,y:Math.floor(n/BD.NW)/BD.Q};}
/* 進出口：街上固定幾個點，走過的路線可以重複用 */
function streetSpot(){return {x:14+Math.floor(rnd()*8)*2.5,y:BD.STREET+.5};}
/* 樓梯口（左）或電梯口（右）。i 是第幾台電梯 */
function gateSpot(f,how,i){var B=SP.fl[f]&&SP.fl[f].B,g=B&&(B.gate||B.core);return g?{x:g.x+(how==="lift"?1.5+liftDx(i):.5),y:g.y+.5}:streetSpot();}
/* 座位：椅子的位置、面向、坐下前要先走到哪一點 */
function seatAt(k,i){
  var key=k+"#"+i,s=OFF.seats[key];if(s)return s;
  var q=(SP.slots[k]||[])[i],f=floorOf(k);if(!q)return null;if(f!==curFloor())return {x:q.x,y:q.y,r:q.r,f:f};
  var F=SP.fl[f],n=BD.seatNode(F.B,OFF.nav,q.it);return OFF.seats[key]={x:q.x,y:q.y,r:q.r,f:f,n:n<0?BD.seatNode(F.B,F.N,q.it):n};
}
function seatPos(s){return s.seat&&G.rooms[s.seat.k]?seatAt(s.seat.k,s.seat.i):null;}
/* 房間裡隨便一個站得到的地方。這些房間要在同一層；沒在看的樓層不查走道，只要大概的位置 */
function roomSpot(ks){
  if(typeof ks==="string")ks=[ks];ks=ks.filter(function(k){return SP.reg[k]&&SP.reg[k].open;});if(!ks.length)return null;
  for(var i=0;i<8;i++){var k=pick(ks),c=SP.reg[k].r.cells,q=c[Math.floor(rnd()*c.length)],x=q%BD.W+.5,y=Math.floor(q/BD.W)+.5;if(floorOf(k)!==curFloor())return {x:x,y:y};var n=here(x,y,.7);if(n>=0)return spotOf(n);}
  return null;
}
function spotOf(n){var p=nodeAt(n);p.n=n;return p;}
/* 沒有座位的人待在哪裡：走道、空房間、開放辦公區，都沒有就在門口 */
function idleSpot(){
  var ks=floorKeys(1),a=ks.filter(function(k){return SP.reg[k].hall||!G.rooms[k];}),b=ks.filter(function(k){return G.rooms[k]&&G.rooms[k].type==="open";});
  return roomSpot(a)||roomSpot(b)||roomSpot(ks)||streetSpot();
}
/* 不用座位的人：待在自己工作的那間房裡 */
function idleFor(s){var k=deskFree(s)&&ihWork(s.role);return k&&roomSpot(k)||idleSpot();}
/* 沙發、會議桌、餐桌旁邊的空位。p.spot 是目前佔著的位子 */
function sitSpot(ks){
  if(!ks.length)return null;var f=floorOf(ks[0]),used={},L=[],by=SP.byId(f);OFF.people.forEach(function(p){if(p.spot&&p.f===f)used[p.spot.key]=1;});
  ks.forEach(function(k){if(!SP.reg[k].open)return;SP.reg[k].r.items.forEach(function(i){var it=by[i],T=it&&BD.ITEMS[it.t];if(T&&T.sit)T.sit.forEach(function(s,n){if(!used[i+":"+n])L.push([it,T,s,n]);});});});
  for(var t=0;t<5&&L.length;t++){
    var q=L.splice(Math.floor(rnd()*L.length),1)[0],a=BD.turn(q[1],q[0].r,[q[2][0],q[2][1]]),x=q[0].x+a[0],y=q[0].y+a[1],o={x:x,y:y,r:(q[2][2]+q[0].r)%4,key:q[0].id+":"+q[3]};
    if(f!==curFloor())return o;o.n=here(x,y,1.2);if(o.n>=0)return o;
  }
  return null;
}
function restRooms(l,f){return l.map(function(t){return roomsOn(t,f);}).reduce(function(x,y){return x.concat(y);},[]);}
function breakSpot(f){
  var s=rnd()<.7&&sitSpot(restRooms(["lounge","pantry","canteen","library","garden"],f));if(s)return s;
  var a=roomSpot(restRooms(["canteen","lounge","pantry"],f));if(a)return a;
  var c=SP.fl[f].B.items.filter(function(i){return i.t==="cooler";});if(!c.length)return null;
  var q=pick(c);if(f!==curFloor())return {x:q.x+.5,y:q.y+1.2};var n=here(q.x+.5+rnd()-.5,q.y+1.2,1);return n<0?null:spotOf(n);
}
/* 去哪裡吃飯：這層的餐廳或茶水間，再來別層的餐廳，都沒有就出去吃。回傳 [樓層, 到了那層再挑位子] */
function eatAt(f){
  var a=roomsOn("canteen",f),b=roomsOn("pantry",f),L=a.length?a:b.length?b:null,g=f;
  if(!L)roomsOf("canteen").some(function(k){L=roomsOn("canteen",g=floorOf(k));return true;});
  return L&&[g,function(){return sitSpot(L)||roomSpot(L)||gateSpot(g);}];
}
function enRoute(p){return !!(p.jr||p.to||p.gh||p.core)||p.path.length>0;}
function halt(p){p.jr=null;p.to=null;p.gh=null;p.path=[];}
/* 在同一層樓走過去。t：{x,y,n 先走到的點, r 坐下的面向}。只記下目的地，路線在 findRoutes 裡一批一批算 */
function goTo(p,t){
  p.spot=null;if(!t)return false;
  if(p.f!==curFloor()){var d=Math.abs(p.x/TS-t.x)+Math.abs(p.y/TS-t.y)+1;p.gh={n:d,l:d,t:t};p.to=null;p.path=[];p.hidden=false;if(t.key)p.spot=t;return true;}      // 沒在看的樓層：只算要走多久
  if(t.n===undefined)t.n=here(t.x,t.y,1.5);if(t.n<0)return false;
  p.to=t;p.goal=t;p.gh=null;p.path=[];p.hidden=false;if(t.key)p.spot=t;return true;
}

/* ---------- 上下樓 ----------
   每個人都記著自己在哪一層。要去別層：走到樓梯口或電梯口 → 進去 → 過一會兒從那一層的同一個位置走出來。
   一樓看得到樓上的同事進門、走過大廳、上樓；切換到樓上，會看到他們陸續從樓梯和電梯出來。 */
function howUp(a,b){var d=Math.abs(a-b);if(liftTall())return liftHow(a,b);return G.lift.down>0||rnd()<(d===1?.5:d===2?.1:0)?"stair":"lift";}
/* 去第 f 層的 t。t 可以是函式，走到那一層再決定 */
function travel(p,f,t){
  if(!t)return false;p.spot=null;if(p.f===f&&!p.core)return goTo(p,typeof t==="function"?t():t);
  halt(p);p.jr={f:f,t:t,how:howUp(p.core?p.core.f:p.f,f),w:0,at:0};p.hidden=false;return true;
}
/* c 是這一幀能走幾格 */
function trip(p,c){
  if(p.core){                                                    // 在樓梯間或電梯裡
    p.core.l-=c;if(p.core.l>0)return;var g=gateSpot(p.core.f,p.core.how,p.core.i);
    p.f=p.core.f;p.x=g.x*TS;p.y=g.y*TS;p.at=undefined;if(p.core.how==="lift"&&p.f===curFloor()){OFF.door=.9;OFF.doorI=p.core.i||0;}p.core=null;return;
  }
  var j=p.jr;if(!j)return;
  if(p.f===j.f){p.jr=null;goTo(p,typeof j.t==="function"?j.t():j.t);return;}
  if(p.to||p.gh||p.path.length)return;
  var hop=j.hop;if(!j.at){j.at=1;hop=j.hop=j.how==="lift"?liftHop(p.f,j.f):null;if(j.how==="lift"&&!hop)j.how="stair";var q=gateSpot(p.f,j.how,hop?hop.i:0);if(!goTo(p,q)){p.x=q.x*TS;p.y=q.y*TS;}return;}
  var d=Math.abs(j.f-p.f);
  if(j.how==="lift"){j.w+=c;var need=liftWait(p.f,j.f);if(j.w>need-3&&p.f===curFloor()){OFF.door=.6;OFF.doorI=hop?hop.i:0;}if(j.w<need)return;}      // 等電梯；太擠的時候要排久一點
  if(hop)d=Math.abs(hop.f-p.f);p.core={f:hop?hop.f:j.f,how:j.how,i:hop?hop.i:0,l:j.how==="lift"?3+d*(d>6?1.5:3):d*9};j.at=0;j.w=0;
}
/* 走到了休息的位子就坐下 */
function sitDown(p){if(p.spot&&!enRoute(p)){p.sit=true;p.face=p.spot.r;p.at=p.f===curFloor()?p.spot.n:undefined;}}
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
    if(r){
      p.path=r.slice();if(t.r!==undefined)p.path.push([t.x,t.y]);
      if(p.skip>0){var m=Math.min(p.path.length-1,Math.floor(p.path.length*p.skip));if(m>0){p.x=p.path[m-1][0]*TS;p.y=p.path[m-1][1]*TS;p.path.splice(0,m);}}p.skip=0;      // 剛切換過來：從走到一半的地方接著走
    }else{p.x=t.x*TS;p.y=t.y*TS;}          // 真的走不到：直接出現在目的地
    return performance.now()-t0<4;
  });
}
/* 空間變了：站在牆裡、家具裡，或被圍住的人移到最近走得到的地方；走到一半的重新找路 */
function rescue(){
  var N=OFF.nav,n=0;
  OFF.people.forEach(function(p){
    if(p.f!==curFloor()||p.core)return;if(p.hidden){halt(p);return;}if(p.sit&&p.at===undefined&&p.state==="work")return;
    var x=p.x/TS,y=p.y/TS,s=p.sit&&p.at!==undefined?1:0,e=p.path[p.path.length-1];
    if(s){p.at=undefined;p.sit=false;p.spot=null;p.state="toWork";}                             // 座位會在下一次更新重新確認
    var a=here(x,y);
    if(a<0){
      var best=-1,bd=1e9;for(var i=0;i<N.reach.length;i++)if(N.reach[i]){var d=Math.hypot(i%BD.NW/BD.Q-x,Math.floor(i/BD.NW)/BD.Q-y);if(d<bd){bd=d;best=i;}}
      if(best>=0){a=best;if(bd>1.2&&p.kind==="staff")n++;}
    }
    if(a>=0&&!s&&!BD.sight(N,x,y,x,y)){var q=nodeAt(a);p.x=q.x*TS;p.y=q.y*TS;}
    if(e&&!p.to){p.path=[];if(p.kind==="staff"){if(p.jr)p.jr.at=0;else if(p.state==="leaving"||p.state==="toLunch")goTo(p,{x:e[0],y:e[1]})||(p.state="toWork");}else goTo(p,{x:e[0],y:e[1]});}
    else if(p.to){if(p.jr){p.to=null;p.jr.at=0;}else halt(p);}
  });
  if(n&&G.started&&!seatQuiet())toast(n+" 位員工被圍住，已移到最近走得到的地方");
}

/* ---------- 每個人的作息 ---------- */
function syncStaffAgents(){
  var ids={},have={},v=curFloor();G.staff.forEach(function(s){if(!away(s))ids[s.id]=s;});
  OFF.people=OFF.people.filter(function(p){return p.kind!=="staff"||ids[p.sid];});
  OFF.people.forEach(function(p){if(p.sid)have[p.sid]=1;});
  G.staff.forEach(function(s){
    if(have[s.id]||!ids[s.id])return;var h=streetSpot();
    OFF.people.push({kind:"staff",sid:s.id,f:1,x:h.x*TS,y:h.y*TS,path:[],hidden:true,state:"home",walk:0,
      shirt:ROLES[s.role].color,skin:SKIN[s.face%SKIN.length],hair:HAIR[s.hair%HAIR.length],arrive:WORK_START-rand(10,45)-(seatFloor(s)>1?25:0),brk:WORK_START+rand(60,200)});
  });
  var on=ceoFloor()===curFloor(),c=OFF.people.filter(function(p){return p.kind==="ceo";})[0];
  if(c&&(!on||c.f!==v)){OFF.people.splice(OFF.people.indexOf(c),1);c=null;}
  if(on&&!c){var d=ceoDesk()||idleSpot();OFF.people.push({kind:"ceo",f:v,x:d.x*TS,y:d.y*TS,path:[],hidden:false,state:"desk",walk:0,shirt:"#4b4037",skin:SKIN[1],hair:HAIR[1],tie:G.color,face:d.r,sit:d.r!==undefined});}
}
/* 誰今天休假、幾點下班、要不要休息吃午餐、要不要去別的地方工作（現場的職位在 pixel-ind.js 改寫） */
function offToday(s){return G.dow>=5;}
function endOf(s,e){return e;}
function noLunch(s){return false;}
function jobSpot(p,s){return null;}
function staffSchedule(p,s,gm){
  var t=G.clock,end=HOURS[G.policy.hours].end,seat=seatPos(s),o;
  p.sit=false;p.bubble=null;
  if(offToday(s)||!present(s)||t<p.arrive||t>=endOf(s,end)){                                     // 下班：走到街上，樓上的要先下樓
    if(p.state==="home"){p.hidden=true;return;}
    if(p.state!=="leaving"){p.state="leaving";if(p.hidden||!travel(p,1,streetSpot))halt(p);}
    if(!enRoute(p)){p.state="home";p.hidden=true;p.f=1;}
    return;
  }
  if(p.state==="home"||p.state==="leaving"){if(p.hidden){o=streetSpot();p.x=o.x*TS;p.y=o.y*TS;p.f=1;p.at=undefined;}p.hidden=false;p.state="toWork";halt(p);}
  var lunch=t>=LUNCH&&t<LUNCH_END&&!noLunch(s);
  if(lunch&&p.state!=="lunch"&&p.state!=="toLunch"){
    o=eatAt(p.f);p.out=!o;p.state="toLunch";travel(p,o?o[0]:1,o?o[1]:streetSpot);return;
  }
  if(p.state==="toLunch"&&!enRoute(p)){p.state="lunch";if(p.out)p.hidden=true;}
  if(p.state==="lunch"){if(lunch){p.bubble=p.out?null:"talk";sitDown(p);return;}p.state="toWork";p.hidden=false;p.out=false;halt(p);}
  if(p.state==="work"&&t>=p.brk&&!lunch){p.job="";o=jobSpot(p,s);if(o)p.job=p.job||"job";else o=breakSpot(p.f);p.brk=t+rand(90,220)*(1-s.fat/200)*(p.job?.4:1);if(o&&goTo(p,o)){p.state="break";p.until=t+rand(10,22);return;}}
  if(p.state==="break"){if(!enRoute(p)&&!p.job)p.bubble="cof";sitDown(p);if(t<p.until)return;p.job="";p.state="toWork";halt(p);}
  if(p.state==="toWork"){
    if(enRoute(p))return;
    if(seat){if(p.f===seat.f&&Math.hypot(p.x-seat.x*TS,p.y-seat.y*TS)<6)p.state="work";else travel(p,seat.f,function(){return seatPos(s)||idleFor(s);});}
    else if(p.idle===OFF.ver&&p.f===1)p.state="work";else{p.idle=OFF.ver;travel(p,1,function(){return idleFor(s);});}
    return;
  }
  if(p.state==="work"){
    if(!seat){if(!deskFree(s))p.bubble="!";if(p.idle!==OFF.ver)p.state="toWork";return;}
    if(p.f!==seat.f||Math.hypot(p.x-seat.x*TS,p.y-seat.y*TS)>8){p.state="toWork";p.at=undefined;return;}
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
  var h=streetSpot(),p={kind:"client",f:1,x:h.x*TS,y:h.y*TS,path:[],hidden:false,state:"in",walk:0,shirt:pick(["#c9c1b6","#8f8478","#5f7fae","#3e3029","#ae9bd6"]),skin:pick(SKIN),hair:pick(HAIR),tie:pick(["#e48f7e","#7fb2d8","#efc160"]),until:G.clock+rand(40,80)};
  if(goTo(p,sitSpot(viewRooms("meeting"))||roomSpot(viewRooms("meeting"))||roomSpot(viewRooms("boss"))||idleSpot()))OFF.people.push(p);
}
function updatePeople(dt,gm){
  var speed=TS*clamp(gm*24,4,30),step=gm>0?speed*dt/TS:0;if(OFF.door>0)OFF.door-=dt;
  if(OFF.moved){OFF.moved=false;rescue();}
  if(!OFF.peopleSync||OFF.t-OFF.peopleSync>1){syncStaffAgents();OFF.peopleSync=OFF.t;}
  if(gm>0)spawnVisitors();
  var byId={};G.staff.forEach(function(s){byId[s.id]=s;});
  OFF.people.forEach(function(p){
    if(gm>0){
      if(p.kind==="staff"){if(byId[p.sid])staffSchedule(p,byId[p.sid],gm);}
      else if(p.kind==="ceo")ceoSchedule(p);
      else if(p.kind==="client"){p.sit=false;if(p.state==="in"&&!enRoute(p)){p.state="meet";p.bubble="talk";}if(p.state==="meet")sitDown(p);
        if((p.state==="meet"&&G.clock>p.until||G.clock>1100)&&p.state!=="out"){p.state="out";p.bubble=null;goTo(p,streetSpot());}
        if(p.state==="out"&&!enRoute(p))p.dead=true;}
    }
  });
  if(gm>0){
    OFF.people.forEach(function(p){
      if(p.jr||p.core)trip(p,step);if(!p.gh)return;p.gh.l-=step;if(p.gh.l>0)return;
      p.x=p.gh.t.x*TS;p.y=p.gh.t.y*TS;p.at=undefined;p.gh=null;});      // 沒在看的樓層：時間到就到了
    findRoutes();
  }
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
/* 切換樓層：走到一半的人接著走。剛讀檔、剛開始看的時候，上班時間大家直接在自己的座位上 */
function seatAll(){
  var v=curFloor(),t=G.clock,P=OFF.people.filter(function(p){return p.kind==="staff";});
  if(!P.length){
    OFF.people=[];syncStaffAgents();
    if(t>WORK_START+15)OFF.people.forEach(function(p){
      var s=p.kind==="staff"&&findStaff(p.sid);if(!s||!present(s)||offToday(s)||t>=endOf(s,HOURS[G.policy.hours].end))return;var q=seatPos(s)||idleSpot();p.f=q.f||1;p.x=q.x*TS;p.y=q.y*TS;p.hidden=false;p.state="toWork";p.idle=OFF.ver;});
  }else{
    P.forEach(function(p){
      if(p.f===OFF.view&&v!==OFF.view&&(p.to||p.path.length)){      // 離開畫面：剩下的路改成估的
        var g=p.to||p.goal,l=p.path.length?p.path.length/3+1:Math.abs(p.x/TS-g.x)+Math.abs(p.y/TS-g.y)+1;p.gh={n:l,l:l,t:{x:g.x,y:g.y,r:g.r,key:g.key}};p.to=null;p.path=[];
      }
      if(p.f!==v&&p.sit)p.at=undefined;
      if(p.f===v&&v!==OFF.view){p.at=undefined;if(p.gh){var q=p.gh;p.gh=null;p.skip=1-q.l/q.n;if(!goTo(p,q.t)){p.x=q.t.x*TS;p.y=q.t.y*TS;}}}
    });
    OFF.people=P;syncStaffAgents();
  }
  OFF.view=v;OFF.peopleSync=OFF.t;
}

/* ---------- 點選與操作 ---------- */
function cellOf(wx,wy){var x=Math.floor(wx/TS),y=Math.floor(wy/TS);return x<0||y<0||x>=BD.W||y>=BD.H?-1:y*BD.W+x;}
function roomAt(wx,wy){var c=cellOf(wx,wy),F=SP.fl[curFloor()];return c<0||!F||!F.D.id[c]?null:F.key[F.D.id[c]];}
function hitTest(wx,wy){
  var best=null,bd=13,k;
  var v=curFloor();
  OFF.people.forEach(function(p){if(p.hidden||p.core||p.f!==v||(p.kind!=="staff"&&p.kind!=="ceo"))return;var d=Math.hypot(p.x-wx,p.y-wy-6);if(d<bd){bd=d;best=p;}});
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
