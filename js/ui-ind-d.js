"use strict";
/* ================= 介面 D 組：醫院（vet）、太空公司（space）分頁與事業頁 =================
   載入順序：ui-inn.js／ui-ff.js 之後（TABX 已存在；prod/lab/market 的 fn 由 ui-inn 包裝呼叫，
   其他分頁只改名）。UI2.vet／UI2.space 由 ui-ind.js 的 UIB 包裝在呼叫時查表，所以在這裡定義即可。
   畫面顯示既有 BZ 狀態的真實數字，操作按鈕沿用 ui-new4.js 已註冊的 act。 */
TABX.vet={proj:{n:"醫療案子",ic:"heart"},prod:{n:"醫療服務",ic:"heart"},lab:{n:"醫療品質",ic:"shield"},market:{n:"醫療市場",ic:"globe"},office:{n:"院區",ic:"office"},war:{n:"醫療競爭",ic:"swords"},world:{n:"分院",ic:"globe"},corp:{n:"醫療體系",ic:"staff"},story:{n:"醫院故事",ic:"book"}};
TABX.space={proj:{n:"發射訂單",ic:"flag"},prod:{n:"火箭與任務",ic:"spark"},lab:{n:"航太技術",ic:"flask"},market:{n:"航太市場",ic:"globe"},office:{n:"廠區",ic:"office"},war:{n:"搶合約",ic:"swords"},world:{n:"海外射場",ic:"globe"},corp:{n:"航太集團",ic:"staff"},story:{n:"太空故事",ic:"book"}};
PX.HEAD.unshift([/^門診與住院|^住院病人|^醫療設備/, "heart"],[/^醫療服務|^健保與自費/, "heart"],[/^醫療品質|^感控與評鑑/, "shield"],[/^醫療市場/, "globe"],[/^火箭與任務|^發射紀錄/, "spark"],[/^航太技術/, "flask"],[/^航太市場/, "globe"]);
function dWait(L){return L&&L.open?"":card("還沒開業",sub("先到總覽把需要的空間蓋好，按「開業」。開業之後，這裡就能用了。"));}
function dRoomN(t){return roomsOf(t).length;}

/* ================= 醫院事業頁 ================= */
UI2.vet=function(L){
  var c=vtCalc(L),h;
  h=card("門診與住院",'<div class="statline">'+stat2("診間",L.rm+" 間")+stat2("住院床位",L.inp.length+"/"+L.bed)+stat2("固定就診",fmtNum(Math.round(L.reg))+" 人次")+'</div>'+
    pline("滿意度",L.rv)+pline("候診擁擠",Math.min(100,L.wait*70),L.wait>1.15?"太擠了":L.wait>.85?"剛好滿":"很輕鬆")+
    sub("這週大約有 "+Math.round(c.come)+" 位病人要來，門診看得完 "+Math.round(vtCanSee(L))+" 位。診間是實體蓋的，蓋幾間就是幾間。")+
    '<div class="btnrow">'+btn("再蓋一間診間 "+fmtMoney(indCost("petroom")),"indMore","petroom","sm",G.money<indCost("petroom"))+'</div>'+
    bzTog("夜間急診",L.lv<2?"事業 2 級才能開":"就診人次多 15%，重症病人比較多，醫師會比較累","vtNight","",L.nt)+
    bzHead("掛號與診療收費")+bzPick("vtPr","",VTPR.map(function(x,i){return [i,x.n,"×"+x.m];}),L.pr));
  h+=card("住院病人",(L.inp.length?L.inp.map(function(p){
      return '<div class="item"><span class="who"><b>'+esc(p.il)+'</b><small>住院第 '+Math.max(1,p.w)+' 週・健康 '+Math.round(p.hp)+'</small>'+bar(p.hp,100,lvlColor(p.hp))+'</span></div>';
    }).join("")+sub("健康好到 82 就可以出院。照現在的照顧，每週大約 +"+Math.max(0,Math.round(vtHeal(L)))+"，手術室、加護病房和護理人力會再加快。")
    :sub(L.bed?"現在沒有病人住院，病床都鋪好了。":"還沒有住院床位。蓋一般病房放病床，才能收住院病人。"))+
    bzHead("夜間照顧方式")+bzPick("vtCare","",VTCARE.map(function(x,i){return [i,x.n,x.c?"每床每週 "+fmtMoney(n4Cost(x.c*opsMul())):x.d];}),L.care));
  var eqd={xray:"骨頭和胸腔看得清清楚楚",echo:"心臟和腹部即時影像",op:"大手術不用再轉院",ct:"最精細的影像，診斷最準"};
  h+=card("醫療設備",Object.keys(VTEQ).map(function(k){var E=VTEQ[k],e=vtEqBlock(k);
    return item(E.n,eqd[k]||E.d,L.eq[k]?"已經有了":L.lv<E.lv?"事業 "+E.lv+" 級":btn(fmtMoney(vtEqCost(k)),"vtEq",k,"sm",!!e,e));}).join("")+
    sub("設備會讓診療費提高，住院病人也好得比較快。影像室、手術室這些實體空間的效果會另外疊加。"));
  return h;
};

