"use strict";
/* ================= 存檔 =================
   auto：每天；autoM：每月 1 日；autoY：每年第一天。讀檔一律經過 migrate() 補齊欄位。 */
var SAVE_KEY="sunnycorp-save-",SAVE_SLOTS=["auto","autoM","autoY","1","2","3","4","5"],SLOT_NAME={auto:"自動存檔（今天）",autoM:"自動存檔（月初）",autoY:"自動存檔（年初）"};
var LEG_KEY="sunnycorp-legacy";
function serialize(){
  var o={};
  for(var k in G){if(k==="queue")continue;o[k]=G[k];}
  o.queue=G.queue.filter(function(q){return q.type!=="event";});
  o.rs=_seed;return JSON.stringify(o);        // rs：亂數目前的位置，讀檔後事件順序才會一樣
}
function canSave(){return G&&G.started&&!G.over;}
function putSlot(slot,s){localStorage.setItem(SAVE_KEY+slot,s);}
function saveGame(slot){
  if(!canSave())return "現在不能存檔";
  var s=JSON.stringify({t:Date.now(),v:SAVE_VER,name:G.name,year:G.year,month:G.month,stage:G.stage,mode:G.mode,sum:0,data:serialize()});
  try{putSlot(slot,s);return "";}
  catch(e){
    // 空間不足：先放掉較舊的自動存檔再試一次，玩家自己的存檔不動
    if(slot!=="autoY")deleteSave("autoY");if(slot!=="autoM")deleteSave("autoM");
    try{putSlot(slot,s);return "";}catch(e2){return "瀏覽器空間不足，存檔失敗。請刪掉不要的存檔，或匯出成檔案";}
  }
}
function autosave(){
  if(!canSave())return;
  saveGame("auto");
  if(G.dom===1&&G.day>0){saveGame("autoM");if(G.month===1)saveGame("autoY");}
}
function rawSlot(slot){try{return JSON.parse(localStorage.getItem(SAVE_KEY+slot)||"null");}catch(e){return {broken:true};}}
function slotInfo(slot){
  var s=rawSlot(slot);if(!s)return null;if(s.broken||!s.data)return {broken:true,name:"（存檔損壞）",year:0,month:0,stage:0,t:0};
  return {t:s.t,name:s.name,year:s.year,month:s.month,stage:s.stage,mode:s.mode};
}
/* 讀進來之前先檢查最基本的形狀，錯的話給看得懂的原因 */
function checkSave(o){
  if(!o||typeof o!=="object")return "內容不是存檔";
  if(!o.rooms||typeof o.rooms!=="object"||!Array.isArray(o.staff))return "缺少公司資料";
  if((o.v||1)>SAVE_VER)return "這是較新版本的存檔，請先更新遊戲";
  if(typeof o.day!=="number"||!isFinite(o.day)||typeof o.money!=="number")return "日期或資金資料損壞";
  return "";
}
function applySave(data){
  var o=typeof data==="string"?JSON.parse(data):data,e=checkSave(o);
  if(e)throw new Error(e);
  var old=G,mods=Array.isArray(o.mods)?o.mods.filter(function(m){return !modCheck(m).length;}):[];
  loadMods(mods);
  try{
    o=migrate(o);o.mods=mods;G=o;memoClear();
    G.queue=(G.queue||[]).filter(function(q){return q&&q.type!=="event";});G.paused=false;G.flags=G.flags||{};G.evCool=G.evCool||{};
    if(G.flags.needStock){delete G.flags.needStock;initStock();}
    if(!G.yearGoals.length)makeYearGoals();
    G.rivals.forEach(fillRival);G.offers.forEach(function(x){if(!x.term)dressOffer(x);});
    assignSeats();if(G.rs>0&&G.rs<2147483647)_seed=Math.floor(G.rs);
  }catch(err){G=old;loadMods(old&&old.mods||[]);memoClear();throw err;}
  return G;
}
function loadGame(slot){
  var s=rawSlot(slot);if(!s)return "沒有存檔";
  try{if(s.broken)throw new Error("檔案讀不出來");applySave(s.data);return "";}
  catch(e){return "這個存檔損壞了（"+e.message+"）。可以改讀其他時間點的自動存檔";}
}
function deleteSave(slot){try{localStorage.removeItem(SAVE_KEY+slot);}catch(e){}}
function download(name,text,type){
  var blob=text instanceof Blob?text:new Blob([text],{type:type||"text/plain;charset=utf-8"}),a=document.createElement("a");
  a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},500);
}
function exportSave(){
  if(!canSave())return "現在不能匯出";
  download("白日夢想家-"+G.name+"-第"+G.year+"年"+G.month+"月.json",serialize(),"application/json");return "";
}

/* ---------- 傳承：跨局保留的紀錄（完成的局數、結局、劇本、最高分、解鎖） ---------- */
function legacy(){
  var d={n:0,ends:{},scen:{},best:[],hall:[],week:{},seen:{},cards:[]},o=null;
  try{o=JSON.parse(localStorage.getItem(LEG_KEY)||"null");}catch(e){}
  if(o&&typeof o==="object")Object.keys(d).forEach(function(k){if(o[k]&&typeof o[k]===typeof d[k]&&Array.isArray(o[k])===Array.isArray(d[k]))d[k]=o[k];});
  return d;
}
function legacySave(d){try{localStorage.setItem(LEG_KEY,JSON.stringify(d));}catch(e){}}
/* 一局結束時記一筆；同一局只記一次。沙盒與模組局分開標示 */
function legacyRecord(){
  if(G.flags.recorded)return null;G.flags.recorded=1;
  var d=legacy(),e=endingOf(),r={n:G.name,y:G.year,m:G.month,s:finalScore(),st:G.stage,val:Math.round(valuation()),e:e.id,mode:G.mode,diff:G.diff,seed:G.seed||0,mod:G.mods.length?1:0,cust:G.cust?1:0,scen:G.scen?G.scen.id:"",t:Date.now(),v:SAVE_VER};
  if(G.mode!=="sandbox"){if(G.day>=336)d.n++;d.ends[e.id]=(d.ends[e.id]||0)+1;d.best.push(r);d.best.sort(function(a,b){return b.s-a.s;});d.best=d.best.slice(0,40);}
  var top=topStaff();if(top)d.hall=[{n:top.name,r:top.role,s:top.skill,c:G.name}].concat(d.hall).slice(0,12);
  legacySave(d);return r;
}
HOOK.scen=function(id,win){if(win){var d=legacy();d.scen[id]=1;legacySave(d);}};
