"use strict";
/* ================= 模型工坊（階段 2，規則） =================
   每一條 AI 事業線都用這一套。資料在 data-ai4.js，畫面在 ui-ai3.js。
   模型 m：id、n 完整名字（名稱-版本）、nm 名稱、v 第幾版、k 規模、sp 專長、sp2 第二專長、ctx 上下文、qz 量化、amt 資料量、mix 四種資料各幾成、dq 資料品質、
     cap 能力、mt {acc 準確率、hal 幻覺率、lat 毫秒、saf 安全}、inf 客戶用起來吃多少算力、day 哪天練好、on 哪天開始當主力、lic 授權到期日、rp 評測報告。
   訓練 L.train：上面那些設定，加上 d／n 練了多少、pw 還要標註幾天、ev 之後會遇到的事、adj 遇到的事加減多少能力、hal／saf 帶病上線的後果、slow 降速到哪天。
   L 的新欄位：nm 上次用的名字、vn 每個名字用到第幾版、am 哪個成就是哪個模型拿到的、rk 上次有大客戶來詢價的那一季。 */
function aiNm(s){return Array.from(String(s==null?"":s).replace(/[<>&"'`「」\\\-{}\s]/g,"")).slice(0,AINM_MAX).join("");}
function aiFull(nm,v){return nm+"-"+v;}
function aiVer(L,nm){var x=L.vn.filter(function(q){return q[0]===nm;})[0];return x?x[1]:0;}
function aiVerSet(L,nm,v){var x=L.vn.filter(function(q){return q[0]===nm;})[0];if(x)x[1]=Math.max(x[1],v);else L.vn.push([nm,v]);}
function aiNmDef(L){return L.nm||AINM[0];}

/* ---------- 設定：把沒寫的補成一般做法 ---------- */
function aiOwnMax(L){var n=L.live.length;return n<aiMinC(ADATA.own)?0:n>=20?100:n>=8?75:50;}      // 客戶越多，同意提供的回饋越多
/* 只寫一種來源也可以。客戶回饋不夠的部分用授權的補 */
function aiMix(L,d){
  if(typeof d==="string"){var o={};if(d==="own"){var x=aiOwnMax(L);if(x)o.own=x;if(x<100)o.buy=100-x;}else o[d]=100;return o;}
  var r={};Object.keys(ADATA).forEach(function(k){var v=d&&+d[k];if(v>0&&v<=100)r[k]=Math.round(v);});return r;
}
function aiDq(mix){return Math.round(sum(Object.keys(mix),function(k){return ADATA[k].dq*mix[k]/100;}));}
function aiOpt(L,k,sp,d,o){
  o=o||{};var i=function(v,a){return a[v]?+v:1;};
  return {k:k,sp:ASP[sp]?sp:"lang",sp2:L.models.length&&ASP[o.sp2]&&o.sp2!==sp?o.sp2:"",nm:aiNm(o.nm)||aiNmDef(L),ctx:i(o.ctx,AICTX),qz:i(o.qz,AIQZ),amt:i(o.amt,AIAMT),mix:aiMix(L,d)};
}
function aiUd(O){return ASIZE[O.k].ud*AICTX[O.ctx].ud*AIAMT[O.amt].ud;}
function aiInfOf(O){return Math.round(AISZ[O.k].inf*AICTX[O.ctx].inf*AIQZ[O.qz].inf*100)/100;}
function aiTeam(){return clamp((roleSkill("mle")-50)*.3,-6,9);}
/* 預估能力。實際的結果會因為資料品質、輪數、量化、遇到的事而不同，差在哪裡寫在評測報告 */
function aiEst(O){return Math.round((aiMarket()+ASIZE[O.k].cap+aiTeam()+aiResAdd()+sum(Object.keys(O.mix),function(k){return ADATA[k].q*O.mix[k]/100;})+AIAMT[O.amt].cap+AIQZ[O.qz].cap-(O.sp2?2:0))*10)/10;}
function dataCost(k,d,o){
  var L=bizL("aico"),mix=aiMix(L,d),a=AIAMT[o&&AIAMT[o.amt]?o.amt:1].c;
  return Math.round(sum(Object.keys(mix),function(x){return ADATA[x].c*mix[x]/100;})*a*ASIZE[k].ud*20*(aiR("data")?.85:1)/100)*100;
}

/* ---------- 開始訓練 ---------- */
function trainBlock(k,d,o){
  var L=bizL("aico"),S=ASIZE[k],mix;if(!S||!d||typeof d==="string"&&!ADATA[d])return "選一種規模和資料";if(L.train)return "已經有模型在訓練";if(L.lv<S.lv)return "事業 "+S.lv+" 級才能訓練"+S.name+"模型";
  mix=aiMix(L,d);if(d==="own"&&!mix.own)return "要有 "+aiMinC(ADATA.own)+" 位上線客戶";if(sum(Object.keys(mix),function(x){return mix[x];})!==100)return "四種資料加起來要剛好 100%";
  if(mix.own>aiOwnMax(L))return aiOwnMax(L)?"現在的客戶最多只夠提供 "+aiOwnMax(L)+"% 的資料":"要有 "+aiMinC(ADATA.own)+" 位上線客戶，才有客戶回饋";
  if(o&&o.nm!=null&&!aiNm(o.nm))return "先幫模型取一個名字";if(!aiUnits(L))return "先買機櫃或租雲端";return G.money<dataCost(k,d,o)?"資金不足":"";
}
function trainStart(k,sp,d,o){
  var e=trainBlock(k,d,o);if(e)return e;var L=bizL("aico"),T=aiOpt(L,k,sp,d,o),c=dataCost(k,T.mix,T);if(c)bizPay("aico",c,"訓練資料");
  T.id=G.nextPid++;T.v=aiVer(L,T.nm)+1;T.dq=aiDq(T.mix);T.d=0;T.n=Math.round(aiUd(T));T.pw=T.mix.self?Math.max(2,Math.round(AISZ[k].lab*T.mix.self/50)):0;T.adj=[];T.hal=0;T.saf=0;T.slow=0;T.chk=0;T.ev=aiEvPlan(L,T);
  L.nm=T.nm;L.train=T;HOOK.log("開始訓練「"+aiFull(T.nm,T.v)+"」："+ASIZE[k].name+"，擅長"+ASP[T.sp],"");return "";
}
/* 這場訓練會遇到什麼事：0 到 2 件，開始的時候就決定好 */
function aiEvPlan(L,T){
  return own(function(){
    var r=rand(0,1),n=r<.3?0:r<.75?1:2,W={over:3+(T.dq<60?2:0),dirty:((T.mix.pub||0)+(T.mix.own||0))/25,gpu:aiRackN(L)?2:0,luck:1.3},l=[];
    while(l.length<n){var ks=Object.keys(W).filter(function(x){return W[x]>0;}),s=rand(0,sum(ks,function(x){return W[x];})),k=ks.filter(function(x){s-=W[x];return s<0;})[0]||ks[0];W[k]=0;l.push([Math.round(rand(k==="over"?.55:.2,.8)*100)/100,k]);}
    return l.sort(function(a,b){return a[0]-b[0];});
  });
}

/* ---------- 每天練一點 ---------- */
/* 分給訓練的算力，加上服務用不完的 */
function aiTrU(L){var U=aiUnits(L),sv=U*L.split[0]/100;return U*L.split[1]/100+Math.max(0,sv-aiNeed(L));}
function aiSpeed(L){var T=L.train;return aiTrU(L)*(aiR("agile")?1.05:1)*(.6+.4*covOf("mod"))*(1+Math.min(.24,roomLvSum("modellab")*.08))*(T&&T.slow>G.day?.6:1);}
function aiPart(T){return clamp(T.d/T.n,0,1);}
function aiEp(T){return AISZ[T.k].ep;}
function aiLeft(L){var T=L.train,v=aiSpeed(L);return T.pw+(v>0?Math.ceil((T.n-T.d)/v):999);}
function aiPend(T){return G.biz.todo.some(function(a){return a.line==="aico"&&a.ref===T.id&&["achk","adirt","agpu","aluck"].indexOf(a.kind)>=0;});}
function aiTrainDay(L){
  var T=L.train;if(!T)return;if(T.pw>0){T.pw--;if(!T.pw)HOOK.log("「"+aiFull(T.nm,T.v)+"」的資料標註好了，明天開始訓練","");return;}
  T.d=Math.min(T.n,T.d+aiSpeed(L));
  if(!T.chk&&T.ev.length&&aiPart(T)>=T.ev[0][0]&&!aiPend(T))bizAsk("aico",AIEV[T.ev.shift()[1]],T.id,4);
  if(L.train===T&&T.d>=T.n&&!aiPend(T))aiDone(L);                                                 // 還有事情等玩家決定，就先不要結束
}
/* 損失曲線：越低越好。從進度和編號算出來，不用存；過擬合以後，測驗的損失會往上走 */
function aiLoss(T,p,test){
  var h=Math.sin((T.id*7.3+p*61))*.5+Math.sin(T.id*3.1+p*137)*.5,b=.32+(75-Math.min(90,T.dq))*.004+2.3*Math.exp(-4.2*p)+h*.05*(1-p*.6);
  if(!test)return Math.max(.08,b);var o=T.adj.filter(function(x){return x[0]==="over";})[0],at=T.of||0;return Math.max(.1,b+.07+(at&&p>at?(p-at)*(o?2.6:1.1):0));
}
/* 現在的預估範圍：練得越久越窄 */
function aiRange(T){var p=aiPart(T),w=1.5+4.5*(1-p),c=aiEst(T)+sum(T.adj,function(x){return x[1];})-(T.dq<70?(70-T.dq)*.1:0)*p-(T.qz===2?1.2*p:0);return [c-w,c+w];}
/* 提早停要少多少能力 */
function aiCutEp(p){return Math.round(Math.pow(1-p,1.3)*160)/10;}
var AISTOP=.4;
function aiStopBlock(L){var T=L.train;return !T?"沒有模型在訓練":T.pw>0?"還在標註資料":aiPart(T)<AISTOP?"至少練到 "+pct(AISTOP)+"，才有能用的檢查點":"";}
function aiStop(){var L=bizL("aico"),e=aiStopBlock(L);if(e)return e;aiDone(L);return "";}

/* ---------- 練好了 ---------- */
function aiMetric(O,gap,hal,saf){
  return {acc:Math.round(clamp(70+gap*.8+(O.dq-60)*.15,35,99.5)*10)/10,hal:Math.round(clamp(15.5-O.dq*.1-gap*.1+(hal||0),.5,45)*10)/10,
    lat:Math.round(AISZ[O.k].lat*AICTX[O.ctx].lat*AIQZ[O.qz].lat/10)*10,saf:Math.round(clamp(45+(O.dq-50)*.4+(done("aisafe")?18:0)+(done("secu")?8:0)+(done("qa")?4:0)-(saf||0),3,99))};
}
/* 每千次使用的電費（一般客戶的用量） */
function aiCostK(m){return Math.round(RACK.fee/RACK.u/128*m.inf*(aiR("green")?.85:1)*(aiR("energy")?.85:1)*100)/100;}
function aiSnap(m){return {n:m.n,cap:m.cap,acc:m.mt.acc,hal:m.mt.hal,lat:m.mt.lat,cost:aiCostK(m),saf:m.mt.saf};}
function aiFit(L,sp){var l=L.live.filter(function(c){return (TPL[c.t]||{}).sp;});return l.length?l.filter(function(c){return TPL[c.t].sp===sp;}).length/l.length:1;}
function aiDone(L){
  var T=L.train,p=aiPart(T),e=aiEst(T),why=[],r1=function(v){return Math.round(v*10)/10;},mk=aiMarket(),luck=r1(gauss()*2);L.train=null;
  function w(k,v){v=r1(v);if(v)why.push([k,v]);}
  own(function(){
    if(T.dq<70)w("dq",-(70-T.dq)*.1*rand(.6,1.4));if(T.mix.own&&aiFit(L,T.sp)<.7)w("fit",-(1-aiFit(L,T.sp))*T.mix.own/100*4*rand(.7,1.3));if(T.qz===2)w("qz",-rand(.5,2));
  });
  if(p<.995)w("ep",-aiCutEp(p));T.adj.forEach(function(x){w(x[0],x[1]);});if(luck)why.push(["luck",luck]);
  var cap=r1(e+sum(why,function(x){return x[1];})),nm=aiFull(T.nm,T.v),b0=aiRank(L),pv=L.models.filter(function(x){return x.nm===T.nm;}).pop()||aiModel(L.use);aiVerSet(L,T.nm,T.v);
  if(T.risk)L.law=.012;G.stats.models=(G.stats.models||0)+1;
  if(cap<mk-22){L.odd++;HOOK.log("「"+nm+"」練壞了，放進展示櫃當「怪模型」第 "+L.odd+" 號","bad");return;}
  var m={id:G.nextPid++,n:nm,nm:T.nm,v:T.v,cap:cap,sp:T.sp,sp2:T.sp2,k:T.k,ctx:T.ctx,qz:T.qz,amt:T.amt,mix:T.mix,dq:T.dq,day:G.day,on:0,inf:aiInfOf(T),mt:aiMetric(T,cap-mk,T.hal,T.saf)};
  if(T.mix.buy>=25)m.lic=G.day+336;L.models.push(m);aiTrim(L);if(cap>mk)G.stats.modelTop=1;
  /* 比較強、專長也一樣，就直接換成主力；專長不一樣讓玩家自己決定 */
  var cur=aiModel(L.use);if((cur?cur.cap:mk-9)<cap&&(!cur||cur.sp===m.sp))useModel(m.id);
  var b1=aiRank(L);m.rp={e:e,why:why,b0:b0,b1:b1,mk:r1(mk),ep:Math.round(aiEp(T)*p),en:aiEp(T),pv:pv?aiSnap(pv):null};
  var top=b1&&b1<=3&&(!b0||b1<b0),q=G.year*4+Math.floor((G.month-1)/3);G.rep=clamp(G.rep+(top?b1===1?3:2.2:1.5),0,100);
  HOOK.log("自家模型「"+nm+"」完成，能力 "+cap.toFixed(1)+"（市場 "+mk.toFixed(1)+"）","good");HOOK.sfx("fanfare");chron("訓練出自家模型「"+nm+"」"+(top?"，在基準榜排第 "+b1:""),"tech");
  if(top){newsPush("「"+nm+"」登上基準榜第 "+b1+" 名");if(L.rk!==q){L.rk=q;m.rp.ask=1;addOffer(Math.min(3,G.stage+1));}}
  bizAsk("aico","arep",m.id,5,true);aiAgain(L,T);
  if(T.mix.own>=25&&chance(.15*T.mix.own/100*(aiR("privacy")?.4:1)))bizAsk("aico","apriv",m.id,5);
}
/* 最多留 12 個；還有客戶、案子在用的不會被收掉 */
function aiBusyM(L,id){return L.use===id||L.live.concat(L.wait).some(function(c){return c.m===id;})||G.projects.some(function(p){return p.biz==="aico"&&p.ai===id;});}
function aiTrim(L){while(L.models.length>12){var o=L.models.slice(0,-1).filter(function(m){return !aiBusyM(L,m.id);})[0];if(!o)return;L.models.splice(L.models.indexOf(o),1);}}
function useModel(id){var L=bizL("aico"),m=aiModel(+id);L.use=m?m.id:0;if(m&&!m.on)m.on=G.day;return "";}

/* ---------- 指標真的有作用的地方 ---------- */
/* 出狀況的機率：幻覺越少、安全分數越高，越不會出事。租來的算 1 */
function aiErrK(m){return m?clamp(m.mt.hal/9*(1.25-m.mt.saf/200),.4,3):1;}
function aiErrOf(T,t,m){return Math.round(T.e*(t.care&&T.d<20?2:1)*aiErrK(m)*1000)/1000;}
/* 客戶真的等多久：算力不夠會更慢。聲音的案子最怕慢 */
function aiLat(L,m){return m?Math.round(m.mt.lat/Math.min(1,Math.max(.2,aiServe(L)))/10)*10:400;}
function aiSlow(m,t){return m?clamp((m.mt.lat-(t.sp==="voi"?500:1000))/150,0,8):0;}
/* 案子品質：準確率、幻覺率，加上專長不對口要扣的 */
var AIMIS=5;
function aiQAdd(m,t){return m?clamp((m.mt.acc-72)*.1-(m.mt.hal-9)*.25,-4,3)-(aiFitT(m,t)<0?AIMIS:0):0;}
/* 這個模型適不適合這種案子：1 對口、.5 第二專長、0 都可以、-1 不對口 */
function aiFitT(m,t){return !m||!t||!t.sp?0:m.sp===t.sp?1:m.sp2===t.sp?.5:-1;}
/* 做這種案子最合適的自家模型 */
function aiBestFor(L,t){return L.models.slice().sort(function(a,b){return aiCap(b,t)-aiCap(a,t);})[0]||null;}
/* 進行中的案子可以換別的自家模型；開始時租模型的，已經付過抽成，也可以換成自家的 */
function aiProjSet(v){var a=String(v).split(":"),p=G.projects.filter(function(x){return x.id===+a[0]&&x.biz==="aico";})[0],m=aiModel(+a[1]);if(!p||!m)return "沒有這個模型";p.ai=m.id;return "";}

/* ---------- 改名：公司史、故事、成就裡的名字一起改 ---------- */
function aiRename(old,s){
  var L=bizL("aico"),nm=aiNm(s),S=G.saga&&G.saga.l.aico;if(!nm)return "先寫一個名字";if(nm===old)return "";if(L.vn.some(function(q){return q[0]===nm;}))return "已經有模型叫「"+nm+"」了";
  var f=function(t){return t.split("「"+old+"-").join("「"+nm+"-");},m=function(x){if(x&&x[0]===old)x[0]=nm;};
  L.models.forEach(function(x){if(x.nm===old){x.nm=nm;x.n=aiFull(nm,x.v);}if(x.rp&&x.rp.pv&&x.rp.pv.n.indexOf(old+"-")===0)x.rp.pv.n=nm+x.rp.pv.n.slice(old.length);});
  L.vn.forEach(m);if(L.train&&L.train.nm===old)L.train.nm=nm;if(L.nm===old)L.nm=nm;if(S){m(S.m1);m(S.m2);}Object.keys(L.am).forEach(function(k){if(L.am[k].indexOf(old+"-")===0)L.am[k]=nm+L.am[k].slice(old.length);});
  G.chron.concat(G.news).forEach(function(c){c.t=f(c.t);});if(typeof ihForget==="function")ihForget();return "";
}

/* ---------- 訓練途中要決定的事 ---------- */
function aiT(a){var T=bizL("aico").train;return T&&T.id===a.ref?T:null;}
function aiTn(a){var T=aiT(a);return T?"「"+aiFull(T.nm,T.v)+"」":"模型";}
/* 第三個選項「停下來，換個方向」在 sys-team.js 換成退回一半算力 */
ASK.achk={safe:3,rush:0,title:function(a){return aiTn(a)+"好像在背答案";},text:function(a){var T=aiT(a);if(T&&!T.of)T.of=aiPart(T);return "工程師盯著圖表說："+aiTn(a)+"練習題越來越準，沒看過的題目卻越來越差。「它好像在背答案，不是在學。」";},
  ch:function(a){var T=aiT(a),L=bizL("aico");return [
    {t:"繼續練，賭賭看",sub:"一半機率能力 +2，一半機率 −6",fn:function(){if(!T)return "";T.adj.push(["over",chance(.5)?-6:2]);return T.adj[T.adj.length-1][1]>0?"它自己想通了":"它真的只是在背答案";}},
    {t:"調整做法",sub:"多花兩成時間，能力 +0.5",fn:function(){if(T){T.n=Math.round(T.n*1.2);T.adj.push(["adj",.5]);}return "重新整理資料，再練一段";}},
    {t:"放棄這次",sub:"",fn:function(){if(T)L.train=null;return "停止訓練";}},
    {t:"現在就停，保住品質",sub:T?"練了 "+pct(aiPart(T))+"，能力少 "+aiCutEp(aiPart(T))+"，幻覺率 −1%":"",fn:function(){if(!T)return "";T.hal-=1;aiDone(L);return "";}}];}};
ASK.adirt={safe:0,rush:1,title:function(a){return aiTn(a)+"學到了奇怪的東西";},text:function(a){return "工程師翻了一下資料，發現裡面混進一大包網路謠言和重複的文章。"+aiTn(a)+"已經有一點相信了。";},
  ch:function(a){var T=aiT(a),c=T?Math.max(300,Math.round(dataCost(T.k,T.mix,T)*.15/100)*100):0;return [
    {t:"清洗資料，重練那一段",sub:"花 "+fmtMoney(c)+"，進度退兩成",fn:function(){if(!T)return "";bizPay("aico",c,"清洗訓練資料");T.d=Math.max(0,T.d-T.n*.2);return "把謠言一條一條挑出來";}},
    {t:"先這樣練完",sub:"能力 −2，幻覺率 +5%，安全分數 −12",fn:function(){if(T){T.adj.push(["dirty",-2]);T.hal+=5;T.saf+=12;}return "希望它不要亂講話";}}];}};
ASK.agpu={safe:0,rush:0,title:"有一台機器停了",text:function(a){return "半夜三點，訓練"+aiTn(a)+"的其中一台機櫃發出一聲長長的嗶。值班的人拍了它兩下，沒有用。";},
  ch:function(a){var T=aiT(a),c=Math.round(RACK.cost*.15*Math.sqrt(bizScale())/100)*100;return [
    {t:"馬上請人來修",sub:"花 "+fmtMoney(c),fn:function(){bizPay("aico",c,"修機櫃");return "師傅說是風扇裡卡了一隻飛蛾";}},
    {t:"用剩下的機器慢慢練",sub:"接下來 14 天，訓練速度剩六成",fn:function(){if(T)T.slow=G.day+14;return "慢一點也會到";}}];}};
ASK.aluck={safe:0,rush:1,title:function(a){return aiTn(a)+"突然變聰明了";},text:function(a){return "一位工程師打錯了一個數字，結果"+aiTn(a)+"的分數反而跳了一大截。大家圍在螢幕前面，沒有人敢碰鍵盤。";},
  ch:function(a){var T=aiT(a);return [{t:"把做法記下來，繼續練",sub:"能力 +2",fn:function(){if(T)T.adj.push(["wow",2]);return "那個打錯的數字，被裱框掛在牆上";}},{t:"寫成文章，跟大家分享",sub:"能力 +1，名聲 +2",fn:function(){if(T)T.adj.push(["wow",1]);G.rep=clamp(G.rep+2,0,100);return "很多人寫信來道謝";}}];}};

/* ---------- 練好以後 ---------- */
function aiGapT(m){var d=m.cap-m.rp.e,w=m.rp.why.slice().sort(function(a,b){return (d<0?1:-1)*(a[1]-b[1]);})[0];return Math.abs(d)<.5?"跟預估差不多":"比預估"+(d>0?"高 ":"低 ")+Math.abs(d).toFixed(1)+"，最主要是「"+AIWHY[w[0]][0]+"」";}
ASK.arep={title:function(a){var m=aiModel(a.ref);return m?"「"+m.n+"」練好了":"模型練好了";},text:function(a){
    var L=bizL("aico"),m=aiModel(a.ref),R=m&&m.rp;if(!R)return "";
    return "能力 "+m.cap.toFixed(1)+"，"+aiGapT(m)+"。市場水準是 "+R.mk.toFixed(1)+"，在基準榜排第 "+R.b1+"。"+(L.use===m.id?"已經換成主力，接下來的案子都會用它。":"主力還是「"+aiMainName(L)+"」。")+(R.ask?"有一家大公司看到榜單，寄來了新的案子。":"");},
  ch:function(a){var L=bizL("aico"),l=[{t:"知道了",sub:"之後在「模型」也看得到報告",fn:function(){return "";}},{t:"看評測報告",sub:"六項成績，和為什麼跟預估不一樣",fn:function(){if(HOOK.aiRep)HOOK.aiRep(a.ref);return "";}}];if(L.use!==a.ref&&aiModel(a.ref))l.push({t:"換成主力模型",sub:L.use?"之後接的案子都用它":"之後的案款不用被抽兩成，月費也全拿",fn:function(){useModel(a.ref);return "換好了";}});return l;}};
ASK.apriv={safe:0,rush:2,title:function(a){var m=aiModel(a.ref);return "「"+(m?m.n:"模型")+"」說出了客戶的電話";},text:function(a){var m=aiModel(a.ref);return "客戶發現，「"+(m?m.n:"模型")+"」在舉例的時候，唸出了一支真的電話號碼。那是回饋資料裡的，沒有清乾淨。";},
  ch:function(a){var m=aiModel(a.ref),c=Math.round(bizUnit()*2/100)*100;return [
    {t:"公開說明，把那些資料拿掉",sub:"能力 −2，社會形象 +2",fn:function(){if(m)m.cap=Math.round((m.cap-2)*10)/10;G.bdim.soc=clamp(G.bdim.soc+2,0,100);return "客戶說，謝謝你們有講";}},
    {t:"賠償，並請專家重新檢查",sub:"花 "+fmtMoney(c)+"，安全分數 +6",fn:function(){bizPay("aico",c,"隱私賠償");if(m)m.mt.saf=Math.min(99,m.mt.saf+6);return "專家待了三天，喝掉十二杯咖啡";}},
    {t:"悄悄改掉",sub:"三成機率被發現，名聲 −3、社會形象 −4",fn:function(){if(!chance(.3))return "沒有人注意到";G.rep=clamp(G.rep-3,0,100);G.bdim.soc=clamp(G.bdim.soc-4,0,100);return "還是被發現了";}}];}};

/* ---------- 羅伯伯的故事：記住第一幕是哪個模型、第二幕換成了哪個 ---------- */
function aiSagaKeep(L){var S=G.saga&&G.saga.l.aico,m;if(!S)return;m=aiModel(L.use)||aiBest(L)||0;var x=m?[m.nm,m.v]:0;if(S.m1===undefined&&(S.ask||S.st>0)){var f=S.st>0&&L.models[0];S.m1=f?[f.nm,f.v]:x;}if(S.m2===undefined&&(S.st>1||S.st===1&&S.ask))S.m2=x;}

/* ---------- 舊存檔 ----------
   以前的模型只有能力和專長：能力照舊，其他指標用能力推算，客戶用起來吃的算力也跟以前一樣。 */
function aiMkAt(day){return 40+Math.floor(Math.max(0,day||0)/28)*.5;}
function aiFixM(m,L){
  if(!m||typeof m!=="object"||!isFinite(m.cap)||m.cap===null||!(m.id>0))return null;m.cap=+m.cap;if(!ASIZE[m.k])m.k="s";if(!ASP[m.sp])m.sp="lang";
  if(m.nm===undefined||!(m.v>0)){var x=/^(.*)-(\d+)$/.exec(String(m.n||""));m.nm=aiNm(x?x[1]:m.n)||AINM[0];m.v=x?+x[2]:aiVer(L,m.nm)+1;}
  m.nm=aiNm(m.nm)||AINM[0];m.v=Math.floor(m.v);m.n=aiFull(m.nm,m.v);
  if(!ASP[m.sp2])m.sp2="";if(!AICTX[m.ctx])m.ctx=1;if(!AIQZ[m.qz])m.qz=1;if(!AIAMT[m.amt])m.amt=1;if(!(m.dq>0&&m.dq<=100))m.dq=65;if(!(m.inf>0&&m.inf<9))m.inf=1;m.day=+m.day||0;m.on=+m.on||0;
  var d=m.cap-aiMkAt(m.day),z={acc:Math.round(clamp(70+d*.8,35,99.5)*10)/10,hal:Math.round(clamp(9-d*.1,.5,45)*10)/10,lat:AISZ[m.k].lat,saf:50};
  if(!m.mt||typeof m.mt!=="object")m.mt=z;Object.keys(z).forEach(function(k){if(!(m.mt[k]>0))m.mt[k]=z[k];});
  if(!m.mix||typeof m.mix!=="object")m.mix={};var R=m.rp;if(!R||!isFinite(R.e)||!Array.isArray(R.why)||!R.why.every(function(w){return Array.isArray(w)&&AIWHY[w[0]]&&isFinite(w[1]);}))delete m.rp;else if(!R.pv||!isFinite(R.pv.cap))R.pv=null;
  aiVerSet(L,m.nm,m.v);return m;
}
function aiFixL(L){
  L.vn=Array.isArray(L.vn)?L.vn.filter(function(q){return Array.isArray(q)&&aiNm(q[0])===q[0]&&q[0]&&q[1]>=0;}):[];if(!L.am||typeof L.am!=="object"||Array.isArray(L.am))L.am={};Object.keys(L.am).forEach(function(k){L.am[k]=String(L.am[k]).replace(/[<>&"']/g,"");});L.nm=aiNm(L.nm);if(!(L.rk>=0))L.rk=0;
  L.models=(Array.isArray(L.models)?L.models:[]).map(function(m){return aiFixM(m,L);}).filter(Boolean);if(!L.nm&&L.models.length)L.nm=L.models[L.models.length-1].nm;
  var T=L.train;if(!T)return;if(!ASIZE[T.k]||!(T.n>0)||!(T.d>=0)||!(T.id>0)){L.train=null;return;}
  if(!ASP[T.sp])T.sp="lang";
  if(!T.mix){if(T.data==="gray")T.risk=1;T.mix=T.data==="buy"||T.data==="own"?{}:{pub:100};if(T.data==="buy"||T.data==="own")T.mix[T.data]=100;delete T.data;}      // 改版前就開始的訓練：照原本的資料練完
  if(typeof T.mix!=="object"||!Object.keys(T.mix).length||Object.keys(T.mix).some(function(k){return !ADATA[k]||!(T.mix[k]>0);}))T.mix={pub:100};
  T.nm=aiNm(T.nm)||L.nm||AINM[0];if(!(T.v>aiVer(L,T.nm)))T.v=aiVer(L,T.nm)+1;if(!(T.dq>0&&T.dq<=100))T.dq=aiDq(T.mix);T.sp2=ASP[T.sp2]?T.sp2:"";if(!AICTX[T.ctx])T.ctx=1;if(!AIQZ[T.qz])T.qz=1;if(!AIAMT[T.amt])T.amt=1;
  if(!Array.isArray(T.adj))T.adj=T.bad?[["over",-T.bad]]:[];T.adj=T.adj.filter(function(x){return Array.isArray(x)&&AIWHY[x[0]]&&isFinite(x[1]);});delete T.bad;T.ev=Array.isArray(T.ev)?T.ev.filter(function(x){return Array.isArray(x)&&AIEV[x[1]];}):[];["hal","saf","slow","pw","chk"].forEach(function(k){if(!isFinite(T[k])||T[k]===null)T[k]=0;});
}
