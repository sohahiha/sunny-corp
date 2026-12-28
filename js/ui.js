"use strict";
/* ================= 介面 =================
   側欄分頁、檢視卡、各種視窗。按鈕一律用 data-act，集中在 ACT 處理。 */
var TABS=[["home","總覽","home"],["staff","員工","people"],["proj","專案","project"],["prod","產品","box"],
  ["office","辦公室","office"],["lab","研發","flask"],["money","財務","money"],["market","市場","chart"],["goal","目標","target"]];
var UI={view:{},QUEUE:{},tab:"home",insp:null,staffView:"list",roleF:"all",lastRender:0,np:null};
var $=function(id){return document.getElementById(id);};
var ACT={};

/* ---------- 小工具 ---------- */
function bar(v,max,color){return '<div class="bar"><i style="width:'+clamp(v/max*100,0,100).toFixed(1)+'%;background:'+(color||"var(--bar-info)")+'"></i></div>';}
function lvlColor(v){return v>=70?"var(--bar-good)":v>=45?"var(--bar-mid)":"var(--bar-bad)";}
function fatColor(v){return v<45?"var(--bar-good)":v<70?"var(--bar-mid)":"var(--bar-bad)";}
function card(title,body,extra){return '<div class="card'+(extra?" "+extra:"")+'"><h2>'+title+'</h2>'+body+'</div>';}
function money(v){return '<span style="color:'+(v<0?"var(--bad)":"inherit")+'">'+fmtMoney(v)+'</span>';}
function btn(label,act,v,cls,dis,title){return '<button class="btn '+(cls||"")+'" data-act="'+act+'" data-v="'+(v==null?"":esc(String(v)))+'"'+(dis?" disabled":"")+(title?' title="'+esc(title)+'"':"")+'>'+label+'</button>';}
function roleChip(r){return '<span class="pos-chip" style="background:'+mixHex(ROLES[r].color,"#fffdf8",.35)+'">'+ROLES[r].short+'</span>';}
function faceOf(s){return typeof LPC!=="undefined"&&LPC.face(s)||esc(s.name.slice(-1));}      // 大頭照；圖還沒載好先寫名字
function avatar(s){var c=ROLES[s.role].color;return '<span class="num" style="background:'+c+';color:'+textOn(c)+'">'+faceOf(s)+'</span>';}
function moraleText(m){return m>=80?"高昂":m>=60?"不錯":m>=40?"普通":m>=25?"低落":"很差";}
function scoreBadge(v){var c=v>=8?"#4a806c":v>=6.5?"#7aa36a":v>=5?"#c29a4a":"#c0705f";return '<b class="score-badge" style="background:'+c+'">'+v.toFixed(1)+'</b>';}
function stat2(k,v){return '<div><span>'+k+'</span><b>'+v+'</b></div>';}
var OUT_COLOR={tech:"#7fb2d8",des:"#e9a0b8",mkt:"#f0a874",sup:"#7cc0a2",sal:"#efc160"};
var OUT_NAME={tech:"技術",des:"設計",mkt:"行銷",sup:"服務",sal:"業績"};

/* ---------- 初始化 ---------- */
UI.init=function(){
  $("toolbar").innerHTML=TABS.map(function(t){return '<button data-tab="'+t[0]+'" aria-label="'+t[1]+'">'+icon(t[2])+'<span>'+t[1]+'</span></button>';}).join("");
  $("toolbar").addEventListener("click",function(e){var b=e.target.closest("button[data-tab]");if(b){UI.view[b.dataset.tab]=null;UI.setTab(b.dataset.tab);sfx("click");}});
  document.addEventListener("click",function(e){
    var el=e.target.closest("[data-act]");if(!el||el.disabled)return;
    var f=ACT[el.dataset.act];if(f){e.preventDefault();f(el.dataset.v,el);if(G)memoClear();}
  });
  $("btnPause").onclick=function(){G.paused=!G.paused;UI.hud();};
  document.querySelectorAll(".speeds [data-speed]").forEach(function(b){b.onclick=function(){G.speed=+b.dataset.speed;G.paused=false;UI.hud();};});
  $("btnSkip").onclick=function(){MAIN.skip=!MAIN.skip;MAIN.skipDay=G.day;G.paused=false;UI.hud();};
  $("btnSound").onclick=function(){G.sound=!G.sound;applyVolume();UI.hud();};
  $("btnMenu").onclick=function(){UI.menu("main");};
  document.addEventListener("keydown",function(e){
    if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||e.ctrlKey||e.metaKey||e.altKey)return;
    if(e.key===" "&&/BUTTON|A/.test(e.target.tagName))return;
    if(UI.keys&&UI.keys(e))return;
    if(e.key===" "){e.preventDefault();G.paused=!G.paused;UI.hud();}
    if(e.key>="1"&&e.key<="3"){G.speed=[1,2,4][+e.key-1];G.paused=false;UI.hud();}
    if(e.key==="Escape"){var o=document.querySelector(".overlay.show");if(o&&o.id==="menuOverlay"&&G&&G.started)closeOverlay("menuOverlay");if(o&&o.id==="productOverlay")closeOverlay("productOverlay");}
  });
};
function openOverlay(id){$(id).classList.add("show");}
function closeOverlay(id){$(id).classList.remove("show");}
function anyOverlay(){return !!document.querySelector(".overlay.show");}

/* ---------- 頂列 ---------- */
UI.hud=function(){
  if(!G)return;
  $("brandName").textContent=G.name;
  $("brandMark").innerHTML=icon("logo");$("brandMark").style.background=mixHex(G.color,"#fffdf8",.55);$("brandMark").style.color=shadeHex(G.color,-.25);
  $("clock").textContent=fmtClock(G.clock);
  $("dayLabel").textContent="第 "+G.year+" 年 "+G.month+" 月・第 "+Math.ceil(G.dom/7)+" 週・"+DOW[G.dow];
  $("money").textContent=fmtMoney(G.money);$("statMoney").className="stat"+(G.money<0?" bad":"");
  $("staffN").textContent=G.staff.length;
  $("usersN").textContent=fmtNum(totalUsers());
  $("stageLabel").textContent=STAGES[G.stage].name;
  $("rep").textContent=repNow();
  $("btnPause").textContent=G.paused?"▶":"⏸";$("btnPause").classList.toggle("on",G.paused);
  document.querySelectorAll(".speeds [data-speed]").forEach(function(b){b.classList.toggle("on",!G.paused&&+b.dataset.speed===G.speed);});
  $("btnSound").textContent=G.sound?"聲音開":"聲音關";
  $("btnSkip").textContent=MAIN.skip?"停止快轉":"快轉到明天";
  var due=G.projects.filter(function(p){return p.kind==="contract";}).sort(function(a,b){return a.left-b.left;})[0];
  var pay=MONTH_DAYS-G.dom+1;
  $("objectiveChip").textContent=due&&due.left<=pay?"「"+due.client+"」"+(due.left>=0?"剩 "+due.left+" 天":"已逾期 "+(-due.left)+" 天"):"發薪日："+(pay<=1?"今晚":pay+" 天後");
};

/* ---------- 分頁 ---------- */
UI.setTab=function(t){
  UI.tab=t;
  document.querySelectorAll("#toolbar button").forEach(function(b){b.classList.toggle("on",b.dataset.tab===t);});
  UI.render();
  if(window.innerWidth<=860){var s=document.querySelector("aside.side");if(s)s.scrollIntoView({behavior:"smooth",block:"start"});}
};
UI.render=function(){
  if(!G)return;
  var f=PANELS[UI.tab]||PANELS.home;
  $("tabContent").innerHTML=f();
  UI.renderInspector();
  UI.lastRender=Date.now();
  UI.badges();
};
UI.badges=function(){
  var n={proj:G.offers.filter(function(o){return !offerBlock(o,!!o.pitch);}).length,office:PLOT_KEYS.filter(function(k){return G.rooms[k]&&G.rooms[k].build;}).length,
    lab:roomsOf("lab").length&&!G.research.cur&&RES_KEYS.some(function(k){return !canResearch(k);})?"!":0,
    goal:STAGES[G.stage+1]&&!canStageUp()?"!":0,org:advisors().filter(function(a){return a.lv>=2&&a.tab==="org";}).length?"!":0,world:G.stage>=5&&!countryCount()?"!":0,corp:G.inno.some(function(x){return x.wait;})?"!":0};
  document.querySelectorAll("#toolbar button").forEach(function(b){
    var old=b.querySelector(".badge-n");if(old)old.remove();
    var k=b.dataset.tab,v=n[k];
    if(v){var s=document.createElement("span");s.className="badge-n"+(k==="office"?" gold":"");s.textContent=v;b.appendChild(s);}
  });
};
UI.tick=function(){
  UI.hud();
  var ae=document.activeElement;
  if(ae&&/INPUT|TEXTAREA|SELECT/.test(ae.tagName)||UI.busy())return;
  if(Date.now()-UI.lastRender>1500&&["home","proj","prod","money","office","staff","lab","org","world","corp"].indexOf(UI.tab)>=0)UI.render();
  else UI.badges();
};

/* 座位的字；旅宿改成員工人數和上限（ui-inn2.js） */
function seatN(){return G.staff.filter(function(s){return s.seat;}).length+"/"+totalSeats();}
function seatLine(){return "座位 "+seatN();}
function seatStat(all){return stat2("座位",all?seatN():totalSeats());}
/* 這個人在哪裡上班 */
function seatName(s){return "座位："+(s.site?CITIES[siteCity(s.site)].name+"據點":s.remote?"在家遠端":s.seat?ROOMS[G.rooms[s.seat.k].type].name:"沒有座位");}
/* 想再聘人卻沒位置的提醒 */
function seatFull(){return totalSeats()-seatedStaff().length<=0?"座位都滿了，想再聘人要先放辦公桌。":"";}

