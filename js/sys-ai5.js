"use strict";
/* ================= AI 公司：機房、其他收入、估值、接手教學（階段 4、5，規則） =================
   資料在 data-ai5.js，畫面在 ui-ai4.js，機房的畫面在 pixel-ai.js。
   L 的新欄位：
     racks／rack2／rack3 入門、專業、旗艦機櫃、brk 壞掉的算力 [幾單位, 修好的日子]、tmp 臨時加租 [幾單位, 到哪天, 多少錢]、nt 夜間訓練、tq 練完接著練、rs 出租閒置算力、hot 連續幾天太滿
     seat 企業座位 [{c,n 人數,sat,d}]、sp 每個座位的月費、ent 企業合約 [{c,f 月費,u 算力,d 到期日,x 違約次數}]、lc 模型授權 [{c,m 模型,sp,f,d}]
     cut 平台抽成第幾種、dev 開發者多熱鬧、ads 免費版放廣告、sd 正在接的標註或評測案 {k,d,v} */
lineMore("aico",function(L){
  L.rack2=0;L.rack3=0;L.brk=[0,0];L.tmp=null;L.nt=0;L.tq=0;L.rs=0;L.hot=0;L.seat=[];L.sp=AISEAT.pr;L.ent=[];L.lc=[];L.cut=1;L.dev=-1;L.ads=0;L.sd=null;
},function(L){
  ["racks","rack2","rack3"].forEach(function(k){L[k]=Math.floor(numOr(L[k],0,0,1e5));});if(!Array.isArray(L.brk)||L.brk.length!==2||!L.brk.every(function(v){return v>=0&&isFinite(v);}))L.brk=[0,0];if(L.tmp&&!(Array.isArray(L.tmp)&&L.tmp.length===3&&L.tmp.every(function(v){return v>=0&&isFinite(v);})))L.tmp=null;
  ["nt","tq","rs","ads"].forEach(function(k){L[k]=L[k]?1:0;});L.hot=numOr(L.hot,0,0,999);L.sp=numOr(L.sp,AISEAT.pr,AISEAT.min,AISEAT.max);L.cut=AICUT[L.cut]?L.cut:1;L.dev=numOr(L.dev,-1,-1,2);
  L.seat=L.seat.filter(function(x){return isObj(x)&&x.n>0&&isFinite(x.n);});L.ent=L.ent.filter(function(x){return isObj(x)&&x.f>0&&x.u>=0&&x.d>0;});L.lc=L.lc.filter(function(x){return isObj(x)&&x.f>0&&x.d>0&&ASP[x.sp]&&L.models.some(function(m){return m.id===x.m;});});
  if(L.sd&&!(isObj(L.sd)&&(L.sd.k==="lab"||L.sd.k==="ev")&&L.sd.d>0&&L.sd.v>=0))L.sd=null;
});

/* ================= 三種機櫃 ================= */
function aiRackN(L){return L.racks+(L.rack2||0)+(L.rack3||0);}
function aiGpuC(i){return Math.round(RACK.cost*(AIGPU[i].c||1)/100)*100;}                          // 劇本「算力寒冬」漲價，三種一起漲
function aiChip(){return Math.min(1,roomLvSum("chiplab"));}
/* 機櫃要有地方放才會動：好的先放，放不下的停著，不算算力，也不用付電費。回傳三種各有幾櫃在動 */
function aiRackOn(L){var c=rackCap(),o=[0,0,0];for(var i=2;i>=0;i--){o[i]=Math.min(L[AIGPU[i].k]||0,c);c-=o[i];}return o;}
/* 機櫃放在哪裡：[{k 房間（空的是辦公區角落）, cap 能放幾櫃, c 放了幾櫃}]，先放大的房間 */
function aiRackAt(L){
  var o=[],t=rackCap(),n=Math.min(t,aiRackN(L));
  Object.keys(AISLOT).forEach(function(x){roomsOf(x).forEach(function(k){var c=Math.floor(roomPow(k)*AISLOT[x]);if(c>0)o.push({k:k,cap:c,c:0});});});
  o.sort(function(a,b){return b.cap-a.cap;});o.push({k:"",cap:t-sum(o,function(x){return x.cap;}),c:0});
  o.forEach(function(x){x.c=Math.min(n,x.cap);n-=x.c;});return o;
}
/* 這一層每一座機架裝了幾層（0～5），{家具編號: 幾層} */
function aiRackRows(L,f){
  var o={};aiRackAt(L).forEach(function(x){
    if(!x.k||floorOf(x.k)!==f)return;var by=SP.byId(f),l=SP.reg[x.k].r.items.filter(function(i){return by[i]&&by[i].t==="srv";});
    l.forEach(function(i,j){o[i]=clamp(Math.ceil((x.c/x.cap*l.length-j)*5-1e-9),0,5);});});return o;
}
/* 自己的機櫃有多少算力，壞掉的不算 */
function aiOwnU(L){var n=aiRackOn(L),u=n[0]*RACK.u+n[1]*AIGPU[1].u+n[2]*AIGPU[2].u;if(L.brk&&L.brk[1]>G.day)u=Math.max(0,u-L.brk[0]);return u*(1+.12*aiChip());}
function aiOwnFee(L){var n=aiRackOn(L);return RACK.fee*(n[0]+n[1]*AIGPU[1].f+n[2]*AIGPU[2].f)*(1-.1*aiChip());}
/* 換掉舊機櫃：拿回一點錢，空出位置 */
function aiSell(i){var L=bizL("aico"),K=AIGPU[+i];if(!K||!(L[K.k]>0))return "沒有這種機櫃";L[K.k]--;addMoney(Math.round(aiGpuC(+i)*.3),"bizx");bizAcc("aico","賣掉舊機櫃",Math.round(aiGpuC(+i)*.3));return "";}

