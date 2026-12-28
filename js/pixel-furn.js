"use strict";
/* ================= 像素畫面：可以自己擺的家具、地板 =================
   data-furn.js 裡每一種家具的畫法。沿用 pixel.js 的色票與 pixel-scene.js 的零件，光從左上來、描邊 PX.EDGE。
   一格 32 像素；圖的寬度不超過佔的格數，高度可以往上超出（3/4 俯視）。在 pixel-build.js、pixel-plus.js 之後載入。 */

/* ---------- 單件素材：PX.fi(名稱, 色系) ---------- */
PX.FI={
  solar:[62,46,function(p,N,B){p(10,36,4,8,N[4]);p(48,36,4,8,N[4]);p(1,3,60,33,N[3]);p(1,3,60,1,N[1]);p(3,5,56,29,B.blue[4]);for(var i=0;i<4;i++)for(var j=0;j<3;j++){p(4+i*14,6+j*9,12,8,B.blue[3]);p(4+i*14,6+j*9,12,1,B.blue[2]);p(5+i*14,8+j*9,4,1,B.blue[1]);p(5+i*14,9+j*9,2,1,B.blue[1]);p(10+i*14,6+j*9,1,8,B.blue[4]);}}],
  seatSide:[22,28,function(p,N,B,W,hue){var R=B[hue],D=PX.DARKW;p(2,1,4,20,D[1]);p(2,1,4,2,D[0]);p(5,4,3,9,R[2]);p(5,4,3,2,R[1]);p(4,13,15,6,R[2]);p(4,13,15,2,R[1]);p(4,18,15,2,R[3]);p(4,20,2,7,D[2]);p(16,20,2,7,D[2]);}],
};
PX.fi=function(k,hue){var n="fi_"+k+(hue?"_"+hue:""),A=PX.FI[k];return PX.pic(n)||PX.asset(n,A[0],A[1],function(p){A[2](p,PX.PAL.grey,PX.PAL,PX.PAL.wood,hue);});};
/* 商戰的四樣裝飾有自己的圖 */
var _fExtra=PX.extra;PX.extra=function(k){return /^(warcup|throne|seacup|warmap)$/.test(k)?PX.fi(k):_fExtra(k);};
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
/* 行業設備：一件一張圖。圖裡沒有椅子的（SCN.gear），設備靠牆放，員工站在前面；其他的圖已經把椅子畫進去 */
PX.gear=function(pre,id){
  PX.SETS[id]=function(){var T=BD.ITEMS[id],n=pre+id;return [[PX.pic(n),T.w*16,SCN.gear[n]&&T.seat&&T.face!==2?T.h>1?46:18:T.h*32-2]];};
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

/* 地板編號（BD.FLOORS）→ 圖塊；1 是照用途 */
PX.GROUND=[null,null,["oak"],["walnut"],["tile","wood"],["check","gold"],["carpet","blue"],["carpet","red2"],["cement"],["marble"],["tatami"]];
BD.FLOORS.forEach(function(F,i){if(F&&F.th)PX.GROUND[i]=[F.th];});
PX.groundOf=function(v,k){return v>1&&PX.GROUND[v]?PX.GROUND[v]:PX.floorOf(k);};
/* 地板小圖 */
PX.floorImg=function(v,s){var g=PX.GROUND[v]||["tile","wood"],k="fl_"+v;if(!PX.cache[k])PX.cache[k]=PX.tile(g[0],g[1]).toDataURL();return '<img class="furn-img" alt="" src="'+PX.cache[k]+'" width="'+(s||28)+'" height="'+(s||28)+'">';};
/* 整間鋪了主題地板，牆面也換成那個主題的顏色 */
PX.wallAt=function(B,x,y){var v=x<0||y<0||x>=BD.W||y>=BD.H?0:B.floor[y*BD.W+x],F=v&&BD.FLOORS[v],T=F&&F.th&&THEMES[F.th];return T&&T.hall||null;};
PX.wallTone=function(B,y){if(y>=BD.H)return "";for(var x=0,s="";x<BD.W;x++){var v=B.floor[y*BD.W+x];s+=v>=FLOOR_TH?v:"";if(x%8===7)s+=",";}return s;};