/* ---------- 總覽 ---------- */
var PANELS={};
PANELS.home=function(){
  var wk=G.dow<5,end=HOURS[G.policy.hours].end,t=G.clock;
  var status=!wk?"週末，大家都休息了":t<WORK_START?"還沒上班":t<LUNCH?"上班中":t<LUNCH_END?"午餐時間":t<end?(t>=1080?"加班中":"上班中"):"已經下班";
  var outs=["tech","des","sal","mkt","sup"].concat(BIZ_OUTS).map(function(o){var v=dailyOut(o);return v>0?'<span class="tag" style="background:'+mixHex(OUT_COLOR[o],"#fffdf8",.55)+'">'+OUT_NAME[o]+" "+(v>=1000?(v/1000).toFixed(1)+"K":Math.round(v))+'/天</span>':"";}).join("");
  var h=card("今天",'<p class="sub" style="margin:0 0 8px">'+status+"・"+HOURS[G.policy.hours].name+"・"+seatLine()+'</p><div class="chips">'+(outs||'<span class="sub">還沒有人產出</span>')+'</div>');
  var pj=G.projects.slice(0,4);
  h+=card("進行中的專案",pj.length?pj.map(projMini).join("")+(G.projects.length>4?'<p class="sub">還有 '+(G.projects.length-4)+' 個…</p>':""):'<p class="sub">目前沒有專案。到「專案」接案'+(noSoft()?"":"或開發新產品")+'。</p>')+
    '<div class="btnrow">'+btn("查看專案","tab","proj","ghost sm")+(noSoft()?"":btn("開發新產品","newProd","","sm"))+'</div>';
  h+=adviceCard();
  h+=card("季度任務",G.objectives.map(function(o){var p=objProgress(o);var v=o.k==="score"?(p[0]||0).toFixed(1)+"/"+p[1].toFixed(1):o.k==="income"?fmtMoney(p[0])+"/"+fmtMoney(p[1]):fmtNum(p[0])+"/"+fmtNum(p[1]);
    return '<div class="item'+(o.done?" done":"")+'"><span class="who"><b>'+(o.done?"✓ ":"")+esc(o.t)+'</b><small>'+v+'</small>'+bar(o.done?1:p[0],o.done?1:p[1],o.done?"var(--bar-good)":"var(--bar-info)")+'</span><span class="price">'+fmtMoney(o.cash)+'</span></div>';}).join("")+'<p class="sub">每季（3 個月）更新一次，季末沒完成就換新任務。</p>');
  h+=card("最近消息",'<ul class="feed">'+G.log.slice(0,10).map(function(l){return '<li class="'+l.kind+'"><small>'+esc(l.t)+'</small>'+esc(l.msg)+'</li>';}).join("")+'</ul>');
  return h;
};
function adviceList(){
  var a=[];
  if(STAGES[G.stage+1]&&!canStageUp())a.push(["good","已經符合升級條件！到「辦公室」升級為"+STAGES[G.stage+1].name+"。"]);
  if(G.money<monthlyWages()+rentNow())a.push(["bad","現金不夠下次發薪（約 "+fmtMoney(monthlyWages()+rentNow()+upkeepMonthly())+"）。多接案、或到「財務」借錢。"]);
  cfgCo().start.need.forEach(function(r){if(!staffOf(r).length)a.push(["warn","公司還沒有"+ROLES[r].name+"，多數外包案和自家產品都要用到。到「員工」的應徵者裡找一位。"]);});
  if(G.idleY.tech>40||G.idleY.des>40)a.push(["warn",(G.idleY.tech>40?"工程師":"設計師")+"昨天有不少時間沒事做。接個案子，或開發新產品。"]);
  if(!seatQuiet()&&seatedStaff().some(function(s){return !s.seat;}))a.push(["warn",v2co()?"有人沒有工作的位置，產出大減。按「排座位」，或再蓋一間他要用的房間。":"有人沒有座位，產出大減。到「建造」多放幾張辦公桌。"]);
  else if(seatFull()&&G.cands.length)a.push(["",seatFull()]);
  if(!G.stats.products&&G.day>14&&!G.projects.some(function(p){return p.kind==="product";}))a.push(["","外包案只能養活公司，試著開發第一款自家產品吧。"]);
  if(G.rep<15&&G.day>45)a.push(["warn","名聲偏低（"+repNow()+"）。準時完成外包案、推出高分產品能慢慢累積；評分太低的產品反而會扣名聲。"]);
  if(!roomsOf("meeting").length&&G.day>7&&roomBiz("meeting"))a.push(["","蓋一間會議室，才能接中型以上的案子。"]);
  if(G.sat<.75&&G.ticketsY>15)a.push(["bad","客服忙不過來（處理率 "+pct(G.sat||0)+"），使用者正在流失。聘客服人員。"]);
  if(G.staff.length&&sum(G.staff,function(s){return s.fat;})/G.staff.length>55)a.push(["warn","大家都很累。減少加班、蓋茶水間或休憩室。"]);
  if(G.staff.length&&avgMorale()<50)a.push(["warn","士氣低落（"+Math.round(avgMorale())+"）。加薪、提高福利或少加班，不然會有人離職。"]);
  var under=G.staff.filter(function(s){return s.wage<wageOf(s)*.85;}).length;if(under)a.push(["","有 "+under+" 位員工的薪水低於行情，小心被挖角。"]);
  if(serverLoad()>serverCap()&&serverLoad()>5000)a.push(["","伺服器負載超過機房容量，正在付雲端費。蓋或升級機房可以省錢。"]);
  if(roomsOf("lab").length&&!G.research.cur&&RES_KEYS.some(function(k){return !canResearch(k);}))a.push(["","研發實驗室沒有在研究，到「研發」選一個項目。"]);
  G.products.forEach(function(p){if(p.status==="live"&&p.fresh<45&&!G.projects.some(function(q){return q.pid===p.id;}))a.push(["","「"+p.name+"」越來越舊了，推出更新可以救回使用者。"]);});
  return a.slice(0,5);
}
function adviceCard(){
  var a=adviceList();
  return card("經營建議",a.length?a.map(function(x){return '<p class="advice '+x[0]+'">'+esc(x[1])+'</p>';}).join(""):'<p class="sub">一切順利！</p>',"advice-card");
}
ACT.tab=function(v){UI.setTab(v);};

/* ---------- 專案 ---------- */
function projKind(p){return p.kind==="contract"?'<span class="tag k-c">外包</span>':p.kind==="product"?'<span class="tag k-p">新產品</span>':'<span class="tag k-u">更新</span>';}
function projBars(p){
  return Object.keys(p.need).map(function(t){var d=Math.min(p.need[t],p.prog[t]||0);
    return '<div class="pline"><span>'+OUT_NAME[t]+'</span>'+bar(d,p.need[t],OUT_COLOR[t])+'<small>'+fmtNum(d)+"/"+fmtNum(p.need[t])+'</small></div>';}).join("");
}
function missWarn(p){var m=missRoles(p);return m?"⚠ 目前沒有"+m+"，這部分的進度不會推進":"";}
function projMini(p){
  var pc=projTotal(p)?projDone(p)/projTotal(p):0,eta=projETA(p);
  return '<div class="item proj-mini" data-act="tab" data-v="proj"><span class="who"><b>'+projKind(p)+esc(p.kind==="contract"?p.client+"・"+p.name:p.name)+'</b>'+bar(pc,1,p.kind==="contract"?"var(--bar-mid)":"var(--bar-info)")+
    '<small>'+(p.phase==="polish"?"測試打磨中，"+p.polishLeft+" 天後上市":eta<0?missWarn(p)||"能做的人都不在，暫時沒有進度":"預計 "+eta+" 天完成")+(p.kind==="contract"?"・期限 "+(p.left>=0?p.left+" 天":"逾期 "+(-p.left)+" 天"):"")+'</small></span></div>';
}
PANELS.proj=function(){
  var h="";
  var list=G.projects.map(function(p,i){
    var eta=projETA(p),late=p.kind==="contract"&&eta>p.left;
    return '<div class="proj'+(p.hold?" hold":"")+'"><div class="proj-head">'+projKind(p)+'<b>'+esc(p.kind==="contract"?p.client+"・"+p.name:p.name)+'</b><span class="proj-btns">'+
      btn("↑","pUp",p.id,"ghost sm",i===0,"提高優先")+btn("↓","pDown",p.id,"ghost sm",i===G.projects.length-1,"降低優先")+btn(p.hold?"繼續":"暫停","pHold",p.id,"ghost sm")+btn("✕","pDrop",p.id,"ghost sm",false,"放棄")+'</span></div>'+
      '<div class="sub">'+(p.kind==="contract"?CSIZE[p.size].name+"案・報酬 "+fmtMoney(p.pay)+"・期限 "+(p.left>=0?"剩 "+p.left+" 天":'<span class="bad-t">逾期 '+(-p.left)+" 天</span>"):
        p.kind==="product"?CATS[p.cat].name+"・"+AUDS[p.aud]+"・"+PSIZE[p.size].name+"・熱度 "+Math.round(p.hype||0):"版本更新")+'</div>'+
      (p.phase==="polish"?'<p class="sub">開發完成，測試打磨中（'+p.polishLeft+' 天後上市）</p>':projBars(p)+(missRoles(p)?'<p class="advice warn">'+missWarn(p)+'</p>':"")+bizNote(p)+jobNote(p))+
      '<div class="sub'+(late||eta<0?" bad-t":"")+'">'+(p.hold?"已暫停":p.phase==="polish"?"":eta<0?missRoles(p)?"做不完":"能做的人都不在，暫時沒有進度":"預計 "+eta+" 天完成"+(late?"，會逾期！":""))+(p.qn?"・品質 "+Math.round(projQuality(p)):"")+'</div></div>';
  }).join("");
  h+=card("進行中的專案（由上往下優先）",(list||'<p class="sub">'+(noSoft()?"沒有專案。到「案子」接一件吧。":"沒有專案。接案或開發新產品吧。")+'</p>')+(noSoft()?"":'<div class="btnrow">'+btn("開發新產品","newProd","","")+'</div>')+
    '<p class="sub">員工的工作點數會先給排在上面的專案，做完再往下。逾期的外包案報酬會打折，太久會被取消。</p>');
  var cap=4+G.stage,nowC=G.projects.filter(function(p){return p.kind==="contract";}).length;
  var offers=G.offers.map(function(o){
    var e=offerBlock(o),need=Object.keys(o.need).map(function(t){return OUT_NAME[t]+" "+o.need[t];}).join("・");
    return '<div class="item"><span class="who"><b>'+esc(o.client)+"・"+esc(o.name)+'</b><small>'+CSIZE[o.size].name+"・"+need+"・"+o.days+" 天內完成・"+o.expire+' 天後失效</small>'+(e?'<small class="bad-t">'+e+'</small>':"")+'</span>'+
      '<span class="price">'+fmtMoney(o.pay)+'<br>'+btn("接案","acceptO",o.id,"sm",!!e)+btn("婉拒","declineO",o.id,"ghost sm")+'</span></div>';
  }).join("");
  var nextLead=leadCost(0);
  h+=card("外包案邀約",(offers||'<p class="sub">目前沒有新案子。業務人員會帶來更多、更大的案子。</p>')+
    '<p class="sub">進行中 '+nowC+"/"+cap+" 件・案源點數 "+Math.floor(G.leads)+"（每 "+Math.round(nextLead)+' 點換一個小案子）</p>');
  return h;
};
function projById(id){return G.projects.filter(function(p){return p.id===+id;})[0];}
ACT.pUp=function(v){var i=G.projects.indexOf(projById(v));if(i>0){var t=G.projects[i-1];G.projects[i-1]=G.projects[i];G.projects[i]=t;}UI.render();};
ACT.pDown=function(v){var i=G.projects.indexOf(projById(v));if(i>=0&&i<G.projects.length-1){var t=G.projects[i+1];G.projects[i+1]=G.projects[i];G.projects[i]=t;}UI.render();};
ACT.pHold=function(v){var p=projById(v);if(p)p.hold=!p.hold;UI.render();};
ACT.pDrop=function(v){var p=projById(v);if(!p)return;
  confirmBox("放棄「"+(p.client||p.name)+"」？",p.kind==="contract"?"中途放棄外包案會傷害名聲。":"已經投入的工作會白費。",function(){
    G.projects=G.projects.filter(function(x){return x!==p;});if(p.kind==="contract")G.rep=clamp(G.rep-CSIZE[p.size].rep,0,100);UI.render();});};
