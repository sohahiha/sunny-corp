"use strict";
/* ================= 像素畫面：AI 公司的房間、家具、機房的燈 =================
   家具目錄在 data-ai5.js。畫法和 pixel-biz.js 一樣：光從左上來、描邊 PX.EDGE、一格 32 像素。 */
Object.assign(PX.ROLE_HUE,{labl:"green",infe:"blue"});
Object.assign(PX.HUE,{aihall:"blue",labelr:"green",evalab:"blue",demor:"blue",dutyr:"purple",chiplab:"purple",aiinst:"blue"});
Object.assign(PX.FLOOR,{aihall:["concrete"],labelr:["tile","green"],evalab:["tile","blue"],demor:["carpet","blue"],dutyr:["concrete"],chiplab:["tile","purple"],aiinst:["tile","blue"]});
["demos","labeld","chipb"].forEach(function(k){PX.ONE[k]="fi:"+k;});
/* 機架：rack0 是空的，rack5 裝滿，從下面往上裝 */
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
