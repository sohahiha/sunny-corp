"use strict";
/* ================= 高樓：像素畫面 =================
   電梯門、總部的外觀、從高處看下去的屋頂、整棟大樓的剖面圖。只畫不改遊戲。 */
Object.assign(PX.FI,{t_beam:[62,34,function(p,N,B,W){p(2,14,58,14,N[4]);p(2,14,58,3,N[2]);p(2,25,58,3,N[5]);p(4,18,54,6,N[3]);[[7,"red"],[15,"blue"],[24,"gold"],[33,"green"],[43,"pink"],[51,"purple"]].forEach(function(q,i){p(q[0],19+i%2,5,1,B[q[1]][i?1:0]);p(q[0]+1,21-i%2,4,1,B[q[1]][i?1:0]);});p(8,28,5,5,W[3]);p(49,28,5,5,W[3]);p(28,8,6,6,B.red[0]);p(30,5,2,3,B.gold[1]);}]});
PX.ONE.t_beam="fi:t_beam";

/* 第二台以後的電梯：一格寬。d 門開多少 */
PX.shaft=function(i,f,d){
  var L=i===99?null:(G.lift.more||[])[i-1],t=i===99?"fr":L&&L.t||"std",off=!!(L&&liftOff(L)),no=!!(L&&L.s&&L.s.indexOf(f)<0),N=PX.PAL.grey,B=PX.PAL,W=B.wood;
  return PX.asset("shaft_"+t+(off?"x":"")+(no?"n":"")+d+"_"+(no?0:f),30,62,function(p){
    var C=t==="fr"?[W[1],W[2],W[3],W[4]]:t==="view"?[B.blue[0],B.blue[1],B.blue[2],B.blue[3]]:t==="fast"?[N[0],B.gold[1],B.gold[2],B.gold[3]]:[N[0],N[1],N[2],N[3]],o=[0,6,10][d];
    p(1,1,28,60,N[3]);p(1,1,28,3,N[1]);p(1,4,2,57,N[2]);p(27,4,2,57,N[4]);p(1,58,28,3,N[4]);
    if(no){p(4,14,22,45,PX.EDGE);p(5,15,20,43,N[2]);p(5,15,20,2,N[1]);p(9,33,12,2,N[3]);return;}                      // 這層不停
    p(3,14,24,45,PX.EDGE);p(4,15,22,43,d?"#f8e8c0":C[1]);if(d){p(4,15,22,3,B.gold[1]);p(4,50,22,8,W[2]);p(4,50,22,1,W[1]);p(7,22,16,14,t==="view"?B.blue[0]:N[2]);}
    if(11-o>0){p(4,15,11-o,43,C[1]);p(15+o,15,11-o,43,C[1]);p(4,15,1,43,C[0]);p(14-o,15,1,43,C[3]);p(25,15,1,43,C[3]);}if(!d){p(6,20,1,32,C[0]);p(17,20,1,32,C[0]);if(t==="fr")for(var y=20;y<56;y+=8)p(4,y,22,1,C[2]);}
    p(8,5,14,8,N[6]);if(off){p(10,8,10,2,B.red[0]);p(4,34,22,5,B.gold[2]);for(y=0;y<6;y++)p(4+y*4,34,2,5,PX.EDGE);}else PX.floorNo(p,f,15,6,B.orange[1]);
  });
};
/* 在高樓層往下看：裙樓的屋頂 */
PX.podium=function(c){
  var f=curFloor(),F=SP.fl[4];if(f<5||!F)return;var W=BD.W,L=F.B.land,y,x,a=Math.max(.3,.95-(f-5)*.045);c.fillStyle="rgba(214,203,180,"+a+")";
  for(y=0;y<BD.H;y++)for(x=0;x<W;x++)if(L[y*W+x]){var s=x;while(x<W&&L[y*W+x])x++;c.fillRect(s*32,y*32,(x-s)*32,32);}
  c.fillStyle="rgba(120,102,76,"+a*.55+")";for(y=0;y<BD.H;y++)for(x=0;x<W;x++)if(L[y*W+x]){if(!y||!L[(y-1)*W+x])c.fillRect(x*32,y*32,32,4);if(!L[(y+1)*W+x])c.fillRect(x*32,y*32+28,32,4);if(!x||!L[y*W+x-1])c.fillRect(x*32,y*32,4,32);if(!L[y*W+x+1])c.fillRect(x*32+28,y*32,4,32);if((x*7+y*13)%23===0)c.fillRect(x*32+8,y*32+8,16,12);}
};
/* 很高的地方：旁邊有雲飄過 */
PX.fxHigh.push(function(c){
  var f=curFloor(),P=G&&G.tow&&G.tow.pl;if(f<15||G.demo||!P)return;var t=typeof SETTINGS!=="undefined"&&SETTINGS.calm?0:OFF.t,n=f<21?4:7,x0=P.x*32,x1=(P.x+P.w)*32,y0=P.y*32,y1=(P.y+P.h)*32;c.fillStyle="rgba(255,255,255,.72)";
  for(var i=0;i<n;i++){var x=(i*431+t*(6+i%3*3))%(BD.W*32+500)-250,y=(i*263)%(BD.H*32);if(x+190>x0-30&&x<x1+30&&y+60>y0-60&&y<y1+30)continue;c.fillRect(x,y+18,190,24);c.fillRect(x+24,y,70,20);c.fillRect(x+84,y+6,64,14);c.fillRect(x+30,y+42,120,8);}
});

