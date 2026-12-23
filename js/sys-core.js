"use strict";
/* ================= 擴充規則（一）：公司內部 =================
   員工專長、主管與組織、文化、樓層與裝飾、客戶關係、產品細節、專利。
   不碰 DOM，Node 模擬工具也會載入。core.js 只在固定的幾個地方呼叫這裡的函式。 */

/* ---------- 同一小時內重複用到的結果先記著 ---------- */
var MEMO=new Map(),RLV=new Map(),memoT=-1,MGRS={},MGRT=-1;
function memo(k,f){var t=G.day*24+(G.clock/60|0);if(t!==memoT){MEMO.clear();RLV.clear();memoT=t;}var v=MEMO.get(k);if(v===undefined){v=f();MEMO.set(k,v);}return v;}
function memoClear(){MEMO.clear();RLV.clear();MGRT=PANT=OMT=-1;}
function done(k){return !!G.research.done[k];}
function modeOf(){var m=MODES[G.mode]||MODES.normal;if(!G.cust)return m;var o=memo("mode",function(){return Object.assign({},m,G.cust);});return o;}
function newsPush(t){G.news.unshift({d:G.day,t:t});if(G.news.length>30)G.news.pop();}
/* 公司歷史：k 為種類（stage/product/deal/people/world/crisis/tech） */
function chron(t,k){if(G.demo)return;G.chron.push({y:G.year,m:G.month,t:t,k:k||"deal"});if(G.chron.length>260){var i=20;while(i<G.chron.length-1&&/^(stage|product)$/.test(G.chron[i].k))i++;G.chron.splice(i,1);}}   // 滿了先丟里程碑和產品以外的舊紀錄
function liveProducts(){return G.products.filter(function(p){return p.status==="live";});}
function productById(id){for(var i=0;i<G.products.length;i++)if(G.products[i].id===id)return G.products[i];return null;}

/* ================= 狀態預設值與舊存檔轉換 ================= */
var SAVE_VER=2;
function stateDefaults(){
  return {mode:"normal",cust:null,week:null,scen:null,season:null,floors:1,bdim:{like:35,trust:38,pro:30,lux:20,soc:35},cul:{pace:50,auth:50,risk:50,qual:50,voice:50,soc:50},progs:{},
    mgrs:{},dgoal:{},clients:[],ind:{},recv:[],patents:[],stock:null,invs:[],econ:{k:"grow",left:260},era:{i:0,left:0,warn:false},regs:{},gev:null,gevNext:420,
    world:{},sites:[],nextSite:1,sup:{main:"s1",alt:null,log:"sea",stock:"norm",fact:"oem",auto:0,cut:null},subs:[],inno:[],cvc:[],ma:[],chron:[],pos:{},posi:null,posDay:-999,
    auto:{mgr:false,hire:false,train:false,offer:false,update:false,research:false,care:false,loan:false,cap:0,used:0},autoLog:[],chars:{},chains:[],mfat:{},fans:0,priv:1,
    decor:{},theme:"start",wx:"sun",alumni:[],hall:[],heir:null,yearGoals:[],recDay:-99,credit:"B",div:0,mods:[],std:null,exp3:[],innoPts:0,mood:{},shock:0,integ:0,pin:[]};
}
function fillDefaults(o,d){Object.keys(d).forEach(function(k){if(o[k]===undefined||o[k]===null&&d[k]!==null)o[k]=d[k];else if(d[k]&&typeof d[k]==="object"&&!Array.isArray(d[k])&&o[k]&&typeof o[k]==="object"&&!Array.isArray(o[k]))fillDefaults(o[k],d[k]);});return o;}
function fillStaff(s){
  if(!s.sk){
    var ks=Object.keys(SKILLS[s.role]||{}),main=Math.abs(s.id*7+s.age)%Math.max(1,ks.length);s.sk={};
    ks.forEach(function(k,i){s.sk[k]=Math.round(clamp(i===main?s.skill*.75+10:s.skill*.3+((s.id*13+i*7)%17+17)%17,5,95));});
  }
  if(!s.goal)s.goal=pick(Object.keys(GOALS));
  if(s.hobby==null)s.hobby=irand(0,HOBBIES.length-1);
  if(!s.fit)s.fit=[pick(CULT_KEYS),chance(.5)?1:-1];
  if(s.opt==null)s.opt=0;if(s.site===undefined)s.site=null;if(s.remote===undefined)s.remote=false;if(s.camp===undefined)s.camp=null;
  return s;
}
function fillProduct(p){
  if(p.debt==null){p.debt=12;p.bm=p.bm||"std";p.price=p.price||"mid";p.sell=p.sell||"quality";p.dm=p.dm||"own";p.lm=p.lm||"normal";p.devs=[DEV_BASE[p.cat]||"web"];p.ver=1+(p.updates||0)*.1;p.ov=true;p.open=null;p.inv=p.inv||0;}
  return p;
}
/* 舊存檔（v1）補齊新欄位；資料缺損時給安全值 */
function migrate(o){
  var from=o.v||1;
  fillDefaults(o,stateDefaults());
  fillDefaults(o,{hist:[],rev3:[],news:[],log:[],queue:[],offers:[],projects:[],products:[],objectives:[],cands:[],flags:{},evCool:{},ach:{},idle:{tech:0,des:0},idleY:{tech:0,des:0},stats:{contracts:0,products:0,bigC:0,maxUsers:0,cats:{},bestScore:0,lateC:0,revenueBest:0}});
  ["money","loan","rep","brand","equity","buzz","leads","debtMonths"].forEach(function(k){if(typeof o[k]!=="number"||!isFinite(o[k]))o[k]=k==="equity"?1:0;});
  o.stage=clamp(Math.floor(o.stage)||0,0,STAGES.length-1);
  o.staff=o.staff.filter(function(s){return s&&ROLES[s.role];});
  o.staff.concat(o.cands).forEach(function(s){fillStaff(s);});
  o.cands=o.cands.filter(function(s){return ROLES[s.role];});
  o.products=o.products.filter(function(p){return CATS[p.cat];});o.products.forEach(fillProduct);
  Object.keys(o.rooms).forEach(function(k){if(!PLOTS[k]||!ROOMS[o.rooms[k].type])delete o.rooms[k];});
  (o.rivals||(o.rivals=[])).forEach(function(r,i){var b=RIVALS.filter(function(x){return x.name===r.name;})[0]||RIVALS[i%RIVALS.length];CAT_KEYS.forEach(function(c){if(typeof r.str[c]!=="number")r.str[c]=Math.min(9.4,(b.str[c]||5)+.38*(o.year-1));});fillRival(r);});
  if(o.trend&&(!CATS[o.trend.hot]||!CATS[o.trend.cold]))o.trend=null;
  if(from<2){
    if(o.stage>=4&&!o.stock)o.flags.needStock=1;
    o.era.i=Math.min(ERAS.length-1,Math.floor((o.year-1)/3));
    o.chron.push({y:o.year,m:o.month,t:"公司換上新的管理系統，開始記錄自己的歷史",k:"stage"});
  }
  if(!o.era.left)o.era.left=eraDays(o);
  if(!o.loanMax)o.loanMax=STAGES[o.stage].loan;
  o.v=SAVE_VER;return o;
}

/* ================= 樓層 =================
   每一層的格局跟一樓相同，鍵值為 F2T1 這種格式；L2 在二樓以上是一般小房間。 */
