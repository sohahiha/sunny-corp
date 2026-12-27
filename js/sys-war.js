"use strict";
/* ================= 商戰：規則 =================
   狀態放在 G.war。沒有畫面；畫面在 ui-war.js。資料表在 data-war.js。
   一場商戰：warStart → 每回合 warRound（主要策略＋支援策略）→ warFinish → warReward 選獎勵。 */
FIN_NAMES.war="商戰支出";FIN_NAMES.region="地區版圖收入";FIN_NAMES.wargain="商戰獎勵";
if(INCOME_KEYS.indexOf("region")<0)INCOME_KEYS.push("region");
var WFAIR=1.29;       // 對手沒有另外選支援策略，用這個倍率補上
var WAR_GAP=14,WAR_FOE_GAP=56,WAR_BACK_GAP=84;      // 兩場之間、同一對手、撤退後的冷卻天數

/* ================= 小工具 ================= */
function W(){if(!G.war||!G.war.reg||!G.war.foes)warInit();return G.war;}
function foeById(id){var l=G.war.foes;for(var i=0;i<l.length;i++)if(l[i].id===id)return l[i];return null;}
function rivalOf(f){return f&&f.rv?G.rivals.filter(function(r){return r.name===f.rv;})[0]||null:null;}
function regName(id){return id==="ind"?"產業戰場":WREG[id]?WREG[id][0]:"未知地區";}
function regLv(id){return WREG[id]?WREG[id][1]:1;}
function regKids(id){return WREG_KEYS.filter(function(k){return WREG[k][2]===id;});}
function regSibs(id){var p=WREG[id][2];return WREG_KEYS.filter(function(k){return k!==id&&(k===p||WREG[k][2]===id||p&&WREG[k][2]===p);});}
function regsAt(lv){return WREG_KEYS.filter(function(k){return WREG[k][1]===lv;});}
function regCountries(id){var c=WREG[id][5];return c===null?null:Array.isArray(c)?c:[c];}
function regHome(id){var c=regCountries(id);return !!c&&c.length===1&&c[0]==="tw";}
function warStat(k,v){G.war.st[k]=(G.war.st[k]||0)+(v==null?1:v);}
function fameK(){return G.war?clamp(Math.log(1+G.war.fame/12)/Math.log(1+4000/12),0,1):0;}
function fameAdd(v){var w=W();w.fame=Math.max(0,Math.round((w.fame+v)*10)/10);w.peak=Math.max(w.peak||0,w.fame);}
function relOf(f){var r=rivalOf(f);return r?r.rel||0:f.rel||0;}
function relAdd(f,v){var r=rivalOf(f);if(r)r.rel=clamp((r.rel||0)+v,-100,100);else f.rel=clamp((f.rel||0)+v,-100,100);}
function relWord(f){var v=relOf(f);return isNem(f)?"宿敵":v>=35?"友好":v>=-15?"中立":v>=-50?"競爭":"敵對";}
function isNem(f){return (f.w+f.l+(f.d||0))>=3;}
function lowerRegs(list){return list.filter(function(k){return W().reg[k];});}

/* ================= 建立世界 ================= */
function warName(lv,used){
  for(var i=0;i<60;i++){var n=lv<=3?pick(WN_A)+pick(WN_B):lv<=5?pick(WN_C)+pick(WN_D):pick(WN_G);if(!used[n]){used[n]=1;return n;}}
  var m=pick(WN_C)+pick(WN_A)+pick(WN_D);used[m]=1;return m;
}
function usedNames(){var u={};G.war.foes.forEach(function(f){u[f.n]=1;});G.rivals.forEach(function(r){u[r.name]=1;});return u;}
function newFoe(reg,o,used){
  var lv=regLv(reg),w=G.war,f={id:w.nid++,n:"",c:pick(WCOL),r:reg,lv:lv,p:pick(WPERS_KEYS),pw:WLV[lv].pw+rand(-6,4)+({easy:-3,normal:0,hard:2}[G.diff]||0),rel:irand(-8,8),w:0,l:0,d:0,last:-999,cd:0,in:0,wd:irand(0,WWOUND.length-1),cash:irand(60,95),ceo:pick(WCEO),cat:pick(CAT_KEYS.filter(function(c){return (CATS[c].stage||0)<=lv;}))};
  Object.assign(f,o||{});if(!f.n)f.n=warName(lv,used||usedNames());
  if(f.boss)f.pw+=4;
  f.pw=Math.round(f.pw*10)/10;w.foes.push(f);return f;
}
function warInit(){
  var w=G.war={v:1,reg:{},foes:[],nid:1,fame:0,peak:0,lv:1,boss:{},cur:null,inc:null,cd:0,streak:0,lose:0,best:0,st:{},hist:[],sty:{},learn:{},anti:0,ally:[],cup:null,leg:null,mel:null,rev:{},prep:[],busy:null,king:0,rank:0,rankP:0,lead:{},gid:0,buff:{},last:-99,news:[],pend:null,ind:{},trophy:{}};
  var used={};G.rivals.forEach(function(r){used[r.name]=1;});
  WREG_KEYS.forEach(function(k){regInit(k,used);});
  G.rivals.forEach(function(r){rivalFoe(r);});
  var top=w.foes.filter(function(f){return f.r==="x";})[0];w.king=top.id;
  // 舊存檔或較晚才開始打商戰的公司：依公司規模先給基本地盤
  if(G.stage>=2){
    var g=Math.min(4,G.stage);w.lv=g;w.fame=[0,0,70,170,330][g];w.peak=w.fame;
    [["t1"],["c1"],["m1"]].slice(0,g-1).forEach(function(l,i){l.forEach(function(k){regGive(k,.42);w.boss[i+1]=1;});});
    w.lead[1]=1;
  }
  warRank();return w;
}
function regInit(k,used){
  var w=G.war,lv=regLv(k),n=lv===9?1:lv===8?12:lv===6?2:3,i,f,R=w.reg[k]={me:0,f:{},in:0,d:0,def:{},own:0};
  for(i=0;i<n;i++){f=newFoe(k,i===0?{boss:1}:lv===8?{pw:WLV[8].pw+rand(-6,4)}:null,used);R.f[f.id]=Math.round((i===0?rand(.26,.34):rand(.1,.2)/(lv===8?3:1))*1000)/1000;}
}
/* 固定對手：戰力跟著市場裡那家公司的估值與產品走 */
function rivalPw(r){return clamp(33+Math.log(Math.max(1,r.val/1e6))/Math.LN10*15+(Math.max.apply(null,CAT_KEYS.map(function(c){return r.str[c]||4;}))-6)*2,28,86);}
function rivalFoe(r){
  var w=G.war,f=w.foes.filter(function(x){return x.rv===r.name;})[0];if(f)return f;
  var at=(WFIX_AT[r.name]||["n_tw","p1"]).filter(function(k){return w.reg[k];});if(!at.length)at=["n_tw"];
  f=newFoe(at[0],{n:r.name,rv:r.name,c:r.color,p:WFIX[r.name]||pick(WPERS_KEYS),pw:rivalPw(r)});
  at.forEach(function(k){w.reg[k].f[f.id]=.12;normReg(k);});return f;
}
function regGive(k,sh){var R=G.war.reg[k];R.in=1;R.me=sh;normReg(k);regState(k);}
/* 市占加起來不超過 92%，剩下是小公司 */
function normReg(k){
  var R=G.war.reg[k],t=R.me;Object.keys(R.f).forEach(function(i){if(!foeById(+i))delete R.f[i];else{R.f[i]=clamp(R.f[i],.01,.9);t+=R.f[i];}});
  R.me=clamp(R.me,0,.8);if(t>.92){var s=(.92-R.me)/Math.max(.01,t-R.me);Object.keys(R.f).forEach(function(i){R.f[i]*=s;});}
}
/* 讀檔、裝卸模組後的整理 */
function warFix(){
  var w=G.war;if(!w||!w.reg||!Array.isArray(w.foes)){warInit();return;}
  WREG_KEYS.forEach(function(k){if(!w.reg[k])regInit(k,usedNames());});
  Object.keys(w.reg).forEach(function(k){if(!WREG[k])delete w.reg[k];});
  if(w.foes.some(function(f){return !WREG[f.r]||!WPERS[f.p]||!CATS[f.cat];})){w.foes=w.foes.filter(function(f){return WREG[f.r]&&WPERS[f.p];});w.foes.forEach(function(f){if(!CATS[f.cat])f.cat=pick(CAT_KEYS);});Object.keys(w.reg).forEach(normReg);}
  if(w.cur&&(!foeById(w.cur.foe)||!w.reg[w.cur.reg]&&w.cur.reg!=="ind")){w.cur=null;w.cd=0;}
  if(w.king!=="me"&&!foeById(w.king))w.king=(w.foes.filter(function(f){return f.r==="x";})[0]||newFoe("x",{boss:1})).id;
}

/* ================= 版圖 ================= */
function regScore(k,who){            // who："me" 或對手 id
  var R=W().reg[k],T=WTRAIT[WREG[k][4]].c;
  if(who==="me"){if(!R.in)return 0;var c=myComp(null,k);return R.me*100*.62+(c.brand*.2+c.prod*.2+c.team*.12+c.tech*.1+c.cash*.1+c.fit*.13+c[T]*.15)*.3+fameK()*6;}
  var f=foeById(who);if(!f)return 0;return R.f[who]*100*.62+(f.pw+(WPERS[f.p].c[T]||0)*.4)*.34+(f.boss&&f.r===k?2:0);
}
function regRank(k){                 // 由高到低：[{id,sh,sc}]
  return memo("rg:"+k,function(){
    var R=W().reg[k],l=Object.keys(R.f).map(function(i){return {id:+i,sh:R.f[i],sc:regScore(k,+i)};});if(R.in)l.push({id:"me",sh:R.me,sc:regScore(k,"me")});
    return l.sort(function(a,b){return b.sc-a.sc;});});
}
function myRank(k){var l=regRank(k);for(var i=0;i<l.length;i++)if(l[i].id==="me")return i+1;return 0;}
/* none 未進入、in 已進入、fight 爭奪中、lead 主導、hold 霸主 */
function regState(k){
  if(k==="x")return W().king==="me"?"hold":"none";
  var R=W().reg[k];if(!R||!R.in)return "none";
  if(R.lead)return R.d>=168&&R.me>=.38&&G.brand>=25?"hold":"lead";
  var l=regRank(k),top=l[0];return top&&R.me>=top.sh*.55?"fight":"in";
}
var WST={none:"未進入",in:"已進入",fight:"爭奪中",lead:"主導",hold:"霸主"};
function isLead(k){return k==="x"?W().king==="me":!!(W().reg[k]||{}).lead;}
function leadsAt(lv){return regsAt(lv).filter(isLead);}
function allLeads(){return WREG_KEYS.filter(isLead);}
function adjBonus(k){return Math.min(.32,regSibs(k).filter(isLead).length*.08);}
/* 第一名換人時更新 */
function regLeadCheck(k,quiet){
  var R=W().reg[k],was=!!R.lead,l=regRank(k),now=!!(R.in&&l[0]&&l[0].id==="me"&&R.me>=.2);
  if(now===was)return;R.lead=now?1:0;R.d=0;memoClear();
  if(now){
    if(!G.war.lead[regLv(k)]){G.war.lead[regLv(k)]=G.day;}
    if(!quiet){newsPush(regName(k)+"市場易主，"+G.name+"成為第一");if(regLv(k)>=4)chron("成為"+regName(k)+"市場第一","world");HOOK.log("我們成為"+regName(k)+"的第一名","good");}
  }else if(!quiet){newsPush(G.name+"失去"+regName(k)+"第一的位置");HOOK.log("失去"+regName(k)+"的第一名，可以重新爭奪","bad");}
}
function regIncome(k){               // 每月 [收入, 維護]
  var R=W().reg[k];if(!R.in||k==="x")return [0,0];
  var base=WLV[regLv(k)].rev*WREG[k][3],st=regState(k),sup=.045+(R.lead?.035:0),lone=regLv(k)>=5&&!adjBonus(k)&&k!=="n_tw"?1.5:1,d=0;
  Object.keys(R.def).forEach(function(x){d+=R.def[x];});
  var over=1+Math.max(0,allLeads().length-6)*.03;
  return [Math.round(base*R.me*(st==="hold"?1.35:st==="lead"?1.2:1)*(1+adjBonus(k))*ECON[G.econ.k].pay),Math.round(base*(sup*lone*over+d*.018))];
}
function warMonthly(){var a=0,b=0;WREG_KEYS.forEach(function(k){var r=regIncome(k);a+=r[0];b+=r[1];});return [a,b];}
function enterCostR(k){var lv=regLv(k);return Math.round(WLV[lv].cost*.55*WREG[k][3]*(adjBonus(k)?.7:1)*(regHome(k)||lv<5?1:Math.pow(.85,done("global")?1:0))/100)*100;}
function regBlock(k){
  var w=W(),lv=regLv(k),R=w.reg[k];if(k==="x")return "王座要用挑戰的方式取得";if(R.in)return "已經在這裡了";
  if(lv>w.lv)return "先晉級到「"+WLV[lv].name+"」層級";
  if(!liveProducts().length&&G.stats.contracts<3)return "要先有上市的產品，或完成 3 個外包案";
  var cs=regCountries(k);
  if(cs&&!regHome(k)){
    if(!cs.length){if(leadsAt(7).length<1)return "先主導一個洲，才能開拓"+regName(k);}
    else if(cs.indexOf("tw")>=0?!isLead("n_tw"):!cs.some(function(c){return G.world[c]&&!G.world[c].wait;}))return cs.indexOf("tw")>=0?"先成為台灣第一":"先在「全球」進軍"+cs.map(function(c){return COUNTRIES[c].name;}).join("或");
  }
  var c=enterCostR(k);return G.money<c?"資金不足，需要 "+fmtMoney(c):"";
}
function enterReg(k){
  var e=regBlock(k);if(e)return e;addMoney(-enterCostR(k),"war");var R=W().reg[k];R.in=1;R.me=Math.min(.12,.05+adjBonus(k)*.12+fameK()*.03);normReg(k);memoClear();
  newsPush(G.name+"進入"+regName(k)+"市場");if(regLv(k)>=3)chron("進入"+regName(k)+"市場，從挑戰者開始","world");return "";
}
function leaveReg(k){var R=W().reg[k];if(!R||!R.in)return "";if(G.war.cur&&G.war.cur.reg===k)return "這裡正在商戰";R.in=0;R.me=0;R.lead=0;R.d=0;R.def={};memoClear();chron("退出"+regName(k)+"市場","world");return "";}
function defCost(k,lv){return Math.round(WLV[regLv(k)].rev*WREG[k][3]*.35*(lv||1)/100)*100+500;}
function defUp(k,x){var R=W().reg[k];if(!R.in||!WDEF[x])return "先進入這個市場";var v=R.def[x]||0;if(v>=3)return "已經是最高級";var c=defCost(k,v+1);if(G.money<c)return "資金不足，需要 "+fmtMoney(c);addMoney(-c,"war");R.def[x]=v+1;return "";}
function defOff(k,x){var R=W().reg[k];if(R.def[x]){R.def[x]--;if(!R.def[x])delete R.def[x];}return "";}
function defSum(k){var s=0,R=W().reg[k];Object.keys(R.def).forEach(function(x){s+=R.def[x];});return s;}

/* ================= 戰力 =================
   七個項目都是 0～100。ty 是商戰類型、k 是地區、o 可以帶產品 pid、關鍵員工 sid、盟友 */
