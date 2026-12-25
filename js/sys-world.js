"use strict";
/* ================= 擴充規則（二）：公司外部 =================
   景氣、法規、時代、全球事件、對手、國家與城市、供應鏈、資本市場、子公司、併購、品牌與公關。不碰 DOM。 */

/* ================= 景氣、時代、全球事件 ================= */
function eraDays(g){return Math.round(((MODES[g.mode]||{}).era||3)*12*MONTH_DAYS+irand(-40,40));}
function eraNow(){return ERAS[G.era.i]||ERAS[0];}
function tickEcon(){
  var e=G.econ;e.left--;
  if(!e.next&&e.left<=28){var E=ECON[e.k],i=E.next.indexOf(wpick(E.next,function(x){return E.w[E.next.indexOf(x)];}));e.next=E.next[i];newsPush("經濟學家預測：下個月起景氣可能轉為「"+ECON[e.next].name+"」");if(e.next==="crisis"||e.next==="slow")HOOK.log("景氣警訊：可能進入「"+ECON[e.next].name+"」，先留一點現金","bad");}
  if(e.left<=0){e.k=e.next||"grow";e.next=null;e.left=irand(e.k==="crisis"?100:180,e.k==="crisis"?170:320);newsPush("景氣進入「"+ECON[e.k].name+"」："+ECON[e.k].desc);HOOK.log("景氣進入「"+ECON[e.k].name+"」："+ECON[e.k].desc,e.k==="boom"||e.k==="reco"?"good":e.k==="grow"?"":"bad");if(e.k==="crisis"){chron("金融危機來襲","world");G.stats.crisisN=(G.stats.crisisN||0)+1;}}
  var a=G.era;a.left--;
  if(!a.warn&&a.left<=84){a.warn=true;a.next=a.i+1<ERAS.length?a.i+1:irand(3,ERAS.length-1);newsPush("趨勢報告：大約三個月後進入「"+ERAS[a.next].name+"」時代，看好"+ERAS[a.next].tip);HOOK.log("三個月後可能進入「"+ERAS[a.next].name+"」時代，早點準備相關產品","warn");}
  if(a.left<=0){a.i=a.next!=null?a.next:(a.i+1)%ERAS.length;a.next=null;a.warn=false;a.left=eraDays(G);G.stats.eras=(G.stats.eras||0)+1;chron("產業進入「"+eraNow().name+"」時代","world");G.queue.push({type:"era",i:a.i});G.rivals.forEach(function(r){var c=pick(eraNow().hot);r.str[c]=Math.min(9.6,r.str[c]+rand(.1,.4));});}
}
function gevDef(){return G.gev?GEV[G.gev.id]:null;}
function gevOn(id){return !!(G.gev&&G.gev.st==="on"&&(!id||G.gev.id===id));}
function gevPot(cat){if(!gevOn())return 1;var D=gevDef();return (D.pot||1)*(D.hot&&D.hot.indexOf(cat)>=0?1.18:1);}
function tickGev(){
  var g=G.gev;
  if(!g){
    if(--G.gevNext>0||G.stage<1)return;
    var ids=GEV_KEYS.filter(function(k){return k!=="quake"&&!(G.dis&&G.dis.cur)&&G.day-((G.mood["g_"+k])||-9999)>1300&&(k!=="chip"||liveProducts().some(function(p){return CATS[p.cat].hw;}))&&(k!=="tradewar"||countryCount()>0);});if(!ids.length){G.gevNext=120;return;}
    var id=pick(ids),D=GEV[id];G.mood["g_"+id]=G.day;g=G.gev={id:id,st:"warn",left:D.warn,mit:null,c:D.region?pick(worldList().concat(["tw"])):null};
    if(D.warn){newsPush("全球快訊：可能發生「"+D.name+"」，"+D.desc);HOOK.log("全球快訊：約 "+Math.round(D.warn/7)+" 週後可能發生「"+D.name+"」","warn");}
  }
  if(g.st==="warn"&&--g.left<=0){
    var E=GEV[g.id];g.st="on";g.left=E.len;chron("全球事件："+E.name+(g.c?"（"+COUNTRIES[g.c].name+"）":""),"world");
    G.queue.push({type:"event",ev:{title:"全球事件："+E.name,text:(g.c?COUNTRIES[g.c].name+"受災。":"")+E.desc+"。預計影響 "+Math.round(E.len/28)+" 個月。",choices:E.ch.map(function(c){return {t:c.t,sub:c.sub,fn:function(){return gevAnswer(c.e);}};})}});
  }else if(g.st==="on"&&--g.left<=0){newsPush("「"+GEV[g.id].name+"」的影響結束了");HOOK.log("「"+GEV[g.id].name+"」的影響結束了","good");G.gev=null;G.gevNext=irand(220,430);}
}
function gevAnswer(e){
  var g=G.gev;if(g)g.mit=e||"none";var c=Math.max(3000,Math.round(Math.max(0,G.money)*.03/1000)*1000);
  function pay(v){v=Math.min(v,Math.max(0,Math.round(G.money*.3)));addMoney(-v,"event");return v;}
  if(e==="org"){G.shock=Math.max(0,G.shock-6);return "管理層撐起雨傘，等風雨過去";}
  if(e==="brand"){pay(c*1.6);G.brand=clamp(G.brand+6,0,100);G.bdim.trust=clamp(G.bdim.trust+4,0,100);return "逆勢投資，大家記住你們了";}
  if(e==="remote"){G.staff.forEach(function(s){s.mor=clamp(s.mor+8,0,100);if(done("remote")&&!s.site&&!s.camp)s.remote=s.remote||s.goal==="family";});assignSeats();return "公司改成遠端優先";}
  if(e==="save"||e==="stock"){pay(c);return "準備好了，影響減半";}
  if(e==="donate"){pay(c);G.bdim.soc=clamp(G.bdim.soc+9,0,100);G.bdim.like=clamp(G.bdim.like+5,0,100);return "你們的行動讓很多人記在心裡";}
  if(e==="cold"){G.bdim.soc=clamp(G.bdim.soc-6,0,100);return "";}
  if(e==="rp"){pay(c);G.research.rp+=60+G.stage*40;return "研究小組成立";}
  if(e==="soc"){pay(c);G.bdim.soc=clamp(G.bdim.soc+12,0,100);return "永續報告公開了";}
  if(e==="ignore"){if(G.bdim.soc<40){G.bdim.like=clamp(G.bdim.like-6,0,100);return "網友覺得你們在迴避";}return "";}
  if(e==="sponsor"){pay(c*2);G.brand=clamp(G.brand+9,0,100);return "你們的標誌出現在轉播畫面上";}
  if(e==="hype"){pay(Math.round(c*.4));liveProducts().forEach(function(p){p.hype+=250;});return "搭上話題了";}
  return "";
}
function upkeepMult(){
  var g=G.gev;return sty("fix",1)*(1-Math.min(.36,roomLvSum("solar")*.06))*(G.posi==="cost"?.9:1)*(G.progs.lean?.92:1)*(ROLE_KEYS.some(function(r){return G.dgoal[r]==="cost";})?.96:1)*(gevOn("energy")?(g.mit==="save"?1.22:1.5):1)*(G.season==="s_green"?1.2:1)*(modeOf().cost||1)*modFactor("cost");
}

