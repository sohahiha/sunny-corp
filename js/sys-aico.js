"use strict";
/* ================= AI 公司 =================
   三種資源：算力（機櫃＋雲端）、資料、模型。算力分給 服務客戶／訓練／研究。
   案子做完會變成上線客戶，每月付費，也一直佔著算力。市場水準每月 +0.5，自己的模型不會退步，但會被追過。 */
var AI_RES=["ai","ml","gen","agent","aisafe"].filter(function(k){return RESEARCH[k];});
function aiMarket(){var L=bizL("aico");return 40+((G.year-1)*12+G.month-1)*.5+(L?L.mk:0);}
function aiModel(id){var L=bizL("aico");return L&&L.models.filter(function(m){return m.id===id;})[0]||null;}
/* 這個模型做這種案子的能力：專長對 +10，第二專長 +3，不對 −10。文件和知識庫的案子，上下文長的模型比較會做 */
function aiCap(m,t){if(!m)return aiMarket()-5;return m.cap+(t&&t.sp?(m.sp===t.sp?10+(t.sp==="lang"&&aiR("nlp")||t.sp==="vis"&&aiR("vision")?3:0):m.sp2===t.sp?AISP2:-10):0)+(t&&AILONG.indexOf(t.id)>=0?AICTX[m.ctx].long:0);}
function rackCap(){return Math.floor(2+sum(Object.keys(AISLOT),function(t){return roomLvSum(t)*AISLOT[t];}));}
function aiUnits(L){return (aiOwnU(L)*(L.heat>0?.7:1)+L.cloud+(L.tmp&&L.tmp[1]>G.day?L.tmp[0]:0))*(L.give>G.day?.9:1)*(aiR("cloud")?1.05:1);}
function aiNeed(L){return sum(L.live,function(c){var m=c.m&&aiModel(c.m);return c.m?c.u*(c.g||1)*(m?m.inf:1)*aiDm(L,c)*AIPLAN[c.pl||0].u:0;})*(aiR("micro")?.92:1)*(aiR("edge")?.92:1)*(1-.08*cov("infe"))+aiMoreU(L);}
function aiServe(L){var n=aiNeed(L);return n?Math.min(1.2,aiUnits(L)*L.split[0]/100/n):1.2;}
/* 收費：fm 0 固定、1 照用量、2 保底加用量；g 用量長大多少、um 這個月用了平常的幾倍 */
function aiFeeM(c){var x=(c.um||1)*(1+((c.g||1)-1)*.8);return c.fm===1?x:c.fm===2?.8+Math.max(0,x-.8)*.75:1;}
function aiFee(c){
  var L=bizL("aico"),x=L?L.pp/100:1,v=c.fee*aiFeeM(c)*x*(c.fm&&L?aiDm(L,c):1);if(L&&c.fm===1)v-=Math.min(aiUseQ(c),AIFREE[L.fq].q)*aiUnitP(c);
  return Math.round((v+c.fee*x*AIPLAN[c.pl||0].fee)*(c.sat>=60?1:c.sat/60));
}
function aiFm(v){var L=bizL("aico");if(!AFEE[v])return "";if(AFEE[v].lv&&L.lv<AFEE[v].lv)return "事業 "+AFEE[v].lv+" 級才談得到";L.live.forEach(function(c){if(!c.b)c.b=aiB0(c);c.fm=+v;});L.fm=+v;return "";}
/* 用量用「千次」算。單價看專長（data-ai2.js 的 AIU），用租來的模型只拿得到一半；平常的用量＝月費÷單價，所以三種收費平均起來差不多 */
function aiUnit0(c){return AIU[(TPL[c.t]||{}).sp||"lang"]*(c.m?1:.5);}
function aiUnitP(c){var L=bizL("aico");return Math.round(aiUnit0(c)*(L?L.pp:100))/100;}
function aiUseQ(c){var L=bizL("aico");return c.fee/aiUnit0(c)*(1+((c.g||1)-1)*.8)*(c.um||1)*(L?aiDm(L,c):1);}
/* c.b 這個月記到哪裡：[固定幾天, 照用量幾千次, 保底幾天, 保底期間幾千次, 全部幾千次]。中途換收費方式，前面的日子照舊的算 */
function aiB0(c){var n=clamp(Math.min(G.dom-1,G.day-c.d),0,MONTH_DAYS)||0,q=aiUseQ(c)*n/MONTH_DAYS;return c.fm===1?[0,q,0,0,q]:c.fm===2?[0,0,n,q,q]:[n,0,0,0,q];}
function aiMeter(L){
  if(!L.live.length)return;own(function(){L.live.forEach(function(c){
    if(!c.b)c.b=aiB0(c);if(c.fm!==L.fm)c.fm=L.fm;var b=c.b,q=aiUseQ(c)/MONTH_DAYS*(G.dow<5?1.12:.7)*rand(.85,1.15),r=function(i,v){b[i]=Math.round((b[i]+v)*1000)/1000;};
    if(c.fm===1)r(1,q);else if(c.fm===2){b[2]++;r(3,q);}else b[0]++;r(4,q);});});
}
/* 一位客戶這個月的帳：f 固定月費、p0 套餐平台費、u 照用量、fr 免費額度、s 保底、o 超過保底的、k 滿意度太低少收的、a 合計 */
function aiBillOf(c){
  if(!c.b)return {f:aiFee(c),p0:0,u:0,fr:0,s:0,o:0,k:0,q:0,a:aiFee(c)};
  var L=bizL("aico"),z=L?L.pp/100:1,fq=L?AIFREE[L.fq].q:0,b=c.b,p=aiUnitP(c),f=c.fee*z*b[0]/MONTH_DAYS,u=b[1]*p,s=.8*c.fee*z*b[2]/MONTH_DAYS,o=Math.max(0,b[3]-s/p-(b[2]?fq:0))*p*.75,
    n=clamp(L?Math.min(MONTH_DAYS,G.dom-1||MONTH_DAYS,numOr(G.day-c.d,MONTH_DAYS)):MONTH_DAYS,1,MONTH_DAYS),x={f:Math.round(f),p0:Math.round(c.fee*z*AIPLAN[c.pl||0].fee*n/MONTH_DAYS),u:Math.round(u),fr:Math.round(Math.min(b[1],fq)*p),s:Math.round(s),o:Math.round(o),q:b[4],nf:b[0]&&b[0]<MONTH_DAYS?b[0]:0,ns:b[2]&&b[2]<MONTH_DAYS?b[2]:0};
  x.k=c.sat>=60?0:Math.round((x.f+x.p0+x.u-x.fr+x.s+x.o)*(1-c.sat/60));x.a=x.f+x.p0+x.u-x.fr+x.s+x.o-x.k;return x;
}
/* 月結：逐位客戶列出來，加總就是真的入帳的錢。存檔只留金額最高的 40 位，其他的合成一行 */
function aiMonthBill(L){
  var l=L.live.map(function(c){var x=aiBillOf(c);x.c=c.c;x.n=c.n;x.p=aiUnitP(c);x.q=Math.round(x.q*10)/10;return x;}),t=sum(l,function(x){return x.a;}),B={y:G.year,m:G.month,n:l.length,t:t,add:[],got:0},v=t;
  if(L.spec==="open"&&v){var d=-Math.round(v*.2);B.add.push(["專精「開放派」，月費 −20%",d]);v+=d;}
  if(aiR("pricing")&&v){var e=Math.round(v*.04);B.add.push(["研究「"+AIRES.pricing.n+"」，月費 +4%",e]);v+=e;}
  if(v)B.got=bizInc("aico",v,false,"API 用量");if(B.got!==v)B.add.push(["景氣、時代、負責人的影響",B.got-v]);
  l.sort(function(a,b){return b.a-a.a;});B.l=l.slice(0,40);if(l.length>40)B.rest=[l.length-40,sum(l.slice(40),function(x){return x.a;})];L.bill=B;
  L.live.forEach(function(c){c.b=[0,0,0,0,0];});own(function(){L.live.forEach(function(c){c.um=clamp(1.02*Math.exp(gauss()*.3),.6,1.8);});});
}
BZ.aico={
  init:function(L){L.racks=0;L.cloud=0;L.cloudD=0;L.split=[60,30,10];L.models=[];L.train=null;L.live=[];L.wait=[];L.use=0;L.mk=0;L.heat=0;L.odd=0;L.api=0;L.law=0;L.auto=0;L.fm=0;L.give=0;L.bill=null;L.fins=[];L.hs="lang";L.okm=0;L.nm="";L.vn=[];L.am={};L.rk=0;},
  fix:function(L){L.live=L.live.filter(function(c){return c&&isFinite(c.fee);});L.live.forEach(function(c){if(!AFEE[c.fm])c.fm=0;if(!(c.g>=1&&c.g<4))c.g=1;if(!(c.um>0&&c.um<4))c.um=1;if(c.b&&!(Array.isArray(c.b)&&c.b.length===5&&c.b.every(function(v){return v>=0&&isFinite(v);})))delete c.b;});if(!L.bill||!Array.isArray(L.bill.l)||!Array.isArray(L.bill.add))L.bill=null;if(!Array.isArray(L.fins))L.fins=[];if(!ASP[L.hs])L.hs="lang";if(!(L.okm>=0))L.okm=0;if(!AFEE[L.fm])L.fm=0;if(L.split.length!==3||L.split.some(function(v){return !(v>=0&&v<=100);}))L.split=[60,30,10];aiFixL(L);if(L.use&&!L.models.some(function(m){return m&&m.id===L.use;}))L.use=0;},
  goal:function(L){return L.live.length>=3;},
  duty:function(L){var n=sum(L.live,function(c){return .05+c.fee/1200;})+(L.train?9*Math.sqrt(bizScale()):0);return n?{mod:n}:{};},
  start:function(p,L){p.ai=L.use||0;p.al=p.pay;p.ac=aiCut(p.pay,p.ai);p.pay-=p.ac;if(TPL[p.tpl].more&&chance(TPL[p.tpl].more))p.aim=1;},
  pre:function(p,L){var t=TPL[p.tpl],d=aiCap(aiModel(p.ai),t)-(aiMarket()+t.cap);addQ(p,clamp(d*.5,-14,9)+aiQAdd(aiModel(p.ai),t)+(aiR("qa")?3:0));if(L.spec==="pro")p.pay=Math.round(p.pay*1.2);},
  fin:function(p,L,q,pay){
    var x=p.al===undefined?null:{n:p.name,c:p.client,l:p.al,r:p.ac||0,z:p.pay-(p.al-(p.ac||0)),q:pay-p.pay,v:pay,d:G.day};if(x){L.fins.unshift(x);if(L.fins.length>5)L.fins.pop();}
    if(q>=p.minQ-12)bizAsk("aico","atest",{c:p.client,n:p.name,v:Math.round(pay*AIFEE_SZ[p.size]/10)*10,u:AUNIT[p.size],m:p.ai||0,t:p.tpl,z:p.size,g:q-p.minQ,f:x&&[x.l,x.r,x.z,x.q,x.v]},4);},
  day:function(L,wk){
    if(L.heat>0)L.heat--;L.wait=L.wait.filter(function(w){if(w.d>G.day)return true;if(!aiStay(L,w))return false;L.live.push({c:w.c,n:w.n,fee:w.v,u:w.u,m:w.m,t:w.t,e:w.e,sat:aiR("ux")?76:72,d:G.day,fm:L.fm,g:1,um:1,pl:aiPlanOf(L,w.u),low:0,b:[0,0,0,0,0]});HOOK.log("「"+w.c+"」的"+w.n+"上線了，每月大約 "+fmtMoney(w.v)+"（"+AFEE[L.fm].name+"）","good");return false;});
    var rs=aiUnits(L)*L.split[2]/100;
    if(rs)G.research.rp+=rs/10*(L.spec==="open"?1.6:1);
    aiMeter(L);aiSagaKeep(L);aiTrainDay(L);
  },
  week:function(L){
    var mk=aiMarket(),cv=covOf("mod");
    L.live.slice().forEach(function(c){
      var S=aiSat4(L,c,mk,cv);c.s=S;c.sat=clamp(c.sat+(aiSatSum(S)-c.sat)*.2,0,100);
      if(chance(.0035)){L.live.splice(L.live.indexOf(c),1);var o=aiModel(c.m);HOOK.log("「"+c.c+"」用不到"+c.n+"了，合約到期沒有再續"+(o?"（用的是「"+o.n+"」）":""),"bad");}
    });
  },
  why:function(L){var r=aiServe(L);return r<1?"算力只夠 "+pct(r)+"，客戶會覺得變慢。":L.live.some(function(c){return c.g>1.4;})?"客戶越用越多，算力記得跟著加。":"";},
  month:function(L){
    hpMonth("aico","mle",65,.1);
    var old=aiModel(L.use);if(old&&old.lic&&G.day>=old.lic){old.lic=G.day+336;bizAsk("aico","alic",{id:old.id,c:Math.round(dataCost(old.k,{buy:old.mix.buy||100})*.3/100)*100},6);}
    aiMonthBill(L);if(L.live.length)L.okm++;
    var e=aiOwnFee(L)*(gevOn("energy")?1.5:1)*(roomLvSum("datacenter")?.8:1)*(aiR("green")?.85:1)*(aiR("energy")?.85:1)+L.cloud*CLOUD_FEE+(L.tmp?L.tmp[2]||0:0);L.tmp=null;if(e)bizPay("aico",e,"電費與雲端");
    if(L.api){var b=aiBest(L),m=b?b.cap-aiMarket()+10:0;if(m>0){L.dev=clamp((L.dev<0?1:L.dev)+(AICUT[L.cut].g-(L.dev<0?1:L.dev))*.2,0,1.3);bizInc("aico",aiApiV(L),false,"平台分潤");}else{L.api=0;HOOK.log((b?"「"+b.n+"」":"自家模型")+"被市場追過太多，沒有人要租了","bad");}}
    if(L.law&&chance(L.law)){L.law=0;bizPay("aico",bizUnit()*12,"訓練資料和解金");G.rep=clamp(G.rep-3,0,100);HOOK.log("訓練資料的原作者提告，付了和解金","bad");}
  },
  quarter:function(L){
    if(realRamp()>0)L.live.forEach(function(c){if(c.sat>=60&&c.g<2)c.g=Math.min(2,c.g*rand(1.02,1.1));});
    if(chance(.16)){L.mk+=3;newsPush("深井智慧發表了超強的新模型，沒有解釋怎麼做的。市場水準 +3");HOOK.log("對手發表超強新模型，市場水準 +3","bad");}
    var s=(done("aisafe")?.7:1)*(1-cov("sec")*.4)*(bizL("cyber")?.7:1)*(aiR("secu")?.85:1),bad=L.live.filter(function(c){return chance(c.e*s);})[0];if(bad)L.okm=0;if(bad)bizAsk("aico","aerr",{c:bad.c,n:bad.n,v:bad.fee,t:bad.t,m:bad.m},3);
  },
  fx:function(L,q){if(q.heat)L.heat=q.heat;if(q.cap)L.models.forEach(function(m){m.cap+=q.cap;});},
  busy:function(L){return L.train?"模型還在訓練":"";}
};
function aiBest(L){return L.models.slice().sort(function(a,b){return b.cap-a.cap;})[0]||null;}
ASK.atest={safe:3,rush:1,title:"交付之前，要測試多久？",text:function(a){var t=TPL[a.ref.t];return "「"+a.ref.c+"」的"+a.ref.n+"做好了，"+(aiModel(a.ref.m)?"用的是「"+aiModel(a.ref.m).n+"」。":"用的是租來的模型。")+aiFinText(a.ref.f)+"上線之後每月大約付 "+fmtMoney(aiFeeOf(a.ref.v,a.ref.m))+(a.ref.m?"，會佔用 "+a.ref.u+" 單位算力":"（原本 "+fmtMoney(a.ref.v)+"，用租來的模型只拿得到一半）")+"。"+(t&&t.care?"這個案子出錯很嚴重，建議測久一點。":"");},
  ch:function(a){return ATEST.map(function(T){return {t:T.name,sub:"留下來付月費的機會 "+pct(aiStayP(bizL("aico"),a.ref,T))+"・每季出狀況 "+aiPct(aiErrOf(T,TPL[a.ref.t]||{},aiModel(a.ref.m)))+(T.d&&aiR("ci")?"・自動部署，只要 "+aiTestD(T.d)+" 天":""),fn:function(){var L=bizL("aico"),r=a.ref,t=TPL[r.t]||{};L.wait.push({c:r.c,n:r.n,v:aiFeeOf(r.v,r.m),u:r.u,m:r.m,t:r.t,e:aiErrOf(T,t,aiModel(r.m)),d:G.day+aiTestD(T.d),p:aiStayP(L,r,T),pl:0,low:0});return T.d?"開始測試，"+aiTestD(T.d)+" 天後上線":"直接上線了";}};});}};
