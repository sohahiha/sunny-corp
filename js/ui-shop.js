"use strict";
/* ================= 介面：開局小店（旅宿、餐飲、農場） =================
   規則在 sys-shop.js，步驟的文字在 cfg-*.js 的 start.shop.take。這裡是開局選單、接手教學的小框、總覽的卡片。 */

/* ---------- 開局選單：接手一間店，或從空地自己蓋 ---------- */
function tkPick(){return !!UI.so&&UI.so.tab!=="scen"&&guNew(UI.so.co)&&!!CFG[UI.so.co].start.shop;}
var _shStart=UI.startScreen;UI.startScreen=function(){
  _shStart();UI.so.bare=false;var D=$("coDetail"),B=document.createElement("div"),R=$("diffRow"),Y=$("styleGrid"),y0=Y.onclick,g=$("coGrid"),P=$("startPlus"),r0=R.onclick,g0=g.onclick,p0=P.onclick;
  g.parentNode.querySelectorAll(".shop-pick").forEach(function(x){x.remove();});B.className="shop-pick";D.parentNode.insertBefore(B,D);
  function draw(){
    if(!tkPick()){B.innerHTML="";return;}var k=UI.so.co,I=CFG[k].info,S=CFG[k].start.shop,b=UI.so.bare,on=R.querySelector(".on"),df=on?on.dataset.diff:"normal",dm=DIFFS[df].money,st=Y.querySelector(".spec-card.on");
    function one(v,t,s){return '<button type="button" class="'+(b===v?"on":"")+'" data-bare="'+(v?1:0)+'">'+t+'<small>'+s+'</small></button>';}
    B.innerHTML='<div class="mini strong">怎麼開始</div><div class="diff seg2">'+one(false,"接手一間小店","馬上能營業・推薦")+one(true,"從空地自己蓋","資金比較多，要先蓋房間")+'</div>';
    D.innerHTML="<b>"+I.name+"</b>："+(b?I.d:S.d)+'<br><span class="pro">一開始有：'+(b?I.start:S.start)+'<br>一起工作的人：'+CFG[k].start.team.map(function(r){return ROLES[r].name;}).join("、")+'</span><br>第一個目標：'+I.goal+
      '<br>手上的錢：'+fmtMoney(dm+(startStyle({co:k,style:st?st.dataset.style:"tech",diff:df,bare:b}).money||0)+(k==="inn"&&st&&st.dataset.style==="innkeep"?1000:0))+"（"+DIFFS[df].name+"難度"+(b?"，蓋房間要從這裡付":"，店已經蓋好了")+"）";
  }
  B.onclick=function(e){var b=e.target.closest("[data-bare]");if(!b)return;UI.so.bare=b.dataset.bare==="1";sfx("click");draw();};
  g.onclick=function(e){g0(e);draw();};Y.onclick=function(e){if(y0)y0(e);draw();};R.onclick=function(e){if(r0)r0(e);draw();};P.onclick=function(e){p0(e);draw();};
  var s0=$("btnStart").onclick;$("btnStart").onclick=function(e){UI.shopBare=tkPick()&&UI.so.bare;try{s0.call(this,e);}finally{UI.shopBare=false;}};draw();
};
var _shNew=newGame;newGame=function(o){if(UI.shopBare&&o)o.bare=true;return _shNew(o);};

/* ---------- 接手教學：地圖角落的小框 ---------- */
function tkBtns(s){return (s.go?btn("去看看","shopGo",s.go,"sm"):"")+(s.keep?btn(s.keep,"shopKeep","","ghost sm"):"");}
function tkTip(){
  var T=tkT(),s=tkStep(),el=$("tipBox"),n=CFG[v2co()].start.shop.take.length,h;
  if(UI.shHide||BM.on||anyOverlay()||!SETTINGS.tuto){if(el.classList.contains("shop")){el.style.display="none";el.classList.remove("shop","op");}return;}
  h='<small class="tut-n">接手教學 '+(T.i+1)+" / "+n+'</small><b>'+s.t+'</b><p>'+s.x+'</p><div class="btnrow">'+tkBtns(s)+btn("收起來","shopHide","","ghost sm")+'</div>';
  if(UI.shHtml!==h||!el.classList.contains("shop")){UI.shHtml=h;el.innerHTML=h;}el.classList.add("op","shop");el.style.display="block";
}
/* 往下一步：需要時間走的步驟就把時間打開 */
function tkMove(){
  var s=tkStep();sfx("good");UI.shHtml="";if(s&&s.run&&G.paused){G.paused=false;toast("時間開始走了。按空白鍵可以暫停");}
  if(!s)toast("接手完成！第一個目標："+CFG[v2co()].info.goal);UI.tip();UI.render();UI.hud();
}
var _shTip=UI.tip;UI.tip=function(){
  var el=$("tipBox");
  if(!TUT.c&&G&&G.started&&!G.over&&tkT()&&v2L(v2co()).open){if(tkCheck()){tkMove();return;}tkTip();return;}
  if(el&&el.classList.contains("shop")){el.classList.remove("shop","op");el.style.display="none";UI.shHtml="";UI.tipId=null;}_shTip();
};
ACT.shopGo=function(v){UI.bz=v2co();ACT.sv(v);};
ACT.shopKeep=function(){var s=tkStep();if(!s||!s.keep)return;tkNext();tkMove();};
ACT.shopHide=function(){UI.shHide=1;sfx("click");UI.tip();toast("教學收在「總覽」最上面");};
/* 總覽最上面也有一張，收起小框之後從這裡看 */
var _shHome=PANELS.home;PANELS.home=function(){
  var T=tkT(),s=tkStep(),h=_shHome();if(!s||!v2L(v2co()).open)return h;
  return card("接手教學",CFG[v2co()].start.shop.take.map(function(x,i){return '<div class="proj"><div class="proj-head"><b>'+(i<T.i?"✓ ":(i+1)+". ")+x.t+'</b><span class="price">'+(i<T.i?"完成":i===T.i?"現在":"")+'</span></div>'+(i===T.i?sub(x.x)+'<div class="btnrow">'+tkBtns(x)+'</div>':"")+'</div>';}).join(""),"hot")+h;
};
PX.HEAD.unshift([/^接手教學/,"flag"]);
var _shLoad=UI.afterLoad;UI.afterLoad=function(){UI.shHide=0;UI.shHtml="";_shLoad();};
var _shToast=startToast;startToast=function(){var T=tkT();return T?"歡迎來到「"+G.name+"」！"+CFG[v2co()].start.shop.log:_shToast();};

/* ---------- 玩法說明：第一步改成接手 ---------- */
var _shPlay=GU_FN.play;GU_FN.play=function(k){
  var S=CFG[k]&&CFG[k].start.shop;if(!S||!guNew(k)||(G&&G.started&&!$("startOverlay").classList.contains("show")?!G.flags.shop:UI.so&&UI.so.bare))return _shPlay(k);
  var g=CFG[k].tutorial.guide,I=CFG[k].info,f=g.flow,s=I.start;g.flow=[S.flow].concat(f.slice(1));I.start=S.start;try{return _shPlay(k);}finally{g.flow=f;I.start=s;}
};