/* ================= 法規 ================= */
function regOf(k){return G.regs[k]||(G.regs[k]={lv:k==="labor"||k==="consumer"?1:0,comp:55});}
function regHot(k){           // 這條法規跟公司現在有多相關 0～1.5
  var l=liveProducts();function any(r){return l.some(function(p){return CATS[p.cat].reg===r;});}
  switch(k){
    case "labor":return [.3,.9,1.6][G.policy.hours]+(G.staff.length>40?.2:0);case "privacy":return l.length?([.3,.7,1.4][G.priv]+(any("privacy")?.3:0))*(done("privacy")?.55:1):0;case "ai":return any("ai")?(done("aisafe")?.5:1):0;
    case "antitrust":return (l.some(function(p){return p.open;})?.6:0)+(G.brand>85?.4:0)+(G.posi==="plat"?.3:0);case "content":return any("content")?.9:0;case "consumer":return l.length?(1-(G.sat==null?1:G.sat))*1.4+.2:0;
    case "green":return (G.sup.fact!=="oem"?.6:0)+(roomLvSum("datacenter")?.4:0)+(l.some(function(p){return CATS[p.cat].hw;})?.3:0);case "finance":return (G.stock?.6:0)+(any("finance")?.6:0);case "safety":return any("safety")?.8:0;case "trade":return countryCount()?.3+countryCount()*.07:0;
  }return 0;
}
function regCost(k){return Math.round((8000+(lastIncome()||0)*.02)*(1+regOf(k).lv*.5)*(1-cov("law")*.3)/1000)*1000;}
function complyReg(k){var c=regCost(k);if(G.money<c)return "資金不足，需要 "+fmtMoney(c);addMoney(-c,"rnd");var r=regOf(k);r.comp=clamp(r.comp+35,0,100);return "";}
function lobbyReg(k){
  var r=regOf(k),c=regCost(k)*2;if(G.stage<3)return "大型企業才有辦法影響政策";if(r.lv<=0)return "目前沒有嚴格規定";if(G.day-(r.lob||-999)<168)return "半年內才剛遊說過";if(G.money<c)return "資金不足，需要 "+fmtMoney(c);
  addMoney(-c,"rnd");r.lob=G.day;if(chance(.2+G.bdim.trust*.004+charPerk("gov",.12))){r.lv--;HOOK.log("「"+REGS[k].name+"」法規放寬了一級","good");}else{G.bdim.soc=clamp(G.bdim.soc-3,0,100);HOOK.log("遊說沒有成功，還被媒體寫了一筆","bad");}return "";
}
function monthRegs(){
  REG_KEYS.forEach(function(k){var r=regOf(k);r.comp=clamp(r.comp-(1.6-cov("law")*1.1),0,100);});
  if(G.stage<1)return;
  if(G.day>300&&chance(.07)){var up=REG_KEYS.filter(function(k){return regOf(k).lv<3&&!regOf(k).due;});if(up.length){var k=wpick(up,function(x){return .3+regHot(x);});regOf(k).due=2;newsPush("法規預告：兩個月後「"+REGS[k].name+"」規定會變嚴（"+REGS[k].desc+"）");HOOK.log("法規預告：「"+REGS[k].name+"」兩個月後變嚴","warn");}}
  REG_KEYS.forEach(function(k){var r=regOf(k);if(r.due&&--r.due<=0){delete r.due;r.lv++;r.comp=clamp(r.comp-20,0,100);newsPush("「"+REGS[k].name+"」新規定上路");}});
  var risk=REG_KEYS.filter(function(k){var r=regOf(k);return r.lv>0&&r.comp<70&&chance(r.lv*.028*(1-r.comp/100)*regHot(k)*(modeOf().reg||1));});
  if(risk.length)G.queue.push({type:"event",ev:regEvent(pick(risk))});
}
function fineMult(){return 1;}
function regEvent(k){
  var R=REGS[k],fine=Math.round(Math.max(4000,Math.round((lastIncome()||0)*R.fine*regOf(k).lv/1000)*1000)*fineMult());
  return {title:"主管機關來函："+R.name,text:"檢查人員認為公司在「"+R.name+"」方面沒有做到規定，"+R.desc+"。可能罰 "+fmtMoney(fine)+"。",choices:[
    {t:"繳罰款並改善",sub:"付 "+fmtMoney(fine)+"，合規度大增",fn:function(){addMoney(-fine,"rnd");regOf(k).comp=clamp(regOf(k).comp+40,0,100);return "改善計畫通過";}},
    {t:"提出申訴",sub:"法務越強越有機會",fn:function(){if(chance(.25+cov("law")*.5)){regOf(k).comp=clamp(regOf(k).comp+10,0,100);return "申訴成功，不用罰錢";}addMoney(-Math.round(fine*1.5),"rnd");G.bdim.trust=clamp(G.bdim.trust-3,0,100);return "申訴失敗，罰得更重";}},
    {t:"低調處理",sub:"付一半，但可能被報導",fn:function(){addMoney(-Math.round(fine*.5),"rnd");if(chance(.45)){G.bdim.trust=clamp(G.bdim.trust-6,0,100);G.rep=clamp(G.rep-3,0,100);return "事情被記者挖出來了";}return "事情暫時過去了";}}]};
}

/* ================= 對手 ================= */
var RSTY={"藍鯨科技":{p:"平台與企業服務",like:["saas","entai","video"],act:{copy:1.4,war:.8,poach:1.2,pr:.6,buy:1.2}},"麥穗數位":{p:"電商與低價",like:["web","fintech","tool"],act:{war:2,copy:1,poach:.6,pr:.6,buy:.6}},
  "星火互動":{p:"遊戲與社群，大起大落",like:["game","social","live"],act:{hype:2,copy:1,pr:1,fail:1.4,poach:.8}},"北極狐軟體":{p:"精品與隱私",like:["creator","health","ai"],act:{poach:1.2,patent:1,hype:.8,fail:.5}},"巨石集團":{p:"硬體與併購",like:["hw","home","car"],act:{buy:2,patent:1.4,war:.8,pr:1}}};