/* 缺職位的案子要先確認；不缺就直接做。4%、12 天、1.5 倍寫在 core.js 的 finishContract 與 endDay，改規則時這裡要一起改 */
function askMissing(o,go){
  var m=o?missRoles(o):"",r=o?CSIZE[o.size].rep:0;if(!m)return go();
  confirmBox("沒有"+m+"，還要接嗎？","「"+o.client+"」的"+o.name+"需要"+needRoles(o)+"，公司目前沒有"+m+"，這部分的進度不會推進。逾期後報酬每天少 4%，也會扣名聲；逾期超過 12 天客戶會取消，拿不到錢、名聲 −"+(r*1.5).toFixed(1)+"。中途放棄名聲 −"+r.toFixed(1)+"。",go);
}
ACT.acceptO=function(v){askMissing(G.offers.filter(function(x){return x.id===+v;})[0],function(){var e=acceptOffer(+v);if(e){toast(e);sfx("error");}else sfx("cash");UI.render();});};
ACT.declineO=function(v){declineOffer(+v);UI.render();};

/* ---------- 新產品視窗 ---------- */
ACT.newProd=function(){
  var cat=CAT_KEYS.filter(catUnlocked)[0];
  UI.np={cat:cat,aud:bestAud(cat),size:1,polish:5,name:productName(cat)};
  UI.renderNewProduct();openOverlay("productOverlay");
};
function bestAud(cat){return AUD_KEYS.slice().sort(function(a,b){return CATS[cat].aud[b]-CATS[cat].aud[a];})[0];}
function catLockReason(c){var C=CATS[c];if(C.res&&!G.research.done[C.res])return "要先研究「"+RESEARCH[C.res].name+"」";if(C.stage&&G.stage<C.stage)return STAGES[C.stage].name+"才能做";return "";}
UI.renderNewProduct=function(){
  var o=UI.np,C=CATS[o.cat];
  var cats=CAT_KEYS.map(function(c){var lock=catLockReason(c);return '<button type="button" class="spec-card'+(c===o.cat?" on":"")+(lock?" locked":"")+'" data-act="npCat" data-v="'+c+'"'+(lock?" disabled":"")+'><span class="ic" style="background:'+(lock?"#e2dbd0":"#fdf0d6")+'">'+icon(lock?"lock":CATS[c].ic)+'</span><b>'+CATS[c].name+'</b><small>'+(lock||CATS[c].desc)+'</small></button>';}).join("");
  var auds=AUD_KEYS.map(function(a){var f=C.aud[a],st=f>=1.25?"★★★":f>=1.05?"★★":f>=.85?"★":"✕";return '<button type="button" class="'+(a===o.aud?"on":"")+'" data-act="npAud" data-v="'+a+'">'+AUDS[a]+'<small>'+st+'</small></button>';}).join("");
  var tech=dailyOut("tech")*.6,des=dailyOut("des")*.6;
  var sizes=PSIZE.map(function(S,i){var lock=S.stage&&G.stage<S.stage,pts=productCost(o.cat,i),days=estDays(o.cat,i);
    return '<button type="button" class="'+(i===o.size?"on":"")+'" data-act="npSize" data-v="'+i+'"'+(lock?" disabled":"")+'>'+S.name+'<small>'+(lock?STAGES[S.stage].name+"起":fmtNum(pts)+" 點・約 "+(days<0?"?":days)+" 天")+'</small></button>';}).join("");
  var pol=[0,5,10].map(function(d){return '<button type="button" class="'+(d===o.polish?"on":"")+'" data-act="npPol" data-v="'+d+'">'+(d?"測試 "+d+" 天":"直接上市")+'<small>'+(d===10?"評分 +0.45":d===5?"評分 +0.25":"最快")+'</small></button>';}).join("");
  var rb=rivalTop(o.cat),tr=G.trend&&G.trend.hot===o.cat?'<span class="good-t">正夯！市場 +35%</span>':G.trend&&G.trend.cold===o.cat?'<span class="bad-t">退燒中，市場 −25%</span>':"市場平穩",nx=sty("see",0)&&G.trendNext;
  if(nx&&(nx.hot===o.cat||nx.cold===o.cat))tr+=nx.hot===o.cat?'・<span class="good-t">下一季會正夯</span>':'・<span class="bad-t">下一季會退燒</span>';
  var team=avgTeamSkill();
  $("productBody").innerHTML='<div class="kicker">新產品企劃</div><h1 id="prodTitle" style="font-size:25px">要做什麼產品？</h1>'+
    '<label class="name-row">產品名稱<input id="npName" type="text" maxlength="10" value="'+esc(o.name)+'" autocomplete="off"><button type="button" class="btn ghost sm" data-act="npRand" style="margin:0">換一個</button></label><p class="sub bad-t" id="npDup" role="status" hidden></p>'+
    '<div class="mini strong">類型</div><div class="spec-grid np-cats">'+cats+'</div>'+
    '<div class="mini strong">目標客群</div><div class="diff seg4">'+auds+'</div>'+
    '<div class="mini strong">規模</div><div class="diff seg4">'+sizes+'</div>'+
    '<div class="mini strong">上市前測試</div><div class="diff">'+pol+'</div>'+
    '<div class="spec-detail" style="margin-top:12px">需要 技術 '+fmtNum(Math.round(productCost(o.cat,o.size)*C.need.tech))+'・設計 '+fmtNum(Math.round(productCost(o.cat,o.size)*C.need.des))+' 點。<br>'+
      tr+'・對手最強：'+esc(rb.name)+"（"+rb.str[o.cat].toFixed(1)+' 分）<br>團隊平均能力 '+Math.round(team)+'，預估評分約 <b>'+estScore(o).toFixed(1)+'</b>（實際看誰來做、累不累）。<br>'+
      (C.load?'這是線上服務，使用者多了要有機房，不然要付雲端費。':'')+'</div>';
  $("productFoot").innerHTML=btn("取消","npCancel","","ghost")+'<button class="big-btn" data-act="npGo">開始開發</button>';
  function dup(){var b=nameTaken(o.name);$("npDup").hidden=!b;$("npDup").textContent=b?"已經有產品叫這個名字了，請換一個。":"";}
  $("npName").oninput=function(){o.name=$("npName").value;dup();};dup();
};
function avgTeamSkill(){var l=G.staff.filter(function(s){return s.role==="eng"||s.role==="des";});return l.length?sum(l,function(s){return s.skill;})/l.length:30;}
function estScore(o){
  var s=5.6+(avgTeamSkill()/10-expectation())*1.15+PSIZE[o.size].score+(G.research.done.qa?.4:0)+(CATS[o.cat].aud[o.aud]-1)*.8+(o.polish>=10?.45:o.polish>=5?.25:0);
  return clamp(s,1,9.9);
}
function estDays(cat,size){
  var C=CATS[cat],pts=productCost(cat,size),worst=0,bad=false;
  ["tech","des"].forEach(function(t){var o=dailyOut(t)*.6;if(o<=0){bad=true;return;}worst=Math.max(worst,pts*C.need[t]/o*7/5);});
  return bad?-1:Math.ceil(worst);
}
ACT.npCat=function(v){UI.np.cat=v;UI.np.aud=bestAud(v);if(PSIZE[UI.np.size].stage&&G.stage<PSIZE[UI.np.size].stage)UI.np.size=1;UI.np.name=productName(v);UI.renderNewProduct();};
ACT.npAud=function(v){UI.np.aud=v;UI.renderNewProduct();};
ACT.npSize=function(v){UI.np.size=+v;UI.renderNewProduct();};
ACT.npPol=function(v){UI.np.polish=+v;UI.renderNewProduct();};
ACT.npRand=function(){UI.np.name=productName(UI.np.cat);UI.renderNewProduct();};
ACT.npCancel=function(){closeOverlay("productOverlay");};
ACT.npGo=function(){
  var o=UI.np;o.name=($("npName").value||"").trim()||productName(o.cat);
  if(nameTaken(o.name)){toast("已經有產品叫「"+o.name+"」了，請換一個名字");sfx("error");$("npName").focus();return;}
  startProduct(o);closeOverlay("productOverlay");sfx("build");toast("「"+o.name+"」開始開發！");UI.setTab("proj");
};

