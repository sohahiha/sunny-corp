"use strict";
/* ================= 像素畫面：可以自己擺的家具、地板 =================
   data-furn.js 裡每一種家具的畫法。沿用 pixel.js 的色票與 pixel-scene.js 的零件，光從左上來、描邊 PX.EDGE。
   一格 32 像素；圖的寬度不超過佔的格數，高度可以往上超出（3/4 俯視）。在 pixel-build.js、pixel-plus.js 之後載入。 */

/* ---------- 單件素材：PX.fi(名稱, 色系) ---------- */
PX.FI={
  printer:[30,42,function(p,N,B,W){PX.block(p,1,10,28,10,20,PX.WHITE);p(3,5,24,7,N[2]);p(3,5,24,2,N[1]);p(6,1,18,5,N[0]);p(8,3,10,1,N[3]);p(18,13,8,4,N[5]);p(20,14,4,1,B.green[2]);p(4,22,22,4,N[5]);p(6,23,18,2,N[0]);p(4,29,22,1,N[3]);p(4,34,22,1,N[3]);p(13,31,4,1,N[4]);p(13,36,4,1,N[4]);p(3,40,4,1,N[6]);p(23,40,4,1,N[6]);}],
  divider:[62,44,function(p,N,B,W){[0,1].forEach(function(i){var x=2+i*29;p(x,1,28,36,W[3]);p(x,1,28,2,W[2]);p(x+2,3,24,32,B.green[2]);p(x+2,3,24,2,B.green[1]);p(x+2,3,2,32,B.green[1]);for(var y=0;y<5;y++)for(var a=0;a<4;a++)p(x+6+a*5,8+y*5,2,2,B.green[3]);p(x+2,33,24,2,B.green[3]);});p(30,2,2,35,W[4]);p(4,37,4,6,W[4]);p(29,37,4,6,W[4]);p(54,37,4,6,W[4]);}],
  dividerSide:[14,82,function(p,N,B,W){p(3,1,8,46,W[3]);p(3,1,8,2,W[2]);p(3,1,2,46,W[2]);p(5,24,4,1,W[4]);p(3,47,8,30,B.green[2]);p(3,47,8,2,B.green[1]);p(4,52,2,2,B.green[3]);p(8,57,2,2,B.green[3]);p(4,62,2,2,B.green[3]);p(8,67,2,2,B.green[3]);p(2,76,10,4,W[4]);}],
  sofa:[62,42,function(p,N,B,W,hue){var K=B[hue||"blue"],a=K[1],b=K[2],d=K[3];p(5,1,52,20,b);p(5,1,52,3,a);p(30,4,2,15,d);p(9,9,18,1,d);p(35,9,18,1,d);p(8,19,46,12,b);p(8,19,22,3,a);p(32,19,22,3,a);p(30,19,2,12,d);p(8,30,46,6,d);p(8,30,46,1,PX.EDGE);
    p(1,11,8,27,b);p(1,11,8,4,a);p(7,15,2,20,d);p(53,11,8,27,b);p(53,11,8,4,a);p(59,15,2,20,d);p(1,36,8,2,d);p(53,36,8,2,d);p(3,38,4,3,W[4]);p(55,38,4,3,W[4]);p(12,13,9,9,N[0]);p(12,13,9,2,N[1]);p(12,20,9,2,N[2]);}],
  sofaBack:[62,42,function(p,N,B,W,hue){var K=B[hue||"blue"],a=K[1],b=K[2],d=K[3];p(1,6,8,30,b);p(1,6,8,3,a);p(53,6,8,30,b);p(53,6,8,3,a);p(5,3,52,8,b);p(5,3,52,2,a);p(5,10,52,1,PX.EDGE);p(5,11,52,25,b);p(5,11,52,2,a);p(30,13,2,22,d);p(5,33,52,3,d);p(3,36,4,4,W[4]);p(55,36,4,4,W[4]);}],
  sofaSide:[34,74,function(p,N,B,W,hue){var K=B[hue||"blue"],a=K[1],b=K[2],d=K[3];                // 椅背在右邊，人面向左
    p(22,3,11,55,b);p(22,3,11,2,a);p(22,3,3,55,a);p(31,5,2,53,d);p(22,58,11,12,d);p(22,58,11,1,PX.EDGE);p(3,10,19,41,d);
    p(3,10,18,19,b);p(3,10,18,3,a);p(3,10,2,19,a);p(3,31,18,19,b);p(3,31,18,3,a);p(3,31,2,19,a);p(20,10,2,41,d);
    p(1,2,23,8,b);p(1,2,23,3,a);p(1,9,23,1,PX.EDGE);p(1,50,23,9,b);p(1,50,23,3,a);p(1,59,23,11,d);p(1,59,23,1,PX.EDGE);p(4,63,17,1,b);p(3,70,4,3,W[4]);p(27,70,4,3,W[4]);p(9,15,9,9,N[0]);p(9,15,9,2,N[1]);p(9,22,9,2,N[2]);}],
  armBack:[32,38,function(p,N,B,W){p(1,12,30,4,W[2]);p(2,15,4,21,W[3]);p(26,15,4,21,W[3]);p(4,2,24,5,B.orange[2]);p(4,2,24,2,B.orange[1]);p(4,7,24,22,W[3]);p(4,7,24,2,W[2]);p(8,11,16,13,B.orange[3]);p(8,11,16,1,W[4]);p(5,29,22,3,W[4]);}],
  armSide:[32,38,function(p,N,B,W){p(21,1,8,25,W[3]);p(21,1,8,2,W[2]);p(17,4,6,15,B.orange[2]);p(17,4,2,15,B.orange[1]);p(3,16,18,9,B.orange[2]);p(3,16,18,3,B.orange[1]);p(3,24,18,2,B.orange[3]);p(2,12,22,3,W[2]);p(3,15,3,21,W[3]);p(24,20,4,16,W[3]);p(5,26,20,3,W[4]);}],
  tea:[30,26,function(p,N,B,W){p(4,17,3,7,W[4]);p(23,17,3,7,W[4]);PX.block(p,1,3,28,12,4,PX.DESKW);p(6,5,8,6,N[0]);p(7,6,6,1,B.blue[2]);p(7,8,4,1,N[3]);p(18,5,6,5,N[0]);p(19,6,4,2,W[4]);p(24,6,1,3,N[0]);}],
  parkb:[60,36,function(p,N,B,W){for(var i=0;i<3;i++){p(2,2+i*5,56,4,W[2]);p(2,2+i*5,56,1,W[1]);p(2,5+i*5,56,1,W[4]);}p(2,18,56,8,W[2]);p(2,18,56,1,W[1]);p(2,21,56,1,W[4]);p(2,26,56,2,W[3]);[6,50].forEach(function(x){p(x,1,4,28,N[5]);p(x,1,1,28,N[4]);p(x-1,28,6,7,N[5]);});p(1,14,6,3,N[4]);p(53,14,6,3,N[4]);}],
  coffee:[62,52,function(p,N,B,W){PX.block(p,1,18,60,13,19,PX.DARKW);p(3,20,56,1,"#b57a48");for(var i=0;i<4;i++){p(4+i*14,34,12,13,PX.DARKW[1]);p(4+i*14,34,12,1,PX.DARKW[0]);}p(24,36,14,9,W[0]);p(28,38,5,4,W[4]);p(33,39,2,2,W[4]);
    p(5,3,24,20,N[2]);p(5,3,24,3,N[0]);p(5,3,3,20,N[1]);p(26,6,3,17,N[3]);p(9,8,14,4,N[5]);p(11,9,2,2,B.red[0]);p(15,9,2,2,B.leaf[1]);p(10,14,3,3,N[5]);p(18,14,3,3,N[5]);p(9,18,5,4,N[0]);p(17,18,5,4,N[0]);p(7,22,20,1,N[4]);p(7,1,4,2,N[0]);p(13,1,4,2,N[0]);p(19,1,4,2,N[0]);
    p(35,11,8,11,W[4]);p(36,12,6,9,B.orange[3]);p(35,9,8,3,N[1]);p(45,14,5,8,B.red[0]);p(51,14,5,8,N[0]);p(45,14,5,1,N[0]);p(51,17,5,2,B.gold[2]);}],
  ac:[30,60,function(p,N,B){p(1,1,28,9,N[1]);p(1,1,28,2,N[0]);p(1,10,28,48,N[2]);p(1,10,3,48,N[1]);p(26,10,3,48,N[3]);for(var i=0;i<6;i++){p(5,13+i*3,20,2,N[4]);p(5,13+i*3,20,1,N[5]);}p(5,33,20,9,N[1]);p(7,35,9,5,N[6]);p(8,36,5,1,B.blue[1]);p(8,38,3,1,B.blue[2]);p(19,35,2,2,B.leaf[2]);p(22,35,2,2,B.blue[2]);p(5,45,20,9,N[3]);p(5,45,20,1,N[4]);p(5,49,20,1,N[4]);p(1,56,28,2,N[4]);}],
  ups:[30,48,function(p,N,B){p(1,1,28,10,N[4]);p(1,1,28,2,N[3]);p(1,11,28,35,N[6]);p(1,11,2,35,N[4]);p(5,14,20,9,N[5]);p(7,16,10,5,B.leaf[3]);p(8,17,6,1,B.leaf[1]);p(8,19,4,1,B.leaf[1]);p(20,16,3,2,B.leaf[1]);p(20,19,3,2,B.gold[2]);for(var i=0;i<3;i++){p(5,26+i*6,20,5,N[5]);p(5,26+i*6,20,1,N[4]);p(20,28+i*6,3,1,B.leaf[1]);}p(13,3,5,2,B.gold[2]);p(12,4,3,3,B.gold[2]);p(15,5,3,3,B.gold[2]);}],
  screens:[94,60,function(p,N,B){p(1,1,92,42,N[6]);p(1,1,92,2,N[4]);[[4,4],[34,4],[64,4],[4,23],[34,23],[64,23]].forEach(function(q,i){var x=q[0],y=q[1],w=26,C=[B.blue,B.green,B.blue,B.purple,B.blue,B.green][i];p(x,y,w,17,C[3]);p(x,y,w,3,C[2]);p(x+1,y+1,2,1,N[0]);
      if(i===0||i===4)[5,8,4,9,7].forEach(function(h,j){p(x+3+j*4,y+15-h,3,h,C[1]);});else if(i===1||i===5){p(x+3,y+6,9,4,C[1]);p(x+6,y+10,4,4,C[1]);p(x+15,y+5,7,6,C[1]);p(x+17,y+11,3,3,C[1]);p(x+8,y+7,2,2,B.gold[2]);p(x+18,y+8,2,2,B.red[0]);}else{p(x+3,y+6,14,1,N[1]);p(x+3,y+9,18,1,C[1]);p(x+3,y+12,11,1,C[1]);p(x+21,y+6,2,8,B.gold[2]);}});
    PX.block(p,1,43,92,5,10,[N[3],N[4],N[5],N[6]]);for(var i=0;i<10;i++)p(6+i*8,45,4,1,i%3?N[2]:B.leaf[1]);p(4,58,6,1,N[6]);p(84,58,6,1,N[6]);}],
  tool:[62,54,function(p,N,B,W){p(1,1,60,24,W[3]);p(1,1,60,2,W[2]);p(3,4,56,20,W[4]);p(7,6,2,12,W[2]);p(5,6,6,4,N[3]);p(15,7,3,11,N[3]);p(14,5,5,3,N[4]);p(23,6,2,8,N[2]);p(22,14,4,5,B.red[0]);p(30,6,2,8,N[2]);p(29,14,4,5,B.blue[2]);p(37,6,8,8,N[3]);p(39,8,4,4,W[4]);p(49,7,7,9,B.gold[2]);p(50,9,5,5,B.gold[3]);
    PX.block(p,1,24,60,12,14,PX.DESKW);p(6,26,14,7,N[4]);p(6,26,14,2,N[3]);p(9,30,8,3,N[5]);p(26,28,10,2,N[3]);p(38,27,3,5,B.red[0]);p(46,26,10,6,B.green[2]);p(47,27,3,2,B.gold[1]);p(52,28,3,1,N[0]);p(4,39,24,9,"#dcae70");p(4,39,24,1,W[1]);p(13,42,6,1,W[4]);p(34,39,24,9,"#dcae70");p(34,39,24,1,W[1]);p(43,42,6,1,W[4]);p(2,50,4,3,W[4]);p(56,50,4,3,W[4]);}],
  print3:[30,52,function(p,N,B){PX.block(p,1,34,28,5,11,[N[3],N[4],N[5],N[6]]);p(2,3,26,33,N[5]);p(2,3,26,3,N[3]);p(2,3,3,33,N[4]);p(6,8,18,22,"#1d3a5f");p(6,8,18,2,B.blue[3]);p(6,14,18,2,N[3]);p(13,12,5,6,N[4]);p(14,18,3,2,B.orange[2]);p(8,28,14,2,N[2]);p(11,22,8,6,B.orange[2]);p(11,22,8,1,B.orange[1]);p(13,20,4,2,B.orange[2]);p(8,40,8,3,B.leaf[2]);p(20,40,3,3,B.red[0]);p(8,1,8,3,B.orange[2]);p(10,0,4,4,B.orange[3]);}],
  tester:[62,58,function(p,N,B){PX.block(p,1,30,60,9,16,PX.WHITE);p(3,4,30,32,N[1]);p(3,4,30,3,N[0]);p(3,4,3,32,N[0]);p(30,7,3,29,N[3]);p(8,10,18,18,N[5]);p(10,12,14,14,B.blue[1]);p(14,14,6,10,N[6]);p(15,15,4,7,B.blue[2]);p(16,8,2,6,N[3]);p(8,30,5,2,B.red[0]);p(15,30,5,2,B.leaf[2]);
    p(38,16,20,15,N[5]);p(38,16,20,1,N[3]);p(40,18,16,11,N[6]);[4,6,3,7,5,2,6].forEach(function(h,i){p(41+i*2,28-h,2,1,B.leaf[1]);});p(46,31,4,3,N[4]);p(42,5,3,11,N[4]);p(40,3,7,3,B.gold[2]);p(5,42,16,9,N[1]);p(5,42,16,1,N[0]);p(24,42,16,9,N[1]);p(24,42,16,1,N[0]);p(43,42,16,9,N[1]);p(43,42,16,1,N[0]);p(3,55,4,2,N[4]);p(55,55,4,2,N[4]);}],
  proj:[94,58,function(p,N,B){p(1,1,92,5,N[3]);p(1,1,92,2,N[1]);p(5,6,84,40,N[0]);p(5,44,84,2,N[2]);p(8,9,78,32,B.blue[0]);p(8,9,78,6,B.blue[2]);p(11,11,24,2,N[0]);p(13,19,24,2,B.blue[3]);p(13,24,30,1,B.blue[2]);p(13,28,26,1,B.blue[2]);p(13,32,28,1,B.blue[2]);[8,13,10,18].forEach(function(h,i){p(54+i*7,38-h,5,h,[B.gold[2],B.green[2],B.orange[2],B.blue[3]][i]);});p(51,38,32,1,N[4]);p(8,46,3,9,N[4]);p(83,46,3,9,N[4]);p(4,54,11,3,N[5]);p(79,54,11,3,N[5]);}],
  bdrop:[94,60,function(p,N,B){p(1,1,92,3,N[4]);p(5,4,84,42,B.purple[1]);p(5,4,84,2,B.purple[0]);for(var i=0;i<6;i++)p(11+i*14,6,2,40,B.purple[2]);p(1,46,92,11,B.purple[1]);p(1,46,92,1,B.purple[0]);p(1,56,92,2,B.purple[2]);p(2,4,2,52,N[4]);p(90,4,2,52,N[4]);p(40,16,14,14,B.gold[1]);p(43,19,3,3,PX.EDGE);p(49,19,3,3,PX.EDGE);p(43,25,9,2,PX.EDGE);}],
  solar:[62,46,function(p,N,B){p(10,36,4,8,N[4]);p(48,36,4,8,N[4]);p(1,3,60,33,N[3]);p(1,3,60,1,N[1]);p(3,5,56,29,B.blue[4]);for(var i=0;i<4;i++)for(var j=0;j<3;j++){p(4+i*14,6+j*9,12,8,B.blue[3]);p(4+i*14,6+j*9,12,1,B.blue[2]);p(5+i*14,8+j*9,4,1,B.blue[1]);p(5+i*14,9+j*9,2,1,B.blue[1]);p(10+i*14,6+j*9,1,8,B.blue[4]);}}],
  bed:[62,44,function(p,N,B){p(1,4,4,30,N[3]);p(1,4,4,2,N[1]);p(4,12,57,17,N[0]);p(4,12,57,2,N[1]);p(4,29,57,7,N[2]);p(4,35,57,1,N[4]);p(7,14,13,12,B.blue[0]);p(7,14,13,2,N[0]);p(7,24,13,2,B.blue[1]);p(22,12,39,17,B.green[1]);p(22,12,39,3,B.green[0]);p(22,29,39,5,B.green[2]);p(40,18,3,8,N[0]);p(37,20,9,3,N[0]);p(6,36,3,6,N[4]);p(55,36,3,6,N[4]);p(5,41,5,2,N[5]);p(54,41,5,2,N[5]);}],
  medcab:[30,50,function(p,N,B){p(1,1,28,6,N[1]);p(1,1,28,1,N[0]);p(1,7,28,41,N[2]);p(26,7,3,41,N[3]);p(4,9,22,22,B.blue[0]);p(4,9,22,1,N[3]);p(4,19,22,2,N[1]);p(4,30,22,1,N[3]);[[6,12,4,7,B.orange[2]],[11,14,4,5,B.blue[2]],[17,12,3,7,N[0]],[21,13,4,6,B.green[2]],[6,23,6,7,N[0]],[14,24,4,6,B.red[0]],[20,23,4,7,B.gold[2]]].forEach(function(q){p(q[0],q[1],q[2],q[3],q[4]);p(q[0],q[1],q[2],1,N[4]);});p(15,9,1,22,N[3]);p(4,34,22,11,N[1]);p(4,34,22,1,N[0]);p(13,35,4,9,B.red[0]);p(10,38,10,3,B.red[0]);p(1,46,28,2,N[4]);}],
  rackl:[94,62,function(p,N,B,W){p(1,1,92,59,N[6]);p(4,3,86,54,"#3d2a20");var C=[W[2],W[2],B.blue[2],W[2],B.orange[2],W[2],B.green[2],W[2]],r=PX.rng(41);for(var j=0;j<3;j++){var y=3+j*19;for(var i=5;i<84;){var w=11+Math.floor(r()*7),h=10+Math.floor(r()*5),c=C[Math.floor(r()*8)];if(i+w>89)break;p(i,y+16-h,w,h,c);p(i,y+16-h,w,2,PX.tone(c).hi);p(i+w-2,y+16-h,2,h,PX.tone(c).lo);p(i+(w>>1)-1,y+17-h,3,3,W[0]);i+=w+1;}p(1,y+16,92,3,B.orange[2]);p(1,y+16,92,1,B.orange[1]);p(1,y+18,92,1,B.orange[3]);}
    [1,45,89].forEach(function(x){p(x,1,4,60,B.blue[3]);p(x,1,1,60,B.blue[2]);});}],
  glass:[62,52,function(p,N,B,W){PX.block(p,1,30,60,4,16,PX.DARKW);p(6,38,50,8,PX.DARKW[1]);p(24,40,14,4,B.gold[2]);p(3,4,56,28,"#d9ebf7");p(3,1,56,4,N[0]);p(3,4,56,1,B.blue[1]);p(3,16,56,2,B.blue[1]);[[8,8,8,8,B.gold[2]],[23,6,6,10,B.red[0]],[37,8,10,8,B.blue[2]],[51,7,5,9,B.green[2]],[9,20,11,10,B.purple[2]],[27,21,8,9,B.gold[2]],[42,19,10,11,N[4]]].forEach(function(q){p(q[0],q[1],q[2],q[3],q[4]);p(q[0],q[1],2,q[3],PX.tone(q[4]).hi);p(q[0]-1,q[1]+q[3]-2,q[2]+2,2,W[4]);});
    p(5,5,2,25,N[0]);p(9,5,1,25,N[0]);p(57,4,2,28,B.blue[1]);p(31,4,1,28,B.blue[1]);}],
  bedf:[62,32,function(p,N,B,W){PX.leaves(p,17,12,14,10,34,71);PX.leaves(p,45,12,14,10,34,83);PX.leaves(p,31,10,13,9,30,97);[[8,8,0],[15,13,1],[22,6,2],[29,11,0],[37,6,1],[44,13,2],[52,8,0],[33,16,1],[12,17,2],[49,17,1]].forEach(function(q){var c=[B.pink[2],B.gold[2],N[0]][q[2]];p(q[0]-1,q[1],5,2,c);p(q[0],q[1]-1,3,4,c);p(q[0]+1,q[1],1,2,q[2]===1?B.orange[2]:B.gold[2]);});
    p(1,20,60,10,PX.SC.terra[1]);p(1,20,60,2,PX.SC.terra[0]);p(1,28,60,2,PX.SC.terra[2]);for(var i=0;i<5;i++)p(12+i*12,22,1,6,PX.SC.terra[2]);}],
  seatSide:[22,28,function(p,N,B,W,hue){var R=B[hue],D=PX.DARKW;p(2,1,4,20,D[1]);p(2,1,4,2,D[0]);p(5,4,3,9,R[2]);p(5,4,3,2,R[1]);p(4,13,15,6,R[2]);p(4,13,15,2,R[1]);p(4,18,15,2,R[3]);p(4,20,2,7,D[2]);p(16,20,2,7,D[2]);}],
  tableV:[34,60,function(p,N,B,W){p(3,48,4,10,W[4]);p(27,48,4,10,W[4]);PX.block(p,1,1,32,46,6,PX.DESKW);p(6,8,10,1,W[2]);p(17,22,11,1,W[2]);p(8,36,12,1,W[2]);p(8,12,7,9,N[0]);p(9,14,5,1,N[3]);p(9,16,4,1,N[3]);p(19,28,7,9,N[0]);p(20,30,5,1,N[3]);p(20,32,4,1,N[3]);}],
  fileBack:[28,46,function(p,N){p(1,1,26,6,N[1]);p(1,1,26,1,N[0]);p(1,7,26,37,N[3]);p(1,7,2,37,N[2]);p(24,7,3,37,N[4]);p(4,10,19,31,N[2]);p(4,10,19,1,N[4]);p(1,42,26,2,N[4]);}],
  fileSide:[24,46,function(p,N){p(1,1,22,10,N[1]);p(1,1,22,1,N[0]);p(1,11,22,33,N[2]);p(1,11,2,33,N[1]);p(20,11,3,33,N[3]);p(1,42,22,2,N[4]);}],
  warcup:[62,56,function(p,N,B,W){p(1,1,60,53,B.red[1]);p(1,1,60,3,W[2]);p(1,51,60,3,W[4]);p(1,1,2,53,W[2]);p(59,1,2,53,W[4]);[17,34,50].forEach(function(y){p(4,y,54,3,W[2]);p(4,y,54,1,W[1]);p(4,y+2,54,1,W[4]);});
    function cup(x,y,s,c,h){p(x-s,y-s*2-3,s*2+1,s+2,c);p(x-s,y-s*2-3,2,s+2,h);p(x-s-2,y-s*2-2,2,3,c);p(x+s+1,y-s*2-2,2,3,c);p(x-1,y-s-1,3,s-1,c);p(x-s+1,y-2,s*2-1,2,W[4]);}
    cup(12,17,4,B.gold[2],B.gold[0]);cup(31,17,5,B.gold[2],B.gold[0]);cup(50,17,4,N[2],N[0]);cup(12,34,4,N[2],N[0]);cup(31,34,4,B.gold[2],B.gold[0]);cup(50,34,4,B.orange[2],B.orange[1]);p(8,39,9,11,B.gold[1]);p(9,41,7,1,W[4]);p(9,43,5,1,W[4]);p(24,40,14,10,N[0]);p(27,42,8,2,B.red[0]);p(27,45,8,1,N[3]);p(46,39,8,11,B.blue[2]);p(48,41,4,4,B.gold[2]);}],
  throne:[32,60,function(p,N,B,W){p(5,8,22,34,B.gold[2]);p(5,8,3,34,B.gold[1]);p(24,8,3,34,B.gold[3]);[4,14,24].forEach(function(x,i){p(x,i===1?1:4,4,6,B.gold[2]);p(x,i===1?1:4,2,3,B.gold[0]);});p(15,3,2,2,B.red[0]);p(9,11,14,24,B.red[0]);p(9,11,14,2,"#ec7a6c");for(var j=0;j<3;j++)for(var i=0;i<2;i++)p(12+i*6,15+j*6,2,2,B.gold[2]);p(6,34,20,7,B.red[0]);p(6,34,20,2,"#ec7a6c");p(1,26,6,6,B.gold[2]);p(1,26,6,2,B.gold[0]);p(25,26,6,6,B.gold[2]);p(25,26,6,2,B.gold[0]);p(2,32,4,20,B.gold[3]);p(26,32,4,20,B.gold[3]);p(6,41,20,8,B.gold[2]);p(6,41,20,1,B.gold[0]);p(1,51,30,7,B.purple[3]);p(1,51,30,2,B.purple[2]);}],
  seacup:[30,56,function(p,N,B,W){PX.block(p,2,36,26,5,13,PX.DARKW);p(10,44,10,6,B.gold[2]);p(8,5,14,15,B.blue[2]);p(8,5,3,15,B.blue[1]);p(19,5,3,15,B.blue[3]);p(7,3,16,3,B.gold[2]);p(7,3,16,1,B.gold[0]);p(3,7,5,2,B.gold[2]);p(3,7,2,8,B.gold[2]);p(3,14,5,2,B.gold[2]);p(22,7,5,2,B.gold[2]);p(25,7,2,8,B.gold[3]);p(22,14,5,2,B.gold[2]);p(13,8,4,4,N[0]);p(11,10,8,1,N[0]);p(10,20,10,3,B.blue[3]);p(13,23,4,8,B.gold[2]);p(13,23,1,8,B.gold[0]);p(9,31,12,5,B.gold[2]);p(9,31,12,1,B.gold[0]);}],
  warmap:[62,50,function(p,N,B,W){p(8,40,3,9,N[4]);p(51,40,3,9,N[4]);p(1,1,60,40,W[3]);p(1,1,60,2,W[2]);p(3,4,56,34,B.green[1]);p(3,4,56,34,"#b9d9c9");[[6,8,16,10],[10,17,9,8],[26,7,14,9],[30,15,16,11],[44,8,12,8],[47,27,9,7],[16,29,12,6]].forEach(function(q){p(q[0],q[1],q[2],q[3],B.gold[1]);p(q[0],q[1]+q[3]-2,q[2],2,B.gold[3]);});[[12,11,B.red[0]],[34,18,B.red[0]],[50,10,B.blue[3]],[20,31,B.blue[3]]].forEach(function(q){p(q[0],q[1]-5,1,7,PX.EDGE);p(q[0]+1,q[1]-5,5,4,q[2]);});for(var i=0;i<5;i++)p(18+i*4,14+(i%2),2,1,B.red[0]);for(i=0;i<4;i++)p(40+i*3,16-i,2,1,B.red[0]);}]
};
PX.fi=function(k,hue){var A=PX.FI[k];return PX.asset("fi_"+k+(hue?"_"+hue:""),A[0],A[1],function(p){A[2](p,PX.PAL.grey,PX.PAL,PX.PAL.wood,hue);});};
/* 商戰的四樣裝飾有自己的圖 */
var _fExtra=PX.extra;PX.extra=function(k){return PX.FI[k]&&/^(warcup|throne|seacup|warmap)$/.test(k)?PX.fi(k):_fExtra(k);};
["warcup","throne","seacup","warmap"].forEach(function(k){DECO[k].s=k;});DECO.sofa.s="sofa2";
var _fDecoSprite=PX.decoSprite;PX.decoSprite=function(s){return s==="sofa2"?PX.fi("sofa","pink"):_fDecoSprite(s);};