/* ---------- 會員、座位、合約、平台要用的算力 ---------- */
function aiEntU(L){return sum(L.ent||[],function(x){return x.u;});}
function aiMoreU(L){var m=aiModel(L.use);return aiMbUnit(L)+(m?sum(L.seat||[],function(x){return x.n;})*AISEAT.u*m.inf:0)+aiEntU(L)+(L.api?Math.round(20*bizScale()):0);}

/* ================= 使用率和故障 ================= */
function aiWear(L){
  var u=aiUsed(L);L.hot=u>.9&&aiRackN(L)?L.hot+1:Math.max(0,L.hot-2);
  if(L.sd&&G.day>=L.sd.d){var s=L.sd;L.sd=null;bizInc("aico",s.v,true,"資料與評測");HOOK.log((s.k==="lab"?"標註案":"評測案")+"交件了，收到 "+fmtMoney(s.v),"good");}
}
/* 每週故障的機會：越滿越容易壞，有人照顧就少一點 */
function aiBadP(L){return clamp(sum(AIGPU,function(K){return (L[K.k]||0)*K.bad;})*(L.hot>=14?2.5:1)*(L.nt?1.3:1)*(1-cov("ops")*.5)*(1-.4*Math.min(1,roomLvSum("dutyr"))),0,.25);}
function aiPeakP(L){return aiNeed(L)>aiUnits(L)*.4&&L.live.length>=4?clamp((AIRATE[L.rl].pk-1)*.12,0,.08)*(1-.4*Math.min(1,roomLvSum("dutyr"))):0;}
lineWrap("aico","week",function(L){
  own(function(){
    var busy=function(k){return G.biz.todo.some(function(a){return a.kind===k;});};
    if(aiRackN(L)&&!(L.brk[1]>G.day)&&!busy("afault")&&chance(aiBadP(L))){var ks=AIGPU.filter(function(K){return L[K.k]>0;}),K=pick(ks),n=Math.max(1,Math.round(L[K.k]*.15));bizAsk("aico","afault",{u:n*K.u,n:n,k:AIGPU.indexOf(K)},3);}
    if(!busy("apeak")&&!(L.tmp&&L.tmp[1]>G.day)&&chance(aiPeakP(L)))bizAsk("aico","apeak",{u:Math.max(5,Math.round(aiNeed(L)*(AIRATE[L.rl].pk-1)))},2);
  });
});
ASK.afault={safe:0,rush:1,title:"有機櫃停了",text:function(a){return a.ref.n+" 櫃"+(AIGPU[a.ref.k]||AIGPU[0]).n+"機櫃停了，少了 "+a.ref.u+" 單位算力。"+(bizL("aico").hot>=14?"這兩個星期機器都用得很滿，沒有休息過。":"維修的人說：「它可能只是累了。」");},
  ch:function(a){var L=bizL("aico"),c=Math.max(200,Math.round(aiGpuC(a.ref.k)*a.ref.n*.08/100)*100),d=Math.max(3,Math.round(14*(1-cov("ops")*.6)*(1-.3*Math.min(1,roomLvSum("dutyr")))));return [
    {t:"馬上修好",sub:"花 "+fmtMoney(c),fn:function(){bizPay("aico",c,"修機櫃");return "燈又亮了，一整排";}},
    {t:"用剩下的機器撐著",sub:"少 "+a.ref.u+" 單位，"+d+" 天後修好",fn:function(){L.brk=[a.ref.u,G.day+d];return "大家講話都小聲了一點";}}];}};
