"use strict";
/* ================= 像素畫面：園區大樓 =================
   每棟大樓都用程式畫，等級越高越大，晚上窗戶會亮。只畫圖，不碰遊戲規則。
   沿用 pixel.js 的色票；光從左上來，正面朝下。 */
PX.CP={};
PX.CPC={                                 // 外牆：亮、中、暗、最暗
  glass:["#bfe0f2","#7fb9e0","#5b9fd8","#2f6fb0"],white:["#ffffff","#f3efe4","#d9d2c0","#a89f8c"],cream:["#fff3d6","#f3dcae","#d9b67c","#a57c46"],pink:["#fbd3de","#f0a0b8","#df6a93","#a43e6c"],
  gold:["#fbe6a6","#f0c45c","#d99f34","#96651f"],purple:["#d9c8f0","#b295dc","#9469c4","#5f3f8e"],green:["#cdebc9","#8fce9a","#4fb286","#2c8162"],brick:["#eab08c","#cf7f58","#ad5b3c","#743623"],
  grey:["#e6e9ef","#c5cad6","#9aa1b4","#5f6680"],dark:["#8c92a6","#585e76","#444a63","#2b3148"],orange:["#fbc99b","#ee9a58","#d9742c","#96451a"]
};
/* 一扇窗：晚上約七成會亮 */
PX.CP.win=function(p,x,y,w,h,n,i){
  var B=PX.PAL,on=n&&(i*7919+x*31+y*17)%10<7;
  p(x,y,w,h,n?on?B.gold[1]:"#3a4366":B.blue[1]);p(x,y,w,2,n?on?B.gold[0]:"#4a5478":B.blue[0]);if(!n)p(x,y+h-2,w,2,B.blue[2]);
};
/* 一整面牆：f 層樓，每層 22。kind：grid 一格一格、band 整排玻璃、tall 直條 */
PX.CP.wall=function(p,x,base,w,f,C,kind,n,o){
  o=o||{};var fh=o.fh||22,h=f*fh+(o.foot==null?12:o.foot),y=base-h,rd=o.roof==null?20:o.roof,E=PX.EDGE,i,j;
  // 屋頂
  if(rd){p(x-1,y-rd-1,w+2,rd+2,E);p(x,y-rd,w,rd,C[2]);p(x,y-rd,w,3,C[0]);p(x,y-rd,3,rd,C[0]);p(x+5,y-rd+5,w-10,rd-8,o.top||PX.CPC.grey[1]);p(x+5,y-rd+5,w-10,2,PX.CPC.grey[2]);p(x+w-3,y-rd,3,rd,C[3]);}
  // 正面
  p(x-1,y-1,w+2,h+1,E);p(x,y,w,h,C[1]);p(x,y,w,2,C[0]);p(x,y,3,h,C[0]);p(x+w-4,y,4,h,C[2]);
  for(j=0;j<f;j++){
    var wy=y+7+j*fh;
    if(kind==="band"){var seg=Math.max(1,Math.round((w-14)/24)),sw=(w-14)/seg;for(i=0;i<seg;i++)PX.CP.win(p,Math.round(x+7+i*sw),wy,Math.round(sw)-1,fh-9,n,i+j*5);p(x+4,wy+fh-8,w-8,2,C[2]);}
    else if(kind==="tall"){var t=Math.floor((w-10)/13),ox=Math.round((w-t*13+5)/2);for(i=0;i<t;i++)PX.CP.win(p,x+ox+i*13,wy-3,8,fh-3,n,i+j*7);}
    else{var g=Math.floor((w-8)/18),gx=Math.round((w-g*18+6)/2);for(i=0;i<g;i++){p(x+gx+i*18-1,wy-1,14,fh-8,C[3]);PX.CP.win(p,x+gx+i*18,wy,12,fh-10,n,i+j*3);p(x+gx+i*18-1,wy+fh-9,14,2,C[0]);}}
  }
  p(x,base-4,w,4,C[3]);return y-rd;
};
PX.CP.door=function(p,x,base,w,col,n){var B=PX.PAL,E=PX.EDGE;p(x-w/2-1,base-19,w+2,19,E);p(x-w/2,base-18,w,18,n?B.gold[1]:B.blue[2]);p(x-w/2,base-18,w,3,n?B.gold[0]:B.blue[1]);p(x-1,base-18,2,18,E);p(x-w/2-6,base-26,w+12,8,E);p(x-w/2-5,base-25,w+10,6,col[1]);p(x-w/2-5,base-25,w+10,2,col[0]);};
PX.CP.ell=function(p,cx2,cy,rx,ry,col,half){for(var y=-ry;y<=(half?0:ry);y++){var w=Math.round(rx*Math.sqrt(Math.max(0,1-y*y/(ry*ry+.01))));p(cx2-w,cy+y,w*2,1,typeof col==="function"?col(y/ry):col);}};
PX.CP.tree=function(p,x,y,s){p(x-2,y-8,4,8,PX.PAL.wood[3]);PX.leaves(p,x,y-14,s||10,Math.round((s||10)*.9),30,x*7+y);};
PX.CP.pole=function(p,x,y,h,col){p(x,y-h,2,h,PX.PAL.grey[3]);p(x+2,y-h,14,9,col);p(x+2,y-h,14,2,PX.PAL.grey[0]);};
PX.CP.sign=function(p,x,y,w,C,n){p(x-1,y-1,w+2,13,PX.EDGE);p(x,y,w,11,C[2]);p(x,y,w,2,C[0]);for(var i=0;i<Math.floor((w-6)/8);i++)p(x+4+i*8,y+4,5,4,n?PX.PAL.gold[0]:PX.PAL.grey[0]);};

