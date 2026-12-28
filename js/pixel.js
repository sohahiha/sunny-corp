"use strict";
/* ================= 像素風格層 =================
   只換畫面，不碰遊戲邏輯與數值。放在 office.js、ui.js 之後載入，覆蓋繪圖函式。
   1 個世界單位 = 1 個美術像素，1 格 = 32×32 px，員工 = 24×32 px。
   這個檔案放色票、人物、螢幕與介面；地板、牆、家具、戶外在 js/pixel-scene.js。
   圖層順序：地面與牆 → 家具和角色（依前後排序）→ 車輛 → 狀態圖示 → 名牌與選取框。 */
var PX={cache:{},layer:null,mem:new WeakMap(),raw:1,snap:1,hover:null,icons:[]};

/* ---------- 共用色票：全部 48 色，由亮到暗 ---------- */
PX.PAL={
  blue:["#d9ebf7","#a9d0ec","#5b9fd8","#2f6fb0","#214a7d"],
  green:["#d8f1df","#a3dbb6","#4fb286","#2c8162","#1d5248"],
  leaf:["#e0eec4","#a9d67c","#5fae4d","#37793f"],
  gold:["#fcf1d8","#f8da8a","#f0b840","#c5872a"],
  wood:["#f7e6c8","#ebd2a6","#cc9a5e","#9c6838","#6b4327"],
  orange:["#fde3c6","#f8bc8e","#e97b34","#b5501f"],
  pink:["#fce0e8","#f5b6c9","#df6a93","#a43e6c"],
  purple:["#e8def6","#c8b2e8","#9469c4","#5f3f8e"],
  red:["#d94f45","#9a2f33"],
  skin:["#e8b68e","#bf855c","#85553a"],
  grey:["#ffffff","#eceef3","#c5cad6","#8c92a6","#585e76","#363c58","#222b4b","#2f2433"]
};
PX.OUT=PX.PAL.grey[7];                       // 所有物件的描邊
PX.EDGE="#3b2417";                           // 場景描邊：深棕
PX.SHADE="rgba(47,36,51,.22)";               // 硬邊影子
// 介面的 CSS 也用同一份色票：--px-blue-3 之類
Object.keys(PX.PAL).forEach(function(h){PX.PAL[h].forEach(function(v,i){document.documentElement.style.setProperty("--px-"+h+"-"+i,v);});});

/* 把任何顏色對到色票，並取出同色系的亮部與暗部 */
PX.tones={};
PX.tone=function(hex){
  if(PX.tones[hex])return PX.tones[hex];
  var q=hexRGB(hex),best=null,bd=1e9;
  Object.keys(PX.PAL).forEach(function(h){PX.PAL[h].forEach(function(v,i){var r=hexRGB(v),d=2*Math.pow(r[0]-q[0],2)+4*Math.pow(r[1]-q[1],2)+3*Math.pow(r[2]-q[2],2);if(d<bd){bd=d;best=[h,i];}});});
  var R=PX.PAL[best[0]],i=best[1],n=R.length-1;
  return PX.tones[hex]={b:R[i],hi:R[Math.max(0,i-1)],lo:R[Math.min(n,i+1)],dk:R[n]};
};
/* 房間主題：每種房間對到一個色系，其餘共用 */
PX.HUE={open:"wood",dev:"blue",studio:"pink",sales:"gold",mkt:"orange",support:"green",meeting:"purple",pantry:"wood",lounge:"leaf",
  lab:"blue",server:"grey",hr:"orange",media:"purple",boss:"gold",canteen:"gold"};
PX.theme=function(type){
  var h=PX.HUE[type]||"wood",R=PX.PAL[h],k=h==="wood"||h==="grey"?3:2;
  if(h==="grey")R=R.slice(1);
  return {hue:h,floor:R[0],seam:R[1],face:R[1],wallHi:R[k-1],wall:R[k],wallLo:R[k+1]||PX.OUT,chair:h==="wood"?PX.PAL.grey[4]:R[Math.min(3,R.length-1)],chairHi:h==="wood"?PX.PAL.grey[3]:R[2]};
};
PX.ROLE_HUE={eng:"blue",des:"pink",sal:"gold",mkt:"orange",sup:"green"};

