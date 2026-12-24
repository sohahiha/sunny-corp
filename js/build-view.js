"use strict";
/* ================= 自由建造原型：畫面與操作 =================
   只給 build.html 用。素材沿用正式遊戲的像素圖，空間規則全部在 build-core.js。
   靜態部分切成一列一列快取，改了哪一列才重畫哪一列；家具和人物每幀依腳底位置排序。 */
var U={B:null,S:null,tool:"box",r:0,build:true,paused:true,hover:null,drag:null,sel:null,pts:{},t:0,floor:[],wall:[],list:[],memo:null,scene:"small"};
var EL=function(i){return document.getElementById(i);};
G={color:"#f0a874",staff:[]};
var fmt=function(v){return (v<0?"−$":"$")+Math.abs(Math.round(v)).toLocaleString("en-US");};

function parts(it,on,role){return PX.furn(it,on,role,Math.floor(U.t*1.5+it.id)%3);}
/* ---------- 地面與牆（畫法在 pixel-build.js） ---------- */
function drawGround(){
  var s=document.createElement("canvas"),M=PX.M;s.width=WORLD_W+M*2;s.height=WORLD_H+M*2;
  var c=s.getContext("2d",{willReadFrequently:true});c.imageSmoothingEnabled=false;c.translate(M,M);var p=PX.painter(c);PX.outdoor(c,p);PX.wildTrees(c,p,U.B.land);U.ground=s;U.floor=[];U.wall=[];
}
function drawStatic(){var K=Array.prototype.map.call(U.S.D.id,function(v){return v?"empty":"";});PX.drawSpace(U,U.B,U.S.D,K,"");}
/* 空間有變：重算、重畫、更新右邊面板 */
function changed(){
  BD.refresh(U.S);U.memo=null;drawStatic();
  U.list=[];U.B.items.forEach(function(it){U.list.push({it:it,x:it.x*32,y:it.y*32});});
  if(U.sel&&(U.sel.k==="item"&&!BD.find(U.B,U.sel.id)||U.sel.k==="room"&&!U.S.D.id[U.sel.c]))U.sel=null;
  panel();
}

/* ---------- 鏡頭 ---------- */
function levels(){return [.5,.75,1,2,3,4].map(function(v){return v/DPR;});}
function bounds(){var a=1e9,b=1e9,c=0,d=0;U.B.land.forEach(function(v,i){if(!v)return;var x=i%BD.W,y=Math.floor(i/BD.W);a=Math.min(a,x);b=Math.min(b,y);c=Math.max(c,x+1);d=Math.max(d,y+1);});return {x:a*32,y:b*32-20,w:(c-a)*32,h:(d-b)*32+60};}
function setCam(x,y,z){
  var R=bounds(),m=160;CAM.z=z;CAM.x=clamp(x,R.x-m,R.x+R.w+m);CAM.y=clamp(y,R.y-m,R.y+R.h+m);
  CAM.x=(VIEW.w/2-Math.round(DPR*(VIEW.w/2-CAM.x*z))/DPR)/z;CAM.y=(VIEW.h/2-Math.round(DPR*(VIEW.h/2-CAM.y*z))/DPR)/z;
}
function fit(R){R=R||bounds();var z=levels().filter(function(v){return R.w*v<=VIEW.w-20&&R.h*v<=VIEW.h-70;}).pop()||levels()[0];setCam(R.x+R.w/2,R.y+R.h/2,z);}
function zoom(d,sx,sy){var L=levels(),i=L.indexOf(CAM.z),z=L[clamp((i<0?2:i)+d,0,L.length-1)];sx=sx==null?VIEW.w/2:sx;sy=sy==null?VIEW.h/2:sy;var w=toWorld(sx,sy);setCam(w.x-(sx-VIEW.w/2)/z,w.y-(sy-VIEW.h/2)/z,z);}
function size(){var r=EL("stage").getBoundingClientRect();DPR=Math.min(2,window.devicePixelRatio||1);VIEW.w=Math.max(10,r.width);VIEW.h=Math.max(10,r.height);cv.width=Math.round(VIEW.w*DPR);cv.height=Math.round(VIEW.h*DPR);}

