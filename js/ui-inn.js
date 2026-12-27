"use strict";
/* ================= 介面：旅宿的三個分頁 =================
   新開的旅宿，左邊的「產品、研發、市場」換成「房型與服務、服務創新、在地市場」。內容在 data-inn.js，規則在 sys-inn3.js。
   TABX[行業][分頁]={n 名字, ic 圖示, fn 畫面}：之後別的行業要換分頁，照這個格式加就好，沒有寫的分頁維持原樣。
   只寫 n、ic 沒寫 fn 的是單純換名字（ui-inn3.js）。
   有另外開軟體事業線的公司，分頁最上面會多一排按鈕，可以切回原本的軟體畫面；單純換名字的分頁會變回原名。 */
Object.assign(PX.ART,{
  ihbed:"n 1 4 2 10,n 13 8 2 6,w 3 7 10 4,W 3 10 10 1,p 5 7 8 3,H 3 5 4 3,N 3 11 10 2",
  ihbulb:"y 5 1 6 7,H 6 2 2 3,y 4 3 8 4,o 6 8 4 2,m 6 10 4 1,k 6 11 4 1,m 6 12 4 1,k 7 13 2 1,y 1 4 2 1,y 13 4 2 1,y 7 0 2 1",
  ihmap:"H 1 3 4 11,w 5 2 5 11,H 10 3 5 11,g 2 8 3 4,g 11 5 3 3,b 5 9 4 3,r 8 4 3 3,R 9 7 1 2",
  ihdesk:"n 1 7 14 2,N 2 9 2 5,N 12 9 2 5,k 4 2 7 5,b 5 3 5 3,m 6 7 3 1,y 12 4 2 3",
  ihtub:"w 1 7 14 4,W 2 11 12 2,m 3 13 2 1,m 11 13 2 1,b 3 6 9 2,H 5 4 2 2,H 8 5 2 1,m 13 3 1 5,m 11 3 3 1",
  ihproj:"k 2 4 9 6,m 3 5 7 1,b 8 6 3 3,H 9 7 1 1,y 11 5 2 5,H 13 3 2 9,k 3 10 2 3,k 8 10 2 3",
  ihkid:"n 1 9 14 5,N 1 13 14 1,r 3 5 4 4,b 8 6 3 3,y 11 4 3 5,H 4 6 1 1,o 5 10 6 2",
  ihmini:"w 3 1 9 13,W 11 1 1 13,m 4 6 7 1,k 9 3 1 2,k 9 8 1 3,m 4 14 2 1,m 9 14 2 1,g 12 10 3 4",
  ihrail:"b 1 1 14 9,H 2 2 5 3,m 3 7 10 2,k 3 9 1 2,k 12 9 1 2,g 1 12 14 2,G 3 12 2 1,G 8 12 2 1",
  ihlock:"m 2 1 12 13,k 7 1 1 13,H 3 2 4 1,k 5 7 1 2,k 9 7 1 2,k 3 4 3 1,k 9 4 3 1,k 2 14 2 1,k 12 14 2 1",
  ihview:"n 1 1 14 9,b 2 2 12 7,H 3 3 4 1,g 2 7 5 2,G 8 6 6 3,n 7 2 1 7,p 3 11 10 2,n 3 13 1 2,n 12 13 1 2"
});
PX.HEAD.unshift([/^房型・/,"ihbed"],[/^服務方案/,"bell"],[/^住客數據|^住客給的分數/,"star"],[/^服務創新/,"ihbulb"],[/^品牌商標/,"book"],[/^品質認證/,"star"],[/^誰會來住/,"people"],[/^附近的旅宿/,"ihmap"],[/^在地消息/,"mega"],[/^供應・/,"cart"],[/^旅宿的風險/,"shield"]);
var TABX={inn:{prod:{n:"房型與服務",ic:"ihbed"},lab:{n:"服務創新",ic:"ihbulb"},market:{n:"在地市場",ic:"ihmap"}}},TABX_OLD={};
TABS.forEach(function(t){TABX_OLD[t[0]]=t;});
UI.ihSw={};
function tabCo(){return v2co()||(aiCo()&&G.started?"aico":"");}
/* 左邊列表的名字和圖示跟著行業換 */
function tabNames(){
  var k=typeof G!=="undefined"&&G&&G.started?tabCo():"",key=TABX[k]?k:"",sw=!!key&&swOn();if(UI.tabKey===key+sw)return;UI.tabKey=key+sw;
  Object.keys(TABX_OLD).forEach(function(t){var o=TABX_OLD[t],x=key&&TABX[key][t];if(x&&!x.fn&&sw)x=null;var n=x?x.n:o[1],b=document.querySelector('#toolbar button[data-tab="'+t+'"]');if(!b||b.getAttribute("aria-label")===n)return;b.innerHTML=icon(x?x.ic:o[2])+"<span>"+n+"</span>";b.setAttribute("aria-label",n);b.classList.toggle("ih-long",n.length>4);});
}
var _ihRender=UI.render;UI.render=function(){if(G)tabNames();_ihRender();};
Object.keys(TABX.inn).forEach(function(t){
  var old=PANELS[t];PANELS[t]=function(){
    var x=TABX[tabCo()];x=x&&x[t];if(!x||!x.fn)return old();if(!swOn())return x.fn(old);
    var s=UI.ihSw[t]?1:0;return '<div class="seg ih-sw">'+[BIZ[tabCo()].name,"軟體設計"].map(function(n,i){return '<button class="'+(s===i?"on":"")+'" data-act="ihSw" data-v="'+t+":"+i+'">'+n+'</button>';}).join("")+'</div>'+(s?old():x.fn(old));
  };
});
ACT.ihSw=function(v){var a=v.split(":");UI.ihSw[a[0]]=+a[1];UI.view[a[0]]=null;sfx("click");UI.render();};
function ihTag(s){return '<span class="tag ih-seg" style="background:'+mixHex(IHSEG[s].c,"#fffdf8",.45)+'">'+IHSEG[s].n+'</span>';}
function ihTags(l){return l.map(ihTag).join("");}
function ihWait(L){return L.open?"":card("還沒開張",sub("先到總覽把接待大廳、客房和布草清潔間蓋好，按「開張」。開張之後，這裡就能用了。"));}

