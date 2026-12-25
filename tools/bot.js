/* 模擬用的機器人玩家：不是最佳解，只求像個正常玩家 */
function botCosts(){return monthlyWages()+rentNow()+upkeepMonthly()+perksMonthly();}
function botDailyOut(out){return sum(G.staff.filter(function(s){return ROLES[s.role].out===out&&present(s);}),function(s){return staffRate(s)*480;});}
function botBacklog(out){return sum(G.projects,function(p){return Math.max(0,needLeft(p,out));});}
/* 還沒用途、放得下的房間；進階玩法挑最合得來的 */
function botEmptyPlot(type){
  var ks=rentedPlots().filter(function(k){return !G.rooms[k]&&!roomShut(k)&&!roomFit(k,type);});
  ks.sort(function(a,b){return SP.reg[a].n-SP.reg[b].n;});
  if(ks.some(function(k){return !isBigPlot(k);})&&!ROOMS[type].big)ks=ks.filter(function(k){return !isBigPlot(k);});
  if(STRAT.adv&&!STRAT.nolay&&STRAT.id!=="random"&&ks.length>1){var pts={};ks.forEach(function(k){pts[k]=layPts(layTry(k,type));});ks.sort(function(a,b){return pts[b]-pts[a];});}
  return ks[0];
}
/* 照同一個格局蓋：每塊地南邊留一排走道，中間那一欄再留兩格寬的直走道，其餘是一間大房間或兩間小房間 */
function botGo(f,kind,a,c,d,e){return SP.commit(f,SP.plan(f,kind,a,c,d,e));}
function botRect(f,q){return f>1&&q.j===3?[q.x,q.y+1,8,6,q.y+1]:[q.x,q.y,8,q.h-1,q.y+q.h-1];}
/* 出租、設備層、避難層不能用 */
function botOwn(k){var f=SP.reg[k].f;return f<=TOW_BASE||["own","lobby"].indexOf(floorUse(f))>=0;}
function botYards(f){
  if(f>TOW_BASE)return [];      // 塔樓比較小，照土地切的隔間放不下
  return YARD.slice().sort(function(a,b){return a.ring-b.ring;}).filter(function(q){
    if(q.id===YARD_HOME||yardMiss(q))return false;var F=SP.fl[f],R=botRect(f,q);
    for(var y=R[1];y<R[1]+R[3];y++)for(var x=R[0];x<R[0]+R[2];x++){var v=F.D.id[y*BD.W+x];if(v&&!SP.reg[F.key[v]].hall)return false;}return true;});
}
/* 蓋一塊地的隔間，回傳要多少錢；go 為假只估價 */
function botShell(two,go){
  for(var f=1;f<=G.floors;f++){
    if(f>1){var h=SP.fl[f].key[SP.fl[f].D.id[SP.fl[f].B.gate.y*BD.W+SP.fl[f].B.gate.x]];if(h&&!SP.reg[h].hall&&!G.rooms[h])setHall(h,true);}
    var q=botYards(f)[0];if(!q)continue;
    var R=botRect(f,q),P=SP.plan(f,"wall",BD.box(R[0],R[1],R[0]+R[2],R[1]+R[3]).concat(two?BD.path(R[0]+4,R[1],R[0]+4,R[1]+R[3]):[]));
    if(!go)return Math.max(P.cost,3000)+BD.COST.door*2;
    var e=botGo(f,"wall",BD.box(R[0],R[1],R[0]+R[2],R[1]+R[3]))||(two?botGo(f,"wall",BD.path(R[0]+4,R[1],R[0]+4,R[1]+R[3])):"")||botGo(f,"door",{o:"h",x:R[0]+(two?1:7),y:R[4]})||(two?botGo(f,"door",{o:"h",x:R[0]+6,y:R[4]}):"");
    if(e)BOTERR.push(q.id+"/"+f+" "+e);return e?0:1;
  }
  return 0;
}
var BOTERR=[];
/* 買最便宜的相鄰地；買不起就算了 */
function botLand(reserve){
  var l=yardOpen().sort(function(a,b){return a.ring-b.ring||yardCost(a.id)-yardCost(b.id);})[0];
  return !!l&&!yardBlock(l.id)&&G.money-yardCost(l.id)>reserve&&!buyYard(l.id);
}
/* 需要一間 type：有現成空房間就用，沒有就圍一間，沒有地就先買 */
function botSpace(type,reserve){
  var k=botEmptyPlot(type);if(k)return k;var two=!ROOMS[type].big&&!ROOMS[type].office,c=botShell(two);
  if(!c){botLand(reserve);c=botShell(two);}
  if(c&&G.money-c-(type==="open"?3600:roomCost(type,1))>reserve&&botShell(two,true))return botEmptyPlot(type);
  return "";
}
/* 在這間多放桌子：三欄、背對背，門旁邊留走道 */
function botDesks(k,max,reserve){
  var R=SP.reg[k],b=R.box,n=0,small=R.n<=30;
  for(var j=0;j*2+2<=b[3]&&n<max;j++)for(var i=0;i*2+(small?2:4)<=b[2]&&n<max;i++){if(G.money-BD.ITEMS.desk.cost<reserve)return n;if(!botGo(R.f,"item","desk",b[0]+i*2,b[1]+j*2,j%2*2))n++;}
  return n;
}
function botSeats(reserve){
  var ks=rentedPlots().filter(function(k){var r=G.rooms[k];return botOwn(k)&&!roomShut(k)&&(!r?isBigPlot(k):ROOMS[r.type].office&&!r.build);}).sort(function(a,b){return (G.rooms[a]?0:1)-(G.rooms[b]?0:1);});
  for(var i=0;i<ks.length;i++)if(botDesks(ks[i],3,reserve))return true;
  var k=botSpace("open",reserve);return !!k&&!!botDesks(k,3,reserve);
}
function botHas(type){return PLOT_KEYS.some(function(k){return G.rooms[k]&&G.rooms[k].type===type;});}
function botBuild(){
  var reserve=Math.max(15000,botCosts()*1.5),seatsShort=totalSeats()-G.staff.length<=1;
  var pending=PLOT_KEYS.some(function(k){return G.rooms[k]&&G.rooms[k].build;});
  if(seatsShort&&botSeats(reserve))return;           // 座位不夠先加桌子
  var wants=STRAT.adv&&G.stage>=1?["meeting","lab","pantry","open","hr","dev","studio","server","sales","lounge","support","mkt","media","canteen"]:["meeting","open","pantry","lab","dev","studio","hr","server","sales","lounge","support","mkt","media","canteen"];
  if(STRAT.id==="contract")wants=["meeting","sales"].concat(wants.filter(function(t){return t!=="meeting"&&t!=="sales";}));
  for(var i=0;i<wants.length;i++){
    var t=wants[i];
    if(t==="open")continue;
    if(t==="server"&&serverLoad()<20000)continue;
    if(t==="support"&&staffOf("sup").length<3)continue;
    if(botHas(t))continue;
    if(ROOMS[t].stage>G.stage)continue;
    if(G.money-roomCost(t,1)<=reserve)continue;
    var k=botSpace(t,reserve);if(!k)continue;
    if(G.money-roomCost(t,1)>reserve&&!canBuildRoom(k,t)){buildRoom(k,t);botPut(k,needList(k,t),reserve*.4);if(ROOMS[t].office)botDesks(k,6,reserve);return;}
  }
  botRooms(reserve);
}
/* 把房間弄好：必要的家具先補齊，再照錢包加窗戶、加分家具、裝飾。一天最多做一件加分的事 */
function botPut(k,l,reserve){
  var R=SP.reg[k];if(!R)return false;var P=SP.plan(R.f,"furnish",k,l);if(!P.ok||P.no.length&&l.length===1||G.money-P.cost<=reserve)return false;return !SP.commit(R.f,P);
}
function botWindow(k,reserve){
  var R=SP.reg[k],l=[],W=BD.W;R.r.cells.forEach(function(c){var x=c%W,y=(c-x)/W;[{o:"h",x:x,y:y},{o:"h",x:x,y:y+1},{o:"v",x:x,y:y},{o:"v",x:x+1,y:y}].forEach(function(e){if(BD.edge(SP.fl[R.f].B,e)===BD.WALL&&BD.outer(SP.fl[R.f].D,e))l.push(e);});});
  if(!l.length||G.money-BD.COST.win<=reserve)return false;return !botGo(R.f,"window",[l[Math.floor(l.length/2)]]);
}
function botRooms(reserve){
  var ks=PLOT_KEYS.filter(function(k){var r=G.rooms[k];return r&&r.type!=="open"&&!roomShut(k);});
  for(var i=0;i<ks.length;i++){var m=needList(ks[i],G.rooms[ks[i]].type);if(m.length&&botPut(ks[i],m,reserve*.4))return;}
  if(G.dow%2)return;var rich=reserve*1.5+4000;if(G.money<rich)return;
  var w=PLOT_KEYS.filter(function(k){var r=G.rooms[k];return r&&SUN_NO.indexOf(r.type)<0&&!roomShut(k)&&roomLight(k)<.7;}).sort(function(a,b){return SP.reg[b].n-SP.reg[a].n;});
  for(i=0;i<w.length&&i<4;i++)if(botWindow(w[i],rich))return;
  var top=G.stage>=2?2.2:1.5,by=ks.filter(function(k){var r=G.rooms[k];return r.lv&&r.type!=="boss"&&roomPow(k)<top&&(ROOMS[r.type].office||r.type==="meeting"||r.type==="lab"||r.type==="pantry"&&G.staff.length>roomPow(k)*12||r.type==="server"&&serverLoad()>serverCap()*.8||G.money>rich*3);});
  if(STRAT.id==="contract")by.sort(function(a,b){return (G.rooms[b].type==="meeting"?1:0)-(G.rooms[a].type==="meeting"?1:0);});
  for(i=0;i<by.length;i++){
    var o=roomCalc(by[i],G.rooms[by[i]].type),q=o.plus.filter(function(x){return x.have<x.n&&!(BD.ITEMS[x.id].deco&&DECO[BD.ITEMS[x.id].deco].war);}).sort(function(a,b){return b.v/BD.ITEMS[b.id].cost-a.v/BD.ITEMS[a.id].cost;});
    for(var j=0;j<q.length&&j<3;j++)if(botPut(by[i],[q[j].id],rich))return;
  }
  if(G.money>rich*2&&officeScore().total<70&&PLOT_KEYS.length)botPut(pick(PLOT_KEYS.filter(function(k){return G.rooms[k];})),[pick(["plant","plant","d_plant","d_plant2","d_lamp","d_poster","d_rack"])],rich);
}
function botHire(){
  var reserve=Math.max(12000,botCosts()*1.3);
  if(totalSeats()<=seatedStaff().length&&!(STRAT.adv&&G.sites.some(function(t){return !t.build&&siteStaff(t.id).length<siteCap(t);})))return;
  if(hireCapped())return;
  var cnt={};ROLE_KEYS.forEach(function(r){cnt[r]=staffOf(r).length;});
  var n=G.staff.length+1,target={eng:.38,des:.26,sal:.14,mkt:.1,sup:.12};
  if(STRAT.id==="contract")target={eng:.4,des:.27,sal:.19,mkt:.05,sup:.09};
  if(G.ticketsY>supportCap()*.8)target.sup=.25;
  if(STRAT.adv&&n>12)botSupportTarget(target);
  var role=openRoles().filter(function(r){return target[r];}).sort(function(a,b){return (cnt[a]-target[a]*n)-(cnt[b]-target[b]*n);})[0];
  var c=G.cands.filter(function(x){return x.role===role;}).sort(function(a,b){return (b.skill+b.pot*.3)/b.wage-(a.skill+a.pot*.3)/a.wage;})[0];
  if(!c)return;
  var prof=G.lastReport?G.lastReport.income-G.lastReport.exp:0;
  if(G.money-hireFee(c)-c.wage*3>reserve&&(prof>c.wage*.5||G.money>botCosts()*4||G.staff.length<5))hire(c.id);
}
/* 接案型：好賺的先接，工作排得比較滿，能投標就投，中型以上簽維護合約 */
function botWorkDays(o){
  return Math.max.apply(null,Object.keys(o.need).map(function(t){
    var cb=sum(G.projects.filter(function(p){return p.kind==="contract";}),function(p){return Math.max(0,needLeft(p,t));});
    return (cb+o.need[t])/Math.max(.01,botDailyOut(t));
  }));
}
/* 比稿：照客戶個性猜；亂玩的隨便選 */
function botPitch(o){return STRAT.id==="random"?placePitch(o.id,pick(PDIR_K)):autoPitch(o);}
function botOffersC(){
  function rate(o){return o.pay/sum(Object.keys(o.need),function(t){return o.need[t];});}
  G.offers.slice().sort(function(a,b){return rate(b)-rate(a);}).forEach(function(o){
    if(offerBlock(o,true)||botWorkDays(o)*1.45>=o.days)return;
    // 中型企業以後，小案最多占三分之一的名額，其他留給大案
    if(G.stage>=2&&o.size===0&&G.projects.filter(function(p){return p.kind==="contract"&&p.size===0;}).length>=Math.floor((4+G.stage)/3))return;
    if(o.size>=1)setTerm(o.id,"maint");
    if(o.bid)placeBid(o.id,{price:0,fast:false,q:1});else if(o.pitch)botPitch(o);else acceptOffer(o.id);
  });
}
/* 接案型的產品：夠升級、再留兩款穩定收入就好，不做大作 */
function botWantsProduct(){
  var q=(STAGES[G.stage+1]||{}).req||{};
  return (q.products||0)>G.stats.products||liveProducts().length<2;
}
function botOffers(){
  if(STRAT.id==="contract")return botOffersC();
  G.offers.slice().forEach(function(o){
    if(o.bid&&STRAT.adv&&!offerBlock(o,true)&&chance(.3)){var need=Object.keys(o.need).every(function(t){return o.need[t]/Math.max(1,botDailyOut(t))*1.6<o.days;});if(need){placeBid(o.id,{price:STRAT.id==="cost"?-2:-1,fast:false,q:0});return;}}
    if(offerBlock(o,!!o.pitch))return;
    if(STRAT.id==="product"&&G.stage>=2&&o.size<2)return;
    var ok=Object.keys(o.need).every(function(t){var out=botDailyOut(t);var cb=sum(G.projects.filter(function(p){return p.kind==="contract";}),function(p){return Math.max(0,needLeft(p,t));});
      var days=(cb+o.need[t])/Math.max(1,out);return out>0&&days*1.3<o.days&&days<(G.projects.some(function(p){return p.kind!=="contract";})?6:12);});
    if(ok){if(o.pitch)botPitch(o);else acceptOffer(o.id);}
  });
}
function botProducts(){
  var dev=G.projects.filter(function(p){return p.kind==="product";}).length;
  var techOut=botDailyOut("tech")+botDailyOut("des");
  if(STRAT.id==="contract"&&(dev||!botWantsProduct()))return botCare();
  if(dev<(G.staff.length>=14?2:1)&&techOut>50){
    var cats=CAT_KEYS.filter(catUnlocked);if(STRAT.adv){var fresh=cats.filter(function(c){return liveProducts().filter(function(p){return p.cat===c;}).length<(G.stage>=3?2:1);});if(fresh.length)cats=fresh;if(liveProducts().length>=careCap())return botCare();}
    var cat=cats.slice().sort(function(a,b){return CATS[b].base*CATS[b].arpu*trendMult(b)/CATS[b].pts-CATS[a].base*CATS[a].arpu*trendMult(a)/CATS[a].pts;})[0];
    if(chance(.35))cat=pick(cats);
    var aud=AUD_KEYS.slice().sort(function(a,b){return CATS[cat].aud[b]-CATS[cat].aud[a];})[0];
    var size=0;
    for(var s=PSIZE.length-1;s>=0;s--){if(PSIZE[s].stage&&PSIZE[s].stage>G.stage)continue;if(productCost(cat,s)/(techOut*.55)<40){size=s;break;}}
    if(STRAT.id==="contract")size=Math.min(size,1);
    if(STRAT.adv){var hot=eraNow().hot.filter(function(c){return catUnlocked(c)&&!liveProducts().some(function(p){return p.cat===c;});});if(hot.length&&chance(.5))cat=pick(hot);aud=AUD_KEYS.slice().sort(function(a,b){return CATS[cat].aud[b]-CATS[cat].aud[a];})[0];}
    startProduct({cat:cat,aud:aud,size:size,polish:STRAT.id==="rush"?0:STRAT.id==="product"?10:5,price:STRAT.id==="product"&&G.bdim.lux>40?"high":STRAT.id==="cost"?"low":"mid",bm:STRAT.adv&&done("subs")&&CATS[cat].ent?"ent":"std",sell:STRAT.id==="care"?"green":"quality"});
  }
  botCare();
}
function botCare(){
  G.products.forEach(function(p){if(p.status==="live"&&p.fresh<55&&p.score>=4.5)startUpdate(p.id,STRAT.adv&&p.debt>60?"refac":"big");if(p.status==="live"&&(p.fresh<25&&dailyRev(p)<40||STRAT.adv&&liveProducts().length>=careCap()&&cannibal(p)<.5&&G.day-p.launched>150))retireProduct(p.id);});
  var top=G.products.filter(function(p){return p.status==="live";}).sort(function(a,b){return b.users-a.users;})[0];
  if(top&&G.dow===0){for(var i=2;i>=0;i--){if(G.money>campaignCost(i)*12+botCosts()*2){runCampaign(top.id,i);break;}}}
}
function botUrgency(p){
  if(p.kind!=="contract")return G.day-p.started>25?0:2;
  var need=Math.max.apply(null,Object.keys(p.need).map(function(t){return needLeft(p,t)/Math.max(1,botDailyOut(t));}));
  return p.left<need*1.6+2?0:1;
}
function botOrder(){
  G.projects.sort(function(a,b){var ua=botUrgency(a),ub=botUrgency(b);if(ua!==ub)return ua-ub;return a.kind==="contract"?(b.kind==="contract"?a.left-b.left:-1):(b.kind==="contract"?1:a.id-b.id);});
}
function botResearch(){
  if(G.research.cur)return;
  var k=RES_KEYS.filter(function(x){return !canResearch(x)&&!RESEARCH[x].mod;}).sort(function(a,b){return RESEARCH[a].cost-RESEARCH[b].cost;})[0];if(k)G.research.cur=k;
}
function botMoney(){
  if(G.money<botCosts()*.3&&G.loan<G.loanMax)takeLoan(Math.min(G.loanMax-G.loan,Math.max(10000,botCosts())));
  if(G.loan>0&&G.money>botCosts()*4)repayLoan(Math.min(G.loan,G.money-botCosts()*3));
  G.policy.perks=G.money>botCosts()*3&&G.staff.length>=6?2:1;
  if(STRAT.id==="care"){G.policy.perks=G.money>botCosts()*2?3:2;G.policy.hours=0;return;}
  if(STRAT.id==="rush"){G.policy.hours=G.staff.length>5?1:2;G.policy.perks=1;return;}
  G.policy.hours=G.projects.some(function(p){return p.kind==="contract"&&p.left<4;})?1:0;
}
function botDay(){
  if(!canStageUp())stageUp();
  botMoney();botResearch();botBuild();botHire();botOffers();botProducts();botOrder();
  if(STRAT.adv)botAdv();
  botWar();
}
function botQueue(){
  while(G.queue.length){var q=G.queue.shift();if(q.type==="event"&&q.ev){var c=STRAT.id==="random"?pick(q.ev.choices):q.ev.choices[0];if(/賣掉公司/.test(c.t))c=q.ev.choices[0];c.fn();}}
}
var IDLE={t:0,d:0},IDLE0=IDLE;
function runBot(o){
  STRAT=STRATS[o.strat]||STRATS.adv;STRAT.id=o.strat||"adv";
  newGame({name:"測試",color:"sun",style:o.style,diff:o.diff,seed:o.seed,mode:o.mode,scen:o.scen,season:o.season,co:o.co});
  WLOG={};var end=o.years*12*MONTH_DAYS,lines=[],lastM=G.month;
  while(G.day<end&&!G.over){
    botDay();
    var g=0;while(!stepTime(60)&&g++<50){}
    maybeEvent();botQueue();IDLE.t+=G.idleY.tech;IDLE.d+=G.idleY.des;
    if(G.month!==lastM){lastM=G.month;var R=G.lastReport;IDLE0=IDLE;IDLE={t:0,d:0};
      if(o.log||G.month===1||G.month===7)lines.push("Y"+R.y+"M"+R.m+" "+STAGES[G.stage].name+" 員工"+G.staff.length+" 錢"+fmtMoney(G.money)+(G.loan?"(貸"+fmtMoney(G.loan)+")":"")+" 收"+fmtMoney(R.income)+" 支"+fmtMoney(R.exp)+
        " 名"+Math.round(G.rep)+" 知"+Math.round(G.brand)+" 案"+G.stats.contracts+" 品"+G.stats.products+" 用戶"+fmtNum(totalUsers())+" 估"+fmtMoney(valuation())+" 氣"+Math.round(avgMorale())+" 研"+Object.keys(G.research.done).length+
        (o.log?" 閒"+Math.round(IDLE.t)+"/"+Math.round(IDLE.d)+" | "+Object.keys(R.fin).map(function(k){return k+":"+Math.round(R.fin[k]/1000)+"k";}).join(" "):""));
    }
  }
  lines.forEach(function(l){console.log("  "+l);});
  var stY=(G.stageY||[]).join("/");return {G:G,score:finalScore(),war:warLine(),camp:campLine(),summary:(G.over?"倒閉 ":"")+"升級年"+stY+" "+"Y"+G.year+"M"+G.month+" "+STAGES[G.stage].name+" 員工"+G.staff.length+" 錢"+fmtMoney(G.money)+" 估值"+fmtMoney(valuation())+" 名聲"+Math.round(G.rep)+" 知名"+Math.round(G.brand)+" 最高分"+G.stats.bestScore+" 成就"+Object.keys(G.ach).length+(G.staff.length?" 士氣"+Math.round(avgMorale()):"")+(countryCount()?" 海外"+countryCount()+"國("+pct(overseasShare())+")":"")+(G.sites.length?" 據點"+G.sites.length:"")+(G.subs.length?" 子公司"+G.subs.length:"")+(ownPatents()?" 專利"+ownPatents():"")+" 組織"+orgScore()+" 時代"+eraNow().name+(G.scen?" 劇本"+G.scen.st:"")+" 結局:"+endingOf().name+" 總分"+finalScore()};
}

