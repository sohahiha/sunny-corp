"use strict";
/* ================= 像素場景素材 =================
   地板、牆、家具、戶外的共用素材與擺放。只換畫面，不碰遊戲邏輯、房間配置與點擊範圍。
   在 pixel.js 之後載入，沿用同一份色票；基本圖塊 32×32，描邊一律深棕色 PX.EDGE。
   光線固定從左上來：上緣與左緣亮，下緣與右緣暗，影子都是硬邊。
   素材（PX.sprite）→ 擺放（PX.props）→ 靜態層（PX.paint：地面與牆）→ 每幀依前後順序畫家具與人物。 */
PX.SC={
  cap:["#fffaf0","#f5e9cf","#e6d4ae","#c9b084"],                 // 牆頂
  conc:["#6d6a78","#5c5967","#504d5b","#403d4a","#322f3b"],      // 未租用的水泥
  grass:["#a9d67c","#8cc462","#76b150","#5f9b45","#447a38"],
  road:["#5c5868","#4c4858","#3c3848","#2c2838"],                // 和路面、人行道素材同一組顏色
  walk:["#e8e8d8","#c8b8a0","#b0a08c","#645054"],
  oak:["#f3d9a8","#e8c48a","#dcb276","#c4955a"],                 // 淺木地板
  walnut:["#c08850","#a8713f","#935f34","#74482a"],              // 深木地板
  terra:["#e59a68","#c8713f","#97502c"]
};
/* 自己的亂數，不動到遊戲用的亂數序列 */
PX.rng=function(s){return function(){s=(s*1103515245+12345)&0x7fffffff;return s/0x7fffffff;};};
PX.asset=function(name,w,h,draw){return PX.sprite(name,w,h,draw,PX.EDGE);};
PX.painter=function(c){var p=function(x,y,w,h,col){c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));};p.c=c;return p;};

/* ---------- 地板圖塊：64×64，可無縫接續 ---------- */
PX.tile=function(kind,hue){
  if(kind==="grass")hue=hue||PX.season||"summer";
  return PX.pic("tile_"+kind+(hue?"_"+hue:""))||PX.pic("tile_hall");
};
PX.fill=function(c,x,y,w,h,kind,hue){
  var t=PX.tile(kind,hue);c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
  for(var j=Math.floor(y/64)*64;j<y+h;j+=64)for(var i=Math.floor(x/64)*64;i<x+w;i+=64)c.drawImage(t,i,j);
  c.restore();
};
/* 房間種類 → 地板 */
PX.FLOOR={open:["tile","wood"],dev:["tile","blue"],studio:["tile","pink"],sales:["tile","gold"],mkt:["tile","orange"],support:["tile","green"],
  meeting:["carpet","purple"],pantry:["check","gold"],canteen:["check","orange"],lounge:["oak"],lab:["tile","blue"],server:["rack"],hr:["oak"],media:["walnut"],boss:["walnut"],lobby:["tile","wood"]};

