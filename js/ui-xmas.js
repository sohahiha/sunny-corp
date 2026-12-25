"use strict";
/* ================= 聖誕節：畫面 =================
   地圖左下角的圖示（只有十二月）打開聖誕頁：月曆、市集、派對、禮物、雪球、信件。 */
var XU={tab:"cal",mk:[],th:"ugly",bd:1,pr:[],aw:[],gf:"",foe:""};

/* ---------- 真實日期的裝飾 ---------- */
function xmSeason(){
  if(SETTINGS.xmas==="on")return true;if(SETTINGS.xmas==="off")return false;var d=new Date(),m=d.getMonth()+1,n=d.getDate(),y=d.getFullYear();
  return m===12||m===1&&(n<=6||y===2027);          // 第一年延長到 1 月 31 日
}
function xmDeco(){var on=xmSeason();document.body.classList.toggle("xm-deco",on);var o=$("menuOverlay");if(!on){var s=o.querySelector(".xm-snow");if(s)s.remove();return;}
  if(!o.querySelector(".xm-snow")){var h="";for(var i=0;i<34;i++)h+='<i style="left:'+(i*37%100)+'%;animation-duration:'+(7+i*13%9)+'s;animation-delay:-'+(i*29%16)+'s;--s:'+(3+i%3)+'px"></i>';o.insertAdjacentHTML("afterbegin",'<div class="xm-snow" aria-hidden="true">'+h+'</div>');}}
var _xMenu=UI.menu;UI.menu=function(v){
  _xMenu(v);v=v||"main";xmDeco();var b=$("menuBody");
  if(v==="main"&&xmSeason()){var t=b.querySelector(".title-logo");if(t){var l="";for(var i=0;i<13;i++)l+='<i class="c'+i%4+'"></i>';t.insertAdjacentHTML("beforebegin",'<div class="xm-lights" aria-hidden="true">'+l+'</div>');t.insertAdjacentHTML("beforeend",'<p class="xm-tag">聖誕超級大更新</p>');}}
  if(v==="settings")b.insertAdjacentHTML("beforeend",'<div class="mini strong">聖誕裝飾</div><div class="diff seg4">'+[["date","跟著日期"],["on","一直開著"],["off","關掉"]].map(function(x){return '<button type="button" class="'+(SETTINGS.xmas===x[0]?"on":"")+'" data-act="xmSet" data-v="'+x[0]+'">'+x[1]+'</button>';}).join("")+'</div>'+sub(SETTINGS.xmas==="off"?"標題沒有裝飾，遊戲裡的十二月也不會有聖誕活動。限定案子還是會出現。":"標題的裝飾跟著真實日期。遊戲裡的十二月，每一年都有聖誕活動。"));
};
ACT.xmSet=function(v){SETTINGS.xmas=v;saveSettings();xmFlag();PX.cache={};VSDIRTY();UI.menu("settings");};
function xmFlag(){if(G&&G.xm&&!G.demo)G.xm.off=SETTINGS.xmas==="off"?1:0;}
var _xLoad=afterLoad;afterLoad=function(){_xLoad();xmFlag();xmIcon();};
/* 裝飾期間開新局，多一份小禮物（只在畫面層送，測試和分享碼不受影響） */
var _xNewUI=newGame;newGame=function(o){var r=_xNewUI(o);if(G&&!G.demo&&G.xm&&xmSeason()&&!(o&&o.season)){G.xm.free.x_tree2=1;}return r;};

