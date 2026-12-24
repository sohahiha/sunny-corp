"use strict";
/* ================= 介面擴充（五）：辦公室佈局 =================
   佈局小頁、隔壁搭配提示、升級預覽、電梯、評級、倉庫，以及地圖上的搭配標記。規則都在 sys-layout.js。 */
var LU={show:false};
function rmName(k){var r=G.rooms[k];return r?ROOMS[r.type].name:"空房間";}
function layNames(l){return ROOMS[G.rooms[l.a].type].name+" × "+ROOMS[G.rooms[l.b].type].name;}
function badFx(t){return ROOMS[t].office?"產出 −5%":t==="lab"?"研究點數 −4%":"士氣 −0.6";}
function tagG(t){return '<span class="ltag">'+t+'</span>';}
function tagB(t){return '<span class="ltag bad">'+t+'</span>';}
/* 空房間清單：蓋在這裡會跟誰搭配 */
function layHint(k,t){
  var l=layTry(k,t);if(!l.length)return "";
  return '<span class="ltags">'+l.map(function(x){return x.bad?tagB("太吵："+rmName(x.k)):tagG(LAYS[x.id].name+"："+rmName(x.k));}).join("")+'</span>';
}
/* 房間卡片：目前的搭配，和還能搭什麼 */
function layCard(k){
  var r=G.rooms[k];if(!r)return "";var l=layOfRoom(k),nb=LAY_NB[k]||[],T=ROOMS[r.type],h="";
  l.forEach(function(x){h+='<div class="lrow'+(x.bad?" bad":"")+'"><b>'+(x.bad?"太吵了":LAYS[x.id].name)+'</b><small>'+(x.bad?rmName(k)+"和"+rmName(x.k)+"相鄰，"+rmName(x.q)+badFx(G.rooms[x.q].type):"隔壁是"+rmName(x.k)+"・"+layFx(LAYS[x.id],x.p))+'</small></div>';});
  var sug=LAYS_KEYS.filter(function(id){var L=LAYS[id];return (L.a.indexOf(r.type)>=0||L.b.indexOf(r.type)>=0)&&!l.some(function(x){return x.id===id;});}).map(function(id){var L=LAYS[id],o=L.a.indexOf(r.type)>=0?L.b:L.a;return o===LAY_OFFICE?"任何辦公部門":o.map(function(t){return ROOMS[t].name;}).join("或");}).slice(0,3);
  var wait=l.some(function(x){return G.rooms[k].build||G.rooms[x.k].build;});
  return '<div class="card insp"><h2>隔壁搭配</h2>'+(h||sub("目前跟隔壁沒有搭配。"))+(wait?sub("施工中的房間要完工後才算。"):"")+(sug.length?sub("旁邊還可以放："+sug.join("、")):"")+
    sub(nb.length?"隔壁："+nb.map(rmName).join("、")+"。共用一面牆，或隔著走道面對面都算。":"旁邊沒有別的房間。共用一面牆，或隔著走道面對面都算鄰居。")+(LAY_LOUD.indexOf(r.type)>=0?sub("這間比較吵，別放在需要安靜的房間旁邊。"):LAY_QUIET.indexOf(r.type)>=0?sub("這間需要安靜。"):"")+'</div>';
}
var _yRoomCard=roomCard;roomCard=function(k){var h=_yRoomCard(k),r=G.rooms[k];return r&&PLOTS[k]&&plotOpen(k)?h+layCard(k):h;};