/* ---------- 總部在園區裡的樣子 ---------- */
var TSKC={glass:"glass",brick:"brick",white:"white",green:"green"};
function hqKey(){
  var n=G.floors||1,T=G.tow;if(n<5||!T||!T.pl)return ["hq",clamp(n,1,4)];
  var x=G.month===12&&T.xl?T.xl+(T.xl===4?"_"+G.dom:""):"",id="hqt_"+T.sk+T.pl.k+T.roof+(T.star?"s":"")+(T.job?"j"+towStep():"")+"x"+x+G.color;if(!PX.CP.DEF[id])PX.CP.DEF[id]=function(l,n2){return hqDraw(l,n2,T.sk,T.pl.k,T.roof,T.star,T.job?towStep():-1,G.month===12?T.xl:0);};return [id,n];
}
function hqDraw(n,night,skin,plate,roof,star,step,xl){
  var K=PX.tone(G.color),Q=PX.CPC,C=[K.hi,Q.white[1],Q.white[2],Q.white[3]],S=Q[TSKC[skin]]||Q.glass,fh=n<=12?15:n<=20?12:10,k=n-4,tw={thin:92,std:116,wide:142}[plate]||116,w=214,top=k*fh+8,ex=roof==="mast"?64:step>=0?56:34,h=100+top+ex+(star?14:0);
  return [w,h,function(p){
    var b=h-2,x=Math.round(107-tw/2),y=b-100,i,j,B=PX.PAL,E=PX.EDGE;
    PX.CP.wall(p,16,b,182,4,C,"band",night,{roof:14,foot:8});p(16,b-98,182,3,K.b);PX.CP.sign(p,69,b-97,76,[K.hi,K.b,K.b],night);
    // 塔樓
    var t=y-k*fh;p(x-1,t-1,tw+2,k*fh+3,E);p(x,t,tw,k*fh+2,S[1]);p(x,t,3,k*fh+2,S[0]);p(x+tw-5,t,5,k*fh+2,S[2]);
    for(j=0;j<k;j++){var wy=t+3+j*fh,m=Math.floor((tw-12)/11),ox=Math.round((tw-m*11+2)/2);for(i=0;i<m;i++)PX.CP.win(p,x+ox+i*11,wy,9,fh-5,night,i+j*5);p(x+3,wy+fh-4,tw-8,1,S[2]);if(skin==="green"&&j%2===0)for(i=0;i<m;i+=2)p(x+ox+i*11-1,wy+fh-6,11,3,B.leaf[2]);}
    if(xl)hqLights(p,xl,x+4,t+4,tw-10,k*fh-6);
    // 屋頂
    p(x-1,t-9,tw+2,9,E);p(x,t-8,tw,8,S[2]);p(x,t-8,tw,2,S[0]);var cx2=x+tw/2,r=t-8;
    if(roof==="garden"){p(x+4,r-4,tw-8,4,B.leaf[2]);for(i=0;i<Math.floor(tw/22);i++)PX.CP.ell(p,x+14+i*22,r-9,8,7,B.leaf[i%2+1]);}
    else if(roof==="deck"){p(x+2,r-10,tw-4,2,Q.grey[2]);for(i=x+2;i<x+tw-2;i+=6)p(i,r-9,1,9,Q.grey[2]);p(cx2-3,r-15,8,4,Q.dark[1]);p(cx2,r-11,2,11,Q.dark[1]);}
    else if(roof==="spin"){p(cx2-10,r-8,20,8,Q.white[2]);PX.CP.ell(p,cx2,r-14,34,7,E);PX.CP.ell(p,cx2,r-14,33,6,Q.white[1]);p(cx2-32,r-15,64,4,night?B.gold[1]:B.blue[2]);PX.CP.ell(p,cx2,r-20,16,4,Q.white[0]);}
    else if(roof==="mast"){for(i=0;i<50;i+=2)p(cx2-Math.round((50-i)/10),r-i-2,Math.max(2,Math.round((50-i)/5)),2,i%12<6?B.red[0]:Q.white[0]);p(cx2-1,r-56,2,6,Q.dark[1]);}
    else if(roof==="heli"){PX.CP.ell(p,cx2,r-4,36,4,Q.dark[1]);p(cx2-8,r-6,3,5,Q.white[0]);p(cx2+5,r-6,3,5,Q.white[0]);p(cx2-5,r-4,10,1,Q.white[0]);p(x+4,r-6,3,6,B.red[0]);p(x+tw-8,r-6,3,6,B.red[0]);}
    else if(roof==="dome"){PX.CP.ell(p,cx2,r,25,22,E,1);PX.CP.ell(p,cx2,r,24,21,function(q){return q<-.6?Q.white[0]:Q.grey[0];},1);p(cx2-3,r-20,7,17,Q.dark[3]);}
    else if(step<0){p(x+12,r-7,24,7,Q.grey[2]);p(x+tw-30,r-5,14,5,Q.grey[2]);}
    if(star){var sy=r-(roof==="mast"?60:roof==="dome"?28:roof==="spin"?30:16);p(cx2,sy,1,8,Q.dark[1]);p(cx2-4,sy-5,9,3,B.gold[1]);p(cx2-1,sy-9,3,11,B.gold[1]);p(cx2-2,sy-6,5,5,B.gold[0]);}
    if(step>=0){                                                 // 正在往上蓋：鷹架和吊車
      for(i=0;i<5;i++)p(x+4+i*(tw-12)/4,r-20,3,20,step?B.wood[3]:B.orange[3]);p(x+2,r-20,tw-4,3,B.orange[2]);if(step>0)p(x+4,r-10,tw-8,3,Q.grey[2]);if(step>1)p(x+8,r-18,(tw-16)/2,16,S[1]);
      p(x+tw-16,r-46,6,46,B.gold[2]);p(x+16,r-48,tw-20,5,B.gold[2]);p(x+16,r-48,tw-20,1,B.gold[1]);p(x+24,r-43,1,14,E);p(x+19,r-30,12,5,B.orange[2]);
    }
    PX.CP.door(p,107,b,40,[K.hi,K.b],night);PX.CP.tree(p,12,b,10);PX.CP.tree(p,203,b,10);
  }];
}
/* 十二月的燈牆：樹、雪人、公司名字、倒數 */
function hqLights(p,xl,x,y,w,h){
  var B=PX.PAL,cx2=x+w/2,s=Math.max(1,Math.min(5,Math.floor(Math.min(w/16,h/20)))),i,j,oy=y+Math.round((h-20*s)/2);function d(a,b,m,n,c){p(cx2+(a-8)*s,oy+b*s,m*s,n*s,c);}
  if(h<20)return;
  if(xl===1){for(i=0;i<8;i++)d(8-(i+1),2+i*2,(i+1)*2,2,i%2?B.leaf[2]:B.leaf[3]);d(7,18,2,2,B.gold[3]);d(7,0,2,2,B.gold[1]);[[6,6],[9,9],[4,12],[10,14],[7,15]].forEach(function(q,k){d(q[0],q[1],1,1,[B.red[0],B.gold[0],B.pink[1]][k%3]);});}
  else if(xl===2){d(5,1,6,2,"#2b3148");d(4,3,8,1,"#2b3148");d(5,4,6,5,"#ffffff");d(6,6,1,1,"#2b3148");d(9,6,1,1,"#2b3148");d(7,7,3,1,B.orange[2]);d(4,9,8,1,B.red[0]);d(3,10,10,8,"#ffffff");d(7,12,1,1,"#2b3148");d(7,15,1,1,"#2b3148");}
  else{var num=String(xl===3?0:Math.max(0,25-(G.dom||1)));if(xl===3){for(i=0;i<Math.min(5,String(G.name).length);i++){d(1+i*3,6,2,1,B.gold[0]);d(1+i*3,8,2,1,B.gold[1]);d(1+i*3,10,1,2,B.gold[0]);d(2+i*3,10,1,2,B.gold[1]);}}
    else num.split("").forEach(function(q,k){PX.DIGIT[q].forEach(function(r,a){for(j=0;j<3;j++)if(r[j]==="1")d((num.length>1?1:5)+k*8+j*2,4+a*2,2,2,B.gold[k%2]);});});}
}