/* ---------- 地圖左下角的圖示 ---------- */
function xmTodo(){
  var X=G.xm;return {cal:!!X.ask||XCAL.some(function(C,d){return d&&xmCan(d)&&(d!==24||X.op.indexOf(5)>=0);}),mk:mkOk()&&!X.mk&&G.dom<=20,pt:!X.pt&&G.dom<=23&&G.staff.length>0,gf:!!X.gf&&!X.gf.done,sn:!snOk()&&!(X.sn&&X.sn.end)};
}
function xmIcon(){
  var b=$("xmBtn");if(!b)return;var on=xmOn()&&!G.xm.off&&G.started&&!G.over&&!(typeof BM!=="undefined"&&BM.on)&&!UI.campus;b.style.display=on?"":"none";if(!on)return;
  if(!b.firstChild)b.innerHTML='<span class="pic"></span><i class="kt-dot"></i>';var p=b.querySelector(".pic");if(!p.firstChild){var s=PX.xDoorTree(0),c=document.createElement("canvas");c.width=s.width;c.height=s.height;c.getContext("2d").drawImage(s,0,0);p.appendChild(c);}
  var t=xmTodo(),n=Object.keys(t).some(function(k){return t[k];});b.querySelector(".kt-dot").style.display=n?"":"none";b.setAttribute("aria-label","聖誕節"+(n?"，有事可以做":""));
}
var _xRender=UI.render;UI.render=function(){_xRender.apply(UI,arguments);xmIcon();};
ACT.xmBtn=function(){XU.tab=xmTodo().cal?"cal":XU.tab;xmPage();};
xmPage=function(tab){
  if(tab)XU.tab=tab;if(!xmOn())return;UI.dlg("第 "+G.year+" 年・12 月 "+G.dom+" 日","聖誕節",function(){
    var t=xmTodo(),l=[["cal","月曆",t.cal],["mk","市集",t.mk],["pt","派對",t.pt],["gf","禮物",t.gf],["sn","雪球",t.sn],["np","信件"]];return kitTabs("xmTab",l,XU.tab)+XPAGE[XU.tab]();
  },null,true);
};
ACT.xmTab=function(v){XU.tab=v;UI.dlgR();$("productBody").scrollTop=0;};
function xmGo(e,snd,ok){if(e){toast(e);sfx("error");return;}sfx(snd||"good");if(ok)toast(ok);UI.render();if(UI.dlgR)UI.dlgR();}
/* 做完以後如果有要說的話，先關掉聖誕頁讓它跳出來 */
function xmSay(){if(G.queue.length&&G.queue[0].ev&&G.queue[0].ev.kit){ACT.dlgX();}}

