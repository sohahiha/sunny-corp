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
PX.plant=function(v){
  v=v||0;var T=PX.SC.terra,N=PX.PAL.grey,L=PX.PAL.leaf;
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

/* ---------- 幾何：地面範圍與牆 ----------
   top/bot 是地面看得到的範圍；face 是朝向鏡頭的牆面 [上緣, 下緣]。 */
PX.roomRect=function(k){var P=k==="lobby"?LOBBY:PLOTS[k];return {x:P.x*TS+16,y:P.y*TS+16,w:(P.w-1)*TS,h:(P.h-1)*TS};};
PX.area=function(k){var R=PX.roomRect(k);return {x:R.x,w:R.w,face:[R.y-(R.y<100?26:10),R.y+14],bot:R.y+R.h-6};};
PX.locked=function(k){return !plotOpen(k);};

/* 牆面：上緣陰影、壁面、木頭牆腳線，下方落地影 */
PX.face=function(p,x0,x1,y0,y1,C){
  var W=PX.PAL.wood,x;if(x1<=x0)return;
  p(x0,y0-1,x1-x0,y1-y0+2,PX.EDGE);p(x0,y0,x1-x0,y1-y0,C[0]);p(x0,y0,x1-x0,3,C[1]);p(x0,y0+3,x1-x0,1,C[2]);
  for(x=Math.ceil((x0+1)/32)*32;x<x1-1;x+=32)p(x,y0+4,1,y1-y0-11,C[1]);
  p(x0,y1-8,x1-x0,1,PX.EDGE);p(x0,y1-7,x1-x0,7,C[3]||W[3]);p(x0,y1-7,x1-x0,2,C[4]||W[2]);p(x0,y1-1,x1-x0,1,C[5]||W[4]);
  p(x0,y1+1,x1-x0,5,PX.SHADE);
};
PX.pillar=function(p,x,y0,y1){          // 門柱：木頂＋正面
  var W=PX.PAL.wood;
  p(x,y0-11,12,y1-y0+13,PX.EDGE);p(x+1,y0-10,10,10,W[2]);p(x+1,y0-10,10,2,W[1]);p(x+1,y0-10,2,10,W[1]);p(x+1,y0-1,10,1,PX.EDGE);
  p(x+1,y0,10,y1-y0+1,W[3]);p(x+1,y0,3,y1-y0+1,W[2]);p(x+9,y0,2,y1-y0+1,W[4]);p(x+12,y1-2,3,5,PX.SHADE);
};
PX.WALLC={hall:["#f3e2be","#d9c092","#fbf0d6"],dark:["#6d6a78","#504d5b","#7f7b88","#5a4636","#6f5743","#37291f"]};
PX.wallCols=function(type){var T=PX.theme(type);return [T.face,T.hue==="wood"||T.hue==="grey"?T.wallHi:PX.PAL[T.hue][Math.min(2,PX.PAL[T.hue].length-1)],PX.PAL.grey[0]];};
PX.tape=function(p,x,y,w,slope){        // 封條：黃黑斜紋
  for(var i=0;i<w;i++){var Y=Math.round(y+slope*i),d=Math.floor((i+1000)/5)%2;p(x+i,Y-1,1,8,PX.EDGE);p(x+i,Y,1,6,d?PX.PAL.gold[2]:PX.EDGE);if(d)p(x+i,Y,1,1,PX.PAL.gold[1]);}
};
PX.shut=function(p,g,y0,y1){            // 關著的雙開門＋封條
  var D=PX.DARKW,W=PX.PAL.wood,h=y1-y0,i;
  p(g+4,y0-1,56,h+2,PX.EDGE);p(g+6,y0+1,52,h,W[4]);
  for(i=0;i<2;i++){var x=g+8+i*25;p(x,y0+3,23,h-3,D[1]);p(x,y0+3,23,1,D[0]);p(x,y0+3,1,h-3,D[0]);p(x+3,y0+6,17,h-10,D[2]);p(i?x+2:x+19,y0+Math.round(h/2),2,4,PX.PAL.gold[2]);}
  PX.tape(p,g+2,y1-9,60,-(h-12)/60);p(g+37,y1-13,9,10,PX.EDGE);p(g+38,y1-12,7,8,PX.PAL.grey[0]);p(g+39,y1-10,5,1,PX.PAL.red[0]);p(g+39,y1-8,4,1,PX.PAL.grey[3]);
};

/* ---------- 地面層 ---------- */
PX.M=640;                               // 世界外圍多畫的草地，畫面比地圖寬時也不會露出空白
PX.paint=function(c){
  c.imageSmoothingEnabled=false;
  var p=PX.painter(c);
  PX.outdoor(c,p);PX.walls(c,p);PX.interior(c,p);
};
PX.outdoor=function(c,p){
  var M=PX.M,S=PX.SC,N=PX.PAL.grey,r=PX.rng(20261),i,x,y,L=-M,Wd=WORLD_W+M*2;
  PX.fill(c,L,L,Wd,WORLD_H+M*2,"grass",PX.season||"");
  function put(s,x,base){p(x-s.width*.32,base-5,s.width*.7,7,PX.SHADE);p(x-s.width*.22,base+2,s.width*.5,2,PX.SHADE);PX.put(c,s,x-s.width/2,base-s.height);}
  function free(x,y){return (x<0||x>WORLD_W||y<0)&&y<960||y>1130;}
  for(i=0;i<420;i++){x=L+r()*Wd;y=L+r()*(WORLD_H+M*2);if(y>980&&y<1110||x>20&&x<1450&&y>20&&y<1000)continue;PX.put(c,PX.item("flower",["white","gold","pink"][i%3]),x,y);}
  // 人行道、路緣石、道路
  PX.fill(c,L,996,Wd,24,"walk");p(L,995,Wd,1,S.walk[3]);p(L,1018,Wd,6,S.walk[2]);p(L,1018,Wd,2,S.walk[0]);p(L,1023,Wd,1,PX.EDGE);
  for(x=L;x<L+Wd;x+=32)p(x,1018,1,5,S.walk[3]);
  PX.fill(c,L,1024,Wd,68,"road");p(L,1024,Wd,3,S.road[3]);
  for(x=L;x<L+Wd;x+=40){if(x>640&&x<810)continue;p(x,1055,24,4,N[1]);p(x,1058,24,1,N[2]);}
  p(L,1028,Wd,1,S.road[0]);p(L,1088,Wd,1,S.road[0]);
  for(i=0;i<5;i++){x=Math.round(21*TS+i*TS*.8);p(x,1030,15,56,N[1]);p(x,1030,15,1,N[0]);p(x,1085,15,1,N[2]);for(var n=0;n<5;n++)p(x+Math.floor(r()*12),1032+Math.floor(r()*50),2,1,S.road[0]);}
  p(L,1092,Wd,1,PX.EDGE);p(L,1093,Wd,5,S.walk[1]);p(L,1093,Wd,2,S.walk[0]);p(L,1098,Wd,1,S.walk[3]);
  // 導盲磚
  for(x=704;x<768;x+=8)for(y=998;y<1016;y+=6){p(x,y,8,6,PX.PAL.gold[2]);p(x+2,y+1,3,2,PX.PAL.gold[1]);p(x+7,y,1,6,PX.PAL.gold[3]);p(x,y+5,8,1,PX.PAL.gold[3]);}
  // 樹：建築四周與畫面外圍，依遠近排列
  var T=[];[[-8,150],[-4,330],[-10,545],[-6,770],[-8,950],[1480,140],[1476,350],[1482,575],[1478,800],[1480,960],[60,22],[260,14],[470,20],[720,10],[930,22],[1150,12],[1360,20]].forEach(function(q,i){T.push([q[0],q[1],i%2]);});
  for(i=0;i<110;i++){x=L+r()*Wd;y=L+60+r()*(WORLD_H+M*2-80);if(free(x,y-20)&&!(x>-70&&x<WORLD_W+70&&y>-60&&y<1130))T.push([x,y,i%3?0:1]);}
  T.sort(function(a,b){return a[1]-b[1];}).forEach(function(q){put(PX.item(q[2]?"tree2":"tree"),Math.round(q[0]),Math.round(q[1]));});
};
PX.gates=function(){                    // 所有門口：[x, 上緣, 下緣, 房間]
  var out=[];floorKeys(curFloor()).forEach(function(k){PLOTS[k].doors.forEach(function(d){var low=d[1]!==PLOTS[k].y;out.push({x:d[0]*TS,y0:d[1]*TS+(low?20:6),y1:d[1]*TS+(low?44:30),k:k,shut:PX.locked(k),low:low});});});
  out.push({x:704,y0:806,y1:830,k:"lobby"});return out;
};
PX.walls=function(c,p){
  var C=PX.SC.cap,W=PX.PAL.wood,N=PX.PAL.grey,B=PX.PAL,x,i,areas=floorKeys(curFloor()).concat("lobby").map(PX.area);
  var halls=[{x:64,w:1344,face:[404,428],bot:476},{x:64,w:1344,face:[724,748],bot:796},{x:704,w:64,face:[54,94],bot:808}];
  // 落地影與屋身
  p(38,40,1412,958,PX.SHADE);p(31,31,1410,962,PX.EDGE);p(32,32,1408,926,C[1]);
  for(x=48;x<1440;x+=64){p(x+7,37,9,1,C[2]);p(x+30,961-14,7,1,C[2]);}
  // 外框木樑
  p(32,32,1408,7,W[2]);p(32,32,1408,2,W[1]);p(32,38,1408,1,PX.EDGE);p(32,39,6,919,W[2]);p(32,39,2,919,W[1]);p(38,39,1,919,PX.EDGE);p(1434,39,6,919,W[3]);p(1438,39,2,919,W[4]);p(1433,39,1,919,PX.EDGE);
  for(x=96;x<1440;x+=96){p(x,32,1,7,W[3]);p(x+20,35,18,1,W[3]);}
  // 牆頂的亮面與暗面
  areas.concat(halls).forEach(function(a){
    var t=a.face[0];p(a.x-4,t-4,a.w+8,a.bot-t+8,C[2]);p(a.x+a.w,t-4,5,a.bot-t+9,C[0]);p(a.x-4,a.bot,a.w+9,5,C[0]);
    p(a.x-1,t-1,a.w+2,a.bot-t+2,PX.EDGE);});
  // 走道地面
  halls.forEach(function(a){PX.fill(c,a.x,a.face[0],a.w,a.bot-a.face[0],"hall");});
  // 房間地面
  floorKeys(curFloor()).concat("lobby").forEach(function(k){
    var a=PX.area(k),r=G.rooms[k],f=k==="lobby"?PX.FLOOR.lobby:PX.locked(k)?["concrete"]:r?PX.FLOOR[r.type]:["oak"];
    PX.fill(c,a.x,a.face[0],a.w,a.bot-a.face[0],f[0],f[1]);p(a.x,a.face[1],6,a.bot-a.face[1],PX.SHADE);p(a.x+6,a.face[1],0,0,PX.SHADE);
  });
  p(64,428,5,48,PX.SHADE);p(64,748,5,48,PX.SHADE);p(704,94,5,310,PX.SHADE);p(704,476,5,248,PX.SHADE);
  // 牆面：先整面，再開門
  function hallFace(y0,y1){PX.face(p,64,704,y0,y1,PX.WALLC.hall);PX.face(p,768,1408,y0,y1,PX.WALLC.hall);}
  hallFace(404,428);hallFace(724,748);PX.face(p,704,768,54,94,PX.WALLC.hall);
  floorKeys(curFloor()).concat("lobby").forEach(function(k){var a=PX.area(k),r=G.rooms[k];PX.face(p,a.x,a.x+a.w,a.face[0],a.face[1],k==="lobby"?PX.WALLC.hall:PX.locked(k)?PX.WALLC.dark:r?PX.wallCols(r.type):PX.WALLC.hall);});
  var gates=PX.gates();
  gates.forEach(function(g){
    if(g.shut){if(g.low)PX.shut(p,g.x,g.y0,g.y1);return;}
    PX.fill(c,g.x,g.y0-12,64,g.y1-g.y0+19,"hall");
    p(g.x,g.y0+4,64,7,PX.EDGE);p(g.x,g.y0+5,64,5,W[2]);p(g.x,g.y0+5,64,1,W[1]);p(g.x+21,g.y0+5,1,5,W[3]);p(g.x+42,g.y0+5,1,5,W[3]);     // 門檻
    PX.pillar(p,g.x-10,g.y0,g.y1);PX.pillar(p,g.x+62,g.y0,g.y1);
  });
  // 走道轉角柱
  [[404,428],[724,748]].forEach(function(q){PX.pillar(p,694,q[0],q[1]);PX.pillar(p,766,q[0],q[1]);});
  // 南側外牆：木板、窗戶、花台
  PX.face(p,32,704,958,992,["#eacb95","#cfa468","#f6e0b4"]);PX.face(p,768,1440,958,992,["#eacb95","#cfa468","#f6e0b4"]);
  for(i=0;i<14;i++){x=62+i*98;if(x>640&&x<770)continue;p(x,963,48,19,PX.EDGE);p(x+1,964,46,17,W[3]);p(x+3,966,20,13,B.blue[1]);p(x+25,966,20,13,B.blue[1]);p(x+3,966,20,3,B.blue[2]);p(x+25,966,20,3,B.blue[2]);p(x+6,971,2,6,B.blue[0]);p(x+9,970,2,5,B.blue[0]);p(x+28,971,2,6,B.blue[0]);p(x-1,980,50,3,W[1]);}
  [110,306,502,894,1090,1286].forEach(function(x){var s=PX.item("hedge");p(x-30,994,66,5,PX.SHADE);PX.put(c,s,x-37,970);});
  // 大門
  PX.fill(c,704,936,64,60,"hall");p(704,946,64,1,"#cfb488");
  p(706,958,60,28,PX.EDGE);p(707,959,58,26,PX.tone(G.color).lo);p(710,962,52,20,PX.tone(G.color).b);for(x=712;x<760;x+=4)p(x,962,1,20,PX.tone(G.color).hi);
  p(704,990,64,5,W[3]);p(704,990,64,1,W[1]);PX.pillar(p,694,952,992);PX.pillar(p,766,952,992);
};
PX.interior=function(c,p){
  var N=PX.PAL.grey,B=PX.PAL,W=B.wood,S=PX.SC;
  function wall(s,x,y){PX.put(c,s,x,y);}
  // 走道牆上的裝飾
  wall(PX.item("board"),268,403);wall(PX.item("frame"),420,407);wall(PX.item("clock"),650,407);wall(PX.item("paint"),1024,405);wall(PX.item("exting"),812,406);wall(PX.item("frame"),1360,407);
  wall(PX.item("paint"),290,725);wall(PX.item("exting"),420,726);wall(PX.item("board"),606,723);wall(PX.item("frame"),1010,727);wall(PX.item("clock"),1130,727);
  [[352,150],[352,320],[696,200],[776,200],[1088,150],[1088,320],[352,620],[1088,620],[56,440],[1410,440],[56,760],[1410,760]].forEach(function(q){wall(PX.item("lamp"),q[0]-5,q[1]);});
  floorKeys(curFloor()).forEach(function(k){
    var a=PX.area(k),r=G.rooms[k],R=PX.roomRect(k),x,y,i,g=PX.rng(k.slice(-2).charCodeAt(0)*37+k.slice(-2).charCodeAt(1)*101);
    if(PX.locked(k)){
      var C=S.conc,fh=a.face[1]-a.face[0];PX.tape(p,a.x,a.face[0]+(fh>30?5:3),a.w,(fh>30?18:7)/a.w);
      for(i=0;i<5;i++){x=a.x+20+g()*(a.w-60);y=a.face[1]+16+g()*(a.bot-a.face[1]-44);var sw=9+g()*8;for(var q=-4;q<=4;q++){var hw=Math.round(sw*Math.sqrt(1-q*q/20)+(q%2?1:-1));p(x-hw+8,y+q,hw*2,1,C[3]);}p(x+4,y-1,6,2,C[2]);}                        // 汙漬
      for(i=0;i<3;i++){x=a.x+24+g()*(a.w-70);y=a.face[1]+20+g()*(a.bot-a.face[1]-60);for(var n=0;n<22;n++){p(x,y,2,1,C[4]);p(x,y+1,1,1,C[0]);x+=g()<.75?1:-1;y+=g()<.7?1:0;if(n===10)p(x+2,y,5,1,C[4]);}}   // 裂縫
      for(i=0;i<16;i++)p(a.x+10+g()*(a.w-20),a.face[1]+10+g()*(a.bot-a.face[1]-16),2+g()*2,2,g()<.5?W[3]:C[0]);
      p(a.x+6,a.face[1]+6,10,a.bot-a.face[1]-6,"rgba(47,36,51,.14)");
    }else if(!r){
      var x0=a.x+12,x1=a.x+a.w-12,y0=a.face[1]+12,y1=a.bot-10;
      function dash(x,y,w,h){p(x+1,y+1,w,h,S.oak[3]);p(x,y,w,h,N[0]);}
      for(x=x0;x<x1-4;x+=14){dash(x,y0,Math.min(8,x1-x),2);dash(x,y1-2,Math.min(8,x1-x),2);}
      for(y=y0;y<y1-4;y+=14){dash(x0,y,2,Math.min(8,y1-y));dash(x1-2,y,2,Math.min(8,y1-y));}
    }else if(r.type==="boss"){
      PX.rug(p,R.x+22,R.y+42,146,74,[B.gold[2],B.red[0],B.red[1]]);
      wall(PX.item("frame"),R.x+154,R.y-7);wall(PX.item("map"),R.x+177,R.y-9);
    }else if(r.type==="meeting")wall(PX.item("white"),R.x+12,R.y-16);
    else if(r.type==="hr")wall(PX.item("frame"),R.x+R.w-26,R.y-6);
    else if(r.type==="lounge")PX.roundRug(p,R.x+R.w*.32,R.y+R.h*.62,46,20,[B.leaf[2],B.leaf[1]]);
    else if(ROOMS[r.type].office){
      wall(PX.item("frame"),R.x+22,R.y-8);
      seatSlots(k).forEach(function(s,j){if(j>=seatCount(k,r.lv||1))PX.corners(c,s.dx*TS-20,s.dy*TS-6,40,24,7,2,PX.theme(r.type).hue==="wood"?PX.PAL.wood[2]:PX.theme(r.type).seam);});     // 還沒啟用的座位
    }
  });
  // 大廳：圓地毯
  var L=PX.roomRect("lobby");PX.roundRug(p,L.x+230,L.y+94,44,18,[B.orange[3],B.orange[2]]);
  wall(PX.item("paint"),L.x+246,L.y-7);if(PX.plusFloor)PX.plusFloor(c,p,wall);
  // 家具與裝飾的接觸陰影
  PX.propList=PX.props();
  PX.propList.forEach(function(o){if(o.noShade)return;var s=o.s;p(o.x+3,o.base-4,s.width-2,6,PX.SHADE);p(o.x+6,o.base+2,s.width-8,1,PX.SHADE);});
};

/* ---------- 擺放：每件家具記錄底部位置，之後和人物一起依前後順序畫 ---------- */
PX.props=function(){
  var out=[];
  function add(s,cx2,base,o){var q={s:s,x:Math.round(cx2-s.width/2),y:Math.round(base-s.height),base:Math.round(base)};if(o)for(var i in o)q[i]=o[i];out.push(q);return q;}
  // 走道：只靠牆放，人物走在前面，不會被擋住
  add(PX.plant(0),90,436);add(PX.item("cooler"),350,434);add(PX.plant(1),482,434);add(PX.plant(0),1384,436);add(PX.item("vending"),1108,434);add(PX.bin(),1136,434);add(PX.plant(1),1000,434);
  add(PX.plant(0),90,756);add(PX.plant(1),1384,756);add(PX.item("rack"),470,754);add(PX.item("cooler"),1176,754);add(PX.plant(1),862,754);
  floorKeys(curFloor()).forEach(function(k){
    var r=G.rooms[k],R=PX.roomRect(k),a=PX.area(k),x1=R.x+R.w,b=a.bot,i,n;
    if(PX.locked(k)){
      var v="T1 T4 T2 T3 M1 M4 L1 L4".split(" ").indexOf(k.slice(-2)),small=PLOTS[k].h<8;
      if(small){add(PX.item("warn"),R.x+26,b-8);add(PX.item(v%2?"crate":"carton"),x1-28,b-8);return;}
      add(PX.item("warn"),v%2?x1-34:R.x+34,R.y+58);add(PX.item(v%2?"barrier":"planks"),v%2?R.x+48:x1-44,b-10);
      add(PX.item(v%2?"carton":"crate"),v%2?x1-32:R.x+30,b-12);add(PX.item("cone"),v%2?x1-64:R.x+62,b-8);add(PX.item("bucket"),v%2?R.x+24:x1-24,R.y+50);return;
    }
    if(!r)return;
    var T=PX.theme(r.type),lv=r.build&&r.lv===0?1:r.lv,mx=R.x+R.w/2;
    if(ROOMS[r.type].office){
      n=seatCount(k,r.lv||1);
      seatSlots(k).forEach(function(s,j){
        if(j>=n){return;}
        var x=s.dx*TS,y=s.dy*TS;add(PX.desk(j%4),x,y+18,{desk:{k:k,i:j,x:x,y:y}});add(PX.chair(T),s.x*TS,s.y*TS+25);
      });
      add(PX.plant(1),x1-20,R.y+46);add(PX.plant(0),R.x+24,b-8);add(PX.bin(),x1-20,b-8);
      return;
    }
    if(r.type==="boss"){
      add(PX.item("shelf"),R.x+36,R.y+38);add(PX.item("bosschair"),R.x+93,R.y+43);add(PX.item("bossdesk"),R.x+94,R.y+88);
      add(PX.item("floorlamp"),R.x+156,R.y+86);add(PX.plant(0),x1-20,b-4);add(PX.plant(2),x1-20,R.y+40);add(PX.item("cabinet"),R.x+17,b-3);
    }
    if(r.type==="meeting"){
      var seats=4+lv*2,cols=seats/2,tw=Math.round(Math.min(R.w-60,90+lv*40)/2)*2,cy=R.y+R.h/2+14;
      for(i=0;i<cols;i++){var X=mx-tw/2+tw*(i+.5)/cols;add(PX.seat("purple"),X,cy-12);add(PX.seat("purple",1),X,cy+32);}
      add(PX.longTable(tw,26),mx,cy+18);add(PX.plant(1),x1-20,b-6);
    }
    if(r.type==="pantry"){
      add(PX.item("kitchen"),R.x+56,R.y+42);add(PX.item("fridge"),x1-20,R.y+44);
      for(i=0;i<lv+1;i++){X=R.x+R.w*(i+1)/(lv+2);var ty=R.y+R.h*.78;add(PX.seat("gold"),X,ty-10);add(PX.item("table"),X,ty+8);}
    }
    if(r.type==="lounge"){
      add(PX.item("sofa","green"),R.x+R.w*.32,R.y+R.h*.52);add(PX.item("table"),R.x+R.w*.32,R.y+R.h*.52+24);add(PX.item("massage"),R.x+28,R.y+48);
      if(lv>=2)add(PX.item("pingpong"),x1-60,b-12);add(PX.plant(0),x1-22,R.y+50);if(lv>=3)add(PX.plant(1),R.x+20,b-6);
    }
    if(r.type==="lab")for(i=0;i<lv+1;i++){for(n=0;n<Math.max(1,Math.floor((R.w-20)/130));n++)add(PX.item("bench"),R.x+74+n*128,R.y+44+i*((R.h-50)/(lv+1)));}
    if(r.type==="server"){n=lv*2+1;for(i=0;i<n;i++)add(PX.server(0),R.x+12+(R.w-24)*(i+.5)/n,R.y+74,{rack:i});if(R.h>200)for(i=0;i<n;i++)add(PX.server(0),R.x+12+(R.w-24)*(i+.5)/n,R.y+180,{rack:i+3});}
    if(r.type==="hr"){X=R.x+R.w*.4;var dy=R.y+R.h*.45;add(PX.desk(3),X,dy+16);add(PX.chair(T),X,dy+42);for(i=0;i<lv+1;i++)add(PX.item("cabinet"),x1-20-i*28,R.y+44);add(PX.seat("orange"),R.x+20,b-6);add(PX.seat("orange"),R.x+44,b-6);add(PX.plant(1),x1-20,b-6);}
    if(r.type==="media"){add(PX.item("backdrop"),mx,R.y+72);add(PX.item("softbox"),R.x+34,R.y+R.h*.62);add(PX.item("softbox"),x1-34,R.y+R.h*.62);add(PX.item("camera"),mx,R.y+R.h*.75);add(PX.plant(1),x1-20,b-6);add(PX.item("crate"),R.x+28,b-8);}
    if(r.type==="canteen"){
      for(i=0;i<Math.floor((R.w-8)/98);i++)add(PX.item("kitchen"),R.x+54+i*98,R.y+42);
      var rows=lv+1,gap=(R.h-66)/rows;for(i=0;i<rows;i++){var y=R.y+78+i*gap;for(n=0;n<5;n++)add(PX.seat("orange"),R.x+45+n*((R.w-90)/4),y-4);add(PX.longTable(Math.round((R.w-60)/2)*2,14),mx,y+14);}
    }
  });
  if(PX.plusProps)PX.plusProps(add);
  var L=PX.roomRect("lobby");
  add(PX.chair(PX.theme("open")),L.x+30,L.y+50);add(PX.item("counter"),L.x+52,L.y+82);add(PX.plant(1),L.x+20,L.y+118);
  add(PX.item("rack"),L.x+92,L.y+40);add(PX.item("sofa","blue"),L.x+232,L.y+58);add(PX.item("armchair"),L.x+186,L.y+114);add(PX.item("table"),L.x+230,L.y+102);add(PX.plant(0),L.x+270,L.y+120);
  return out;
};

/* ---------- 縮小顯示：不混色，逐點挑代表色，描邊優先保留 ---------- */
PX.mip=function(s,z){
  var key=Math.round(z*1000),m=s.mips||(s.mips={});if(m[key])return m[key];
  var w=s.width,h=s.height,W=Math.max(1,Math.round(w*z)),H=Math.max(1,Math.round(h*z)),o=document.createElement("canvas");o.width=W;o.height=H;
  var src=new Uint32Array(s.getContext("2d").getImageData(0,0,w,h).data.buffer),c=o.getContext("2d"),im=c.createImageData(W,H),dst=new Uint32Array(im.data.buffer);
  var e=hexRGB(PX.EDGE),u=hexRGB(PX.OUT),E=(255<<24|e[2]<<16|e[1]<<8|e[0])>>>0,U=(255<<24|u[2]<<16|u[1]<<8|u[0])>>>0,half=z<=.51;
  for(var y=0;y<H;y++){var a=Math.min(h-1,Math.floor((y+.01)/z)),b=Math.min(h-1,Math.ceil((y+1)/z-.01)-1);
    for(var x=0;x<W;x++){
      var l=Math.min(w-1,Math.floor((x+.01)/z)),r=Math.min(w-1,Math.ceil((x+1)/z-.01)-1),mid=Math.min(h-1,Math.floor((y+.5)/z))*w+Math.min(w-1,Math.floor((x+.5)/z)),v=src[mid],n=0,k=0;
      for(var j=a;j<=b;j++)for(var i=l;i<=r;i++){var q=src[j*w+i];if(q===E||q===U){n++;k=q;}}
      // 整條描邊只要有一列（或一欄）落在這格就保留
      if(n>=2&&(half||n>=Math.min(b-a+1,r-l+1)))v=k;
      dst[y*W+x]=v;
    }}
  c.putImageData(im,0,0);return m[key]=o;
};
PX.put=function(c,s,x,y,flip){
  var z=CAM.z*DPR,w=s.width,h=s.height;
  if(c===cx&&z<.999){x=Math.round(x*z)/z;y=Math.round(y*z)/z;s=PX.mip(s,z);w=s.width/z;h=s.height/z;}
  else if(c!==cx||z===Math.round(z)){x=Math.round(x);y=Math.round(y);}
  if(!flip){c.drawImage(s,x,y,w,h);return;}
  c.save();c.translate(x+w,y);c.scale(-1,1);c.drawImage(s,0,0,w,h);c.restore();
};

/* ---------- 接到原本的繪圖流程 ---------- */
buildStatic=function(){
  OFF.staticKey=staticKey();buildGrid();if(PX.beforeStatic)PX.beforeStatic();
  var M=PX.M,s=PX.layer=document.createElement("canvas");s.width=WORLD_W+M*2;s.height=WORLD_H+M*2;
  var c=s.getContext("2d",{willReadFrequently:true});c.translate(M,M);PX.paint(c);
};
drawOffice=function(dt,gm){
  OFF.t+=dt;
  if(OFF.staticKey!==staticKey())buildStatic();
  if(G.started||G.demo)updatePeople(dt,gm);
  var c=cx,z=CAM.z;
  c.setTransform(1,0,0,1,0,0);c.imageSmoothingEnabled=false;c.fillStyle=PX.SC.grass[2];c.fillRect(0,0,cv.width,cv.height);
  c.setTransform(DPR*z,0,0,DPR*z,DPR*(VIEW.w/2-CAM.x*z),DPR*(VIEW.h/2-CAM.y*z));
  PX.put(c,PX.layer,-PX.M,-PX.M);
  PX.icons=[];
  // 家具與人物依腳底位置排序，前後遮擋才會正確
  var who={},by={},items=[];
  OFF.people.forEach(function(p){if(p.kind==="staff"&&p.sit)who[p.sid]=1;});
  G.staff.forEach(function(s){if(s.seat)by[s.seat.k+s.seat.i]=s;});
  PX.propList.forEach(function(o){items.push({y:o.base,o:o});});
  OFF.people.forEach(function(p){if(!p.hidden)items.push({y:p.y+(p.sit&&!p.moving?4:10),p:p});});
  items.sort(function(a,b){return a.y-b.y;});
  items.forEach(function(q){
    if(q.p){drawPerson(c,q.p);return;}
    var o=q.o,s=o.s;
    if(o.rack!=null)s=PX.server(Math.floor(OFF.t*3+o.rack*1.7)%3);
    PX.put(c,s,o.x,o.y);
    if(o.desk){var d=o.desk,u=by[d.k+d.i],on=u&&who[u.id]&&!G.rooms[d.k].build;PX.put(c,PX.monitor(on?u.role:null,on?Math.floor(OFF.t*1.5+u.id)%3:0),d.x-16,d.y-29);}
  });
  floorKeys(curFloor()).forEach(function(k){if(G.rooms[k]&&G.rooms[k].build)PX.building(c,k);});
  if(curFloor()===1)drawCars(c);
  if(PX.weather)PX.weather(c,dt);
  drawLabels(c);
  c.setTransform(DPR,0,0,DPR,0,0);
  var t=G.clock,tint=null;
  if(t<510)tint="rgba(255,226,160,"+(.1*(510-t)/60)+")";
  else if(t>1050)tint="rgba(70,80,130,"+(.16*Math.min(1,(t-1050)/180))+")";
  if(tint){c.fillStyle=tint;c.fillRect(0,0,VIEW.w,VIEW.h);}
};
drawCars=function(c){                   // 出車規則與原本相同，只換車子的圖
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
};

/* ---------- 名牌與告示：用螢幕大小畫，縮放時文字都清楚 ---------- */
PX.FONT="'Noto Sans TC',sans-serif";
PX.onScreen=function(c,x,y,f){var z=CAM.z,s=(z*DPR>=2?1.5:1)/z;c.save();c.translate(Math.round(x*z)/z,Math.round(y*z)/z);c.scale(s,s);c.textAlign="center";c.textBaseline="middle";f();c.restore();};
PX.sign=function(c,x,y,text,o){         // 木牌
  var W=PX.PAL.wood;o=o||{};
  PX.onScreen(c,x,y,function(){
    c.font="700 "+(o.size||12.5)+"px "+PX.FONT;var w=2*Math.ceil((c.measureText(text).width+22)/2),h=o.h||24;
    if(o.icon){var s=PX.item(o.icon);c.fillStyle=PX.EDGE;c.fillRect(-w/2+8,-h/2-6,2,8);c.fillRect(w/2-10,-h/2-6,2,8);c.drawImage(s,-s.width/2,-h/2-s.height+5);}
    if(o.dark)PX.box(c,-w/2,-h/2,w,h,W[2],W[3],W[4]);else PX.box(c,-w/2,-h/2,w,h,W[2],PX.PAL.gold[0],W[1]);
    c.fillStyle=o.dark?PX.PAL.gold[0]:PX.EDGE;c.fillText(text,0,0);
  });
};
drawLabels=function(c){
  PX.icons.forEach(function(f){f();});PX.icons=[];
  if(CAM.z<.4)return;
  var W=PX.PAL.wood,N=PX.PAL.grey;
  if(PX.hover&&PX.hover!==OFF.sel)PX.ring(c,PX.hover,2,N[0]);
  if(OFF.sel)PX.ring(c,OFF.sel,4,PX.PAL.gold[2],PX.PAL.gold[0]);
  floorKeys(curFloor()).forEach(function(k){
    var r=G.rooms[k],R=PX.roomRect(k),mx=R.x+R.w/2,a=PX.area(k);
    if(PX.locked(k)){
      PX.sign(c,mx,a.face[1]-8,"未租用",{dark:1,icon:"lock"});
      PX.onScreen(c,mx,(a.face[1]+a.bot)/2+4,function(){c.font="700 12px "+PX.FONT;var t=STAGES[PLOTS[k].stage].name+"可用";c.fillStyle=PX.SC.conc[4];c.fillText(t,1,1);c.fillStyle=N[1];c.fillText(t,0,0);});
      return;
    }
    if(!r){
      var my=(a.face[1]+a.bot)/2;
      PX.onScreen(c,mx,my-2,function(){c.drawImage(PX.item("plus"),-15,-28);});
      PX.sign(c,mx,my+16/CAM.z,isBigPlot(k)?"空房間（大）":"空房間（小）");return;
    }
    var T=ROOMS[r.type],sub=r.type==="boss"?"":"Lv."+(r.build?r.build.to:r.lv),full=false;
    if(T.office&&!r.build){var n=seatedIn(k).length,m=seatCount(k,r.lv);sub+="・"+n+"/"+m;full=n>=m;}
    PX.plate(c,mx,R.y+7,T.name,sub,PX.theme(r.type).wall,full);
  });
  PX.plate(c,(LOBBY.x+LOBBY.w/2)*TS,LOBBY.y*TS+23,curFloor()>1?curFloor()+" 樓電梯廳":"大廳","",PX.tone(G.color).b,false);
  // 大廳招牌：公司名稱
  var L=PX.roomRect("lobby"),K=PX.tone(G.color);
  PX.onScreen(c,L.x+48,L.y+6,function(){
    c.font="900 14px "+PX.FONT;var t=G.name.slice(0,6),w=2*Math.ceil((c.measureText(t).width+20)/2);
    PX.box(c,-w/2,-24,w,25,K.b,PX.PAL.gold[0],K.hi);c.fillStyle=K.dk;c.fillText(t,0,-11.5);
  });
};
PX.plate=function(c,x,y,text,sub,edge,full){
  PX.onScreen(c,x,y,function(){
    c.textAlign="left";c.font="700 12.5px "+PX.FONT;var tw=Math.ceil(c.measureText(text).width),sw=0;
    c.font="700 12px "+PX.FONT;if(sub)sw=Math.ceil(c.measureText(sub).width)+12;
    var w=2*Math.ceil((tw+sw+22)/2),L=-w/2;
    PX.box(c,L,-25,w,25,edge,PX.PAL.gold[0],PX.PAL.wood[1]);
    if(full){c.fillStyle=PX.PAL.gold[2];c.fillRect(L+tw+17,-20,sw-3,14);c.fillRect(L+tw+18,-21,sw-5,16);}
    c.fillStyle=PX.EDGE;c.font="700 12.5px "+PX.FONT;c.fillText(text,L+11,-12.5);
    if(sub){c.font="700 12px "+PX.FONT;if(!full)c.fillStyle=PX.PAL.wood[4];c.fillText(sub,L+tw+21,-12.5);}
  });
};