/* ---------- 產品 ---------- */
PANELS.prod=function(){
  var live=G.products.filter(function(p){return p.status==="live";}),old=G.products.filter(function(p){return p.status!=="live";});
  var rev=sum(live,dailyRev),load=serverLoad(),cap=serverCap();
  var h=card("產品總覽",'<div class="statline">'+stat2("使用者",fmtNum(totalUsers()))+stat2("每天收入",fmtMoney(rev))+stat2("客服處理率",G.ticketsY>0?pct(G.sat==null?1:G.sat):"—")+'</div>'+
    '<p class="sub">伺服器負載 '+fmtNum(load)+" / 機房容量 "+fmtNum(cap)+(load>cap?"・超出部分每天付雲端費約 "+fmtMoney((load-cap)*.0045):"")+"・每天客服問題 "+Math.round(G.ticketsY)+' 件</p>'+
    '<div class="btnrow">'+btn("開發新產品","newProd","","")+'</div>');
  h+=live.length?live.map(prodCard).join(""):card("上架中的產品",'<p class="sub">還沒有產品。自家產品會每天帶來收入，是公司長大的關鍵。</p>');
  if(old.length)h+=card("已下架",old.map(function(p){return '<div class="item"><span class="who"><b>'+esc(p.name)+'</b><small>'+CATS[p.cat].name+"・評分 "+p.score.toFixed(1)+"・最高 "+fmtNum(p.peak)+" 人・累計收入 "+fmtMoney(p.rev)+'</small></span></div>';}).join(""));
  return h;
};
function prodCard(p){
  var C=CATS[p.cat],P=potential(p),upd=G.projects.some(function(q){return q.kind==="update"&&q.pid===p.id;});
  var camp=CAMPAIGNS.map(function(c,i){return btn(c.name+" "+fmtMoney(campaignCost(i)),"camp",p.id+":"+i,"ghost sm",G.money<campaignCost(i)||(p.camp&&G.day-p.camp<7));}).join("");
  return '<div class="card prod"><div class="prod-head"><span class="ic" style="background:#fdf0d6">'+icon(C.ic)+'</span><span class="who"><b>'+esc(p.name)+'</b><small>'+C.name+"・"+AUDS[p.aud]+"・"+PSIZE[p.size].name+"・第 "+(p.updates+1)+' 版</small></span>'+scoreBadge(p.score)+'</div>'+
    '<div class="statline">'+stat2("使用者",fmtNum(p.users))+stat2("每天收入",fmtMoney(dailyRev(p)))+stat2("上月收入",fmtMoney(p.revLast||0))+'</div>'+
    '<div class="pline"><span>新鮮度</span>'+bar(p.fresh,100,lvlColor(p.fresh))+'<small>'+Math.round(p.fresh)+'</small></div>'+
    '<div class="pline"><span>市場潛力</span>'+bar(p.users,Math.max(P,p.users),"var(--bar-info)")+'<small>'+fmtNum(P)+'</small></div>'+
    '<p class="sub">'+(G.trend&&G.trend.hot===p.cat?"這類產品正夯・":G.trend&&G.trend.cold===p.cat?"這類產品退燒中・":"")+"對手最強 "+rivalBest(p.cat).toFixed(1)+" 分・累計收入 "+fmtMoney(p.rev)+'</p>'+
    '<div class="btnrow">'+btn(upd?"更新開發中":"推出新版本","update",p.id,"sm",upd)+btn("下架","retire",p.id,"ghost sm")+'</div>'+
    '<div class="mini">行銷活動（每週一次）</div><div class="btnrow">'+camp+'</div></div>';
}
ACT.update=function(v){var e=startUpdate(+v);if(e)toast(e);else{toast("新版本排進專案了");sfx("build");}UI.render();};
ACT.retire=function(v){var p=G.products.filter(function(x){return x.id===+v;})[0];if(!p)return;confirmBox("下架「"+p.name+"」？","下架後就不會再有收入，也不能重新上架。",function(){retireProduct(+v);UI.render();});};
ACT.camp=function(v){var a=v.split(":"),e=runCampaign(+a[0],+a[1]);if(e){toast(e);sfx("error");}else{toast(CAMPAIGNS[+a[1]].name+"開跑！");sfx("good");}UI.render();};

/* ---------- 員工 ---------- */
PANELS.staff=function(){
  var seg='<div class="seg tabs3">'+[["list","名單"],["hire","招募"],["policy","制度"]].map(function(x){return '<button class="'+(UI.staffView===x[0]?"on":"")+'" data-act="staffView" data-v="'+x[0]+'">'+x[1]+(x[0]==="hire"?" "+G.cands.length:"")+'</button>';}).join("")+'</div>';
  if(UI.staffView==="hire")return seg+hirePanel();
  if(UI.staffView==="policy")return seg+policyPanel();
  var f=UI.roleF,list=G.staff.filter(function(s){return f==="all"||s.role===f;}).sort(function(a,b){return ROLE_KEYS.indexOf(a.role)-ROLE_KEYS.indexOf(b.role)||b.skill-a.skill;});
  var chips='<div class="chip-row">'+[["all","全部"]].concat(ROLE_KEYS.map(function(r){return [r,ROLES[r].name+" "+staffOf(r).length];})).map(function(c){return '<button class="'+(f===c[0]?"on":"")+'" data-act="roleF" data-v="'+c[0]+'">'+c[1]+'</button>';}).join("")+'</div>';
  var h=card("團隊",'<div class="statline">'+stat2("員工",G.staff.length+" 人")+seatStat()+stat2("月薪合計",fmtMoney(monthlyWages()))+stat2("平均士氣",Math.round(avgMorale()))+'</div>'+chips+
    (list.length?list.map(staffRow).join(""):'<p class="sub">這個職位還沒有人。</p>'));
  return seg+h;
};
function staffChips(s){
  var o="";
  if(s.sick>0)o+='<span class="st-chip inj">病假 '+s.sick+'</span>';
  if(s.train>0)o+='<span class="st-chip young">上課中</span>';
  if(s.site)o+='<span class="st-chip young">'+CITIES[siteCity(s.site)].name+'</span>';else if(s.remote)o+='<span class="st-chip young">遠端</span>';else if(!s.seat&&!deskFree(s))o+='<span class="st-chip sus">沒座位</span>';
  if(s.wage<wageOf(s)*.85)o+='<span class="st-chip list">薪水偏低</span>';
  if(s.mor<35)o+='<span class="st-chip inj">想離職</span>';
  return o;
}
function staffRow(s){
  return '<div class="prow'+(UI.insp&&UI.insp.id===s.id?" sel":"")+'" data-act="pickStaff" data-v="'+s.id+'">'+avatar(s)+
    '<span class="nm"><b>'+esc(s.name)+'</b><small>'+roleChip(s.role)+" "+titleOf(s.skill)+" "+staffChips(s)+'</small></span>'+
    '<span class="mid">'+bar(s.mor,100,lvlColor(s.mor))+bar(s.fat,100,fatColor(s.fat))+'</span><span class="ov">'+s.skill+'</span></div>';
}
ACT.staffView=function(v){UI.staffView=v;UI.render();};
ACT.roleF=function(v){UI.roleF=v;UI.render();};
ACT.pickStaff=function(v){UI.showStaff(+v);};
function hirePanel(){
  var all=totalSeats(),free=all-seatedStaff().length,has="座位 "+(all-Math.max(0,free))+"/"+all;
  var rows=G.cands.map(function(c){
    return '<div class="item cand"><span class="who"><b>'+esc(c.name)+" "+roleChip(c.role)+'</b><small>能力 <b>'+c.skill+'</b>・潛力 '+potText(c)+"・"+c.age+" 歲"+(c.traits.length?"・"+c.traits.map(function(t){return TRAITS[t].name;}).join("、"):"")+'</small>'+
      '<small>月薪 '+fmtMoney(c.wage)+"・行情 "+fmtMoney(wageOf(c))+'</small></span><span class="price">'+btn("聘用 "+fmtMoney(hireFee(c)),"hire",c.id,"sm",G.money<hireFee(c))+'</span></div>';
  }).join("");
  return card("應徵者",(free<=0?'<p class="advice warn">'+has+'，沒有空位了，新人會沒地方坐。</p>'+btn("放辦公桌","buildOn","desk","sm"):'<p class="sub">'+has+'，還能坐 '+free+' 人。</p>')+(rows||'<p class="sub">這週沒有應徵者。</p>')+
    '<p class="sub">每週一更新名單。人資室越高級，應徵者越多、潛力看得越準；公司名聲和階級越高，越能吸引高手。聘用要付半個月薪水的仲介費。</p>');
}
ACT.hire=function(v){
  var c=G.cands.filter(function(x){return x.id===+v;})[0];if(!c)return;
  function go(){var e=hire(+v);if(e){toast(e);sfx("error");}else{toast(c.name+" 加入公司！");sfx("good");}UI.render();}
  if(totalSeats()<=seatedStaff().length)confirmBox("沒有座位了","新人沒有辦公桌，產出會少很多。還是要聘嗎？",go);else go();
};
function policyPanel(){
  var hrs=HOURS.map(function(x,i){return '<button class="choice'+(G.policy.hours===i?" on":"")+'" data-act="hours" data-v="'+i+'">'+x.name+'<small>'+x.desc+'</small></button>';}).join("");
  var pk=PERKS.map(function(x,i){return '<button class="choice'+(G.policy.perks===i?" on":"")+'" data-act="perks" data-v="'+i+'">'+x.name+'<small>'+(x.cost?"每人每月 "+fmtMoney(x.cost)+"，":"")+(x.mor>0?"士氣 +"+Math.round(x.mor*20):"士氣 "+Math.round(x.mor*20))+'</small></button>';}).join("");
  return card("上班時間",hrs)+card("員工福利",pk+'<p class="sub">目前每月福利支出 '+fmtMoney(perksMonthly())+'。</p>');
}
ACT.hours=function(v){G.policy.hours=+v;toast("工時改為「"+HOURS[+v].name+"」");UI.render();};
ACT.perks=function(v){G.policy.perks=+v;UI.render();};