/* ================= 太空事業頁 ================= */
UI2.space=function(L){
  var r=L.rk,R=r&&RSZ[r.k],u=scLoad(L),h;
  h=card("火箭與任務",wxRow()+'<div class="statline">'+stat2("成功",L.ok+"/"+L.fly)+stat2("連續成功",L.row+" 次")+stat2("自己的衛星",L.sat.length+" 顆")+'</div>'+n4Say(L)+
    (r?bzHead(R.n+(r.st==="build"?"：正在組裝":r.st==="test"?"："+SCTEST[r.tk].n+"，還有 "+r.tl+" 天":"：站在發射台上"))+
      (r.st==="build"?pline("組裝進度",r.f*100,pct(r.f)):"")+pline("預估成功率",scSay(L)*100,pct(scSay(L)))+
      (r.k==="moon"?"":pline("酬載",u/Math.max(1,R.cap)*100,u+"/"+R.cap,"var(--bar-info)"))+
      sub("這是大家估計的成功率，還沒找到的問題不會算在裡面。任務控制室、測試區和品保工程師會讓它更穩。")+
      (r.st==="ready"?'<div class="btnrow">'+btn("決定要不要發射","scNow","","")+'</div>'+(r.hold>G.day?sub("說好 "+(r.hold-G.day)+" 天後再看。"):""):"")
      :sub("現在沒有火箭。選一種來造吧。"))+
    '<div class="btnrow">'+btn("再蓋一間組裝室 "+fmtMoney(indCost("cleanroom")),"indMore","cleanroom","ghost sm",G.money<indCost("cleanroom"))+'</div>');
  if(r)h+=card("發射前測試",Object.keys(SCTEST).map(function(t){var T=SCTEST[t],d=r.t.indexOf(t)>=0,c=scTestCost(L,t);
    return item(T.n,"成功率 +"+T.r+"%・"+T.d+" 天・有機會找到問題"+(T.boom?"・很小的機會會炸掉":""),d?"做過了":btn(fmtMoney(c),"scTest",t,"sm",r.st!=="ready"||G.money<c));}).join("")+
    (r.st==="build"?sub("組裝好才能測試。"):""));
  else h+=card("要造哪一種火箭",RSZ_KEYS.map(function(k){var Q=RSZ[k],e=scBlock(k);
    return item(Q.n,(Q.cap?"可以載 "+Q.cap+" 單位":"成功的話，獎金 "+fmtMoney(Q.win*opsMul()))+"・目前成功率大約 "+pct(clamp(scBase(L,k)/100,.05,.98)),
      L.lv<Q.lv?"事業 "+Q.lv+" 級":btn("開始造 "+fmtMoney(scParts(L,k)),"scBuild",k,"sm",!!e,e));}).join("")+
    sub("手上要送的東西一共 "+sum(L.od,function(o){return o.w;})+" 單位。"));
  h+=card("要送上天的酬載",(L.od.length?L.od.map(function(o,i){var d=o.due-G.day;
      return item(esc(o.n)+(o.on?"（已經裝上）":""),(o.own?"自己的衛星":esc(o.c)+"・運費 "+fmtMoney(o.fee)+"・"+(d<21?'<span class="bad-t">剩 '+d+" 天</span>":"剩 "+d+" 天"))+"・重量 "+o.w,
        r&&r.k!=="moon"?btn(o.on?"拿下來":"裝上去","scPut",i,o.on?"ghost sm":"sm"):"");}).join("")
    :sub("目前沒有要送的東西，過幾天就會有客戶來問。"))+
    (r&&r.k!=="moon"&&L.od.length?'<div class="btnrow">'+btn("幫我裝","scFill","","ghost sm")+'</div>':"")+
    bzTog("買發射保險","發射失敗時，賠運費的六成和一半的零件錢"+(r?"・這次 "+fmtMoney(scInsCost(L)):""),"scIns","",L.ins));
  h+=card("組裝人手",bzPick("scEff","",n4Opt(SCEFF),L.eff));
  if(L.lv>=3)h+=card("自己的衛星",Object.keys(SCOWN).map(function(k){var W=SCOWN[k],n=L.sat.filter(function(s){return s.k===k;}).length,c=scOwnCost(k);
    return item(W.n+(n?" ×"+n:""),W.d+"・每月最多 "+fmtMoney(W.inc*opsMul())+"・重量 "+W.w,btn(fmtMoney(c),"scOwn",k,"sm",G.money<c));}).join("")+
    sub("做好以後要裝上火箭送上去，可以工作四年。同一種越多，每一顆賺得越少。"));
  if(L.hist.length)h+=card("發射紀錄",L.hist.map(function(x){return item(RSZ[x.k].n,(x.n?"載了 "+x.n+" 件":"沒有載東西")+"・"+(G.day-x.d)+" 天前",lamp(x.ok?"g":"r",x.ok?"成功":"失敗"));}).join(""));
  return h;
};

