"use strict";
/* ================= AI 公司：定價、會員、部署（階段 3，規則） =================
   每一條 AI 事業線都用這一套。資料在 data-ai5.js，畫面在 ui-ai4.js；算力、其他收入、估值、教學在 sys-ai5.js。
   L 的新欄位：
     pp API 價錢是同級均價的幾 %、fq 免費額度第幾種、rl 速率限制第幾種、bt 閒置算力賣批次處理、pri 算力不夠時先給誰
     mb 會員 {on 開放中, free／paid／pro 人數, pr／pp 月費, q 免費額度, nw／ls 這個月新增和退訂}、mh 每個月固定收入的歷史（最多 12 個月）、roll 正在部署的新版本
   客戶的新欄位：pl 套餐、s 滿意度四項 [品質,價格,穩定,服務]、gx 改版前就有的客戶（用量不設上限）、low 連續幾個月不滿意、pm 換版本之前用的模型、r2 換成自家模型時月費變兩倍。 */
lineMore("aico",function(L){
  L.pp=100;L.fq=0;L.rl=1;L.bt=0;L.pri=0;L.mb={on:1,free:0,paid:0,pro:0,pr:AIMB.paid.pr,pp:AIMB.pro.pr,q:1,nw:0,ls:0};L.mh=[];L.roll=null;
},function(L){
  L.pp=numOr(L.pp,100,AIPR.min,AIPR.max);L.fq=AIFREE[L.fq]?L.fq:0;L.rl=AIRATE[L.rl]?L.rl:1;L.bt=L.bt?1:0;L.pri=numOr(L.pri,0,0,2);
  var M=L.mb;if(!isObj(M))M=L.mb={on:1};M.on=M.on?1:0;["free","paid","pro","nw","ls"].forEach(function(k){M[k]=numOr(M[k],0,0,1e9);});M.pr=numOr(M.pr,AIMB.paid.pr,AIMB.paid.min,AIMB.paid.max);M.pp=numOr(M.pp,AIMB.pro.pr,AIMB.pro.min,AIMB.pro.max);if(!AIMBQ[M.q])M.q=1;
  L.mh=(Array.isArray(L.mh)?L.mh:[]).filter(function(v){return typeof v==="number"&&isFinite(v);}).slice(-12);
  L.live.concat(L.wait).forEach(function(c){if(!AIPLAN[c.pl]){c.pl=0;c.gx=1;}c.low=numOr(c.low,0,0,9);if(c.s&&!(Array.isArray(c.s)&&c.s.length===4&&c.s.every(function(v){return isFinite(v)&&v!==null;})))delete c.s;});
  var R=L.roll;if(R&&(!isObj(R)||!L.models.some(function(m){return m.id===R.to;})||AIGRAY.indexOf(R.p)<0))L.roll=null;else if(R){R.d=numOr(R.d,0,0);R.at=numOr(R.at,3,0);R.bug=R.bug?1:0;R.seen=R.seen?1:0;}
});

/* ================= 定價 ================= */
/* 客戶覺得合理的價錢是均價的幾倍：模型比市場強，就能賣貴一點 */
function aiFair(L){return clamp(1+(aiMainCap(L)-aiMarket())*.01,.8,1.4);}
/* 價錢變了，用量跟著變。固定月費的客戶不會因為價錢少用 */
function aiDm(L,c){return c&&!c.fm?1:clamp(1-.6*(L.pp/100-1)/aiFair(L),.25,1.4);}
function aiSetPr(d){var L=bizL("aico");L.pp=clamp(L.pp+(+d),AIPR.min,AIPR.max);return "";}
function aiSetFq(i){if(!AIFREE[i])return "";bizL("aico").fq=+i;return "";}
function aiSetRl(i){if(!AIRATE[i])return "";bizL("aico").rl=+i;return "";}
function aiSetBt(){var L=bizL("aico");if(!L.bt&&!L.models.length)return "要先有自家模型";L.bt=L.bt?0:1;return "";}
function aiSetPri(i){bizL("aico").pri=clamp(+i||0,0,2);return "";}
/* 每千次使用真正的成本：電費，加上機櫃分三年攤提 */
function aiCostR(L){var m=aiModel(L.use),K=RACK.cost/RACK.u/36/128;return m?Math.round((aiCostK(m)+K*m.inf)*100)/100:0;}
/* 一種專長現在每千次收多少、賺幾成 */
function aiMargin(L,sp){var p=AIU[sp]*L.pp/100*(L.use?1:.5),c=aiCostR(L);return {p:p,c:c,m:p>0?(p-c)/p:0};}

