"use strict";
/* ================= 介面擴充（一）：分頁與卡片 =================
   沿用 ui.js 的 card / btn / bar / ACT。每個分頁最多分成幾個小頁，用 UI.view[分頁] 記住。 */
TABS.splice(2,0,["org","組織","crown"]);
TABS.push(["world","全球","globe"],["corp","集團","tree"],["story","公司史","book"]);
OUT_NAME.rp="研究";OUT_COLOR.rp="#6fb0c4";
UI.down=false;UI.more={};UI.cmp=[];
document.addEventListener("pointerdown",function(){UI.down=true;},true);
["pointerup","pointercancel"].forEach(function(n){document.addEventListener(n,function(){setTimeout(function(){UI.down=false;},60);},true);});
/* 正在按按鈕或填欄位時先不要重畫，不然會按不到 */
UI.busy=function(){var a=document.activeElement;return UI.down||!!(a&&/INPUT|TEXTAREA|SELECT/.test(a.tagName)&&a.closest("aside.side"));};
(function(){
  var r0=UI.render;
  UI.render=function(){
    if(!G)return;memoClear();
    var a=document.activeElement,f=a&&a.dataset&&a.dataset.act?[a.dataset.act,a.dataset.v||""]:null;r0();
    if(f&&!document.contains(a)){var n=[].filter.call(document.querySelectorAll("aside.side [data-act]"),function(x){return x.dataset.act===f[0]&&(x.dataset.v||"")===f[1];})[0];if(n)n.focus({preventScroll:true});}
  };
})();
/* 一般操作：fn 回傳錯誤訊息或空字串 */
function act(name,fn,ok,snd){ACT[name]=function(v,el){var e=fn(v,el);memoClear();if(e){toast(e);sfx("error");}else{if(ok)toast(typeof ok==="function"?ok(v):ok);sfx(snd||"click");}UI.render();if(UI.dlgR&&$("productOverlay").classList.contains("show"))UI.dlgR();};}
function views(tab,list){
  var cur=UI.view[tab];if(!list.some(function(x){return x[0]===cur;}))cur=UI.view[tab]=list[0][0];
  return '<div class="seg vseg" role="tablist">'+list.map(function(x){return '<button role="tab" aria-selected="'+(x[0]===cur)+'" class="'+(x[0]===cur?"on":"")+'" data-act="sv" data-v="'+tab+":"+x[0]+'">'+x[1]+'</button>';}).join("")+'</div>';
}
ACT.sv=function(v){var a=v.split(":");UI.view[a[0]]=a[1];if(UI.tab!==a[0])UI.setTab(a[0]);else UI.render();};
function item(name,sub,right,ic,extra){return '<div class="item'+(extra?" "+extra:"")+'">'+(ic||"")+'<span class="who"><b>'+name+'</b>'+(sub?'<small>'+sub+'</small>':"")+'</span>'+(right?'<span class="price">'+right+'</span>':"")+'</div>';}
function icBox(k,bg){return '<span class="ic" style="background:'+(bg||"#fdf0d6")+'">'+icon(k)+'</span>';}
function pline(n,v,t,c){return '<div class="pline"><span>'+n+'</span>'+bar(v,100,c||lvlColor(v))+'<small>'+(t==null?Math.round(v):t)+'</small></div>';}
function sub(t,c){return '<p class="sub'+(c?" "+c:"")+'">'+t+'</p>';}
function sel(act,opts,cur,label){return '<select class="psel" data-sel="'+act+'" aria-label="'+esc(label||"選擇")+'">'+opts.map(function(o){return '<option value="'+esc(String(o[0]))+'"'+(String(o[0])===String(cur)?" selected":"")+'>'+esc(o[1])+'</option>';}).join("")+'</select>';}
document.addEventListener("change",function(e){var s=e.target.closest&&e.target.closest("[data-sel]");if(!s)return;var f=ACT[s.dataset.sel],v=s.value;s.blur();if(f)f(v,s);});
/* 小折線圖，附文字摘要 */
function spark(a,col,fmt){
  if(a.length<2)return sub("資料還不夠畫圖。");
  var W=300,H=70,mn=Math.min.apply(null,a),mx=Math.max.apply(null,a),d=mx-mn||1,p=a.map(function(v,i){return (4+(W-8)*i/(a.length-1)).toFixed(1)+","+(H-8-(H-16)*(v-mn)/d).toFixed(1);}).join(" ");
  return '<svg class="spark" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="走勢"><polyline points="'+p+'" fill="none" stroke="'+(col||"#2a78b8")+'" stroke-width="2"/></svg>'+sub("最低 "+fmt(mn)+"・最高 "+fmt(mx)+"・目前 "+fmt(a[a.length-1]));
}
/* 清單太長時分段顯示 */
function longList(key,arr,fn,n){n=n||30;var m=UI.more[key]||n;return arr.slice(0,m).map(fn).join("")+(arr.length>m?'<div class="btnrow">'+btn("再顯示 "+Math.min(n,arr.length-m)+" 筆（共 "+arr.length+"）","moreList",key+":"+(m+n),"ghost sm")+'</div>':"");}
ACT.moreList=function(v){var a=v.split(":");UI.more[a[0]]=+a[1];UI.render();if(UI.dlgR&&$("productOverlay").classList.contains("show"))UI.dlgR();};

/* ---------- 共用對話框 ---------- */
UI.dlg=function(kick,title,render,foot,wide){
  UI.dlgR=function(){
    var b=$("productBody"),y=b.scrollTop;b.innerHTML='<div class="kicker">'+kick+'</div><h1 id="prodTitle" style="font-size:24px">'+title+'</h1>'+render();b.scrollTop=y;
    $("productFoot").innerHTML=(foot?(typeof foot==="function"?foot():foot):"")+'<button class="big-btn" data-act="dlgX">關閉</button>';if(UI.dlgAfter)UI.dlgAfter();
  };
  UI.dlgAfter=null;$("productOverlay").querySelector(".sheet").classList.toggle("wide",!!wide);UI.dlgR();$("productBody").scrollTop=0;openOverlay("productOverlay");
};
ACT.dlgX=function(){UI.dlgR=null;UI.dlgAfter=null;UI.mapOn=false;closeOverlay("productOverlay");$("productOverlay").querySelector(".sheet").classList.remove("wide");UI.render();};

/* ================= 總覽 ================= */
var _home=PANELS.home;
PANELS.home=function(){
  var E=ECON[G.econ.k],h="",wk=WX[G.wx]||"晴",S=scenOf();
  var top='<div class="chips world-chips"><button class="tag" data-act="sv" data-v="market:wind">'+icon("wind","s")+' '+E.name+'</button><button class="tag" data-act="sv" data-v="market:wind">'+icon("bulb","s")+' '+eraNow().name+'</button><span class="tag">'+wk+'</span>'+(G.gev?'<span class="tag bad-tag">'+GEV[G.gev.id].name+(G.gev.st==="warn"?"（預警）":"")+'</span>':"")+'</div>';
  if(S)h+=card("劇本："+S.name,sub(S.goal)+(G.scen.st==="on"?sub("期限：第 "+S.limit+" 年結束"):'<p class="advice '+(G.scen.st==="win"?"good":"bad")+'">'+(G.scen.st==="win"?"已完成！":"沒有達成，仍可繼續經營")+'</p>'));
  if(G.week){var wi=weekInfo(G.week.t);h+=card("本週挑戰",sub("目標："+wi.goal.n+"，第 "+wi.years+" 年結束時結算。目前 "+fmtNum(wi.goal.f())+" 分"));}
  if(G.pin.length)h+=card("釘選",G.pin.map(pinRow).join(""));
  var ad=advisors().slice(0,4);
  if(ad.length)h+=card("顧問提醒",ad.map(advRow).join("")+'<div class="btnrow">'+btn("看全部","sv","org:adv","ghost sm")+'</div>');
  return top+h+_home();
};
function advRow(a){return '<div class="item adv lv'+a.lv+'"><span class="who"><small class="adv-who">'+a.who+'</small><b>'+esc(a.t)+'</b><small>原因：'+esc(a.why)+'</small><small>好處：'+esc(a.eff)+'</small></span><span class="price">'+btn("處理","advGo",a.tab,"ghost sm")+'</span></div>';}
ACT.advGo=function(t){var m={client:"proj:client",org:"org:dept",money:"money:flow",market:"market:"+(UI.view.market||"wind"),lab:"lab:pat",world:"world:map",office:"office:floor"};if(m[t])ACT.sv(m[t]);else UI.setTab(t);};
function pinRow(k){
  var a=k.split(":"),x;
  if(a[0]==="s"){x=findStaff(+a[1]);return x?'<div class="item link" data-act="pickStaff" data-v="'+x.id+'"><span class="who"><b>'+esc(x.name)+'</b><small>'+ROLES[x.role].name+"・能力 "+x.skill+"・士氣 "+Math.round(x.mor)+'</small></span></div>':"";}
  if(a[0]==="p"){x=productById(+a[1]);return x?'<div class="item link" data-act="tab" data-v="prod"><span class="who"><b>'+esc(x.name)+'</b><small>'+(x.status==="live"?fmtNum(x.users)+" 人・每天 "+fmtMoney(dailyRev(x))+"・"+phaseOf(x):"已結束")+'</small></span></div>':"";}
  if(a[0]==="c"){x=G.world[a[1]];return x?'<div class="item link" data-act="ctry" data-v="'+a[1]+'"><span class="who"><b>'+COUNTRIES[a[1]].name+'</b><small>'+fmtNum(x.users)+" 人・上月 "+fmtMoney(x.last)+'</small></span></div>':"";}
  return "";
}
ACT.pin=function(v){var i=G.pin.indexOf(v);if(i>=0)G.pin.splice(i,1);else{if(G.pin.length>=8){toast("最多釘選 8 個");return;}G.pin.push(v);}UI.render();};
function pinBtn(k){return btn(G.pin.indexOf(k)>=0?"取消釘選":"釘選","pin",k,"ghost sm");}

