"use strict";
/* ================= 介面擴充（六）：公司園區 =================
   園區大地圖（跟辦公室共用同一塊畫布）、土地卡片、園區小頁。規則在 sys-campus.js，大樓的圖在 pixel-campus.js。 */
var CU={way:"std",mark:"sky",swap:null,walk:[],key:"",cv:null,show:false,shut:0,bus:null};
UI.campus=false;

/* ---------- 位置：5 欄 3 列，每塊地 254×290 ---------- */
CU.rect=function(k){var L=LOTS[k];return {x:L.c*294+21,y:L.r*330+18,w:254,h:290};};
CU.night=function(){return G.clock>1065||G.clock<470;};
CU.owned=function(k){return k===HQ_LOT||lotOpen(k);};
/* 路口 (i,j) 之間哪些路走得通：旁邊有買下的地才有路 */
CU.edges=function(){
  var o=[];function at(c,r){var k="ABCDE".charAt(c)+(r+1);return c>=0&&c<5&&r>=0&&r<3&&CU.owned(k);}
  for(var i=0;i<6;i++)for(var j=0;j<4;j++){if(j<3&&(at(i-1,j)||at(i,j)))o.push([i,j,i,j+1]);if(i<5&&(at(i,j-1)||at(i,j)))o.push([i,j,i+1,j]);}
  return o;
};
CU.node=function(i,j){return [i*294+1,j===3?990:j*330-2];};

/* ---------- 地面：只在內容變動時重畫 ---------- */
CU.staticKey=function(){return [PX.seasonOf(),CZ_KEYS.map(function(z){return G.camp.z[z]?1:0;}).join(""),LOT_KEYS.map(function(k){var x=G.camp.b[k];return x?x.t+(x.lv||"b"):"-";}).join()].join("|");};
CU.paint=function(){
  if(PX.beforeStatic)PX.beforeStatic();
  var M=PX.M,s=document.createElement("canvas");s.width=WORLD_W+M*2;s.height=WORLD_H+M*2;var c=s.getContext("2d",{willReadFrequently:true});c.translate(M,M);c.imageSmoothingEnabled=false;
  var p=PX.painter(c),S=PX.SC,N=PX.PAL.grey,B=PX.PAL,r=PX.rng(4711),L=-M,Wd=WORLD_W+M*2,i,x,y;
  PX.fill(c,L,L,Wd,WORLD_H+M*2,"grass",PX.season||"");
  for(i=0;i<380;i++){x=L+r()*Wd;y=L+r()*(WORLD_H+M*2);if(y>980&&y<1110)continue;PX.put(c,PX.item("flower",["white","gold","pink"][i%3]),x,y);}
  // 園區步道：沿著買下的土地長出來
  CU.edges().forEach(function(e){
    var a=CU.node(e[0],e[1]),b=CU.node(e[2],e[3]),v=e[0]===e[2],X=v?a[0]-16:a[0]-16,Y=a[1]-16,W=v?32:b[0]-a[0]+32,H=v?b[1]-a[1]+32:32;
    p(X-2,Y-2,W+4,H+4,S.walk[3]);PX.fill(c,X,Y,W,H,"walk");
  });
  CU.edges().forEach(function(e){var a=CU.node(e[0],e[1]),b=CU.node(e[2],e[3]);[a,b].forEach(function(q){PX.fill(c,q[0]-16,q[1]-16,32,32,"walk");});});
  if(!G.camp.z.core){p(720,630,32,390,S.walk[3]);PX.fill(c,722,650,28,346,"walk");}
  // 大馬路：跟辦公室外面同一條
  PX.fill(c,L,996,Wd,24,"walk");p(L,995,Wd,1,S.walk[3]);p(L,1018,Wd,6,S.walk[2]);p(L,1018,Wd,2,S.walk[0]);p(L,1023,Wd,1,PX.EDGE);PX.fill(c,L,1024,Wd,68,"road");p(L,1024,Wd,3,S.road[3]);
  for(x=L;x<L+Wd;x+=40){if(x>700&&x<780)continue;p(x,1055,24,4,N[1]);p(x,1058,24,1,N[2]);}for(i=0;i<4;i++)p(712+i*18,1030,11,56,N[1]);
  p(L,1092,Wd,1,PX.EDGE);p(L,1093,Wd,5,S.walk[1]);p(L,1093,Wd,2,S.walk[0]);
  // 每塊地的地面
  Object.keys(LOTS).forEach(function(k){
    var R=CU.rect(k),b=G.camp.b[k],t=b&&b.t;
    if(!CU.owned(k)){
      for(i=0;i<9;i++)PX.put(c,PX.item(["bush","flower","tree2"][Math.floor(r()*2.4)]),R.x+20+r()*180,R.y+20+r()*180);
        for(x=R.x+6;x<R.x+R.w-6;x+=16){[R.y+6,R.y+R.h-20].forEach(function(q){p(x,q,5,14,PX.EDGE);p(x+1,q+1,3,12,B.wood[2]);p(x+5,q+4,11,3,B.wood[3]);});}
        for(y=R.y+6;y<R.y+R.h-8;y+=18){[R.x+6,R.x+R.w-11].forEach(function(q){p(q,y,5,14,PX.EDGE);p(q+1,y+1,3,12,B.wood[2]);p(q+1,y+14,3,4,B.wood[3]);});}
      return;
    }
    // 後院：樹、花圃和長椅
    if(k===HQ_LOT||b){[[.1,.2],[.27,.12],[.5,.1],[.74,.13],[.91,.22],[.06,.46],[.95,.48]].forEach(function(q,n){if((n*3+LOTS[k].c+LOTS[k].r)%4===3||t==="park"&&n>0&&n<4)return;var T1=PX.item(n%2?"tree2":"tree"),X=R.x+R.w*q[0]-T1.width/2+r()*10-5,Y=R.y+R.h*q[1]+34;p(X+T1.width*.2,Y-4,T1.width*.6,5,PX.SHADE);PX.put(c,T1,clamp(X,R.x,R.x+R.w-T1.width),Y-T1.height);});
      for(i=0;i<7;i++)PX.put(c,PX.item(i<2?"bush":"flower",i<2?undefined:["white","gold","pink"][i%3]),R.x+14+r()*(R.w-50),R.y+70+r()*70);}
    if(k===HQ_LOT||b&&t!=="park"){p(R.x+3,R.y+R.h-108,R.w-6,106,S.walk[3]);PX.fill(c,R.x+5,R.y+R.h-106,R.w-10,102,b&&!b.lv?"concrete":t==="fab"||t==="cloud"||t==="energy"?"concrete":"tile",t==="fab"||t==="cloud"||t==="energy"||b&&!b.lv?undefined:"wood");p(R.x+5,R.y+R.h-34,R.w-10,4,PX.SHADE);p(R.x+R.w/2-15,R.y+R.h-34,30,34,S.walk[0]);
      PX.put(c,PX.item("hedge"),R.x+8,R.y+R.h-30);PX.put(c,PX.item("hedge"),R.x+R.w-82,R.y+R.h-30);}
    else if(!b){p(R.x+12,R.y+40,R.w-24,R.h-70,S.grass[1]);for(x=R.x+12;x<R.x+R.w-12;x+=14){p(x,R.y+40,8,2,N[0]);p(x,R.y+R.h-32,8,2,N[0]);}for(y=R.y+40;y<R.y+R.h-32;y+=14){p(R.x+12,y,2,8,N[0]);p(R.x+R.w-14,y,2,8,N[0]);}}
  });
  // 外圍的樹
  var T=[];for(i=0;i<130;i++){x=L+r()*Wd;y=L+60+r()*(WORLD_H+M*2-80);if((x<-30||x>WORLD_W+24||y<-24||y>1140)&&!(y>960&&y<1140))T.push([x,y,i%3]);}
  T.sort(function(a,b){return a[1]-b[1];}).forEach(function(q){var t=PX.item(q[2]?"tree":"tree2");p(q[0]-t.width*.3,q[1]-4,t.width*.6,6,PX.SHADE);PX.put(c,t,q[0]-t.width/2,q[1]-t.height);});
  return s;
};

