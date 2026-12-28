"use strict";
/* ================= 中央大視窗：左側分頁 =================
   左邊點任一分頁，內容改在畫面中央開大視窗（#tabWin），不再塞右邊側欄。
   做法：把既有的 #tabContent 節點搬進中央視窗，PANELS 與子分頁完全不用改，
   13 職業各自的分頁名稱/子分頁都照常。右邊側欄常駐總覽（經營建議、季度任務、
   最近消息、接手教學都在 PANELS.home 裡），檢視卡跟著視窗走：
   視窗開著時檢視卡在視窗上方，關著時在右欄。
   視窗不是 .overlay，所以遊戲照常進行、事件報紙與確認框（z100）永遠在它上面。
   建造模式時 #tabContent 搬回右欄（建造面板要在地圖旁邊），離開建造再搬回來。 */
UI.winOpen=false;
var TW={suppress:false,resetScroll:false,stripSig:""};

function twEl(id){return document.getElementById(id);}
function twTitle(){
  var b=document.querySelector('#toolbar button[data-tab="'+UI.tab+'"]');
  if(b)return b.getAttribute("aria-label")||b.textContent.trim();
  var t=TABS.filter(function(x){return x[0]===UI.tab;})[0];return t?t[1]:"總覽";
}
/* 節點搬家：分頁內容與檢視卡放哪裡 */
function twPlace(){
  var tc=twEl("tabContent"),insp=twEl("inspector"),side=document.querySelector("aside.side"),home=twEl("sideHome");
  if(!tc||!side)return;
  var building=typeof BM!=="undefined"&&BM.on;
  if(building){
    if(tc.parentNode!==side)side.appendChild(tc);
    if(insp&&insp.parentNode!==side)side.insertBefore(insp,home||side.firstChild);
    if(home)home.style.display="none";
  }else{
    var body=twEl("tabWinBody");
    if(body&&tc.parentNode!==body)body.appendChild(tc);
    if(insp){
      if(UI.winOpen&&body){if(insp.parentNode!==body)body.insertBefore(insp,tc);}
      else if(insp.parentNode!==side)side.insertBefore(insp,home||side.firstChild);
    }
    if(home)home.style.display="";
  }
}
function twStrip(){
  var strip=twEl("tabStrip");if(!strip)return;
  var btns=[].slice.call(document.querySelectorAll("#toolbar button[data-tab]"));
  var sig=btns.map(function(b){return b.dataset.tab+":"+(b.getAttribute("aria-label")||"");}).join("|")+"#"+UI.tab;
  if(sig===TW.stripSig)return;TW.stripSig=sig;
  strip.innerHTML=btns.map(function(b){
    var n=b.getAttribute("aria-label")||b.textContent.trim();
    return '<button type="button" class="'+(b.dataset.tab===UI.tab?"on":"")+'" data-act="twTab" data-v="'+b.dataset.tab+'">'+esc(n)+'</button>';
  }).join("");
}
UI.openWin=function(){
  if(TW.suppress||(typeof BM!=="undefined"&&BM.on))return;
  if(!UI.winOpen){UI.winOpen=true;TW.resetScroll=true;}
  var w=twEl("tabWin");if(w)w.classList.add("show");
  twPlace();
};
UI.closeWin=function(){
  UI.winOpen=false;
  var w=twEl("tabWin");if(w)w.classList.remove("show");
  twPlace();
};
ACT.twClose=function(){UI.closeWin();sfx("click");};
ACT.twTab=function(v){UI.view[v]=null;UI.setTab(v);sfx("click");};

/* 右欄常駐總覽 */
function twSide(){
  var home=twEl("sideHome");if(!home)return;
  if(!G||!G.started){home.innerHTML="";return;}
  home.innerHTML=PANELS.home();
  if(typeof indWords==="function")indWords(home);
}