function rivalSty(r){return RSTY[r.name]||{p:r.p||"新興挑戰者",like:r.like||["ai","tool"],act:{copy:1,war:1,hype:1,fail:1,poach:.8}};}
function fillRival(r){if(r.rel==null)r.rel=0;if(!r.hot)r.hot=pick(rivalSty(r).like);return r;}
rivalBest=function(cat){return G.rivals.length?Math.max.apply(null,G.rivals.map(function(r){return r.str[cat]||5;})):4.5;};
rivalTop=function(cat){var b=G.rivals[0]||{name:"同業",str:{},val:0};G.rivals.forEach(function(r){if((r.str[cat]||0)>(b.str[cat]||0))b=r;});return b;};
/* 各產品類型的市占估計 */
function marketShare(cat){
  var me=sum(liveProducts().filter(function(p){return p.cat===cat;}),function(p){return Math.pow(p.score,2.6)*clamp(p.users/Math.max(1,potential(p)),.05,1.2);}),ot=sum(G.rivals,function(r){return Math.pow(r.str[cat]||5,2.6);})*.8+300;
  return me/(me+ot);
}
function warPot(cat){var w=1;G.rivals.forEach(function(r){if(r.war&&r.war.cat===cat)w=Math.min(w,r.war.mine?.93:.86);});return w;}
function monthRivals(){
  G.rivals.forEach(function(r){
    fillRival(r);var S=rivalSty(r),ag=1+(modeOf().rival||0)*1.5-r.rel/160-charPerk("rival",.25);
    var fav=pick(S.like);r.str[fav]=Math.min(9.6,r.str[fav]+.02);
    if(r.war&&--r.war.left<=0){r.war=null;newsPush(r.name+" 的價格戰結束了");}
    if(r.pact&&--r.pact<=0){r.pact=0;newsPush("跟 "+r.name+" 的合作到期了");}
    if(G.day<120||r.pact||!chance(.16*ag))return;
    var act=wpick(Object.keys(S.act),function(k){return S.act[k];}),mine=liveProducts();
    if(act==="copy"&&mine.length){var p=mine.slice().sort(function(a,b){return b.users-a.users;})[0];r.str[p.cat]=Math.min(9.6,r.str[p.cat]+rand(.15,.4));newsPush(r.name+" 推出跟「"+p.name+"」很像的產品");}
    else if(act==="war"&&mine.length){var q=pick(mine);r.war={cat:q.cat,left:irand(2,3)};r.val*=.97;newsPush(r.name+" 在"+CATS[q.cat].name+"市場打價格戰");HOOK.log(r.name+" 對"+CATS[q.cat].name+"開打價格戰，這類市場潛力下降","bad");}
    else if(act==="hype"){var c=pick(S.like);r.str[c]=Math.min(9.6,r.str[c]+.3);r.val*=1.05;newsPush(r.name+" 的"+CATS[c].name+"爆紅，登上熱搜");}
    else if(act==="fail"){var d=pick(S.like);r.str[d]=Math.max(4,r.str[d]-.5);r.val*=.8;newsPush(r.name+" 的新產品失敗，估值大跌");}
    else if(act==="buy"){r.val*=1.08;r.str[pick(CAT_KEYS)]+=.15;newsPush(r.name+" 收購了一家小公司");if(G.ma.length&&chance(.5)){var lost=G.ma.splice(irand(0,G.ma.length-1),1)[0];newsPush(r.name+" 搶先買下 "+lost.name);}}
    else if(act==="pr"&&G.brand>30&&r.rel<10)G.queue.push({type:"event",ev:crisisEvent("smear",r)});
    else if(act==="patent"&&G.stage>=2)G.queue.push({type:"event",ev:patentWar(r)});
    else if(act==="poach"){var t=topStaff(function(x){return x.skill>=55&&!has(x,"loyal")&&x.opt<=G.day&&x.mor<55;});if(t&&chance(.5)){leaveCompany(t,"被 "+r.name+" 挖走");HOOK.log(t.name+" 被 "+r.name+" 挖走了（士氣太低）","bad");}}
  });
  if(G.rivals.length<4&&chance(.05)){
    var y=G.year,n=pick(MA_NAMES)+pick(["","集團","科技"]),nr={name:n,color:pick(["#a98bc0","#7fa66a","#c98a6a","#6a9db0"]),val:2e6*Math.pow(1.35,y),grow:.045,str:{},p:"新興挑戰者",like:[pick(CAT_KEYS),pick(eraNow().hot)]};
    CAT_KEYS.forEach(function(c){nr.str[c]=Math.min(9.3,5+.34*(y-1)+rand(-.4,.3));});nr.like.forEach(function(c){nr.str[c]=Math.min(9.5,nr.str[c]+.6);});G.rivals.push(fillRival(nr));newsPush("新挑戰者 "+n+" 出現，主打"+CATS[nr.like[1]].name);
  }
}
function patentWar(r){
  var c=scaleCash(12000),mine=G.patents.filter(function(p){return p.st==="own";}).length;
  return {title:r.name+" 提出專利訴訟",text:r.name+" 認為你們的產品用到他們的技術，要求賠償。"+(mine?"你手上有 "+mine+" 項專利可以談交換。":"你手上沒有專利可以反制。"),choices:[
    {t:mine?"用專利交換授權":"付授權費和解",sub:mine?"不花錢，關係變好":"付 "+fmtMoney(c),fn:function(){if(mine){r.rel=clamp(r.rel+15,-100,100);return "雙方簽下交互授權";}addMoney(-c,"rnd");return "和解了";}},
    {t:"打官司",sub:"法務和專利越多勝算越高",fn:function(){addMoney(-Math.round(c*.5),"rnd");r.rel=clamp(r.rel-20,-100,100);if(chance(.3+mine*.06+cov("law")*.3)){addMoney(c,"license");G.stats.wonSuit=(G.stats.wonSuit||0)+1;return "勝訴，拿到賠償";}addMoney(-c*2,"rnd");return "敗訴，賠了一大筆";}}]};
}
var RACT={coop:{name:"技術合作",desc:"花錢，一年內對方不會攻擊你，雙方研究 +",cost:1},war:{name:"發動價格戰",desc:"對手在最強的市場變弱，自己那類收入也受影響",cost:2},poach:{name:"挖角",desc:"得到一位強者，關係變差",cost:1.4},sue:{name:"提告侵權",desc:"需要專利，勝訴拿賠償",cost:1},gift:{name:"友善交流",desc:"關係 +12",cost:.3}};
function rivalActCost(a){return Math.round(scaleCash(9000)*RACT[a].cost/1000)*1000;}
function rivalAct(i,a){
  var r=G.rivals[i];if(!r)return "";fillRival(r);if(G.stage<1)return "公司還太小，沒有人理你";if(G.day-(r.acted||-99)<MONTH_DAYS)return "這個月已經對這家公司行動過了";
  var c=rivalActCost(a);if(G.money<c)return "資金不足，需要 "+fmtMoney(c);
  if(a==="coop"&&r.rel<-20)return "關係太差，對方不想談";if(a==="sue"&&!ownPatents())return "要先有專利";
  addMoney(-c,"event");r.acted=G.day;
  if(a==="coop"){r.pact=12;r.rel=clamp(r.rel+20,-100,100);G.research.rp+=20+G.stage*15;chron("跟 "+r.name+" 展開技術合作","deal");}
  if(a==="gift")r.rel=clamp(r.rel+12,-100,100);
  if(a==="war"){var b=CAT_KEYS.slice().sort(function(x,y){return r.str[y]-r.str[x];})[0];r.str[b]=Math.max(4,r.str[b]-.5);r.val*=.92;r.rel=clamp(r.rel-30,-100,100);r.war={cat:b,left:2,mine:1};posAdd("cost",3);}
  if(a==="poach"){r.rel=clamp(r.rel-25,-100,100);var s=newStaff(pick(openRoles().filter(function(x){return ROLE_BASE.indexOf(x)>=0;})),clamp(candBase()+irand(12,20),40,92),{age:irand(28,42)});s.wage=Math.round(s.wage*1.3/50)*50;s.hired=G.day;s.mor=80;G.staff.push(s);assignSeats();HOOK.log("從 "+r.name+" 挖來"+ROLES[s.role].name+" "+s.name+"（能力 "+s.skill+"）","good");}
  if(a==="sue"){r.rel=clamp(r.rel-30,-100,100);if(chance(.35+ownPatents()*.05+cov("law")*.3)){addMoney(c*3,"license");r.val*=.94;G.stats.wonSuit=(G.stats.wonSuit||0)+1;HOOK.log("告贏 "+r.name+"，拿到 "+fmtMoney(c*3),"good");}else HOOK.log("告 "+r.name+" 的官司輸了","bad");}
  memoClear();return "";
}

/* ================= 城市據點 ================= */
function siteById(id){for(var i=0;i<G.sites.length;i++)if(G.sites[i].id===id)return G.sites[i];return null;}
function siteCity(id){var t=siteById(id);return t?t.city:"taipei";}
function siteCap(t){return 6+t.lv*6;}
function siteStaff(id){return G.staff.filter(function(s){return s.site===id;});}
function siteCost(city){return Math.round(260000*CITIES[city].rent*(1+G.sites.length*.12)/1000)*1000;}
function siteMonthly(t){return Math.round((9000+t.lv*9000)*CITIES[t.city].rent);}
function siteBlock(city){
  var C=CITIES[city];if(!C)return "沒有這個城市";if(G.sites.some(function(t){return t.city===city;}))return "這裡已經有據點了";if(city==="taipei")return "總部就在台北";
  if(C.c==="tw"&&G.stage<5&&!G.flags.world)return STAGES[5].name+"才能開分公司";if(C.c!=="tw"&&G.stage<6&&!G.flags.world)return STAGES[6].name+"才能開海外據點";if(G.sites.length>=9)return "據點最多 9 個";
  if(G.money<siteCost(city))return "資金不足，需要 "+fmtMoney(siteCost(city));return "";
}
function openSite(city,type){var e=siteBlock(city);if(e)return e;addMoney(-siteCost(city),"site");G.sites.push({id:G.nextSite++,city:city,type:type||"general",lv:1,build:21,y:G.year});chron("在"+CITIES[city].name+"設立"+SITE_TYPES[type||"general"].name,"world");HOOK.log(CITIES[city].name+"據點開始籌備，21 天後啟用","good");memoClear();return "";}
function siteUp(id){var t=siteById(id);if(!t)return "";if(t.build)return "施工中";if(t.lv>=4)return "已經是最高級";var c=Math.round(siteCost(t.city)*.6*t.lv/1000)*1000;if(G.money<c)return "資金不足，需要 "+fmtMoney(c);addMoney(-c,"site");t.lv++;memoClear();return "";}
function closeSite(id){var t=siteById(id);if(!t)return "";siteStaff(id).forEach(function(s){s.site=null;s.mor=clamp(s.mor-10,0,100);});G.sites=G.sites.filter(function(x){return x!==t;});addMoney(-siteMonthly(t)*2,"site");
  Object.keys(G.world).forEach(function(c){var m=G.world[c];if(m.mode==="office"&&!siteIn(c)){m.mode="online";HOOK.log(COUNTRIES[c].name+"沒有據點了，改成純線上經營","bad");}});chron("關閉"+CITIES[t.city].name+"據點","world");assignSeats();return "";}