var FLOORS=[null,{stage:0,cost:0},{stage:3,cost:900000},{stage:5,cost:3200000},{stage:7,cost:9000000}];
(function(){
  for(var f=2;f<FLOORS.length;f++)PLOT_BASE.forEach(function(b){var q=Object.assign({},PLOTS[b]),k="F"+f+b;q.floor=f;q.stage=FLOORS[f].stage;delete q.fixed;PLOTS[k]=q;PLOT_KEYS.push(k);});
})();
function floorOf(k){return PLOTS[k].floor||1;}
function floorKeys(f){return f<=1?PLOT_BASE:PLOT_KEYS.filter(function(k){return PLOTS[k].floor===f;});}
function plotOpen(k){var P=PLOTS[k];return (P.floor||1)<=(G.floors||1)&&P.stage<=G.stage;}
rentedPlots=function(){return PLOT_KEYS.filter(plotOpen);};
function floorBlock(){var f=G.floors+1,F=FLOORS[f];if(!F)return "整棟都租下來了";if(G.stage<F.stage)return "要先成為"+STAGES[F.stage].name;if(G.money<F.cost)return "資金不足，需要 "+fmtMoney(F.cost);return "";}
function rentFloor(){var e=floorBlock();if(e)return e;G.floors++;addMoney(-FLOORS[G.floors].cost,"build");chron("租下 "+G.floors+" 樓，辦公室變大了","stage");HOOK.log("租下 "+G.floors+" 樓！可以在新樓層蓋房間了","good");HOOK.sfx("build");memoClear();return "";}
function floorRent(){return G.floors>1?Math.round(rentNow()*.35*(G.floors-1)):0;}
roomsOf=function(type){return memo("r:"+type,function(){return PLOT_KEYS.filter(function(k){var r=G.rooms[k];return r&&r.lv>0&&!r.build&&r.type===type;});});};
roomLvSum=function(type){
  var t=G.day*24+(G.clock/60|0);if(t!==memoT){MEMO.clear();RLV.clear();memoT=t;}
  var v=RLV.get(type);if(v===undefined){v=sum(roomsOf(type),function(k){return G.rooms[k].lv;});RLV.set(type,v);}return v;
};

/* ================= 職位、招募 ================= */
function openRoles(){return ROLE_KEYS.filter(function(r){return !ROLES[r].unlock||ROLES[r].unlock();});}
/* 不在總部辦公室上班：外地據點、遠端、園區大樓 */
function away(s){return !!(s.site||s.remote||s.camp);}
function seatedStaff(){return G.staff.filter(function(s){return !s.remote&&!s.site;});}
assignSeats=function(){
  memoClear();
  var free={},used={};
  PLOT_KEYS.forEach(function(k){var r=G.rooms[k];if(r&&r.lv>0&&!r.build&&ROOMS[r.type].office){free[k]=seatCount(k,r.lv);used[k]=0;}});
  var keys=Object.keys(free).sort(function(a,b){return (ROOMS[G.rooms[b].type].bonus||0)-(ROOMS[G.rooms[a].type].bonus||0);});
  G.staff.forEach(function(s){s.seat=null;});
  seatedStaff().sort(function(a,b){return b.skill-a.skill;}).forEach(function(s){
    for(var i=0;i<keys.length;i++){var k=keys[i];if(used[k]<free[k]&&ROOMS[G.rooms[k].type].roles.indexOf(s.role)>=0){s.seat={k:k,i:used[k]++};return;}}
  });
};
var _newStaff=newStaff;
newStaff=function(role,skill,opt){
  var s=_newStaff(role,skill,opt);
  if(has(s,"frugal"))s.wage=Math.round(s.wage*.88/50)*50;
  s.wage=Math.max(400,Math.round(s.wage*ECON[G.econ?G.econ.k:"grow"].wage/50)*50);
  return fillStaff(s);
};
var ROLE_W={eng:3,des:2.4,sal:1.4,mkt:1.2,sup:1.2,exe:.5,fin:.6,law:.6,scm:.6};
/* ch：招募管道。每週日自動更新一次免費的人力銀行名單 */
refreshCands=function(ch){
  ch=ch||"job";
  var hrs=cov("hrs"),n=4+Math.min(6,roomLvSum("hr")*2)+Math.min(4,G.stage)+(done("divers")?2:0)+(G.posi==="care"?3:0)+Math.round(hrs*2),base=candBase()+(ch==="campus"?-12:ch==="hunter"?11:ch==="refer"?2:0),out=[],roles=openRoles();
  if(ch==="hunter")n=Math.max(3,Math.round(n*.45));if(ch==="alumni")n=Math.min(6,G.alumni.length);
  G.sites.forEach(function(t){if(!t.build&&out.length<4)n+=.5;});n=Math.min(18,Math.floor(n));
  for(var i=0;i<n;i++){
    var c;
    if(ch==="alumni"){var a=G.alumni[i];if(!a)break;c=newStaff(a.role,clamp(a.skill+irand(1,6),20,95),{age:clamp(a.age||32,24,58)});c.name=a.name;c.alum=1;}
    else{
      var role=wpick(roles,function(r){return (ROLE_W[r]||.9)*(ch==="social"&&["des","mkt","cre"].indexOf(r)>=0?3:1);}),site=G.sites.length&&chance(.25)?pick(G.sites):null,ct=site?CITIES[site.city]:null;
      c=newStaff(role,clamp(Math.round(base+(ct?ct.talent:0)+gauss()*12+rand(-3,6)),15,94),{age:ch==="campus"?irand(21,24):irand(21,45)});
      if(ch==="campus"){c.pot=clamp(c.pot+irand(4,14),c.skill,97);c.wage=Math.round(c.wage*.82/50)*50;}
      if(ch==="hunter")c.wage=Math.round(c.wage*1.12/50)*50;
      if(ch==="refer"&&chance(.4)&&!has(c,"loyal")&&!has(c,"hopper"))c.traits.push("loyal");
      if(ct){c.from=site.city;c.wage=Math.round(c.wage*(.6+.4*ct.wage)/50)*50;}
    }
    c.id=-(i+1)-G.day*20;out.push(c);
  }
  G.cands=out.sort(function(a,b){return ROLE_KEYS.indexOf(a.role)-ROLE_KEYS.indexOf(b.role)||b.skill-a.skill;});
};
function recruitCost(id){var c=CH_REC.filter(function(x){return x.id===id;})[0];return Math.round(c.cost*(1+G.stage*.5)/100)*100;}
function recruitBy(id){
  if(G.day-G.recDay<5)return "這幾天才剛找過人，先看看名單吧";
  if(id==="alumni"&&!G.alumni.length)return "還沒有離職的老同事";
  var c=recruitCost(id);if(G.money<c)return "資金不足，需要 "+fmtMoney(c);
  addMoney(-c,"hire");G.recDay=G.day;refreshCands(id);return "";
}
function leaveCompany(s,why){
  G.staff=G.staff.filter(function(x){return x!==s;});
  G.alumni.unshift({name:s.name,role:s.role,skill:s.skill,age:s.age,d:G.day,why:why,y:G.year});if(G.alumni.length>24)G.alumni.pop();
  Object.keys(G.mgrs).forEach(function(r){if(G.mgrs[r]===s.id)delete G.mgrs[r];});
  if(G.heir&&G.heir.id===s.id){G.heir=null;HOOK.log("接班人離開了，要重新安排接班計畫","bad");}
  if(s.skill>=85&&!done("know"))G.shock=Math.min(12,G.shock+4);
  assignSeats();
}
/* 支援型職位夠不夠用：0～1 */
var COV_NEED={
  pm:function(n){return 30+n*2.4;},ops:function(n){return 30+n*2;},hrs:function(n){return 30+n*1.5;},data:function(){return 40+liveProducts().length*12;},sec:function(){return 40+liveProducts().length*9+G.stage*8;},
  law:function(){return 40+G.stage*16;},fin:function(){return 40+G.stage*18;},scm:function(){return 40+liveProducts().filter(function(p){return CATS[p.cat].hw;}).length*22;},exe:function(){return 50+G.stage*18+(G.sites.length+G.subs.length)*8;}
};
function cov(role){return memo("c:"+role,function(){var l=G.staff.filter(function(s){return s.role===role&&present(s);});if(!l.length)return 0;return clamp(sum(l,function(s){return s.skill*(s.seat||away(s)?1:.5);})/COV_NEED[role](G.staff.length),0,1);});}
function perfOf(s){return clamp(Math.round((staffRate(s)*600/Math.max(20,s.skill)*70+(s.skill-40)*.35)*(fairWage(s.skill)/Math.max(400,s.wage)*.3+.7)),0,100);}
function praise(id){var s=findStaff(id);if(!s)return "";if(G.day-(s.prz||-99)<MONTH_DAYS)return "這個月已經稱讚過了";s.prz=G.day;s.mor=clamp(s.mor+(has(s,"fragile")?9:5),0,100);return "";}
function giveOption(id){
  var s=findStaff(id);if(!s)return "";if(G.stage<2)return "中型企業才能發股票選擇權";if(s.opt>G.day)return "上一批還沒到期";if(G.equity<.2)return "你的股份太少了";
  G.equity=Math.max(.05,G.equity-.002);s.opt=G.day+336;s.mor=clamp(s.mor+12,0,100);G.stats.options=(G.stats.options||0)+1;return "";
}
function setRemote(id,v){var s=findStaff(id);if(!s)return "";if(!done("remote"))return "先研究「遠端協作」";if(s.site)return "這位同事在分公司上班";s.remote=v;assignSeats();return "";}

