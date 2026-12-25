"use strict";
/* ================= 聖誕節：像素畫面 =================
   家具圖、聖誕樹、積雪、腳印、燈串、雪人、攤位、街上的人、員工的帽子。只畫不改遊戲，亂數用 Math.random 或 PX.rng。 */

/* ---------- 畫樹：n 層，w 寬、h 高 ---------- */
PX.xTree=function(p,cx,y0,w,h,n,balls,snow){
  var B=PX.PAL,L=B.leaf,N=B.grey,r=PX.rng(w*7+h),t,i,th=Math.round(h/(n*.7+.3)),q=[];
  for(t=0;t<n;t++){
    var ty=Math.round(y0+t*th*.7),tw=w*(.4+.6*(t+1)/n);
    for(i=0;i<th;i++){var hw=Math.max(1,Math.round(tw/2*(i+1)/th));p(cx-hw,ty+i,hw*2,1,i>th-4?L[3]:L[2]);if(i<th-4)p(cx-hw+1,ty+i,Math.max(1,Math.round(hw*.45)),1,L[1]);if(i>2&&r()<.5)p(cx-hw+2+Math.floor(r()*hw*1.7),ty+i,2,1,L[3]);}
    if(snow){for(i=0;i<5;i++){var a=Math.round(tw/2*(.25+i*.15)*(i%2?1:-1));p(cx+a-2,ty+Math.round(th*Math.abs(a)/(tw/2))+1,5,2,N[0]);}}
    for(i=0;i<Math.max(2,Math.round(tw/14));i++)q.push([cx+Math.round((r()-.5)*tw*.66),ty+Math.round(th*(.55+r()*.35))]);
  }
  if(balls)q.forEach(function(b,i){var c=[B.red[0],B.gold[2],B.blue[2],B.pink[2]][i%4];p(b[0],b[1],3,3,c);p(b[0],b[1],1,1,N[0]);});
  p(cx-1,y0-5,3,9,B.gold[2]);p(cx-4,y0-2,9,3,B.gold[2]);p(cx,y0-4,1,6,B.gold[0]);
};
PX.xDoorTree=function(lv){var S=[[40,62,3],[52,82,4],[70,108,5],[92,142,6]][lv];return PX.asset("xm_tree"+lv,S[0]+4,S[1]+18,function(p){var W=PX.PAL.wood,B=PX.PAL,cx=(S[0]+4)/2,b=S[1];p(cx-3,b,6,9,W[4]);p(cx-10,b+7,20,9,B.red[0]);p(cx-10,b+7,20,2,"#ec7a6c");p(cx-2,b+7,3,9,B.gold[2]);PX.xTree(p,cx,8,S[0],b-6,S[2],true,true);});};