function siteIn(c){return G.sites.some(function(t){return CITIES[t.city].c===c;});}
function sendToSite(sid,id){var s=findStaff(sid),t=id?siteById(id):null;if(!s)return "";if(id&&(!t||t.build))return "據點還沒啟用";if(t&&siteStaff(id).length>=siteCap(t))return "這個據點坐滿了";if(s.site===id)return "";s.site=id||null;s.remote=false;s.mor=clamp(s.mor+(id?(has(s,"global")||s.goal==="abroad"?10:s.goal==="family"?-10:-2):3),0,100);if(id)addMoney(-Math.round(s.wage*.5),"site");assignSeats();return "";}
/* 把沒座位的人自動派到有空位的據點 */
function fillSite(id){var t=siteById(id);if(!t||t.build)return 0;var T=SITE_TYPES[t.type],C=CITIES[t.city],l=G.staff.filter(function(s){return !away(s)&&G.mgrs[s.role]!==s.id&&(!s.seat||T.roles.indexOf(s.role)>=0);}).sort(function(a,b){function v(s){return (s.seat?0:3)+(T.roles.indexOf(s.role)>=0?2:0)+(C.clus.roles.indexOf(s.role)>=0?1:0)+(has(s,"global")?1:0);}return v(b)-v(a);}),n=0;while(l.length&&siteStaff(id).length<siteCap(t)){if(sendToSite(l.shift().id,id))break;n++;}return n;}
function tickSites(){G.sites.forEach(function(t){if(t.build&&--t.build<=0){t.build=0;HOOK.log(CITIES[t.city].name+"據點啟用了，可以派人過去","good");memoClear();}});}
/* 時區覆蓋：把據點分成亞太、歐非、美洲三段，三段都有就能全天接力 */
function sunCover(){return memo("sun",function(){var z={1:1};G.sites.forEach(function(t){if(!t.build){var h=COUNTRIES[CITIES[t.city].c].tz;z[h>=5?1:h>=-1?2:3]=1;}});return Object.keys(z).length;});}

/* ================= 海外市場 ================= */
var WSCALE=.13;
function worldOpen(){return G.stage>=5||!!G.flags.world;}
function worldList(){return Object.keys(G.world);}
function countryCount(){return worldList().length;}
function overseasShare(){var t=lastIncome();return t>0?clamp((G.fin.last.overseas||0)/t,0,1):0;}
function worldLoad(){return memo("wl",function(){var l=liveProducts(),u=sum(l,function(p){return p.users;});if(!u)return 0;var avg=_serverLoad()/u;return sum(worldList(),function(c){return G.world[c].users;})*avg*.6;});}
function entryCost(c,mode){return Math.round(ENTRY[mode].cost*(.5+COUNTRIES[c].size*.28)/1000)*1000;}
function entryBlock(c,mode){
  var E=ENTRY[mode];if(c==="tw")return "台灣是本地市場";if(!worldOpen())return STAGES[5].name+"才能進軍海外";if(E.stage&&G.stage<E.stage&&!G.flags.world)return STAGES[E.stage].name+"才能用這種方式";
  if(mode==="office"&&!siteIn(c))return "要先在當地開據點";if(!liveProducts().length)return "沒有可以賣的產品";var c2=entryCost(c,mode);return G.money<c2?"資金不足，需要 "+fmtMoney(c2):"";
}
function enterMarket(c,mode){
  var e=entryBlock(c,mode);if(e)return e;var m=G.world[c],E=ENTRY[mode];addMoney(-entryCost(c,mode),"site");
  if(m){m.mode=mode;m.wait=Math.round(E.days/2);}
  else{G.world[c]={mode:mode,wait:E.days,loc:mode==="agent"||mode==="jv"?40:mode==="buy"?60:15,brand:mode==="buy"?25:5,users:mode==="buy"?Math.round(8000*COUNTRIES[c].size):0,rev:0,last:0,fx:1,y:G.year,comp:55};chron("進軍"+COUNTRIES[c].name+"市場（"+E.name+"）","world");G.stats.countries=Math.max(G.stats.countries||0,countryCount());}
  if(mode==="buy")G.integ=clamp(G.integ+8,0,30);posAdd("scale",4);memoClear();return "";
}
function locCost(c){var m=G.world[c];return Math.round(30000*(1+COUNTRIES[c].lang)*(1+COUNTRIES[c].size*.3)*(1+m.loc/60)*(done("nlp")?.6:1)/1000)*1000;}
function localize(c){var m=G.world[c];if(!m)return "";if(m.loc>=100)return "在地化已經完成";var k=locCost(c);if(G.money<k)return "資金不足，需要 "+fmtMoney(k);addMoney(-k,"site");m.loc=Math.min(100,m.loc+20);return "";}
function exitMarket(c){var m=G.world[c];if(!m)return "";addMoney(-Math.round(entryCost(c,m.mode)*.15),"site");delete G.world[c];chron("退出"+COUNTRIES[c].name+"市場","world");memoClear();return "";}
function worldKick(L){worldList().forEach(function(c){var m=G.world[c];if(!m.wait)m.users=Math.round(m.users*1.04+200*COUNTRIES[c].size);});}
/* 一個國家的目標使用者與每日收入 */
function marketTarget(c){
  return memo("mt:"+c,function(){
    var m=G.world[c],K=COUNTRIES[c],E=ENTRY[m.mode],u=0,r=0,lf=1-K.lang*(1-m.loc/100)*.75,eff=E.eff*lf*(.55+m.brand/100*.9)*(1+(done("gbrand")?.1:0)+(done("edge")?.08:0)+Math.min(.24,roomLvSum("gops")*.08)+(G.sites.some(function(t){return t.type==="support"&&!t.build;})?.05:0))*(sunCover()>=2?1.04:1);
    if(gevOn("tradewar"))eff*=G.gev.mit==="stock"?.93:.85;if(gevOn("quake")&&G.gev.c===c)eff*=.6;
    var ce=clamp(1.25-K.comp*.045-.012*G.year,.6,1.1);
    liveProducts().forEach(function(p){
      if(p.ov===false)return;var x=potential(p)/(G.homeCut||1)*K.size*WSCALE*(K.pref[p.cat]||1)*eff*ce*(p.price==="high"?1-K.price*.35:p.price==="low"?1+K.price*.15:1);u+=x;r+=x*CATS[p.cat].arpu*revMult(p)*(1-K.price*.22);});
    return {u:u,r:r};
  });
}
function tickWorld(){
  var tot=0;
  worldList().forEach(function(c){
    var m=G.world[c],K=COUNTRIES[c],E=ENTRY[m.mode];if(m.wait>0){m.wait--;return;}
    var T=marketTarget(c);m.users+=(T.u-m.users)*(m.users<T.u?.014:.04);
    var r=T.u>0?m.users*(T.r/T.u)*m.fx*(1-(E.cut||0))*(1-K.tax*.4)*(G.posi==="scale"?1.12:1):0;m.rev+=r;tot+=r;
    m.brand=clamp(m.brand+(.02+E.eff*.03+G.brand*.0004)*(done("gbrand")?1.3:1)-m.brand*.0006,0,100);
  });
  if(tot>0)addMoney(Math.round(tot),"overseas");
}
function monthWorld(){
  var cost=0;
  worldList().forEach(function(c){
    var m=G.world[c],K=COUNTRIES[c];m.last=m.rev;m.rev=0;cost+=ENTRY[m.mode].mon*(.6+K.size*.2);m.fx=clamp(m.fx*(1+gauss()*K.fxv)+(1-m.fx)*.04,.72,1.35);
    if(done("nlp"))m.loc=Math.min(100,m.loc+2);if(!m.wait&&chance(.03*(1.6-K.stab)))G.queue.push({type:"event",ev:regionEvent(c)});
  });
  if(cost)addMoney(-Math.round(cost),"site");
  var s=sum(G.sites,siteMonthly);if(s)addMoney(-s,"site");
}
function regionEvent(c){
  var m=G.world[c],K=COUNTRIES[c],v=Math.max(6000,Math.round((m.last||20000)*.35/1000)*1000);
  return pick([
    {title:K.name+"：在地文化踩雷",text:"廣告裡的一個手勢在"+K.name+"有不好的意思，當地使用者很不滿。",choices:[{t:"道歉並重拍",sub:"花 "+fmtMoney(v)+"，在地化 +",fn:function(){addMoney(-v,"mkt");m.loc=Math.min(100,m.loc+8);return "當地媒體肯定你們的處理";}},{t:"等風頭過去",sub:"使用者 −12%",fn:function(){m.users*=.88;return "使用者走了一些";}}]},
    {title:K.name+"：新的資料落地規定",text:K.name+"要求使用者資料要存在當地。",choices:[{t:"配合調整",sub:"花 "+fmtMoney(v),fn:function(){addMoney(-v,"rnd");m.comp=Math.min(100,m.comp+20);return "完成合規調整";}},{t:"暫停部分服務",sub:"使用者 −20%",fn:function(){m.users*=.8;return "先停掉受影響的功能";}}]},
    {title:K.name+"：付款習慣不同",text:"當地人習慣用「"+K.pay+"」，你們的結帳頁沒有支援。",choices:[{t:"串接當地付款",sub:"花 "+fmtMoney(Math.round(v*.7)),fn:function(){addMoney(-Math.round(v*.7),"rnd");m.users*=1.1;m.loc=Math.min(100,m.loc+6);return "結帳率明顯變好";}},{t:"先不處理",fn:function(){return "";}}]},
    {title:K.name+"：當地節慶檔期",text:"一年最大的節慶快到了，要不要辦在地活動？",choices:[{t:"辦活動",sub:"花 "+fmtMoney(v)+"，品牌 +",fn:function(){addMoney(-v,"mkt");m.brand=clamp(m.brand+7,0,100);m.users*=1.08;return "活動辦得很熱鬧";}},{t:"這次跳過",fn:function(){return "";}}]}]);
}