/* ---------- 檢視卡 ---------- */
UI.showStaff=function(id){UI.insp={type:"staff",id:id};UI.renderInspector();if(window.innerWidth<=860)$("inspector").scrollIntoView({behavior:"smooth"});};
UI.showRoom=function(k){UI.insp={type:"room",k:k};UI.renderInspector();if(window.innerWidth<=860)$("inspector").scrollIntoView({behavior:"smooth"});};
UI.clearInspector=function(){UI.insp=null;UI.renderInspector();};
UI.renderInspector=function(){
  var el=$("inspector"),i=UI.insp,h="";
  if(i&&i.type==="staff"){var s=findStaff(i.id);if(s)h=staffCard(s);else UI.insp=null;}
  if(i&&i.type==="room"&&!(h=roomCard(i.k)))UI.insp=null;
  el.innerHTML=h;
};
function insHead(ic,bg,title,sub){return '<div class="insp-head"><span class="ic" style="background:'+bg+'">'+ic+'</span><span class="who"><b>'+title+'</b><small>'+sub+'</small></span>'+btn("✕","closeInsp","","ghost sm")+'</div>';}
function staffCard(s){
  var fw=wageOf(s);
  return '<div class="card insp">'+insHead(faceOf(s),ROLES[s.role].color,esc(s.name),ROLES[s.role].name+"・"+titleOf(s.skill)+"・"+s.age+" 歲")+
    '<div class="statline">'+stat2("能力",s.skill)+stat2("潛力",potText(s))+stat2("每天產出",Math.round(staffRate(s)*480)+" "+ROLES[s.role].outName)+'</div>'+
    '<div class="pline"><span>士氣</span>'+bar(s.mor,100,lvlColor(s.mor))+'<small>'+moraleText(s.mor)+'</small></div>'+
    '<div class="pline"><span>疲勞</span>'+bar(s.fat,100,fatColor(s.fat))+'<small>'+Math.round(s.fat)+'</small></div>'+
    '<p class="sub">月薪 '+fmtMoney(s.wage)+"（行情 "+fmtMoney(fw)+(s.wage<fw*.85?'，<span class="bad-t">偏低</span>':"")+"）・"+seatName(s)+"・年資 "+Math.floor((G.day-s.hired)/MONTH_DAYS)+' 個月</p>'+
    (s.traits.length?'<div class="chips">'+s.traits.map(function(t){return '<span class="tag" title="'+esc(TRAITS[t].desc)+'">'+TRAITS[t].name+'：'+TRAITS[t].desc+'</span>';}).join("")+'</div>':"")+
    '<div class="btnrow">'+btn("加薪 +"+fmtMoney(raiseCost(s)),"raise",s.id,"sm",G.day-s.raise<MONTH_DAYS)+btn("送去上課 "+fmtMoney(trainCost(s)),"train",s.id,"ghost sm",s.train>0||G.money<trainCost(s))+btn("資遣","fire",s.id,"ghost sm danger")+'</div>'+
    '<p class="sub">上課 3 天，能力 +2～5。資遣要付一個月薪水，其他人士氣會小降。</p></div>';
}
ACT.closeInsp=function(){UI.insp=null;OFF.sel=null;OFF.selP=null;UI.renderInspector();};
ACT.raise=function(v){var e=giveRaise(+v);if(e)toast(e);else{sfx("good");toast("加薪了，他很開心");}UI.render();};
ACT.train=function(v){var e=sendTrain(+v);if(e)toast(e);else{sfx("good");toast("報名課程了，三天後回來");}UI.render();};
ACT.fire=function(v){var s=findStaff(+v);if(!s)return;confirmBox("資遣 "+s.name+"？","要付資遣費 "+fmtMoney(s.wage)+"，其他人的士氣會下降一點。",function(){fire(+v);UI.insp=null;UI.render();});};
/* 這間現在的作用，數字都跟著效果走 */
function roomEffect(k){
  var r=G.rooms[k],T=ROOMS[r.type],p=roomPow(k),n=Math.round;
  if(T.office)return "座位 "+seatedIn(k).length+"/"+seatCount(k)+(T.bonus?"・"+T.roles.map(function(x){return ROLES[x].name;}).join("、")+"產出 +"+n((T.bonus*Math.min(1,p)+(T.roles.length===1?.04*Math.max(0,p-1):0))*100)+"%":"");
  if(p<=0)return roomIdle(k);
  if(r.type==="meeting")return p<1?"效果到 100% 才能談大案子":"可以接到「"+CSIZE[Math.min(3,Math.floor(p))].name+(p>=3&&G.stage>=5?"、戰略級":"")+"」案";
  if(r.type==="pantry")return "供 "+n(p*12)+" 人休息";
  if(r.type==="lounge")return "供 "+n(p*14)+" 人，士氣 +、離職率 −";
  if(r.type==="lab")return "每個工作日 "+n(powAt(LAB_RP,p))+"＋ 研究點數（工程師越強越多）";
  if(r.type==="server")return "可承載負載 "+fmtNum(powAt(SERVER_CAP,p)*(G.research.done.cloud?1.5:1));
  if(r.type==="hr")return "應徵者 +"+n(p*2)+" 人、能力 +"+n(p*3)+"、新人成長 +"+n(p*12)+"%";
  if(r.type==="media")return "行銷活動效果 +"+n(40+p*10)+"%";
  if(r.type==="canteen")return "供 "+n(p*16)+" 人用餐";
  if(r.type==="datacenter")return "可承載負載 "+fmtNum(powAt(DC_CAP,p)*(G.research.done.cloud?1.5:1));
  return T.desc;
}
function roomCard(k){
  var R=SP.reg[k],r=G.rooms[k];if(!R)return "";
  if(R.hall)return '<div class="card insp">'+insHead(icon("office"),mixHex(G.color,"#fffdf8",.5),"走道","讓大家走過去的地方")+'</div>';
  if(!r)return "";      // 空房間的用途清單寫在 ui-plus.js
  var T=ROOMS[r.type];
  if(r.type==="boss"){
    var nx=STAGES[G.stage+1];
    return '<div class="card insp">'+insHead(icon("crown"),T.tone,"老闆辦公室","你每天在這裡運籌帷幄")+'<p class="sub">目前是「'+STAGES[G.stage].name+'」。'+(nx?"下一階：「"+nx.name+"」——"+nx.desc:"已經是最高階級了！")+'</p>'+(nx?btn("查看升級條件","tab","office","sm"):"")+'</div>'+powCard(k);
  }
  var who=T.office?seatedIn(k).map(function(s){return esc(s.name);}).join("、"):"",idle=r.build?"":roomIdle(k),ef=roomEffect(k);
  return '<div class="card insp">'+insHead(icon(T.ic),T.tone,T.name+(r.type==="open"?"":r.build?"（裝修中）":"　效果 "+powText(roomPow(k))),T.desc)+
    '<p class="sub">'+(r.build?"還要 "+r.build.left+" 天完工。":ef===T.desc||ef===idle?"":ef+"・")+'每月維護 '+fmtMoney(roomUp(k)||T.up)+'</p>'+
    (idle?'<p class="advice warn">'+idle+'。</p>':"")+(who?'<p class="sub">坐在這裡：'+who+'</p>':"")+
    '<div class="btnrow">'+btn("取消用途","demolish",k,"ghost sm danger",!!r.build)+'</div></div>'+powCard(k)+envCard(k);
}
ACT.demolish=function(k){var r=G.rooms[k];confirmBox("拆掉"+ROOMS[r.type].name+"？","裝修費不會退回，坐在這裡的人會沒座位。",function(){demolishRoom(k);UI.render();});};
ACT.focusRoom=function(k){focusOn(k);OFF.sel=k;UI.showRoom(k);};

/* ---------- 辦公室 ---------- */
PANELS.office=function(){
  var nx=STAGES[G.stage+1],h="";
  if(nx){
    var req=stageReqs(G.stage+1);
    h+=card("升級為「"+nx.name+"」",'<p class="sub">'+nx.desc+'</p>'+req.map(function(q){return '<div class="req '+(q.ok?"ok":"")+'"><span>'+(q.ok?"✓":"○")+" "+q.t+'</span><small>'+q.v+'</small></div>';}).join("")+
      '<p class="sub">升級後月租 '+fmtMoney(rentNow())+" → "+fmtMoney(rentAt(G.stage+1))+"、維護 "+fmtMoney(upkeepMonthly())+" → "+fmtMoney(upkeepAt(G.stage+1))+'，貸款額度 '+fmtMoney(nx.loan)+'。</p><button class="big-btn" data-act="stageUp"'+(canStageUp()?" disabled":"")+'>升級公司</button>',"stage-card");
  }else h+=card(STAGES[G.stage].name,'<p class="sub">這是最高的階級。繼續把公司經營成傳奇，或準備交棒給下一代。</p>');
  h=BM.on?buildPanel()+h:h+buildPanel();
  return h;
};
ACT.stageUp=function(){var e=stageUp();if(e){toast(e);sfx("error");}UI.render();};

/* ---------- 研發 ---------- */
PANELS.lab=function(){
  var has=roomsOf("lab").length,cur=G.research.cur;
  var h=card("研發實驗室",has?'<div class="statline">'+stat2("研究點數",Math.floor(G.research.rp))+stat2("每天約",labRP().toFixed(1))+stat2("已完成",Object.keys(G.research.done).length+"/"+RES_KEYS.length)+'</div>'+
    (cur?'<p class="sub">正在研究「'+RESEARCH[cur].name+'」</p>'+bar(G.research.rp,RESEARCH[cur].cost,"var(--bar-info)"):'<p class="advice warn">選一個項目開始研究。</p>'):
    '<p class="sub">還沒有研發實驗室。公司升級為小型公司後，就能在空房間蓋一間。閒著的工程師也會貢獻一點研究點數。</p>');
  h+=card("科技樹",RES_KEYS.map(function(k){var R=RESEARCH[k],done=G.research.done[k],e=canResearch(k),on=cur===k;
    return '<div class="item'+(done?" done":"")+'"><span class="who"><b>'+(done?"✓ ":"")+R.name+'</b><small>'+R.desc+(R.need&&R.need.length&&!done?"・需要 "+R.need.map(function(n){return RESEARCH[n].name;}).join("、"):"")+'</small></span><span class="price">'+R.cost+' 點<br>'+
      (done?"":on?'<small>研究中</small>':btn("研究","research",k,"sm",!!e,e))+'</span></div>';}).join(""));
  return h;
};
ACT.research=function(k){G.research.cur=k;toast("開始研究「"+RESEARCH[k].name+"」");UI.render();};