var XPAGE={
  cal:function(){
    var X=G.xm,h="",S=X.show,ch=xmChoices();
    if(S){var C=XCAL[S.d];h+='<div class="xm-open"><div class="sg-top">'+icBox(C.ic,"#fdeedd")+'<span class="sg-who"><b>'+C.n+'</b><small>12 月 '+S.d+' 日</small></span></div><p class="sg-text">'+esc(S.x)+'</p>'+(S.n?'<p class="advice good">'+esc(S.n)+'</p>':"")+(ch.length?ch.map(function(c,i){return '<button class="choice" data-act="xmPick" data-v="'+i+'">'+esc(c[0])+(c[1]?'<small>'+esc(c[1])+'</small>':"")+'</button>';}).join(""):"")+(S.r?'<p class="advice">'+esc(S.r)+'</p>':"")+'</div>';}
    var l=[];for(var d=1;d<=24;d++){var o=X.op.indexOf(d)>=0,c=xmCan(d),lk=d===24&&c&&X.op.indexOf(5)<0;l.push([d,o?icBox(XCAL[d].ic,"#fdeedd"):'<span class="xm-num">'+d+'</span>',o?XCAL[d].n:lk?"還少一隻":c?"打開":"",'',o?"open":c&&!lk?"can":"lock"]);}
    return h+kitGrid("xmOpen",l,"xm-cal")+sub("打開了 "+X.op.length+" 格。沒開的，28 日以前都可以補開。");
  },
  mk:function(){
    var X=G.xm,M=X.mk,u=festU();if(!mkOk())return sub("公司到「中型企業」以後，十二月可以在門口擺攤。");
    if(!M){
      var c=mkCost(XU.mk),h=sub("8 種攤位選 3 種，從明天一直擺到月底。跟你的事業同一行，收入 +30%。"+(X.best?"去年最受歡迎的是「"+XSTALL[X.best].n+"」，再擺一次會有老客人。":""));
      h+=kitGrid("xmStall",XSTALL_KEYS.map(function(k){var S=XSTALL[k];return [k,'<canvas data-stall="'+k+'" width="74" height="70"></canvas>',S.n,S.t+"<br>"+fmtMoney(S.set*u)+(mkPair(k)?"・同行 +30%":"")+(X.best===k?"・老客人":""),XU.mk.indexOf(k)>=0?"on":""];}),"xm-stalls");
      return h+'<div class="btnrow">'+btn("擺攤（"+XU.mk.length+"/3）"+(c?"　"+fmtMoney(c):""),"xmMk","","",XU.mk.length!==3)+btn("幫我挑","xmMkA","","ghost")+'</div>';
    }
    return '<p class="advice">'+esc(M.say)+'</p><div class="statline">'+stat2("來了",fmtNum(M.vis)+" 人")+stat2("收入",fmtMoney(M.inc))+stat2("擺攤花了",fmtMoney(M.cost))+'</div>'+Object.keys(M.st).map(function(k){
      var S=XSTALL[k],s=M.st[k],lk=M.end||s.w===mkWeek();return '<div class="xm-st"><canvas data-stall="'+k+'" width="74" height="70"></canvas><div><b>'+S.n+'</b><small>'+S.t+'・賺了 '+fmtMoney(s.inc)+'・'+fmtNum(s.vis)+' 人</small><div class="xm-set">'+
        XPRICE.map(function(p,i){return btn(p[0],"xmSetP",k+":"+i,s.p===i?"sm":"ghost sm",lk);}).join("")+'<span></span>'+XCREW.map(function(p,i){return btn(p[0],"xmSetC",k+":"+i,s.c===i?"sm":"ghost sm",lk);}).join("")+'</div></div></div>';}).join("")+sub(M.end?"今年的市集結束了。":"每個攤位一週可以調整一次。下雪天人多，下雨天人少。");
  },
  pt:function(){
    var P=G.xm.pt;if(P){var T=XTHEMES[P.th];return '<p class="sg-text">'+T.x+'</p><div class="statline">'+stat2("主題",T.n)+stat2("預算",XBUD[P.bd][0])+stat2(P.done?"氣氛":"日期",P.done?P.score:"12 月 "+P.day+" 日")+'</div>'+P.pr.map(function(k,i){return item("第 "+(i+1)+" 個節目",XPROGS[k].n);}).join("")+sub(P.done?"今年的派對結束了。":"都準備好了，當天會自動開始。");}
    if(G.dom>23)return sub("今年來不及辦了。");if(!XU.aw.length||!XU.aw.every(findStaff))XU.aw=ptAward();
    var h='<div class="mini strong">主題</div>'+kitGrid("xmTh",Object.keys(XTHEMES).map(function(k){return [k,"",XTHEMES[k].n,"",XU.th===k?"on":""];}),"xm-3")+sub(XTHEMES[XU.th].x);
    h+='<div class="mini strong">預算</div>'+kitGrid("xmBd",XBUD.map(function(b,i){return [i,"",b[0],fmtMoney(b[1]*festU()),XU.bd===i?"on":""];}),"xm-3");
    h+='<div class="mini strong">節目（照順序選 3 個）</div>'+kitGrid("xmPr",Object.keys(XPROGS).map(function(k){var i=XU.pr.indexOf(k);return [k,"",(i>=0?(i+1)+". ":"")+XPROGS[k].n,XPROGS[k].at.length>2?"什麼時候都可以":["適合開場","適合中間","適合最後"][XPROGS[k].at[0]],i>=0?"on":""];}),"xm-3");
    if(XU.pr.indexOf("award")>=0)h+='<div class="mini strong">獎要給誰</div>'+[0,1,2].map(function(i){return XU.aw[i]===undefined?"":'<div class="item"><span class="who"><b>'+["最佳表現獎","最想謝謝你獎","每天都在獎"][i]+'</b></span><select class="psel" data-xaw="'+i+'" aria-label="得獎人">'+G.staff.map(function(s){return '<option value="'+s.id+'"'+(XU.aw[i]===s.id?" selected":"")+'>'+s.name+"・"+ROLES[s.role].name+'</option>';}).join("")+'</select></div>';}).join("");
    return h+'<div class="btnrow">'+btn("就這樣辦　"+fmtMoney(ptCost(XU.bd)),"xmPt","","",XU.pr.length!==3)+'</div>'+sub("派對在 12 月 "+Math.max(17,G.dom)+" 日舉辦。");
  },
  gf:function(){
    var F=G.xm.gf,h="",R=G.xm.room;
    if(!F)h+=sub("12 月 10 日抽籤，每個人會抽到一位同事。");
    else{var s=findStaff(F.to);
      if(!s&&!F.done)h+=sub("你抽到的人離開公司了。")+btn("再抽一次","xmGfR","","sm");
      else if(F.done)h+='<p class="sg-text">'+esc(F.say||"今年的禮物已經送出去了。")+'</p>'+(F.back?sub("他送你的是「"+F.back+"」。"):"");
      else h+='<div class="sg-top">'+(avatar(s))+'<span class="sg-who"><b>你抽到了 '+s.name+'</b><small>'+ROLES[s.role].name+'</small></span></div><p class="sg-text">'+gfClue(s)+'</p>'+kitGrid("xmGf",XGIFT.map(function(g){return [g.id,'<canvas data-gift="'+g.id+'" width="9" height="10"></canvas>',g.n,"",XU.gf===g.id?"on":""];}),"xm-gifts")+'<div class="btnrow">'+btn("送出去","xmGfGo","","",!XU.gf)+'</div>';}
    return h+(R.length?'<div class="mini strong">老闆辦公室的架子</div>'+R.slice().reverse().map(function(g){var q=XGIFT.filter(function(x){return x.id===g.g;})[0];return '<div class="item"><span class="xm-gic"><canvas data-gift="'+g.g+'" width="9" height="10"></canvas></span><span class="who"><b>'+q.n+'</b><small>第 '+g.y+" 年，"+g.n+'送的</small></span></div>';}).join(""):"");
  },
  sn:function(){
    var S=G.xm.sn,e=snOk();if(e&&!S)return sub(e==="先打開 20 日那一格"?"12 月 20 日的月曆裡，有一顆雪球。":e);
    if(!S){var l=G.rivals.slice().sort(function(a,b){return Math.abs(a.val-valuation())-Math.abs(b.val-valuation());}).slice(0,8);if(!l.length)return sub("附近沒有對手公司。");return sub("3 個回合，不花錢，也不影響市占。不管輸贏，兩邊的關係都會變好。找誰一起玩？")+l.map(function(r){return item(esc(r.name),"關係 "+Math.round(relOf(r)),btn("後門見","xmSn",esc(r.name),"sm"));}).join("");}
    var st=snStar(),h='<div class="statline">'+stat2("我們",S.me)+stat2(esc(S.n),S.op)+stat2("回合",Math.min(3,S.r+(S.end?0:1))+"／3")+'</div>'+S.log.map(function(g,i){return '<p class="advice'+(g.w>0?" good":g.w<0?" bad":"")+'"><b>第 '+(i+1)+' 回合</b>　你們'+XSNOW[g.m].n+'，他們'+XSNOW[g.o].n+'。'+esc(g.x)+'</p>';}).join("");
    if(S.end)return h+'<p class="sg-text">'+(S.w>0?"贏了。對面的人說，明年會先練習。":S.w<0?"輸了。說好的，熱可可你們請。":"平手。兩邊都說是自己贏。")+'</p>';
    return h+kitGrid("xmMv",XSNOW_KEYS.map(function(k){return [k,"",XSNOW[k].n,XSNOW[k].d,""];}),"xm-2")+(st?sub("今天的王牌是 "+st.name+"。"):"");
  },
  np:function(){
    var N=G.xm.np,h="";for(var i=0;i<N.st;i++)h+=item("第 "+(i+1)+" 封　"+XNP[i].t,XNP[i].ok);
    if(N.st<XNP.length)h+=item(N.c>=0?"第 "+(N.st+1)+" 封　等他們回信":"第 "+(N.st+1)+" 封",N.c>=0?"大約 "+Math.max(1,N.due-G.day)+" 天":N.y===G.year?"明年再寄來":G.dom<8?"12 月 8 日左右會到":"明年會再寄來");else h+=sub("五封信都寫完了。平安夜的晚上，聽聽看屋頂。");
    var E=Object.keys(G.xm.eve).filter(function(k){return XEVE[k];});return '<div class="mini strong">N.P. 物流</div>'+h+(E.length?'<div class="mini strong">平安夜回來的人</div>'+E.map(function(k){var L=sagaOf(k);return item(XEVE[k].t,"第 "+G.xm.eve[k]+" 年，"+SAGA[k].who);}).join(""):"")+sub("把一條行業故事走完，那個人會在平安夜回來。");
  }
};
/* 小圖：攤位和禮物 */
function xmArt(){document.querySelectorAll("canvas[data-stall],canvas[data-gift]").forEach(function(c){if(c.dataset.ok)return;c.dataset.ok=1;var g=c.getContext("2d");g.imageSmoothingEnabled=false;
  if(c.dataset.stall)g.drawImage(PX.xStall(c.dataset.stall),0,0);else g.drawImage(PX.sprite("xm_gi_"+c.dataset.gift,9,10,function(p){PX.xGift(p,c.dataset.gift,1,1);}),0,0);});}