/* ---------- 現在指著什麼 ---------- */
function cellAt(w){var x=Math.floor(w.x/32),y=Math.floor(w.y/32);return x<0||y<0||x>=BD.W||y>=BD.H?-1:y*BD.W+x;}
function knot(w){return {x:clamp(Math.round(w.x/32),0,BD.W),y:clamp(Math.round(w.y/32),0,BD.H)};}
/* 最近的一段牆；far 是最遠幾格內才算 */
function wallNear(w,far){
  var gx=w.x/32,gy=w.y/32,best=null,bd=far,fx=Math.floor(gx),fy=Math.floor(gy);
  for(var y=fy-1;y<=fy+2;y++)for(var x=fx-1;x<=fx+2;x++)["h","v"].forEach(function(o){
    var e={o:o,x:x,y:y};if(!BD.has(e)||!BD.edge(U.B,e))return;
    var d=o==="h"?Math.hypot(Math.max(x-gx,0,gx-x-1),gy-y):Math.hypot(gx-x,Math.max(y-gy,0,gy-y-1));if(d<bd){bd=d;best=e;}});
  return best;
}
function itemAt(w){
  var c=cellAt(w),i,L=U.B.items;if(c<0)return null;
  for(i=0;i<L.length;i++)if(BD.cells(L[i]).indexOf(c)>=0)return L[i];
  return null;
}
function staffAt(w){var b=null;U.S.staff.forEach(function(p){if(p.st==="home")return;var x=p.x*32,y=p.y*32;if(Math.abs(w.x-x)<12&&w.y>y-24&&w.y<y+10&&(!b||p.y>b.y))b=p;});return b;}
function aimAt(w){
  var p=staffAt(w),it=itemAt(w),c=cellAt(w);
  if(p)return {k:"staff",id:p.id};if(it)return {k:"item",id:it.id};if(c>=0&&U.S.D.id[c])return {k:"room",c:c};return null;
}
/* 試算目前的動作。同一個位置只算一次 */
function preview(){
  var w=U.hover,d=U.drag,t=U.tool,k;if(!U.build||!w||t==="pick"||U.pan)return null;
  var a=knot(w),c=cellAt(w),B=U.B,D=U.S.D,P,e;
  if(t==="wall"||t==="box"){
    if(!d)return {dot:a};
    k=[t,d.x,d.y,a.x,a.y,d.first].join();if(U.memo&&U.memo.k===k)return U.memo;
    var L=t==="box"?BD.box(d.x,d.y,a.x,a.y):BD.path(d.x,d.y,a.x,a.y,d.first);if(!L.length)return {dot:a};
    P=BD.planWall(B,D,L);
  }else if(t==="door"){e=wallNear(w,.8);if(!e)return null;k="door"+e.o+e.x+","+e.y;if(U.memo&&U.memo.k===k)return U.memo;P=BD.planDoor(B,e);}
  else if(t==="off"){
    if(d&&d.on){k=["off",d.x,d.y,a.x,a.y,d.first].join();if(U.memo&&U.memo.k===k)return U.memo;P=BD.planUnwall(B,D,BD.path(d.x,d.y,a.x,a.y,d.first));}
    else{var it=itemAt(w);e=wallNear(w,it?.2:.45);k="off"+(e?e.o+e.x+","+e.y:it?"i"+it.id:"");if(!e&&!it)return null;if(U.memo&&U.memo.k===k)return U.memo;P=e?BD.planUnwall(B,D,[e],1):BD.planRemove(B,it.id);}
  }else{
    var T=BD.ITEMS[t],s=BD.size({t:t,r:U.r%T.turns}),x=Math.round(w.x/32-s[0]/2),y=Math.round(w.y/32-s[1]/2);if(c<0)return null;
    k=[t,x,y,U.r].join();if(U.memo&&U.memo.k===k)return U.memo;P=BD.planItem(B,D,U.S.N,t,x,y,U.r);
  }
  return U.memo={k:k,P:P};
}

