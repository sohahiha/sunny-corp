"use strict";
/* ================= 旅行社：一天一天排行程，出團，看評價 =================
   L.t 每一條行程 {id, p 地點, s 四天各去哪一個景點（編號）, g 給誰, pr 訂價, bus 派幾台車, rv 評價, n 出過幾團, w 上週的結果 {x 人數, net 賺多少, no 沒成團}, say 最近的留言}
   L.bus 有幾台車、L.fx 匯率（1 是平常）、L.lk 匯率鎖到哪一天、L.lr 鎖住的匯率、L.min 出團規則、L.ch 包機、L.bo 臨時的評價加減 */
var TVDAY=4;
function tvNew(L,p,g){var t={id:L.nid++,p:p,s:[],g:g||"fam",pr:1,bus:0,rv:55,n:0,w:null,say:""};t.s=tvBest(t,L,.35);return t;}
function tvOf(L,id){return L.t.filter(function(t){return t.id===+id;})[0]||null;}
/* 這條行程好不好玩：一天一天算，太累以後，再好玩的地方也不好玩了 */
function tvPlan(t){
  var P=TVP[t.p],G0=TVGRP[t.g],fat=0,fun=0,cost=0,shop=0,rep=0,days=[],last="";
  t.s.forEach(function(i){
    var S=P.sp[i];if(!S){days.push({fat:Math.round(fat),fun:0,over:false,rep:false});return;}
    var tr=clamp(1.22-.72*fat/G0.lim,.35,1),over=tr<.62,same=S[1]===last,f=S[2]*(G0.k[S[1]]||1)*(S[1]==="rest"?1:tr)*(same?.65:1);fat=Math.max(0,fat+S[3]);fun+=f;cost+=S[4];if(S[1]==="shop")shop++;if(same)rep++;last=S[1];days.push({fat:Math.round(fat),fun:Math.round(f),over:over,rep:same});
  });
  var kinds={};t.s.forEach(function(i){if(P.sp[i])kinds[P.sp[i][1]]=1;});
  return {sc:fun-shop*7-Math.max(0,fat-G0.lim)*.35+Object.keys(kinds).length*2.2,cost:cost,shop:shop,rep:rep,days:days,end:Math.round(fat)};
}
function tvGoal(L,t){var v=tvPlan(t).sc;return clamp(6+Math.min(v,70)*.85+Math.max(0,v-70)*.5+(roleSkill("guide")-45)*.3+(covOf("trip")-.8)*22+Math.min(6,roomLvSum("tourroom")*1.5)+(L.spec==="deep"?7:0)+(combo("tour","food")?4:0)+TVMIN[L.min].rv-(t.pr-1)*4+L.bo,5,98);}
/* 自動排：把 360 種排法全部算一次。top 0 是最好的，越大越隨便 */
function tvBest(t,L,top){
  var a=[],i,j,k,m,q={p:t.p,g:t.g};for(i=0;i<6;i++)for(j=0;j<6;j++)for(k=0;k<6;k++)for(m=0;m<6;m++){if(i===j||i===k||i===m||j===k||j===m||k===m)continue;q.s=[i,j,k,m];a.push([tvPlan(q).sc,q.s]);}
  a.sort(function(x,y){return y[0]-x[0];});return a[Math.floor((top||0)*a.length*rand(.4,1))][1].slice();
}
function tvIn(p){return TVP[p].mo.indexOf(G.month)>=0;}
function tvFx(L){return L.lk>G.day?L.lr:L.fx;}
function tvDem(L,t){var P=TVP[t.p];return P.dem*Math.pow(1.08,L.lv-1)*(tvIn(t.p)?1.25:.62)*TVPR[t.pr].g*Math.pow(clamp(t.rv,10,99)/62,1.35)*(TVGRP[t.g].mo.indexOf(G.month)>=0?1.2:1)*(.95+G.rep/300+G.brand/340)/(1+.55*L.t.filter(function(x){return x!==t&&x.p===t.p;}).length);}
function tvSeat(L){return TVSEAT*(L.spec==="mass"?1.3:1);}
function tvEach(L,t){           // 每一位客人：收多少、花多少
  var P=TVP[t.p],q=tvPlan(t),k=TVVAL[L.lv]*opsMul(.7),c=(P.c*(P.fx?tvFx(L):1)+q.cost)*(L.spec==="mass"?.92:1)*(combo("tour","inn")?.92:1);
  return {rev:P.p*TVPR[t.pr].m*TVGRP[t.g].pay*(L.spec==="deep"?1.06:1)*k,cost:n4Cost(c*k)};
}
function tvBusCost(L){return n4Cost(210*opsMul(.7));}
/* 照現在的樣子，一週大約賺多少 */
function tvNet(L,t){var D=tvDem(L,t),S=t.bus*tvSeat(L),x=Math.min(D,S),e=tvEach(L,t);return t.bus?x*(e.rev-e.cost)-tvBusCost(L)*t.bus:0;}
function tvFree(L){return L.bus-sum(L.t,function(t){return t.bus;});}
BZ.tour={
  init:function(L,start){L.nid=1;L.t=[];L.bus=start?2:1;L.fx=1;L.lk=0;L.lr=1;L.min=0;L.ch=null;L.bo=0;L.say="";L.evD=G.day+14;L.top=0;var t=tvNew(L,"town","fam");t.bus=1;L.t.push(t);},
  fix:function(L){
    L.t=L.t.filter(function(t){return isObjN4(t)&&TVP[t.p]&&t.id>0;}).slice(0,TVCAP[5]);L.t.forEach(function(t){
      if(!TVGRP[t.g])t.g="fam";if(!TVPR[t.pr])t.pr=1;if(!(Array.isArray(t.s)&&t.s.length===TVDAY&&t.s.every(function(i,x,l){return i>=0&&i<6&&l.indexOf(i)===x;})))t.s=[0,1,2,3];t.bus=clamp(Math.floor(t.bus)||0,0,TVBUS[5]);if(!(t.rv>=0&&t.rv<=100))t.rv=55;if(!(t.n>=0))t.n=0;if(t.w&&!isObjN4(t.w))t.w=null;if(typeof t.say!=="string")t.say="";});
    L.bus=clamp(Math.floor(L.bus)||1,1,TVBUS[5]);while(tvFree(L)<0){var b=L.t.filter(function(t){return t.bus;})[0];b.bus--;}L.fx=clamp(L.fx,.7,1.4);L.lr=clamp(L.lr,.7,1.4);if(!TVMIN[L.min])L.min=0;L.bo=clamp(L.bo,-15,10);L.nid=Math.max.apply(null,[L.nid||1].concat(L.t.map(function(t){return t.id+1;})));
    var C=L.ch;if(C&&!(isObjN4(C)&&TVP[C.p]&&C.seat>0&&C.sold>=0&&C.w>=0&&C.cost>=0))L.ch=null;
  },
  goal:function(L){return L.top>75;},
  duty:function(L){return {trip:sum(L.t,function(t){return t.bus;})*6.6+L.t.length*1.4+(L.ch?6:0)};},
  week:function(L){
    var R=0,C=0,B=0,S=0,cv=covOf("trip"),o=opsMul(.7);
    L.t.forEach(function(t){
      if(!t.bus){t.w=null;return;}var D=tvDem(L,t)*rand(.85,1.15)*(G.wx==="storm"?.6:1),e=tvEach(L,t),seat=tvSeat(L),x=Math.min(D,t.bus*seat)*clamp(.4+cv*.7,0,1),buses=Math.ceil(x/seat-.001),need=seat*TVMIN[L.min].min,no=0;
      if(L.min&&x<need){no=Math.round(x);x=0;buses=0;t.rv=clamp(t.rv-2.5,5,99);}else if(L.min){var lastBus=x-(buses-1)*seat;if(lastBus<need){no=Math.round(lastBus);x-=lastBus;buses--;t.rv=clamp(t.rv-.8,5,99);}}
      x=Math.round(x);var q=tvPlan(t);R+=x*e.rev;C+=x*e.cost;B+=buses*tvBusCost(L);S+=q.shop*x*3.2*opsMul(.7);
      if(x){t.n+=buses;t.rv=clamp(t.rv+(tvGoal(L,t)-t.rv)*.24+gauss()*1.2,5,99);L.top=Math.max(L.top,t.rv);G.stats.tvPax=(G.stats.tvPax||0)+x;t.say=pick(TVSAY[q.shop>1||q.shop&&t.g==="solo"?"shop":q.days.some(function(d){return d.over;})||q.end>TVGRP[t.g].lim?"tired":q.rep>1||t.rv<48?"dull":"good"]);G.rep=clamp(G.rep+(t.rv-55)*.006,0,100);}
      t.w={x:x,net:Math.round(x*(e.rev-e.cost)-buses*tvBusCost(L)),no:no};
    });
    var idle=Math.max(0,tvFree(L));bizBook("tour",[["團費",R],["購物站的回扣",S],["交通、住宿與門票",-C],["司機與油錢",-B],["店面與停車場",-(n4Cost((110+L.lv*45)*o)+idle*tvBusCost(L)*.3)]]);
    if(L.ch)tvChWeek(L);L.bo*=.7;if(chance(.2))L.say=pick(["有一位阿嬤每一團都參加。她說，在家裡沒有人幫她拍照。","遊覽車的麥克風，有草仔粿的味道。","有一團全部都叫小明，是他們自己組的。","領隊數人頭，數了三次，都多一個。後來發現是司機的兒子。"]);
    var on=L.t.filter(function(t){return t.bus&&t.w&&t.w.x;});if(on.length&&G.day>=L.evD&&!faAsked("tvlost")&&!faAsked("tvfly")){L.evD=G.day+irand(24,42);var f=on.filter(function(t){return TVP[t.p].fx;})[0];if(f&&chance(.5))bizAsk("tour","tvfly",f.id,2);else bizAsk("tour","tvlost",{t:pick(on).id,i:irand(0,TVLOST.length-1)},2);}
    if(leadOf("tour"))tvAuto(L);
  },
  month:function(L){L.fx=clamp(L.fx+rand(-.07,.07)+(1-L.fx)*.15,.78,1.3);if(leadOf("tour"))L.t.forEach(function(t){t.s=tvBest(t,L,.04);});},
  why:function(L){
    var n=tvFree(L);if(n>0)return "有 "+n+" 台遊覽車停在停車場，沒有行程。";var o=L.t.filter(function(t){return t.bus&&!tvIn(t.p);})[0];if(o)return TVP[o.p].n+"現在是淡季，可以先把車派去別的地方。";
    var b=L.t.filter(function(t){return t.bus&&t.rv<50;})[0];if(b)return TVP[b.p].n+"的評價只有 "+Math.round(b.rv)+" 分，看看哪一天太累了。";return L.fx>1.12&&L.t.some(function(t){return t.bus&&TVP[t.p].fx;})?"匯率比平常貴 "+pct(L.fx-1)+"，國外團賺得比較少。":"";
  },
  busy:function(L){return L.ch?"包機還沒有飛，先把位子賣完":"";},
  fx:function(L,q){if(q.rv)L.t.forEach(function(t){t.rv=clamp(t.rv+q.rv,5,99);});if(q.fx)L.fx=clamp(L.fx+q.fx,.78,1.3);}
};
/* 有人沒有回來集合 */
ASK.tvlost={safe:0,rush:2,title:"少了一個人",text:function(a,L){var t=tvOf(L,a.ref.t);return t?TVP[t.p].n+"團，集合時間過了二十分鐘。車上有 "+Math.max(8,Math.min(39,(t.w&&t.w.x||20)-1))+" 個人在看你，有一個位子是空的，椅子上放著一頂帽子。":"大家都回來了。";},ch:function(a,L){
  var t=tvOf(L,a.ref.t),w=TVLOST[a.ref.i]||TVLOST[0],c=n4Cost(bizUnit()*.3),k=clamp(.45+roleSkill("guide")/180,.4,.9);if(!t)return N4_NO;
  return [{t:"領隊去找，司機帶大家先去吃冰",sub:"花 "+fmtMoney(c)+"，評價 +4",fn:function(){bizPay("tour",c,"請大家吃冰");t.rv=clamp(t.rv+4,5,99);G.stats.tvFind=(G.stats.tvFind||0)+1;return "找到了，他"+w+"。全車的人拍手，他很不好意思地鞠躬";}},
    {t:"請大家一起去找",sub:pct(k)+" 很快就找到",fn:function(){if(chance(k)){t.rv=clamp(t.rv+6,5,99);G.stats.tvFind=(G.stats.tvFind||0)+1;return "他"+w+"。後來這一團每年都辦同學會";}t.rv=clamp(t.rv-6,5,99);return "找到他的時候，又少了三個人";}},
    {t:"留一張紙條，準時出發",sub:"不花錢，評價 −7",fn:function(){t.rv=clamp(t.rv-7,5,99);return "他自己坐計程車追上來。那天的車上，沒有人唱歌";}}];}};