function warProduct(pid){var p=pid?productById(pid):null;if(p&&p.status==="live")return p;var b=null,m=-1;liveProducts().forEach(function(x){var v=prodPw(x);if(v>m){m=v;b=x;}});return b;}
function prodPw(p,k){
  var v=p.score*7+p.fresh*.13+Math.log(p.users+10)/Math.LN10*3.6-p.debt*.1-16+((G.sat==null?1:G.sat)-.9)*14+(phaseOf(p)==="經典"?3:0);
  if(k&&k!=="ind"){var cs=regCountries(k);if(cs&&cs.length&&cs.indexOf("tw")<0)v+=(Math.max.apply(null,cs.map(function(c){return COUNTRIES[c].pref[p.cat]||1;}))-1)*14;}
  if(G.trend)v+=G.trend.hot===p.cat?5:G.trend.cold===p.cat?-5:0;if(eraNow().hot.indexOf(p.cat)>=0)v+=3;
  return clamp(v,5,99);
}
function warTeam(ty,sid){
  var T=ty?WTYPE[ty]:null,roles=T?T.roles:["eng","des","sal","mkt","sup"],l=G.staff.filter(function(s){return roles.indexOf(s.role)>=0&&present(s);}).sort(function(a,b){return b.skill-a.skill;});
  if(!l.length&&T&&T.roles.length)l=G.staff.filter(function(s){return present(s);}).sort(function(a,b){return b.skill-a.skill;}).slice(0,2).map(function(s){return {id:s.id,skill:s.skill*.4,mor:s.mor,fat:s.fat,role:s.role,traits:s.traits,seat:s.seat,name:s.name};});
  return l.slice(0,24);
}
function warStar(ty,sid){var s=sid?findStaff(sid):null;if(s&&present(s))return s;var l=warTeam(ty);return l.length?findStaff(l[0].id):null;}
/* 關鍵員工的特殊作用 */
function starPerk(s,ty){
  if(!s)return {t:"沒有合適的人",v:0};
  var v=s.skill>=85?4:s.skill>=70?2.5:s.skill>=50?1.2:.4,t=s.skill>=85?"頂尖實力，偶爾會打出加倍效果":"帶隊，團隊戰力 +"+v.toFixed(1);
  if(has(s,"social"))t="開心果，輸了也能穩住士氣";if(has(s,"mentor"))t="好老師，戰後大家成長更多";if(has(s,"loyal"))t="死忠員工，不怕被挖角";if(has(s,"hopper"))t="跳槽王，要小心被對手挖走";
  if(ty&&WTYPE[ty].roles.indexOf(s.role)<0)v*=.4;return {t:t,v:v};
}
function myComp(ty,k,o){
  o=o||{};var lv=k&&k!=="ind"?regLv(k):Math.max(1,W().lv),key="mc:"+ty+"|"+k+"|"+(o.pid||0)+"|"+(o.sid||0);
  return Object.assign({},memo(key,function(){
    var p=warProduct(o.pid),d=G.bdim,l=warTeam(ty),need=60+lv*lv*22+lv*24,sk=sum(l,function(s,i){return s.skill*(.55+s.mor/220)*(1-Math.max(0,s.fat-45)/160);}),T=ty?WTYPE[ty]:null;
    var c={},R=k&&W().reg[k],cs=k&&k!=="ind"?regCountries(k):null,home=!k||k==="ind"||regHome(k);
    c.prod=p?prodPw(p,k):clamp(16+G.rep*.25,10,34);
    c.brand=clamp(9+G.brand*.43+d.like*.11+d.trust*.09+d.pro*.07+Math.log(1+G.fans/4000)*1.7,5,99);
    c.team=clamp(96*(1-Math.exp(-sk/need*.62))+(T&&T.roles.some(function(r){return mgrOf(r);})?4:0)+(T?Math.min(7,sum(T.rooms,function(r){return roomLvSum(r)*1.3;})):0)+(cd("pace")+cd("soc"))*1.2,4,99);
    c.chan=clamp(8+G.rep*.3+Math.min(26,sum(G.staff,function(s){return s.role==="sal"||s.role==="scm"?s.skill:0;})/(16+lv*9))+Math.min(12,G.sites.length*2.2)+Math.min(14,allLeads().length*1.8)+(done("channel")?5:0)+roomLvSum("showroom")*1.5+(G.stage)*1.5,5,99);
    c.tech=clamp(12+Math.min(42,Object.keys(G.research.done).length*.85)+Math.min(18,ownPatents()*1.6)+Math.min(9,roomLvSum("lab")*1.6)+(p&&p.debt<25?4:0)+(G.stats.standards||0)*4,5,99);
    var m=Math.max(0,G.money)/(WLV[lv].cost*16);c.cash=clamp(96*m/(m+1)+(creditOf()==="A+"?3:creditOf()==="D"?-6:0),2,99);
    var f=30+(R?R.me*60:0)+(k&&k!=="ind"?adjBonus(k)*38:0)+(d.trust-35)*.2+(G.sat==null?0:(G.sat-.9)*20);
    if(home)f+=6+G.rep*.1;
    else{var ms=(cs===null?worldList():cs).filter(function(x){return G.world[x];}),b=ms.length?Math.max.apply(null,ms.map(function(x){return G.world[x].loc*.22+G.world[x].brand*.16+(siteIn(x)?8:0);})):-8;f+=b-4+(done("global")?4:0)+(done("nlp")?2:0)+roomLvSum("gops")*1.5+(cs===null?Math.min(12,ms.length*1.2):0);if(gevOn("tradewar"))f-=4;}
    c.fit=clamp(f,4,99);
    var sp=starPerk(warStar(ty,o.sid),ty);c.team=clamp(c.team+sp.v,4,99);
    return c;}));
}
function foeComp(f,k){
  var o={},P=WPERS[f.p],T=k&&k!=="ind"&&WREG[k]?WTRAIT[WREG[k][4]].c:null;
  Object.keys(WCOMP).forEach(function(c){o[c]=clamp(f.pw+(P.c[c]||0)+(T===c&&f.r===k?3:0)+((f.id*7+c.length*13+c.charCodeAt(0))%9-4)*.7,5,98);});
  o.cash=clamp(o.cash*(.6+f.cash/250),5,98);if(k&&f.r!==k&&f.r!=="x"&&!f.rv)o.fit=clamp(o.fit-6,4,98);
  if(f.rv&&k&&regLv(k)<=3)o.fit=clamp(o.fit-8,4,98);        // 外來大公司在小地方不吃香
  return o;
}
function mixOf(c,ty,k){var w=WTYPE[ty].w,s=0,T=k&&k!=="ind"?WTRAIT[WREG[k][4]].c:null,t=0;Object.keys(w).forEach(function(x){s+=c[x]*w[x];t+=w[x];});if(T){s+=c[T]*.1;t+=.1;}return s/t;}
/* 準備、復仇、聲勢、盟友、疲勞……這些加在我方總戰力上，每項都說得出原因 */
function warMods(ty,k,f,o){
  o=o||{};var w=W(),l=[],n;function add(t,v){if(Math.abs(v)>=.3)l.push([t,Math.round(v*10)/10]);}
  n=0;w.prep.forEach(function(p){if(p.rdy)n+=WPREP[p.k].v*(WTYPE[ty].w[WPREP[p.k].c]>=.14?1:.6);});add("戰前準備",Math.min(11,n));
  if(w.streak>=2)add("連勝聲勢",Math.min(2,w.streak*.4));if(w.streak>=4&&f)add("對手對你嚴加戒備",-Math.min(9,(w.streak-3)*1.1));
  if(f&&w.rev[f.id])add("復仇準備",revTasks(f).filter(function(t){return t[1];}).length*1.6);
  if(f&&f.in>=1)add("情報優勢",f.in*1.1);
  var a=o.ally!=null?allyBy(o.ally):null;if(a)add("盟友「"+(foeById(a.foe)||{n:""}).n+"」",allyPower(a,ty));
  var S=styleOf();if(S&&WTYPE[ty].fav.indexOf(S)>=0)add("商戰風格",2);
  var t=warTeam(ty),fat=t.length?sum(t,function(s){return s.fat;})/t.length:50;if(fat>55)add("團隊太累",-(fat-55)*.16);
  if(G.money<0||G.debtMonths)add("財務危機",-6);
  if(G.gev&&G.gev.st==="on")add("大環境不穩",-1);
  var ld=allLeads().length,cap=3+orgScore()/9+G.sites.length*1.4+Object.keys(G.mgrs).length*.6;if(ld>cap)add("版圖太大，管不過來",-Math.min(7,(ld-cap)*.9));
  var rb={prod:["ux","ci"],brand:["brand","commu"],price:["pricing"],chan:["channel"],client:["know"],talent:["talent","exp"],tech:["ml","privacy"],supply:["resil","autofac"],eco:["devplat","reco"],cap:["fintech"]}[ty]||[];add("相關研究",rb.filter(done).length*1.4);
  if(w.come&&w.come.k==="small"&&w.come.until>G.day&&k!=="ind"&&regLv(k)<=2)add("東山再起",8);if(w.come&&w.come.k==="prod"&&w.come.until>G.day&&ty==="prod")add("東山再起",5);
  if(o.def&&k!=="ind"){n=0;var R=w.reg[k];Object.keys(R.def).forEach(function(x){n+=R.def[x]*(WTYPE[ty].w[WDEF[x].c]>=.14?1.5:.9);});add("地區防禦",Math.min(11,n));add("主場優勢",2);}
  return l;
}
function warPower(ty,k,f,o){var c=myComp(ty,k,o),b=mixOf(c,ty,k),m=warMods(ty,k,f,o);return {c:c,base:b,mods:m,v:b+sum(m,function(x){return x[1];})};}
function foePower(f,ty,k,o){var c=foeComp(f,k),v=mixOf(c,ty,k),w=G.war;if(w.rev[f.id])v+=2;if(w.prep.filter(function(p){return p.rdy;}).length>=3)v+=1.5;if(o&&o.up)v+=o.up;return {c:c,v:v};}
/* 預估勝率：回傳內部數值與給玩家看的區間、理由 */
function warOdds(ty,k,f,o){
  o=o||{};var me=warPower(ty,k,f,o),op=foePower(f,ty,k,o),B=WBUD[o.bud==null?1:o.bud],sch=o.main?WMAIN[o.main].s:null,m=(me.v-op.v)*1.1+1.5+(B.e-1)*17;
  if(sch){m+=WPERS[f.p].weak.indexOf(sch)>=0?3.4:WPERS[f.p].strong.indexOf(sch)>=0?-2.6:0;if(f.in>=2&&WWOUND[f.wd].s===sch)m+=2.4;}
  if(o.def)m+=1.5;
  var p=1/(1+Math.exp(-m/4.6)),r=[],dif=Object.keys(WCOMP).filter(function(c){return WTYPE[ty].w[c]>=.1;}).map(function(c){return [c,me.c[c]-op.c[c]];}).sort(function(a,b){return b[1]-a[1];});
  var g=dif.filter(function(x){return x[1]>3;}).slice(0,2),b=dif.filter(function(x){return x[1]<-3;}).reverse().slice(0,2);
  if(b.length)r.push("對手的"+b.map(function(x){return WCOMP[x[0]];}).join("與")+"比較強");if(g.length)r.push("你的"+g.map(function(x){return WCOMP[x[0]];}).join("與")+"占優");if(!g.length&&!b.length)r.push("雙方各項實力接近");
  me.mods.slice().sort(function(a,b){return Math.abs(b[1])-Math.abs(a[1]);}).slice(0,2).forEach(function(x){r.push(x[0]+(x[1]>0?" +":" −")+Math.abs(x[1]));});
  var i=p<.12?0:p<.3?1:p<.44?2:p<.57?3:p<.72?4:p<.89?5:6;
  return {p:p,m:m,i:i,word:["勝算極低","劣勢","略居下風","五五波","略占上風","優勢","勝算很高"][i],rng:["一成以下","一到三成","三到四成多","五成上下","五到七成","七到九成","九成左右"][i],why:r,me:me,op:op};
}
/* 打贏幾次、多久前打過，獎勵會遞減；打比自己強的對手獎勵更多 */
function rewardMul(f,gap){
  var rep=Math.pow(.55,Math.min(4,(f.rw||0)*(G.day-f.last<336?1:0))),str=clamp(1+gap/22,.3,1.7),lv=clamp(1-(W().lv-(f.lv||1)-1)*.22,.15,1);
  return rep*str*lv;
}
function styleOf(){var s=G.war?G.war.sty:{},t=sum(Object.keys(s),function(k){return s[k];}),b=Object.keys(s).sort(function(a,c){return s[c]-s[a];})[0];return t>=9&&s[b]/t>=.34?b:null;}

/* ================= 策略 ================= */
function hasUnl(u){return u==="patent"?ownPatents()>=1:u==="oss"?done("micro")||done("commu")||(G.stats.oss||0)>0:u==="plat"?liveProducts().some(function(p){return CATS[p.cat].plat;})||done("devplat"):u==="hw"?hasHw():u==="stock"?!!G.stock:true;}
function mainBlock(k){var M=WMAIN[k];if((M.lv||1)>W().lv)return "到「"+WLV[M.lv].name+"」層級解鎖";if(M.stage&&G.stage<M.stage)return STAGES[M.stage].name+"才能用";if(M.u&&!hasUnl(M.u))return WUNL[M.u];return "";}
function typeBlock(ty){
  var T=WTYPE[ty];if(T.lv>W().lv)return "到「"+WLV[T.lv].name+"」層級開放";var n=T.need;if(!n)return ty==="prod"&&!liveProducts().length?"要有上市的產品":"";
  var ok=n==="meeting"?roomsOf("meeting").length>0:n==="hr"?roomsOf("hr").length>0||cov("hrs")>0:n==="patent"?ownPatents()>=1:n==="hw"?hasHw():n==="plat"?liveProducts().some(function(p){return CATS[p.cat].plat;}):!!G.stock;return ok?"":WNEED[n];
}
/* 克制倍率：a 對 b */
function beatMul(a,b,persB,wound){
  var m=1;if(WBEAT[a].indexOf(b)>=0)m*=1.25;else if(WBEAT[b]&&WBEAT[b].indexOf(a)>=0)m*=.8;
  if(persB){if(persB.weak.indexOf(a)>=0)m*=1.18;if(persB.strong.indexOf(a)>=0)m*=.84;}
  if(wound===a)m*=1.16;return m;
}
function warCost(k,f,bud,o){var lv=k==="ind"?clamp(W().lv,2,8):regLv(k);o=o||{};return Math.round(WLV[lv].cost*WBUD[bud].m*(o.def?.55:1)*(o.cup?.5:1)*(o.ally!=null?.85:1)*(W().streak>=3?.93:1)*(k==="ind"?.8:1)/100)*100;}

