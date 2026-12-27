"use strict";
/* ================= 介面：模型工坊（階段 2） =================
   取名、選規格、混搭資料、看損失曲線、看評測報告。規則在 sys-ai3.js。
   AI 公司在「模型與服務」的「工坊」和「模型」；其他公司加開的 AI 事業線，在事業頁的「AI 公司的模型」。 */
function aiPm(v,n){return (v>0?"+":v<0?"−":"±")+Math.abs(v).toFixed(n==null?1:n);}
function aiMixT(mix){var l=Object.keys(ADATA).filter(function(k){return mix[k];});return l.length?l.map(function(k){return ADATA[k].name+" "+mix[k]+"%";}).join("、"):"以前的資料";}
function aiSpT(m){return "擅長"+ASP[m.sp]+(m.sp2?"、會一點"+ASP[m.sp2]:"");}

/* ================= 訓練新模型的視窗 ================= */
/* 四種資料加起來一直是 100%：加一種，就從最多的那一種拿 */
function aiMixGet(L){
  var mix={},f=UI.bf.aimx,mx=aiOwnMax(L);if(f)f.split(",").forEach(function(x){var a=x.split("=");if(ADATA[a[0]]&&+a[1]>0)mix[a[0]]=+a[1];});else mix.buy=100;
  if((mix.own||0)>mx){mix.buy=(mix.buy||0)+mix.own-mx;if(mx)mix.own=mx;else delete mix.own;}return mix;
}
function aiMixPut(mix){UI.bf.aimx=Object.keys(mix).map(function(k){return k+"="+mix[k];}).join(",");}
ACT.aiMixS=function(v){
  var a=v.split(":"),k=a[0],d=+a[1],L=bizL("aico"),m=aiMixGet(L),o=Object.keys(ADATA).filter(function(x){return x!==k;}),now=m[k]||0,t;
  if(d>0){if(now>=100||k==="own"&&now>=aiOwnMax(L))return;t=o.sort(function(x,y){return (m[y]||0)-(m[x]||0);})[0];}
  else{if(!now)return;t=o.filter(function(x){return m[x]&&(x!=="own"||m[x]<aiOwnMax(L));}).sort(function(x,y){return m[y]-m[x];})[0]||(k==="buy"?"pub":"buy");}
  m[k]=now+d;m[t]=(m[t]||0)-d;[k,t].forEach(function(x){if(m[x]<=0)delete m[x];});aiMixPut(m);sfx("click");UI.dlgR();
};
/* 視窗裡現在選的設定 */
function aiForm(L){
  var o={nm:bf("ainm",""),sp2:bf("ais2",""),ctx:+bf("aict",1),qz:+bf("aiqz",1),amt:+bf("aiam",1)},k=bf("aik","ft"),sp=bf("ais","lang"),mix=aiMixGet(L);if(L.lv<ASIZE[k].lv)k="ft";
  return {k:k,sp:sp,mix:mix,o:o,O:aiOpt(L,k,sp,mix,o)};
}
function aiHours(L,O){var v=aiSpeed(L),lab=O.mix.self?Math.max(2,Math.round(AISZ[O.k].lab*O.mix.self/50)):0,bk=Math.min(L.bk||0,aiUd(O)*.45);return v>0?lab+Math.ceil((aiUd(O)-bk)/v):0;}
function aiDlgHTML(){
  var L=bizL("aico"),F=aiForm(L),O=F.O,e=trainBlock(F.k,F.mix,F.o),mk=aiMarket(),est=aiEst(O),dq=aiDq(F.mix),nm=aiNm(F.o.nm),days=aiHours(L,O),mx=aiOwnMax(L),c=dataCost(F.k,F.mix,O),hal=aiMetric(Object.assign({dq:dq},O),est-mk,0,0);
  return '<div data-raw><label class="name-row">模型名稱<input id="aiNmI" data-ainm type="text" maxlength="'+AINM_MAX+'" value="'+esc(F.o.nm)+'" autocomplete="off"><button type="button" class="btn ghost sm" data-act="aiNmR" style="margin:0">換一個</button></label></div>'+
    sub('<span id="aiNmT">'+(nm?"這次會叫「"+nm+"-"+(aiVer(L,nm)+1)+"」":"先取一個名字")+"</span>。同一個名字再訓練，版本會自動加一。故事和客戶都會用這個名字叫它。")+
    bzHead("專長")+bzPick("bfs","ais:",Object.keys(ASP).map(function(q){return [q,ASP[q],AIWANT[q]&&L.hs===q&&aiCo()?"這季熱門":""];}),F.sp)+
    (L.models.length?bzHead("第二專長（那種案子能力 +"+AISP2+"，但全部能力 −2）")+bzPick("bfs","ais2:",[["","不用"]].concat(Object.keys(ASP).filter(function(q){return q!==F.sp;}).map(function(q){return [q,ASP[q]];})),O.sp2):"")+
    bzHead("規模")+bzPick("bfs","aik:",AISZ_KEYS.map(function(q){var S=ASIZE[q],no=L.lv<S.lv;return [q,S.name,no?"事業 "+S.lv+" 級":"比市場 "+aiPm(S.cap,0)+"・"+AISZ[q].d,no];}),F.k)+
    bzHead("上下文長度（一次能讀多長）")+bzPick("bfs","aict:",AICTX.map(function(x,i){return [i,x.n,x.d];}),O.ctx)+bzHead("量化（把模型變小、變快）")+bzPick("bfs","aiqz:",AIQZ.map(function(x,i){return [i,x.n,x.d];}),O.qz)+
    bzHead("訓練資料：四種可以混著用")+Object.keys(ADATA).map(function(q){var D=ADATA[q],v=F.mix[q]||0,no=q==="own"&&!mx,cc=Math.round(D.c*ASIZE[F.k].ud*20*AIAMT[O.amt].c*(aiR("data")?.85:1)/100)*100;return bzStep(D.name,D.desc+(q==="own"?no?"（要有 "+aiMinC(D)+" 位上線客戶）":"（現在最多 "+mx+"%）":"")+"・品質 "+D.dq+(cc?"・全部用它要 "+fmtMoney(cc):""),"aiMixS",q+":-25",q+":25",v+"%",v<=0,v>=100||q==="own"&&v>=mx);}).join("")+
    bzHead("資料量")+bzPick("bfs","aiam:",AIAMT.map(function(x,i){return [i,x.n,x.d];}),O.amt)+pline("資料品質",dq)+
    '<div class="ai-q" data-raw><div><span>預估能力</span><b>'+(est-6).toFixed(0)+"～"+(est+6).toFixed(0)+'（市場 '+mk.toFixed(0)+'）</b></div><div><span>預估幻覺率</span><b>約 '+hal.hal+'%</b></div><div><span>回答速度</span><b>'+hal.lat+' 毫秒</b></div><div><span>客戶用起來的算力</span><b>×'+aiInfOf(O).toFixed(2)+'</b></div><div><span>訓練時間</span><b>'+(days?"大約 "+days+" 天":"沒有分算力給訓練")+'</b></div><div class="ai-n"><span>資料費</span><b>'+(c?fmtMoney(c):"免費")+'</b></div><small>'+
      (dq<60?"資料品質偏低，實際的能力可能比預估低。":"")+(F.mix.self?"沒有專門標註資料的人，由 AI 工程師兼做，要多花 "+(Math.max(2,Math.round(AISZ[F.k].lab*F.mix.self/50)))+" 天。":"")+(L.bk>0?"上次停下來退回的算力，可以抵 "+Math.round(L.bk)+" 單位。":"")+(aiR("nlp")||aiR("vision")?"":"")+'</small></div>'+(e?'<p class="advice warn">'+e+'</p>':"");
}
ACT.aiDlg=function(){
  var L=bizL("aico");if(!aiNm(bf("ainm","")))UI.bf.ainm=L.nm||AINM[Math.floor(Math.random()*AINM.length)];
  UI.dlg("模型工坊","訓練新模型",aiDlgHTML,function(){var F=aiForm(L);return '<button class="big-btn" data-act="aiGo"'+(trainBlock(F.k,F.mix,F.o)?" disabled":"")+'>開始訓練</button>';},true);
};
ACT.aiNmR=function(){var n=AINM.filter(function(x){return x!==UI.bf.ainm;});UI.bf.ainm=n[Math.floor(Math.random()*n.length)];sfx("click");UI.dlgR();};
document.addEventListener("input",function(e){
  if(!e.target.matches||!e.target.matches("[data-ainm]"))return;var o=UI.bf.ainm;UI.bf.ainm=e.target.value;var nm=aiNm(e.target.value),L=bizL("aico"),t=$("aiNmT");if(!L||!t)return;t.textContent=nm?"這次會叫「"+nm+"-"+(aiVer(L,nm)+1)+"」":"先取一個名字";
  var b=$("productFoot").querySelector('[data-act="aiGo"]'),F=aiForm(L);if(b)b.disabled=!!trainBlock(F.k,F.mix,F.o);
});
ACT.aiGo=function(){var L=bizL("aico"),F=aiForm(L),e=trainStart(F.k,F.sp,F.mix,F.o);memoClear();if(e){toast(e);sfx("error");return;}ACT.dlgX();toast("「"+L.train.nm+"-"+L.train.v+"」開始訓練了");sfx("good");if(aiOn())ACT.sv("prod:shop");else UI.render();};