/* ================= 主管、部門、組織 ================= */
function mgrOf(role){
  var id=G.mgrs[role];if(!id)return null;var t=G.day*24+(G.clock/60|0);if(t!==MGRT){MGRS={};MGRT=t;}
  var c=MGRS[role];if(!c||c.id!==id)c=MGRS[role]={id:id,s:findStaff(id)};return c.s;
}
function mgrSpan(s){return Math.round(6+s.skill/12+(done("lead")?3:0)+(has(s,"leader")?3:0)+sty("span",0));}
function promote(role,id){
  var s=findStaff(id);if(!s||s.role!==role)return "";if(s.skill<45)return "能力要 45 以上才能帶人";
  G.mgrs[role]=id;s.style=s.style||pick(Object.keys(MGR_STYLES));s.wage=Math.round(s.wage*1.12/50)*50;s.mor=clamp(s.mor+(s.goal==="promo"?20:10),0,100);
  chron(s.name+" 升任"+ROLES[role].name+"主管","people");memoClear();return "";
}
function demote(role){var s=mgrOf(role);delete G.mgrs[role];if(s)s.mor=clamp(s.mor-15,0,100);memoClear();}
/* 部門人數與主管帶得動的人數，回傳產出倍率 */
function deptMult(role){
  return memo("d:"+role,function(){
    var n=staffOf(role).length,m=mgrOf(role),r=1;
    if(!m)r-=clamp((n-6)*.008,0,.08);
    else{var sp=mgrSpan(m);r+=.03+(has(m,"leader")?.02:0);if(n>sp)r-=clamp((n-sp)*.008,0,.08);if(m.style==="strict")r+=.04;}
    var g=G.dgoal[role];if(g==="growth")r*=1.06;if(g==="quality")r*=.96;if(g==="innov")r*=.97;if(g==="stable")r*=.98;
    return r;
  });
}
function mgrCover(){return memo("mgrc",function(){var big=ROLE_KEYS.filter(function(r){return staffOf(r).length>=5;});if(!big.length)return 1;return big.filter(function(r){return mgrOf(r);}).length/big.length;});}
function bureau(){return memo("bur",function(){return clamp((G.staff.length-20)*.3+G.sites.length*2+G.subs.length*1.5+(G.progs.okr?4:0)+G.integ-cov("ops")*9-cov("exe")*8-(done("know")?6:0)-cd("auth")*6,0,60);});}
function orgScore(){return memo("org",function(){
  return Math.round(clamp(38+mgrCover()*18+cov("ops")*10+cov("exe")*10+cov("hrs")*4+(done("know")?6:0)+(done("lead")?3:0)+(done("sp_org")?10:0)+(G.progs.okr?4:0)+charPerk("doc",4)-(G.posi==="scale"?5:0)-bureau()*.35-G.shock-(avgMorale()<50?6:0),0,100));});}

/* ================= 文化 ================= */
function cd(k){return clamp((G.cul[k]-50)/50,-1,1);}      // -1～1
function progCost(){return sum(Object.keys(G.progs),function(k){return PROGRAMS[k]?PROGRAMS[k].cost*G.staff.length:0;});}
function toggleProg(k){if(G.progs[k])delete G.progs[k];else{if(Object.keys(G.progs).length>=3)return "同時最多 3 個制度，先停掉一個";G.progs[k]=1;}memoClear();return "";}
function tickCulture(){
  var h=G.policy.hours;function add(k,v){G.cul[k]=clamp(G.cul[k]+v,0,100);}
  CULT_KEYS.forEach(function(k){add(k,(50-G.cul[k])*.03);});
  add("pace",[-1.6,1,4][h]);if(G.policy.perks===0)add("soc",-1.5);if(G.policy.perks===3)add("soc",1);
  Object.keys(G.progs).forEach(function(p){var c=PROGRAMS[p]&&PROGRAMS[p].cul;if(c)Object.keys(c).forEach(function(k){add(k,c[k]*.35);});});
  G.shock=Math.max(0,G.shock-1.5);G.integ=Math.max(0,G.integ-1.2);
}
/* ---------- 給核心用的倍率：產出、成長、士氣、離職 ---------- */
function outMult(s){
  var role=s.role,t=G.day*24+(G.clock/60|0);if(t!==OMT){OMR={};OMT=t;}
  var m=OMR[role];if(m===undefined)m=OMR[role]=roleOut(role);
  if(G.mgrs[role]===s.id)m*=.8;
  if(s.seat)m*=1+chem(s.seat.k);
  return m;
}
var OMR={},OMT=-1;                       // 每種職位的倍率一小時算一次
function roleOut(role){
  var out=ROLES[role].out,r=deptMult(role)*(1-bureau()/420)*(1+cov("ops")*.04)*(1+cd("pace")*.05)*(1+officeScore().eff*.0006);
  if(out==="tech"||out==="des")r*=(1+cov("pm")*.05)*(1-cd("qual")*.03);
  if(out==="tech"&&done("sp_soft"))r*=1.08;
  if(sunCover()>=3)r*=1.03;
  if(G.progs.lean)r*=1.01;
  r*=sty("out",1);if(G.year===1&&(out==="tech"||out==="des"||out==="rp"))r*=sty("rd",1);
  return clamp(r,.6,1.5);
}
/* 同一間房間裡興趣相同的人越多越有默契；一次把所有房間算好，不用每間都掃過全部員工 */
function chem(k){return memo("chem",function(){
  var c={},o={};G.staff.forEach(function(s){if(!s.seat)return;var r=c[s.seat.k]||(c[s.seat.k]={});r[s.hobby]=(r[s.hobby]||0)+1;});
  Object.keys(c).forEach(function(q){var n=0;Object.keys(c[q]).forEach(function(h){n+=c[q][h]-1;});o[q]=clamp(n*.006,0,.04);});return o;
})[k]||0;}
var _roomMult=roomMult;
roomMult=function(s){
  if(s.site){var t=siteById(s.site);if(!t||t.build)return .5;var C=CITIES[t.city],T=SITE_TYPES[t.type];return 1.06+(T.roles.indexOf(s.role)>=0?(t.type==="support"?.15:.12):0)+(C.clus.roles.indexOf(s.role)>=0?.05:0)+.03*(t.lv-1)-(G.sites.length>4&&cov("exe")<.5?.05:0);}
  if(s.remote)return .92+(done("know")?.04:0)+cov("ops")*.05+(G.sites.some(function(t){return t.type==="hub"&&!t.build;})?.06:0)+(ROLES[s.role].out==="sup"||s.role==="exe"?-.06:0);
  return _roomMult(s);
};
var _staffRate=staffRate;
staffRate=function(s){return _staffRate(s)*outMult(s);};
var _staffQuality=staffQuality;
staffQuality=function(s){return _staffQuality(s)+cd("qual")*2.5+(G.dgoal[s.role]==="quality"?2.5:0)+(G.progs.mentor?.5:0);};
function moraleAdd(s){
  var g=memo("mor",function(){return (done("exp")?3:0)+roomLvSum("garden")*2+cov("hrs")*2+cd("soc")*2-cd("pace")*3+Math.min(4,officeScore().com*.1)+(done("sp_org")?3:0)+charPerk("cofound",2)-(G.posi==="cost"?3:0)-(G.posi==="acq"?2:0)-(G.progs.lean?2:0)-Math.min(8,G.integ*.5)+roomLvSum("museum")*1+sty("mor",0)+(G.policy.perks<2?sty("picky",0):0)+(["pantry","lounge","canteen","gym","garden"].some(function(k){return roomLvSum(k)>0;})?0:sty("room",0));});
  var v=g+(CULTURE[s.fit[0]]?cd(s.fit[0])*s.fit[1]*4:0),m=mgrOf(s.role);
  if(m&&m!==s){if(m.style==="inspire")v+=4;if(m.style==="strict")v-=4;}
  var d=G.dgoal[s.role];if(d==="stable")v+=3;if(d==="cost")v-=2;
  if(s.remote)v+=s.goal==="family"?6:2;if(s.goal==="family")v+=roomLvSum("nursery")*2;
  if(s.opt>G.day)v+=4;if(G.season==="s_happy")v*=1.2;
  if(s.site)v+=(CITIES[siteCity(s.site)].life-.6)*8;
  return clamp(v,-20,20);
}
function growMult(s){
  var m=memo("grow",function(){return 1+roomLvSum("library")*.05+cd("auth")*.08+(G.progs.mentor?.15:0)+(G.sites.some(function(t){return t.type==="train"&&!t.build;})?.08:0)+officeScore().cre*.001;}),b=mgrOf(s.role);
  if(b&&b.style==="innov")m*=1.2;if(G.dgoal[s.role]==="innov")m*=1.2;return m;
}
function quitMult(s){return clamp((1-cov("hrs")*.3)*(1-Math.min(.3,roomLvSum("clinic")*.08+roomLvSum("nursery")*.06))*(done("exp")?.85:1)*(G.posi==="care"?.6:1)*(s.opt>G.day?.35:1)*(G.progs.fail?.95:1)*sty("quit",1),.1,1.5);}
function sickMult(){return clamp(1-roomLvSum("gym")*.15-roomLvSum("clinic")*.15,.3,1)*(G.gev&&G.gev.id==="pandemic"&&G.gev.st==="on"&&G.gev.mit==="sick"?1.6:1);}
function restAdd(){return Math.min(14,roomLvSum("gym")*4)+(G.progs.quiet?4:0);}
var _fatMult=fatMult;
fatMult=function(s){var m=mgrOf(s.role);return _fatMult(s)*(1+cd("pace")*.1)*(G.dgoal[s.role]==="growth"?1.12:1)*(m&&m.style==="steady"?.88:1)*(s.remote?.92:1);};
var _trainCost=trainCost;
trainCost=function(s){return Math.round(_trainCost(s)*(1-Math.min(.45,roomLvSum("classroom")*.15))*(1-cov("hrs")*.2)/100)*100;};

