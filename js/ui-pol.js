"use strict";
/* ================= 組織 → 政策 ================= */
var _pViews=views;views=function(tab,list){if(tab==="org"&&!list.some(function(x){return x[0]==="pol";}))list=list.concat([["pol","政策"]]);return _pViews(tab,list);};
var _pOrg=PANELS.org;PANELS.org=function(){
  var h=_pOrg();if(UI.view.org!=="pol")return h;var P=G.pol,i=h.indexOf("</div>")+6,v=h.slice(0,i),lock=G.stage<4;
  v+=P.on.map(function(o){var p=PROT_BY[o.id];return card("門口有人："+p.t,sub("階段："+PSTAGE[o.lv]+"・"+(o.lv>=3?POLG[o.g].hit:"名聲每週 −0.5"))+'<div class="btnrow">'+btn("去看看","polGo",o.id,"")+'</div>');}).join("");
  v+=card("大家的心情",POLG_KEYS.map(function(g){var a=P.ang[g],w=POL_KEYS.filter(function(k){return POL[k].g[g]&&(P.ef[k]||0)<0;});return '<div class="item"><span class="who"><b>'+POLG[g].name+'</b><small>'+(w.length?"不喜歡："+w.map(function(k){return POL[k].n;}).join("、"):P.fl[g]?"還記得你強硬處理過":"沒有特別的事")+'</small>'+pline("怒氣",a,Math.round(a),a>=60?"var(--bar-bad)":a>=40?"var(--bar-warn)":"var(--bar-good)")+'</span></div>';}).join("")+sub("40 會寫信來，60 會上街，80 會罷工或抵制。政策都放中間，就不會有人生氣。"));
  v+=card("公司政策",sub(lock?STAGES[4].name+"以後才能改。":"一季最多改 2 項，這一季還能改 "+(2-P.ch)+" 項。改了要兩個月才會完全生效。")+POL_KEYS.map(function(k){var D=POL[k];return '<div class="mini strong">'+D.n+(P.lk[k]>G.day?"（答應過了，不能往左改）":"")+'</div>'+kitGrid("polSet",D.o.map(function(o,j){return [k+":"+(j-1),"",o[0],o[1],polV(k)===j-1?"on":""];}),"pl-3");}).join(""));
  if(P.ag.length)v+=card("簽過的協議",P.ag.map(function(a){return item(POLG[a.g].name+"・"+esc(a.rep||""),"「"+POL[a.pol].n+"」，還有 "+Math.ceil((a.d-G.day)/28)+" 個月");}).join(""));return v;
};
ACT.polSet=function(v){var a=v.split(":"),e=polSet(a[0],a[1]);if(e)toast(e);sfx(e?"error":"click");UI.render();};
ACT.polGo=function(id){if(!kitHas("prot",function(d){return d.id===id;})&&!kitHas("nego"))kitAsk("prot",{id:id},{pri:1,now:1});else kitPump();UI.render();};
TIPS.push(["pol","公司政策","「組織」的「政策」可以決定公司的作風。對公司好的選項會賺比較多，可是有人會生氣。",function(){return G.stage>=4;}],["prot","有人在門口","坐下來談有 3 個回合。先問他們為什麼，就會知道哪一個要求最重要。",function(){return !!(G.pol&&G.pol.on.length);}]);
