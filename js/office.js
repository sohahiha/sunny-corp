"use strict";
/* ================= 辦公室地圖 =================
   靜態層（地板、牆、家具）預繪到離屏 canvas；小人、螢幕、施工每幀畫。
   小人用格子 BFS 找路。 */
var WORLD_W=MAP_W*TS,WORLD_H=MAP_H*TS;
var FONT="Huninn,'Noto Sans TC',sans-serif";
var OUT="rgba(122,92,66,.5)";
var cv,cx,DPR=1,CAM={x:WORLD_W/2,y:WORLD_H/2,z:1},VIEW={w:800,h:600};
var OFF={people:[],staticKey:"",staticCv:null,sel:null,selP:null,t:0,grid:null,pathCache:{}};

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

/* 目前畫面上看的是哪一層樓；員工只在自己的樓層出現 */
function curFloor(){return typeof UI!=="undefined"&&UI.floor||1;}
function onView(s){return !away(s)&&(s.seat?floorOf(s.seat.k)===curFloor():curFloor()===1);}
function viewRooms(type){return roomsOf(type).filter(function(k){return floorOf(k)===curFloor();});}

/* ---------- SVG 圖示畫到 canvas ---------- */
var ICON_CACHE={};
function iconParts(k){
  if(ICON_CACHE[k])return ICON_CACHE[k];
  var src=ICONS[k]||ICONS.office,parts=[],m,re=/<(path|circle|rect)([^>]*)\/>/g;
  while((m=re.exec(src))){
    var at={},r2=/([\w-]+)="([^"]*)"/g,a;while((a=r2.exec(m[2])))at[a[1]]=a[2];
    var p=new Path2D();
    if(m[1]==="path")p=new Path2D(at.d);
    else if(m[1]==="circle")p.arc(+at.cx,+at.cy,+at.r,0,Math.PI*2);
    else{var x=+at.x,y=+at.y,w=+at.width,h=+at.height,r=+(at.rx||0);if(p.roundRect)p.roundRect(x,y,w,h,r);else p.rect(x,y,w,h);}
    parts.push(p);
  }
  return ICON_CACHE[k]=parts;
}
function drawIcon(c,k,x,y,size,color,lw){
  c.save();c.translate(x-size/2,y-size/2);c.scale(size/24,size/24);
  c.strokeStyle=color;c.lineWidth=lw||2;c.lineCap="round";c.lineJoin="round";
  iconParts(k).forEach(function(p){c.stroke(p);});
  c.restore();
}
function rr(c,x,y,w,h,r){c.beginPath();if(c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h);}
function pr(k){var P=PLOTS[k];return {x:P.x*TS,y:P.y*TS,w:P.w*TS,h:P.h*TS};}

/* ---------- 可走格子 ---------- */
function doorTiles(k){var out=[];PLOTS[k].doors.forEach(function(d){out.push([d[0],d[1]],[d[0]+1,d[1]]);});return out;}
function walkableRoom(k){var r=G.rooms[k];return r&&!r.build&&(r.lv>0||r.type==="boss");}
function buildGrid(){
  var g=new Uint8Array(MAP_W*MAP_H);
  function fill(x,y,w,h){for(var j=y;j<y+h;j++)for(var i=x;i<x+w;i++)if(i>=0&&j>=0&&i<MAP_W&&j<MAP_H)g[j*MAP_W+i]=1;}
  CORRIDORS.forEach(function(c){fill(c[0],c[1],c[2],c[3]);});
  fill(LOBBY.x+1,LOBBY.y+1,LOBBY.w-2,LOBBY.h-2);
  fill(22,25,2,1);fill(22,29,2,2);fill(0,31,MAP_W,1);
  floorKeys(curFloor()).forEach(function(k){
    if(!walkableRoom(k))return;var P=PLOTS[k];
    fill(P.x+1,P.y+1,P.w-2,P.h-2);
    doorTiles(k).forEach(function(d){fill(d[0],d[1],1,1);});
  });
  OFF.grid=g;OFF.pathCache={};
}
function walk(x,y){return x>=0&&y>=0&&x<MAP_W&&y<MAP_H&&OFF.grid[y*MAP_W+x]===1;}
function findPath(sx,sy,tx,ty){
  sx=Math.floor(sx);sy=Math.floor(sy);tx=Math.floor(tx);ty=Math.floor(ty);
  if(!walk(tx,ty))return null;
  if(!walk(sx,sy)){var best=null,bd=99;for(var dy=-2;dy<=2;dy++)for(var dx=-2;dx<=2;dx++)if(walk(sx+dx,sy+dy)&&Math.abs(dx)+Math.abs(dy)<bd){bd=Math.abs(dx)+Math.abs(dy);best=[sx+dx,sy+dy];}if(!best)return null;sx=best[0];sy=best[1];}
  var key=sx+","+sy+">"+tx+","+ty;if(OFF.pathCache[key])return OFF.pathCache[key].slice();
  var prev=new Int32Array(MAP_W*MAP_H).fill(-1),q=[sy*MAP_W+sx],h=0,goal=ty*MAP_W+tx;prev[q[0]]=q[0];
  while(h<q.length){
    var cur=q[h++];if(cur===goal)break;
    var x=cur%MAP_W,y=(cur-x)/MAP_W;
    [[1,0],[-1,0],[0,1],[0,-1]].forEach(function(d){var nx=x+d[0],ny=y+d[1];if(walk(nx,ny)){var ni=ny*MAP_W+nx;if(prev[ni]<0){prev[ni]=cur;q.push(ni);}}});
  }
  if(prev[goal]<0)return null;
  var path=[],c=goal;while(c!==prev[c]){path.push([c%MAP_W+.5,Math.floor(c/MAP_W)+.5]);c=prev[c];}
  path.reverse();
  // 去掉同一直線上的中間點，走起來比較順
  var out=[];path.forEach(function(p,i){if(i>0&&i<path.length-1){var a=path[i-1],b=path[i+1];if((a[0]===p[0]&&p[0]===b[0])||(a[1]===p[1]&&p[1]===b[1]))return;}out.push(p);});
  if(Object.keys(OFF.pathCache).length>600)OFF.pathCache={};
  OFF.pathCache[key]=out;
  return out.slice();
}