/* ---------- 路上的人：同事和訪客，只是畫面，不影響規則 ---------- */
CU.people=function(dt){
  var E=CU.edges(),end=HOURS[G.policy.hours].end,wk=G.dow<5,t=G.clock,n=0,vis=0,W=CU.walk;if(!E.length)return;
  var inC=G.staff.filter(function(s){return s.camp;}).length;
  if(t>470&&t<end+80)n=wk?Math.min(18,4+Math.round(G.staff.length/30)+Math.round(inC/10)):2;if(wk&&t>720&&t<780)n=Math.round(n*1.6);
  if(t>560&&t<1140&&G.camp.vd>0&&(G.camp.open===2||!wk))vis=clamp(Math.round(G.camp.vd/500),2,SETTINGS.low?8:26);
  if(SETTINGS.low)n=Math.min(n,6);
  function adj(i,j){return E.filter(function(e){return e[0]===i&&e[1]===j||e[2]===i&&e[3]===j;}).map(function(e){return e[0]===i&&e[1]===j?[e[2],e[3]]:[e[0],e[1]];});}
  function spawn(v){
    var e=E[Math.floor(Math.random()*E.length)],s=v?null:G.staff[Math.floor(Math.random()*G.staff.length)],R=Math.random,o=s?PX.look({kind:"staff",sid:s.id}):{shirt:["blue","pink","gold","green","orange","purple"][Math.floor(R()*6)],fit:Math.floor(R()*3),skin:PX.SKINS[Math.floor(R()*6)],hair:PX.HAIRS[Math.floor(R()*8)],style:Math.floor(R()*6),suit:false};
    W.push({v:v,a:[e[0],e[1]],b:[e[2],e[3]],t:R(),sp:26+R()*16,o:o,off:R()*18-9,age:0});
  }
  [[0,n],[1,vis]].forEach(function(q){var l=W.filter(function(w){return w.v===q[0];});if(l.length<q[1]&&(l.length<q[1]*.6||Math.random()<.05))spawn(q[0]);else if(l.length>q[1])W.splice(W.indexOf(l[0]),1);});
  CU.walk=W=W.filter(function(w){return E.some(function(e){return e[0]===w.a[0]&&e[1]===w.a[1]&&e[2]===w.b[0]&&e[3]===w.b[1]||e[2]===w.a[0]&&e[3]===w.a[1]&&e[0]===w.b[0]&&e[1]===w.b[1];});});
  W.forEach(function(w){
    var A=CU.node(w.a[0],w.a[1]),B=CU.node(w.b[0],w.b[1]),d=Math.hypot(B[0]-A[0],B[1]-A[1]);
    if(!G.paused){w.t+=dt*w.sp*(G.speed>1?1.6:1)/d;w.age+=dt;}
    if(w.t>=1){var nx=adj(w.b[0],w.b[1]),f=nx.filter(function(q){return q[0]!==w.a[0]||q[1]!==w.a[1];}),g=(f.length?f:nx)[Math.floor(Math.random()*(f.length||nx.length))];w.a=w.b;w.b=g;w.t=0;A=CU.node(w.a[0],w.a[1]);B=CU.node(w.b[0],w.b[1]);}
    var v=A[0]===B[0];w.x=A[0]+(B[0]-A[0])*w.t+(v?w.off:0);w.y=A[1]+(B[1]-A[1])*w.t+(v?0:w.off)+2;w.dir=v?B[1]>A[1]?"down":"up":"side";w.flip=B[0]<A[0];
  });
};

