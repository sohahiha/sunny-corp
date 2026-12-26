"use strict";
/* 背景的提示：最適合哪一行、民宿主人看得到的旅遊人潮、時代變冷 */
var _s8Inn=UIB.inn;UIB.inn=function(L){
  if(!sty("peek",0))return _s8Inn(L);var l=[1,2,3].map(function(i){var m=(G.month-1+i)%12;return [m+1,INS[m]];});
  return card("旅宿之後 3 個月的人潮",'<div class="statline">'+l.map(function(q){return stat2(q[0]+" 月",q[1]>=1.2?"旺季":q[1]<.85?"淡季":"普通");}).join("")+'</div>'+sub("這是民宿主人的經驗，可以早一點調價錢。"))+_s8Inn(L);
};