/* ================= 正在訓練 ================= */
function aiLossChart(T){
  var W=300,H=118,pl=30,pr=6,pt=8,pb=18,mx=2.8,p=aiPart(T),n=Math.max(2,Math.ceil(p*48)),ep=aiEp(T),i,a=[],b=[],hits="",over=T.of>0;
  function X(q){return pl+(W-pl-pr)*q;}function Y(v){return pt+(H-pt-pb)*(1-Math.min(mx,v)/mx);}
  for(i=0;i<=n;i++){var q=p*i/n,v=aiLoss(T,q),u=aiLoss(T,q,true);a.push(X(q).toFixed(1)+","+Y(v).toFixed(1));b.push(X(q).toFixed(1)+","+Y(u).toFixed(1));hits+='<rect x="'+(X(q)-4).toFixed(1)+'" y="0" width="8" height="'+H+'" fill="transparent" data-tip="第 '+Math.round(q*ep)+" 輪｜練習的損失 "+v.toFixed(2)+"｜測驗的損失 "+u.toFixed(2)+'"/>';}
  var g=[0,1,2].map(function(v){return '<line x1="'+pl+'" x2="'+(W-pr)+'" y1="'+Y(v)+'" y2="'+Y(v)+'" stroke="#eadfcd"/><text x="'+(pl-5)+'" y="'+(Y(v)+3)+'" text-anchor="end">'+v+'</text>';}).join("")+[0,.5,1].map(function(q){return '<text x="'+X(q)+'" y="'+(H-4)+'" text-anchor="'+(q===1?"end":q?"middle":"start")+'">'+(q?Math.round(ep*q)+" 輪":"0")+'</text>';}).join("");
  function line(l,c,d){return '<polyline points="'+l.join(" ")+'" fill="none" stroke="'+c+'" stroke-width="2" stroke-linejoin="round"'+(d?' stroke-dasharray="5 3"':"")+'/>';}
  return '<div class="legend"><span><i style="background:#2a78b8"></i>練習的損失</span><span><i style="background:#cf6f35"></i>測驗的損失（虛線）</span></div><div class="chart" onmousemove="chartTip(event,this)" onmouseleave="this.querySelector(\'.tip\').style.display=\'none\'"><svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="損失曲線，練了 '+Math.round(p*ep)+" 輪，練習的損失 "+aiLoss(T,p).toFixed(2)+"、測驗的損失 "+aiLoss(T,p,true).toFixed(2)+'">'+g+line(b,"#cf6f35",1)+line(a,"#2a78b8")+hits+'</svg><div class="tip"></div></div>'+sub("損失越低，學得越好。"+(over?'<span class="warn-t">測驗的那條往上走，表示它開始背答案了。</span>':"兩條線一起往下，就是正常。"));
}
function aiTrainCard(L){
  var T=L.train,p=aiPart(T),ep=aiEp(T),R=aiRange(T),left=aiLeft(L),U=aiUnits(L),r=aiServe(L),m=aiModel(L.use),e=aiStopBlock(L),pend=aiPend(T);
  return card("正在訓練「"+T.nm+"-"+T.v+"」",'<div class="statline">'+stat2("練了幾輪",Math.round(p*ep)+"/"+ep)+stat2("還要幾天",left>=900?"停住了":"約 "+left)+stat2("預估能力",R[0].toFixed(0)+"～"+R[1].toFixed(0))+'</div>'+bar(T.d,T.n,"var(--bar-info)")+
    sub(ASIZE[T.k].name+"・"+aiSpT(T)+"・上下文"+AICTX[T.ctx].n+"・"+AIQZ[T.qz].n+"<br>資料："+aiMixT(T.mix)+"（品質 "+T.dq+"）")+
    (T.pw>0?'<p class="advice">AI 工程師正在標註資料，還要 '+T.pw+' 天才會開始訓練。</p>':"")+(pend?'<p class="advice warn">訓練中有一件事等你決定。</p><div class="btnrow">'+btn("去決定","bzGo","aico","sm")+'</div>':"")+(T.slow>G.day?'<p class="advice warn">有機器壞了，速度剩六成，還有 '+(T.slow-G.day)+' 天。</p>':"")+
    (T.pw>0?"":aiLossChart(T))+
    bzStep("分給訓練的算力","實際在用 "+Math.round(aiTrU(L))+" 單位（服務用不完的也會拿來練）","aiSplit","1:-10","1:10",L.split[1]+"%",L.split[1]<=0,L.split[1]>=100)+
    (r<1&&L.live.length?'<p class="advice bad">客戶那邊的算力只夠 '+pct(r)+"。"+(m?"回答從 "+m.mt.lat+" 毫秒變成 "+aiLat(L,m)+" 毫秒，":"")+'滿意度會下降。</p>':sub("全部算力 "+Math.round(U)+" 單位。訓練分太多，客戶會變慢。"))+
    '<div class="btnrow">'+btn("現在停下來用","aiStopQ","","ghost sm",!!e,e)+'</div>'+sub(e&&T.pw<=0?e+"。":T.pw>0?"":"現在停下來，會用最新的檢查點，能力大約少 "+aiCutEp(p).toFixed(1)+"。"));
}
ACT.aiStopQ=function(){var L=bizL("aico"),T=L.train;if(!T)return;var p=aiPart(T),R=aiRange(T),c=(R[0]+R[1])/2-aiCutEp(p);confirmBox("「"+T.nm+"-"+T.v+"」練到這裡就好？","練了 "+pct(p)+"，能力大約 "+c.toFixed(0)+"（市場 "+aiMarket().toFixed(0)+"）。"+(c<aiMarket()-20?"太早停，很可能會變成怪模型。":""),function(){var e=aiStop();memoClear();if(e)toast(e);UI.render();});};