/* ---------- 每幀 ---------- */
CU.art=function(k){if(k===HQ_LOT)return ["hq",clamp(G.floors||1,1,4)];var x=G.camp.b[k];return x&&x.lv?[x.t==="mark"?"mark_"+x.s:x.t,x.lv]:null;};
CU.spriteOf=function(k,n){var a=CU.art(k);return a&&PX.CP.sprite(a[0],a[1],n);};
CU.pos=function(k,s){var R=CU.rect(k),b=G.camp.b[k];return {x:Math.round(R.x+R.w/2-s.width/2),y:Math.round(R.y+R.h-(b&&b.t==="park"?22:36)-s.height)};};
CU.site=function(c,k,b){                  // 工地：土堆、鷹架、會轉的吊車
  var R=CU.rect(k),B=PX.PAL,N=B.grey,p=PX.painter(c),x=R.x+34,y=R.y+R.h-44,f=1-b.build.left/b.build.total,h=b.lv?0:Math.round(26+f*104),i,j;
  if(!b.lv){
    p(x-1,y-h-1,152,h+2,PX.EDGE);p(x,y-h,150,h,"#d8c6a4");for(j=0;j<h;j+=22)for(i=0;i<5;i++){p(x+6+i*29,y-h+j+5,22,Math.min(13,Math.max(0,h-j-6)),"#7d6a56");}
    for(j=0;j<=h;j+=22)p(x-6,y-j-3,162,3,B.wood[2]);for(i=0;i<7;i++)p(x-6+i*26,y-h-8,3,h+8,B.wood[3]);
    PX.put(c,PX.item("barrier"),R.x+20,y+2);PX.put(c,PX.item("cone"),R.x+96,y+10);PX.put(c,PX.item("planks"),R.x+R.w-76,y+8);
  }
  var cx2=R.x+R.w-34,top=y-196,sw=SETTINGS.calm?0:Math.sin(OFF.t*.5+LOTS[k].c),len=Math.round(118*(.55+.45*Math.abs(sw))),dir=-1;
  p(cx2-5,top,12,196,PX.EDGE);p(cx2-4,top,10,196,B.gold[2]);for(j=0;j<190;j+=12){p(cx2-3,top+j+4,8,2,B.gold[3]);p(cx2+(j%24?-1:3),top+j+6,2,8,B.gold[3]);}
  p(cx2-len,top-9,len+36,10,PX.EDGE);p(cx2-len+1,top-8,len+34,8,B.gold[2]);p(cx2-len+1,top-8,len+34,2,B.gold[1]);p(cx2+18,top-4,16,16,PX.EDGE);p(cx2+19,top-3,14,14,N[4]);p(cx2-6,top-22,16,16,PX.EDGE);p(cx2-5,top-21,14,14,B.blue[1]);
  var hy=Math.round(46+22*Math.sin(OFF.t*.7));p(cx2-len+8,top+2,1,hy,PX.EDGE);p(cx2-len,top+hy,18,12,PX.EDGE);p(cx2-len+1,top+hy+1,16,10,B.orange[2]);p(cx2-len+1,top+hy+1,16,3,B.orange[1]);
};
CU.extra=function(c,k,x,o){              // 會動的部分：風車、煙、鴨子、探照燈
  var p=PX.painter(c),B=PX.PAL,N=B.grey,t=SETTINGS.calm?0:OFF.t,i,j;
  if(x.t==="energy")for(i=0;i<x.lv;i++){var T=PX.CP.TURB[i],a0=t*(G.wx==="wind"||G.wx==="storm"?3.2:1.4)+i;for(j=0;j<3;j++){var a=a0+j*2.0944;for(var q=3;q<34;q+=2){var X=o.x+T[0]+Math.cos(a)*q,Y=o.y+T[1]+Math.sin(a)*q,w=q<18?4:3;p(X-w/2-1,Y-w/2-1,w+2,w+2,PX.EDGE);}for(q=3;q<33;q+=2)p(o.x+T[0]+Math.cos(a)*q-1.5,o.y+T[1]+Math.sin(a)*q-1.5,3,3,N[0]);}p(o.x+T[0]-4,o.y+T[1]-4,8,8,PX.EDGE);p(o.x+T[0]-3,o.y+T[1]-3,6,6,N[2]);}
  if(x.t==="fab")for(i=0;i<=x.lv;i++)for(j=0;j<4;j++){var u=(t*.22+j/4+i*.17)%1,r=4+u*9;c.globalAlpha=.6*(1-u);PX.CP.ell(p,Math.round(o.x+36+i*26+u*18),Math.round(o.y+18-u*34+(1-i%2)*10),Math.round(r),Math.round(r*.7),N[0]);c.globalAlpha=1;}
  if(x.t==="park")for(i=0;i<2+x.lv;i++){var d=t*.12+i*1.7,X2=Math.round(o.x+116+Math.cos(d)*(38+i*7)),Y2=Math.round(o.y+116+Math.sin(d)*18),fl=Math.sin(d)>0?-1:1;p(X2-6,Y2-3,12,6,PX.EDGE);p(X2-5,Y2-3,10,4,i%2?B.gold[1]:N[0]);p(X2+fl*5-2,Y2-8,5,6,PX.EDGE);p(X2+fl*5-1,Y2-7,4,5,i%2?B.gold[1]:N[0]);p(X2+fl*8-1,Y2-5,3,2,B.orange[2]);p(X2-8,Y2+3,16,1,B.blue[0]);}
  if(CU.night()&&(x.t==="hall"||x.t==="mark")){var W2=CU.spriteOf(k,true).width;c.globalAlpha=.16;for(i=0;i<2;i++){var g=Math.sin(t*.5+i*2)*.5+(i?.45:-.45),bx=o.x+W2/2+(i?40:-40),by=o.y+(x.t==="mark"?60:40);c.fillStyle=B.gold[1];c.beginPath();c.moveTo(bx-3,by);c.lineTo(bx+Math.sin(g)*190-18,by-190);c.lineTo(bx+Math.sin(g)*190+18,by-190);c.lineTo(bx+3,by);c.fill();}c.globalAlpha=1;}
};
CU.ring=function(c,k,t,col,hi){var R=CU.rect(k),x=R.x-2,y=R.y-2,w=R.w+4,h=R.h+4;c.fillStyle=col;c.fillRect(x-t,y-t,w+t*2,t);c.fillRect(x-t,y+h,w+t*2,t);c.fillRect(x-t,y,t,h);c.fillRect(x+w,y,t,h);if(hi){c.fillStyle=hi;c.fillRect(x-t,y-t,w+t*2,1);}};
CU.labels=function(c){
  if(PX.hover&&LOTS[PX.hover]&&PX.hover!==OFF.sel)CU.ring(c,PX.hover,2,PX.PAL.grey[0]);if(OFF.sel&&LOTS[OFF.sel])CU.ring(c,OFF.sel,4,PX.PAL.gold[2],PX.PAL.gold[0]);
  if(CU.swap)CU.ring(c,CU.swap,5,PX.PAL.leaf[2],PX.PAL.leaf[0]);
  var z=CAM.z,o=campNow(),done0={},tiny=z*294<150;
  Object.keys(LOTS).forEach(function(k){
    var R=CU.rect(k),mx=R.x+R.w/2,x=G.camp.b[k],by=R.y+R.h+6;
    if(k===HQ_LOT){PX.plate(c,mx,by,tiny?"總部":G.name.slice(0,8)+"總部",tiny?"":(G.floors||1)+" 層",PX.tone(G.color).b,false);return;}
    if(!lotOpen(k)){if(z>=.4)PX.sign(c,mx,R.y+R.h/2,CZ[LOTS[k].z].name+"・待售",{dark:1,icon:"lock"});return;}
    if(!x){PX.onScreen(c,mx,R.y+R.h/2,function(){c.drawImage(PX.item("plus"),-15,-28);});PX.sign(c,mx,R.y+R.h/2+18/z,"空地 "+k);return;}
    var s=campSeats(k),n=s?campStaff(k).length:0;PX.plate(c,mx,by,campName(k),CB[x.t].one||tiny?"":"Lv."+(x.lv||1)+(s?"・"+n+"/"+s:""),CU.edge(x.t),s&&n>=s);
    if(x.build)PX.onScreen(c,mx,R.y+R.h*.62,function(){var B=PX.PAL;PX.box(c,-58,-24,116,48,B.gold[2],B.gold[0],B.wood[1]);c.fillStyle=PX.OUT;c.font="700 13px "+PX.FONT;c.fillText((x.lv?"擴建中・":"施工中・")+x.build.left+" 天",0,-9);c.fillStyle=PX.OUT;c.fillRect(-42,4,84,10);c.fillStyle=B.wood[1];c.fillRect(-41,5,82,8);c.fillStyle=B.gold[2];c.fillRect(-40,6,Math.round(80*(1-x.build.left/x.build.total)),6);});
  });
  o.links.forEach(function(l){
    var A=CU.rect(l.a),B=CU.rect(l.b),h=LOTS[l.a].r===LOTS[l.b].r,x=h?(A.x+A.w+B.x)/2:A.x+A.w/2+82,y=h?A.y+A.h*.66:(A.y+A.h+B.y)/2,q=l.a+l.b,m=done0[q]||0;done0[q]=m+1;
    var sel=CU.show||OFF.sel&&(l.a===OFF.sel||l.b===OFF.sel);PX.layBadge(c,x,y+m*24/z,sel?l.bad?"太吵":CL[l.id].name:"",!!l.bad);
  });
};
CU.edge=function(t){return {tech:PX.PAL.blue[2],city:PX.PAL.orange[2],life:PX.PAL.pink[2],open:PX.PAL.leaf[2],mark:PX.PAL.gold[2]}[CB[t].grp];};
CU.draw=function(dt){
  OFF.t+=dt;var k0=CU.staticKey();if(k0!==CU.key||!CU.cv){CU.key=k0;CU.cv=CU.paint();}CU.people(dt);
  var c=cx,z=CAM.z,n=CU.night(),items=[];
  c.setTransform(1,0,0,1,0,0);c.imageSmoothingEnabled=false;c.fillStyle=PX.SC.grass[2];c.fillRect(0,0,cv.width,cv.height);c.setTransform(DPR*z,0,0,DPR*z,DPR*(VIEW.w/2-CAM.x*z),DPR*(VIEW.h/2-CAM.y*z));
  PX.put(c,CU.cv,-PX.M,-PX.M);
  Object.keys(LOTS).forEach(function(k){if(CU.owned(k)&&(k===HQ_LOT||G.camp.b[k]))items.push({y:CU.rect(k).y+CU.rect(k).h-36,k:k});});CU.walk.forEach(function(w){items.push({y:w.y+8,w:w});});items.sort(function(a,b){return a.y-b.y;});
  items.forEach(function(q){
    if(q.w){var w=q.w,o=Object.assign({act:"walk",dir:w.dir,f:Math.floor(w.age*7)%4},w.o),X=Math.round(w.x),Y=Math.round(w.y);if(G.paused)o.f=1;c.fillStyle=PX.SHADE;c.fillRect(X-7,Y+7,14,3);PX.put(c,PX.person(o),X-12,Y-22,w.dir==="side"&&w.flip);return;}
    var x=G.camp.b[q.k],s=CU.spriteOf(q.k,n);
    if(s){var pos=CU.pos(q.k,s);if(!x||x.t!=="park"){c.fillStyle=PX.SHADE;c.fillRect(pos.x+10,pos.y+s.height-3,s.width-8,8);}PX.put(c,s,pos.x,pos.y);if(x)CU.extra(c,q.k,x,pos);}
    if(x&&x.build)CU.site(c,q.k,x);
  });
  var sd=_seed;drawCars(c);_seed=sd;if(PX.weather)PX.weather(c,dt);
  c.setTransform(DPR,0,0,DPR,0,0);var t=G.clock,tint=t<510?"rgba(255,226,160,"+(.1*(510-t)/60)+")":t>1050?"rgba(48,56,120,"+(.3*Math.min(1,(t-1050)/120))+")":null;if(tint){c.fillStyle=tint;c.fillRect(0,0,VIEW.w,VIEW.h);}
  c.setTransform(DPR*z,0,0,DPR*z,DPR*(VIEW.w/2-CAM.x*z),DPR*(VIEW.h/2-CAM.y*z));
  if(n)items.forEach(function(q){var a=q.k&&CU.art(q.k);if(!a)return;var g=PX.CP.glow(a[0],a[1]),o=CU.pos(q.k,g);PX.put(c,g,o.x,o.y);});
  CU.labels(c);
};
var _uDraw=drawOffice;drawOffice=function(dt,gm){if(UI.campus&&!(G&&G.started&&campOn()))UI.campus=false;if(UI.campus)CU.draw(dt);else _uDraw(dt,gm);};
var _uHit=hitTest;hitTest=function(x,y){if(!UI.campus)return _uHit(x,y);var l=Object.keys(LOTS);for(var i=0;i<l.length;i++){var R=CU.rect(l[i]);if(x>R.x-8&&x<R.x+R.w+8&&y>R.y-8&&y<R.y+R.h+14)return {type:"room",k:l[i]};}return null;};
var _uFocus=focusOn;focusOn=function(k){if(!LOTS[k])return _uFocus(k);PX.flyRect(CU.rect(k));};
var _uTap=tapFocus;tapFocus=function(h,w){if(UI.campus&&CU.swap)return;_uTap(h,w);};      // 對調大樓時要看得到全部的地

