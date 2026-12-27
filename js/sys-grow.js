"use strict";
/* ================= 擴充規則（十）：擴建的里程碑 =================
   買地、加蓋樓層、重要房間落成：寫進公司史、記成獨立的財務分類、解鎖成就。不碰 DOM。
   財務分類在 core.js 的 CAPEX_KEYS；G.stats.capex 是每一類的累計花費，G.stats.big 是哪些重要房間已經落成過。 */
var BIG_ROOMS=["lab","canteen","seccenter","solar","proto","hwtest","showroom","warehouse","press","innolab","museum","datacenter","board","gops"];
function bigRoom(t){return BIG_ROOMS.indexOf(t)>=0;}
function bigCount(){return Object.keys(G.stats.big||{}).filter(bigRoom).length;}
/* 重要房間蓋好、家具也齊了才算落成。以前的存檔第一次檢查時，已經有的房間直接記下來，不補寫公司史 */
function growBig(){
  var B=G.stats.big,old=!B||typeof B!=="object";if(old)B=G.stats.big={};
  PLOT_KEYS.forEach(function(k){
    var r=G.rooms[k];if(!r||!r.lv||r.build||!bigRoom(r.type)||B[r.type]||roomIdle(k)||roomShut(k))return;
    B[r.type]=G.day+1;if(old)return;
    var n=ROOMS[r.type].name,f=floorOf(k);
    chron((bigCount()===1?"第一間重要房間：":"")+n+"落成，"+(f>1?"在 "+f+" 樓，":"")+SP.reg[k].n+" 格","build");
    HOOK.log(n+"落成！這是公司的第 "+bigCount()+" 種重要房間","good");HOOK.sfx("fanfare");
  });
}

/* ---------- 成就 ---------- */
function growOwn(){return G.bd&&!G.bd.old?yardOwn().length:0;}
var ACH_GROW=[["gr1","第一次擴建","買下旁邊的第一塊空地",function(){return (G.stats.yard||0)>=1;}],["gr0","自己蓋的房間","用牆自己圍出一間新房間",function(){return !G.bd.old&&rentedPlots().filter(function(k){return SP.reg[k].f===1;}).length>=Math.max(2,(G.flags.shop?G.flags.shop.n:0)+1)+(G.flags.r0||0);}],["gr7","越蓋越大","擁有 7 塊地",function(){return growOwn()>=7;}],["gr20","整片街區","買下全部 20 塊地",function(){return growOwn()>=YARD.length;}],
  ["gf1","往上加蓋","在自己的地上加蓋第 2 層樓",function(){return !G.bd.old&&G.floors>=2;}],["gf20","樓上也很熱鬧","有 20 位員工在 2 樓以上工作",function(){return G.staff.filter(function(s){return s.seat&&PLOTS[s.seat.k]&&floorOf(s.seat.k)>1;}).length>=20;}],
  ["gb1","剪綵","第一間重要房間落成",function(){return bigCount()>=1;}],["gb6","什麼都有","6 種重要房間落成",function(){return bigCount()>=6;}],["gball","夢想藍圖","每一種重要房間都落成過",function(){return bigCount()>=BIG_ROOMS.length;}]];
ACH_GROW.forEach(function(a){ACH.push([a[0],a[1],a[2],0]);});
function checkAchGrow(){if(G.demo)return;ACH_GROW.forEach(function(a){if(!G.ach[a[0]]){var ok=false;try{ok=a[3]();}catch(e){}if(ok)unlock(a[0]);}});}

/* ---------- 每天檢查；買地和加蓋當下就檢查一次 ---------- */
var _gTickBuild=tickBuild;tickBuild=function(){_gTickBuild();if(G.demo||!G.bd)return;growBig();checkAchGrow();};
var _gBuyYard=buyYard;buyYard=function(id){var e=_gBuyYard(id);if(!e)checkAchGrow();return e;};
var _gRentFloor=rentFloor;rentFloor=function(x,y){var e=_gRentFloor(x,y);if(!e)checkAchGrow();return e;};