var _xDlg=UI.dlg;UI.dlg=function(){_xDlg.apply(UI,arguments);var f=UI.dlgR;UI.dlgR=function(){f();xmArt();};xmArt();};
ACT.xmOpen=function(v){var e=xmOpen(v);xmGo(e,"xm_gift");if(!e)$("productBody").scrollTop=0;};
ACT.xmPick=function(v){xmPick(v);xmGo("","good");};
ACT.xmStall=function(k){var i=XU.mk.indexOf(k);if(i>=0)XU.mk.splice(i,1);else if(XU.mk.length<3)XU.mk.push(k);else{toast("只能選 3 個，先取消一個");return;}UI.dlgR();};
ACT.xmMkA=function(){XU.mk=mkAuto();UI.dlgR();};ACT.xmMk=function(){var e=mkOpen(XU.mk);if(!e)XU.mk=[];xmGo(e,"xm_market","攤位擺好了，明天早上開始");};
ACT.xmSetP=function(v){v=v.split(":");xmGo(mkSet(v[0],"p",v[1]),"click");};ACT.xmSetC=function(v){v=v.split(":");xmGo(mkSet(v[0],"c",v[1]),"click");};
ACT.xmTh=function(v){XU.th=v;UI.dlgR();};ACT.xmBd=function(v){XU.bd=+v;UI.dlgR();};
ACT.xmPr=function(k){var i=XU.pr.indexOf(k);if(i>=0)XU.pr.splice(i,1);else if(XU.pr.length<3)XU.pr.push(k);else{toast("只能排 3 個，先取消一個");return;}UI.dlgR();};
ACT.xmPt=function(){xmGo(ptPlan({th:XU.th,bd:XU.bd,pr:XU.pr,aw:XU.aw}),"xm_bell","派對排好了");};
ACT.xmGf=function(v){XU.gf=v;UI.dlgR();};ACT.xmGfR=function(){G.xm.gf=null;gfDraw();xmGo("","click");};ACT.xmGfGo=function(){var e=gfGive(XU.gf);XU.gf="";if(e){xmGo(e);return;}UI.render();xmSay();};
ACT.xmSn=function(n){xmGo(snStart(n),"click");};ACT.xmMv=function(m){xmGo(snMove(m),"xm_ball");};
document.addEventListener("change",function(e){var i=e.target.dataset&&e.target.dataset.xaw;if(i!==undefined)XU.aw[+i]=+e.target.value;});

/* 家具價錢：免費、半價 */
var _xPrice=furnPrice;furnPrice=function(id){var X=G.xm;return X&&X.free[id]>0?"免費 "+X.free[id]+" 件":X&&X.half?"半價 "+fmtMoney(Math.round(BD.ITEMS[id].cost/2)):_xPrice(id);};
TIPS.push(["xmas","聖誕月曆","每天可以打開一格，沒開的月底前都能補。聖誕樹圖示在地圖左下角，亮紅點代表有事可以做。",function(){return xmOn()&&!G.xm.off;}]);
(function(){var f=UI.afterLoad;UI.afterLoad=function(){f.apply(UI,arguments);XU={tab:"cal",mk:[],th:"ugly",bd:1,pr:[],aw:[],gf:"",foe:""};};})();
xmDeco();