/* ---------- 切換園區與樓層 ---------- */
UI.goCampus=function(){if(!campOn())return;UI.campus=true;UI.swap=null;OFF.sel=null;OFF.selP=null;PX.hover=null;UI.insp=null;fitCamera();UI.floorBar();};
var _uFloor=UI.setFloor;UI.setFloor=function(f){if(UI.campus){UI.campus=false;CU.swap=null;UI.insp=null;PX.hover=null;_uFloor(f);fitCamera();UI.floorBar();return;}_uFloor(f);};
var _uFloorBar=UI.floorBar;UI.floorBar=function(){
  var el=$("floorCtl");if(!el||!G)return;if(!G.started||!campOn())return _uFloorBar();
  var h='<button class="camp-b'+(UI.campus?" on":"")+'" data-act="campus" aria-label="看園區">園區</button>';for(var f=G.floors||1;f>=1;f--)h+='<button class="'+(UI.floor===f&&!UI.campus?"on":"")+'" data-act="floor" data-v="'+f+'" aria-label="'+f+' 樓">'+f+'F</button>';el.style.display="";if(el.dataset.h!==h){el.dataset.h=h;el.innerHTML=h;}
};
ACT.campus=function(){UI.goCampus();sfx("click");UI.view.office="camp";if(UI.tab!=="office")UI.setTab("office");else UI.render();};
var _uFocusRoom=ACT.focusRoom;ACT.focusRoom=function(k){if(LOTS[k])return ACT.lot(k);if(UI.campus)UI.setFloor(floorOf(k));_uFocusRoom(k);};
ACT.lot=function(k){if(!UI.campus)UI.goCampus();if(CU.swap&&CU.swap!==k&&k!==HQ_LOT)return CU.askSwap(k);OFF.sel=k;focusOn(k);UI.showRoom(k);if(UI.tab==="office")UI.render();};
var _uAfterLoad=UI.afterLoad;UI.afterLoad=function(){_uAfterLoad();UI.campus=false;CU.swap=null;CU.walk=[];CU.key="";};
var _uShowRoom=UI.showRoom;UI.showRoom=function(k){if(LOTS[k]&&CU.swap&&CU.swap!==k&&k!==HQ_LOT)return CU.askSwap(k);_uShowRoom(k);};