/* ---------- 套餐 ---------- */
function aiPlanOf(L,u){return u>=15&&L.lv>=2?2:u>=5?1:0;}
function aiPlanUp(v){var L=bizL("aico"),c=L.live[+v];if(!c)return "找不到這位客戶";if(c.pl>=2)return "已經是最高的套餐了";if(c.sat<65)return "滿意度要 65 以上，客戶才願意升級";if(c.pl===1&&L.lv<2)return "事業 2 級才有企業套餐";c.pl=(c.pl||0)+1;delete c.gx;c.sat=clamp(c.sat-3,0,100);return "";}

/* ---------- 算力先給誰 ---------- */
function aiKF(){return (aiR("micro")?.92:1)*(aiR("edge")?.92:1)*(1-.08*cov("infe"));}
function aiNeedC(L,c){if(!c.m)return 0;var m=aiModel(c.m);return c.u*(c.g||1)*(m?m.inf:1)*aiDm(L,c)*AIPLAN[c.pl||0].u*aiKF();}
/* {p 優先的客戶, c 一般客戶, m 會員和其他}：各拿到需要的幾成 */
function aiShare(L){
  return memo("aishare",function(){
    var h=aiUnits(L)*L.split[0]/100,n={p:0,c:0,m:aiMoreU(L)},o={};L.live.forEach(function(c){n[AIPLAN[c.pl||0].pri?"p":"c"]+=aiNeedC(L,c);});if(L.ent){var e=aiEntU(L);n.p+=e;n.m-=e;}
    var t=n.p+n.c+n.m;if(L.pri===1||h>=t){var r=t?Math.min(1,h/t):1;return {p:r,c:r,m:r};}
    (L.pri===2?["m","p","c"]:["p","c","m"]).forEach(function(k){o[k]=n[k]>0?clamp(h/n[k],0,1):1;h=Math.max(0,h-n[k]);});return o;
  });
}

/* ================= 滿意度：品質、價格、穩定、服務 ================= */
function aiSat4(L,c,mk,cv){
  var t=TPL[c.t]||{cap:-20},m=aiModel(c.m),gap=aiCap(m,t)-(mk+t.cap),P=AIPLAN[c.pl||0],S=aiShare(L),r=c.m?S[P.pri?"p":"c"]:1,peak=c.m?(AIRATE[L.rl].pk-1.3)*18*(r<1?2:1):0;
  return [clamp(80+(gap<0?gap*3.5:Math.min(18,gap*1.2))-aiSlow(m,t)*2.5-(m?(m.mt.hal-9)*1.2:0),0,100),
    clamp(82-(L.pp/100/aiFair(L)-1)*95+L.fq*3-(c.pl||0)*2,0,100),
    clamp((c.m?92:84)-(1-r)*230-peak-(L.brk&&L.brk[1]>G.day?6:0),0,100),
    clamp(90-(1-cv)*85+cov("sup")*8+(P.pri?AIRATE[L.rl].big:0),0,100)].map(Math.round);
}
/* 總分是四項加起來，但是「穩定」太低的時候，別項再好也沒用：低於 50 就把總分壓下來（數字在 data-ai5.js 的 AISLOW） */
function aiSatSum(S){var v=sum(AISAT.map(function(x,i){return S[i]*x[2];}));return S[2]<AISLOW.at?Math.min(v,AISLOW.base+S[2]*AISLOW.k):v;}
function aiStarve(c){return !!(c.m&&c.s&&c.s[2]<AISLOW.bad);}                                  // 因為算力不夠，慢到受不了
/* 還差幾單位算力，要多租幾次雲端才補得滿 */
function aiShort(L){var U=aiUnits(L)*L.split[0]/100,n=aiNeed(L),st=Math.round(10*Math.max(1,bizScale())),d=Math.max(0,n-U),k=d?Math.ceil(d/(st*Math.max(.1,L.split[0]/100))):0;return {d:d,k:k,u:k*st,c:k*st*CLOUD_FEE};}
/* 最讓客戶不開心的是哪一項 */
function aiWorst(c){if(!c.s)return "";var i=0;c.s.forEach(function(v,j){if(v<c.s[i])i=j;});return ["模型不夠好","覺得太貴","回應太慢","找不到人幫忙"][i];}

