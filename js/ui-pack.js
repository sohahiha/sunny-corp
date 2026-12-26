"use strict";
/* ================= 接案的更多玩法：畫面 =================
   「專案」頁上面的整包案、案子卡上的分潤／轉包／一起做、客戶頁的作品牆和人脈圖。規則在 sys-pack.js。 */
var PK_ST={pick:"等你決定誰來做",work:"我們正在做",out:"別人正在做"};
function pkIc(b){return b==="soft"?CO_SOFT.ic:BIZ[b].ic;}
function pkTone(b){return b==="soft"?CO_SOFT.tone:BIZ[b].tone;}
function pkSteps(k,P){return '<ol class="pk-steps">'+P.s.map(function(x,i){var c=k?i<k.i?"done":i===k.i?"now":"":"";return '<li class="'+c+'"><span class="ic" style="background:'+pkTone(x[0])+'">'+icon(pkIc(x[0]))+'</span><span><b>'+x[1]+'</b><small>'+pkName(x[0])+(k&&i<k.i?"・品質 "+k.q[i]+(k.own[i]?"・自己做":"・轉包"):k&&i===k.i?"・"+PK_ST[k.st]:pkOwn(x[0])?"・做得來":"・還沒有這條事業")+'</small></span></li>';}).join("")+'</ol>';}
function packCard(){
  var K=G.pack,h="";if(!K)return "";
  K.on.forEach(function(k){
    var P=PACK_BY[k.p],p=k.st==="work"?jobProj(k.ref):null,c=pkOutCost(k),S=P.s[k.i],f=pkPrev(k);
    h+='<div class="proj"><div class="proj-head"><b>'+P.n+'</b><span class="price">一段 '+fmtMoney(k.v)+'</span></div>'+sub(P.who+"・第 "+(k.i+1)+"／"+P.s.length+" 段")+pkSteps(k,P)+
      (k.st==="pick"?(f!==1?sub(f<1?"上一段做得很好，這一段省 10% 的工。":"上一段有點趕，這一段多 15% 的工。"):"")+'<div class="btnrow">'+btn("自己做","pkSelf",k.id,"sm",!pkOwn(S[0]))+btn("轉包 "+fmtMoney(c),"pkOut",k.id,"ghost sm",G.money<c)+btn("不做了","pkQuit",k.id,"ghost sm")+'</div>'+sub("轉包的品質大約 "+PKP.outQ+"。還有 "+Math.max(0,k.due-G.day)+" 天，沒決定的話會自己開始。"):k.st==="out"?sub("大約 "+Math.max(1,k.end-G.day)+" 天後做好。"):p?pline("進度",projDone(p)/projTotal(p)*100,"剩 "+p.left+" 天"):"")+'</div>';
  });
  K.off.forEach(function(o){var P=PACK_BY[o.p];h+='<div class="proj"><div class="proj-head"><b>'+P.n+'</b><span class="price">共 '+fmtMoney(pkTotal(o))+'</span></div><p class="advice">'+P.x+'</p>'+pkSteps(null,P)+'<div class="btnrow">'+btn("我們全部負責","pkTake",o.p,"sm",K.on.length>=pkMax())+btn("婉拒","pkNo",o.p,"ghost sm")+'</div>'+sub("還有 "+(o.exp-G.day)+" 天。全部自己做，總報酬再多 "+pct(PKP.bonus)+"。"+(K.on.length>=pkMax()?"手上的整包案做完才能再接。":""))+'</div>';});
  if(h)h=card("整包案",h);
  if(K.sub.length)h+=card("轉包出去的案子",K.sub.map(function(u){return item(esc(u.c)+"・"+esc(u.n),SUBS[u.w].n+"・"+Math.max(1,u.end-G.day)+" 天後交件・客戶要的品質 "+Math.round(u.minQ),fmtMoney(u.pay));}).join("")+sub("做得好不好，交件那天才會知道。"));
  return h;
}
act("pkSelf",pkSelf,"開始做這一段了","good");act("pkOut",pkOut,"交給別人做了","deal");act("pkTake",pkTake,"接下整件事了","deal");act("pkNo",pkNo);
ACT.pkQuit=function(id){var k=pkOf(id);if(!k)return;confirmBox("不做「"+PACK_BY[k.p].n+"」了？","前面做好的錢還是你的，但是客戶會很失望，名聲也會掉一點。",function(){var e=pkQuit(id);memoClear();toast(e||"跟客戶說了對不起");UI.render();});};