/* ================= 供應鏈 ================= */
function supOf(id){return SUPPLIERS.filter(function(s){return s.id===id;})[0]||SUPPLIERS[0];}
function hasHw(){return liveProducts().some(function(p){return CATS[p.cat].hw;});}
/* 良率 0.7～0.99 */
function yieldRate(){var q=supOf(G.sup.main).q;return clamp(.8+(q-1)*.4+(staffOf("hwe").length?Math.min(.08,sum(staffOf("hwe"),function(s){return s.skill;})/4000):0)+Math.min(.06,roomLvSum("hwtest")*.02)+(done("vision")?.04:0)+G.sup.auto*.02,.7,.99);}
/* 供貨率 0.4～1 */
function supplyRate(){return memo("spr",function(){
  var S=G.sup,r=supOf(S.main).rel*.5+.5;
  if(S.cut){var soft=STOCKP[S.stock].buf*.6+(S.alt?.25:0)+cov("scm")*.2+Math.min(.2,roomLvSum("warehouse")*.07);r-=S.cut.sev*(1-clamp(soft,0,.85))*(done("resil")?.5:1);}
  if(gevOn()&&gevDef().supply)r*=1-(1-gevDef().supply)*(G.gev.mit==="stock"?.5:1)*(done("resil")?.5:1);
  r*=LOGIS[S.log].sp;return clamp(r,.4,1.04);});}
/* 硬體類產品的收入倍率：供貨、良率、零件價格、工廠 */
function hwFactor(){return memo("hwf",function(){
  var S=G.sup,m=supOf(S.main),f=FACT[S.fact];
  var margin=1-(m.price-1)*.35-(LOGIS[S.log].cost-1)*.25-(STOCKP[S.stock].cost-1)*.2+(f.margin||0)+S.auto*.03+(done("recycle")?.03:0)+(done("sp_hw")?.15:0)+charPerk("supply",.03);
  return clamp(supplyRate()*(yieldRate()+.12)*margin,.3,1.6);});}
function setSupply(k,v){
  var S=G.sup;if(k==="main"){S.main=v;if(S.alt===v)S.alt=null;}else if(k==="alt")S.alt=S.alt===v||S.main===v?null:v;else if(k==="log")S.log=v;else if(k==="stock")S.stock=v;
  else if(k==="fact"){var F=FACT[v];if(v===S.fact)return "";if(v!=="oem"){if(G.stage<3)return "大型企業才能投資工廠";if(G.money<F.cost)return "資金不足，需要 "+fmtMoney(F.cost);addMoney(-F.cost,"supply");chron(v==="own"?"自建工廠動工":"合資工廠成立","deal");}S.fact=v;S.auto=0;}
  else if(k==="auto"){if(S.fact==="oem")return "要先有工廠";if(!done("autofac"))return "先研究「自動化工廠」";if(S.auto>=3)return "已經全自動";var c=1500000*(S.auto+1);if(G.money<c)return "資金不足，需要 "+fmtMoney(c);addMoney(-c,"supply");S.auto++;}
  memoClear();return "";
}
function monthSupply(){
  var S=G.sup,f=FACT[S.fact];if(f.mon)addMoney(-Math.round(f.mon*(1-S.auto*.12)*(1-(G.sites.some(function(t){return t.type==="factory"&&!t.build;})?.15:0))),"supply");
  if(S.cut&&--S.cut.left<=0){S.cut=null;HOOK.log("供應恢復正常","good");}
  if(!hasHw())return;
  var m=supOf(S.main),g=m.green;G.bdim.soc=clamp(G.bdim.soc+(g-.55)*1.5+(done("recycle")?.4:0),0,100);
  if(!S.cut&&chance((1-m.rel)*.45*(1-cov("scm")*.4))){S.cut={left:irand(1,3),sev:rand(.25,.6),why:pick(["零件缺貨","工廠停電","港口塞船","供應商改款"])};HOOK.log(m.name+" "+S.cut.why+"，硬體供貨受影響","bad");}
  if(yieldRate()<.8&&chance(.05))G.queue.push({type:"event",ev:recallEvent()});
  memoClear();
}
function recallEvent(){
  var p=pick(liveProducts().filter(function(x){return CATS[x.cat].hw;})),c=scaleCash(16000);
  return {title:"品質問題：要不要召回？",text:"「"+p.name+"」有一批零件會過熱。目前還沒有人受傷。",choices:[{t:"全面召回",sub:"花 "+fmtMoney(c)+"，信任 +",fn:function(){addMoney(-c,"supply");G.bdim.trust=clamp(G.bdim.trust+6,0,100);chron("主動召回「"+p.name+"」","crisis");return "消費者認為你們很負責";}},{t:"只換有回報的",sub:"便宜，但有風險",fn:function(){addMoney(-Math.round(c*.25),"supply");if(chance(.45)){G.bdim.trust=clamp(G.bdim.trust-12,0,100);p.users=Math.round(p.users*.75);return "新聞報導了過熱事故……";}return "幸好沒有擴大";}}]};
}

