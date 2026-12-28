"use strict";
/* ================= 像素畫面：房屋仲介、音樂唱片、旅行社、玩具工廠的房間和家具 =================
   畫法和 pixel-biz.js 一樣：光從左上來、描邊 PX.EDGE、一格 32 像素。 */
Object.assign(PX.HUE,{houseroom:"orange",recstudio:"pink",tourroom:"blue",toyroom:"gold"});
Object.assign(PX.FLOOR,{houseroom:["oak"],recstudio:["carpet","pink"],tourroom:["check","blue"],toyroom:["check","gold"]});
Object.assign(PX.FI,{
  housemod:[62,54,function(p,N,B,W){                                // 桌上的小房子，有院子、一棵樹和一盞亮著的燈
    PX.block(p,1,38,60,8,4,PX.DESKW);p(5,50,4,4,W[4]);p(53,50,4,4,W[4]);p(5,34,52,5,B.leaf[1]);p(5,34,52,1,B.leaf[0]);
    p(16,18,24,17,N[0]);p(16,18,2,17,"#ffffff");p(37,18,3,17,N[2]);
    for(var i=0;i<9;i++)p(27-i*2,8+i,2+i*4,1,i%3===2?B.red[1]||B.red[0]:B.red[0]);p(12,17,32,2,"#a8362f");p(35,7,4,7,W[3]);p(35,7,4,1,W[1]);
    p(20,22,6,6,B.gold[1]);p(22,22,1,6,W[3]);p(20,24,6,1,W[3]);p(30,22,5,5,B.blue[1]);p(30,22,2,2,N[0]);p(27,28,5,7,W[3]);p(31,31,1,1,B.gold[1]);
    p(48,20,8,9,B.leaf[2]);p(46,22,12,5,B.leaf[2]);p(48,20,4,3,B.leaf[1]);p(51,29,2,6,W[3]);p(6,30,8,1,N[0]);p(7,29,1,5,N[0]);p(10,29,1,5,N[0]);p(13,29,1,5,N[0]);p(42,31,3,4,B.pink[1]);p(43,33,1,2,B.leaf[3]);}],
});
["keywall","housemod","mixdesk","vinyl","travmap","luggage","toybench","toyshelf"].forEach(function(k){PX.ONE[k]="fi:"+k;});
/* 作品牆：六個小框，掛在一塊軟木板上 */
PX.ONE.p_works="fi:p_works";