/* ================= 開戰 ================= */
function warBusy(){
  var w=W();if(w.cur)return "正在打一場商戰";if(w.pend)return "先選完上一場的獎勵";
  if(G.day<w.cd)return "團隊還在休整，"+(w.cd-G.day)+" 天後可以再戰";
  if(G.money<0||G.debtMonths)return "財務危機，先把現金顧好";if(!G.staff.length)return "沒有員工";return "";
}
function foeBlock(k,f){
  var w=W();if(!f)return "找不到對手";if(G.day<f.cd)return "這位對手 "+(f.cd-G.day)+" 天後才能再挑戰";
  if(w.ally.some(function(a){return a.foe===f.id;}))return "你們是盟友，要先結束聯盟";var r=rivalOf(f);if(r&&r.pact)return "技術合作期間不能開戰";
  if(k!=="ind"&&k!=="x"){if(!w.reg[k].in)return "要先進入"+regName(k)+"市場";if(w.reg[k].f[f.id]==null)return "對手不在這個地區";}
  if(k==="x")return throneReq().every(function(x){return x[1];})?"":"還沒有達成王座挑戰條件";
  if(f.r!=="ind"&&f.boss&&k!=="ind"&&f.r===k){var s=stageNeed(regLv(k));if(G.stage<s)return "守門對手要"+STAGES[s].name+"以上才會應戰";}
  return "";
}
function stageNeed(lv){return [0,0,1,2,2,3,5,6,7,8][lv]||0;}
function warBlock(o){
  var f=foeById(o.foe),e=(o.def||o.cup?"":warBusy())||(o.cup||o.def||o.mel||o.leg?"":foeBlock(o.reg,f));if(e)return e;
  if(W().cur)return "正在打一場商戰";
  if(!o.def&&typeBlock(o.type))return typeBlock(o.type);
  if(!o.def&&mainBlock(o.main||"soc"))return mainBlock(o.main);
  var c=warCost(o.reg,f,o.bud,o);if(!o.def&&G.money<c)return "資金不足，至少要有 "+fmtMoney(c);
  return "";
}
/* o：{reg,foe,type,bud,pid,sid,main,ally,auto,def,cup,leg,mel,third} */
function warStart(o){
  var w=W(),e=warBlock(o);if(e)return e;
  var f=foeById(o.foe),k=o.reg,lv=k==="ind"?clamp(w.lv,2,8):regLv(k),L=WLV[lv],B=WBUD[o.bud],me=warPower(o.type,k,f,o),op=foePower(f,o.type,k,o),od=warOdds(o.type,k,f,o),c=warCost(k,f,o.bud,o),rd=o.cup||o.mel?3:L.rd;
  addMoney(-Math.round(c*.4),"war");
  function idx(x,y,b){function g(a,z){return clamp(52+(a-z)*.13,38,66);}return {mom:g(x.team,y.team),voice:g(x.brand,y.brand),word:g(x.prod,y.prod),hold:g(x.chan,y.chan),cash:g(x.cash,y.cash)+b};}
  var b=w.cur={reg:k,foe:f.id,type:o.type,bud:o.bud,pid:(warProduct(o.pid)||{}).id||0,sid:(warStar(o.type,o.sid)||{}).id||0,main:o.main||"soc",ally:o.ally==null?null:o.ally,auto:!!o.auto,def:o.def?1:0,cup:o.cup?1:0,leg:o.leg||null,mel:o.mel||null,third:o.third||null,cat:o.cat||null,boss:!!(f.boss&&f.r===k),
    pay:c,spent:Math.round(c*.4),rd:rd,n:0,me:idx(me.c,op.c,(B.m-1)*5),op:idx(op.c,me.c,0),pm:Math.round(me.v*10)/10,po:Math.round((op.v+gauss()*3.2*(1-f.in*.2))*10)/10,p0:Math.round(od.p*100)/100,log:[],used:{},opu:{},next:G.day+L.gap,gap:L.gap,wait:0,d0:G.day,ev:null,evs:[],rk:k==="ind"||k==="x"?0:myRank(k),opn:null,cuts:0,king:k==="x"?1:0};
  if(k==="x"){b.stages=[["本土市場戰","chan"],["北美與歐洲市場戰","brand"],["產品與平台戰","prod"],["媒體戰","brand"],["股東大會攻防","cap"],["全球發表會決戰","prod"]];b.rd=6;}
  if(o.third){b.third={id:o.third,v:44};}
  // 事件排在中段；大型商戰有兩次
  var ek=shuffle(WEV_KEYS.filter(function(x){return evFit(x,b);}));if(rd>=3)b.evs.push([rd===3?1:Math.floor(rd/2),ek[0]]);if(rd>=5)b.evs.push([rd-2,ek[1]]);
  b.opn=foePick(b,f);
  w.prep=w.prep.filter(function(p){if(p.rdy&&p.k==="war")addMoney(Math.round(p.c*.5),"war");return !p.rdy;});
  w.last=G.day;f.last0=G.day;warStat("n");memoClear();
  var h=k==="x"?"世界第一王座戰開打，全球媒體聚焦":o.def?f.n+"向"+G.name+"宣戰，目標是"+regName(k):od.p<.35?warTitle()+G.name+"挑戰"+f.n+"，市場屏息以待":G.name+"在"+regName(k)+"對"+f.n+"展開"+WTYPE[o.type].name;
  newsPush(h);HOOK.log(o.def?"開始迎戰 "+f.n:"向 "+f.n+" 宣戰："+WTYPE[o.type].name,"");HOOK.sfx("horn");
  if(!o.def)relAdd(f,-8);
  if(G.stock&&od.p<.4&&!o.cup){G.stock.sent-=.015;stockWhy("挑戰更強的對手，市場有點擔心",-1);}
  if(!o.cup&&!o.auto&&chance(.45))G.queue.push({type:"event",ev:warPreEvent(b,f)});
  return "";
}
function evFit(x,b){if(x==="supply")return hasHw()||b.type==="supply"||b.type==="chan";if(x==="poach")return G.staff.length>=5;if(x==="order")return G.stats.contracts>0;return true;}
/* 戰前小事件 */
function warPreEvent(b,f){
  var c=Math.round(b.pay*.08/100)*100+100,L=[
    {title:f.n+"執行長放話",text:pick(isNem(f)?WTALK.nem:WTALK.start),choices:[{t:"用產品回應",sub:"產品口碑 +2",fn:function(){b.me.word+=2;return "同事把那句話印出來貼在牆上";}},{t:"公開祝對方好運",sub:"關係 +4、聲量 +1",fn:function(){relAdd(f,4);b.me.voice+=1;return "大家覺得你們很有風度";}}]},
    {title:"媒體預測這場商戰",text:"記者問你對"+f.n+"有什麼看法，他們的預測是「"+(b.p0<.45?f.n:G.name)+"會贏」。",choices:[{t:"接受專訪",sub:"花 "+fmtMoney(c)+"，聲量 +4",fn:function(){addMoney(-c,"war");b.spent+=c;b.me.voice+=4;return "專訪登上首頁";}},{t:"專心準備",sub:"團隊勢頭 +1.5",fn:function(){b.me.mom+=1.5;return "大家早早進會議室";}}]},
    {title:"員工主動請戰",text:"好幾位同事說想加入這次的專案，"+(G.staff[0]?G.staff[0].name:"大家")+"連企劃都寫好了。",choices:[{t:"讓他們放手做",sub:"勢頭 +3，疲勞 +3",fn:function(){b.me.mom+=3;tireTeam(b,3);return "會議室的燈亮到很晚";}},{t:"感謝，但別太累",sub:"士氣 +2",fn:function(){mor(2);return "大家覺得被照顧";}}]}];
  if(G.invs.length)L.push({title:"投資人想知道策略",text:"投資人打電話來，問你這場仗要怎麼打、會花多少錢。",choices:[{t:"詳細說明計畫",sub:"投資人滿意度 +3",fn:function(){G.invs.forEach(function(i){i.sat=clamp(i.sat+3,0,100);});return "他們說會支持到底";}},{t:"請他們加碼",sub:"成功的話資金耐力 +5",fn:function(){if(chance(invSat()/110)){b.me.cash+=5;return "投資人多給了一筆預備金";}G.invs.forEach(function(i){i.sat=clamp(i.sat-3,0,100);});return "投資人要你先省著用";}}]});
  if(G.war.ally.length)L.push({title:"盟友表態",text:(foeById(G.war.ally[0].foe)||{n:"盟友"}).n+"公開支持你們。",choices:[{t:"一起開記者會",sub:"聲量 +3、信任 +4",fn:function(){b.me.voice+=3;allyTrust(4);return "照片裡大家都在笑";}},{t:"私下道謝",sub:"信任 +6",fn:function(){allyTrust(6);return "對方說隨時可以幫忙";}}]});
  return pick(L);
}
function tireTeam(b,v){warTeam(b.type).slice(0,4+b.rd).forEach(function(t){var s=findStaff(t.id);if(s)s.fat=clamp(s.fat+v,0,100);});}

/* 一招值多少：對戰況的影響 × 能力 × 克制的期望值。玩家的主管和對手用同一套算法 */
function mainValue(k,comp,ty,likely,pers,wound,used,cash){
  var M=WMAIN[k],ix=WTYPE[ty].ix,v=0,x,t=0,e=0;for(x in M.up)v+=M.up[x]*ix[x];for(x in M.dn)v+=M.dn[x]*ix[x];v-=M.pay*ix.cash;v*=.62+comp[M.c]/100*.76;
  for(x in likely){t+=likely[x];e+=likely[x]*beatMul(M.s,x,pers,wound);}v*=e/(t||1)*Math.pow(.84,used||0)*(WTYPE[ty].fav.indexOf(M.s)>=0?1.1:1);if(cash-M.pay<8)v-=3;if(M.risk)v*=1-M.risk*.6;return v;
}
/* ================= 對手的決定 =================
   看人格、玩家常用的流派、戰況與自己的現金。難度越高越會針對玩家。 */
function foePick(b,f){
  var P=WPERS[f.p],w=G.war,sm={easy:.35,normal:.75,hard:1.3}[G.diff]||.75,ks=WMAIN_KEYS.filter(function(k){var M=WMAIN[k];return (M.lv||1)<=Math.max(2,f.lv)&&!(M.u==="stock"&&f.lv<4);}),top=Object.keys(w.learn).sort(function(a,c){return w.learn[c]-w.learn[a];})[0],tot=sum(Object.keys(w.learn),function(k){return w.learn[k];})||1;
  var oc=foeComp(f,b.reg),lk={};WSCH_KEYS.forEach(function(x){lk[x]=.4+(w.learn[x]||0)*sm;});if(WTYPE[b.type].fav[0])lk[WTYPE[b.type].fav[0]]+=.8;
  return wpick(ks,function(k){
    var M=WMAIN[k],v=Math.exp(mainValue(k,oc,b.type,lk,null,null,b.opu[k],b.op.cash)*.62)*(.45+(P.pf[M.s]||0)*.55);
    if(top&&w.learn[top]>=3&&WBEAT[M.s].indexOf(top)>=0)v*=1+.5*sm*w.learn[top]/tot;
    if((G.econ.k==="slow"||G.econ.k==="crisis")&&M.s==="price")v*=1.3;return Math.max(.01,v);});
}
/* 效果：回傳 [我方變化, 對方變化] */
function applyMain(k,comp,mul,a,z,ward){var M=WMAIN[k],e=(.62+comp[M.c]/100*.76)*mul,x;for(x in M.up)a[x]+=M.up[x]*e;for(x in M.dn)z[x]-=M.dn[x]*e*(ward||1);a.cash-=M.pay*(.8+mul*.1);}
function scoreOf(ix,b){var w=WTYPE[b.type].ix,s=0;Object.keys(w).forEach(function(x){s+=clamp(ix[x],0,130)*w[x];});return s;}
function warScore(){var b=G.war.cur;return b?[scoreOf(b.me,b),scoreOf(b.op,b)]:[0,0];}
function roundCost(b,main,sup){return Math.round((b.pay*.6/b.rd)*WMAIN[main].k+(sup?b.pay*.3/b.rd*WSUP[sup].k*2:0));}
/* 打一回合。manual 為真時由玩家選 */
function warRound(main,sup){
  var w=G.war,b=w.cur;if(!b)return "現在沒有商戰";if(b.ev)return "先處理突發事件";
  var e=mainBlock(main);if(e)return e;if(sup&&!WSUP[sup])return "";
  var c=roundCost(b,main,sup);if(G.money<c)return "現金不夠，換便宜一點的策略或撤退";
  var f=foeById(b.foe),M=WMAIN[main],S=sup?WSUP[sup]:null,op=b.opn||foePick(b,f),O=WMAIN[op],P=WPERS[f.p],mc=myComp(b.type,b.reg,{pid:b.pid,sid:b.sid}),oc=foeComp(f,b.reg),K=Math.sqrt(3/b.rd)*.76,notes=[],s0=warScore();
  if(b.stages)b.type=b.stages[b.n][1];
  addMoney(-c,"war");b.spent+=c;
  var star=findStaff(b.sid),crit=star&&star.skill>=85&&WTYPE[b.type].roles.indexOf(star.role)>=0&&chance(.22),rep=Math.pow(.84,b.used[main]||0);
  var bm=beatMul(M.s,O.s,P,WWOUND[f.wd].s),mul=K*rand(.84,1.16)*WBUD[b.bud].e*bm*rep*(S&&S.mul||1)*(crit?1.35:1)*(b.me.cash<8?.65:1)*(WTYPE[b.type].fav.indexOf(M.s)>=0?1.1:1)*(1+(styleOf()===M.s?.05:0));
  if((G.econ.k==="slow"||G.econ.k==="crisis")&&M.s==="price")mul*=1.1;
  var om=K*WFAIR*rand(.74,1.26)*beatMul(O.s,M.s,null,null)*Math.pow(.84,b.opu[op]||0)*(b.op.cash<8?.65:1),ward=1;
  if(S&&S.guard)ward-=S.guard;if(S&&S.ward&&S.ward.indexOf(O.s)>=0)ward*=.4;
  if(M.risk){var fail=clamp(M.risk+(oc.tech-mc.tech)*.004-cov("law")*.1,.04,.5);if(chance(fail)){mul*=.3;var pay=Math.round(b.pay*.1);addMoney(-pay,"war");b.spent+=pay;notes.push("官司沒打贏，賠了 "+fmtMoney(pay));}}
  applyMain(main,mc,mul,b.me,b.op,1);applyMain(op,oc,om,b.op,b.me,ward);
  if(S&&S.up)Object.keys(S.up).forEach(function(x){b.me[x]+=S.up[x]*K;});
  if(!S||S.up&&!S.up.word)b.me.word-=.6;
  var d=(b.pm-b.po)*.72/b.rd/2;Object.keys(WIDX).forEach(function(x){b.me[x]=clamp(b.me[x]+d+gauss()*3.4*K,0,130);b.op[x]=clamp(b.op[x]-d+gauss()*3.4*K,0,130);});
  if(M.anti||S&&S.anti)w.anti=clamp(w.anti+(M.anti||0)*(b.reg==="ind"?1:.4+regLv(b.reg)*.12)+(S&&S.anti||0),0,100);
  if(M.dil&&G.stock)G.equity=clamp(G.equity-M.dil,.05,1);
  if(M.s==="price"){G.bdim.lux=clamp(G.bdim.lux-.4,0,100);b.low=1;}
  if(b.third){var t=foeById(b.third.id);if(t){b.third.v=clamp(b.third.v+(t.pw-(b.pm+b.po)/2)*.12+3.2+gauss()*1.4+((M.pay+O.pay)>14?1.4:0)-(S&&(sup==="pr"||sup==="save")?1.6:0),0,130);}}
  tireTeam(b,(M.tired||1.4)*(S&&S.rest?.5:1));if(S&&S.rest)warTeam(b.type).slice(0,6).forEach(function(x){var q=findStaff(x.id);if(q)q.mor=clamp(q.mor+1.5,0,100);});
  b.used[main]=(b.used[main]||0)+1;b.opu[op]=(b.opu[op]||0)+1;w.sty[M.s]=(w.sty[M.s]||0)+1;w.learn[M.s]=(w.learn[M.s]||0)+1;f.cash=clamp(f.cash-O.pay*.5,8,100);
  if(bm>=1.2)notes.push(WSCH[M.s]+"正好克制對手");else if(bm<=.85)notes.push("這招被對手克制了");if(rep<1)notes.push("同一招重複使用，效果變差");if(crit){notes.push(star.name+" 超常發揮，效果大增");b.hero=star.name;}if(ward<.95)notes.push("擋掉了對手的部分攻擊");
  b.n++;var s1=warScore(),g=(s1[0]-s1[1])-(s0[0]-s0[1]);
  b.log.push({n:b.n,m:main,s:sup||null,o:op,g:Math.round(g*10)/10,a:Math.round(s1[0]*10)/10,z:Math.round(s1[1]*10)/10,t:notes,q:g>1?"d":g<-1?"u":""});
  b.opn=null;b.see=0;b.wait=0;
  newsPush(warHead(b,f,g,M,O));
  // 提前結束：任一項崩潰，或沒有下一回合
  var dead=Object.keys(WIDX).filter(function(x){return b.op[x]<=6;})[0],mine=Object.keys(WIDX).filter(function(x){return b.me[x]<=6;})[0];
  if(b.n>=b.rd||dead||mine){if(dead&&b.n<b.rd)b.end="對手的"+WIDX[dead]+"撐不住了";else if(mine&&b.n<b.rd)b.end="我們的"+WIDX[mine]+"撐不住了";warFinish();return "";}
  if(b.stages)b.type=b.stages[b.n][1];
  b.opn=foePick(b,f);if(sup==="intel")b.see=1;
  var ev=b.evs.filter(function(x){return x[0]===b.n;})[0];if(ev)b.ev=ev[1];
  b.next=G.day+b.gap;memoClear();return "";
}
function warHead(b,f,g,M,O){var p=productById(b.pid),n=p?"「"+p.name+"」":G.name;
  return g>2.5?pick([n+"口碑逆襲，"+f.n+"市占下滑",G.name+"的"+M.name+"奏效，"+f.n+"緊急開會","業界："+G.name+"這一步走得漂亮"]):g<-2.5?pick([f.n+"以"+O.name+"反攻，"+G.name+"承壓",f.n+"的"+O.name+"讓產業震盪"]):pick([G.name+"與"+f.n+"互不相讓",regName(b.reg)+"戰況膠著，消費者樂見競爭"]);}
/* 突發事件：每個都有選擇 */
function warEvent(i){
  var b=G.war.cur;if(!b||!b.ev)return "";var E=WEV[b.ev],C=E.ch[i],f=foeById(b.foe);if(!C)return "";
  var cost=C.cost?Math.round(b.pay*C.cost/100)*100:0;if(cost>G.money)return "現金不夠，選另一個做法";if(cost){addMoney(-cost,"war");b.spent+=cost;}
  var g=true,msg="";if(C.roll){var p=C.roll==="mor"?avgMorale()/100:C.roll==="law"?.35+cov("law")*.55:.55;if(C.roll==="mor"){var s0=findStaff(b.sid);if(s0&&has(s0,"loyal"))p=1;if(s0&&has(s0,"hopper"))p-=.25;}g=chance(p);}
  function put(o,t){if(o)Object.keys(o).forEach(function(x){t[x]=clamp(t[x]+o[x],0,130);});}
  put(C.my,b.me);if(C.roll)put(g?C.ok:C.no,b.me);if(g||!C.roll)put(C.op,b.op);if(C.anti)G.war.anti=clamp(G.war.anti+C.anti,0,100);if(C.tired)tireTeam(b,C.tired);
  if(b.ev==="poach"&&C.roll&&!g&&chance(.4)){var s=findStaff(b.sid);if(s&&!has(s,"loyal")&&G.staff.length>5){leaveCompany(s,"被 "+f.n+" 挖走");msg="，"+s.name+" 離開了";}}
  b.turn=E.t;b.log.push({n:b.n,ev:b.ev,c:i,ok:g});b.ev=null;memoClear();
  return "ok:"+(C.roll?(g?"處理得很好":"結果不太理想"):"決定好了")+msg;
}

/* ================= 主管自動指揮 ================= */
function warChief(b){var T=WTYPE[b.type],m=null;T.roles.concat(["exe","sal","mkt","eng"]).some(function(r){m=mgrOf(r);return !!m;});return m;}
function autoSkill(b){var m=warChief(b);return m?clamp(m.skill/100,.3,1):cov("exe")>.3?.5:.25;}
function warAdvice(b,noise){                  // 這回合推薦的主要、支援策略
  var f=foeById(b.foe),P=WPERS[f.p],mc=myComp(b.type,b.reg,{pid:b.pid,sid:b.sid}),likely={};
  if(b.see)likely[WMAIN[b.opn].s]=1;else WSCH_KEYS.forEach(function(s){likely[s]=(P.pf[s]||.15);});
  var l=WMAIN_KEYS.filter(function(k){return !mainBlock(k)&&roundCost(b,k,null)<=G.money;}).map(function(k){
    var M=WMAIN[k],v=mainValue(k,mc,b.type,likely,P,f.in>=2?WWOUND[f.wd].s:null,b.used[k],b.me.cash);
    if(G.war.anti>45&&M.anti)v*=.8;v-=(roundCost(b,k,null)/Math.max(1,G.money))*4;
    return [k,v*(1+(noise||0)*gauss())];}).sort(function(a,c){return c[1]-a[1];});
  var s=b.me.cash<20?"save":b.type==="prod"||b.type==="tech"?"server":(P.pf.sue||P.pf.poach||0)>1.5?"law":b.n%2?"cheer":"pr";
  return l.length?[l[0][0],s,l.slice(0,3).map(function(x){return x[0];})]:null;
}
function warAuto(){
  var b=G.war.cur;if(!b)return;if(b.ev){var E=WEV[b.ev],i=0;if(E.ch[0].cost&&G.money<b.pay*E.ch[0].cost*3)i=1;var r=warEvent(i);if(r&&r.indexOf("ok")!==0)warEvent(1-i);if(!G.war.cur)return;}
  var a=warAdvice(b,(1-autoSkill(b))*.5);if(!a){warRetreat();return;}
  var s=warScore();if(b.n>=b.rd-1&&s[0]-s[1]<-15&&!b.def&&b.bud>=2){warRetreat();return;}
  if(warRound(a[0],G.money>roundCost(b,a[0],a[1])?a[1]:null))warRetreat();
}
function warRetreat(){
  var w=G.war,b=w.cur;if(!b)return "現在沒有商戰";b.out=1;b.end="我們決定撤退";warFinish();return "";
}

