"use strict";
/* ================= 介面：餐飲和農場的分頁 =================
   新開的餐飲、農場，左邊每一個分頁都是自己的內容。資料在 data-ff.js，規則在 sys-ff.js，用語在 data-ff2.js。
   TABX 的格式在 ui-inn.js。「競爭」和「集團」是在原本的畫面前面多一個子頁，其他子頁沿用。 */
Object.assign(PX.ART,{
  fdnote:"n 2 1 12 14,w 3 2 10 12,r 3 2 10 3,k 5 6 6 1,k 5 8 4 1,k 5 10 6 1,k 5 12 3 1",
  fdmenu:"n 1 2 14 12,w 2 3 6 10,w 9 3 5 10,r 3 4 4 1,k 3 6 4 1,k 3 8 3 1,k 3 10 4 1,o 10 5 3 3,k 10 10 3 1",
  fdstove:"m 1 7 14 8,k 1 7 14 1,k 3 10 10 4,o 5 11 6 2,y 6 12 4 1,m 3 4 6 3,H 4 5 4 1,k 9 5 3 1,r 4 2 1 1,r 6 1 1 2",
  fdstreet:"r 1 2 6 2,w 1 4 6 9,b 2 5 2 3,n 5 8 2 5,b 9 4 6 2,w 9 6 6 7,y 10 7 2 2,n 12 9 2 4,k 0 13 16 1,m 0 14 16 1",
  fdshop:"r 1 3 14 1,w 1 4 2 3,r 3 4 2 3,w 5 4 2 3,r 7 4 2 3,w 9 4 2 3,r 11 4 2 3,w 13 4 2 3,w 2 7 12 7,b 3 8 5 4,n 10 8 3 6,k 1 14 14 1,n 3 1 10 2",
  fdnet:"r 6 1 4 1,w 6 2 4 3,k 7 5 2 2,k 2 7 12 1,k 2 8 1 1,k 13 8 1 1,k 7 8 2 1,r 0 9 5 1,w 0 10 5 4,o 1 11 3 2,r 6 9 4 1,w 6 10 4 4,o 7 11 2 2,r 11 9 5 1,w 11 10 5 4,o 12 11 3 2",
  fajar:"n 5 1 6 2,H 4 3 8 1,r 3 4 10 10,R 3 12 10 2,w 5 6 6 4,r 6 7 4 2,H 4 5 1 6",
  fasprout:"g 7 5 2 7,g 3 3 4 3,g 9 2 4 3,G 4 4 3 1,G 9 3 3 1,n 3 12 10 2,N 4 14 8 1",
  fastall:"g 1 2 14 2,w 1 4 3 2,g 4 4 3 2,w 7 4 3 2,g 10 4 3 2,w 13 4 2 2,n 1 6 1 9,n 14 6 1 9,n 2 9 12 2,r 3 7 3 2,o 7 7 3 2,g 11 7 2 2,N 2 11 12 1",
  fabarn:"r 7 1 2 1,r 5 2 6 1,r 3 3 10 2,r 2 5 12 9,w 5 8 6 6,r 6 9 4 5,w 7 9 2 5,w 6 4 4 2,k 2 14 12 1",
  faship:"m 1 5 9 7,H 2 6 7 2,g 10 7 4 5,b 11 8 2 2,k 2 12 3 2,k 10 12 3 2,g 3 8 5 3",
  facal:"n 1 2 14 13,w 2 5 12 9,r 1 2 14 3,k 4 1 1 3,k 11 1 1 3,g 4 7 2 2,o 7 7 2 2,g 10 7 2 2,o 4 11 2 2,g 7 11 2 2"
});
PX.HEAD.unshift([/^客人的一條街|^附近的餐廳|^附近的農場/,"fdstreet"],[/^食材價格/,"cart"],[/^廚房升級/,"fdstove"],[/^栽培技術/,"fasprout"],[/^招牌菜/,"fdmenu"],[/^加工品/,"fajar"],[/^品牌定位|^農場定位/,"flag"],[/^客人數據|^客人給的分數|^買家給的分數/,"star"],[/^誰會來吃/,"people"],[/^作物成績/,"facal"],[/^季節行事曆/,"facal"],[/^通路客戶/,"fastall"],[/^契作農家/,"fabarn"],[/^附近的消息/,"mega"],[/^排隊熱度|^外送平台排名/,"star"],[/^競爭手段/,"mega"],[/^商標・|^認證・/,"book"],[/^資材・/,"cart"]);
TABX.food={proj:{n:"訂單",ic:"fdnote"},prod:{n:"菜單與品牌",ic:"fdmenu"},lab:{n:"廚房升級",ic:"fdstove"},market:{n:"商圈市場",ic:"fdstreet"},office:{n:"店面",ic:"fdshop"},war:{n:"商圈競爭",ic:"swords"},world:{n:"海外分店",ic:"globe"},corp:{n:"連鎖品牌",ic:"fdnet"},story:{n:"店的故事",ic:"book"}};
TABX.farm={proj:{n:"訂單",ic:"fdnote"},prod:{n:"農產與加工",ic:"fajar"},lab:{n:"栽培技術",ic:"fasprout"},market:{n:"農產市場",ic:"fastall"},office:{n:"農場設施",ic:"fabarn"},war:{n:"通路競爭",ic:"swords"},world:{n:"外銷",ic:"faship"},corp:{n:"產地聯盟",ic:"fabarn"},story:{n:"農場故事",ic:"book"}};
function ffWait(L){return L.open?"":card("還沒開張",sub("先到總覽把需要的空間蓋好，按「開張」。開張之後，這裡就能用了。"));}
function ffDays(n){return "還有 "+Math.max(0,Math.ceil(n))+" 天";}
/* 按鈕按不下去的原因寫在下面（資金不足就不寫，看得到價錢） */
function ffWhy(e){return e&&e!=="資金不足"?'<br><span class="warn-t">'+e+"</span>":"";}