/* ---------- 包裝既有函式 ---------- */
(function(){
  var setTab0=UI.setTab,render0=UI.render,busy0=UI.busy;
  UI.setTab=function(t){
    var changed=t!==UI.tab||!UI.winOpen;
    setTab0(t);                       /* 建造模式下點別的分頁會先離開建造 */
    if(changed)TW.resetScroll=true;
    UI.openWin();                     /* 建造中點「辦公室」不開窗，面板留在右欄 */
    twPlace();
    var ttl=twEl("tabWinTitle");if(ttl)ttl.textContent=twTitle();
    twStrip();
    if(TW.resetScroll){var b=twEl("tabWinBody");if(b)b.scrollTop=0;TW.resetScroll=false;}
  };
  UI.render=function(){
    var body=twEl("tabWinBody"),y=body?body.scrollTop:0;
    var a=document.activeElement,f=a&&a.dataset&&a.dataset.act&&a.closest&&a.closest("#tabWin,#sideHome")?[a.dataset.act,a.dataset.v||""]:null;
    render0();
    twPlace();twSide();
    var ttl=twEl("tabWinTitle");if(ttl)ttl.textContent=twTitle();
    twStrip();
    if(body)body.scrollTop=TW.resetScroll?0:y;
    TW.resetScroll=false;
    if(f&&!document.contains(a)){
      var n=[].filter.call(document.querySelectorAll("#tabWin [data-act],#sideHome [data-act]"),
        function(x){return x.dataset.act===f[0]&&(x.dataset.v||"")===f[1];})[0];
      if(n)n.focus({preventScroll:true});
    }
  };
  if(busy0)UI.busy=function(){
    var a=document.activeElement;
    return busy0()||!!(a&&/INPUT|TEXTAREA|SELECT/.test(a.tagName)&&a.closest&&a.closest("#tabWin"));
  };
  /* 子分頁切換：從右欄常駐卡點進來也要開窗；切子頁捲回頂 */
  var sv0=ACT.sv;
  if(sv0)ACT.sv=function(v){TW.resetScroll=true;sv0(v);UI.openWin();twPlace();};
  /* 去看地圖上的房間：關窗才看得到 */
  var focus0=ACT.focusRoom;
  if(focus0)ACT.focusRoom=function(k){UI.closeWin();focus0(k);};
  /* 拍照模式不要被視窗擋住 */
  var photo0=ACT.photo;
  if(photo0)ACT.photo=function(){UI.closeWin();photo0();};
  /* 建造模式：面板回右欄；離開建造搬回中央視窗（保持關閉） */
  if(typeof BM!=="undefined"){
    var bmOpen0=BM.open,bmClose0=BM.close;
    BM.open=function(tool){UI.closeWin();bmOpen0(tool);twPlace();};
    BM.close=function(){bmClose0();twPlace();twSide();};
  }
  /* 開新局/讀檔後不要自動彈出總覽視窗 */
  var after0=window.afterLoad;
  if(after0)window.afterLoad=function(){
    TW.suppress=true;
    try{after0();}finally{TW.suppress=false;}
    UI.closeWin();twPlace();twSide();
  };
})();

/* ---------- 初始化：搬節點、綁關閉 ---------- */
(function(){
  var side=document.querySelector("aside.side");
  if(side&&!twEl("sideHome")){
    var home=document.createElement("div");home.id="sideHome";
    side.insertBefore(home,twEl("inspector")||side.firstChild);
  }
  twPlace();
  var w=twEl("tabWin");
  if(w)w.addEventListener("click",function(e){if(e.target===w){UI.closeWin();sfx("click");}});
  document.addEventListener("keydown",function(e){
    if(e.key!=="Escape"||!UI.winOpen)return;
    if(anyOverlay())return;                       /* 事件/確認框開著時 Esc 不關下面的視窗 */
    if(typeof BM!=="undefined"&&BM.on)return;     /* 建造模式 Esc 是取消工具 */
    UI.closeWin();
  });
})();