/* ---------- 16 件家具 ---------- */
Object.assign(PX.FI,{
  x_tree:[62,96,function(p,N,B,W){p(28,80,6,8,W[4]);p(18,86,26,8,W[3]);p(18,86,26,2,W[2]);PX.xTree(p,31,8,56,74,5,true);[[4,82,12,10,B.red[0],B.gold[2]],[46,84,12,8,B.blue[2],N[0]]].forEach(function(q){p(q[0],q[1],q[2],q[3],q[4]);p(q[0]+4,q[1],3,q[3],q[5]);});}],
  x_tree2:[30,48,function(p,N,B,W){p(13,37,4,5,W[4]);p(8,40,14,6,B.orange[3]);p(8,40,14,1,B.orange[2]);PX.xTree(p,15,7,26,32,3,true);}],
  x_fire:[62,58,function(p,N,B,W){var i,j;p(3,10,56,46,"#a5533f");for(j=0;j<6;j++)for(i=0;i<5;i++){var x=4+i*12-(j%2)*6;if(x<3)x=3;p(x,11+j*8,10,6,j%2?"#b9634c":"#c2705a");}p(0,6,62,6,W[3]);p(0,6,62,2,W[1]);p(14,24,34,32,"#2a1a16");p(14,24,34,2,W[4]);p(20,47,22,5,W[4]);p(22,45,18,4,W[3]);p(22,34,18,12,B.orange[2]);p(26,28,6,10,B.orange[2]);p(34,31,4,8,B.orange[2]);p(25,38,12,8,B.gold[2]);p(28,34,4,8,B.gold[1]);p(5,1,4,6,B.gold[1]);p(6,0,2,2,B.orange[2]);p(28,1,8,6,B.red[0]);p(50,1,5,6,B.leaf[2]);[[8,B.red[0]],[50,B.leaf[2]]].forEach(function(q){p(q[0],12,6,9,q[1]);p(q[0]-2,18,8,4,q[1]);p(q[0],12,6,2,N[0]);});}],
  x_sock:[62,44,function(p,N,B,W){p(3,4,3,38,W[3]);p(56,4,3,38,W[3]);p(1,3,60,4,W[2]);p(1,3,60,1,W[1]);p(1,40,8,3,W[4]);p(53,40,8,3,W[4]);[[10,B.red[0]],[22,B.leaf[2]],[34,B.blue[2]],[46,B.gold[2]]].forEach(function(q){p(q[0],8,7,14,q[1]);p(q[0]-4,17,11,6,q[1]);p(q[0]-1,7,9,4,N[0]);p(q[0]-4,17,3,6,N[1]);});}],
  x_house:[30,40,function(p,N,B,W){PX.xHouse(p,0);}],
  x_train:[62,60,function(p,N,B,W){p(4,8,54,48,B.leaf[2]);p(4,8,54,2,B.leaf[1]);p(4,54,54,2,B.leaf[3]);function ring(a,b,c,d,col){p(a,b,c,2,col);p(a,b+d-2,c,2,col);p(a,b,2,d,col);p(a+c-2,b,2,d,col);}ring(9,14,44,36,N[4]);ring(12,17,38,30,N[4]);for(var i=0;i<9;i++){p(11+i*5,13,2,6,W[4]);p(11+i*5,46,2,6,W[4]);}for(i=0;i<6;i++){p(8,18+i*5,6,2,W[4]);p(49,18+i*5,6,2,W[4]);}PX.xTree(p,31,22,16,20,3,true,true);p(22,38,5,4,B.red[0]);p(36,37,5,5,W[2]);p(35,35,7,3,N[0]);}],
  x_deer:[30,54,function(p,N,B,W){[[8,40],[13,42],[19,42],[23,40]].forEach(function(q){p(q[0],q[1],3,10,W[3]);p(q[0],q[1]+9,3,2,W[4]);});p(7,28,19,14,W[2]);p(7,28,19,3,W[1]);p(7,39,19,3,W[3]);p(4,16,8,16,W[2]);p(1,14,12,8,W[2]);p(1,14,12,2,W[1]);p(0,17,3,3,B.red[0]);p(6,16,2,2,PX.EDGE);[[2,2],[10,2]].forEach(function(q){p(q[0],q[1],2,12,W[4]);p(q[0]-2,q[1]+2,2,2,W[4]);p(q[0]+2,q[1]+4,3,2,W[4]);});p(4,27,9,3,B.red[0]);p(26,26,3,4,N[0]);p(5,30,3,3,B.gold[2]);}],
  x_light:[62,50,function(p,N,B,W){p(1,2,3,46,W[4]);p(58,2,3,46,W[4]);var C=[B.red[0],B.gold[2],B.leaf[1],B.blue[1],B.pink[2]];for(var j=0;j<3;j++)for(var i=0;i<13;i++){var y=6+j*13+Math.round(Math.sin(i/12*Math.PI)*5);p(4+i*4.2,y,4,1,N[5]);if(i%2){p(5+i*4.2,y+1,3,4,C[(i+j)%5]);p(5+i*4.2,y+1,1,1,N[0]);}}p(0,46,6,3,W[3]);p(56,46,6,3,W[3]);}],
  x_rug:[62,58,function(p,N,B){p(1,1,60,56,B.blue[3]);p(3,3,56,52,B.blue[2]);p(6,6,50,46,B.blue[3]);function flake(x,y,s){p(x-s,y,s*2+1,1,N[0]);p(x,y-s,1,s*2+1,N[0]);for(var i=1;i<s;i++){p(x-i,y-i,1,1,N[0]);p(x+i,y+i,1,1,N[0]);p(x-i,y+i,1,1,N[0]);p(x+i,y-i,1,1,N[0]);}}flake(31,29,14);flake(31,29,7);[[12,12],[50,12],[12,46],[50,46]].forEach(function(q){flake(q[0],q[1],4);});for(var i=0;i<15;i++){p(2+i*4,0,2,2,N[1]);p(2+i*4,56,2,2,N[1]);}}],
  x_wreath:[26,40,function(p,N,B,W){p(12,20,3,18,W[4]);p(6,37,14,3,W[3]);PX.xWreath(p,0,0);}],
  x_gifts:[30,34,function(p,N,B){function g(x,y,w,h,a,b){p(x,y,w,h,a);p(x,y,w,2,b);p(x+Math.floor(w/2)-1,y,3,h,b);p(x+Math.floor(w/2)-3,y-3,3,3,b);p(x+Math.floor(w/2)+1,y-3,3,3,b);}g(2,18,15,15,B.red[0],B.gold[1]);g(16,21,12,12,B.leaf[2],N[0]);g(7,7,13,11,B.blue[2],B.gold[2]);}],
  x_cocoa:[30,48,function(p,N,B,W){p(3,8,24,38,W[3]);p(3,8,24,3,W[2]);p(3,8,2,38,W[2]);p(7,14,16,12,"#4a2b1c");p(9,16,12,3,"#7a4a30");p(10,28,10,3,N[4]);p(12,31,6,3,N[5]);p(11,36,8,8,N[0]);p(12,37,6,3,"#7a4a30");p(19,38,2,4,N[1]);p(6,2,18,6,B.red[0]);p(6,2,18,2,"#ec7a6c");p(9,4,12,2,N[0]);p(13,33,1,1,N[1]);}],
  x_flower:[28,34,function(p,N,B,W){p(8,22,12,10,B.orange[3]);p(7,21,14,3,B.orange[2]);p(4,10,20,12,B.leaf[3]);p(6,8,16,6,B.leaf[2]);[[8,8],[17,7],[12,12],[5,14],[20,14],[13,4]].forEach(function(q){p(q[0]-2,q[1],6,3,B.red[0]);p(q[0],q[1]-2,2,7,B.red[0]);p(q[0],q[1],2,2,B.gold[1]);});}],
  x_snowman:[30,46,function(p){PX.xSnowman(p,3,3);}],
  x_rock:[32,42,function(p,N,B,W){p(5,2,20,20,W[3]);p(5,2,20,2,W[1]);for(var i=0;i<4;i++)p(7+i*5,5,2,14,W[4]);p(3,20,24,8,W[2]);p(3,20,24,2,W[1]);p(7,14,14,8,B.red[0]);p(7,14,14,2,"#ec7a6c");p(9,16,2,2,N[0]);p(15,18,2,2,N[0]);p(3,28,3,8,W[3]);p(24,28,3,8,W[3]);p(1,36,28,3,W[4]);p(0,34,3,3,W[4]);p(27,34,3,3,W[4]);}],
  x_phono:[32,52,function(p,N,B,W){PX.block(p,3,28,26,8,14,PX.DARKW);p(7,29,18,5,N[6]);p(13,30,6,2,B.red[0]);p(22,20,3,10,B.gold[3]);p(12,4,16,14,B.gold[2]);p(9,1,8,20,B.gold[2]);p(9,1,3,20,B.gold[1]);p(12,6,4,10,"#7a5a20");p(24,14,4,8,B.gold[3]);p(6,42,3,6,W[4]);p(23,42,3,6,W[4]);}]
});
PX.xHouse=function(p,c){
  var W=PX.PAL.wood,N=PX.PAL.grey,B=PX.PAL,R=XROOFS[c][1],T=PX.tone(R),i;p(4,18,22,19,"#c98a52");p(4,18,22,2,"#e0a468");p(4,33,22,4,"#a86b3a");
  for(i=0;i<12;i++)p(15-i-2,6+i,i*2+4,1,i%3?R:T.hi||R);p(1,17,28,3,N[0]);[2,8,14,20,26].forEach(function(x){p(x,19,2,2,N[0]);});p(20,5,4,8,"#a86b3a");p(19,3,6,3,N[0]);p(12,26,7,11,W[4]);p(12,26,7,1,N[0]);p(17,31,1,1,B.gold[2]);p(6,24,4,4,B.gold[1]);p(21,24,4,4,B.gold[1]);p(5,23,6,1,N[0]);p(20,23,6,1,N[0]);[[8,13,B.red[0]],[15,10,B.gold[2]],[20,14,B.leaf[1]]].forEach(function(q){p(q[0],q[1],2,2,q[2]);});
};
PX.xWreath=function(p,x,y){var B=PX.PAL,L=B.leaf,a;for(a=0;a<24;a++){var u=a/24*Math.PI*2,X=Math.round(x+12+Math.cos(u)*8),Y=Math.round(y+11+Math.sin(u)*7);p(X-2,Y-2,5,5,a%2?L[2]:L[3]);if(a%3===0)p(X-1,Y-1,2,2,a%2?B.red[0]:B.gold[1]);}p(x+9,y+17,3,4,B.red[0]);p(x+13,y+17,3,4,B.red[0]);p(x+11,y+17,3,3,B.gold[2]);};
/* 雪人：st 堆到第幾步（1～3），sc 有沒有圍巾 */
PX.xSnowman=function(p,st,sc){
  var N=PX.PAL.grey,B=PX.PAL,W=B.wood;function ball(cx,cy,r){for(var i=-r;i<=r;i++){var w=Math.round(Math.sqrt(r*r-i*i));p(cx-w,cy+i,w*2+1,1,i>r*.5?N[1]:N[0]);}p(cx+Math.round(r*.4),cy+Math.round(r*.5),Math.round(r*.5),1,N[2]);}
  ball(15,34,10);if(st<2)return;ball(15,20,7);if(st<3)return;ball(15,10,5);p(12,9,2,2,N[6]);p(17,9,2,2,N[6]);p(15,11,5,2,B.orange[2]);p(14,20,2,2,N[6]);p(14,24,2,2,N[6]);p(2,17,8,1,W[4]);p(21,16,8,1,W[4]);p(10,3,11,3,N[6]);p(12,0,7,4,N[6]);p(12,3,7,1,B.red[0]);
  if(sc>=3){p(10,14,11,3,B.red[0]);p(18,16,3,8,B.red[0]);p(18,22,3,1,N[0]);}
};
PX.xSnowmanS=function(st,sc){return PX.asset("xm_sman"+st+(sc?"s":""),30,46,function(p){PX.xSnowman(p,st,sc?3:0);});};
Object.keys(BD.ITEMS).forEach(function(k){if(BD.ITEMS[k].xm&&k!=="x_rug")PX.ONE[k]="fi:"+k;});
/* 地毯貼在地上，永遠在人和家具下面 */
PX.SETS.x_rug=function(){return [[PX.fi("x_rug"),32,62,false,1]];};