/* ================= 整棟大樓的剖面圖 =================
   TV.draw(canvas, 寬, 選中的樓) 每一幀畫一次。TV.hit(x,y) 說點到哪一層、哪一台電梯。 */
var TV={car:[],q:[],t:0,geo:null};
var TVROW=function(){return G.floors>16?24:G.floors>8?28:34;};
TV.size=function(w){var r=TVROW(),job=G.tow.job?1:0;return {w:w,h:66+(G.floors+job)*r+44,r:r,top:66+job*r};};
TV.draw=function(cv,w,sel,dt){
  var S=TV.size(w),dpr=Math.min(2,window.devicePixelRatio||1),c=cv.getContext("2d");if(cv.width!==Math.round(w*dpr)||cv.height!==Math.round(S.h*dpr)){cv.width=Math.round(w*dpr);cv.height=Math.round(S.h*dpr);cv.style.height=S.h+"px";}
  c.setTransform(dpr,0,0,dpr,0,0);c.imageSmoothingEnabled=false;var p=PX.painter(c),B=PX.PAL,N=B.grey,E=PX.EDGE,Q=PX.CPC,n=G.floors,r=S.r,night=G.clock>1080||G.clock<420,calm=SETTINGS.calm,A=liftAll(),fr=G.lift.fr?1:0,am=liftTall()?liftAm():null,i,f,K=PX.tone(G.color),SK=Q[TSKC[G.tow.sk]]||Q.glass;
  TV.t+=calm?0:dt;p(0,0,w,S.h,night?"#26325a":G.wx==="rain"||G.wx==="storm"?"#a9b9c9":"#cfe6f5");if(night)for(i=0;i<24;i++)p((i*97)%w,(i*53)%(S.h*.6),2,2,"#8c9ccc");else for(i=0;i<4;i++){var cx2=(i*190+TV.t*6)%(w+120)-90;p(cx2,30+i*(S.h/6),80,12,"rgba(255,255,255,.75)");p(cx2+16,22+i*(S.h/6),40,10,"rgba(255,255,255,.75)");}
  var L0=8,R0=w-8,sm=w<420,inT=n>4?(sm?7:Math.min(30,w*.06)):0,sw=sm?13:Math.min(24,Math.max(17,(w-190)/14)),ns=A.length+fr,sx=R0-inT-46-ns*sw;TV.geo={S:S,sw:sw,sx:sx,ns:ns,n:n,r:r};
  function Y(q){return S.top+(n-q)*r;}
  // 地面和地基
  p(0,Y(1)+r,w,S.h,"#8a6b4a");p(0,Y(1)+r,w,5,B.leaf[2]);if(n>4||prepDone("base")){for(i=0;i<8;i++)p(L0+20+i*(R0-L0-40)/7,Y(1)+r+6,7,prepDone("deep")?36:18,Q.grey[2]);p(L0+14,Y(1)+r+5,R0-L0-28,5,Q.grey[1]);}
  c.textBaseline="middle";c.font="700 12px sans-serif";
  for(f=n;f>=1;f--){
    var y=Y(f),up=f>4,x0=L0+(up?inT:0),x1=R0-(up?inT:0),C=up?SK:[K.hi,Q.white[1],Q.white[2],Q.white[3]],t=G.tow.ten[f],use=floorUse(f);
    p(x0-1,y-1,x1-x0+2,r+2,E);p(x0,y,x1-x0,r,C[1]);p(x0,y,3,r,C[0]);p(x1-4,y,4,r,C[2]);p(x0,y+r-3,x1-x0,3,C[3]);
    var ax=x0+38,aw=sx-ax-6,on=floorKeys(f).filter(function(k){return G.rooms[k];}),ins=t?"#fbeed2":use==="mech"?"#b9c0cc":use==="ref"?"#d3ecd8":use==="lobby"?"#f6e3b2":on.length?"#fff7e6":night?"#46507a":"#e8edf2";
    p(ax-1,y+2,aw+2,r-6,E);p(ax,y+3,aw,r-8,ins);
    if(t){c.fillStyle="#3b2417";clip(c,(aw>120?TENANT[t.t].n+"・":"")+t.n,ax+6,y+r/2-1,aw-10);p(ax+aw-8,y+3,8,r-8,t.hap>60?B.green[2]:t.hap>30?B.gold[2]:B.red[0]);}
    else if(use!=="own"){c.fillStyle="#3b2417";clip(c,use==="let"?"招租中":TUSE[use],ax+6,y+r/2-1,aw-10);if(aw>120&&use==="mech")for(i=0;i<3;i++)p(ax+aw-16-i*15,y+7,10,r-16,Q.dark[1]);if(aw>120&&use==="ref")for(i=0;i<3;i++)PX.CP.ell(p,ax+aw-14-i*17,y+r-13,6,5,B.leaf[2]);if(aw>120&&use==="lobby")p(ax+aw-34,y+r-12,26,5,B.orange[2]);}
    else if(on.length){var tot=0,xx=ax;on.forEach(function(k){tot+=SP.reg[k].n;});on.forEach(function(k,j){var T=ROOMS[G.rooms[k].type],ww=aw*SP.reg[k].n/tot;p(xx,y+3,ww-1,r-8,T.tone||"#f3dcae");p(xx,y+r-10,ww-1,4,"rgba(59,36,23,.18)");var m=G.rooms[k].build?0:Math.min(Math.floor(ww/9),seatedIn(k).length);var lw=ww>70?Math.min(ww*.6,c.measureText(T.name).width+10):0;m=Math.min(m,Math.floor((ww-lw-6)/9));for(var z=0;z<m;z++)fig(p,xx+3+lw+z*9,y+r-6,z+j*3+f);if(lw){c.fillStyle="#5a3b28";clip(c,T.name,xx+5,y+r/2-1,lw-6);}xx+=ww;});}
    // 樓層、擁擠
    if(sel===f){p(x0,y,36,r-3,B.gold[1]);c.strokeStyle="#d9742c";c.lineWidth=3;c.strokeRect(x0+1,y+1,x1-x0-2,r-2);}c.fillStyle=sel===f||C!==Q.brick?"#2f2433":"#fff";c.textAlign="center";c.fillText(f+"F",x0+19,y+r/2-1);
    if(am&&f>1&&(am.d[f]>0||liftPm().d[f]>0||liftUn(f))){var v=liftRatio(f),un=liftUn(f),bx=sx+ns*sw+4;p(bx,y+4,36,r-10,un||v>1.5?"#9a2f33":v>1?"#8a5a10":"#24613f");c.fillStyle="#fff";c.fillText(un?"沒停":v>9.99?">999":Math.round(v*100)+"%",bx+18,y+r/2-1);}c.textAlign="left";
  }
  // 頂樓、吊車
  var ty=Y(n),xa=L0+inT,xb=R0-inT,mid=(xa+xb)/2,T=G.tow;p(xa-3,ty-6,xb-xa+6,6,E);p(xa-2,ty-5,xb-xa+4,4,Q.grey[1]);
  if(T.job){var st=towStep(),jy=ty-r;for(i=0;i<6;i++)p(xa+6+i*(xb-xa-16)/5,jy,4,r-5,B.orange[2]);p(xa+4,jy,xb-xa-8,4,B.orange[2]);if(st>0)p(xa+6,ty-9,xb-xa-12,4,Q.grey[2]);if(st>1)p(xa+10,jy+5,(xb-xa)*.5,r-13,SK[1]);
    p(xb-50,jy-50,7,50+r-5,B.gold[2]);var arm=calm?120:100+24*Math.sin(TV.t*.6);p(xb-50-arm,jy-54,arm+40,6,B.gold[2]);p(xb-50-arm+8,jy-48,1,22,E);p(xb-50-arm,jy-26,18,6,B.orange[3]);}
  else if(T.roof==="garden")for(i=0;i<8;i++)PX.CP.ell(p,xa+30+i*(xb-xa-60)/7,ty-14,11,9,B.leaf[1+i%2]);
  else if(T.roof==="deck"){p(xa+4,ty-20,xb-xa-8,2,Q.dark[1]);for(i=xa+4;i<xb-4;i+=12)p(i,ty-19,2,14,Q.dark[1]);for(i=0;i<6;i++)fig(p,xa+40+i*38,ty-5,i);}
  else if(T.roof==="spin"){p(mid-14,ty-16,28,12,Q.white[2]);PX.CP.ell(p,mid,ty-26,70,11,E);PX.CP.ell(p,mid,ty-26,69,10,Q.white[1]);for(i=0;i<7;i++){var a=((i*20+(calm?0:TV.t*5))%140)-70;p(mid+a*.9,ty-30,10,6,night?B.gold[1]:B.blue[2]);}}
  else if(T.roof==="mast")for(i=0;i<52;i+=4)p(mid-(52-i)/9,ty-i-9,(52-i)/4.5+1,4,i%16<8?B.red[0]:"#fff");
  else if(T.roof==="heli"){p(mid-60,ty-12,120,6,Q.dark[1]);p(mid-8,ty-11,3,4,"#fff");p(mid+5,ty-11,3,4,"#fff");p(mid-5,ty-9,10,1,"#fff");}
  else if(T.roof==="dome"){PX.CP.ell(p,mid,ty-6,40,34,E,1);PX.CP.ell(p,mid,ty-6,38,32,Q.grey[0],1);p(mid-4,ty-38,9,28,Q.dark[3]);}
  if(T.star&&!T.job){p(mid,ty-54,1,12,E);p(mid-7,ty-60,15,4,B.gold[1]);p(mid-2,ty-65,5,14,B.gold[1]);}
  if(G.month===12&&T.xl&&n>4)for(f=n;f>4;f--)for(i=0;i<10;i++)p(xa+4+i*(xb-xa-10)/9,Y(f)-1,4,4,[B.red[0],B.gold[1],B.leaf[1],B.blue[1]][(i+f+(calm?0:Math.floor(TV.t*2)))%4]);
  // 電梯
  A.forEach(function(L,i){lift(L,i,liftStops(L));});if(fr){var all=[];for(f=1;f<=n;f++)all.push(f);lift({lv:1,t:"fr",down:0},A.length,all);}
  function lift(L,i,s){
    var x=sx+i*sw,hi=s[s.length-1],off=L.down>0&&liftOff(L),col=L.t==="fr"?B.wood[3]:L.t==="view"?B.blue[2]:L.t==="fast"?B.gold[2]:N[2];p(x+1,Y(hi)+1,sw-3,(hi)*r-3,E);p(x+2,Y(hi)+2,sw-5,(hi)*r-5,"#4b5573");
    for(var q=1;q<=hi;q++)if(s.indexOf(q)<0)p(x+3,Y(q)+3,sw-7,r-6,"#6a748f");else p(x+2,Y(q)+r-4,sw-5,2,N[3]);
    var m=TV.car[i]||(TV.car[i]={y:1,to:1,w:0,n:0});if(m.y>n)m.y=1;
    if(off){m.y=clamp(m.y,1,hi);}else if(!calm&&!G.paused){if(m.w>0){m.w-=dt;if(m.w<=0){m.to=s[Math.floor(Math.random()*s.length)];if(m.y!==1&&Math.random()<.5&&s[0]===1)m.to=1;m.n=Math.floor(Math.random()*4);}}else{var sp=(L.t==="fast"?6:2.2)+(L.lv||1)*.8,d=m.to-m.y;if(Math.abs(d)<=sp*dt){m.y=m.to;m.w=.7+Math.random()*.9;}else m.y+=Math.sign(d)*sp*dt;}}
    var cy=S.top+(n-m.y)*r;p(x+Math.floor(sw/2)-1,Y(hi)+2,1,Math.max(0,cy-Y(hi)),N[2]);p(x+2,cy+3,sw-5,r-7,E);p(x+3,cy+4,sw-7,r-9,off?"#9a2f33":col);p(x+4,cy+6,sw-9,r-14,m.w>0&&!off?"#f8e8c0":L.t==="view"?B.blue[0]:N[1]);if(m.w>0&&m.n&&!off)fig(p,x+sw/2-3,cy+r-6,i+m.n);
    if(L.t!=="fr"){c.font="700 11px sans-serif";c.textAlign="center";c.fillStyle="#fff";var hy=Y(1)+r+13;p(x+2,hy-7,sw-4,14,E);c.fillStyle="#fff";c.fillText(i+1,x+sw/2,hy+1);c.textAlign="left";c.font="700 12px sans-serif";}
  }
  // 一樓排隊的人
  if(am&&G.clock>470&&G.clock<1100){var qn=Math.min(9,Math.round(Math.max(0,liftWorst()-.6)*5));for(i=0;i<qn;i++)fig(p,sx-10-i*9,Y(1)+r-6,i*5+2);}
  function clip(c,t,x,y,w){if(w<12)return;if(c.measureText(t).width>w){while(t.length>1&&c.measureText(t+"…").width>w)t=t.slice(0,-1);t+="…";}c.fillText(t,x,y);}
  function fig(p,x,y,i){var s=[B.red[0],B.blue[2],B.gold[2],B.green[2],B.purple[2]][i%5];p(x,y-11,6,4,B.skin[i%3]);p(x,y-12,6,2,B.wood[4]);p(x,y-7,6,4,s);p(x+1,y-3,2,3,"#363c58");p(x+3,y-3,2,3,"#363c58");}
};
TV.hit=function(x,y){var g=TV.geo;if(!g)return null;var f=g.n-Math.floor((y-g.S.top)/g.r);if(f<1||f>g.n)return null;var i=Math.floor((x-g.sx)/g.sw);return {f:f,l:i>=0&&i<liftAll().length?i:-1};};