/* ---------- 靜態層 ---------- */
function staticKey(){
  return G.stage+"|"+G.color+"|"+G.name+"|"+floorKeys(curFloor()).map(function(k){var r=G.rooms[k];return r?r.type+r.lv+(r.build?"b"+r.build.to:""):"-";}).join(",");
}
var SCALE_S=1.5;
function buildStatic(){
  OFF.staticKey=staticKey();buildGrid();
  if(!OFF.staticCv)OFF.staticCv=document.createElement("canvas");
  var s=OFF.staticCv;s.width=Math.round(WORLD_W*SCALE_S);s.height=Math.round(WORLD_H*SCALE_S);
  var c=s.getContext("2d");c.setTransform(SCALE_S,0,0,SCALE_S,0,0);
  var saved=_seed;srand(4242);
  drawOutside(c);drawBuilding(c);
  floorKeys(curFloor()).forEach(function(k){drawRoom(c,k);});
  drawLobby(c);
  _seed=saved;
}
function drawOutside(c){
  c.fillStyle="#d6e6c3";c.fillRect(0,0,WORLD_W,WORLD_H);
  // 草地紋理
  c.fillStyle="rgba(150,190,120,.18)";
  for(var i=0;i<260;i++){var x=rnd()*WORLD_W,y=rnd()*WORLD_H;c.fillRect(x,y,2,5);}
  // 人行道與馬路
  c.fillStyle="#e9dfcf";c.fillRect(0,31*TS,WORLD_W,TS);
  c.strokeStyle="rgba(170,150,125,.35)";c.lineWidth=1;
  for(var x=0;x<WORLD_W;x+=TS){c.beginPath();c.moveTo(x,31*TS);c.lineTo(x,32*TS);c.stroke();}
  c.fillStyle="#b9b2a7";c.fillRect(0,32*TS,WORLD_W,2*TS);
  c.strokeStyle="#f7efdf";c.lineWidth=3;c.setLineDash([22,18]);c.beginPath();c.moveTo(0,33*TS);c.lineTo(WORLD_W,33*TS);c.stroke();c.setLineDash([]);
  // 斑馬線
  c.fillStyle="rgba(255,253,248,.8)";for(var z=0;z<5;z++)c.fillRect(21*TS+z*TS*.8,32*TS+4,TS*.45,2*TS-8);
  // 行道樹
  for(var t=1;t<MAP_W;t+=4){if(t>=19&&t<=26)continue;tree(c,(t+.5)*TS,31.15*TS,13);}
  // 建築四周的樹
  [[0.5,4],[0.5,10],[0.5,17],[0.5,24],[45.4,4],[45.4,11],[45.4,18],[45.4,26]].forEach(function(p){tree(c,p[0]*TS,p[1]*TS,15);});
}
function tree(c,x,y,r){
  c.fillStyle="rgba(100,80,60,.16)";c.beginPath();c.ellipse(x+3,y+r*.7,r*.9,r*.4,0,0,7);c.fill();
  c.fillStyle="#9fc98a";c.strokeStyle="#7fae6c";c.lineWidth=1.5;c.beginPath();c.arc(x,y,r,0,7);c.fill();c.stroke();
  c.fillStyle="#b6d8a0";c.beginPath();c.arc(x-r*.3,y-r*.3,r*.5,0,7);c.fill();
}
function drawBuilding(c){
  var x=1*TS,y=1*TS,w=44*TS,h=30*TS;
  c.fillStyle="rgba(110,85,60,.18)";rr(c,x+6,y+8,w,h,14);c.fill();
  c.fillStyle="#efe3cc";rr(c,x,y,w,h,12);c.fill();
  // 木地板紋
  c.strokeStyle="rgba(190,160,120,.16)";c.lineWidth=1;
  for(var j=y+12;j<y+h;j+=12){c.beginPath();c.moveTo(x,j);c.lineTo(x+w,j);c.stroke();}
  for(var j2=y,row=0;j2<y+h;j2+=12,row++){for(var i=x+(row%3)*30;i<x+w;i+=90){c.beginPath();c.moveTo(i,j2);c.lineTo(i,j2+12);c.stroke();}}
  // 外牆與窗
  c.strokeStyle="#b29a80";c.lineWidth=8;rr(c,x,y,w,h,12);c.stroke();
  c.strokeStyle="#cfe6f2";c.lineWidth=4;
  for(var wx=x+40;wx<x+w-40;wx+=70){c.beginPath();c.moveTo(wx,y);c.lineTo(wx+42,y);c.stroke();}
  for(var wy=y+40;wy<y+h-40;wy+=70){c.beginPath();c.moveTo(x,wy);c.lineTo(x,wy+42);c.stroke();c.beginPath();c.moveTo(x+w,wy);c.lineTo(x+w,wy+42);c.stroke();}
  // 大門
  c.fillStyle="#cfe6f2";c.fillRect(22*TS,30*TS-4,2*TS,8);
  // 走廊盆栽
  [[2.6,13.6],[43.4,13.6],[2.6,23.6],[43.4,23.6],[21.2,13.7],[24.8,23.7]].forEach(function(p){plant(c,p[0]*TS,p[1]*TS,9);});
}
function plant(c,x,y,r){
  c.fillStyle="#d9a47a";c.strokeStyle=OUT;c.lineWidth=1;rr(c,x-r*.55,y,r*1.1,r*.9,3);c.fill();c.stroke();
  c.fillStyle="#8fc47a";c.beginPath();c.arc(x,y-r*.3,r*.8,0,7);c.arc(x-r*.5,y-r*.05,r*.55,0,7);c.arc(x+r*.5,y-r*.05,r*.55,0,7);c.fill();
}
function wallRect(c,R,doors,col){
  // 畫牆並在門的位置留缺口
  var t=6;c.strokeStyle=col;c.lineWidth=t;c.lineCap="round";
  var segs=[["h",R.x,R.y,R.w],["h",R.x,R.y+R.h,R.w],["v",R.x,R.y,R.h],["v",R.x+R.w,R.y,R.h]];
  segs.forEach(function(s){
    var gaps=[];doors.forEach(function(d){
      var dx=d[0]*TS,dy=d[1]*TS;
      if(s[0]==="h"&&(Math.abs(dy-s[2])<=TS*.5||Math.abs(dy+TS-s[2])<=TS*.5))gaps.push([dx,dx+TS]);
      if(s[0]==="v"&&(Math.abs(dx-s[1])<=TS*.5||Math.abs(dx+TS-s[1])<=TS*.5))gaps.push([dy,dy+TS]);
    });
    gaps.sort(function(a,b){return a[0]-b[0];});
    var from=s[0]==="h"?s[1]:s[2],to=from+s[3];
    gaps.forEach(function(g){if(g[0]>from){line(from,g[0]);}from=Math.max(from,g[1]);});
    if(from<to)line(from,to);
    function line(a,b){c.beginPath();if(s[0]==="h"){c.moveTo(a,s[2]);c.lineTo(b,s[2]);}else{c.moveTo(s[1],a);c.lineTo(s[1],b);}c.stroke();}
  });
  c.lineCap="butt";
}
function roomInner(k){var P=PLOTS[k];return {x:(P.x+.5)*TS,y:(P.y+.5)*TS,w:(P.w-1)*TS,h:(P.h-1)*TS};}
function drawRoom(c,k){
  var P=PLOTS[k],r=G.rooms[k],R=roomInner(k);
  var doors=PLOTS[k].doors.map(function(d){return [d[0],d[1]];}).concat(PLOTS[k].doors.map(function(d){return [d[0]+1,d[1]];}));
  if(P.stage>G.stage){
    c.fillStyle="#e2dbd0";c.fillRect(R.x,R.y,R.w,R.h);
    c.save();c.beginPath();c.rect(R.x,R.y,R.w,R.h);c.clip();c.strokeStyle="rgba(160,145,125,.25)";c.lineWidth=6;
    for(var i=-R.h;i<R.w;i+=22){c.beginPath();c.moveTo(R.x+i,R.y+R.h);c.lineTo(R.x+i+R.h,R.y);c.stroke();}c.restore();
    wallRect(c,R,[],"#c4b6a3");
    drawIcon(c,"lock",R.x+R.w/2,R.y+R.h/2-10,22,"#9c8d7a",2);
    c.fillStyle="#8a7d6c";c.font="500 12px "+FONT;c.textAlign="center";c.textBaseline="middle";
    c.fillText("未租用",R.x+R.w/2,R.y+R.h/2+12);c.fillText(STAGES[P.stage].name+"可用",R.x+R.w/2,R.y+R.h/2+28);
    return;
  }
  if(!r){
    c.fillStyle="#f6efe2";c.fillRect(R.x,R.y,R.w,R.h);
    c.strokeStyle="#cdb99d";c.lineWidth=2;c.setLineDash([7,6]);c.strokeRect(R.x+8,R.y+8,R.w-16,R.h-16);c.setLineDash([]);
    wallRect(c,R,doors,"#b8a48a");
    c.fillStyle="#fffdf8";c.strokeStyle="#cdb99d";c.lineWidth=2;c.beginPath();c.arc(R.x+R.w/2,R.y+R.h/2-6,15,0,7);c.fill();c.stroke();
    c.strokeStyle="#a88f6e";c.lineWidth=2.5;c.beginPath();c.moveTo(R.x+R.w/2-6,R.y+R.h/2-6);c.lineTo(R.x+R.w/2+6,R.y+R.h/2-6);c.moveTo(R.x+R.w/2,R.y+R.h/2-12);c.lineTo(R.x+R.w/2,R.y+R.h/2);c.stroke();
    c.fillStyle="#8a7258";c.font="500 12px "+FONT;c.textAlign="center";c.textBaseline="middle";c.fillText(isBigPlot(k)?"空房間（大）":"空房間（小）",R.x+R.w/2,R.y+R.h/2+22);
    return;
  }
  var T=ROOMS[r.type],tone=T.tone;
  c.fillStyle=mixHex(tone,"#fffaf1",.45);c.fillRect(R.x,R.y,R.w,R.h);
  // 地毯紋
  c.strokeStyle=rgbaHex(shadeHex(tone,-.1),.18);c.lineWidth=1;
  for(var y=R.y+16;y<R.y+R.h;y+=16){c.beginPath();c.moveTo(R.x,y);c.lineTo(R.x+R.w,y);c.stroke();}
  var lv=r.build&&r.lv===0?1:r.lv;
  FURN[r.type]&&FURN[r.type](c,k,R,lv,tone);
  if(T.office)drawDesks(c,k,lv,tone);
  wallRect(c,R,doors,shadeHex(tone,-.28));
  // 門墊
  doors.forEach(function(d,i){if(i%2)return;c.fillStyle=rgbaHex(shadeHex(tone,-.2),.35);rr(c,d[0]*TS+4,d[1]*TS+8,TS*2-8,TS-16,4);c.fill();});
}
function desk(c,x,y,w,h,col){c.fillStyle=col;c.strokeStyle=OUT;c.lineWidth=1.2;rr(c,x-w/2,y-h/2,w,h,4);c.fill();c.stroke();}
function chair(c,x,y,col){c.fillStyle=col;c.strokeStyle=OUT;c.lineWidth=1;c.beginPath();c.arc(x,y,7,0,7);c.fill();c.stroke();}
function drawDesks(c,k,lv,tone){
  var slots=seatSlots(k),n=seatCount(k,lv),dc=mixHex(tone,"#fffdf8",.25);
  slots.forEach(function(s,i){
    var x=s.x*TS,dy=s.dy*TS,cy=s.y*TS;
    if(i>=n){c.strokeStyle=rgbaHex(shadeHex(tone,-.2),.35);c.setLineDash([4,4]);c.lineWidth=1.2;rr(c,x-TS*.78,dy-TS*.36,TS*1.56,TS*.72,4);c.stroke();c.setLineDash([]);return;}
    desk(c,x,dy,TS*1.56,TS*.72,dc);
    c.fillStyle="#fffdf8";c.fillRect(x+TS*.35,dy-4,8,7);    // 杯子／文件
    chair(c,x,cy,shadeHex(tone,-.18));
  });
}
var FURN={
  meeting:function(c,k,R,lv,tone){
    var cx2=R.x+R.w/2,cy2=R.y+R.h/2,tw=Math.min(R.w-60,90+lv*40),th=Math.min(R.h-46,36+lv*6);
    var seats=4+lv*2;
    for(var i=0;i<seats;i++){var top=i%2===0,col=Math.floor(i/2),cols=seats/2,x=cx2-tw/2+tw*(col+.5)/cols;chair(c,x,top?cy2-th/2-9:cy2+th/2+9,shadeHex(tone,-.15));}
    c.fillStyle="#d8b88f";c.strokeStyle=OUT;c.lineWidth=1.4;rr(c,cx2-tw/2,cy2-th/2,tw,th,th/2);c.fill();c.stroke();
    c.fillStyle="#fffdf8";c.strokeStyle="#c9c1b6";rr(c,R.x+12,R.y+6,Math.min(80,R.w-24),9,3);c.fill();c.stroke();
  },
  pantry:function(c,k,R,lv,tone){
    c.fillStyle="#e9d8bd";c.strokeStyle=OUT;c.lineWidth=1.2;rr(c,R.x+6,R.y+6,R.w-12,22,4);c.fill();c.stroke();
    c.fillStyle="#8a6f5a";rr(c,R.x+14,R.y+9,16,16,3);c.fill();                // 咖啡機
    c.fillStyle="#e9eef2";c.strokeStyle=OUT;rr(c,R.x+R.w-30,R.y+4,22,30,4);c.fill();c.stroke();   // 冰箱
    for(var i=0;i<lv+1;i++){var x=R.x+R.w*(i+1)/(lv+2),y=R.y+R.h*.66;c.fillStyle="#fffdf8";c.strokeStyle=OUT;c.beginPath();c.arc(x,y,11,0,7);c.fill();c.stroke();chair(c,x-16,y,shadeHex(tone,-.12));chair(c,x+16,y,shadeHex(tone,-.12));}
  },
  lounge:function(c,k,R,lv,tone){
    c.fillStyle="#9fc98a";c.strokeStyle=OUT;c.lineWidth=1.2;rr(c,R.x+10,R.y+R.h-34,R.w*.45,24,8);c.fill();c.stroke();
    c.fillStyle="#b6d8a0";rr(c,R.x+14,R.y+R.h-30,R.w*.45-8,10,5);c.fill();
    if(lv>=2){c.fillStyle="#7fb2d8";c.strokeStyle=OUT;rr(c,R.x+R.w*.6,R.y+R.h*.25,R.w*.3,R.h*.4,4);c.fill();c.stroke();c.strokeStyle="#fffdf8";c.beginPath();c.moveTo(R.x+R.w*.75,R.y+R.h*.25);c.lineTo(R.x+R.w*.75,R.y+R.h*.65);c.stroke();}
    plant(c,R.x+R.w-16,R.y+18,9);if(lv>=3)plant(c,R.x+18,R.y+18,9);
  },
  lab:function(c,k,R,lv,tone){
    for(var i=0;i<lv+1;i++){var y=R.y+18+i*((R.h-30)/(lv+1));desk(c,R.x+R.w/2,y+8,R.w-40,16,"#e6eef2");
      for(var j=0;j<4;j++){c.fillStyle=["#7fb2d8","#e9a0b8","#7cc0a2","#efc160"][j];c.beginPath();c.arc(R.x+30+j*18,y+8,4,0,7);c.fill();}}
  },
  server:function(c,k,R,lv,tone){
    var n=lv*2+1,w=(R.w-24)/n;
    for(var i=0;i<n;i++){c.fillStyle="#5b6474";c.strokeStyle="#3e4450";c.lineWidth=1.2;rr(c,R.x+12+i*w+3,R.y+12,w-6,R.h-30,3);c.fill();c.stroke();}
  },
  hr:function(c,k,R,lv,tone){
    desk(c,R.x+R.w*.35,R.y+R.h*.45,TS*2,TS*.8,"#f6e6dc");chair(c,R.x+R.w*.35,R.y+R.h*.45+20,shadeHex(tone,-.15));
    chair(c,R.x+R.w*.35-14,R.y+R.h*.45-20,"#d8cfc2");chair(c,R.x+R.w*.35+14,R.y+R.h*.45-20,"#d8cfc2");
    for(var i=0;i<lv+1;i++){c.fillStyle="#c9b8a4";c.strokeStyle=OUT;rr(c,R.x+R.w-30-i*22,R.y+8,18,24,2);c.fill();c.stroke();}
  },
  media:function(c,k,R,lv,tone){
    c.fillStyle="#f3e6f3";c.strokeStyle=OUT;c.lineWidth=1.2;rr(c,R.x+20,R.y+10,R.w-40,R.h*.35,6);c.fill();c.stroke();
    [[.3,.75],[.7,.75]].forEach(function(p){c.strokeStyle="#5b4636";c.lineWidth=2;var x=R.x+R.w*p[0],y=R.y+R.h*p[1];c.beginPath();c.moveTo(x,y);c.lineTo(x-8,y+14);c.moveTo(x,y);c.lineTo(x+8,y+14);c.stroke();c.fillStyle="#fff6d6";c.strokeStyle=OUT;rr(c,x-10,y-14,20,14,3);c.fill();c.stroke();});
    c.fillStyle="#3e3029";rr(c,R.x+R.w/2-10,R.y+R.h*.62,20,12,3);c.fill();
  },
  canteen:function(c,k,R,lv,tone){
    c.fillStyle="#e9d8bd";c.strokeStyle=OUT;c.lineWidth=1.2;rr(c,R.x+8,R.y+6,R.w-16,18,4);c.fill();c.stroke();
    var rows=lv+1;for(var i=0;i<rows;i++){var y=R.y+40+i*((R.h-56)/rows);desk(c,R.x+R.w/2,y,R.w-70,14,"#e8c98f");for(var j=0;j<5;j++){var x=R.x+45+j*((R.w-90)/4);chair(c,x,y-12,shadeHex(tone,-.12));chair(c,x,y+12,shadeHex(tone,-.12));}}
  },
  boss:function(c,k,R,lv,tone){
    c.fillStyle="rgba(214,170,110,.25)";rr(c,R.x+R.w*.15,R.y+R.h*.2,R.w*.7,R.h*.6,10);c.fill();
    desk(c,R.x+R.w*.42,R.y+R.h*.42,TS*2.4,TS*.9,"#b98c5e");chair(c,R.x+R.w*.42,R.y+R.h*.42-20,"#7a5a3e");
    c.fillStyle="#c9a77c";c.strokeStyle=OUT;rr(c,R.x+R.w-40,R.y+8,28,R.h-24,4);c.fill();c.stroke();
    for(var i=0;i<4;i++){c.fillStyle=["#e48f7e","#7fb2d8","#7cc0a2","#efc160"][i];c.fillRect(R.x+R.w-36,R.y+14+i*((R.h-34)/4),20,5);}
    plant(c,R.x+16,R.y+R.h-22,9);
  }
};
function drawLobby(c){
  var R={x:(LOBBY.x+.5)*TS,y:(LOBBY.y+.5)*TS,w:(LOBBY.w-1)*TS,h:(LOBBY.h-1)*TS};
  c.fillStyle="#f6eadc";c.fillRect(R.x,R.y,R.w,R.h);
  c.fillStyle=rgbaHex(G.color,.2);rr(c,R.x+R.w/2-56,R.y+R.h-54,112,40,8);c.fill();
  // 櫃台與招牌
  c.fillStyle=G.color;c.strokeStyle=OUT;c.lineWidth=1.4;rr(c,R.x+18,R.y+R.h*.42,TS*2.6,TS*.8,8);c.fill();c.stroke();
  chair(c,R.x+18+TS*1.3,R.y+R.h*.42-12,shadeHex(G.color,-.2));
  c.fillStyle="#fffdf8";c.strokeStyle=shadeHex(G.color,-.15);c.lineWidth=2;rr(c,R.x+R.w-TS*3.6,R.y+10,TS*3.2,26,8);c.fill();c.stroke();
  drawIcon(c,"logo",R.x+R.w-TS*3.6+16,R.y+23,16,shadeHex(G.color,-.2),2.2);
  c.fillStyle="#4b4037";c.font="500 12px "+FONT;c.textAlign="left";c.textBaseline="middle";c.fillText(G.name.slice(0,6),R.x+R.w-TS*3.6+28,R.y+23.5);
  // 沙發
  c.fillStyle="#c7b0dc";c.strokeStyle=OUT;rr(c,R.x+R.w-TS*3.2,R.y+R.h*.55,TS*2.6,18,7);c.fill();c.stroke();
  plant(c,R.x+12,R.y+16,9);plant(c,R.x+R.w-12,R.y+R.h-18,9);
  wallRect(c,R,[[22,25],[23,25],[22,29],[23,29]],"#b29a80");
}