/* ================= 專案與客戶 ================= */
var _proj=PANELS.proj;
PANELS.proj=function(){
  var v=views("proj",[["run","專案"],["offer","案子 "+G.offers.length],["client","客戶"]]),cur=UI.view.proj,h=_proj();
  if(cur==="client")return v+clientPanel();
  var i=h.lastIndexOf('<div class="card');
  return v+(cur==="offer"?offerPanel():h.slice(0,i));
};
function offerPanel(){
  var cap=4+G.stage,n=G.projects.filter(function(p){return p.kind==="contract";}).length;
  return card("外包案邀約",(G.offers.length?G.offers.map(function(o){
    var e=offerBlock(o,!!o.bid),c=clientBy(o.client),need=Object.keys(o.need).map(function(t){return OUT_NAME[t]+" "+fmtNum(o.need[t]);}).join("・");
    return '<div class="proj"><div class="proj-head"><b>'+esc(o.client)+"・"+esc(o.name)+'</b><span class="price">'+fmtMoney(o.pay)+'</span></div><div class="sub">'+CSIZE[o.size].name+"・"+INDS[o.ind]+"・"+need+"・"+o.days+" 天・"+o.expire+' 天後失效</div><div class="sub">需要職位：'+needRoles(o)+'</div>'+(missRoles(o)?'<p class="advice warn">⚠ 目前沒有'+missRoles(o)+'</p>':"")+
      '<div class="sub">'+CLIENT_P[o.p].name+"（"+CLIENT_P[o.p].desc+"）"+(c?"・信任 "+Math.round(c.trust):"・新客戶")+"・品質要 "+Math.round(o.minQ)+'</div>'+
      (o.bid?'<div class="sub warn-t">公開招標：連你共 '+(o.bid+1)+" 家，最強對手 "+esc(o.rv)+'</div>':o.term!=="std"?'<div class="sub good-t">條件：'+TERMS[o.term].name+'</div>':"")+(e?'<div class="sub bad-t">'+e+'</div>':"")+
      '<div class="btnrow">'+(o.bid?btn("準備投標","bidDlg",o.id,"sm",!!e):btn("接案","acceptO",o.id,"sm",!!e)+btn("談條件","termDlg",o.id,"ghost sm"))+btn("婉拒","declineO",o.id,"ghost sm")+'</div></div>';}).join(""):sub("目前沒有新案子。業務人員會帶來更多、更大的案子。"))+
    sub("進行中 "+n+"/"+cap+" 件・案源點數還剩 "+Math.floor(G.leads)+"（業務每天的業績會存進來，每 "+Math.round(leadCost(0))+" 點換一個小案子）"));
}
function clientPanel(){
  var l=G.clients.slice().sort(function(a,b){return b.trust-a.trust;}),t=topClientShare(),R=G.recv;
  return card("客戶關係",'<div class="statline">'+stat2("客戶",l.length)+stat2("維護合約",fmtMoney(maintMonthly())+"/月")+stat2("應收",fmtMoney(sum(R,function(x){return x.v;})))+'</div>'+
      (t[0]&&t[1]>.45?'<p class="advice warn">「'+esc(t[0].name)+'」占外包收入 '+pct(t[1])+"，太依賴單一客戶。</p>":"")+
      (l.length?longList("cl",l,function(c){return '<div class="item"><span class="who"><b>'+esc(c.name)+'</b><small>'+INDS[c.ind]+"・"+CLIENT_P[c.p].name+"・"+PAYH[c.pay].name+"・完成 "+c.done+" 件・累計約 "+fmtMoney(c.rev)+(c.maint?"・維護合約剩 "+c.maint.left+" 個月":"")+'</small>'+pline("信任",c.trust)+pline("滿意",c.sat)+'</span></div>';},12):sub("完成案子後，客戶會記在這裡。信任越高，越常回來找你、給的條件越好。")))+
    card("客戶產業經驗",IND_KEYS.filter(function(k){return G.ind[k];}).sort(function(a,b){return G.ind[b]-G.ind[a];}).map(function(k){return pline(INDS[k],G.ind[k],null,"var(--bar-info)");}).join("")+sub("做越多同產業的案子，報酬越高，相關產品評分也會加分。"));
}
function offerById(id){return G.offers.filter(function(o){return o.id===+id;})[0];}
ACT.termDlg=function(id){UI.dlg("合約條件","怎麼談這個案子？",function(){var o=offerById(id);if(!o)return sub("案子已經不在了。");return sub(esc(o.client)+"・"+esc(o.name)+"・總價 "+fmtMoney(o.pay))+Object.keys(TERMS).map(function(k){var T=TERMS[k],no=(T.min||0)>o.size;return '<button class="choice'+(o.term===k?" on":"")+'" data-act="setTerm" data-v="'+id+":"+k+'"'+(no?" disabled":"")+'>'+T.name+'<small>'+T.desc+(no?"（案子太小）":"")+'</small></button>';}).join("");});};
act("setTerm",function(v){var a=v.split(":");return setTerm(+a[0],a[1]);});
ACT.bidDlg=function(id){
  UI.bid={price:0,fast:false,q:0};
  UI.dlg("公開招標","準備投標書",function(){
    var o=offerById(id),b=UI.bid;if(!o)return sub("這個案子已經結束招標。");
    function r(k,l){return '<div class="diff">'+l.map(function(x){return '<button type="button" class="'+(b[k]===x[0]?"on":"")+'" data-act="bidSet" data-v="'+k+":"+x[0]+'">'+x[1]+'<small>'+x[2]+'</small></button>';}).join("")+'</div>';}
    return sub(esc(o.client)+"・"+esc(o.name)+"。客戶屬於「"+CLIENT_P[o.p].name+"」。")+'<div class="mini strong">報價</div>'+r("price",[[-2,"搶標","−12%"],[0,"照預算","±0"],[2,"高價","+12%"]])+'<div class="mini strong">期限</div>'+r("fast",[[false,"照常",o.days+" 天"],[true,"提早交",Math.max(5,Math.round(o.days*.85))+" 天"]])+
      '<div class="mini strong">品質承諾</div>'+r("q",[[0,"照標準","要 "+Math.round(o.minQ)],[1,"加強","要 "+Math.round(o.minQ+5)],[2,"頂級","要 "+Math.round(o.minQ+10)]])+'<div class="spec-detail">得標機率約 <b>'+pct(bidChance(o,b))+'</b>，得標後實收 '+fmtMoney(o.pay*(1+b.price*.06))+"。沒得標不用付錢。</div>";
  },function(){return btn("送出投標","bidGo",id,"",!offerById(id));});
};
ACT.bidSet=function(v){var a=v.split(":");UI.bid[a[0]]=a[1]==="true"?true:a[1]==="false"?false:+a[1];UI.dlgR();};
ACT.bidGo=function(id){askMissing(offerById(id),function(){var e=placeBid(+id,UI.bid);if(e&&e!=="lost"){toast(e);sfx("error");return;}ACT.dlgX();toast(e==="lost"?"這次沒得標":"得標了！");sfx(e==="lost"?"sad":"deal");UI.render();});};