/* ---------- 每幀 ---------- */
function look(p){return {shirt:["blue","pink","gold","orange","green"][p.id%5],fit:Math.floor(p.id/2)%3,skin:PX.SKINS[(p.id*5)%6],hair:PX.HAIRS[(p.id*3)%8],style:p.id%6};}
function drawMan(c,p){
  var o=look(p),X=Math.round(p.x*32),Y=Math.round(p.y*32),d=p.dir,sit=p.sit;
  o.dir=d===0?"up":d===2?"down":"side";o.act=p.moving?"walk":sit&&d===0?"type":"idle";o.f=p.moving?Math.floor(p.walk*9)%4:o.act==="type"?Math.floor(U.t*4+p.id*1.7)%4:sit?0:Math.floor(U.t*1.4+p.id*.6)%2;
  if(!sit){c.fillStyle=PX.SHADE;c.fillRect(X-7,Y+7,14,3);c.fillRect(X-5,Y+10,10,1);}
  PX.put(c,PX.person(o),X-12,sit?(d===0?Y-27:Y-25):Y-22,d===3);
  if(!p.seat&&!U.S.off)U.top.push(function(){PX.put(c,PX.bubble("!"),X+6,Y-38);});
  else if(p.st==="rest")U.top.push(function(){PX.put(c,PX.bubble("cof"),X+6,Y-38);});
  if(U.sel&&U.sel.k==="staff"&&U.sel.id===p.id)U.top.push(function(){PX.corners(c,X-15,Y-27,30,40,7,2,PX.PAL.gold[2]);});
}
function drawItem(c,it,on,role){parts(it,on,role).forEach(function(q){PX.put(c,q[0],it.x*32+q[1]-q[0].width/2,it.y*32+q[2]-q[0].height,!!q[3]);});}
function drawAll(){
  var c=cx,z=CAM.z,M=PX.M,S=U.S,x0=CAM.x-VIEW.w/2/z-60,x1=CAM.x+VIEW.w/2/z+60,y0=CAM.y-VIEW.h/2/z-60,y1=CAM.y+VIEW.h/2/z+100,i,A=[];
  c.setTransform(1,0,0,1,0,0);c.imageSmoothingEnabled=false;c.fillStyle=PX.SC.grass[2];c.fillRect(0,0,cv.width,cv.height);
  c.setTransform(DPR*z,0,0,DPR*z,DPR*(VIEW.w/2-CAM.x*z),DPR*(VIEW.h/2-CAM.y*z));
  PX.put(c,U.ground,-M,-M);U.top=[];
  for(i=0;i<BD.H;i++)if(i*32<y1&&i*32+32>y0){if(U.floor[i].s)PX.put(c,U.floor[i].s,0,i*32);}
  if(U.build)grid(c,z);
  for(i=0;i<=BD.H;i++)if(i*32-54<y1&&i*32+22>y0){if(U.wall[i].s)A.push({k:i*32,w:i});}
  U.list.forEach(function(q){
    if(q.x>x1||q.x+64<x0||q.y>y1||q.y+64<y0)return;var s=S.seats[q.it.id],on=s&&s.who&&busy[s.who];
    parts(q.it,on,on&&["eng","des","sal","mkt","sup"][s.who%5]).forEach(function(a){A.push({k:q.y+(a[4]||a[2]),s:a[0],x:q.x+a[1]-a[0].width/2,y:q.y+a[2]-a[0].height,f:!!a[3],sh:a[4]?0:1});});
  });
  S.staff.forEach(function(p){if(p.st!=="home")A.push({k:p.y*32+(p.sit&&p.dir===0?4:10),p:p});});
  A.sort(function(a,b){return a.k-b.k;});
  A.forEach(function(q){
    if(q.p)drawMan(c,q.p);else if(q.w!==undefined)PX.put(c,U.wall[q.w].s,0,q.w*32-54);
    else{if(q.sh){c.fillStyle=PX.SHADE;c.fillRect(q.x+3,q.k-4,q.s.width-2,6);}PX.put(c,q.s,q.x,q.y,q.f);}
  });
  U.top.forEach(function(f){f();});
  marks(c,z);ghost(c,z);U.drawn=A.length;
}
var busy={};
function grid(c,z){
  var B=U.B,W=BD.W,x,y;c.fillStyle="rgba(59,36,23,.28)";var t=1/z;
  for(y=0;y<BD.H;y++)for(x=0;x<W;x++)if(B.land[y*W+x]){c.fillRect(x*32,y*32,32,t);c.fillRect(x*32,y*32,t,32);}
}
function sign(c,x,y,text,col,ink){PX.onScreen(c,x,y,function(){c.font="700 13px "+PX.FONT;var w=2*Math.ceil((c.measureText(text).width+20)/2);PX.box(c,-w/2,-12,w,24,col||PX.PAL.wood[2],PX.PAL.gold[0],PX.PAL.wood[1]);c.fillStyle=ink||PX.EDGE;c.fillText(text,0,0);});}
function mid(r){var a=0,b=0,best=r.first,bd=1e9;r.cells.forEach(function(i){a+=i%BD.W;b+=Math.floor(i/BD.W);});a/=r.n;b/=r.n;r.cells.forEach(function(i){var d=Math.hypot(i%BD.W-a,Math.floor(i/BD.W)-b);if(d<bd){bd=d;best=i;}});return {x:(best%BD.W+.5)*32,y:(Math.floor(best/BD.W)+.5)*32};}
/* 名牌掛在房間最上面那一排的背牆上 */
function head(r){var y=Math.floor(r.first/BD.W),a=r.first%BD.W,b=a;while(r.cells.indexOf(y*BD.W+b+1)>=0)b++;return {x:(a+b+1)*16,y:y*32-4};}
function roomName(r){return r.n+" 格"+(r.seats?"・"+r.seats+" 桌":"");}
/* 房間名牌、警告、選取框 */
function marks(c,z){
  var S=U.S,D=S.D,W=BD.W,R=PX.PAL.red;
  if(U.sel&&U.sel.k==="room"){var id=D.id[U.sel.c];c.fillStyle="rgba(240,184,64,.3)";D.rooms[id-1].cells.forEach(function(i){c.fillRect(i%W*32,Math.floor(i/W)*32,32,32);});}
  if(U.sel&&U.sel.k==="item"){var it=BD.find(U.B,U.sel.id),s=BD.size(it);PX.corners(c,it.x*32-1,it.y*32-1,s[0]*32+2,s[1]*32+2,9,3,PX.PAL.gold[2]);}
  D.rooms.forEach(function(r){var m=mid(r);if(!r.open)sign(c,m.x,m.y,r.doors.length?"！走不進來":"！沒有門",R[0],R[1]);else if(U.build&&z>=.75&&r.n>2){m=head(r);sign(c,m.x,m.y,roomName(r));}});
  S.lost.forEach(function(k){var it=BD.find(U.B,k),s=BD.size(it),r=D.id[it.y*W+it.x];if(r&&D.rooms[r-1].open)PX.put(c,PX.bubble("!"),it.x*32+s[0]*16-10,it.y*32-12);});
  if(U.build){c.fillStyle="rgba(217,79,69,.75)";D.loose.forEach(function(e){if(e.o==="h")c.fillRect(e.x*32,e.y*32-13,32,3);else c.fillRect(e.x*32-2,e.y*32-6,3,32);});}
}
function edgeBar(c,e,col){PX.edgeBar(c,e,col);}
/* 還沒放下去的東西：綠色可以蓋，紅色不行 */
function ghost(c,z){
  var v=preview();if(!v)return;
  if(v.dot){c.fillStyle=PX.PAL.gold[2];c.fillRect(v.dot.x*32-5,v.dot.y*32-5,10,10);c.fillStyle=PX.EDGE;c.fillRect(v.dot.x*32-2,v.dot.y*32-2,4,4);return;}
  var P=v.P,W=BD.W,col=P.ok?"rgba(47,140,98,.62)":"rgba(217,79,69,.62)",txt,x=U.hover.x,y=U.hover.y,off=U.tool==="off";
  if(P.rooms.length){c.fillStyle="rgba(79,178,134,.32)";P.rooms.forEach(function(r){r.cells.forEach(function(i){c.fillRect(i%W*32,Math.floor(i/W)*32,32,32);});});}
  P.edges.forEach(function(q){edgeBar(c,q[0],off?"rgba(217,79,69,.62)":col);});P.bad.forEach(function(e){edgeBar(c,e,"rgba(217,79,69,.75)");});
  P.add.forEach(function(it){BD.cells(it).forEach(function(i){c.fillStyle=col;c.fillRect(i%W*32+1,Math.floor(i/W)*32+1,30,30);});c.globalAlpha=.8;drawItem(c,it);c.globalAlpha=1;});
  P.del.forEach(function(id){var it=BD.find(U.B,id);if(it)BD.cells(it).forEach(function(i){c.fillStyle="rgba(217,79,69,.5)";c.fillRect(i%W*32,Math.floor(i/W)*32,32,32);});});
  if(!P.ok)txt=P.why;
  else if(off)txt="拆除，退 "+fmt(-P.cost);
  else txt=(P.edges.length&&P.edges[0][1]===BD.WALL?P.edges.length+" 段牆 ":"")+fmt(P.cost)+(P.rooms.length?"・圍出 "+P.rooms.map(function(r){return r.n;}).join("、")+" 格":"");
  sign(c,x,y-34/z,txt,P.ok?PX.PAL.green[2]:PX.PAL.red[0],P.ok?PX.PAL.green[4]:PX.PAL.red[1]);
}
var last=0;
function loop(ts){
  var dt=Math.min(.05,(ts-last)/1000||0);last=ts;U.t+=dt;
  if(!U.paused){BD.tick(U.S,dt);busy={};U.S.staff.forEach(function(p){if(p.sit)busy[p.id]=1;});if(U.sel&&U.sel.k==="staff"&&(U.pt=(U.pt||0)+dt)>.5){U.pt=0;panel();}}
  drawAll();requestAnimationFrame(loop);
}