ASK.apeak={safe:0,rush:1,title:"大家突然都來用",text:function(a){return "有一個節目介紹了你們的客戶，用量一下子多了 "+a.ref.u+" 單位。回應開始變慢了。";},
  ch:function(a){var L=bizL("aico"),c=Math.round(a.ref.u*CLOUD_FEE*.5/10)*10,q=L.live.filter(function(x){return (x.pl||0)<1&&x.sat>=60;}).sort(function(x,y){return y.fee-x.fee;})[0],l=[
    {t:"臨時多租一點",sub:"加 "+a.ref.u+" 單位，用 7 天，月底付 "+fmtMoney(c),fn:function(){L.tmp=[a.ref.u,G.day+7,c];return "租好了，速度回來了";}},
    {t:"先限制速度",sub:"全部客戶滿意度 −3",fn:function(){L.live.forEach(function(x){x.sat=clamp(x.sat-3,0,100);});return "大家排隊，一個一個來";}},
    {t:"什麼都不做",sub:"沒有優先權的客戶滿意度 −7",fn:function(){L.live.forEach(function(x){if(!AIPLAN[x.pl||0].pri)x.sat=clamp(x.sat-7,0,100);});return "兩個小時以後，自己慢慢好了";}}];
    if(q)l.push({t:"問「"+q.c+"」要不要升級",sub:"改成專業套餐，算力不夠時優先",fn:function(){q.pl=1;return "他說好，因為剛剛真的等太久了";}});return l;}};

/* ---------- 夜間訓練、練完接著練 ---------- */
function aiFlag(k){var L=bizL("aico");if(["nt","tq","rs","ads"].indexOf(k)<0)return "";if(!L[k]&&k==="rs"&&(!aiRackN(L)||L.lv<2))return "要有自己的機櫃，而且事業 2 級";if(!L[k]&&k==="ads"&&L.lv<4)return "事業 4 級才談得到廣告";L[k]=L[k]?0:1;return "";}
var _r5Speed=aiSpeed;aiSpeed=function(L){return _r5Speed(L)*(L.nt?1.15:1);};
/* 練好以後，用一樣的做法再練下一版（sys-ai3.js 的 aiDone 會叫它） */
function aiAgain(L,T){
  if(!L.tq||L.train)return;var o={nm:T.nm,sp2:T.sp2,ctx:T.ctx,qz:T.qz,amt:T.amt},e=T.risk?"上一次的資料來源不清楚":trainStart(T.k,T.sp,T.mix,o);
  if(e){L.tq=0;HOOK.log("沒辦法接著練下一版："+e,"");}
}
/* 資料標註室和標註員：自行標註快一半，資料品質更好 */
var _r5Train=trainStart;trainStart=function(k,sp,d,o){
  var e=_r5Train(k,sp,d,o),T=bizL("aico").train,r=Math.min(1,roomLvSum("labelr")),v=cov("labl");if(e||!T)return e;
  if(T.pw&&(r||v))T.pw=Math.max(1,Math.round(T.pw*(1-.5*r)*(1-.2*v)));T.dq=Math.min(97,Math.round(T.dq+(4*r+3*v)*(T.mix.self||0)/100+2*cov("data")));return "";
};
var _r5Add=aiResAdd;aiResAdd=function(){return _r5Add()+3*Math.min(1,roomLvSum("aiinst"));};
lineWrap("aico","day",function(L){aiWear(L);var r=roomLvSum("aiinst");if(r)G.research.rp+=6*r;});