/* ---------- 走進租客、設備層、避難層 ---------- 只畫出來，不是真的家具和員工 */
var TVSET={dent:["sofa","plant","desk"],law:["desk","shelf"],kid:["sofa","plant"],gym:["cooler","sofa"],press:["shelf","desk","shelf"],tv:["desk","sofa"],nova:["desk","plant"],riv:["desk","desk","plant"],emb:["desk","shelf","plant"],yoga:["plant"],food:["coffee","sofa"],ref:["sofa","plant","cooler"]};
PX.towSet=function(f){
  var t=G.tow.ten[f],u=floorUse(f),P=G.tow.pl,o=SP.liftAt(f),K=t?t.t:u==="ref"?"ref":u==="mech"?"mech":"",l=[],i=0,x,y;if(!P||!o||!K||K==="blank")return l;
  for(y=P.y+2;y+2<P.y+P.h;y+=3)for(x=P.x+2;x+2<P.x+P.w;x+=4,i++){if(y>=o.y-2&&y<=o.y+2&&x>=o.x-4&&x<=o.x+9)continue;l.push([K==="mech"?"mech":TVSET[K][i%TVSET[K].length],x,y,i]);}return l;
};
PX.fxLow.push(function(c){
  var f=curFloor();if(f<5||!G||!G.tow||G.demo||floorUse(f)==="own"||floorUse(f)==="lobby")return;var t=G.tow.ten[f],calm=typeof SETTINGS!=="undefined"&&SETTINGS.calm,on=G.clock>520&&G.clock<1130;
  PX.towSet(f).forEach(function(q){var X=q[1]*32,Y=q[2]*32;if(q[0]==="mech"){PX.put(c,PX.server(Math.floor((calm?0:OFF.t*3)+q[3])%3),X,Y-16);return;}
    PX.furn({t:q[0],x:q[1],y:q[2],r:0},false,null,0,PX.theme("open")).forEach(function(s){PX.put(c,s[0],X+s[1]-s[0].width/2,Y+s[2]-s[0].height,!!s[3]);});});
  if(t&&on&&t.t!=="blank"){var P=G.tow.pl,n=Math.min(14,Math.round(floorPop(f)/3));for(var i=0;i<n;i++){var w=calm?0:Math.sin(OFF.t*.35+i*2.1),mv=Math.abs(Math.cos(OFF.t*.35+i*2.1))>.35&&!calm,x=(P.x+2+(i*37%Math.max(1,P.w-5)))*32+w*46,y=(P.y+2+(i*3)%Math.max(1,P.h-5))*32+30;PX.put(c,PX.xFolk(i+f,mv?Math.floor(OFF.t*6+i)%4:-1),x,y-20,mv&&Math.cos(OFF.t*.35+i*2.1)<0);}}
});
PX.towSign=function(c,mx,R){
  var f=curFloor(),u=f>4&&G.tow?floorUse(f):"own",t=G.tow&&G.tow.ten[f];if(["let","mech","ref"].indexOf(u)<0)return false;PX.sign(c,mx,R.y+22,t?t.n:u==="let"?"招租中":TUSE[u]);return true;
};