/* ================= 組織 ================= */
PANELS.org=function(){
  var v=views("org",[["dept","部門"],["cul","文化"],["adv","顧問"],["auto","自動化"]]),c=UI.view.org;
  if(c==="cul")return v+culturePanel();if(c==="auto")return v+autoPanel();
  if(c==="adv"){var a=advisors();return v+card("顧問團隊",a.length?a.map(advRow).join(""):sub("目前沒有需要特別注意的事。"));}
  var rs=ROLE_KEYS.filter(function(r){return staffOf(r).length;});
  return v+card("組織能力",'<div class="statline">'+stat2("組織能力",orgScore())+stat2("官僚程度",Math.round(bureau()))+stat2("主管覆蓋",pct(mgrCover()))+'</div>'+sub("主管、營運、高階主管和制度會提高組織能力；公司太大又沒人協調就會變官僚，全公司產出跟著下降。升級到"+STAGES[5].name+"以上時會看這個數字。"))+
    card("部門",rs.map(function(r){
      var n=staffOf(r).length,m=mgrOf(r),R=ROLES[r],g=G.dgoal[r]||"none",sp=m?mgrSpan(m):0;
      return '<div class="proj"><div class="proj-head">'+roleChip(r)+'<b>'+R.name+' '+n+' 人</b><span class="price">產出 ×'+deptMult(r).toFixed(2)+'</span></div>'+
        sub(m?"主管 "+esc(m.name)+"（"+MGR_STYLES[m.style].name+"："+MGR_STYLES[m.style].desc+"）・能帶 "+sp+" 人"+(n>sp?'<span class="bad-t">，已經超過</span>':""):n>6?'<span class="bad-t">人數變多，需要主管</span>':"還沒有主管")+(R.support?pline("夠用程度",cov(r)*100,pct(cov(r))):"")+
        '<div class="frow">'+sel("deptGoal",Object.keys(DEPT_GOALS).map(function(k){return [r+":"+k,"目標："+DEPT_GOALS[k].name+"（"+DEPT_GOALS[k].desc+"）"];}),r+":"+g,"部門目標")+(m?btn("解除主管","demote",r,"ghost sm"):btn("選主管","mgrDlg",r,"sm"))+'</div></div>';}).join("")+
      sub("還沒開放的職位："+(ROLE_KEYS.filter(function(r){return openRoles().indexOf(r)<0;}).map(function(r){return ROLES[r].name+"（"+ROLES[r].when+"）";}).join("、")||"無")));
};
act("deptGoal",function(v){var a=v.split(":");if(a[1]==="none")delete G.dgoal[a[0]];else G.dgoal[a[0]]=a[1];return "";},"部門目標更新了");
act("demote",function(r){demote(r);return "";});
ACT.mgrDlg=function(r){UI.dlg("部門主管","誰來帶"+ROLES[r].name+"？",function(){return staffOf(r).sort(function(a,b){return b.skill-a.skill;}).slice(0,8).map(function(s){return item(esc(s.name)+"・能力 "+s.skill,(s.traits.map(function(t){return TRAITS[t].name;}).join("、")||"沒有特質")+"・目標："+GOALS[s.goal]+"・年資 "+Math.floor((G.day-s.hired)/336)+" 年",btn("升任","promote",r+":"+s.id,"sm",s.skill<45,s.skill<45?"能力要 45 以上":""));}).join("")+sub("主管加薪 12%，自己的產出剩八成，但整個部門會變快。");});};
act("promote",function(v){var a=v.split(":"),e=promote(a[0],+a[1]);if(!e)ACT.dlgX();return e;},"升任主管了","good");
function culturePanel(){
  var c=officeScore();
  return card("公司文化",CULT_KEYS.map(function(k){var C=CULTURE[k],v=G.cul[k];return '<div class="axis"><div><span>'+C.a+'</span><b>'+C.name+'</b><span>'+C.b+'</span></div><div class="axis-bar" role="img" aria-label="'+C.name+" "+Math.round(v)+'"><i style="left:'+v+'%"></i></div></div>';}).join("")+sub("文化由工時、福利和下面的制度慢慢養成。每位同事喜歡的風格不同，合得來的人士氣會比較高。"))+
    card("管理制度 "+Object.keys(G.progs).length+"/3",Object.keys(PROGRAMS).map(function(k){var P=PROGRAMS[k],on=G.progs[k];return item((on?"✓ ":"")+P.name,P.desc+"・每人每月 "+fmtMoney(P.cost),btn(on?"停止":"採用","prog",k,on?"ghost sm":"sm"));}).join("")+sub("目前制度支出每月 "+fmtMoney(progCost())))+
    card("辦公室分數 "+c.total,[["舒適","com"],["效率","eff"],["創意","cre"],["品牌","brd"],["永續","grn"]].map(function(x){return pline(x[0],c[x[1]]*2,c[x[1]]);}).join("")+'<div class="btnrow">'+btn("去佈置","sv","office:deco","ghost sm")+'</div>');
}
act("prog",toggleProg);
function autoPanel(){
  var A=G.auto;
  return card("自動化",Object.keys(AUTO).map(function(k){return '<label class="chk"><input type="checkbox" data-auto="'+k+'"'+(A[k]?" checked":"")+'><span>'+AUTO[k]+'</span></label>';}).join("")+
    '<div class="frow"><span>每月花費上限</span>'+sel("autoCap",[[0,"不限"],[5000,"$5,000"],[20000,"$20,000"],[100000,"$100,000"],[500000,"$500,000"]],A.cap,"每月花費上限")+'</div>'+sub("本月自動花了 "+fmtMoney(A.used)+"。上限管招募與上課；帳上低於 1.2 個月薪水時，花錢的項目會自動停下來。"))+
    card("自動化紀錄",G.autoLog.length?'<ul class="feed">'+G.autoLog.map(function(l){return '<li><small>'+dayText(l.d)+'</small>'+esc(l.t)+'</li>';}).join("")+'</ul>':sub("還沒有紀錄。"));
}
document.addEventListener("change",function(e){var k=e.target.dataset&&e.target.dataset.auto;if(k){G.auto[k]=e.target.checked;e.target.blur();sfx("click");}});
ACT.autoCap=function(v){G.auto.cap=+v;UI.render();};

/* ================= 員工 ================= */
var _staff=PANELS.staff,_hireP=hirePanel;
hirePanel=function(){
  return card("招募管道",CH_REC.map(function(c){return item(c.name,c.desc,c.id==="job"?"<small>每週免費</small>":btn(fmtMoney(recruitCost(c.id)),"recruit",c.id,"sm",G.day-G.recDay<5||G.money<recruitCost(c.id)||c.id==="alumni"&&!G.alumni.length));}).join("")+sub("使用管道會換掉目前的名單，五天內只能用一次。"))+_hireP();
};
act("recruit",recruitBy,"新的應徵者名單來了","good");
var STAFF_SORT={skill:["能力",function(s){return s.skill;}],mor:["士氣低到高",function(s){return -s.mor;}],wage:["薪水",function(s){return s.wage;}],pot:["潛力空間",function(s){return s.pot-s.skill;}],perf:["績效",function(s){return perfOf(s);}]},
  STAFF_F={all:["全部的人",function(){return true;}],quit:["士氣低於 45",function(s){return s.mor<45;}],low:["薪水偏低",function(s){return s.wage<fairWage(s.skill)*.85;}],noseat:["沒有座位",function(s){return !s.seat&&!s.site&&!s.remote;}],away:["據點與遠端",function(s){return s.site||s.remote;}],star:["能力 75 以上",function(s){return s.skill>=75;}]};
UI.sort="skill";UI.sf="all";
PANELS.staff=function(){
  if(UI.staffView!=="list")return _staff();
  var h=_staff(),seg=h.slice(0,h.indexOf("</div>")+6),f=UI.roleF,l=G.staff.filter(function(s){return (f==="all"||s.role===f)&&STAFF_F[UI.sf][1](s);}).sort(function(a,b){var q=STAFF_SORT[UI.sort][1];return q(b)-q(a);});
  var low=G.staff.filter(STAFF_F.low[1]).filter(function(s){return G.day-s.raise>=MONTH_DAYS;});
  return seg+card("團隊",'<div class="statline">'+stat2("員工",G.staff.length)+stat2("座位",totalSeats())+stat2("月薪",fmtMoney(monthlyWages()))+stat2("士氣",Math.round(avgMorale()))+'</div>'+
    '<div class="chip-row">'+[["all","全部"]].concat(ROLE_KEYS.filter(function(r){return staffOf(r).length;}).map(function(r){return [r,ROLES[r].short+" "+staffOf(r).length];})).map(function(c){return '<button class="'+(f===c[0]?"on":"")+'" data-act="roleF" data-v="'+c[0]+'">'+c[1]+'</button>';}).join("")+'</div>'+
    '<div class="frow">'+sel("staffSort",Object.keys(STAFF_SORT).map(function(k){return [k,"排序："+STAFF_SORT[k][0]];}),UI.sort,"排序")+sel("staffFil",Object.keys(STAFF_F).map(function(k){return [k,STAFF_F[k][0]];}),UI.sf,"篩選")+'</div>'+
    (l.length?longList("st",l,staffRow,30):sub("沒有符合的人。"))+
    '<div class="btnrow">'+btn("幫薪水偏低的 "+low.length+" 人加薪","raiseAll","","ghost sm",!low.length)+(UI.cmp.length?btn("比較 "+UI.cmp.length+" 人","cmpDlg","","sm",UI.cmp.length<2):"")+'</div>');
};
ACT.staffSort=function(v){UI.sort=v;UI.render();};ACT.staffFil=function(v){UI.sf=v;UI.render();};
ACT.raiseAll=function(){var n=0;G.staff.forEach(function(s){if(s.wage<fairWage(s.skill)*.85&&G.day-s.raise>=MONTH_DAYS&&!giveRaise(s.id))n++;});toast(n+" 位同事加薪了");sfx("good");UI.render();};
var _staffCard=staffCard;
staffCard=function(s){
  var m=G.mgrs[s.role]===s.id,sites=G.sites.filter(function(t){return !t.build;});
  return _staffCard(s)+'<div class="card insp">'+'<h2>'+icon("staff")+'<span>個人檔案</span></h2>'+
    '<div class="statline">'+stat2("績效",perfOf(s))+stat2("身分",m?"主管":"成員")+stat2("心情",moraleText(s.mor))+'</div>'+
    Object.keys(s.sk).map(function(k){return pline(SKILLS[s.role][k],s.sk[k],null,"var(--bar-info)");}).join("")+
    sub("目標："+GOALS[s.goal]+"・興趣："+HOBBIES[s.hobby]+"<br>喜歡「"+(s.fit[1]>0?CULTURE[s.fit[0]].b:CULTURE[s.fit[0]].a)+"」的公司"+(s.opt>G.day?"・持有股票選擇權":""))+
    '<div class="btnrow">'+btn("稱讚","praise",s.id,"sm",G.day-(s.prz||-99)<MONTH_DAYS)+btn("給選擇權","option",s.id,"ghost sm",G.stage<2||s.opt>G.day)+btn(s.remote?"回辦公室":"改遠端","remote",s.id,"ghost sm",!done("remote")||!!s.site)+
      (m?"":btn("升主管","promote",s.role+":"+s.id,"ghost sm",s.skill<45))+(G.stage>=3?btn(G.heir&&G.heir.id===s.id?"接班人":"培養接班","heir",s.id,"ghost sm",s.skill<65||!!(G.heir&&G.heir.id===s.id)):"")+pinBtn("s:"+s.id)+btn(UI.cmp.indexOf(s.id)>=0?"取消比較":"加入比較","cmp",s.id,"ghost sm")+'</div>'+
    (sites.length?'<div class="frow"><span>工作地點</span>'+sel("sendTo",[[s.id+":0","總部"]].concat(sites.map(function(t){return [s.id+":"+t.id,CITIES[t.city].name+"（"+siteStaff(t.id).length+"/"+siteCap(t)+"）"];})),s.id+":"+(s.site||0),"工作地點")+'</div>':"")+'</div>';
};
act("praise",function(v){return praise(+v);},"他看起來很開心","good");act("option",function(v){return giveOption(+v);},"發了一年的股票選擇權","good");
act("remote",function(v){var s=findStaff(+v);return setRemote(+v,!s.remote);});act("heir",function(v){return setHeir(+v);},"開始培養接班人","good");
act("sendTo",function(v){var a=v.split(":");return sendToSite(+a[0],+a[1]||null);},"已安排");
ACT.cmp=function(v){v=+v;var i=UI.cmp.indexOf(v);if(i>=0)UI.cmp.splice(i,1);else{UI.cmp.push(v);if(UI.cmp.length>3)UI.cmp.shift();}UI.render();if(UI.cmp.length>1)ACT.cmpDlg();};
ACT.cmpDlg=function(){UI.dlg("比較","員工比較",function(){var l=UI.cmp.map(findStaff).filter(Boolean);return cmpTable(l.map(function(s){return s.name;}),[["職位",function(s){return ROLES[s.role].name;}],["能力",function(s){return s.skill;}],["潛力",potText],["每天產出",function(s){return Math.round(staffRate(s)*480);}],["月薪",function(s){return fmtMoney(s.wage);}],["績效",perfOf],["士氣",function(s){return Math.round(s.mor);}],["疲勞",function(s){return Math.round(s.fat);}],["年齡",function(s){return s.age;}],["特質",function(s){return s.traits.map(function(t){return TRAITS[t].name;}).join("、")||"—";}],["目標",function(s){return GOALS[s.goal];}]],l);});};
function cmpTable(names,rows,l){return '<div class="tscroll"><table class="lt"><tr><th></th>'+names.map(function(n){return '<th>'+esc(n)+'</th>';}).join("")+'</tr>'+rows.map(function(r){return '<tr><td>'+r[0]+'</td>'+l.map(function(x){return '<td>'+r[1](x)+'</td>';}).join("")+'</tr>';}).join("")+'</table></div>';}