/* ---------- 財務 ---------- */
PANELS.money=function(){
  var h=card("每月收支",G.hist.length>1?finChart(G.hist.slice(-12)):'<p class="sub">過一兩個月就會有圖表。</p>');
  var f=G.fin.last,keys=Object.keys(f);
  if(G.lastReport)h+=card("上個月帳目（"+G.lastReport.m+" 月）",finTable(f,G.lastReport.why,1));
  h+=card("這個月到目前",finTable(G.fin.cur,G.fin.why)+'<p class="sub">月底還要付：薪水 '+fmtMoney(monthlyWages())+"、房租 "+fmtMoney(rentNow())+"、維護 "+fmtMoney(upkeepMonthly())+(perksMonthly()?"、福利 "+fmtMoney(perksMonthly()):"")+(G.loan?"、利息約 "+fmtMoney(G.loan*loanRate()):"")+'</p>');
  h+=capexCard();
  h+=card("銀行貸款",'<p class="sub">目前借款 '+fmtMoney(G.loan)+" / 額度 "+fmtMoney(G.loanMax)+"・信用評等 "+creditOf()+"・月利率 "+(loanRate()*100).toFixed(2)+"%</p>"+
    '<div class="btnrow">'+[10000,50000,200000,1000000,5000000].filter(function(v){return v>=G.loanMax/60;}).filter(function(v){return v<=G.loanMax;}).map(function(v){return btn("借 "+fmtMoney(v),"loan",v,"ghost sm",G.loan+v>G.loanMax);}).join("")+
    btn("還 "+fmtMoney(Math.min(G.loan,Math.max(10000,Math.round(G.loan/2/1000)*1000))),"repay",Math.min(G.loan,Math.max(10000,Math.round(G.loan/2/1000)*1000)),"ghost sm",!G.loan||G.money<Math.min(G.loan,10000))+'</div>'+
    '<p class="sub">月底帳上是負數會收到警告；連續 '+debtMax()+' 個月月底都是負數，公司就倒閉了。</p>');
  h+=card("股份與估值",'<div class="statline">'+stat2("公司估值",fmtMoney(valuation()))+stat2("你的股份",Math.round(G.equity*100)+"%")+stat2("你的身家",fmtMoney(valuation()*G.equity))+'</div><p class="sub">估值看近三個月收入、現金、產品、品牌與名聲。</p>');
  return h;
};
/* 擴建花費：從開公司到現在的累計 */
function capexCard(){
  var c=G.stats.capex,ks=c?CAPEX_KEYS.filter(function(k){return Math.round(c[k])>0;}):[];if(!ks.length)return "";
  var own=growOwn(),n=bigCount();
  return card("擴建花費（累計）",'<table class="settle">'+ks.map(function(k){return '<tr><td>'+FIN_NAMES[k]+'</td><td>'+fmtMoney(c[k])+'</td></tr>';}).join("")+'<tr class="total"><td>總共</td><td>'+fmtMoney(sum(ks,function(k){return c[k];}))+'</td></tr></table><p class="sub">'+
    [[own?own+" 塊地":"",G.floors>1?G.floors+" 層樓":"",n?n+" 種重要房間落成":""].filter(Boolean).join("、"),"這些錢變成了公司的空間，不算在要繳稅的獲利裡"].filter(Boolean).join("。")+'。</p>');
}
/* 投資款、股利、併購不算在營運裡，另外列在最下面 */
var FIN_OUT=["invest","div","ma"];
function finOp(f){var r={i:0,e:0};Object.keys(f).forEach(function(k){if(FIN_OUT.indexOf(k)>=0)return;if(f[k]>0)r.i+=f[k];else r.e-=f[k];});return r;}
/* 一個帳目下面的細項：[[名字, 金額]]。why 是 core.js 的 finWhy 記的；ui-ai4.js 會再加上 AI 事業的 */
function finSub(k,f,why,last){return Object.keys(why||{}).filter(function(x){return x.indexOf(k+"|")===0&&Math.round(why[x]);}).map(function(x){return [x.slice(k.length+1),why[x]];});}
function finTable(f,why,last){
  var keys=Object.keys(f).filter(function(k){return Math.round(f[k]);}).sort(function(a,b){return f[b]-f[a];});
  if(!keys.length)return '<p class="sub">還沒有收支。</p>';
  var O=finOp(f),tot=O.i-O.e,out=keys.filter(function(k){return FIN_OUT.indexOf(k)>=0;});keys=keys.filter(function(k){return FIN_OUT.indexOf(k)<0;});
  function row(n,v,c){return '<tr'+(c?' class="fin-sub"':"")+'><td>'+n+'</td><td class="'+(v<0?"neg":"pos")+'">'+(v>0?"+":"")+fmtMoney(v)+'</td></tr>';}
  function rows(k){
    var l=finSub(k,f,why,last).sort(function(a,b){return Math.abs(b[1])-Math.abs(a[1]);}),d=f[k]-sum(l,function(x){return x[1];});
    if(l.length&&Math.abs(d)>=1)l.push(["沒有記到名稱的",d]);return row(FIN_NAMES[k]||"其他",f[k])+l.map(function(x){return row(esc(x[0]),x[1],1);}).join("");
  }
  return '<table class="settle">'+keys.map(rows).join("")+'<tr class="total"><td>營運淨額</td><td>'+money(tot)+'</td></tr>'+(out.length?out.map(function(k){return row((FIN_NAMES[k]||"其他")+"（不算在營運裡）",f[k]);}).join("")+'<tr class="total"><td>手上的錢增減</td><td>'+money(tot+sum(out,function(k){return f[k];}))+'</td></tr>':"")+'</table>';
}
function finChart(hist){
  var W=300,H=120,pl=34,pr=6,pt=8,pb=18;
  var max=Math.max.apply(null,hist.map(function(x){return Math.max(x.inc,x.exp);}))*1.1||1;
  function X(i){return pl+(W-pl-pr)*i/Math.max(1,hist.length-1);}
  function Y(v){return pt+(H-pt-pb)*(1-v/max);}
  var grid="";for(var g=0;g<=3;g++){var v=max*g/3;grid+='<line x1="'+pl+'" x2="'+(W-pr)+'" y1="'+Y(v)+'" y2="'+Y(v)+'" stroke="#eadfcd" stroke-width="1"/><text x="'+(pl-4)+'" y="'+(Y(v)+3)+'" text-anchor="end">'+fmtMoney(v).replace("$","")+'</text>';}
  function line(key,col){return '<polyline fill="none" stroke="'+col+'" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" points="'+hist.map(function(x,i){return X(i)+","+Y(x[key]);}).join(" ")+'"/>'+
    hist.map(function(x,i){return '<circle cx="'+X(i)+'" cy="'+Y(x[key])+'" r="3" fill="'+col+'" stroke="#fffdf8" stroke-width="1.5"/>';}).join("");}
  var labels=hist.map(function(x,i){return (i%Math.ceil(hist.length/6)===0||i===hist.length-1)?'<text x="'+X(i)+'" y="'+(H-4)+'" text-anchor="middle">'+x.m+'月</text>':"";}).join("");
  var hits=hist.map(function(x,i){return '<rect x="'+(X(i)-12)+'" y="0" width="24" height="'+H+'" fill="transparent" data-tip="第 '+x.y+' 年 '+x.m+' 月｜收入 '+fmtMoney(x.inc)+'｜支出 '+fmtMoney(x.exp)+'｜淨額 '+fmtMoney(x.inc-x.exp)+'"/>';}).join("");
  return '<div class="legend"><span><i style="background:#2a78b8"></i>收入</span><span><i style="background:#cf6f35"></i>支出</span></div><div class="chart" onmousemove="chartTip(event,this)" onmouseleave="this.querySelector(\'.tip\').style.display=\'none\'"><svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="每月收入與支出">'+grid+line("inc","#2a78b8")+line("exp","#cf6f35")+labels+hits+'</svg><div class="tip"></div></div>';
}
function chartTip(e,el){
  var t=e.target.getAttribute&&e.target.getAttribute("data-tip"),tip=el.querySelector(".tip");
  if(!t){tip.style.display="none";return;}
  var p=t.split("｜");tip.innerHTML="<b>"+p[0]+"</b><br>"+p.slice(1).join("<br>");
  var r=el.getBoundingClientRect();tip.style.left=clamp(e.clientX-r.left,70,r.width-70)+"px";tip.style.top="-6px";tip.style.transform="translate(-50%,-100%)";tip.style.display="block";
}
ACT.loan=function(v){var e=takeLoan(+v);if(e)toast(e);else toast("借款 "+fmtMoney(+v)+" 入帳");UI.render();};
ACT.repay=function(v){var e=repayLoan(+v);if(e)toast(e);else toast("還款 "+fmtMoney(+v));UI.render();};

/* ---------- 市場 ---------- */
PANELS.market=function(){
  var h=card("市場風向",G.trend?'<p><span class="tag good-tag">正夯</span> '+CATS[G.trend.hot].name+'　<span class="tag bad-tag">退燒</span> '+CATS[G.trend.cold].name+'</p><p class="sub">每季換一次。正夯的類別市場大 35%，退燒的小 25%。市場期待（平均水準）目前約 '+expectation().toFixed(1)+' 分。</p>'+(sty("see",0)&&G.trendNext?'<p class="sub">數據預測下一季：<b>'+CATS[G.trendNext.hot].name+'</b> 會正夯，<b>'+CATS[G.trendNext.cold].name+'</b> 會退燒。</p>':""):"");
  var rows=CAT_KEYS.map(function(c){var mine=G.products.filter(function(p){return p.status==="live"&&p.cat===c;}),best=mine.length?Math.max.apply(null,mine.map(function(p){return p.score;})):0,rb=rivalTop(c);
    return '<tr><td>'+CATS[c].name+(catLockReason(c)?' <small>🔒</small>':"")+'</td><td>'+(best?best.toFixed(1):"—")+'</td><td>'+rb.str[c].toFixed(1)+'<small> '+esc(rb.name)+'</small></td><td>'+fmtNum(sum(mine,function(p){return p.users;}))+'</td></tr>';}).join("");
  h+=card("各類產品",'<table class="lt"><tr><th>類型</th><th>我們</th><th>對手最強</th><th>使用者</th></tr>'+rows+'</table>');
  var all=G.rivals.map(function(r){return {n:r.name,c:r.color,v:r.val,me:false};}).concat([{n:G.name,c:G.color,v:valuation(),me:true}]).sort(function(a,b){return b.v-a.v;});
  h+=card("業界估值排行",'<table class="lt">'+all.map(function(r,i){return '<tr class="'+(r.me?"me":"")+'"><td>'+(i+1)+'</td><td><i class="dot" style="background:'+r.c+'"></i> '+esc(r.n)+'</td><td>'+fmtMoney(r.v)+'</td></tr>';}).join("")+'</table>');
  h+=card("業界新聞",'<ul class="feed">'+G.news.slice(0,10).map(function(n){return '<li><small>'+dayText(n.d)+'</small>'+esc(n.t)+'</li>';}).join("")+'</ul>');
  return h;
};
function dayText(d){var m=Math.floor(d/MONTH_DAYS);return "第 "+(Math.floor(m/12)+1)+" 年 "+(m%12+1)+" 月";}

