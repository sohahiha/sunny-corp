"use strict";
/* ================= 像素畫面：AI 公司的房間、家具、機房的燈 =================
   家具目錄在 data-ai5.js。畫法和 pixel-biz.js 一樣：光從左上來、描邊 PX.EDGE、一格 32 像素。 */
Object.assign(PX.ROLE_HUE,{labl:"green",infe:"blue"});
Object.assign(PX.HUE,{aihall:"blue",labelr:"green",evalab:"blue",demor:"blue",dutyr:"purple",chiplab:"purple",aiinst:"blue"});
Object.assign(PX.FLOOR,{aihall:["concrete"],labelr:["tile","green"],evalab:["tile","blue"],demor:["carpet","blue"],dutyr:["concrete"],chiplab:["tile","purple"],aiinst:["tile","blue"]});
Object.assign(PX.FI,{
  monw:[94,58,function(p,N,B,W){                                   // 一整面監控螢幕，下面是控制台
    p(1,1,92,40,N[6]);p(1,1,92,2,N[4]);p(1,39,92,2,N[7]);
    [[4,28],[34,26],[62,28]].forEach(function(q,i){p(q[0],5,q[1],15,B.blue[3]);p(q[0],5,q[1],1,B.blue[2]);p(q[0],22,q[1],15,N[7]);p(q[0],22,q[1],1,N[5]);
      for(var a=0;a<5;a++)p(q[0]+3+a*5,17-[4,7,5,9,8][(a+i)%5],3,[4,7,5,9,8][(a+i)%5],[B.leaf[1],B.gold[2],B.blue[1]][i]);for(a=0;a<3;a++){p(q[0]+3,25+a*4,[14,9,17][(a+i)%3],1,B.leaf[1]);p(q[0]+q[1]-5,25+a*4,2,2,a===1?B.gold[2]:B.leaf[1]);}});
    PX.block(p,3,42,88,7,7,PX.DESKW);[14,40,66].forEach(function(x){p(x,44,14,3,N[5]);p(x+1,44,12,1,N[3]);});p(8,56,4,2,W[4]);p(82,56,4,2,W[4]);}],
  demos:[62,56,function(p,N,B,W){                                  // 給客戶看的大螢幕：一句問、一句答
    p(3,1,56,34,N[5]);p(3,1,56,2,N[3]);p(6,5,50,26,"#eaf2fb");p(6,5,50,1,N[0]);p(10,9,24,5,B.blue[1]);p(12,11,18,1,N[0]);p(24,16,28,7,B.leaf[1]);p(26,18,22,1,N[0]);p(26,20,14,1,N[0]);p(10,25,16,3,N[2]);p(12,26,8,1,N[4]);
    p(27,35,8,8,N[4]);p(27,35,2,8,N[3]);p(16,43,30,6,W[3]);p(16,43,30,1,W[2]);p(14,49,34,4,W[4]);p(50,38,6,9,N[0]);p(51,40,4,1,B.blue[2]);p(51,42,4,1,N[3]);}],
  labeld:[62,54,function(p,N,B,W){                                 // 標註台：一疊圖片、框出一隻貓
    p(6,40,4,12,W[4]);p(52,40,4,12,W[4]);PX.block(p,1,24,60,12,6,PX.DESKW);
    p(17,3,28,20,N[6]);p(17,3,28,1,N[4]);p(19,5,24,16,"#dfeed8");p(26,11,9,7,B.orange[2]);p(26,9,2,2,B.orange[2]);p(33,9,2,2,B.orange[2]);p(28,13,1,1,N[7]);p(32,13,1,1,N[7]);p(23,7,15,1,B.red[0]);p(23,19,15,1,B.red[0]);p(23,7,1,13,B.red[0]);p(37,7,1,13,B.red[0]);p(29,23,4,3,N[4]);
    p(4,25,10,7,N[0]);p(4,25,10,1,N[2]);p(5,27,8,1,N[3]);p(5,23,9,2,N[1]);p(48,26,9,2,B.leaf[1]);p(48,29,9,2,B.gold[2]);p(24,29,16,3,N[5]);p(24,29,16,1,N[3]);}],
  chipb:[62,54,function(p,N,B,W){                                  // 測試台：一片大晶片，旁邊有放大鏡
    p(5,42,4,10,N[5]);p(53,42,4,10,N[5]);PX.block(p,1,22,60,16,5,PX.WHITE);p(19,24,22,12,B.green[3]||B.green[2]);p(19,24,22,1,B.green[1]);p(24,26,12,8,N[6]);p(24,26,12,1,N[4]);p(27,28,6,4,B.purple[1]);p(28,29,2,1,N[0]);
    for(var i=0;i<5;i++){p(21+i*4,23,1,2,B.gold[2]);p(21+i*4,35,1,2,B.gold[2]);}p(47,4,3,19,N[4]);p(33,3,16,3,N[4]);p(27,3,9,7,N[5]);p(28,8,7,3,B.blue[1]);p(4,14,11,12,N[5]);p(5,15,9,7,B.leaf[1]);p(6,18,2,1,N[0]);p(8,17,2,1,N[0]);p(10,19,3,1,N[0]);}]
});
["demos","labeld","chipb"].forEach(function(k){PX.ONE[k]="fi:"+k;});
/* 機架：rack0 是空的，rack5 裝滿，從下面往上裝 */
[0,1,2,3,4,5].forEach(function(n){PX.FI["rack"+n]=[30,60,function(p,N,B,W){PX.FI.gpu[2](p,N,B,W);for(var i=0;i<5-n;i++){var y=12+i*9;p(3,y-1,24,9,N[7]);p(3,y-1,24,1,N[5]);p(3,y,2,8,N[5]);p(25,y,2,8,N[5]);}}];});
/* AI 公司的機架和監控牆用自己的圖。不在機房裡的機架，畫成一般的伺服器 */
var AIROWS={s:"",o:{},t:-9},_paSrv=PX.SETS.srv;
PX.SETS.srv=function(it,T){var n=aiCo()?AIROWS.o[it.id]:undefined;return n===undefined?_paSrv(it,T):[[PX.fi("rack"+n),16,30]];};
PX.SETS.screens=function(){return [[PX.fi(aiCo()?"monw":"screens"),48,30]];};
PX.SETS.ai_srv=function(){return [[PX.fi("rack0"),16,30]];};PX.SETS.ai_screens=function(){return [[PX.fi("monw"),48,30]];};
var _paImg=PX.furnImg;PX.furnImg=function(id,w,h){return _paImg(aiCo()&&(id==="srv"||id==="screens")?"ai_"+id:id,w,h);};
/* 裝了幾櫃有變，就重畫一次這一層 */
function aiRowsNow(L){var f=curFloor(),o=aiRackRows(L,f),s=f+JSON.stringify(o);if(s!==AIROWS.s){AIROWS.s=s;AIROWS.o=o;return true;}return false;}
var _paBefore=PX.beforeStatic;PX.beforeStatic=function(){if(aiCo())aiRowsNow(bizL("aico"));return _paBefore.apply(this,arguments);};