/* ================= 評測報告 ================= */
var AIMT=[["cap","能力",1,1,""],["acc","準確率",1,1,"%"],["hal","幻覺率",-1,1,"%"],["lat","回答速度",-1,0," 毫秒"],["cost","成本／千次",-1,2,""],["saf","安全分數",1,0,""]];
function aiMtV(x,v){return x[0]==="cost"?"$"+v.toFixed(2):v.toFixed(x[3])+x[4];}
function aiRepHTML(id){
  var L=bizL("aico"),m=aiModel(id);if(!m)return sub("這個模型已經不在了。");var R=m.rp,S=aiSnap(m),P=R&&R.pv,d,h="";
  h+='<table class="lt ai-rp"><thead><tr><th>項目</th><th data-raw>'+m.n+'</th>'+(P?'<th data-raw>'+esc(P.n)+'</th><th>差多少</th>':"")+'</tr></thead><tbody>'+AIMT.map(function(x){var v=S[x[0]],o=P&&P[x[0]],g=P?v-o:0,ok=g*x[2]>0,z=Math.abs(g)<.005;return "<tr><td>"+x[1]+"</td><td><b>"+aiMtV(x,v)+"</b></td>"+(P?"<td>"+aiMtV(x,o)+'</td><td class="'+(z?"":ok?"good-t":"bad-t")+'">'+(z?"一樣":(g>0?"▲ ":"▼ ")+aiMtV(x,Math.abs(g)).replace("$","")+(ok?" 變好":" 變差"))+"</td>":"")+"</tr>";}).join("")+"</tbody></table>"+
    sub("幻覺率和安全分數，會影響客戶出狀況的機率，現在是一般的 "+aiErrK(m).toFixed(1)+" 倍。成本是每千次使用的電費，大約的數字。");
  if(!R)return h+sub("這是以前練的模型，當時還沒有評測報告，除了能力以外都是推算的。");
  d=Math.round((m.cap-R.e)*10)/10;var w=sum(R.why,function(x){return x[1];}),o=Math.round((d-w)*10)/10;
  h+=bzHead("為什麼跟預估不一樣")+item("開始前預估的能力","",R.e.toFixed(1))+R.why.map(function(x){return item(AIWHY[x[0]][0],x[0]==="ep"?"練了 "+R.ep+" 輪就停了，原本要 "+R.en+" 輪。"+AIWHY.ep[1]:x[0]==="over"&&x[1]>0?"差一點背起答案，後來它自己想通了。":AIWHY[x[0]][1],'<span class="'+(x[1]<0?"bad-t":"good-t")+'">'+aiPm(x[1])+"</span>");}).join("")+
    (Math.abs(o)>=.1?item("練好以後的變化","授權到期、修正資料之類的事",'<span class="'+(o<0?"bad-t":"good-t")+'">'+aiPm(o)+"</span>"):"")+item("實際的能力","",m.cap.toFixed(1),"","done");
  return h+bzHead("基準榜")+sub("剛練好的時候排第 "+R.b1+(R.b0?"（之前我們最好排第 "+R.b0+"）":"（第一次上榜）")+"，那時候市場水準是 "+R.mk.toFixed(1)+"。"+(R.ask?"有大公司看到榜單，寄來了新的案子。":""))+aiBoardList(L)+bzHead("怎麼練出來的")+sub(ASIZE[m.k].name+"・"+aiSpT(m)+"・上下文"+AICTX[m.ctx].n+"・"+AIQZ[m.qz].n+"・資料"+AIAMT[m.amt].n+"<br>"+aiMixT(m.mix)+"（品質 "+m.dq+"）");
}
ACT.aiRep=function(id){var m=aiModel(+id);if(!m)return;UI.dlg("評測報告",'<span data-raw>'+m.n+"</span>",function(){return aiRepHTML(+id);},function(){var L=bizL("aico");return L.use===+id||!aiModel(+id)?"":'<button class="btn ghost" data-act="aiUse" data-v="'+id+'">換成主力</button>';},true);};
HOOK.aiRep=function(id){setTimeout(function(){if(G&&G.biz&&bizL("aico")&&aiModel(id))ACT.aiRep(id);},60);};