/* ================= 醫院分頁 ================= */
TABX.vet.prod.fn=function(){
  var L=v2L("vet");if(!L||!L.open)return dWait(L);
  var c=vtCalc(L),nhi=L.hp2?L.hp2.nhi:.25;
  return card("醫療服務",'<div class="statline">'+stat2("門診量能",Math.round(vtCanSee(L))+" 人次/週")+stat2("預估就診",Math.round(c.come)+" 人次")+stat2("佔床率",L.bed?pct(L.inp.length/L.bed):"—")+'</div>'+
    pline("滿意度",L.rv)+pline("候診擁擠",Math.min(100,L.wait*70),L.wait>1.15?"太擠了":"還可以")+
    sub("診間 "+L.rm+" 間、住院床位 "+L.bed+" 床（一般病房 "+dRoomN("hpward")+" 間、加護病房 "+dRoomN("hpicu")+" 間）、手術室 "+dRoomN("hpop")+" 間、急診室 "+dRoomN("hper")+" 間。"))+
    card("健保與自費",pline("健保占比",nhi*100,pct(nhi))+pline("自費占比",(1-nhi)*100,pct(1-nhi))+
    sub(indLic("hpnhi")?"已有健保特約：給付每週進帳，病人自付變少。健檢中心和月子中心會拉高自費占比。"
      :"還沒有健保特約，收入靠自費，滿意度會慢慢掉。有藥局和檢驗室就能申請。")+
    '<div class="statline">'+stat2("健檢中心",dRoomN("hpcheck")+" 間")+stat2("月子中心",dRoomN("hpmoon")+" 間")+stat2("本月手術",Math.round(L.m?L.m.op:0)+" 台")+'</div>');
};
TABX.vet.lab.fn=function(){
  var L=v2L("vet");if(!L||!L.open)return dWait(L);
  var rows=[["藥局","hppha","hppharm"],["檢驗室","hplb","hplab"],["影像室","hprad","hpimg"],["復健室","hprehab","hprehabr"],["手術室","hpsur","hpop"],["消毒供應室","hpclean","hpster"]];
  return card("醫療品質",pline("滿意度",L.rv)+
    sub("每週住院恢復大約 +"+Math.max(0,Math.round(vtHeal(L)))+"（手術室、加護病房、檢驗室和護理人力會再加快）。檢傷分級正確率 "+(L.triN?pct(L.tri/L.triN):"還沒有紀錄")+"。")+
    rows.map(function(x){var n=dRoomN(x[2]);
      return item(x[0],n?"有 "+n+" 間・人力覆蓋 "+pct(dCov(x[1])):"還沒有蓋，蓋了品質和收入都會變好",n?"<small>運作中</small>":"<small>未設置</small>");}).join(""))+
    card("感控與評鑑",sub("消毒供應室 "+dRoomN("hpster")+" 間、醫療廢棄物暫存 "+dRoomN("hpwaste")+" 間。感控做得好，院內感染少，稽查也比較容易過。")+
    item("健保特約","給付進帳、就診變多",indLic("hpnhi")?"<small>已有</small>":"<small>未申請</small>")+
    item("醫院評鑑","評鑑等級是醫學中心的門票",indLic("hpeval")?"<small>已通過</small>":"<small>未通過</small>"));
};
TABX.vet.market.fn=function(){
  var L=v2L("vet");if(!L||!L.open)return dWait(L);
  var c=vtCalc(L);
  return card("醫療市場",'<div class="statline">'+stat2("固定就診",fmtNum(Math.round(L.reg))+" 人次")+stat2("預估就診",Math.round(c.come)+" 人次/週")+stat2("門診量能",Math.round(vtCanSee(L))+" 人次/週")+'</div>'+
    pline("滿意度",L.rv)+sub("滿意度好、候診不擠，固定就診的人就會變多。掛號行政顧得好，回診也會慢慢累積。收費目前是「"+VTPR[L.pr].n+"」檔。")+
    item("夜間急診",L.nt?"半夜也收重症，就診人次比較多":"事業 2 級後可以開，急診室會讓效果更好",L.nt?"<small>開著</small>":"<small>未開</small>")+
    item("轉院","累計因為滿床或病情轉出的病人",fmtNum(L.turn||0)+" 人"));
};

