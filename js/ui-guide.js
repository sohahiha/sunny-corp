"use strict";
/* ================= 遊戲內的玩法說明：畫面 =================
   選公司的時候、事業頁、加開事業、主選單「怎麼玩」都打得開。文字在 data-guide.js，
   案子、房間、升級、專精、搭配這些直接從遊戲資料抓。 */
var GU={k:"soft",tab:"play"};
function guInfo(k){return k==="soft"?CO_SOFT:BIZ[k];}
function guLv(k){var L=G&&G.biz&&!G.demo&&k!=="soft"?bizL(k):null;return L?L.lv:0;}
function guTag(n){return n>1?'<span class="tag'+(guLv(GU.k)>=n?" k-c":"")+'">'+n+" 級</span>":"";}
var GU_TAB=[["play","怎麼玩"],["job","案子"],["grow","升級和搭配"],["all","共同的玩法"]];
var GU_FN={
  play:function(k){
    var g=COGUIDE[k],B=guInfo(k);
    return card("一輪怎麼玩",'<div class="steps">'+g.flow.map(function(t,i){return '<div class="step"><span class="n">'+(i+1)+'</span><span>'+t+'</span></div>';}).join("")+'</div>'+sub("一開始有："+B.start+(B.team?"、"+B.team.map(function(r){return ROLES[r].name;}).join("、"):"")+"。<br>第一個目標："+B.goal+"。"))+
      card("可以玩的",g.l.map(function(x){return item(x[0],x[1],guTag(x[2]||1));}).join(""))+card("小提醒",g.tip.map(function(t){return '<p class="advice">'+t+'</p>';}).join(""));
  },
  job:function(k){
    var l=CONTRACT_TYPES.filter(function(t){return k==="soft"?!t.biz&&!t.ind:t.biz===k&&!t.xm;}),h="";
    if(k==="soft")return card("軟體的案子",'<div class="chips">'+l.map(function(t){return '<span class="tag">'+t.name+'</span>';}).join("")+'</div>'+sub("公司越大，會接到越大的案子。其他種類的公司也都能接這些。"));
    [1,2,3,4,5].forEach(function(v){var a=l.filter(function(t){return (t.lv||1)===v;});if(a.length)h+=item("事業 "+v+" 級"+(guLv(k)>=v?"（已開放）":""),a.map(function(t){return t.name+"（"+Object.keys(t.need).map(function(o){return OUT_NAME[o];}).join("、")+"）";}).join("、"));});
    return card(guInfo(k).name+"的案子",h+sub("括號裡是做這件案子要用到的工作。軟體案也都能接。"));
  },
  grow:function(k){
    var B=guInfo(k),h="",rm=ROOM_KEYS.filter(function(r){return ROOMS[r].biz&&ROOMS[r].biz.indexOf(k)>=0;}),S=SAGA[k],C=COMBO.filter(function(c){return c[0]===k||c[1]===k;});
    if(B.lv)h+=card("五個等級",B.lv.map(function(n,i){return item((i+1)+" 級・"+n,i?"經驗 "+fmtNum(BIZ_XP[i]):"開業就是",guLv(k)===i+1?"<b>現在</b>":"");}).join(""))+card("五級時選一種專精",Object.keys(B.spec).map(function(s){return item(B.spec[s][0],B.spec[s][1]);}).join(""));
    if(rm.length)h+=card("專用的房間",rm.map(function(r){return item(ROOMS[r].name,ROOMS[r].desc+"<br>至少 "+RNEED[r].min[0]+" 格",fmtMoney(ROOMS[r].cost),icBox(ROOMS[r].ic,ROOMS[r].tone));}).join(""));
    if(C.length)h+=card("跟誰搭配會加分",C.map(function(c){var o=c[0]===k?c[1]:c[0];return item("＋ "+guInfo(o).name+"・"+c[2],c[3]);}).join(""));
    if(S)h+=card("這一行的故事",sub("「"+S.name+"」，一共 5 幕，有 "+Object.keys(S.ends).length+" 種結局。做這一行的案子，故事就會往下走。"));
    return h;
  },
  all:function(){return card("每一種公司都有",GUIDE_ALL.map(function(x){return item(x[0],x[1]);}).join(""));}
};
function guideBody(){
  var k=GU.k,B=guInfo(k);
  return '<div class="gu-pick" role="group" aria-label="選一種公司">'+CO_KEYS.map(function(q){var x=guInfo(q);return '<button type="button" class="'+(q===k?"on":"")+'" data-act="guCo" data-v="'+q+'" aria-pressed="'+(q===k)+'"><span class="ic" style="background:'+x.tone+'">'+icon(x.ic)+'</span>'+x.name+'</button>';}).join("")+'</div>'+
    '<div class="proj-head gu-head">'+icBox(B.ic,B.tone)+'<b>'+B.name+'</b><span class="tag">'+BIZ_HARD[B.hard]+'</span></div>'+sub(B.d)+
    '<div class="chip-row">'+GU_TAB.map(function(t){return '<button class="'+(GU.tab===t[0]?"on":"")+'" data-act="guTab" data-v="'+t[0]+'">'+t[1]+'</button>';}).join("")+'</div>'+GU_FN[GU.tab](k);
}
ACT.guide=function(k){GU.k=CO_KEYS.indexOf(k)>=0?k:bizKeys().length?UI.bz&&bizL(UI.bz)?UI.bz:G.biz.main||"soft":"soft";GU.tab="play";sfx("click");UI.dlg("玩法說明","每一種公司怎麼玩",guideBody);};
ACT.guCo=function(k){GU.k=k;if(GU.tab==="all")GU.tab="play";sfx("click");UI.dlgR();};
ACT.guTab=function(t){GU.tab=t;sfx("click");UI.dlgR();};

/* ---------- 入口 ---------- */
var _guStart=UI.startScreen;UI.startScreen=function(){
  _guStart();var D=$("coDetail"),b=$("guStart");if(b)return;
  D.insertAdjacentHTML("afterend",'<div class="btnrow" id="guStart"><button type="button" class="btn ghost" data-act="guideCo">看這種公司的詳細玩法</button></div>');
};
ACT.guideCo=function(){ACT.guide(UI.so.co);};
var _guBody=bizBody;bizBody=function(){var h=_guBody();return h+'<div class="btnrow">'+btn("玩法說明","guide",bizKeys().length?UI.bz:"soft","ghost sm")+'</div>';};
var _guMenu=UI.menu;UI.menu=function(v){
  _guMenu(v);if(v!=="help")return;$("menuBody").querySelector(".steps").insertAdjacentHTML("beforebegin",'<div class="btnrow">'+btn("看 "+CO_KEYS.length+" 種公司的詳細玩法","guide","soft","")+'</div>');
};
