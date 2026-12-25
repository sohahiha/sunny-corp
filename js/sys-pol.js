"use strict";
/* ================= 公司政策、六種人的怒氣、抗議和談判：規則 =================
   G.pol：v 目前選的檔位、ef 實際生效的程度（兩個月慢慢到位）、ch 這一季改了幾項、lk 不能改回去到哪一天、ang 怒氣、fl 怒氣最低停在哪、st 發過幾次聲明、let 已經收過連署信、
   on 正在進行的抗議 [{id,g,d0,lv 2 上街 3 罷工 4 全面對抗,wk,ask}]、ag 協議 [{g,pol,d}]、seen 遇過哪些抗議。 */
function polV(k){return G.pol&&G.pol.v[k]||0;}
function polE(f,k){var s=0;if(!G.pol)return 0;POL_KEYS.forEach(function(p){var e=G.pol.ef[p]||0,o;if(!e)return;o=e<0?POL[p].a:POL[p].b;if(o[f])s+=o[f]*Math.abs(e);});return s;}
function polSet(k,v){
  var P=G.pol;v=+v;if(!POL[k]||[-1,0,1].indexOf(v)<0)return "";if(G.stage<4)return STAGES[4].name+"以後才能改政策";if(polV(k)===v)return "";if(P.ch>=2)return "一季最多改 2 項，下一季再改";
  if(P.lk[k]>G.day&&v<0)return "你答應過了，還有 "+Math.ceil((P.lk[k]-G.day)/28)+" 個月不能改回去";
  P.v[k]=v;P.ch++;kitStat("polCh");P.ag.forEach(function(a){if(a.pol===k&&v<0&&a.d>G.day){a.d=0;P.ang[a.g]=Math.max(P.ang[a.g],80);kitTell({kick:"違反協議",title:"你答應過的",text:"「"+a.rep+"」把協議書放在櫃台上，沒有說話就走了。上面有你的簽名。",note:POLG[a.g].name+"怒氣升到 80",good:0,ic:"warn",tone:"#fbe0dc",snd:"stk_down"});}});
  HOOK.log("政策「"+POL[k].n+"」改成"+POL[k].o[v+1][0]+"，兩個月後完全生效","");memoClear();return "";
}
/* 效果 */
KOUT.push(function(){return (1+polE("out"))*polHit("staff",.5)*polHit("hood",.85);});KFAT.push(function(){return Math.max(.6,1+polE("fat"));});
var _pQuit=quitMult;quitMult=function(s){return _pQuit(s)*Math.max(.4,1+dayMemo("polq",function(){return polE("quit");}));};
var _pStk=stockMul;stockMul=function(){return _pStk()*(1+polE("stk"))*polHit("holder",.88);};
var _pFine=fineMult;fineMult=function(){return _pFine()*(polV("env")>0?.5:1);};
/* 罷工或抵制的時候，相關的收入或產出下降；不上市的公司只受一半影響 */
function polHit(g,m){if(!G.pol)return 1;var o=G.pol.on.filter(function(x){return x.g===g&&x.lv>=3;})[0];return o?1-(1-m)*(isPriv()?.5:1):1;}
FIN_NAMES.pol="公司政策";
KMONTH.push(function(inc,exp){
  var P=G.pol;if(!P)return;POL_KEYS.forEach(function(k){var v=polV(k),e=P.ef[k]||0;P.ef[k]=clamp(e+clamp(v-e,-.5,.5),-1,1);});
  var v=inc*polE("inc")-monthlyWages()*polE("wage")-upkeepMonthly()*polE("up");if(polHit("client",.75)<1)v-=inc*(1-polHit("client",.75));if(polHit("supp",.8)<1)v-=inc*(1-polHit("supp",.8));if(Math.abs(v)>=10)addMoney(Math.round(v/10)*10,"pol");
  POL_KEYS.forEach(function(k){var e=P.ef[k]||0,o;if(!e)return;o=(e<0?POL[k].a:POL[k].b).m||{};Object.keys(o).forEach(function(f){var d=o[f]*Math.abs(e);if(f==="mor")mor(d);else G.bdim[f]=clamp(G.bdim[f]+d,0,100);});});
  POLG_KEYS.forEach(function(g){var d=-2;POL_KEYS.forEach(function(k){var p=POL[k],e=P.ef[k]||0;if(p.g[g])d+=e<0?p.g[g]*-e*(1+(gauss()*.12)):-p.g[g]*.6*e;if(e>0&&p.g2&&p.g2[g])d+=p.g2[g]*e;});if(g==="staff"&&avgMorale()<40)d+=3;if(g==="supp"&&G.debtMonths)d+=4;polAng(g,d);});
  if(G.month%3===0)P.ch=0;P.ag=P.ag.filter(function(a){return a.d>G.day;});
});
function polAng(g,d){var P=G.pol;if(P&&P.ang[g]!==undefined)P.ang[g]=clamp(P.ang[g]+d,Math.min(P.ang[g],P.fl[g]||0),100);}
kitAnger=function(g,d){polAng(g,d);};
var _pFire=fire;fire=function(id){var r=_pFire(id);if(!r&&G.pol&&G.stage>=2)polAng("staff",polV("cut")>0?9:G.staff.length>40?1.5:3);return r;};

