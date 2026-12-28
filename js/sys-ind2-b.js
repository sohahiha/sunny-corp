"use strict";
/* ================= 電競戰隊新玩法：基地空間真的有用 =================
   核心沿用 BZ.esport（選手 L.pl、賽季 L.sea、戰術 L.tac／L.prof、粉絲 L.fans、贊助 esSponsor），
   這裡只在 day／week／month 包裝前後加上專屬空間與幕後團隊的效果，幅度保守（約 ±5～20%）：
   訓練室＋訓練桌 → 基本功／戰術成長多一截；分析室＋分析師 → 研究對手更容易看穿；
   直播間＋攝影機＋內容製作 → 直播那週粉絲多長；宿舍／心理輔導室／健身訓練室＋領隊／心理師／體能教練 → 狀態恢復。
   載入順序：要在 sys-ind.js 之後（IN2／IND_OLD／INSP 已存在），跟 sys-food2.js 同一層。
   L.es2 是新玩法自己的欄位 {rv 粉絲評價, fan0 開張時粉絲}，不覆蓋既有 BZ 欄位。 */
if(typeof INSP!=="undefined"&&!INSP.esport)INSP.esport=["聯賽資格與選手福利稽查","聯賽的人來了。他先看選手的合約和休息紀錄，再去量訓練室的椅子高度。"];
function es2AvgFm(L){return L.pl.length?sum(L.pl,function(p){return p.fm;})/L.pl.length:0;}
function es2Love(L){
  var wr=L.sea&&(L.sea.w+L.sea.l)?L.sea.w/(L.sea.w+L.sea.l):L.hist.length?clamp(1-(L.hist[0].r-1)/7,0,1):.5;
  return clamp(es2AvgFm(L)*.45+wr*30+Math.min(25,Math.log(Math.max(1,L.fans)/2500)/Math.LN10*18+8),0,100);
}
/* 空間加成係數：0～約 .2，給 week 包裝用 */
function es2TrainB(){return Math.min(.2,.05*indN("estrain")+.015*Math.min(5,indItem("esrig"))+.08*cov("escoach"));}
function es2LiveB(){return Math.min(.2,.05*indN("eslive")+.01*Math.min(3,indItem("escam"))+.08*cov("escont"));}
function es2RestB(L){return Math.min(3,(indN("esdorm")?1:0)+(indN("escare")?.7:0)+(indN("esgymr")?.7:0)+cov("eslead")*.8+cov("espsy")*.8+cov("esfit")*.6);}
IN2.esport={
  stat:["win","lose","fan","str","fm"],
  init:function(L){L.es2={rv:58,fan0:L.fans||2500};},
  fix:function(L){if(!isObj(L.es2))L.es2={};L.es2.rv=numOr(L.es2.rv,58,0,100);L.es2.fan0=numOr(L.es2.fan0,L.fans||2500,0);},
  goal:function(L){return IND_OLD.esport.goal?IND_OLD.esport.goal(L):L.hist.some(function(h){return h.r<8;});},
  love:function(L){return es2Love(L);},
  duty:function(L){
    var d=IND_OLD.esport.duty?IND_OLD.esport.duty(L):{tal:9+L.tier*2};
    if(staffOf("escoach").length)d.coa=6+L.tier;
    if(staffOf("esanal").length)d.ana=5+L.tier;
    if(staffOf("escont").length&&L.plan==="stream")d.cnt=6;
    return d;
  },
  idle:function(L){if(L.es2)L.es2.rv=clamp(L.es2.rv-1,0,100);},
  open:function(L){if(L.es2)L.es2.fan0=L.fans;},
  day:function(L){
    /* L.m.day 已由 sys-ind 先 ++。每天只做小事：住得好、有人顧，狀態慢慢回來。 */
    var rec=(indN("esdorm")?.12:0)+(indN("esgymr")?.08:0)+cov("espsy")*.1+cov("eslead")*.06;
    if(rec>0)L.pl.forEach(function(p){if(!p.inj&&p.fm<85)p.fm=clamp(p.fm+rec,5,100);});
    L.m.fm+=es2AvgFm(L);
  },
  week:function(L){
    var fans0=L.fans,str0=L.str||0,w0=L.sea?L.sea.w:0,l0=L.sea?L.sea.l:0,hadSea=!!L.sea,plan=L.plan;
    if(IND_OLD.esport.week)IND_OLD.esport.week(L);
    /* 訓練室：基本功那週，實力成長多一截（舊機制已算 esroom，這裡算新基地的訓練室） */
    var tb=es2TrainB();
    if(plan==="base"&&tb>0)L.pl.forEach(function(p){var cap=62+L.lv*5+p.pot;if(!p.inj&&p.sk<cap&&chance(tb*.9))p.sk++;});
    if(plan==="tac"&&tb>0)L.prof[L.tac]=clamp(L.prof[L.tac]+9*tb,0,100);
    /* 分析室＋分析師：研究對手（或分析型教練）更容易先知道下一場的戰術 */
    if(L.sea&&(plan==="scout"||L.coach==="data")&&!L.hint&&indN("esdata")&&chance(.3+.45*cov("esanal"))){
      L.hint=L.sea.tb[L.sea.wk%7].tac;
    }
    /* 直播間：開直播那週，粉絲再多長一截 */
    if(plan==="stream"){var lb=es2LiveB();if(lb>0)L.fans=Math.round(L.fans*(1+lb*.35));}
    /* 宿舍／心理／體能：每週狀態多回一點，受傷的也比較安心 */
    var rb=es2RestB(L);
    if(rb>0)L.pl.forEach(function(p){p.fm=clamp(p.fm+rb*(p.inj?1.4:1),5,100);});
    /* 本月紀錄（指標面板用） */
    var dw=L.sea?L.sea.w-w0:hadSea&&L.hist.length?Math.max(0,L.hist[0].w-w0):0;
    var dl=L.sea?L.sea.l-l0:hadSea?Math.max(0,14-w0-l0-dw):0;
    L.m.win+=dw;L.m.lose+=dl;L.m.fan+=Math.max(0,L.fans-fans0);L.m.str+=Math.max(0,(L.str||0)-str0);
    if(L.es2)L.es2.rv=clamp(L.es2.rv+(es2Love(L)-L.es2.rv)*.25,0,100);
  },
  month:function(L){
    if(IND_OLD.esport.month)IND_OLD.esport.month(L);
    if(indN("esfan")){L.fans=Math.round(L.fans*1.01);bizInc("esport",effFans(L.fans)*.004*(1+.5*cov("escont")),false,"見面會與周邊");}
    if(indN("eshq")&&indLic("esvenue"))bizInc("esport",esSponsor(L)*.1,false,"主場場館招商");
  },
  quarter:function(L){
    if(IND_OLD.esport.quarter)IND_OLD.esport.quarter(L);
    if(!L.sea)HOOK.log("休賽期：1 月和 7 月開打。把基本功、狀態和粉絲補起來","" );
  },
  why:function(L){
    var w=IND_OLD.esport.why?IND_OLD.esport.why(L):"";if(w)return w;
    if(L.pl.length&&es2AvgFm(L)<45&&!indN("esdorm"))return "全隊平均狀態只有 "+Math.round(es2AvgFm(L))+"，又沒有宿舍。排一週休息，或先蓋選手宿舍。";
    if(L.plan==="stream"&&!staffOf("escont").length)return "這週開直播，但沒有內容製作，粉絲長得比較慢。";
    if(L.sea&&!indN("esdata"))return "賽季進行中，但沒有分析室，研究對手比較吃力。";
    return "";
  },
  busy:function(L){return IND_OLD.esport.busy?IND_OLD.esport.busy(L):L.sea?"賽季還在進行":"";},
  fx:function(L,q,f){if(q.rv&&L.es2)L.es2.rv=clamp(L.es2.rv+q.rv,0,100);if(IND_OLD.esport.fx)IND_OLD.esport.fx(L,q,f);},
  insp:function(L){return .45+.2*cov("eslead")+.15*(indN("esdorm")?1:0)+.1*(indLic("esyouth")?1:0)+.1*cov("espsy");},
  fail:function(L){L.fans=Math.round(L.fans*.97);L.pl.forEach(function(p){p.fm=clamp(p.fm-5,5,100);});if(L.es2)L.es2.rv=clamp(L.es2.rv-7,0,100);}
};
