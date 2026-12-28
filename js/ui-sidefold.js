"use strict";
/* ================= 右邊側欄收放 =================
   右欄左邊緣把手：點一下收起右欄、地圖變寬；收起後把手留在右邊緣再展開。
   狀態存 localStorage（跟存檔分開，讀檔/開新局不重置）。
   只切 body.side-fold class，不搬節點：建造面板在右欄時收起再展開還是建造面板；
   中央大視窗、事件報紙層級不受影響（把手 z60 在它們之下）。 */
var SIDEFOLD_KEY="sunny-side-fold";
function sideFolded(){
  try{return localStorage.getItem(SIDEFOLD_KEY)==="1";}catch(e){return false;}
}
function sideFoldApply(fold){
  document.body.classList.toggle("side-fold",!!fold);
  var b=document.getElementById("sideFold");
  if(b){
    var mobile=window.matchMedia&&window.matchMedia("(max-width:860px)").matches;
    b.textContent=fold?(mobile?"展開右欄":"◀ 展開"):(mobile?"收起右欄":"收起 ▶");
    b.setAttribute("aria-expanded",fold?"false":"true");
    b.setAttribute("aria-label",fold?"展開右邊側欄":"收起右邊側欄");
    b.title=fold?"展開右邊側欄":"收起右邊側欄，地圖變寬";
  }
  /* 地圖 canvas 只聽 window resize，收放後主動重算尺寸與鏡頭 */
  if(typeof resizeCanvas==="function"&&cv)resizeCanvas();      // 剛載入時地圖還沒建好，main.js 會自己算
}
function sideFoldToggle(){
  var fold=!document.body.classList.contains("side-fold");
  try{localStorage.setItem(SIDEFOLD_KEY,fold?"1":"0");}catch(e){}
  sideFoldApply(fold);
  if(typeof sfx==="function")sfx("click");
}
ACT.sideFold=function(){sideFoldToggle();};
(function(){
  var b=document.createElement("button");
  b.type="button";b.id="sideFold";b.dataset.act="sideFold";
  document.body.appendChild(b);
  sideFoldApply(sideFolded());
  /* 跨手機/桌機寬度時更新把手文字 */
  if(window.matchMedia){
    var mq=window.matchMedia("(max-width:860px)");
    var onMq=function(){sideFoldApply(document.body.classList.contains("side-fold"));};
    if(mq.addEventListener)mq.addEventListener("change",onMq);
    else if(mq.addListener)mq.addListener(onMq);
  }
})();
