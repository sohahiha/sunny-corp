"use strict";
/* ================= 市場 → 風險 ================= */
var _dViews=views;views=function(tab,list){if(tab==="market"&&!list.some(function(x){return x[0]==="risk";}))list=list.concat([["risk","風險"]]);return _dViews(tab,list);};
var _dMarket=PANELS.market;PANELS.market=function(){
  var h=_dMarket();if(UI.view.market!=="risk"||!G.dis)return h;var D=G.dis,C=D.cur,i=h.indexOf("</div>")+6,v=h.slice(0,i);
  if(C)v+=card(DIS[C.id].n,sub(C.st===1?"大約 "+Math.max(1,C.d-G.day)+" 天後到。":C.st===2?"正在發生。產出 −30%。":"正在復原，還要 "+Math.max(1,C.till-G.day)+" 天。產出 −12%。"));
  v+=card("平常的準備",sub("天災很少發生，大約五年一次。準備不是一定要買，但是買了會少損失很多。")+DPREP_KEYS.map(function(k){var P=DPREP[k],on=D.prep[k];return item((on?"✓ ":"")+P.n,P.t+(k==="ins"?"（現在每月約 "+fmtMoney(avgRevenue3()*.004)+"）":""),k==="ins"?btn(on?"取消":"投保","disPr",k,on?"ghost sm":"sm"):on?"<small>準備好了</small>":btn(fmtMoney(disPrepCost(k)),"disPr",k,"sm",G.stage<1||G.money<disPrepCost(k)));}).join(""));
  var m=DIS_KEYS.filter(function(k){return DIS[k].hit.some(disLine);});v+=card("你們怕哪些天災",m.length?m.map(function(k){return item(DIS[k].n,(DIS[k].mo.length===12?"全年":DIS[k].mo[0]+"～"+DIS[k].mo[DIS[k].mo.length-1]+" 月")+"・"+(DIS[k].warn?DIS[k].warn+" 天前會知道":"沒有預警"));}).join(""):sub("你們的行業不太會受到天災影響。"));
  v+=card("多久發生一次",'<div class="diff">'+[["關閉","不會發生"],["很少","大約五年一次"],["常常","大約一年半一次"]].map(function(x,j){return '<button type="button" class="'+(D.md===j?"on":"")+'" data-act="disMd" data-v="'+j+'">'+x[0]+'<small>'+x[1]+'</small></button>';}).join("")+'</div>');
  if(D.hist.length)v+=card("發生過的",D.hist.slice().reverse().map(function(h){return item(DIS[h.id].n,"第 "+h.y+" 年・"+(h.hit?(h.p>=2?"你們先顧到人":"一起走過來了"):"沒有直接影響你們"));}).join(""));return v;
};
act("disPr",disPrep,"準備好了","good");ACT.disMd=function(v){G.dis.md=+v;sfx("click");UI.render();};
TIPS.push(["risk","天災和準備","「市場」的「風險」可以買保險、做準備，也可以把天災關掉。天災不會讓公司倒閉。",function(){return !!(G.dis&&(G.dis.cur||G.day>336));}]);