/* ================= 菜單與品牌、農產品與加工 ================= */
TABX.food.prod.fn=function(){var L=v2L("food"),v=views("prod",[["menu","菜單"],["gd","招牌菜"],["tag","品牌定位"],["data","客人數據"]]),c=UI.view.prod;return v+(!L.open?ffWait(L):c==="gd"?ffGdPage(L):c==="tag"?ffTagPage(L):c==="data"?ffDataPage(L):fdMenuCard(L)+ffMenuTip(L));};
TABX.farm.prod.fn=function(){var L=v2L("farm"),v=views("prod",[["gd","加工品"],["data","作物成績"],["tag","農場定位"]]),c=UI.view.prod;return v+(!L.open?ffWait(L):c==="tag"?ffTagPage(L):c==="data"?ffDataPage(L):ffGdPage(L));};
/* 菜單和客群合不合 */
function ffMenuTip(L){
  var a=ffShare(false),b=ffShare(true),l=FFSEG_KEYS.map(function(s){return [s,ffLikeS(L,s),a[s]+b[s]];}).sort(function(x,y){return y[1]-x[1];});
  return card("誰會喜歡這份菜單",l.map(function(x){return pline(FFSEG[x[0]].n,x[1]*70,x[1]>=1.08?"很喜歡":x[1]>=.97?"還可以":"不太合");}).join("")+sub("菜單上放哪幾類菜，會影響誰想來。這一帶平日上班族最多，週末家庭最多。"));
}
function ffGdPage(L){
  var f=ffK()==="food",nm=f?"招牌菜":"加工品",on=L.ff.gd,cap=ffGdCap(L),ask=G.biz.todo.some(function(a){return a.kind==="fftrial";}),h="";
  if(ask)h+=card(nm+"等你決定",sub("試賣兩週了，看看客人怎麼說。")+'<div class="btnrow">'+btn("看客人怎麼說","ffAsk","","sm")+'</div>',"hot");
  h+=card(nm+" "+on.length+"/"+cap,(f?"":'<div class="statline">'+stat2("加工原料",Math.round(L.ff.raw)+" 公斤")+stat2("一天用掉",Math.round(sum(on.filter(function(g){return g.st!=="prep";}),function(g){return ffGdN(L,g)*FF.farm.gd[g.k].raw;}))+" 公斤")+'</div>')+
    (on.length?on.map(function(g){
      var X=ffGdInfo(g.k),off=f&&L.menu.indexOf(g.k)<0,nd=!f&&X.need?X.need(L):"",up=ffGdUpCost(g);
      return '<div class="proj"><div class="proj-head"><b>'+X.n+'</b><span class="price">'+(g.st==="prep"?"試做中，"+ffDays(g.d-G.day):g.st==="trial"?"試賣中，"+ffDays(g.d-G.day):f?"招牌":"一份 "+fmtMoney(ffGdUnit(g.k)*ffX()))+'</span></div>'+
        (g.st==="prep"?bar(X.day-(g.d-G.day),X.day,"var(--bar-mid)"):pline("客人評價",g.q)+sub("本月賣了 "+Math.round(g.n)+" 份"+(g.ln?"，上月 "+g.ln+" 份":"")+(f?"":"・到現在賺 "+fmtMoney(g.v))+(off?'<br><span class="bad-t">不在菜單上，效果先停下來</span>':nd?'<br><span class="bad-t">現在停賣：'+nd+"</span>":"")))+
        '<div class="btnrow">'+(g.st==="prep"?"":btn("改良 "+fmtMoney(up),"ffGdUp",g.k,"sm",G.money<up||g.q>=92||G.day-(g.u===undefined?-99:g.u)<14,g.q>=92?"已經很好了":"兩週可以改一次"))+btn(g.st==="live"?(f?"拿下招牌":"停賣"):"不做了","ffGdX",g.k,"ghost sm")+'</div></div>';}).join(""):sub(f?"還沒有招牌菜。從菜單上選一道，請主廚好好試做。":"還沒有加工品。收成的時候，賣相不好的會留下來當原料。"))+
    sub("流程是：試做 → 試賣兩週 → 看評價決定要不要推出。放久了客人會膩，要記得改良。"+(f?"招牌菜評價越高，客人越多、付的錢也多一點。":"每次收成大約留一成當原料，品質低的留得比較多。")));
  var l=(f?L.menu:Object.keys(FF.farm.gd)).filter(function(k){return !on.some(function(g){return g.k===k;});});
  return h+card(f?"可以變成招牌菜的":"可以做的加工品",l.map(function(k){
    var X=ffGdInfo(k),e=ffGdBlock(L,k,0);return f?item(X.n,DCAT[DCAT_OF[k]][0]+"・人氣 "+DISH[k][1]+"・成本 "+DISH[k][2]+ffWhy(e),btn("試做 "+fmtMoney(ffGdCost(k,1)),"ffGdDlg",k,"sm",!!e,e)):
      item(X.n,X.d+"<br>一份約賣 "+fmtMoney(ffGdUnit(k)*ffX())+"・用 "+X.raw+" 公斤原料"+(X.mo?"・"+X.mo.join("、")+" 月最好賣":"")+ffWhy(e),btn("試做 "+fmtMoney(ffGdCost(k,1)),"ffGdDlg",k,"sm",!!e,e),icBox(X.ic,"#fdf0d6"));}).join("")||sub("能做的都在做了。"));
}
function ffTagPage(L){
  var D=FF[ffK()].tag,f=ffK()==="food",w=84-(G.day-L.ff.tagD);return card(f?"品牌定位":"農場定位",sub((f?"客人想到你們的時候，第一個想到什麼？":"大家說起你們農場，會先說什麼？")+"選一個，換一次要隔 84 天。"+(w>0?"現在還要等 "+w+" 天。":""))+Object.keys(D).map(function(t){
    var T=D[t],on=L.ff.tag===t,e=ffTagBlock(L,t),nd=T.need?T.need(L):"";return item((on?"✓ ":"")+T.n,T.d+(Object.keys(T.e).length?"<br>"+ffTxt(T.e):"")+(nd?'<br><span class="warn-t">'+(on?"現在沒有效果：":"")+nd+"</span>":""),on?"<small>現在是這個</small>":btn(t==="none"?"改回來":"換成這個 "+fmtMoney(ffU(900)),"ffTag",t,"sm",!!e,e),"",on?"done":"");}).join(""));
}
function ffDataPage(L){
  var f=ffK()==="food",d=ffDims(L),w=d.slice().sort(function(a,b){return a[1]-b[1];})[0],h,m=indM(ffK());
  if(f){h=card("客人數據",'<div class="statline">'+stat2("累計客人",fmtNum(ffTotal())+" 位")+stat2("平均一位花","$"+Math.round(fdCheck(L)*ffX()))+stat2("食材丟掉",pct(fdWaste(L)))+'</div><div class="statline">'+stat2("這個月內用",fmtNum(Math.round(m.g))+" 位")+stat2("外送收入",bzM(m.ro))+stat2("平台抽走",bzM(m.cu))+'</div>');}
  else{var K=CROP_KEYS.filter(function(c){return L.ff.cr[c]||L.ff.crl[c];});h=card("作物成績",'<div class="statline">'+stat2("累計收成",fmtNum(ffTotal())+" 公斤")+stat2("平均土壤",L.f.length?Math.round(ffSoil(L)):"—")+stat2("損耗",pct(farmLoss()))+'</div>'+
    (K.length?'<table class="lt"><tr><th>作物</th><th>這個月</th><th>上個月</th><th>平均品質</th></tr>'+K.map(function(c){var a=L.ff.cr[c]||[0,0,0],b=L.ff.crl[c]||[0,0,0],n=a[0]+b[0];return '<tr><td>'+CROP[c].n+'</td><td>'+a[0]+" 批・"+fmtMoney(a[1])+'</td><td>'+b[0]+" 批・"+fmtMoney(b[1])+'</td><td>'+(n?Math.round((a[2]+b[2])/n):"—")+'</td></tr>';}).join("")+'</table>':sub("第一次收成之後，這裡會有每種作物的成績。")));}
  return h+card(f?"客人給的分數":"買家給的分數",pline("總評價",L.rv)+d.map(function(x){return pline(x[0],x[1]);}).join("")+'<p class="advice">最低的是「'+w[0]+"」。"+w[2]+"。</p>")+(f?ffSegCard():"");
}
function ffSegCard(){
  var a=ffShare(false),b=ffShare(true);return card("誰會來吃",'<div class="ih-mix">'+[["平日",a],["週末",b]].map(function(q){return '<div><span>'+q[0]+'</span><i>'+FFSEG_KEYS.map(function(s){return '<b style="width:'+(q[1][s]*100).toFixed(1)+'%;background:'+FFSEG[s].c+'" title="'+FFSEG[s].n+" "+pct(q[1][s])+'"></b>';}).join("")+'</i></div>';}).join("")+'</div>'+
    FFSEG_KEYS.map(function(s){return '<div class="item"><i class="ih-dot" style="background:'+FFSEG[s].c+'"></i><span class="who"><b>'+FFSEG[s].n+'</b><small>'+FFSEG[s].d+'</small></span><span class="price">平日 '+pct(a[s])+'<br>週末 '+pct(b[s])+'</span></div>';}).join(""));
}
ACT.ffGdDlg=function(k){
  var X=ffGdInfo(k),f=ffK()==="food";UI.dlg("試做「"+X.n+"」",f?"把這道菜做成大家專程來吃的那一道。":X.d,function(){return FFEF.map(function(E,i){var c=ffGdCost(k,i);return '<button class="choice" data-act="ffGdGo" data-v="'+k+":"+i+'"'+(G.money<c?" disabled":"")+'>'+E[0]+"（"+fmtMoney(c)+'）<small>'+E[3]+'</small></button>';}).join("")+sub("試做 "+X.day+" 天，接著試賣兩週。"+(f?"主廚和研發主廚越厲害，做得越好。":"採收工人和栽培技師越厲害，做得越好。"));});
};
ACT.ffGdGo=function(v){var a=v.split(":"),n=ffGdInfo(a[0]).n,e=ffGdGo(a[0],a[1]);memoClear();ACT.dlgX();toast(e||"開始試做「"+n+"」");sfx(e?"error":"build");UI.render();};
act("ffGdUp",ffGdUp,"味道變好了","good");ACT.ffGdX=function(k){confirmBox("停掉「"+ffGdName(k)+"」？","試做的錢不會退，之後想做要重新開始。",function(){ffGdOff(k);memoClear();toast("停掉了");UI.render();});};
ACT.ffAsk=function(){var a=G.biz.todo.filter(function(x){return x.kind==="fftrial";})[0];if(a)askShow(a);};act("ffTag",ffTagGo,"換好了","good");