/* 飛機不飛了 */
ASK.tvfly={safe:0,rush:1,title:"飛機今天不飛",text:function(a,L){var t=tvOf(L,a.ref);return t?TVP[t.p].n+"團全部卡在機場。廣播說「天氣因素」，窗外的天氣很好。有一位客人已經把行李箱打開，開始煮泡麵。":"飛機已經飛了。";},ch:function(a,L){
  var t=tvOf(L,a.ref),c=t?n4Cost(TVP[t.p].p*TVVAL[L.lv]*opsMul(.7)*2.2):0;if(!t)return N4_NO;
  return [{t:"幫大家找飯店，明天再飛",sub:"花 "+fmtMoney(c)+"，評價 +3",fn:function(){bizPay("tour",c,"臨時住宿");t.rv=clamp(t.rv+3,5,99);return "半夜的飯店大廳，三十個人穿著拖鞋在玩撲克牌";}},{t:"改搭別家的，飛三個小時去轉機",sub:"花 "+fmtMoney(c*1.7)+"，準時到，評價 +8",fn:function(){bizPay("tour",c*1.7,"改搭別家班機");t.rv=clamp(t.rv+8,5,99);return "轉機的城市沒有人去過。大家說，那裡的橘子汁最好喝";}},{t:"在機場等",sub:"不花錢，評價 −9",fn:function(){t.rv=clamp(t.rv-9,5,99);return "等了十四個小時。泡麵那位客人，最後分給了全團的人";}}];}};