/* ---------- 員工身上的東西 ---------- */
PX.xWear=function(k,dir){
  return PX.asset("xm_wear"+k+dir,28,36,function(p){
    var N=PX.PAL.grey,B=PX.PAL,W=B.wood,up=dir==="up",s=dir==="side";         // 原點比人往左上各移 2、4，對得上 PX.person 的格子
    if(k===0){p(8,6,13,3,N[0]);p(9,2,11,5,B.red[0]);p(11,0,8,3,B.red[0]);p(9,2,3,4,"#ec7a6c");p(18,1,4,4,B.red[0]);p(20,4,4,4,N[0]);}
    if(k===1){[[6,1],[20,1]].forEach(function(q,i){p(q[0],0,2,8,W[3]);p(q[0]+(i?2:-3),2,3,2,W[3]);p(q[0]+(i?-2:2),4,2,2,W[3]);});p(8,6,13,2,W[4]);if(!up)p(s?19:13,17,3,3,B.red[0]);}
    if(k===2){p(8,19,13,3,B.red[0]);p(8,19,13,1,"#ec7a6c");p(up?16:9,21,4,7,B.red[0]);p(up?16:9,27,4,1,N[0]);}
    if(k===3){p(s?10:9,20,s?8:10,8,B.leaf[3]);p(s?10:9,21,s?8:10,1,N[0]);p(s?10:9,25,s?8:10,1,B.red[0]);p(13,22,2,3,B.gold[2]);p(s?10:9,20,s?8:10,1,B.red[0]);}
    if(k===4){p(7,3,15,5,B.blue[2]);p(9,1,11,3,B.blue[2]);p(7,7,15,2,B.blue[1]);p(12,-1,5,3,N[0]);p(9,2,3,2,B.blue[1]);}
    if(k===5){p(8,5,13,3,B.leaf[3]);p(9,2,11,4,B.leaf[2]);p(12,0,6,3,B.leaf[2]);p(19,1,4,2,B.leaf[2]);p(22,2,2,2,B.gold[2]);p(8,7,13,1,B.gold[2]);}
    if(k===6){p(7,19,15,9,B.orange[2]);p(7,19,15,1,B.orange[1]);p(7,22,15,1,B.orange[3]);p(7,25,15,1,B.orange[3]);p(5,20,3,6,B.orange[2]);p(21,20,3,6,B.orange[2]);if(!up)p(14,19,1,9,N[0]);p(9,18,11,2,N[1]);}
    if(k===7){p(6,18,17,12,N[0]);p(6,28,17,2,N[1]);p(6,18,2,12,N[1]);p(8,4,13,4,N[6]);p(10,0,9,5,N[6]);p(10,4,9,1,B.red[0]);if(!up){p(14,21,2,2,N[6]);p(14,25,2,2,N[6]);p(s?20:14,16,s?6:3,2,B.orange[2]);}p(8,18,13,2,B.red[0]);}
  });
};
/* 這個人今天穿什麼：-1 沒有 */
function xmWearOf(p){
  if(p.kind!=="staff"||!G.xm||xmHide()||PX.season!=="winter")return -1;var id=p.sid,X=G.xm;
  if(X.scarf&&X.scarf.id===id&&(X.scarf.y===G.year&&G.month===12||X.scarf.y===G.year-1&&G.month<=2))return 2;
  if(G.month!==12)return -1;var d=G.dom,party=d>=20&&d<=25;if(party&&G.staff.length&&G.staff[G.year%G.staff.length].id===id)return 7;
  if(X.pt&&X.pt.th==="ugly"&&d===X.pt.day)return 3;return party||(id*7+G.year)%3===0?(id*5+G.year)%7:-1;
}
var _xPerson=drawPerson;drawPerson=function(c,p){
  _xPerson(c,p);var k=xmWearOf(p);if(k<0)return;var m=PX.mem.get(p),sit=p.sit&&!p.moving&&p.face!==undefined,X=Math.round(p.x),Y=Math.round(p.y),dir=!sit?(m?m.dir:"down"):p.face===0?"up":p.face===2?"down":"side",flip=sit?p.face===3:dir==="side"&&m&&m.flip;
  PX.put(c,PX.xWear(k,dir),X-14,(!sit?Y-22:p.face===0?Y-27:Y-25)-4,flip);
};