/* ================= 太空分頁 ================= */
TABX.space.prod.fn=function(){
  var L=v2L("space");if(!L||!L.open)return dWait(L);
  var r=L.rk;
  return card("火箭與任務",'<div class="statline">'+stat2("成功發射",L.ok+"/"+L.fly)+stat2("連續成功",L.row+" 次")+stat2("飛行經驗",L.kn+" 點")+'</div>'+
    (r?pline("預估成功率",scSay(L)*100,pct(scSay(L)))+(r.st==="build"?pline("組裝進度",r.f*100,pct(r.f)):"")+
      sub("現在是"+RSZ[r.k].n+"，"+(r.st==="build"?"正在組裝":r.st==="test"?"測試中":"站在發射台上")+"。組裝室 "+dRoomN("cleanroom")+" 間、任務控制室 "+dRoomN("scctlr")+" 間、測試區 "+dRoomN("sctest")+" 間。")
      :sub("現在沒有火箭。到「專案 → 事業」選一種來造。"))+
    '<div class="statline">'+stat2("待送酬載",L.od.length+" 件")+stat2("待收運費",fmtMoney(sum(L.od,function(o){return o.fee||0;})))+stat2("自有衛星",L.sat.length+" 顆")+'</div>');
};
TABX.space.lab.fn=function(){
  var L=v2L("space");if(!L||!L.open)return dWait(L);
  var rows=[["任務控制室","scctl","scctlr"],["測試區","scqa","sctest"],["酬載整合間","scpayl","scpay"],["衛星製造間","scsat","scsatrm"],["軌道分析室","scctl","sclab"],["零件倉庫","scasm","scstore"]];
  return card("航太技術",pline("預估成功率",L.rk?scSay(L)*100:0,L.rk?pct(scSay(L)):"沒有火箭")+
    sub("測試找到的問題累計 "+L.found+" 個。成功率由經驗、工程師能力、組裝室、測試和任務控制一起決定。")+
    rows.map(function(x){var n=dRoomN(x[2]);
      return item(x[0],n?"有 "+n+" 間・人力覆蓋 "+pct(dCov(x[1])):"還沒有蓋，蓋了成功率或組裝速度會變好",n?"<small>運作中</small>":"<small>未設置</small>");}).join(""))+
    card("證照與安全",item("射場安全許可","測試和發射更安全",indLic("scrange")?"<small>已有</small>":"<small>未申請</small>")+
    item("無線電頻率執照","自有衛星通訊加值月費",indLic("scfreq")?"<small>已有</small>":"<small>未申請</small>"));
};
TABX.space.market.fn=function(){
  var L=v2L("space");if(!L||!L.open)return dWait(L);
  return card("航太市場",'<div class="statline">'+stat2("待送酬載",L.od.length+" 件")+stat2("待收運費",fmtMoney(sum(L.od,function(o){return o.fee||0;})))+stat2("連續成功",L.row+" 發")+'</div>'+
    sub("客戶最看重連續成功和準時。訂單等太久會被別家拿走，快到期的要先裝上火箭。")+
    (L.od.length?L.od.map(function(o){var d=o.due-G.day;
      return item(esc(o.n),esc(o.c)+"・重量 "+o.w+"・運費 "+fmtMoney(o.fee),d<21?'<span class="bad-t">剩 '+d+" 天</span>":"剩 "+d+" 天");}).join("")
      :sub("目前沒有訂單，過幾天就會有客戶來問。"))+
    item("自有衛星月費","天氣、通訊、觀測衛星每個月進帳",fmtMoney(sum(L.sat,function(s){return SCOWN[s.k]?SCOWN[s.k].inc:0;}))+"/月"));
};