/* ================= 產品 ================= */
var _prod=PANELS.prod;
PANELS.prod=function(){
  var v=views("prod",[["list","產品"],["mix","組合比較"]]);
  if(UI.view.prod==="mix"){
    var l=liveProducts().sort(function(a,b){return dailyRev(b)-dailyRev(a);}),t=portfolioTip();
    return v+card("產品組合",(t?'<p class="advice warn">'+esc(t)+'</p>':"")+(l.length?cmpTable(l.slice(0,8).map(function(p){return p.name;}),[["評分",function(p){return p.score.toFixed(1);}],["階段",phaseOf],["使用者",function(p){return fmtNum(p.users);}],["每月收入",function(p){return fmtMoney(dailyRev(p)*28);}],["滿意度",function(p){return metricsOf(p).sat;}],["每月留存",function(p){return pct(metricsOf(p).ret);}],["付費率",function(p){return pct(metricsOf(p).pay);}],["每人月收入",function(p){return "$"+metricsOf(p).arpu.toFixed(2);}],["獲客成本",function(p){return "$"+metricsOf(p).cac.toFixed(1);}],["技術債",function(p){return metricsOf(p).debt;}],["市占",function(p){return pct(marketShare(p.cat));}],["組合加成",function(p){return "+"+pct(synergy(p));}]],l.slice(0,8)):sub("還沒有上線的產品。"))+
      sub("團隊目前顧得來 "+careCap()+" 款產品，超過後技術債會變快。同類產品太多會互搶使用者；互補的產品（例如社群＋遊戲）會互相加分。"));
  }
  return v+_prod();
};
prodCard=function(p){
  var C=CATS[p.cat],P=potential(p),up=G.projects.some(function(q){return q.kind==="update"&&q.pid===p.id;}),m=metricsOf(p);
  return '<div class="card prod"><div class="prod-head">'+icBox(C.ic)+'<span class="who"><b>'+esc(p.name)+'</b><small>'+C.name+"・"+AUDS[p.aud]+"・"+PSIZE[p.size].name+"・v"+p.ver.toFixed(1)+"・"+phaseOf(p)+'</small></span>'+scoreBadge(p.score)+'</div>'+
    '<div class="statline">'+stat2("使用者",fmtNum(p.users))+stat2("每天收入",fmtMoney(dailyRev(p)))+stat2("滿意度",m.sat)+'</div>'+
    pline("新鮮度",p.fresh)+'<div class="pline"><span>市場潛力</span>'+bar(p.users,Math.max(P,p.users,1),"var(--bar-info)")+'<small>'+fmtNum(P)+'</small></div>'+pline("技術債",p.debt,null,fatColor(p.debt))+
    sub((G.trend&&G.trend.hot===p.cat?"這類產品正夯・":G.trend&&G.trend.cold===p.cat?"這類產品退燒中・":"")+BMODELS[p.bm].name+"・"+PRICES[p.price].name+"・主打"+SELLS[p.sell].name+"<br>對手最強 "+rivalBest(p.cat).toFixed(1)+" 分・累計 "+fmtMoney(p.rev)+(p.open?"<br>平台開發者 "+Math.round(p.open.devs)+" 位，抽成 "+pct(p.open.com):""))+
    '<div class="btnrow">'+btn(up?"更新開發中":"更新版本","updDlg",p.id,"sm",up)+btn("行銷","mktDlg",p.id,"ghost sm")+btn("更多","moreDlg",p.id,"ghost sm")+'</div></div>';
};
ACT.updDlg=function(id){UI.dlg("產品更新",esc(productById(+id).name),function(){var p=productById(+id);return Object.keys(UPD).map(function(k){var U=UPD[k],e=updBlock(p,k);return item(U.name,U.desc+(e?'<br><span class="bad-t">'+e+'</span>':"")+"・約 "+fmtNum(updatePts(p,k))+" 點",btn("開始","updGo",id+":"+k,"sm",!!e));}).join("");});};
act("updGo",function(v){var a=v.split(":"),e=startUpdate(+a[0],a[1]);if(!e)ACT.dlgX();return e;},"排進專案了","build");
ACT.mktDlg=function(id){UI.dlg("行銷活動",esc(productById(+id).name),function(){
  var p=productById(+id),wait=p.camp?7-(G.day-p.camp):0;
  return (wait>0?'<p class="advice warn">這款產品每週只能辦一次活動，還要 '+wait+' 天。</p>':"")+CAMPAIGNS.map(function(c,i){var e=campBlock(i),f=mktFatigue(i),cost=campaignCost(i);return item(c.name,"熱度 +"+Math.round(c.boost*sty("camp",1)*100)+"%、知名度 +"+c.brand+(c.dim&&Object.keys(c.dim).length?"、"+Object.keys(c.dim).map(function(k){return BDIM[k];}).join("、")+" +":"")+(f<.98?'<br><span class="warn-t">大家看膩了，效果剩 '+pct(f)+'</span>':"")+(e?'<br><span class="bad-t">'+e+'</span>':""),btn(fmtMoney(cost),"campGo",id+":"+i,"sm",!!e||wait>0||G.money<cost));}).join("")+sub("同一種活動一直用效果會變差，換著用比較好。");});};
act("campGo",function(v){var a=v.split(":");return runCampaign(+a[0],+a[1]);},"活動開跑！","good");
ACT.moreDlg=function(id){UI.dlg("產品管理",esc(productById(+id).name),function(){
  var p=productById(+id);if(!p||p.status!=="live")return sub("這款產品已經結束。");var m=metricsOf(p),C=CATS[p.cat],sp=sellPrice(p);
  return '<table class="settle">'+[["客戶滿意度",m.sat],["每月留存",pct(m.ret)],["每人每月收入","$"+m.arpu.toFixed(2)],["付費率",pct(m.pay)],["獲客成本","$"+m.cac.toFixed(1)],["潛力達成",pct(m.share)],["本地市占（估計）",pct(marketShare(p.cat))],["每月當機風險",m.crash+"%"],["累計淨收入",fmtMoney(m.life)],["支援裝置",p.devs.map(function(d){return DEVICES[d];}).join("、")],["開發方式",DEVM[p.dm].name]].map(function(r){return '<tr><td>'+r[0]+'</td><td>'+r[1]+'</td></tr>';}).join("")+'</table>'+
    '<div class="mini strong">平台</div>'+(p.open?'<div class="diff">'+[[.1,"抽 10%","開發者多"],[.2,"抽 20%","折衷"],[.3,"抽 30%","賺多，好感 −"]].map(function(x){return '<button type="button" class="'+(p.open.com===x[0]?"on":"")+'" data-act="comm" data-v="'+id+":"+x[0]+'">'+x[1]+'<small>'+x[2]+'</small></button>';}).join("")+'</div>':sub(C.plat?"使用者滿 20,000 並研究「開發者平台」後，可以開放給外部開發者。":"這類產品不適合做平台。")+(C.plat?btn("開放平台","openPlat",id,"ghost sm"):""))+
    (countryCount()?'<div class="mini strong">海外</div>'+btn(p.ov===false?"開始在海外販售":"停止海外販售","ovT",id,"ghost sm"):"")+
    '<div class="mini strong">其他</div><div class="btnrow">'+pinBtn("p:"+id)+btn("產品海報","posterP",id,"ghost sm")+(G.stage>=5?btn("獨立成子公司","spin",id,"ghost sm"):"")+'</div>'+
    '<div class="mini strong">結束這款產品</div>'+item("出售","買家出價約 "+fmtMoney(sp),btn("賣掉","endP",id+":sell","ghost sm danger",sp<5000))+item("開放原始碼","好感與專業度 +，得到研究點數",btn("開源","endP",id+":open","ghost sm danger"))+item("檢討後下架","得到研究點數，下一款評分 +0.1",btn("下架","endP",id+":learn","ghost sm danger"));
});};
act("comm",function(v){var a=v.split(":");setCommission(+a[0],+a[1]);return "";});act("openPlat",function(v){return openPlatform(+v);},"平台開放了！","launch");
act("ovT",function(v){var p=productById(+v);p.ov=p.ov===false;return "";});act("spin",function(v){var e=spinProduct(+v);if(!e)ACT.dlgX();return e;},"子公司成立了","deal");
ACT.endP=function(v){var a=v.split(":"),p=productById(+a[0]);confirmBox({sell:"賣掉",open:"開源",learn:"下架"}[a[1]]+"「"+p.name+"」？","之後不會再有收入，也不能復原。",function(){var e=endProduct(+a[0],a[1]);if(e)toast(e);else{sfx("cash");ACT.dlgX();}UI.render();});};