/* ================= 房型與服務 ================= */
TABX.inn.prod.fn=function(){
  var L=v2L("inn"),v=views("prod",[["room","房型設計"],["svc","服務方案"],["data","住客數據"]]),c=UI.view.prod;return v+(c==="svc"?ihSvcPage(L):c==="data"?ihDataPage(L):ihRoomPage(L));
};
var IHHOW={single:"一張單人床",double:"一張雙人床，或兩張單人床",family:"12 格以上，三個床位",suite:"16 格以上，雙人床加沙發"};
function ihRoomPage(L){
  var h=ihWait(L)+(L.open?sub("每種房型都有喜歡它的客人。放對設施，想訂的人會變多，房租也會高一點。能放幾樣是固定的，要選。"):"");
  return h+IHTYPE.slice().sort(function(a,b){return (ihCount(b)?1:0)-(ihCount(a)?1:0);}).map(function(g){
    var R=cfgItem("inn","goods",g),n=ihCount(g),t=L.tp[g],m=ihTm(L,g),pic='<div class="ih-pic">'+({single:["sbed","gdesk"],double:["dbed","tvset"],family:["dbed","sbed"],suite:["dbed","sofa"]})[g].concat("gbath").map(function(f){return PX.furnImg(f,54,54);}).join("")+'</div>';
    var best=IHSEG_KEYS.filter(function(s){return IHSEG[s].like[g]>=1.1;});
    if(!n)return card("房型・"+R.name+"（還沒有）",sub(IHHOW[g]+"，就會變成"+R.name+"。行情一晚 "+fmtMoney(R.r*ihBase(L)/185*ihX())+"。")+'<p class="ih-tags">喜歡的人 '+ihTags(best)+'</p>');
    var k=innKeys().filter(function(x){return innGrade(x).id===g;})[0],b=ihBest(L,g),am=ihAms(L,g);
    return card("房型・"+R.name+" ×"+n,pic+'<div class="statline">'+stat2("一晚",fmtMoney(ihNow(L,k,innSlot(false))))+stat2("住了幾成",m&&m[0]?pct(m[1]/m[0]):"—")+stat2("設施",am.length+"/"+IHSLOT[g])+'</div><p class="ih-tags">喜歡的人 '+ihTags(best)+'</p>'+
      bzHead("這種房間賣多少")+bzPick("ihPrice",g+":",IHP.map(function(p,i){var q=ihGuess(L,g,i);return [i,p[0]+(i===b?" ★":""),"約住 "+pct(q.o)+"・一間一晚收 "+fmtMoney(q.v*ihX())];}),t.p)+sub("★ 是現在算起來收最多的價錢。季節和附近旅宿都會改變它。")+
      bzHead("房間設施（最多 "+IHSLOT[g]+" 樣）")+IHAM_KEYS.map(function(a){
        var A=IHAM[a],has=t.am[a]||0,e=ihAmBlock(L,g,a),c=ihAmCost(L,g,a);return item((has?"✓ ":"")+A.n,A.d+'<br>'+ihTags(A.like)+(has&&has<n?'<br><span class="warn-t">還有 '+(n-has)+" 間沒裝</span>":""),
          (has>=n?"":btn((has?"補裝 ":"")+fmtMoney(c),"ihAm",g+":"+a,"sm",!!e,e))+(has?btn("拆掉","ihAmX",g+":"+a,"ghost sm"):""),icBox(A.ic,"#fdf0d6"),has?"done":"");}).join("")+sub("價錢是全部 "+n+" 間一起裝。之後多蓋的房間，要再補裝。"));
  }).join("");
}
function ihSvcPage(L){
  if(!L.open)return ihWait(L);var S=ihShare(L,false),cap=ihSvCap(L),on=L.sv,h="",r=on.filter(function(s){return s.st==="trial"&&G.biz.todo.some(function(a){return a.kind==="ihtrial"&&a.ref.k===s.k;});});
  if(r.length)h+=card("服務方案等你決定",sub("「"+r.map(function(s){return IHSV[s.k].n;}).join("、")+"」試營運結束了。")+'<div class="btnrow">'+btn("看客人怎麼說","ihAsk","","sm")+'</div>',"hot");
  h+=card("服務方案 "+on.length+"/"+cap,(on.length?on.map(function(s){
    var X=IHSV[s.k],nd=X.need?X.need():"",up=ihSvUpCost(s);
    return '<div class="proj"><div class="proj-head"><b>'+X.n+'</b><span class="price">'+({prep:"籌備中，還要 "+Math.max(1,s.d-G.day)+" 天",trial:"試營運",live:"賣到一份 "+fmtMoney(ihSvUnit(L,s)*ihX())})[s.st]+'</span></div>'+
      (s.st==="prep"?bar(X.day-(s.d-G.day),X.day,"var(--bar-mid)"):pline("客人評價",s.q)+sub("本月賣了 "+Math.round(s.n)+" 份"+(s.ln?"，上月 "+s.ln+" 份":"")+"・到現在"+(s.v<0?"賠 ":"賺 ")+fmtMoney(Math.abs(s.v))+(nd?'<br><span class="bad-t">現在停賣：'+nd+"</span>":""))+
        (s.st==="live"?bzPick("ihSvP",s.k+":",IHSP.map(function(p,i){return [i,p[0],"買的人約 "+pct(ihTake(L,Object.assign({},s,{p:i}),S))];}),s.p):""))+
      '<div class="btnrow">'+(s.st==="prep"?"":btn("改進 "+fmtMoney(up),"ihSvUp",s.k,"sm",G.money<up||s.q>=92||G.day-(s.u||-99)<14,G.day-(s.u||-99)<14?"兩週才能改一次":""))+btn(s.st==="live"?"停賣":"不做了","ihSvX",s.k,"ghost sm")+'</div></div>';}).join(""):sub("還沒有服務方案。先選一種來籌備。"))+sub("流程是：籌備 → 試營運兩週 → 看評價決定要不要推出。放久了客人會膩，要記得改進。"));
  var l=IHSV_KEYS.filter(function(k){return !on.some(function(s){return s.k===k;});});
  return h+card("服務方案可以做的",l.map(function(k){var X=IHSV[k],e=ihSvBlock(L,k,0);return item(X.n,X.d+"<br>"+ihTags(X.like)+" 建議賣 "+fmtMoney(X.p*opsMul(.6)*1.25*ihX())+(e?'<br><span class="warn-t">'+e+"</span>":""),btn("籌備 "+fmtMoney(ihSvCost(k,1)),"ihSvDlg",k,"sm",!!e,e),icBox(X.ic,"#fdf0d6"));}).join(""));
}
function ihDataPage(L){
  if(!L.open)return ihWait(L);var m=indM("inn"),l=IHTYPE.filter(function(g){return ihTm(L,g);});
  return card("住客數據",'<div class="statline">'+stat2("累計住客",fmtNum(G.stats.nights||0)+" 晚")+stat2("平均房價",m.s?fmtMoney(m.r/m.s):"—")+stat2("每晚服務",m.s?fmtMoney(m.v/m.s):"—")+'</div>'+
    (l.length?'<table class="lt"><tr><th>房型</th><th>賣出</th><th>住了幾成</th><th>平均一晚</th></tr>'+l.map(function(g){var t=ihTm(L,g);return '<tr><td>'+cfgItem("inn","goods",g).name+'</td><td>'+t[1]+"/"+t[0]+'</td><td>'+pct(t[1]/Math.max(1,t[0]))+'</td><td>'+(t[1]?fmtMoney(t[2]/t[1]):"—")+'</td></tr>';}).join("")+'</table>':sub("住幾天之後，這裡會有每種房型的成績。")))+
    ihDimCard(L)+ihSegCard(L);
}
function ihDimCard(L){var d=ihDims(L),w=d.slice().sort(function(a,b){return a[1]-b[1];})[0];return card("住客給的分數",pline("總評價",L.rv)+d.map(function(x){return pline(x[0],x[1]);}).join("")+'<p class="advice">最低的是「'+w[0]+"」。"+w[2]+"。</p>");}
function ihSegCard(L){
  var a=ihShare(L,false),b=ihShare(L,true);return card("誰會來住",'<div class="ih-mix">'+[["平日",a],["週末",b]].map(function(q){return '<div><span>'+q[0]+'</span><i>'+IHSEG_KEYS.map(function(s){return '<b style="width:'+(q[1][s]*100).toFixed(1)+'%;background:'+IHSEG[s].c+'" title="'+IHSEG[s].n+" "+pct(q[1][s])+'"></b>';}).join("")+'</i></div>';}).join("")+'</div>'+
    IHSEG_KEYS.map(function(s){return '<div class="item"><i class="ih-dot" style="background:'+IHSEG[s].c+'"></i><span class="who"><b>'+IHSEG[s].n+'</b><small>'+IHSEG[s].d+'</small></span><span class="price">平日 '+pct(a[s])+'<br>週末 '+pct(b[s])+'</span></div>';}).join(""));
}
act("ihPrice",function(v){var a=v.split(":");return ihPrice(a[0],a[1]);});act("ihAm",function(v){var a=v.split(":");return ihAmGo(a[0],a[1]);},"裝好了","build");
ACT.ihAmX=function(v){var a=v.split(":");confirmBox("拆掉"+IHAM[a[1]].n+"？","錢不會退，之後想要得重新買。",function(){ihAmOff(a[0],a[1]);memoClear();toast("拆掉了");UI.render();});};
ACT.ihSvDlg=function(k){var X=IHSV[k];UI.dlg("籌備「"+X.n+"」",X.d,function(){return '<p class="ih-tags">會買的人 '+ihTags(X.like)+'</p>'+IHEF.map(function(E,i){var c=ihSvCost(k,i);return '<button class="choice" data-act="ihSvGo" data-v="'+k+":"+i+'"'+(G.money<c?" disabled":"")+'>'+E[0]+"（"+fmtMoney(c)+'）<small>'+E[3]+'</small></button>';}).join("")+sub("籌備 "+X.day+" 天，接著試營運兩週。櫃台接待越厲害，品質越好。");});};
ACT.ihSvGo=function(v){var a=v.split(":"),e=ihSvGo(a[0],a[1]);memoClear();ACT.dlgX();toast(e||"開始籌備「"+IHSV[a[0]].n+"」");sfx(e?"error":"build");UI.render();};
act("ihSvUp",ihSvUp,"品質變好了","good");act("ihSvP",function(v){var a=v.split(":");return ihSvPrice(a[0],a[1]);});
ACT.ihSvX=function(k){confirmBox("停掉「"+IHSV[k].n+"」？","籌備費不會退，之後想做要重新籌備。",function(){ihSvOff(k);memoClear();toast("停掉了");UI.render();});};
ACT.ihAsk=function(){var a=G.biz.todo.filter(function(x){return x.kind==="ihtrial";})[0];if(a)askShow(a);};