/* ---------- 共用工具：做一張像素圖，並自動加 1px 描邊 ----------
   場景素材裡沒有的才用這裡畫。 */
PX.sprite=function(name,w,h,draw,outline){
  if(PX.cache[name])return PX.cache[name];
  var pic=PX.pic(name);if(pic)return pic;                          // 有素材就用素材（js/pixel-set.js）
  var s=document.createElement("canvas");s.width=w;s.height=h;
  var c=s.getContext("2d",{willReadFrequently:true});c.imageSmoothingEnabled=false;
  draw(function(x,y,pw,ph,col){c.fillStyle=col;c.fillRect(x,y,pw,ph);},c);
  if(outline!==null){
    var im=c.getImageData(0,0,w,h),d=im.data,src=new Uint8Array(w*h),o=hexRGB(outline||PX.OUT),i;
    for(i=0;i<w*h;i++)src[i]=d[i*4+3]>0?1:0;
    for(var y=0;y<h;y++)for(var x=0;x<w;x++){
      i=y*w+x;if(src[i])continue;
      if((x>0&&src[i-1])||(x<w-1&&src[i+1])||(y>0&&src[i-w])||(y<h-1&&src[i+w])){d[i*4]=o[0];d[i*4+1]=o[1];d[i*4+2]=o[2];d[i*4+3]=255;}
    }
    c.putImageData(im,0,0);
  }
  return PX.cache[name]=s;
};
/* 缺角像素框：名牌、施工牌共用 */
PX.box=function(c,x,y,w,h,edge,fill,lo){
  c.fillStyle=PX.SHADE;c.fillRect(x+4,y+h,w-6,2);
  c.fillStyle=PX.EDGE;c.fillRect(x+3,y,w-6,h);c.fillRect(x+1,y+1,w-2,h-2);c.fillRect(x,y+3,w,h-6);
  c.fillStyle=edge;c.fillRect(x+3,y+1,w-6,h-2);c.fillRect(x+1,y+3,w-2,h-6);
  c.fillStyle=fill;c.fillRect(x+3,y+3,w-6,h-6);
  c.fillStyle=lo;c.fillRect(x+3,y+h-5,w-6,2);
};
/* 四個角的像素括號 */
PX.corners=function(c,x,y,w,h,n,t,col){
  c.fillStyle=col;
  [[x,y,1,1],[x+w,y,-1,1],[x,y+h,1,-1],[x+w,y+h,-1,-1]].forEach(function(q){
    c.fillRect(q[2]>0?q[0]:q[0]-n,q[3]>0?q[1]:q[1]-t,n,t);c.fillRect(q[2]>0?q[0]:q[0]-t,q[3]>0?q[1]:q[1]-n,t,n);});
};

