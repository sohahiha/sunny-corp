"use strict";
/* ================= 開局小店：旅宿、餐飲、農場一開始就有一間能營業的店 =================
   店的樣子寫在 cfg-*.js 的 start.shop：
     cash   標準難度的周轉金（其他難度照比例）
     rooms  房間：t 用途、at [x,y,寬,高]（從自己的地左上角算起）、door [[邊,x,y]…]（h 是這一格的上緣，v 是左緣）、win 窗戶、put 家具
     （房間不要排滿一整排，要留路通到北邊，之後買了北邊的地才走得過去）
     items  室外的東西 [家具,x,y]
     after  擺好之後再做的事
     take   接手教學：t 標題、x 說明、go 帶去哪個分頁、keep 按鈕的字（看過就算完成）、ok(L,T) 做到了沒、run 到這一步時間開始走
   開局選「從空地自己蓋」（opt.bare）就跟以前一樣，資金也一樣。劇本不受影響。
   G.flags.shop 記 {n 開局送的房間數, i 教學做到第幾步, s 開始這一步時的樣子, d 哪一天開始這一步}。 */
function tkOf(o){return indNew(o)&&!o.bare&&CFG[o.co].start.shop||null;}
function tkCash(k,diff){return Math.round(CFG[k].start.shop.cash*(DIFFS[diff]||DIFFS.normal).money/60000/100)*100;}
/* 周轉金：店已經蓋好了，所以不是拿整筆開辦費。創辦人和傳承多給的錢照樣加上去 */
var _spStyle=startStyle;startStyle=function(o){
  var st=_spStyle(o);if(!tkOf(o))return st;var c=Object.assign({},st);
  c.money=(c.money||0)-Math.round((BIZ[o.co].money||0)*(DIFFS[o.diff]||DIFFS.normal).money/60000)-(DIFFS[o.diff]||DIFFS.normal).money+tkCash(o.co,DIFFS[o.diff]?o.diff:"normal");return c;
};
/* 先把每一間的牆、門、窗都做好，再擺家具，家具才不會擋到隔壁開過來的門。有一步不行就回傳原因 */
function tkWall(r,ox,oy){
  var x=ox+r.at[0],y=oy+r.at[1],w=r.at[2],h=r.at[3],e=SP.commit(1,SP.plan(1,"wall",BD.box(x,y,x+w,y+h))),i;if(e)return e;
  function edge(q){return {o:q[0],x:ox+q[1],y:oy+q[2]};}
  for(i=0;i<r.door.length;i++){e=SP.commit(1,SP.plan(1,"door",edge(r.door[i])));if(e)return e;}
  if(r.win){e=SP.commit(1,SP.plan(1,"window",r.win.map(edge)));return e;}
  return "";
}
function tkFill(r,ox,oy){
  var x=ox+r.at[0],y=oy+r.at[1],w=r.at[2],h=r.at[3],P,e,k=SP.fl[1].key[SP.fl[1].D.id[y*BD.W+x]];if(!k||SP.reg[k].n!==w*h)return "圍不起來";
  var l=[];r.put.split(" ").forEach(function(s){var a=s.split(":");for(var n=+(a[1]||1);n>0;n--)l.push(a[0]);});
  P=SP.plan(1,"furnish",k,l);if(!P.ok||P.no.length)return P.why||"放不下"+P.no.join();e=SP.commit(1,P);if(e)return e;return buildRoom(k,r.t);
}
function tkBuild(k){
  var S=CFG[k].start.shop,B=SP.fl[1].B,ox=99,oy=99,e="",i,P;
  for(i=0;i<B.land.length;i++)if(B.land[i]){ox=Math.min(ox,i%BD.W);oy=Math.min(oy,Math.floor(i/BD.W));}
  [tkWall,tkFill].some(function(f){return S.rooms.some(function(r){e=f(r,ox,oy);if(e)e=ROOMS[r.t].name+"："+e;return e;});});if(e)return e;
  S.items.some(function(q){P=SP.plan(1,"item",q[0],ox+q[1],oy+q[2],0);e=P.ok?SP.commit(1,P):P.why;if(e)e=BD.ITEMS[q[0]].name+"："+e;return e;});return e;
}
/* 店和開張的花費不算在玩家帳上：先借用一大筆錢，蓋完把錢和帳都還原 */
function tkStart(k){
  var S=CFG[k].start.shop,L=v2L(k),m=G.money,fin=JSON.stringify(G.fin.cur),cap=G.stats.capex?JSON.stringify(G.stats.capex):"",e;
  G.money=1e9;memoClear();e=tkBuild(k)||indOpen(k);if(!e&&S.after)S.after(L);
  L.m=indZero(k);if(L.ac)L.ac={};G.money=m;G.fin.cur=JSON.parse(fin);if(cap)G.stats.capex=JSON.parse(cap);else delete G.stats.capex;
  SP.undo=[];SP.redo=[];G.flags.shop={n:PLOT_KEYS.filter(function(q){return !!G.rooms[q];}).length,i:0,s:"",d:G.day};tkMark(k);assignSeats();memoClear();
  return e;
}
var TKERR="",_spNew=newGame;newGame=function(o){
  TKERR="";_spNew(o);if(!tkOf(o)||!v2L(o.co)||v2L(o.co).open)return G;
  var e;own(function(){var h=HOOK.sfx;HOOK.sfx=function(){};try{e=tkStart(o.co);}finally{HOOK.sfx=h;}});
  if(e){TKERR=o.co+" "+e;var c=Object.assign({},o,{bare:true});c.seed=G.seed;return newGame(c);}      // 萬一擺不下（例如模組改過家具），就改成從空地開始，不要卡住
  return G;
};

/* ---------- 接手教學 ---------- */
function tkT(){var T=typeof G!=="undefined"&&G&&G.flags&&G.flags.shop,k=v2co();return T&&k&&CFG[k].start.shop&&T.i<CFG[k].start.shop.take.length?T:null;}
function tkStep(){var T=tkT();return T?CFG[v2co()].start.shop.take[T.i]:null;}
function tkMark(k){var T=G.flags.shop,s=CFG[k].start.shop.take[T.i];T.d=G.day;T.s=s&&s.now?JSON.stringify(s.now(v2L(k))):"";}
function tkNext(){var T=tkT();if(!T)return;T.i++;tkMark(v2co());}
/* 做到了就往下一步。有 now 的步驟：玩家改過設定就算完成。回傳 true 代表有前進 */
function tkCheck(){
  var s=tkStep(),T=tkT(),L=s&&v2L(v2co());if(!s||!(s.now?JSON.stringify(s.now(L))!==T.s:s.ok&&s.ok(L,T)))return false;tkNext();return true;
}
/* 存檔：教學紀錄壞掉就當作看完了 */
var _spMig=migrate;migrate=function(o){
  o=_spMig(o);var T=o.flags&&o.flags.shop;if(T===undefined)return o;
  if(!isObj(T)){delete o.flags.shop;return o;}T.n=numOr(T.n,0,0);T.i=Math.floor(numOr(T.i,99,0));T.d=numOr(T.d,0,0);T.s=typeof T.s==="string"?T.s:"";return o;
};