/* ================= 試用 → 每月付費 ================= */
/* 交件品質、測試天數、會議室、模型能力，決定客戶願不願意留下來。第一位客戶一定會留 */
function aiStayP(L,r,T){
  if(!L.live.length&&!L.wait.length)return 1;var t=TPL[r.t]||{cap:-20};
  return Math.round(clamp(.6+(r.g||0)*.012+(T.d-5)*.012+Math.min(.12,roomLvSum("demor")*.08)+(aiCap(aiModel(r.m),t)-(aiMarket()+t.cap))*.008+L.fq*.02-(L.pp/100/aiFair(L)-1)*.35,.25,.97)*100)/100;
}
function aiStay(L,w){
  if(w.p===undefined||own(function(){return chance(w.p);}))return true;
  HOOK.log("「"+w.c+"」試用完"+w.n+"，決定先不要每個月付費","bad");return false;
}
function aiKeyOf(c){var s=0,t=String(c.c)+c.n;for(var i=0;i<t.length;i++)s=(s*31+t.charCodeAt(i))%1679616;return "ai-"+("000"+s.toString(36)).slice(-4)+"-••••";}

/* ================= 會員 ================= */
function aiMbUnit(L){var M=L.mb,m=aiModel(L.use);return M.on&&m?(M.free*AIMB.free.u*AIMBQ[M.q].u+M.paid*AIMB.paid.u+M.pro*AIMB.pro.u)/1000*m.inf:0;}
function aiMbRev(L){var M=L.mb;return M.on?Math.round((M.paid*M.pr+M.pro*M.pp)*(L.use?1:.5)):0;}
function aiMbN(L){return Math.round(L.mb.paid)+Math.round(L.mb.pro);}
function aiArpu(L){var n=L.mb.paid+L.mb.pro;return n?aiMbRev(L)/n:0;}
function aiMbFair(L,k){return AIMB[k].pr*aiFair(L);}
/* 現在的條件下，最後大約會停在多少人 */
function aiMbGoal(L){
  var M=L.mb,Q=AIMBQ[M.q],s=L.use?aiShare(L).m:1,gap=aiMainCap(L)-aiMarket(),a=clamp(.7+gap*.03+G.rep/140+G.brand/120,.15,3)*(.35+.65*s)*(1+cov("mkt")*.4)*(1+Math.min(.2,roomLvSum("demor")*.08))*(L.ads?.92:1),
    f=function(p,k){return clamp(1.7-.7*p/aiMbFair(L,k),.08,1.45);},free=150*Math.pow(bizScale(),2.2)*a*Q.get,paid=free*.045*Q.conv*f(M.pr,"paid")*(L.ads?.8:1);
  return {free:free,paid:paid,pro:L.lv>=AIMB.pro.lv?paid*.08*f(M.pp,"pro"):0};
}
/* 一個月有多少付費會員會離開 */
function aiMbLeave(L){return clamp(.05+Math.max(0,M1(L))*.08+(L.use?(1-aiShare(L).m)*.25:0),.02,.4);function M1(L){return L.mb.pr/aiMbFair(L,"paid")-1;}}
function aiMbDay(L){
  var M=L.mb;if(!M.on)return;var T=aiMbGoal(L),lv=aiMbLeave(L)/MONTH_DAYS;M.free=Math.max(0,M.free+(T.free-M.free)*.03);
  ["paid","pro"].forEach(function(k){var out=M[k]*lv,add=Math.max(0,(T[k]-M[k])*.035+out);if(T[k]<M[k])out+=(M[k]-T[k])*.03;M[k]=Math.max(0,M[k]+add-out);M.nw+=add;M.ls+=out;});
}
function aiMbSet(v){var a=String(v).split(":"),M=bizL("aico").mb,k=a[0]==="pro"?"pro":"paid",f=k==="pro"?"pp":"pr",K=AIMB[k];M[f]=clamp(M[f]+(+a[1])*K.step,K.min,K.max);return "";}
function aiMbQ(i){if(!AIMBQ[i])return "";bizL("aico").mb.q=+i;return "";}
function aiMbOn(){var M=bizL("aico").mb;M.on=M.on?0:1;if(!M.on){M.free=M.paid=M.pro=0;}return "";}