/* ---------- 新系統的玩法：各策略共用，差別在花錢的偏好 ---------- */
var STRATS={basic:{},adv:{adv:1},product:{adv:1},contract:{adv:1},cost:{adv:1},care:{adv:1},global:{adv:1},merge:{adv:1},rush:{},nowar:{adv:1,nowar:1},nolay:{adv:1,nolay:1},nocamp:{adv:1,nocamp:1},random:{adv:1}},STRAT=STRATS.adv;
function botSupportTarget(t){
  var L={pm:.035,ops:.035,hrs:.025,data:.025,sec:.03,law:.02,fin:.025,exe:.03,scm:.02,hwe:.04,res:.04,cre:.03};
  Object.keys(L).forEach(function(r){if(!ROLES[r].unlock())return;if(COV_NEED[r]&&cov(r)>=.95)return;if((r==="scm"||r==="hwe")&&!hasHw())return;if(r==="res"&&!roomsOf("lab").length)return;t[r]=L[r];});
  var x=sum(Object.keys(L),function(r){return t[r]||0;});ROLE_BASE.forEach(function(r){t[r]*=1-x;});
}
function botAdv(){
  var rich=botCosts()*3+20000,m=G.money;
  if(G.stage===0)return;
  ROLE_KEYS.forEach(function(r){if(!mgrOf(r)&&staffOf(r).length>=5){var s=staffOf(r).sort(function(a,b){return b.skill-a.skill;})[0];if(s)promote(r,s.id);}});
  if(G.dow===1){if(!G.progs.okr)toggleProg("okr");if(!G.progs.mentor)toggleProg("mentor");if(STRAT.id==="care"&&!G.progs.volunteer)toggleProg("volunteer");}
  if(G.stage>=2&&!G.posi){var k=STRAT.id==="contract"&&(G.pos.ent||0)>=20?"ent":posRank()[0];setPosition(k);}
  if(m>rich*1.5){
    if(liftSlow()>.015&&!G.lift.down&&!liftBlock()&&m>LIFT_COST[G.lift.lv+1]*3)liftUp();
    if(!floorBlock()&&totalSeats()-G.staff.length<6&&m>FLOORS[G.floors+1].cost*2)rentFloor();
    var big=["library","gym","uxlab","classroom","datalab","pmroom","opsroom","legal","finroom","seccenter","garden","proto","hwtest","content","showroom","press","innolab","museum","datacenter","board","gops","warehouse","solar","clinic"].filter(function(t){return !botHas(t)&&ROOMS[t].stage<=G.stage;});
    for(var i=0;i<big.length;i++){if(totalSeats()-G.staff.length<=2||G.money-roomCost(big[i],1)<=rich*1.5)continue;var p=botSpace(big[i],rich);if(p&&!canBuildRoom(p,big[i])&&G.money-roomCost(big[i],1)>rich*1.5){buildRoom(p,big[i]);botPut(p,needList(p,big[i]),rich);if(ROOMS[big[i]].office)botDesks(p,6,rich);break;}}
    if(totalSeats()-seatedStaff().length<=4)botSeats(rich);
    patentable().slice(0,1).forEach(function(k){if(G.money>patentCost(k)*8+rich)filePatent(k);});
    G.patents.forEach(function(p){if(p.st==="own"&&!p.lic)p.lic=true;});
    if(!stdBlock()&&G.money>4e7)pushStandard();
    if(G.dow===2)REG_KEYS.forEach(function(k){var r=regOf(k);if(r.lv&&r.comp<50&&regHot(k)>.4&&G.money>regCost(k)*6)complyReg(k);});
  }
  if(G.dow===3&&worldOpen()&&m>rich*2){
    var order=["sg","jp","us","kr","au","uk","ca","de","in","br","vn"].filter(function(c){return !G.world[c];}),lim=STRAT.id==="global"?11:8;
    if(order.length&&countryCount()<lim&&!entryBlock(order[0],"agent")&&m>entryCost(order[0],"agent")*5)enterMarket(order[0],"agent");
    worldList().forEach(function(c){if(G.world[c].loc<80&&G.money>locCost(c)*10)localize(c);});
    var cs=["hsinchu","singapore","sf","london","tokyo","kaohsiung"].filter(function(c){return !siteBlock(c);});if(cs.length&&G.sites.length<(STRAT.id==="global"?6:4)&&m>siteCost(cs[0])*6)openSite(cs[0],CITIES[cs[0]].c==="tw"?"rd":"sales");
    G.sites.forEach(function(t){fillSite(t.id);});
  }
  if(G.stage>=3&&G.dow===4&&m>rich*3){
    G.ma.slice().forEach(function(x){if(G.money>x.price*(STRAT.id==="merge"?2.5:6)){dueDil(x.id);if(!x.risk)acquireCo(x.id,G.stage>=5&&(G.subs.length<2||x.type==="tech"));}});
    if(G.stage>=5&&G.subs.length<2){var sp=liveProducts().sort(function(a,b){return dailyRev(a)-dailyRev(b);}).filter(function(p){return dailyRev(p)*28>30000;})[0];if(sp&&liveProducts().length>4)spinProduct(sp.id);}
    if(!G.inno.length&&chance(.2))startInno(pick(CAT_KEYS.filter(catUnlocked)));
    if(STRAT.id==="merge")cvcInvest();
  }
  G.inno.forEach(function(x){if(x.wait)innoGo(x.id,G.money>innoCost(x.st)*4);});
  if(!G.sup.alt&&hasHw())setSupply("alt","s6");
  liveProducts().forEach(function(p){if(!p.open&&done("devplat")&&CATS[p.cat].plat&&p.users>=20000)openPlatform(p.id);if(G.dow===0&&p.debt>40&&p.debt<=60&&G.projects.length<8)startUpdate(p.id,"patch");});
  botCamp();
  if(G.stage>=7&&!G.heir){var h=G.staff.filter(function(s){return s.skill>=65;}).sort(function(a,b){return b.skill-a.skill;})[0];if(h)setHeir(h.id);}
}