/* 每棟：傳回 [寬, 高, 畫法]。base 是腳底 */
PX.CP.DEF={
  hq:function(l,n){var f=l+1,w=214,h=f*22+82,K=PX.tone(G.color),C=[K.hi,PX.CPC.white[1],PX.CPC.white[2],PX.CPC.white[3]];return [w,h,function(p){var b=h-2;
    var y=PX.CP.wall(p,16,b,182,f,C,"band",n,{roof:26});p(16,b-f*22-12,182,5,K.b);p(16,b-f*22-12,182,2,K.hi);p(70,y+7,30,14,PX.CPC.grey[2]);p(72,y+9,12,8,PX.CPC.grey[0]);p(130,y+7,20,12,PX.CPC.grey[2]);
    p(68,b-f*22-31,78,20,PX.EDGE);p(69,b-f*22-30,76,18,K.b);p(69,b-f*22-30,76,3,K.hi);PX.CP.ell(p,107,b-f*22-21,7,6,PX.PAL.gold[1]);PX.CP.ell(p,107,b-f*22-21,4,3,PX.PAL.gold[0]);
    PX.CP.door(p,107,b,40,[K.hi,K.b],n);PX.CP.tree(p,12,b,10);PX.CP.tree(p,203,b,10);}];},
  rd:function(l,n){var f=[4,5,7][l-1],w=212,h=f*22+64;return [w,h,function(p){var b=h-2,Q=PX.CPC;
    PX.CP.wall(p,142,b,62,[2,3,4][l-1],Q.white,"grid",n);PX.CP.wall(p,6,b,58,[1,2,3][l-1],Q.white,"grid",n);
    var d=b-[1,2,3][l-1]*22-12-22;PX.CP.ell(p,34,d-4,15,8,PX.EDGE);PX.CP.ell(p,34,d-5,14,7,Q.grey[0]);PX.CP.ell(p,34,d-5,9,4,Q.grey[1]);p(33,d-14,2,10,Q.dark[1]);p(31,d-16,6,3,PX.PAL.red[0]);
    var y=PX.CP.wall(p,54,b,98,f,Q.glass,"band",n);p(64,y+6,22,9,Q.grey[2]);p(66,y+7,8,5,Q.grey[0]);p(120,y-14,3,24,Q.dark[1]);p(116,y-8,11,2,Q.dark[1]);p(119,y-16,5,3,PX.PAL.red[0]);
    PX.CP.sign(p,78,b-f*22-10,50,Q.glass,n);PX.CP.door(p,103,b,30,Q.glass,n);}];},
  inst:function(l,n){var w=206,h=150+l*10;return [w,h,function(p){var b=h-2,Q=PX.CPC,f=l>1?2:1,i;
    var y=PX.CP.wall(p,12,b,182,f,Q.white,"tall",n,{fh:28,roof:18}),r=36+l*3,cy=y+8;
    PX.CP.ell(p,103,cy,r+1,r+1,PX.EDGE,1);p(103-r-1,cy,r*2+2,9,PX.EDGE);PX.CP.ell(p,103,cy,r,r,function(t){return t<-.6?Q.white[0]:t<-.25?Q.grey[0]:Q.grey[1];},1);p(103-r,cy,r*2,8,Q.grey[2]);p(103-r,cy,r*2,2,Q.dark[0]);
    p(97,cy-r,13,r-2,Q.dark[3]);p(99,cy-r+2,9,r-6,n?PX.PAL.gold[1]:Q.dark[1]);p(101,cy-r+6,5,r-14,n?PX.PAL.gold[0]:Q.grey[0]);
    if(l>1)[34,172].forEach(function(x){PX.CP.ell(p,x,cy+2,17,17,PX.EDGE,1);PX.CP.ell(p,x,cy+1,16,15,Q.grey[0],1);p(x-1,cy-14,3,14,Q.dark[2]);});
    if(l>2)for(i=0;i<3;i++)p(60+i*40,b-f*28-10,12,4,PX.PAL.blue[2]);PX.CP.door(p,103,b,28,Q.purple,n);p(66,b-3,74,3,Q.grey[1]);}];},
  cloud:function(l,n){var w=206,H=58+l*18,h=H+52;return [w,h,function(p){var b=h-2,Q=PX.CPC,y=b-H,B=PX.PAL,i,j;
    p(7,y-31,192,31,PX.EDGE);p(8,y-30,190,30,Q.grey[2]);p(8,y-30,190,3,Q.grey[0]);p(14,y-24,178,20,Q.grey[1]);
    for(i=0;i<3+l;i++){var x=24+i*(164/(3+l));p(x,y-26,24,20,PX.EDGE);p(x+1,y-25,22,18,Q.dark[1]);PX.CP.ell(p,Math.round(x+12),y-16,8,7,Q.dark[3]);PX.CP.ell(p,Math.round(x+12),y-16,3,2,Q.grey[1]);}
    p(7,y-1,192,H+1,PX.EDGE);p(8,y,190,H,Q.dark[2]);p(8,y,190,3,Q.dark[0]);p(194,y,4,H,Q.dark[3]);
    for(j=0;j<2+l;j++)for(i=0;i<5;i++){p(18+i*36,y+10+j*18,26,11,Q.dark[3]);for(var k=0;k<3;k++)p(18+i*36,y+12+j*18+k*3,26,1,Q.dark[1]);p(46+i*36,y+10+j*18,3,11,(i+j)%3?B.leaf[1]:B.blue[1]);}
    p(8,b-6,190,6,Q.dark[3]);PX.CP.sign(p,20,b-24,44,Q.glass,n);PX.CP.door(p,160,b,24,Q.glass,n);}];},
  fab:function(l,n){var w=216,h=136+l*14;return [w,h,function(p){var b=h-2,Q=PX.CPC,H=46+l*6,y=b-H,k=3+l,s=200/k,i,j;
    for(i=0;i<l+1;i++){var cx2=30+i*26,ch=44+(i%2)*10+l*6;p(cx2-1,y-ch-1,14,ch+2,PX.EDGE);p(cx2,y-ch,12,ch,Q.brick[1]);p(cx2,y-ch,4,ch,Q.brick[0]);p(cx2+9,y-ch,3,ch,Q.brick[2]);p(cx2,y-ch+6,12,5,Q.white[0]);p(cx2,y-ch+15,12,5,PX.PAL.red[0]);}
    for(i=0;i<k;i++){var x=8+i*s;for(j=0;j<26;j++){var ww=Math.round(s*(j+1)/26);p(Math.round(x+s-ww),y-26+j,ww,1,j<2?PX.EDGE:i%2?Q.orange[1]:Q.orange[0]);}p(Math.round(x+s)-9,y-24,8,23,PX.EDGE);PX.CP.win(p,Math.round(x+s)-8,y-23,6,21,n,i);}
    p(7,y-1,202,H+1,PX.EDGE);p(8,y,200,H,Q.cream[1]);p(8,y,200,3,Q.cream[0]);p(8,b-9,200,9,Q.brick[2]);
    for(i=0;i<5;i++)PX.CP.win(p,18+i*22,y+10,16,12,n,i);p(136,b-36,54,36,PX.EDGE);p(138,b-34,50,34,Q.grey[1]);for(i=0;i<6;i++)p(138,b-32+i*6,50,2,Q.grey[2]);p(136,b-40,54,5,PX.PAL.gold[2]);for(i=0;i<5;i++)p(140+i*11,b-40,5,5,PX.EDGE);
    PX.CP.door(p,64,b,24,Q.orange,n);p(100,b-14,16,13,PX.EDGE);p(101,b-13,14,11,Q.cream[2]);p(112,b-11,14,10,PX.EDGE);p(113,b-10,12,8,Q.cream[1]);}];},
  cre:function(l,n){var k=2+l,w=196,h=k*38+44;return [w,h,function(p){var b=h-2,Q=PX.CPC,C=[Q.pink,Q.gold,Q.green,Q.purple,Q.orange],i;
    for(i=0;i<k;i++){var ww=[150,118,132,104,84][i],x=Math.round([20,52,18,60,40][i]),bb=b-i*38;PX.CP.wall(p,x,bb,ww,1,C[i],i%2?"tall":"band",n,{fh:28,foot:9,roof:i===k-1?18:12});}
    var t=b-(k-1)*38-37-18,tx=[0,0,84,112,82][k-1];PX.CP.ell(p,tx,t-3,14,13,PX.EDGE);PX.CP.ell(p,tx,t-3,12,11,Q.white[0]);PX.CP.ell(p,tx-3,t-6,3,3,PX.PAL.red[0]);PX.CP.ell(p,tx+4,t-5,3,3,PX.PAL.blue[2]);PX.CP.ell(p,tx,t+3,3,3,PX.PAL.gold[2]);
    PX.CP.door(p,94,b,28,Q.pink,n);PX.CP.tree(p,182,b,10);}];},
  biz:function(l,n){var f=[4,6,8][l-1],g=[3,4,6][l-1],w=206,h=f*22+58;return [w,h,function(p){var b=h-2,Q=PX.CPC;
    PX.CP.wall(p,112,b,74,g,Q.gold,"tall",n);var y=PX.CP.wall(p,22,b,74,f,Q.gold,"tall",n);
    if(l>1){p(92,b-74,26,18,PX.EDGE);p(93,b-73,24,16,Q.glass[1]);p(93,b-73,24,3,Q.glass[0]);p(93,b-62,24,3,Q.gold[2]);}
    if(l>2){PX.CP.ell(p,59,y+11,18,7,Q.dark[1]);p(52,y+8,3,7,Q.white[0]);p(63,y+8,3,7,Q.white[0]);p(52,y+10,14,2,Q.white[0]);}
    p(5,b-28,196,28,PX.EDGE);p(6,b-27,194,27,Q.brick[1]);p(6,b-27,194,4,Q.brick[0]);for(var i=0;i<4;i++)PX.CP.win(p,14+i*20,b-18,14,13,n,i),PX.CP.win(p,124+i*19,b-18,13,13,n,i+3);PX.CP.door(p,104,b,30,Q.gold,n);PX.CP.sign(p,34,y+24,48,Q.brick,n);}];},
  hall:function(l,n){var w=216,h=118+l*12;return [w,h,function(p){var b=h-2,Q=PX.CPC,ry=62+l*10,i;
    PX.CP.ell(p,108,b-26,103,ry+1,PX.EDGE,1);PX.CP.ell(p,108,b-26,101,ry-1,function(t){return t<-.82?Q.purple[0]:Math.floor((t+1)*9)%2?Q.purple[1]:Q.purple[2];},1);
    p(5,b-27,206,27,PX.EDGE);p(6,b-26,204,26,Q.white[1]);p(6,b-26,204,3,Q.white[0]);
    p(56,b-ry+6,104,ry-24,PX.EDGE);p(58,b-ry+8,100,ry-28,Q.dark[3]);p(60,b-ry+10,96,ry-32,n?PX.PAL.pink[2]:PX.PAL.blue[3]);for(i=0;i<5;i++)p(66+i*18,b-ry+16+(i*13)%10,12,ry-50>6?12:6,[PX.PAL.gold[1],PX.PAL.pink[1],PX.PAL.leaf[1]][i%3]);
    for(i=0;i<6;i++)p(20+i*32,b-22,3,22,Q.white[2]);PX.CP.door(p,108,b,46,Q.purple,n);for(i=0;i<l;i++){p(18+i*10,b-40,3,14,Q.dark[1]);p(195-i*10,b-40,3,14,Q.dark[1]);p(15+i*10,b-46,9,7,PX.PAL.gold[1]);p(192-i*10,b-46,9,7,PX.PAL.gold[1]);}}];},
  hub:function(l,n){var w=224,h=116+l*12;return [w,h,function(p){var b=h-2,Q=PX.CPC,B=PX.PAL,i,y=b-58;
    var th=74+l*12;p(181,b-th-1,28,th+1,PX.EDGE);p(182,b-th,26,th,Q.cream[1]);p(182,b-th,5,th,Q.cream[0]);p(178,b-th-9,34,10,PX.EDGE);p(179,b-th-8,32,8,B.green[2]);p(179,b-th-8,32,2,B.green[1]);PX.CP.ell(p,195,b-th+18,10,10,PX.EDGE);PX.CP.ell(p,195,b-th+18,8,8,n?B.gold[0]:Q.white[0]);p(194,b-th+12,2,7,PX.EDGE);p(195,b-th+17,5,2,PX.EDGE);
    if(l>1){p(20,y-30,150,20,PX.EDGE);p(21,y-29,148,18,Q.glass[1]);p(21,y-29,148,4,Q.glass[0]);for(i=0;i<9;i++)p(21+i*17,y-29,2,18,Q.white[0]);}
    p(3,y-13,176,16,PX.EDGE);p(4,y-12,174,14,B.green[2]);p(4,y-12,174,4,B.green[1]);p(4,y-1,174,3,B.green[3]);
    p(8,y+3,168,36,n?"#6b5f86":"#c9b89a");for(i=0;i<6;i++){p(10+i*32,y+2,6,55,PX.EDGE);p(11+i*32,y+2,4,54,Q.white[1]);}
    // 停著的接駁車
    [[22,B.gold],[92,B.green]].slice(0,l>2?2:1).forEach(function(q){p(q[0]-1,b-41,62,33,PX.EDGE);p(q[0],b-40,60,31,q[1][2]);p(q[0],b-40,60,4,q[1][1]);for(i=0;i<4;i++)PX.CP.win(p,q[0]+5+i*14,b-33,10,11,n,i);p(q[0]+6,b-12,10,9,PX.EDGE);p(q[0]+44,b-12,10,9,PX.EDGE);p(q[0]+9,b-9,4,3,Q.grey[1]);p(q[0]+47,b-9,4,3,Q.grey[1]);});
    p(4,b-3,206,3,Q.grey[2]);}];},
  dorm:function(l,n){var f=[3,4,6][l-1],w=206,h=f*22+58;return [w,h,function(p){var b=h-2,Q=PX.CPC,i,j;
    function bal(x,ww,ff){for(j=0;j<ff-1;j++)for(i=0;i<Math.floor(ww/36);i++){var X=x+6+i*36,Y=b-ff*22-12+j*22+17;p(X,Y,28,6,Q.white[2]);p(X,Y,28,2,Q.white[0]);p(X+((i+j)%3)*8+2,Y-4,5,4,[PX.PAL.leaf[2],PX.PAL.pink[2],PX.PAL.blue[2]][(i+j*2)%3]);}}
    if(l>1){PX.CP.wall(p,118,b,80,f-1,Q.brick,"grid",n);bal(118,80,f-1);}
    PX.CP.wall(p,l>1?8:50,b,104,f,Q.cream,"grid",n,{top:PX.PAL.leaf[1]});bal(l>1?8:50,104,f);PX.CP.door(p,l>1?60:102,b,24,Q.brick,n);
    p(l>1?150:24,b-20,2,18,Q.dark[1]);p(l>1?178:8,b-20,2,18,Q.dark[1]);p(l>1?150:8,b-19,28,1,Q.dark[0]);if(l>1)[154,162,170].forEach(function(x,q){p(x,b-18,6,8,[PX.PAL.pink[1],PX.PAL.blue[1],Q.white[0]][q]);});}];},
  food:function(l,n){var w=220,h=104+(l>1?34:0)+(l>2?26:0);return [w,h,function(p){var b=h-2,Q=PX.CPC,B=PX.PAL,i,j,H=[B.red,B.gold.slice(1),B.leaf.slice(1),B.blue.slice(1),B.orange.slice(1)];
    if(l>2)PX.CP.wall(p,40,b-46,140,2,Q.brick,"grid",n);
    function stall(x,y,c){p(x-1,y-41,42,41,PX.EDGE);p(x,y-26,40,26,Q.cream[2]);p(x+3,y-25,34,13,n?B.gold[1]:Q.dark[2]);p(x+8,y-19,5,6,B.wood[3]);p(x+18,y-18,5,5,B.leaf[2]);p(x+27,y-20,4,7,B.red[0]);p(x,y-12,40,5,B.wood[1]);p(x,y-7,40,7,B.wood[2]);for(j=0;j<5;j++){p(x+j*8,y-40,8,12,j%2?Q.white[0]:c[1]);p(x+j*8,y-29,8,3,j%2?Q.white[2]:c[c.length-1]);}}
    if(l>1)for(i=0;i<4;i++)stall(16+i*50,b-38,H[(i+2)%5]);
    for(i=0;i<4;i++)stall(4+i*56,b-18,H[i]);
    for(i=0;i<8;i++){p(12+i*27,b-66-(l>1?20:0),1,6,PX.EDGE);p(9+i*27,b-61-(l>1?20:0),7,8,i%2?B.red[0]:B.gold[2]);p(9+i*27,b-61-(l>1?20:0),7,2,B.gold[0]);}p(8,b-67-(l>1?20:0),204,1,PX.EDGE);
    [30,110,186].forEach(function(x,q){PX.CP.ell(p,x,b-12,15,6,PX.EDGE);PX.CP.ell(p,x,b-13,14,5,[B.red[0],B.gold[2],B.leaf[2]][q]);PX.CP.ell(p,x-2,b-14,8,3,[ "#ec7a6c",B.gold[1],B.leaf[1]][q]);p(x-1,b-8,2,8,PX.EDGE);p(x-8,b-3,16,2,B.wood[3]);});}];},
  sport:function(l,n){var w=226,h=172;return [w,h,function(p){var b=h-2,Q=PX.CPC,B=PX.PAL,i;
    PX.CP.wall(p,22,72,l>1?120:182,[1,2,2][l-1],Q.white,"band",n,{top:B.orange[1],roof:16,foot:8});if(l>1){p(150,38,60,34,PX.EDGE);p(151,39,58,32,Q.white[1]);p(155,43,50,24,B.blue[2]);for(i=0;i<3;i++)p(155,48+i*7,50,1,Q.white[0]);p(158,45,14,2,B.blue[0]);}
    var cy=b-42;PX.CP.ell(p,113,cy,110,42,PX.EDGE);PX.CP.ell(p,113,cy,108,40,B.orange[2]);for(i=0;i<3;i++){PX.CP.ell(p,113,cy,100-i*9,36-i*4,"#f4d9c4");PX.CP.ell(p,113,cy,98-i*9,35-i*4,i%2?B.orange[2]:"#d9642c");}
    PX.CP.ell(p,113,cy,76,25,B.leaf[2]);for(i=-3;i<4;i+=2)p(113+i*18,cy-18,18,36,B.leaf[1]);PX.CP.ell(p,113,cy,14,8,Q.white[0]);PX.CP.ell(p,113,cy,12,6,B.leaf[1]);p(112,cy-20,2,40,Q.white[0]);p(50,cy-6,2,14,Q.white[0]);p(174,cy-6,2,14,Q.white[0]);
    if(l>2)[8,216].forEach(function(x){p(x,40,3,96,Q.dark[1]);p(x-6,34,15,9,PX.EDGE);p(x-5,35,13,7,n?B.gold[0]:Q.white[0]);});PX.CP.door(p,l>1?82:113,72,22,Q.orange,n);}];},
  school:function(l,n){var f=l>1?2:1,w=210,h=112+f*24+l*8;return [w,h,function(p){var b=h-2,Q=PX.CPC,B=PX.PAL,th=f*24+58+l*8;
    PX.CP.wall(p,8,b,194,f,Q.brick,"grid",n,{fh:26,top:Q.brick[2]});if(l>2)[14,150].forEach(function(x){PX.CP.wall(p,x,b,46,3,Q.brick,"grid",n,{fh:26,top:Q.brick[2]});});
    p(84,b-th-1,42,th+1,PX.EDGE);p(85,b-th,40,th,Q.brick[1]);p(85,b-th,6,th,Q.brick[0]);p(120,b-th,5,th,Q.brick[2]);for(var i=0;i<24;i++)p(105-i,b-th-24+i,i*2,1,i<2?PX.EDGE:i%4?B.green[3]:B.green[2]);
    PX.CP.ell(p,105,b-th+20,12,12,PX.EDGE);PX.CP.ell(p,105,b-th+20,10,10,n?B.gold[0]:Q.white[0]);p(104,b-th+12,2,9,PX.EDGE);p(105,b-th+19,6,2,PX.EDGE);p(95,b-th+38,20,14,PX.EDGE);PX.CP.win(p,96,b-th+39,18,12,n,2);
    PX.CP.door(p,105,b,28,Q.green,n);PX.CP.pole(p,68,b,46,PX.tone(G.color).b);PX.CP.tree(p,150,b,11);PX.CP.tree(p,34,b,11);}];},
  visit:function(l,n){var w=200,h=96+l*14;return [w,h,function(p){var b=h-2,Q=PX.CPC,B=PX.PAL,rx=62+l*8,y=b-34-l*8,i;
    p(100-rx-1,y,rx*2+2,b-y-8,PX.EDGE);PX.CP.ell(p,100,b-10,rx+1,9,PX.EDGE);PX.CP.ell(p,100,b-11,rx,8,Q.grey[2]);
    for(i=0;i<16;i++){var a=i/16*2-1+.0625,x=100+a*rx,ww=Math.max(3,Math.round(rx/8*Math.sqrt(1-a*a*.7)));PX.CP.win(p,Math.round(x-ww/2),y+4,ww,b-y-14,n,i);}
    PX.CP.ell(p,100,y,rx+8,17,PX.EDGE);PX.CP.ell(p,100,y-2,rx+6,15,Q.white[2]);PX.CP.ell(p,100,y-4,rx+4,13,Q.white[0]);PX.CP.ell(p,100,y-5,rx-10,8,Q.glass[1]);PX.CP.ell(p,96,y-7,rx-24,4,Q.glass[0]);
    PX.CP.door(p,100,b,34,Q.green,n);for(i=0;i<1+l;i++)PX.CP.pole(p,8+i*12,b,48+(i%2)*6,[B.red[0],B.gold[2],B.blue[2],B.leaf[2]][i]);p(176,b-22,18,16,PX.EDGE);p(177,b-21,16,14,B.blue[3]);p(184,b-18,3,2,Q.white[0]);p(184,b-15,3,6,Q.white[0]);p(184,b-7,2,6,PX.EDGE);}];},
  expo:function(l,n){var r=36+l*5,w=212,h=r*2+66;return [w,h,function(p){var b=h-2,Q=PX.CPC,B=PX.PAL,cy=b-40-r,i;
    p(54,b-60,104,40,PX.EDGE);p(56,b-58,100,40,Q.dark[1]);
    PX.CP.ell(p,106,cy,r+2,r+2,PX.EDGE);PX.CP.ell(p,106,cy,r,r,function(t){return t<-.5?B.blue[1]:t<.2?B.blue[2]:B.blue[3];});
    for(i=-2;i<=2;i++){var y=cy+i*r*.36,ww=Math.sqrt(Math.max(0,r*r-(y-cy)*(y-cy)));p(106-ww,y,ww*2,1,B.blue[0]);}[-.6,0,.6].forEach(function(q){for(var y=-r+1;y<r;y+=1){var z=Math.sqrt(1-y*y/(r*r));p(106+q*r*z,cy+y,1,1,B.blue[0]);}});
    [[-.45,-.4,.35,.2],[.05,-.5,.4,.25],[.1,.05,.3,.3],[-.6,.1,.3,.18]].forEach(function(q){p(106+q[0]*r,cy+q[1]*r,q[2]*r,q[3]*r,n?B.gold[1]:B.green[1]);});PX.CP.ell(p,Math.round(106-r*.4),Math.round(cy-r*.5),6,3,Q.white[0]);
    PX.CP.ell(p,106,cy+4,r+16,8,PX.EDGE);PX.CP.ell(p,106,cy+3,r+14,6,B.gold[2]);PX.CP.ell(p,106,cy+1,r+6,4,B.blue[3]);PX.CP.ell(p,106,cy-3,r,7,B.blue[2]);
    p(9,b-29,194,29,PX.EDGE);p(10,b-28,192,28,Q.white[1]);p(10,b-28,192,4,Q.white[0]);p(10,b-5,192,5,Q.white[3]);for(i=0;i<4;i++){PX.CP.win(p,18+i*17,b-20,13,13,n,i);PX.CP.win(p,130+i*17,b-20,13,13,n,i+4);}PX.CP.door(p,106,b,36,Q.glass,n);}];},
  park:function(l,n){var w=240,h=196;return [w,h,function(p){var b=h-2,Q=PX.CPC,B=PX.PAL,i,S=PX.SC;
    PX.CP.ell(p,118,112,96,52,S.walk[2]);PX.CP.ell(p,118,111,94,50,S.walk[0]);PX.CP.ell(p,118,112,86,44,PX.EDGE);PX.CP.ell(p,118,112,84,42,n?"#2f5f96":B.blue[2]);PX.CP.ell(p,112,106,72,30,n?"#3b72ad":"#74b3e2");PX.CP.ell(p,98,98,30,8,n?B.gold[1]:B.blue[0]);PX.CP.ell(p,158,122,16,4,B.blue[0]);
    PX.CP.ell(p,178,96,12,5,B.leaf[3]);PX.CP.ell(p,178,95,10,4,B.leaf[1]);PX.CP.ell(p,64,132,10,4,B.leaf[2]);p(63,127,4,4,B.pink[1]);
    if(l>1){p(104,60,34,30,PX.EDGE);p(106,72,30,16,Q.white[1]);for(i=0;i<4;i++)p(107+i*8,72,3,17,B.red[0]);for(i=0;i<16;i++)p(121-i*1.4,56+i,i*2.8,1,i<2?PX.EDGE:B.red[0]);p(96,87,50,4,B.wood[3]);
      for(i=0;i<60;i++){var y=140-Math.round(Math.sin(i/59*Math.PI)*14);p(140+i,y,1,7,B.wood[2]);p(140+i,y,1,1,B.wood[1]);p(140+i,y+6,1,2,B.wood[4]);if(i%8===0)p(140+i,y-8,2,8,B.wood[3]);p(140+i,y-9,1,2,B.wood[1]);}}
    if(l>2){PX.CP.ell(p,86,118,13,6,PX.EDGE);PX.CP.ell(p,86,117,12,5,Q.white[1]);p(85,96,3,20,B.blue[0]);PX.CP.ell(p,86,98,9,4,B.blue[0]);PX.CP.ell(p,86,104,6,3,Q.white[0]);}
    [[16,72],[36,46],[206,50],[226,84],[14,150],[224,158],[60,184],[182,188],[120,194]].slice(0,5+l*2).forEach(function(q,i){if(l>1&&i%3===0){var o=PX.leafPal;PX.leafPal=["#fde3ec","#f7bfd0","#ee9ab4","#d9789a","#a3506f"];PX.CP.tree(p,q[0],q[1],13);PX.leafPal=o;}else PX.CP.tree(p,q[0],q[1],13);});
    for(i=0;i<18;i++){var a=i*.7;p(118+Math.cos(a)*100,112+Math.sin(a)*57,3,3,[B.pink[1],B.gold[1],Q.white[0]][i%3]);}p(30,122,16,3,B.wood[2]);p(30,125,16,2,B.wood[3]);p(31,127,2,4,B.wood[4]);p(43,127,2,4,B.wood[4]);}];},
  energy:function(l,n){var w=224,h=190;return [w,h,function(p){var b=h-2,Q=PX.CPC,B=PX.PAL,i,j;
    for(i=0;i<l;i++){var x=PX.CP.TURB[i][0],y=PX.CP.TURB[i][1];for(j=0;j<b-52-y;j++){var ww=2+Math.floor(j/30);p(x-ww/2-1,y+j,ww+2,1,PX.EDGE);p(x-ww/2,y+j,ww,1,Q.white[0]);p(x+ww/2-1,y+j,1,1,Q.white[2]);}PX.CP.ell(p,x,b-52,9,3,Q.grey[2]);}
    for(j=0;j<2;j++)for(i=0;i<3+(l>1?1:0);i++){var X=8+i*(l>1?52:66),Y=b-60+j*32;p(X+6,Y+22,3,8,Q.dark[1]);p(X+36,Y+22,3,8,Q.dark[1]);p(X-1,Y-1,48,26,PX.EDGE);p(X,Y,46,24,B.blue[4]);for(var a=0;a<4;a++)for(var c=0;c<3;c++){p(X+2+a*11,Y+2+c*7,10,6,B.blue[3]);p(X+2+a*11,Y+2+c*7,10,1,B.blue[2]);}p(X+3,Y+3,8,1,B.blue[0]);}
    p(168,b-94,46,28,PX.EDGE);p(169,b-93,44,26,Q.green[1]);p(169,b-93,44,5,Q.green[0]);p(176,b-84,12,17,Q.dark[2]);p(196,b-85,4,7,B.gold[1]);p(194,b-80,5,3,B.gold[1]);p(195,b-77,3,6,B.gold[1]);}];},
  mark_sky:function(l,n){var w=190,h=262;return [w,h,function(p){var b=h-2,Q=PX.CPC,B=PX.PAL,i,y;
    p(94,4,3,40,PX.EDGE);p(95,4,1,40,Q.white[0]);p(92,2,7,4,B.red[0]);
    for(y=44;y<b-26;y++){var t=(y-44)/(b-70),ww=Math.round(9+20*Math.pow(t,1.7));p(95-ww-1,y,ww*2+2,1,PX.EDGE);p(95-ww,y,ww*2,1,y%14<4?Q.white[0]:n?((y/14|0)%3?B.gold[1]:"#3a4366"):Q.glass[1]);p(95-ww,y,2,1,Q.white[0]);p(95+ww-4,y,4,1,Q.glass[2]);}
    [[70,34,9],[88,26,7]].forEach(function(q){PX.CP.ell(p,95,q[0]+4,q[1]+2,q[2]+2,PX.EDGE);PX.CP.ell(p,95,q[0]+3,q[1],q[2],Q.grey[1]);PX.CP.ell(p,95,q[0],q[1],q[2]-1,n?B.gold[1]:Q.glass[0]);PX.CP.ell(p,95,q[0]-2,q[1]-3,q[2]-4,Q.white[0]);});
    p(33,b-29,124,29,PX.EDGE);p(34,b-28,122,28,Q.white[1]);p(34,b-28,122,4,Q.white[0]);for(i=0;i<3;i++){PX.CP.win(p,40+i*14,b-19,11,13,n,i);PX.CP.win(p,111+i*14,b-19,11,13,n,i+2);}PX.CP.door(p,95,b,28,Q.glass,n);PX.CP.tree(p,18,b,12);PX.CP.tree(p,172,b,12);}];},
  mark_crystal:function(l,n){var w=222,h=232;return [w,h,function(p){var b=h-2,Q=PX.CPC,B=PX.PAL,i;
    function gem(cx2,base,ww,hh,C){for(var y=0;y<hh;y++){var t=y/hh,q=Math.round(ww*(t<.3?t/.3:1-(t-.3)*.35));if(q<1)q=1;p(cx2-q-1,base-hh+y,q*2+2,1,PX.EDGE);p(cx2-q,base-hh+y,q,1,t<.3?C[0]:C[1]);p(cx2,base-hh+y,q,1,t<.3?C[1]:C[2]);if(y%16===8&&t>.3){p(cx2-q+4,base-hh+y,q-8,2,n?B.gold[1]:C[0]);p(cx2+4,base-hh+y,q-8,2,n?B.gold[2]:C[1]);}}p(cx2-1,base-hh+Math.round(hh*.3),2,Math.round(hh*.7),Q.white[0]);}
    gem(46,b-18,30,112,["#e8def6","#c8b2e8","#9469c4"]);gem(176,b-18,30,130,["#d8f1df","#a3dbb6","#4fb286"]);gem(110,b-14,42,206,["#e6f4fc","#a9d0ec","#5b9fd8"]);
    p(11,b-25,200,25,PX.EDGE);p(12,b-24,198,24,Q.white[1]);p(12,b-24,198,4,Q.white[0]);for(i=0;i<9;i++){if(Math.abs(i-4)<1)continue;var x=20+i*21;p(x,b-17,15,13,PX.EDGE);for(var j=0;j<5;j++)p(x+1+j*3,b-16+(j%2),2,11,[B.red[0],B.gold[2],B.blue[2],B.leaf[2],B.purple[2]][(i+j)%5]);}PX.CP.door(p,111,b,24,Q.purple,n);}];},
  mark_dome:function(l,n){var w=236,h=196;return [w,h,function(p){var b=h-2,Q=PX.CPC,B=PX.PAL,cy=b-24,i,y;
    PX.CP.ell(p,118,cy,112,150,PX.EDGE,1);PX.CP.ell(p,118,cy,110,148,n?"#54749c":"#cfe8f2",1);PX.CP.ell(p,118,cy,104,138,n?"#5f86a8":"#dff1f6",1);
    [[40,cy,15],[74,cy-4,20],[118,cy-2,26],[164,cy-4,20],[198,cy,15],[96,cy+2,14],[142,cy+2,14]].forEach(function(q){p(q[0]-3,q[1]-q[2]*1.6,6,q[2]*1.6,B.wood[3]);PX.leaves(p,q[0],Math.round(q[1]-q[2]*2.3),q[2],Math.round(q[2]*1.1),70,q[0]*3);});
    p(116,cy-116,5,70,B.wood[3]);PX.leaves(p,118,cy-104,30,20,90,77);PX.CP.ell(p,150,cy-2,18,5,B.blue[2]);PX.CP.ell(p,148,cy-3,10,2,B.blue[0]);
    for(i=1;i<6;i++){y=cy-i*24;var ww=110*Math.sqrt(1-Math.pow((cy-y)/148,2));p(118-ww,y,ww*2,1,Q.white[0]);}[-.75,-.4,0,.4,.75].forEach(function(q){for(y=0;y<148;y++){var z=Math.sqrt(1-y*y/21904);p(118+q*110*z,cy-y,1,1,Q.white[0]);}});PX.CP.ell(p,74,cy-104,14,7,Q.white[0]);
    p(3,b-25,230,25,PX.EDGE);p(4,b-24,228,24,Q.green[1]);p(4,b-24,228,4,Q.green[0]);p(4,b-5,228,5,Q.green[3]);for(i=0;i<5;i++){PX.CP.win(p,14+i*17,b-17,12,10,n,i);PX.CP.win(p,140+i*17,b-17,12,10,n,i+5);}PX.CP.door(p,118,b,34,Q.green,n);}];}
};
PX.CP.TURB=[[44,34],[108,18],[190,42]];          // 風車輪軸的位置，葉片每幀畫
PX.CP.sprite=function(t,lv,n){
  var id="camp_"+t+lv+(n?"n":"")+(t==="hq"||t==="school"?G.color:"")+(PX.season||""),c=PX.cache[id];if(c)return c;
  var D=PX.CP.DEF[t](lv,n);return PX.asset(id,D[0],D[1],function(p){D[2](function(x,y,w,h,col){p(Math.round(x),Math.round(y),Math.max(0,Math.round(w)),Math.max(0,Math.round(h)),col);});});
};
/* 晚上只有燈光的那一層：蓋在夜色上面，窗戶才會真的發亮 */
PX.CP.glow=function(t,lv){
  var id="cglow_"+t+lv+(t==="hq"||t==="school"?G.color:""),c=PX.cache[id];if(c)return c;
  var D=PX.CP.DEF[t](lv,true),g=document.createElement("canvas"),x=g.getContext("2d"),L=[PX.PAL.gold[0],PX.PAL.gold[1]];g.width=D[0];g.height=D[1];
  D[2](function(a,b,w,h,col){a=Math.round(a);b=Math.round(b);w=Math.max(0,Math.round(w));h=Math.max(0,Math.round(h));if(L.indexOf(col)>=0){x.fillStyle=col;x.fillRect(a,b,w,h);}else x.clearRect(a,b,w,h);});
  return PX.cache[id]=g;
};
/* 面板用的小圖 */
PX.CP.img=function(t,lv,h){var k="curl_"+t+lv+(PX.season||"")+G.color;if(!PX.cache[k])PX.cache[k]=PX.CP.sprite(t,lv).toDataURL();return '<img class="camp-img" alt="" src="'+PX.cache[k]+'" style="height:'+(h||64)+'px">';};