/* ---------- 包機（4 級）：先把位子全部買下來，再慢慢賣 ---------- */
function tvChCost(L,p){return Math.round(n4Cost(TVP[p].c*TVVAL[L.lv]*120*.82*opsMul(.7))/100)*100;}
function tvChBlock(L,p){var P=TVP[p];if(L.lv<4)return "事業 4 級才能包機";if(!P||!P.fx||P.lv>L.lv)return "這裡不用包機";if(L.ch)return "一次只能包一架";return G.money<tvChCost(L,p)?"資金不足":"";}
function tvCharter(p){var L=bizL("tour"),e=tvChBlock(L,p);if(e)return e;var c=tvChCost(L,p);bizPay("tour",c,"包機");L.ch={p:p,seat:120,sold:0,w:6,cost:c,off:0};return "";}
function tvChRate(L){var C=L.ch,r=L.t.filter(function(t){return t.p===C.p;})[0];return 22*(tvIn(C.p)?1.25:.62)*(C.off?1.8:1)*(r?clamp(r.rv/60,.6,1.5):.8)*(.8+G.rep/250);}
function tvChWeek(L){
  var C=L.ch,n=Math.min(C.seat-C.sold,Math.round(tvChRate(L)*rand(.75,1.25)));C.sold+=n;C.w--;if(n)bizInc("tour",n*TVP[C.p].p*TVVAL[L.lv]*opsMul(.7)*(C.off?.74:1),false,"包機的位子");
  if(C.w>0&&C.sold<C.seat)return;L.ch=null;var ok=C.sold>=C.seat;if(ok)G.stats.tvFull=(G.stats.tvFull||0)+1;bizXp("tour",3+C.sold/12);HOOK.log("飛"+TVP[C.p].n+"的包機起飛了，坐了 "+C.sold+"／"+C.seat+" 位"+(ok?"，一個空位都沒有！":""),C.sold>C.seat*.7?"good":"");
}
function tvChOff(){var L=bizL("tour");if(L.ch)L.ch.off=L.ch.off?0:1;return "";}

