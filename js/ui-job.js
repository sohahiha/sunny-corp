"use strict";
/* ================= 接案玩法：畫面 =================
   「專案」頁多出來的部分：案子卡上的標籤和說明、比稿視窗、進行中案子的小按鈕、客戶的故事。規則在 sys-job.js。
   jobTag／jobLine／jobBtns 由 ui-plus.js 的 offerPanel 呼叫，jobNote 由 ui.js 的專案卡呼叫。 */

/* ---------- 案子 ---------- */
function jobTag(o){return (o.rush?'<span class="tag bad-tag">急件</span>':"")+(o.pitch?'<span class="tag k-u">比稿</span>':"")+(o.ser?'<span class="tag good-tag">連載</span>':"");}
function jobDays(o){return o.rush?"3 個上班日內要做完":o.days+" 天";}
function jobLine(o){
  var s=o.ser&&serOf(o.ser),h="";
  if(s)h+='<p class="advice good"><b>'+serDef(s.id).name+" 第 "+(s.ep+1)+" 集</b><br>"+serEp(s,s.ep).i+"</p>";
  if(o.rush)h+='<div class="sub warn-t">急件：報酬已經加到 1.8 倍。遲到每天扣 12%。</div>';
  if(o.pitch)h+='<div class="sub warn-t">比稿：連你共 '+(o.pitch.n+1)+" 家，要猜客戶喜歡哪個方向</div>";
  return h;
}
function jobBtns(o,e){return o.pitch?btn("準備提案","ptDlg",o.id,"sm",!!e):"";}

/* ---------- 比稿視窗 ---------- */
ACT.ptDlg=function(id){
  UI.pt=null;
  UI.dlg("比稿","要提哪個方向？",function(){
    var o=offerById(id);if(!o||!o.pitch)return sub("這個案子已經結束了。");
    var K=G.job.know[o.client],c=visitCost(o),P=[0,1,2].map(function(i){return pct(pitchFit(o,i));}),D=PDIR[UI.pt];
    return sub(esc(o.client)+"・"+esc(o.name)+"・報酬 "+fmtMoney(o.pay)+"・客戶屬於「"+CLIENT_P[o.p].name+"」")+
      '<div class="mini strong">業務打聽到的事</div>'+o.pitch.clue.map(function(x){return '<p class="advice">'+clueText(x)+"</p>";}).join("")+
      (K?'<p class="advice good">你們比過一次稿，他最喜歡'+PLIKE[K[0]]+"。</p>":"")+
      '<div class="btnrow">'+btn(o.pitch.v?"已經去拜訪過了":"先去拜訪一次 "+fmtMoney(c),"ptVisit",o.id,"ghost sm",!!o.pitch.v||G.money<c)+"</div>"+
      '<div class="mini strong">你們的提案</div>'+PDIR_K.map(function(k){var X=PDIR[k];return '<button class="choice'+(UI.pt===k?" on":"")+'" data-act="ptSet" data-v="'+k+'">'+X.name+"<small>"+X.desc+"。"+X.sub+"</small></button>";}).join("")+
      '<div class="spec-detail">提案實力 <b>'+pitchPower(o)+"</b>（看員工能力和業務）。猜中他最喜歡的，約 <b>"+P[0]+"</b> 會選上；猜到第二喜歡的約 "+P[1]+"，猜錯約 "+P[2]+"。"+
      (D?"<br>選上的話，報酬 "+fmtMoney(round100(o.pay*D.pay))+"，品質要 "+Math.round(o.minQ+D.q)+"。":"")+"沒選上不用付錢。</div>";
  },function(){var o=offerById(id);return o&&o.pitch?'<button class="big-btn" data-act="ptGo" data-v="'+id+'"'+(UI.pt?"":" disabled")+">送出提案</button>":"";});
};
ACT.ptSet=function(k){UI.pt=k;UI.dlgR();};
act("ptVisit",pitchVisit,"多聽到一件事","job_visit");
ACT.ptGo=function(id){askMissing(offerById(id),function(){
  var e=placePitch(+id,UI.pt),R=G.job.res;if(e&&e!=="lost"){toast(e);sfx("error");return;}sfx(e?"job_lose":"job_win");
  UI.dlg("比稿結果",R.win?"選上了！":"這次沒選上",function(){
    return '<p class="advice '+(R.win?"good":"warn")+'">'+R.t+"</p>"+sub(R.win?"「"+esc(R.c)+"」的"+esc(R.n)+"已經排進專案了。"+(R.d===R.like?"你猜對了他的喜好。":"其實他最喜歡的是"+PLIKE[R.like]+"，不過你們的提案說服了他。"):"「"+esc(R.c)+"」最喜歡的是"+PLIKE[R.like]+"。下次再遇到他，提案視窗會提醒你。");
  });UI.render();
});};