/* ================= 廚房升級、栽培技術 ================= */
TABX.food.lab.fn=function(){return ffLabPage(v2L("food"),[["tree","廚房升級"],["mk","配方與商標"],["ct","食安認證"]]);};
TABX.farm.lab.fn=function(){return ffLabPage(v2L("farm"),[["tree","栽培技術"],["mk","品種與商標"],["ct","產銷認證"]]);};
function ffLabPage(L,l){var v=views("lab",l),c=UI.view.lab;return v+(!L.open?ffWait(L):c==="mk"?ffMkPage(L):c==="ct"?ffCtPage(L):ffTreePage(L));}
function ffTreePage(L){
  var D=FF[ffK()],B=Object.keys(D.br),b=D.br[UI.ffBr]?UI.ffBr:B[0],X=L.ff,cur=D.tree[X.cur],pt=ffPtDay(L),K=Object.keys(D.tree);
  return card(D.lab,'<div class="statline">'+stat2(D.pt,Math.floor(X.pt)+" "+D.unit)+stat2("每天約",pt.toFixed(1)+" "+D.unit)+stat2("做好了",ffInN(L)+"/"+K.length)+'</div>'+
    (cur?sub("正在做「"+cur.n+"」，大約還要 "+Math.max(1,Math.ceil((cur.pt-X.pt)/pt))+" 天")+bar(X.pt,cur.pt,"var(--bar-info)"):'<p class="advice">選一項開始做。先付錢，'+D.pt+"夠了就會完成。</p>")+sub(ffK()==="food"?"客人越多、服務生人手越夠，收到的意見越多。有店長會更快。去別家餐廳吃一頓也會有。":"田越多、栽培技師人手越夠，寫下來的紀錄越多。有農場經理會更快。去別人的田裡看看也會有。"))+
    card(D.lab+"項目",'<div class="chip-row">'+B.map(function(k){var l=K.filter(function(x){return D.tree[x].b===k;});return '<button class="'+(b===k?"on":"")+'" data-act="ffBr" data-v="'+k+'">'+D.br[k]+" "+l.filter(function(x){return X.done[x];}).length+"/"+l.length+'</button>';}).join("")+'</div>'+
      K.filter(function(k){return D.tree[k].b===b;}).map(function(k){var T=D.tree[k],d=X.done[k],e=ffTreeBlock(L,k),n=T.need&&!X.done[T.need];return item((d?"✓ ":"")+T.n,T.d+"<br>"+ffTxt(T.e)+(n?'<br><span class="warn-t">先完成：'+D.tree[T.need].n+"</span>":""),d?"":T.pt+" "+D.unit+"<br>"+(X.cur===k?"<small>進行中</small>":btn(fmtMoney(ffTreeCost(k)),"ffTree",k,"sm",!!e,e)),"",d?"done":"");}).join(""));
}
ACT.ffBr=function(v){UI.ffBr=v;sfx("click");UI.render();};act("ffTree",ffTreeGo,"開始做了","good");
function ffMkPage(L){
  var D=FF[ffK()].mk,f=ffK()==="food";return card(f?"配方與商標":"品種與商標",sub("登記以後，別人就不能用。"+(f?"沒登記的招牌菜，附近的餐廳有可能學走。":"沒登記的禮盒設計，附近的農場有可能學走。"))+Object.keys(D).map(function(k){
    var m=L.ff.mk.filter(function(x){return x.k===k;})[0],e=ffMkBlock(L,k);return item(D[k].n,D[k].d+"<br>"+ffTxt(D[k].e)+(m?"":ffWhy(e)),m?(m.ok?'<span class="tag kp-good">登記好了</span>':"審查中<br><small>"+ffDays(m.d-G.day)+"</small>"):btn(fmtMoney(ffMkCost(k)),"ffMk",k,"sm",!!e,e));}).join(""));
}
function ffCtPage(L){
  var D=FF[ffK()].ct;return Object.keys(D).map(function(k){
    var C=D[k],on=L.ff.ct[k],e=ffCtBlock(L,k);return card("認證・"+C.n,sub(C.d+"。"+(on?ffDays(on-G.day)+"到期。":"")+"<br>"+ffTxt(C.e))+C.get(L).map(function(q){return '<p class="ih-chk '+(q[1]?"good-t":"")+'">'+(q[1]?"✓":"□")+" "+q[0]+'</p>';}).join("")+
      '<div class="btnrow">'+btn((on?"申請複評 ":"申請 ")+fmtMoney(ffU(C.c)),"ffCt",k,"sm",!!e,e)+'</div>'+(e&&e!=="資金不足"?sub(e+"。"):sub("評審 "+C.day+" 天。條件要維持到那一天。")));
  }).join("")+sub("認證兩年有效，到期前兩個月可以複評。");
}
act("ffMk",ffMkGo,"送出申請了","good");act("ffCt",ffCtGo,"送出申請了","good");