/* ---------- 佈局小頁 ---------- */
/* 照實際的牆畫：底圖是每間房間的形狀，按鈕放在房間裡最大的長方形上 */
function layMap(f){
  var o=layCalc(G.rooms,true),H=layBox(f),h="",svg="",by={};if(!H)return sub("這層還沒有房間。");
  function X(v){return ((v-H.x)/H.w*100).toFixed(2)+"%";}function Y(v){return ((v-H.y)/H.h*100).toFixed(2)+"%";}
  floorKeys(f).forEach(function(k){
    var r=G.rooms[k],R=SP.reg[k],b=R.box,v=o.rooms[k],on={},line="";
    R.r.cells.forEach(function(c){on[c]=1;});
    R.r.cells.forEach(function(c){var x=c%BD.W,y=(c-x)/BD.W;if(!on[c-BD.W])line+="M"+x+" "+y+"h1";if(!on[c+BD.W])line+="M"+x+" "+(y+1)+"h1";if(!on[c-1]||!x)line+="M"+x+" "+y+"v1";if(!on[c+1]||x===BD.W-1)line+="M"+(x+1)+" "+y+"v1";});
    svg+='<path fill="'+(r?ROOMS[r.type].tone:R.hall?"#ead9b6":"#fffaf0")+'" d="'+PX.runs(k).map(function(q){return "M"+q[0]+" "+q[1]+"h"+q[2]+"v1h-"+q[2]+"z";}).join("")+'"/><path stroke="'+(OFF.sel===k?"#d98a12":"#3b2417")+'" stroke-width="'+(OFF.sel===k?.34:.16)+'" stroke-linecap="square" d="'+line+'"/>';
    h+='<button type="button" class="lroom'+(R.hall?" hall":"")+'" data-act="focusRoom" data-v="'+k+'" style="left:'+X(b[0])+";top:"+Y(b[1])+";width:"+(b[2]/H.w*100).toFixed(2)+"%;height:"+(b[3]/H.h*100).toFixed(2)+'%"><b>'+(R.hall?"走道":rmName(k))+'</b>'+(r&&r.build?"<small>施工中</small>":v?'<small>'+layPct(v)+'</small>':"")+'</button>';});
  o.links.forEach(function(l){if(floorOf(l.a)===f){var q=l.a+"|"+l.b;(by[q]=by[q]||[]).push(l);}});
  Object.keys(by).forEach(function(q){
    var l=by[q],g=layAt(q),bad=l.some(function(x){return x.bad;}),n=l.filter(function(x){return !x.bad;}).length;if(!g)return;
    h+='<button type="button" class="lmark'+(bad?" bad":"")+'" data-act="layTip" data-v="'+l[0].a+":"+l[0].b+'" style="left:'+X(g.x)+";top:"+Y(g.y)+'" aria-label="'+esc(rmName(l[0].a)+"和"+rmName(l[0].b)+"："+l.map(function(x){return x.bad?"太吵":LAYS[x.id].name;}).join("、"))+'">'+(bad?"!":n>1?"+"+n:"+")+'</button>';});
  return '<div class="lay-map" style="aspect-ratio:'+H.w.toFixed(1)+"/"+H.h.toFixed(1)+'"><svg viewBox="'+[H.x,H.y,H.w,H.h].map(function(v){return v.toFixed(1);}).join(" ")+'" preserveAspectRatio="none" fill="none" aria-hidden="true">'+svg+'</svg>'+h+'</div>';
}
/* 兩間房間交界的位置（格） */
function layAt(q){var a=q.split("|");return SP.gap[q]||SP.gap[a[1]+"|"+a[0]];}
/* 這層所有房間加起來的範圍 */
function layBox(f){
  var x=1e9,y=1e9,a=0,b=0;floorKeys(f).forEach(function(k){PX.runs(k).forEach(function(q){x=Math.min(x,q[0]);y=Math.min(y,q[1]);a=Math.max(a,q[0]+q[2]);b=Math.max(b,q[1]+1);});});
  return a?{x:x-.5,y:y-.5,w:a-x+1,h:b-y+1}:null;
}
ACT.layTip=function(v){
  var a=v.split(":"),l=layCalc(G.rooms,true).links.filter(function(x){return x.a===a[0]&&x.b===a[1];});
  toast(l.map(function(x){return x.bad?layNames(x)+"：太吵，"+rmName(x.q)+badFx(G.rooms[x.q].type):LAYS[x.id].name+"："+layNames(x)+"，"+layFx(LAYS[x.id],x.p);}).join("；"));sfx("click");
};
ACT.layShow=function(){LU.show=!LU.show;sfx("click");UI.render();};
function layPanel(){
  var o=layNow(),f=UI.floor||1,w=G.lay.wish,h="",sn=Object.keys(G.lay.seen).length;
  if(w)h+=card("員工心願",'<p><b>'+esc(w.who)+'</b> 希望「'+ROOMS[w.a].name+'」旁邊就是「'+ROOMS[w.b].name+'」。</p>'+sub("還有 "+w.left+" 天。實現後士氣 +5、獎金 "+fmtMoney(w.cash)+"。沒做到也不會扣分。"),"hot");
  var F=o.floors[f],fl="";
  if(F){var Q=LAY_GRP[F.g],nx=F.lv<2?LAY_NEED[F.lv]:0,q=LAY_GRP[F.g];fl='<div class="lrow"><b>'+(F.lv?Q.name+(F.lv>1?"（高級）":""):"還沒有樓層特色")+'</b><small>'+(F.lv?layFx({rp:q.rp,mor:q.mor,bid:q.bid,brand:q.brand},F.lv):"")+(nx?(F.lv?"。":"")+"同類房間 "+F.n+"/"+nx+"，達到就"+(F.lv?"加倍":"成為「"+Q.name+"」，"+Q.desc+"會提升"):"")+'</small></div>';}
  h+=card("佈局圖"+(G.floors>1?"・"+f+" 樓":""),(G.floors>1?'<div class="seg">'+Array.apply(null,Array(G.floors)).map(function(_,i){return '<button class="'+(f===i+1?"on":"")+'" data-act="floor" data-v="'+(i+1)+'">'+(i+1)+' 樓</button>';}).join("")+'</div>':"")+layMap(f)+sub("綠色「+」是搭配，紅色「!」是太吵。點一下可以看說明，點房間可以改建。")+fl+
    '<div class="btnrow">'+btn(LU.show?"地圖上收起名稱":"地圖上顯示搭配","layShow","",LU.show?"sm":"ghost sm")+btn("搬動房間","sv","office:floor","ghost sm")+'</div>');
  var tot=[["搭配",o.good+" 組"],["太吵",o.bad+" 處"],["研究點數",o.rp?layPct(o.rp):"0%"],["士氣",(o.mor>0?"+":o.mor<0?"−":"")+Math.abs(Math.round(o.mor*10)/10)],["投標勝率",o.bid?layPct(o.bid):"0%"],["每月品牌","+"+Math.round(o.brand*100)/100]];
  h+=card("整間公司的佈局效果",'<div class="statline three">'+tot.map(function(x){return stat2(x[0],x[1]);}).join("")+'</div>'+sub("部門的產出加成只給坐在那間的人，單一房間最多 +15%。兩間都升級，加成會變大。"));
  h+=card("搭配圖鑑 "+sn+"/"+LAYS_KEYS.length,sub("第一次完成新的搭配會得到研究點數。")+longList("lays",LAYS_KEYS.slice().sort(function(a,b){return (G.lay.seen[b]?1:0)-(G.lay.seen[a]?1:0);}),function(id){var L=LAYS[id],s=G.lay.seen[id];
    return item((s?"✓ ":"")+L.name,(L.a===LAY_OFFICE?"任何辦公部門":L.a.map(function(t){return ROOMS[t].name;}).join("／"))+" × "+L.b.map(function(t){return ROOMS[t].name;}).join("／")+"<br>"+layFx(L,1),"","",s?"done":"");},8));
  h+=card("樓層特色",LAY_GRP_KEYS.map(function(g){var q=LAY_GRP[g];return item(q.name,layFx({rp:q.rp,mor:q.mor,bid:q.bid,brand:q.brand},1)+"<br>"+q.rooms.map(function(t){return ROOMS[t].name;}).join("、"));}).join("")+sub("同一層有 "+LAY_NEED[0]+" 間同類房間就成立，"+LAY_NEED[1]+" 間效果加倍。"));
  h+=card("安靜與吵鬧",sub("比較吵："+LAY_LOUD.map(function(t){return ROOMS[t].name;}).join("、"))+sub("需要安靜："+LAY_QUIET.map(function(t){return ROOMS[t].name;}).join("、")));
  return h;
}
/* 樓層小頁裡的電梯 */
function liftCard(){
  if(G.floors<2)return "";var e=liftBlock(),n=liftUse(),c=LIFT_CAP[G.lift.lv],s=liftSlow();
  return card("電梯 Lv"+G.lift.lv,bar(Math.min(n,c),c,n>c?"var(--bar-bad,#d2664f)":"var(--bar-info)")+sub("樓上有 "+n+" 人上班，電梯可以載 "+c+" 人。"+(G.lift.down?"正在維修，還要 "+G.lift.down+" 天，樓上產出 −6%。":s>0?"要排隊，樓上產出 "+layPct(-s)+"。":"目前很順暢。"))+
    (G.lift.lv<3?item("升級到 Lv"+(G.lift.lv+1),"可以載 "+LIFT_CAP[G.lift.lv+1]+" 人"+(G.lift.lv===2?"，而且不會再故障":""),btn(fmtMoney(LIFT_COST[G.lift.lv+1]),"liftUp","","sm",!!e,e)):sub("最高級的電梯不會故障。")));
}
act("liftUp",liftUp,"電梯升級好了","build");
/* 佈置小頁裡的評級與倉庫 */
function offCard(){
  var r=offRank(),o=officeScore();
  return card("辦公室評級：「"+r.now.n+"」",bar(o.total,r.next?r.next.s:100,"var(--bar-info)")+sub("總分 "+o.total+(r.next?"，"+r.next.s+" 分升為「"+r.next.n+"」（"+r.next.d+"）":"，已經是最高評級"))+
    OFF_RANK.filter(function(x,i){return i>0;}).map(function(x){return '<div class="wreq'+(o.total>=x.s?" ok":"")+'"><i>'+(o.total>=x.s?"✓":"")+'</i>'+x.s+" 分："+x.d+'</div>';}).join("")+
    '<table class="ltable"><tr><th>項目</th><th>分數</th><th>現在的效果</th><th>上限</th></tr>'+offFx().map(function(x){return '<tr><td>'+x[0]+'</td><td>'+x[1]+'/50</td><td>'+x[2]+'</td><td>'+x[3]+'</td></tr>';}).join("")+'</table>');
}
function storeCard(){
  var ks=Object.keys(G.store).filter(function(k){return DECO[k]&&G.store[k]>0;});if(!ks.length)return "";
  return card("裝飾倉庫 "+storeCount()+" 件",sub("收起來和拆房間留下的裝飾都在這裡，擺回去不用錢。")+ks.map(function(k){return item(DECO[k].name+" ×"+G.store[k],"賣掉一件可以拿回 "+fmtMoney(Math.round(DECO[k].cost*.4)),btn("賣一件","decoSell",k,"ghost sm"));}).join(""));
}
act("decoSell",sellDeco,"賣掉了","click");

