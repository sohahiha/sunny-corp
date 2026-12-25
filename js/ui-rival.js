"use strict";
/* ================= 市場 → 對手 =================
   上面是主要的 5 家（原本的畫面），下面是其他公司，可以用行業和大小篩選 */
var RU={b:"",o:"val"};
function coName(k){return k==="soft"?"軟體設計":BIZ[k]?BIZ[k].name:"";}
var _rMarket=PANELS.market;PANELS.market=function(){
  var h=_rMarket();if(UI.view.market!=="rival"||!G.riv)return h;var R=G.riv,l=R.l.filter(function(r){return !RU.b||r.b===RU.b;}).sort(function(a,b){return RU.o==="rel"?b.rel-a.rel:RU.o==="new"?b.born-a.born:b.val-a.val;});
  h+=card("其他公司 "+R.l.length+" 家",'<div class="frow">'+sel("rvB",[["","全部行業"]].concat(CO_KEYS.map(function(k){return [k,coName(k)];})),RU.b,"行業")+sel("rvO",[["val","大的在前面"],["rel","關係好的在前面"],["new","新開的在前面"]],RU.o,"排序")+'</div>'+
    longList("riv",l,function(r){return '<div class="item"><i class="ip-dot" style="background:'+r.color+'"></i><span class="who"><b>'+esc(r.name)+(r.pub?' <span class="tag k-c">上市</span>':"")+(r.ex?' <span class="tag k-p">你以前的員工</span>':"")+'</b><small>'+coName(r.b)+"・"+esc(r.c)+"・"+(r.d||RPER[r.p].t)+(r.mem.length?"<br>記得："+r.mem.slice(-2).map(function(m){return "第 "+m.y+" 年，"+esc(m.t);}).join("、"):"")+'</small></span><span class="price">'+fmtMoney(r.val)+'<br><small>關係 '+Math.round(r.rel)+'</small></span></div>';},10));
  if(R.log.length)h+=card("產業新聞",'<ul class="feed">'+R.log.slice(0,8).map(function(x){return '<li><small>'+dayText(x.d)+'</small>'+esc(x.t)+'</li>';}).join("")+'</ul>');return h;
};
ACT.rvB=function(v){RU.b=v;UI.render();};ACT.rvO=function(v){RU.o=v;UI.render();};
TIPS.push(["riv2","很多對手","「市場」的「對手」可以看到所有公司。他們會開業、合併、上市、倒閉，也會記得你做過的事。",function(){return !!G.riv&&(G.stats.rvact||0)>0;}]);