/* ---------- 土地卡片 ---------- */
var _uRoomCard=roomCard;roomCard=function(k){return LOTS[k]?lotCard(k):_uRoomCard(k);};
function wayRow(t,lv){return '<div class="mini strong">施工方式</div><div class="seg">'+Object.keys(CWAY).map(function(w){return '<button class="'+(CU.way===w?"on":"")+'" data-act="cway" data-v="'+w+'">'+CWAY[w].name+'</button>';}).join("")+'</div>'+sub(CWAY[CU.way].desc+(t?"。這次 "+campDays(t,lv,CU.way)+" 天":""));}
ACT.cway=function(w){CU.way=w;UI.renderInspector();if(UI.dlgR&&$("productOverlay").classList.contains("show"))UI.dlgR();};
function campTags(k,t){
  var o=campTry(k,t),l=campLinks(k,o);if(!l.length)return "";
  return '<span class="ltags">'+l.map(function(x){return x.bad?tagB("太吵："+campName(x.k)):tagG(CL[x.id].name+"："+campName(x.k));}).join("")+'</span>';
}
function lotCard(k){
  var L=LOTS[k],x=G.camp.b[k];
  if(k===HQ_LOT)return '<div class="card insp">'+insHead(icon("office"),"#fdf0d6",esc(G.name)+"總部",(G.floors||1)+" 層樓・"+seatedStaff().length+" 人")+PX.CP.img(CU.art(HQ_LOT)[0],CU.art(HQ_LOT)[1],G.floors>4?170:110)+sub("研發、創意、商務大樓和交通轉運站蓋在總部旁邊，效果會更好。")+'<div class="btnrow">'+btn("進去看看","floor","1","sm")+'</div></div>';
  if(!lotOpen(k)){
    var z=L.z,Z=CZ[z],e=landBlock(z);
    return '<div class="card insp">'+insHead(icon("lock"),"#e9dcc0",Z.name,"還沒買下")+sub("這一區有 "+LOT_KEYS.filter(function(q){return LOTS[q].z===z;}).length+" 塊地，買下後就能蓋大樓。")+btn("買下"+Z.name+" "+fmtMoney(Z.cost),"buyLand",z,"",!!e)+(e?sub(e,"bad-t"):"")+'</div>';
  }
  if(!x)return '<div class="card insp">'+insHead("+","#e4f0d3","空地 "+k,"可以蓋一棟大樓")+wayRow()+buildList(k)+'</div>';
  var T=CB[x.t],o=campNow(),l=campLinks(k),p=o.pw[k],sug=CL_KEYS.filter(function(id){return (CL[id].a.indexOf(x.t)>=0||CL[id].b.indexOf(x.t)>=0)&&!l.some(function(q){return q.id===id;});}).map(function(id){return (CL[id].a.indexOf(x.t)>=0?CL[id].b:CL[id].a).filter(function(t){return t!=="hq";}).slice(0,3).map(function(t){return CB[t].name;}).join("或");}).filter(Boolean).slice(0,3);
  var h='<div class="card insp">'+insHead(icon("office"),"#fdf0d6",campName(k),(T.one?"地標":T.name===campName(k)?"Lv"+(x.lv||1):"")+(x.g?"・綠建材":"")+"・"+k)+PX.CP.img(x.t==="mark"?"mark_"+x.s:x.t,Math.max(1,x.lv),110)+sub(T.one?MARKS[x.s].desc:T.desc);
  if(x.build)h+=sub((x.lv?"擴建到 Lv"+x.build.to+"，原本的樓層照常使用":"施工中")+"，還要 "+x.build.left+" 天。")+bar(x.build.total-x.build.left,x.build.total);
  if(x.lv)h+='<div class="statline">'+stat2("目前效果",Math.round(p*100)+"%")+stat2("每月維護",fmtMoney(T.cost*(T.one?.002:.006)*(1+.6*(x.lv-1))*(x.g?.7:1)*(1+o.up)))+'</div>'+sub(campDesc(x.t,x.lv,p,x.s));
  h+=l.map(function(q){return '<div class="lrow'+(q.bad?" bad":"")+'"><b>'+(q.bad?"太吵了":CL[q.id].name)+'</b><small>'+(q.bad?campName(q.q)+"的效果 −15%，吵的是"+campName(q.q===k?q.k:k):"隔壁是"+campName(q.k)+"・兩棟效果各 +12%")+'</small></div>';}).join("")+(sug.length&&l.length<LOT_NB[k].length?sub("旁邊還可以放："+sug.join("、")):"");
  h+="</div>";
  if(T.seats&&x.lv){var st=campStaff(k),cap=campSeats(k),fit=st.filter(function(s){return T.roles.indexOf(s.role)>=0;}).length;
    h+='<div class="card insp"><h2>進駐員工 '+st.length+"/"+cap+'</h2>'+bar(st.length,cap,"var(--bar-info)")+sub("專長符合的有 "+fit+" 人。過去上班的人不佔總部座位。")+'<div class="btnrow">'+btn("自動派人","campFill",k,"sm",st.length>=cap)+btn("全部調回總部","campBack",k,"ghost sm",!st.length)+'</div>'+(st.length?sub(st.slice(0,14).map(function(s){return esc(s.name)+"（"+ROLES[s.role].short+"）";}).join("、")+(st.length>14?" 等 "+st.length+" 人":"")):"")+'</div>';}
  h+='<div class="card insp"><h2>工程</h2>';
  if(!T.one&&x.lv&&x.lv<3&&!x.build){var e2=campUpBlock(k,CU.way);h+=wayRow(x.t,x.lv+1)+item("擴建到 Lv"+(x.lv+1),campDesc(x.t,x.lv+1,p)+(e2?'<br><span class="bad-t">'+e2+'</span>':""),btn(fmtMoney(campCost(x.t,x.lv+1,CU.way)),"campUp",k,"sm",!!e2));}
  h+='<div class="btnrow">'+btn(CU.swap===k?"取消對調":"對調位置","campSwap",k,"ghost sm",!!x.build)+btn("拆掉","campDel",k,"ghost sm danger",!!x.build)+'</div>'+(CU.swap===k?sub("點地圖上另一塊地，就會跟它對調。"):"")+'</div>';
  return h;
}
function buildList(k){
  var lock=[],h="";
  CB_KEYS.filter(function(t){return !CB[t].one;}).map(function(t){return {t:t,p:sum(campLinks(k,campTry(k,t)),function(l){return l.bad?-1:1;}),e:lotBlock(k,t,CU.way)};}).sort(function(a,b){return b.p-a.p;}).forEach(function(q){
    var T=CB[q.t];if(campOf(q.t).length>=T.max){lock.push(T.name);return;}
    h+=item(T.name,campDesc(q.t,1,1)+campTags(k,q.t)+(q.e&&!/^資金/.test(q.e)?'<br><span class="bad-t">'+q.e+'</span>':""),fmtMoney(campCost(q.t,1,CU.way))+"<br>"+btn("蓋","campBuild",k+":"+q.t,"sm",!!q.e,q.e),'<span class="camp-ic">'+PX.CP.img(q.t,1,44)+'</span>');
  });
  if(!campOf("mark").length){var e=lotBlock(k,"mark",CU.way);
    h+='<div class="mini strong">地標（整個園區只能選一種）</div>'+Object.keys(MARKS).map(function(s){return item(MARKS[s].name,MARKS[s].desc+"<br>"+campFx(MARKS[s].fx)+"、"+campFx(CB.mark.fx)+campTags(k,"mark"),fmtMoney(campCost("mark",1,CU.way))+"<br>"+btn("蓋","campBuild",k+":mark:"+s,"sm",!!e),'<span class="camp-ic">'+PX.CP.img("mark_"+s,1,54)+'</span>');}).join("")+(e?sub(e,"bad-t"):"");}
  return h+(lock.length?sub("已經蓋到上限："+lock.join("、")):"");
}
act("buyLand",buyLand,"買下新的土地了！","fanfare");
act("campUp",function(k){return campUp(k,CU.way);},"開始擴建","build");
ACT.campBuild=function(v){var a=v.split(":");function go(){var e=campBuild(a[0],a[1],CU.way,a[2]);toast(e||"開工了，"+G.camp.b[a[0]].build.left+" 天後完工");sfx(e?"error":"build");UI.render();}
  if(a[1]==="mark")confirmBox("蓋「"+MARKS[a[2]].name+"」？","要花 "+fmtMoney(campCost("mark",1,CU.way))+"。整個園區只能有一座地標，之後要換就得拆掉重蓋。",go);else go();};
