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
  road:["#8b8890","#74717b","#67646f","#575460"],
  walk:["#e8dcc4","#d6c7aa","#bfae90","#9c8b70"],
  oak:["#f3d9a8","#e8c48a","#dcb276","#c4955a"],                 // 淺木地板
  walnut:["#c08850","#a8713f","#935f34","#74482a"],              // 深木地板
  terra:["#e59a68","#c8713f","#97502c"]
};
/* 自己的亂數，不動到遊戲用的亂數序列 */
PX.rng=function(s){return function(){s=(s*1103515245+12345)&0x7fffffff;return s/0x7fffffff;};};
PX.asset=function(name,w,h,draw){return PX.sprite(name,w,h,draw,PX.EDGE);};
PX.painter=function(c){return function(x,y,w,h,col){c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));};};

/* ---------- 地板圖塊：64×64，可無縫接續 ---------- */
PX.tile=function(kind,hue){
  var W=PX.PAL.wood,N=PX.PAL.grey,S=PX.SC;
  return PX.sprite("tile_"+kind+(hue?"_"+hue:""),64,64,function(p){
    var r=PX.rng(kind.length*977+31),i,j,n,x,y;
    function specks(k,cols){for(n=0;n<k;n++)p(Math.floor(r()*62),Math.floor(r()*63),1+Math.floor(r()*2),1,cols[n%cols.length]);}
    function planks(C){
      for(j=0;j<8;j++){var off=[0,24,44,12,34,56,20,48][j];
        p(0,j*8,64,8,C[1]);
        p(off,j*8,32,8,j%3===0?C[0]:j%3===1?C[1]:C[2]);if(off>32)p(0,j*8,off-32,8,j%3===0?C[0]:j%3===1?C[1]:C[2]);
        p(0,j*8+7,64,1,C[3]);p(off,j*8,1,7,C[3]);p((off+32)%64,j*8,1,7,C[3]);
        for(n=0;n<3;n++)p(Math.floor(r()*52),j*8+2+Math.floor(r()*4),4+Math.floor(r()*8),1,C[2]);
        p(Math.floor(r()*60),j*8+1,3,1,C[0]);}
    }
    if(kind==="hall"){                                             // 走道：16px 小磁磚，深淺交錯
      var H=["#efdcb8","#e9d3aa","#f3e3c4","#e4cb9f"];
      for(j=0;j<4;j++)for(i=0;i<4;i++){x=i*16;y=j*16;var q=H[(i*3+j*5+(i*j))%4];p(x,y,16,16,q);p(x,y,15,1,"#f9edd3");p(x,y,1,15,"#f9edd3");p(x,y+15,16,1,"#cfb488");p(x+15,y,1,16,"#cfb488");}
      specks(26,["#d8bf94","#f9edd3"]);
    }
    if(kind==="tile"){                                             // 房間：32px 大磁磚
      var R=PX.PAL[hue],a=hue==="wood"?"#fbf0da":R[0],b=hue==="wood"?"#f3e3c3":R[0],m=hue==="grey"?R[2]:R[1];
      for(j=0;j<2;j++)for(i=0;i<2;i++){x=i*32;y=j*32;p(x,y,32,32,(i+j)%2?a:b);p(x,y,31,1,N[0]);p(x,y,1,31,N[0]);p(x,y+31,32,1,m);p(x+31,y,1,32,m);p(x+4,y+4,5,1,N[0]);p(x+4,y+5,1,3,N[0]);}
      specks(22,[m]);
    }
    if(kind==="check"){                                            // 茶水間、餐廳：棋盤格
      var K=PX.PAL[hue];for(j=0;j<4;j++)for(i=0;i<4;i++){x=i*16;y=j*16;p(x,y,16,16,(i+j)%2?K[1]:"#fdf6e6");p(x,y+15,16,1,(i+j)%2?K[2]:K[1]);p(x,y,15,1,(i+j)%2?K[0]:N[0]);}
    }
    if(kind==="carpet"){                                           // 地毯：斜織紋
      var P2=PX.PAL[hue];p(0,0,64,64,P2[1]);for(j=0;j<64;j+=2)for(i=(j/2)%4;i<64;i+=4)p(i,j,1,1,(i+j)%8<4?P2[0]:P2[2]);
      for(i=0;i<64;i+=32){p(i,0,1,64,P2[2]);p(0,i,64,1,P2[2]);}
    }
    if(kind==="oak")planks(S.oak);
    if(kind==="walnut")planks(S.walnut);
    if(kind==="rack"){for(j=0;j<2;j++)for(i=0;i<2;i++){x=i*32;y=j*32;p(x,y,32,32,N[2]);p(x,y,31,2,N[1]);p(x,y,2,31,N[1]);p(x,y+30,32,2,N[3]);p(x+30,y,2,32,N[3]);if((i+j)%2)for(n=0;n<5;n++)p(x+6,y+7+n*4,20,2,N[4]);}}
    if(kind==="concrete"){
      var C=S.conc;for(j=0;j<2;j++)for(i=0;i<2;i++){x=i*32;y=j*32;p(x,y,32,32,(i+j)%2?C[1]:C[2]);p(x,y,31,1,C[0]);p(x,y+31,32,1,C[3]);p(x+31,y,1,32,C[3]);}
      specks(70,[C[0],C[2],C[3]]);
    }
    if(kind==="grass"){
      var G2=S.grass;p(0,0,64,64,G2[2]);
      for(n=0;n<34;n++){x=Math.floor(r()*58);y=Math.floor(r()*60);p(x,y,5,2,G2[1]);p(x+1,y+2,3,1,G2[1]);}
      for(n=0;n<30;n++){x=2+Math.floor(r()*58);y=3+Math.floor(r()*57);p(x,y,1,3,G2[3]);p(x+2,y-1,1,4,G2[3]);p(x+1,y+1,1,2,G2[0]);}
    }
    if(kind==="walk"){
      var A=S.walk;for(j=0;j<4;j++)for(i=-1;i<4;i++){x=i*16+(j%2)*8;y=j*16;var c0=Math.max(0,x),c1=Math.min(64,x+16);p(c0,y,c1-c0,16,(i+j*2+4)%3?A[1]:A[0]);p(c0,y+15,c1-c0,1,A[2]);if(x+15<64)p(x+15,y,1,16,A[2]);}
      specks(40,[A[0],A[2]]);
    }
    if(kind==="road"){p(0,0,64,64,S.road[2]);specks(110,[S.road[1],S.road[3],S.road[0],S.road[3]]);}
  },null);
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
/* 盆栽葉片：從盆口往外彎的長葉 */
PX.frond=function(p,x,y,dx,h,wd){
  var L=PX.PAL.leaf,n=Math.max(Math.abs(dx),h),i;
  for(i=0;i<=n;i++){var t=i/n,X=Math.round(x+dx*t),Y=Math.round(y-h*Math.sin(t*2.1)/.99),w=Math.max(1,Math.round(wd*Math.sin(Math.min(1,t*1.1+.12)*3)));
    p(X-(w>>1),Y-1,w,3,L[2]);p(X-(w>>1),Y+1,w,1,L[3]);if(i%3)p(X-(w>>1),Y-1,Math.max(1,w-2),1,L[1]);}
};

/* ---------- 家具素材 ---------- */
/* 室內盆栽：不跟著季節變色或積雪 */
PX.plant=function(v){
  var o=PX.leafPal;PX.leafPal=null;try{return PX.potted(v||0);}finally{PX.leafPal=o;}
};
PX.potted=function(v){
  var T=PX.SC.terra,N=PX.PAL.grey,L=PX.PAL.leaf;
  return PX.asset("plant_pot_0"+(v+1),[34,30,22][v],[46,40,26][v],function(p){
    var w=[34,30,22][v],h=[46,40,26][v],m=w/2,pw=[16,14,10][v],ph=[12,11,8][v],C=v===1?[N[0],N[1],N[2]]:T;
    if(v===0)[[-13,16],[13,15],[-10,26],[10,25],[-5,33],[5,32],[-14,8],[13,7],[0,35]].forEach(function(q){PX.frond(p,m,h-ph-1,q[0],q[1]-3,5);});
    else{PX.leaves(p,m,v===1?14:9,v===1?12:8,v===1?12:7,v===1?34:16,v*71+9);p(m-1,h-ph-6,2,6,L[3]);}
    p(m-pw/2+1,h-ph,pw-2,ph-1,C[1]);p(m-pw/2+1,h-ph,3,ph-1,C[0]);p(m+pw/2-4,h-ph,3,ph-1,C[2]);p(m-pw/2+2,h-3,pw-4,2,C[2]);
    p(m-pw/2-1,h-ph-2,pw+2,4,C[1]);p(m-pw/2-1,h-ph-2,pw+2,1,C[0]);p(m-pw/2-1,h-ph+1,pw+2,1,C[2]);
  });
};
/* 辦公椅背面：椅背、坐墊、扶手、氣壓桿、五爪與輪子分開畫 */
PX.chair=function(T){
  var N=PX.PAL.grey,b=T.chair,hi=T.chairHi,lo=PX.tone(b).lo===b?N[6]:PX.tone(b).lo;
  if(T.hue==="wood"){b=N[5];hi=N[4];lo=N[6];}
  return PX.asset("chair_office_"+T.hue,26,33,function(p){
    p(6,1,14,2,hi);p(5,3,16,10,b);p(6,13,14,1,b);p(5,3,2,9,hi);p(19,4,2,9,lo);p(6,12,14,2,lo);        // 椅背
    p(9,5,8,1,hi);p(9,8,8,1,lo);p(9,10,8,1,lo);
    p(2,10,2,6,N[4]);p(22,10,2,6,N[4]);p(1,9,4,2,N[3]);p(21,9,4,2,N[3]);                                 // 扶手
    p(11,14,4,2,N[4]);                                                                                   // 椅背支架
    p(3,16,20,5,b);p(4,16,18,2,hi);p(3,20,20,2,lo);                                                      // 坐墊
    p(12,22,2,4,N[3]);p(11,22,1,4,N[4]);                                                                 // 氣壓桿
    p(5,26,16,2,N[4]);p(6,26,14,1,N[3]);p(12,27,2,3,N[4]);p(4,27,3,2,N[4]);p(19,27,3,2,N[4]);            // 五爪
    p(3,29,3,3,N[6]);p(20,29,3,3,N[6]);p(11,30,4,2,N[6]);p(3,29,1,1,N[3]);p(20,29,1,1,N[3]);p(11,30,1,1,N[3]);   // 輪子
  });
};
/* 會客椅：front 面向鏡頭，back 背對鏡頭 */
PX.seat=function(hue,back){
  var R=PX.PAL[hue],k=hue==="wood"?2:R.length>4?2:2,b=R[k],hi=R[k-1],lo=R[k+1],D=PX.DARKW;
  return PX.asset("chair_guest_"+hue+(back?"_back":"_front"),22,27,function(p){
    if(back){p(3,14,16,5,lo);p(3,19,2,7,D[2]);p(17,19,2,7,D[2]);p(3,1,16,14,D[1]);p(3,1,16,2,D[0]);p(5,4,12,9,b);p(5,4,12,1,hi);p(5,12,12,1,lo);}
    else{p(3,1,16,13,D[1]);p(3,1,16,2,D[0]);p(5,4,12,9,b);p(5,4,12,2,hi);p(2,13,18,6,b);p(3,13,16,2,hi);p(2,18,18,2,lo);p(3,20,2,6,D[2]);p(17,20,2,6,D[2]);}
  });
};
PX.desk=function(v){
  var N=PX.PAL.grey,B=PX.PAL,W=B.wood;
  return PX.asset("desk_wood_0"+(v+1),60,38,function(p){
    PX.block(p,1,3,58,19,12,PX.DESKW);
    p(6,8,12,1,W[2]);p(30,6,14,1,W[2]);p(40,18,12,1,W[2]);
    p(4,25,16,8,"#dcae70");p(4,25,16,1,W[1]);p(4,32,16,1,W[3]);p(10,28,4,1,W[4]);p(40,25,16,8,"#dcae70");p(40,25,16,1,W[1]);p(40,32,16,1,W[3]);p(46,28,4,1,W[4]);   // 抽屜
    p(22,24,16,11,W[4]);p(1,34,3,3,W[4]);p(56,34,3,3,W[4]);
    p(19,14,20,6,N[4]);p(19,14,20,5,N[2]);for(var i=0;i<6;i++){p(20+i*3,15,2,1,N[0]);p(20+i*3,17,2,1,N[0]);}
    p(42,15,4,5,N[4]);p(42,15,4,4,N[0]);
    if(v===0){p(5,8,9,11,N[0]);p(5,18,9,1,N[3]);p(7,10,5,1,B.blue[2]);p(7,12,5,1,N[2]);p(7,14,4,1,N[2]);p(50,9,5,7,B.red[0]);p(50,9,5,1,W[4]);p(50,15,5,1,B.red[1]);p(55,11,1,3,B.red[0]);}
    if(v===1){p(4,9,12,3,B.blue[2]);p(4,12,12,3,B.gold[2]);p(5,15,12,3,B.green[2]);p(4,9,2,3,N[0]);p(4,12,2,3,N[0]);p(5,15,2,3,N[0]);p(50,12,5,6,PX.SC.terra[1]);p(48,5,9,7,B.leaf[2]);p(49,4,4,3,B.leaf[1]);p(52,10,4,2,B.leaf[3]);}
    if(v===2){p(5,8,7,7,B.gold[1]);p(6,10,4,1,B.gold[3]);p(6,12,3,1,B.gold[3]);p(8,13,9,6,B.pink[1]);p(9,15,6,1,B.pink[3]);p(50,9,5,7,N[0]);p(50,9,5,1,W[4]);p(50,15,5,1,N[2]);p(55,11,1,3,N[0]);}
    if(v===3){p(4,8,13,11,W[3]);p(5,9,11,9,N[0]);p(7,11,7,1,B.green[2]);p(7,13,7,1,N[2]);p(7,15,4,1,N[2]);p(50,11,5,7,B.blue[3]);p(51,5,1,6,B.gold[2]);p(53,7,1,4,B.red[0]);p(50,11,5,1,B.blue[1]);}
  });
};
PX.bin=function(){
  var N=PX.PAL.grey,B=PX.PAL.blue;
  return PX.asset("bin_recycle",20,29,function(p){
    p(3,7,14,20,N[1]);p(3,7,3,20,N[0]);p(14,7,3,20,N[2]);p(3,25,14,2,N[3]);p(2,2,16,6,N[0]);p(2,6,16,2,N[2]);p(6,3,8,2,N[5]);
    p(9,11,2,2,B[2]);p(8,13,4,1,B[2]);p(7,14,2,2,B[2]);p(11,14,2,2,B[2]);p(6,17,2,2,B[2]);p(12,17,2,2,B[2]);p(5,19,4,2,B[2]);p(11,19,4,2,B[2]);
  });
};
PX.item=function(k,hue){
  var N=PX.PAL.grey,B=PX.PAL,W=B.wood,D=PX.DARKW,S=PX.SC,E=PX.EDGE,i,j;
  var DEF={
    cooler:[20,44,function(p){p(5,1,10,3,B.blue[3]);p(4,3,12,13,B.blue[1]);p(4,3,3,12,B.blue[0]);p(13,3,3,13,B.blue[2]);p(4,8,12,1,B.blue[2]);
      p(2,16,16,26,N[1]);p(2,16,3,26,N[0]);p(15,16,3,26,N[2]);p(5,20,10,8,N[4]);p(6,21,2,3,B.blue[2]);p(12,21,2,3,B.red[0]);p(5,27,10,1,N[2]);p(5,32,10,7,N[2]);p(5,32,10,1,N[3]);p(2,40,16,2,N[3]);}],
    vending:[32,50,function(p){p(1,1,30,47,B.red[0]);p(1,1,30,2,B.pink[1]);p(1,1,2,47,"#ec7a6c");p(28,1,3,47,B.red[1]);p(4,6,18,27,N[6]);
      var q=[B.blue[2],B.gold[2],B.leaf[2],B.orange[2],B.pink[2]];for(i=0;i<4;i++){for(j=0;j<4;j++){p(5+j*4,8+i*6,3,4,q[(i*2+j)%5]);p(5+j*4,8+i*6,1,2,N[0]);}p(4,12+i*6,18,1,N[3]);}
      p(24,8,4,6,B.blue[1]);p(24,16,4,2,N[2]);p(24,20,4,5,N[5]);p(4,36,20,7,N[6]);p(4,36,20,1,N[4]);p(3,48,4,1,E);p(25,48,4,1,E);}],
    board:[62,24,function(p){p(1,1,60,22,W[3]);p(1,1,60,2,W[2]);p(1,21,60,2,W[4]);p(4,4,54,16,B.gold[3]);p(4,4,54,1,W[4]);
      [[7,6,10,8,N[0]],[20,7,8,10,B.gold[1]],[31,6,12,6,B.blue[1]],[32,14,9,5,B.pink[1]],[46,6,9,11,N[0]],[9,16,8,3,B.leaf[1]]].forEach(function(q){p(q[0],q[1],q[2],q[3],q[4]);p(q[0]+(q[2]>>1),q[1],1,1,B.red[0]);});
      p(8,9,7,1,N[3]);p(8,11,5,1,N[3]);p(47,9,6,1,N[3]);p(47,11,6,1,N[3]);p(47,13,4,1,N[3]);}],
    frame:[20,16,function(p){p(1,1,18,14,W[3]);p(1,1,18,1,W[2]);p(3,3,14,10,N[0]);p(5,5,10,1,W[2]);p(5,7,10,1,N[2]);p(5,9,6,1,N[2]);p(13,9,2,2,B.red[0]);}],
    paint:[30,18,function(p){p(1,1,28,16,W[3]);p(1,1,28,1,W[2]);p(3,3,24,12,B.blue[1]);p(17,5,4,4,B.gold[1]);p(3,10,24,5,B.leaf[2]);p(6,8,8,3,B.leaf[3]);p(8,7,4,2,B.leaf[3]);p(19,9,6,2,B.leaf[3]);}],
    map:[44,22,function(p){p(1,1,42,20,W[3]);p(1,1,42,1,W[2]);p(3,3,38,16,B.green[3]);p(6,6,10,1,B.green[1]);p(6,9,6,1,B.green[1]);p(20,5,1,11,B.green[2]);p(24,13,3,4,B.gold[2]);p(29,10,3,7,B.gold[2]);p(34,6,3,11,B.gold[2]);p(6,13,4,3,B.red[0]);p(12,13,4,3,N[0]);}],
    clock:[16,16,function(p){p(4,1,8,14,W[3]);p(1,4,14,8,W[3]);p(2,2,12,12,W[3]);p(4,3,8,10,N[0]);p(3,4,10,8,N[0]);p(7,4,1,5,E);p(8,8,3,1,E);}],
    lamp:[10,18,function(p){p(2,1,6,2,W[4]);p(1,3,8,8,B.gold[1]);p(2,4,3,5,N[0]);p(1,3,1,8,W[4]);p(8,3,1,8,W[4]);p(1,11,8,2,W[4]);p(4,13,2,4,W[3]);}],
    exting:[10,20,function(p){p(2,6,6,12,B.red[0]);p(2,6,2,11,"#ec7a6c");p(7,6,1,12,B.red[1]);p(3,2,4,4,N[5]);p(6,2,3,2,N[5]);p(8,4,1,6,N[5]);p(3,10,4,3,N[0]);}],
    shelf:[60,56,function(p){p(1,1,58,53,D[1]);p(1,1,58,4,D[0]);p(1,5,58,1,E);p(1,6,3,48,D[2]);p(56,6,3,48,D[3]);
      var q=[B.red[0],B.blue[2],B.green[2],B.gold[2],B.purple[2],B.red[1],B.leaf[2],B.orange[2]],r=PX.rng(77);
      for(j=0;j<3;j++){var y=8+j*14;p(4,y,52,12,D[3]);for(i=5;i<54;){var w=3+Math.floor(r()*2),h=7+Math.floor(r()*4),c=q[Math.floor(r()*8)];if(r()<.1){i+=4;continue;}p(i,y+12-h,w,h,c);p(i,y+12-h,1,h,PX.tone(c).hi);p(i+1,y+15-h,w-1,1,B.gold[1]);i+=w;}p(4,y+12,52,2,D[0]);}
      p(1,51,58,3,D[2]);}],
    bossdesk:[86,42,function(p){PX.block(p,1,3,84,20,17,D);p(4,6,78,1,"#b57a48");p(5,26,22,11,D[1]);p(5,26,22,1,D[0]);p(59,26,22,11,D[1]);p(59,26,22,1,D[0]);p(14,30,5,2,B.gold[2]);p(68,30,5,2,B.gold[2]);p(29,26,28,12,D[3]);
      p(30,9,22,11,N[4]);p(30,9,22,9,N[3]);p(32,11,18,3,N[5]);p(38,15,6,2,N[5]);                       // 筆電
      p(8,8,11,11,N[0]);p(10,10,7,1,N[3]);p(10,12,7,1,N[3]);p(10,14,4,1,N[3]);p(12,7,11,3,B.gold[1]);
      p(66,12,7,6,S.terra[1]);p(66,12,7,1,S.terra[0]);p(64,5,11,7,B.leaf[2]);p(65,4,6,3,B.leaf[1]);p(69,10,5,2,B.leaf[3]);p(56,10,5,6,N[0]);p(56,10,5,1,W[4]);}],
    bosschair:[32,38,function(p){p(5,1,22,30,D[2]);p(6,1,20,2,D[0]);p(5,3,2,26,D[1]);p(8,5,16,24,D[1]);for(j=0;j<3;j++)for(i=0;i<3;i++)p(10+i*5,8+j*7,2,2,D[3]);p(2,18,4,14,D[2]);p(26,18,4,14,D[2]);p(2,18,4,2,D[0]);p(26,18,4,2,D[0]);p(8,30,16,6,D[3]);}],
    floorlamp:[20,50,function(p){p(4,1,12,10,B.gold[1]);p(2,7,16,5,B.gold[1]);p(4,1,4,10,N[0]);p(2,11,16,1,B.gold[2]);p(9,12,2,33,N[4]);p(5,44,10,4,N[5]);p(5,44,10,1,N[3]);}],
    counter:[92,46,function(p){var K=PX.tone(G.color);PX.block(p,1,9,90,16,20,PX.DESKW);p(1,9,90,13,W[0]);p(1,9,90,2,N[0]);p(1,21,90,2,W[1]);
      for(i=0;i<9;i++){p(3+i*10,26,8,14,W[3]);p(3+i*10,26,8,1,W[2]);p(3+i*10,26,1,14,W[2]);}p(1,41,90,3,W[4]);
      p(34,3,20,12,N[5]);p(36,5,16,8,B.blue[1]);p(36,5,16,2,B.blue[2]);p(42,15,4,3,N[4]);p(38,17,12,2,N[4]);
      p(66,12,12,7,N[0]);p(68,14,8,1,N[3]);p(68,16,5,1,N[3]);p(81,14,6,4,B.gold[2]);p(82,12,4,2,B.gold[1]);p(8,12,8,7,S.terra[1]);p(6,4,12,8,B.leaf[2]);p(7,3,6,4,B.leaf[1]);p(12,9,5,2,B.leaf[3]);
      p(38,29,16,9,K.b);p(38,29,16,1,K.hi);p(43,31,6,5,N[0]);}],
    sofa:[74,40,function(p){var K=B[hue||"blue"],a=K[1],b=K[2],d=K[3],f=K[4]||K[3];p(5,1,64,18,b);p(5,1,64,3,a);p(36,4,2,15,d);p(8,8,24,1,d);p(42,8,24,1,d);
      p(8,18,58,11,b);p(9,18,27,3,a);p(38,18,27,3,a);p(36,18,2,11,d);p(8,28,58,2,d);p(8,30,58,6,d);p(8,34,58,2,f);
      p(1,10,9,26,b);p(1,10,9,4,a);p(1,34,9,2,f);p(8,14,2,20,d);p(64,10,9,26,b);p(64,10,9,4,a);p(64,34,9,2,f);p(71,14,2,20,d);p(4,36,4,3,W[4]);p(66,36,4,3,W[4]);}],
    armchair:[32,38,function(p){p(4,1,24,16,W[3]);p(4,1,24,2,W[2]);p(7,4,18,13,B.orange[2]);p(7,4,18,2,B.orange[1]);p(6,17,20,9,B.orange[2]);p(7,17,18,3,B.orange[1]);p(6,25,20,2,B.orange[3]);
      p(1,14,6,3,W[2]);p(25,14,6,3,W[2]);p(2,17,3,19,W[3]);p(27,17,3,19,W[3]);p(5,27,22,3,W[4]);}],
    rack:[20,38,function(p){p(1,1,18,35,W[3]);p(1,1,18,2,W[2]);p(17,3,2,33,W[4]);[[4,B.blue[2]],[14,B.red[0]],[24,B.gold[2]]].forEach(function(q){p(3,q[0],13,8,q[1]);p(4,q[0]+1,11,2,N[0]);p(5,q[0]+4,5,3,PX.tone(q[1]).hi);p(3,q[0]+8,13,1,W[4]);});}],
    table:[36,28,function(p){p(16,15,4,9,W[4]);p(10,23,16,3,W[4]);p(6,2,24,16,W[2]);p(3,4,30,12,W[2]);p(1,6,34,7,W[2]);p(6,2,24,2,W[1]);p(3,4,30,2,W[1]);p(4,6,28,7,"#dcae70");p(1,12,34,2,W[3]);p(3,14,30,2,W[3]);p(6,16,24,2,W[3]);p(12,6,6,5,N[0]);p(13,7,4,2,W[4]);p(22,8,5,3,B.pink[1]);}],
    white:[84,28,function(p){p(1,1,82,24,N[3]);p(1,1,82,1,N[2]);p(3,3,78,19,N[0]);p(8,7,16,1,B.blue[2]);p(8,10,22,1,N[3]);p(8,13,18,1,N[3]);p(38,16,5,-8,B.leaf[2]);p(38,9,5,8,B.leaf[2]);p(45,12,5,5,B.gold[2]);p(52,6,5,11,B.blue[2]);p(64,7,10,8,B.pink[1]);p(66,9,6,1,B.pink[3]);p(20,23,40,3,N[2]);p(24,22,5,1,B.red[0]);p(32,22,5,1,B.blue[3]);}],
    fridge:[28,50,function(p){p(1,1,26,5,N[0]);p(1,6,26,42,N[1]);p(1,6,3,42,N[0]);p(24,6,3,42,N[2]);p(1,20,26,1,N[4]);p(1,46,26,2,N[3]);p(5,10,2,7,N[4]);p(5,24,2,10,N[4]);p(13,10,5,4,B.gold[1]);p(18,12,4,5,B.pink[1]);}],
    kitchen:[96,42,function(p){PX.block(p,1,8,94,14,18,PX.DESKW);p(1,8,94,12,N[1]);p(1,8,94,2,N[0]);for(i=0;i<4;i++){p(4+i*23,25,20,13,"#dcae70");p(4+i*23,25,20,1,W[1]);p(12+i*23,28,5,1,W[4]);}
      p(6,1,16,17,N[5]);p(6,1,16,2,N[3]);p(8,4,12,3,N[6]);p(18,5,1,1,B.red[0]);p(11,10,6,6,N[0]);p(12,11,4,1,W[4]);p(40,11,18,7,N[3]);p(42,12,14,5,N[2]);p(48,6,2,7,N[4]);p(70,9,4,8,B.red[0]);p(76,9,4,8,B.gold[2]);p(82,9,4,8,B.green[2]);}],
    pingpong:[90,56,function(p){p(6,40,4,14,N[5]);p(80,40,4,14,N[5]);p(1,1,88,40,B.green[3]);p(1,1,88,2,B.green[2]);p(3,3,84,1,N[0]);p(3,37,84,1,N[0]);p(3,3,1,35,N[0]);p(86,3,1,35,N[0]);p(3,20,84,1,N[0]);p(1,40,88,4,B.green[4]);p(43,0,3,44,N[2]);p(44,0,1,44,N[0]);p(18,10,6,6,B.red[0]);p(22,15,3,3,W[2]);p(64,26,6,6,B.blue[3]);p(56,14,2,2,B.gold[1]);}],
    massage:[34,42,function(p){p(5,1,24,24,D[1]);p(5,1,24,3,D[0]);p(9,5,16,18,D[2]);p(1,14,7,22,D[1]);p(26,14,7,22,D[1]);p(1,14,7,3,D[0]);p(26,14,7,3,D[0]);p(8,24,18,9,D[1]);p(8,24,18,3,D[0]);p(9,33,16,7,D[2]);p(28,18,3,3,B.blue[2]);}],
    bench:[120,40,function(p){PX.block(p,1,10,118,14,14,PX.WHITE);for(i=0;i<5;i++){p(5+i*23,26,19,9,N[1]);p(5+i*23,26,19,1,N[0]);p(12+i*23,29,5,1,N[4]);}
      [[8,B.purple[2]],[20,B.leaf[2]],[32,B.pink[2]],[44,B.gold[2]]].forEach(function(q){p(q[0]+2,3,4,5,N[1]);p(q[0],8,8,9,N[1]);p(q[0]+1,11,6,5,q[1]);p(q[0]+1,11,2,2,N[0]);});
      p(62,12,14,4,N[4]);p(66,2,5,10,N[5]);p(63,4,5,3,N[4]);p(84,4,20,12,N[5]);p(86,6,16,8,B.blue[1]);p(88,10,3,3,B.blue[3]);p(93,8,3,5,B.blue[3]);p(108,10,6,7,N[0]);}],
    cabinet:[28,46,function(p){p(1,1,26,6,N[1]);p(1,1,26,1,N[0]);p(1,7,26,37,N[2]);p(24,7,3,37,N[3]);for(i=0;i<3;i++){p(3,9+i*12,21,10,N[1]);p(3,9+i*12,21,1,N[0]);p(10,13+i*12,7,2,N[4]);}p(1,42,26,2,N[4]);}],
    backdrop:[150,58,function(p){p(1,1,148,3,N[4]);p(5,4,140,40,B.purple[1]);p(5,4,140,2,B.purple[0]);for(i=0;i<9;i++)p(12+i*16,6,2,38,B.purple[2]);p(1,44,148,12,B.purple[1]);p(1,44,148,1,B.purple[0]);p(1,54,148,2,B.purple[2]);p(2,4,2,50,N[4]);p(146,4,2,50,N[4]);}],
    softbox:[30,50,function(p){p(13,20,3,22,N[5]);p(6,42,18,2,N[5]);p(4,44,3,4,N[5]);p(23,44,3,4,N[5]);p(13,42,3,6,N[5]);p(1,1,28,20,N[5]);p(3,3,24,16,B.gold[1]);p(5,5,18,11,N[0]);}],
    camera:[28,44,function(p){p(13,18,3,10,N[5]);p(8,28,3,8,N[5]);p(5,36,3,6,N[5]);p(18,28,3,8,N[5]);p(21,36,3,6,N[5]);p(13,28,3,14,N[4]);p(3,5,20,14,N[5]);p(3,5,20,2,N[3]);p(8,1,8,4,N[5]);p(8,9,9,8,N[6]);p(10,11,5,4,B.blue[2]);p(10,11,2,1,N[0]);p(20,8,2,2,B.red[0]);}],
    crate:[34,30,function(p){PX.block(p,1,2,32,11,15,PX.DESKW);p(1,18,32,1,W[3]);p(1,23,32,1,W[3]);p(4,13,3,15,W[3]);p(27,13,3,15,W[3]);p(16,3,2,9,W[2]);}],
    carton:[36,28,function(p){p(5,8,26,18,W[2]);p(5,8,26,2,W[3]);p(5,8,3,18,W[1]);p(28,8,3,18,W[3]);p(1,3,14,6,W[1]);p(21,2,13,6,W[1]);p(12,9,12,4,W[4]);p(15,13,5,13,W[1]);p(22,19,5,3,W[3]);}],
    cone:[20,26,function(p){p(1,20,18,4,B.orange[3]);p(1,20,18,1,B.orange[2]);p(5,13,10,8,B.orange[2]);p(7,5,6,9,B.orange[2]);p(8,1,4,5,B.orange[2]);p(5,15,10,3,N[0]);p(7,8,6,3,N[0]);p(8,1,1,18,B.orange[1]);p(13,13,2,8,B.orange[3]);}],
    warn:[34,38,function(p){p(4,30,3,7,W[4]);p(27,30,3,7,W[4]);p(1,1,32,30,B.gold[2]);p(1,1,32,2,B.gold[1]);p(1,29,32,2,B.gold[3]);p(4,4,26,24,B.gold[1]);
      p(16,6,2,2,E);p(15,8,4,3,E);p(14,11,6,3,E);p(12,14,10,3,E);p(11,17,12,3,E);p(16,10,2,5,B.gold[2]);p(16,17,2,2,B.gold[2]);p(8,23,18,1,E);p(8,25,12,1,E);}],
    barrier:[62,32,function(p){p(6,16,4,15,W[3]);p(52,16,4,15,W[3]);p(1,2,60,8,N[0]);p(1,14,60,7,N[0]);for(i=0;i<8;i++){for(j=0;j<8;j++)p(1+i*8+Math.max(0,4-(j>>1)),2+j,4,1,B.red[0]);for(j=0;j<7;j++)p(1+i*8+(j>>1),14+j,4,1,B.red[0]);}p(6,1,4,3,B.gold[2]);p(52,1,4,3,B.gold[2]);}],
    planks:[52,20,function(p){[[2,2,44],[6,7,44],[1,12,46]].forEach(function(q){p(q[0],q[1],q[2],6,W[2]);p(q[0],q[1],q[2],1,W[1]);p(q[0],q[1]+4,q[2],2,W[3]);p(q[0]+8,q[1]+2,10,1,W[3]);p(q[0]+q[2]-3,q[1],3,6,W[1]);});}],
    bucket:[18,20,function(p){p(2,6,14,12,N[2]);p(2,6,3,12,N[0]);p(13,6,3,12,N[3]);p(2,4,14,3,N[1]);p(4,4,10,2,B.blue[2]);p(3,1,1,4,N[4]);p(14,1,1,4,N[4]);p(4,1,10,1,N[4]);p(6,10,2,6,B.blue[2]);}],
    lock:[18,20,function(p){p(4,2,3,8,N[3]);p(11,2,3,8,N[3]);p(5,1,8,3,N[3]);p(5,1,8,1,N[1]);p(4,3,1,6,N[1]);p(2,9,14,10,B.gold[2]);p(2,9,14,2,B.gold[1]);p(2,17,14,2,B.gold[3]);p(8,12,2,2,E);p(8,13,2,4,E);}],
    plus:[30,30,function(p){p(9,1,12,28,W[2]);p(5,3,20,24,W[2]);p(3,5,24,20,W[2]);p(1,9,28,12,W[2]);p(9,3,12,24,B.gold[0]);p(6,5,18,20,B.gold[0]);p(5,6,20,18,B.gold[0]);p(3,9,24,12,B.gold[0]);p(13,8,4,14,W[4]);p(8,13,14,4,W[4]);p(13,8,1,14,W[3]);}],
    tree:[72,88,function(p){p(29,58,14,24,W[3]);p(29,58,4,24,W[2]);p(39,58,4,24,W[4]);p(24,80,8,5,W[3]);p(40,80,8,5,W[4]);p(33,80,7,6,W[3]);p(35,62,2,12,W[4]);PX.leaves(p,36,48,30,17,90,5);PX.leaves(p,36,28,26,24,130,12);p(29,64,14,4,W[4]);}],
    tree2:[58,74,function(p){p(24,50,10,19,W[3]);p(24,50,3,19,W[2]);p(31,50,3,19,W[4]);p(20,67,6,4,W[3]);p(32,67,6,4,W[4]);PX.leaves(p,29,29,25,26,130,33);p(24,56,10,3,W[4]);}],
    bush:[40,30,function(p){PX.leaves(p,20,15,18,12,58,51);}],
    hedge:[74,28,function(p){PX.leaves(p,18,15,16,11,44,61);PX.leaves(p,54,15,18,11,48,67);PX.leaves(p,36,13,19,11,52,63);[[12,10],[24,16],[36,8],[48,15],[60,10],[42,19]].forEach(function(q,n){p(q[0]-1,q[1],4,2,n%2?N[0]:B.pink[1]);p(q[0],q[1]-1,2,4,n%2?N[0]:B.pink[1]);p(q[0],q[1],2,2,B.gold[2]);});}],
    flower:[12,14,function(p){var q=hue==="gold"?B.gold[1]:hue==="pink"?B.pink[1]:N[0];p(5,7,2,6,S.grass[4]);p(3,9,2,2,S.grass[3]);p(4,1,4,8,q);p(2,3,8,4,q);p(5,4,2,2,B.gold[3]);}]
  }[k];
  return PX.asset("prop_"+k+(hue?"_"+hue:"")+(k==="counter"?"|"+G.color:""),DEF[0],DEF[1],DEF[2]);
};
/* 長桌：任意寬度共用同一套畫法（會議桌、餐桌） */
PX.longTable=function(w,th){return PX.asset("table_long|"+w+"x"+th,w,th+16,function(p){
  p(5,th+4,5,11,PX.PAL.wood[4]);p(w-10,th+4,5,11,PX.PAL.wood[4]);PX.block(p,1,1,w-2,th,6,PX.DESKW);
  for(var i=0;i<w/40;i++)p(8+i*38,5+(i*7)%Math.max(4,th-9),16,1,PX.PAL.wood[2]);});};
PX.server=function(f){var N=PX.PAL.grey,B=PX.PAL;return PX.asset("rack_server_"+f,30,62,function(p){
  p(1,1,28,8,N[4]);p(1,1,28,2,N[3]);p(1,9,28,51,N[5]);p(1,9,2,51,N[4]);p(27,9,2,51,N[6]);
  for(var i=0;i<6;i++){var y=12+i*8;p(4,y,22,6,N[6]);p(4,y,22,1,N[4]);p(6,y+2,10,1,N[4]);p(6,y+4,10,1,N[4]);p(19,y+2,2,2,(i+f)%3?B.leaf[1]:B.gold[2]);p(22,y+2,2,2,(i*2+f)%3?B.leaf[2]:B.red[0]);}});};
PX.car=function(col){
  var K=PX.tone(col),N=PX.PAL.grey,B=PX.PAL,b=K.b,hi=K.hi===b?N[0]:K.hi,lo=K.lo===b?N[3]:K.lo;
  return PX.asset("car_"+col,64,36,function(p){
    p(15,1,30,5,b);p(16,1,28,2,hi);p(12,6,37,10,b);p(14,7,14,8,B.blue[1]);p(31,7,15,8,B.blue[1]);p(14,7,14,2,B.blue[0]);p(31,7,15,2,B.blue[0]);p(16,10,2,4,N[0]);p(34,10,2,4,N[0]);
    p(2,15,60,13,b);p(3,15,58,2,hi);p(1,18,62,8,b);p(1,25,62,4,lo);p(29,16,1,11,lo);p(24,19,3,1,lo);p(45,19,3,1,lo);
    p(58,18,5,4,B.gold[1]);p(1,18,3,4,B.red[0]);p(0,24,4,3,N[2]);p(60,24,4,3,N[2]);
    [13,46].forEach(function(x){p(x-6,24,14,7,PX.EDGE);p(x-5,23,12,11,N[6]);p(x-6,25,14,7,N[6]);p(x-3,26,8,6,N[2]);p(x-1,27,4,4,N[4]);p(x-3,26,3,1,N[0]);});
  });
};

/* ---------- 地毯：畫在地面層 ---------- */
PX.rug=function(p,x,y,w,h,C){
  p(x-1,y-1,w+2,h+2,PX.EDGE);p(x,y,w,h,C[1]);p(x+3,y+3,w-6,h-6,C[2]);p(x+5,y+5,w-10,h-10,C[0]);p(x+7,y+7,w-14,h-14,C[1]);
  for(var i=x+10;i<x+w-10;i+=8){p(i,y+3,3,2,C[2]);p(i,y+h-5,3,2,C[2]);p(i+1,y+11,2,1,C[0]);p(i+1,y+h-12,2,1,C[0]);}
  for(var j=y+10;j<y+h-8;j+=8){p(x+3,j,2,3,C[2]);p(x+w-5,j,2,3,C[2]);}
  for(j=y+1;j<y+h;j+=3){p(x-3,j,2,1,C[2]);p(x+w+1,j,2,1,C[2]);}
};
PX.roundRug=function(p,cx2,cy,rx,ry,C){
  [[0,PX.EDGE],[1,C[0]],[4,C[1]],[9,C[0]],[11,C[1]]].forEach(function(q){var a=rx-q[0],b=ry-q[0]*.7;for(var y=-Math.floor(b);y<=b;y++){var w=Math.round(a*Math.sqrt(1-y*y/(b*b)));p(cx2-w,cy+y,w*2,1,q[1]);}});
};

/* ---------- 牆面 ---------- */
/* 牆面：上緣陰影、壁面、木頭牆腳線，下方落地影 */
PX.face=function(p,x0,x1,y0,y1,C){
  var W=PX.PAL.wood,x;if(x1<=x0)return;
  p(x0,y0-1,x1-x0,y1-y0+2,PX.EDGE);p(x0,y0,x1-x0,y1-y0,C[0]);p(x0,y0,x1-x0,3,C[1]);p(x0,y0+3,x1-x0,1,C[2]);
  for(x=Math.ceil((x0+1)/32)*32;x<x1-1;x+=32)p(x,y0+4,1,y1-y0-11,C[1]);
  p(x0,y1-8,x1-x0,1,PX.EDGE);p(x0,y1-7,x1-x0,7,C[3]||W[3]);p(x0,y1-7,x1-x0,2,C[4]||W[2]);p(x0,y1-1,x1-x0,1,C[5]||W[4]);
  p(x0,y1+1,x1-x0,5,PX.SHADE);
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
