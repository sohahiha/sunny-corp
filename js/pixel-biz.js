"use strict";
/* ================= 像素畫面：事業專用的房間和家具 =================
   家具目錄在 data-biz.js。畫法和 pixel-furn.js 一樣：光從左上來、描邊 PX.EDGE、一格 32 像素。在 pixel-furn.js 之後載入。 */
Object.assign(PX.HUE,{siteoffice:"orange",agency:"pink",modellab:"blue",rehearse:"purple",testkit:"orange",editroom:"purple",esroom:"blue"});
Object.assign(PX.FLOOR,{siteoffice:["concrete"],agency:["carpet","pink"],modellab:["tile","blue"],rehearse:["walnut"],testkit:["check","orange"],editroom:["carpet","purple"],esroom:["carpet","blue"]});
Object.assign(PX.FI,{
  speaker:[30,48,function(p,N,B){
    p(3,1,24,44,N[6]);p(3,1,24,2,N[4]);p(3,1,2,44,N[5]);p(25,3,2,42,N[7]);p(6,45,4,2,N[7]);p(20,45,4,2,N[7]);
    function c(x,y,r){p(x-r+1,y-r,r*2-1,r*2+1,N[4]);p(x-r,y-r+1,r*2+1,r*2-1,N[4]);p(x-r+2,y-r+1,r*2-3,r*2-1,N[7]);p(x-r+1,y-r+2,r*2-1,r*2-3,N[7]);p(x-1,y-1,3,3,N[3]);p(x-1,y-1,1,1,N[1]);}
    c(15,10,5);c(15,29,9);p(8,41,3,1,B.leaf[2]);p(13,41,3,1,B.gold[2]);p(18,41,3,1,B.red[0]);}],
});
FURN_BIZ.forEach(function(k){PX.ONE[k]="fi:"+k;});