ACT.campFill=function(k){var n=campFill(k);memoClear();toast(n?n+" 位同事搬進"+campName(k):"沒有適合的人可以派");sfx(n?"good":"error");UI.render();};
ACT.campBack=function(k){campClear(k);assignSeats();toast("大家回到總部了");UI.render();};
ACT.campDel=function(k){var n=campStaff(k).length;confirmBox("拆掉"+campName(k)+"？","會退回三成工程費 "+fmtMoney(campRefund(k))+"。"+(n?"裡面的 "+n+" 人會回總部。":""),function(){var e=campDemolish(k);toast(e||"拆掉了");sfx(e?"error":"build");UI.render();});};
ACT.campSwap=function(k){CU.swap=CU.swap===k?null:k;if(CU.swap){if(UI.campus)fitCamera();else UI.goCampus();}if(CU.swap){OFF.sel=k;UI.insp={type:"room",k:k};toast("再點一塊地，跟它對調");}UI.render();};
CU.askSwap=function(k){
  var a=CU.swap,d=campSwapTry(a,k),e=!lotOpen(k)?"那塊地還沒買下":G.camp.b[k]&&G.camp.b[k].build?"那棟還在施工":"";if(e){toast(e);sfx("error");return;}var g=d.next-d.now;
  confirmBox("對調"+campName(a)+"和"+(G.camp.b[k]?campName(k):"空地 "+k)+"？","搬遷費 "+fmtMoney(campSwapCost(a,k))+"。"+(g>0?"好的鄰居關係會多 "+g+" 組。":g<0?"好的鄰居關係會少 "+(-g)+" 組。":"鄰居關係的數量不變。"),function(){var r=campSwap(a,k);CU.swap=null;OFF.sel=r?a:k;UI.insp={type:"room",k:OFF.sel};toast(r||"換好了");sfx(r?"error":"build");UI.render();});
};