/* ================= 服務創新 ================= */
TABX.inn.lab.fn=function(){var L=v2L("inn"),v=views("lab",[["tree","服務創新"],["pat","品牌商標"],["std","品質認證"]]),c=UI.view.lab;return v+(!L.open?ihWait(L):c==="pat"?ihMarkPage(L):c==="std"?ihCertPage(L):ihTreePage(L));};
function ihTreePage(L){
  var b=IHBR[UI.ihBr]?UI.ihBr:"smart",cur=L.io.cur,X=IHIN[cur],pt=ihPtDay(L);
  return card("服務創新",'<div class="statline">'+stat2("住客意見",Math.floor(L.io.pt)+" 則")+stat2("每天約",pt.toFixed(1)+" 則")+stat2("做好了",Object.keys(L.io.done).length+"/"+IHIN_KEYS.length)+'</div>'+
    (X?sub("正在做「"+X.n+"」，大約還要 "+Math.max(1,Math.ceil((X.pt-L.io.pt)/pt))+" 天")+bar(L.io.pt,X.pt,"var(--bar-info)"):'<p class="advice">選一項開始做。先付錢，住客意見夠了就會完成。</p>')+sub("客人住得越多、櫃台人手越夠，收到的意見越多。有館長會更快。"))+
    card("服務創新項目",'<div class="chip-row">'+Object.keys(IHBR).map(function(k){var l=IHIN_KEYS.filter(function(x){return IHIN[x].b===k;});return '<button class="'+(b===k?"on":"")+'" data-act="ihBr" data-v="'+k+'">'+IHBR[k]+" "+l.filter(function(x){return ihDone(L,x);}).length+"/"+l.length+'</button>';}).join("")+'</div>'+
      IHIN_KEYS.filter(function(k){return IHIN[k].b===b;}).map(function(k){var I=IHIN[k],d=ihDone(L,k),e=ihInBlock(L,k),n=I.need&&!ihDone(L,I.need);return item((d?"✓ ":"")+I.n,I.d+(n?'<br><span class="warn-t">先完成：'+IHIN[I.need].n+"</span>":""),d?"":I.pt+" 則意見<br>"+(cur===k?"<small>進行中</small>":btn(fmtMoney(ihInCost(k)),"ihIn",k,"sm",!!e,e)),"",d?"done":"");}).join(""));
}
ACT.ihBr=function(v){UI.ihBr=v;sfx("click");UI.render();};act("ihIn",ihInGo,"開始做了","good");
function ihMarkPage(L){
  var l=Object.keys(IHMK).concat(IHTYPE);return card("品牌商標",sub("登記以後，別人就不能學。附近的旅宿想用你的房型設計，要付授權費。沒登記的設計，有可能被學走。")+l.map(function(k){
    var m=L.mk.filter(function(x){return x.k===k;})[0],e=ihMkBlock(L,k);return item(ihMkName(k),IHMK[k]?IHMK[k].d:"這種房型的房租 +3%，同業想用要付錢",m?(m.ok?'<span class="tag kp-good">登記好了</span>':"審查中<br><small>還有 "+Math.max(1,m.d-G.day)+" 天</small>"):btn(fmtMoney(ihMkCost(k)),"ihMk",k,"sm",!!e,e)+(e&&e!=="資金不足"?"<br><small>"+e+"</small>":""));}).join(""));
}
act("ihMk",ihMkGo,"送出申請了","good");
function ihCertPage(L){
  return Object.keys(IHCT).map(function(k){
    var C=IHCT[k],on=L.ct[k],w=L.ctW[k],e=ihCtBlock(L,k),n=ihStars(L);
    return card("品質認證・"+C.n+(k==="star"&&L.star?" "+"★".repeat(L.star):""),sub(C.d+"。"+(on?"還有 "+(on-G.day)+" 天到期。":""))+(k==="star"?sub("現在的條件可以評到 "+n+" 顆星。"+(n<5?"下一顆星還要：":"")):"")+
      C.get(L).filter(function(q){return k!=="star"||q[2]===Math.min(5,n+1);}).map(function(q){return '<p class="ih-chk '+(q[1]?"good-t":"")+'">'+(q[1]?"✓":"□")+" "+q[0]+'</p>';}).join("")+
      '<div class="btnrow">'+btn((on?"申請複評 ":"申請 ")+fmtMoney(ihU(C.c)),"ihCt",k,"sm",!!e,e)+'</div>'+(e&&e!=="資金不足"?sub(e+"。"):sub("評審 "+C.day+" 天。條件要維持到那一天。")));
  }).join("")+sub("認證兩年有效，到期前兩個月可以複評。");
}
act("ihCt",ihCtGo,"送出申請了","good");