/* ================= 積雪 ================= */
function xmHide(){return !!(SETTINGS.xmas==="off"||!G||G.demo&&!xmSeason());}
/* 0 沒有、1 薄薄一層、2 厚厚的。12 月慢慢積，2 月融化 */
function xmSnow(){if(xmHide()||!G)return 0;var m=G.demo?12:G.month,d=G.demo?20:G.dom;return m===12?(d<4?0:d<11?1:2):m===1?2:m===2?(d<9?2:d<20?1:0):0;}
PX.snowy=function(s,lv){
  var k="sn"+lv;if(!lv)return s;if(s[k])return s[k];var w=s.width,h=s.height,o=document.createElement("canvas");o.width=w;o.height=h;var c=o.getContext("2d",{willReadFrequently:true});c.imageSmoothingEnabled=false;c.drawImage(s,0,0);
  var im=c.getImageData(0,0,w,h),d=im.data,x,y,i;
  for(x=0;x<w;x++){var last=-99;for(y=0;y<h;y++){i=(y*w+x)*4;if(d[i+3]<200)continue;if(y&&d[i-w*4+3]>=200)continue;if(y-last<14)break;last=y;
    for(var j=0;j<lv*2+((x*7)%3?0:1)&&y+j<h;j++){var q=i+j*w*4;if(d[q+3]<200)break;var e=j===lv*2-1;d[q]=e?214:255;d[q+1]=e?227:255;d[q+2]=e?242:255;}break;}}
  c.putImageData(im,0,0);return s[k]=o;
};
var _xKey=staticKey;staticKey=function(){var X=G.xm;return _xKey()+"|"+xmSnow()+(X&&G.month===12?(X.mk&&!X.mk.end?Object.keys(X.mk.st).join():"")+(X.cake&&X.cake.y===G.year?X.cake.c:"")+G.stage+(G.dom>=XM_EVE-9?"c":""):"")+(X&&X.np.bell?"b":"")+(X?X.room.length:0)+xmManSt();};
/* 院子裡的東西換成積雪的版本 */
var _xYard=PX.yardDecor;PX.yardDecor=function(F,K){
  var n=VS.A.length,lv=xmSnow();_xYard(F,K);if(lv)for(var i=n;i<VS.A.length;i++)if(VS.A[i].s.width<200)VS.A[i].s=PX.snowy(VS.A[i].s,lv);
  VS.snow=null;PX.xWins(F);xmYard(F,K);
};
/* 草地上的雪：整張畫一次，之後每一格直接貼上 */
PX.snowLay=function(){
  var lv=xmSnow(),f=curFloor();if(!lv)return null;var key=lv+"|"+f+"|"+SP.ver;if(VS.snow&&VS.snowK===key)return VS.snow;
  var M=PX.M,W=BD.W,F=SP.fl[f],B=SP.fl[1].B,P=B.pave,s=document.createElement("canvas"),Z=2;s.width=(WORLD_W+M*2)/Z;s.height=(BD.STREET*32+M)/Z;var c=s.getContext("2d"),r=PX.rng(77),x,y,i;
  for(y=-Math.floor(M/32);y<BD.STREET;y++)for(x=-Math.floor(M/32);x<W+Math.floor(M/32);x++){
    var u=x>=0&&y>=0&&x<W,k=y*W+x;if(u&&(F.D.id[k]||f===1&&P&&P[k]||f>1&&F.B.land[k]))continue;
    var X=(x*32+M)/Z,Y=(y*32+M)/Z;if(lv===2){c.fillStyle="rgba(255,255,255,.82)";c.fillRect(X,Y,16,16);c.fillStyle="rgba(206,222,240,.9)";for(i=0;i<2;i++)c.fillRect(X+Math.floor(r()*13),Y+Math.floor(r()*15),2+Math.floor(r()*3),1);if(r()<.18){c.clearRect(X+3+Math.floor(r()*8),Y+4+Math.floor(r()*8),3,2);}}
    else for(i=0;i<5;i++){c.fillStyle=i%2?"rgba(255,255,255,.85)":"rgba(228,238,248,.85)";var w=2+Math.floor(r()*6);c.fillRect(X+Math.floor(r()*(16-w)),Y+Math.floor(r()*14),w,1+Math.floor(r()*2));}
  }
  VS.snowK=key;return VS.snow=s;
};
PX.prints=[];
PX.fxLow.push(function(c){
  var s=PX.snowLay();if(!s){PX.prints=[];return;}c.drawImage(s,-PX.M,-PX.M,s.width*2,s.height*2);
  if(SETTINGS.low||G.demo)return;var f=curFloor(),F=SP.fl[f],W=BD.W,P=SP.fl[1].B.pave;                   // 腳印
  OFF.people.forEach(function(p){
    if(p.f!==f||p.hidden||p.core||!p.moving)return;var x=Math.floor(p.x/32),y=Math.floor(p.y/32),k=y*W+x;if(x<0||x>=W||y<0||y>=BD.STREET||F.D.id[k]||f>1||P&&P[k])return;
    if(p.px===undefined||Math.abs(p.px-p.x)+Math.abs(p.py-p.y)>9){p.px=p.x;p.py=p.y;p.pn=(p.pn||0)+1;PX.prints.push([p.x+(p.pn%2?-3:2),p.y+7,OFF.t]);if(PX.prints.length>220)PX.prints.shift();}
  });
  PX.prints=PX.prints.filter(function(q){return OFF.t-q[2]<45;});PX.prints.forEach(function(q){c.fillStyle="rgba(120,146,180,"+(.6*(1-(OFF.t-q[2])/45)).toFixed(2)+")";c.fillRect(Math.round(q[0]),Math.round(q[1]),3,4);});
});
/* 車頂的雪 */
var _xCar=PX.car;PX.car=function(col){var s=_xCar(col),v=xmSnow();return v?PX.snowy(s,Math.min(v,1)):s;};
var _xCamp=PX.CP&&PX.CP.sprite;if(_xCamp)PX.CP.sprite=function(){var s=_xCamp.apply(PX.CP,arguments),v=xmSnow();return v?PX.snowy(s,v):s;};
var _xCampImg=PX.CP&&PX.CP.img;if(_xCampImg)PX.CP.img=function(t,lv,h){if(PX.snLast!==xmSnow()){PX.snLast=xmSnow();Object.keys(PX.cache).forEach(function(k){if(k.indexOf("curl_")===0)delete PX.cache[k];});}return _xCampImg.call(PX.CP,t,lv,h);};