/* ================= 商圈市場、農產市場 ================= */
TABX.food.market.fn=function(old){var L=v2L("food"),v=views("market",[["wind","商圈"],["near","附近餐廳"],["brand","品牌"],["reg","法規"],["sup","供應商"]]),c=UI.view.market;return v+(ffMarket(L,c,old)||fdWindPage(L));};
TABX.farm.market.fn=function(old){var L=v2L("farm"),v=views("market",[["wind","行情"],["chan","通路"],["near","附近農場"],["brand","品牌"],["reg","法規"],["sup","資材"]]),c=UI.view.market;return v+(c==="chan"?L.open?ffChanPage(L):ffWait(L):ffMarket(L,c,old)||faWindPage(L));};
function ffMarket(L,c,old){if(c==="risk"){var h=old();return ffRiskCard(L)+h.slice(h.indexOf("</div>")+6);}return c==="near"?ffNearPage(L):c==="brand"?ffBrandPage(L):c==="reg"?ffRegPage(L):c==="sup"?ffSupPage(L):"";}
function ffRivTxt(L){var r=ffRival(L),f=ffK()==="food",a=pct(Math.abs(r-1));return r<.98?(f?"附近的餐廳比較吸引人，客人少了 "+a:"附近的農場比較搶手，賣價少了 "+a)+"。看看評價和價錢。":r>1.02?(f?"客人比較想來你們這裡，多了 "+a:"買家比較喜歡你們的貨，賣價多了 "+a)+"。":"你們和附近的"+(f?"餐廳":"農場")+"差不多。";}
function ffNewsCard(L){return card("附近的消息",L.ff.nn.length?'<ul class="feed">'+L.ff.nn.map(function(n){return '<li><small>'+dayText(n.d)+'</small>'+esc(n.t)+'</li>';}).join("")+'</ul>':sub("這幾天很安靜。"));}
function ffEcoCard(){
  var E=ECON[G.econ.k],g=G.gev,f=ffK()==="food";return card("景氣",item("景氣："+E.name,(f?"景氣好的時候，大家比較常出去吃飯。":"景氣好的時候，餐廳和超市會多買一點。")+(G.econ.next?'<br><span class="warn-t">下一期可能是「'+ECON[G.econ.next].name+'」</span>':""))+
    (g?item("大事："+GEV[g.id].name.replace("與遠端浪潮",""),"大家都在談這件事・"+(g.st==="warn"?"約 "+g.left+" 天後可能發生":"還有 "+Math.ceil(g.left/28)+" 個月")):""));
}
function fdWindPage(L){
  var ig=ffIng(L);return card("客人的一條街",'<div class="statline">'+stat2("評價排名","第 "+ffRank(L)+"/"+(L.ff.nb.length+1))+stat2("今天想來的人",L.t?Math.round(L.t.lu.d+L.t.di.d)+" 位":"—")+stat2("食材價格",pct(ig))+'</div><p class="advice">'+ffRivTxt(L)+'</p>')+
    card("食材價格",sub("每週會變。菜單上的菜看主要的食材算成本，貴的時候可以先換幾道。")+FFING_KEYS.map(function(g){
      var v=L.ff.ig[g],l=L.menu.filter(function(k){return FFDISH_OF[k]===g;});return '<div class="item"><i class="ih-dot" style="background:'+FFING[g][1]+'"></i><span class="who"><b>'+FFING[g][0]+'</b><small>'+(l.length?"用在 "+l.map(function(k){return DISH[k][0];}).join("、"):"菜單上沒有用到")+'</small></span><span class="price '+(v>1.1?"bad-t":v<.92?"good-t":"")+'">'+pct(v)+'<br><small>'+(v>1.1?"偏貴":v<.92?"便宜":"差不多")+'</small></span></div>';}).join(""))+ffSegCard()+ffEcoCard()+ffNewsCard(L);
}
function faWindPage(L){
  var can=CROP_KEYS.filter(function(c){return CROP[c].lv<=L.lv;}),c=CROP[UI.ffCrop]&&can.indexOf(UI.ffCrop)>=0?UI.ffCrop:can.slice().sort(function(a,b){return (L.px[b]||1)-(L.px[a]||1);})[0],hi=L.ff.hi[c]||[];
  return card("這一帶的生意",'<div class="statline">'+stat2("評價排名","第 "+ffRank(L)+"/"+(L.ff.nb.length+1))+stat2("通路吃得下",Math.round(fmRoom(L))+" 塊田的貨")+stat2("現在有",L.f.length+" 塊")+'</div><p class="advice">'+(fmGlut(L)<.995?"貨太多，價錢被壓低了 "+pct(1-fmGlut(L))+"。到「通路」多談幾個客戶。":ffRivTxt(L))+'</p>')+
    card("批發市場的行情",sub("100% 是平常的價錢。按一種作物，看最近十二週的變化。")+'<div class="chip-row ff-px">'+can.map(function(k){var v=L.px[k]||1;return '<button type="button" class="'+(k===c?"on":"")+'" data-act="ffCropSel" data-v="'+k+'">'+CROP[k].n+'<small class="'+(v>1.08?"good-t":v<.92?"bad-t":"")+'">'+pct(v)+'</small></button>';}).join("")+'</div>'+bzHead(CROP[c].n+"　"+FATR[faTrend(L,c)])+spark(hi.concat([L.px[c]||1]),"#4f8a3c",pct))+ffEcoCard()+ffNewsCard(L);
}
ACT.ffCropSel=function(v){UI.ffCrop=v;sfx("click");UI.render();};
function ffChanPage(L){
  var D=FF.farm.ac,on=Object.keys(D).filter(function(a){return ffAcHold(L,a);}),fill=ffAcFill(L);
  return card("通路客戶",'<div class="statline">'+stat2("固定供貨",on.length+" 家")+stat2("每週收入",fmtMoney(sum(on,function(a){return D[a].pay;})*fill*opsMul(.7)*ffX()))+stat2("供貨量",pct(fill))+'</div>'+(fill<.8?'<p class="advice warn">種的田不夠多，客戶叫不到貨會去找別人。</p>':"")+sub("談成了，每週有固定的收入，通路也能吃下更多田的貨。品質掉下來，他們會慢慢離開。"))+
    card("可以供貨的地方",Object.keys(D).map(function(a){
      var A=D[a],h=ffAcHold(L,a),x=L.ff.ac[a],e=h?"":ffAcBlock(L,a);return '<div class="proj"><div class="proj-head"><b>'+A.n+(h?' <span class="tag kp-good">供貨中</span>':"")+'</b><span class="price">每週 '+fmtMoney(A.pay*opsMul(.7)*ffX())+'</span></div>'+sub(A.d+"<br>要求評價 "+A.rq+" 分・吃得下 "+A.room+" 塊田的貨"+(A.e.v?"・賣價 +"+pct(A.e.v):"")+(h?"・已經合作 "+x.w+" 週":"・現在跟「"+esc(ffAcWho(L,a).n)+"」買"))+(h?pline("忠誠度",x.o):"")+
        '<div class="btnrow">'+(h?btn("不供貨了","ffAcX",a,"ghost sm"):btn("去談 "+fmtMoney(ffAcCost(a))+"（"+pct(ffAcP(L,a))+" 會成功）","ffAc",a,"sm",!!e,e))+'</div>'+(e&&e!=="資金不足"?sub(e+"。"):"")+'</div>';}).join(""));
}
ACT.ffAc=function(a){var L=v2L("farm"),e=ffAcGo(a),ok=!e&&ffAcHold(L,a);memoClear();toast(e||(ok?"談成了！「"+FF.farm.ac[a].n+"」開始跟你們買":"這次沒談成，四週後再試"));sfx(e?"error":ok?"deal":"click");UI.render();};
ACT.ffAcX=function(a){confirmBox("不供貨給「"+FF.farm.ac[a].n+"」了？","每週的固定收入會停下來，之後要重新去談。",function(){ffAcOff(a);memoClear();toast("說好下次再合作");UI.render();});};
function ffNearPage(L){
  var D=FF[ffK()],f=ffK()==="food",u=f?fdCheck(L)*ffX()/ffOurP(L):0,pr=function(p){return f?"一位約 "+fmtMoney(u*p):"價錢 "+pct(p);},l=L.ff.nb.map(function(b,i){return [b,i];}).sort(function(a,b){return b[0].rv-a[0].rv;}),h="",put=false,
    me='<div class="item ih-me"><span class="who"><b>'+esc(G.name)+'（你們）</b><small>評價 '+Math.round(L.rv)+'</small>'+bar(L.rv,100,lvlColor(L.rv))+'</span><span class="price">'+pr(ffOurP(L))+'</span></div>';
  l.forEach(function(x){
    var b=x[0],i=x[1];if(!put&&b.rv<L.rv){h+=me;put=true;}
    h+='<div class="proj"><div class="proj-head"><b>'+esc(b.n)+(b.war>0?' <span class="tag bad-tag">降價中</span>':"")+(b.pact>0?' <span class="tag kp-good">約好了</span>':"")+'</b><span class="price">'+pr(ffNbP(b))+'</span></div>'+sub(esc(b.t)+"・"+D.nbS[b.s]+(b.d?"<br>"+esc(b.d):""))+pline("評價",b.rv)+
      '<div class="btnrow">'+Object.keys(D.na).map(function(a){var e=ffNaBlock(L,b,a),c=ffNaCost(L,b,a);return btn(D.na[a].n+(c?" "+fmtMoney(c):""),"ffNa",i+":"+a,"ghost sm",!!e,e||D.na[a].d);}).join("")+'</div>'+sub("關係 "+Math.round(b.rel)+(b.pact>0?"・約定還有 "+b.pact+" 週":"")+(b.war>0?"・大概還要降價 "+b.war+" 週":""))+'</div>';
  });
  return card(f?"附近的餐廳":"附近的農場",'<p class="advice">'+ffRivTxt(L)+'</p>'+sub("照評價排。"+(f?"客人會比較評價和價錢：越划算，來的人越多。":"買家會比較評價和價錢：評價越好，賣價越高。")+"關係到 30 可以約好互相幫忙。")+h+(put?"":me));
}
act("ffNa",function(v){var a=v.split(":");return ffNaGo(+a[0],a[1]);},function(v){return FF[ffK()].na[v.split(":")[1]].ok;},"good");
function ffBrandPage(L){
  return card("品牌",pline("知名度",G.brand)+pline("公司名聲",repNow())+pline(ffK()==="food"?"顧客評分":"農場評價",L.rv)+sub("知名度和評價越高，"+(ffK()==="food"?"來吃的人越多。辦宣傳活動、推出招牌菜都有幫助。":"越多通路願意談。推出加工品、辦農夫市集都有幫助。")))+
    card("大家的印象",[["like","好感"],["trust","信任"],["soc","社會形象"]].map(function(x){return pline(x[1],G.bdim[x[0]]);}).join("")+sub("粉絲 "+fmtNum(G.fans)+" 人。")+'<div class="btnrow">'+btn("看品牌定位","sv","prod:tag","ghost sm")+'</div>');
}
function ffRegPage(L){
  var k=ffK(),p=clamp(inspP(k,L),0,1),f=k==="food";return licCard(k,L)+card(f?"食安稽查":"用藥抽檢",'<div class="statline">'+stat2("現在來查，會過的機會",pct(p))+'</div>'+sub(f?"衛生局大約每一季來一次。廚師人手夠、有清潔人員和衛生管理人員、冰箱有溫度紀錄，就比較容易過。沒過會停業幾天，評分也會掉。":"大約每一季來抽一次。種法友善、栽培技師人手夠、有產銷履歷，就比較容易過。沒過會扣評價。"))+ihRegMore();
}
function ffSupPage(L){
  var D=FF[ffK()].su;return Object.keys(D).map(function(s){
    var U=D[s],e=ffNegBlock(L,s),cut=L.ff.ne[s],off=s==="dri"&&!staffOf("barten").length?"有吧台手之後才會用到。":s==="dli"&&!(roomsOf("takeo").length&&L.dl)?"打開外送之後才會用到。":s==="pack"&&!roomsOf("takeo").length?"蓋了外帶窗口之後才會用到。":"";
    return card((ffK()==="food"?"供應・":"資材・")+U.n,(off?sub(off):"")+U.o.map(function(o,i){
      var on=L.ff.su[s]===i,m=o[1]*(on?1-cut:1),t=ffTxt(o[3]);return item((on?"✓ ":"")+o[0],o[2]+(t?"<br>"+t:""),(U.pct?"抽 "+pct(m):"成本 ×"+m.toFixed(2))+"<br>"+(on?"<small>合作中</small>":btn("換這家","ffSu",s+":"+i,"sm")),"",on?"done":"");}).join("")+
      '<div class="btnrow">'+btn("談價錢（"+pct(ffNegP(L,s))+" 會成功）","ffNeg",s,"ghost sm",!!e,e)+'</div>'+sub((cut>.001?"現在談到便宜 "+pct(cut)+"。":"")+(e?e+"。":"談成一次便宜 3～6%。"+U.r+"的人越強，越容易談成。")+(cut>.001?"換一家，談好的折扣會重來。":"")));
  }).join("");
}
act("ffSu",function(v){var a=v.split(":");return ffSuSet(a[0],a[1]);},"換好了","good");
ACT.ffNeg=function(s){var L=ffL(),b=L.ff.ne[s],e=ffNeg(s);memoClear();toast(e||(L.ff.ne[s]>b?"談成了！現在便宜 "+pct(L.ff.ne[s]):"這次沒談成，八週後再試"));sfx(e?"error":L.ff.ne[s]>b?"deal":"click");UI.render();};