/* ---------- 電腦螢幕 ---------- */
/* 地板、牆、桌椅與其他場景素材都在 js/pixel-scene.js */
PX.monitor=function(role){
  var h=role&&PX.ROLE_HUE[role];return PX.pic("monitor_"+(role?{leaf:"green",grey:"blue",wood:"gold"}[h]||h||"blue":"off"));
};
/* ---------- 員工的髮色和膚色（人物怎麼畫在 js/pixel-lpc.js） ---------- */
PX.HAIRS=[PX.PAL.wood[4],PX.PAL.grey[5],PX.PAL.wood[3],PX.PAL.gold[2],PX.PAL.orange[3],PX.PAL.grey[7],PX.PAL.skin[2],PX.PAL.grey[3]];
PX.SKINS=[PX.PAL.orange[0],PX.PAL.skin[0],PX.PAL.orange[0],PX.PAL.skin[1],PX.PAL.skin[0],PX.PAL.skin[2]];
/* 頭上的狀態圖示：疲勞、警告、喝咖啡、開心有靈感、聊天 */
PX.bubble=function(k){
  var N=PX.PAL.grey,B=PX.PAL;
  return PX.sprite("status_"+({z:"tired","!":"alert",cof:"coffee",idea:"idea",talk:"talk"}[k]||k),20,20,function(p){
    p(2,1,16,12,N[0]);p(1,2,18,10,N[0]);p(2,12,16,1,N[2]);p(6,13,4,2,N[0]);p(6,15,2,2,N[0]);
    if(k==="z"){p(6,3,8,2,B.blue[3]);p(10,5,3,1,B.blue[3]);p(8,6,3,1,B.blue[3]);p(7,7,3,1,B.blue[3]);p(6,8,8,2,B.blue[3]);}
    if(k==="!"){p(9,3,3,5,B.red[0]);p(9,9,3,2,B.red[0]);}
    if(k==="cof"){p(5,6,8,5,B.wood[2]);p(13,7,2,3,B.wood[3]);p(6,6,6,1,B.wood[4]);p(7,3,1,2,N[3]);p(10,3,1,2,N[3]);}
    if(k==="idea"){p(7,3,6,5,B.gold[2]);p(8,8,4,1,B.gold[2]);p(8,3,2,2,B.gold[0]);p(8,9,4,2,N[3]);}
    if(k==="talk"){p(5,6,2,2,N[5]);p(9,6,2,2,N[5]);p(13,6,2,2,N[5]);}
  });
};
PX.look=function(p){          // 外觀只由員工編號、名字、年齡與職位決定，不寫回存檔
  var st=p.kind==="staff"?p.s||findStaff(p.sid):null,id=p.sid||0;
  if(st)return {shirt:PX.ROLE_HUE[st.role],fit:Math.floor(id/2)%3,skin:PX.SKINS[(id*5+st.face)%6],hair:PX.HAIRS[(id*3+st.hair)%8],style:id%6,suit:st.skill>=65,seat:st.seat,
    n:id*7+st.face*3+st.hair,sex:LPC.female(st.name)?"f":"m",old:st.age>=55?2:st.age>=45?1:0,tone:[0,1,0,0,2,0,1,0,0,3][(id*3+st.face)%10]};
  var h=Object.keys(PX.PAL).filter(function(q){return PX.PAL[q].indexOf(PX.tone(p.shirt).b)>=0;})[0]||"blue";
  if(["grey","red","skin"].indexOf(h)>=0)h="blue";
  var o={shirt:h,fit:0,skin:PX.tone(p.skin).b,hair:PX.tone(p.hair).b,style:p.kind==="ceo"?0:Math.round(p.until||0)%4,suit:true,tie:p.tie&&PX.tone(p.tie).b};
  if(p.kind==="ceo"){o.n=4;o.sex="m";o.old=0;o.tone=0;}else{o.n=Math.round((p.until||0)*13)%97;if(p.lkN===undefined)p.lkN=o.n;o.n=p.lkN;}
  return o;
};
function drawPerson(c,p){
  c.imageSmoothingEnabled=false;
  var m=PX.mem.get(p);if(!m){m={x:p.x,y:p.y,dir:"down",flip:false};PX.mem.set(p,m);}
  var dx=p.x-m.x,dy=p.y-m.y;
  if(p.moving&&(Math.abs(dx)>.01||Math.abs(dy)>.01)){if(Math.abs(dx)>Math.abs(dy)){m.dir="side";m.flip=dx<0;}else m.dir=dy<0?"up":"down";}
  else if(!p.moving&&!p.path.length)m.dir="down";
  m.x=p.x;m.y=p.y;
  var face=p.sit&&!p.moving&&p.face!==undefined,sit=face&&!PX.stands(p),id=p.sid||0,o=PX.look(p),X=Math.round(p.x),Y=Math.round(p.y);      // 站在工作台前面的人不坐下
  if(p.moving){o.act="walk";o.f8=Math.floor(p.walk*14)%8;}
  else if(sit&&p.face===0){o.act="type";o.f=Math.floor(OFF.t*4+id*1.7)%4;}
  else{o.act=sit?"sit":"idle";o.f=Math.floor(OFF.t*1.4+id*.6)%2;}
  o.dir=!face?m.dir:p.face===0?"up":p.face===2?"down":"side";      // 坐著的時候面向桌子
  if(!sit){c.fillStyle=PX.SHADE;c.fillRect(X-10,Y+7,20,3);c.fillRect(X-7,Y+10,14,1);}
  PX.man(c,o,X,Y,o.dir==="side"&&(face?p.face===3:m.flip));
  if(p===OFF.selP)PX.icons.push(function(){PX.corners(c,X-18,Y-41,36,sit?50:54,7,2,PX.PAL.gold[2]);});
  if(p.bubble&&CAM.z>.55)PX.icons.push(function(){PX.put(c,PX.bubble(p.bubble),X+8,Y-56);});
}
/* ---------- 房間狀態：懸停、已選取、客滿、升級中 ---------- */
PX.ring=function(c,k,t,col,hi){
  if(!SP.reg[k])return;
  PX.rim(k).forEach(function(q){
    if(q[4]==="h"){c.fillStyle=col;c.fillRect(q[0]-t,q[1]-t,q[2]+t*2,t);if(hi){c.fillStyle=hi;c.fillRect(q[0]-t,q[1]-t,q[2]+t*2,1);}}
    else{c.fillStyle=col;c.fillRect(q[4]==="l"?q[0]-t:q[0],q[1]-t,t,q[3]+t*2);}
  });
};
PX.building=function(c,k){
  var r=G.rooms[k],R=PX.roomRect(k),B=PX.PAL,mx=R.x+R.w/2,my=R.y+R.h/2+6,i;
  // 棋盤格網點蓋住房間，牆邊一圈警示條
  var pat=PX.sprite("build_dither",8,8,function(p){for(var a=0;a<4;a++)for(var b=0;b<4;b++)if(a%2===0&&b%2===(a/2)%2)p(a*2,b*2,2,2,B.gold[2]);},null);
  c.fillStyle=c.createPattern(pat,"repeat");PX.runs(k).forEach(function(q){c.fillRect(q[0]*32,q[1]*32,q[2]*32,32);});
  for(i=0;i<Math.floor((R.w-16)/16);i++){c.fillStyle=i%2?B.gold[2]:PX.OUT;c.fillRect(R.x+8+i*16,R.y+18,16,5);c.fillRect(R.x+8+i*16,R.y+R.h-14,16,5);}
  PX.box(c,mx-58,my-24,116,48,B.gold[2],B.gold[0],B.wood[1]);
  c.fillStyle=PX.OUT;c.font="700 13px 'Noto Sans TC',sans-serif";c.textAlign="center";c.textBaseline="middle";c.fillText("裝修中・"+r.build.left+" 天",mx,my-9);
  c.fillStyle=PX.OUT;c.fillRect(mx-42,my+4,84,10);c.fillStyle=B.wood[1];c.fillRect(mx-41,my+5,82,8);
  var n=Math.round(10*(1-r.build.left/r.build.total));for(i=0;i<n;i++){c.fillStyle=B.gold[2];c.fillRect(mx-40+i*8,my+6,7,6);c.fillStyle=B.gold[1];c.fillRect(mx-40+i*8,my+6,7,2);}
};