/* ================= 資金、投資人、股市 ================= */
function profitAvg(){return G.exp3.length?sum(G.exp3)/G.exp3.length:0;}      // 近三個月平均盈餘
function creditOf(){
  var v=0,inc=avgRevenue3(),p=profitAvg();if(p>0)v+=2;if(G.money>inc*.5&&G.money>0)v+=1;if(G.loan<=inc*1.5)v+=1;else if(G.loan>inc*4+20000)v-=2;if(G.debtMonths)v-=2;if(cov("fin")>.6)v+=1;if(G.stock)v+=1;
  return v>=5?"A+":v>=4?"A":v>=2?"B":v>=0?"C":"D";
}
function loanRate(){return .012*({"A+":.6,A:.75,B:1,C:1.2,D:1.5}[creditOf()])*(1-cov("fin")*.2)*(G.posi==="acq"?1.1:1)*sty("loan",1)/Math.pow(ECON[G.econ.k].fund,.4);}
function taxRate(){return COUNTRIES.tw.tax*(1-cov("fin")*.2)*(modeOf().tax||1)*sty("tax",1);}
/* 現金流預測：以近三個月平均為基準，加上已知的應收與維護合約，保守時打折 */
function forecast(n,mult){var p=profitAvg()*(mult||1),r=sum(G.recv,function(x){return x.v;});return G.money+r+p*n;}
function runway(){var p=profitAvg();return p<0&&G.money>0?G.money/-p:p<0?0:99;}
var INV_W={growth:function(){return G.rev3.length>1&&G.rev3[G.rev3.length-1]>G.rev3[0]*1.03?3:-3;},profit:function(){return profitAvg()>0?2.5:-4;},tech:function(){return (G.research.cur?1.5:-2)+Math.min(2,ownPatents()*.4);},brand:function(){return (G.bdim.like+G.bdim.trust-85)*.08;},patient:function(){return avgMorale()>=55?1:-.5;},short:function(){return G.stock||G.div>0?1:-2.2;}};
function addInvestor(share,type){var used=G.invs.map(function(i){return i.name;}),n=INV_NAMES.filter(function(x){return used.indexOf(x)<0;});G.invs.push({name:n.length?pick(n):"聯合資本"+(G.invs.length+1),type:type||pick(Object.keys(INVT)),share:share,sat:65});}
function raiseTerms(){var v=valuation(),sh=.1,m=ECON[G.econ.k].fund*(1+charPerk("mentor",.1));return {share:sh,cash:Math.round(v*sh*clamp(m,.4,1.5)*.95/10000)*10000};}
function raiseFund(type){
  if(G.stock)return "上市後請用現金增資";if(G.day-(G.flags.raise||-999)<336)return "一年只能募資一次";if(G.equity*.9<.25)return "再稀釋下去就會失去公司了";if(G.stage<1)return "公司還太小";
  var t=raiseTerms();G.flags.raise=G.day;G.equity*=1-t.share;addMoney(t.cash,"invest");addInvestor(t.share,type);chron("完成一輪募資 "+fmtMoney(t.cash),"deal");return "";
}
function invSat(){return G.invs.length?sum(G.invs,function(i){return i.sat*i.share;})/Math.max(.001,sum(G.invs,function(i){return i.share;})):70;}
function monthInvestors(){
  G.invs.forEach(function(i){i.sat=clamp(i.sat+(INV_W[i.type]?INV_W[i.type]():0)+roomLvSum("board")*.8+(65-i.sat)*.04,0,100);});
  var mad=G.invs.filter(function(i){return i.sat<25;})[0];
  if(mad&&G.day-(G.flags.invMad||-999)>168){G.flags.invMad=G.day;var c=Math.round(Math.max(20000,Math.max(0,G.money)*.05)/1000)*1000;
    G.queue.push({type:"event",ev:{title:"投資人不滿："+mad.name,text:mad.name+"（"+INVT[mad.type].name+"）對公司的表現很不滿。"+INVT[mad.type].desc+"。",choices:[{t:"開會說明計畫",sub:"士氣 −，對方暫時接受",fn:function(){mad.sat=48;G.staff.forEach(function(s){s.mor=clamp(s.mor-3,0,100);});return "對方願意再等一季";}},{t:"發一次特別股利",sub:"付 "+fmtMoney(c),fn:function(){addMoney(-c,"div");mad.sat=70;return "投資人滿意地離開了";}},{t:"買回股份",sub:"付估值的 "+pct(mad.share*1.2),fn:function(){var v=Math.round(valuation()*mad.share*1.2);if(G.money<v){mad.sat=30;return "錢不夠，對方更不高興了";}addMoney(-v,"div");G.equity=Math.min(1,G.equity/(1-mad.share));G.invs=G.invs.filter(function(x){return x!==mad;});return mad.name+" 退出了";}}]}});}
}
/* ---------- 股市 ---------- */
var SHARES=1e7;
function initStock(){
  if(G.stock)return;var v=valuation(),n=SHARES;G.stock={n:n,p:Math.max(1,v/n),hist:[],exp:Math.max(1000,avgRevenue3()*3),sent:0,why:[],q:[0,0]};G.stock.hist.push(Math.round(G.stock.p*100)/100);G.stock.ipo=G.stock.p;
  if(!G.invs.length)addInvestor(.05,"patient");
}
function marketCap(){return G.stock?G.stock.p*G.stock.n:valuation();}
function stockWhy(t,v){G.stock.why.unshift({d:G.day,t:t,v:v});if(G.stock.why.length>12)G.stock.why.pop();}
function stockMul(){return 1;}function stockVol(){return 1;}      // 董事、股東、承銷商對股價的影響，在 sys-ipo.js
function tickStock(){
  var S=G.stock;if(!S||G.dow>=5)return;
  var tg=valuation()/S.n*(1+S.sent)*(ECON[G.econ.k].fund>1?1.08:ECON[G.econ.k].fund<.8?.85:1)*(1+(invSat()-55)*.002)*stockMul();
  S.p=Math.max(.05,S.p*clamp(1+(tg/S.p-1)*.05+gauss()*.014*stockVol(),.9,1.1));S.sent*=.985;
  if(G.dow===4){S.hist.push(Math.round(S.p*100)/100);if(S.hist.length>110)S.hist.shift();}
}
/* 財報：季末比對分析師預期 */
function quarterReport(){
  var S=G.stock;if(!S)return;var act=sum(G.rev3),r=act/Math.max(1,S.exp),old=S.p,t;
  if(r>=1.05){S.sent+=.06;t="營收高於預期 "+pct(r-1);}else if(r<=.93){S.sent-=.09;t="營收低於預期 "+pct(1-r);}else{S.sent+=.01;t="營收符合預期";}
  stockWhy(t,r>=1.05?1:r<=.93?-1:0);S.q=[act,S.exp];S.exp=Math.max(1000,(act*.75+S.exp*.25)*(1.03+(G.econ.k==="boom"?.03:G.econ.k==="slow"||G.econ.k==="crisis"?-.05:0)));
  if(r>=1.05)G.stats.beat=(G.stats.beat||0)+1;
  if(G.div){var v=Math.round(Math.max(0,profitAvg()*3)*G.div);if(v>0&&G.money>v*1.5){addMoney(-v,"div");S.sent+=.02;stockWhy("發放股利 "+fmtMoney(v),1);G.stats.div=(G.stats.div||0)+v;}}
  G.queue.push({type:"earn",r:r,t:t,p:old});
  if(G.equity<.34&&G.day-(G.flags.hostile||-999)>500&&S.p<S.ipo*1.2&&chance(.35)){G.flags.hostile=G.day;G.queue.push({type:"event",ev:hostileEvent()});}
}
function hostileEvent(){
  var r=G.rivals.slice().sort(function(a,b){return b.val-a.val;})[0]||{name:"神秘基金"},c=Math.round(marketCap()*.06/1e4)*1e4;
  return {title:"惡意收購警報",text:r.name+" 在市場上大量買進你的股票。你只剩 "+pct(G.equity)+" 股份，董事會很緊張。",choices:[{t:"公司買回股票",sub:"花 "+fmtMoney(c)+"，股份比例上升",fn:function(){if(G.money<c){G.equity*=.92;return "錢不夠買回，對方又多拿了一些";}addMoney(-c,"div");G.equity=Math.min(1,G.equity*1.08);return "守住了公司";}},{t:"找友好的投資人幫忙",sub:"投資人滿意度越高越可靠",fn:function(){if(chance(invSat()/100)){G.equity*=.97;return "投資人站在你這邊";}G.equity*=.88;G.staff.forEach(function(s){s.mor=clamp(s.mor-8,0,100);});return "對方進了董事會，公司氣氛很差";}}]};
}
function buyback(p){var S=G.stock;if(!S)return "還沒上市";if(G.day-(S.act||-99)<84)return "一季只能操作一次";var c=Math.round(marketCap()*p);if(G.money<c)return "資金不足，需要 "+fmtMoney(c);S.act=G.day;addMoney(-c,"div");S.n*=1-p;G.equity=Math.min(1,G.equity/(1-p));S.sent+=.05;stockWhy("公司買回股票",1);return "";}
function issueStock(p){var S=G.stock;if(!S)return "還沒上市";if(G.day-(S.act||-99)<84)return "一季只能操作一次";if(G.equity*(1-p)<.12)return "再稀釋下去就會失去公司了";var v=Math.round(marketCap()*p*.95);S.act=G.day;S.n/=1-p;G.equity*=1-p;addMoney(v,"invest");S.sent-=.07;stockWhy("現金增資 "+fmtMoney(v),-1);return "";}

