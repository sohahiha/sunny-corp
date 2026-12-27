"use strict";
/* ================= AI 公司：自己的框架（階段 1） =================
   只管「開局選 AI 公司」的公司（aiCo）。其他公司加開的 AI 事業線，只有收費和帳單跟著改（在 sys-aico.js）。
   一、軟體設計變成要另外加開的事業線，跟旅宿、餐飲、農場一樣。沒開就不接通用軟體案、不做軟體產品。
   二、案子池只出 AI 案；每一季有一種專長特別多人找（L.hs）。
   三、研究、年度目標、季度任務、升級條件、成就、結局、評分、顧問、海外、內部創業、併購、商戰，都換成看 AI 公司自己的東西。
   L 的新欄位（sys-aico.js 的 init）：bill 上個月的月費明細、fins 最近交件的算法、hs 這一季熱門的專長、okm 連續幾個月沒出狀況。客戶的 c.b 是這個月的用量。
   G.biz：aiv 這份存檔看過新框架了、swf 舊存檔送的軟體事業線（不占名額）。 */
function aiCo(){return typeof G!=="undefined"&&!!G&&G.co==="aico"&&!!G.biz&&!!bizL("aico");}
/* 沒有另外開軟體事業線：整間公司都用 AI 的內容 */
function aiOnly(){return aiCo()&&!G.biz.sw;}
function aiL(){return aiOnly()?bizL("aico"):null;}
var _a2Sw=swOn;swOn=function(){return aiCo()?!!G.biz.sw:_a2Sw();};
var _a2Mine=cfgMine;cfgMine=function(o){return aiOnly()&&o==="soft"?false:_a2Mine(o);};
var _a2New=startBiz;startBiz=function(o){_a2New(o);if(G.co==="aico")G.biz.aiv=1;};

/* ================= 舊存檔 =================
   做過產品的公司，軟體事業線直接送，產品照樣賺錢；沒做過的就只換內容。 */
var _a2Mig=migrate;migrate=function(o){
  var sf=o&&o.biz&&o.biz.swf,av=o&&o.biz&&o.biz.aiv;o=_a2Mig(o);var B=o.biz,L=B&&B.lines&&B.lines.aico;if(o.co!=="aico"||!L)return o;
  if(sf&&B.sw)B.swf=1;if(av){B.aiv=1;return o;}
  B.aiv=1;if((o.products||[]).length||(o.projects||[]).some(function(p){return p.kind==="product";})){B.sw=1;B.swf=1;return o;}
  aiGoalFix(o,L);return o;
};
/* 看軟體產品的目標，換成 AI 公司的 */
function aiGoalFix(o,L){
  (o.yearGoals||[]).forEach(function(g){if(g.k==="yscore"&&!g.done){g.k="aicl";g.n=L.live.length+3;g.t="付費客戶達到 "+g.n+" 位";}});
  (o.objectives||[]).forEach(function(q){if(q.done)return;if(q.k==="score"){q.k="aicl";q.n=L.live.length+2;q.t="付費客戶達到 "+q.n+" 位";}else if(q.k==="users"){q.k="aifee";q.n=Math.max(300,Math.round(aiMonthly(L)*1.3/50)*50);q.t="每月月費達到 "+fmtMoney(q.n);}});
}
/* 劇本開的 AI 公司（算力寒冬）不走 startBiz，開局後補上 */
var _a2NewG=newGame;newGame=function(o){var r=_a2NewG(o);if(aiCo()&&!G.biz.aiv){G.biz.aiv=1;aiGoalFix(G,bizL("aico"));}return r;};
/* 每個月固定會進來的錢（MRR）：客戶月費＋會員＋座位＋合約＋授權＋平台。只看客戶的是 aiCliFee */
function aiCliFee(L){return sum(L.live,function(c){return aiFee(c);});}
function aiMonthly(L){return aiCliFee(L)+aiMoreFee(L);}