/* 這一行自己的風險：燈號和原因，最後一欄是可以去看的地方 */
function ffRiskCard(L){
  var X=L.ff,l=[],k=ffK(),p=clamp(inspP(k,L),0,1),st=G.month>=6&&G.month<=10,war=X.nb.filter(function(b){return b.war>0;}).length;
  if(k==="food"){
    var mx=FFING_KEYS.slice().sort(function(a,b){return X.ig[b]-X.ig[a];})[0],w=fdWaste(L);
    l=[["食材漲價",X.ig[mx]>1.2?"r":X.ig[mx]>1.1?"y":"g",FFING[mx][0]+"現在是平常的 "+pct(X.ig[mx]),"market:wind"],["食材報廢",w>.1?"r":w>.06?"y":"g","每天大約丟掉 "+pct(w),"proj:biz"],["食安",p<.45?"r":p<.7?"y":"g","現在來查，"+pct(p)+" 會過","market:reg"],["人手",covOf("cok")<.6||covOf("srv")<.6?"r":covOf("cok")<.8||covOf("srv")<.8?"y":"g","廚房 "+pct(covOf("cok"))+"・外場 "+pct(covOf("srv")),"staff:hire"],["對手降價",war>1?"r":war?"y":"g",war?war+" 家正在降價":"現在沒有人在降價","war:loc"]];
  }else{
    var b=L.f.filter(function(f){return f.so<40;}).length,n=L.f.filter(function(f){return !f.gh&&!f.net&&f.c;}).length;
    l=[["颱風",G.wx==="storm"?"r":st&&n?"y":"g",st?n?"現在是颱風季，有 "+n+" 塊田沒有蓋網子":"現在是颱風季，田都蓋好網子了":"現在不是颱風季","proj:biz"],["土壤",b>2?"r":b?"y":"g",b?b+" 塊田的土壤累了":"平均 "+Math.round(ffSoil(L))+" 分","proj:biz"],["貨太多",fmGlut(L)<.85?"r":fmGlut(L)<.97?"y":"g",fmGlut(L)<.97?"賣價被壓低 "+pct(1-fmGlut(L)):"通路吃得下","market:chan"],["抽檢",p<.45?"r":p<.7?"y":"g","現在來抽，"+pct(p)+" 會過","market:reg"],["人手",covOf("gro")<.6||covOf("har")<.6?"r":covOf("gro")<.8||covOf("har")<.8?"y":"g","農夫 "+pct(covOf("gro"))+"・採收 "+pct(covOf("har")),"staff:hire"]];
  }
  return card(k==="food"?"店裡的風險":"農場的風險",l.map(function(x){return item(lamp(x[1],x[0]),x[2],btn("去看看","sv",x[3],"ghost sm"));}).join(""));
}