/* ================= 辦公室分數、裝飾 ================= */
function officeScore(){return memo("os",function(){
  var o={com:0,eff:0,cre:0,brd:0,grn:0};
  function add(q,n){["com","eff","cre","brd","grn"].forEach(function(k){if(q[k])o[k]+=q[k]*(n||1);});}
  Object.keys(G.decor).forEach(function(k){if(G.rooms[k])G.decor[k].forEach(function(d){if(DECO[d.id])add(DECO[d.id]);});});
  add(THEMES[G.theme]||{});
  var L=roomLvSum;
  o.com+=L("pantry")*2+L("lounge")*3+L("canteen")*2+L("gym")*2+L("garden")*3;o.cre+=L("studio")*2+L("library")*2+L("innolab")*3+L("uxlab")*2;o.eff+=L("dev")+L("opsroom")*2+L("meeting");o.brd+=L("showroom")*3+L("museum")*4+L("press")*3+L("media");o.grn+=L("solar")*4+L("garden")*3+(done("green")?4:0);
  ["com","eff","cre","brd","grn"].forEach(function(k){o[k]=clamp(Math.round(o[k]),0,50);});
  o.total=Math.round((o.com+o.eff+o.cre+o.brd+o.grn)/2.5);return o;
});}
var DECO_MAX=6;
function addDeco(k,id){
  var r=G.rooms[k],D=DECO[id];if(!r||!D)return "";var l=G.decor[k]||(G.decor[k]=[]);if(l.length>=DECO_MAX)return "這個房間最多放 "+DECO_MAX+" 件";
  if(G.money<D.cost)return "資金不足";addMoney(-D.cost,"build");l.push({id:id});memoClear();return "";
}
function removeDeco(k,i){var l=G.decor[k];if(!l||!l[i])return;addMoney(Math.round(DECO[l[i].id].cost*.4),"build");l.splice(i,1);if(!l.length)delete G.decor[k];memoClear();}
function setTheme(id){if(G.theme===id)return "";var T=THEMES[id];if(G.money<T.cost)return "資金不足";addMoney(-T.cost,"build");G.theme=id;memoClear();return "";}
/* 換房間：兩間大小類型相同就能互換位置 */
function swapRooms(a,b){
  var A=G.rooms[a],B=G.rooms[b];if(!A&&!B)return "";if(!plotOpen(a)||!plotOpen(b))return "還沒租下";if(A&&A.type==="boss"||B&&B.type==="boss"||PLOTS[a].fixed||PLOTS[b].fixed)return "老闆辦公室不能搬";
  if((A&&A.build)||(B&&B.build))return "裝修中不能搬";if(A&&ROOMS[A.type].big&&!isBigPlot(b)||B&&ROOMS[B.type].big&&!isBigPlot(a))return "空間太小放不下";
  var c=Math.round(2000*(1+G.stage*.6)/100)*100;if(G.money<c)return "資金不足，搬家要 "+fmtMoney(c);addMoney(-c,"build");
  if(B)G.rooms[a]=B;else delete G.rooms[a];if(A)G.rooms[b]=A;else delete G.rooms[b];var da=G.decor[a],db=G.decor[b];delete G.decor[a];delete G.decor[b];if(da)G.decor[b]=da;if(db)G.decor[a]=db;assignSeats();return "";
}