/* ================= 部署新版本 =================
   roll：to 新模型、p 換了幾 % 的客戶、d 哪天換到這個比例、at 第幾天會看到問題、bug 有沒有藏著問題、seen 已經發現了 */
function aiRollList(L,m){return L.live.filter(function(c){var t=TPL[c.t]||{};return c.m!==m.id&&c.pm===undefined&&aiCap(m,t)>=aiCap(aiModel(c.m),t)-2;});}
function aiRollBlock(L,m){return !m?"沒有這個模型":L.roll?"上一個版本還在部署":m.off?"這個模型已經下線了":!aiRollList(L,m).length?"沒有客戶適合換過去":"";}
/* 新版本藏著問題的機會 */
function aiBugP(m){return clamp(.08+(m.mt.hal-5)*.014+(60-m.mt.saf)*.003,.04,.5)*(roomLvSum("evalab")>0?.5:1);}
function aiRollGo(id){
  var L=bizL("aico"),m=aiModel(+id),e=aiRollBlock(L,m);if(e)return e;
  L.roll={to:m.id,n:aiRollList(L,m).length,k:0,p:AIGRAY[0],d:G.day,at:G.day+own(function(){return irand(2,8);}),bug:own(function(){return chance(aiBugP(m));})?1:0,seen:0};aiRollMove(L);
  HOOK.log("「"+m.n+"」先給一成的客戶試用","");return "";
}
/* 把該換的客戶換過去。租來的模型換成自家的，月費就能全拿 */
function aiRollMove(L){
  var R=L.roll,m=aiModel(R.to),want=Math.max(1,Math.ceil(R.n*R.p/100)),l=aiRollList(L,m);
  while(R.k<want&&l.length){var c=l.shift();c.pm=c.m||0;if(!c.m){c.fee=Math.round(c.fee*2);c.r2=1;}c.m=m.id;R.k++;}
}
function aiRollBack(L,why){
  L.live.forEach(function(c){if(c.pm===undefined)return;var ok=!c.pm||aiModel(c.pm);if(ok){if(c.r2)c.fee=Math.round(c.fee/2);c.m=c.pm;}delete c.pm;delete c.r2;});
  var m=L.roll&&aiModel(L.roll.to);L.roll=null;if(why&&m)HOOK.log("「"+m.n+"」退回舊版，客戶都換回原本的模型","");return "";
}
function aiRollEnd(L){
  var m=aiModel(L.roll.to);L.live.forEach(function(c){if(c.pm===undefined)return;c.sat=clamp(c.sat+2,0,100);c.dv=G.day;delete c.pm;delete c.r2;});L.roll=null;
  HOOK.log("「"+m.n+"」全部部署完成","good");HOOK.sfx("good");
}
function aiRollNext(){var L=bizL("aico"),R=L.roll,i;if(!R)return "沒有正在部署的版本";if(R.seen)return "先處理發現的問題";i=AIGRAY.indexOf(R.p);if(i>=AIGRAY.length-1)return "已經全部換好了，再觀察幾天";R.p=AIGRAY[i+1];R.d=G.day;aiRollMove(L);return "";}
/* 每天看一次：觀察期過了、沒有問題，就自動換下一批 */
function aiRollDay(L){
  var R=L.roll;if(!R)return;if(!aiModel(R.to)){aiRollBack(L);return;}
  if(R.bug&&!R.seen&&G.day>=R.at){R.seen=1;L.live.forEach(function(c){if(c.pm!==undefined)c.sat=clamp(c.sat-6,0,100);});bizAsk("aico","aroll",R.to,3,true);return;}
  if(R.seen||G.day-R.d<AIOBS)return;if(R.p>=100)aiRollEnd(L);else aiRollNext();
}
/* 看得到的錯誤率：平常照模型的幻覺率，有問題的版本會高很多 */
function aiErrRate(L,m){var R=L.roll;return Math.round((m.mt.hal*.12+(R&&R.to===m.id&&R.bug&&G.day>=R.at?4.5:0))*10)/10;}
ASK.aroll={safe:0,rush:2,title:function(a){var m=aiModel(a.ref);return "「"+(m?m.n:"新版本")+"」出現奇怪的回答";},
  text:function(a){var L=bizL("aico"),R=L.roll,m=aiModel(a.ref),n=L.live.filter(function(c){return c.pm!==undefined;}).length;return "換到「"+(m?m.n:"新版本")+"」的 "+n+" 位客戶，有人說它一直用同一句話回答所有問題。"+(R&&R.p<100?"還好只換了 "+R.p+"%，其他客戶還在用舊的。":"現在全部的客戶都在用它。");},
  ch:function(a){var L=bizL("aico"),R=L.roll,m=aiModel(a.ref),on=!!R&&R.to===a.ref,c=Math.max(300,Math.round(bizUnit()*.8/100)*100);if(!on||!m)return [{t:"知道了",fn:function(){return "";}}];return [
    {t:"馬上退回舊版",sub:"客戶都換回原本的模型",fn:function(){return aiRollBack(L,1)||"退回去了，大家鬆了一口氣";}},
    {t:"邊跑邊修",sub:"花 "+fmtMoney(c)+"，重新觀察 "+AIOBS+" 天",fn:function(){bizPay("aico",c,"修正新版本");R.bug=0;R.seen=0;R.d=G.day;return "工程師找到那句話藏在哪裡了";}},
    {t:"先不管，繼續換",sub:"換過去的客戶滿意度 −8，出狀況的機率變高",fn:function(){R.bug=0;R.seen=0;L.live.forEach(function(x){if(x.pm!==undefined){x.sat=clamp(x.sat-8,0,100);x.e=Math.round(x.e*1.5*1000)/1000;}});return "希望下一句話會不一樣";}}];}};