/* ---------- 園區：買地、挑最合得來的位置蓋、擴建、派人、開放參觀 ---------- */
function botCamp(){
  if(STRAT.nocamp||!campOn()||G.dow!==2)return;var rnd0=STRAT.id==="random",safe=botCosts()*3;
  CZ_KEYS.forEach(function(z){if(!landBlock(z)&&G.money>CZ[z].cost*(rnd0?1.5:3)+safe)buyLand(z);});if(!G.camp.z.core)return;
  var busy=LOT_KEYS.filter(function(k){return G.camp.b[k]&&G.camp.b[k].build;}).length,free=lotFree();
  if(!campOf("mark").length&&free.length&&!lotBlock(free[0],"mark","std")&&G.money>CB.mark.cost*1.6+safe){var q=free.sort(function(a,b){return campTry(b,"mark").good-campTry(a,"mark").good;})[0];if(!campBuild(q,"mark","std",pick(Object.keys(MARKS))))busy++;}
  if(free.length&&busy<3&&(free.length>1||campOf("mark").length||G.stage<8)){
    var c=[];if(rnd0)c=[{k:pick(free),t:pick(CB_KEYS.filter(function(t){return !CB[t].one;})),v:1}];
    else free.forEach(function(k){CB_KEYS.forEach(function(t){if(CB[t].one||campOf(t).length>=(CB[t].max>1&&t!=="park"?2:1)||lotBlock(k,t,"std")||G.money<campCost(t,1)*4+safe)return;var o=campTry(k,t);c.push({k:k,t:t,v:o.score+(t==="visit"&&campN()>2?2:0)+(t==="rd"?1:0)});});});
    c.sort(function(a,b){return b.v-a.v;});if(c.length)campBuild(c[0].k,c[0].t,rnd0?pick(Object.keys(CWAY)):"std");
  }
  if(busy<3&&!free.length){var u=LOT_KEYS.filter(function(k){return !campUpBlock(k,"std")&&G.money>campCost(G.camp.b[k].t,G.camp.b[k].lv+1)*6+safe;})[0];if(u)campUp(u,"std");}
  LOT_KEYS.forEach(function(k){if(campSeats(k))campFill(k);});if(campHas("visit"))G.camp.open=rnd0?irand(0,2):1;
  if(rnd0&&chance(.1)&&LOT_KEYS.length)campDemolish(pick(LOT_KEYS));if(rnd0&&chance(.1))campSwap(pick(LOT_KEYS),pick(LOT_KEYS));
}
function campLine(){var C=G.camp,o=campNow();return "園區 地"+Object.keys(C.z).length+" 大樓"+campN()+" 星"+o.star+"("+o.score+") 搭配"+o.good+" 吵"+o.bad+" 進駐"+G.staff.filter(function(s){return s.camp;}).length+" 訪客"+fmtNum(C.vt)+" 地標"+(campHas("mark")?1:0)+" 維護"+fmtMoney(campUpkeep())+" 買地年"+Object.keys(C.z).map(function(z){return C.z[z];}).join("/");}