/* ================= 客戶 ================= */
function indOf(name){for(var k in IND_OF)if(name.slice(-k.length)===k)return IND_OF[k];return "ret";}
function clientBy(name){for(var i=0;i<G.clients.length;i++)if(G.clients[i].name===name)return G.clients[i];return null;}
function addClient(name,size){
  var c=clientBy(name);if(c)return c;
  c={name:name,ind:indOf(name),p:pick(CLIENT_PK),pay:wpick(["early","month","late"],function(k){return k==="month"?2:k==="early"?1:.8;}),trust:28+G.rep*.1,sat:60,done:0,rev:0,year:0,last:G.day,size:size,maint:null};
  G.clients.push(c);
  if(G.clients.length>26){var w=G.clients.filter(function(x){return !x.maint&&x!==c;}).sort(function(a,b){return a.trust-b.trust;})[0];if(w)G.clients.splice(G.clients.indexOf(w),1);}
  return c;
}
/* 核心的 addOffer 產生案子後補上客戶、產業與投標資料 */
function dressOffer(o){
  var tpl=CONTRACT_TYPES.filter(function(t){return t.id===o.tpl;})[0]||{},old=G.clients.filter(function(c){return c.trust>=30&&(o.size>=2?c.size>=1:true)&&(!tpl.ind||c.ind===tpl.ind);});
  if(tpl.ind==="gov")o.client=pick(["北辰","晨光","河濱","向陽","大同"])+pick(["市政府","公共局"]);
  if(old.length&&chance(Math.min(.6,.12+old.length*.035)))o.client=wpick(old,function(c){return c.trust*(c.p==="rel"?1.5:1);}).name;
  var c=clientBy(o.client);
  o.ind=c?c.ind:indOf(o.client);o.p=c?c.p:pick(CLIENT_PK);
  var m=(1+(c?c.trust:20)/700)*ECON[G.econ.k].pay*(1+(G.ind[o.ind]||0)/900)*(1+cov("law")*.03)*(1+G.bdim.pro/1200)*(G.posi==="ent"?1.1:1)*(modeOf().rev||1)*(1+charPerk("client",.03));
  if(o.p==="price")m*=.93;if(o.p==="quality")m*=1.05;if(o.p==="speed"){m*=1.05;o.days=Math.max(5,Math.round(o.days*.85));}
  o.pay=Math.round(o.pay*m/100)*100;if(o.p==="quality")o.minQ+=4;o.minQ+=sty("minq",0);
  o.term="std";
  if(o.size>=2&&G.stage>=2&&chance(o.size>=4?1:.4)){o.bid=irand(2,4);o.rv=pick(G.rivals.length?G.rivals:[{name:"同業"}]).name;}
}
var TERMS={std:{name:"一般合約",desc:"完成後付款"},dep:{name:"先收訂金",desc:"先收 30%，總價 −4%",min:0},mile:{name:"里程碑付款",desc:"做到一半先收 50%，總價 −2%",min:1},maint:{name:"含維護合約",desc:"總價 −10%，之後每月固定收維護費一年",min:1},ip:{name:"保留技術",desc:"總價 −12%，完成後得到研究點數",min:1}};
function setTerm(id,t){var o=G.offers.filter(function(x){return x.id===id;})[0];if(!o||!TERMS[t])return "";if((TERMS[t].min||0)>o.size)return "小案子談不了這種條件";o.term=t;return "";}
var TERM_M={std:1,dep:.96,mile:.98,maint:.9,ip:.88};
/* 投標：price -2～2（每級 6%）、fast 期限縮短、q 品質承諾加碼 */
function bidChance(o,b){
  var c=clientBy(o.client);
  return clamp(.42+(G.rep-45)*.004+(c?(c.trust-30)*.006:0)+(G.ind[o.ind]||0)*.003-b.price*(o.p==="price"?.13:.08)+(b.fast?(o.p==="speed"?.16:.06):0)+b.q*(o.p==="quality"?.12:.05)+roomLvSum("showroom")*.03+cov("law")*.04-(o.bid-3)*.05+(modeOf().rival?-.06:0),.05,.95);
}
function placeBid(id,b){
  var o=G.offers.filter(function(x){return x.id===id;})[0];if(!o)return "案子已經不在了";var e=offerBlock(o,true);if(e)return e;
  if(!chance(bidChance(o,b))){G.offers=G.offers.filter(function(x){return x!==o;});G.stats.bidLost=(G.stats.bidLost||0)+1;HOOK.log("投標失利："+o.client+" 選了 "+o.rv,"bad");return "lost";}
  o.bid=0;o.pay=Math.round(o.pay*(1+b.price*.06)/100)*100;if(b.fast)o.days=Math.max(5,Math.round(o.days*.85));o.minQ+=b.q*5;G.stats.bidWon=(G.stats.bidWon||0)+1;
  HOOK.log("得標！擊敗 "+o.rv+"，拿下「"+o.client+"」的"+o.name,"good");acceptOffer(id);return "";
}
/* 接案當下 */
function contractStart(p,o){
  p.term=o.term||"std";p.ind=o.ind;p.p=o.p;p.pay=Math.round(p.pay*TERM_M[p.term]/100)*100;p.got=0;p.ms=0;
  if(p.term==="dep"){p.got=Math.round(p.pay*.3);addMoney(p.got,"contract");}
}
function cancelContract(p){
  if(p.got){addMoney(-p.got,"contract");HOOK.log("退還「"+p.client+"」已收的 "+fmtMoney(p.got),"bad");}
  var c=clientBy(p.client);if(c){c.trust=clamp(c.trust-25,0,100);c.sat=clamp(c.sat-30,0,100);}
}
/* 完成：回傳這次實際入帳金額（core 已算好品質與逾期後的 pay） */
function contractPaid(p,pay,q,late){
  var c=p.size>=1||G.clients.length<6?addClient(p.client,p.size):clientBy(p.client),good=q>=p.minQ;
  if(p.p==="quality")pay=Math.round(pay*clamp(1+(q-p.minQ)*.006,.9,1.1)/10)*10;
  if(p.p==="speed"&&p.left>=p.days*.25)pay=Math.round(pay*1.06/10)*10;
  var ex=[3,6,12,20,30][p.size];G.ind[p.ind]=clamp((G.ind[p.ind]||0)+ex*(1-(G.ind[p.ind]||0)/130),0,100);
  if(c){
    c.done++;c.last=G.day;c.rev+=pay;c.year+=pay;c.size=Math.max(c.size,p.size);
    c.sat=clamp(c.sat*.5+(good?80+Math.min(20,(q-p.minQ)):40)*.5-late*3,0,100);
    c.trust=clamp(c.trust+((good?5+p.size*2:-8)-(late?6+late:0))*(c.p==="rel"?1.4:1)*(1+roomLvSum("showroom")*.1),0,100);
    if(p.term==="maint"&&good){c.maint={m:Math.round(p.pay*.022/10)*10,left:12};HOOK.log(c.name+" 簽下一年維護合約，每月 "+fmtMoney(c.maint.m),"good");}
    if(c.done===3)chron("「"+c.name+"」成為長期客戶","deal");
  }
  if(p.term==="ip")G.research.rp+=Math.round(projTotal(p)*.02);
  if(p.size>=3)chron("完成「"+p.client+"」的"+p.name+(p.size>=4?"，這是戰略級專案":""),"deal");
  if(p.size>=4)G.stats.mega=(G.stats.mega||0)+1;
  G.bdim.pro=clamp(G.bdim.pro+(good?.3+p.size*.4:-.6),0,100);posAdd("ent",1+p.size);
  var rest=pay-(p.got||0);
  if(c&&c.pay==="late"&&rest>0&&!chance(cov("law")*.8)){G.recv.push({d:G.day+irand(14,28),v:rest,c:c.name});HOOK.log(c.name+" 說尾款要晚點付（應收 "+fmtMoney(rest)+"）","");return 0;}
  return rest;
}
/* 每天：應收帳款、里程碑、戰略專案 */
function tickClients(){
  G.recv=G.recv.filter(function(r){if(r.d>G.day)return true;addMoney(r.v,"contract");HOOK.log("收到「"+r.c+"」的尾款 "+fmtMoney(r.v),"good");return false;});
  G.projects.forEach(function(p){
    if(p.kind!=="contract"||p.phase!=="dev")return;var f=projDone(p)/projTotal(p);
    if(p.term==="mile"&&!p.got&&f>=.5){p.got=Math.round(p.pay*.5);addMoney(p.got,"contract");HOOK.log("「"+p.client+"」里程碑通過，先收 "+fmtMoney(p.got),"good");}
    if(p.size>=4&&p.ms<2&&f>=(p.ms+1)/3){p.ms++;G.queue.push({type:"event",ev:megaEvent(p)});}
  });
}
function megaEvent(p){
  var c=Math.round(p.pay*.04/1000)*1000;
  return {title:"戰略專案里程碑 "+p.ms+"／2",text:"「"+p.client+"」的"+p.name+"來到第 "+p.ms+" 個里程碑，對方派人來驗收，希望看到更完整的成果。",
    choices:[{t:"加派資源",sub:"花 "+fmtMoney(c)+"，品質 +、信任 +",fn:function(){addMoney(-c,"event");p.qs*=1.03;var k=clientBy(p.client);if(k)k.trust=clamp(k.trust+5,0,100);return "驗收順利通過";}},{t:"照原計畫",sub:"有四成機率被要求補件",fn:function(){if(chance(.4)){Object.keys(p.need).forEach(function(t){p.need[t]=Math.round(p.need[t]*1.06);});return "對方要求補件，工作量 +6%";}return "驗收通過";}}]};
}
function monthClients(){
  var m=0;
  G.clients.forEach(function(c){
    c.rev*=.93;c.trust=clamp(c.trust-(G.day-c.last>120?1.5:.3)*(1-Math.min(.5,roomLvSum("showroom")*.12)),0,100);
    if(c.maint){m+=c.maint.m;c.year+=c.maint.m;if(--c.maint.left<=0){if(c.sat>=60&&chance(.6)){c.maint.left=12;HOOK.log(c.name+" 續簽維護合約","good");}else c.maint=null;}}
  });
  if(m)addMoney(m,"contract");
  if(G.month===12)G.clients.forEach(function(c){c.year=0;});
}
function maintMonthly(){return sum(G.clients,function(c){return c.maint?c.maint.m:0;});}
/* 最大客戶占外包收入的比例 */
function topClientShare(){var t=sum(G.clients,function(c){return c.rev;});if(t<=0)return [null,0];var b=G.clients.slice().sort(function(a,b){return b.rev-a.rev;})[0];return [b,b.rev/t];}