/* ---------- 升級預覽、拆除 ---------- */
ACT.upRoom=function(k){
  var e=canUpgradeRoom(k);if(e){toast(e);sfx("error");UI.render();return;}
  UI.dlg("升級預覽",rmName(k)+" 升到 Lv"+(G.rooms[k].lv+1),function(){
    var m=upImpact(k);if(!m)return sub("這間房間現在不能升級。");var T=ROOMS[G.rooms[k].type],c=layOfRoom(k).filter(function(x){return !x.bad;}).length;
    return '<div class="statline three">'+stat2("費用",fmtMoney(m.cost))+stat2("施工",m.days+" 天")+stat2("每月維護",fmtMoney(m.up0)+" → "+fmtMoney(m.up1))+'</div>'+
      (m.office?card("完工後",sub((T.bonus&&T.roles.length===1?"這個部門的產出再 +4%，":"")+"隔壁搭配的加成也會變大。座位看辦公桌數量，不會變。")):"")+
      card("施工期間",sub("這間房間 "+m.days+" 天不能用"+(c?"，"+c+" 組隔壁搭配也會暫停":"")+"。")+(m.office&&m.here?'<p class="advice '+(m.lost?"warn":"good")+'">'+(m.lost?"會有 "+m.lost+" 人沒座位（"+esc(m.names.join("、"))+(m.lost>m.names.length?"等":"")+"），全公司產出大約少 "+pct(m.drop)+"。":"這裡的 "+m.here+" 人都有別的位置可以坐"+(m.drop>.005?"，全公司產出大約少 "+pct(m.drop):"，幾乎沒有影響")+"。")+'</p>'+(m.lost?sub("想避免的話，先在別的房間多放幾張辦公桌，或等手上的急案做完再升級。"):""):""));
  },function(){return '<button class="big-btn" data-act="upGo" data-v="'+k+'"'+(canUpgradeRoom(k)?" disabled":"")+'>開始升級</button>';});
};
ACT.upGo=function(k){var e=upgradeRoom(k);if(e){toast(e);sfx("error");}else{toast("升級施工中");sfx("build");}ACT.dlgX();};
ACT.demolish=function(k){
  var r=G.rooms[k],d=(G.decor[k]||[]).length;if(!r)return;
  confirmBox("取消「"+ROOMS[r.type].name+"」的用途？","房間會變回空的，牆和辦公桌留著。退回三成裝修費 "+fmtMoney(demolishRefund(k))+"。"+(ROOMS[r.type].office&&seatedIn(k).length?"坐在這裡的 "+seatedIn(k).length+" 人要換位置。":"")+(d?"裡面的 "+d+" 件裝飾會收進倉庫。":""),function(){demolishRoom(k);sfx("build");UI.render();});
};
/* 搬動房間清單的說明 */
function swapHint(a,b){var x=laySwap(a,b),d=x.next-x.now;return d>0?tagG("搭配 +"+d):d<0?tagB("搭配 −"+(-d)):"";}