/* ================= 子公司、內部創業、投資新創、併購 ================= */
function newSub(name,cat,val,rev,from){var s={id:G.nextPid++,name:name,cat:cat,val:val,rev:rev,auto:1,mor:65,y:G.year,from:from};G.subs.push(s);G.stats.subs=(G.stats.subs||0)+1;posAdd("scale",2);chron("子公司「"+name+"」成立","deal");memoClear();return s;}
var SUB_AUTO=[{name:"集團主導",g:.004,m:.2,desc:"上繳多，成長慢"},{name:"共同決定",g:.009,m:.15,desc:"折衷"},{name:"高度自主",g:.015,m:.09,desc:"成長快，上繳少，風險高"}];
function subDividend(s){return Math.round(s.rev*SUB_AUTO[s.auto].m*(s.pub?.55:1)*(1+cov("exe")*.1));}
function monthSubs(){
  var t=0,E=ECON[G.econ.k],hot=eraNow().hot;
  G.subs.forEach(function(s){var A=SUB_AUTO[s.auto],g=A.g+(E.pot-1)*.06+(hot.indexOf(s.cat)>=0?.008:0)+cov("exe")*.003+gauss()*.018;s.val*=1+g;s.rev*=1+g;t+=subDividend(s);s.mor=clamp(s.mor+(s.auto-1)*1.5+gauss()*2,20,95);if(s.auto===2&&chance(.008)){s.val*=.75;s.rev*=.8;HOOK.log("子公司「"+s.name+"」策略失誤，估值下滑","bad");}});
  if(t)addMoney(t,"sub");
  G.cvc=G.cvc.filter(function(c){if(--c.left>0)return true;var r=rnd(),m=r<.42?0:r<.75?1.5:r<.95?3:7,v=Math.round(c.amt*m);if(v)addMoney(v,"license");HOOK.log(m?"投資的新創「"+c.name+"」退場，拿回 "+fmtMoney(v):"投資的新創「"+c.name+"」倒了",m>1?"good":"bad");if(m>=7)chron("早期投資的「"+c.name+"」大獲成功","deal");return false;});
}
function subAct(id,a){
  var s=G.subs.filter(function(x){return x.id===id;})[0];if(!s)return "";
  if(a==="ipo"){if(s.pub)return "已經上市了";if(s.val<8e6)return "估值要 "+fmtMoney(8e6);var v=Math.round(s.val*.35);s.pub=1;addMoney(v,"invest");G.stats.spin=(G.stats.spin||0)+1;chron("子公司「"+s.name+"」獨立上市，回收 "+fmtMoney(v),"deal");return "";}
  if(a==="sell"){var p=Math.round(s.val*.9*ECON[G.econ.k].ma);addMoney(p,"invest");G.subs=G.subs.filter(function(x){return x!==s;});chron("出售子公司「"+s.name+"」，"+fmtMoney(p),"deal");memoClear();return "";}
  if(a==="fund"){var c=Math.round(s.val*.12);if(G.money<c)return "資金不足，需要 "+fmtMoney(c);addMoney(-c,"sub");s.val*=1.14;s.rev*=1.1;return "";}
  if(/^a\d$/.test(a))s.auto=+a[1];return "";
}
function spinProduct(pid){var p=productById(pid);if(!p||p.status!=="live")return "";if(G.stage<5)return STAGES[5].name+"才能成立子公司";var d=dailyRev(p);if(d*28<30000)return "產品月收入要 $30,000 以上";newSub(p.name+"公司",p.cat,d*28*22,d*28,"product");p.status="spun";p.users=0;p.endY=G.year;memoClear();return "";}
var INNO_ST=["市場研究","原型製作","早期測試"];
function startInno(cat){
  if(G.stage<3)return "大型企業才有餘力內部創業";if(G.inno.length>=1+roomsOf("innolab").length)return "同時進行的內部創業太多（創新實驗室可增加）";if(!catUnlocked(cat))return "這類產品還沒解鎖";var c=innoCost(0);if(G.money<c)return "資金不足，需要 "+fmtMoney(c);
  addMoney(-c,"rnd");G.inno.push({id:G.nextPid++,cat:cat,name:productName(cat),st:0,left:28,odds:clamp(.5+cd("risk")*.08+cd("auth")*.06+(G.progs.propose?.08:0)+roomLvSum("innolab")*.04+(G.sites.some(function(t){return t.type==="inno";})?.06:0),.3,.85),wait:false});return "";
}
function innoCost(st){return Math.round((60000+st*90000)*(1+(G.stage-3)*.5)/1000)*1000;}
function tickInno(){
  G.inno.slice().forEach(function(x){
    if(x.wait||--x.left>0)return;
    if(!chance(x.odds)){G.inno=G.inno.filter(function(y){return y!==x;});G.research.rp+=20;HOOK.log("內部創業「"+x.name+"」在"+INNO_ST[x.st]+"階段停下來了，團隊帶回一些經驗","");return;}
    x.st++;if(x.st<3){x.wait=true;HOOK.log("內部創業「"+x.name+"」通過"+INNO_ST[x.st-1]+"，等你決定要不要加碼","good");return;}
    G.inno=G.inno.filter(function(y){return y!==x;});
    var L={id:G.nextPid++,name:x.name,cat:x.cat,aud:AUD_KEYS.slice().sort(function(a,b){return CATS[x.cat].aud[b]-CATS[x.cat].aud[a];})[0],size:1,score:Math.round(clamp(expectation()+2.4+rand(0,1.4),5.5,9.4)*10)/10,users:500,fresh:100,launched:G.day,rev:0,revM:0,hype:400,updates:0,status:"live",peak:500,quality:70,inno:1};
    fillProduct(L);G.products.push(L);G.stats.products++;G.stats.cats[x.cat]=1;G.stats.inno=(G.stats.inno||0)+1;G.stats.bestScore=Math.max(G.stats.bestScore,L.score);posAdd("inno",6);chron("內部創業「"+x.name+"」正式上市，評分 "+L.score.toFixed(1),"product");HOOK.log("內部創業「"+x.name+"」成功上市！評分 "+L.score.toFixed(1),"good");memoClear();
  });
}
function innoGo(id,go){var x=G.inno.filter(function(y){return y.id===id;})[0];if(!x)return "";if(!go){G.inno=G.inno.filter(function(y){return y!==x;});return "";}var c=innoCost(x.st);if(G.money<c)return "資金不足，需要 "+fmtMoney(c);addMoney(-c,"rnd");x.wait=false;x.left=28+x.st*14;return "";}
function cvcInvest(){if(G.stage<4)return "上市集團才有創投部門";if(G.cvc.length>=5)return "最多同時投資 5 家";var c=Math.round(300000*(1+(G.stage-4)*.8)/1e4)*1e4;if(G.money<c)return "資金不足，需要 "+fmtMoney(c);addMoney(-c,"invest");G.cvc.push({name:pick(MA_NAMES),amt:c,left:irand(12,24),cat:pick(eraNow().hot)});return "";}
/* ---------- 併購 ---------- */
function newMA(){
  if(G.stage<3)return;var used=G.ma.map(function(m){return m.name;}).concat(G.subs.map(function(s){return s.name;}));G.ma=[];
  var n=irand(2,3)+(G.stage>=6?1:0);
  for(var i=0;i<n;i++){var nm=pick(MA_NAMES);if(used.indexOf(nm)>=0)continue;used.push(nm);
    var type=pick(Object.keys(MATYPE)),cat=pick(CAT_KEYS.filter(function(c){return !CATS[c].stage||CATS[c].stage<=G.stage;})),price=Math.round(valuation()*rand(.015,.07)*ECON[G.econ.k].ma*(G.posi==="acq"?.9:1)/1e4)*1e4;
    G.ma.push({id:G.nextPid++,name:nm,type:type,cat:cat,price:Math.max(300000,price),staff:irand(3,8),gap:irand(10,80),risk:chance(.25)?pick(["帳上有未揭露的債務","核心員工想離開","有官司在身上","程式碼品質很差"]):null,seen:false});}
}
function ddCost(m){return Math.round(m.price*.02/1000)*1000;}
function dueDil(id){var m=G.ma.filter(function(x){return x.id===id;})[0];if(!m||m.seen)return "";var c=ddCost(m);if(G.money<c)return "資金不足";addMoney(-c,"rnd");m.seen=true;return "";}
function acquireCo(id,sub){
  var m=G.ma.filter(function(x){return x.id===id;})[0];if(!m)return "這家公司已經被買走了";if(G.money<m.price)return "資金不足，需要 "+fmtMoney(m.price);if(sub&&G.stage<5)return STAGES[5].name+"才能設立子公司";
  addMoney(-m.price,"ma");G.ma=G.ma.filter(function(x){return x!==m;});G.stats.ma=(G.stats.ma||0)+1;posAdd("acq",10);
  if(m.risk){var hit=Math.round(m.price*.15);addMoney(-hit,"ma");G.integ=clamp(G.integ+4,0,30);HOOK.log("併購後才發現"+m.name+m.risk+"，多花 "+fmtMoney(hit),"bad");}
  if(sub){newSub(m.name,m.cat,m.price*.95,Math.round(m.price*.032),"ma");return "";}
  G.integ=clamp(G.integ+m.gap*.14*(1-cov("law")*.25)*(1-cov("hrs")*.25)*(G.posi==="acq"?.7:1),0,30);
  if(m.type==="talent")for(var i=0;i<m.staff;i++){var s=newStaff(pick(["eng","eng","des","mkt","pm"].filter(function(r){return openRoles().indexOf(r)>=0;})),clamp(candBase()+irand(8,20),35,92));s.hired=G.day;s.mor=60;G.staff.push(s);}
  if(m.type==="tech"){G.research.rp+=Math.round(80+m.price/60000);G.patents.push({k:"ma"+m.id,name:m.name+"核心技術",q:irand(2,5),st:"own",lic:false,y:G.year});}
  if(m.type==="market"||m.type==="pivot"){var C=CATS[m.cat],L={id:G.nextPid++,name:uniqueName(m.name.slice(0,4)+pick(PNAME_B[m.cat])),cat:m.cat,aud:"work",size:1,score:Math.round(clamp(expectation()+1.9+rand(0,.9),5,9)*10)/10,users:0,fresh:80,launched:G.day,rev:0,revM:0,hype:200,updates:1,status:"live",peak:0,quality:60};fillProduct(L);L.debt=irand(25,50);G.products.push(L);L.users=Math.round(potential(L)*.7);L.peak=L.users;G.stats.cats[m.cat]=1;if(m.type==="pivot"&&C.res&&!done(C.res)){G.research.done[C.res]=true;HOOK.log("因為併購，直接得到「"+RESEARCH[C.res].name+"」技術","good");}}
  if(m.type==="channel"){G.brand=clamp(G.brand+6,0,100);worldList().forEach(function(c){G.world[c].brand=clamp(G.world[c].brand+8,0,100);});G.sup.alt=G.sup.alt||SUPPLIERS[1].id;}
  if(m.type==="defend")G.rivals.forEach(function(r){r.str[m.cat]=Math.max(4,r.str[m.cat]-.35);r.rel=clamp((r.rel||0)-5,-100,100);});
  chron("併購 "+m.name+"（"+MATYPE[m.type].name+"），"+fmtMoney(m.price),"deal");assignSeats();return "";
}