/* ---------- 目標 ---------- */
PANELS.goal=function(){
  var road=STAGES.map(function(S,i){return '<div class="step'+(i<G.stage?" done":i===G.stage?" now":"")+'"><span class="n">'+(i<G.stage?"✓":i+1)+'</span><span><b>'+S.name+'</b><br><small>'+S.desc+(G.stageY&&G.stageY[i-1]?"・達成於第 "+G.stageY[i-1].replace("."," 年 ")+" 月":"")+'</small></span></div>';}).join("");
  var h=card("成長之路",'<div class="steps road">'+road+'</div>'+(STAGES[G.stage+1]?btn("查看下一階條件","tab","office","ghost sm"):""));
  var got=Object.keys(G.ach).length;
  h+=card("成就 "+got+"/"+ACH.length,'<div class="ach-grid">'+ACH.map(function(a){var on=G.ach[a[0]];return '<div class="ach'+(on?" got":"")+'" title="'+esc(a[2])+'"><b>'+(on?"★ ":"")+a[1]+'</b><small>'+a[2]+'</small></div>';}).join("")+'</div>');
  h+=card("公司紀錄",'<table class="settle"><tr><td>完成外包案</td><td>'+G.stats.contracts+'</td></tr><tr><td>推出產品</td><td>'+G.stats.products+'</td></tr><tr><td>最高評分</td><td>'+(G.stats.bestScore||0).toFixed(1)+'</td></tr><tr><td>單一產品最多使用者</td><td>'+fmtNum(G.stats.maxUsers)+'</td></tr><tr><td>最高月收入</td><td>'+fmtMoney(G.stats.revenueBest)+'</td></tr><tr><td>經營時間</td><td>'+Math.floor(G.day/MONTH_DAYS)+' 個月</td></tr></table>');
  return h;
};

/* ---------- 事件與各種視窗 ---------- */
UI.showEvent=function(ev){
  var h='<div class="kicker">公司消息</div><h1 id="eventTitle" style="font-size:24px">'+esc(ev.title)+'</h1><p>'+esc(ev.text)+'</p>'+
    ev.choices.map(function(c,i){return '<button class="choice" data-act="evChoice" data-v="'+i+'">'+esc(c.t)+(c.sub?'<small>'+esc(c.sub)+'</small>':"")+'</button>';}).join("");
  UI.curEvent=ev;
  $("eventBody").innerHTML=h;openOverlay("eventOverlay");sfx(ev.snd&&SFX[ev.snd]?ev.snd:"event");
};
ACT.evChoice=function(v){
  var ev=UI.curEvent;if(!ev)return;
  var msg=evSrc(ev.title,function(){return ev.choices[+v].fn();});UI.curEvent=null;
  closeOverlay("eventOverlay");if(msg){toast(msg);HOOK.log(ev.title+"："+msg,"");}
  UI.render();
};
function confirmBox(title,text,yes){
  $("eventBody").innerHTML='<div class="kicker">確認</div><h1 id="eventTitle" style="font-size:23px">'+esc(title)+'</h1><p>'+esc(text)+'</p><div class="btnrow">'+btn("取消","cbNo","","ghost")+btn("確定","cbYes","","danger")+'</div>';
  UI.cb=yes;openOverlay("eventOverlay");
}
ACT.cbYes=function(){closeOverlay("eventOverlay");var f=UI.cb;UI.cb=null;if(f)f();};
ACT.cbNo=function(){closeOverlay("eventOverlay");UI.cb=null;};
UI.showLaunch=function(q){
  var p=G.products.filter(function(x){return x.id===q.pid;})[0];if(!p)return false;
  var t=p.score>=8.5?"大獲好評！":p.score>=7?"評價不錯！":p.score>=5.5?"評價普通":"評價不太好……";
  $("reportBody").innerHTML='<div class="kicker">新品上市・'+CATS[p.cat].name+'</div><div class="big-score">'+scoreBadge(p.score)+'</div><h1 id="reportTitle">「'+esc(p.name)+'」'+t+'</h1>'+
    '<div class="reviews">'+q.reviews.map(function(r){return '<div class="review"><b>'+r.score.toFixed(1)+'</b><span><small>'+r.src+'</small>'+r.text+'</span></div>';}).join("")+'</div>'+
    '<p class="sub">上市首日 '+fmtNum(p.users)+" 位使用者，市場潛力約 "+fmtNum(potential(p))+" 人。對手同類最強 "+rivalBest(p.cat).toFixed(1)+' 分。</p><button class="big-btn" data-act="repOk">'+(p.score>=6?"太好了":"知道了")+'</button>';
  openOverlay("reportOverlay");sfx(p.score>=6?"launch":"sad");
  return true;
};
/* 月結寫的客戶數，AI 公司在 ui-ai4.js 換成付費客戶 */
function repWho(R){return "使用者 "+fmtNum(R.users);}
UI.showMonth=function(){
  var R=G.lastReport;if(!R)return false;
  var O=finOp(R.fin),net=O.i-O.e;
  $("reportBody").innerHTML='<div class="kicker">月結報告</div><h1 id="reportTitle">第 '+R.y+" 年 "+R.m+' 月</h1>'+
    '<div class="statline">'+stat2("收入",fmtMoney(O.i))+stat2("支出",fmtMoney(O.e))+stat2("淨額",money(net))+'</div>'+finTable(R.fin,R.why,1)+
    '<p class="sub">員工 '+R.staff+" 人・"+repWho(R)+"・估值 "+fmtMoney(R.val)+"・帳上 "+fmtMoney(R.money)+'</p>'+
    (R.warn?'<div class="alert-item">'+esc(R.warn)+'</div>':"")+(G.month===1?'<p class="sub">新的一年開始了，市場期待更高、對手也變強了。</p>':"")+
    '<button class="big-btn" data-act="repOk">繼續</button>';
  openOverlay("reportOverlay");sfx(net>=0?"cash":"sad");
  return true;
};
UI.showStage=function(n){
  var S=STAGES[n],un=[];
  un=stageSpace(n);
  var rooms=ROOM_KEYS.filter(function(t){return ROOMS[t].stage===n&&roomBiz(t);}).map(function(t){return ROOMS[t].name;});
  $("reportBody").innerHTML='<div class="kicker">公司升級</div><div class="promo-badge">★ ★ ★</div><h1 id="reportTitle">'+(n===4&&G.stock?"敲鐘上市！":"成為「"+S.name+"」")+'</h1><p>'+S.desc+'</p>'+
    (un.length?'<p class="sub">'+un.join("、")+'。</p>':"")+(rooms.length?'<p class="sub">可以蓋：'+rooms.join("、")+'</p>':"")+
    (n===3?'<p class="sub">可以做「旗艦」規模的產品，也能接超大型案子。</p>':"")+
    (n===4&&G.stock?'<p class="sub">上市募得大筆資金，你還持有 '+Math.round(G.equity*100)+'% 股份。接下來可以自由經營，挑戰業界第一！</p>':"")+
    '<button class="big-btn" data-act="repOk">'+(n===4&&G.stock?"繼續經營":"太棒了")+'</button>';
  openOverlay("reportOverlay");sfx("fanfare");
  return true;
};
ACT.repOk=function(){closeOverlay("reportOverlay");UI.render();};
UI.gameOver=function(){
  $("reportBody").innerHTML='<div class="kicker">公司倒閉</div><h1 id="reportTitle">撐不下去了</h1><p>連續兩個月月底都是負債，'+esc(G.name)+' 只好結束營業。你經營了 '+Math.floor(G.day/MONTH_DAYS)+' 個月，最高做到「'+STAGES[G.stage].name+'」。</p>'+
    '<button class="big-btn" data-act="newGame">重新創業</button><button class="btn ghost" style="width:100%;margin-top:8px" data-act="menuLoad">讀取存檔</button>';
  openOverlay("reportOverlay");G.paused=true;sfx("sad");
};