/* ---------- 共用零件 ---------- */
/* 3/4 俯視的箱形家具：上面 th 是桌面，下面 fh 是正面 */
PX.block=function(p,x,y,w,th,fh,C){
  p(x,y,w,th,C[1]);p(x,y,w,2,C[0]);p(x,y,1,th,C[0]);p(x,y+th-2,w,1,C[2]);
  p(x,y+th-1,w,1,PX.EDGE);p(x,y+th,w,fh,C[2]);p(x,y+th,w,1,C[3]);p(x,y+th+fh-2,w,2,C[3]);p(x+w-1,y+th,1,fh,C[3]);
};
PX.DESKW=[PX.PAL.wood[1],"#dcae70",PX.PAL.wood[2],PX.PAL.wood[3]];
PX.DARKW=["#a56a3c","#84502c",PX.PAL.wood[4],"#4d2d1b"];
PX.WHITE=[PX.PAL.grey[0],PX.PAL.grey[1],PX.PAL.grey[2],PX.PAL.grey[3]];
/* 樹冠：一叢一叢的葉子疊出來，左上亮、右下暗 */
PX.leaves=function(p,cx2,cy,rx,ry,n,seed){
  var L=PX.leafPal||["#a9d67c","#7cc05a","#5fae4d","#458f42","#2f6b3a"],r=PX.rng(seed),a=[],y,i;
  for(y=-ry;y<=ry;y++){var w=Math.round(rx*Math.sqrt(1-y*y/(ry*ry+.01)));p(cx2-w,cy+y,w*2,1,L[4]);}
  for(i=0;i<n;i++){var t=r()*6.283,d=Math.sqrt(r())*.96;a.push([Math.cos(t)*d,Math.sin(t)*d]);}
  a.sort(function(q,b){return q[1]-b[1];}).reverse();
  a.forEach(function(q){
    var x=Math.round(cx2+q[0]*rx),y2=Math.round(cy+q[1]*ry),v=q[0]*.45+q[1]*.8,k=v<-.5?0:v<-.1?1:v<.35?2:3;
    p(x-3,y2-1,7,3,L[k+1]);p(x-2,y2-2,5,5,L[k+1]);p(x-2,y2-2,4,2,L[k]);p(x-3,y2-1,2,1,L[k]);p(x-1,y2+3,3,1,L[4]);
  });
};
/* ---------- 家具素材 ---------- */
PX.plant=function(v){return PX.pic("plant_pot_0"+((v||0)+1));};
PX.chair=function(){return PX.pic("chair_office_wood");};
/* 會客椅：front 面向鏡頭，back 背對鏡頭 */
PX.seat=function(hue,back){return PX.pic("chair_guest_"+hue+(back?"_back":"_front"));};
PX.desk=function(v){return PX.pic("desk_wood_0"+(v+1));};
PX.bin=function(){return PX.pic("bin_recycle");};
PX.item=function(k,hue){
  var pic=PX.pic("prop_"+k+(hue?"_"+hue:/^(tree2?|bush|hedge)$/.test(k)?"_"+(PX.season||"summer"):""));if(pic)return pic;       // 花木跟著季節換
  var N=PX.PAL.grey,B=PX.PAL,W=B.wood,D=PX.DARKW,S=PX.SC,E=PX.EDGE,i,j;
  var DEF={
    exting:[10,20,function(p){p(2,6,6,12,B.red[0]);p(2,6,2,11,"#ec7a6c");p(7,6,1,12,B.red[1]);p(3,2,4,4,N[5]);p(6,2,3,2,N[5]);p(8,4,1,6,N[5]);p(3,10,4,3,N[0]);}],
    pingpong:[90,56,function(p){p(6,40,4,14,N[5]);p(80,40,4,14,N[5]);p(1,1,88,40,B.green[3]);p(1,1,88,2,B.green[2]);p(3,3,84,1,N[0]);p(3,37,84,1,N[0]);p(3,3,1,35,N[0]);p(86,3,1,35,N[0]);p(3,20,84,1,N[0]);p(1,40,88,4,B.green[4]);p(43,0,3,44,N[2]);p(44,0,1,44,N[0]);p(18,10,6,6,B.red[0]);p(22,15,3,3,W[2]);p(64,26,6,6,B.blue[3]);p(56,14,2,2,B.gold[1]);}],
    lock:[18,20,function(p){p(4,2,3,8,N[3]);p(11,2,3,8,N[3]);p(5,1,8,3,N[3]);p(5,1,8,1,N[1]);p(4,3,1,6,N[1]);p(2,9,14,10,B.gold[2]);p(2,9,14,2,B.gold[1]);p(2,17,14,2,B.gold[3]);p(8,12,2,2,E);p(8,13,2,4,E);}],
    plus:[30,30,function(p){p(9,1,12,28,W[2]);p(5,3,20,24,W[2]);p(3,5,24,20,W[2]);p(1,9,28,12,W[2]);p(9,3,12,24,B.gold[0]);p(6,5,18,20,B.gold[0]);p(5,6,20,18,B.gold[0]);p(3,9,24,12,B.gold[0]);p(13,8,4,14,W[4]);p(8,13,14,4,W[4]);p(13,8,1,14,W[3]);}],
  }[k];
  return PX.asset("prop_"+k+(hue?"_"+hue:"")+"",DEF[0],DEF[1],DEF[2]);
};
/* 長桌：任意寬度共用同一套畫法（會議桌、餐桌） */
PX.longTable=function(w){return PX.fit("table_long|"+w,"table_long",w,44,14,10);};
PX.server=function(){return PX.pic("rack_server_0");};
PX.car=function(col){return PX.pic("car_"+col)||PX.pic("car_#7fb2d8");};

/* ---------- 地毯：畫在地面層 ---------- */
PX.rug=function(hue,w,h){return PX.fit("rug|"+hue+w+"x"+h,"rug_"+hue,w,h,12,12);};