/* ================= 結算 ================= */
function gradeOf(d){return d>=13?5:d>=5?4:d>1?3:d>=-1?2:d>=-10?1:0;}
function warFinish(){
  var w=G.war,b=w.cur,f=foeById(b.foe),s=warScore(),d=s[0]-s[1],k=b.reg,ind=k==="ind",R=ind||k==="x"?null:w.reg[k],lv=ind?clamp(w.lv,2,8):regLv(k),L=WLV[lv],g=gradeOf(d),win,B=WBUD[b.bud],r=rivalOf(f),third=null;
  if(b.out)g=1;else if(b.end&&b.end.indexOf("我們")===0)g=Math.min(g,1);else if(b.end)g=Math.max(g,4);
  if(b.third&&!b.out){var t=foeById(b.third.id);if(t&&b.third.v>Math.max(s[0],s[1])){third=t;g=Math.min(g,2);}else if(b.third.v>s[1]&&g===4&&b.third.v>s[0]-2)g=3;}
  win=g>=3;var gap=b.po-b.pm,mul=rewardMul(f,gap),nem=isNem(f),rev=!!w.rev[f.id];
  var rep={g:g,win:win,reg:k,foe:f.id,fn:f.n,fc:f.c,type:b.type,a:Math.round(s[0]*10)/10,z:Math.round(s[1]*10)/10,rd:b.n,out:!!b.out,end:b.end||"",cost:b.spent,sh0:R?R.me:0,fsh0:R?R.f[f.id]||0:0,rk0:b.rk,fame0:w.fame,rep0:repNow(),br0:Math.round(G.brand),def:b.def,cup:b.cup,boss:b.boss,rev:rev,nem:nem,third:third?third.n:"",y:G.year,m:G.month,log:b.log,turn:b.turn||"",title0:warTitle(),lv0:w.lv,leg:b.leg||"",king:b.king,mel:b.mel||""};
  // 地位
  var fm=[-.32,-.1,.06,.62,1,1.45][g]*L.fame;
  if(win){fm*=mul*(b.boss?1.5:1)*(rev?1.4:1)*(nem?1.15:1)*(b.leg?2.2:1)*(b.def?.7:1)*(b.cup?.5:1);}else{fm*=b.out?.5:1;if(b.cup)fm*=.4;}
  fameAdd(fm);
  // 市占
  if(R){
    var mv=[-.09,-.035,.005,.045,.085,.13][g]*(win?clamp(mul+.25,.35,1.35):B.l*(b.out?.7:1))*(b.def&&win?.35:1)*(b.cup?.4:1),take=win?Math.min(mv,(R.f[f.id]||0)*.75+.02):mv;
    R.me=clamp(R.me+take,0,.8);if(R.f[f.id]!=null)R.f[f.id]=clamp(R.f[f.id]-take*(win?.85:.6),.01,.9);if(third&&R.f[third.id]!=null)R.f[third.id]+=.06;if(!R.in&&R.me>0)R.in=1;normReg(k);
  }else if(ind&&win&&b.cat){w.ind[b.cat]=clamp((w.ind[b.cat]||0)+[0,0,0,.02,.035,.05][g],0,.1);if(r)r.str[b.cat]=Math.max(4,r.str[b.cat]-(g-2)*.12);}
  else if(ind&&g===0&&b.cat){if(r)r.str[b.cat]=Math.min(9.6,r.str[b.cat]+.1);}
  // 品牌、名聲、使用者
  var q=lv<=2?.7:1;
  if(win){G.rep=clamp(G.rep+[0,0,0,.8,1.4,2.2][g]*q*Math.min(1.2,mul+.2),0,100);G.brand=clamp(G.brand+[0,0,0,.8,1.3,2][g]*q*Math.min(1.2,mul+.2),0,100);}
  else if(g<2){var z=(g?.8:2.6)*B.l*(b.out?.5:1)*(b.cup?.4:1);G.rep=clamp(G.rep-z,0,100);G.brand=clamp(G.brand-z*.9,0,100);if(g===0){var ex=Math.min(Math.max(0,G.money*.18),Math.round(b.pay*.35*B.l));if(ex>0){addMoney(-ex,"war");rep.cost+=ex;}}}
  var p=productById(b.pid);if(p&&p.status==="live"){rep.pn=p.name;rep.u0=p.users;p.users=Math.max(0,Math.round(p.users*[.94,.98,1,1.03,1.06,1.1][g]+(win?20*lv*lv*mul:0)));p.hype+=win?25*lv*mul:0;rep.u1=p.users;if(b.low&&!win)G.bdim.lux=clamp(G.bdim.lux-1,0,100);if(b.type==="prod"&&g===0)G.bdim.pro=clamp(G.bdim.pro-2,0,100);if(b.type==="brand"&&g===0)G.bdim.like=clamp(G.bdim.like-3,0,100);}
  // 員工
  var star=findStaff(b.sid),cheer=G.staff.some(function(x){return has(x,"social");}),tch=star&&has(star,"mentor")?1.6:1,part=warTeam(b.type).slice(0,4+b.rd);
  part.forEach(function(x){var e=findStaff(x.id);if(!e)return;if(e.skill<e.pot)e.skill=Math.min(e.pot,Math.round((e.skill+(win?.5:.4)*tch*(lv>=4?1.2:1))*10)/10);e.mor=clamp(e.mor+(win?[0,0,0,3,5,7][g]*(rev?1.4:1):g===2?0:(g?-3:-7)*(cheer?.6:1)*(b.out?.5:1)),0,100);});
  if(win)G.staff.forEach(function(x){x.mor=clamp(x.mor+1.2,0,100);});
  if(star){rep.star=star.name;rep.hero=b.hero||"";star.wars=(star.wars||0)+1;}
  // 對手
  var kg=win?1:0;f.w+=kg;if(g<2)f.l++;if(g===2)f.d=(f.d||0)+1;if(win)f.rw=(G.day-f.last<336?f.rw||0:0)+1;f.last=G.day;f.cd=G.day+(b.out?WAR_BACK_GAP:WAR_FOE_GAP);f.pw=clamp(f.pw+(win?-[0,0,0,.6,1.2,2][g]:g<2?.8:0),15,99);f.wd=(f.wd+3)%WWOUND.length;f.in=Math.max(0,f.in-1);relAdd(f,win?-4:-1);
  if(r){r.val*=win?1-[0,0,0,.02,.04,.07][g]*clamp(lv/5,.3,1):g<2?1.02:1;}
  if(b.type==="talent"&&g===0){var u=topStaff(function(x){return !has(x,"loyal")&&x.mor<60;});if(u&&G.staff.length>6){leaveCompany(u,"被 "+f.n+" 挖走");rep.lost=u.name;}}
  if(b.type==="tech"&&g===0){var fine=Math.min(Math.max(0,G.money*.1),b.pay*.3);addMoney(-Math.round(fine),"war");rep.cost+=Math.round(fine);}
  if(win&&b.type==="tech")addMoney(rep.lic=Math.round(L.cost*.18*mul/100)*100,"wargain");
  // 連勝、復仇、守擂
  if(win){w.streak++;w.lose=0;w.best=Math.max(w.best,w.streak);warStat("win");if(gap>=8)warStat("upset");if(b.type==="price"&&!b.low)warStat("noprice");if(b.type==="prod"&&gap>=5&&(f.lv>=6||f.rv==="巨石集團"))warStat("giant");if(b.ally!=null&&f.lv>=7)warStat("allyGiant");if(nem)warStat("nem");if(b.def){warStat("def");}if(rev){warStat("rev");delete w.rev[f.id];chron("向"+f.n+"復仇成功，把在"+regName(k)+"失去的都贏回來了","deal");}if(b.leg)legWin(b.leg,rep);if(b.cup)warStat("cupw");warStat("t_"+b.type);if(!w.st.win1)w.st.win1=G.day;}
  else{if(g<2){w.streak=0;w.lose++;warStat("lose");if(!b.cup&&!b.leg&&!w.rev[f.id])w.rev[f.id]={d:G.day,r:k,s:G.stats.bestScore,n:G.stats.products+(G.stats.updates||0),pr:0};}if(b.out)warStat("out");}
  if(b.boss&&win)w.boss[lv]=1;
  if(win&&f.lv>=8&&!b.cup&&!f.top){f.top=1;w.top=(w.top||0)+1;}
  if(b.ally!=null){var al=allyBy(b.ally);if(al){al.tr=clamp(al.tr+(win?6:-5),0,100);if(win){rep.split=1;}al.n=(al.n||0)+1;}}
  if(b.king)kingEnd(win,f,rep);
  if(b.mel)melEnd(b,win,rep,third);
  if(G.stock&&!b.cup){var se=win?.02+(g-3)*.012+(b.king?.1:0):g===0?-.06:g===1?-.02:0;if(w.streak>=3)se+=.01;G.stock.sent+=se;if(Math.abs(se)>=.02)stockWhy(win?"商戰擊敗"+f.n:"商戰輸給"+f.n,se>0?1:-1);}
  if(!win&&g<2)G.invs.forEach(function(i){i.sat=clamp(i.sat-(g?1:4),0,100);});
  w.cur=null;w.cd=G.day+(b.cup?4:b.def?6:WAR_GAP);memoClear();if(R)regLeadCheck(k,true);warRank();warUpCheck(rep);
  rep.fame1=w.fame;rep.sh1=R?R.me:0;rep.fsh1=R?R.f[f.id]||0:0;rep.rk1=R?myRank(k):0;rep.rep1=repNow();rep.br1=Math.round(G.brand);rep.title1=warTitle();rep.g1=w.rank;rep.lead=R&&R.lead?1:0;rep.why=warWhy(b,rep,s);rep.say=pick(win?WTALK.lose:WTALK.win);
  var key=WMAIN_KEYS.slice().sort(function(x,y){return (b.used[y]||0)-(b.used[x]||0);})[0];
  w.hist.push({y:G.year,m:G.month,r:k,f:f.n,t:b.type,g:g,k:key,e:b.turn||"",fm:Math.round(w.fame-rep.fame0),d:b.def,o:b.out?1:0});if(w.hist.length>60)w.hist.shift();
  var line=(b.def?"守住":"在")+regName(k)+(b.def&&win?"，擊退":b.def?"失利，不敵":win?"擊敗":g===2?"與":"敗給")+f.n+(g===2&&!b.def?"打成平手":"")+"（"+WTYPE[b.type].name+"・"+WGRADE[g].k+"），關鍵是"+WMAIN[key].name+(b.turn?"，轉折是「"+b.turn+"」":"");
  if(b.def&&!win)line=regName(k)+"守擂"+(g===2?"打成平手":"失利")+"，對手是"+f.n;
  if(win||b.boss||b.king||nem||rev||b.leg||lv>=4||(w.st.n||0)<=3)chron(line,"deal");HOOK.log(line,win?"good":g<2?"bad":"");
  newsPush(win?(gap>6?G.name+"以小搏大，擊敗"+f.n:f.n+"敗退，"+G.name+"在"+regName(k)+"站得更穩"):g===2?G.name+"與"+f.n+"平分秋色":f.n+"在"+regName(k)+"擊退"+G.name);
  HOOK.sfx(win?"fanfare":g===2?"click":"sad");warCheckAch();
  if(b.cup)cupNote(win,g,f);
  if(win){w.pend={foe:f.id,reg:k,type:b.type,g:g,mul:mul,lv:lv,pay:b.pay,cup:b.cup,opts:rewardOpts(f,k,b,g)};}
  G.queue.push({type:"wend",r:rep});warPost(b,f,win,g,lv);
}
/* 說明為什麼贏或輸 */
function warWhy(b,r,s){
  var o=[],d=b.pm-b.po;if(Math.abs(d)>=3)o.push("開戰時"+(d>0?"我們的實力領先":"對手的實力領先")+" "+Math.abs(d).toFixed(0)+" 分");
  var l=b.log.filter(function(x){return x.m;}).sort(function(x,y){return y.g-x.g;});if(l.length){if(l[0].g>.5)o.push("最有效的是第 "+l[0].n+" 回合的「"+WMAIN[l[0].m].name+"」");var z=l[l.length-1];if(z.g<-.5&&l.length>1)o.push("第 "+z.n+" 回合被「"+WMAIN[z.o].name+"」壓制");}
  var w=WTYPE[b.type].ix,x=Object.keys(w).map(function(i){return [i,(b.me[i]-b.op[i])*w[i]];}).sort(function(p,q){return q[1]-p[1];});if(r.win&&x[0][1]>0)o.push("靠"+WIDX[x[0][0]]+"拉開差距");if(!r.win&&x[4][1]<0)o.push(WIDX[x[4][0]]+"落後最多，下次先補強");
  if(r.third)o.push(r.third+"趁兩邊相爭時拿走了好處");if(b.end)o.unshift(b.end);return o.slice(0,4);
}

