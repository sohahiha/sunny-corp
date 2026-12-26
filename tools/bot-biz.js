/* 機器人玩家：會經營「事業」的部分。接在 bot.js 後面，只有開局選了別種公司（或加開事業線）才會用到。
   純事業玩法：不做軟體產品，靠案子和自己的店、藝人、模型往上升級，用來檢查每一種公司都活得下去 */
var _zDaily=botDailyOut;botDailyOut=function(t){var o=_zDaily(t),n=G.biz&&G.biz.need[t]||0;return n?Math.max(o*.2,o-n):o;};
var _zProd=botProducts;botProducts=function(){if(!bizKeys().length||BIZBOT.soft)return _zProd();if(liveProducts().some(function(p){return dailyRev(p)*28>campaignCost(0)*20;}))botCare();};
var BIZBOT={soft:0};
/* 每個職位現在有多忙：每天要顧的＋手上的案子＋桌上的案子 */
function bizPress(t){
  var d=G.biz.need[t]||0;G.projects.forEach(function(p){d+=needLeft(p,t)/Math.max(6,p.left||20);});
  d+=.3*sum(G.offers.filter(function(o){return o.biz&&o.need[t];}),function(o){return o.need[t]/Math.max(8,o.days);});return d/Math.max(8,_zDaily(t));
}
var _zHire=botHire;botHire=function(){
  if(!bizKeys().length)return _zHire();if(G.staff.length>=6&&G.dow%2)return;
  var reserve=Math.max(9000,botCosts()*1.2);if(totalSeats()<=seatedStaff().length||hireCapped())return;
  var team={};bizKeys().forEach(function(k){BIZ[k].team.forEach(function(r){team[r]=1;});});CONTRACT_TYPES.forEach(function(c){if(c.biz&&tplOpen(c))Object.keys(c.need).forEach(function(t){ROLE_KEYS.forEach(function(r){if(ROLES[r].out===t&&!ROLES[r].support&&["wrk","agt","mle","crew","farmer","drv","vetd","rkt","hagt","muse","guide","toym","eng","des","mkt","sup","sal"].indexOf(r)>=0)team[r]=1;});});});
  if(G.staff.length>=5&&staffOf("sal").length<G.staff.length*.1)team={sal:1};
  var l=openRoles().filter(function(r){return team[r];}),best=null,bp=-1;l.forEach(function(r){var p=r==="sal"&&!bizL("consult")?(staffOf("sal").length<Math.max(1,G.staff.length*.12)?.95:.3):bizPress(ROLES[r].out);if(p>bp&&G.cands.some(function(c){return c.role===r;})){bp=p;best=r;}});
  if(STRAT.adv&&G.staff.length>12&&G.dow===4){var tg={};ROLE_BASE.forEach(function(r){tg[r]=0;});botSupportTarget(tg);var s=Object.keys(tg).filter(function(r){return tg[r]>0&&staffOf(r).length<tg[r]*G.staff.length&&G.cands.some(function(c){return c.role===r;});})[0];if(s){best=s;bp=1;}}
  if(!best||bp<.72)return;
  var c=G.cands.filter(function(x){return x.role===best;}).sort(function(a,b){return (b.skill+b.pot*.3)/b.wage-(a.skill+a.pot*.3)/a.wage;})[0],prof=G.lastReport?G.lastReport.income-G.lastReport.exp:0;
  if(G.money-hireFee(c)-c.wage*3>reserve&&(prof>c.wage*.5||G.money>botCosts()*4||G.staff.length<5))hire(c.id);
};
var _zBuild=botBuild;botBuild=function(){
  _zBuild();if(!bizKeys().length||G.dow!==2)return;var rich=Math.max(20000,botCosts()*2),w=[];
  bizKeys().forEach(function(k){(BIZROOM[k]||[]).forEach(function(r){w.push(r);});});
  for(var i=0;i<w.length;i++){var t=w[i];if(!ROOMS[t]||botHas(t)||ROOMS[t].stage>G.stage||G.money-roomCost(t,1)<=rich)continue;var k=botSpace(t,rich);if(k&&!canBuildRoom(k,t)&&G.money-roomCost(t,1)>rich){buildRoom(k,t);botPut(k,needList(k,t),rich*.4);if(ROOMS[t].office)botDesks(k,6,rich);return;}}
};
var BIZROOM={build:["siteoffice","warehouse"],talent:["agency","rehearse"],aico:["modellab","server"],event:["warehouse"],food:["testkit"],shop:["warehouse"],consult:["meeting"],film:["editroom","agency"],cyber:["seccenter"],edu:["classroom"],esport:["esroom","agency"],inn:["siteoffice"],farm:["greenroom"],ship:["dispatch","warehouse"],vet:["petroom"],space:["cleanroom"],realty:["houseroom"],music:["recstudio"],tour:["tourroom"],toy:["toyroom","warehouse"]};
var BIZACT={
  build:function(L,rich){if(G.draw.off.length&&staffOf("des").length)drGive(G.draw.off[0].b);if(L.td)tdBid(2);if(L.lv>=5&&!L.ab&&covOf("con")>.8&&staffOf("wrk").length>7)abGo(L.abn%6);if(L.safe<70)workSafe();Object.keys(WEQ).forEach(function(k){if(!L.eq[k]&&WEQ[k].cost<rich*.25)workEq(k);});Object.keys(WDEV).forEach(function(k){if(WDEV[k].cost<G.money*.3)devStart(k,1);});},
  talent:function(L,rich){if(L.lv>=3){var fr=L.art.filter(function(a){return !a.off&&!tgIn(L,a.id);}).sort(function(a,b){return b.fans-a.fans;}).slice(0,3).map(function(a){return a.id;});if(!tgBlock(L,fr))tgMake(fr);L.gp.forEach(function(g){g.do=g.b<45?"meal":g.w%3?"film":"show";});var ga=L.art.filter(function(a){return !tgdBlock(L,a);}).sort(function(a,b){return b.fans-a.fans;})[0];if(ga)tgdMake(ga.id,"badge",1);if(L.lv>=5){var oa=L.art.filter(function(a){return !tovBlock(L,a);})[0];if(oa)tovGo(oa.id,Object.keys(TOUT).sort(function(x,y){return tovFit(oa,y)-tovFit(oa,x);})[0]);}}if(L.cand.length&&L.art.length<artCap(L)&&covOf("tal")>.7){var a=L.cand.slice().sort(function(x,y){return y.gs+Math.log(y.fans+500)*8-x.gs-Math.log(x.fans+500)*8;})[0];if(signFee(a)<rich*.4)signArt(a.id,.4,2);}
    if(L.art.length<artCap(L)&&covOf("tal")>.7)scout(L.lv>=2&&rich>6e4?"hunt":"open");},
  aico:function(L,rich){
    var need=aiNeed(L)*1.2+(L.lv>=2?20*bizScale():0);if(aiUnits(L)<need&&RACK.cost<rich*.35)buyRack(Math.max(1,Math.min(rackCap()-L.racks,Math.floor(rich*.3/RACK.cost))));
    if(!L.train)["x","l","m","s"].some(function(k){var d=L.live.length>=3?"own":"buy";if(trainBlock(k,d)||dataCost(k,d)>rich*.4||ASIZE[k].ud/Math.max(1,aiUnits(L)*.4)>200)return false;return !trainStart(k,"lang",d);});
    var r=aiServe(L);if(r<1&&L.split[0]<90)setSplit(0,10);else if(r>=1.2&&L.split[0]>40)setSplit(0,-10);if(L.lv>=4&&!L.api)setApi();},
  event:function(L,rich){["l","m","s"].some(function(k){return EOWN[k].c*Math.sqrt(bizScale())<rich*.25&&!ownStart(k);});},
  food:function(L,rich){if(!fcoBlock(L)&&L.clo.length){var ci=L.clo.slice().sort(function(a,b){return fcoFit(L,b)-fcoFit(L,a);})[0];if(fcoFit(L,ci)>=1)fcoGo(ci);}if(covOf("fld")>.8&&L.q>58)["rail","block","mall","street","cloud"].some(function(t){return shopCost(t)<rich*.5&&!foodOpen(t);});if(L.lv>=2&&L.q>66&&L.fr<L.shops.length)foodFr();if(rich>3e4)foodNew();L.menu.length<4&&foodDish(L.hot[0]);},
  shop:function(){},consult:function(L,rich){if(L.lv>=4&&rich>bizUnit()*60)conReport(G.trend&&G.trend.hot||"tool");},
  film:function(L,rich){if(!L.cur)["x","l","m","s"].some(function(s){return filmCost(s)<rich*.45&&!filmStart(L.hot,s,filmCost(s)>rich*.25?1:0);});},
  cyber:function(L){if(cyTired(L))cyRest();if(L.drD<G.day-336&&G.money>bizUnit()*20)cyDrill();var n=staffOf("eng").length;if(L.cl.length>cyCan(L)&&L.on<n*.6)cyOn(1);else if(L.cl.length<cyCan(L)-cyPer(L)-2&&L.on>1)cyOn(-1);},
  edu:function(L){if(covOf("fld")>.85&&eduRun(L)<ECAP[L.lv]){var b=Object.keys(ESUB).filter(function(s){return !eduStale(L,s);}).sort(function(x,y){return eduDemand(L,y)-eduDemand(L,x);})[0];if(b)eduOpen(b,[0,1,2].filter(function(n){return !n||eduSize(L,n)<=eduCome(L,b,1,0)*1.1;}).pop());}},
  esport:function(L,rich){if(!L.coach&&rich>esCoachPay(L)*8&&realRamp()>0)esCoach("warm");if(rich>bizUnit()*30){if(L.cand.length){var c=L.cand.slice().sort(function(a,b){return b.sk+b.pot*.4-a.sk-a.pot*.4;})[0],w=Math.min.apply(null,esTop(L).map(function(p){return p.sk;}));if(c.sk>w&&esSignCost(c)<rich*.25)esSign(c.id);}esScout();}var f=sum(L.pl,function(p){return p.fm;})/L.pl.length,w2=esWeek();esPlan(f<48?"rest":L.fans<2e4&&w2%4===0?"stream":w2%3===0?"tac":"base");},
  inn:function(L,rich){if(L.lv>=4){var bc=Object.keys(INNCT).filter(function(c){return !brBlock(c)&&brCost(c)<rich*.3;})[0];if(bc&&covOf("fld")>.7)brOpen(bc);}L.grp=INS[G.month-1]<.85?1:0;if(L.occ>.6&&covOf("fld")>.7&&innCost()<rich*.3)innAdd(Math.max(1,Math.min(INCAP[L.lv]-L.rooms,Math.floor(rich*.25/innCost()))));if(L.q<INN_Q[L.lv]-6&&innUpCost()<rich*.15)innUp();innAuto(L);},
  farm:function(L,rich){if(covOf("gro")>.75&&faLandCost(L)<rich*.35)faBuy();if(rich>3e4&&L.cold<2&&faColdCost(L)<rich*.12)faCold();L.how=1;L.f.forEach(function(f,i){f.nx=f.so<38?"bean":"auto";});},
  ship:function(L,rich){if(covOf("dlv")>.75)["trail","truck","cold","van"].some(function(t){if(lgBlock(t)||lgCost(t)>rich*.4)return false;var v=lgNew(t);L.v.push(v);var b=lgBestR(L,v);L.v.pop();return !!b&&!lgBuy(t);});lgAuto(L);if(L.v.some(function(v){return v.w>45;})&&lgFixCost(L)<rich*.3)lgService();},
  vet:function(L,rich){if(L.wait>.92&&covOf("med")>.7&&vtRmCost(L)<rich*.4)vtRoom();if(L.inp.length>=L.bed-1&&vtBedCost(L)<rich*.2)vtBedAdd();Object.keys(VTEQ).forEach(function(k){if(vtEqCost(k)<rich*.2)vtBuyEq(k);});},
  space:function(L,rich){if(!L.rk){var u=sum(L.od,function(o){return o.w;});["moon","x","l","m","s"].some(function(k){return (k==="moon"?L.kn>14:u>=RSZ[k].cap*.5)&&scParts(L,k)<rich*.5&&!scBuild(k);});}else{scFill(L);if(L.rk.st==="ready"&&L.rk.t.length<2)["fire","shake","all"].some(function(t){return scTestCost(L,t)<rich*.2&&!scTest(t);});}if(L.lv>=3&&rich>scOwnCost("net")*4)scOwn("net");},
  realty:function(L,rich){hsAuto(L);L.b.forEach(function(b){if(b.kn<2&&hsTalkCost()<rich*.05)hsTalk(b.id);});hsAuto(L);if(L.lv>=2&&hsRentCost(L)<rich*.12)hsRentAdd();if(L.lv>=3&&!L.pre&&hsPreDep(L)<rich*.3&&covOf("hse")>.7)hsPreGo(1);},
  music:function(L,rich){msAutoRun(L);if(msRmCost(L)<rich*.3&&covOf("tune")>.8)msRoom();if(L.cand&&L.cand.v>50&&msSignCost(L.cand)<rich*.25)msSign();if(L.lv>=2&&L.d.length>=5&&msAlCost()+msProCost(L.pro)<rich*.2){var f=function(t,x){return L.d.filter(function(d){return x.indexOf(d.id)<0;}).sort(function(a,b){return (b.t===t?25:0)+b.e-(a.t===t?25:0)-a.e;})[0].id;};var m=f("",[]),a=f("up",[m]);L.ab=[a,m,f("slow",[m,a])];msAlGo();}},
  tour:function(L,rich){tvAuto(L);if(tvFree(L)<1&&tvBusPrice(L)<rich*.3&&covOf("trip")>.75)tvBusBuy();if(L.t.length<TVCAP[L.lv]){var p=TVP_K.filter(function(q){return TVP[q].lv<=L.lv&&tvIn(q)&&!L.t.some(function(t){return t.p===q;});}).pop();if(p&&tvAddCost(p)<rich*.15)tvAdd(p);}else{var o=L.t.filter(function(t){return !tvIn(t.p);})[0];if(o&&L.t.length>2&&G.dom<8)tvDrop(o.id);}L.t.forEach(function(t){if(t.n<1)t.s=tvBest(t,L,.05);});tvAuto(L);},
  toy:function(L,rich){tyAutoRun(L);if(!L.d&&L.t.length<TYTOY[L.lv]&&tyToolCost(L,"brick")<rich*.2){tyDesign(TYK_K.filter(function(k){return TYK[k].lv<=L.lv&&!L.t.some(function(t){return t.k===k;});}).pop()||"doll");if(L.d){for(var i=0;i<3;i++){tyTest();if(L.d.wh==="t")tySet("t",pick(TYT_K));else if(L.d.wh==="f")tySet("f",pick(TYF_K));else break;}if(tyToolCost(L,L.d.k)<rich*.4)tyGo();else tyCancel();}}var P=tyPlan(L);if(P.btl>=0&&tyLnCost(L,P.btl)<rich*.25&&covOf("toyw")>.7&&sum(L.t,function(t){return t.st;})<tyStore(L)*.6)tyLn(P.btl);}
};
var _zWar=botWar;botWar=function(){
  _zWar();if(!bizKeys().length)return;
  if(G.dow===1){var rich=G.money-botCosts()*1.6;if(rich>0)bizKeys().forEach(function(k){BIZACT[k](bizL(k),rich);});bizKeys().forEach(function(k){if(bizL(k).lv>=5&&!bizL(k).spec)setSpec(k,Object.keys(BIZ[k].spec)[0]);});}
};
