/* 機器人玩家：行業專屬玩法（旅宿、餐飲、農場）。接在 bot-biz.js 後面。
   先照教學蓋好核心空間、開張，之後看哪裡卡住就補哪裡：缺人補人、滿了就多蓋 */
var _ndDay=botDay;botDay=function(){
  var k=v2co();if(!k)return _ndDay();var L=v2L(k);
  if(!L.open){indSteps(k).forEach(function(x){for(var i=x.have;i<x.n;i++)if(x.s.i)autoItem(x.s.i,1);else{var e=autoRoom(x.s.r);if(e)BOTERR.push(x.s.r+" "+e);}});var e=indOpen(k);if(e)BOTERR.push("開張 "+e);}
  if(!canStageUp()&&G.money>indBotRes()*2.5+STAGES[G.stage+1].fee&&(!G.lastReport||G.lastReport.income>G.lastReport.exp||G.money>botCosts()*6))stageUp();botOffers();botMoney();if(G.money<botCosts()*5)G.policy.perks=Math.min(G.policy.perks,1);botOrder();if(G.stage>=1&&!BIZBOT.plain&&G.money>botCosts()*4){botAdv();botResearch();}
  if(G.dow===1&&typeof BIZACT!=="undefined"&&BIZACT[k]){var rich=G.money-botCosts()*3.5;if(rich>0)BIZACT[k](L,rich);}
  if(G.dow<5){indBotHire(k,L);indBotBuild(k,L);if(k==="inn"&&!BIZBOT.plain&&!BIZBOT.noih)ihBot(L);if(L.ff&&!BIZBOT.plain&&!BIZBOT.noff)ffBot(L);}
  if(L.lv>=5&&!L.spec)setSpec(k,Object.keys(BIZ[k].spec)[0]);
};
function indBotRes(){return Math.max(8000,botCosts()*(G.stage?2:1.2));}
/* 證照延後：付完還要留 2 份保留金才申請，不要一到事業 2 級就把周轉金花掉 */
function indBotLic(id){var k=v2co(),x=CFG[k]&&CFG[k].licenses.filter(function(q){return q.id===id;})[0];if(x&&G.money-x.cost<indBotRes()*2)return "先存錢";return licGo(id);}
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
/* 新行業通用機器人：核心職位隨規模補人，專屬空間依序蓋 */
["build","ship","toy","esport","cyber","edu","vet","space"].forEach(function(k){
  IBWANT[k]=function(L){var w={},n=Math.max(3,G.staff.length);CFG[k].roles.forEach(function(r){if(r.layer==="core")w[r.id]=Math.max(1,Math.ceil(n/10));else if(r.layer==="support"&&r.name&&G.stage>=1)w[r.id]=1;});return w;};
});
function indBotHire(k,L){
  ihBotStaff();
  var w=IBWANT[k](L),op=openRoles(),res=indBotRes();w.sal=G.staff.length>=5?Math.ceil(G.staff.length*.08):0;w.mkt=G.staff.length>=8?1:0;
  var ns=STAGES[G.stage+1];if(ns&&G.staff.length<ns.staff&&G.money>botCosts()*2.5){var c0=CFG[k].start.need[1];w[c0]=Math.max(w[c0]||0,k==="inn"?staffOf(c0).length:0)+1;}                  // 升級差幾個人就先多請
  var R0=G.lastReport;if(!R0||G.staff.length<Math.max(6,Math.floor(R0.income/6000))||G.money>botCosts()*10)Object.keys(w).some(function(r){
    if(staffOf(r).length>=w[r]||op.indexOf(r)<0||hireCapped())return false;var c=G.cands.filter(function(x){return x.role===r;}).sort(function(a,b){return b.skill/b.wage-a.skill/a.wage;})[0];
    var R=G.lastReport,p=R?R.income-R.exp:0;if(!c||G.money-hireFee(c)-c.wage*1.2<res||!(p>c.wage*1.5||G.money>botCosts()*8||G.staff.length<4)||ROLES[r].out!==ROLES[CFG[k].start.need[0]].out&&indRole(r).layer!=="core"&&!(p>c.wage*.8||G.money>botCosts()*4))return false;return !hire(c.id);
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
  inn:function(L){var o=[];if(L.wr>30)innFix();if(!indLic("hotel"))indBotLic("hotel");else if(!indLic("fire")&&L.rooms>=11)indBotLic("fire");if(L.occ>.55&&innAll().length<innCapL())o.push("guest");if(L.rooms>=5)o.push("fixroom");if(L.rooms>=6)o.push("laundry","bfroom");if(L.rooms>=8)o.push("gift");if(L.rooms>=10)o.push("spa","banq");return o;},
  food:function(L){var o=[],t=L.t;if(!indLic("hyg"))indBotLic("hyg");else if(!indLic("fac"))indBotLic("fac");if(t&&t.neck==="seat"&&t.lost>5&&covOf("srv")>.6)o.push("dining");o.push("fcold","washr","takeo");if(L.lv>=2)o.push("waita","rdkit");if(L.shops.length>5)o.push("ckit");["rail","block","mall","street","cloud"].some(function(q){return shopCost(q)<(G.money-indBotRes())*.6&&!foodOpen(q);});if(L.fm<.05)fdAd();if(roomsOf("rdkit").length)foodNew();return o;},
  farm:function(L){var o=[];if(!indLic("gh"))indBotLic("gh");L.f.forEach(function(f){f.nx=f.so<38?"bean":"auto";});L.ch=roomsOf("stall").length?2:0;if(covOf("gro")>.7&&G.money>indBotRes()+1500&&L.f.length<40)autoItem("field",1);o.push("packr","barn","coldw","stall");if(indLic("gh")||!roomsOf("ghouse").length)o.push("ghouse");o.push("agtour","procs");return o;}
};
["build","ship","toy","esport","cyber","edu","vet","space"].forEach(function(k){
  IBROOM[k]=function(L){if(L.lv>=2)CFG[k].licenses.forEach(function(x){if(!x.auto&&!indLic(x.id))indBotLic(x.id);});return L.lv>=2?CFG[k].rooms.filter(function(r){return r.name&&r.layer!=="core";}).map(function(r){return r.id;}):[];};
});
function indBotBuild(k,L){
  if(G.dow!==2)return;var res=indBotRes(),l=IBROOM[k](L),i;
  for(i=0;i<l.length;i++){var t=l[i],multi={guest:1,dining:1,ghouse:1}[t];if(ROOMS[t].stage>G.stage||!multi&&botHas(t)||t==="ghouse"&&roomsOf(t).length>4||t==="dining"&&roomsOf(t).length>5)continue;if(G.money-indCost(t)<res*2)continue;if(!indBotRoom(t))return;}
  PLOT_KEYS.some(function(q){var r=G.rooms[q];if(!r||r.build||r.type==="open"||r.type==="boss"||roomPow(q)>=1.6)return false;var c=roomCalc(q,r.type).plus.filter(function(x){return x.have<x.n&&!(BD.ITEMS[x.id].deco);}).sort(function(a,b){return BD.ITEMS[a.id].cost-BD.ITEMS[b.id].cost;});return c.slice(0,3).some(function(x){return G.money-BD.ITEMS[x.id].cost>res*1.5&&botPut(q,[x.id],res*1.5);});});
}
/* 旅宿：設施、服務方案、創新、認證、供應商。一天最多花一筆 */
function ihBot(L){
  var ok=function(c){return G.money-c>indBotRes()*1.2;};if(roomsOf("bfroom").length&&!L.lic.food)indBotLic("food");if(roomsOf("spa").length&&!L.lic.spring)indBotLic("spring");
  if(G.dow===1){IHTYPE.forEach(function(g){if(ihCount(g))L.tp[g].p=ihBest(L,g);});IHSU_KEYS.forEach(function(k){ihNeg(k);});}
  ihcBot(L,ok);G.biz.todo.filter(function(a){return a.kind==="ihtrial";}).forEach(function(a){askDo(a.id,0);});
  var id=IHIN_KEYS.filter(function(x){return !ihInBlock(L,x)&&ok(ihInCost(x));}).sort(function(a,b){return IHIN[a].pt-IHIN[b].pt;})[0];if(id&&!ihInGo(id))return;
  Object.keys(IHCT).some(function(k){return ok(ihU(IHCT[k].c))&&!ihCtGo(k);});if(ihLow()&&!(L.rk.sale>G.day)&&ok(ihU(IHRK.sale.c)))ihRkGo("sale");
  var S=ihShare(L,false),s=IHSV_KEYS.filter(function(k){return !ihSvBlock(L,k,1)&&ok(ihSvCost(k,1));}).sort(function(a,b){function v(k){return sum(IHSV[k].like,function(q){return S[q];})*IHSV[k].p;}return v(b)-v(a);})[0];if(s&&!ihSvGo(s,1))return;
  IHTYPE.some(function(g){return ihCount(g)&&IHAM_KEYS.slice().sort(function(a,b){function v(k){return sum(IHAM[k].like,function(q){return S[q]*IHSEG[q].like[g];})/IHAM[k].c;}return v(b)-v(a);}).some(function(a){return !ihAmBlock(L,g,a)&&ok(ihAmCost(L,g,a))&&!ihAmGo(g,a);});});
}
/* 旅宿的競爭和班表。BIZBOT.nocp 是完全不用 */
function ihcBot(L,ok){
  var B=G.biz.todo.filter(function(a){return a.kind==="ihbid";})[0];if(BIZBOT.nocp){if(B)askDo(B.id,IHBP.length);return;}
  if(B)askDo(B.id,1);if(!L.sh.on)ihsToggle();else if(G.dow===0)ihsAuto(L);ihcReSet(2);ihcAdSet(L.ota&&ok(ihcAdCost(L,1)*8)?1:0);
  IHMV_KEYS.some(function(m){return m!=="cut"&&(m!=="kol"||L.rv>=60)&&!ihcMvBlock(L,m)&&ok(ihcMvCost(m)*2)&&!ihcMvGo(m);});
  if(L.cp.du){if(ok(ihU(IHDU.push)*3))ihcPush();}else if(ok(ihcDuCost()*3)){var b=L.nb.map(function(x,i){return [i,ihcLead(L,x),x];}).filter(function(x){return x[1]>=3&&!ihcDuBlock(L,x[2]);}).sort(function(x,y){return y[2].rv-x[2].rv;})[0];if(b)ihcDuGo(b[0]);}
}
/* 餐飲和農場：升級、招牌菜或加工品、商標、認證、定位、競爭手段、通路客戶、契作農家。一天最多花一筆 */
function ffBot(L){
  var k=ffK(),D=FF[k],X=L.ff,ok=function(c){return G.money-c>indBotRes()*(G.stage?1.2:3);};
  G.biz.todo.filter(function(a){return a.kind==="fftrial";}).forEach(function(a){askDo(a.id,0);});if(G.dow===1){Object.keys(D.su).forEach(function(s){ffNeg(s);});X.gd.forEach(function(g){if(g.q<58&&ok(ffGdUpCost(g)))ffGdUp(g.k);});}
  var t=Object.keys(D.tree).filter(function(x){return !ffTreeBlock(L,x)&&ok(ffTreeCost(x));}).sort(function(a,b){return D.tree[a].pt-D.tree[b].pt;})[0];if(t&&!ffTreeGo(t))return;
  if(X.tag==="none"&&ok(ffU(900)*2)&&!ffTagGo(k==="food"?"home":L.how>=1?"eco":"fresh"))return;
  var g=(k==="food"?L.menu:Object.keys(D.gd)).filter(function(x){return !ffGdBlock(L,x,1)&&ok(ffGdCost(x,1));})[0];if(g&&(k==="food"||X.raw>30)&&!ffGdGo(g,1))return;
  if(Object.keys(D.ct).some(function(c){return ok(ffU(D.ct[c].c))&&!ffCtGo(c);}))return;if(Object.keys(D.mk).some(function(m){return ok(ffMkCost(m)*2)&&!ffMkGo(m);}))return;
  if(k==="farm"){if(Object.keys(D.ac).some(function(a){return ffAcFill(L)>.95&&sum(L.f,function(f){return f.c?1:0;})>=4&&!ffAcBlock(L,a)&&ok(ffAcCost(a))&&ffAcP(L,a)>.4&&!ffAcGo(a);}))return;if(X.pf<ffPfSpan()&&ok(ffPfCost())&&!ffPfGo())return;}
  X.nb.some(function(b,i){return G.dow===3&&b.rel>=30&&!ffNaBlock(L,b,"pact")&&!ffNaGo(i,"pact")||G.dow===3&&b.rel<30&&!ffNaBlock(L,b,"eat")&&ok(ffNaCost(L,b,"eat")*4)&&!ffNaGo(i,"eat");});
  if(L.t&&L.t.neck==="guest")["fest","plat"].some(function(m){return !ffMvBlock(L,m)&&ok(ffMvCost(m)*2)&&!ffMvGo(m);});
}
