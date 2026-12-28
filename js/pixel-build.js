"use strict";
/* ================= 自由建造的畫法：地板、牆、門、四個方向的家具 =================
   正式遊戲（pixel-scene.js）和原型頁（build-view.js）共用。只看傳進來的空間 B、偵測結果 D，和每一格的種類 K：
   K[格] 是 "" 室外、"hall" 走道、"empty" 還沒用途，或房間種類。一列一張圖，改了哪一列才重畫哪一列。 */
PX.bd=function(k,on){return PX.pic("bd_"+k+(on?"_on":""))||PX.pic("bd_"+k);};
/* 樓梯與電梯：左邊是樓梯間，右邊是電梯門。f 是第幾層、top 是最高幾層、d 是門開多少（0～2）、off 是維修中 */
PX.DIGIT={1:["010","110","010","010","111"],2:["111","001","111","100","111"],3:["111","001","111","001","111"],4:["101","101","111","001","001"],5:["111","100","111","001","111"],6:["111","100","111","101","111"],7:["111","001","010","010","010"],8:["111","101","111","101","111"],9:["111","101","111","001","111"],0:["111","101","101","101","111"]};
/* 樓層數字：一位或兩位，x 是中間 */
PX.floorNo=function(p,f,x,y,col){var s=String(f),x0=x-(s.length===1?1:3);s.split("").forEach(function(d,i){PX.DIGIT[d].forEach(function(r,a){for(var b=0;b<3;b++)if(r[b]==="1")p(x0+i*4+b,y+a,1,1,col);});});};
PX.core=function(f,top,d,off){
  f=clamp(f,1,99);
  return PX.sprite("lift_"+f+"_"+d+(off?"x":""),62,62,function(p,c){c.drawImage(PX.pic("core"),0,0);PX.liftDoor(p,c,46,"std",d);PX.liftNo(p,f,46,off);},null);
};
/* 電梯：門的素材往兩邊滑開，上面的樓層數字用寫的 */
PX.liftDoor=function(p,c,x,t,d){var o=[0,5,8][d],s=PX.pic("leaf_"+t);c.drawImage(s,o,0,10-o,40,x-10,18,10-o,40);c.drawImage(s,0,0,10-o,40,x+o,18,10-o,40);};
PX.liftNo=function(p,f,x,off){p(x-7,3,14,8,PX.PAL.grey[6]);if(off)p(x-5,6,10,2,PX.PAL.red[0]);else PX.floorNo(p,f,x,4,PX.PAL.orange[1]);};
/* 一件家具要畫的東西：[圖, 中心 x, 底部 y, 翻面, 排序用的 y]，座標是相對左上角的像素。role 是正在用的人的職位，n 是螢幕畫格 */
PX.furn=function(it,on,role,n,theme){
  var C=PX.chair(theme||PX.theme("open"));
  if(it.t==="plant")return [[PX.plant(it.x%2),16,29]];
  if(it.t==="lift")return [[PX.core(typeof curFloor==="function"?curFloor():1,9,0),32,30]];
  if(it.t==="shaft")return [[PX.shaft(typeof liftAtX==="function"?liftAtX(it.x):1,9,0),16,30]];
  if(it.t==="cooler")return [[PX.item("cooler"),16,29]];
  if(it.t==="shelf")return it.r===0?[[PX.item("shelf"),32,29]]:it.r===2?[[PX.bd("shelfBack"),32,29]]:[[PX.bd("shelfSide"),16,61]];
  if(it.r===0)return [[PX.desk(it.id%4),32,30],[PX.monitor(on?role:null,on?n:0),32,8,0,30.1],[C,32,63]];
  if(it.r===2)return [[PX.seat("blue"),32,33],[PX.bd("deskBack"),32,62],[PX.bd("screenBack",on),32,47,0,62.1]];
  return it.r===1?[[PX.bd("chairSide"),24,45],[PX.bd("deskSide",on),48,62]]:[[PX.bd("chairSide"),40,45,1],[PX.bd("deskSide",on),16,62,1]];
};
PX.drawFurn=function(c,it){PX.furn(it).forEach(function(q){PX.put(c,q[0],it.x*32+q[1]-q[0].width/2,it.y*32+q[2]-q[0].height,!!q[3]);});};