/* ---------- 主選單 ---------- */
UI.menu=function(view){
  view=view||"main";
  var h="",started=G&&G.started&&!G.over;
  if(view==="main"){
    var a=slotInfo("auto");
    h=(started?"":'<img class="cover" src="assets/cover.webp" width="1344" height="1792" alt="遊戲封面：夕陽下，提著公事包的年輕人站在一棟老舊紅磚樓前">')+'<div class="title-logo"><span class="cross" style="background:var(--accent-soft);color:#d98a52">'+icon("logo")+'</span><h1>白日夢想家</h1><p>從三人工作室到百年傳奇企業</p></div><div class="menu-list">'+
      (started?'<button class="menu-btn primary" data-act="menuClose">繼續經營<small>'+esc(G.name)+"・第 "+G.year+" 年 "+G.month+' 月</small></button>':"")+
      (!started&&a?'<button class="menu-btn primary" data-act="menuCont">繼續上次進度<small>'+esc(a.name)+"・第 "+a.year+" 年 "+a.month+' 月</small></button>':"")+
      '<button class="menu-btn'+(started||a?"":" primary")+'" data-act="newGame">新遊戲<small>成立一間新公司</small></button>'+
      '<button class="menu-btn" data-act="menuView" data-v="save">存檔與讀檔</button>'+
      '<button class="menu-btn" data-act="menuView" data-v="settings">設定</button>'+
      '<button class="menu-btn" data-act="menuView" data-v="help">怎麼玩</button></div>';
  }else if(view==="save"){
    h='<div class="menu-head"><button class="btn ghost sm" data-act="menuView" data-v="main" style="margin:0">←</button><h2>存檔與讀檔</h2></div>';
    SAVE_SLOTS.forEach(function(s){
      var inf=slotInfo(s),au=!!SLOT_NAME[s];if(au&&s!=="auto"&&!inf)return;
      h+='<div class="item save-slot"><span class="who"><b>'+(SLOT_NAME[s]||"存檔 "+s)+'</b><small>'+(inf&&inf.broken?"檔案損壞，請改讀其他存檔":inf?esc(inf.name)+"・第 "+inf.year+" 年 "+inf.month+" 月・"+STAGES[inf.stage||0].name+"・"+new Date(inf.t).toLocaleString("zh-TW"):"空的")+'</small></span>'+
        '<span class="price">'+(!au&&started?btn("存到這裡","saveSlot",s,"sm"):"")+(inf?(inf.broken?"":btn("讀取","loadSlot",s,"ghost sm"))+(au?"":btn("刪除","delSlot",s,"ghost sm")):"")+'</span></div>';
    });
    h+='<div class="btnrow">'+btn("匯出存檔檔案","export","","ghost",!started)+btn("匯入存檔檔案","import","","ghost")+'</div><p class="sub">進度存在這台電腦的瀏覽器裡，每天結束會自動存檔，另外保留月初與年初各一份。換電腦前先匯出。</p>';
  }else if(view==="settings"){
    h='<div class="menu-head"><button class="btn ghost sm" data-act="menuView" data-v="main" style="margin:0">←</button><h2>設定</h2></div>'+
      '<label class="slider"><span>音樂</span><input type="range" min="0" max="1" step=".05" value="'+SETTINGS.music+'" data-set="music"><b>'+Math.round(SETTINGS.music*100)+'</b></label>'+
      '<label class="slider"><span>音效</span><input type="range" min="0" max="1" step=".05" value="'+SETTINGS.sfx+'" data-set="sfx"><b>'+Math.round(SETTINGS.sfx*100)+'</b></label>'+
      '<label class="slider"><span>環境音</span><input type="range" min="0" max="1" step=".05" value="'+SETTINGS.amb+'" data-set="amb"><b>'+Math.round(SETTINGS.amb*100)+'</b></label>';
  }else if(view==="help"){
    h='<div class="menu-head"><button class="btn ghost sm" data-act="menuView" data-v="main" style="margin:0">←</button><h2>怎麼玩</h2></div><div class="steps">'+
      [["一天的節奏","週一到週五 9 點上班、12 點午餐、18 點下班（可以改加班）。週末休息。月底發薪水、付房租。"],
       ["接外包案","「專案」裡有客戶的邀約，接下來員工就會開始做。期限內做完才拿得到全額。業務人員會帶來更多案子。"],
       ["做自家產品","按「開發新產品」，選類型、客群和規模。上市後每天都有收入，但會慢慢變舊，記得推出新版本。"],
       ["員工","每種職位產出不同點數：工程師→技術、設計師→設計、業務→案源、行銷→熱度與品牌、客服→處理使用者問題。累了、薪水太低、士氣差都會影響表現，甚至離職。"],
       ["辦公室","按地圖左下角的「建造」，自己圍房間、裝門、放辦公桌。有幾張走得到的桌子，就有幾個座位。再點房間指定用途：會議室讓你接大案子，茶水間和休憩室讓大家不那麼累。房間的效果看面積和裡面的家具，點房間就看得到怎麼算、還缺什麼。外牆可以裝窗戶，盆栽和裝飾讓辦公室分數更高。合得來的房間放在隔壁會有加成，太吵的別放在需要安靜的旁邊，到「辦公室」的「佈局」可以看。"],
       ["公司園區","成為跨國企業後，到「辦公室」的「園區」買地蓋大樓。大樓也要挑鄰居：清單上的綠色標籤就是合得來的。蓋好訪客中心可以開放參觀，三顆星之後能蓋地標。"],
       ["升級公司","達成員工數、名聲、收入等條件後，到「辦公室」升級，可以買更多土地、開放新的房間用途。土地越大，每月租金越高。"],
       ["目標","一路升級到「上市集團」敲鐘上市！月底連續兩個月負債就會倒閉。"]].map(function(s,i){return '<div class="step"><span class="n">'+(i+1)+'</span><span><b>'+s[0]+'</b><br>'+s[1]+'</span></div>';}).join("")+
      '</div><p class="sub">快捷鍵：空白鍵暫停、1／2／3 切換速度、B 建造。建造時 R 轉向、Ctrl+Z 復原、Ctrl+Y 重做、Esc 取消。點地圖上的位置會放大，按「全區」看整層。拖曳移動、滾輪縮放。</p>';
  }
  else if(UI.VIEWS[view])h=UI.VIEWS[view](started);
  $("menuBody").innerHTML=h;UI.menuNow=view;
  document.querySelector(".menu-sheet").classList.toggle("is-main",view==="main");document.querySelector(".menu-sheet").classList.toggle("has-cover",view==="main"&&!started);
  $("menuBody").querySelectorAll("[data-set]").forEach(function(inp){inp.oninput=function(){SETTINGS[inp.dataset.set]=+inp.value;inp.nextElementSibling.textContent=Math.round(inp.value*100);saveSettings();applyVolume();};});
  openOverlay("menuOverlay");
};
ACT.menuView=function(v){UI.menu(v);};
ACT.menuClose=function(){closeOverlay("menuOverlay");};
ACT.menuCont=function(){var e=loadGame("auto");if(e){toast(e);return;}afterLoad();};
ACT.saveSlot=function(v){function go(){var e=saveGame(v);toast(e||"已存檔");UI.menu("save");}var o=slotInfo(v);if(o&&!o.broken)confirmBox("覆蓋存檔 "+v+"？","原本是「"+o.name+"」第 "+o.year+" 年 "+o.month+" 月，覆蓋後就找不回來了。",go);else go();};
ACT.delSlot=function(v){confirmBox("刪除存檔 "+v+"？","刪掉後就找不回來了。",function(){deleteSave(v);UI.menu("save");});};
ACT.loadSlot=function(v){var e=loadGame(v);if(e){toast(e);return;}afterLoad();toast("讀取完成");};
ACT.export=function(){var e=exportSave();if(e)toast(e);};
ACT.import=function(){$("importFile").click();};
ACT.menuLoad=function(){closeOverlay("reportOverlay");UI.menu("save");};
ACT.newGame=function(){closeOverlay("menuOverlay");closeOverlay("reportOverlay");UI.startScreen();};
function afterLoad(){
  ["menuOverlay","reportOverlay","eventOverlay","productOverlay","startOverlay"].forEach(closeOverlay);
  OFF.people=[];OFF.view=0;OFF.seatAll=true;OFF.staticKey="";MAIN.skip=false;
  UI.insp=null;UI.floor=1;UI.view={};UI.setTab("home");fitCamera();UI.hud();if(UI.afterLoad)UI.afterLoad();
  setTicker(G.log.length?G.log[0].msg:"歡迎回來！","");
}

/* ---------- 開新局 ---------- */
UI.startScreen=function(){
  var sel={color:"sun",style:"tech",diff:"normal"};
  $("colorRow").innerHTML=BRAND_COLORS.map(function(k){return '<button type="button" data-color="'+k.id+'" aria-label="'+k.name+'" title="'+k.name+'" style="background:'+k.c+'"'+(k.id===sel.color?' class="on"':'')+'></button>';}).join("");
  var tones=["#bcd6ea","#f3cdd9","#f4dea4","#f6cfb0","#c3e3d3","#cfe0f2","#e6e0c8","#f3dfa6","#d9d0ea","#f6c9d2"];
  $("styleGrid").innerHTML=Object.keys(START_STYLES).map(function(k,i){var s=START_STYLES[k];return '<button type="button" class="spec-card'+(k===sel.style?" on":"")+'" data-style="'+k+'"><span class="ic" style="background:'+tones[i%tones.length]+'">'+icon(s.ic)+'</span><b>'+s.name+'</b><small>'+(s.tag||s.pro)+'</small></button>';}).join("");
  function detail(){var s=START_STYLES[sel.style];$("styleDetail").innerHTML="<b>"+s.name+"</b>："+s.d+"開局團隊："+s.team.map(function(r){return ROLES[r].name;}).join("、")+'<br><span class="pro">優點：'+s.pro+'</span>'+(s.tag?"<br>":"　")+'<span class="con">缺點：'+s.con+'</span>';}
  detail();
  $("colorRow").onclick=function(e){var b=e.target.closest("[data-color]");if(!b)return;sel.color=b.dataset.color;$("colorRow").querySelectorAll("button").forEach(function(x){x.classList.toggle("on",x===b);});};
  $("styleGrid").onclick=function(e){var b=e.target.closest("[data-style]");if(!b)return;sel.style=b.dataset.style;$("styleGrid").querySelectorAll(".spec-card").forEach(function(x){x.classList.toggle("on",x===b);});detail();};
  $("diffRow").onclick=function(e){var b=e.target.closest("[data-diff]");if(!b)return;sel.diff=b.dataset.diff;$("diffRow").querySelectorAll("button").forEach(function(x){x.classList.toggle("on",x===b);});};
  $("btnStartBack").onclick=function(){closeOverlay("startOverlay");UI.menu("main");};
  $("btnStart").onclick=function(){
    var nm=($("corpName").value||"").trim()||"白日夢想家";
    newGame({name:nm,color:sel.color,style:sel.style,diff:sel.diff});
    closeOverlay("startOverlay");afterLoad();startMusic();
    G.paused=false;autosave();
    toast("歡迎來到 "+G.name+"！先到「專案」接第一個案子吧");
  };
  openOverlay("startOverlay");
  setTimeout(function(){$("corpName").focus();},50);
};

/* ---------- 共用：記錄、提示、成就 ---------- */
function setTicker(msg,kind){var el=$("tickerMsg");el.textContent=msg;el.className="msg"+(kind?" "+kind:"");}
var toastTimer=null;
function toast(msg){var t=$("toast");t.textContent=msg;t.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(function(){t.classList.remove("show");},2600);}
HOOK.log=function(msg,kind){
  if(!G||G.demo)return;
  G.log.unshift({t:G.month+"/"+((G.dom-1)%MONTH_DAYS+1)+" "+DOW[G.dow],msg:msg,kind:kind||""});
  if(G.log.length>80)G.log.pop();
  setTicker(msg,kind==="bad"?"bad":kind==="good"?"good":"");
};
HOOK.toast=function(m){toast(m);};
HOOK.sfx=function(n){if(!G.demo)sfx(n);};
HOOK.ach=function(a){toast("🏆 成就解鎖：「"+a[1]+"」");sfx("fanfare");HOOK.log("成就解鎖：「"+a[1]+"」— "+a[2],"good");};
