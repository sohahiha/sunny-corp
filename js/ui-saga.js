"use strict";
/* ================= 行業故事：畫面 =================
   跳出來的一幕、選了以後的結果、結局都用同一個事件視窗；事業頁和公司史有進度，隨時可以回顧。 */
function sgIcon(k){return k==="soft"?icBox(CO_SOFT.ic,CO_SOFT.tone):icBox(BIZ[k].ic,BIZ[k].tone);}
function sgDots(n){return '<span class="jb-dots" role="img" aria-label="'+n+'／5 幕">'+[0,1,2,3,4].map(function(i){return '<i class="'+(i<n?"on":"")+'"></i>';}).join("")+"</span>";}
function sgTrust(v){return v>=10?"自己人":v>=SAGA_T?"很信任你":v>=3?"慢慢熟了":"剛認識";}

/* ---------- 跳出來的視窗 ---------- */
var _sgEvent=UI.showEvent;UI.showEvent=function(ev){
  _sgEvent(ev);var X=ev.saga;if(!X)return;var S=SAGA[X.k],b=$("eventBody"),k=b.querySelector(".kicker"),p=b.querySelector("p");
  k.textContent=X.kind==="end"?S.name+"・結局":S.name+"・第 "+(X.st+1)+" 幕";k.insertAdjacentHTML("afterend",'<div class="sg-top">'+sgIcon(X.k)+'<span class="sg-who"><b>'+S.who+'</b><small>'+S.role+'</small></span>'+sgDots(X.kind==="act"?X.st:Math.min(5,X.st+1))+'</div>');
  p.classList.add("sg-text");if(X.note)p.insertAdjacentHTML("afterend",'<p class="advice'+(X.kind==="res"?"":" good")+'">'+esc(X.note)+'</p>');
};

/* ---------- 進度 ---------- */
function sgState(k){
  var L=sagaOf(k),S=SAGA[k];if(!L)return "先把現在的故事走完，這一條就會開始。";if(L.end)return "第 "+L.y+" 年走完："+S.ends[L.end].t;if(L.ask)return S.who+"在等你的回答";
  var t=sagaTask(k);if(L.st===0)return "大約 "+Math.max(1,t.left)+" 天後，會有人來找你。";if(L.st===5)return "大約 "+Math.max(1,t.left)+" 天後，就知道結局了。";
  if(t.got>=t.need)return "案子做完了，大約 "+Math.max(1,t.left)+" 天後繼續。";
  return "下一幕之前，做完 "+t.need+" 件"+(k==="soft"?"案子或產品":"這一行的案子")+"（"+t.got+"/"+t.need+"），信任 +1。沒做完也沒關係，大約 "+Math.max(1,t.left,t.max)+" 天後會繼續。";
}
function sgRow(k){
  var L=sagaOf(k),S=SAGA[k],n=L?Math.min(5,L.p.length):0;
  return '<div class="item">'+sgIcon(k)+'<span class="who"><b>'+(n?S.name:sagaName(k)+"的故事")+'</b><small>'+sgDots(n)+(n?" "+S.who+"・"+sgTrust(L.v):"")+'</small></span>'+(L&&L.ask?'<span class="price">'+btn("回答","sgOpen",k,"sm")+'</span>':n?'<span class="price">'+btn("回顧","sgBook",k,"ghost sm")+'</span>':"")+'</div>'+sub(sgState(k));
}
function sgCard(k){return SAGA[k]?card("這一行的故事",sgRow(k)):"";}
ACT.sgOpen=function(k){var L=sagaOf(k);if(!L||!L.ask){UI.render();return;}G.queue=G.queue.filter(function(q){return !(q.ev&&q.ev.saga&&q.ev.saga.k===k);});var n=G.queue.length;sagaShow(k);var q=G.queue.splice(n,1)[0];if(q)UI.showEvent(q.ev);};
ACT.sgBook=function(k){
  var L=sagaOf(k),S=SAGA[k];if(!L||!S)return;
  UI.dlg(sagaName(k)+"的故事",S.name,function(){
    var h='<div class="sg-top">'+sgIcon(k)+'<span class="sg-who"><b>'+S.who+'</b><small>'+S.role+"・"+sgTrust(L.v)+'</small></span>'+sgDots(L.p.length)+'</div>';
    L.p.forEach(function(j,i){var A=S.acts[i],c=A.c[j];h+='<div class="mini strong">第 '+(i+1)+" 幕　"+A.t+'</div><p class="sg-text">'+sagaText(k,i,L.p).join("")+'</p><p class="sg-pick">你選了：'+c[0]+'</p><p class="sg-text">'+c[3]+'</p>';});
    if(L.end){var E=S.ends[L.end];h+='<div class="mini strong">結局　'+E.t+'</div><p class="sg-text">'+E.x+'</p><p class="advice good">'+sagaPkText(E)+(sagaOn(k)?"":"（這條事業線收掉了，重新開才有效）")+'</p>';}
    else h+=sub(sgState(k));
    return h;
  });
};

/* ---------- 放在哪裡 ---------- */
bizStory=sgCard;
var _sgBody=bizBody;bizBody=function(){return _sgBody()+(G.co==="soft"?card(bizKeys().length?"本業的故事":"這一行的故事",sgRow("soft")):"");};
var _sgStory=PANELS.story;PANELS.story=function(){
  var h=_sgStory();if(UI.view.story!=="char")return h;var l=sagaKeys();Object.keys(G.saga.l).forEach(function(k){if(l.indexOf(k)<0&&G.saga.l[k].p.length)l.push(k);});
  return h+(l.length?card("行業故事",l.map(sgRow).join("")+sub("每一種行業都有一條自己的故事，共 5 幕。你的選擇和做完的案子，會決定最後的結局。")):"");
};
TIPS.push(["saga","這一行有自己的故事","每種行業都有一條 5 幕的故事，選擇會影響結局。到「專案」的「事業」可以看進度，也能回顧。",function(){return Object.keys(G.saga.l).some(function(k){return G.saga.l[k].p.length>0;});}]);