/* ---------- 商戰：選對手、設預算、每回合下指令、撤退、防禦、選獎勵 ---------- */
var WLOG={};
function botWar(){
  var w=W(),rnd0=STRAT.id==="random";if(STRAT.nowar||G.day<30)return;
  if(G.war.lv>(WLOG.lv||1)||!WLOG.up){WLOG.up=WLOG.up||{};WLOG.lv=G.war.lv;WLOG.up[G.war.lv]=WLOG.up[G.war.lv]||G.day;}
  if(w.pend)warRewardAuto();
  if(w.inc){}   // 由事件佇列選第一個選項
  if(w.cur){
    var b=w.cur;if(G.day<b.next-1)return;if(b.ev){var r=warEvent(rnd0?irand(0,1):0);if(r.indexOf("ok")!==0)warEvent(1);}
    if(!w.cur)return;var a=warAdvice(b,.15);if(!a){warRetreat();return;}var m=rnd0?pick(a[2]):a[0],s=warScore();
    if(b.n>=b.rd-1&&s[0]-s[1]<-14){warRetreat();return;}
    var u=WLOG.use||(WLOG.use={}),e=warRound(m,rnd0?pick(WSUP_KEYS):a[1]);if(e)e=warRound(m,null);if(e)warRetreat();else u[m]=(u[m]||0)+1;return;
  }
  var live=liveProducts();if(!live.length&&G.stats.contracts<8)return;
  if(G.dow===1){
    WREG_KEYS.filter(function(k){return !w.reg[k].in&&k!=="x"&&regLv(k)>=w.lv-1;}).sort(function(a,b){return regLv(b)-regLv(a);}).slice(0,3).some(function(k){return !regBlock(k)&&G.money>enterCostR(k)*7+botCosts()&&!enterReg(k);});
    allLeads().some(function(k){return k!=="x"&&defSum(k)<(regLv(k)>=w.lv-1?3:1)&&G.money>defCost(k,1)*12+botCosts()*2&&!defUp(k,pick(["team","cs","brand","chan"]));});
    if(comeOk())comeGo("team");
  }
  if(w.cup&&!w.cup.join&&G.money>w.cup.fee*12+botCosts()&&live.length)cupJoin();
  if(w.cup&&w.cup.join&&!cupBlock()&&!warBusy())return void cupFight({type:"prod",main:"up"});
  if(warBusy())return;
  if(w.leg&&chance(.1)&&G.money>warCost("t1",null,1)*3){var lf=foeById(w.leg.foe);if(lf&&warOdds("prod",lf.r,lf,{bud:1}).p>.45)return void legStart({main:"up"});}
  if(w.lv===9&&w.king!=="me"&&throneReq().every(function(x){return x[1];})){var kf=foeById(w.king);if(warOdds("prod","x",kf,{bud:2}).p>.45)return void warStart({reg:"x",foe:kf.id,type:"prod",bud:2,main:"up"});}
  if(G.day-w.last<(STRAT.id==="rush"?14:24))return;
  var t=warTargets().filter(function(x){return !x.bl&&(rnd0||x.mul>.2);}),x=rnd0?pick(t.slice(0,8)):t.filter(function(y){return y.od.p>=.44;})[0];
  if(!x){var h=t.filter(function(y){return y.boss;})[0];if(h&&!w.prep.length&&G.money>prepCost("ver")*20)["ver","deal","serv"].forEach(prepAdd);return;}
  var c=warCost(x.reg,x.f,1);if(G.money<c*(rnd0?1.5:3.5)+botCosts()*.6)return;
  if(x.f.in<2&&G.money>intelCost(x.f)*30&&!rnd0)intelBuy(x.f.id);
  var al=w.ally[0],bud=rnd0?irand(0,3):x.od.p<.55&&G.money>c*12?2:x.od.p>.85?0:1,er=warStart({reg:x.reg,foe:x.f.id,type:x.type,main:x.main,bud:bud,ally:al&&x.od.p<.6?al.foe:null});
  if(!er){WLOG.odd=WLOG.odd||[];WLOG.odd.push([x.od.p,x.boss]);}
  if(!al&&G.dow===3){var fr=w.foes.filter(function(f){return !allyBlock(f);})[0];if(fr)allyMake(fr.id,"chan");}
}
function warLine(){var w=G.war,s=w.st,h=w.hist;return "商戰 層級"+w.lv+"「"+warTitle()+"」地位"+Math.round(w.fame)+" 排名"+w.rank+" 戰"+(s.n||0)+" 勝"+(s.win||0)+" 敗"+(s.lose||0)+" 守"+(s.def||0)+" 連勝"+w.best+" 主導"+allLeads().length+" 冠軍"+(s.cup||0)+" 王座"+(w.king==="me"?"我":"-")+"守"+(s.kdef||0)+" 晉級日"+Object.keys(WLOG.up||{}).map(function(k){return k+":"+(WLOG.up[k]/336).toFixed(1);}).join(" ")+" 版圖月收"+warMonthly().map(fmtMoney).join("/")+" 注意"+Math.round(w.anti);}