/* ---------- 辦公室 → 園區 ---------- */
var _uViews=views;views=function(tab,list){return _uViews(tab,tab==="office"&&!list.some(function(x){return x[0]==="camp";})?list.concat([["camp","園區"]]):list);};
var _uOffice=PANELS.office;PANELS.office=function(){
  if(UI.view.office==="camp"){if(campOn()&&!UI.campus)UI.goCampus();return views("office",[["room","房間"],["lay","佈局"],["floor","樓層"],["deco","佈置"]])+campPanel();}
  if(UI.campus)UI.setFloor(UI.floor||1);return _uOffice();
};
function campMini(){
  var o=campCalc(G.camp.b,true),h="";
  function gap(a,b,dir){var l=o.links.filter(function(x){return x.a===a&&x.b===b;});if(!l.length)return '<i class="lgap '+dir+'"></i>';var bad=l.some(function(x){return x.bad;});return '<button type="button" class="lgap '+dir+(bad?" bad":" good")+'" data-act="campTip" data-v="'+a+":"+b+'" aria-label="'+esc(campName(a)+"和"+campName(b)+"："+l.map(function(x){return x.bad?"太吵":CL[x.id].name;}).join("、"))+'">'+(bad?"!":"+")+'</button>';}
  for(var r=1;r<4;r++){
    for(var c=0;c<5;c++){var k="ABCDE".charAt(c)+r,x=G.camp.b[k],op=CU.owned(k);h+='<button type="button" class="lcell'+(op?"":" lock")+(OFF.sel===k?" on":"")+'" data-act="lot" data-v="'+k+'" style="background:'+(k===HQ_LOT?PX.PAL.gold[1]:x?{tech:"#bcd9ef",city:"#fbd2a8",life:"#f8cdd9",open:"#cfe6b4",mark:"#f8da8a"}[CB[x.t].grp]:op?"#fffaf0":"#d8cbb0")+'"><b>'+(k===HQ_LOT||x?campName(k):op?"空地":"待售")+'</b>'+(x&&x.build?"<small>施工 "+x.build.left+" 天</small>":x&&!CB[x.t].one?"<small>Lv"+x.lv+"</small>":"")+'</button>';if(c<4)h+=gap(k,"ABCDE".charAt(c+1)+r,"h");}
    if(r<3)for(c=0;c<5;c++){h+=gap("ABCDE".charAt(c)+r,"ABCDE".charAt(c)+(r+1),"v");if(c<4)h+="<i></i>";}
  }
  return '<div class="lmap camp">'+h+'</div>';
}
ACT.campTip=function(v){var a=v.split(":"),l=campCalc(G.camp.b,true).links.filter(function(x){return x.a===a[0]&&x.b===a[1];});toast(l.map(function(x){return x.bad?campName(x.q)+"被吵到，效果 −15%":CL[x.id].name+"："+campName(x.a)+" × "+campName(x.b)+"，效果各 +12%";}).join("；"));sfx("click");};
ACT.campShow=function(){CU.show=!CU.show;sfx("click");UI.render();};
function stars(n){return '<span class="cstars" aria-label="'+n+' 顆星">'+[1,2,3,4,5].map(function(i){return '<i class="'+(i<=n?"on":"")+'">★</i>';}).join("")+'</span>';}
function campPanel(){
  var C=G.camp,o=campNow(),any=Object.keys(C.b).length,h="";
  if(!campOn())return card("公司園區",sub("成為「"+STAGES[CZ.core.stage].name+"」後，可以買下總部旁邊的土地，蓋自己的園區。")+'<div class="camp-prev">'+["rd","park","expo","food"].map(function(t){return PX.CP.img(t,2,72);}).join("")+'</div>'+sub("大樓要跟誰當鄰居、要不要開放參觀、最後蓋哪一座地標，都由你決定。"));
  var nz=CZ_KEYS.filter(function(z){return !C.z[z];});
  if(nz.length&&!C.z.core)h+=card("買下第一塊地",sub("總部四周有 "+LOT_KEYS.length+" 塊地，分三區出售。每塊地可以蓋一棟大樓。"),"hot");
  if(C.z.core){
    var nx=CSTAR[o.star+1];
    h+=card("園區星級",stars(o.star)+(nx?bar(o.score,nx.s,"var(--bar-info)")+sub("分數 "+o.score+"，"+nx.s+" 分升到 "+(o.star+1)+" 顆星（"+nx.d+"）"):sub("分數 "+o.score+"，已經是最高星級"))+CSTAR.map(function(s,i){return i?'<div class="wreq'+(o.star>=i?" ok":"")+'"><i>'+(o.star>=i?"✓":"")+'</i>'+i+" 星（"+s.s+" 分）："+s.d+'</div>':"";}).join("")+sub("每棟每級 1 分、地標 8 分、每組搭配 1 分、每種特色 3 分，太吵一處扣 2 分。"));
    h+=card("園區配置",campMini()+sub("點一塊地可以蓋大樓或管理。綠色「+」是搭配，紅色「!」是太吵。")+'<div class="btnrow">'+btn(CU.show?"地圖上收起名稱":"地圖上顯示搭配","campShow","",CU.show?"sm":"ghost sm")+'</div>');
  }
  if(nz.length)h+=card("土地",nz.map(function(z){var e=landBlock(z);return item(CZ[z].name,LOT_KEYS.filter(function(k){return LOTS[k].z===z;}).length+" 塊地"+(e?'<br><span class="bad-t">'+e+'</span>':""),btn(fmtMoney(CZ[z].cost),"buyLand",z,"sm",!!e));}).join(""));
  if(!any)return h;
  var tw=LOT_KEYS.filter(function(k){return campSeats(k);});
  if(tw.length)h+=card("進駐員工",tw.map(function(k){var n=campStaff(k).length,s=campSeats(k);return item(campName(k)+" "+n+"/"+s,CB[C.b[k].t].roles.map(function(r){return ROLES[r].name;}).join("、"),btn("自動派人","campFill",k,"sm",n>=s)+btn("看","lot",k,"ghost sm"));}).join(""));
  if(campHas("visit")){
    var d=campDemand(true,true),cap=campCap();
    h+=card("開放參觀",'<div class="seg">'+COPEN.map(function(x,i){return '<button class="'+(C.open===i?"on":"")+'" data-act="campOpen" data-v="'+i+'">'+x.name+'</button>';}).join("")+'</div>'+sub(COPEN[C.open].desc)+'<div class="seg">'+["收門票","免費入場"].map(function(x,i){return '<button class="'+(C.free===i?"on":"")+'" data-act="campFree" data-v="'+i+'">'+x+'</button>';}).join("")+'</div>'+sub(C.free?"人會多五成，形象變好，但每人只花約 "+fmtMoney(CTICKET.free):"每人約 "+fmtMoney(CTICKET.paid))+
      '<div class="statline three">'+stat2("累積訪客",fmtNum(C.vt))+stat2("這個月",fmtNum(C.vm))+stat2("上個月",fmtNum(C.vl))+'</div>'+sub("週末大約會來 "+fmtNum(d)+" 人，每天最多接待 "+fmtNum(cap)+" 人。"+(d>cap?'<span class="bad-t">太擠了，擴建訪客中心或蓋交通轉運站。</span>':"")));
  }else h+=card("開放參觀",sub("蓋好訪客中心，就能開放大家來參觀，有門票收入，也會多一些粉絲。"));
  var tot=[["搭配",o.good+" 組"],["太吵",o.bad+" 處"],["每月維護",fmtMoney(campUpkeep())]],fx={};CFX.forEach(function(f){if(["att","cap","inc"].indexOf(f)<0)fx[f]=o[f];});
  h+=card("整個園區的效果",'<div class="statline three">'+tot.map(function(x){return stat2(x[0],x[1]);}).join("")+'</div>'+sub(campFx(fx)||"蓋更多大樓就會有效果。"));
  h+=card("園區特色",CG_KEYS.map(function(g){var n=o.grp[g]||0,l=o.spec[g]||0;return item((l?"✓ ":"")+CG[g].name+(l>1?"（加倍）":""),campFx(CG[g].fx,l||1)+"・"+n+"/"+CG_NEED[l?1:0]+" 棟<br>"+CB_KEYS.filter(function(t){return CB[t].grp===g;}).map(function(t){return CB[t].name;}).join("、"),"","",l?"done":"");}).join("")+sub("同一類大樓蓋好 "+CG_NEED[0]+" 棟就成立，"+CG_NEED[1]+" 棟加倍。可以同時有好幾種。"));
  h+=card("園區圖鑑 "+Object.keys(C.seen).length+"/"+CL_KEYS.length,sub("每一組搭配讓兩棟的效果各 +12%。第一次完成會得到研究點數。")+longList("camps",CL_KEYS.slice().sort(function(a,b){return (C.seen[b]?1:0)-(C.seen[a]?1:0);}),function(id){function nm(l){return l.map(function(t){return t==="hq"?"總部":CB[t].name;}).join("／");}return item((C.seen[id]?"✓ ":"")+CL[id].name,nm(CL[id].a)+" × "+nm(CL[id].b),"","",C.seen[id]?"done":"");},9)+
    sub("比較吵："+CB_LOUD.map(function(t){return CB[t].name;}).join("、")+"。需要安靜："+CB_QUIET.map(function(t){return CB[t].name;}).join("、")+"。放在一起，安靜的那棟效果 −15%。"));
  return h;
}
ACT.campOpen=function(v){G.camp.open=+v;memoClear();toast("改成「"+COPEN[+v].name+"」");sfx("click");UI.render();};
ACT.campFree=function(v){G.camp.free=+v;memoClear();sfx("click");UI.render();};