/* ================= 標註和評測的案子（副業） ================= */
var AISIDE={lab:{n:"標註案",r:"labelr",m:1.6,d:14,w:"幫別人整理資料"},ev:{n:"評測案",r:"evalab",m:2,d:14,w:"幫別人檢查模型"}};
function aiSideV(k){var S=AISIDE[k];return Math.round(bizUnit()*S.m*Math.max(.6,Math.min(1.8,roomLvSum(S.r)))*(1+(k==="lab"?cov("labl"):covOf("mod"))*.3)/100)*100;}
function aiSideBlock(L,k){var S=AISIDE[k];return !S?"":!roomsOf(S.r).length?"先蓋"+ROOMS[S.r].name:L.sd?"手上已經有一件，"+Math.max(1,L.sd.d-G.day)+" 天後交件":k==="lab"&&!staffOf("labl").length&&!staffOf("data").length?"要有標註員或資料工程師":k==="ev"&&!staffOf("mle").length?"要有 AI 工程師":"";}
function aiSide(k){var L=bizL("aico"),e=aiSideBlock(L,k);if(e||!AISIDE[k])return e;L.sd={k:k,d:G.day+AISIDE[k].d,v:aiSideV(k)};return "";}
lineWrap("aico","duty",function(L,b,c,d,r){r=r||{};var x=(L.sd?3*Math.sqrt(bizScale()):0)+(L.ent||[]).length*1.5+aiMbN(L)/900;if(x)r.mod=(r.mod||0)+x;return r;});

/* ================= 企業座位（事業 2 級） ================= */
function aiSeatN(L){return sum(L.seat||[],function(x){return x.n;});}
function aiSeatRev(L){return Math.round(aiSeatN(L)*L.sp*(L.use?1:.5));}
function aiSeatPr(d){var L=bizL("aico");L.sp=clamp(L.sp+(+d)*AISEAT.step,AISEAT.min,AISEAT.max);return "";}
function aiSeatNm(L){var A=["晨光","海港","轉角","白鷺","山腳","和平","大樹","小路","藍屋","北門"],B=["出版社","物流","設計公司","會計師","診所","建設","旅行社","學校","工廠","銀行"],n=pick(A)+pick(B);return L.seat.some(function(x){return x.c===n;})?n+"二店":n;}
/* 每個月有沒有新公司來買座位 */
function aiSeatP(L){return L.lv<AISEAT.lv||L.seat.length>=30?0:clamp((.18+cov("sal")*.35+Math.min(.1,roomLvSum("demor")*.05)+(aiMainCap(L)-aiMarket())*.012)*clamp(1.8-.8*L.sp/(AISEAT.pr*aiFair(L)),.05,1.4),0,.85);}
function aiSeatMonth(L){
  own(function(){
    var s=L.use?aiShare(L).m:1,dear=L.sp/(AISEAT.pr*aiFair(L))-1,goal=clamp(82-(1-s)*150-Math.max(0,dear)*70+(aiMainCap(L)-aiMarket())*.6-(1-cov("sup"))*8,0,100);
    L.seat=L.seat.filter(function(x){x.sat=clamp(x.sat+(goal-x.sat)*.4,0,100);x.n=Math.round(x.n*(x.sat>=65?rand(1,1.05):.97));if(x.n>0&&!chance(.008+(x.sat<50?.2:0)))return true;HOOK.log("「"+x.c+"」不再續租座位了","bad");return false;});
    if(chance(aiSeatP(L))){var i=G.stage>=5?2:G.stage>=2?1:0,n=Math.round(AISEAT.size[i]*rand(.6,1.5)*(G.stage>=7?3:1)),c=aiSeatNm(L);L.seat.push({c:c,n:n,sat:75,d:G.day});HOOK.log("「"+c+"」買了 "+n+" 個座位，每月 "+fmtMoney(n*L.sp*(L.use?1:.5)),"good");}
  });
}

/* ================= 企業合約（事業 3 級） =================
   專屬算力、一年、違約要賠。名聲和主力模型的安全分數夠，每一季會有公司來談。 */