/* ---------- 滑鼠停在房間上時的提示框 ---------- */
(function(){
  var bind0=bindInput;
  bindInput=function(){
    bind0();
    cv.addEventListener("pointermove",function(e){if(e.pointerType!=="mouse"||PTR.down)return;var w=toWorld(e.offsetX,e.offsetY),h=hitTest(w.x,w.y);PX.hover=h&&h.type==="room"?h.k:null;});
    cv.addEventListener("pointerleave",function(){PX.hover=null;});
  };
})();

/* ---------- 縮放：吸附到固定級距，鏡頭對齊螢幕像素 ---------- */
(function(){
  var clamp0=clampCam,fit0=fitCamera,focus0=focusOn,abs=false;
  function levels(){var a=[.5,.75,1,2,3,4,5,6].map(function(v){return v/DPR;}),fit=a.filter(function(z){return z<=minZoom()*1.03;}).pop()||a[0];
    return a.filter(function(z){return z>=fit&&z<=2.4;});}      // 最小一級就是放得下整張地圖的那一級
  function near(L,z){return L.reduce(function(a,b){return Math.abs(Math.log(b/z))<Math.abs(Math.log(a/z))?b:a;});}
  clampCam=function(){
    var L=levels(),q=CAM.z/PX.snap,i=L.indexOf(PX.snap),best;
    if(abs||i<0||Object.keys(PTR.pts).length===2){PX.raw=CAM.z;best=near(L,CAM.z);}      // 直接指定倍率、雙指縮放
    else if(q>=1.2||q<=1/1.2){best=L[clamp(i+(q>1?1:-1),0,L.length-1)];PX.raw=best;}      // ＋／－ 按鈕：一次一級
    else{PX.raw=clamp(PX.raw*q,L[0],L[L.length-1]);best=near(L,PX.raw);}                 // 滾輪：累積到下一級
    CAM.z=best;clamp0();CAM.z=PX.snap=best;
    CAM.x=(VIEW.w/2-Math.round(DPR*(VIEW.w/2-CAM.x*best))/DPR)/best;
    CAM.y=(VIEW.h/2-Math.round(DPR*(VIEW.h/2-CAM.y*best))/DPR)/best;
  };
  function absolute(f){return function(a){abs=true;try{f(a);}finally{abs=false;}};}
  focusOn=absolute(focus0);
  // 全區：用放得下自己土地的最大級距
  fitCamera=absolute(function(){
    fit0();var L=levels(),R=PX.home&&PX.home();CAM.z=L[0];
    if(R){CAM.z=L.filter(function(z){return R.w*z<=VIEW.w&&R.h*z<=VIEW.h;}).pop()||L[0];CAM.x=R.x+R.w/2;CAM.y=R.y+R.h/2;}clampCam();
  });

  /* 平滑移動鏡頭：先算好終點（在固定級距上），中途才用零碎的倍率。玩家一動手就停 */
  var fly=0,snapCam=absolute(clampCam);
  function stop(){if(!fly)return;cancelAnimationFrame(fly);fly=0;snapCam();}
  PX.flyStop=stop;
  function flyTo(aim){
    stop();
    var a={x:CAM.x,y:CAM.y,z:CAM.z},b,t0=0,D=320;
    aim();b={x:CAM.x,y:CAM.y,z:CAM.z};
    if(SETTINGS.calm||SETTINGS.low||matchMedia("(prefers-reduced-motion:reduce)").matches)return;
    if(Math.abs(a.x-b.x)+Math.abs(a.y-b.y)<1&&a.z===b.z)return;
    CAM.x=a.x;CAM.y=a.y;CAM.z=a.z;
    function step(ts){
      t0=t0||ts;var t=Math.min(1,(ts-t0)/D),e=t*t*(3-2*t),z=a.z*Math.pow(b.z/a.z,e);
      var k=a.z===b.z?1-e:(1/z-1/b.z)/(1/a.z-1/b.z);      // 讓目標在畫面上走直線
      CAM.z=z;CAM.x=b.x+(a.x-b.x)*k;CAM.y=b.y+(a.y-b.y)*k;
      if(t<1){fly=requestAnimationFrame(step);return;}
      fly=0;CAM.x=b.x;CAM.y=b.y;CAM.z=b.z;snapCam();
    }
    fly=requestAnimationFrame(step);
  }
  /* 放大到剛好看得清楚這塊範圍；已經放得更大就維持，不會越點越小 */
  PX.flyRect=function(R){
    flyTo(function(){
      var L=levels(),fits=L.filter(function(z){return R.w*z<=VIEW.w*.96&&R.h*z<=VIEW.h*.96;}).pop()||L[0];
      CAM.z=Math.max(fits,L[Math.min(1,L.length-1)],PX.snap);CAM.x=R.x+R.w/2;CAM.y=R.y+R.h/2;snapCam();
    });
  };
  var near0=6*TS;      // 點人或走道時，放大到看得到周圍約 6 格
  function around(x,y){return {x:x-near0/2,y:y-near0/2,w:near0,h:near0};}
  focusOn=function(k){PX.flyRect(pr(k));};
  tapFocus=function(h,w){if(h&&h.type==="staff")PX.flyRect(around(h.p.x,h.p.y));else if(h)focusOn(h.k);else PX.flyRect(around(w.x,w.y));};
  var fit1=fitCamera,bind1=bindInput;
  PX.flyFit=function(){flyTo(fit1);};
  fitCamera=function(){stop();fit1();};
  bindInput=function(){
    cv.addEventListener("pointerdown",stop);cv.addEventListener("wheel",stop,{passive:true});      // 要比原本的操作先執行
    bind1();
    ["zoomIn","zoomOut"].forEach(function(id){var b=document.getElementById(id),f=b.onclick;b.onclick=function(){stop();f();};});
    document.getElementById("zoomFit").onclick=function(){flyTo(fit1);};
  };
})();