/* ================= 戰後獎勵 ================= */
var WREW={
  land:{name:"擴大版圖",d:"這個地區的市占再 +"},brand:{name:"提高品牌",d:"知名度、好感與熱度上升"},client:{name:"取得客戶",d:"新客戶加入，並帶來案子"},talent:{name:"招募對手人才",d:"一位有經驗的同事加入"},
  patent:{name:"取得技術",d:"研究點數，或一項專利"},cash:{name:"現金補償",d:"拿回一部分花費"},coop:{name:"建立合作",d:"關係大幅改善，可以結盟"},next:{name:"進軍下一地區",d:"免費進入相鄰的新市場"},
  part:{name:"收購對手部門",d:"花錢買下團隊與技術"},all:{name:"收購整家公司",d:"花大錢併購，對手的市占歸你"},quit:{name:"請對手退出地區",d:"對手離開，市占重新分配"}
};
function foeVal(f){var r=rivalOf(f);return Math.round((r?r.val:WLV[clamp(f.lv,1,9)].cost*16*Math.pow(1.035,f.pw-WLV[clamp(f.lv,1,9)].pw))/1000)*1000;}
function nextRegs(k){if(k==="ind"||k==="x")return [];return [WREG[k][2]].concat(regSibs(k)).filter(function(x,i,a){return x&&x!=="x"&&a.indexOf(x)===i&&!G.war.reg[x].in&&regLv(x)<=G.war.lv&&(!regBlock(x)||/資金/.test(regBlock(x)));});}
function rewardOpts(f,k,b,g){
  var o=[],lv=k==="ind"?2:regLv(k),R=k!=="ind"&&k!=="x"?G.war.reg[k]:null;if(b.cup)return ["cash","brand","patent"];
  if(R)o.push("land");o.push("brand","client");if(g>=4||b.type==="talent")o.push("talent");if(lv>=3||b.type==="tech")o.push("patent");o.push("cash","coop");
  if(nextRegs(k).length)o.push("next");if(g>=4&&G.stage>=3&&!f.rv)o.push("part");if(g===5&&!f.boss&&f.r===k&&(G.stage>=3||lv<=2&&G.stage>=2))o.push("all");if(g===5&&R&&!f.boss)o.push("quit");return o;
}
function rewardCost(x){var p=W().pend,f=p&&foeById(p.foe);if(!f)return 0;return x==="part"?Math.round(foeVal(f)*.12/1000)*1000:x==="all"?Math.round(foeVal(f)*.75*ECON[G.econ.k].ma/1000)*1000:0;}
function warReward(x){
  var w=G.war,p=w.pend;if(!p||p.opts.indexOf(x)<0)return "這個獎勵不能選";var f=foeById(p.foe),L=WLV[p.lv],m=clamp(p.mul,.2,1.5),R=w.reg[p.reg],c=rewardCost(x),s;
  if(!f&&["land","brand","client","cash","next","patent"].indexOf(x)<0){w.pend=null;return "ok:對手已經不在了";}
  if(c&&G.money<c)return "資金不足，需要 "+fmtMoney(c);if(c)addMoney(-c,"ma");
  var msg=WREW[x].name;
  if(x==="land"){R.me=clamp(R.me+.05*m,0,.8);normReg(p.reg);msg=regName(p.reg)+"市占再增加";}
  if(x==="brand"){G.brand=clamp(G.brand+2.4*m,0,100);G.bdim.like=clamp(G.bdim.like+2*m,0,100);G.fans+=80*p.lv*p.lv*p.lv*m;liveProducts().forEach(function(q){q.hype+=20*p.lv*m;});msg="更多人認識我們了";}
  if(x==="client"){var cz=Math.min(3,Math.floor(p.lv/2)),cl=addClient(clientName(cz),cz);cl.trust=clamp(cl.trust+18,0,100);G.leads+=60*m+20;msg="新客戶「"+cl.name+"」加入，案源增加";}
  if(x==="talent"){s=newStaff(pick(WTYPE[p.type].roles.filter(function(r){return openRoles().indexOf(r)>=0;}).concat(["eng"])),clamp(Math.round(candBase()+irand(8,16)),30,94),{age:irand(26,42)});s.hired=G.day;s.mor=74;if(hireCapped()||G.staff.length>=totalSeats()+3){G.cands.unshift(s);msg=s.name+" 加入應徵名單（座位不夠）";}else{G.staff.push(s);assignSeats();msg=s.name+"（"+ROLES[s.role].name+"，能力 "+s.skill+"）從"+f.n+"加入我們";}relAdd(f,-8);}
  if(x==="patent"){var rp=Math.round((14+p.lv*p.lv*4)*m);G.research.rp+=rp;msg="得到 "+rp+" 研究點數";if(p.lv>=4&&p.g>=4&&G.stage>=2){G.patents.push({k:"war"+G.day,name:(f?f.n:"對手")+"授權技術",q:irand(2,5),st:"own",lic:false,y:G.year});msg+="與一項專利";}}
  if(x==="cash"){var v=Math.round(p.pay*.55*m*(p.cup?1.6:1)/100)*100;addMoney(v,"wargain");msg="拿回 "+fmtMoney(v);}
  if(x==="coop"){relAdd(f,38);f.peace=G.day+336;msg="跟"+f.n+"握手言和，一年內不會來攻";}
  if(x==="next"){var t=nextRegs(p.reg)[0];if(t){w.reg[t].in=1;w.reg[t].me=.09;normReg(t);msg="順勢進入"+regName(t)+"市場";}}
  if(x==="part"){G.integ=clamp(G.integ+3,0,30);for(var i=0;i<2;i++){s=newStaff(pick(["eng","des","sal","mkt","sup"]),clamp(Math.round(candBase()+irand(4,12)),30,92));s.hired=G.day;s.mor=62;if(!hireCapped())G.staff.push(s);}G.research.rp+=20+p.lv*8;f.pw=clamp(f.pw-4,15,99);assignSeats();msg="買下"+f.n+"的一個部門";}
  if(x==="all"){foeGone(f,p.reg);G.stats.ma=(G.stats.ma||0)+1;warStat("buy");G.integ=clamp(G.integ+5,0,30);w.anti=clamp(w.anti+4+p.lv,0,100);if(G.stage>=5)newSub(f.n,f.cat,c*.95,Math.round(c*.03),"war");else G.rep=clamp(G.rep+1,0,100);chron("收購對手"+f.n+"，花費 "+fmtMoney(c),"deal");msg="完成收購"+f.n;}
  if(x==="quit"){var sh=R.f[f.id]||0;delete R.f[f.id];R.me=clamp(R.me+sh*.4,0,.8);w.anti=clamp(w.anti+3,0,100);normReg(p.reg);if(!Object.keys(R.f).length||f.r===p.reg)respawn(p.reg);if(!f.rv)w.foes=w.foes.filter(function(z){return z!==f;});msg=f.n+"退出"+regName(p.reg);}
  w.pend=null;memoClear();if(R)regLeadCheck(p.reg);warRank();return "ok:"+msg;
}
/* 對手消失：市占移轉，補一家新公司 */
function foeGone(f,k){var w=G.war;Object.keys(w.reg).forEach(function(x){var R=w.reg[x];if(R.f[f.id]!=null){if(k===x)R.me=clamp(R.me+R.f[f.id]*.75,0,.8);delete R.f[f.id];}});w.foes=w.foes.filter(function(z){return z!==f;});w.ally=w.ally.filter(function(a){return a.foe!==f.id;});delete w.rev[f.id];respawn(f.r);}
function respawn(k){var R=G.war.reg[k];if(!R)return null;var f=newFoe(k,{pw:WLV[regLv(k)].pw+rand(-5,2),boss:G.war.foes.some(function(x){return x.r===k&&x.boss;})?0:1});R.f[f.id]=.08;normReg(k);return f;}
/* 戰後事件：不一定發生 */
function warPost(b,f,win,g,lv){
  if(b.cup||!chance(b.king?1:.42))return;var w=G.war,c=Math.round(WLV[lv].cost*.06/100)*100+200,L=[];
  function E(t,x,ch){L.push({title:t,text:x,choices:ch});}
  if(win){
    E("慶功宴","大家在會議室裡歡呼，有人問今晚要不要一起吃飯。",[{t:"全公司一起慶祝",sub:"花 "+fmtMoney(c)+"，士氣 +5、疲勞 −6",fn:function(){addMoney(-c,"war");mor(5);G.staff.forEach(function(s){s.fat=clamp(s.fat-6,0,100);});return "照片掛上了公司牆";}},{t:"買蛋糕簡單慶祝",sub:"士氣 +2",fn:function(){mor(2);return "蛋糕十分鐘就吃完了";}}]);
    E("員工想要獎金","參戰的同事說，這次大家真的很拚。",[{t:"發獎金",sub:"花 "+fmtMoney(c*2)+"，士氣 +7",fn:function(){addMoney(-c*2,"war");mor(7);return "收到獎金的人都笑了";}},{t:"用補休代替",sub:"疲勞 −10",fn:function(){G.staff.forEach(function(s){s.fat=clamp(s.fat-10,0,100);});return "大家輪流放了假";}}]);
    E("媒體專訪","記者想知道你們怎麼打贏"+f.n+"的。",[{t:"把功勞歸給團隊",sub:"好感 +2、士氣 +2",fn:function(){dim("like",2);mor(2);return "報導的標題是「一群人的勝利」";}},{t:"談談下一步計畫",sub:"知名度 +1.5，更強的對手會注意到你",fn:function(){G.brand=clamp(G.brand+1.5,0,100);w.heat=(w.heat||0)+1;return "很多人在等你們的下一場";}}]);
    if(!b.def)E(f.n+"求和",f.n+"的執行長親自來訪，希望雙方不要再打了。",[{t:"接受和談",sub:"關係 +25，半年內不會來攻",fn:function(){relAdd(f,25);f.peace=G.day+168;return "喝了一杯茶，氣氛好多了";}},{t:"請對方讓出一些市場",sub:"市占 +2%，關係 −10",fn:function(){var R=w.reg[b.reg];if(R){R.me=clamp(R.me+.02,0,.8);normReg(b.reg);}relAdd(f,-10);return "對方不太情願地答應了";}}]);
    E("有人來投靠",f.n+"的一位員工寄來履歷，說想在你們這裡工作。",[{t:"約來面談",sub:"加入應徵名單",fn:function(){var s=newStaff(pick(openRoles().filter(function(r){return ROLE_BASE.indexOf(r)>=0;})),clamp(Math.round(candBase()+irand(4,12)),25,92));s.id=-(900+irand(0,90))-G.day*20;G.cands.unshift(s);return s.name+" 出現在應徵者名單";}},{t:"建議對方留在原公司",sub:"關係 +8",fn:function(){relAdd(f,8);return "對方的老闆知道後很感謝";}}]);
    if(w.anti>35)E("政府關注市場集中","主管機關來信，想了解你們在"+regName(b.reg)+"的市占。",[{t:"主動說明並承諾開放",sub:"監管注意 −14",fn:function(){w.anti=clamp(w.anti-14,0,100);return "說明會開得很順利";}},{t:"請法務回覆",sub:"花 "+fmtMoney(c*2)+"，監管注意 −8",fn:function(){addMoney(-c*2,"war");w.anti=clamp(w.anti-8,0,100);return "文件整理了一整箱";}}]);
  }else if(g<2){
    E("輸了之後的辦公室","大家很安靜。有人盯著螢幕，也有人開始寫檢討。",[{t:"走進去跟大家說說話",sub:"士氣 +4",fn:function(){mor(4);return "「下次會更好。」有人小聲說";}},{t:"一起開檢討會",sub:"得到研究點數",fn:function(){G.research.rp+=8+lv*3;return "白板寫得滿滿的";}}]);
    E(f.n+"傳來訊息","「這次打得不錯，要不要聊聊合作？」",[{t:"聊聊看",sub:"關係 +20",fn:function(){relAdd(f,20);return "原來對方也很緊張";}},{t:"謝謝，我們會再來挑戰",sub:"士氣 +2",fn:function(){mor(2);return "同事把日曆圈了起來";}}]);
  }
  if(L.length)G.queue.push({type:"event",ev:pick(L)});
}

/* ================= 情報、準備、復仇、東山再起 ================= */
function intelCost(f){return Math.round(WLV[clamp(f.lv,1,9)].cost*.12*(1+f.in*.6)*(1-cov("data")*.25)*(1-(roomsOf("hr").length?.08:0))/100)*100;}
function intelBuy(id){
  var f=foeById(id);if(!f)return "";if(f.in>=3)return "已經查得很清楚了";var c=intelCost(f);if(G.money<c)return "資金不足，需要 "+fmtMoney(c);
  addMoney(-c,"war");f.in++;if(f.in<3&&chance(cov("data")*.4+cov("law")*.15+(done("data")?.15:0)))f.in++;memoClear();return "";
}
/* 情報等級對應看得到的內容；沒查時只看得到人格與大略強弱 */
function intelView(f){var o=[],P=WPERS[f.p];o.push("人格："+P.name+"，"+P.d);if(f.in>=1)o.push("現金狀況："+(f.cash>70?"充裕":f.cash>40?"普通":"吃緊"));if(f.in>=2)o.push("破綻："+WWOUND[f.wd].t+"，用「"+WSCH[WWOUND[f.wd].s]+"」特別有效");if(f.in>=3)o.push("常用招式："+Object.keys(P.pf).sort(function(a,b){return P.pf[b]-P.pf[a];}).slice(0,2).map(function(s){return WSCH[s];}).join("、")+"。開戰後看得到第一回合的招");return o;}
function prepCost(k){return Math.round(WLV[Math.min(8,W().lv)].cost*WPREP[k].k/100)*100;}
function prepAdd(k){
  var w=W(),c=prepCost(k);if(w.cur)return "商戰進行中，來不及準備了";if(w.prep.some(function(p){return p.k===k;}))return "已經準備了";if(w.prep.length>=4)return "最多同時準備 4 項";if(G.money<c)return "資金不足，需要 "+fmtMoney(c);
  if(k==="ver"&&!liveProducts().length)return "要有上市的產品";addMoney(-c,"war");w.prep.push({k:k,left:WPREP[k].days,c:c,rdy:0,exp:0});Object.keys(w.rev).forEach(function(i){w.rev[i].pr++;});return "";
}
/* 復仇任務：完成越多，復仇戰加成越高 */
function revTasks(f){
  var r=G.war.rev[f.id];if(!r)return [];return [["等待 28 天，重新整理隊伍",G.day-r.d>=28],["情報查到第 2 級",f.in>=2],["完成 2 項戰前準備",r.pr>=2],["推出新產品或新版本",G.stats.products+(G.stats.updates||0)>r.n||G.products.some(function(p){return p.launched>r.d;})]];
}
function comeOk(){var w=W();return (w.lose>=3||G.money<monthlyWages()*.6&&w.lose>=1)&&!(w.come&&w.come.d>G.day-168);}
function comeGo(k){
  if(!comeOk())return "現在還用不到";var w=G.war;w.come={k:k,d:G.day,until:G.day+84};w.lose=0;
  if(k==="prod")G.research.rp+=60;if(k==="friend"){w.ally.forEach(function(a){a.tr=clamp(a.tr+12,0,100);});var v=Math.round(monthlyWages()*1.2/100)*100;evSrc("朋友幫忙",function(){addMoney(v,"event");});}
  if(k==="team"){mor(8);G.staff.forEach(function(s){if(s.skill<s.pot)s.skill=Math.min(s.pot,s.skill+1);});}if(k==="job")G.leads+=160;
  chron("選擇「"+WCOME[k].name+"」，重新出發","stage");memoClear();return "";
}

/* ================= 聯盟與借力打力 ================= */
function allyBy(id){return G.war.ally.filter(function(a){return a.foe===id;})[0]||null;}
/* 事件跳出來到按下選項之間，盟約可能已經結束 */
function allyTrust(n){var a=G.war.ally[0];if(a)a.tr=clamp(a.tr+n,0,100);}
function allyPower(a,ty){var f=foeById(a.foe);if(!f)return 0;return clamp(2+(f.pw-30)*.05+(WTYPE[ty].w[WALLY[a.t].c]>=.14?2.4:.6)+(a.tr-50)*.03,1,8);}
function allyCost(f){return Math.round(WLV[clamp(f.lv,1,9)].cost*.35/100)*100;}
function allyBlock(f){var w=W();if(!f)return "";if(w.ally.length>=3)return "最多 3 個盟友";if(allyBy(f.id))return "已經是盟友";if(f.lv>w.lv+1)return "對方規模太大，還看不上我們";if(relOf(f)<10+(isNem(f)?10:0))return "關係不夠好（要 "+(10+(isNem(f)?10:0))+" 以上）";if(f.r==="x")return "王座上的公司不需要盟友";var c=allyCost(f);return G.money<c?"資金不足，需要 "+fmtMoney(c):"";}
function allyMake(id,t){var f=foeById(id),e=allyBlock(f);if(e)return e;if(!WALLY[t])return "";addMoney(-allyCost(f),"war");G.war.ally.push({foe:id,t:t,tr:clamp(48+relOf(f)*.4,20,90),left:336,n:0});relAdd(f,10);warStat("ally");chron("跟"+f.n+"結成"+WALLY[t].name,"deal");memoClear();return "";}
function allyEnd(id){var a=allyBy(id),f=foeById(id);if(!a)return "";G.war.ally=G.war.ally.filter(function(x){return x!==a;});if(f)relAdd(f,-12);memoClear();return "";}
function monthAlly(){
  G.war.ally.slice().forEach(function(a){
    var f=foeById(a.foe);if(!f){G.war.ally.splice(G.war.ally.indexOf(a),1);return;}a.left-=28;
    var c=clamp((46-a.tr)*.004+(WPERS[f.p].bad.indexOf("忠誠")>=0?.02:0)+(G.war.rank&&G.war.rank<=10?.01:0),0,.2);
    if(chance(c)){G.war.ally=G.war.ally.filter(function(x){return x!==a;});relAdd(f,-35);f.pw+=1.5;warStat("betray");HOOK.log(f.n+" 背棄盟約，變成對手","bad");chron("盟友"+f.n+"背棄盟約","crisis");}
    else if(a.left<=0){G.war.ally=G.war.ally.filter(function(x){return x!==a;});newsPush("跟"+f.n+"的"+WALLY[a.t].name+"到期了");}
    else a.tr=clamp(a.tr+(52-a.tr)*.05+(a.n?0:-.6),0,100);
  });
}
function proxyCost(f,k){return Math.round(WLV[clamp(f.lv,1,9)].cost*WPROXY[k].k/100)*100;}
function proxyGo(id,k){
  var f=foeById(id),P=WPROXY[k],w=W();if(!f||!P)return "";if(G.day<(f.px||0))return "最近才做過，"+(f.px-G.day)+" 天後再試";if(P.pat&&!ownPatents())return "要先有專利";if(P.intel&&f.in<1)return "要先有情報";if(P.hire&&hireCapped())return "員工人數已達上限";
  if(k!=="oss"&&w.reg[f.r]&&!w.reg[f.r].in&&k==="hunt")return "要先進入對方的市場";var c=proxyCost(f,k);if(G.money<c)return "資金不足，需要 "+fmtMoney(c);
  addMoney(-c,"war");f.px=G.day+84;var v=P.v*(P.plat&&f.p!=="eco"?.5:1)*(P.plat&&f.p==="eco"?1.8:1);f.pw=clamp(f.pw-v,15,99);relAdd(f,-14);warStat("proxy");
  if(k==="lic"){G.bdim.trust=clamp(G.bdim.trust+1,0,100);}if(k==="oss"){G.bdim.like=clamp(G.bdim.like+2,0,100);}
  if(k==="inv"){var o=w.foes.filter(function(x){return x.r===f.r&&x!==f;})[0];if(o){o.pw=clamp(o.pw+2,15,99);relAdd(o,12);}}
  if(k==="hunt"){var s=newStaff(pick(["eng","des","sal","mkt"]),clamp(Math.round(candBase()+irand(8,16)),30,94));s.wage=Math.round(s.wage*1.2/50)*50;s.hired=G.day;s.mor=72;G.staff.push(s);assignSeats();}
  if(k==="news"&&chance(.3)){G.rep=clamp(G.rep-2,0,100);HOOK.log("有人說你們放消息，名聲稍微受傷","bad");}
  if(k==="news")newsPush("媒體報導："+f.n+WWOUND[f.wd].t);memoClear();return "";
}