/* ---------- 擺在地圖上：[圖, 中心 x, 底部 y, 翻面, 排序 y]，座標從佔的範圍左上角算起 ---------- */
PX.sofaHue=function(T){var h=T&&T.hue;return !h||h==="wood"||h==="grey"?"blue":h;};
PX.SETS={
  meet:function(it,T,hue){hue=hue||"purple";
    if(it.r%2)return [[PX.fi("seatSide",hue),10,27],[PX.fi("seatSide",hue),54,27,1],[PX.fi("tableV"),32,60],[PX.fi("seatSide",hue),10,56,0,56.5],[PX.fi("seatSide",hue),54,56,1,56.6]].sort(function(a,b){return (a[4]||a[2])-(b[4]||b[2]);});
    return [[PX.seat(hue),17,23],[PX.seat(hue),46,23],[PX.longTable(60,22),32,49],[PX.seat(hue,1),17,63],[PX.seat(hue,1),46,63]];},
  meetl:function(it,T,hue){var o=[];hue=hue||"purple";[19,49,79,109].forEach(function(x){o.push([PX.seat(hue),x,23]);});o.push([PX.longTable(122,22),64,49]);[19,49,79,109].forEach(function(x){o.push([PX.seat(hue,1),x,63]);});return o;},
  dine:function(it,T){return PX.SETS.meet(it,T,"gold");},dinel:function(it,T){return PX.SETS.meetl(it,T,"orange");},
  bossdesk:function(){return [[PX.item("bosschair"),48,36],[PX.item("bossdesk"),48,61]];},
  sofa:function(it,T){var h=PX.sofaHue(T);return it.r===0?[[PX.fi("sofa",h),32,31]]:it.r===2?[[PX.fi("sofaBack",h),32,31]]:[[PX.fi("sofaSide",h),16,63,it.r===3]];},
  armchair:function(it){return [[it.r===0?PX.item("armchair"):it.r===2?PX.fi("armBack"):PX.fi("armSide"),16,30,it.r===3]];},
  cabinet:function(it){return [[it.r===0?PX.item("cabinet"):PX.fi(it.r===2?"fileBack":"fileSide"),16,30,it.r===3]];},
  divider:function(it){return it.r%2?[[PX.fi("dividerSide"),16,62]]:[[PX.fi("divider"),32,29]];},
  srv:function(it){return [[PX.server(0),16,31,0,0,"rack"]];},
  plant:function(it){return [[PX.plant(it.x%2?1:2),16,29]];},
  tree:function(){return [[PX.item("tree"),32,62]];},bush:function(){return [[PX.item("bush"),16,30]];}
};
/* 只有一張圖的家具：名稱 → 素材 */
PX.ONE={printer:"fi:printer",whiteb:"ex:whiteb",counter:"it:counter",podium:"ex:podium",proj:"fi:proj",tea:"fi:tea",massage:"it:massage",pingpong:"it:pingpong",toys:"ex:toys",bench2:"fi:parkb",kitchen:"it:kitchen",fridge:"it:fridge",coffee:"fi:coffee",vending:"it:vending",ac:"fi:ac",ups:"fi:ups",bench:"it:bench",screens:"fi:screens",tool:"fi:tool",
  print3:"fi:print3",tester:"fi:tester",camera:"it:camera",light:"it:softbox",bdrop:"fi:bdrop",solar:"fi:solar",tread:"ex:tread",weights:"ex:weights",bed:"fi:bed",medcab:"fi:medcab",rackl:"fi:rackl",crate:"it:crate",carton:"it:carton",glass:"fi:glass",flowerb:"fi:bedf"};