/* ---------- 地圖上的標記 ---------- */
PX.layBadge=function(c,x,y,text,bad){
  PX.onScreen(c,x,y,function(){
    var B=PX.PAL,g=bad?["#fff3ee","#e07a5f","#a63d2a"]:["#f6ffe9","#7cbf5a","#3f7d2f"];
    if(!text){PX.box(c,-9,-9,18,18,g[2],g[1],g[0]);c.fillStyle="#fff";if(bad){c.fillRect(-1,-5,3,6);c.fillRect(-1,3,3,3);}else{c.fillRect(-5,-1,10,3);c.fillRect(-1,-5,3,11);}return;}
    c.font="700 12.5px "+PX.FONT;var w=2*Math.ceil((c.measureText(text).width+18)/2);PX.box(c,-w/2,-12,w,24,g[1],g[0],"#ffffff");c.fillStyle=g[2];c.fillText(text,0,0);
  });
};
var _yDrawLabels=drawLabels;drawLabels=function(c){
  _yDrawLabels(c);if(!G||!G.started||G.demo||PX.mute||CAM.z<.4)return;
  var f=curFloor(),by={};layNow().links.forEach(function(l){if(floorOf(l.a)!==f)return;var k=l.a+l.b;(by[k]=by[k]||[]).push(l);});
  Object.keys(by).forEach(function(q){
    var l=by[q],g=layAt(l[0].a+"|"+l[0].b),bad=l.filter(function(x){return x.bad;})[0],sel=LU.show||OFF.sel&&(l[0].a===OFF.sel||l[0].b===OFF.sel),x,y;if(!g)return;x=g.x*TS;y=g.y*TS;
    var A=SP.reg[l[0].a].box,B=SP.reg[l[0].b].box;if(Math.min(A[0]+A[2],B[0]+B[2])-Math.max(A[0],B[0])>Math.min(A[1]+A[3],B[1]+B[3])-Math.max(A[1],B[1]))y-=20/CAM.z;      // 上下相鄰：往上移，不要蓋到下面那間的名牌
    if(!sel)return PX.layBadge(c,x,y,"",!!bad);
    var t=l.map(function(z){return z.bad?"太吵":LAYS[z.id].name;});t.forEach(function(s,i){PX.layBadge(c,x,y+(i-(t.length-1)/2)*26/CAM.z,s,!!l[i].bad);});
  });
};
PX.HEAD=[[/^佈局圖|^整間公司|^樓層特色/,"office"],[/^員工心願|^隔壁搭配/,"heart"],[/^搭配圖鑑/,"book"],[/^電梯/,"up"],[/^裝飾倉庫/,"cart"],[/^辦公室評級/,"star"]].concat(PX.HEAD);