/* ================= 被挑戰 ================= */
function threatOf(k){var f=regRank(k).filter(function(x){return x.id!=="me";})[0];return f?foeById(f.id):null;}
function warShy(){return 1;}                // 你買了他們股票的公司，比較不想打你（sys-ipo.js）
function warIncoming(){
  var w=W();if(w.cur||w.inc||w.pend||G.day-(w.lastInc||-99)<42||G.day-w.last<10||G.flags.noWar)return;
  var ld=allLeads().filter(function(k){return k!=="x"&&w.reg[k].d>=28;});if(!ld.length)return;
  var p=.05+ld.length*.012+fameK()*.09+(w.heat||0)*.03-(w.streak>=3?.03:0);if(!chance(Math.min(.32,p)))return;
  var k=wpick(ld,function(x){return regLv(x)*1.2/(1+defSum(x)*.35);}),c=Object.keys(w.reg[k].f).map(function(i){return foeById(+i);}).filter(function(f){return f&&!allyBy(f.id)&&!(f.peace>G.day)&&!(rivalOf(f)&&rivalOf(f).pact);});if(!c.length)return;
  var f=wpick(c,function(x){return Math.max(.2,1+(x.pw-WLV[regLv(k)].pw)*.1+(isNem(x)?1.6:0)-relOf(x)/60)*warShy(x);});w.heat=Math.max(0,(w.heat||0)-1);
  var P=WPERS[f.p],ty=wpick(WTYPE_KEYS.filter(function(t){return WTYPE[t].lv<=w.lv&&(!WTYPE[t].need||!typeBlock(t));}),function(t){return .4+sum(WTYPE[t].fav,function(s){return P.pf[s]||0;});});
  w.lastInc=G.day;w.inc={foe:f.id,reg:k,type:ty,left:5,up:relOf(f)<-40&&chance(.3)?2:0};
  newsPush(f.n+"向"+G.name+"宣戰，目標是"+regName(k));HOOK.log(f.n+" 要來爭奪"+regName(k)+"！","bad");HOOK.sfx("horn");G.queue.push({type:"event",ev:incEvent()});
}
function incEvent(){
  var w=G.war,i=w.inc,f=foeById(i.foe),k=i.reg,c=warCost(k,f,1,{def:1}),od=warOdds(i.type,k,f,{def:1,bud:1,up:i.up}),al=w.ally[0],L=[],home=f.r,o={reg:k,foe:f.id,type:i.type,def:1,up:i.up};
  function go(x){return function(){w.inc=null;var q=Object.assign({},o,x),e=warStart(q);return e||"應戰！第一回合在 "+w.cur.gap+" 天後";};}
  L.push({t:"迎戰（標準預算）",sub:"花 "+fmtMoney(c)+"。評估："+od.word+"，"+od.why[0],fn:go({bud:1,main:"care"})});
  if(al&&foeById(al.foe))L.push({t:"找"+foeById(al.foe).n+"一起守",sub:"盟友支援，費用少 15%，戰利品要分一些",fn:go({bud:1,main:"care",ally:al.foe})});
  if(home!==k&&!warBusyInc()&&w.reg[home]&&w.reg[home].in&&regLv(home)<=w.lv)L.push({t:"反擊對手的總部地區",sub:"改在"+regName(home)+"開打，沒有主場優勢，贏了收穫更多",fn:function(){w.inc=null;w.cd=0;f.cd=0;var e=warStart({reg:home,foe:f.id,type:i.type,bud:1,main:"soc"});if(e){loseGround(k,f,.03);return e;}return "直接到對方家門口去！";}});
  L.push({t:"談判，讓出部分市場",sub:"市占 −4%，半年內不再來攻",fn:function(){w.inc=null;loseGround(k,f,.04);f.peace=G.day+168;relAdd(f,8);warStat("talk");return "雙方各退一步";}});
  L.push({t:"暫時撤退",sub:"市占 −9%，不花錢",fn:function(){w.inc=null;loseGround(k,f,.09);fameAdd(-WLV[regLv(k)].fame*.08);return "先把力氣留給別的地方";}});
  return {title:f.n+(isNem(f)?"（宿敵）":"")+"來挑戰"+regName(k),text:pick(isNem(f)?WTALK.nem:WTALK.start)+"對方想打的是「"+WTYPE[i.type].name+"」："+WTYPE[i.type].d+"。",choices:L,war:1};
}
function warBusyInc(){return G.war.cur||G.war.pend;}
function loseGround(k,f,v){var R=G.war.reg[k];R.me=clamp(R.me-v,.01,.8);if(R.f[f.id]!=null)R.f[f.id]+=v;normReg(k);memoClear();regLeadCheck(k);}
/* 主管代打：照設定自動回應 */
function warIncAuto(){var w=G.war,i=w.inc,f=foeById(i.foe);if(!f){w.inc=null;return;}w.inc=null;var o={reg:i.reg,foe:i.foe,type:i.type,def:1,up:i.up,bud:1,main:"care",auto:true};if(G.money<warCost(i.reg,f,1,o)*3||warStart(o)){loseGround(i.reg,f,.04);autoNote("商戰：把"+regName(i.reg)+"的一些市場讓給"+f.n);}else autoNote("商戰：派主管迎戰"+f.n);}

/* ================= 晉級 ================= */
function warMissions(lv){return [null,
  ["完成 5 個外包案，或有一款評分 5 以上的產品",function(){return G.stats.contracts>=5||G.stats.bestScore>=5;}],
  ["用過 2 種不同的商戰類型並獲勝",function(){return wonTypes()>=2;}],
  ["服務 5 位以上的客戶",function(){return G.clients.length>=5;}],
  ["擁有 1 項專利，或完成 15 項研究",function(){return ownPatents()>=1||Object.keys(G.research.done).length>=15;}],
  ["用過 4 種不同的商戰類型並獲勝",function(){return wonTypes()>=4;}],
  ["3 個海外市場，其中一國在地化 60 以上",function(){return countryCount()>=3&&worldList().some(function(c){return G.world[c].loc>=60;});}],
  ["成功守住版圖 2 次",function(){return (G.war.st.def||0)>=2;}],
  ["擊敗 2 家世界級集團",function(){return (G.war.top||0)>=2;}]][lv];}
function wonTypes(){return WTYPE_KEYS.filter(function(t){return G.war.st["t_"+t];}).length;}
var WUP_ORG=[null,["員工 4 人以上",function(){return G.staff.length>=4;}],["員工 8 人以上",function(){return G.staff.length>=8;}],["至少 1 位部門主管",function(){return Object.keys(G.mgrs).length>=1;}],["組織能力 40 以上",function(){return orgScore()>=40;}],["至少 1 個據點",function(){return G.sites.length>=1;}],["至少 2 個據點",function(){return G.sites.length>=2;}],["組織能力 50、據點 3 個以上",function(){return orgScore()>=50&&G.sites.length>=3;}],["全球排名前 5",function(){return G.war.rank>0&&G.war.rank<=5;}]];
var WUP_LEAD=[0,1,1,1,1,1,1,2,0];
function upReq(lv){
  var w=W();lv=lv||w.lv;if(lv>=9)return [];var L=[],n=WUP_LEAD[lv],s=stageNeed(lv+1),fm=[0,20,55,110,200,340,560,900,1400][lv];
  L.push(["擊敗一位「"+WLV[lv].boss+"」（守門對手）",!!w.boss[lv]]);
  if(n)L.push(["主導 "+n+" 個"+WLV[lv].name+"層級的地區",leadsAt(lv).length>=n]);
  if(lv===7)L.push(["在 2 個以上的洲有版圖",regsAt(7).filter(function(k){return w.reg[k].in&&w.reg[k].me>=.05;}).length>=2]);
  L.push(["地位值 "+fm,w.fame>=fm||(w.peak||0)>=fm*1.25]);
  if(s)L.push(["公司成為"+STAGES[s].name,G.stage>=s]);
  L.push(WUP_ORG[lv].map(function(x){return typeof x==="function"?!!x():x;}));L.push(warMissions(lv).map(function(x){return typeof x==="function"?!!x():x;}));
  return L;
}
function warUpCheck(rep){
  var w=G.war,n=0;while(w.lv<9&&upReq(w.lv).every(function(x){return x[1];})&&n++<1){
    w.lv++;fameAdd(WLV[w.lv].fame*.4);warStat("up");
    chron("商戰晉級「"+WLV[w.lv].name+"」層級，成為"+WLV[w.lv-1].title,"stage");newsPush(G.name+"升上"+WLV[w.lv].name+"舞台，"+WLV[w.lv-1].title+"誕生");HOOK.log("商戰晉級！可以挑戰"+WLV[w.lv].name+"層級的對手了","good");
    mor(6);G.brand=clamp(G.brand+2,0,100);if(rep)rep.up=w.lv;
    // 上一層的地盤自然延伸：在上層地區有一點能見度
    var ks=leadsAt(w.lv-1).map(function(k){return WREG[k][2];}).filter(function(k){return k&&k!=="x"&&!w.reg[k].in;});ks.forEach(function(k){w.reg[k].in=1;w.reg[k].me=.05;normReg(k);});
    if(w.lv===8&&!w.reg.g.in){w.reg.g.in=1;w.reg.g.me=.04;normReg("g");}
    memoClear();G.queue.push({type:"wup",lv:w.lv});if(rep)rep.enter=ks;
  }
}

/* ================= 全球排名 ================= */
var WGS=[["mk","全球市占",.18,"各大區域市占加權"],["inc","收入與利潤",.13,"規模與健康度"],["br","品牌與信任",.13,"知名度與好感"],["pd","產品與使用者",.14,"評分、使用者與生態"],["tc","技術與專利",.11,"創新與護城河"],["hr","人才與文化",.11,"員工能力與幸福"],["ld","版圖",.12,"主導地區的數量與重要性"],["wr","商戰紀錄",.08,"勝場、連勝與守擂"]];
function globalParts(){
  return memo("gp",function(){var w=W(),mk=0,mt=0,ld=0;WREG_KEYS.forEach(function(k){var lv=regLv(k);if(lv<5||k==="x")return;var v=WREG[k][3]*Math.pow(1.6,lv-5);mt+=v;mk+=v*w.reg[k].me;});allLeads().forEach(function(k){ld+=[0,1,2,3.5,6,10,15,24,34,30][regLv(k)];});
    var skl=G.staff.length?sum(G.staff,function(s){return s.skill;})/G.staff.length:0,L=liveProducts(),bs=L.length?Math.max.apply(null,L.map(function(p){return p.score;})):0;
    return {mk:clamp(mk/mt*260,0,100),inc:clamp((Math.log(Math.max(1,avgRevenue3()))/Math.LN10-4)*21+(profitAvg()>0?6:-6),0,100),br:clamp(G.brand*.6+G.bdim.trust*.25+G.bdim.like*.2,0,100),pd:clamp(bs*6+Math.log(1+totalUsers())/Math.LN10*7-6,0,100),
      tc:clamp(Object.keys(G.research.done).length*1.1+ownPatents()*2.2+(G.stats.standards||0)*8,0,100),hr:clamp(skl*.6+avgMorale()*.3+Math.min(18,G.staff.length*.12),0,100),ld:clamp(ld*1.05,0,100),wr:clamp((w.st.win||0)*1.6+w.best*2+(w.st.def||0)*2+(w.st.kdef||0)*8,0,100)};});
}
function globalScore(){var p=globalParts();return sum(WGS,function(x){return p[x[0]]*x[2];});}
function foeGlobal(f){return clamp((f.pw-20)*.72+[0,-8,-4,0,3,7,11,15,20,27][clamp(f.lv,1,9)]+(f.rv?5:0),1,99);}
function top10Req(){var w=W();return [["主導至少一個洲",leadsAt(7).length>=1||leadsAt(8).length>=1],["在 2 個以上的洲有版圖",regsAt(7).filter(function(k){return w.reg[k].in&&w.reg[k].me>=.05;}).length>=2],["擊敗一家全球前十的企業",(w.top||0)>=1],["品牌、產品與收入都達到 50 分",["br","pd","inc"].every(function(k){return globalParts()[k]>=50;})]];}
function throneReq(){var w=W(),p=globalParts();return [["晉級到世界王座層級",w.lv>=9],["全球排名前 5",w.rank>0&&w.rank<=5],["主導 2 個以上的洲",leadsAt(7).length>=2],["產品、品牌、技術都達到 60 分",p.pd>=60&&p.br>=60&&p.tc>=60],["前置任務：守擂 3 次、擊敗 3 家世界級集團",(w.st.def||0)>=3&&(w.top||0)>=3],["準備好王座戰預算 "+fmtMoney(warCost("x",null,1,{})),G.money>=warCost("x",null,1,{})]];}
function globalList(){                      // 全部公司由高到低 [{id,s}]
  return memo("gl",function(){
    var w=W(),l=w.foes.map(function(f){return {id:f.id,s:foeGlobal(f)};}),me=globalScore();l.push({id:"me",s:me});l.sort(function(a,b){return b.s-a.s;});
    function move(id,to){for(var i=0;i<l.length;i++)if(l[i].id===id){var x=l.splice(i,1)[0];l.splice(Math.min(to,l.length),0,x);return;}}
    var i=l.map(function(x){return x.id;}).indexOf("me");if(i<10&&w.king!=="me"&&!top10Req().every(function(x){return x[1];}))move("me",10);
    i=l.map(function(x){return x.id;}).indexOf("me");if(i===0&&w.king!=="me")move("me",1);move(w.king,0);return l;});
}
function warRank(){var w=G.war;memoClear();var l=globalList(),i=0;while(i<l.length&&l[i].id!=="me")i++;w.rankP=w.rank||i+1;w.rank=i+1;var b=w.rankB||999;
  if(w.rank<b){[[1,"成為全球第一企業"],[10,"擠進全球前十"],[50,"進入全球前五十"]].forEach(function(x){if(w.rank<=x[0]&&b>x[0]&&(x[0]>1||w.king==="me")){newsPush(G.name+x[1]);chron(G.name+x[1],"world");}});w.rankB=w.rank;}return w.rank;}
function warTitle(){
  var w=W(),r=w.rank,o={king:w.king==="me",exking:!!w.exking,top10:r&&r<=10,top50:r&&r<=50&&w.lv>=6,k:leadsAt(7).length>0,as:isLead("s_ea")||isLead("s_se")||isLead("s_sa"),na:isLead("s_nw")||isLead("s_ne"),eu:isLead("s_we"),s:leadsAt(6).length>0,n:leadsAt(5).length>0,p:leadsAt(4).length>0,m:leadsAt(3).length>0,c:leadsAt(2).length>0,c0:w.lv>=2,t:leadsAt(1).length>0||(w.st.win||0)>0,none:true};
  if(w.king==="me"&&(w.st.kdef||0)>=4)return "傳奇企業";return WTITLE.filter(function(x){return o[x[0]];})[0][1];
}

/* ================= 王座 ================= */
function kingEnd(win,f,rep){
  var w=G.war;if(win){if(w.king!=="me"){w.king="me";w.kingD=G.day;w.kingN=G.day+168;f.boss=0;f.r="g";f.lv=8;w.reg.g.f[f.id]=.12;normReg("g");delete w.reg.x.f[f.id];chron("擊敗"+f.n+"，"+G.name+"成為全球第一企業","stage");newsPush("世界第一易主！"+G.name+"登上王座");warStat("king");w.trophy.throne=1;rep.crown=1;G.queue.push({type:"wup",lv:10});mor(12);}
    else{warStat("kdef");newsPush(G.name+"守住世界第一的位置");}}
  else if(w.king==="me"&&(rep.g<2)){w.king=f.id;w.exking=1;w.reg.x.f={};w.reg.x.f[f.id]=.3;f.r="x";f.lv=9;f.boss=1;f.pw=Math.max(f.pw,WLV[9].pw);chron(f.n+"奪下世界第一，"+G.name+"退回前段班","crisis");newsPush("王座易主，"+f.n+"成為新的世界第一");}
}
/* 每半年一次守擂 */
function throneDefend(){
  var w=G.war;if(w.king!=="me"||G.day<(w.kingN||0)||w.cur||w.pend||w.inc)return;w.kingN=G.day+168;
  var kind=pick(["second","ai","union","ocean","ex"]),c=w.foes.filter(function(f){return f.lv>=8&&!allyBy(f.id);}).sort(function(a,b){return b.pw-a.pw;}),f=c[0],ex=G.alumni.filter(function(a){return a.skill>=60;})[0],t={second:"全球第二名",ai:"新崛起的 AI 公司",union:"產業聯盟",ocean:"海外巨頭",ex:"前員工創立的公司"}[kind];if(!f)f=respawn("g");if(kind==="ocean"&&c[1])f=c[1];
  if(kind==="ai")f.p="tech";if(kind==="union")f.p="eco";if(kind==="ex"&&ex&&!f.rv){f.ceo=ex.name.slice(0,1);f.exn=ex.name;}
  f.pw=clamp(Math.max(f.pw,WLV[9].pw-4+Math.min(6,(w.st.kdef||0)*.8)),15,95);f.cd=0;var cst=warCost("x",f,1,{def:1});
  G.queue.push({type:"event",ev:{title:"王座挑戰者："+f.n,text:t+(kind==="ex"&&ex?"（創辦人是以前的同事 "+ex.name+"）":"")+"向世界第一發出挑戰。全球媒體都在看。",war:1,choices:[
    {t:"接受挑戰",sub:"花 "+fmtMoney(cst)+"，評估："+warOdds("prod","x",f,{def:1,bud:1}).word,fn:function(){var e=warStart({reg:"x",foe:f.id,type:"prod",bud:1,def:1,main:"care"});return e||"守擂戰開始，總共六個階段";}},
    {t:"全力守擂",sub:"花 "+fmtMoney(warCost("x",f,2,{def:1}))+"，勝算更高",fn:function(){var e=warStart({reg:"x",foe:f.id,type:"prod",bud:2,def:1,main:"care"});return e||"全公司動起來了";}},
    {t:"主動讓出王座",sub:"保留資金，退回全球前段班",fn:function(){w.king=f.id;w.exking=1;f.r="x";f.lv=9;f.boss=1;w.reg.x.f={};w.reg.x.f[f.id]=.3;fameAdd(-200);chron("主動讓出世界第一的位置","world");memoClear();warRank();return "有人惋惜，也有人佩服";}}]}});
}

