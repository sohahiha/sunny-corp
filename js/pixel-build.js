"use strict";
/* ================= 自由建造的畫法：地板、牆、門、四個方向的家具 =================
   正式遊戲（pixel-scene.js）和原型頁（build-view.js）共用。只看傳進來的空間 B、偵測結果 D，和每一格的種類 K：
   K[格] 是 "" 室外、"hall" 走道、"empty" 還沒用途，或房間種類。一列一張圖，改了哪一列才重畫哪一列。 */
PX.bd=function(k,on){
  var N=PX.PAL.grey,B=PX.PAL,W=B.wood,D=PX.DARKW,i;
  var A={
    deskBack:[60,38,function(p){PX.block(p,1,3,58,19,12,PX.DESKW);p(5,25,50,8,"#dcae70");p(5,25,50,1,W[1]);p(5,32,50,1,W[3]);p(1,34,3,3,W[4]);p(56,34,3,3,W[4]);p(6,8,9,7,N[0]);p(7,10,5,1,N[2]);p(7,12,6,1,N[2]);p(46,7,6,7,B.red[0]);p(46,7,6,1,W[4]);}],
    screenBack:[32,25,function(p){p(1,1,30,18,N[4]);p(1,1,30,1,N[3]);p(1,18,30,1,N[6]);p(5,4,22,11,N[5]);p(13,7,6,4,N[3]);p(14,19,4,3,N[4]);p(9,22,14,2,N[4]);if(on)p(1,1,30,1,B.blue[1]);}],
    deskSide:[30,62,function(p){PX.block(p,1,3,28,46,11,PX.DESKW);p(3,52,24,7,"#dcae70");p(3,52,24,1,W[1]);p(4,8,10,8,N[0]);p(5,10,7,1,N[2]);p(5,12,5,1,N[2]);p(4,38,6,7,B.red[0]);p(4,38,6,1,W[4]);
      p(5,20,6,14,N[4]);p(5,20,5,14,N[2]);for(i=0;i<5;i++)p(6,21+i*3,3,1,N[0]);p(16,30,8,3,N[4]);p(18,26,3,5,N[4]);p(16,8,6,20,N[5]);p(16,8,6,1,N[3]);p(16,9,2,18,on?B.blue[1]:N[6]);if(on)p(16,9,2,4,B.blue[2]);}],
    chairSide:[24,33,function(p){var b=N[4],h=N[3],l=N[5];p(2,3,5,15,b);p(2,3,5,2,h);p(2,3,1,15,h);p(6,5,1,13,l);p(4,17,16,5,b);p(4,17,16,2,h);p(4,21,16,1,l);p(9,11,9,2,h);p(15,13,2,4,l);p(11,22,2,4,h);p(5,26,14,2,l);p(4,28,3,2,l);p(17,28,3,2,l);p(11,27,2,3,l);}],
    shelfBack:[60,56,function(p){p(1,1,58,53,D[2]);p(1,1,58,4,D[0]);p(1,5,58,1,PX.EDGE);p(4,8,52,43,D[1]);p(4,8,52,1,D[0]);p(4,28,52,2,D[2]);p(1,51,58,3,D[3]);}],
    shelfSide:[28,86,function(p){p(1,1,26,46,D[1]);p(1,1,26,2,D[0]);p(1,1,2,46,D[0]);p(1,46,26,1,PX.EDGE);p(1,47,26,38,D[2]);p(1,47,26,2,D[3]);p(4,51,20,30,D[1]);p(4,51,20,1,D[0]);p(1,82,26,3,D[3]);}],
    lift:[62,58,function(p){p(1,1,60,56,N[4]);p(1,1,60,2,N[2]);p(1,3,2,54,N[3]);p(59,3,2,54,N[5]);p(22,4,18,7,N[7]);p(24,5,3,5,B.orange[1]);p(29,5,8,2,B.orange[2]);p(29,8,8,2,B.orange[2]);
      p(9,14,44,42,PX.EDGE);p(10,15,21,41,N[1]);p(32,15,20,41,N[1]);p(10,15,21,2,N[0]);p(32,15,20,2,N[0]);p(12,19,2,32,N[0]);p(34,19,2,32,N[0]);p(28,17,2,38,N[2]);p(49,17,2,38,N[2]);p(55,30,4,9,N[6]);p(56,31,2,2,B.gold[2]);p(56,35,2,2,B.gold[2]);}]
  }[k];
  return PX.asset("bd_"+k+(on?"_on":""),A[0],A[1],A[2]);
};
/* 一件家具要畫的東西：[圖, 中心 x, 底部 y, 翻面, 排序用的 y]，座標是相對左上角的像素。role 是正在用的人的職位，n 是螢幕畫格 */
PX.furn=function(it,on,role,n,theme){
  var C=PX.chair(theme||PX.theme("open"));
  if(it.t==="plant")return [[PX.plant(it.x%2),16,29]];
  if(it.t==="lift")return [[PX.bd("lift"),32,30]];
  if(it.t==="cooler")return [[PX.item("cooler"),16,29]];
  if(it.t==="shelf")return it.r===0?[[PX.item("shelf"),32,29]]:it.r===2?[[PX.bd("shelfBack"),32,29]]:[[PX.bd("shelfSide"),16,61]];
  if(it.r===0)return [[PX.desk(it.id%4),32,30],[PX.monitor(on?role:null,on?n:0),32,8,0,30.1],[C,32,63]];
  if(it.r===2)return [[PX.seat("blue"),32,33],[PX.bd("deskBack"),32,62],[PX.bd("screenBack",on),32,47,0,62.1]];
  return it.r===1?[[PX.bd("chairSide"),24,45],[PX.bd("deskSide",on),48,62]]:[[PX.bd("chairSide"),40,45,1],[PX.bd("deskSide",on),16,62,1]];
};
PX.drawFurn=function(c,it){PX.furn(it).forEach(function(q){PX.put(c,q[0],it.x*32+q[1]-q[0].width/2,it.y*32+q[2]-q[0].height,!!q[3]);});};