/* ================= 介面 ================= */
/* 像素階梯折線：以 3px 為一格，資料點仍落在原本的位置與數值 */
PX.stairs=function(pts,col){
  var g=3,out="",seen={};
  function cell(x,y){var k=x+","+y;if(seen[k])return;seen[k]=1;out+='<rect x="'+x*g+'" y="'+y*g+'" width="'+g+'" height="'+g+'" fill="'+col+'"/>';}
  for(var i=1;i<pts.length;i++){
    var x0=Math.round(pts[i-1][0]/g),y0=Math.round(pts[i-1][1]/g),x1=Math.round(pts[i][0]/g),y1=Math.round(pts[i][1]/g);
    var dx=Math.abs(x1-x0),dy=-Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1,e=dx+dy;
    for(;;){cell(x0,y0);if(x0===x1&&y0===y1)break;var e2=2*e;if(e2>=dy){e+=dy;x0+=sx;}else if(e2<=dx){e+=dx;y0+=sy;}}
  }
  return out;
};
PX.INC=PX.PAL.blue[3];PX.EXP=PX.PAL.orange[3];
finChart=function(hist){
  var box=$("tabContent"),W=Math.max(220,Math.floor((box?box.clientWidth:320)-44)),H=150,pl=50,pr2=10,pt=9,pb=24;
  var max=Math.max.apply(null,hist.map(function(x){return Math.max(x.inc,x.exp);}))*1.1||1;
  function X(i){return pl+(W-pl-pr2)*i/Math.max(1,hist.length-1);}
  function Y(v){return pt+(H-pt-pb)*(1-v/max);}
  var grid="";
  for(var g=0;g<=3;g++){var v=max*g/3,y=Math.round(Y(v));
    grid+='<rect x="'+(pl-3)+'" y="'+y+'" width="'+(W-pl-pr2+9)+'" height="'+(g?1:2)+'" fill="'+PX.PAL.wood[g?1:3]+'"/>';
    grid+='<text x="'+(pl-8)+'" y="'+(y+4)+'" text-anchor="end">'+fmtMoney(v).replace("$","")+'</text>';}
  function line(key,col){
    var pts=hist.map(function(x,i){return [X(i),Y(x[key])];});
    return PX.stairs(pts,col)+pts.map(function(p){var x=Math.round(p[0]/3)*3,y=Math.round(p[1]/3)*3;return '<rect x="'+(x-3)+'" y="'+(y-3)+'" width="9" height="9" fill="'+PX.PAL.gold[0]+'"/><rect x="'+(x-2)+'" y="'+(y-2)+'" width="7" height="7" fill="'+col+'"/>';}).join("");
  }
  var step=Math.ceil(hist.length/6),labels=hist.map(function(x,i){var last=hist.length-1;return i===last||(i%step===0&&last-i>=step)?'<text x="'+X(i)+'" y="'+(H-5)+'" text-anchor="middle">'+x.m+'月</text>':"";}).join("");
  var hits=hist.map(function(x,i){return '<rect x="'+(X(i)-12)+'" y="0" width="24" height="'+H+'" fill="transparent" data-tip="第 '+x.y+' 年 '+x.m+' 月｜收入 '+fmtMoney(x.inc)+'｜支出 '+fmtMoney(x.exp)+'｜淨額 '+fmtMoney(x.inc-x.exp)+'"/>';}).join("");
  return '<div class="legend"><span><i style="background:'+PX.INC+'"></i>收入</span><span><i style="background:'+PX.EXP+'"></i>支出</span></div><div class="chart" onmousemove="chartTip(event,this)" onmouseleave="this.querySelector(\'.tip\').style.display=\'none\'"><svg viewBox="0 0 '+W+' '+H+'" style="width:'+W+'px;height:'+H+'px" shape-rendering="crispEdges" role="img" aria-label="每月收入與支出">'+grid+line("exp",PX.EXP)+line("inc",PX.INC)+labels+hits+'</svg><div class="tip"></div></div>';
};
(function(){
  var init0=UI.init,money0=PANELS.money;
  UI.init=function(){
    init0();
    document.body.classList.add("px-demo");
    document.querySelectorAll("#toolbar button").forEach(function(b){var s=b.querySelector("svg");if(s)s.outerHTML=PX.svg(b.dataset.tab,'class="px-ico"');});
  };
  PANELS.money=function(){return '<div class="px">'+money0()+'</div>';};
})();