/* ---------- 新產品：進階企劃 ---------- */
var _rnp=UI.renderNewProduct,_est=estScore;
estScore=function(o){return clamp(_est(o)+scoreAdd(o),1,9.9);};
UI.renderNewProduct=function(){
  UI.dlgR=null;var y=$("productBody").scrollTop,o=UI.np;["bm:std","price:mid","sell:quality","dm:own","lm:normal"].forEach(function(x){var a=x.split(":");if(!o[a[0]])o[a[0]]=a[1];});
  _rnp();
  var b=$("productBody"),C=CATS[o.cat],lock=b.querySelectorAll(".np-cats .locked").length;
  if(lock)b.querySelector(".np-cats").insertAdjacentHTML("afterend",'<button type="button" class="btn ghost sm" data-act="npLock">'+(UI.npAll?"收起還沒解鎖的類型":"看還沒解鎖的 "+lock+" 種類型")+'</button>');
  b.querySelector(".np-cats").classList.toggle("hide-lock",!UI.npAll);
  function bad(k,id){
    if(k==="bm"){var B=BMODELS[id];return B.res&&!done(B.res)?"先研究「"+RESEARCH[B.res].name+"」":B.only&&B.only.indexOf(o.cat)<0||B.not&&B.not.indexOf(o.cat)>=0?"這類產品不適用":"";}
    if(k==="lm"&&id==="global"&&!countryCount())return "要先有海外市場";if(k==="lm"&&id==="pilot"&&!C.ent)return "企業產品才適用";return "";
  }
  Object.keys({bm:1,lm:1}).forEach(function(k){if(bad(k,o[k]))o[k]=k==="bm"?"std":"normal";});
  function grp(t,k,T){return '<div class="mini strong">'+t+'</div><div class="diff seg4">'+Object.keys(T).map(function(id){var e=bad(k,id),c=k==="dm"?devmCost(Object.assign({},o,{dm:id})):0;return '<button type="button" class="'+(o[k]===id?"on":"")+'" data-act="npX" data-v="'+k+":"+id+'"'+(e?" disabled":"")+'>'+T[id].name+'<small>'+(e||(T[id].desc||"適合"+AUDS[T[id].aud])+(c?"・"+fmtMoney(c):""))+'</small></button>';}).join("")+'</div>';}
  var adv=UI.npAdv?grp("商業模式","bm",BMODELS)+grp("定價","price",PRICES)+grp("主打賣點（跟客群合拍，市場 +5%）","sell",SELLS)+grp("開發方式","dm",DEVM)+grp("上市方式","lm",LAUNCHM):"";
  var d=b.querySelector(".spec-detail");d.insertAdjacentHTML("beforebegin",'<button type="button" class="btn ghost" data-act="npAdv" aria-expanded="'+!!UI.npAdv+'">'+(UI.npAdv?"收起進階企劃":"進階企劃：定價、賣點、開發方式")+'</button>'+adv);
  var n=liveProducts().filter(function(p){return p.cat===o.cat;}).length,hot=eraNow().hot.indexOf(o.cat)>=0;
  d.insertAdjacentHTML("beforeend",(hot?'<br><span class="good-t">符合「'+eraNow().name+'」時代，市場 +18%</span>':"")+(n?'<br><span class="con">已有 '+n+' 款同類產品，會互搶使用者</span>':"")+(liveProducts().length>=careCap()?'<br><span class="con">團隊快顧不來更多產品了</span>':""));
  b.scrollTop=y;
};
ACT.npX=function(v){var a=v.split(":");UI.np[a[0]]=a[1];UI.renderNewProduct();};
ACT.npAdv=function(){UI.npAdv=!UI.npAdv;UI.renderNewProduct();};ACT.npLock=function(){UI.npAll=!UI.npAll;UI.renderNewProduct();};

/* ================= 辦公室：樓層、佈置、搬動 ================= */
var _office=PANELS.office;
PANELS.office=function(){
  var v=views("office",[["room","房間"],["lay","佈局"],["floor","樓層"],["deco","佈置"]]),c=UI.view.office;
  if(c==="lay")return v+layPanel();
  if(c==="floor"){
    var e=floorBlock(),F=FLOORS[G.floors+1],h="";
    for(var f=1;f<=G.floors;f++){var ks=floorKeys(f).filter(function(k){return !SP.reg[k].hall;}),n=ks.filter(function(k){return G.rooms[k];}).length;h+=item(f+" 樓",ks.length?n+"/"+ks.length+" 間有用途":"還沒隔房間",UI.floor===f?"<small>目前樓層</small>":btn("前往","floor",f,"ghost sm"),icBox("office"));}
    var mv=floorKeys(UI.floor).filter(function(k){return !SP.reg[k].hall&&(UI.swap||G.rooms[k]&&G.rooms[k].type!=="boss"&&G.rooms[k].type!=="open");});
    return v+card("樓層",h+(F?item("租下 "+(G.floors+1)+" 樓",(e?'<span class="bad-t">'+e+'</span>':G.bd.old?"多一整層空房間":"多一整層空樓板，房間自己隔")+"・每層每月多付 "+fmtMoney(rentNow()*.35),btn(fmtMoney(F.cost),"rentFloor","","sm",!!e)):sub("整棟都是你的了。")))+liftCard()+
      card("搬動房間",sub("把兩間房間的用途和等級對調，牆和辦公桌留在原地。")+sub(moveCost()?"這個月已經搬過了，再搬要 "+fmtMoney(moveCost())+"。":"這個月第一次搬房間免費。")+sub(UI.swap?"已選「"+plotName(UI.swap)+"」，再選要對調的位置：":mv.length?"先選一個要搬的房間，再選要對調的位置。":"這層還沒有可以搬的房間。")+mv.map(function(k){return item(plotName(k),SP.reg[k].n+" 格"+(UI.swap&&UI.swap!==k?swapHint(UI.swap,k):""),btn(UI.swap===k?"取消":UI.swap?"換到這裡":"選擇","swap",k,UI.swap===k?"ghost sm":"sm"));}).join(""));
  }
  if(c==="deco"){
    var o=officeScore(),n2=sum(Object.keys(G.decor),function(k){return G.decor[k].length;});
    return v+offCard()+storeCard()+card("主題風格",Object.keys(THEMES).map(function(k){var T=THEMES[k];return item(T.name,T.d,G.theme===k?"<small>使用中</small>":btn(T.cost?fmtMoney(T.cost):"換回","theme",k,"sm",G.money<T.cost));}).join(""))+
      card("佈置房間",sub("辦公室分數 "+o.total+"・已放 "+n2+" 件。每個房間最多 "+DECO_MAX+" 件。")+floorKeys(UI.floor).filter(function(k){return G.rooms[k]&&G.rooms[k].lv>0;}).map(function(k){return item(plotName(k),(G.decor[k]||[]).map(function(d){return DECO[d.id].name;}).join("、")||"還沒有裝飾",btn("佈置","decoDlg",k,"ghost sm"));}).join("")+'<div class="btnrow">'+btn("拍照模式","photo","","ghost sm")+'</div>');
  }
  return v+_office();
};
function plotName(k){var r=G.rooms[k];return r?ROOMS[r.type].name:"空房間（"+(SP.reg[k]?SP.reg[k].n:0)+" 格）";}
ACT.floor=function(f){UI.setFloor(+f);sfx("click");UI.render();};
act("rentFloor",function(){var e=rentFloor();if(!e)UI.setFloor(G.floors);return e;},"租下新樓層了！","fanfare");
act("theme",setTheme,"換上新風格","build");
ACT.swap=function(k){if(!UI.swap||UI.swap===k){UI.swap=UI.swap===k?null:k;UI.render();return;}var e=swapRooms(UI.swap,k);UI.swap=null;toast(e||"搬好了");sfx(e?"error":"build");UI.render();};
ACT.decoDlg=function(k){UI.dlg("佈置",plotName(k),function(){
  var l=G.decor[k]||[];return '<div class="deco-now">'+(l.length?l.map(function(d,i){return '<button type="button" class="deco-cell" data-act="decoDel" data-v="'+k+":"+i+'" title="收進倉庫">'+PX.decoImg(DECO[d.id].s)+'<small>'+DECO[d.id].name+' ✕</small></button>';}).join(""):sub("這裡還沒有裝飾。"))+'</div>'+sub(l.length+"/"+DECO_MAX+" 件")+'<div class="deco-grid">'+Object.keys(DECO).map(function(id){var D=DECO[id],q=[["com","舒適"],["eff","效率"],["cre","創意"],["brd","品牌"],["grn","永續"]].filter(function(x){return D[x[0]];}).map(function(x){return x[1]+" +"+D[x[0]];}).join(" ");return '<button type="button" class="deco-cell" data-act="decoAdd" data-v="'+k+":"+id+'"'+(l.length>=DECO_MAX||G.money<D.cost&&!G.store[id]?" disabled":"")+'>'+PX.decoImg(D.s)+'<b>'+D.name+'</b><small>'+(G.store[id]?"倉庫有 "+G.store[id]+" 件":fmtMoney(D.cost))+"<br>"+q+'</small></button>';}).join("")+'</div>';});};
