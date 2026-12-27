"use strict";
/* ================= 介面：旅宿的用語 =================
   字照 data-inn2.js 換，規則在 sys-inn5.js。只有旅宿開局、沒開軟體事業線的公司會換（ihOn）。
   作法：看著整個畫面，有字出現就換掉。主選單的存檔、設定、開新局的畫面不換，因為那裡會有別種公司。
   換到別家公司的時候，換過的字會變回來。 */
Object.assign(PX.ART,{
  ihbook:"n 2 2 12 12,w 3 3 10 10,r 2 2 12 3,H 4 1 1 3,H 11 1 1 3,k 4 6 2 1,k 7 6 2 1,k 10 6 2 1,k 4 8 2 1,o 7 8 5 1,k 4 10 2 1,k 7 10 2 1",
  ihinn:"r 3 1 10 1,r 2 2 12 1,r 1 3 14 2,w 2 5 12 9,b 3 6 3 2,b 10 6 3 2,y 3 10 3 2,b 10 10 3 2,n 7 9 2 5,y 7 6 2 2,k 1 14 14 1",
  ihnet:"r 6 1 4 1,w 6 2 4 3,b 7 3 2 1,k 7 5 2 2,k 2 7 12 1,k 2 8 1 1,k 13 8 1 1,k 7 8 2 1,r 0 9 5 1,w 0 10 5 4,b 1 11 1 1,b 3 11 1 1,r 6 9 4 1,w 6 10 4 4,b 7 11 2 1,r 11 9 5 1,w 11 10 5 4,b 12 11 1 1,b 14 11 1 1"
});
Object.assign(TABX.inn,{proj:{n:"訂單",ic:"ihbook"},office:{n:"館舍",ic:"ihinn"},war:{n:"競爭",ic:"swords"},world:{n:"跨國分館",ic:"globe"},corp:{n:"連鎖品牌",ic:"ihnet"},story:{n:"旅宿故事",ic:"book"}});

/* ================= 換字 ================= */
var IW={on:false,key:"",ob:null,was:new WeakMap(),AT:["aria-label","title","placeholder"],SKIP:/^(SCRIPT|STYLE|TEXTAREA|INPUT)$/};
/* 這一塊要不要換 */
IW.skip=function(el){for(;el&&el.nodeType===1;el=el.parentNode){if(IW.SKIP.test(el.tagName)||el.id==="startOverlay"||el.id==="menuOverlay"&&UI.ihMenu!=="help"||el.hasAttribute("data-raw"))return true;}return false;};
IW.text=function(n){var a=n.nodeValue,b=ihT(a);if(b===a){var t=a.trim();if(t===a||t.length<2)return;b=ihT(t);if(b===t)return;b=a.replace(t,function(){return b;});}var w=IW.was.get(n);IW.was.set(n,{o:w&&w.t===a?w.o:a,t:b});n.nodeValue=b;};
IW.attr=function(el){IW.AT.forEach(function(k){if(!el.hasAttribute(k))return;var a=el.getAttribute(k),b=ihT(a);if(b===a)return;var w=IW.was.get(el)||{};w[k]={o:a,t:b};IW.was.set(el,w);el.setAttribute(k,b);});};
IW.walk=function(r,f,g){
  if(r.nodeType===3){f(r);return;}if(r.nodeType!==1)return;g(r);var w=document.createTreeWalker(r,5),n;while((n=w.nextNode()))if(n.nodeType===3)f(n);else g(n);
};
IW.put=function(r){
  if(IW.skip(r.nodeType===3?r.parentNode:r))return;var own=r.nodeType===1&&r.querySelector("#startOverlay,#menuOverlay,[data-raw],script,style,textarea,input");
  IW.walk(r,own?function(n){if(!IW.skip(n.parentNode))IW.text(n);}:IW.text,own?function(e){if(!IW.skip(e)||e.tagName==="INPUT")IW.attr(e);}:IW.attr);
};
/* 變回原本的字 */
IW.back=function(){IW.walk(document.body,function(n){var w=IW.was.get(n);if(w&&w.t===n.nodeValue)n.nodeValue=w.o;},function(e){var w=IW.was.get(e);if(w)IW.AT.forEach(function(k){if(w[k]&&e.getAttribute(k)===w[k].t)e.setAttribute(k,w[k].o);});});IW.was=new WeakMap();};
IW.watch=function(l){if(!IW.on)return;l.forEach(function(m){if(m.type==="childList")m.addedNodes.forEach(IW.put);else if(m.type==="characterData"){if(m.target.parentNode&&!IW.skip(m.target.parentNode))IW.text(m.target);}else if(!IW.skip(m.target))IW.attr(m.target);});};
IW.sync=function(){
  var k=wdWord(),on=!!k;if(k===IW.key)return;if(IW.on){IW.ob.disconnect();IW.back();}IW.key=k;IW.on=on;
  if(!on)return;
  if(!IW.ob)IW.ob=new MutationObserver(IW.watch);IW.put(document.body);IW.ob.observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:IW.AT});
};
var _i6Render=UI.render;UI.render=function(){IW.sync();_i6Render();};
/* 「怎麼玩」會換字，存檔和設定不換 */
var _i6Menu=UI.menu;UI.menu=function(v){UI.ihMenu=v||"main";_i6Menu(v);};
/* 畫在地圖和海報上的字、下載的文字檔 */
["fillText","measureText"].forEach(function(k){var f=CanvasRenderingContext2D.prototype[k];CanvasRenderingContext2D.prototype[k]=function(s){if(IW.on)arguments[0]=ihT(s);return f.apply(this,arguments);};});
var _i6Down=download;download=function(n,t,y){_i6Down(ihT(n),IW.on&&typeof t==="string"&&!/json/.test(y||"")&&!/\.json$/.test(n)?t.split("\n").map(ihT).join("\n"):t,y);};