/* ================= 案子池 ================= */
function aiTplOk(t){return !!t.biz&&(!t.ai2||t.biz==="aico");}
var _a2Tpl=tplOpen;tplOpen=function(t){return t.ai2&&!aiCo()||aiOnly()&&!aiTplOk(t)?false:_a2Tpl(t);};
/* 熱門的專長比較常來 */
var _a2W=tplW;tplW=function(t){return _a2W(t)*(aiCo()&&t.biz==="aico"&&t.sp===bizL("aico").hs?1.8:1);};
/* 這種大小現在沒有 AI 案可以接，就改來小一點的，不要讓案源白白不見 */
var _a2Add=addOffer;addOffer=function(size,id){
  if(aiOnly()&&!id)while(size>0&&!CONTRACT_TYPES.some(function(t){return t.sizes.indexOf(size)>=0&&tplOpen(t);}))size--;return _a2Add(size,id);
};
/* 每一季換一種熱門專長，順便換掉「哪種軟體正夯」的新聞 */
lineWrap("aico","quarter",function(L){if(!aiCo())return;own(function(){L.hs=pick(Object.keys(ASP).filter(function(k){return k!==L.hs;}));});if(aiOnly()){if(G.news[0]&&/^市場風向/.test(G.news[0].t))G.news.shift();newsPush(aiHotText(L));}});
function aiHotText(L){return "客戶需求："+AIWANT[L.hs]+"，「"+ASP[L.hs]+"」的案子變多了";}
var _a2Prod=startProduct;startProduct=function(o){return aiOnly()?null:_a2Prod(o);};
var _a2Room=roomBiz;roomBiz=function(t){return aiOnly()&&AIROOMS.indexOf(t)<0?false:_a2Room(t);};
var _a2Role=openRoles;openRoles=function(){var l=_a2Role();return aiOnly()?l.filter(function(r){return AIROLES.indexOf(r)>=0||staffOf(r).length>0;}):l;};

/* ================= 模型研發 ================= */
function aiResWith(k,f){var R=RESEARCH[k],n=R.need;R.need=AIRES[k].need;try{return f();}finally{R.need=n;}}
var _a2Res=canResearch;canResearch=function(k){return !aiOnly()?_a2Res(k):!AIRES[k]?"AI 公司用不到這項研究":aiResWith(k,function(){return _a2Res(k);}).replace(/「([^」]+)」/,function(m,s){return "「"+s.split("、").map(function(n){var q=AIRES_KEYS.filter(function(x){return RESEARCH[x].name===n;})[0];return q?AIRES[q].n:n;}).join("、")+"」";});};
function aiResN(){return AIRES_KEYS.filter(done).length;}
var _a2Pat=patentable;patentable=function(){var l=_a2Pat();return aiOnly()?l.filter(function(k){return !!AIRES[k];}):l;};

/* ================= 基準榜 ================= */
function aiBoard(L){
  var mk=aiMarket(),q=G.year*4+Math.floor((G.month-1)/3),l=AIBOARD.map(function(b,i){return {n:b[0],k:b[1],v:mk+b[2]+b[3]*Math.sin(q*1.7+i*2.3),sp:b[4]};}),m=aiBest(L);
  if(m)l.push({n:m.n,k:"我們",v:m.cap,sp:m.sp,me:1});return l.sort(function(a,b){return b.v-a.v;});
}
/* 我們排第幾，還沒有自家模型是 0 */
function aiRank(L){var l=aiBoard(L);for(var i=0;i<l.length;i++)if(l[i].me)return i+1;return 0;}
/* 主力模型：租來的算市場 −5 */
function aiMainCap(L){return aiCap(aiModel(L.use));}
function aiMainName(L){var m=aiModel(L.use);return m?m.n:"租來的模型";}
/* 算力用了幾成：客戶、訓練、研究實際用到的 */
function aiUsed(L){var U=aiUnits(L);if(!U)return 0;var sv=U*L.split[0]/100,n=Math.min(sv,aiNeed(L));return clamp((n+(L.train?U*L.split[1]/100+sv-n:0)+U*L.split[2]/100)/U,0,1);}