act("decoAdd",function(v){var a=v.split(":");return addDeco(a[0],a[1]);},"","build");act("decoDel",function(v){var a=v.split(":");removeDeco(a[0],+a[1]);return "";});
/* 空房間：依用途分類，沒解鎖的收起來 */
var ROOM_GRP=[["work","辦公",function(T){return T.office;}],["care","福利",function(T,k){return ["pantry","lounge","canteen","gym","clinic","nursery","garden","library","classroom"].indexOf(k)>=0;}],["biz","業務與研發",function(){return true;}]];
ROOM_GRP[0][2]=function(T,k){return T.office||k==="boss";};
var _roomCard=roomCard;
roomCard=function(k){
  if(!SP.reg[k]||SP.reg[k].hall)return _roomCard(k);
  var r=G.rooms[k];
  if(r)return _roomCard(k)+(r.type==="open"&&!r.build?useCard(k):"")+(r.type==="boss"||!r.lv?"":'<div class="card insp"><div class="btnrow">'+btn("佈置 "+(G.decor[k]||[]).length+"/"+DECO_MAX,"decoDlg",k,"ghost sm")+(r.type==="open"?"":btn("搬到別的位置","swapFrom",k,"ghost sm"))+'</div></div>');
  return useCard(k);
};
/* 指定用途的清單。開放辦公區只列出可以改成的專屬部門 */
function useCard(k){
  var r=G.rooms[k],R=SP.reg[k],g=r?"work":UI.rg||"work",lock=[],small=[],shut=roomShut(k),l=useKeys().filter(function(t){
    var T=ROOMS[t],i=0;while(!ROOM_GRP[i][2](T,t))i++;if(ROOM_GRP[i][0]!==g||r&&!T.office||T.office&&!T.roles.some(function(x){return openRoles().indexOf(x)>=0;})||t==="boss"&&PLOT_KEYS.some(function(q){return G.rooms[q]&&G.rooms[q].type==="boss";}))return false;
    if(T.stage>G.stage||T.res&&!done(T.res)){lock.push(T.name);return false;}if(roomFit(k,t)){small.push(T.name);return false;}return true;});
  if(r&&!l.length)return "";
  return '<div class="card insp">'+(r?"<h2>改成專屬部門</h2>":insHead("+","#f6efe2","空房間",R.n+" 格・"+(shut||"選一個用途"))+'<div class="seg">'+ROOM_GRP.map(function(x){return '<button class="'+(g===x[0]?"on":"")+'" data-act="rgrp" data-v="'+x[0]+'">'+x[1]+'</button>';}).join("")+'</div>')+
    (g==="work"&&!r?sub("放進辦公桌就會變成開放辦公區，什麼職位都能坐。"):"")+
    l.map(function(t){var T=ROOMS[t],e=canBuildRoom(k,t),c=roomCost(t,1);return item(T.name,T.desc+(T.office?"・現在有 "+R.desks+" 張桌子":"")+(e&&e!=="資金不足"&&e!==shut?'<br><span class="bad-t">'+e+'</span>':"")+layHint(k,t),(c?fmtMoney(c):"免費")+"<br>"+btn("選用","buildRoom",k+":"+t,"sm",!!e),icBox(T.ic,T.tone));}).join("")+(small.length?sub("這間太小："+small.join("、")):"")+(lock.length?sub("之後可以選："+lock.join("、")):"")+'</div>';
}
ACT.rgrp=function(v){UI.rg=v;UI.renderInspector();};ACT.swapFrom=function(k){UI.swap=k;ACT.sv("office:floor");};
/* 地圖左上角的樓層按鈕 */
UI.floorBar=function(){
  var el=$("floorCtl");if(!el||!G)return;var n=G.started?G.floors||1:1;el.style.display=n>1?"":"none";if(n<2)return;
  var h="";for(var f=n;f>=1;f--)h+='<button class="'+(UI.floor===f?"on":"")+'" data-act="floor" data-v="'+f+'" aria-label="'+f+' 樓">'+f+'F</button>';if(el.innerHTML!==h)el.innerHTML=h;
};
ACT.focusRoom=function(k){if(floorOf(k)!==UI.floor)UI.setFloor(floorOf(k));focusOn(k);OFF.sel=k;UI.showRoom(k);};

/* ================= 研發：科技樹分支、專利、標準 ================= */
var _lab=PANELS.lab;
PANELS.lab=function(){
  var v=views("lab",[["tree","科技樹"],["pat","專利"],["std","標準"]]),c=UI.view.lab;
  if(c==="pat"){
    var pt=patentable();
    return v+card("專利",'<div class="statline">'+stat2("持有",ownPatents())+stat2("審查中",G.patents.filter(function(p){return p.st==="pend";}).length)+stat2("授權收入",fmtMoney(patentIncome())+"/月")+'</div>'+
      G.patents.map(function(p){return item(esc(p.name),p.st==="pend"?"審查中，還要 "+p.left+" 天":p.st==="open"?"已公開給大家使用":"強度 "+p.q+(p.lic?"・授權中":""),p.st==="own"?btn(p.lic?"收回授權":"授權","patAct",p.k+":lic","ghost sm")+btn("公開","patAct",p.k+":open","ghost sm"):"");}).join("")+sub("專利可以授權收錢、打官司時當籌碼，也能公開換取形象。"))+
      card("專利申請",pt.length?pt.map(function(k){return item(RESEARCH[k].name,"審查約 1～2 個月",btn(fmtMoney(patentCost(k)),"patent",k,"sm",G.stage<2||G.money<patentCost(k)));}).join(""):sub("完成較大的研究後，就能申請專利。"));
  }
  if(c==="std"){var e=stdBlock();return v+card("產業標準",sub("已推動 "+(G.stats.standards||0)+" 項。")+(G.std?sub("「"+G.std.name+"」審議中，還要 "+G.std.left+" 天。"):sub("費用 "+fmtMoney(8e6*(1+(G.stats.standards||0)))+"。專利和品牌信任越高，越容易通過。")+btn("推動新標準","pushStd","","",!!e)+(e?sub(e,"bad-t"):"")));}
  var b=UI.br||"soft",h=_lab(),i=h.lastIndexOf('<div class="card'),cur=G.research.cur;
  return v+h.slice(0,i)+card("科技樹",'<div class="chip-row">'+Object.keys(BRANCH).map(function(k){var l=RES_KEYS.filter(function(x){return RESEARCH[x].b===k;});return '<button class="'+(b===k?"on":"")+'" data-act="branch" data-v="'+k+'">'+BRANCH[k]+" "+l.filter(done).length+"/"+l.length+'</button>';}).join("")+'</div>'+
    RES_KEYS.filter(function(k){return RESEARCH[k].b===b;}).sort(function(x,y){return (done(x)?1:0)-(done(y)?1:0)||RESEARCH[x].cost-RESEARCH[y].cost;}).map(function(k){var R=RESEARCH[k],d=done(k),e=canResearch(k),n=(R.need||[]).filter(function(x){return !done(x);});
      return item((d?"✓ ":"")+R.name+(R.spec?'<span class="tag k-p">專精</span>':"")+(R.mod?'<span class="tag k-c">模組</span>':""),R.desc+(n.length&&!d?'<br><span class="warn-t">先研究：'+n.map(function(x){return RESEARCH[x].name;}).join("、")+'</span>':""),fmtNum(R.cost)+" 點<br>"+(d?"":cur===k?"<small>研究中</small>":btn("研究","research",k,"sm",!!e,e)),"",d?"done":"");}).join("")+sub("專精整局最多選 "+SPEC_MAX+" 項，已選 "+specCount()+" 項。"));
};
ACT.branch=function(v){UI.br=v;UI.render();};act("patent",filePatent,"送件了，等審查結果");act("patAct",function(v){var i=v.lastIndexOf(":");return patentAct(v.slice(0,i),v.slice(i+1));});act("pushStd",pushStandard,"開始推動標準","good");

