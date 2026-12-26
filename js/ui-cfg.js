"use strict";
/* ================= 介面：指標面板與成長階段 =================
   只有寫了設定檔的公司才有這張卡片。數字都是現算的，看了不會改變任何東西。 */
function kpiCard(k){
  var T={good:"tag kp-good",mid:"tag",bad:"tag kp-bad"},S=cfgStep(k);
  return card("經營指標",kpiList(k).map(function(x){return '<div class="item"><span class="who"><b>'+x.name+'</b><small>'+x.tip+'</small></span><span class="'+(x.lv?T[x.lv]:"kp-v")+(x.v===null?" kp-no":"")+'">'+x.t+'</span></div>';}).join("")+
    sub("成長階段 "+Math.min(S.i+1,S.n)+"/"+S.n+"・"+(S.step?S.step.name+"。下一步："+S.step.goal+(S.step.open?"，做到之後開放"+S.step.open:""):"每一階段都做到了")+"。"));
}
var _cfHome=PANELS.home;
PANELS.home=function(){
  var h=_cfHome(),k=v2co()||(G.co||"soft")==="soft"&&"soft";if(!k)return h;
  var i=h.lastIndexOf('<div class="card');return i<0?h+kpiCard(k):h.slice(0,i)+kpiCard(k)+h.slice(i);
};