/* ================= 在地市場 ================= */
TABX.inn.market.fn=function(old){
  var L=v2L("inn"),v=views("market",[["wind","市場"],["rival","對手"],["brand","品牌"],["reg","法規"],["sup","供應"]]),c=UI.view.market;
  if(c==="risk"){var o=old(),i=o.indexOf("</div>")+6;return v+ihRiskCard(L)+o.slice(i);}
  return v+(c==="rival"?ihRivalPage(L):c==="brand"?ihBrandPage(L):c==="reg"?ihRegPage(L):c==="sup"?ihSupPage(L):ihWindPage(L));
};
function ihWindPage(L){
  var E=ECON[G.econ.k],r=ihRival(L),nx=INS[G.month%12],now=INS[G.month-1],g=G.gev,m=indM("inn");
  return card("這一帶的生意",'<div class="statline">'+stat2("雙人房行情",fmtMoney(ihBase(L)*ihX()))+stat2("評價排名","第 "+ihRank(L)+"/"+(L.nb.length+1))+stat2("附近平均",pct(sum(L.nb,ihNbOcc)/Math.max(1,L.nb.length))+" 滿")+'</div>'+
      '<p class="advice">'+(r<.97?"附近的旅宿比你們有吸引力，客人少了 "+pct(1-r)+"。看看評價和價錢。":r>1.03?"跟附近比起來，客人比較想住你們這裡，多了 "+pct(r-1)+"。":"你們和附近的旅宿差不多。")+'</p>')+
    card("一年的人潮",'<div class="bz-months">'+INS.map(function(v,i){return '<div class="'+(i===G.month-1?"on":"")+'"><i style="height:'+Math.round(v*26)+'px"></i><small>'+(i+1)+'</small></div>';}).join("")+'</div>'+sub((now<.85?"現在是淡季。":now>=1.2?"現在是旺季。":"")+"下個月會"+(nx>now+.05?"變多":nx<now-.05?"變少":"差不多")+"。"))+ihSegCard(L)+
    card("景氣",item("景氣："+E.name,"景氣好的時候，大家比較常出門玩。"+(G.econ.next?'<br><span class="warn-t">下一期可能是「'+ECON[G.econ.next].name+'」</span>':""))+(g?item("大事："+GEV[g.id].name.replace("與遠端浪潮",""),(g.id==="pandemic"?"出門的人會變少":"大家都在談這件事")+"・"+(g.st==="warn"?"約 "+g.left+" 天後可能發生":"還有 "+Math.ceil(g.left/28)+" 個月")):""))+
    card("在地消息",L.nn.length?'<ul class="feed">'+L.nn.map(function(n){return '<li><small>'+dayText(n.d)+'</small>'+esc(n.t)+'</li>';}).join("")+'</ul>':sub("這幾天很安靜。"));
}
function ihRivalPage(L){
  var m=indM("inn"),B=ihBase(L)*ihX(),l=L.nb.map(function(b,i){return [b,i];}).sort(function(a,b){return b[0].rv-a[0].rv;}),me='<div class="item ih-me"><span class="who"><b>'+esc(G.name)+'（你們）</b><small>'+L.rooms+" 間・評價 "+Math.round(L.rv)+'</small>'+bar(L.rv,100,lvlColor(L.rv))+'</span><span class="price">'+fmtMoney(ihOurP(L)*B)+'<br><small>住了 '+(m&&m.n?pct(m.s/m.n):"—")+'</small></span></div>',put=false,h="";
  l.forEach(function(x){
    var b=x[0],i=x[1],see=G.day-b.seen<84;if(!put&&b.rv<L.rv){h+=me;put=true;}
    h+='<div class="proj"><div class="proj-head"><b>'+esc(b.n)+(b.war>0?' <span class="tag bad-tag">降價中</span>':"")+(b.pact>0?' <span class="tag kp-good">互相介紹</span>':"")+'</b><span class="price">'+fmtMoney(ihNbP(b)*B)+'/晚</span></div>'+sub(esc(b.t)+"・"+b.rm+" 間・"+IHNB_S[b.s]+(b.d?"<br>"+esc(b.d):""))+pline("評價",b.rv)+pline("住了幾成",ihNbOcc(b)*100,see?pct(ihNbOcc(b)):"大約 "+Math.round(ihNbOcc(b)*5)*20+"%","var(--bar-info)")+
      '<div class="btnrow">'+Object.keys(IHNA).map(function(a){var e=ihNaBlock(L,b,a),c=ihNaCost(L,b,a);return btn(IHNA[a].n+(c?" "+fmtMoney(c):""),"ihNa",i+":"+a,"ghost sm",!!e,e||IHNA[a].d);}).join("")+'</div>'+sub("關係 "+Math.round(b.rel)+(b.pact>0?"・約定還有 "+b.pact+" 週":"")+(b.war>0?"・大概還要降價 "+b.war+" 週":""))+'</div>';
  });
  return card("附近的旅宿",sub("照評價排。客人會比較評價和價錢：你們越划算，搶到的客人越多。")+h+(put?"":me));
}
act("ihNa",function(v){var a=v.split(":");return ihNaGo(+a[0],a[1]);},function(v){return {look:"住了一晚，寫滿兩頁筆記",eat:"老闆多點了一盤菜",pact:"說好了，滿了就介紹給對方"}[v.split(":")[1]];},"good");
function ihBrandPage(L){
  var d=innDirect(L);return ihDimCard(L)+card("品牌",pline("知名度",G.brand)+pline("公司名聲",repNow())+pline("直接訂房",L.ota?d*100:100,pct(L.ota?d:1),"var(--bar-info)")+sub("評價和知名度越高，越多人直接找你訂，不用付抽成。會員系統和登記名字也有幫助。"))+
    card("公司給人的印象",[["like","好感"],["trust","信任"],["soc","社會形象"]].map(function(x){return pline(x[1],G.bdim[x[0]]);}).join("")+sub("粉絲 "+fmtNum(G.fans)+" 人。"));
}
function ihRegMore(){
  var r=REG_KEYS.filter(function(k){return ["labor","green","finance","trade"].indexOf(k)>=0&&regOf(k).lv&&regHot(k)>0;});
  return (r.length?card("其他規定",r.map(function(k){var q=regOf(k),R=REGS[k],n={labor:"加班越多，被罰的機會越高",green:"用電和垃圾",finance:"上市公司要公開帳目",trade:"海外的據點"}[k];return '<div class="item"><span class="who"><b>'+R.name+' <span class="tag'+(q.lv>=2?" bad-tag":"")+'">'+["沒有規定","寬鬆","一般","嚴格"][q.lv]+'</span></b><small>'+n+(q.due?"・"+q.due+" 個月後變嚴":"")+'</small>'+pline("做到多少",q.comp)+'</span><span class="price">'+btn("改善 "+fmtMoney(regCost(k)),"comply",k,"sm",q.comp>=100||G.money<regCost(k))+(G.stage>=3?btn("遊說","lobby",k,"ghost sm",G.money<regCost(k)*2):"")+'</span></div>';}).join("")+sub("做得越少、規定越嚴，越可能被罰。")):"");
}
function ihRegPage(L){
  var p=inspP("inn",L);return licCard("inn",L)+card("稽查",'<div class="statline">'+stat2("現在來查，會過的機會",pct(p))+'</div>'+sub("消防和衛生單位大約每一季來一次。房務人手夠、有維修技師、房間不要太舊，就比較容易過。")+(L.wr>30?'<div class="btnrow">'+btn("整修客房 "+fmtMoney(innFixCost(L)),"innFix","","sm",G.money<innFixCost(L))+'</div>':""))+ihRegMore();
}
function ihSupPage(L){
  return IHSU_KEYS.map(function(k){
    var U=IHSU[k],ota=k==="ota",off=ota?!L.ota:k==="food"?!innBrk(L):false,e=ihNegBlock(L,k),cut=L.ne[k];
    return card("供應・"+U.n,(off?sub(ota?"現在沒有上訂房網站，選了也先不會用到。":"供應早餐之後才會用到。"):"")+U.o.map(function(o,i){
      var on=L.su[k]===i,m=ota?pct(o[1]*(on?1-cut:1)):"×"+(o[1]*(on?1-cut:1)).toFixed(2);return item((on?"✓ ":"")+o[0],o[3]+(o[2]?"・評價 "+(o[2]>0?"+":"−")+Math.abs(o[2]):""),(ota?"抽 ":"成本 ")+m+"<br>"+(on?"<small>合作中</small>":btn("換這家","ihSu",k+":"+i,"sm")),"",on?"done":"");}).join("")+
      '<div class="btnrow">'+btn("談價錢（"+pct(ihNegP(L,k))+" 會成功）","ihNeg",k,"ghost sm",!!e,e)+'</div>'+sub((cut>.001?"現在談到便宜 "+pct(cut)+"。":"")+(e?e+"。":"談成一次便宜 4～8%。"+U.r+"的人越強，越容易談成。")+(L.su[k]!==1||cut?" 換一家，談好的折扣會重來。":"")));
  }).join("");
}
act("ihSu",function(v){var a=v.split(":");return ihSuSet(a[0],a[1]);},"換好了","good");
ACT.ihNeg=function(k){var L=v2L("inn"),b=L.ne[k],e=ihNeg(k);memoClear();toast(e||(L.ne[k]>b?"談成了！現在便宜 "+pct(L.ne[k]):"這次沒談成，八週後再試"));sfx(e?"error":L.ne[k]>b?"deal":"click");UI.render();};
/* 旅宿自己的風險：燈號、為什麼、可以做什麼 */
function ihRisks(L){
  var nx=INS[G.month%12],low=ihLow(),pan=G.gev&&G.gev.id==="pandemic",h=covOf("hkp"),r=covOf("rec"),st=G.month>=6&&G.month<=10;
  return [["淡季",low?"r":nx<.85?"y":"g",low?"現在就是淡季，客人比較少":nx<.85?"下個月就是淡季，先存一點錢":"三月、九月、十一月要小心","sale"],
    ["颱風",G.wx==="storm"?"r":st?"y":"g",G.wx==="storm"?"外面在刮颱風，很多人取消":st?"六到十月是颱風季，來的時候四成的人會取消":"現在不是颱風季","storm"],
    ["負評",L.rv<50?"r":L.rv<60?"y":"g",L.rv<50?"評價太低，新客人看到就走了":"評價 "+Math.round(L.rv)+" 分","reply"],
    ["人手",Math.min(h,r)<.6?"r":Math.min(h,r)<.8?"y":"g",h<=r?"房務人手 "+pct(h):"接待人手 "+pct(r),""],
    ["疫情",pan?(G.gev.st==="on"?"r":"y"):"g",pan?(G.gev.st==="on"?"正在流行，出門的人少三成":"聽說有一種病正在傳開"):"目前沒有","mask"]];
}
function ihRiskCard(L){
  return card("旅宿的風險",ihRisks(L).map(function(x){
    var R=IHRK[x[3]],on=R&&L.rk[x[3]]>G.day,c=R?ihU(R.c):0;return item(lamp(x[1],x[0]),x[2]+(R?"<br>"+R.n+"："+R.d:""),R?(on?"<small>還有 "+(L.rk[x[3]]-G.day)+" 天</small>":btn(fmtMoney(c),"ihRk",x[3],"sm",!L.open||G.money<c)):btn("去找人","sv","staff:hire","ghost sm"));}).join(""));
}
act("ihRk",ihRkGo,"安排好了","good");