var _fFurn=PX.furn;PX.furn=function(it,on,role,n,theme){
  var k=it.t,T=BD.ITEMS[k],a;if(PX.SETS[k])return PX.SETS[k](it,theme);
  if(PX.ONE[k]){a=PX.ONE[k].split(":");return [[a[0]==="fi"?PX.fi(a[1]):a[0]==="ex"?PX.extra(a[1]):PX.item(a[1]),T.w*16,T.h*32-2]];}
  if(k.indexOf("d_")===0&&T.deco)return [[PX.decoSprite(DECO[T.deco].s),T.w*16,T.h*32-2]];
  return _fFurn(it,on,role,n,theme);
};
/* 面板、工具列用的小圖：把整組家具畫成一張，等比例縮進 w×h 的框 */
PX.furnImg=function(id,w,h){
  var key="furn_"+id;if(!PX.cache[key]){
    var P=PX.furn({t:id,r:0,x:1,y:0,id:1},false,null,0,PX.theme("open")),a=999,b=999,c=0,d=0;P=P.slice().sort(function(p,q){return (p[4]||p[2])-(q[4]||q[2]);});
    P.forEach(function(q){a=Math.min(a,q[1]-q[0].width/2);b=Math.min(b,q[2]-q[0].height);c=Math.max(c,q[1]+q[0].width/2);d=Math.max(d,q[2]);});
    var s=document.createElement("canvas");s.width=Math.ceil(c-a);s.height=Math.ceil(d-b);var g=s.getContext("2d",{willReadFrequently:true});g.imageSmoothingEnabled=false;
    P.forEach(function(q){PX.put(g,q[0],q[1]-q[0].width/2-a,q[2]-q[0].height-b,!!q[3]);});PX.cache[key]={u:s.toDataURL(),w:s.width,h:s.height};
  }
  var o=PX.cache[key],z=Math.min(1,(w||44)/o.w,(h||34)/o.h);return '<img class="furn-img" alt="" src="'+o.u+'" width="'+Math.round(o.w*z)+'" height="'+Math.round(o.h*z)+'">';
};