ASK.alic={title:"資料的授權到期了",text:function(a){var m=aiModel(a.ref.id);return "當初買來訓練「"+(m?m.n:"模型")+"」的資料，一年的授權用完了。對方的信寫得很客氣，帳單沒有。";},ch:function(a){var L=bizL("aico"),m=aiModel(a.ref.id);if(!m)return [{t:"好",fn:function(){return "";}}];return [{t:"再續一年",sub:"花 "+fmtMoney(a.ref.c),fn:function(){bizPay("aico",a.ref.c,"資料授權");return "簽好了";}},{t:"不續，把那些資料拿掉",sub:"這個模型的能力 −4",fn:function(){m.cap-=4;m.lic=0;return "它忘記了一些事，但看起來沒有很在意";}}];}};
ASK.aerr={safe:0,rush:1,title:function(a){return "「"+a.ref.c+"」的 AI 出了狀況";},text:function(a){var m=aiModel(a.ref.m),n=m?"「"+m.n+"」":"租來的模型";return ({ai_menu:n+"把「螞蟻上樹」翻成「樹上有一百隻螞蟻」，客人笑到拍照上傳。",ai_bot:"客人問營業時間，"+n+"回答：「我也想下班。」",ai_med:n+"把一張正常的片子標成紅色，還好醫生有再看一次。"})[a.ref.t]||n+"很有自信地給了一個完全錯誤的答案。";},
  ch:function(a){var L=bizL("aico"),v=Math.max(300,a.ref.v*3),c=L.live.filter(function(x){return x.c===a.ref.c&&x.n===a.ref.n;})[0];return [{t:"馬上修，公開說明",sub:"花 "+fmtMoney(v),fn:function(){bizPay("aico",v,"修正 AI 出錯");if(c){c.e*=.5;c.sat=clamp(c.sat+4,0,100);}return "客戶說：「你們至少有承認。」";}},{t:"悄悄修掉",sub:"三成機率被發現",fn:function(){if(chance(.3)){G.rep=clamp(G.rep-3,0,100);if(c)c.sat-=25;return "被客戶發現了，很生氣";}return "沒有人注意到";}},{t:"免費一個月賠罪",sub:"滿意度 +12",fn:function(){bizPay("aico",a.ref.v,"AI 出錯賠給客戶");if(c)c.sat=clamp(c.sat+12,0,100);trustAdd(a.ref.c,4);return "客戶接受了";}}];}};