/* ---------- 玩家可以做的事 ---------- */
function tvAddCost(p){return Math.round(n4Cost((900+TVP[p].p*5)*opsMul(.7))/100)*100;}
function tvAddBlock(p){var L=bizL("tour"),P=TVP[p];if(!P)return "沒有這個地方";if(P.lv>L.lv)return "事業 "+P.lv+" 級";if(L.t.length>=TVCAP[L.lv])return "最多 "+TVCAP[L.lv]+" 條行程，先收掉一條";return G.money<tvAddCost(p)?"資金不足":"";}
function tvAdd(p){var e=tvAddBlock(p);if(e)return e;var L=bizL("tour"),t=tvNew(L,p,TVGRP_K.slice().sort(function(a,b){return (TVGRP[b].mo.indexOf(G.month)>=0)-(TVGRP[a].mo.indexOf(G.month)>=0);})[0]);bizPay("tour",tvAddCost(p),"踩線勘查");if(tvFree(L)>0)t.bus=1;L.t.push(t);bizXp("tour",1.5);return "";}
function tvDrop(id){var L=bizL("tour");if(L.t.length<2)return "至少要留一條行程";L.t=L.t.filter(function(t){return t.id!==+id;});return "";}
function tvBusBuy(){var L=bizL("tour"),c=tvBusPrice(L);if(L.bus>=TVBUS[L.lv])return "最多 "+TVBUS[L.lv]+" 台車，事業升級才能再買";if(G.money<c)return "資金不足";bizPay("tour",c,"買遊覽車");L.bus++;bizXp("tour",2);return "";}
function tvBusPrice(L){return Math.round(n4Cost(15000*Math.pow(1.12,L.bus-1)*opsMul(.7))/100)*100;}
function tvBusSet(id,d){var L=bizL("tour"),t=tvOf(L,id);if(!t)return "";if(d>0&&tvFree(L)<1)return "沒有空的車了";t.bus=Math.max(0,t.bus+(d>0?1:-1));return "";}
/* 第 d 天改去景點 i。如果那個景點排在別天，就兩天對調 */
function tvSpot(id,d,i){var L=bizL("tour"),t=tvOf(L,id);if(!t||!(d>=0&&d<TVDAY)||!TVP[t.p].sp[i])return "";var j=t.s.indexOf(+i);if(j>=0)t.s[j]=t.s[d];t.s[d]=+i;return "";}
function tvGrpSet(id,g){var t=tvOf(bizL("tour"),id);if(t&&TVGRP[g])t.g=g;return "";}
function tvPrice(id,v){var t=tvOf(bizL("tour"),id);if(t&&TVPR[v])t.pr=+v;return "";}
function tvHelp(id){var L=bizL("tour"),t=tvOf(L,id);if(t)t.s=tvBest(t,L,.06);return "";}
function tvMin(v){if(TVMIN[v])bizL("tour").min=+v;return "";}
function tvLockCost(L){return Math.round(n4Cost(bizUnit()*(.5+L.lv*.35))/10)*10;}
function tvLock(){var L=bizL("tour"),c=tvLockCost(L);if(L.lk>G.day)return "已經鎖住了，還有 "+(L.lk-G.day)+" 天";if(G.money<c)return "資金不足";bizPay("tour",c,"先換好外幣");L.lk=G.day+84;L.lr=L.fx;return "";}
/* 把車派到最賺的行程 */
function tvAuto(L){L=L||bizL("tour");L.t.forEach(function(t){t.bus=0;});for(var n=L.bus;n>0;n--){var b=null,bv=0;L.t.forEach(function(t){var a=tvNet(L,t);t.bus++;var d=tvNet(L,t)-a;t.bus--;if(d>bv){bv=d;b=t;}});if(!b)break;b.bus++;}if(!L.t.some(function(t){return t.bus;})&&L.t.length)L.t.slice().sort(function(a,b){return tvDem(L,b)-tvDem(L,a);})[0].bus=1;return "";}