/* ================= 改名 ================= */
ACT.aiRnm=function(nm){UI.bf.airn=nm;UI.dlg("模型工坊","幫「"+nm+"」改名",function(){return '<div data-raw><label class="name-row">新的名字<input data-airn type="text" maxlength="'+AINM_MAX+'" value="'+esc(UI.bf.airn)+'" autocomplete="off"></label></div>'+sub("每一版都會一起改。公司史、故事和成就裡的名字也會跟著換。");},'<button class="big-btn" data-act="aiRnGo" data-v="'+nm+'">改名</button>');};
document.addEventListener("input",function(e){if(e.target.matches&&e.target.matches("[data-airn]"))UI.bf.airn=e.target.value;});
ACT.aiRnGo=function(o){var e=aiRename(o,UI.bf.airn);memoClear();if(e){toast(e);sfx("error");return;}if(aiNm(bf("ainm",""))===o)UI.bf.ainm=aiNm(UI.bf.airn);ACT.dlgX();toast("改好了");sfx("good");};

/* ================= 我的模型 ================= */
function aiModelRow(L,m){
  var n=L.live.filter(function(c){return c.m===m.id;}).length;
  return '<div class="item"><span class="who"><b data-raw>'+m.n+'</b><small>'+ASIZE[m.k].name+"・"+aiSpT(m)+(m.ctx!==1?"・上下文"+AICTX[m.ctx].n:"")+(m.qz!==1?"・"+AIQZ[m.qz].n:"")+"<br>能力 "+m.cap.toFixed(1)+(m.cap>aiMarket()?'<span class="good-t">（超過市場）</span>':"")+"・準確率 "+m.mt.acc+"%・幻覺率 "+m.mt.hal+"%"+"<br>"+aiState(L,m)+(n?"・"+n+" 位客戶在用":"")+'</small></span><span class="price ai-mb">'+(L.use===m.id?"<b>主力</b>":btn("改用","aiUse",m.id,"sm"))+btn("報告","aiRep",m.id,"ghost sm")+btn("改名","aiRnm",m.nm,"ghost sm")+(L.use===m.id?"":btn(m.off?"重新上架":"下線","aiOffQ",m.id,"ghost sm"))+'</span></div>';
}
function aiModelCard(L){
  var mk=aiMarket(),T=L.train;
  return card("AI 公司的模型",'<div class="statline">'+stat2("市場水準",mk.toFixed(1))+stat2("租來的模型",(mk-5).toFixed(1))+stat2("自家模型",L.models.length)+'</div>'+
    item("租來的模型","不用算力，但是報酬 −20%、月費只拿一半",L.use?btn("改用","aiUse",0,"ghost sm"):"<b>主力</b>")+
    L.models.slice().reverse().map(function(m){return aiModelRow(L,m);}).join("")+
    (T?sub("「"+T.nm+"-"+T.v+"」正在訓練，進度 "+pct(aiPart(T))+"。"):L.models.length?"":sub("可以拿別人公開的模型來改，要的算力很少。用自家模型接案，案款不會被抽成，月費也全拿。"))+
    '<div class="btnrow">'+(T?aiOn()?btn("看訓練進度","sv","prod:shop","ghost sm"):"":btn("訓練新模型","aiDlg","","sm"))+'</div>'+
    (L.models.length&&!L.auto?bzHead("公司自己用 AI 助手")+sub("全公司都能用自家模型幫忙，但是大家會擔心被取代。")+'<button class="choice" data-act="aiHelp" data-v="2">先上課再用<small>花 '+fmtMoney(bizUnit()*3)+"，一個月後產出 +6%，能力 +1"+'</small></button><button class="choice" data-act="aiHelp" data-v="3">想用的人先用<small>士氣 +2，產出 +3%</small></button><button class="choice" data-act="aiHelp" data-v="1">全公司馬上用<small>產出 +6%，士氣 −8</small></button>':L.auto?sub("公司正在用 AI 助手，全公司產出 "+["","+6%","+6%","+3%"][L.auto]+"。"):"")+
    (L.lv>=4?'<div class="btnrow">'+btn(L.api?"停止開放模型":"開放別人付費使用","aiApi","","ghost sm")+'</div>':"")+(L.odd?sub("展示櫃裡有 "+L.odd+" 個練壞的怪模型。"):""));
}
/* 沒有以 AI 為本業的公司，訓練進度放在事業頁 */
function aiShopCards(L){return L.train?aiTrainCard(L):"";}