/* ================= 商圈競爭、通路競爭：原本的戰況前面多一頁 ================= */
function ffFront(tab,list,first,page){
  var old=PANELS[tab];PANELS[tab]=function(){
    var L=ffL();if(!L)return old();var l=list(),v=views(tab,[first()].concat(l));if(UI.view[tab]===first()[0])return v+(L.open?page(L):ffWait(L));var h=old();return v+h.slice(h.indexOf("</div>")+6);
  };
}
ffFront("war",function(){return [["now","戰況"],["foe","對手"],["rank","排名"],["def","防守"],["log","紀錄"]];},function(){return ["loc",ffK()==="food"?"這條街":"搶通路"];},function(L){return ffWarPage(L);});
ffFront("corp",function(){return [["posi","經營方向"],["inno","創新"],["ma","併購"],["sub","子公司"]];},function(){return ["net",ffK()==="food"?"分店":"契作"];},function(L){return ffK()==="food"?fdNetPage(L):faNetPage(L);});
function ffWarPage(L){
  var D=FF[ffK()],f=ffK()==="food",X=L.ff,h="",wr=X.nb.filter(function(b){return b.war>0;}),top=X.nb.slice().sort(function(a,b){return b.rv-a.rv;})[0];
  h+=card(f?"這條街的競爭":"這一帶的競爭",'<div class="statline">'+stat2("評價排名","第 "+ffRank(L)+"/"+(X.nb.length+1))+stat2("正在降價的",wr.length+" 家")+stat2("最強的對手",esc(top.n))+'</div><p class="advice">'+(wr.length?wr.map(function(b){return esc(b.n);}).join("、")+"正在降價。":"")+ffRivTxt(L)+'</p><div class="btnrow">'+btn(f?"看附近的餐廳":"看附近的農場","sv","market:near","ghost sm")+(f?"":btn("去搶通路客戶","sv","market:chan","sm"))+'</div>');
  if(f){
    h+=card("排隊熱度",pline("隊伍有多長",X.heat,Math.round(X.heat)+(X.heat>=70?"　排到巷口":X.heat>=25?"　有人在排":"　沒有人排"))+sub("評分 60 以上，又有客人坐不下，隊伍就會變長。熱度超過 25，會有人因為好奇跑來看，現在客人 +"+pct(ffHeatW(L)-1)+"。"));
    var on=roomsOf("takeo").length&&L.dl;h+=card("外送平台排名",on?'<div class="statline">'+stat2("全區 80 家裡","第 "+ffPlatRank(L)+" 名")+stat2("昨天外送",(L.t?L.t.out:0)+" 份")+stat2("平台抽",pct(ffCut(L)))+'</div>'+sub("評分越高、外送越多，排名越前面。要換平台，到「商圈市場 → 供應商」。"):sub("先蓋外帶窗口，打開外送，才會有排名。"));
  }else{
    var hold=Object.keys(X.ac).filter(function(a){return ffAcHold(L,a);});h+=card("手上的通路",hold.length?hold.map(function(a){var x=X.ac[a],low=x.o<35;return item(FF.farm.ac[a].n,pline("忠誠度",x.o)+(low?'<span class="bad-t">'+esc(ffAcWho(L,a).n)+"正在找他們談</span>":"合作 "+x.w+" 週"),"");}).join(""):sub("還沒有固定供貨的客戶。到「農產市場 → 通路」去談。"));
  }
  return h+card("競爭手段",Object.keys(D.mv).map(function(m){
    var M=D.mv[m],e=ffMvBlock(L,m),on=X.mv[m]>G.day;return item((on?"✓ ":"")+M.n,M.d+"<br>"+ffTxt(M.e)+(M.rel?"、附近同業關係 +"+M.rel:"")+"<br>有效 "+M.day+" 天"+(on?"":ffWhy(e)),on?"<small>"+ffDays(X.mv[m]-G.day)+"</small>":btn(fmtMoney(ffMvCost(m)),"ffMv",m,"sm",!!e,e),"",on?"done":"");}).join(""));
}
act("ffMv",ffMvGo,"開始了","good");