/* ---------- 下線 ---------- */
function aiState(L,m){return L.roll&&L.roll.to===m.id?"先給 "+L.roll.p+"% 試用":m.off?"已下線":aiBusyM(L,m.id)?"已部署":"還沒部署";}
/* force：還有客戶在用，也直接關掉 */
function aiOff(id,force){
  var L=bizL("aico"),m=aiModel(+id),n;if(!m)return "沒有這個模型";if(m.off){m.off=0;return "";}if(L.use===m.id)return "主力模型不能下線，先改用別的";if(L.roll&&L.roll.to===m.id)return "正在部署，先退回舊版";
  if(L.lc&&L.lc.some(function(x){return x.m===m.id;}))return "已經授權給別人用，合約結束才能下線";if(G.projects.some(function(p){return p.biz==="aico"&&p.ai===m.id;}))return "還有案子在用它";
  n=L.live.concat(L.wait).filter(function(c){return c.m===m.id;});if(n.length&&!force)return "還有 "+n.length+" 位客戶在用，先部署別的模型給他們";
  var to=aiModel(L.use);L.live.forEach(function(c){if(c.pm===m.id){delete c.pm;delete c.r2;}});n.forEach(function(c){var f=c.v!==undefined?"v":"fee";c.m=to?to.id:0;if(!to)c[f]=Math.round(c[f]/2);if(c.sat!==undefined)c.sat=clamp(c.sat-15,0,100);});m.off=G.day;return "";
}
var _r4Use=useModel;useModel=function(id){var m=aiModel(+id);if(m)m.off=0;return _r4Use(id);};
var _r4Busy=aiBusyM;aiBusyM=function(L,id){return _r4Busy(L,id)||!!L.roll&&L.roll.to===id||L.live.some(function(c){return c.pm===id;})||!!L.lc&&L.lc.some(function(x){return x.m===id;});};
var _r4Best=aiBestFor;aiBestFor=function(L,t){return L.models.filter(function(m){return !m.off;}).sort(function(a,b){return aiCap(b,t)-aiCap(a,t);})[0]||null;};