function aiEntBlock(L){var m=aiModel(L.use);return L.lv<AIENT.lv?"事業 "+AIENT.lv+" 級":!m?"要用自家模型當主力":m.mt.saf<AIENT.saf?"主力模型的安全分數要 "+AIENT.saf+"，現在 "+m.mt.saf:G.rep<AIENT.rep?"名聲要 "+AIENT.rep+"，現在 "+Math.round(G.rep):L.ent.length>=8?"最多同時 8 份":"";}
function aiEntRev(L){return sum(L.ent,function(x){return x.f;});}
function aiEntAsk(L){
  if(aiEntBlock(L)||G.biz.todo.some(function(a){return a.kind==="aent";}))return;
  own(function(){if(!chance(.45+cov("sal")*.3))return;var l=AIENT.who.filter(function(n){return !L.ent.some(function(x){return x.c===n;});}),f;if(!l.length)return;f=Math.round(bizUnit()*rand(2.6,5)/100)*100;bizAsk("aico","aent",{c:pick(l),f:f,u:Math.max(6,Math.round(f/CLOUD_FEE/6))},8);});
}
ASK.aent={safe:0,rush:1,title:function(a){return "「"+a.ref.c+"」想簽一年";},text:function(a){var L=bizL("aico");return "「"+a.ref.c+"」每月付 "+fmtMoney(a.ref.f)+"，要一直保留 "+a.ref.u+" 單位算力給他們。算力不夠或機櫃壞掉的那個月，要賠一個月的錢；兩次以後，合約就結束。你們現在閒著的算力大約 "+Math.round(aiIdle(L))+" 單位。";},
  ch:function(a){var L=bizL("aico"),s=function(f){L.ent.push({c:a.ref.c,f:f,u:a.ref.u,d:G.day+336,x:0});G.rep=clamp(G.rep+1,0,100);return "簽好了。對方的筆很重，是金屬的";};return [
    {t:"簽約",sub:"每月 "+fmtMoney(a.ref.f)+"，佔 "+a.ref.u+" 單位",fn:function(){return s(a.ref.f);}},
    {t:"多要兩成",sub:"一半機率談成，一半機率沒有合約",fn:function(){return chance(.5)?s(Math.round(a.ref.f*1.2/100)*100):"對方把資料收回公事包，說會再考慮";}},
    {t:"先不簽",sub:"算力留給會員和一般客戶",fn:function(){return "";}}];}};
function aiEntMonth(L){
  if(!L.ent.length)return;var p=aiShare(L).p,bad=p<.98||L.brk[1]>G.day&&p<1;
  L.ent=L.ent.filter(function(x){
    if(bad){x.x++;bizPay("aico",x.f,"違約賠款");HOOK.log("給「"+x.c+"」的算力不夠，賠了 "+fmtMoney(x.f),"bad");if(x.x>=2){G.rep=clamp(G.rep-2,0,100);HOOK.log("「"+x.c+"」提前結束合約","bad");return false;}}
    if(G.day<x.d)return true;if(x.x){HOOK.log("「"+x.c+"」的合約到期，沒有再續","");return false;}x.d=G.day+336;x.f=Math.round(x.f*1.05/100)*100;HOOK.log("「"+x.c+"」又續了一年，每月 "+fmtMoney(x.f),"good");return true;
  });
}

/* ================= 模型授權（事業 3 級） =================
   把一種專長的模型借給別人放進產品裡。每月有錢，不佔算力，但是那種專長的案子會變少。 */
function aiLicM(L,sp){return L.models.filter(function(m){return !m.off&&m.sp===sp;}).sort(function(a,b){return b.cap-a.cap;})[0]||null;}
function aiLicV(L,sp){var m=aiLicM(L,sp);return m?Math.round(bizUnit()*1.6*clamp(1+(m.cap-aiMarket())*.03,.3,1.8)/100)*100:0;}
function aiLicBlock(L,sp){var m=aiLicM(L,sp);return !ASP[sp]?"":L.lv<AILIC.lv?"事業 "+AILIC.lv+" 級":!m?"還沒有擅長這個的自家模型":m.cap<aiMarket()+AILIC.cap?"模型能力要接近市場水準":L.lc.some(function(x){return x.sp===sp;})?"已經授權出去了":"";}
function aiLicGo(sp){var L=bizL("aico"),e=aiLicBlock(L,sp);if(e||!ASP[sp])return e;var l=AILIC.who.filter(function(n){return !L.lc.some(function(x){return x.c===n;});}),m=aiLicM(L,sp);L.lc.push({c:own(function(){return pick(l);}),m:m.id,sp:sp,f:aiLicV(L,sp),d:G.day+336});return "";}
function aiLicRev(L){return sum(L.lc,function(x){return x.f;});}
var _r5W=tplW;tplW=function(t){var L=t.biz==="aico"&&bizL("aico");return _r5W(t)*(L&&L.lc&&L.lc.some(function(x){return x.sp===t.sp;})?.5:1);};