/* ---------- 窗戶的光 ---------- */
PX.xWins=function(F){var W=BD.W,l=[],k,x,y;for(k=0;k<F.B.H.length;k++)if(F.B.H[k]===BD.WIN){x=k%W;y=(k-x)/W;l.push([x*32,y*32,F.D.id[k]?-1:1,0]);}for(k=0;k<F.B.V.length;k++)if(F.B.V[k]===BD.WIN){x=k%(W+1);y=(k-x)/(W+1);l.push([x*32,y*32,x<W&&F.D.id[y*W+x]?-1:1,1]);}VS.wins=l;};
PX.xGlow=function(){return PX.cache.xmGlow||(PX.cache.xmGlow=(function(){var s=document.createElement("canvas");s.width=48;s.height=40;var c=s.getContext("2d");for(var i=0;i<5;i++){c.fillStyle="rgba(255,206,110,.13)";c.fillRect(8-i*2,0,32+i*4,38-i*7);}return s;})());};
function xmDark(){var t=G.clock;return PX.season==="winter"&&(t>990||t<470);}

/* ---------- 門口的樹、薑餅屋、雪人、攤位 ---------- */
function xmManSt(){if(xmHide()||!G.xm||curFloor()>1)return "";var m=G.month,d=G.dom;return m===12?(d<8?"":d<9?"m1":d<10?"m2":d<12?"m3":"m4"):m===1||m===2&&d<14?"m4":"";}
feast=function(F,props){
  var m=G.month,e=VS.door,xs=m===12&&!xmHide();if(!e||curFloor()>1||e.o!=="h"||!(m===12||m<=2))return;
  var lv=G.stage>=7?3:G.stage>=4?2:G.stage>=2?1:0,q=xs?PX.xDoorTree(lv):m===12?PX.extra("xmas"):PX.extra("lantern");
  function ok(x,y){var c=y*BD.W+x;return x>=0&&x<BD.W&&y<BD.H&&(F.B.land[c]||y===BD.STREET)&&!F.D.id[c]&&!BD.itemMap(F.B)[c];}
  var used=[];function put(s,l,dy){l.some(function(d){var x=e.x+d,y=e.y;if(!ok(x,y)||used.indexOf(d)>=0)return false;used.push(d);props.push({s:s,x:x*32+16-s.width/2+(d<0?-6:6),y:y*32+30-s.height+(dy||0),base:y*32+34,deep:14,k:"yard"});return true;});}
  put(q,lv>=2&&xs?[-3,4,-4,5]:[-2,3,-3,4],m===12?4:0);
  if(xs&&G.xm&&G.xm.cake&&G.xm.cake.y===G.year){var c=G.xm.cake.c;put(PX.asset("xm_cake"+c,30,40,function(p){PX.xHouse(p,c);}),[3,-2,4,-3,5]);}
};
/* 攤位 */
PX.xStall=function(k){
  return PX.asset("xm_stall_"+k,74,70,function(p){
    var N=PX.PAL.grey,B=PX.PAL,W=B.wood,i,C={tea:[B.red[0],N[0]],marsh:[B.pink[1],N[0]],lamp:[B.purple[2],B.gold[1]],goods:[B.leaf[2],N[0]],sign:[B.gold[2],B.red[0]],film:[N[5],N[1]],hut:[W[3],W[1]],quiz:[B.blue[2],B.gold[1]]}[k];
    p(5,18,4,48,W[4]);p(65,18,4,48,W[4]);p(9,20,56,22,"#5d3c26");for(i=0;i<9;i++)p(1+i*8,6,8,14,C[i%2]);p(1,4,72,3,W[2]);for(i=0;i<9;i++)p(2+i*8,20,6,2,C[i%2]);p(1,3,72,2,N[0]);
    p(3,42,68,6,W[2]);p(3,42,68,2,W[1]);p(3,48,68,18,W[3]);for(i=0;i<8;i++)p(4+i*8.5,48,1,18,W[4]);p(3,64,68,2,W[4]);
    if(k==="tea")for(i=0;i<4;i++){p(14+i*12,34,8,8,N[0]);p(15+i*12,35,6,2,B.red[1]);p(17+i*12,28,1,4,N[1]);}
    if(k==="marsh")for(i=0;i<5;i++){p(16+i*10,26,1,16,W[1]);p(14+i*10,24,5,6,i%2?N[0]:B.pink[0]);}
    if(k==="lamp")for(i=0;i<5;i++){p(14+i*11,24+i%2*4,6,8,[B.gold[1],B.pink[1],B.blue[1]][i%3]);p(16+i*11,20,1,5,N[3]);}
    if(k==="goods")for(i=0;i<4;i++){p(13+i*13,31,10,11,[B.blue[1],B.gold[1],B.leaf[1],B.pink[1]][i]);p(17+i*13,31,2,11,N[0]);}
    if(k==="sign"){p(22,22,30,18,N[0]);p(26,30,14,2,N[6]);p(30,26,4,8,N[6]);p(40,28,8,2,B.red[0]);}
    if(k==="film"){p(16,20,42,22,N[1]);p(18,22,38,18,B.blue[0]);p(30,28,10,8,N[5]);p(33,24,5,5,N[5]);}
    if(k==="hut"){p(22,24,30,18,W[2]);p(20,22,34,4,N[0]);p(33,30,8,12,W[4]);p(25,30,5,5,B.gold[1]);p(44,30,5,5,B.gold[1]);}
    if(k==="quiz"){p(30,22,14,4,B.gold[1]);p(40,24,4,8,B.gold[1]);p(35,30,6,3,B.gold[1]);p(35,37,4,4,B.gold[1]);}
  });
};
function xmYard(F,K){
  if(xmHide()||!G.xm||curFloor()>1)return;var lv=xmSnow(),X=G.xm,W=BD.W;
  function add(s,x,base,k){VS.A.push({k:k===undefined?base:k,s:s,x:Math.round(x),y:Math.round(base)-s.height});VS.shade.push([Math.round(x)+3,Math.round(base)-4,s.width-6]);}
  // 雪人：院子裡離門最近、空著的地方
  var st=xmManSt(),e=VS.door;if(st&&lv&&e){var im=BD.itemMap(F.B),P=F.B.pave||[],b=null,bv=1e9;for(var y=2;y<BD.STREET;y++)for(var x=1;x<W-1;x++){var c=y*W+x;if(!F.B.land[c]||F.D.id[c]||im[c]||P[c]||F.D.id[c-W]||F.D.id[c+1]||F.D.id[c-1])continue;var v=Math.abs(x-e.x-6)+Math.abs(y-e.y-1)*1.5;if(v<bv){bv=v;b=[x,y];}}
    if(b){var n=+st[1];add(PX.xSnowmanS(Math.min(3,n),n===4),b[0]*32+1,b[1]*32+30);}}
  if(X.mk&&!X.mk.end&&G.month===12){VS.mk=[];var xs=[420,520,880,980,1090,300],i=0;Object.keys(X.mk.st).forEach(function(k){var x0=xs[i++];add(PX.xStall(k),x0,1008);VS.mk.push([x0+37,k]);});}else VS.mk=null;
}
/* 牆上的花圈：記者會廳、會議室、董事會議室、交誼廳、大廳 */
var _xHang=PX.hang;PX.hang=function(k,F){
  _xHang(k,F);var r=G.rooms[k];if(!r||r.build)return;var R=PX.roomRect(k),b=SP.reg[k].box;
  if(G.month===12&&!xmHide()&&["press","meeting","board","lounge","pantry","boss","canteen"].indexOf(r.type)>=0){var s=PX.asset("xm_wreath",26,24,function(p){PX.xWreath(p,0,0);});[.5,.3,.7,.85,.15].some(function(q){return PX.onWall(F,s,R.x+R.w*q-13,b[1],-10);});}
  if(r.type==="boss"&&G.xm&&G.xm.room.length){var l=G.xm.room.slice(-6),g=PX.sprite("xm_shelf"+l.map(function(x){return x.g;}).join(),52,20,function(p){var W=PX.PAL.wood;p(1,14,50,4,W[3]);p(1,14,50,1,W[1]);l.forEach(function(x,i){PX.xGift(p,x.g,3+i*8,6);});},PX.EDGE);[.42,.6,.25,.75].some(function(q){return PX.onWall(F,g,R.x+R.w*q-26,b[1],-8);});}
};
/* 16 種禮物的小圖，每個 7×8 */
PX.xGift=function(p,id,x,y){
  var N=PX.PAL.grey,B=PX.PAL,W=B.wood,C={glove:[B.red[0],2,1,4,6],bottle:[B.blue[2],2,0,3,8],plant:[B.leaf[2],1,0,5,4],pen:[B.gold[2],3,0,1,8],book:[B.red[1],1,2,5,6],wrist:[N[4],1,3,5,3],puzzle:[B.gold[1],1,2,5,5],phone:[N[6],0,2,6,5],quilt:[B.pink[1],0,4,7,4],yam:[B.orange[3],1,3,5,4],note:[N[0],0,2,7,5],frame:[W[3],0,0,7,8],movie:[B.gold[1],0,3,7,4],off:[N[0],1,1,5,7],light:[B.gold[1],1,0,5,5],empty:[W[2],0,2,7,6]}[id]||[N[2],1,1,5,6];
  p(x+C[1],y+C[2],C[3],C[4],C[0]);if(id==="plant")p(x+1,y+4,5,4,B.orange[2]);if(id==="frame")p(x+2,y+2,3,4,B.blue[0]);if(id==="light")p(x+2,y+5,3,3,W[4]);if(id==="note")p(x+2,y+4,3,1,B.red[0]);if(id==="empty")p(x+1,y+3,5,2,N[6]);if(id==="off")p(x+1,y+1,5,2,B.red[0]);if(id==="phone")p(x+2,y+4,2,3,N[2]);
};