/* ================= 流失警告 =================
   月底滿意度低於 55：第一個月先說，第二個月還是不滿意才走。
   因為算力不夠要走的，最不滿意的先走；走了幾位以後算力夠分了，其他人就留下來再看一個月。 */
var AILOW=55;
function aiChurn(L){
  var w=[],go=0;L.live.slice().sort(function(a,b){return a.sat-b.sat;}).forEach(function(c){
    if(c.sat>=AILOW){c.low=0;return;}c.low=(c.low||0)+1;
    if(c.low>=2&&go&&aiStarve(c)&&aiShare(L)[AIPLAN[c.pl||0].pri?"p":"c"]>=.95){c.low=1;return;}
    if(c.low>=2){L.live.splice(L.live.indexOf(c),1);go++;memoClear();HOOK.log("「"+c.c+"」停用了"+c.n+"："+(aiWorst(c)||"連續兩個月不滿意"),"bad");}else w.push(c);
  });
  if(!w.length)return;w.sort(function(a,b){return b.fee-a.fee;});HOOK.log("有 "+w.length+" 位客戶不太滿意，下個月沒有改善就會離開"+(w.some(aiStarve)?"（算力不夠，回應太慢）":""),"bad");bizAsk("aico","achurn",{c:w[0].c,n:w[0].n},6);
}
function aiCliOf(r){return bizL("aico").live.filter(function(x){return x.c===r.c&&x.n===r.n;})[0]||null;}
ASK.achurn={safe:2,rush:0,title:function(a){return "「"+a.ref.c+"」想停用了";},text:function(a){var c=aiCliOf(a.ref);return c?"「"+a.ref.c+"」說"+(aiWorst(c)||"用起來不太順")+"，滿意度只剩 "+Math.round(c.sat)+" 分。下個月還是這樣，他們就不續約了。"+(aiStarve(c)?"現在還差大約 "+Math.ceil(aiShort(bizL("aico")).d)+" 單位算力。只打折或派人去，過一陣子還是會不滿意。":"")+"每個月大約是 "+fmtMoney(aiFee(c))+"。":"這位客戶已經離開了。";},
  ch:function(a){
    var L=bizL("aico"),c=aiCliOf(a.ref),l,b,f,x;if(!c)return [{t:"知道了",fn:function(){return "";}}];b=aiBestFor(L,TPL[c.t]||{});f=Math.max(200,Math.round(bizUnit()*.4/100)*100);
    l=[{t:"給他打九折",sub:"月費 −10%，滿意度 +12",fn:function(){c.fee=Math.round(c.fee*.9);c.sat=clamp(c.sat+12,0,100);return "他說，那再用一個月看看";}},
      {t:"先不處理",sub:"把真正的問題解決比較重要",fn:function(){return "";}},
      {t:"派專人過去幫忙",sub:"花 "+fmtMoney(f)+"，滿意度 +15",fn:function(){bizPay("aico",f,"客戶服務");c.sat=clamp(c.sat+15,0,100);return "工程師坐在他們公司一整天，修好了三件事";}}];
    if(b&&b.id!==c.m&&aiCap(b,TPL[c.t]||{})>aiCap(aiModel(c.m),TPL[c.t]||{}))l.push({t:"換成「"+b.n+"」",sub:"比現在用的模型強，滿意度 +8",fn:function(){if(!c.m)c.fee=Math.round(c.fee*2);c.m=b.id;delete c.pm;delete c.r2;c.sat=clamp(c.sat+8,0,100);return "換好了，他說好像變聰明了";}});
    x=aiShort(L);if(aiStarve(c)&&x.k)l.push({t:"租雲端把算力補滿",sub:"加 "+x.u+" 單位，每月 "+fmtMoney(x.c)+"，最短 28 天",fn:function(){for(var i=0;i<x.k;i++)setCloud(1);return "回應變快了，他們的滿意度會慢慢回來";}});return l;
  }};