/* ---------- 抗議開始 ---------- */
function protOn(g){return G.pol.on.filter(function(o){return !g||o.g===g;})[0]||null;}
function protBiz(b){return b==="soft"?G.co==="soft"||liveProducts().length>0:!!bizL(b);}
function protPick(g){
  var l=PROT.filter(function(p){return p.g===g&&(!p.biz||protBiz(p.biz))&&(!p.cond||p.cond())&&(polV(p.pol)<0||(G.pol.ef[p.pol]||0)<0);}),P=G.pol;if(!l.length)l=PROT.filter(function(p){return p.g===g&&!p.biz&&(!p.cond||p.cond());});
  return wpick(l,function(p){return (P.seen[p.id]?.3:1)*(p.biz?2:1);});
}
function protStart(id){
  var p=PROT_BY[id],P=G.pol;if(!p||protOn(p.g))return null;var o={id:id,g:p.g,d0:G.day,lv:2,wk:0,no:0};P.on.push(o);P.seen[id]=G.year;kitStat("prot");kitAsk("prot",{id:id},{pri:1});chron("抗議："+p.t,"crisis");return o;
}
function protEnd(o,why){G.pol.cd=G.day+126;G.pol.on=G.pol.on.filter(function(x){return x!==o;});kitDrop("prot",function(d){return d&&d.id===o.id;});kitDrop("nego",function(d){return d&&d.id===o.id;});memoClear();if(why)HOOK.log(why,"");}
KIT.plet=function(a){
  var g=a.d.g,H=POLG[g],P=G.pol;if(P.ang[g]<30)return null;var bad=POL_KEYS.filter(function(k){return POL[k].g[g]&&(P.ef[k]||0)<0;});
  return {kick:"連署",title:H.name+"寫了一封信",text:PLETTER[g]+(bad.length?"\n他們最在意的是："+bad.map(function(k){return POL[k].n;}).join("、")+"。":""),note:"怒氣 "+Math.round(P.ang[g])+"。現在處理最便宜，到 60 就會上街",ic:"mail",tone:"#fdeedd",snd:"paper",
    choices:[{t:"請他們來喝茶，聽他們說",fx:{cap:-.5},say:"他們帶了點心來。講完以後，有人說：「其實我們只是想有人聽。」",fn:function(){polAng(g,-16);return H.name+"怒氣 −16";}},{t:"回一封信",say:"你寫得很認真。他們把信貼在牆上，在旁邊畫了一個問號。",fn:function(){polAng(g,-6);return H.name+"怒氣 −6";}},{t:"先放著",say:"那封信被放在一疊紙的最上面。隔天，上面又多了一疊紙。",fn:function(){polAng(g,3);return H.name+"怒氣 +3";}}]};
};
KIT.prot=function(a){
  var p=PROT_BY[a.d.id],P=G.pol,o=P.on.filter(function(x){return x.id===a.d.id;})[0];if(!p||!o)return null;var H=POLG[p.g],lv=o.lv,st=P.st[p.g]||0,rain=G.wx==="rain"||G.wx==="storm";
  var l=[{t:"坐下來談",sub:"跟"+p.rep+"談 3 個回合",fn:function(){kitAsk("nego",{id:p.id},{pri:1,now:1});return "";}},
    {t:"道歉，也改政策",sub:"怒氣 −40。「"+POL[p.pol].n+"」一年不能改回去",say:"你站在門口，沒有拿稿子。"+p.rep+"聽完，把牌子放下來，問你要不要一起吃便當。",fn:function(){if(P.v[p.pol]<0)P.v[p.pol]=0;P.lk[p.pol]=G.day+336;polAng(p.g,-40);protEnd(o);kitStat("protSorry");return H.name+"怒氣 −40";}},
    {t:"發聲明",sub:st?"第 "+(st+1)+" 次，可能沒有用":"怒氣 −5",say:PSTATE[Math.min(2,st)],fn:function(){P.st[p.g]=st+1;if(!st)polAng(p.g,-5);if(st>=2){G.bdim.like=clamp(G.bdim.like-3,0,100);G.brand=clamp(G.brand+1,0,100);kitStat("song");return "好感 −3、知名度 +1";}return st?"沒有效果":H.name+"怒氣 −5";}},
    {t:"當作沒看到",sub:"一半機率自己散掉，一半會變嚴重",fn:function(){o.no=1;return "你從後門進公司";}},
    {t:"強硬處理",sub:"馬上結束。但是他們會一直記得",fx:{stk:.03,like:-4,soc:-4},say:"門口很快就乾淨了。地上留下一塊牌子，上面寫著：「"+p.sign+"」。沒有人去撿。",fn:function(){P.fl[p.g]=30;P.ang[p.g]=Math.max(30,Math.min(P.ang[p.g],45));protEnd(o);kitStat("tough");P.hard=(P.hard||0)+1;return H.name+"的怒氣以後最低是 30";}}];
  if(rain||G.wx==="cold")l.splice(1,0,{t:"先送熱茶出去",sub:"外面"+(rain?"在下雨":"很冷")+"。怒氣 −3，之後再決定",say:"他們的手很冰。有人接過杯子說：「我們還是要抗議喔。」你說好。",fn:function(){polAng(p.g,-3);kitStat("tea");kitAsk("prot",{id:p.id},{});return H.name+"怒氣 −3";}});
  return {kick:"抗議・"+PSTAGE[lv]+(p.biz?"・"+(p.biz==="soft"?"軟體設計":BIZ[p.biz].name):""),title:p.t,text:p.x+"\n牌子上寫著：「"+p.sign+"」",note:(lv>=4?"全國的新聞都在播。":"")+(lv>=3?"他們開始"+H.act+"，"+H.hit+"，最長 4 週。":"名聲每週 −0.5。")+H.name+"怒氣 "+Math.round(P.ang[p.g]),good:0,ic:"warn",tone:"#fbe0dc",snd:"pr_shout",choices:l};
};