/* ---------- 操作 ---------- */
function notice(t,good){var e=EL("toast");e.textContent=t;e.className="show"+(good?" good":"");clearTimeout(U.tt);U.tt=setTimeout(function(){e.className=good?"good":"";},2200);}
function commit(){
  var v=preview();U.drag=null;if(!v||!v.P)return;
  if(!v.P.ok){notice(v.P.why);return;}
  BD.commit(U.B,v.P);changed();
  var r=v.P.rooms.length&&U.S.D.rooms.filter(function(q){return !q.doors.length;}).length;if(r)notice("圍好了，記得裝一扇門",1);
}
function step(a,b){var e=BD.back(U.B,a,b);if(e)notice(e);else changed();}
function setTool(t){U.tool=t;U.drag=null;U.memo=null;if(BD.ITEMS[t]&&BD.ITEMS[t].turns===1)U.r=0;tools();}
var TIP={pick:"拖曳移動畫面，點房間、桌子或員工看資料。",box:"按住拖出一個方框，放開就圍好四面牆。",wall:"從一個格點拖到另一個格點拉出牆，轉彎會變成 L 型。",door:"點一面牆裝門，每間房間至少要有一扇。",off:"點牆、門或家具拆掉，退三成；按住拖曳可以一次拆一排牆。"};
function tools(){
  var h="",B=U.B;
  function b(t,n,s){h+='<button data-tool="'+t+'" class="'+(U.tool===t?"on":"")+'" aria-pressed="'+(U.tool===t)+'">'+n+'<small>'+s+'</small></button>';}
  b("pick","選取","看資料");h+="<i></i>";b("box","圍房間","每格 $"+BD.COST.wall);b("wall","拉牆","每格 $"+BD.COST.wall);b("door","裝門","$"+BD.COST.door);h+="<i></i>";
  Object.keys(BD.ITEMS).filter(function(k){return !BD.ITEMS[k].fix;}).forEach(function(k){b(k,BD.ITEMS[k].name,"$"+BD.ITEMS[k].cost);});h+="<i></i>";b("off","拆除","退三成");
  h+='<button data-tool data-do="turn"'+(BD.ITEMS[U.tool]&&BD.ITEMS[U.tool].turns>1?"":" disabled")+'>轉向<small>R 鍵</small></button>';
  h+='<button data-tool data-do="undo"'+(B.undo.length?"":" disabled")+'>復原<small>'+B.undo.length+' 步</small></button><button data-tool data-do="redo"'+(B.redo.length?"":" disabled")+'>重做<small>'+B.redo.length+' 步</small></button>';
  var el=EL("bar"),x=el.scrollLeft;el.innerHTML=h;el.scrollLeft=x;
  document.body.classList.toggle("play",!U.build);EL("bar").hidden=!U.build;
  EL("tip").textContent=!U.build?TIP.pick:TIP[U.tool]||"點一下放下去"+(BD.ITEMS[U.tool].turns>1?"，按 R 或「轉向」換方向。":"。");
  EL("bMode").textContent=U.build?"完成建造":"進入建造";EL("bTime").textContent=U.paused?"▶ 播放":"❚❚ 暫停";
}
function panel(){
  var S=U.S,D=S.D,B=U.B,h="",n=Object.keys(S.seats).length,W=[],no=S.staff.filter(function(p){return !p.seat;}).length;
  EL("bMoney").textContent=fmt(B.money);EL("bSeat").textContent=S.staff.length-no+"/"+n;EL("bStaff").textContent=S.staff.length;tools();
  D.rooms.forEach(function(r){if(!r.doors.length)W.push(r.n+" 格的房間沒有門，員工進不去");else if(!r.open)W.push(r.n+" 格的房間有門，但是走不到");});
  var cut=S.lost.filter(function(k){var it=BD.find(B,k),r=D.id[it.y*BD.W+it.x];return r&&D.rooms[r-1].open;}).length;
  if(cut)W.push(cut+" 張桌子走不到，不算座位");if(D.loose.length)W.push(D.loose.length+" 段牆還沒圍成房間（紅線）");if(no)W.push(no+" 位員工沒有座位");
  var s=U.sel;
  if(s){
    h+="<section><h2>";
    if(s.k==="room"){var r=D.rooms[D.id[s.c]-1];h+=r.n+" 格的房間</h2><p>門 "+r.doors.length+" 扇・桌子 "+r.seats+" 張・家具 "+r.items.length+" 件</p><p>坐得到的座位 "+r.items.filter(function(k){return S.seats[k];}).length+" 個</p>"+(U.build?'<div class="row"><button class="red" data-do="raze">整間拆掉，退 '+fmt(-BD.planRaze(B,D,r.id).cost)+'</button></div>':"");}
    if(s.k==="item"){var it=BD.find(B,s.id),q=S.seats[s.id];h+=BD.ITEMS[it.t].name+"</h2><p>"+(BD.ITEMS[it.t].seat?(q?(q.who?"坐在這裡的是員工 "+q.who+" 號":"空位"):"員工走不到這張桌子"):"佔 "+BD.cells(it).length+" 格")+"</p>";}
    if(s.k==="staff"){var p=S.staff.filter(function(a){return a.id===s.id;})[0];h+="員工 "+s.id+" 號</h2><p>"+(p?{toSeat:"正在走去座位",work:"坐著工作",toRest:"起來走走",rest:"休息中",out:"下班離開",home:"下班了",idle:p.seat?"準備回座位":"沒有座位"}[p.st]:"")+"</p>";}
    h+="</section>";
  }
  h+="<section><h2>提醒</h2>"+(W.length?W.map(function(t){return '<p class="warn">'+t+"</p>";}).join(""):'<p class="ok">沒有問題，每間房間都走得到。</p>')+"</section>";
  h+="<section><h2>房間 "+D.rooms.length+" 間</h2>"+D.rooms.map(function(r){return '<button class="room" data-room="'+r.first+'">'+r.n+" 格<span>"+(r.open?r.seats+" 桌・"+r.doors.length+" 門":"進不去")+"</span></button>";}).join("")+"</section>";
  h+='<section><h2>測試工具</h2><p>正式遊戲不會有這一塊。</p><div class="row"><button data-do="hire">員工 ＋1</button><button data-do="fire"'+(S.staff.length?"":" disabled")+'>員工 −1</button><button data-do="off">'+(S.off?"叫大家上班":"叫大家下班")+'</button></div><p>換場景會重新開始：</p><div class="row"><button data-do="small">小工作室</button><button data-do="big">大片空地</button><button data-do="full">滿員 192 座</button></div></section>';
  var el=EL("side"),y=el.scrollTop;el.innerHTML=h;el.scrollTop=y;
}
function start(k){
  U.scene=k;U.B=k==="full"?BD.full():BD.studio(k==="big");U.S=BD.world(U.B);U.S.msg=function(){notice("有員工被圍住，已移到最近走得到的地方",1);};U.sel=null;
  BD.refresh(U.S);var n=k==="full"?Object.keys(U.S.seats).length:3;for(var i=0;i<n;i++)U.S.staff.push({id:U.S.sid++,x:8+U.S.rnd()*30,y:BD.STREET+.5,path:[],st:"idle",t:U.S.rnd()*2,seat:0,old:0,sit:0,dir:0,walk:0});
  if(k!=="full")U.S.staff.forEach(function(p){p.x=20+U.S.rnd()*6;});
  drawGround();changed();for(i=0;i<(k==="full"?900:240);i++)BD.tick(U.S,.05);busy={};U.S.staff.forEach(function(p){if(p.sit)busy[p.id]=1;});fit();
}
document.addEventListener("click",function(e){
  var b=e.target.closest("button");if(!b)return;var d=b.dataset.do;
  if(b.dataset.tool)setTool(b.dataset.tool);
  if(b.dataset.room){U.sel={k:"room",c:+b.dataset.room};panel();}
  if(d==="turn")U.r=(U.r+1)%4;if(d==="undo")step("undo","redo");if(d==="redo")step("redo","undo");
  if(d==="hire"){BD.hire(U.S);panel();}if(d==="fire"){BD.fire(U.S);panel();}
  if(d==="off"){U.S.off=!U.S.off;if(U.paused){U.paused=false;}panel();}
  if(d==="small"||d==="big"||d==="full")start(d);
  if(d==="raze"&&U.sel){var P=BD.planRaze(U.B,U.S.D,U.S.D.id[U.sel.c]);if(P.ok){BD.commit(U.B,P);changed();}}
  if(b.id==="bMode"){U.build=!U.build;U.paused=U.build;U.drag=null;tools();panel();}
  if(b.id==="bTime"){U.paused=!U.paused;tools();}
  if(b.id==="zIn")zoom(1);if(b.id==="zOut")zoom(-1);if(b.id==="zFit")fit();
});
document.addEventListener("keydown",function(e){
  var k=e.key.toLowerCase();
  if((e.ctrlKey||e.metaKey)&&k==="z"){e.preventDefault();step(e.shiftKey?"redo":"undo",e.shiftKey?"undo":"redo");}
  else if((e.ctrlKey||e.metaKey)&&k==="y"){e.preventDefault();step("redo","undo");}
  else if(k==="r"&&U.build)U.r=(U.r+1)%4;
  else if(k==="escape"){if(U.drag)U.drag=null;else setTool("pick");}
});
function bind(){
  function at(e){var r=cv.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top};}
  function n(){return Object.keys(U.pts).length;}
  cv.addEventListener("contextmenu",function(e){e.preventDefault();});
  cv.addEventListener("pointerdown",function(e){
    try{cv.setPointerCapture(e.pointerId);}catch(x){}
    var s=at(e);U.pts[e.pointerId]=s;
    if(n()===2){U.drag=null;U.pan="pinch";var q=Object.keys(U.pts).map(function(i){return U.pts[i];});U.pin=Math.hypot(q[0].x-q[1].x,q[0].y-q[1].y);U.mid={x:(q[0].x+q[1].x)/2,y:(q[0].y+q[1].y)/2};return;}
    if(n()>2)return;
    U.down={x:s.x,y:s.y,move:0};U.hover=toWorld(s.x,s.y);U.pan=null;
    if(!U.build||U.tool==="pick"||e.button)U.pan="pan";
    else if(U.tool==="wall"||U.tool==="box"||U.tool==="off"){var a=knot(U.hover);U.drag={x:a.x,y:a.y,first:null,on:U.tool!=="off"};}
  });
  cv.addEventListener("pointermove",function(e){
    var s=at(e),o=U.pts[e.pointerId];
    if(!o){if(e.pointerType==="mouse")U.hover=toWorld(s.x,s.y);return;}
    U.pts[e.pointerId]=s;
    if(U.pan==="pinch"){
      if(n()<2)return;var q=Object.keys(U.pts).map(function(i){return U.pts[i];}),d=Math.hypot(q[0].x-q[1].x,q[0].y-q[1].y),m={x:(q[0].x+q[1].x)/2,y:(q[0].y+q[1].y)/2};
      setCam(CAM.x-(m.x-U.mid.x)/CAM.z,CAM.y-(m.y-U.mid.y)/CAM.z,CAM.z);U.mid=m;
      if(d/U.pin>1.35){zoom(1,m.x,m.y);U.pin=d;}else if(d/U.pin<.74){zoom(-1,m.x,m.y);U.pin=d;}return;
    }
    if(U.down)U.down.move+=Math.abs(s.x-o.x)+Math.abs(s.y-o.y);
    if(U.pan==="pan"){setCam(CAM.x-(s.x-o.x)/CAM.z,CAM.y-(s.y-o.y)/CAM.z,CAM.z);return;}
    U.hover=toWorld(s.x,s.y);
    if(U.drag){var a=knot(U.hover),dx=Math.abs(U.hover.x/32-U.drag.x),dy=Math.abs(U.hover.y/32-U.drag.y);if(!U.drag.first&&Math.max(dx,dy)>.5)U.drag.first=dx>=dy?"h":"v";if(a.x===U.drag.x&&a.y===U.drag.y)U.drag.first=null;if(U.tool==="off"&&Math.max(dx,dy)>.8)U.drag.on=true;}
  });
  function up(e){
    if(!U.pts[e.pointerId])return;delete U.pts[e.pointerId];
    if(U.pan==="pinch"){if(!n())U.pan=null;U.hover=null;return;}
    var tap=U.down&&U.down.move<8,p=U.pan;U.pan=null;
    if(e.type==="pointercancel"){U.drag=null;return;}
    if(p==="pan"){if(tap){if(e.button===2){setTool("pick");return;}U.sel=aimAt(U.hover);panel();}}else commit();
    if(e.pointerType!=="mouse")U.hover=null;
  }
  cv.addEventListener("pointerup",up);cv.addEventListener("pointercancel",up);
  cv.addEventListener("pointerleave",function(){if(!n())U.hover=null;});
  cv.addEventListener("wheel",function(e){e.preventDefault();U.wh=(U.wh||0)+e.deltaY;if(Math.abs(U.wh)>=60){var s=at(e);zoom(U.wh<0?1:-1,s.x,s.y);U.wh=0;}},{passive:false});
  window.addEventListener("resize",function(){size();setCam(CAM.x,CAM.y,CAM.z);});
}
cv=EL("game");cx=cv.getContext("2d");size();bind();start("small");requestAnimationFrame(loop);