/* ================= 升級條件、目標 ================= */
Object.assign(QUEST,{
  aicl:{make:function(st){var L=bizL("aico"),n=Math.max(3+st*2,Math.ceil(L.live.length*1.25)+1);return {t:"付費客戶達到 "+n+" 位",n:n,cash:5000+st*9000};},get:function(){var L=bizL("aico");return L?L.live.length:0;}},
  aifee:{make:function(st){var n=Math.max(300*(st+1),Math.round(aiMonthly(bizL("aico"))*1.4/100)*100);return {t:"每月月費達到 "+fmtMoney(n),n:n,cash:4000+st*8000};},get:function(){var L=bizL("aico");return L?aiMonthly(L):0;}}
});
var _a2Obj=makeObjectives;makeObjectives=function(){
  _a2Obj();if(!aiOnly())return;var have=G.objectives.map(function(o){return o.k;});
  G.objectives.forEach(function(o){var k=o.k==="score"?"aicl":o.k==="users"?"aifee":"";if(k&&have.indexOf(k)<0){var x=QUEST[k].make(G.stage);o.k=k;o.t=x.t;o.n=x.n;o.cash=x.cash;}});
};
var _a2Goals=makeYearGoals;makeYearGoals=function(){
  _a2Goals();var L=aiL();if(!L)return;var st=G.stage,mk=Math.round(aiMarket()+6),r=aiRank(L),P=[],n=Math.max(4+st*3,Math.ceil(L.live.length*1.5)+2),f=Math.max(500*(st+1),Math.round(aiMonthly(L)*1.8/100)*100);
  P.push({k:"aicl",n:n,t:"付費客戶達到 "+n+" 位"},{k:"aifee",n:f,t:"每月月費達到 "+fmtMoney(f)});
  if(L.lv>=2){P.push({k:"aicap",n:mk+st,t:"主力模型的能力達到 "+(mk+st)});if(r!==1){n=r?Math.max(1,r-1):5;P.push({k:"airank",n:n,t:"自家模型在基準榜排到第 "+n+" 名"});}}
  if(L.live.length)P.push({k:"aiok",n:(L.okm||0)+6,t:"連續 "+((L.okm||0)+6)+" 個月，客戶的 AI 都沒出狀況"});
  /* 收入、士氣留著，其他的換成 AI 公司自己的指標；至少會有一個 */
  own(function(){P=shuffle(P);});G.yearGoals.forEach(function(o,i){if(o.k==="yinc"&&i<1||o.k==="ymor"||o.k==="yres")return;var x=P.shift();if(!x)return;o.k=x.k;o.n=x.n;o.t=x.t;delete o.end;});
  if(!G.yearGoals.some(function(o){return /^ai/.test(o.k);})&&G.yearGoals.length){var o=G.yearGoals[G.yearGoals.length-1],x=P.shift();o.k=x.k;o.n=x.n;o.t=x.t;delete o.end;}
};
var _a2Prog=yearProgress;yearProgress=function(o){
  var L=/^ai/.test(o.k)&&bizL("aico"),r;if(!L)return _a2Prog(o);
  if(o.k==="airank"){r=aiRank(L);return [r&&r<=o.n?1:0,1];}return [o.k==="aicl"?L.live.length:o.k==="aifee"?aiMonthly(L):o.k==="aicap"?Math.round(L.use?aiMainCap(L):0):L.okm||0,o.n];
};