/* ---------- 進行中的案子 ---------- */
function jobNote(p){
  if(p.kind!=="contract")return "";var h="",H=p.hid,s=p.ser&&serOf(p.ser);
  if(p.rush)h+='<div class="sub">'+(p.ot?"趕工中：速度快三成，做的人每天多累一點":"沒有趕工，照平常的速度做")+" "+btn(p.ot?"停止趕工":"開始趕工","jbOt",p.id,"ghost sm")+"</div>";
  if(s)h+='<div class="sub good-t">'+serDef(s.id).name+" 第 "+(s.ep+1)+" 集</div>";
  if(p.dir)h+='<div class="sub">提案方向：'+PDIR[p.dir].name+"</div>";
  if(H&&H.st==="open")h+='<p class="advice">'+HIDS[H.i].h+'</p><div class="btnrow">'+btn(HIDS[H.i].d,"jbHid",p.id+":1","sm")+btn("先照合約做","jbHid",p.id+":0","ghost sm")+"</div>"+sub("做的話工作量 +"+pct(HID_W)+"，品質夠好會多拿大約 "+fmtMoney(hidBonus(p)));
  if(H&&H.st==="near")h+='<div class="sub">他好像還有話沒說完 '+btn("請他吃頓飯 "+fmtMoney(askCost(p)),"jbAsk",p.id,"ghost sm",G.money<askCost(p))+"</div>";
  if(H&&H.st==="do")h+='<div class="sub good-t">偷偷加進去的：'+HIDS[H.i].d+"</div>";
  return h;
}
act("jbOt",rushOt,"",function(v){return jobProj(v).ot?"job_ot":"click";});act("jbHid",function(v){var a=v.split(":"),t=G.job.todo.filter(function(x){return x.kind==="hid"&&x.ref.p===+a[0];})[0];if(t)jobDo(t.id,a[1]==="1"?0:1);else hidDo(a[0],a[1]==="1");return "";},function(v){return v.split(":")[1]==="1"?"加進去了，先不要告訴他":"照合約做";});
act("jbAsk",hidAsk,"他終於說了","job_hid");
var _jbKind=projKind;projKind=function(p){return _jbKind(p)+(p.rush?'<span class="tag bad-tag">急件</span>':"")+(p.ser?'<span class="tag good-tag">連載</span>':"");};