/* ================= 平台分潤、廣告（事業 4 級） ================= */
function aiApiV(L){var b=aiBest(L),m=b?b.cap-aiMarket()+10:0;return L.api&&m>0?Math.round(m*3400*AICUT[L.cut].v*(L.dev<0?1:L.dev)*bizScale()*(L.spec==="open"?.4:1)):0;}
function aiCutSet(i){if(!AICUT[i])return "";bizL("aico").cut=+i;return "";}
var _r5Api=setApi;setApi=function(){var L=bizL("aico"),was=L.api,e=_r5Api();if(!e&&L.api&&!was)L.dev=.3;return e;};
function aiAdsV(L){return L.ads&&L.mb.on?Math.round(L.mb.free*.35):0;}
function aiRentV(L){return L.rs&&!L.train&&aiRackN(L)?Math.round(Math.min(aiOwnU(L),Math.max(0,aiIdle(L)-aiBatchU(L)))*CLOUD_FEE*.4):0;}

/* 每個月固定會進來的錢，除了客戶月費以外的部分（aiMonthly 會加總） */
function aiMoreFee(L){return aiMbRev(L)+aiSeatRev(L)+aiEntRev(L)+aiLicRev(L)+aiApiV(L);}
lineWrap("aico","month",function(L){
  aiEntMonth(L);[[aiSeatRev(L),"企業座位"],[aiEntRev(L),"企業合約"],[aiLicRev(L),"模型授權"],[aiAdsV(L),"免費版廣告"],[aiRentV(L),"算力出租"]].forEach(function(x){if(x[0]>0)bizInc("aico",x[0],false,x[1]);});
  L.lc=L.lc.filter(function(x){if(G.day<x.d)return true;HOOK.log("給「"+x.c+"」的模型授權到期了","");return false;});if(L.ads)G.rep=clamp(G.rep-.25,0,100);aiSeatMonth(L);
});
lineWrap("aico","quarter",function(L){aiEntAsk(L);});

/* ================= 公司估值 =================
   只有以 AI 為本業的公司這樣算：現金 − 貸款 ＋ 固定收入一年份 × 倍數 × 留得住的比例 ＋ 一次性收入一年份 × AIVAL.one ＋ 品牌名聲（公司越大越值錢）＋ 其他資產。
   成長要滿六個月才算完整，只有一兩個月衝很快不會馬上變很值錢；試用中的客戶還沒付錢，不算。 */
var AIVAL={x:3.2,grow:14,min:2.2,max:6,one:.5};
function aiValX(L){return clamp(AIVAL.x+aiGrow(L)*AIVAL.grow*Math.min(1,Math.max(0,L.mh.length-1)/6),AIVAL.min,AIVAL.max);}
/* 固定收入大概留得住幾成：客戶和座位看滿意度，會員看退訂，簽約的算九成 */
function aiValK(L){
  var s=function(x){return x.low?.4:clamp((x.sat-20)/60,.4,1);},l=L.live.map(function(c){return [aiFee(c),s(c)];}).concat(L.seat.map(function(x){return [x.n*L.sp*(L.use?1:.5),s(x)];}));
  l.push([aiMbRev(L),clamp(1-aiMbLeave(L)*6,.4,1)],[aiEntRev(L)+aiLicRev(L)+aiApiV(L),.9]);var t=sum(l,function(x){return x[0];});return t>0?sum(l,function(x){return x[0]*x[1];})/t:1;
}
function aiValParts(old){
  var L=bizL("aico"),av=avgRevenue3(),mrr=Math.min(av,aiMonthly(L)),br=G.brand*25000+G.rep*12000,cash=Math.max(0,G.money-G.loan),k=clamp(av/250000,.03,1),x=aiValX(L),h=aiValK(L);
  return {cash:cash,rec:mrr*12*x*h,one:(av-mrr)*12*AIVAL.one,br:br*k,etc:Math.max(0,old-cash-av*12*2.6-br),x:x,h:h};
}
var _r5Val=valuation;valuation=function(){var v=_r5Val();if(!aiCo())return v;var P=aiValParts(v);return P.cash+P.rec+P.one+P.br+P.etc;};

/* ================= 舊存檔的家具 =================
   以前有兩種機櫃、兩種監控牆，讀進來時換成現在的那一種。大小一樣，位置不會動 */