/* ================= 成就：[名字, 條件, 怎麼判斷] ================= */
function aiSpN(l,f){var o={};l.forEach(function(x){var s=f(x);if(s)o[s]=1;});return Object.keys(o).length;}
var AIACH={
  first_c:["第一件 AI 案","完成第一個 AI 案"],first_p:["會說話了","訓練出第一個自家模型",function(L){return L.models.length>0;}],hit:["比市場聰明","自家模型的能力超過市場水準",function(L){var m=aiBest(L);return !!m&&m.cap>aiMarket();}],masterpiece:["遙遙領先","自家模型比市場水準高 15 以上",function(L){var m=aiBest(L);return !!m&&m.cap>=aiMarket()+15;}],
  users10k:["五張發票","同時有 5 位付費客戶",function(L){return L.live.length>=5;}],users1m:["大家都在用","同時有 40 位付費客戶",function(L){return L.live.length>=40;}],u10m:["停不下來的伺服器","同時有 200 位付費客戶",function(L){return L.live.length>=200;}],
  research5:["研究狂","完成 5 項研究"],researchAll:["實驗室全開","完成 AI 公司的所有研究",function(){return aiResN()>=AIRES_KEYS.length-1;}],all_cats:["看聽說想","四種專長的模型都有",function(L){return aiSpN(L.models,function(m){return m.sp;})>=4;}],
  p10:["再練一次","訓練過 5 個模型",function(){return (G.stats.models||0)>=5;}],p30:["模型家族","訓練過 15 個模型",function(){return (G.stats.models||0)>=15;}],cat10:["睡覺也有收入","一個月的月費收到 $10,000",function(L){return !!L.bill&&L.bill.got>=1e4;}],
  classic:["老模型","同一個主力模型用了一年",function(L){var m=aiModel(L.use);return !!m&&G.day-m.day>=336;}],syn4:["算力剛剛好","50 單位以上的算力，用到九成而且客戶不覺得慢",function(L){return aiUnits(L)>=50&&aiUsed(L)>=.9&&aiServe(L)>=1;}],
  plat1:["大家都來用","開放別人付費用你的模型",function(L){return !!L.api;}],dev500:["榜首","自家模型在基準榜拿到第一名",function(L){return aiRank(L)===1;}],clean:["半年平安","5 位以上的客戶，連續 6 個月沒出狀況",function(L){return L.live.length>=5&&(L.okm||0)>=6;}],oss:["一整年平安","10 位以上的客戶，連續 12 個月沒出狀況",function(L){return L.live.length>=10&&(L.okm||0)>=12;}],
  dev3:["什麼都接","客戶用到三種以上的專長",function(L){return aiSpN(L.live,function(c){return (TPL[c.t]||{}).sp;})>=3;}],h_flop:["怪模型","練壞了一個模型",function(L){return L.odd>=1;}],h_debt:["機房三十四度","5 台以上的機櫃，遇到機房太熱",function(L){return L.heat>0&&L.racks>=5;}]
};
function aiAchHide(id){return !G.ach[id]&&(AINOACH.indexOf(id)>=0||bizKeys().length<2&&(/^n[48]_/.test(id)||/^bz_/.test(id)&&["bz_open","bz_all","bz_top","bz_model","bz_world","bz_window"].indexOf(id)<0));}
/* 這幾個成就會寫上是哪個模型拿到的 */
var AIACHM=["first_p","hit","masterpiece","classic","plat1","dev500"];
function aiAchCheck(){var L=aiL(),m;if(L)Object.keys(AIACH).forEach(function(k){var f=AIACH[k][2];if(f&&!G.ach[k]&&f(L)){unlock(k);if(AIACHM.indexOf(k)>=0&&(m=k==="classic"?aiModel(L.use):aiBest(L)))L.am[k]=m.n;}});}
lineWrap("aico","day",function(){aiAchCheck();});