/* ---------- 小人 ---------- */
var SKIN=["#f3d3b5","#e8bf98","#d9a77d","#c48a63","#f6dcc4"];
var HAIR=["#5b4636","#3e3029","#8a6548","#c99b6a","#2f2620","#a3785a"];
function drawPerson(c,p){
  var bob=p.moving?Math.sin(p.walk*10)*1.3:0,s=p.s||1,sit=p.sit&&!p.moving;
  var y=p.y+(sit?2:0);
  c.fillStyle="rgba(100,80,60,.2)";c.beginPath();c.ellipse(p.x,y+7*s,6*s,2.4*s,0,0,7);c.fill();
  c.fillStyle=p.shirt;c.strokeStyle=OUT;c.lineWidth=1.2;
  c.beginPath();c.arc(p.x,y+bob,6*s,0,7);c.fill();c.stroke();
  c.fillStyle=p.skin;c.beginPath();c.arc(p.x,y-6*s+bob,4.2*s,0,7);c.fill();c.stroke();
  c.fillStyle=p.hair;c.beginPath();
  if(sit){c.arc(p.x,y-6*s+bob,4.3*s,0,7);}else c.arc(p.x,y-7.1*s+bob,4.3*s,Math.PI*1.05,Math.PI*1.95);
  c.fill();
  if(p.tie){c.fillStyle=p.tie;c.fillRect(p.x-1,y-2+bob,2,5);}
  if(p===OFF.selP){c.strokeStyle="#e6b061";c.lineWidth=2.5;c.beginPath();c.arc(p.x,y,11*s,0,7);c.stroke();}
  if(p.bubble&&CAM.z>.55)bubble(c,p.x+7,y-17,p.bubble);
}
function bubble(c,x,y,k){
  c.fillStyle="#fffdf8";c.strokeStyle="rgba(122,92,66,.45)";c.lineWidth=1;rr(c,x-2,y-9,16,14,6);c.fill();c.stroke();
  c.fillStyle="#4b4037";c.font="700 9px "+FONT;c.textAlign="center";c.textBaseline="middle";
  if(k==="z"){c.fillStyle="#7f8fb0";c.fillText("z",x+6,y-2);}
  else if(k==="!"){c.fillStyle="#c96a5a";c.fillText("!",x+6,y-2);}
  else if(k==="cof"){c.fillStyle="#a07a5a";c.beginPath();c.arc(x+6,y-1,3,0,7);c.fill();}
  else if(k==="idea"){c.fillStyle="#e2b24a";c.beginPath();c.arc(x+6,y-3,3,0,7);c.fill();c.fillRect(x+5,y,2,2);}
  else if(k==="talk"){c.fillStyle="#8a7d6c";c.fillText("…",x+6,y-3);}
}
function homePoint(){if(curFloor()>1)return {x:rand(21.5,24.5),y:28};return {x:rand(12,34),y:31.5};}
function seatPos(s){
  if(!s.seat||!G.rooms[s.seat.k])return null;
  var sl=seatSlots(s.seat.k)[s.seat.i];return sl?{x:sl.x,y:sl.y}:null;
}
function roomPoints(k,n){
  var P=PLOTS[k],out=[];
  for(var j=P.y+2;j<P.y+P.h-1;j++)for(var i=P.x+2;i<P.x+P.w-2;i++)out.push({x:i+.5,y:j+.5});
  return out;
}
function lobbyPoint(){return {x:rand(LOBBY.x+1.5,LOBBY.x+LOBBY.w-1.5),y:rand(LOBBY.y+2,LOBBY.y+LOBBY.h-1.5)};}
function breakSpot(){
  var ks=["canteen","lounge","pantry"].map(viewRooms).reduce(function(a,b){return a.concat(b);},[]);
  if(!ks.length)return null;var k=pick(ks),pts=roomPoints(k);return pts.length?pick(pts):null;
}
function syncStaffAgents(){
  var ids={};G.staff.forEach(function(s){if(onView(s))ids[s.id]=s;});
  OFF.people=OFF.people.filter(function(p){return p.kind!=="staff"||ids[p.sid];});
  var have={};OFF.people.forEach(function(p){if(p.sid)have[p.sid]=1;});
  G.staff.forEach(function(s){
    if(have[s.id]||!onView(s))return;
    var h=homePoint();
    OFF.people.push({kind:"staff",sid:s.id,x:h.x*TS,y:h.y*TS,path:[],hidden:true,state:"home",walk:0,
      shirt:ROLES[s.role].color,skin:SKIN[s.face%SKIN.length],hair:HAIR[s.hair%HAIR.length],arrive:WORK_START-rand(10,45),brk:WORK_START+rand(60,200)});
  });
  if(curFloor()===1&&!OFF.people.some(function(p){return p.kind==="ceo";}))
    OFF.people.push({kind:"ceo",x:PLOTS.L2.x*TS+TS*3.4,y:PLOTS.L2.y*TS+TS*1.9,path:[],hidden:false,state:"desk",walk:0,shirt:"#4b4037",skin:SKIN[1],hair:HAIR[1],tie:G.color,s:1.05,t:0});
}
function goTo(p,tx,ty){
  var path=findPath(p.x/TS,p.y/TS,tx,ty);
  if(!path){p.path=[];return false;}
  path.push([tx,ty]);p.path=path;p.hidden=false;return true;
}
function staffSchedule(p,s,gm){
  var t=G.clock,wk=G.dow<5,end=HOURS[G.policy.hours].end;
  var seat=seatPos(s);
  p.sit=false;p.bubble=null;
  if(!wk||!present(s)||t<p.arrive||t>=end+15){
    if(p.state!=="home"&&p.state!=="leaving"){var h=homePoint();p.state="leaving";goTo(p,h.x,h.y);}
    if(p.state==="leaving"&&!p.path.length){p.state="home";p.hidden=true;}
    if(p.state==="home")p.hidden=true;
    return;
  }
  if(t>=end){if(p.state!=="leaving"){var h2=homePoint();p.state="leaving";goTo(p,h2.x,h2.y);}if(!p.path.length){p.state="home";p.hidden=true;}return;}
  if(p.state==="home"||p.state==="leaving"){var e=homePoint();p.x=e.x*TS;p.y=e.y*TS;p.hidden=false;p.state="toWork";p.path=[];}
  var lunch=t>=LUNCH&&t<LUNCH_END;
  if(lunch&&p.state!=="lunch"&&p.state!=="toLunch"){
    var cn=viewRooms("canteen"),sp=cn.length?pick(roomPoints(cn[0])):breakSpot();
    if(sp){p.state="toLunch";goTo(p,sp.x,sp.y);}else{var o=homePoint();p.state="toLunch";p.out=true;goTo(p,o.x,o.y);}
    return;
  }
  if(p.state==="toLunch"&&!p.path.length){p.state="lunch";if(p.out){p.hidden=true;}}
  if(p.state==="lunch"){if(lunch){p.bubble=p.out?null:"talk";return;}p.state="toWork";p.hidden=false;if(p.out){var o2=homePoint();p.x=o2.x*TS;p.y=o2.y*TS;p.out=false;}p.path=[];}
  // 休息
  if(p.state==="work"&&t>=p.brk&&!lunch){var b=breakSpot();p.brk=t+rand(90,220)*(1-s.fat/200);if(b){p.state="break";p.until=t+rand(10,22);goTo(p,b.x,b.y);return;}}
  if(p.state==="break"){if(!p.path.length)p.bubble="cof";if(t<p.until)return;p.state="toWork";p.path=[];}
  if(p.state==="toWork"){
    var dest=seat||lobbyPoint();
    if(!p.path.length){if(Math.hypot(p.x-dest.x*TS,p.y-dest.y*TS)<6){p.state="work";}else if(!goTo(p,dest.x,dest.y)){p.x=dest.x*TS;p.y=dest.y*TS;p.state="work";}}
    return;
  }
  if(p.state==="work"){
    if(!seat){p.bubble="!";return;}
    if(Math.hypot(p.x-seat.x*TS,p.y-seat.y*TS)>8){p.state="toWork";return;}
    p.sit=true;
    if(s.fat>75)p.bubble="z";else if(s.mor>85&&Math.sin(OFF.t*.7+s.id)>.97)p.bubble="idea";
  }
}
function ceoSchedule(p){
  var R=PLOTS.L2,desk={x:R.x+3.4,y:R.y+1.9};
  if(p.state==="desk"){p.sit=!p.path.length;p.t-=1;
    if(G.dow<5&&G.clock>WORK_START&&G.clock<1080&&chance(.0015)){var ks=floorKeys(curFloor()).filter(function(k){return walkableRoom(k)&&k!=="L2";});if(ks.length){var pt=pick(roomPoints(pick(ks)));if(pt&&goTo(p,pt.x,pt.y)){p.state="tour";p.sit=false;p.wait=rand(4,9);}}}}
  else if(p.state==="tour"){if(!p.path.length){p.wait-=1/60;if(p.wait<=0){goTo(p,desk.x,desk.y);p.state="desk";}}}
}
function spawnVisitors(){
  if(curFloor()>1||G.dow>=5||G.clock<WORK_START+30||G.clock>1020)return;
  var n=OFF.people.filter(function(p){return p.kind==="client";}).length;
  var active=G.projects.filter(function(p){return p.kind==="contract";}).length+G.offers.length;
  if(n>=Math.min(6,1+Math.floor(active/2))||!chance(.004*Math.max(1,active)))return;
  var mk=viewRooms("meeting"),target=mk.length?pick(roomPoints(pick(mk))):{x:PLOTS.L2.x+2,y:PLOTS.L2.y+2.6};
  var h=homePoint(),p={kind:"client",x:h.x*TS,y:h.y*TS,path:[],hidden:false,state:"in",walk:0,shirt:pick(["#c9c1b6","#8f8478","#5f7fae","#3e3029","#ae9bd6"]),skin:pick(SKIN),hair:pick(HAIR),tie:pick(["#e48f7e","#7fb2d8","#efc160"]),until:G.clock+rand(40,80)};
  if(goTo(p,target.x,target.y))OFF.people.push(p);
}
function updatePeople(dt,gm){
  var speed=TS*clamp(gm*24,4,30);
  if(!OFF.peopleSync||OFF.t-OFF.peopleSync>1){syncStaffAgents();OFF.peopleSync=OFF.t;}
  if(gm>0)spawnVisitors();
  var byId={};G.staff.forEach(function(s){byId[s.id]=s;});
  OFF.people.forEach(function(p){
    if(gm>0){
      if(p.kind==="staff"){if(byId[p.sid])staffSchedule(p,byId[p.sid],gm);}
      else if(p.kind==="ceo")ceoSchedule(p);
      else if(p.kind==="client"){p.sit=false;if(p.state==="in"&&!p.path.length){p.state="meet";p.bubble="talk";}
        if(p.state==="meet"&&G.clock>p.until||G.clock>1100){if(p.state!=="out"){var h=homePoint();p.state="out";p.bubble=null;goTo(p,h.x,h.y);}}
        if(p.state==="out"&&!p.path.length)p.dead=true;}
    }
    p.moving=false;
    if(p.path.length&&gm>0){
      var tgt=p.path[0],tx=tgt[0]*TS,ty=tgt[1]*TS,dx=tx-p.x,dy=ty-p.y,d=Math.hypot(dx,dy),st=speed*dt;
      if(d<=st){p.x=tx;p.y=ty;p.path.shift();}else{p.x+=dx/d*st;p.y+=dy/d*st;}
      p.moving=true;p.walk+=dt*clamp(gm/1.4,1,3);
    }
  });
  OFF.people=OFF.people.filter(function(p){return !p.dead;});
}