PX.CAPY=-6;PX.FACE=14;                                           // 牆頂下緣、牆腳，相對格線的像素
PX.WOODFACE=["#e8e4d4"];                                        // 屋外看到的木板牆
PX.strip=function(cache,i,key,h,draw){
  if(cache[i]&&cache[i].key===key)return;
  if(!key){cache[i]={key:key,s:null};return;}
  var s=document.createElement("canvas");s.width=BD.W*32;s.height=h;var c=s.getContext("2d",{willReadFrequently:true});c.imageSmoothingEnabled=false;draw(c);cache[i]={key:key,s:s};
};
PX.floorOf=function(k){return k==="hall"?["hall"]:k==="empty"?["oak"]:PX.FLOOR[k]||["oak"];};
PX.groundOf=function(v,k){return PX.floorOf(k);};                   // v 是鋪的地板編號，pixel-furn.js 會接手
/* 窗戶：橫牆的窗畫在壁面上；直牆的窗從側面只看得到一條玻璃 */
PX.pane=function(c,x,y){c.drawImage(PX.pic("window"),x,y-5);};
/* cache：{floor:[],wall:[]}；extra：主題之類也會影響顏色的東西 */
PX.drawSpace=function(cache,B,D,K,extra){
  var W=BD.W,H=BD.H,y,x;
  function row(A,w,r){return r<0||r*w>=A.length?"":Array.prototype.slice.call(A,r*w,(r+1)*w).join("");}
  function kinds(r){return r<0||r>=H?"":K.slice(r*W,(r+1)*W).join(",");}
  for(y=0;y<H;y++){
    var any=false;for(x=0;x<W&&!any;x++)any=!!B.land[y*W+x];
    PX.strip(cache.floor,y,any?[extra,kinds(y),row(B.floor,W,y),row(B.land,W,y),row(B.land,W,y-1),row(B.land,W,y+1),row(B.V,W+1,y),row(B.H,W,y),row(B.H,W,y+1),B.pave?row(B.pave,W,y-1)+row(B.pave,W,y)+row(B.pave,W,y+1):""].join("|"):"",32,function(c){
      c.translate(0,-y*32);var p=PX.painter(c),Y=y*32,a;
      for(x=0;x<W;x++){
        var i=y*W+x,X=x*32,f;
        if(K[i]){f=PX.groundOf(B.floor[i],K[i]);PX.fill(c,X,Y,32,32,f[0],f[1]);}
        else if(B.land[i])PX.yardCell(c,p,x,y,B,K);                // pixel-yard.js
      }
      for(x=0;x<=W;x++){var v=B.V[y*(W+1)+x];if(v===BD.WALL||v===BD.WIN)p(x*32+5,Y,5,32,PX.SHADE);if(v===BD.WIN){var li=K[y*W+x]&&x<W?1:-1;p(li>0?x*32+10:x*32-38,Y+4,28,22,"rgba(255,244,200,.34)");}if(v===BD.DOOR){p(x*32-7,Y,14,32,PX.EDGE);PX.fill(c,x*32-6,Y,12,32,"walnut");}}
      [y,y+1].forEach(function(h){for(x=0;x<W;x++)if(B.H[h*W+x]===BD.DOOR){p(x*32,h*32-8,32,22,PX.EDGE);PX.fill(c,x*32,h*32-7,32,20,"walnut");}});
    });
  }
  for(y=0;y<=H;y++){
    var w=row(B.V,W+1,y-1)+row(B.H,W,y);
    PX.strip(cache.wall,y,/[123]/.test(w)?[extra,w,row(B.V,W+1,y-2),row(B.V,W+1,y),row(B.H,W,y-1),kinds(y-2),kinds(y-1),kinds(y),PX.wallTone?PX.wallTone(B,y):""].join("|"):"",76,function(c){c.translate(0,-(y*32-54));PX.wallRow(PX.painter(c),y,B,D,K);});
  }
};
/* 第 y 條格線上的橫牆，加上它上面那一列的直牆 */
PX.wallRow=function(p,y,B,D,K){
  var W=BD.W,c=p.c,E=PX.EDGE,Y=y*32,CAPY=PX.CAPY,FACE=PX.FACE,x,caps=[],posts=[];
  function H(a,b){return b<0||b>BD.H||a<0||a>=W?0:B.H[b*W+a];}
  function V(a,b){return b<0||b>=BD.H||a<0||a>W?0:B.V[b*(W+1)+a];}
  function out(e){return BD.outer(D,e);}
  function kind(a,b){return b>=BD.H||a<0||a>=W?"":K[b*W+a];}
  function face(k,a,b){return !k?PX.sidePic(PX.outerCols()[0]):PX.wallPic((PX.wallAt&&PX.wallAt(B,a,b)||(k==="hall"||k==="empty"?PX.WALLC.hall:PX.wallCols(k)))[0]);}
  for(x=0;x<=W;x++){                                             // 直牆
    var v=V(x,y-1);if(!v)continue;var o=out({o:"v",x:x,y:y-1}),t=8,X=x*32-t/2,T0=Y-32+CAPY,top=!V(x,y-2)&&!H(x-1,y-1)&&!H(x,y-1),end=!V(x,y)&&!H(x-1,y)&&!H(x,y);
    if(v===BD.DOOR){posts.push([x*32-6,T0-3,12,1],[x*32-6,Y+CAPY-4,12,end?1:0]);continue;}
    if(end)PX.face(p,X,X+t,Y+CAPY+1,Y+FACE,face(o?"":kind(x,y)||kind(x-1,y),kind(x,y)?x:x-1,y));
    caps.push([X,top?T0-t/2:T0,t,32+(top?t/2:0),o,top,end,1,v===BD.WIN?T0+7:0]);
  }
  for(x=0;x<W;x++){                                              // 橫牆：同一種連成一段
    if(H(x,y)!==BD.WALL&&H(x,y)!==BD.WIN)continue;var a=x,oo=out({o:"h",x:x,y:y}),so=kind(x,y);
    while(x+1<W&&(H(x+1,y)===BD.WALL||H(x+1,y)===BD.WIN)&&out({o:"h",x:x+1,y:y})===oo&&kind(x+1,y)===so&&!V(x+1,y))x++;
    var h=8,e=4,x0=a*32-(H(a-1,y)?0:e),x1=x*32+32+(H(x+1,y)?0:e);
    PX.face(p,x0,x1,Y+CAPY+1,Y+FACE,face(so,a,y));
    for(var u=a;u<=x;u++)if(H(u,y)===BD.WIN)PX.pane(c,u*32,Y);
    caps.push([x0,Y+CAPY-h,x1-x0,h,oo,!H(a-1,y),!H(x+1,y),0]);
  }
  caps.forEach(function(q){if(q[7])p(q[0]-1,q[1]-(q[5]?1:0),q[2]+2,q[3]+(q[5]?1:0)+(q[6]?1:0),E);else p(q[0]-(q[5]?1:0),q[1]-1,q[2]+(q[5]?1:0)+(q[6]?1:0),q[3]+2,E);});
  caps.forEach(function(q){
    PX.run(c,PX.pic("cap_"+(q[4]?"out":"in")+(q[7]?"_v":"_h")),q[0],q[1],q[2],q[3]);
    if(q[8]){p(q[0]+1,q[8],6,20,E);c.drawImage(PX.pic("window_mid"),4,6,4,18,q[0]+2,q[8]+1,4,18);}
  });
  for(x=0;x<W;x++)if(H(x,y)===BD.DOOR){                          // 門：左右門柱；兩扇連在一起就是雙開門
    var l=H(x-1,y)===BD.DOOR,r=H(x+1,y)===BD.DOOR,dx=l?x*32+23:x*32+4;if(!l)posts.push([x*32-3,Y+CAPY-9,7,1]);if(!r)posts.push([x*32+28,Y+CAPY-9,7,1]);
    c.drawImage(PX.pic("door_leaf"),dx-1,Y+CAPY-5);
  }
  posts.forEach(function(q){var s=PX.pic("door_post"),h=q[3]?29:10;c.drawImage(s,0,0,s.width,h,q[0]+q[2]/2-s.width/2,q[1]-1,s.width,h);});
};
/* 還不是自己的土地上種樹。near(x,y) 是那個位置靠近自己的地 */
PX.wildTrees=function(c,p,L){
  var r=PX.rng(99),T=[],W=BD.W*32,i;
  function near(x,y){for(var b=-2;b<=2;b++)for(var a=-2;a<=2;a++){var u=Math.floor(x/32)+a,v=Math.floor(y/32)+b;if(u>=0&&v>=0&&u<BD.W&&v<BD.H&&L[v*BD.W+u])return true;}return false;}
  for(i=0;i<150;i++){var x=20+r()*(W-40),y=70+r()*890;if(T.some(function(q){return Math.abs(q[0]-x)<46&&Math.abs(q[1]-y)<40;}))continue;T.push([x,y,i%3]);}
  T.filter(function(q){return !near(q[0],q[1]);}).sort(function(a,b){return a[1]-b[1];}).forEach(function(q){var t=PX.item(q[2]===2?"bush":q[2]?"tree2":"tree");p(q[0]-t.width*.32,q[1]-5,t.width*.7,7,PX.SHADE);PX.put(c,t,q[0]-t.width/2,q[1]-t.height);});
};
/* 裝潢之類畫在螢幕上的告示 */
PX.edgeBar=function(c,e,col){c.fillStyle=col;if(e.o==="h")c.fillRect(e.x*32-3,e.y*32-14,38,26);else c.fillRect(e.x*32-6,e.y*32-10,12,36);};