/* ---------- 牆面 ---------- */
/* 牆面：s 是牆的素材，貼在 x0～x1，下方落地影 */
PX.face=function(p,x0,x1,y0,y1,s){
  if(x1<=x0)return;p(x0,y0-1,x1-x0,y1-y0+2,PX.EDGE);PX.run(p.c,s,x0,y0,x1-x0,y1-y0,0,y0);p(x0,y1+1,x1-x0,5,PX.SHADE);
};
PX.WALLC={hall:["#f3e2be","#d9c092","#fbf0d6"]};
PX.wallCols=function(type){var T=PX.theme(type);return [T.face,T.hue==="wood"||T.hue==="grey"?T.wallHi:PX.PAL[T.hue][Math.min(2,PX.PAL[T.hue].length-1)],PX.PAL.grey[0]];};

/* ---------- 地面層 ---------- */
PX.M=640;                               // 世界外圍多畫的草地，畫面比地圖寬時也不會露出空白
PX.outdoor=function(c,p){
  var M=PX.M,S=PX.SC,N=PX.PAL.grey,r=PX.rng(20261),i,x,y,L=-M,Wd=WORLD_W+M*2;
  PX.fill(c,L,L,Wd,WORLD_H+M*2,"grass",PX.season||"");
  function put(s,x,base){p(x-s.width*.32,base-5,s.width*.7,7,PX.SHADE);p(x-s.width*.22,base+2,s.width*.5,2,PX.SHADE);PX.put(c,s,x-s.width/2,base-s.height);}
  function free(x,y){return (x<0||x>WORLD_W||y<0)&&y<960||y>1190;}
  for(i=0;i<420;i++){x=L+r()*Wd;y=L+r()*(WORLD_H+M*2);if(y>980&&y<1134||x>20&&x<1450&&y>20&&y<1000)continue;PX.put(c,PX.item("flower",["white","gold","pink"][i%3]),x,y);}
  // 人行道、路緣石、道路
  PX.fill(c,L,996,Wd,24,"walk");p(L,995,Wd,1,S.walk[3]);p(L,1018,Wd,6,S.walk[2]);p(L,1018,Wd,2,S.walk[0]);p(L,1023,Wd,1,PX.EDGE);
  for(x=L;x<L+Wd;x+=32)p(x,1018,1,5,S.walk[3]);
  PX.fill(c,L,1024,Wd,68,"road");p(L,1024,Wd,3,S.road[3]);
  for(x=L;x<L+Wd;x+=40){if(x>640&&x<810)continue;p(x,1055,24,4,N[1]);p(x,1058,24,1,N[2]);}
  p(L,1028,Wd,1,S.road[0]);p(L,1088,Wd,1,S.road[0]);
  for(i=0;i<5;i++){x=Math.round(21*TS+i*TS*.8);p(x,1030,15,56,N[1]);p(x,1030,15,1,N[0]);p(x,1085,15,1,N[2]);for(var n=0;n<5;n++)p(x+Math.floor(r()*12),1032+Math.floor(r()*50),2,1,S.road[0]);}
  // 對面的人行道、斑馬線兩頭的斜坡、停止線、人孔蓋
  p(L,1092,Wd,1,PX.EDGE);p(L,1093,Wd,5,S.walk[1]);p(L,1093,Wd,2,S.walk[0]);PX.fill(c,L,1098,Wd,24,"walk");p(L,1098,Wd,1,S.walk[3]);p(L,1122,Wd,1,S.walk[3]);p(L,1123,Wd,2,PX.SHADE);
  p(664,1018,128,6,S.walk[1]);p(664,1018,128,1,S.walk[0]);p(664,1093,128,5,S.walk[1]);[664,788].forEach(function(q){p(q,1018,4,5,S.walk[3]);p(q,1093,4,5,S.walk[3]);});
  p(650,1059,5,28,N[1]);p(806,1029,5,26,N[1]);[[300,1072],[1010,1040],[-260,1040],[1560,1072]].forEach(function(q){p(q[0]-9,q[1]-4,18,9,S.road[3]);p(q[0]-7,q[1]-5,14,11,S.road[3]);p(q[0]-7,q[1]-3,14,7,S.road[1]);p(q[0]-5,q[1]-1,10,1,S.road[3]);p(q[0]-5,q[1]+2,10,1,S.road[3]);});
  // 步道旁邊的草邊
  for(x=L;x<L+Wd;x+=9){y=2+Math.floor(r()*4);p(x,995-y,3,y,S.grass[3]);p(x+4,996-y,2,y-1,S.grass[2]);p(x+2,1123,3,y,S.grass[3]);}
  // 導盲磚
  for(x=704;x<768;x+=8)for(y=998;y<1016;y+=6){p(x,y,8,6,PX.PAL.gold[2]);p(x+2,y+1,3,2,PX.PAL.gold[1]);p(x+7,y,1,6,PX.PAL.gold[3]);p(x,y+5,8,1,PX.PAL.gold[3]);}
  // 樹：地圖四周與畫面外圍，依遠近排列
  var T=[];[[-8,150],[-4,330],[-10,545],[-6,770],[-8,950],[1480,140],[1476,350],[1482,575],[1478,800],[1480,960],[60,22],[260,14],[470,20],[720,10],[930,22],[1150,12],[1360,20]].forEach(function(q,i){T.push([q[0],q[1],i%2]);});
  for(i=0;i<110;i++){x=L+r()*Wd;y=L+60+r()*(WORLD_H+M*2-80);if(free(x,y-20)&&!(x>-70&&x<WORLD_W+70&&y>-60&&y<1130))T.push([x,y,i%3?0:1]);}
  T.sort(function(a,b){return a[1]-b[1];}).forEach(function(q){put(PX.item(q[2]?"tree2":"tree"),Math.round(q[0]),Math.round(q[1]));});
};
/* ---------- 縮小顯示：不混色，逐點挑代表色，描邊優先保留 ---------- */
PX.mip=function(s,z){
  var key=Math.round(z*1000),m=s.mips||(s.mips={});if(m[key])return m[key];
  var w=s.width,h=s.height,W=Math.max(1,Math.round(w*z)),H=Math.max(1,Math.round(h*z)),o=document.createElement("canvas");o.width=W;o.height=H;
  if(s.pic){var sc=o.getContext("2d");sc.imageSmoothingEnabled=true;sc.imageSmoothingQuality="high";sc.drawImage(s,0,0,W,H);return m[key]=o;}
  var src=new Uint32Array(s.getContext("2d").getImageData(0,0,w,h).data.buffer),c=o.getContext("2d"),im=c.createImageData(W,H),dst=new Uint32Array(im.data.buffer);
  var e=hexRGB(PX.EDGE),u=hexRGB(PX.OUT),E=(255<<24|e[2]<<16|e[1]<<8|e[0])>>>0,U=(255<<24|u[2]<<16|u[1]<<8|u[0])>>>0,half=z<=.51;
  var L=new Int32Array(W),R=new Int32Array(W),M=new Int32Array(W),x,y,i,j,n,k,v,q,p=0,has=new Uint8Array(h);
  for(x=0;x<W;x++){L[x]=Math.min(w-1,Math.floor((x+.01)/z));R[x]=Math.min(w-1,Math.ceil((x+1)/z-.01)-1);M[x]=Math.min(w-1,Math.floor((x+.5)/z));}
  for(j=0;j<h;j++){p=j*w;for(i=0;i<w;i++){q=src[p+i];if(q===E||q===U){has[j]=1;break;}}}      // 這一列有沒有描邊，沒有就不用細看
  p=0;
  for(y=0;y<H;y++){
    var a=Math.min(h-1,Math.floor((y+.01)/z)),b=Math.min(h-1,Math.ceil((y+1)/z-.01)-1),mr=Math.min(h-1,Math.floor((y+.5)/z))*w,any=0;for(j=a;j<=b;j++)any|=has[j];
    if(!any){for(x=0;x<W;x++)dst[p++]=src[mr+M[x]];continue;}
    for(x=0;x<W;x++){
      v=src[mr+M[x]];n=0;k=0;var l=L[x],r=R[x];
      for(j=a*w;j<=b*w;j+=w)for(i=l;i<=r;i++){q=src[j+i];if(q===E||q===U){n++;k=q;}}
      // 整條描邊只要有一列（或一欄）落在這格就保留
      if(n>=2&&(half||n>=Math.min(b-a+1,r-l+1)))v=k;
      dst[p++]=v;
    }}
  c.putImageData(im,0,0);return m[key]=o;
};
/* 縮圖只做固定的兩級。鏡頭滑動途中的零碎倍率用最接近的那一級，不然每一幀都要重做 */
PX.level=function(z){return z<.62?z<.38?z:.5:z<.87?.75:1;};
PX.put=function(c,s,x,y,flip){
  var z=CAM.z*DPR,w=s.width,h=s.height,q;
  if(c===cx&&z<.999){x=Math.round(x*z)/z;y=Math.round(y*z)/z;q=PX.level(z);if(q<1){s=PX.mip(s,q);w=s.width/q;h=s.height/q;}}
  else if(c!==cx||z===Math.round(z)){x=Math.round(x);y=Math.round(y);}
  if(!flip){c.drawImage(s,x,y,w,h);return;}
  c.save();c.translate(x+w,y);c.scale(-1,1);c.drawImage(s,0,0,w,h);c.restore();
};