PX.CAPY=-6;PX.FACE=14;                                           // 牆頂下緣、牆腳，相對格線的像素
PX.WOODFACE=["#eacb95","#cfa468","#f6e0b4"];                     // 屋外看到的木板牆
PX.strip=function(cache,i,key,h,draw){
  if(cache[i]&&cache[i].key===key)return;
  if(!key){cache[i]={key:key,s:null};return;}
  var s=document.createElement("canvas");s.width=BD.W*32;s.height=h;var c=s.getContext("2d",{willReadFrequently:true});c.imageSmoothingEnabled=false;draw(c);cache[i]={key:key,s:s};
};
PX.floorOf=function(k){return k==="hall"?["hall"]:k==="empty"?["oak"]:PX.FLOOR[k]||["oak"];};
/* cache：{floor:[],wall:[]}；extra：主題之類也會影響顏色的東西 */
PX.drawSpace=function(cache,B,D,K,extra){
  var W=BD.W,H=BD.H,y,x,WD=PX.PAL.wood;
  function row(A,w,r){return r<0||r*w>=A.length?"":Array.prototype.slice.call(A,r*w,(r+1)*w).join("");}
  function kinds(r){return r<0||r>=H?"":K.slice(r*W,(r+1)*W).join(",");}
  for(y=0;y<H;y++){
    var any=false;for(x=0;x<W&&!any;x++)any=!!B.land[y*W+x];
    PX.strip(cache.floor,y,any?[extra,kinds(y),row(B.land,W,y),row(B.land,W,y-1),row(B.land,W,y+1),row(B.V,W+1,y),row(B.H,W,y),row(B.H,W,y+1)].join("|"):"",32,function(c){
      c.translate(0,-y*32);var p=PX.painter(c),Y=y*32,a;
      for(x=0;x<W;x++){
        var i=y*W+x,X=x*32,f;
        if(K[i]){f=PX.floorOf(K[i]);PX.fill(c,X,Y,32,32,f[0],f[1]);}
        else if(B.land[i]){
          p(X,Y,32,32,"rgba(252,241,216,.3)");
          for(a=2;a<32;a+=8){if(!B.land[i-1])p(X,Y+a,2,5,WD[0]);if(!B.land[i+1])p(X+30,Y+a,2,5,WD[0]);if(!B.land[i-W])p(X+a,Y,5,2,WD[0]);if(!B.land[i+W])p(X+a,Y+30,5,2,WD[0]);}
        }
      }
      for(x=0;x<=W;x++){var v=B.V[y*(W+1)+x];if(v===BD.WALL)p(x*32+5,Y,5,32,PX.SHADE);if(v===BD.DOOR){p(x*32-7,Y,14,32,PX.EDGE);p(x*32-6,Y,12,32,WD[2]);p(x*32-6,Y,2,32,WD[1]);p(x*32+4,Y,2,32,WD[3]);}}
      [y,y+1].forEach(function(h){for(x=0;x<W;x++)if(B.H[h*W+x]===BD.DOOR){p(x*32,h*32-8,32,22,PX.EDGE);p(x*32,h*32-7,32,20,WD[2]);p(x*32,h*32-7,32,2,WD[1]);p(x*32,h*32+11,32,2,WD[3]);p(x*32,h*32+2,32,1,WD[3]);}});
    });
  }
  for(y=0;y<=H;y++){
    var w=row(B.V,W+1,y-1)+row(B.H,W,y);
    PX.strip(cache.wall,y,/[12]/.test(w)?[extra,w,row(B.V,W+1,y-2),row(B.V,W+1,y),row(B.H,W,y-1),kinds(y-2),kinds(y-1),kinds(y)].join("|"):"",76,function(c){c.translate(0,-(y*32-54));PX.wallRow(PX.painter(c),y,B,D,K);});
  }
};
/* 第 y 條格線上的橫牆，加上它上面那一列的直牆 */
PX.wallRow=function(p,y,B,D,K){
  var W=BD.W,WD=PX.PAL.wood,CP=PX.SC.cap,E=PX.EDGE,BL=PX.PAL.blue,Y=y*32,CAPY=PX.CAPY,FACE=PX.FACE,x,caps=[],posts=[];
  function H(a,b){return b<0||b>BD.H||a<0||a>=W?0:B.H[b*W+a];}
  function V(a,b){return b<0||b>=BD.H||a<0||a>W?0:B.V[b*(W+1)+a];}
  function out(e){return BD.outer(D,e);}
  function kind(a,b){return b>=BD.H||a<0||a>=W?"":K[b*W+a];}
  function face(k){return !k?PX.WOODFACE:k==="hall"||k==="empty"?PX.WALLC.hall:PX.wallCols(k);}
  for(x=0;x<=W;x++){                                             // 直牆
    var v=V(x,y-1);if(!v)continue;var o=out({o:"v",x:x,y:y-1}),t=o?12:8,X=x*32-t/2,T0=Y-32+CAPY,top=!V(x,y-2)&&!H(x-1,y-1)&&!H(x,y-1),end=!V(x,y)&&!H(x-1,y)&&!H(x,y);
    if(v===BD.DOOR){posts.push([x*32-6,T0-3,12,1],[x*32-6,Y+CAPY-4,12,end?1:0]);continue;}
    if(end)PX.face(p,X,X+t,Y+CAPY+1,Y+FACE,face(o?"":kind(x,y)||kind(x-1,y)));
    caps.push([X,top?T0-t/2:T0,t,32+(top?t/2:0),o,top,end,1]);
  }
  for(x=0;x<W;x++){                                              // 橫牆：同一種連成一段
    if(H(x,y)!==BD.WALL)continue;var a=x,oo=out({o:"h",x:x,y:y}),so=kind(x,y);
    while(x+1<W&&H(x+1,y)===BD.WALL&&out({o:"h",x:x+1,y:y})===oo&&kind(x+1,y)===so&&!V(x+1,y))x++;
    var h=oo?11:8,e=oo?6:4,x0=a*32-(H(a-1,y)?0:e),x1=x*32+32+(H(x+1,y)?0:e);
    PX.face(p,x0,x1,Y+CAPY+1,Y+FACE,face(so));
    if(!so&&oo)for(var u=a;u<=x;u++)if((u-a)%2===0&&u<=x&&H(u-1,y)!==BD.DOOR&&H(u+1,y)!==BD.DOOR){var wx=u*32+5;p(wx,Y-4,22,14,E);p(wx+1,Y-3,20,12,WD[3]);p(wx+2,Y-2,8,9,BL[1]);p(wx+12,Y-2,8,9,BL[1]);p(wx+2,Y-2,8,2,BL[2]);p(wx+12,Y-2,8,2,BL[2]);p(wx+4,Y+1,1,4,BL[0]);p(wx+14,Y+1,1,4,BL[0]);p(wx-1,Y+8,24,2,WD[1]);}
    caps.push([x0,Y+CAPY-h,x1-x0,h,oo,!H(a-1,y),!H(x+1,y),0]);
  }
  caps.forEach(function(q){if(q[7])p(q[0]-1,q[1]-(q[5]?1:0),q[2]+2,q[3]+(q[5]?1:0)+(q[6]?1:0),E);else p(q[0]-(q[5]?1:0),q[1]-1,q[2]+(q[5]?1:0)+(q[6]?1:0),q[3]+2,E);});
  caps.forEach(function(q){
    var C=q[4]?[WD[1],WD[2],WD[3]]:[CP[0],CP[1],CP[2]];p(q[0],q[1],q[2],q[3],C[1]);
    if(q[7]){p(q[0],q[1],2,q[3],C[0]);p(q[0]+q[2]-2,q[1],2,q[3],C[2]);}else{p(q[0],q[1],q[2],2,C[0]);p(q[0],q[1]+q[3]-2,q[2],2,C[2]);}
  });
  for(x=0;x<W;x++)if(H(x,y)===BD.DOOR){                          // 門：左右門柱；兩扇連在一起就是雙開門
    var l=H(x-1,y)===BD.DOOR,r=H(x+1,y)===BD.DOOR,dx=l?x*32+23:x*32+4;if(!l)posts.push([x*32-3,Y+CAPY-9,7,1]);if(!r)posts.push([x*32+28,Y+CAPY-9,7,1]);
    p(dx,Y+CAPY-6,5,FACE-CAPY+5,E);p(dx,Y+CAPY-5,4,FACE-CAPY+3,PX.DARKW[0]);p(dx+(l?0:2),Y+4,1,3,PX.PAL.gold[2]);
  }
  posts.forEach(function(q){var f=q[3]?18:0;p(q[0]-1,q[1]-1,q[2]+2,11+f,E);p(q[0],q[1],q[2],9,WD[2]);p(q[0],q[1],q[2],2,WD[1]);if(f){p(q[0],q[1]+10,q[2],f-1,WD[3]);p(q[0],q[1]+10,2,f-1,WD[2]);}});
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