/* ================= 結局、評分、顧問 ================= */
function aiEndList(){var L=typeof legacy==="function"?legacy():{ends:{}};return ENDINGS.filter(function(e){return AINOEND.indexOf(e.id)<0&&!/^(ih|fd|fa)_/.test(e.id)||L.ends[e.id];});}
var _a2Score=scoreParts;scoreParts=function(){
  var l=_a2Score(),L=aiL();if(!L)return l;var m=aiBest(L),n=L.live.length;
  l[1]=["模型影響力",clamp((m?45+(m.cap-aiMarket())*1.6:15)+Math.log(Math.max(1,n))/Math.LN10*16,0,100)];if(n)l[3]=["客戶滿意度",clamp(l[3][1]*.5+sum(L.live,function(c){return c.sat;})/n*.5,0,100)];return l;
};
var AIWHO={"產品長":"模型長","研究長":"研究長"};
var _a2Adv=advisors;advisors=function(){
  var l=_a2Adv(),L=aiL();if(!L)return l;function add(who,t,why,eff,tab,lv){l.push({who:who,t:t,why:why,eff:eff,tab:tab,lv:lv});}
  l=l.filter(function(a){return !/^快進入「/.test(a.t)&&a.tab!=="prod";});var r=aiServe(L),m=aiModel(L.use),n=L.live.length,sp=sum(L.live,function(c){return c.sat;})/Math.max(1,n);
  if(n&&r<1)add("算力長","算力只夠 "+pct(r),"客戶要 "+Math.round(aiNeed(L))+" 單位，分到 "+Math.round(aiUnits(L)*L.split[0]/100),"買機櫃、租雲端，或把算力多分給服務","proj",3);
  if(n>=3&&sp<60)add("模型長","客戶不太滿意","平均 "+Math.round(sp)+" 分，低於 60 分月費會少收","換能力比較好的模型，或補 AI 工程師","prod",2);
  if(m&&m.cap<aiMarket()-8)add("模型長","「"+m.n+"」落後了","能力 "+m.cap.toFixed(1)+"，市場已經到 "+aiMarket().toFixed(1),"訓練新的，或先改用租來的模型","prod",2);
  if((G.stats.contracts||0)>=2&&!L.models.length&&!L.train)add("模型長","可以做自己的模型了","現在租模型，案款少兩成，月費也只有一半","到「工坊」用開源微調，幾天就好","prod",1);
  if(!L.fm&&n>=3&&L.live.some(function(c){return c.g>1.25;}))add("財務長","有客戶越用越多","固定月費不會跟著變多，算力卻一直增加","改成照用量，或保底加用量","prod",1);
  if(aiRackN(L)>rackCap())add("算力長","有 "+(aiRackN(L)-rackCap())+" 櫃沒有地方放","先停著，不算算力","蓋小型機房、模型訓練室、機房或資料中心","office",3);
  else if(aiRackN(L)>=rackCap()&&r<1.1)add("算力長","機櫃放滿了","已經有 "+aiRackN(L)+" 櫃","蓋小型機房、模型訓練室、機房或資料中心","office",1);
  return l.sort(function(a,b){return b.lv-a.lv;});
};

/* ================= 海外、內部創業、併購 =================
   原本都要有軟體產品。AI 公司改成賣模型服務；內部創業成功、買下做應用的公司，都變成一家子公司。 */
var _a2Cat=catUnlocked;catUnlocked=function(c){return aiOnly()?!CATS[c].stage||G.stage>=CATS[c].stage:_a2Cat(c);};
var _a2Entry=entryBlock;entryBlock=function(c,mode){var e=_a2Entry(c,mode),L=aiL();if(!L||e!=="沒有可以賣的產品")return e;if(L.live.length<3)return "要先有 3 位付費客戶";var v=entryCost(c,mode);return G.money<v?"資金不足，需要 "+fmtMoney(v):"";};
function aiPref(c){var P=COUNTRIES[c].pref;return G.subs.reduce(function(m,s){return Math.max(m,P[s.cat]||1);},1);}
/* u 每月用量（千次）、r 每天收入：本地月費 × 市場大小 × 進入方式 × 模型比市場好多少 */
var _a2Mt=marketTarget;marketTarget=function(c){
  if(!aiOnly())return _a2Mt(c);
  return memo("aimt:"+c,function(){
    var L=bizL("aico"),m=G.world[c],K=COUNTRIES[c],E=ENTRY[m.mode],eff=E.eff*(1-K.lang*(1-m.loc/100)*.75)*(.55+m.brand/100*.9)*(1+Math.min(.24,roomLvSum("gops")*.08))*(sunCover()>=2?1.04:1)*(G.sites.some(function(t){return t.type==="support"&&!t.build;})?1.05:1);
    if(gevOn("tradewar"))eff*=.93;if(gevOn("quake")&&G.gev.c===c)eff*=.6;
    var x=.6*Math.pow(K.size,.6)*aiPref(c)*eff*clamp(1.25-K.comp*.045,.6,1.1)*clamp(1+(aiMainCap(L)-aiMarket())*.02,.6,1.5);
    return {u:sum(L.live,aiUseQ)*x,r:aiCliFee(L)/MONTH_DAYS*x*(1-K.price*.22)};
  });
};
var _a2Enter=enterMarket;enterMarket=function(c,mode){var is=!!G.world[c],e=_a2Enter(c,mode);if(!e&&!is&&mode==="buy"&&aiOnly())G.world[c].users=Math.round(marketTarget(c).u*.6);return e;};
var AIBRAND=["晨光","小巷","回聲","遠山","星圖","白紙","海風","轉角","木星","雲朵","積木","燈塔"];
function aiBrandName(c){var n=AICAT[c][0],l=AIBRAND.map(function(x){return x+n;}).filter(function(x){return !G.subs.some(function(s){return s.name===x;})&&!G.inno.some(function(s){return s.name===x;});});return own(function(){return l.length?pick(l):AIBRAND[0]+n+(G.subs.length+1);});}
var _a2SI=startInno;startInno=function(c){var n=G.inno.length,e=_a2SI(c);if(aiOnly()&&G.inno.length>n)G.inno[n].name=aiBrandName(c);return e;};
var _a2Inno=tickInno;tickInno=function(){
  if(!aiOnly()){_a2Inno();return;}var a=G.products.slice(),b=G.stats.bestScore;_a2Inno();G.stats.bestScore=b;
  G.products.filter(function(p){return a.indexOf(p)<0;}).forEach(function(p){ihToSub(p,(innoCost(0)+innoCost(1)+innoCost(2))*4*p.score/8,"inno");});
};
var _a2Acq=acquireCo;acquireCo=function(id,sub){
  if(!aiOnly())return _a2Acq(id,sub);var m=G.ma.filter(function(x){return x.id===id;})[0],a=G.products.slice(),e=_a2Acq(id,sub);if(!e)G.products.filter(function(p){return a.indexOf(p)<0;}).forEach(function(p){p.name=m.name;ihToSub(p,m.price*1.1,"ma");});return e;
};