/* ================= 會動的東西 ================= */
PX.xFolk=function(i,f){var B=PX.PAL;return PX.person({act:f<0?"idle":"walk",dir:f<0?"down":"side",f:f<0?0:f,shirt:["red","green","blue","gold","pink"][i%5],fit:1,skin:PX.SKINS[i%PX.SKINS.length],hair:PX.HAIRS[(i*3)%PX.HAIRS.length],style:[0,1,3,4][i%4],suit:false});};
PX.xYam=function(){return PX.asset("xm_yam",50,50,function(p){var N=PX.PAL.grey,B=PX.PAL,W=B.wood;p(6,6,3,24,W[4]);p(40,6,3,24,W[4]);p(2,2,46,6,B.orange[3]);p(2,2,46,2,B.orange[2]);p(4,24,40,14,W[2]);p(4,24,40,2,W[1]);p(12,14,20,12,N[5]);p(14,16,16,3,B.orange[2]);p(15,13,5,3,B.red[1]);p(23,12,5,4,B.red[1]);p(8,38,10,10,N[6]);p(11,41,4,4,N[3]);p(32,38,10,10,N[6]);p(35,41,4,4,N[3]);p(44,28,5,2,W[3]);});};
PX.xSled=function(){return PX.asset("xm_sled",30,14,function(p){var W=PX.PAL.wood,B=PX.PAL;p(3,4,22,3,W[2]);p(3,4,22,1,W[1]);p(6,7,2,3,W[4]);p(19,7,2,3,W[4]);p(1,10,26,2,B.red[0]);p(25,7,3,4,B.red[0]);p(9,0,9,5,B.gold[2]);});};
PX.xSleigh=function(){return PX.asset("xm_sleigh",120,30,function(p){var K="#2b2440",i;for(i=0;i<4;i++){var x=62+i*14,y=10+i%2*2;p(x,y,10,5,K);p(x+8,y-4,4,4,K);p(x+9,y-7,1,3,K);p(x+12,y-7,1,3,K);p(x+1,y+5,1,4,K);p(x+7,y+5,1,4,K);p(x-6,y+2,8,1,K);}p(14,10,28,10,K);p(10,4,8,14,K);p(6,20,42,2,K);p(24,2,8,9,K);p(25,0,5,3,K);p(10,0,10,8,K);});};
PX.fxLow.push(function(c){               // 小火車在軌道上跑
  if(SETTINGS.low)return;var F=SP.fl[curFloor()];if(!F||VS.trainV!==SP.ver+"|"+curFloor()){VS.trainV=SP.ver+"|"+curFloor();VS.train=F?F.B.items.filter(function(i){return i.t==="x_train";}):[];}
});
PX.fxHigh.push(function(c,z,dt){
  if(VS.train&&VS.train.length&&!SETTINGS.low)VS.train.forEach(function(it){
    var o=SETTINGS.calm?0:OFF.t*26%148,X=it.x*32+1,Y=it.y*32+2,B=PX.PAL;for(var i=0;i<3;i++){var q=(o-i*9+148)%148,x,y;if(q<42){x=q;y=0;}else if(q<74){x=42;y=q-42;}else if(q<116){x=116-q;y=32;}else{x=0;y=148-q;}c.fillStyle=PX.EDGE;c.fillRect(Math.round(X+7+x),Math.round(Y+10+y),8,8);c.fillStyle=i?[B.blue[2],B.gold[2]][i-1]:B.red[0];c.fillRect(Math.round(X+8+x),Math.round(Y+11+y),6,6);}
  });
  if(xmHide()||PX.season!=="winter"||!G.xm)return;var f=curFloor(),calm=SETTINGS.calm,eve=G.month===12&&G.dom===24,i,x;
  if(xmDark()&&VS.wins){var s=PX.xGlow();VS.wins.forEach(function(w){if(w[3]){c.save();c.translate(w[0],w[1]+16);c.rotate(w[2]>0?-Math.PI/2:Math.PI/2);c.drawImage(s,-24,0);c.restore();}else if(w[2]>0)c.drawImage(s,w[0]-8,w[1]+16);else{c.save();c.translate(0,w[1]-14);c.scale(1,-1);c.drawImage(s,w[0]-8,0);c.restore();}});}
  if(f===1&&G.month===12){                 // 街燈的燈串：平安夜一起閃
    var C=[PX.PAL.red[0],PX.PAL.gold[1],PX.PAL.leaf[1],PX.PAL.blue[1]],bl=calm?0:Math.floor(OFF.t*(eve?2:1.2));
    for(x=-592;x<WORLD_W+384;x+=256){c.fillStyle="#4b3a2c";for(i=0;i<=16;i++)c.fillRect(x+i*16-8,Math.round(957+Math.sin(i/16*Math.PI)*16),16,1);for(i=0;i<=16;i++){var on=eve?bl%2===0:(i+bl)%3!==0;c.fillStyle=on?C[i%4]:"#7c6a58";c.fillRect(x+i*16-1,Math.round(958+Math.sin(i/16*Math.PI)*16),4,5);if(on){c.fillStyle="rgba(255,240,190,.35)";c.fillRect(x+i*16-3,Math.round(956+Math.sin(i/16*Math.PI)*16),8,9);}}}
  }
  if(f===1&&G.month===12&&G.dow!==undefined){
    var t=G.clock;PX.put(c,PX.snowy(PX.xYam(),1),1250,968);PX.put(c,PX.xFolk(3,-1),1302,986);
    if(!calm){c.fillStyle="rgba(255,255,255,.55)";for(i=0;i<3;i++){var u=(OFF.t*.4+i/3)%1;c.fillRect(1268+Math.round(Math.sin(u*6+i)*3),Math.round(980-u*26),4,4);}}
    if(G.dom>=XM_EVE-9&&t>840&&G.dom<=25){for(i=0;i<4;i++){PX.put(c,PX.xFolk(i,-1),1408+i*22,984+(i%2)*4);PX.put(c,PX.xWear(i%2?0:4,"down"),1406+i*22,980+(i%2)*4);}if(!calm)for(i=0;i<3;i++){var n=(OFF.t*.5+i/3)%1;c.fillStyle="rgba(59,36,23,"+(1-n).toFixed(2)+")";c.fillRect(1424+i*24,Math.round(972-n*22),4,3);c.fillRect(1427+i*24,Math.round(964-n*22),1,9);}}
    if(t>480&&t<1080&&!calm){var sx=(OFF.t*22)%(WORLD_W+400)-200;PX.put(c,PX.xSled(),sx-34,1006);c.fillStyle="#6b4327";c.fillRect(Math.round(sx-8),1009,12,1);PX.put(c,PX.xFolk(1,Math.floor(OFF.t*6)%4),sx,986);PX.put(c,PX.xWear(4,"side"),sx-2,982);}
    if(VS.mk&&!calm&&t>600&&t<1200)VS.mk.forEach(function(m,q){for(var j=0;j<(G.wx==="rain"||G.wx==="storm"?1:3);j++){PX.put(c,PX.xFolk(q*3+j+1,-1),m[0]-34+j*22,992+(j%2)*4);}});
  }
  if(G.wx==="cold"&&!calm&&f===1)OFF.people.forEach(function(p){if(p.f!==1||p.hidden||p.core)return;var k=Math.floor(p.y/32)*BD.W+Math.floor(p.x/32);if(SP.fl[1].D.id[k])return;var u=(OFF.t*.7+(p.sid||p.x*.01)%1)%1.6;if(u>1)return;c.fillStyle="rgba(255,255,255,"+(.8*(1-u)).toFixed(2)+")";c.fillRect(Math.round(p.x+6+u*8),Math.round(p.y-10-u*5),3+Math.round(u*3),3);});
  if(G.xm.np.bell&&f===1&&VS.door&&VS.door.o==="h"){var a=eve&&!calm?Math.sin(OFF.t*9)*2:0,bx=VS.door.x*32+62+a,by=VS.door.y*32-44;c.fillStyle=PX.EDGE;c.fillRect(Math.round(bx-1),by-1,11,11);c.fillStyle=PX.PAL.gold[2];c.fillRect(Math.round(bx),by+2,9,6);c.fillRect(Math.round(bx+2),by,5,3);c.fillStyle=PX.PAL.gold[0];c.fillRect(Math.round(bx+2),by+1,1,5);c.fillStyle=PX.EDGE;c.fillRect(Math.round(bx+3),by+8,3,2);}
  // 平安夜午夜：只出現三秒
  if(eve&&G.clock>DAY_END-90&&PX.flyY!==G.year){PX.flyY=G.year;PX.fly=0;if(typeof say==="function"){say("xm_clock",3);if(G.xm.np.bell)say("xm_bell",3,1.5);}}
  if(PX.fly>=0&&PX.fly<3){PX.fly+=dt;if(!calm){var w=VIEW.w/z,X=CAM.x-w/2-120+(w+240)*PX.fly/3,Y=CAM.y-VIEW.h/z*.32-Math.sin(PX.fly)*30;c.globalAlpha=.85;PX.put(c,PX.xSleigh(),X,Y);c.globalAlpha=1;c.fillStyle="#fcf1d8";for(i=0;i<8;i++)c.fillRect(Math.round(X-10-i*14),Math.round(Y+14+Math.sin(i+PX.fly*8)*5),3,3);}}
});
PX.fly=-1;