/* ================= 產品 ================= */
function wantOf(p,t){var w=WANT[p.cat||p.tpl]||(p.kind==="update"&&productById(p.pid)?WANT[productById(p.pid).cat]:null);return w?w[t]:null;}
/* 專長：做得順手速度與品質都好一點，也會越做越熟 */
function skillFit(s,p,t){var w=wantOf(p,t);if(!w||!s.sk||s.sk[w]==null)return 0;return clamp((s.sk[w]-35)/65,-.4,1);}
function skillUse(s,p,t,give){var w=wantOf(p,t);if(!w||s.sk[w]==null)return;s.sk[w]=Math.min(100,s.sk[w]+give*.0045*(1+roomLvSum("library")*.1));}
var _productCost=productCost;
productCost=function(cat,size){
  var m=1;if(done("gen"))m*=.92;if(done("sp_ai"))m*=.95;if(G.posi==="inno")m*=1.05;m*=sty("dev",1);
  if(CATS[cat].hw)m*=1-Math.min(.2,roomLvSum("proto")*.07);
  var li=liveProducts().filter(function(p){return p.cat===cat;}).length;if(li)m*=.95;     // 有相同技術基礎
  return Math.round(_productCost(cat,size)*m/10)*10;
};
function devmCost(o){var D=DEVM[o.dm||"own"];return Math.round(_productCost(o.cat,o.size)*D.cost*(1+G.stage*.3)/100)*100;}
function scoreAdd(p){
  var C=CATS[p.cat]||{},v=memo("sa:"+p.cat,function(){
    var x=sty("score",0)+cov("pm")*.25+(done("ux")?.15:0)+Math.min(.3,roomLvSum("uxlab")*.08)+(done("sp_prod")?.25:0)+(G.posi==="inno"?.2:0)+cd("qual")*.12+(CATS[p.cat].hw?cov("scm")*.05+(staffOf("hwe").length?.15:0)+(supOf(G.sup.main).q-1)*1.2:0);
    if(["game","video","live","gplat","cgame"].indexOf(p.cat)>=0&&done("immersive"))x+=.2;
    if(["health","car","robot"].indexOf(p.cat)>=0&&done("vision"))x+=.15;
    var k=IND_CAT[p.cat];if(k)x+=(G.ind[k]||0)*.0025;return x;});
  v+=DEVM[p.dm||"own"].q+(p.lm==="beta"?.12:0)+(p.learn?.1:0);
  return clamp(v,-.6,.9);
}
/* 同類產品互搶市場：最好的那款吃滿，其他依名次遞減 */
var CANN=[1,.65,.42,.27,.17,.1];
/* 市場潛力與每人收入的加乘；上下限避免無限疊加 */
function synergy(p){return memo("sy:"+p.id,function(){var live=liveProducts(),n=0;SYN.forEach(function(s){var o=s[0]===p.cat?s[1]:s[1]===p.cat?s[0]:null;if(o&&live.some(function(q){return q!==p&&q.cat===o&&q.users>500;}))n++;});return Math.min(.22,n*.055)*(G.posi==="plat"?1.2:1);});}
function cannibal(p){var n=liveProducts().filter(function(q){return q.id!==p.id&&q.cat===p.cat&&(q.score*(.5+q.fresh/200)>p.score*(.5+p.fresh/200));}).length;return CANN[Math.min(n,CANN.length-1)];}
/* 每款上線產品都要有人顧：超過維運能量時技術債長得更快 */
function careCap(){return Math.round(3+(staffOf("eng").length+staffOf("hwe").length+staffOf("sup").length*.6)/4);}
function potMult(p){
  return memo("pm:"+(p.id||p.name)+(p.bm||"")+(p.price||""),function(){
    fillProduct(p);
    var B=BMODELS[p.bm]||BMODELS.std,P=PRICES[p.price]||PRICES.mid,E=ERAS[G.era.i]||ERAS[0],m=B.u*P.u;
    if(SELLS[p.sell]&&SELLS[p.sell].aud===p.aud)m*=1.05;
    m*=ECON[G.econ.k].pot*(E.hot.indexOf(p.cat)>=0?1.18:E.cold.indexOf(p.cat)>=0?.88:1)*(1+synergy(p))*cannibal(p)*(1+.08*(p.devs.length-1));
    m*=.94+G.bdim.like*.0012+G.bdim.trust*.0008;
    if(["fintech","health","entai","ai","saas","home"].indexOf(p.cat)>=0)m*=.9+G.bdim.trust*.0025;
    if(p.price==="high")m*=.92+G.bdim.lux*.003;
    if(p.open)m*=1+Math.min(.25,(p.open.devs||0)/900);
    m*=1+cov("data")*.06+(done("ml")?.05:0)+(p.aud==="fam"&&done("a11y")?.1:0)+Math.min(.06,G.fans/4e6);
    if(["ai","entai","robot"].indexOf(p.cat)>=0&&done("sp_ai"))m*=1.15;
    if(G.posi==="lux")m*=.9;if(G.posi==="ent"&&!CATS[p.cat].ent)m*=.95;
    if(G.season){var S=SEASONS.filter(function(x){return x.id===G.season;})[0];if(S&&S.hot)m*=S.hot.indexOf(p.cat)>=0?(S.id==="s_game"?1.25:1.2):S.id==="s_ai"?.95:1;}
    m*=gevPot(p.cat)*warPot(p.cat)*(G.homeCut||1);
    return clamp(m,.2,3.2);
  });
}
function revMult(p){
  return memo("rm:"+(p.id||p.name),function(){
    fillProduct(p);
    var B=BMODELS[p.bm]||BMODELS.std,P=PRICES[p.price]||PRICES.mid,m=B.a*P.a;
    if(p.price==="high"&&p.score<6.5)m*=.8;
    m*=(done("pricing")?1.06:1)*(done("behav")?1.08:1)*(p.aiup?1.1:1)*(done("sp_biz")?1.07:1)*(G.posi==="lux"?1.12:1)*[.97,1,1.05][G.priv]*(modeOf().rev||1)*modFactor("revenue");
    if(CATS[p.cat].hw)m*=hwFactor();
    if(p.bundle)m*=1.05;
    return clamp(m,.15,3);
  });
}
var _potential=potential;
potential=function(p){return _potential(p)*potMult(p);};
var _dailyRev=dailyRev;
dailyRev=function(p){return p.status==="live"?_dailyRev(p)*revMult(p)+(p.open?p.open.devs*p.open.com*14*(G.posi==="plat"?1.2:1):0):0;};
function lossMult(p){var B=BMODELS[p.bm]||BMODELS.std;return clamp((1-B.r)*(1+p.debt/70)*(done("reco")?.85:1)*(1-Math.min(.2,roomLvSum("uxlab")*.05)),.4,2.4);}
function phaseOf(p){
  var age=G.day-p.launched;if(p.status!=="live")return "退役";
  if(age>=1008&&p.score>=7.5&&p.peak>=20000)return "經典";
  if(age<28)return "上市";if(p.fresh<40)return "衰退";if(p.users<potential(p)*.75&&p.fresh>55)return "成長";return "成熟";
}
/* 產品的各項指標（都由既有狀態推得，不另外存） */
function metricsOf(p){
  var P=potential(p),sat=clamp(p.score*9+(G.sat||1)*12-p.debt*.25-(p.fresh<40?8:0),5,99),ret=clamp(1-.003*lossMult(p)*30-(1-(G.sat||1))*.3,.2,.99);
  return {sat:Math.round(sat),ret:ret,arpu:p.users?dailyRev(p)*28/p.users:0,pay:clamp((p.bm==="free"?.03:p.bm==="sub"?.12:p.bm==="ent"?.7:.07)*(p.score/6.5),.01,.95),
    cac:P>0?Math.round(campaignCost(0)/Math.max(20,P*.06)*10)/10:0,debt:Math.round(p.debt),share:P>0?clamp(p.users/P,0,1.5):0,crash:Math.round(p.debt*.06*10)/10,life:Math.round(p.rev-(p.inv||0))};
}
/* 上市時補上企劃選項與公司紀錄 */
function productLaunched(L,p){
  ["bm","price","sell","dm","lm","learn"].forEach(function(k){L[k]=p[k]||{bm:"std",price:"mid",sell:"quality",dm:"own",lm:"normal"}[k];});fillProduct(L);   // 舊存檔開發到一半的產品沒有這些欄位
  L.debt=clamp(22-(p.polish||0)*.9-(p.lm==="beta"?8:0)-(done("ci")?4:0)+(G.progs.ship?6:0)-cd("qual")*5,2,50);L.inv=p.inv||0;
  if(p.lm==="quiet")L.users=Math.round(L.users*.5);
  if(p.lm==="global")worldKick(L);
  if(p.lm==="pilot"){G.bdim.trust=clamp(G.bdim.trust+1.5,0,100);L.fresh=100;}
  L.hype*=1+roomLvSum("press")*.15;
  var s=L.score;G.bdim.pro=clamp(G.bdim.pro+(s-6)*.8,0,100);G.bdim.like=clamp(G.bdim.like+(s-5.8)*1.1,0,100);if(L.price==="high"&&s>=7.5)G.bdim.lux=clamp(G.bdim.lux+3,0,100);if(L.sell==="green")G.bdim.soc=clamp(G.bdim.soc+1.5,0,100);if(L.sell==="privacy")G.bdim.trust=clamp(G.bdim.trust+1.5,0,100);if(L.dm==="open")G.bdim.like=clamp(G.bdim.like+2,0,100);
  posAdd(s>=7.5?"inno":"cost",2);if(CATS[L.cat].plat)posAdd("plat",2);if(CATS[L.cat].ent)posAdd("ent",2);if(L.price==="high")posAdd("lux",3);if(L.price==="low")posAdd("cost",3);
  chron("推出「"+L.name+"」（"+CATS[L.cat].name+"），評分 "+s.toFixed(1),"product");
  if(s<4.5){chron("「"+L.name+"」評價不理想，團隊開了檢討會","product");if(!G.progs.fail)G.staff.forEach(function(x){if(!has(x,"calm"))x.mor=clamp(x.mor-3,0,100);});}
}
/* 每天：技術債、開發者、直播間、事故 */
function tickProducts(){
  var live=liveProducts(),ci=(done("ci")?.7:1)*(1+clamp((live.length-careCap())/6,0,4)),hy=roomLvSum("livestudio")*10;
  live.forEach(function(p){
    fillProduct(p);
    p.debt=clamp(p.debt+(.045+(p.users>200000?.02:0))*ci*(1-cd("qual")*.2)*(1-cov("sec")*.15),0,100);
    if(hy)p.hype+=hy/live.length;
    if(phaseOf(p)==="經典")p.fresh=Math.max(p.fresh,38);
    if(done("battery")&&CATS[p.cat].hw)p.fresh=Math.min(100,p.fresh+CATS[p.cat].decay*.15);
    if((ERAS[G.era.i]||ERAS[0]).cold.indexOf(p.cat)>=0)p.fresh=Math.max(15,p.fresh-.05);
    if(p.open){var tg=p.users/1500*(1.35-p.open.com*2.2)*(p.score/7);p.open.devs+=(tg-p.open.devs)*.012;}
  });
  var bad=live.filter(function(p){return p.debt>45&&p.users>1000;});
  if(bad.length&&chance(.004*bad.length*(1-cov("sec")*.6)*(done("secu")?.65:1)*(G.progs.audit?.7:1))){
    var p=pick(bad),d=done("micro")?.05:.1;p.users=Math.round(p.users*(1-d));G.bdim.trust=clamp(G.bdim.trust-2,0,100);HOOK.log("「"+p.name+"」因為老舊程式當機，流失 "+pct(d)+" 使用者。該做重構了","bad");G.stats.outage=(G.stats.outage||0)+1;
  }
  if(done("behav"))G.bdim.soc=clamp(G.bdim.soc-.01,0,100);
}
function updBlock(L,type){
  var U=UPD[type];if(!U)return "";if(U.res&&!done(U.res))return "先研究「"+RESEARCH[U.res].name+"」";if(U.only&&U.only.indexOf(L.cat)<0)return "這類產品不適用";
  if(type==="port"&&L.devs.length>=3)return "已經支援 3 種裝置";if(type==="aiup"&&L.aiup)return "已經加過了";if(type==="remake"&&G.day-L.launched<504)return "上市滿一年半才值得重製";return "";
}
/* 核心 startUpdate/finishUpdate 用：工作量倍率與完成效果 */
function updatePts(L,type){return Math.max(20,Math.round(_productCost(L.cat,L.size)*UPD[type].k*(1+L.debt/160)*(done("ci")?.8:1)/10)*10);}
function updateDone(L,p,ns){
  var t=p.ut||"big",d=clamp((ns-L.score)*.4+.15,-.2,.6);
  function sc(v){L.score=Math.round(clamp(L.score+v,1,9.9)*10)/10;}
  L.updates++;L.hype+=(p.hype||0)+(t==="patch"||t==="refac"?30:150);
  if(t==="big"){sc(d);L.fresh=Math.min(100,L.fresh+40);L.debt=clamp(L.debt+5*(done("ci")?.7:1),0,100);L.ver=Math.floor(L.ver+1);}
  if(t==="patch"){L.fresh=Math.min(100,L.fresh+8);L.debt=clamp(L.debt-8,0,100);L.ver=Math.round((L.ver+.1)*10)/10;}
  if(t==="refac"){L.debt=clamp(L.debt-55,0,100);sc(.1);}
  if(t==="pack"){L.fresh=Math.min(100,L.fresh+25);L.hype+=250;L.debt=clamp(L.debt+4,0,100);}
  if(t==="port"){var q=Object.keys(DEVICES).filter(function(k){return L.devs.indexOf(k)<0&&["wear","car","robot"].indexOf(k)<0;})[0];if(q)L.devs.push(q);L.debt=clamp(L.debt+6,0,100);L.fresh=Math.min(100,L.fresh+12);}
  if(t==="aiup"){L.aiup=1;L.fresh=Math.min(100,L.fresh+20);sc(.15);}
  if(t==="remake"){L.fresh=100;L.debt=8;L.score=Math.round(clamp(Math.max(L.score,(L.score+ns)/2+.2),1,9.9)*10)/10;L.launched=G.day;L.ver=1;chron("「"+L.name+"」推出重製版，評分 "+L.score.toFixed(1),"product");}
  memoClear();
}
/* 結束一款產品：retire 下架、sell 賣掉、open 開源、learn 檢討 */
function sellPrice(p){return Math.round(dailyRev(p)*110*ECON[G.econ.k].ma/1000)*1000;}
function endProduct(pid,how){
  var p=productById(pid);if(!p||p.status!=="live")return "";
  if(how==="sell"){var v=sellPrice(p);if(v<5000)return "目前沒有買家想要";addMoney(v,"license");chron("把「"+p.name+"」賣給別家公司，"+fmtMoney(v),"product");}
  if(how==="open"){G.bdim.like=clamp(G.bdim.like+4,0,100);G.bdim.pro=clamp(G.bdim.pro+3,0,100);G.research.rp+=20+PSIZE[p.size].pts*.02;chron("「"+p.name+"」開放原始碼","product");G.stats.oss=(G.stats.oss||0)+1;}
  if(how==="learn"){G.research.rp+=15+PSIZE[p.size].pts*.03;G.flags.learn=(G.flags.learn||0)+1;}
  G.projects=G.projects.filter(function(q){return q.pid!==pid;});
  p.status="retired";p.users=0;p.endY=G.year;p.open=null;memoClear();return "";
}
function openPlatform(pid){var p=productById(pid);if(!p)return "";if(!done("devplat"))return "先研究「開發者平台」";if(!CATS[p.cat].plat)return "這類產品不適合做平台";if(p.users<20000)return "使用者要滿 20,000";p.open={devs:5,com:.2};posAdd("plat",6);chron("「"+p.name+"」開放給外部開發者","product");memoClear();return "";}
function setCommission(pid,c){var p=productById(pid);if(p&&p.open){p.open.com=c;if(c>=.3)G.bdim.like=clamp(G.bdim.like-1,0,100);}}
function portfolioTip(){
  var l=liveProducts();if(l.length<2)return "";var top=l.slice().sort(function(a,b){return dailyRev(b)-dailyRev(a);})[0],t=sum(l,dailyRev);
  return t>0&&dailyRev(top)/t>.7?"產品收入有 "+pct(dailyRev(top)/t)+" 靠「"+top.name+"」，太依賴單一產品":"";
}