/* ---------- 機房會動的燈、晚上的藍光 ----------
   燈的顏色看這家公司現在的情形：平常綠、很滿橘、有機櫃壞了紅、訓練中紫 */
var AIGLOW=["aihall","server","modellab","datacenter","aiinst"];
PX.fxHigh.push(function(c,z){
  var L=typeof G!=="undefined"&&G&&G.biz&&bizL("aico");if(!L||!SP.fl[curFloor()])return;
  var t=OFF.t,F=SP.fl[curFloor()],B=PX.PAL,bad=L.brk&&L.brk[1]>G.day,hot=L.hot>=14||L.heat>0,on=bad?B.red[0]:hot?B.orange[2]:B.leaf[1],night=G.clock>1050?Math.min(1,(G.clock-1050)/120):0;
  if(night&&aiCo())floorKeys(curFloor()).forEach(function(k){
    var r=G.rooms[k];if(!r||r.build||AIGLOW.indexOf(r.type)<0)return;var R=PX.roomRect(k);c.fillStyle="rgba(96,150,255,"+(.13+.03*Math.sin(t*1.3)).toFixed(3)+")";c.globalAlpha=night;c.fillRect(R.x,R.y,R.w,R.h);c.globalAlpha=1;
  });
  if(aiCo()&&(t-AIROWS.t>.5||t<AIROWS.t)){AIROWS.t=t;if(aiRowsNow(L))VS.key="";}
  if(z<.45)return;
  F.B.items.forEach(function(it){
    var x=it.x*32,y=it.y*32,i;
    if(it.t==="srv"&&aiCo())for(i=5-(AIROWS.o[it.id]||0);i<5;i++){var b=Math.floor(t*(L.train?6:3)+it.id*1.7+i*2.3)%3;if(!b)continue;c.fillStyle=L.train&&!bad&&b===2?B.purple[1]:on;c.fillRect(x+23,y-16+i*9,3,1);}      // 一層一層閃
    if(it.t==="screens"&&aiCo()&&!(it.r%2))for(i=0;i<5;i++){var h=2+Math.round((Math.sin(t*1.5+i*1.1+it.id)+1)*4);c.fillStyle=B.blue[3];c.fillRect(x+36+i*5,y-22,3,12);c.fillStyle=bad?B.red[0]:B.gold[2];c.fillRect(x+36+i*5,y-10-h,3,h);}
  });
});