/* ================= 賽季、傳奇對手、多公司混戰 ================= */
function cupOpen(){
  var w=W();if(w.cup||G.day<60||!liveProducts().length)return;
  var ks=Object.keys(WCUP).filter(function(k){return WCUP[k].lv<=w.lv&&WCUP[k].lv>=w.lv-4;}),id=pick(ks);if(id===w.cupL&&ks.length>1)id=ks.filter(function(k){return k!==w.cupL;})[0];w.cupL=id;
  var fm=id==="inno"?"ind":pick(["ko","pt","reg","up"]),lv=Math.min(w.lv,Math.max(1,WCUP[id].lv)),cat=null;if(fm==="ind"){var mine=liveProducts().map(function(p){return p.cat;});cat=pick(mine);}
  var c=w.foes.filter(function(f){return f.lv===lv&&!allyBy(f.id)&&f.r!=="x";}),n=WFMT[fm].n;while(c.length<n)c.push(respawn(regsAt(lv)[0]));shuffle(c);if(fm==="up")c.sort(function(a,b){return b.pw-a.pw;});
  w.cup={id:id,fm:fm,lv:lv,cat:cat,foes:c.slice(0,n).map(function(f){return f.id;}),i:0,w:0,pt:0,left:70,join:0,reg:fm==="reg"?pick(regsAt(lv).filter(function(k){return w.reg[k].in;}).concat([regsAt(lv)[0]])):null,fee:Math.round(WLV[lv].cost*.15/100)*100};
  newsPush("「"+WCUP[id].name+"」開始報名，這次是"+WFMT[fm].name);HOOK.log("「"+WCUP[id].name+"」開始報名，到商戰分頁看看","");
}
function cupJoin(){var c=W().cup;if(!c||c.join)return "";if(G.money<c.fee)return "資金不足，需要 "+fmtMoney(c.fee);addMoney(-c.fee,"war");c.join=1;c.left=Math.max(c.left,28*WFMT[c.fm].n);return "";}
function cupBlock(){var w=W(),c=w.cup;if(!c||!c.join)return "還沒報名";if(w.cur)return "正在打一場商戰";if(w.pend)return "先選完獎勵";if(G.day<(c.next||0))return "下一場在 "+(c.next-G.day)+" 天後";if(G.money<0)return "資金不足";return "";}
function cupFight(o){
  var w=W(),c=w.cup,e=cupBlock();if(e)return e;var f=foeById(c.foes[c.i]);if(!f){f=respawn(regsAt(c.lv)[0]);c.foes[c.i]=f.id;}
  var q=Object.assign({bud:1,main:"soc",type:"prod"},o||{},{reg:c.reg||f.r,foe:f.id,cup:1});if(c.fm==="ind"){q.type="prod";var p=liveProducts().filter(function(x){return x.cat===c.cat;}).sort(function(a,b){return prodPw(b)-prodPw(a);})[0];if(!p)return "要有上市的「"+CATS[c.cat].name+"」產品";q.pid=p.id;}
  return warStart(q);
}
function cupNote(win,g,f){
  var w=G.war,c=w.cup;if(!c||!c.join)return;c.i++;c.next=G.day+4;if(win){c.w++;c.pt+=3;}else if(g===2)c.pt++;
  var F=WFMT[c.fm],n=c.foes.length;if(c.fm==="ko"&&!win)return cupEnd(false);if(c.i>=n)cupEnd(c.fm==="pt"?c.pt>=7:c.w>=n);
}
function cupEnd(win){
  var w=G.war,c=w.cup;w.cup=null;if(!c||!c.join)return;var L=WLV[c.lv],m=c.fm==="up"?2:1;
  if(win){var v=Math.round(L.cost*.9*m/100)*100;addMoney(v,"wargain");fameAdd(L.fame*1.1*m);G.brand=clamp(G.brand+3,0,100);mor(6);warStat("cup");w.trophy.cup=1;if(c.reg&&w.reg[c.reg].in){w.reg[c.reg].me=clamp(w.reg[c.reg].me+.06,0,.8);normReg(c.reg);regLeadCheck(c.reg);}chron("拿下「"+WCUP[c.id].name+"」冠軍","deal");newsPush(G.name+"奪得「"+WCUP[c.id].name+"」冠軍");HOOK.log("「"+WCUP[c.id].name+"」冠軍！獎金 "+fmtMoney(v),"good");HOOK.sfx("fanfare");}
  else{fameAdd(L.fame*.1*c.w);HOOK.log("「"+WCUP[c.id].name+"」結束，拿到 "+c.w+" 勝",c.w?"":"bad");}
}
function legOpen(){
  var w=W();if(w.leg||w.lv<4||G.day-(w.legD||0)<336)return;w.legD=G.day;var ks=Object.keys(WLEG).filter(function(k){return k==="sea"||!(w.legW||{})[k];}).filter(function(k){return k!=="ex"||G.alumni.length;}),id=pick(ks);if(!id)return;
  var L=WLEG[id],n=id==="ex"?G.alumni[0].name.slice(-2)+L.name:L.name,f=newFoe(regsAt(Math.min(8,w.lv))[0],{n:n,p:L.p,lv:Math.min(8,w.lv),pw:WLV[Math.min(8,w.lv)].pw+(id==="sea"?5:8),c:"#8a6fb0",leg:id});
  w.leg={id:id,foe:f.id,left:112};newsPush("傳奇對手「"+n+"」現身："+L.d);HOOK.log("傳奇對手「"+n+"」出現了","");
}
function legStart(o){var w=W(),e=warBusy();if(e)return e;if(!w.leg)return "";var f=foeById(w.leg.foe);if(!f){w.leg=null;return "對方離開了";}f.r=regsAt(f.lv).filter(function(k){return w.reg[k].in;})[0]||f.r;return warStart(Object.assign({bud:1,main:"soc",type:"prod"},o||{},{reg:f.r,foe:f.id,leg:w.leg.id}));}
function legWin(id,rep){
  var w=G.war;w.legW=w.legW||{};w.legW[id]=G.year;warStat("leg");if(id==="old"){w.trophy.throne=1;fameAdd(120);}if(id==="ai"){G.research.rp+=60+w.lv*30;G.patents.push({k:"leg"+G.day,name:"零號演算法",q:5,st:"own",lic:false,y:G.year});}
  if(id==="ex"&&!hireCapped()){var s=newStaff("eng",clamp(Math.round(candBase()+24),60,96));s.hired=G.day;s.mor=88;G.staff.push(s);assignSeats();}if(id==="uni"){G.brand=clamp(G.brand+6,0,100);G.bdim.pro=clamp(G.bdim.pro+8,0,100);}if(id==="sea"){w.trophy.sea=1;addMoney(Math.round(WLV[w.lv].cost*.8),"wargain");}
  chron("擊敗傳奇對手「"+(foeById(rep.foe)||{n:rep.fn}).n+"」","deal");rep.legN=WLEG[id].rw;legGone();
}
function legGone(){var w=G.war,L=w.leg;w.leg=null;if(!L)return;Object.keys(w.reg).forEach(function(k){delete w.reg[k].f[L.foe];});w.foes=w.foes.filter(function(f){return f.id!==L.foe;});}
/* 多公司混戰：第三方會趁兩邊相爭時成長 */
function melOpen(){
  var w=W();if(w.cur||w.pend||w.inc||w.lv<2||!liveProducts().length||G.day-(w.melD||0)<140)return;w.melD=G.day;
  var id=pick(Object.keys(WMEL).filter(function(k){return (WMEL[k].lv||1)<=w.lv&&!typeBlock(WMEL[k].type);}));if(!id)return;var M=WMEL[id],ks=WREG_KEYS.filter(function(k){return w.reg[k].in&&regLv(k)<=w.lv&&regLv(k)>=Math.max(1,w.lv-2)&&Object.keys(w.reg[k].f).filter(function(i){var f=foeById(+i);return f&&!allyBy(f.id);}).length>=2;}),k=pick(ks);if(!k)return;
  var c=shuffle(Object.keys(w.reg[k].f).map(function(i){return foeById(+i);}).filter(function(f){return !allyBy(f.id);})),a=c[0],b=c[1],nm=id==="std"?pick(WSTD):"",o={reg:k,foe:a.id,third:b.id,type:M.type,mel:id,main:"soc"},cst=warCost(k,a,1,{});
  G.queue.push({type:"event",ev:{title:M.name+(nm?"："+nm:""),text:M.d+"地點在"+regName(k)+"，"+a.n+"和"+b.n+"都參加了。除了主要對手，也要小心第三方撿便宜。",war:1,choices:[
    {t:"參加（標準預算）",sub:"花 "+fmtMoney(cst)+"。評估："+warOdds(M.type,k,a,{bud:1}).word,fn:function(){w.melN=nm;return warStart(Object.assign({bud:1},o))||"三方混戰開始";}},
    {t:"全力爭取",sub:"花 "+fmtMoney(warCost(k,a,2,{})),fn:function(){w.melN=nm;return warStart(Object.assign({bud:2},o))||"三方混戰開始";}},
    {t:"這次不參加",sub:"沒有損失",fn:function(){var x=chance(.5)?a:b;w.reg[k].f[x.id]+=.03;normReg(k);newsPush(x.n+"拿下"+M.name);return "把力氣留給日常經營";}}]}});
}
function melEnd(b,win,rep,third){
  var w=G.war,k=b.mel,L=WLV[regLv(b.reg)];warStat("mel");if(!win){if(third)newsPush(third.n+"在"+WMEL[k].name+"中漁翁得利");return;}
  if(k==="std"){G.stats.standards=(G.stats.standards||0)+1;w.royal=(w.royal||0)+Math.round(L.rev*.12);w.anti=clamp(w.anti+10,0,100);G.bdim.pro=clamp(G.bdim.pro+6,0,100);chron("成為「"+(w.melN||"產業標準")+"」的制定者","tech");rep.std=w.melN||"產業標準";}
  if(k==="gov"){G.leads+=120;G.rep=clamp(G.rep+2,0,100);}if(k==="show"){G.brand=clamp(G.brand+3,0,100);}if(k==="season"){liveProducts().forEach(function(p){p.hype+=160;});}if(k==="market"){var R=w.reg[b.reg];if(R){R.me=clamp(R.me+.05,0,.8);normReg(b.reg);}}
}

/* ================= 產業版圖 ================= */
function indRank(cat){
  var l=[{n:G.name,c:G.color,me:1,s:marketShare(cat)}].concat(G.rivals.map(function(r){return {n:r.name,c:r.color,f:(G.war.foes.filter(function(f){return f.rv===r.name;})[0]||{}).id,s:Math.pow(r.str[cat]||5,2.6)};}));
  var tot=sum(l.slice(1),function(x){return x.s;})||1,me=l[0].s;l.slice(1).forEach(function(x){x.s=x.s/tot*(1-me)*.8;});return l.sort(function(a,b){return b.s-a.s;});
}
function indStart(o){
  var w=W(),e=warBusy();if(e)return e;var p=liveProducts().filter(function(x){return x.cat===o.cat;}).sort(function(a,b){return prodPw(b)-prodPw(a);})[0];if(!p)return "要有上市的「"+CATS[o.cat].name+"」產品";
  if(w.lv<2)return "到「城市」層級才能打產業戰";return warStart(Object.assign({bud:1,main:"up",type:"prod"},o,{reg:"ind",pid:o.pid||p.id}));
}
var _marketShare=marketShare;
marketShare=function(cat){var v=_marketShare(cat);return G.war&&G.war.ind&&G.war.ind[cat]?clamp(v+G.war.ind[cat]*(1-v),0,.95):v;};

/* ================= 推薦目標：介面與電腦玩家共用 ================= */
function warTargets(){                     // 可挑戰的對手，依推薦度排列
  return memo("wt",function(){
    var w=W(),o=[];WREG_KEYS.forEach(function(k){var R=w.reg[k];if(!R.in||k==="x")return;Object.keys(R.f).forEach(function(i){var f=foeById(+i);if(!f||allyBy(f.id))return;
      var ty=bestType(k,f),od=warOdds(ty[0],k,f,{bud:1,main:ty[1]}),boss=f.boss&&f.r===k,mul=rewardMul(f,od.op.v-od.me.v),need=boss&&!w.boss[regLv(k)]&&regLv(k)===w.lv,ld=!R.lead;
      o.push({reg:k,f:f,type:ty[0],main:ty[1],od:od,boss:boss,mul:mul,bl:foeBlock(k,f),v:od.p*(regLv(k)/w.lv)*(.4+mul*.6)*(need?2:1)*(w.rev[f.id]?1.35:1)*(ld?1.2:.6)*(regLv(k)===w.lv&&!leadsAt(w.lv).length?1.3:1)});});});
    return o.sort(function(a,b){return b.v-a.v;});});
}
function bestType(k,f){
  var P=WPERS[f.p],b=null;WTYPE_KEYS.forEach(function(t){if(typeBlock(t))return;var ms=WMAIN_KEYS.filter(function(m){return !mainBlock(m)&&WTYPE[t].fav.indexOf(WMAIN[m].s)>=0;});if(!ms.length)ms=["soc","up","care"].filter(function(m){return !mainBlock(m);});
    ms.forEach(function(m){var o=warOdds(t,k,f,{bud:1,main:m});if(!b||o.m>b[2])b=[t,m,o.m];});});return b||["brand","soc",0];
}
function riskWord(lv,bud){var c=WLV[clamp(lv,1,9)].cost*WBUD[bud].m,r=c/Math.max(1,G.money);return r>.6?"輸了會傷到根本":r>.3?"輸了會很痛":r>.1?"可以承受":"負擔很小";}