/* ================= 財務 ================= */
var _money=PANELS.money;
PANELS.money=function(){
  var v=views("money",[["book","帳目"],["flow","現金流"],["inv",G.stock?"股市":"投資人"]]),c=UI.view.money;
  if(c==="flow"){
    var p=profitAvg(),rw=runway(),rows=[3,6,12].map(function(n){return '<tr><td>'+n+' 個月後</td><td>'+money(forecast(n,p>0?.7:1.3))+'</td><td>'+money(forecast(n,1))+'</td><td>'+money(forecast(n,p>0?1.2:.7))+'</td></tr>';}).join("");
    return v+card("現金流預測",'<div class="statline">'+stat2("平均每月盈餘",money(p))+stat2("還能撐",rw>=99?"沒有風險":rw.toFixed(1)+" 個月")+stat2("應收帳款",fmtMoney(sum(G.recv,function(x){return x.v;})))+'</div><table class="lt"><tr><th></th><th>保守</th><th>照目前</th><th>樂觀</th></tr>'+rows+'</table>'+sub("用最近三個月的平均推估，不含一次性的升級、併購或募資。"))+
      card("財務健康",'<div class="statline">'+stat2("信用評等",creditOf())+stat2("貸款月利率",(loanRate()*100).toFixed(2)+"%")+stat2("稅率",G.stage>=2?pct(taxRate()):"免稅")+'</div>'+sub("現金多、有盈餘、借款少、有財務人員，評等就會上升。中型企業以後，每月盈餘要繳稅；財務人員最多能省兩成。"))+
      card("匯率",worldList().length?worldList().map(function(k){var m=G.world[k];return item(COUNTRIES[k].name,"上月收入 "+fmtMoney(m.last),(m.fx>=1?"+":"−")+Math.abs((m.fx-1)*100).toFixed(1)+"%");}).join(""):sub("進軍海外後，匯率會影響海外收入。"));
  }
  if(c==="inv")return v+investPanel();
  return v+_money()+'<div class="btnrow">'+btn("匯出財務報表（CSV）","csv","","ghost sm",G.hist.length<1)+'</div>';
};
function investPanel(){
  var S=G.stock,h="",wait=336-(G.day-(G.flags.raise||-999));
  if(S){
    var q=G.day-(S.act||-99)<84;
    h+=card("股票",'<div class="statline">'+stat2("股價","$"+S.p.toFixed(2))+stat2("市值",fmtMoney(marketCap()))+stat2("你的股份",(G.equity*100).toFixed(1)+"%")+'</div>'+spark(S.hist,"#2a78b8",function(x){return "$"+x.toFixed(2);})+sub("分析師預期這季營收 "+fmtMoney(S.exp)+"。季末超過預期股價就會漲。")+
      (S.why.length?'<ul class="feed">'+S.why.slice(0,5).map(function(w){return '<li class="'+(w.v>0?"good":w.v<0?"bad":"")+'"><small>'+dayText(w.d)+'</small>'+esc(w.t)+'</li>';}).join("")+'</ul>':"")+
      '<div class="btnrow">'+btn("買回 2% 股票 "+fmtMoney(marketCap()*.02),"buyb",".02","ghost sm",q||G.money<marketCap()*.02)+btn("增資 5%","issue",".05","ghost sm",q)+'</div><div class="frow"><span>每季股利</span>'+sel("divd",[[0,"不發"],[.1,"盈餘 10%"],[.25,"盈餘 25%"],[.5,"盈餘 50%"]],G.div,"每季股利")+'</div>'+(q?sub("買回或增資一季只能做一次。"):""));
  }else{
    var t=raiseTerms();
    h+=card("投資人募資",sub("現在募資可以拿到約 <b>"+fmtMoney(t.cash)+"</b>，要讓出 "+pct(t.share)+" 股份（你目前有 "+pct(G.equity)+"）。選擇投資人的類型：")+Object.keys(INVT).map(function(k){return item(INVT[k].name,INVT[k].desc,btn("洽談","raiseF",k,"sm",wait>0||G.stage<1));}).join("")+(wait>0&&G.flags.raise!=null?sub("一年只能募資一次，還要 "+Math.ceil(wait/28)+" 個月。"):G.stage<1?sub("升級為小型公司後才能募資。"):""));
  }
  return h+card("投資人",G.invs.length?sub("平均滿意度 "+Math.round(invSat()))+G.invs.map(function(i){return '<div class="item"><span class="who"><b>'+esc(i.name)+'</b><small>'+INVT[i.type].name+"・持股 "+pct(i.share)+"・"+INVT[i.type].desc+'</small>'+pline("滿意",i.sat)+'</span></div>';}).join(""):sub("目前沒有外部投資人，你可以自由決定方向。"));
}
ACT.raiseF=function(k){var t=raiseTerms();confirmBox("向"+INVT[k].name+"投資人募資？","拿到 "+fmtMoney(t.cash)+"，讓出 "+pct(t.share)+" 股份。之後要顧到他們的期待。",function(){var e=raiseFund(k);toast(e||"資金入帳");sfx(e?"error":"deal");UI.render();});};
act("buyb",function(v){return buyback(+v);},"買回完成","deal");act("issue",function(v){return issueStock(+v);},"增資完成","deal");ACT.divd=function(v){G.div=+v;UI.render();};

/* ================= 市場：風向、對手、品牌、法規、供應 ================= */
var _market=PANELS.market;
PANELS.market=function(){
  var v=views("market",[["wind","市場"],["rival","對手"],["brand","品牌"],["reg","法規"],["sup","供應"]]),c=UI.view.market;
  if(c==="rival")return v+G.rivals.map(function(r,i){
    var S=rivalSty(r),b=CAT_KEYS.slice().sort(function(x,y){return r.str[y]-r.str[x];}).slice(0,3),w=G.day-(r.acted||-99)<MONTH_DAYS;
    return card("對手："+esc(r.name),'<div class="statline">'+stat2("估值",fmtMoney(r.val))+stat2("關係",Math.round(r.rel||0))+stat2("風格",'<small>'+S.p+'</small>')+'</div>'+sub("強項："+b.map(function(x){return CATS[x].name+" "+r.str[x].toFixed(1);}).join("、")+(r.war?'<br><span class="bad-t">正在'+CATS[r.war.cat].name+"市場打價格戰，剩 "+r.war.left+" 個月</span>":"")+(r.pact?'<br><span class="good-t">合作中，剩 '+r.pact+" 個月</span>":""))+
      '<div class="btnrow">'+Object.keys(RACT).map(function(a){return btn(RACT[a].name+" "+fmtMoney(rivalActCost(a)),"ract",i+":"+a,"ghost sm",w||G.stage<1||G.money<rivalActCost(a)||a==="sue"&&!ownPatents(),RACT[a].desc);}).join("")+'</div>'+(w?sub("每家公司一個月只能行動一次。"):""));}).join("");
  if(c==="brand")return v+card("品牌",pline("知名度",G.brand)+Object.keys(BDIM).map(function(k){return pline(BDIM[k],G.bdim[k]);}).join("")+sub("粉絲 "+fmtNum(G.fans)+" 人・名聲 "+repNow())+sub("好感提高市場潛力；信任影響金融、健康與企業產品；專業提高外包報酬；精品感撐得起高價；社會形象影響危機與法規。"))+
    card("行銷熱度",CAMPAIGNS.map(function(x,i){var f=mktFatigue(i);return f<.98?item(x.name,"效果剩 "+pct(f)+"，過一陣子會恢復"):"";}).join("")||sub("目前沒有看膩的活動。"));
  if(c==="reg")return v+card("資料與隱私",'<div class="diff">'+[["少收資料","信任 +，收入 −3%"],["一般","標準"],["盡量收集","收入 +5%，信任 −、風險 +"]].map(function(x,i){return '<button type="button" class="'+(G.priv===i?"on":"")+'" data-act="priv" data-v="'+i+'">'+x[0]+'<small>'+x[1]+'</small></button>';}).join("")+'</div>')+
    card("法規",REG_KEYS.map(function(k){var r=regOf(k),h=regHot(k),R=REGS[k];return '<div class="item"><span class="who"><b>'+R.name+' <span class="tag'+(r.lv>=2?" bad-tag":"")+'">'+["沒有規定","寬鬆","一般","嚴格"][r.lv]+'</span></b><small>'+R.desc+"・跟公司的關係："+(h>.9?"很大":h>.4?"普通":"不大")+(r.due?"・"+r.due+" 個月後變嚴":"")+'</small>'+(r.lv?pline("合規",r.comp):"")+'</span><span class="price">'+(r.lv?btn("改善 "+fmtMoney(regCost(k)),"comply",k,"sm",r.comp>=100||G.money<regCost(k))+(G.stage>=3?btn("遊說","lobby",k,"ghost sm",G.money<regCost(k)*2):""):"")+'</span></div>';}).join("")+sub("規定越嚴、合規越低、關係越大，就越可能被開罰。"));
  if(c==="sup")return v+supplyPanel();
  var E=ECON[G.econ.k],e=eraNow(),g=G.gev;
  return v+card("景氣與時代",item("景氣："+E.name,E.desc+(G.econ.next?'<br><span class="warn-t">下一期可能是「'+ECON[G.econ.next].name+'」</span>':""),"","")+item("時代："+e.name,"看好 "+e.hot.map(function(x){return CATS[x].name;}).join("、")+(e.cold.length?"；退燒 "+e.cold.map(function(x){return CATS[x].name;}).join("、"):"")+(G.era.warn?'<br><span class="warn-t">約 '+Math.max(1,Math.ceil(G.era.left/28))+" 個月後進入「"+ERAS[G.era.next].name+"」</span>":""))+(g?item("全球："+GEV[g.id].name,GEV[g.id].desc+"・"+(g.st==="warn"?"約 "+g.left+" 天後可能發生":"還有 "+Math.ceil(g.left/28)+" 個月")):""))+_market();
};
ACT.ract=function(v){var a=v.split(":"),r=G.rivals[+a[0]];function go(){var e=rivalAct(+a[0],a[1]);toast(e||RACT[a[1]].name+"完成");sfx(e?"error":"good");UI.render();}if(["war","poach","sue"].indexOf(a[1])>=0)confirmBox("對 "+r.name+RACT[a[1]].name+"？",RACT[a[1]].desc+"。費用 "+fmtMoney(rivalActCost(a[1]))+"。",go);else go();};
act("priv",function(v){G.priv=+v;return "";});act("comply",complyReg,"改善完成","good");act("lobby",lobbyReg);
function supplyPanel(){
  if(!done("hw")&&!hasHw())return card("供應鏈",sub("研究「硬體實驗室」之後，做智慧硬體、穿戴、家居或機器人時會用到供應鏈。"));
  var S=G.sup,F=FACT[S.fact];
  function pick2(t,k,T){return '<div class="mini strong">'+t+'</div><div class="diff">'+Object.keys(T).map(function(i){return '<button type="button" class="'+(S[k]===i?"on":"")+'" data-act="sup" data-v="'+k+":"+i+'">'+T[i].name+'<small>'+T[i].desc+'</small></button>';}).join("")+'</div>';}
  return card("供應鏈",'<div class="statline">'+stat2("供貨率",pct(supplyRate()))+stat2("良率",pct(yieldRate()))+stat2("硬體收入","×"+hwFactor().toFixed(2))+'</div>'+(S.cut?'<p class="advice bad">'+S.cut.why+"，還要 "+S.cut.left+" 個月恢復。</p>":"")+pick2("運送方式","log",LOGIS)+pick2("庫存","stock",STOCKP))+
    card("供應商",SUPPLIERS.map(function(s){var m=S.main===s.id,a=S.alt===s.id;return item(s.name+(m?" ★主要":a?" ☆備用":""),COUNTRIES[s.c].name+"・"+s.desc+"<br>價格 ×"+s.price+"・品質 "+s.q+"・準時 "+pct(s.rel)+"・環保 "+pct(s.green),(m?"":btn("主要","sup","main:"+s.id,"sm")+btn(a?"取消備用":"備用","sup","alt:"+s.id,"ghost sm")));}).join(""))+
    card("工廠",Object.keys(FACT).map(function(k){var x=FACT[k];return item(x.name,x.desc+(x.mon?"・每月 "+fmtMoney(x.mon):""),S.fact===k?"<small>使用中</small>":k==="oem"?"":btn(fmtMoney(x.cost),"factB",k,"sm",G.stage<3||G.money<x.cost));}).join("")+(S.fact!=="oem"?item("自動化 "+S.auto+"/3","良率與利潤 +、固定支出 −",btn("升級 "+fmtMoney(1.5e6*(S.auto+1)),"sup","auto:1","sm",S.auto>=3||!done("autofac"))):""));
}
act("sup",function(v){var a=v.split(":");return setSupply(a[0],a[1]);});
ACT.factB=function(k){confirmBox(FACT[k].name+"？","投入 "+fmtMoney(FACT[k].cost)+"，之後每月固定支出 "+fmtMoney(FACT[k].mon)+"。",function(){var e=setSupply("fact",k);toast(e||"工廠啟用");sfx(e?"error":"build");UI.render();});};