/* ---------- 案子卡 ---------- */
var _pkTag=jobTag;jobTag=function(o){return _pkTag(o)+(o.shr?'<span class="tag good-tag">分潤</span>':"")+(o.under?'<span class="tag">幫忙</span>':"")+(o.join?'<span class="tag k-c">一起做</span>':"")+(o.intro?'<span class="tag good-tag">介紹來的</span>':"");};
var _pkLine=jobLine;jobLine=function(o){
  var h=_pkLine(o),b="",M;if(o.under)h+=sub("「"+o.under+"」做不完，請你們幫忙。錢比較少，期限很鬆，品質要求也低。");if(o.intro&&G.pack.net[o.client])h+=sub("「"+esc(G.pack.net[o.client])+"」介紹來的。做不好，兩邊都會失望。");if(o.join)h+=sub("和「"+o.join+"」一起做，工作和報酬都已經扣掉他的那一份。");
  if(pkShareOk(o)){h+=sub(o.shr?"改成分潤：現在只收 "+fmtMoney(o.pay*PKP.share)+"，之後三年，每個月大約 "+fmtMoney(o.pay*(1-PKP.share)*.036)+"。他可能會倒，也可能會爆紅。":"他才剛起步，問可不可以談分潤。");b+=btn(o.shr?"改回一次付清":"改拿分潤","pkShare",o.id,"ghost sm");}
  if(pkJoinOk(o)&&(M=pkMate(o)))b+=btn("找人一起做","pkJoinDlg",o.id,"ghost sm");if(!pkSubBlock(o)&&!o.join&&!o.shr)b+=btn("轉包出去","pkSubDlg",o.id,"ghost sm");return h+(b?'<div class="btnrow">'+b+'</div>':"");
};
act("pkShare",pkShare);
ACT.pkSubDlg=function(id){UI.dlg("轉包出去","請誰來做？",function(){
  var o=offerById(id),e=pkSubBlock(o);if(e)return sub(e+"。");
  return sub(esc(o.client)+"・"+esc(o.name)+"・報酬 "+fmtMoney(o.pay)+"・品質要 "+Math.round(o.minQ))+SUBS.map(function(S,i){var c=pkSubCost(o,i);return '<button class="choice" data-act="pkSub" data-v="'+id+":"+i+'"'+(G.money<c?" disabled":"")+'>'+S.n+'<small>'+S.d+"。要付 "+fmtMoney(c)+"，你賺 "+fmtMoney(o.pay-c)+"。品質大約 "+(S.q-S.s)+"～"+(S.q+S.s)+'</small></button>';}).join("")+sub("品質不夠的話，客戶只付六成，而且怪的是你。");
});};
ACT.pkSub=function(v){var a=v.split(":"),e=pkSub(a[0],a[1]);memoClear();if(e){toast(e);sfx("error");return;}ACT.dlgX();toast("交給他們了");sfx("deal");UI.render();};
ACT.pkJoinDlg=function(id){UI.dlg("一起做","和同行合作",function(){
  var o=offerById(id),M=pkJoinOk(o)?pkMate(o):null;if(!M)return sub("這件案子不能一起做。");var A=ALLY[M.p],r=pkAlly(M.n);
  return sub(esc(o.client)+"・"+esc(o.name)+"・報酬 "+fmtMoney(o.pay))+item(M.n,M.d+"<br>"+A.d,r>=20?"合作愉快":r<=-15?"有點尷尬":"還不熟")+'<p class="advice">他們分走 '+pct(A.r)+" 的報酬，幫你做掉 "+pct(A.r+.08)+" 的工作。他們的品質大約 "+Math.round(A.q+r*.1)+"，會影響整件案子。</p>"+'<div class="btnrow">'+btn("一起做，報酬剩 "+fmtMoney(o.pay*(1-A.r)),"pkJoin",id,"",r<=-40)+'</div>';
});};
ACT.pkJoin=function(id){var e=pkJoin(id);memoClear();if(e){toast(e);sfx("error");return;}ACT.dlgX();toast("說好一起做了，記得按「接案」");sfx("deal");UI.render();};
var _pkOffer=offerPanel;offerPanel=function(){return packCard()+_pkOffer();};
var _pkKind=projKind;projKind=function(p){return _pkKind(p)+(p.pack?'<span class="tag k-u">整包案</span>':"")+(p.pub?'<span class="tag good-tag">公益</span>':"")+(p.shr?'<span class="tag good-tag">分潤</span>':"")+(p.join?'<span class="tag k-c">一起做</span>':"");};
var _pkNote=jobNote;jobNote=function(p){return (p.join&&ALLY[p.jp]?sub("和「"+p.join+"」一起做，他們的品質大約 "+Math.round(ALLY[p.jp].q+pkAlly(p.join)*.1)):"")+(p.pub?sub("沒有報酬的案子，做完就好。"):"")+_pkNote(p);};

