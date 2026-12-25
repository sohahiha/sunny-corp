"use strict";
/* ================= 目標：年度主題、大時代、王朝 ================= */
var _lGoal=PANELS.goal;PANELS.goal=function(){
  var h=_lGoal();if(UI.view.goal!=="road"||!G.lng)return h;var L=G.lng,i=h.indexOf("</div>")+6,v="",p=yProg();
  if(L.th){var Y=YTH[L.th.id];v+=card("今年的主題："+Y.n,sub(Y.g)+bar(Math.max(0,Math.min(p[0],p[1])),p[1],p[0]>=p[1]?"var(--bar-good)":"var(--bar-info)")+sub(p[2]+"・"+Math.max(0,p[0])+"／"+p[1]+"。做到之後："+Y.r));}
  if(L.ch&&L.ch.st>0){var X=CHAP[L.ch.id];v+=card("大時代："+X.n,sub("你選了「"+X.a[2][L.ch.k][0]+"」。"+(L.ch.st===1?"事情還在發展。":"快要有結果了。")));}
  if(L.dy)v+=card("傳奇第 "+L.dy+" 級",DYN.slice(0,L.dy).map(function(d,j){return item((j+1)+". "+d[0],d[1]);}).join(""));
  var dn=Object.keys(L.dn),cd=Object.keys(L.chd);if(dn.length||cd.length)v+=card("走過的路",dn.map(function(k){return item("★ "+YTH[k].n,"第 "+L.dn[k]+" 年・"+YTH[k].r);}).join("")+cd.filter(function(k){return CHAP[k];}).map(function(k){return item("大時代："+CHAP[k].n,CHAP[k].c[L.chd[k]-1][0]);}).join(""));
  return h.slice(0,i)+v+h.slice(i);
};
TIPS.push(["ytheme","年度主題","每年一月可以選一個方向，做到的話會有永久的好處。沒做到也不會扣分。",function(){return !!(G.lng&&G.lng.th);}]);
