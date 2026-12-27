/* 機器人玩家：行業專屬玩法（旅宿、餐飲、農場）。接在 bot-biz.js 後面。
   先照教學蓋好核心空間、開張，之後看哪裡卡住就補哪裡：缺人補人、滿了就多蓋 */
var _ndDay=botDay;botDay=function(){
  var k=v2co();if(!k)return _ndDay();var L=v2L(k);
  if(!L.open){indSteps(k).forEach(function(x){for(var i=x.have;i<x.n;i++)if(x.s.i)autoItem(x.s.i,1);else{var e=autoRoom(x.s.r);if(e)BOTERR.push(x.s.r+" "+e);}});var e=indOpen(k);if(e)BOTERR.push("開張 "+e);}
  if(!canStageUp()&&G.money>indBotRes()+STAGES[G.stage+1].fee)stageUp();botOffers();botMoney();botOrder();if(G.stage>=1&&!BIZBOT.plain){botAdv();if(G.stage>=1)botResearch();}
  if(G.dow<5){indBotHire(k,L);indBotBuild(k,L);if(k==="inn"&&!BIZBOT.plain&&!BIZBOT.noih)ihBot(L);}
  if(L.lv>=5&&!L.spec)setSpec(k,Object.keys(BIZ[k].spec)[0]);
};
function indBotRes(){return Math.max(3500,botCosts()*(G.stage?1:.55));}
/* 旅宿的訂單：有房間就接。快要滿額的時候，先蓋員工休息室、放更衣櫃 */
var _ndOffers=botOffers;botOffers=function(){if(v2L("inn")&&v2co()==="inn")G.offers.slice().forEach(function(o){if(o.st&&!offerBlock(o)&&!ihOrdOver(o))acceptOffer(o.id);});_ndOffers();};
function ihBotStaff(){
  if(v2co()!=="inn"||!v2L("inn").open||ihHeads()<ihCap())return;var res=indBotRes();
  if(roomsOf("staffrm").some(function(k){return botPut(k,["locker"],res*.4);}))return;if(G.dow===2&&G.money-indCost("staffrm")>res*.4&&!PLOT_KEYS.some(function(k){return G.rooms[k]&&G.rooms[k].type==="staffrm"&&G.rooms[k].build;}))indBotRoom("staffrm");
}
function indBotSeat(r){return !deskless(r)||ROOM_KEYS.some(function(t){return ROOMS[t].ind===v2co()&&ROOMS[t].office&&ROOMS[t].roles.indexOf(r)>=0&&roomsOf(t).length;});}
/* 一個職位想要幾個人 */
var IBWANT={
  inn:function(L){return {maid:Math.max(1,Math.ceil(L.rooms*Math.max(.55,L.occ)*INN_PT/28)),recep:Math.ceil((4+L.rooms*1.7)/36),resv:L.rooms>=3?Math.ceil((4+L.rooms*.9)/40):0,fixer:L.rooms>=5?1+Math.floor(L.rooms/22):0,bfcook:roomsOf("bfroom").length?1:0,nite:L.rooms>=8?1:0,innmgr:L.rooms>=10?1:0,innbr:G.stage>=2?1:0};},
  food:function(L){var t=L.t,g=t?Math.max(t.lu.d+t.di.d,40):40;return {hchef:1,cook:t&&t.neck==="cook"?staffOf("cook").length+1:Math.max(0,Math.ceil(g*.42/30)-1),waiter:Math.max(1,Math.ceil(g*.45/36)-staffOf("cashr").length),cashr:1,barten:g>50?1:0,buyer:1,fstore:g>120?1:0,dishw:1,rider:1,smgr:L.lv>=2?1+Math.floor(L.shops.length/12):0,amgr:Math.ceil(Math.max(0,L.shops.length-2)/7),fdbr:G.stage>=2?1:0,rdchef:1};},
  farm:function(L){var n=sum(L.f,function(f){return f.gh?.55:1;});return {farmer:Math.max(1,Math.ceil(n*4.2/30)),picker:Math.max(1,Math.ceil(n*3.4/32)),agron:Math.max(1,Math.ceil(n*1.9/36)),fwh:1,fdrv:1,fsale:1,fmech:1,farmgr:n>10?1:0,farmbr:G.stage>=1?1:0};}
};
function indBotHire(k,L){
  ihBotStaff();
  var w=IBWANT[k](L),op=openRoles(),res=indBotRes();w.sal=G.staff.length>=5?Math.ceil(G.staff.length*.08):0;w.mkt=G.staff.length>=8?1:0;
  var ns=STAGES[G.stage+1];if(ns&&G.staff.length<ns.staff&&G.money>botCosts()*2.5){var c0=CFG[k].start.need[1];w[c0]=Math.max(w[c0]||0,k==="inn"?staffOf(c0).length:0)+1;}                  // 升級差幾個人就先多請
  Object.keys(w).some(function(r){
    if(staffOf(r).length>=w[r]||op.indexOf(r)<0||hireCapped())return false;var c=G.cands.filter(function(x){return x.role===r;}).sort(function(a,b){return b.skill/b.wage-a.skill/a.wage;})[0];
    var R=G.lastReport,p=R?R.income-R.exp:0;if(!c||G.money-hireFee(c)-c.wage*1.2<res||ROLES[r].out!==ROLES[CFG[k].start.need[0]].out&&indRole(r).layer!=="core"&&!(p>c.wage*.8||G.money>botCosts()*4))return false;return !hire(c.id);
  });
  if(seatNeed().length){var P=seatPlan();if(P.put&&G.money-P.cost>res*.4)seatGo();if(seatNeed().length){var s=seatNeed()[0],t=ROOM_KEYS.filter(function(q){return ROOMS[q].ind===k&&ROOMS[q].office&&ROOMS[q].roles.indexOf(s.role)>=0&&ROOMS[q].stage<=G.stage;})[0];if(t&&deskless(s.role)&&!(t==="ihall"&&roomsOf(t).length>1)&&G.money-indCost(t)>res*.4)indBotRoom(t);}}
}
var IBFAIL={},_ndRun=runBot;runBot=function(o){IBFAIL={};return _ndRun(o);};
function indBotRoom(t){
  if(v2co()!=="inn")return indBotRoom2(t);var x=IBFAIL[t];if(x&&G.day-x<35&&G.day>=x)return "剛試過";     // 土地滿了就過一陣子再試，不要每週重試
  var e=indBotRoom2(t);if(e)IBFAIL[t]=G.day;return e;
}
function indBotRoom2(t){var e=autoRoom(t);if(e&&/地/.test(e)){if(!botLand(indBotRes()))return e;e=autoRoom(t);}if(e)BOTERR.push(G.day+" "+t+" "+e);return e;}
var IBROOM={
  inn:function(L){var o=[];if(L.wr>30)innFix();if(!indLic("hotel"))licGo("hotel");else if(!indLic("fire")&&L.rooms>=11)licGo("fire");if(L.occ>.55&&innAll().length<innCapL())o.push("guest");if(L.rooms>=5)o.push("fixroom");if(L.rooms>=6)o.push("laundry","bfroom");if(L.rooms>=8)o.push("gift");if(L.rooms>=10)o.push("spa","banq");return o;},
  food:function(L){var o=[],t=L.t;if(!indLic("hyg"))licGo("hyg");else if(!indLic("fac"))licGo("fac");if(t&&t.neck==="seat"&&t.lost>5&&covOf("srv")>.6)o.push("dining");o.push("fcold","washr","takeo");if(L.lv>=2)o.push("waita","rdkit");if(L.shops.length>5)o.push("ckit");["rail","block","mall","street","cloud"].some(function(q){return shopCost(q)<(G.money-indBotRes())*.6&&!foodOpen(q);});if(L.fm<.05)fdAd();if(roomsOf("rdkit").length)foodNew();return o;},
  farm:function(L){var o=[];if(!indLic("gh"))licGo("gh");L.f.forEach(function(f){f.nx=f.so<38?"bean":"auto";});L.ch=roomsOf("stall").length?2:0;if(covOf("gro")>.7&&G.money>indBotRes()+1500&&L.f.length<40)autoItem("field",1);o.push("packr","barn","coldw","stall");if(indLic("gh")||!roomsOf("ghouse").length)o.push("ghouse");o.push("agtour","procs");return o;}
};
function indBotBuild(k,L){
  if(G.dow!==2)return;var res=indBotRes(),l=IBROOM[k](L),i;
  for(i=0;i<l.length;i++){var t=l[i],multi={guest:1,dining:1,ghouse:1}[t];if(ROOMS[t].stage>G.stage||!multi&&botHas(t)||t==="ghouse"&&roomsOf(t).length>4||t==="dining"&&roomsOf(t).length>5)continue;if(G.money-indCost(t)<res)continue;if(!indBotRoom(t))return;}
  PLOT_KEYS.some(function(q){var r=G.rooms[q];if(!r||r.build||r.type==="open"||r.type==="boss"||roomPow(q)>=1.6)return false;var c=roomCalc(q,r.type).plus.filter(function(x){return x.have<x.n&&!(BD.ITEMS[x.id].deco);}).sort(function(a,b){return BD.ITEMS[a.id].cost-BD.ITEMS[b.id].cost;});return c.slice(0,3).some(function(x){return G.money-BD.ITEMS[x.id].cost>res*1.5&&botPut(q,[x.id],res*1.5);});});
}
/* 旅宿：設施、服務方案、創新、認證、供應商。一天最多花一筆 */
function ihBot(L){
  var ok=function(c){return G.money-c>indBotRes()*1.2;};if(roomsOf("bfroom").length&&!L.lic.food)licGo("food");if(roomsOf("spa").length&&!L.lic.spring)licGo("spring");
  if(G.dow===1){IHTYPE.forEach(function(g){if(ihCount(g))L.tp[g].p=ihBest(L,g);});IHSU_KEYS.forEach(function(k){ihNeg(k);});}
  G.biz.todo.filter(function(a){return a.kind==="ihtrial";}).forEach(function(a){askDo(a.id,0);});
  var id=IHIN_KEYS.filter(function(x){return !ihInBlock(L,x)&&ok(ihInCost(x));}).sort(function(a,b){return IHIN[a].pt-IHIN[b].pt;})[0];if(id&&!ihInGo(id))return;
  Object.keys(IHCT).some(function(k){return ok(ihU(IHCT[k].c))&&!ihCtGo(k);});if(ihLow()&&!(L.rk.sale>G.day)&&ok(ihU(IHRK.sale.c)))ihRkGo("sale");
  var S=ihShare(L,false),s=IHSV_KEYS.filter(function(k){return !ihSvBlock(L,k,1)&&ok(ihSvCost(k,1));}).sort(function(a,b){function v(k){return sum(IHSV[k].like,function(q){return S[q];})*IHSV[k].p;}return v(b)-v(a);})[0];if(s&&!ihSvGo(s,1))return;
  IHTYPE.some(function(g){return ihCount(g)&&IHAM_KEYS.slice().sort(function(a,b){function v(k){return sum(IHAM[k].like,function(q){return S[q]*IHSEG[q].like[g];})/IHAM[k].c;}return v(b)-v(a);}).some(function(a){return !ihAmBlock(L,g,a)&&ok(ihAmCost(L,g,a))&&!ihAmGo(g,a);});});
}