/* ---------- 客戶頁：作品牆、人脈、分潤 ---------- */
function wallCard(){
  var W=G.pack.wall;if(!W.length)return card("作品牆",sub("做得特別好的案子、整包案和公益案，會掛在這裡。"));
  return card("作品牆",'<div class="pk-wall">'+W.map(function(w,i){return '<button type="button" class="'+w.k+'" style="background:'+pkTone(w.b)+'" data-act="pkWall" data-v="'+i+'" aria-label="'+esc(w.n)+'">'+icon(w.k==="pub"?"heart":pkIc(w.b))+'</button>';}).join("")+'</div>'+sub("一共 "+W.length+" 件，點一下可以回想。作品越多，比稿越有說服力（現在 +"+Math.round(Math.min(8,W.length*.25))+"）。"));
}
ACT.pkWall=function(i){var w=G.pack.wall[+i];if(!w)return;UI.dlg("作品牆",w.n,function(){return '<div class="proj-head">'+icBox(w.k==="pub"?"heart":pkIc(w.b),pkTone(w.b))+'<b>'+esc(w.c)+'</b><span class="price">品質 '+w.q+'</span></div>'+sub("第 "+w.y+" 年 "+w.m+" 月・"+(w.k==="pack"?"整包案":w.k==="pub"?"公益案":pkName(w.b)))+'<p class="advice good">'+w.t+'</p>';});};
function netCard(){
  var N=G.pack.net,ks=Object.keys(N);if(!ks.length)return "";var by={};ks.forEach(function(k){(by[N[k]]=by[N[k]]||[]).push(k);});var seen={};
  function row(n,d){if(seen[n]||d>5)return "";seen[n]=1;var c=clientBy(n);return '<div class="pk-net" style="margin-left:'+d*18+'px"><b>'+(d?"└ ":"")+esc(n)+'</b><small>'+(c?"信任 "+Math.round(c.trust):"沒有再聯絡")+'</small></div>'+(by[n]||[]).map(function(x){return row(x,d+1);}).join("");}
  return card("誰介紹誰來的",Object.keys(by).filter(function(k){return !N[k];}).concat(Object.keys(by)).map(function(k){return row(k,0);}).join("")+sub("客戶信任你，就會把你介紹給朋友。"));
}
function shareCard(){var l=G.pack.sh;return l.length?card("正在分潤的客戶",l.map(function(s){return item(esc(s.c)+"・"+esc(s.n),"當時少拿 "+fmtMoney(s.cut)+"・到現在收了 "+fmtMoney(s.got)+"・剩 "+s.left+" 個月",s.k==="hot"&&s.age>6?'<span class="good-t">爆紅了</span>':"第 "+(s.age+1)+" 個月");}).join("")):"";}
var _pkClient=clientPanel;clientPanel=function(){return _pkClient()+shareCard()+wallCard()+netCard();};
TIPS.push(["pack","有人把整件事交給你","整包案有好幾段，照順序做。自己沒有的那一段可以轉包，全部自己做會多拿一成五。",function(){return !!G.pack&&G.pack.on.length>0;}],["pkshare","要不要改拿分潤","現在少拿一點，之後三年慢慢拿。現金不夠的時候，先不要選分潤。",function(){return G.offers.some(function(o){return pkShareOk(o);});}]);