/* ================= 研究、專利、標準 ================= */
var _labRP=labRP;
labRP=function(){
  var b=_labRP();if(!b)return 0;
  var x=sum(staffOf("eng").filter(present),function(s){return s.skill;})/450;if(x>3)b*=(1+3+(x-3)*.2)/(1+x);       // 工程師再多，實驗室也只有那麼大
  return b*(1+Math.min(.18,roomLvSum("library")*.06)+(G.posi==="inno"?.1:0)+cd("risk")*.05+(done("quantum")?.25:0)+charPerk("prof",.05)+G.sites.filter(function(t){return t.type==="rd"&&!t.build;}).length*.05)*(G.gev&&G.gev.id==="breakthrough"&&G.gev.st==="on"?1.25:1);
};
function specCount(){return RES_KEYS.filter(function(k){return RESEARCH[k].spec&&done(k);}).length;}
var _canResearch=canResearch;
canResearch=function(k){var e=_canResearch(k);if(e)return e;if(RESEARCH[k].spec&&specCount()>=SPEC_MAX)return "整局最多選 "+SPEC_MAX+" 項專精";return "";};
var _serverCap=serverCap;
serverCap=function(){return (_serverCap()+sum(roomsOf("datacenter"),function(k){return DC_CAP[G.rooms[k].lv];}))*(done("micro")?1.3:1)*(1+.2*G.sites.filter(function(t){return t.type==="data"&&!t.build;}).length);};
var _serverLoad=serverLoad;
serverLoad=function(){return _serverLoad()+worldLoad();};
var _supportCap=supportCap;
supportCap=function(){return _supportCap()*(done("agent")?1.3:1)*(sunCover()>=3?1.1:1);};
function patentable(){return RES_KEYS.filter(function(k){return done(k)&&RESEARCH[k].cost>=240&&!RESEARCH[k].spec&&!G.patents.some(function(p){return p.k===k;});});}
function patentCost(k){return Math.round(RESEARCH[k].cost*90*(1-cov("law")*.25)/1000)*1000;}
function filePatent(k){
  if(G.stage<2)return "中型企業才能申請專利";if(!done(k))return "還沒完成這項研究";var c=patentCost(k);if(G.money<c)return "資金不足，需要 "+fmtMoney(c);
  addMoney(-c,"rnd");G.patents.push({k:k,name:RESEARCH[k].name,q:clamp(Math.round(1+RESEARCH[k].cost/500),1,8),st:"pend",left:irand(28,56),lic:false,y:G.year});return "";
}
function patentAct(k,act){
  var p=G.patents.filter(function(x){return x.k===k;})[0];if(!p||p.st!=="own")return "";
  if(act==="lic"){p.lic=!p.lic;return "";}
  if(act==="open"){p.st="open";p.lic=false;G.bdim.pro=clamp(G.bdim.pro+p.q,0,100);G.bdim.soc=clamp(G.bdim.soc+p.q*.8,0,100);G.rep=clamp(G.rep+p.q*.4,0,100);G.stats.openPat=(G.stats.openPat||0)+1;chron("公開「"+p.name+"」專利給所有人使用","tech");}
  return "";
}
function patentIncome(){return sum(G.patents,function(p){return p.st==="own"&&p.lic?p.q*2600*(1+G.stage*.5)*(1+cov("law")*.2):0;});}
function ownPatents(){return G.patents.filter(function(p){return p.st!=="pend";}).length;}
function stdBlock(){if(G.stage<7)return "全球集團才有份量推動標準";if(G.std)return "正在推動中";if(ownPatents()<4)return "至少要 4 項專利";if(G.bdim.trust<50)return "品牌信任度要 50";var c=8000000*(1+(G.stats.standards||0));return G.money<c?"資金不足，需要 "+fmtMoney(c):"";}
function pushStandard(){var e=stdBlock();if(e)return e;var n=G.stats.standards||0;addMoney(-8000000*(1+n),"rnd");G.std={left:112,name:pick(["開放互通協定","資料安全標準","裝置互聯標準","AI 透明度準則","綠色運算標準"])};return "";}
function tickPatents(){
  G.patents.forEach(function(p){if(p.st==="pend"&&--p.left<=0){p.st="own";HOOK.log("「"+p.name+"」專利通過審查","good");if(ownPatents()===1)chron("拿到第一項專利「"+p.name+"」","tech");}});
  if(G.std&&--G.std.left<=0){var ok=chance(clamp(.45+G.bdim.trust*.004+ownPatents()*.02+charPerk("gov",.08),0,.95));if(ok){G.stats.standards=(G.stats.standards||0)+1;G.bdim.pro=clamp(G.bdim.pro+8,0,100);chron("「"+G.std.name+"」成為產業標準","tech");HOOK.log("「"+G.std.name+"」成為產業標準！","good");HOOK.sfx("fanfare");}else HOOK.log("標準提案沒有通過，下次再試","bad");G.std=null;}
}
/* ---------- 公司定位：由行為累積 ---------- */
function posAdd(k,v){G.pos[k]=clamp((G.pos[k]||0)+v,0,100);}
function posRank(){return POS_KEYS.slice().sort(function(a,b){return (G.pos[b]||0)-(G.pos[a]||0);});}
function setPosition(k){if(G.stage<2)return "中型企業才能確立定位";if((G.pos[k]||0)<20)return "公司的作風還不像這個定位（要 20 分）";if(G.posi===k)return "";if(G.day-G.posDay<336)return "定位一年只能換一次";G.posi=k;G.posDay=G.day;chron("公司確立定位：「"+POSI[k].name+"」","stage");memoClear();return "";}
function monthPosition(){
  POS_KEYS.forEach(function(k){G.pos[k]=(G.pos[k]||0)*.975;});
  if(G.policy.perks>=2&&avgMorale()>=72)posAdd("care",2);if(G.policy.hours===0&&avgMorale()>=70)posAdd("care",1);if(countryCount()>=2)posAdd("scale",countryCount()*.6);if(G.progs.lean||G.policy.perks===0)posAdd("cost",1.5);if(G.bdim.lux>=45)posAdd("lux",1.5);
}