/* ================= 品牌六面向、行銷疲勞、社群、公關危機 ================= */
function tickBrand(){
  var d=G.bdim,sat=G.sat==null?1:G.sat,l=liveProducts(),avg=l.length?sum(l,function(p){return p.score;})/l.length:5;
  function to(k,t,s){d[k]=clamp(d[k]+(t-d[k])*s,0,100);}
  to("trust",30+sat*20+cov("sec")*8+(done("privacy")?8:0)+[6,0,-8][G.priv]+(done("aisafe")?3:0)+roomLvSum("showroom")*2+G.rep*.12,.004);
  to("like",22+avg*3.4+(done("commu")?5:0)+roomLvSum("museum")*2+Math.min(8,G.fans/60000),.004);
  to("pro",18+G.rep*.3+ownPatents()*1.4+(done("quantum")?10:0)+(G.progs.talk?6:0),.004);
  to("lux",12+(l.some(function(p){return p.price==="high"&&p.score>=7.5;})?28:0)+(G.posi==="lux"?15:0),.004);
  to("soc",28+(done("green")?6:0)+(done("a11y")?5:0)+(done("recycle")?5:0)+(G.progs.volunteer?10:0)+officeScore().grn*.5+cd("soc")*12+[4,0,-7][G.policy.hours],.004*(G.season==="s_green"?2:1));
  var cr=sum(G.staff,function(s){return s.role==="cre"&&present(s)?s.skill:0;}),tg=totalUsers()*.04*(done("commu")?1.6:1)*(d.like/50)+cr*60+roomLvSum("livestudio")*4000;G.fans=Math.max(0,G.fans+(tg-G.fans)*.01);
  G.brand=clamp(G.brand+cd("voice")*.02+officeScore().brd*.0006+charPerk("press",.02),0,100);
  Object.keys(G.mfat).forEach(function(k){G.mfat[k]=Math.max(0,G.mfat[k]-1);if(!G.mfat[k])delete G.mfat[k];});
}
function mktFatigue(i){return 1-clamp((G.mfat[i]||0)/170,0,.6);}
function campBlock(i){var C=CAMPAIGNS[i];if(C.stage&&G.stage<C.stage)return STAGES[C.stage].name+"才能辦";if(C.res&&!done(C.res))return "先研究「"+RESEARCH[C.res].name+"」";return "";}
function campaignDone(L,i){var C=CAMPAIGNS[i];G.mfat[i]=clamp((G.mfat[i]||0)+(done("channel")?24:34),0,140);if(C.dim)Object.keys(C.dim).forEach(function(k){G.bdim[k]=clamp(G.bdim[k]+C.dim[k],0,100);});}
function crisisEvent(id,r){
  var D=CRISES[id],l=liveProducts(),p=l.length?l.slice().sort(function(a,b){return b.users-a.users;})[0]:null,c=scaleCash(5000),truth=id!=="smear",k=1-Math.min(.45,roomLvSum("press")*.12+(staffOf("mkt").some(function(s){return s.sk&&s.sk.pr>60;})?.15:0));
  function hurt(v){v*=k;G.bdim[D.ch]=clamp(G.bdim[D.ch]-v,0,100);G.brand=clamp(G.brand-v*.25,0,100);G.rep=clamp(G.rep-v*.3,0,100);if(p)p.users=Math.round(p.users*(1-v*.006));}
  G.stats.crisis=(G.stats.crisis||0)+1;
  return {title:"公關危機："+D.name,text:D.text.replace("{p}",p?p.name:"公司網站")+(r?"（"+r.name+"）":""),choices:[
    {t:"公開道歉",sub:"損害中等，恢復快",fn:function(){hurt(truth?5:8);if(truth)G.bdim.trust=clamp(G.bdim.trust+2,0,100);return truth?"大家接受了道歉":"沒做的事也道歉，大家以為是真的";}},
    {t:"道歉並補償",sub:"花 "+fmtMoney(c)+"，損害最小",fn:function(){addMoney(-c,"event");hurt(2);G.bdim.like=clamp(G.bdim.like+2,0,100);return "處理得很得體";}},
    {t:"請第三方調查",sub:"花 "+fmtMoney(Math.round(c*.6))+"，清白的話反而加分",fn:function(){addMoney(-Math.round(c*.6),"event");if(!truth){G.bdim.trust=clamp(G.bdim.trust+5,0,100);return "調查還你們清白";}hurt(4);return "調查結果公開，大家認可你們的透明";}},
    {t:"強力反擊",sub:truth?"風險很高":"有證據就會贏",fn:function(){if(!truth&&chance(.65)){if(r){r.rel=clamp((r.rel||0)-15,-100,100);r.val*=.96;}G.bdim.trust=clamp(G.bdim.trust+3,0,100);return "對方的謊話被拆穿";}hurt(11);return "越描越黑";}},
    {t:"保持沉默",sub:"看運氣",fn:function(){if(chance(.4)){hurt(2);return "過幾天就沒人討論了";}hurt(9);return "大家覺得你們在逃避";}}]};
}
function monthCrisis(){
  if(G.stage<1||!liveProducts().length||G.day-(G.flags.crisis||-999)<100)return;
  var w={leak:.012*[.4,1,2][G.priv]*(1-cov("sec")*.7)*(done("secu")?.65:1)*(totalUsers()>20000?1:0),bug:sum(liveProducts(),function(p){return p.debt>50?.012:0;}),labor:G.policy.hours===2?.05:G.policy.hours===1&&avgMorale()<50?.015:0,ad:.006+Math.max(0,cd("voice"))*.01,supply:hasHw()?(1-supOf(G.sup.main).green)*.02:0,creator:liveProducts().some(function(p){return CATS[p.cat].reg==="content";})?.012:0,layoff:G.flags.fireN>=3?.3:0};
  G.flags.fireN=0;var tot=sum(Object.keys(w),function(k){return w[k];})*(1+cd("risk")*.2)*(G.progs.audit?.75:1)*(1-charPerk("press",.2));
  if(chance(Math.min(.3,tot))){var id=wpick(Object.keys(w),function(k){return w[k];});G.flags.crisis=G.day;chron("公關危機："+CRISES[id].name,"crisis");G.queue.push({type:"event",ev:crisisEvent(id)});}
}