var FURN_OLD={gpu:"srv",monw:"screens"};
var _r5Unp=SP.unpack;SP.unpack=function(s,f){
  function old(a){return Array.isArray(a)&&Object.prototype.hasOwnProperty.call(FURN_OLD,a[1]);}
  if(s&&Array.isArray(s.i)&&s.i.some(old))s=Object.assign({},s,{i:s.i.map(function(a){return old(a)?[a[0],FURN_OLD[a[1]]].concat(a.slice(2)):a;})});
  return _r5Unp(s,f);
};

/* ================= 開局：工作室旁邊有一間小型機房，牆邊有展示螢幕 ================= */
var _r5Office=startOffice;startOffice=function(){
  if(G.co!=="aico"){_r5Office();return;}
  var B=BD.create(0),q=yardOf(YARD_HOME),W=BD.W,lab=new Uint8Array(W*BD.H),x,y;BD.addLand(B,q.x,q.y,q.w,q.h);
  for(y=24;y<29;y++)for(x=18;x<24;x++)lab[y*W+x]=1;for(y=24;y<27;y++)for(x=24;x<28;x++)lab[y*W+x]=2;SP.fence(B,lab);
  B.H[29*W+22]=BD.DOOR;B.H[29*W+18]=B.H[29*W+20]=BD.WIN;B.H[27*W+25]=BD.DOOR;
  SP.put(B,"desk",18,24);SP.put(B,"desk",20,24);SP.put(B,"desk",18,26);SP.put(B,"desk",20,26);SP.put(B,"demos",22,24);SP.put(B,"srv",24,24);SP.put(B,"srv",27,24);
  G.bd={v:1,old:0,f:[0,SP.finish(B)],k:{R1:{f:1,c:24*W+18},R2:{f:1,c:24*W+24}},n:3};G.rooms.R1={type:"open",lv:1,build:null};G.rooms.R2={type:"aihall",lv:1,build:null};
  G.flags.r0=1;                                                   // 開局多送一間，「自己蓋的房間」要多算一間
};
/* 只有 AI 公司買得到的家具 */
var _r5Furn=furnOk;furnOk=function(id){return BD.ITEMS[id].aico&&!bizL("aico")?false:_r5Furn(id);};

/* ================= 接手教學：六步 =================
   G.flags.aitk {i 做到第幾步}。劇本、舊存檔沒有這個欄位，就不會出現。 */
var _r5New=newGame;newGame=function(o){_r5New(o);if(aiCo()&&!o.scen)G.flags.aitk={i:0};return G;};
function atT(){var T=typeof G!=="undefined"&&G&&G.flags&&G.flags.aitk;return T&&aiOnly()&&T.i<AITAKE.length?T:null;}
function atStep(){var T=atT();return T?AITAKE[T.i]:null;}
function atNext(){var T=atT();if(T)T.i++;}
function atCheck(){var s=atStep();if(!s||!s.ok||!s.ok(bizL("aico")))return false;atNext();return true;}
/* 已經存在的存檔：開局送的機房還在原本的位置，就補上 r0，沒有真的蓋過就收回誤發的成就 */
function aiRoomFix(o){
  var F=o.flags,B=o.bd,R=o.rooms;if(!F||F.r0!==undefined||o.co!=="aico"||!B||!B.k||!R||!R.R2||R.R2.type!=="aihall"||!B.k.R2||B.k.R2.f!==1||B.k.R2.c!==24*BD.W+24)return;
  F.r0=1;if(o.ach&&o.ach.gr0&&Object.keys(B.k).filter(function(k){return B.k[k].f===1;}).length<=2)delete o.ach.gr0;
}
var _r5Mig=migrate;migrate=function(o){o=_r5Mig(o);aiRoomFix(o);var T=o.flags&&o.flags.aitk;if(T===undefined)return o;if(!isObj(T))delete o.flags.aitk;else T.i=Math.floor(numOr(T.i,99,0));return o;};

/* ================= 用語 ================= */
[[/^營運$/,"維修工程師"],[/^流程與跨部門協調：全公司產出與組織能力 \+$/,"照顧機房和流程：機櫃壞得少、修得快，組織能力 +"],[/^機房$/,"大型機房"]].forEach(function(x){WDT.aico.full.push(x);});
WDT.aico.word.push(["資料分析師","資料工程師"]);
