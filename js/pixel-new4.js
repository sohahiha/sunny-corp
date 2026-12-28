"use strict";
/* ================= 像素畫面：農場、物流、寵物醫院、太空的房間和家具 =================
   畫法和 pixel-biz.js 一樣：光從左上來、描邊 PX.EDGE、一格 32 像素。 */
Object.assign(PX.HUE,{greenroom:"green",dispatch:"orange",petroom:"green",cleanroom:"purple"});
Object.assign(PX.FLOOR,{greenroom:["check","green"],dispatch:["concrete"],petroom:["tile","green"],cleanroom:["tile","blue"]});
Object.assign(PX.FI,{
  rockmod:[30,60,function(p,N,B,W){                                 // 展示用的火箭模型，站在木頭底座上
    p(14,1,2,3,B.red[0]);p(13,4,4,3,B.red[0]);p(12,7,6,4,B.red[0]);p(12,7,1,4,"#ec7a6c");p(10,11,10,32,N[1]);p(10,11,3,32,N[0]);p(18,11,2,32,N[3]);p(10,11,10,1,N[4]);
    p(13,15,5,5,B.blue[3]);p(14,16,3,3,B.blue[1]);p(14,16,1,1,N[0]);p(10,24,10,3,B.purple[2]);p(10,24,3,3,B.purple[1]);p(12,30,1,8,N[4]);p(15,30,1,8,N[4]);
    p(5,33,5,12,B.red[0]);p(4,37,2,10,B.red[0]);p(20,33,5,12,"#a8362f");p(24,37,2,10,"#a8362f");p(5,33,1,4,"#ec7a6c");p(11,43,8,3,N[5]);p(12,46,6,3,B.orange[2]);p(13,49,4,2,B.gold[1]);
    PX.block(p,2,51,26,4,4,PX.DESKW);p(9,55,12,2,B.gold[2]);}]
});
["seedbed","harvest","parcels","routemap","examt","petcage","mctrl","rockmod"].forEach(function(k){PX.ONE[k]="fi:"+k;});