/* ================= 提醒和搜尋 ================= */
var _ihBadge=UI.badges;UI.badges=function(){
  _ihBadge();var L=v2L("inn");if(v2co()!=="inn"||!L.open)return;
  function put(t,v){var b=document.querySelector('#toolbar button[data-tab="'+t+'"]');if(!b||!v||b.querySelector(".badge-n"))return;var s=document.createElement("span");s.className="badge-n";s.textContent=v;b.appendChild(s);}
  put("lab",!L.io.cur&&IHIN_KEYS.some(function(k){return !ihInBlock(L,k)&&L.io.pt>=IHIN[k].pt*.5;})?"!":0);put("prod",G.biz.todo.some(function(a){return a.kind==="ihtrial";})?"!":0);
};
var _ihSearch=searchHTML;searchHTML=function(q){
  var h=_ihSearch(q);if(!q||v2co()!=="inn"||swOn())return h;
  h=h.replace(/<button class="choice" data-act="goTo" data-v="(r\||v\|(lab|prod|market):)[^]*?<\/button>/g,"");
  var l=[["房型設計 設施 價錢","prod:room"],["服務方案 早餐 接送 體驗 長住 包棟","prod:svc"],["住客數據 評價","prod:data"],["服務創新 智慧門鎖 會員 自助入住","lab:tree"],["品牌商標","lab:pat"],["品質認證 星級 好客民宿 環保","lab:std"],["在地市場 人潮","market:wind"],["對手 附近的旅宿","market:rival"],["品牌","market:brand"],["法規 證照 稽查","market:reg"],["供應 洗滌 食材 訂房網站","market:sup"],["風險 颱風 淡季","market:risk"]].filter(function(x){return x[0].indexOf(q)>=0;}).map(function(x){return '<button class="choice" data-act="goTo" data-v="v|'+x[1]+'">'+x[0].split(" ").join("、")+'<small>分頁</small></button>';}).join("");
  h=l+h;return h.indexOf("choice")<0?sub("找不到「"+esc(q)+"」。"):h;
};