/* ---------- 新地板：大理石、榻榻米、七種主題 ---------- */
PX.TILES={
  marble:function(p,r,N){for(var j=0;j<2;j++)for(var i=0;i<2;i++){var x=i*32,y=j*32;p(x,y,32,32,(i+j)%2?"#f6f3ee":"#ebe6de");
      for(var v=0;v<2;v++){var a=2+Math.floor(r()*26),b=1,d=r()<.5?1:-1;while(b<30){var w=1+Math.floor(r()*3);if(a<1||a+w>30)break;p(x+a,y+b,w,1,v?"#ddd6ca":"#c3baac");if(r()<.18)p(x+a+d*2,y+b,2,1,"#ddd6ca");b++;if(r()<.55)a+=d;}}
      p(x,y,31,1,N[0]);p(x,y,1,31,N[0]);p(x,y+31,32,1,"#bdb5a8");p(x+31,y,1,32,"#bdb5a8");}},
  cement:function(p,r,N){for(var j=0;j<2;j++)for(var i=0;i<2;i++){var x=i*32,y=j*32;p(x,y,32,32,(i+j)%2?"#c9c7c4":"#d3d1cd");for(var n=0;n<16;n++)p(x+2+Math.floor(r()*24),y+2+Math.floor(r()*27),2+Math.floor(r()*4),1,n%2?"#bfbdb9":"#dbd9d5");p(x,y,31,1,"#e3e1dd");p(x,y,1,31,"#e3e1dd");p(x,y+31,32,1,"#a5a29e");p(x+31,y,1,32,"#a5a29e");[[5,5],[25,5],[5,25],[25,25]].forEach(function(q){p(x+q[0],y+q[1],2,2,"#a5a29e");p(x+q[0],y+q[1],1,1,"#8b8884");});}},
  tatami:function(p,r){function mat(x,y,w,h){p(x,y,w,h,"#c9c98a");for(var i=0;i<(w>h?h:w);i+=2)w>h?p(x,y+i,w,1,"#d8d7a0"):p(x+i,y,1,h,"#d8d7a0");for(var n=0;n<10;n++)p(x+2+Math.floor(r()*(w-8)),y+2+Math.floor(r()*(h-6)),4,1,"#b5b574");if(w>h){p(x,y,w,3,"#4f6b46");p(x,y+h-3,w,3,"#4f6b46");p(x,y+1,w,1,"#6f8d5e");}else{p(x,y,3,h,"#4f6b46");p(x+w-3,y,3,h,"#4f6b46");p(x+1,y,1,h,"#6f8d5e");}}mat(0,0,64,32);mat(0,32,32,32);mat(32,32,32,32);p(0,31,64,1,"#8c8c56");p(0,63,64,1,"#8c8c56");p(31,32,1,32,"#8c8c56");},
  start:function(p,r,N,B){var W=B.wood,C=["#f3d9a8","#e8c48a","#dcb276","#c4955a"];for(var j=0;j<4;j++)for(var i=0;i<4;i++){var x=i*16,y=j*16,h=(i+j)%2;for(var k=0;k<4;k++){if(h){p(x,y+k*4,16,4,C[(k+i)%3]);p(x,y+k*4+3,16,1,C[3]);}else{p(x+k*4,y,4,16,C[(k+j)%3]);p(x+k*4+3,y,1,16,C[3]);}}p(x,y+15,16,1,C[3]);p(x+15,y,1,16,C[3]);}},
  tech:function(p,r,N,B){for(var j=0;j<2;j++)for(var i=0;i<2;i++){var x=i*32,y=j*32;p(x,y,32,32,(i+j)%2?"#cfe0ee":"#dce9f4");p(x,y,31,1,N[0]);p(x,y,1,31,N[0]);p(x,y+31,32,1,B.blue[1]);p(x+31,y,1,32,B.blue[1]);if((i+j)%2){p(x+6,y+8,12,1,B.blue[2]);p(x+17,y+8,1,9,B.blue[2]);p(x+17,y+16,8,1,B.blue[2]);p(x+5,y+7,3,3,B.blue[2]);p(x+24,y+15,3,3,B.blue[2]);p(x+6,y+24,8,1,B.blue[1]);p(x+13,y+23,3,3,B.blue[1]);}}},
  design:function(p,r,N,B){p(0,0,64,64,"#faf0ea");var C=[B.pink[1],B.gold[2],B.blue[1],B.pink[2],B.green[1],N[3]];for(var n=0;n<46;n++){var x=Math.floor(r()*58),y=Math.floor(r()*59),c=C[n%6],w=2+Math.floor(r()*4);p(x,y,w,2,c);p(x+1,y-1<0?0:y-1,Math.max(1,w-1),4,c);}for(var i=0;i<64;i+=32){p(i+31,0,1,64,"#e3cfc6");p(0,i+31,64,1,"#e3cfc6");}},
  finance:function(p,r,N,B){for(var j=0;j<2;j++)for(var i=0;i<2;i++){var x=i*32,y=j*32,d=(i+j)%2;p(x,y,32,32,d?"#5a4636":"#e8dcc6");var a=4+Math.floor(r()*18),s=r()<.5?1:-1;for(var b=2;b<29;b++){if(a>1&&a<28)p(x+a,y+b,2,1,d?"#6b5543":"#d9cab0");if(r()<.6)a+=s;}
    p(x,y,31,1,d?"#7a6250":N[0]);p(x,y,1,31,d?"#7a6250":N[0]);p(x,y+31,32,1,d?"#3d2e22":"#bca98a");p(x+31,y,1,32,d?"#3d2e22":"#bca98a");}[[0,0],[32,0],[0,32],[32,32]].forEach(function(q){p(q[0]+29,q[1]+30,5,3,B.gold[3]);p(q[0]+30,q[1]+29,3,5,B.gold[3]);p(q[0]+30,q[1]+30,2,2,B.gold[1]);});p(0,30,2,3,B.gold[3]);p(0,62,2,2,B.gold[3]);p(30,0,3,2,B.gold[3]);p(62,0,2,2,B.gold[3]);p(0,0,1,1,B.gold[3]);},
  gamey:function(p,r,N,B){var C=[["#c8b2e8","#d9c8f0","#a98cd6"],["#a3dbb6","#bfe8cc","#7cc296"],["#f8da8a","#fbe7ae","#dcb75c"],["#f5b6c9","#f9cedb","#dd8fa8"]];for(var j=0;j<2;j++)for(var i=0;i<2;i++){var x=i*32,y=j*32,c=C[(i+j*2)%4];p(x,y,32,32,c[0]);p(x,y,31,2,c[1]);p(x,y,2,31,c[1]);p(x,y+30,32,2,c[2]);p(x+30,y,2,32,c[2]);}[[28,12,0],[28,44,2],[60,12,1],[60,44,3]].forEach(function(q){var c=C[q[2]];p(q[0],q[1],7,8,c[0]);p(q[0],q[1],7,1,c[1]);p(q[0]+6,q[1],1,8,c[2]);});[[12,28,0],[44,28,1],[12,60,2],[44,60,3]].forEach(function(q){var c=C[q[2]];p(q[0],q[1],8,7,c[0]);p(q[0],q[1]+6,8,1,c[2]);});},
  eco:function(p,r,N,B){var C=["#dfcf96","#cdbb7c","#bba968"];for(var j=0;j<8;j++){p(0,j*8,64,8,C[j%2]);p(0,j*8,64,1,"#eee2b4");p(0,j*8+7,64,1,"#94834a");[13,37,58].forEach(function(x){var a=(x+j*19)%64;p(a,j*8,1,7,"#94834a");p((a+1)%64,j*8+1,1,6,"#eee2b4");});}for(var n=0;n<5;n++){var x=4+Math.floor(r()*50),y=4+Math.floor(r()*52);p(x,y,4,2,B.leaf[2]);p(x+1,y-1,3,1,B.leaf[1]);}},
  future:function(p,r,N,B){for(var j=0;j<2;j++)for(var i=0;i<2;i++){var x=i*32,y=j*32,lit=(i+j)%2;p(x,y,32,32,"#dfeee9");p(x+1,y+1,30,30,"#eef8f4");p(x+1,y+1,30,1,N[0]);p(x+1,y+30,30,1,"#c3ddd4");p(x+30,y+1,1,30,"#c3ddd4");p(x+6,y+6,20,20,"#e6f3ee");p(x+6,y+6,20,1,"#d3e8e0");p(x+6,y+25,20,1,N[0]);
    for(var k=0;k<5;k++){p(x,y+k,5-k,1,B.green[1]);p(x+27+k,y+k,5-k,1,B.green[1]);p(x,y+27+k,k+1,1,B.green[1]);p(x+31-k,y+27+k,k+1,1,B.green[1]);}
    if(lit){p(x+11,y+15,10,2,B.green[2]);p(x+15,y+11,2,10,B.green[2]);p(x+15,y+15,2,2,N[0]);}else p(x+14,y+14,4,4,B.green[1]);}}
};
var _fTile=PX.tile;PX.tile=function(kind,hue){var f=PX.TILES[kind];return f?PX.sprite("tile_"+kind,64,64,function(p){f(p,PX.rng(kind.length*977+31),PX.PAL.grey,PX.PAL);},null):_fTile(kind,hue);};
/* 地板編號（BD.FLOORS）→ 圖塊；1 是照用途 */
PX.GROUND=[null,null,["oak"],["walnut"],["tile","wood"],["check","gold"],["carpet","blue"],["carpet","red2"],["cement"],["marble"],["tatami"]];
PX.PAL.red2=["#ec7a6c","#d94f45","#b23f3a","#9a2f33"];
BD.FLOORS.forEach(function(F,i){if(F&&F.th)PX.GROUND[i]=[F.th];});
PX.groundOf=function(v,k){return v>1&&PX.GROUND[v]?PX.GROUND[v]:PX.floorOf(k);};
/* 地板小圖 */
PX.floorImg=function(v,s){var g=PX.GROUND[v]||["tile","wood"],k="fl_"+v;if(!PX.cache[k])PX.cache[k]=PX.tile(g[0],g[1]).toDataURL();return '<img class="furn-img" alt="" src="'+PX.cache[k]+'" width="'+(s||28)+'" height="'+(s||28)+'">';};
/* 整間鋪了主題地板，牆面也換成那個主題的顏色 */
PX.wallAt=function(B,x,y){var v=x<0||y<0||x>=BD.W||y>=BD.H?0:B.floor[y*BD.W+x],F=v&&BD.FLOORS[v],T=F&&F.th&&THEMES[F.th];return T&&T.hall||null;};
PX.wallTone=function(B,y){if(y>=BD.H)return "";for(var x=0,s="";x<BD.W;x++){var v=B.floor[y*BD.W+x];s+=v>=FLOOR_TH?v:"";if(x%8===7)s+=",";}return s;};