"use strict";
/* ================= 大更新共用的畫面 =================
   KIT 的視窗長相：小標、圖示、是誰、走到第幾步、補充說明。各系統只給資料，不用自己畫。 */
var _kEvent=UI.showEvent;UI.showEvent=function(ev){
  _kEvent(ev);var X=ev.kit;if(!X)return;var b=$("eventBody"),k=b.querySelector(".kicker"),p=b.querySelector("p");
  if(X.kick)k.textContent=X.kick;p.classList.add("sg-text","kt-text");
  if(X.who||X.dots!==undefined&&X.ic)k.insertAdjacentHTML("afterend",'<div class="sg-top">'+(X.ic?icBox(X.ic,X.tone):"")+'<span class="sg-who"><b>'+esc(X.who||"")+'</b><small>'+esc(X.role||"")+'</small></span>'+(X.dots!==undefined?sgDots(X.dots):"")+'</div>');
  else if(X.ic)k.insertAdjacentHTML("beforebegin",'<div class="kt-ic">'+icBox(X.ic,X.tone)+'</div>');
  if(X.note)p.insertAdjacentHTML("afterend",'<p class="advice'+(X.good?" good":X.good===0?" bad":"")+'">'+esc(X.note)+'</p>');
};
/* 小方塊的按鈕格子：[值, 圖示, 名稱, 小字, 樣子] */
function kitGrid(act,l,cls){return '<div class="kt-grid '+(cls||"")+'">'+l.map(function(x){return '<button type="button" data-act="'+act+'" data-v="'+x[0]+'" class="'+(x[4]||"")+'"'+(/\bon\b/.test(x[4]||"")?' aria-pressed="true"':"")+'>'+(x[1]||"")+'<b>'+x[2]+'</b>'+(x[3]?'<small>'+x[3]+'</small>':"")+'</button>';}).join("")+'</div>';}
/* 對話框裡的分頁 */
function kitTabs(act,l,cur){return '<div class="chip-row kt-tabs" role="tablist">'+l.map(function(x){return '<button type="button" role="tab" aria-selected="'+(x[0]===cur)+'" class="'+(x[0]===cur?"on":"")+'" data-act="'+act+'" data-v="'+x[0]+'">'+x[1]+(x[2]?'<i class="kt-dot" aria-label="有事可以做"></i>':"")+'</button>';}).join("")+'</div>';}
/* 紀念品沒拿到以前是鎖著的 */
var _kLock=furnLock;furnLock=function(id){var T=BD.ITEMS[id];if(T&&T.mem)return G.xm&&G.xm.free[id]>0?"":"在故事裡拿到";return _kLock(id);};