/* ================= 連鎖品牌、產地聯盟 ================= */
function fdNetPage(L){
  var n=L.shops.length,ck=roomsOf("ckit").length>0,fac=!!indLic("fac"),win=L.shops.filter(function(s){return s.nt>0;}).length;
  return card("直營分店",'<div class="statline">'+stat2("分店",n+" 家")+stat2("管得動",fd2Span()+" 家")+stat2("上週賺錢的",n?win+"/"+n:"—")+'</div>'+(n>fd2Span()?'<p class="advice warn">分店太多，店長顧不過來。多找一位店長或區經理。</p>':"")+sub("直營店賺的錢都是自己的，店租和薪水也是自己付。")+'<div class="btnrow">'+btn("開分店","sv","proj:biz","sm")+btn("找店長","sv","staff:hire","ghost sm")+'</div>')+
    card("加盟店",'<div class="statline">'+stat2("加盟",L.fr+" 家")+stat2("最多",n*2+" 家")+stat2("對味道的影響",L.fr?"−"+(L.fr*(L.spec==="chain"?1.2:2.4)).toFixed(1):"沒有")+'</div>'+sub("加盟馬上收一筆錢，每週再收權利金。別人顧店，味道會掉一點。每一家直營店，可以帶兩家加盟。")+'<div class="btnrow">'+btn("簽一家加盟 +"+fmtMoney(30000*opsMul(.5)),"fdFr","","sm",L.lv<2||L.fr>=n*2,L.lv<2?"事業 2 級":"先多開一家直營店")+'</div>'+(L.lv<2?sub("事業 2 級才能簽加盟。"):""))+
    card("總店支援",[["中央廚房",ck,"分店的食材成本 −12%，多開店味道也掉得比較少"],["食品工廠登記",fac,"有登記，中央廚房才能供應分店"],["食譜標準化",ffDone(L,"sop"),"味道 +1.5"],["半成品配送",ffDone(L,"half"),"分店生意 +5%"],["冷鏈車隊",ffDone(L,"cold"),"分店生意 +5%、食材成本 −3%"]].map(function(x){return item((x[1]?"✓ ":"□ ")+x[0],x[2],"","",x[1]?"done":"");}).join("")+sub("中央廚房在「店面」蓋，登記在「商圈市場 → 法規」辦，其他三項在「廚房升級」。"));
}
function faNetPage(L){
  var X=L.ff,cap=ffPfCap(L),e=ffPfBlock(L),sp=ffPfSpan();return card("契作農家",'<div class="statline">'+stat2("加入的農家",X.pf+"/"+cap+" 戶")+stat2("每週收入",fmtMoney(ffPfPay(L)*ffX()))+stat2("顧得來",sp+" 戶")+'</div>'+(X.pf>sp?'<p class="advice warn">戶數太多，品質顧不來，農場評價每週會掉一點。</p>':"")+
    sub("附近的農家照你們的方法種，用你們的名字賣，收入分你們一份。農場評價越高，分到的越多。農場經理每位可以多顧 4 戶，栽培技師多顧 2 戶。")+'<div class="btnrow">'+btn("多簽一戶 "+fmtMoney(ffPfCost()),"ffPf","","sm",!!e,e)+(X.pf?btn("少一戶","ffPfX","","ghost sm"):"")+'</div>'+(e&&e!=="資金不足"?sub(e+"。"):""))+
    card("約好互相幫忙的農場",X.nb.filter(function(b){return b.pact>0;}).map(function(b){return item(esc(b.n),esc(b.t)+"・約定還有 "+b.pact+" 週","通路 +1 塊田");}).join("")||sub("還沒有。到「農產市場 → 附近農場」，關係到 30 就可以約。"));
}
act("ffPf",ffPfGo,"多了一戶契作農家","good");ACT.ffPfX=function(){confirmBox("少一戶契作農家？","輔導費不會退，之後想再簽要重新付。",function(){ffPfOff();memoClear();toast("說好各自努力");UI.render();});};