/* ================= 商戰：搶客戶與算力 =================
   AI 工程師也能上場；模型比市場好多少就是模型實力。原本要有軟體產品、硬體才能打的，改看模型、機櫃和開放模型。 */
var AIWROLE={prod:["mle"],tech:["mle"],supply:["mle","ops"],eco:["mle"]};
var AIWNEED={prod:[function(L){return L.live.length>0||L.models.length>0;},"要先有上線客戶或自家模型"],supply:[function(L){return aiRackN(L)>=4;},"要先有 4 台機櫃"],eco:[function(L){return !!L.api;},"要先開放模型給別人用（事業 4 級）"]};
var AIUNL={hw:"supply",plat:"eco",oss:"eco"},_a2WOn=0;
function aiWar(fn){return function(){
  if(_a2WOn||!aiOnly())return fn.apply(null,arguments);var old={};_a2WOn=1;
  try{Object.keys(AIWROLE).forEach(function(t){old[t]=WTYPE[t].roles;WTYPE[t].roles=AIWROLE[t].concat(old[t]);});return fn.apply(null,arguments);}finally{Object.keys(old).forEach(function(t){WTYPE[t].roles=old[t];});_a2WOn=0;}
};}
warTeam=aiWar(warTeam);starPerk=aiWar(starPerk);
var _a2Comp=aiWar(myComp);myComp=function(ty,k,o){var c=_a2Comp(ty,k,o),L=aiL();if(L&&!liveProducts().length)c.prod=clamp(50+(Math.max(aiMainCap(L),(aiBest(L)||{cap:0}).cap)-aiMarket())*2,10,90);return c;};
var _a2Type=typeBlock;typeBlock=function(ty){var L=aiL(),n=L&&AIWNEED[ty];return n&&WTYPE[ty].lv<=W().lv?n[0](L)?"":n[1]:_a2Type(ty);};
var _a2Unl=hasUnl;hasUnl=function(u){var L=AIUNL[u]&&aiL();return L?!!AIWNEED[AIUNL[u]][0](L):_a2Unl(u);};
var _a2Main=mainBlock;mainBlock=function(k){var e=_a2Main(k),u=WMAIN[k].u;return e&&e===WUNL[u]&&AIUNL[u]&&aiL()?AIWNEED[AIUNL[u]][1]:e;};
var _a2Prep=prepAdd;prepAdd=function(k){
  var L=k==="ver"?aiL():null;if(!L||liveProducts().length||!AIWNEED.prod[0](L))return _a2Prep(k);var o=liveProducts;liveProducts=function(){return [{}];};try{return _a2Prep(k);}finally{liveProducts=o;}
};