/* 「專案」頁最上面：等玩家決定的事；最下面：需求變更的預設做法 */
function jobTop(){
  var l=G.job.todo;if(!l.length)return "";
  return card("等你決定",l.map(function(a){var x=jobText(a),d=a.until-G.day,p=a.ref.p&&jobProj(a.ref.p);return item(esc(x.title),(p?esc(p.client+"・"+p.name)+"<br>":"")+(d>0?"還有 "+d+" 天，沒處理會用第一個做法":"今天要決定"),btn("處理","jbTodo",a.id,"sm"));}).join(""));
}
ACT.jbTodo=function(id){var a=G.job.todo.filter(function(x){return x.id===+id;})[0];if(!a){UI.render();return;}var n=G.queue.length;jobShow(a);UI.showEvent(G.queue.splice(n,1)[0].ev);};
function jobRule(){return card("客戶臨時想改東西的時候",'<div class="frow">'+sel("jbRule",Object.keys(CHG_RULE).map(function(k){return [k,CHG_RULE[k]];}),G.job.rule,"需求變更怎麼處理")+"</div>"+sub("案子做到一半，客戶有時候會想多做、少做或提早。收費改賺得多，免費改會增加信任，照合約最省事。"));}
ACT.jbRule=function(v){if(CHG_RULE[v])G.job.rule=v;UI.render();};
var _jbBadge=UI.badges;UI.badges=function(){
  _jbBadge();if(!G.job||!G.job.todo.length)return;var b=document.querySelector('#toolbar button[data-tab="proj"]');if(!b)return;
  var o=b.querySelector(".badge-n");if(o)o.remove();var s=document.createElement("span");s.className="badge-n gold";s.textContent="!";b.appendChild(s);
};

/* ---------- 客戶的故事 ---------- */
function serDots(n){return '<span class="jb-dots" role="img" aria-label="'+n+'／4 集">'+[0,1,2,3].map(function(i){return '<i class="'+(i<n?"on":"")+'"></i>';}).join("")+"</span>";}
function serState(s){var d=Math.max(1,s.due-G.day);return s.st==="work"?"第 "+(s.ep+1)+" 集正在做":s.st==="offer"?"第 "+(s.ep+1)+" 集在「案子」等你":s.st==="ask"?"他在等你的回答":s.ep?"大約 "+d+" 天後會再來":"快要來找你了";}
function jobStories(){
  var J=G.job,on=J.ser.filter(function(s){return s.ep||s.st!=="wait";});
  return card("客戶的故事",(on.map(function(s){return item(esc(s.c)+"・"+serDef(s.id).name,serDots(s.ep)+" "+serState(s),s.ep?btn("回顧","jbStory","s:"+J.ser.indexOf(s),"ghost sm"):"");}).join("")+
    J.done.map(function(s,i){return item(esc(s.c)+"・"+serDef(s.id).name,serDots(s.ep)+" "+(s.ok?"第 "+s.y+" 年走完了":"停在第 "+(s.ep+1)+" 集"),s.ep?btn("回顧","jbStory","d:"+i,"ghost sm"):"");}).join(""))||
    sub("有些客戶會每一季回來找你一次，讓你看著他的店慢慢改變。把小案子準時做好，就會遇到。"));
}
ACT.jbStory=function(v){
  var a=v.split(":"),s=(a[0]==="s"?G.job.ser:G.job.done)[+a[1]];if(!s)return;var D=serDef(s.id);
  UI.dlg("客戶的故事",D.name,function(){
    var h="";for(var i=0;i<s.ep;i++){if(i===2&&s.pick)h+='<div class="mini strong">'+D.q.t+"</div>"+sub(D.q.x+"你說：「"+D.q[s.pick][0]+"」");var E=serEp(s,i);h+='<div class="mini strong">第 '+(i+1)+" 集</div>"+sub(E.i)+sub(E.o);}
    return sub(esc(s.c))+h+(s.ok?'<p class="advice good">'+D.fin[s.pick||"a"]+"</p>":"");
  });
};
var _jbClient=clientPanel;clientPanel=function(){return _jbClient()+jobStories();};

/* ---------- 第一次遇到時的提示 ---------- */
TIPS.push(["pitch","有案子要比稿","看線索猜客戶喜歡什麼方向：穩、大膽還是省錢。猜不出來可以先去拜訪一次。",function(){return G.offers.some(function(o){return o.pitch;});}],
  ["rush","急件來了","報酬 1.8 倍，但是三個上班日內要做完。接下來會排到最前面，大家會比較累。",function(){return G.offers.some(function(o){return o.rush;});}],
  ["serial","這位客戶還會再來","標著「連載」的客戶，每一季會回來一次。到「專案」的「客戶」可以回顧他的故事。",function(){return G.offers.some(function(o){return o.ser;});}]);