/* ================= 每天、每月 ================= */
function warDay(){
  if(G.demo)return;var w=W();
  w.prep.forEach(function(p){if(!p.rdy){if(--p.left<=0){p.rdy=1;p.exp=56;HOOK.log("戰前準備完成："+WPREP[p.k].name,"good");}}else p.exp--;});w.prep=w.prep.filter(function(p){return !p.rdy||p.exp>0;});
  WREG_KEYS.forEach(function(k){if(w.reg[k].lead)w.reg[k].d++;});
  var b=w.cur;
  if(b){if(G.day>=b.next-1){if(b.auto||G.auto.war&&!b.king){b.next=G.day+b.gap;warAuto();}else{b.wait++;if(b.wait===1||b.wait>1&&!G.queue.some(function(q){return q.type==="war";})&&b.wait%3===0)G.queue.push({type:"war"});if(b.wait>6){HOOK.log("太久沒有決定，主管先代替你下了指令","");b.wait=0;warAuto();}}}}
  if(w.pend&&(G.auto.war||G.day-w.last>40))warRewardAuto();
  if(w.inc){if(G.auto.war)warIncAuto();else if(--w.inc.left<=0&&!G.queue.some(function(q){return q.type==="event";})){var f=foeById(w.inc.foe),k=w.inc.reg;w.inc=null;if(f)loseGround(k,f,.05);}}
  if(w.cup&&!w.cur&&--w.cup.left<=0)cupEnd(false);
  if(w.leg&&!w.cur&&--w.leg.left<=0){newsPush("傳奇對手離開了，留下很多話題");legGone();}
  if(w.come&&w.come.until<G.day-168)w.come=null;
  if(w.come&&w.come.k==="team"&&w.come.until>G.day&&G.dow===1)G.staff.forEach(function(s){if(s.skill<s.pot&&chance(.3))s.skill++;});
  if(G.dow===2&&G.day>70)warIncoming();
  if(w.king==="me")throneDefend();
  G.leads+=fameK()*5+(isLeadLv(1)?.9:0)+(w.streak>=3?1.5:0);
}
function isLeadLv(lv){return !!(G.war&&G.war.reg&&memo("ll"+lv,function(){return leadsAt(lv).length>0;}));}
function warRewardAuto(){var p=G.war.pend;if(!p)return;var o=p.opts,R=G.war.reg[p.reg],x=o.indexOf("land")>=0&&R&&(!R.lead||R.me<.45)?"land":G.money<monthlyWages()*2?"cash":o.indexOf("patent")>=0&&chance(.4)?"patent":o.indexOf("next")>=0?"next":pick(["brand","client"]);if(o.indexOf(x)<0)x=o[0];var r=warReward(x);if(r.indexOf("ok")!==0){r=warReward("brand");if(r.indexOf("ok")!==0)G.war.pend=null;}}
function warMonthPre(){
  if(G.demo)return;var m=warMonthly();if(m[0])addMoney(m[0],"region");if(m[1])addMoney(-m[1],"war");
  var w=W();if(w.royal)addMoney(w.royal,"license");if(isLeadLv(6)&&G.fin.cur.overseas>0)addMoney(Math.round(G.fin.cur.overseas*.05),"overseas");
}
function warMonth(){
  if(G.demo)return;var w=W();
  // 市占慢慢往實力該有的位置移動；防禦不足的地方會被侵蝕
  WREG_KEYS.forEach(function(k){
    var R=w.reg[k];if(!R.in||k==="x")return;var lv=regLv(k),me=mixOf(myComp(null,k),"prod",k),ids=Object.keys(R.f),fo=ids.length?sum(ids,function(i){return foeById(+i).pw;})/ids.length:WLV[lv].pw,t=clamp(.17+(me-fo)*.009+defSum(k)*.012+(R.lead?.05:0),.02,.5),sp=R.me>t?.07*(1-Math.min(.75,defSum(k)*.12)):.06,ov=R.me;
    R.me=clamp(R.me+(t-R.me)*sp,.005,.8);if(R.me<ov&&ids.length){R.f[ids[Math.floor(rnd()*ids.length)]]+=(ov-R.me)*.8;}normReg(k);
  });
  // 對手：成長、互相競爭、倒閉與新公司
  var yr=Math.min(5,(G.year-1)*.35),hard={easy:-2.5,normal:0,hard:2}[G.diff]||0;
  w.foes.slice().forEach(function(f){
    var r=rivalOf(f);if(f.rv&&!r){if(w.cur&&w.cur.foe===f.id)return;foeGone(f,null);return;}
    if(r){f.pw=Math.round((f.pw+(rivalPw(r)-f.pw)*.12)*10)/10;}
    else{var tg=WLV[clamp(f.lv,1,9)].pw+(f.boss?4:0)+yr+hard+((f.id*37)%11-5)*.8;f.pw=clamp(f.pw+(tg-f.pw)*.05+gauss()*.55,15,99);}
    f.cash=clamp(f.cash+(82-f.cash)*.14+gauss()*3,8,100);if(chance(.12))f.wd=irand(0,WWOUND.length-1);if(f.in&&chance(.12))f.in--;if(!r)f.rel=clamp((f.rel||0)*.985,-100,100);
  });
  var ks=WREG_KEYS.filter(function(k){return k!=="x";});
  for(var n=0;n<6;n++){var k=pick(ks),R=w.reg[k],ids=Object.keys(R.f);if(ids.length<2)continue;var a=foeById(+pick(ids)),b=foeById(+pick(ids));if(!a||!b||a===b||w.cur&&(w.cur.foe===a.id||w.cur.foe===b.id))continue;
    var win=chance(clamp(.5+(a.pw-b.pw)*.03,.1,.9))?a:b,los=win===a?b:a,mv=Math.min(.05,R.f[los.id]*.4);R.f[win.id]+=mv;R.f[los.id]-=mv;win.pw=clamp(win.pw+.5,15,99);los.pw=clamp(los.pw-1,15,99);
    if(regLv(k)>=Math.max(1,w.lv-1)&&n<2)newsPush(win.n+"在"+regName(k)+"擊敗"+los.n);
    if(!los.boss&&!los.rv&&!los.leg&&los.pw<WLV[clamp(los.lv,1,9)].pw-9&&!(w.pend&&w.pend.foe===los.id)&&!allyBy(los.id)&&chance(.35)){newsPush(chance(.5)?win.n+"併購了"+los.n:los.n+"撐不下去，宣布解散");foeGone(los,null);}}
  // 世界第一也可能換人
  if(w.king!=="me"&&!(w.cur&&w.cur.king)&&chance(.012)){var c=w.foes.filter(function(f){return f.r==="g"&&!f.rv;}).sort(function(x,y){return y.pw-x.pw;})[0],o=foeById(w.king);if(c&&o&&o.r==="x"){c.r="x";c.lv=9;c.boss=1;c.pw=Math.max(c.pw,WLV[9].pw+yr);o.r="g";o.lv=8;o.boss=0;w.reg.x.f={};w.reg.x.f[c.id]=.3;delete w.reg.g.f[c.id];w.reg.g.f[o.id]=.1;normReg("g");w.king=c.id;newsPush("世界第一換人："+c.n+"取代"+o.n);}}
  // 地位自然下滑、監管、學習衰退
  w.fame=Math.max(0,Math.round(w.fame*.99*10)/10);Object.keys(w.learn).forEach(function(s){w.learn[s]*=.9;if(w.learn[s]<.2)delete w.learn[s];});Object.keys(w.ind).forEach(function(c){w.ind[c]*=.985;});
  var big=allLeads().filter(function(k){return regLv(k)>=5&&w.reg[k].me>=.42;}).length;w.anti=clamp(w.anti*.92+big*2.2,0,100);
  if(w.anti>55&&chance((w.anti-50)*.012)){var L=WLV[w.lv],fine=Math.round(Math.min(Math.max(0,G.money*.05),L.cost*.4)*(1-cov("law")*.5)/100)*100;G.queue.push({type:"event",ev:{title:"反壟斷調查",text:"主管機關認為你們在好幾個市場的影響力太大，要求說明。",war:1,choices:[{t:"開放部分通路",sub:"主導地區市占 −3%，監管注意大幅下降",fn:function(){allLeads().forEach(function(k){if(k!=="x"&&regLv(k)>=4){w.reg[k].me=clamp(w.reg[k].me-.03,.01,.8);normReg(k);}});w.anti=clamp(w.anti-35,0,100);dim("trust",3);memoClear();return "大家覺得你們很負責";}},{t:"繳納罰款",sub:"付 "+fmtMoney(fine),fn:function(){addMoney(-fine,"war");w.anti=clamp(w.anti-20,0,100);var r=regOf("antitrust");r.comp=clamp(r.comp-10,0,100);return "事情告一段落";}}]}});}
  monthAlly();memoClear();WREG_KEYS.forEach(function(k){regLeadCheck(k);});
  if(!w.cur&&!w.pend){warUpCheck();if([1,4,7,10].indexOf(G.month)>=0)cupOpen();else if([2,8].indexOf(G.month)>=0)legOpen();else if([3,6,9,12].indexOf(G.month)>=0&&chance(.6))melOpen();}
  warRank();warCheckAch();
}

/* ================= 跟原本系統接起來 ================= */
var _wStateDefaults=stateDefaults;stateDefaults=function(){var o=_wStateDefaults();o.war=null;o.auto.war=false;return o;};
AUTO.war="主管自動指揮商戰與應戰";
var _wMigrate=migrate;migrate=function(o){o=_wMigrate(o);if(o.war&&(typeof o.war!=="object"||!o.war.reg||!Array.isArray(o.war.foes)))o.war=null;return o;};
var _wNewGame=newGame;newGame=function(opt){_wNewGame(opt);G.war=null;if(!G.demo)warInit();memoClear();return G;};
var _wExtDay=extDay;extDay=function(wk){if(G.war)warFix();warDay();_wExtDay(wk);};
var _wExtMonthPre=extMonthPre;extMonthPre=function(){warMonthPre();_wExtMonthPre();};
var _wExtMonth=extMonth;extMonth=function(i,e){warMonth();_wExtMonth(i,e);};
var _wSiteCost=siteCost;siteCost=function(c){return Math.round(_wSiteCost(c)*(isLeadLv(2)?.9:1)/1000)*1000;};
var _wEntryCost=entryCost;entryCost=function(c,m){return Math.round(_wEntryCost(c,m)*(isLeadLv(5)?.85:1)/1000)*1000;};
var _wSupportCap=supportCap;supportCap=function(){return _wSupportCap()*(isLeadLv(3)?1.06:1);};
var _wCandBase=candBase;candBase=function(){return _wCandBase()+(isLeadLv(4)?3:0)+fameK()*4+(G.war&&G.war.king==="me"?3:0);};
var _wPatentIncome=patentIncome;patentIncome=function(){return _wPatentIncome()*(isLeadLv(7)?1.15:1);};
var _wRevMult=revMult;revMult=function(p){return _wRevMult(p)*(isLeadLv(8)?1.03:1);};
var _wPotMult=potMult;potMult=function(p){return _wPotMult(p)*(G.war&&G.war.king==="me"?1.04:1);};
var _wLoanRate=loanRate;loanRate=function(){return _wLoanRate()*(1-fameK()*.08);};
var _wRaise=raiseTerms;raiseTerms=function(){var o=_wRaise();o.cash=Math.round(o.cash*(1+fameK()*.08)/10000)*10000;return o;};
function decoOk(id){var D=DECO[id],w=G.war;return !D.war||!!w&&(D.war==="win"?(w.st.win||0)>=5:!!w.trophy[D.war]);}
var _wCompanyCard=companyCard;companyCard=function(){var c=_wCompanyCard();if(G.war){c.wt=warTitle();c.wf=Math.round(G.war.fame);c.wr=G.war.rank;c.ww=G.war.st.win||0;c.wl=G.war.lv;var m=myComp(null,null);c.wc=Object.keys(WCOMP).map(function(k){return Math.round(m[k]);});}return c;};
/* 朋友的公司名片可以變成影子對手（照名片當時的實力） */
function shadowAdd(c){
  var w=W();if(!c||!Array.isArray(c.wc)||c.wc.length!==7||c.wc.some(function(x){return typeof x!=="number"||!isFinite(x);}))return "這張名片是舊版本，沒有商戰資料";
  var lv=clamp(Math.floor(c.wl)||1,1,Math.min(8,w.lv)),n=String(c.name||"朋友").slice(0,8)+"（朋友）",k=regsAt(lv).filter(function(x){return w.reg[x].in;})[0]||"t1";if(!w.reg[k].in)return "先進入"+regName(k)+"市場";
  if(w.foes.some(function(f){return f.n===n;}))return "這家公司已經在對手名單裡";
  var f=newFoe(k,{n:n,lv:lv,c:/^#[0-9a-f]{6}$/i.test(c.color)?c.color:"#7c7467",pw:clamp(sum(c.wc,function(x){return clamp(x,0,99);})/7,15,92),shadow:1});w.reg[k].f[f.id]=.08;normReg(k);memoClear();return "";
}
var _wScoreParts=scoreParts;scoreParts=function(){var l=_wScoreParts();l.push(["商戰地位",G.war?clamp(fameK()*70+(G.war.king==="me"?30:G.war.rank&&G.war.rank<=10?18:0),0,100):0]);return l;};
ENDINGS.unshift({id:"throne",name:"商戰王座",d:"打敗世界第一，也守住了王座",t:function(){return !!G.war&&G.war.king==="me"&&(G.war.st.kdef||0)>=1;}});
var _wAdvisors=advisors;advisors=function(){
  var o=_wAdvisors();if(!G.war)return o;var w=G.war;function add(t,why,eff,lv){o.push({who:"策略長",t:t,why:why,eff:eff,tab:"war",lv:lv});}
  if(w.cur&&w.cur.wait)add("商戰等你下指令",(foeById(w.cur.foe)||{n:"對手"}).n+"正在等下一回合","拖太久主管會先代替你決定",3);
  else if(!w.cur&&!warBusy()&&G.day>45&&liveProducts().length){var t=warTargets().filter(function(x){return !x.bl&&x.od.p>.5&&x.mul>.35;})[0];if(t&&G.day-w.last>42&&G.money>warCost(t.reg,t.f,1)*4)add("可以挑戰"+t.f.n,regName(t.reg)+"，評估"+t.od.word,"地位值與市占上升",1);}
  var weak=allLeads().filter(function(k){return k!=="x"&&regLv(k)>=2&&!defSum(k);});if(weak.length>=2)add(weak.length+" 個主導地區沒有防禦","沒有防禦的市場會慢慢被侵蝕","到商戰分頁設定防禦",1);
  if(w.anti>50)add("監管機關開始注意","監管注意 "+Math.round(w.anti),"少用獨家合作與收購，或用法務防守",2);if(comeOk())add("換個方式重新出發","最近的商戰不太順利","到商戰分頁選一條恢復路線",2);
  return o.sort(function(a,b){return b.lv-a.lv;});
};
/* ---------- 成就 ---------- */
var ACH_WAR=[["w_first","第一場勝利","贏得第一場商戰",function(){return G.war.st.win>=1;}],["w_town","小鎮第一","主導一個小鎮",function(){return G.war.lead[1]!=null;}],["w_city","城市第一","主導一座城市",function(){return G.war.lead[2]!=null&&(G.war.st.win||0)>0;}],["w_nat","全國第一","成為台灣市場第一",function(){return isLead("n_tw");}],
  ["w_asia","亞洲第一","成為亞洲市場第一",function(){return isLead("k_as");}],["w_na","北美第一","成為北美洲市場第一",function(){return isLead("k_na");}],["w_eu","歐洲第一","成為歐洲市場第一",function(){return isLead("k_eu");}],["w_top10","全球前十","全球排名進入前 10",function(){return G.war.rank>0&&G.war.rank<=10;}],["w_king","全球第一","登上世界王座",function(){return G.war.king==="me";}],
  ["w_upset","以弱勝強","擊敗實力明顯比你強的對手",function(){return G.war.st.upset>=1;}],["w_rev","復仇成功","擊敗曾經打敗你的對手",function(){return G.war.st.rev>=1;}],["w_s10","十連勝","連續贏得 10 場商戰",function(){return G.war.best>=10;}],["w_def10","銅牆鐵壁","守擂成功 10 次",function(){return G.war.st.def>=10;}],["w_noprice","不靠降價","不使用降價策略，打贏價格戰",function(){return G.war.st.noprice>=1;}],
  ["w_giant","用產品說話","用產品戰打贏巨頭",function(){return G.war.st.giant>=1;}],["w_ally","團結力量大","跟盟友一起擊敗洲際以上的巨頭",function(){return G.war.st.allyGiant>=1;}],["w_nem","宿敵退散","擊敗一位宿敵",function(){return G.war.st.nem>=1;}],["w_buy","化敵為友","收購一家對手公司",function(){return G.war.st.buy>=1;}],["w_kdef","王座不動","王座防禦成功",function(){return G.war.st.kdef>=1;}],
  ["w_small","小而美的奇蹟","員工 60 人以下打進全球前十",function(){return G.war.rank>0&&G.war.rank<=10&&G.staff.length<=60;}],["w_happy","幸福的第一名","平均士氣 80 以上登上全球第一",function(){return G.war.king==="me"&&avgMorale()>=80;}],["w_cup","冠軍獎盃","贏得任一賽季",function(){return G.war.st.cup>=1;}],["w_leg","傳奇終結者","擊敗一位傳奇對手",function(){return G.war.st.leg>=1;}],["w_all","十八般武藝","用 10 種商戰類型都贏過",function(){return wonTypes()>=10;}]];
ACH_WAR.forEach(function(a){ACH.push([a[0],a[1],a[2],0]);});
function warCheckAch(){if(!G.war||G.demo)return;ACH_WAR.forEach(function(a){if(!G.ach[a[0]]){var ok=false;try{ok=a[3]();}catch(e){}if(ok)unlock(a[0]);}});}

/* ---------- 模組：可以新增地區 ---------- */
var _wModCheck=modCheck;modCheck=function(m){
  var e=_wModCheck(m);if(m&&typeof m==="object"&&m.regions!=null){if(!Array.isArray(m.regions)||m.regions.length>6)e.push("regions 最多 6 筆");else m.regions.forEach(function(r,i){var n="地區 "+(i+1);if(!r)return e.push(n+" 是空的");if(!/^[a-z][a-z0-9]{1,11}$/.test(r.id||""))e.push(n+" 的 id 要是 2～12 個小寫英數字");if(typeof r.name!=="string"||!r.name.trim()||r.name.length>8)e.push(n+" 名稱要是 1～8 個字");if([1,2,3].indexOf(r.level)<0)e.push(n+" 的 level 要是 1～3");if(!Object.prototype.hasOwnProperty.call(WREG,r.parent||"")||WREG[r.parent][1]!==r.level+1)e.push(n+" 的 parent 要是上一層的地區代號，例如 "+(r.level===1?"c1":r.level===2?"m1":"p1"));if(typeof r.size!=="number"||!(r.size>=.5&&r.size<=1.6))e.push(n+" 的 size 要在 0.5～1.6 之間");if(!Object.prototype.hasOwnProperty.call(WTRAIT,r.trait||""))e.push(n+" 的 trait 要是 "+Object.keys(WTRAIT).join("、")+" 其中之一");});}
  return e.slice(0,12);
};
var _wLoadMods=loadMods;loadMods=function(list){
  _wLoadMods(list);(MOD_ON||[]).forEach(function(m,mi){(m.regions||[]).forEach(function(r){var k="m"+mi+"_"+r.id,p=WREG[r.parent];WREG[k]=[r.name,r.level,r.parent,r.size,r.trait,"tw",p[6]+(mi+1)*.12,p[7]-.12];WREG_KEYS.push(k);MOD_UNDO.push(function(){delete WREG[k];var i=WREG_KEYS.indexOf(k);if(i>=0)WREG_KEYS.splice(i,1);});});});
};
MOD_TPL.regions=[{id:"cattown",name:"貓咪小鎮",level:1,parent:"c1",size:1,trait:"word"}];