/* ---------- 接到其他畫面 ---------- */
var _uAdvRow=advRow;advRow=function(a){return a.view?_uAdvRow(a).replace('data-v="'+a.tab+'"','data-v="'+a.tab+":"+a.view+'"'):_uAdvRow(a);};
var _uAdvGo=ACT.advGo;ACT.advGo=function(t){if(t.indexOf(":")>0)ACT.sv(t);else _uAdvGo(t);};
var _uChips=staffChips;staffChips=function(s){return s.camp&&G.camp.b[s.camp]?_uChips(s).replace('<span class="st-chip sus">沒座位</span>','<span class="st-chip young">'+campName(s.camp)+'</span>'):_uChips(s);};
var _uStaffCard=staffCard;staffCard=function(s){
  var h=_uStaffCard(s);if(s.camp&&G.camp.b[s.camp])h=h.replace("座位：沒有座位","座位：園區・"+campName(s.camp));
  var tw=LOT_KEYS.filter(campSeats);if(!tw.length)return h;
  return h+'<div class="card insp"><div class="frow"><span>園區大樓</span>'+sel("campSend",[[s.id+":","不在園區大樓"]].concat(tw.map(function(k){return [s.id+":"+k,campName(k)+" "+k+"（"+campStaff(k).length+"/"+campSeats(k)+"）"];})),s.id+":"+(s.camp||""),"園區大樓")+'</div></div>';
};
act("campSend",function(v){var a=v.split(":");return sendToCamp(+a[0],a[1]||null);},"換好上班地點了");
STAFF_F.noseat[1]=function(s){return !s.seat&&!away(s)&&!deskFree(s);};STAFF_F.away=["據點、園區與遠端",away];
TIPS.push(["camp1","可以蓋自己的園區了","打開「辦公室」的「園區」，買下總部旁邊的土地蓋大樓。左上角也多了「園區」按鈕。",function(){return campOn()&&!G.camp.z.core&&!landBlock("core");}],
  ["camp2","大樓也有鄰居","合得來的大樓放在隔壁，兩棟的效果都會變好。蓋之前看清單上的綠色標籤。",function(){return !!G.camp.z.core&&Object.keys(G.camp.b).length===1;}],
  ["camp3","打開園區大門","訪客中心蓋好了。到「辦公室」的「園區」可以選週末或每天開放。",function(){return campHas("visit")&&!G.camp.open;}]);
var _uSearch=searchHTML;searchHTML=function(q){
  var r=_uSearch(q),o="";if(!q||!campOn())return r;function add(t,s,v){o+='<button class="choice" data-act="goTo" data-v="'+esc(v)+'">'+esc(t)+'<small>'+esc(s)+'</small></button>';}
  if("園區 土地 大樓 地標 訪客".indexOf(q)>=0)add("公司園區","分頁","v|office:camp");LOT_KEYS.forEach(function(k){if(G.camp.b[k]&&campName(k).indexOf(q)>=0)add(campName(k),"園區・"+k,"k|"+k);});
  return o?o+(r.indexOf("找不到")>=0?"":r):r;
};
PX.HEAD=[[/^園區星級/,"star"],[/^園區配置|^公司園區|^土地|^買下/,"office"],[/^進駐/,"staff"],[/^開放參觀/,"flag"],[/^整個園區|^園區特色/,"tree"],[/^園區圖鑑/,"book"],[/^工程/,"gear"]].concat(PX.HEAD);