/* ================= 集團 ================= */
PANELS.corp=function(){
  var v=views("corp",[["posi","定位"],["inno","創新"],["ma","併購"],["sub","子公司"]]),c=UI.view.corp;
  if(c==="posi")return v+card("公司定位",sub(G.posi?"目前定位：<b>"+POSI[G.posi].name+"</b>":"公司的作風會慢慢累積成分數，滿 20 分就能確立定位。一年只能換一次。")+posRank().map(function(k){var P=POSI[k],s=G.pos[k]||0;return '<div class="item"><span class="who"><b>'+(G.posi===k?"★ ":"")+P.name+'</b><small><span class="good-t">'+P.good+'</span>・<span class="bad-t">'+P.bad+'</span></small>'+pline("像不像",s,null,"var(--bar-info)")+'</span><span class="price">'+(G.posi===k?"":btn("確立","posi",k,"sm",G.stage<2||s<20||G.day-G.posDay<336))+'</span></div>';}).join("")+(G.stage<2?sub("中型企業後才能確立定位。"):""));
  if(c==="inno"){
    var max=1+roomsOf("innolab").length,cats=CAT_KEYS.filter(catUnlocked);if(cats.indexOf(UI.ic)<0)UI.ic=cats[cats.length-1];
    return v+card("內部創業 "+G.inno.length+"/"+max,G.inno.map(function(x){return item(esc(x.name)+"・"+CATS[x.cat].name,x.wait?"通過"+INNO_ST[x.st-1]+"，要不要繼續投入？":INNO_ST[x.st]+"中，還要 "+x.left+" 天・成功率約 "+pct(x.odds),x.wait?btn("加碼 "+fmtMoney(innoCost(x.st)),"innoGo",x.id+":1","sm",G.money<innoCost(x.st))+btn("停止","innoGo",x.id+":0","ghost sm"):"");}).join("")+
        (G.stage>=3?'<div class="frow">'+sel("innoCat",cats.map(function(k){return [k,CATS[k].name];}),UI.ic,"產品類型")+btn("成立小組 "+fmtMoney(innoCost(0)),"innoStart","","sm",G.inno.length>=max||G.money<innoCost(0))+'</div>':"")+sub(G.stage<3?"大型企業後才有餘力內部創業。":"三個階段都過關就會直接上市一款新產品，不占用開發人力。"))+
      card("投資新創 "+G.cvc.length+"/5",G.cvc.map(function(x){return item(esc(x.name),CATS[x.cat].name+"・還要 "+x.left+" 個月見分曉",fmtMoney(x.amt));}).join("")+btn("投資一家 "+fmtMoney(3e5*(1+Math.max(0,G.stage-4)*.8)),"cvc","","ghost sm",G.stage<4||G.cvc.length>=5)+sub(G.stage<4?"上市集團後才有創投部門。":"四成會血本無歸，也有機會翻好幾倍。"));
  }
  if(c==="ma")return v+card("併購機會",G.stage<3?sub("大型企業後才會有併購機會。"):G.ma.length?G.ma.map(function(m){return '<div class="proj"><div class="proj-head"><b>'+esc(m.name)+'</b><span class="price">'+fmtMoney(m.price)+'</span></div>'+sub(MATYPE[m.type].name+"・"+MATYPE[m.type].desc+"・"+CATS[m.cat].name+"・員工 "+m.staff+" 人")+(m.seen?sub(m.risk?"調查發現："+m.risk:"調查沒有發現問題",m.risk?"bad-t":"good-t")+sub("文化差距 "+m.gap+"（越大整合越慢）"):sub("還沒做盡職調查，可能有看不到的問題。","warn-t"))+
      '<div class="btnrow">'+(m.seen?"":btn("調查 "+fmtMoney(ddCost(m)),"dd",m.id,"ghost sm"))+btn("併入公司","acq",m.id+":0","sm",G.money<m.price)+(G.stage>=5?btn("當子公司","acq",m.id+":1","ghost sm",G.money<m.price):"")+'</div></div>';}).join(""):sub("目前沒有合適的公司，每季會更新名單。"))+(G.integ>0?card("併購整合",pline("整合壓力",G.integ*3.3,Math.round(G.integ),fatColor(G.integ*3.3))+sub("壓力大時士氣和效率會下降，會隨時間慢慢消化。")):"");
  return v+card("子公司 "+G.subs.length,G.stage<5?sub(STAGES[5].name+"後，可以把產品獨立成子公司，或把併購來的公司保留為子公司。"):G.subs.length?G.subs.map(function(s){return '<div class="proj"><div class="proj-head"><b>'+esc(s.name)+(s.pub?"（已上市）":"")+'</b><span class="price">'+fmtMoney(s.val)+'</span></div>'+sub(CATS[s.cat].name+"・月收入 "+fmtMoney(s.rev)+"・每月上繳 "+fmtMoney(subDividend(s))+"・士氣 "+Math.round(s.mor))+
    '<div class="diff">'+SUB_AUTO.map(function(a,i){return '<button type="button" class="'+(s.auto===i?"on":"")+'" data-act="subA" data-v="'+s.id+":a"+i+'">'+a.name+'<small>'+a.desc+'</small></button>';}).join("")+'</div><div class="btnrow">'+btn("增資 "+fmtMoney(s.val*.12),"subA",s.id+":fund","ghost sm",G.money<s.val*.12)+btn("獨立上市","subA",s.id+":ipo","ghost sm",s.pub||s.val<8e6)+btn("出售","subSell",s.id,"ghost sm danger")+'</div></div>';}).join(""):sub("還沒有子公司。到產品的「更多」裡，可以把月收入 $30,000 以上的產品獨立出去。"));
};
act("posi",setPosition,"公司定位確立了","fanfare");ACT.innoCat=function(v){UI.ic=v;UI.render();};act("innoStart",function(){return startInno(UI.ic);},"內部創業小組成立","build");act("innoGo",function(v){var a=v.split(":");return innoGo(+a[0],a[1]==="1");});
act("cvc",cvcInvest,"投資完成","deal");act("dd",function(v){return dueDil(+v);},"調查報告出來了");
ACT.acq=function(v){var a=v.split(":"),m=G.ma.filter(function(x){return x.id===+a[0];})[0];if(!m)return;confirmBox("併購 "+m.name+"？","花費 "+fmtMoney(m.price)+(m.seen?"。":"。還沒做盡職調查，可能會有意外支出。"),function(){var e=acquireCo(+a[0],a[1]==="1");toast(e||"併購完成");sfx(e?"error":"deal");UI.render();});};
act("subA",function(v){var a=v.split(":");return subAct(+a[0],a[1]);});
ACT.subSell=function(v){var s=G.subs.filter(function(x){return x.id===+v;})[0];confirmBox("出售「"+s.name+"」？","大約可以拿回 "+fmtMoney(s.val*.9*ECON[G.econ.k].ma)+"，之後不再有上繳收入。",function(){subAct(+v,"sell");sfx("deal");UI.render();});};
