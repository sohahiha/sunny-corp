"use strict";
/* ================= 場景素材（LPC Revised） =================
   地板、牆、門窗、家具、花木的圖都在 js/data-scene.js（原圖 assets/lpc/scene.png，作者名單 assets/lpc/CREDITS-scene.txt）。
   這裡只負責把圖拿出來、接起來；圖是用 tools/scene-pack.py 從開源素材裁切組合的，加上自己用 Piskel 畫的 assets/draw 和 Kenney 的車 assets/kenney。
   PX.sprite(名稱) 會先來這裡找，圖集裡沒有的才用程式畫。 */
SCN.img=new Image();SCN.ok=false;
SCN.img.onload=function(){SCN.ok=true;Object.keys(PX.cache).forEach(function(k){delete PX.cache[k];});if(typeof VS!=="undefined"){VS.key="";VS.gk="";VS.C={floor:[],wall:[]};}if(typeof UI!=="undefined"&&UI.render&&typeof G!=="undefined"&&G&&G.started)UI.render();};
SCN.img.src=SCN.src;
PX.pic=function(n){
  if(PX.cache[n])return PX.cache[n];var r=SCN.at[n];if(typeof r==="string")r=SCN.at[r];if(!r)return null;
  var s=document.createElement("canvas");s.width=r[2];s.height=r[3];s.pic=1;
  if(SCN.ok){s.getContext("2d",{willReadFrequently:true}).drawImage(SCN.img,r[0],r[1],r[2],r[3],0,0,r[2],r[3]);PX.cache[n]=s;}
  return s;
};
/* 用同一張圖鋪滿一塊地方；ox、oy 是圖對齊的起點 */
PX.run=function(c,s,x,y,w,h,ox,oy){
  if(w<=0||h<=0)return;c.save();c.beginPath();c.rect(x,y,w,h);c.clip();ox=ox===undefined?x:ox;oy=oy===undefined?y:oy;
  for(var j=oy+Math.floor((y-oy)/s.height)*s.height;j<y+h;j+=s.height)for(var i=ox+Math.floor((x-ox)/s.width)*s.width;i<x+w;i+=s.width)c.drawImage(s,i,j);
  c.restore();
};
/* 保留四邊、中間重複：長桌、地毯 */
PX.fit=function(name,src,w,h,bx,by){
  return PX.sprite(name,w,h,function(p,c){
    var s=PX.pic(src),W=s.width,H=s.height,X=[[0,bx,0],[bx,W-2*bx,bx],[W-bx,bx,w-bx]],Y=[[0,by,0],[by,H-2*by,by],[H-by,by,h-by]];
    [1,0,2].forEach(function(b){[1,0,2].forEach(function(a){
      var u=X[a],v=Y[b],tw=a===1?w-2*bx:bx,th=b===1?h-2*by:by;
      for(var y=0;y<th;y+=v[1])for(var x=0;x<tw;x+=u[1]){var q=Math.min(u[1],tw-x),r=Math.min(v[1],th-y);if(q>0&&r>0)c.drawImage(s,u[0],v[0],q,r,u[2]+x,v[2]+y,q,r);}
    });});
  },null);
};
/* 指定的顏色 → 素材裡最接近的那一種 */
PX.near=function(L,col){
  var a=hexRGB(col),b=0,bv=1e9;L.forEach(function(h,i){var q=hexRGB(h),d=Math.pow(q[0]-a[0],2)+Math.pow(q[1]-a[1],2)+Math.pow(q[2]-a[2],2);if(d<bv){bv=d;b=i;}});return b;
};
PX.nearC={};
PX.wallPic=function(col){var k="w"+col;if(PX.nearC[k]===undefined)PX.nearC[k]=PX.near(SCN.walls,col);return PX.pic("wall_"+PX.nearC[k]);};
PX.sidePic=function(col){var k="s"+col;if(PX.nearC[k]===undefined)PX.nearC[k]=PX.near(SCN.siding,col);return PX.pic("siding_"+PX.nearC[k]);};