/* ---------- 每幀繪製 ---------- */
function drawOffice(dt,gm){
  OFF.t+=dt;
  if(OFF.staticKey!==staticKey())buildStatic();
  if(G.started||G.demo)updatePeople(dt,gm);
  var c=cx;
  c.setTransform(DPR,0,0,DPR,0,0);
  c.fillStyle="#d6e6c3";c.fillRect(0,0,VIEW.w,VIEW.h);
  c.setTransform(DPR*CAM.z,0,0,DPR*CAM.z,DPR*(VIEW.w/2-CAM.x*CAM.z),DPR*(VIEW.h/2-CAM.y*CAM.z));
  c.imageSmoothingEnabled=true;
  c.drawImage(OFF.staticCv,0,0,WORLD_W,WORLD_H);
  drawDynamic(c);
  var ppl=OFF.people.filter(function(p){return !p.hidden;}).sort(function(a,b){return a.y-b.y;});
  ppl.forEach(function(p){drawPerson(c,p);});
  drawCars(c);
  drawLabels(c);
  // 時段色調
  c.setTransform(DPR,0,0,DPR,0,0);
  var t=G.clock,tint=null;
  if(t<510)tint="rgba(255,226,160,"+(.1*(510-t)/60)+")";
  else if(t>1050)tint="rgba(70,80,130,"+(.16*Math.min(1,(t-1050)/180))+")";
  if(tint){c.fillStyle=tint;c.fillRect(0,0,VIEW.w,VIEW.h);}
}
function drawDynamic(c){
  // 螢幕：有人坐就亮
  var lit={};OFF.people.forEach(function(p){if(p.kind==="staff"&&p.sit)lit[p.sid]=1;});
  G.staff.forEach(function(s){
    if(!s.seat||!G.rooms[s.seat.k]||G.rooms[s.seat.k].build)return;
    var sl=seatSlots(s.seat.k)[s.seat.i];if(!sl)return;
    var x=sl.x*TS,y=sl.dy*TS,on=lit[s.id];
    c.fillStyle=on?"#d8eefa":"#6b6f78";c.strokeStyle="#4b4037";c.lineWidth=1;rr(c,x-8,y-7,16,10,2);c.fill();c.stroke();
    if(on){c.fillStyle=rgbaHex(ROLES[s.role].color,.9);c.fillRect(x-5,y-4,10*(.4+.6*Math.abs(Math.sin(OFF.t*2+s.id))),2);c.fillRect(x-5,y-1,7,1.5);}
  });
  // 機房燈號
  roomsOf("server").forEach(function(k){
    var R=roomInner(k),n=G.rooms[k].lv*2+1,w=(R.w-24)/n;
    for(var i=0;i<n;i++)for(var j=0;j<6;j++){var on=Math.sin(OFF.t*3+i*1.7+j*2.3)>.2;c.fillStyle=on?(j%3?"#8fe0a8":"#f2c46d"):"#3e4450";c.fillRect(R.x+12+i*w+8,R.y+18+j*((R.h-44)/6),3,3);}
  });
  // 施工
  floorKeys(curFloor()).forEach(function(k){
    var r=G.rooms[k];if(!r||!r.build)return;
    var R=roomInner(k);
    c.save();c.fillStyle="rgba(242,189,108,.28)";c.fillRect(R.x,R.y,R.w,R.h);
    c.strokeStyle="#d9a14e";c.lineWidth=2;c.setLineDash([6,5]);c.strokeRect(R.x+4,R.y+4,R.w-8,R.h-8);c.setLineDash([]);c.restore();
    var mx=R.x+R.w/2,my=R.y+R.h/2;
    c.fillStyle="#fffdf8";c.strokeStyle="#d9a14e";c.lineWidth=2;rr(c,mx-40,my-16,80,32,9);c.fill();c.stroke();
    c.fillStyle="#7a5527";c.font="500 11px "+FONT;c.textAlign="center";c.textBaseline="middle";c.fillText("裝修中・"+r.build.left+" 天",mx,my-6);
    c.fillStyle="#eee3d1";c.fillRect(mx-30,my+5,60,5);c.fillStyle="#e9b25a";c.fillRect(mx-30,my+5,60*(1-r.build.left/r.build.total),5);
    var hx=R.x+18,hy=R.y+R.h-18,sw=Math.sin(OFF.t*6)*2;
    c.fillStyle="#efc160";c.strokeStyle=OUT;c.lineWidth=1;c.beginPath();c.arc(hx,hy,6,Math.PI,0);c.fill();c.stroke();
    c.strokeStyle="#8a6548";c.lineWidth=2;c.beginPath();c.moveTo(hx+8,hy+sw);c.lineTo(hx+16,hy-6+sw);c.stroke();
  });
}
var CARS=[];
function drawCars(c){
  if(CARS.length<3&&chance(.01))CARS.push({x:chance(.5)?-40:WORLD_W+40,lane:0,col:pick(["#e48f7e","#7fb2d8","#fffdf8","#efc160","#9bbd74","#ae9bd6"])});
  CARS.forEach(function(car){
    if(car.dir==null){car.dir=car.x<0?1:-1;car.y=car.dir>0?33.5*TS:32.5*TS;}
    if(!G.paused)car.x+=car.dir*1.6;
    c.fillStyle="rgba(80,70,60,.2)";rr(c,car.x-20,car.y-8,42,18,6);c.fill();
    c.fillStyle=car.col;c.strokeStyle=OUT;c.lineWidth=1.2;rr(c,car.x-21,car.y-11,42,20,7);c.fill();c.stroke();
    c.fillStyle="rgba(207,230,242,.9)";rr(c,car.x+(car.dir>0?4:-14),car.y-8,10,14,3);c.fill();
  });
  CARS=CARS.filter(function(car){return car.x>-60&&car.x<WORLD_W+60;});
}
function labelPill(c,x,y,text,tone,sub){
  c.font="500 12px "+FONT;
  var w=c.measureText(text).width+24+(sub?c.measureText(sub).width+6:0);
  c.fillStyle="rgba(255,253,248,.95)";c.strokeStyle=tone;c.lineWidth=1.6;rr(c,x-w/2,y-10,w,20,10);c.fill();c.stroke();
  c.fillStyle=tone;c.beginPath();c.arc(x-w/2+10,y,3.6,0,7);c.fill();
  c.fillStyle="#4b4037";c.textAlign="left";c.textBaseline="middle";c.fillText(text,x-w/2+18,y+.5);
  if(sub){c.fillStyle="#8a5a14";c.fillText(sub,x-w/2+18+c.measureText(text).width+6,y+.5);}
}
function drawLabels(c){
  if(CAM.z<.4)return;
  floorKeys(curFloor()).forEach(function(k){
    var r=G.rooms[k];if(!r)return;
    var R=pr(k),T=ROOMS[r.type],sub=r.type==="boss"?"":"Lv"+(r.build?r.build.to:r.lv);
    if(T.office&&!r.build){var n=seatedIn(k).length;sub+="・"+n+"/"+seatCount(k,r.lv);}
    labelPill(c,R.x+R.w/2,R.y+TS*.5+2,T.name,shadeHex(T.tone,-.3),sub);
  });
  labelPill(c,(LOBBY.x+LOBBY.w/2)*TS,(LOBBY.y+.5)*TS+2,"大廳",shadeHex(G.color,-.2));
  var S=OFF.sel==="lobby"?{x:LOBBY.x*TS,y:LOBBY.y*TS,w:LOBBY.w*TS,h:LOBBY.h*TS}:OFF.sel?pr(OFF.sel):null;
  if(S){c.strokeStyle="#e6b061";c.lineWidth=3;c.setLineDash([10,6]);rr(c,S.x+6,S.y+6,S.w-12,S.h-12,10);c.stroke();c.setLineDash([]);}
}