/* 玩法說明翻到別種公司那一頁，用那一種公司原本的字 */
var _i6Guide=guideBody;guideBody=function(){var h=_i6Guide();return wdKey()&&GU.k!==wdKey()?'<div data-raw style="display:contents">'+h+"</div>":h;};
/* 搜尋：頁面用旅宿的名稱，也找得到服務創新和服務方案 */
var _i6Find=searchHTML;searchHTML=function(q){
  if(!q||!wdKey())return _i6Find(q);var K=wdKey(),L=v2L(K),o=[],w=q.toLowerCase();function m(s){return String(s).toLowerCase().indexOf(w)>=0;}
  function add(t,s,v){if(o.length<30)o.push('<button class="choice" data-act="goTo" data-v="'+esc(v)+'">'+esc(t)+'<small>'+esc(s)+'</small></button>');}
  (K==="inn"?IHPAGE:FFPAGE[K].concat(FFPAGE_ALL)).forEach(function(x){if(m(x[0]))add(x[0].split(" ").join("、"),"分頁","v|"+x[1]);});
  G.staff.forEach(function(s){if(m(s.name)||m(ROLES[s.role].name))add(s.name,ROLES[s.role].name+"・能力 "+s.skill,"s|"+s.id);});G.clients.forEach(function(c){if(m(c.name))add(c.name,"常客","v|proj:client");});
  if(K!=="inn"){var D=FF[K];Object.keys(D.tree).forEach(function(k){if(m(D.tree[k].n))add(D.tree[k].n,D.lab+"・"+D.tree[k].d,"v|lab:tree");});Object.keys(D.mv).forEach(function(k){if(m(D.mv[k].n))add(D.mv[k].n,"競爭手段","v|war:loc");});L.ff.nb.forEach(function(b){if(m(b.n))add(b.n,D.same,"v|market:near");});if(K==="food")Object.keys(DISH).forEach(function(k){if(m(DISH[k][0]))add(DISH[k][0],"菜單","v|prod:menu");});else{Object.keys(D.gd).forEach(function(k){if(m(D.gd[k].n))add(D.gd[k].n,"加工品","v|prod:gd");});CROP_KEYS.forEach(function(k){if(m(CROP[k].n))add(CROP[k].n,"作物","v|market:wind");});Object.keys(D.ac).forEach(function(k){if(m(D.ac[k].n))add(D.ac[k].n,"通路客戶","v|market:chan");});}}
  else{Object.keys(IHSV).forEach(function(k){if(m(IHSV[k].n))add(IHSV[k].n,"服務方案","v|prod:svc");});IHIN_KEYS.forEach(function(k){if(m(IHIN[k].n))add(IHIN[k].n,"服務創新・"+IHIN[k].d,"v|lab:tree");});}
  PLOT_KEYS.forEach(function(k){var r=G.rooms[k];if(r&&m(ROOMS[r.type].name))add(ROOMS[r.type].name,"房間・"+floorOf(k)+" 樓","k|"+k);});
  COUNTRY_KEYS.forEach(function(k){if(m(COUNTRIES[k].name))add(COUNTRIES[k].name,"國家","c|"+k);});CITY_KEYS.forEach(function(k){if(m(CITIES[k].name))add(CITIES[k].name,"城市・"+COUNTRIES[CITIES[k].c].name,"c|"+CITIES[k].c);});G.rivals.forEach(function(r){if(m(ihT(r.name)))add(r.name,"對手","v|market:rival");});
  return o.length?o.join(""):sub("找不到「"+esc(q)+"」。");
};