/* ================= 每天、每月 ================= */
lineWrap("aico","day",function(L){aiMbDay(L);aiRollDay(L);});
lineWrap("aico","month",function(L){
  var v=aiMbRev(L);if(v)bizInc("aico",v,false,"會員訂閱");L.mbl={nw:Math.round(L.mb.nw),ls:Math.round(L.mb.ls)};L.mb.nw=L.mb.ls=0;
  if(L.bt){var q=aiBatchV(L);if(q>0)bizInc("aico",q,false,"批次處理");}
  L.mh.push(Math.round(aiMonthly(L)));if(L.mh.length>12)L.mh.shift();aiChurn(L);
});
/* 套餐有用量上限：用量長到頂就停住，升級才會再長 */
lineWrap("aico","quarter",function(L){L.live.forEach(function(c){var m=AIPLAN[c.pl||0].cap;if(!c.gx&&(c.g||1)>m)c.g=m;});});
/* 閒著的算力：分給服務、但是客戶用不到的 */
function aiIdle(L){return Math.max(0,aiUnits(L)*L.split[0]/100-aiNeed(L));}
function aiBatchU(L){return L.bt&&!L.train?Math.min(aiIdle(L),aiNeed(L)*.25):0;}
function aiBatchV(L){return Math.round(aiBatchU(L)*CLOUD_FEE*.7);}

/* ================= 收入分類 ================= */
/* 用上個月的帳（還沒有就用這個月的）。回傳 {l:[[名字,層,金額,固定嗎]], t 總收入, r 固定收入佔幾成, j 案款佔幾成} */
function aiInc(L){
  var a=L.acl&&Object.keys(L.acl).length?L.acl:L.ac||{},l=AIINC.map(function(x){return [x[0],x[1],Math.max(0,a[x[0]]||0),x[2]];}).filter(function(x){return x[2]>0;}),o=sum(Object.keys(a),function(k){return a[k]>0&&!AIINC.some(function(x){return x[0]===k;})?a[k]:0;}),t;
  if(o>0)l.push(["其他","其他",o,0]);l.sort(function(x,y){return y[2]-x[2];});t=sum(l,function(x){return x[2];});
  return {l:l,t:t,r:t?sum(l,function(x){return x[3]?x[2]:0;})/t:0,j:t?sum(l,function(x){return x[0]==="案子"?x[2]:0;})/t:0,pw:t?Math.max(0,-(a["電費與雲端"]||0))/t:0,last:a===L.acl};
}
/* 固定收入這半年每個月平均長多少 */
function aiGrow(L){var h=L.mh,n=Math.min(6,h.length-1);if(n<1||!(h[h.length-1-n]>0))return 0;return clamp(Math.pow(Math.max(1,h[h.length-1])/h[h.length-1-n],1/n)-1,-.3,.5);}
BZ.aico.payM=function(){return AIPAYM;};