/* ---------- 點選與操作 ---------- */
function hitTest(wx,wy){
  var best=null,bd=13;
  OFF.people.forEach(function(p){if(p.hidden||(p.kind!=="staff"&&p.kind!=="ceo"))return;var d=Math.hypot(p.x-wx,p.y-wy+3);if(d<bd){bd=d;best=p;}});
  if(best)return best.kind==="ceo"?{type:"room",k:"L2"}:{type:"staff",id:best.sid,p:best};
  for(var i=0;i<floorKeys(curFloor()).length;i++){var k=floorKeys(curFloor())[i],R=pr(k);if(wx>R.x&&wx<R.x+R.w&&wy>R.y&&wy<R.y+R.h)return {type:"room",k:k};}
  if(wx>LOBBY.x*TS&&wx<(LOBBY.x+LOBBY.w)*TS&&wy>LOBBY.y*TS&&wy<(LOBBY.y+LOBBY.h)*TS)return {type:"room",k:"lobby"};
  return null;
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
  var R=k==="lobby"?{x:LOBBY.x*TS,y:LOBBY.y*TS,w:LOBBY.w*TS,h:LOBBY.h*TS}:pr(k);
  CAM.x=R.x+R.w/2;CAM.y=R.y+R.h/2;CAM.z=Math.max(CAM.z,Math.min(1.2,minZoom()*1.9));clampCam();
}
