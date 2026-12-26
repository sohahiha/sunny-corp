"use strict";
/* ================= 員工自動入座：畫面 =================
   沒有座位的提醒旁邊都有「幫大家排座位」，按了先看要放幾張、多少錢，再決定。 */
/* 還在準備開張的公司，先不用提醒沒座位（ui-ind.js 改寫） */
function seatQuiet(){return false;}
/* 旅宿、餐飲、農場要先開軟體事業線，才能做 App（ui-ind.js 改寫） */
function noSoft(){return false;}
function seatBtn(cls){var n=seatQuiet()?0:seatNeed().length;return n?btn("幫 "+n+" 位員工排座位","seatDlg","",cls||"sm"):"";}
function seatDlgBody(){
  var P=seatPlan();if(!P.n)return sub("每一位員工都有座位了。");
  return '<div class="statline">'+stat2("沒座位",P.n+" 位")+stat2("會放桌子",P.put+" 張")+stat2("費用",fmtMoney(P.cost))+'</div>'+
    P.l.map(function(x){var r=G.rooms[x.k];return item(r?ROOMS[r.type].name:"空房間（"+SP.reg[x.k].n+" 格）",(G.floors>1?SP.reg[x.k].f+" 樓・":"")+"多放 "+x.n+" 張辦公桌"+(r?"":"，變成開放辦公區"),fmtMoney(x.cost),icBox(r?ROOMS[r.type].ic:"desk",r?ROOMS[r.type].tone:"#e8d6b9"));}).join("")+
    (P.y.length?item(P.y.length>1?"在空地圍 "+P.y.length+" 間新的辦公室":"在空地圍一間新的辦公室",(G.floors>1?P.y[0].f+" 樓起・":"")+"一共放 "+sum(P.y,function(y){return y.n;})+" 張辦公桌","約 "+fmtMoney(sum(P.y,function(y){return y.cost;})),icBox("land")):"")+
    (P.left>0?'<p class="advice">還有 '+P.left+' 位沒辦法安排。'+P.why+'</p>':"")+sub("桌子會自己避開門口和走道，擺得不喜歡可以到「建造」裡搬，當天也能復原。");
}
ACT.seatDlg=function(){UI.dlg("座位","幫大家排座位",seatDlgBody,function(){var P=seatPlan(),q=P.put?null:seatLand();return q?'<button class="big-btn" data-act="seatLand">買下'+yardName(q.id)+'的地（'+fmtMoney(yardCost(q.id))+'），接著排</button>':P.put?'<button class="big-btn" data-act="seatGo">放好 '+P.put+' 張（'+fmtMoney(P.cost)+'）</button>':"";});};
ACT.seatGo=function(){
  var r=seatGo();if(!r.put&&r.err){toast(r.err);sfx("error");return;}
  toast(r.left?"放好 "+r.put+" 張桌子，還有 "+r.left+" 位沒座位":"大家都有座位了！");sfx("build");if(r.left)UI.dlgR();else ACT.dlgX();
};
ACT.seatLand=function(){var q=seatLand(),e=q?buyYard(q.id):"沒有可以買的地";if(e){toast(e);sfx("error");return;}toast("買下"+yardName(q.id)+"的地了，可以接著排座位");UI.dlgR();};
/* 掛到原本會提醒的地方：總覽、建造頁、員工頁、新手提示 */
var _seWarn=warnCard;warnCard=function(){var h=_seWarn(),b=seatBtn();return b?h.replace(/<\/div>$/,'<div class="btnrow">'+b+'</div></div>'):h;};
var _seHome=PANELS.home;PANELS.home=function(){var h=_seHome(),b=seatBtn();return b?card("有人沒有座位",sub(seatNeed().length+" 位員工站著工作，產出會少很多。")+'<div class="btnrow">'+b+'</div>',"hot")+h:h;};
var _seStaff=PANELS.staff;PANELS.staff=function(){
  var h=_seStaff(),b=UI.staffView==="list"?seatBtn():"";if(!b)return h;var i=h.indexOf("</div>")+6;return h.slice(0,i)+card("座位",sub("有 "+seatNeed().length+" 位員工沒有座位。")+'<div class="btnrow">'+b+'</div>',"hot")+h.slice(i);
};
TIPS.forEach(function(t){if(t[0]==="seat"){t[2]="沒座位的人產出會少很多。按一下就能幫大家放好桌子，也可以自己到「建造」慢慢擺。";t[4]=["幫大家排座位","seatDlg",""];}});