/* ---------- 案款和月費：畫面、接案、交件都用同一條算式 ---------- */
function aiCut(pay,m){return m?0:pay-Math.round(pay*.8/10)*10;}                                   // 用租來的模型，兩成案款要付給模型公司
function aiFeeOf(v,m){return Math.max(20,Math.round(v*(m?1:.5)/10)*10);}
function aiQuote(pay,term,size){pay=Math.round(pay*(TERM_M[term]||1)/100)*100;var L=bizL("aico"),m=L&&L.use||0,c=aiCut(pay,m),n=pay-c;return {l:pay,c:c,n:n,lo:Math.round(n*.85/10)*10,hi:Math.round(n*1.25/10)*10,fee:aiFeeOf(Math.round(n*(AIFEE_SZ[size]||.08)/10)*10,m),m:m};}
function aiFinText(f){return f?"案款 "+fmtMoney(f[0])+(f[1]?" − 租模型抽成 "+fmtMoney(f[1]):"")+(f[2]?(f[2]>0?" ＋ 主管和專精加成 ":" − 負責人影響 ")+fmtMoney(Math.abs(f[2])):"")+(f[3]?(f[3]>0?" ＋ 品質好 ":" − 品質或逾期 ")+fmtMoney(Math.abs(f[3])):"")+" ＝ "+fmtMoney(f[4])+"。":"";}
function aiPct(v){return Math.round(v*1000)/10+"%";}
function aiTestD(d){return aiR("ci")?Math.round(d*.8):d;}
function aiMinC(D){return D.min&&aiR("privacy")?Math.min(2,D.min):D.min||0;}
function aiResAdd(){return AI_RES.filter(done).length*2+(aiR("reco")?1:0)+(aiR("sp_ai")?2:0);}
/* 研究的額外效果只給以 AI 為本業的公司（aiCo 在 sys-ai2.js） */
function aiR(k){return aiCo()&&!!done(k);}