/* ================= 頂列 ================= */
/* 頂列的數字：旅宿是累計住客，餐飲是累計客人，農場是累計收成 */
function wdTotal(){return wdKey()==="inn"?ihGuests():ffTotal();}
var _i6Hud=UI.hud;UI.hud=function(){_i6Hud();if(!G)return;IW.sync();if(wdKey())$("usersN").textContent=fmtNum(wdTotal());};

/* ================= 分頁裡用不到的東西不列出來 ================= */
/* 暫時換掉一份名單，畫完換回來 */
function ihWith(o,f){var k=Object.keys(o),a=k.map(function(x){return window[x];});k.forEach(function(x){window[x]=o[x];});try{return f();}finally{k.forEach(function(x,i){window[x]=a[i];});}}
var _i6Goal=PANELS.goal;PANELS.goal=function(){
  var K=wdKey();if(!K)return _i6Goal();var L=v2L(K),h=ihWith({ACH:ihAchList(),ENDINGS:ihEndList()},_i6Goal),r=function(a,b){return "<tr><td>"+a+"</td><td>"+b+"</td></tr>";};
  return h.replace(/<tr><td>推出產品<\/td>.*?<tr><td>最高月收入/,function(){if(K!=="inn")return (K==="food"?r("賣出的餐點","累計 "+fmtNum(ffTotal())+" 份")+r("客滿的晚上",fmtNum(G.stats.ffFull||0)+" 晚"):r("收成","累計 "+fmtNum(ffTotal())+" 公斤")+r("種過的作物",Object.keys(G.stats.ffCrop||{}).length+" 種"))+r("最高評價",Math.round(G.stats.ffBest||L.rv)+" 分")+r("推出過的"+(K==="food"?"招牌菜":"加工品"),(G.stats.ffGd||0)+" 種")+"<tr><td>最高月收入";return r("賣出的房間","累計 "+fmtNum(G.stats.nights||0)+" 晚")+r("住過的客人",fmtNum(ihGuests())+" 位")+r("最高評價",Math.round(G.stats.ihBest||L.rv)+" 分")+r("客滿的夜晚",fmtNum(G.stats.ihFull||0)+" 晚")+"<tr><td>最高月收入";});
};
/* 佈局：只列旅宿蓋得到的房間 */
var _i6Lay=layPanel;layPanel=function(){
  if(!wdPure())return _i6Lay();var ok=function(t){return roomBiz(t)&&(!ROOMS[t].ind||ROOMS[t].ind===v2co());},O={},K=[];
  LAY_GRP_KEYS.forEach(function(g){var q=LAY_GRP[g],l=q.rooms.filter(ok);if(l.length)K.push(g);});
  /* 餐飲和農場：搭配和樓層特色裡，蓋不了的房間也不寫 */
  var X=LAYS,GR=LAY_GRP,l2;if(ffK()){X={};GR={};LAYS_KEYS.forEach(function(k){var x=LAYS[k];X[k]=Object.assign({},x,{a:x.a===LAY_OFFICE?x.a:x.a.filter(ok),b:x.b.filter(ok)});});LAY_GRP_KEYS.forEach(function(g){l2=LAY_GRP[g].rooms.filter(ok);GR[g]=Object.assign({},LAY_GRP[g],{rooms:l2});});K=K.filter(function(g){return GR[g].rooms.length>=2;});}
  return ihWith({LAYS:X,LAY_GRP:GR,LAYS_KEYS:LAYS_KEYS.filter(function(k){var x=LAYS[k];return (x.a===LAY_OFFICE||x.a.some(ok))&&x.b.some(ok);}),LAY_GRP_KEYS:K,LAY_LOUD:LAY_LOUD.filter(ok),LAY_QUIET:LAY_QUIET.filter(ok)},_i6Lay).replace(/需要安靜：<\/p>/,"需要安靜："+CFG[v2co()].info.name+"沒有特別怕吵的房間</p>");
};
/* 裝飾目錄：跟建造的家具清單用同一個標準 */
var _i6Deco=decoView;decoView=function(){var h=_i6Deco();return ihPure()?h.replace(/<button[^>]*data-act="placeDeco" data-v="(\w+)".*?<\/button>/g,function(m,id){return DECO[id]&&!ihFurnOk(DECO[id].it)?"":m;}):h;};
/* 庭院：只列旅宿蓋得了的大樓，和用得到的搭配 */
function ihCampWith(f){
  if(!wdPure())return f();var K=ihCbKeys(),C={},ok=function(t){return t==="hq"||K.indexOf(t)>=0;};
  CL_KEYS.forEach(function(id){var a=CL[id].a.filter(ok),b=CL[id].b.filter(ok);if(a.length&&b.length)C[id]={name:CL[id].name,a:a,b:b};});
  return ihWith({CB_KEYS:K,CL:C,CL_KEYS:Object.keys(C),CG_KEYS:CG_KEYS.filter(function(g){return sum(K,function(t){return CB[t].grp===g?CB[t].max:0;})>=CG_NEED[0];})},f);
}
var _i6Camp=campPanel;campPanel=function(){return ihCampWith(_i6Camp);};
var _i6Lot=lotCard;lotCard=function(k){return ihCampWith(function(){return _i6Lot(k);});};
/* 海報 */
var _i6PosterC=ACT.posterC;ACT.posterC=function(){if(!wdKey())return _i6PosterC();ihWith({totalUsers:wdTotal},_i6PosterC);};
/* 開張以後的歡迎詞 */
var _i6Toast=startToast;startToast=function(){return ihOn()?"歡迎來到 "+G.name+"！照著提示把接待大廳和第一間客房蓋起來":_i6Toast();};