/* ================= 農場事業頁：季節行事曆 ================= */
function faCalCard(L){
  var can=CROP_KEYS.filter(function(c){return CROP[c].lv<=L.lv;}),on={};L.f.forEach(function(f){if(f.c)on[f.c]=(on[f.c]||0)+1;});
  return card("季節行事曆",'<div class="ff-cal"><span></span>'+[1,2,3,4,5,6,7,8,9,10,11,12].map(function(m){return '<small class="'+(m===G.month?"on":"")+'">'+m+'</small>';}).join("")+can.map(function(c){return '<span>'+CROP[c].n+(on[c]?" ×"+on[c]:"")+'</span>'+[1,2,3,4,5,6,7,8,9,10,11,12].map(function(m){var y=faIn(c,m);return '<i class="'+(y?"y":"")+(m===G.month?" on":"")+'" title="'+CROP[c].n+" "+m+" 月"+(y?"可以種":"只能種在溫室")+'"></i>';}).join("");}).join("")+'</div>'+
    sub("綠色的月份可以種在田裡，其他月份只能種在溫室。六到十月是颱風季，記得蓋網子。下個月可以種："+(can.filter(function(c){return faIn(c,G.month%12+1);}).map(function(c){return CROP[c].n;}).join("、")||"只有溫室")+"。"));
}
var _ffUi=UI2.farm;UI2.farm=function(L){var h=_ffUi(L),i=h.indexOf('<div class="card',5);return i<0?h+faCalCard(L):h.slice(0,i)+faCalCard(L)+h.slice(i);};

/* ================= 提醒 ================= */
var _ffBadge=UI.badges;UI.badges=function(){
  _ffBadge();var L=ffL();if(!L||!L.open)return;function put(t,v){var b=document.querySelector('#toolbar button[data-tab="'+t+'"]');if(!b||!v||b.querySelector(".badge-n"))return;var s=document.createElement("span");s.className="badge-n";s.textContent=v;b.appendChild(s);}
  var D=FF[ffK()].tree;put("lab",!L.ff.cur&&Object.keys(D).some(function(k){return !ffTreeBlock(L,k)&&L.ff.pt>=D[k].pt*.5;})?"!":0);put("prod",G.biz.todo.some(function(a){return a.kind==="fftrial";})?"!":0);
};