/* ---------- 談判：先選人，再談 3 回合 ----------
   分數：答應真正在意的 +5、其他 +2；問原因 +1 而且知道是哪一個；知道以後提出交換 +4；休息 +1。加上派去的人的能力，5 分以上談成 */
function negoTeam(){
  var l=[{n:"你自己",r:"創辦人",s:1,d:"老闆願意出來，他們會覺得被重視"}],h=G.staff.filter(function(s){return s.role==="hrs"||s.role==="law";}).sort(function(a,b){return b.skill-a.skill;})[0],o=ipoOld();
  if(h)l.unshift({n:h.name,r:ROLES[h.role].name,s:h.skill>=60?2:1.5,d:"懂規定，說話有條理"});if(o&&o!==h)l.push({n:o.name,r:"待最久的員工",s:G.day-o.hired>336?1.5:.8,d:"大家看到他，會比較冷靜"});if(hasDir("union"))l.unshift({n:"工會前輩",r:"董事",s:2.5,d:"她跟大部分的代表都認識"});return l;
}
KIT.nego=function(a){
  var p=PROT_BY[a.d.id],o=G.pol.on.filter(function(x){return x.id===a.d.id;})[0];if(!p||!o)return null;var N=o.ng;
  if(!N)return {kick:"談判",title:"派誰去談？",text:p.rep+"坐在會議室裡，沒有喝你們準備的水。\n他們有 3 個要求：\n"+p.req.map(function(r,i){return (i+1)+". "+r;}).join("\n"),note:"3 個裡面，只有 1 個是他們真正在意的",ic:"staff",tone:"#e8def6",snd:"paper",choices:negoTeam().slice(0,4).map(function(m){return {t:m.n+"（"+m.r+"）",sub:m.d,fn:function(){o.ng={r:0,s:m.s,n:m.n,k:0,y:[],q:0};kitAsk("nego",{id:p.id},{pri:1,now:1});return "";}};})};
  function next(t){
    N.r++;if(N.r<3){kitAsk("nego",{id:p.id},{pri:1,now:1});kitTell({kick:"談判・第 "+N.r+" 回合",title:p.rep,text:t,ic:"staff",tone:"#e8def6",snd:"click"},true);}else negoEnd(p,o,t);return "";}
  var l=[];if(!N.k)l.push({t:"問他們為什麼",sub:"會知道哪一個最重要",fn:function(){N.k=1;N.s+=1;return next(p.why);}});
  p.req.map(function(r,i){return i;}).filter(function(i){return N.y.indexOf(i)<0;}).sort(function(x,y){return N.k?(y===p.real)-(x===p.real):0;}).forEach(function(i){l.push({t:"答應："+p.req[i],sub:"花 "+fmtMoney((i===p.real?1.5:1)*capU())+(N.k&&i===p.real?"。這是他們真正在意的":""),fn:function(){addMoney(-Math.round((i===p.real?1.5:1)*capU()),"event");N.y.push(i);N.s+=i===p.real?5:2;return next(i===p.real?p.rep+"看了你一下，然後把那一條劃掉。他劃得很慢。":"「好。」他們點點頭，可是沒有人笑。");}});});
  l.push({t:"提出交換",sub:N.k?"你知道他們要什麼，比較好談":"還不知道他們在意什麼，不一定有用",fn:function(){N.s+=N.k?3:chance(.35)?2:0;return next(N.k?"你說：「這一條我做不到，但是我可以做這個。」他們小聲討論了一下，說聽起來可以。":"他們說：「你們好像沒有聽懂。」");}});
  if(!N.q)l.push({t:"休息十分鐘",sub:"大家冷靜一下",fn:function(){N.q=1;N.s+=1;return next("有人去了洗手間，有人站在窗邊。回來的時候，座位換了一下，沒有人坐在對面了。");}});
  return {kick:"談判・第 "+(N.r+1)+"／3 回合",title:p.t,text:N.n+"坐在"+p.rep+"旁邊。\n"+p.req.map(function(r,i){return (N.y.indexOf(i)>=0?"✓ ":"○ ")+r+(N.k&&i===p.real?"（最在意）":"");}).join("\n"),note:"目前的氣氛："+(N.s>=5?"很好，快談成了":N.s>=3?"慢慢變好":"還有點僵"),good:N.s>=5?1:undefined,ic:"staff",tone:"#e8def6",snd:"paper",choices:l.slice(0,6)};
};
function negoEnd(p,o,t){
  var N=o.ng,P=G.pol,ok=N.s>=5&&N.y.length>0||N.s>=6.5,H=POLG[p.g];delete o.ng;
  if(ok){polAng(p.g,-45);protEnd(o);P.ag.push({g:p.g,pol:p.pol,d:G.day+672,rep:p.rep});P.lk[p.pol]=G.day+672;if(P.v[p.pol]<0)P.v[p.pol]=0;G.bdim.trust=clamp(G.bdim.trust+2,0,100);kitStat("deal");mor(1);}
  else{polAng(p.g,-6);o.wt=G.day+7;}
  kitTell({kick:"談判結束",title:ok?"談成了":"這次沒有談成",text:t+"\n"+(ok?"兩邊都簽了名。"+p.rep+"把牌子留在你們的會議室，說：「放這裡，提醒你們，也提醒我們。」":p.rep+"站起來，說下個禮拜還會在門口。走的時候，他幫你們把椅子推好。"),note:ok?H.name+"怒氣 −45・信任 +2・之後兩年，「"+POL[p.pol].n+"」不能改成對公司比較好的那一邊":H.name+"怒氣 −6・一個星期後可以再談",good:ok?1:0,ic:ok?"heart":"warn",tone:ok?"#e6f3e2":"#fbe0dc",snd:ok?"pr_deal":"sad"},true);
}
/* 每週一：連署、上街、升級、自己散掉 */
KDAWN.push(function(){
  var P=G.pol;if(!P)return;
  if(G.month===12&&G.dom===XM_EVE&&P.on.length&&!kitHas("esoup"))kitAsk("esoup",{id:P.on[0].id},{pri:1,days:2});
  P.on.forEach(function(o){if(o.wt&&G.day>=o.wt){o.wt=0;kitAsk("prot",{id:o.id},{});}});
  if(G.dow!==0||G.stage<3)return;
  POLG_KEYS.forEach(function(g){
    var v=P.ang[g],o=protOn(g);
    if(!o){if(v>=60&&P.on.length<2&&G.stage>=4&&!(P.cd>G.day)){var q=protPick(g);if(q)protStart(q.id);}else if(v>=40&&!P.let[g]){P.let[g]=1;kitAsk("plet",{g:g},{days:14});}else if(v<25)P.let[g]=0;return;}
    o.wk++;G.rep=clamp(G.rep-.5,0,100);
    if(o.no){if(chance(.5)){polAng(g,-15);protEnd(o,PROT_BY[o.id].rep+"他們回家了。這次的事情沒有解決，只是大家累了");return;}polAng(g,10);o.no=0;kitAsk("prot",{id:o.id},{});}
    var n=P.ang[g]>=100?4:P.ang[g]>=80?3:2;if(n===3&&g==="staff"&&hasDir("union")&&o.lv<3&&chance(.5))n=2;
    if(n>o.lv){o.lv=n;o.hw=0;memoClear();if(n>=4){POLG_KEYS.forEach(function(x){if(x!==g)polAng(x,10);});G.brand=clamp(G.brand-3,0,100);stockHit(-.08,"全國都在播："+PROT_BY[o.id].t);}else stockHit(-.04,PROT_BY[o.id].t);if(g==="green"){G.bdim.soc=clamp(G.bdim.soc-5,0,100);G.brand=clamp(G.brand-2,0,100);}kitStat(n>=4?"prot4":"prot3");if(!kitHas("prot",function(d){return d.id===o.id;})&&!kitHas("nego"))kitAsk("prot",{id:o.id},{pri:1});}
    if(o.lv>=3&&++o.hw>=4){polAng(g,-30);protEnd(o,PROT_BY[o.id].t+"：四個星期後，大家回去了");}
    else if(o.wk>=10){polAng(g,-18);protEnd(o,"門口的人慢慢變少，最後一個人把紙箱也帶走了");}
  });
});
KIT.esoup=function(a){
  var o=G.pol.on.filter(function(x){return x.id===a.d.id;})[0],p=o&&PROT_BY[o.id];if(!p)return null;return {kick:"平安夜",title:"他們還在門口",text:"晚上七點，下著雪。"+p.rep+"他們還站在那裡，牌子上積了一層白白的雪。裡面正在煮湯。",ic:"heart",tone:"#fbe3e6",snd:"xm_choir",
    choices:[{t:"請他們進來喝湯",say:"沒有人談條件。喝到第二碗的時候，有人問廁所在哪裡，有人開始幫忙洗碗。\n最後拍了一張合照，有人忘了把牌子放下來。上面寫著：「"+p.sign+"」。",fn:function(){polAng(p.g,-25);kitStat("esoup");return POLG[p.g].name+"怒氣 −25・"+memGive("p_photo");}},{t:"把湯端出去",say:"你們在雪地裡站著喝。碗很燙，剛好可以暖手。",fn:function(){polAng(p.g,-12);return POLG[p.g].name+"怒氣 −12";}},{t:"今天先不要打擾他們",say:"窗戶的光照到外面，剛好照到他們站的地方。",fn:function(){return "";}}]};
};
kitAch([["po_deal","把牌子留下來","談成一次抗議",function(){return (G.stats.deal||0)>=1;}],["po_deal5","大家都認識你","談成五次抗議",function(){return (G.stats.deal||0)>=5;}],["po_tea","我們還是要抗議喔","下雨或下雪的時候，送熱茶出去",function(){return (G.stats.tea||0)>=1;}],
  ["po_soup","第二碗湯","平安夜請抗議的人進來",function(){return (G.stats.esoup||0)>=1;}],["po_song","我們深表重視","同一種人聽到你的第三次聲明",function(){return (G.stats.song||0)>=1;}],["po_good","都選右邊","六項政策都對人好",function(){return POL_KEYS.filter(function(k){return polV(k)>0;}).length>=6;}],
  ["po_calm","沒有人在門口","上市滿 5 年，沒有人上街",function(){return isPub()&&G.day-G.ipo.date>=1680&&G.ipo.date>0&&!(G.stats.prot>0);}]]);