/* ---------- 玩家可以做的事 ---------- */
/* i：0 入門、1 專業、2 旗艦（data-ai5.js 的 AIGPU） */
function buyRack(n,i){
  var L=bizL("aico"),K=AIGPU[i||0];n=n||1;if(!K)return "";if(L.lv<K.lv)return "事業 "+K.lv+" 級才買得到"+K.n+"機櫃";
  if(aiRackN(L)+n>rackCap())return "放不下了，蓋小型機房、模型訓練室或資料中心才能多放（最多 "+rackCap()+" 櫃）";
  if(G.money<aiGpuC(i||0)*n)return "資金不足";bizPay("aico",aiGpuC(i||0)*n,"買機櫃");L[K.k]+=n;return "";
}
function setCloud(d){var L=bizL("aico"),st=Math.round(10*Math.max(1,bizScale()));if(d>0){L.cloud+=st;L.cloudD=G.day+28;return "";}if(!L.cloud)return "";if(G.day<L.cloudD)return "雲端最短租 28 天，還有 "+(L.cloudD-G.day)+" 天";L.cloud=Math.max(0,L.cloud-st);return "";}
function setSplit(i,d){var L=bizL("aico"),s=L.split,v=clamp(s[i]+d,0,100),r=100-v,o=[0,1,2].filter(function(x){return x!==i;}),t=s[o[0]]+s[o[1]];s[i]=v;s[o[0]]=t?Math.round(r*s[o[0]]/t/5)*5:Math.round(r/2/5)*5;s[o[0]]=clamp(s[o[0]],0,r);s[o[1]]=r-s[o[0]];return "";}
/* 訓練、換主力模型在 sys-ai3.js */
function setApi(){var L=bizL("aico"),b=aiBest(L);if(L.api){L.api=0;return "";}if(L.lv<4)return "事業 4 級才能開放";if(!b||b.cap<aiMarket()-10)return "模型能力要接近市場水準";L.api=1;return "";}
/* 內部助手：1 全面導入、2 先上課、3 志願者 */
function aiHelp(k){var L=bizL("aico"),c=bizUnit()*3;if(L.auto)return "已經導入了";if(!L.models.length)return "要先有自家模型";if(k===2){if(G.money<c)return "資金不足";bizPay("aico",c,"內部助手上課");mor(-1);L.autoD=G.day+28;G.staff.forEach(function(s){s.skill=Math.min(99,s.skill+1);s.pot=Math.max(s.pot,s.skill);});}else{mor(k===1?-8:2);L.autoD=G.day;}L.auto=k;memoClear();return "";}
function aiBoost(){var L=G.biz&&G.biz.lines.aico;return !L||!L.auto||G.day<(L.autoD||0)?1:L.auto===3?1.03:1.06;}
var _aRate=staffRate;staffRate=function(s){var r=_aRate(s);return G.biz&&G.biz.lines.aico?r*aiBoost():r;};