/* ---------- 街上的車 ---------- */
var CARS=[];
function drawCars(c){
  if(CARS.length<3&&chance(.01))CARS.push({x:chance(.5)?-40:WORLD_W+40,lane:0,col:pick(["#e48f7e","#7fb2d8","#fffdf8","#efc160","#9bbd74","#ae9bd6"])});
  CARS.forEach(function(car){
    if(car.dir==null){car.dir=car.x<0?1:-1;car.y=car.dir>0?33.5*TS:32.5*TS;}
    if(!G.paused)car.x+=car.dir*1.6;
  });
  CARS.slice().sort(function(a,b){return a.y-b.y;}).forEach(function(car){
    var x=Math.round(car.x),y=Math.round(car.y);
    c.fillStyle=PX.SHADE;c.fillRect(x-28,y+8,60,6);PX.put(c,PX.car(car.col),x-32,y-22,car.dir<0);
  });
  CARS=CARS.filter(function(car){return car.x>-60&&car.x<WORLD_W+60;});
}

/* ---------- 名牌與告示：用螢幕大小畫，縮放時文字都清楚 ---------- */
PX.FONT="'Noto Sans TC',sans-serif";
PX.onScreen=function(c,x,y,f){var z=CAM.z,s=(z*DPR>=2?1.5:1)/z;c.save();c.translate(Math.round(x*z)/z,Math.round(y*z)/z);c.scale(s,s);c.textAlign="center";c.textBaseline="middle";f();c.restore();};
PX.sign=function(c,x,y,text,o){         // 木牌
  var W=PX.PAL.wood;o=o||{};
  PX.onScreen(c,x,y,function(){
    c.font="700 "+(o.size||12.5)+"px "+PX.FONT;var w=2*Math.ceil((c.measureText(text).width+22)/2),h=o.h||24;
    if(o.icon){var s=PX.item(o.icon);c.fillStyle=PX.EDGE;c.fillRect(-w/2+8,-h/2-6,2,8);c.fillRect(w/2-10,-h/2-6,2,8);c.drawImage(s,-s.width/2,-h/2-s.height+5);}
    if(o.alert)PX.box(c,-w/2,-h/2,w,h,PX.PAL.red[0],PX.PAL.gold[0],W[1]);else if(o.dark)PX.box(c,-w/2,-h/2,w,h,W[2],W[3],W[4]);else PX.box(c,-w/2,-h/2,w,h,W[2],PX.PAL.gold[0],W[1]);
    c.fillStyle=o.alert?PX.PAL.red[1]:o.dark?PX.PAL.gold[0]:PX.EDGE;c.fillText(text,0,0);
  });
};
/* wide 是房間的寬度：放不下就只寫名字，連名字都放不下就先不畫，點到才顯示 */
PX.plate=function(c,x,y,text,sub,edge,full,wide){
  PX.onScreen(c,x,y,function(){
    c.textAlign="left";c.font="700 12.5px "+PX.FONT;var tw=Math.ceil(c.measureText(text).width),sw=0;
    c.font="700 12px "+PX.FONT;if(sub)sw=Math.ceil(c.measureText(sub).width)+12;
    if(wide){var z=CAM.z/(CAM.z*DPR>=2?1.5:1);if(tw+sw+22>wide*z+14){sub="";sw=0;full=false;}if(tw+22>wide*z+46)return;}
    var w=2*Math.ceil((tw+sw+22)/2),L=-w/2;
    PX.box(c,L,-25,w,25,edge,PX.PAL.gold[0],PX.PAL.wood[1]);
    if(full){c.fillStyle=PX.PAL.gold[2];c.fillRect(L+tw+17,-20,sw-3,14);c.fillRect(L+tw+18,-21,sw-5,16);}
    c.fillStyle=PX.EDGE;c.font="700 12.5px "+PX.FONT;c.fillText(text,L+11,-12.5);
    if(sub){c.font="700 12px "+PX.FONT;if(!full)c.fillStyle=PX.PAL.wood[4];c.fillText(sub,L+tw+21,-12.5);}
  });
};