kitState("pol",function(){var o={v:{},ef:{},ch:0,lk:{},ang:{},fl:{},st:{},let:{},on:[],ag:[],seen:{},hard:0,cd:0};POL_KEYS.forEach(function(k){o.v[k]=0;o.ef[k]=0;});POLG_KEYS.forEach(function(k){o.ang[k]=0;});return o;},function(S){
  ["v","ef","lk","ang","fl","st","let","seen"].forEach(function(k){if(!isObj(S[k]))S[k]={};});["on","ag"].forEach(function(k){if(!Array.isArray(S[k]))S[k]=[];});S.ch=numOr(S.ch,0,0,2);S.cd=numOr(S.cd,0);
  POL_KEYS.forEach(function(k){if([-1,0,1].indexOf(S.v[k])<0)S.v[k]=0;S.ef[k]=numOr(S.ef[k],0,-1,1);});POLG_KEYS.forEach(function(k){S.ang[k]=numOr(S.ang[k],0,0,100);});
  S.on=S.on.filter(function(o){return isObj(o)&&PROT_BY[o.id];});S.on.forEach(function(o){o.g=PROT_BY[o.id].g;o.lv=numOr(o.lv,2,2,4);o.wk=numOr(o.wk,0);if(o.ng&&(!isObj(o.ng)||!Array.isArray(o.ng.y)))delete o.ng;});S.ag=S.ag.filter(function(a){return isObj(a)&&POLG[a.g]&&POL[a.pol];});
});