/* ================= 模型工坊（AI 公司的分頁） ================= */
function aiShopPage(L){
  var T=L.train,U=aiUnits(L),l=L.models.filter(function(m){return m.rp;}).slice(-3).reverse();
  return (T?aiTrainCard(L):card("模型工坊",(U?'<div class="statline">'+stat2("全部算力",Math.round(U))+stat2("可以拿來練",Math.round(aiTrU(L)))+stat2("市場水準",aiMarket().toFixed(1))+'</div>':'<p class="advice warn">先買機櫃或租雲端，才能訓練。</p>')+
      sub("取一個名字，選專長、規模和資料，就能開始訓練。練好以後會有一份評測報告，告訴你哪裡做得好、哪裡跟預估不一樣。")+'<div class="btnrow">'+btn("訓練新模型","aiDlg","","")+(U?"":btn("去買算力","sv","prod:pow","ghost"))+'</div>'))+
    (l.length?card("最近的評測報告",l.map(function(m){return '<div class="item"><span class="who"><b data-raw>'+m.n+'</b><small>能力 '+m.cap.toFixed(1)+"，"+aiGapT(m)+"。剛練好時在基準榜排第 "+m.rp.b1+'</small></span><span class="price">'+btn("看報告","aiRep",m.id,"sm")+'</span></div>';}).join("")):"")+
    (T?"":card("怎麼選比較好",item("第一個模型","「開源微調」最快，幾天就好，案款馬上不用被抽成。")+item("專長要對","專長對的案子能力 +10，不對就 −10，品質會明顯變差。")+item("資料品質","品質越高，越不會亂講話，結果也越接近預估。")+item("量化","客戶很多、算力不夠的時候用「快速」；聲音的案子也很怕慢。")));
}