/* ================= 創立公司：選旅宿，創辦人預設是民宿主人 ================= */
var _i6Start=UI.startScreen;UI.startScreen=function(){
  _i6Start();var g=$("coGrid"),S=$("styleGrid"),D=$("styleDetail"),c0=g.onclick,s0=S.onclick,mine=false,last="";
  function pick_(k){var b=S.querySelector('[data-style="'+k+'"]');if(b)s0({target:b});}
  function now(){var b=S.querySelector(".spec-card.on");return b?b.dataset.style:"tech";}
  /* 選旅宿的時候，創辦人卡片也用旅宿的說法；換別的行業就變回來 */
  var T=[],w=document.createTreeWalker(S,4),x;while((x=w.nextNode()))if(x.nodeValue.trim())T.push([x,x.nodeValue]);
  function paint(){
    var inn=UI.so.co==="inn"&&guNew("inn"),k=now(),s=START_STYLES[k],m=k==="innkeep",t=START_STYLES.innkeep.tag;T.forEach(function(q){q[0].nodeValue=!inn?q[1]:q[1].trim()===t?IHSTYLE.tag:ihSay(q[1]);});if(!inn)return;
    D.innerHTML="<b>"+ihSay(s.name)+"</b>："+ihSay(s.d)+"開局團隊："+CFG.inn.start.team.map(function(r){return ROLES[r].name;}).join("、")+'<br><span class="pro">優點：'+(m?IHSTYLE.pro:ihSay(s.pro))+'</span><br><span class="con">缺點：'+(m?IHSTYLE.con:ihSay(s.con))+"</span>";
  }
  g.onclick=function(e){
    if(!e.target.closest("[data-co]"))return;c0(e);var inn=UI.so.co==="inn"&&guNew("inn");
    if(inn&&!mine&&now()!=="innkeep"){last=now();pick_("innkeep");}else if(!inn){pick_(last&&now()==="innkeep"?last:now());last="";}paint();
  };
  S.onclick=function(e){if(!e.target.closest("[data-style]"))return;s0(e);if(UI.so.co==="inn")mine=true;paint();};
};