/* ================= 案子：用的是哪個模型、專長對不對 ================= */
function aiFitTx(m,t){var f=aiFitT(m,t);return f===1?'<span class="good-t">專長對口，能力 +10</span>':f===.5?"第二專長，能力 +"+AISP2:f<0?'<span class="bad-t">專長不對：能力 −10，品質再 −'+AIMIS+"</span>":"這種案子不看專長";}
var _a4Line=jobLine;jobLine=function(o){
  var h=_a4Line(o),L=o.biz==="aico"&&bizL("aico"),t=TPL[o.tpl];if(!L||!t)return h;var m=aiModel(L.use),b=aiBestFor(L,t);
  return h+'<div class="ai-q" data-raw><div><span>會用的模型</span><b>'+aiMainName(L)+"</b></div><small>"+(m?aiFitTx(m,t):"租來的模型沒有特別擅長的，也沒有特別不會的。")+"。"+(b&&b.id!==L.use&&aiCap(b,t)>aiCap(m,t)+2?"「"+b.n+"」更適合，接了以後可以在專案裡換。":"")+"</small></div>";
};
var _a4Note=bizNote;bizNote=function(p){
  var h=_a4Note(p),L=p.biz==="aico"&&bizL("aico"),t=TPL[p.tpl];if(!L||!t||p.ai===undefined)return h;var m=aiModel(p.ai),o=L.models.filter(function(x){return x.id!==p.ai&&aiCap(x,t)>(m?aiCap(m,t)+1:0);}).sort(function(a,b){return aiCap(b,t)-aiCap(a,t);}).slice(0,2);
  return h+'<div class="sub" data-raw>用的模型：<b>'+(m?m.n:p.ai?"已經收起來的模型":"租來的模型")+"</b>"+(m?"・"+aiFitTx(m,t):"")+(o.length?"<br>"+o.map(function(x){return btn("改用 "+x.n,"aiPj",p.id+":"+x.id,"ghost sm");}).join(" "):"")+"</div>";
};
act("aiPj",aiProjSet,"換好了","good");
/* 事業頁的「等你決定」要能跳到報告，這裡只需要重畫 */
TIPS.unshift(["ai_shop","你可以做自己的模型了","買一台機櫃或租一點雲端，就能到「模型與服務」的「工坊」，用「開源微調」做第一個模型。名字你來取。",function(){return aiOnly()&&G.year<=2&&!bizL("aico").models.length&&!bizL("aico").train&&(G.stats.contracts||0)>=1;}],
  ["ai_rep","第一份評測報告","報告會寫能力、準確率、幻覺率、速度、成本和安全，也會寫為什麼跟預估不一樣。到「工坊」就看得到。",function(){return aiOnly()&&bizL("aico").models.some(function(m){return m.rp;});}]);
