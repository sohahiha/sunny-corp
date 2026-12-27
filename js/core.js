"use strict";
/* ================= 遊戲狀態與規則 =================
   不碰 DOM：透過 HOOK 回報訊息，Node 模擬工具也能跑。 */
var G=null;
var HOOK={log:function(){},toast:function(){},sfx:function(){},ach:function(){}};

/* ---------- 房間與座位 ---------- */
function plotOf(k){return PLOTS[k];}
/* 裝修好、門走得到、大小也夠，才能用（SP 在 sys-space.js） */
function roomReady(k){var r=G.rooms[k],R;return r&&r.lv>0&&!r.build&&(R=SP.reg[k])&&R.open&&(R.t===r.type&&R.tk===r.keep?R.ok:SP.on(k))?r:null;}
function roomsOf(type){return PLOT_KEYS.filter(function(k){var r=roomReady(k);return r&&r.type===type;});}
/* 同一種房間的效果加總，1 是 100%（roomPow 在 sys-furn.js） */
function roomLvSum(type){return sum(roomsOf(type),roomPow);}
/* 座位就是房間裡走得到的辦公桌，數量看玩家放了幾張（seatSlots、seatCount 在 sys-space.js） */
function totalSeats(){return sum(PLOT_KEYS,function(k){var r=roomReady(k);return r&&ROOMS[r.type].office?seatCount(k):0;});}
/* 依專屬部門優先、能力高者優先排座位 */
function assignSeats(){
  var free={};
  PLOT_KEYS.forEach(function(k){var r=roomReady(k);if(r&&ROOMS[r.type].office)free[k]=seatCount(k);});
  var used={};Object.keys(free).forEach(function(k){used[k]=[];});
  var list=G.staff.slice().sort(function(a,b){return b.skill-a.skill;});
  list.forEach(function(s){s.seat=null;});
  function tryPlace(s,specialOnly){
    var keys=Object.keys(free).filter(function(k){var t=ROOMS[G.rooms[k].type];return t.roles.indexOf(s.role)>=0&&(specialOnly?t.roles.length===1:t.roles.length>1)&&used[k].length<free[k];});
    if(!keys.length)return false;
    var k=keys[0];s.seat={k:k,i:used[k].length};used[k].push(s.id);return true;
  }
  list.forEach(function(s){if(!tryPlace(s,true))tryPlace(s,false);});
}
/* 不用固定座位的人（旅宿的員工，規則在 sys-inn4.js）；workOk：這種職位有沒有地方做事 */
function deskFree(s){return false;}
function workOk(r){return true;}
function seatedIn(k){return G.staff.filter(function(s){return s.seat&&s.seat.k===k;});}

/* ---------- 員工 ---------- */
function newStaff(role,skill,opt){
  opt=opt||{};
  var age=opt.age||irand(22,42),pot=clamp(Math.round(skill+(age<27?rand(14,34):age<34?rand(6,22):rand(0,10))),skill,98);
  var s={id:G.nextId++,name:makeName(),role:role,skill:Math.round(skill),pot:pot,age:age,mor:70,fat:10,traits:[],xp:0,
    hired:G.day,sick:0,train:0,seat:null,raise:-99,wage:0,face:irand(0,4),hair:irand(0,5)};
  if(chance(.55)){s.traits.push(pick(TRAIT_KEYS));if(chance(.18)){var t2=pick(TRAIT_KEYS);if(s.traits.indexOf(t2)<0&&!(t2==="loyal"&&s.traits[0]==="hopper")&&!(t2==="hopper"&&s.traits[0]==="loyal"))s.traits.push(t2);}}
  if(s.traits.indexOf("genius")>=0)s.pot=clamp(s.pot+8,s.skill,99);
  s.wage=Math.round(wageOf(s)*rand(.92,1.12)*(DIFFS[G.diff].wage||1)/50)*50;
  return s;
}
function has(s,t){return s.traits.indexOf(t)>=0;}
function findStaff(id){for(var i=0;i<G.staff.length;i++)if(G.staff[i].id===id)return G.staff[i];return null;}
function staffOf(role){return G.staff.filter(function(s){return s.role===role;});}
function present(s){return s.sick<=0&&s.train<=0;}
function avgMorale(){return G.staff.length?sum(G.staff,function(s){return s.mor;})/G.staff.length:70;}
function monthlyWages(){return sum(G.staff,function(s){return s.wage;});}
function candBase(){return 30+Math.min(4,G.stage)*6+Math.max(0,G.stage-4)*1.2+G.rep*.14+G.brand*.05+roomLvSum("hr")*3+(G.research.done.talent?6:0)+(G.year===1?sty("cand",0):0);}
function refreshCands(){
  var n=4+roomLvSum("hr")*2+G.stage,base=candBase(),out=[];
  for(var i=0;i<n;i++){
    var role=wpick(ROLE_KEYS,function(r){return r==="eng"?3:r==="des"?2.4:r==="sal"?1.6:r==="mkt"?1.4:1.2;});
    var sk=clamp(Math.round(base+gauss()*12+rand(-3,6)),15,92),c=newStaff(role,sk,{age:irand(21,45)});
    c.id=-(i+1)-G.day*20;out.push(c);
  }
  G.cands=out.sort(function(a,b){return ROLE_KEYS.indexOf(a.role)-ROLE_KEYS.indexOf(b.role)||b.skill-a.skill;});
}
function hireFee(c){return Math.round(c.wage*.5/50)*50;}
function hire(cid){
  if(hireCapped())return "這個劇本最多 "+G.flags.cap+" 位員工";
  var c=G.cands.filter(function(x){return x.id===cid;})[0];if(!c)return "這位應徵者已經不在了";
  var fee=hireFee(c);if(G.money<fee)return "資金不足，需要 "+fmtMoney(fee);
  addMoney(-fee,"hire");
  c.id=G.nextId++;c.hired=G.day;c.mor=75;if(c.alum)G.alumni=G.alumni.filter(function(a){return a.name!==c.name;});G.staff.push(c);
  G.cands=G.cands.filter(function(x){return x!==c;});
  assignSeats();
  HOOK.log("新同事 "+c.name+"（"+ROLES[c.role].name+"）報到了","good");
  checkAch();
  return "";
}
function fire(id){
  var s=findStaff(id);if(!s)return "";
  var sev=s.wage;addMoney(-sev,"hire");
  leaveCompany(s,"資遣");G.stats.fired=(G.stats.fired||0)+1;G.flags.fireN=(G.flags.fireN||0)+1;
  G.staff.forEach(function(o){if(!has(o,"calm"))o.mor=clamp(o.mor-3,0,100);});
  HOOK.log(s.name+" 離開公司（資遣費 "+fmtMoney(sev)+"）","bad");
  return "";
}
function raiseCost(s){return Math.round(s.wage*.1*sty("raise",1)/50)*50||50;}
function giveRaise(id){
  var s=findStaff(id);if(!s)return "";
  if(G.day-s.raise<MONTH_DAYS)return "這個月已經加過薪了";
  s.wage+=raiseCost(s);s.raise=G.day;s.mor=clamp(s.mor+14,0,100);
  return "";
}
function trainCost(s){return Math.round((1200+s.skill*70)*(1+G.stage*.25)/100)*100;}
function sendTrain(id){
  var s=findStaff(id);if(!s)return "";
  if(s.train>0)return "正在上課中";
  var c=trainCost(s);if(G.money<c)return "資金不足，需要 "+fmtMoney(c);
  addMoney(-c,"train");s.train=3;s.mor=clamp(s.mor+5,0,100);
  return "";
}

/* ---------- 新局 ----------
   startStyle：開局的團隊與資金；startBiz：開局就有的事業線。預設是軟體設計，其他公司種類由 sys-biz.js 接手 */
function startStyle(opt){return START_STYLES[opt.style]||START_STYLES.tech;}
function startBiz(opt){}
function newGame(opt){
  srand(opt.seed||Date.now());
  var st=startStyle(opt),df=DIFFS[opt.diff]||DIFFS.normal;
  G={v:1,started:true,demo:false,over:false,paused:false,speed:1,sound:true,
    name:opt.name||"白日夢想家",color:(BRAND_COLORS.filter(function(b){return b.id===opt.color;})[0]||BRAND_COLORS[0]).c,style:opt.style,diff:opt.diff,
    day:0,dow:0,dom:1,month:1,year:1,clock:DAY_START,
    money:df.money+(st.money||0),loan:0,loanMax:0,equity:1,rep:st.rep||8,brand:st.brand||3,
    stage:0,rooms:{},staff:[],nextId:1,cands:[],policy:{hours:0,perks:1},
    projects:[],offers:[],leads:0,products:[],nextPid:1,
    research:{done:{},cur:null,rp:0},trend:null,rivals:[],
    fin:{cur:{},last:{}},hist:[],objectives:[],objSnap:{},ach:{},log:[],news:[],queue:[],
    stats:{contracts:0,products:0,bigC:0,maxUsers:0,cats:{},everLoan:false,bestScore:0,lateC:0,revenueBest:0},
    debtMonths:0,flags:{},evCool:{},ticketsY:0,supToday:0,supUsed:0,idle:{tech:0,des:0,mkt:0},idleY:{tech:0,des:0},buzz:0,tutorial:0,lastReport:null,
    rev3:[]};
  fillDefaults(G,stateDefaults());          // 擴充系統的欄位（sys-core.js）
  startBiz(opt);
  startOffice();                            // 10×8 的地，中間一間小工作室（sys-space.js）
  st.team.forEach(function(role,i){var s=newStaff(role,st.skill[i],{age:irand(24,31)});s.mor=80;s.wage=Math.round(wageOf(s)*.9/50)*50;G.staff.push(s);});
  G.rivals=RIVALS.map(function(r){var o={name:r.name,color:r.color,val:r.val*rand(.85,1.15),grow:r.grow,str:{}};
    CAT_KEYS.forEach(function(c){o.str[c]=(r.str[c]||5)+df.rival+rand(-.25,.25);});return o;});
  assignSeats();refreshCands();newTrend();makeObjectives();
  // 開局送一個小案子
  addOffer(0,st.first||cfgCo().start.first);
  G.loanMax=STAGES[0].loan;
  HOOK.log("「"+G.name+"」正式成立！"+(cfgCo().start.log||"先接個小案子賺點錢吧"),"good");
  return G;
}

/* ---------- 金錢 ---------- */
var FIN_NAMES={contract:"外包案收入",product:"產品收入",invest:"投資款",wage:"員工薪水",rent:"土地租金",upkeep:"房間維護",land:"買地擴建",floor:"加蓋樓層",big:"重要房間",perks:"員工福利",
  cloud:"雲端主機",hire:"招募與資遣",build:"裝修工程",mkt:"行銷活動",interest:"貸款利息",train:"員工培訓",event:"其他",stage:"公司升級",
  overseas:"海外收入",license:"授權與專利收入",sub:"子公司",site:"據點與海外營運",tax:"稅金",supply:"供應鏈與工廠",rnd:"專利、法務與創新",ma:"併購",div:"股利與股份"};
var INCOME_KEYS=["contract","product","overseas","license"];
function incomeOf(f){return sum(INCOME_KEYS,function(k){return Math.max(0,f[k]||0);});}
var CAPEX_KEYS=["land","floor","big","build"];      // 擴建類的支出：不算進課稅的獲利，另外累計在 G.stats.capex
function capexAdd(v,cat){var c=G.stats.capex;if(!c||typeof c!=="object")c=G.stats.capex={};c[cat]=(c[cat]||0)+v;}
/* 「其他」和「活動收入」這兩種帳，記下錢是從哪件事來的，月結才說得清楚。EVSRC 是現在正在處理的事件名稱 */
var EVSRC="";
function finWhy(v,cat,t){if(!v)return;var W=G.fin.why=G.fin.why||{},k=cat+"|"+(t||EVSRC||(v>0?"零星收入":"零星支出"));if(W[k]===undefined&&Object.keys(W).length>=40)k=cat+"|"+(v>0?"零星收入":"零星支出");W[k]=(W[k]||0)+v;}
function evSrc(t,fn){var o=EVSRC;EVSRC=t;try{return fn();}finally{EVSRC=o;}}
function addMoney(v,cat){if(cat==="event"||cat==="fest")finWhy(v,cat);G.money+=v;G.fin.cur[cat]=(G.fin.cur[cat]||0)+v;if(CAPEX_KEYS.indexOf(cat)>=0)capexAdd(-v,cat);}
function upkeepMonthly(){return upkeepAt(G.stage);}   // 房間保養＋水電清潔（sys-space.js）
function rentNow(){return rentAt(G.stage);}          // 照土地大小算（sys-space.js）
function perksMonthly(){return Math.round(PERKS[G.policy.perks].cost*G.staff.length*(G.posi==="care"?1.15:1)*sty("fix",1));}
function lastIncome(){return incomeOf(G.fin.last);}
function avgRevenue3(){return G.rev3.length?sum(G.rev3)/G.rev3.length:0;}
function valuation(){
  return Math.max(0,G.money-G.loan)+avgRevenue3()*12*2.6+G.brand*25000+G.rep*12000+sum(G.products,function(p){return p.status==="live"?dailyRev(p)*120:0;})+
    sum(G.subs,function(s){return s.val*(s.pub?.65:1);})+sum(G.patents,function(p){return p.st==="own"?p.q*90000:0;})+G.sites.length*250000;
}

/* ---------- 房間建造 ---------- */
function roomCost(type,lv){return Math.round(ROOMS[type].cost*ROOM_LV_COST[lv]*(1+G.stage*.08)/100)*100;}
function canBuildRoom(k,type){
  var P=PLOTS[k],r=G.rooms[k],T=ROOMS[type];
  if(!P||!T)return "這裡不能改建";
  if(T.res&&!done(T.res))return "先研究「"+RESEARCH[T.res].name+"」";
  if(SP.reg[k].hall)return "這裡是走道，先取消走道";
  if(r&&(r.type!=="open"||r.build))return "這裡已經有房間了";       // 開放辦公區可以直接改成專屬部門
  if(type==="open")return "放進辦公桌就會變成開放辦公區";
  if(type==="boss"&&PLOT_KEYS.some(function(q){return G.rooms[q]&&G.rooms[q].type==="boss";}))return "已經有老闆辦公室了";
  if(T.stage>G.stage)return STAGES[T.stage].name+"才能蓋";
  if(roomShut(k)||roomFit(k,type))return roomShut(k)||roomFit(k,type);
  if(!T.office&&SP.reg[k].desks)return "裡面有辦公桌，先搬走";
  if(G.money<roomCost(type,1))return "資金不足";
  return "";
}
function roomFast(){return false;}      // 還在準備開張的公司，房間馬上蓋好（sys-ind.js 改寫）
function buildRoom(k,type){
  var e=canBuildRoom(k,type);if(e)return e;
  addMoney(-roomCost(type,1),bigRoom(type)?"big":"build");if(G.rooms[k])addMoney(demolishRefund(k),"build");
  if(type==="boss"){G.rooms[k]={type:type,lv:1,build:null};memoClear();HOOK.log("有自己的老闆辦公室了","good");return "";}
  G.rooms[k]={type:type,lv:0,build:{to:1,left:ROOM_DAYS[1],total:ROOM_DAYS[1]}};assignSeats();
  HOOK.log(ROOMS[type].name+(roomFast()?"蓋好了":" 開始裝修，"+ROOM_DAYS[1]+" 天後完工"),"");
  return "";
}
function demolishRoom(k){
  if(!G.rooms[k])return;
  delete G.rooms[k];assignSeats();
}
function tickBuild(){
  PLOT_KEYS.forEach(function(k){
    var r=G.rooms[k];if(!r||!r.build)return;
    r.build.left--;
    if(r.build.left<=0){r.lv=r.build.to;r.build=null;HOOK.log(ROOMS[r.type].name+" 完工"+(roomIdle(k)?"。"+roomIdle(k):"，效果 "+powText(roomPow(k))),"good");HOOK.sfx("build");assignSeats();}
  });
}

/* ---------- 產出 ---------- */
function resMult(out){
  var d=G.research.done;
  return out==="tech"?(d.agile?1.1:1):out==="des"?(d.design?1.1:1):out==="mkt"?(d.brand?1.25:1):1;
}
function roomMult(s){
  if(!s.seat)return .35;
  var t=ROOMS[G.rooms[s.seat.k].type],p=roomPow(s.seat.k);return 1+(t.bonus||0)*Math.min(1,p)+(t.roles.length===1?.04*Math.max(0,p-1):0);
}
function staffRate(s){   // 每分鐘點數
  var r=s.skill/600*(.55+.45*s.mor/100)*(1-s.fat/220)*roomMult(s)*resMult(ROLES[s.role].out);
  if(has(s,"fast"))r*=1.15;if(has(s,"perfect"))r*=.9;
  return r;
}
function staffQuality(s){
  var q=s.skill*(1-s.fat/320)*(.9+.1*s.mor/100);
  if(has(s,"perfect"))q*=1.08;if(has(s,"fast"))q*=.94;
  return q;
}
function workMinutes(a,b){
  if(G.dow>=5)return 0;
  var end=HOURS[G.policy.hours].end;
  function ov(x,y){return Math.max(0,Math.min(b,y)-Math.max(a,x));}
  return ov(WORK_START,LUNCH)+ov(LUNCH_END,end);
}
function needLeft(p,t){return (p.need[t]||0)-(p.prog[t]||0);}
/* 這個專案現在做得多快：工地會看天氣與工班，其他都是 1；0 代表停工 */
function projMult(p,t){return 1;}
function feedProjects(t,pts,s){
  for(var i=0;i<G.projects.length&&pts>1e-9;i++){
    var p=G.projects[i];if(p.phase!=="dev"||p.hold)continue;
    var left=needLeft(p,t);if(left<=0)continue;var pm=projMult(p,t);if(pm<=0)continue;
    var fit=s?skillFit(s,p,t):0,sp=(1+fit*.12)*pm,give=Math.min(left,pts*sp);       // 專長對口會快一點
    p.prog[t]=(p.prog[t]||0)+give;pts-=give/sp;if(s)skillUse(s,p,t,give);
    // 每種工作都算品質，行銷和客服也一樣
    if(s){var q=staffQuality(s)+fit*4+(G.ind[p.ind]||0)*.03+(t==="des"&&s.seat&&G.rooms[s.seat.k].type==="studio"?3:0);p.qs+=give*q;p.qn+=give;}
  }
  return pts;
}
function produce(mins){if(mins>0){inPart(produceAll,mins);checkProjects();}}
function produceAll(mins){
  var hype=G.projects.filter(function(p){return (p.kind==="product"||p.kind==="update")&&!p.hold;});
  G.staff.forEach(function(s){
    if(!present(s))return;
    var out=ROLES[s.role].out,pts=staffRate(s)*mins;
    s.fat=clamp(s.fat+mins/60*5*fatMult(s),0,100);
    s.xp+=mins;
    if(ROLES[s.role].support||out==="rp")return;          // 支援型職位看覆蓋率，研究員每天結算
    if(out==="sal"){G.leads+=pts;return;}
    if(out==="mkt"){
      var share=hype.length?pts*.75/hype.length:0;
      hype.forEach(function(p){p.hype=(p.hype||0)+share;});
      var rest=pts-share*hype.length;
      rest=feedProjects("mkt",rest,s);
      G.brandPts=(G.brandPts||0)+rest*(s.role==="cre"?1.15:1);
      return;
    }
    if(out==="sup"){
      var need=Math.max(0,G.ticketsY*1.05-G.supToday),a=Math.min(need,supWork()?pts*.7:pts);   // 有客服案子時留三成人力
      G.supToday+=a;pts-=a;
      pts=feedProjects("sup",pts,s);G.supToday+=pts;return;
    }
    var left=feedProjects(out,pts,s);
    if(left>0){G.idle[out]=(G.idle[out]||0)+left;if(roomLvSum("lab")>0)G.research.rp+=left*.06;}
  });
}
function fatMult(s){
  var m=HOURS[G.policy.hours].fat;
  if(G.clock>1080)m*=has(s,"night")?1:1.6;
  if(has(s,"iron"))m*=.65;
  m*=1-.25*pantryCov();
  return m;
}
var PANC=0,PANT=-1,PANN=-1;            // 每位員工每一步都會用到，當天人數沒變就不重算
var PARTC=-1;                          // 一口氣算全部員工時先固定住，不用每個人都再看一次時間
function dayPart(){return PARTC>=0?PARTC:G.day*2+(G.clock>=DAY_END?1:0);}      // 上班時間、下班結算各算一段
function inPart(f,a){PARTC=dayPart();try{return f(a);}finally{PARTC=-1;}}
function pantryCov(){var n=G.staff.length||1,t=dayPart();if(t!==PANT||n!==PANN){PANC=clamp((roomLvSum("pantry")*12+roomLvSum("canteen")*16)/n,0,1);PANT=t;PANN=n;}return PANC;}
function loungeCov(){var n=G.staff.length||1;return clamp(roomLvSum("lounge")*14/n,0,1);}
function canteenCov(){var n=G.staff.length||1;return clamp(roomLvSum("canteen")*16/n,0,1);}

/* ---------- 專案 ---------- */
function projTotal(p){return sum(Object.keys(p.need),function(t){return p.need[t];});}
function projDone(p){return sum(Object.keys(p.need),function(t){return Math.min(p.need[t],p.prog[t]||0);});}
function projQuality(p){return p.qn>0?p.qs/p.qn:40;}
/* 每天產出與預計完成天數（-1 表示目前做不下去） */
function dailyOut(out){return sum(G.staff.filter(function(s){return ROLES[s.role].out===out&&present(s);}),function(s){return staffRate(s)*(480+Math.max(0,HOURS[G.policy.hours].end-1080));});}
function projETA(p){
  if(p.phase==="polish")return p.polishLeft;
  var worst=0,before={};
  for(var i=0;i<G.projects.length;i++){var q=G.projects[i];if(q===p)break;if(q.phase!=="dev"||q.hold)continue;Object.keys(q.need).forEach(function(t){before[t]=(before[t]||0)+Math.max(0,needLeft(q,t));});}
  var stuck=false;
  Object.keys(p.need).forEach(function(t){var left=needLeft(p,t);if(left<=0)return;var o=dailyOut(t);if(o<=0){stuck=true;return;}worst=Math.max(worst,((before[t]||0)+left/Math.max(.25,projMult(p,t)))/o*7/5);});
  return stuck?-1:Math.ceil(worst);
}
/* 案子或專案（q.need）還需要哪些工作、公司缺哪些職位。只看有沒有這個職位的人，請假不算缺 */
function needOuts(q){return Object.keys(q.need).filter(function(t){return needLeft({need:q.need,prog:q.prog||{}},t)>0;});}
function outRole(t){var k=ROLE_KEYS.filter(function(r){return ROLES[r].out===t&&!ROLES[r].support;})[0],n=k?ROLES[k].name:t;return /(師|人員|人)$/.test(n)?n:n+"人員";}
function needRoles(q){return needOuts(q).map(outRole).join("、");}
function missRoles(q){return needOuts(q).filter(function(t){return !G.staff.some(function(s){return ROLES[s.role].out===t&&!ROLES[s.role].support;});}).map(outRole).join("、");}
/* 期限剩 3 天還做不完：回傳提醒文字，來得及就回傳空字串 */
function dueWarn(p){
  var m=missRoles(p),eta=projETA(p),why=m?"公司沒有"+m:p.hold?"專案還在暫停":eta<0?"能做的人都不在":eta>p.left?"照現在的進度要 "+eta+" 天":"";
  return why?"「"+p.client+"」的"+p.name+"再 "+p.left+" 天到期，"+why+"，會逾期！":"";
}
function checkProjects(){
  G.projects.slice().forEach(function(p){
    if(p.phase==="dev"&&projDone(p)>=projTotal(p)-1e-6){
      if(p.kind==="contract")finishContract(p);
      else if(p.polish>0){p.phase="polish";p.polishLeft=p.polish;HOOK.log("「"+p.name+"」開發完成，進入測試打磨","");}
      else if(p.kind==="product")launchProduct(p);
      else finishUpdate(p);
    }
  });
}
/* 這種案子現在接不接得到：看公司階級和要先完成的研究 */
function tplOpen(t){return (t.stage||0)<=G.stage&&(!t.res||!!G.research.done[t.res]);}
function tplW(t){return 1;}                                 // 這種案子有多常來，事業系統會改（sys-biz.js）
function addOffer(size,tplId){
  var tpls=CONTRACT_TYPES.filter(function(t){return t.sizes.indexOf(size)>=0&&(!tplId||t.id===tplId)&&tplOpen(t);});
  if(!tpls.length)return;
  // 案子類型偏向公司做得來的工作
  var outs={};G.staff.forEach(function(s){var o=ROLES[s.role].out;outs[o]=(outs[o]||0)+s.skill;});
  var tot=sum(Object.keys(outs),function(k){return outs[k];})||1;
  var tpl=wpick(tpls,function(t){return tplW(t)*(.15+sum(Object.keys(t.need),function(k){return t.need[k]*(outs[k]||0)/tot;})*3);}),S=CSIZE[size],pts=Math.round(rand(S.pts[0],S.pts[1])*(1+Math.min(6,G.stage)*.3)/10)*10,need={};
  Object.keys(tpl.need).forEach(function(t){need[t]=Math.round(pts*tpl.need[t]);});
  var repF=.8+G.rep/220+(roomLvSum("sales")?.06:0);
  var o={id:G.nextPid++,tpl:tpl.id,name:tpl.name,size:size,client:clientName(size),need:need,
    pay:Math.round(pts*S.ppp*repF*rand(.9,1.12)/100)*100,days:irand(S.days[0],S.days[1]),expire:irand(6,10),
    minQ:Math.round(30+size*7+Math.min(5,G.stage)*3)};
  dressOffer(o);
  G.offers.push(o);
}
function offerBlock(o,bidding){
  var S=CSIZE[o.size];
  if(S.room>meetingLv())return S.room>1?"會議室效果要 "+S.room*100+"%":"需要會議室";
  if(o.bid&&!bidding)return "要先投標";
  if(G.projects.filter(function(p){return p.kind==="contract";}).length>=4+G.stage)return "同時進行的外包案太多";
  return "";
}
function acceptOffer(id){
  var o=G.offers.filter(function(x){return x.id===id;})[0];if(!o)return "";
  var e=offerBlock(o);if(e)return e;
  G.offers=G.offers.filter(function(x){return x!==o;});
  var p={id:o.id,kind:"contract",name:o.name,client:o.client,size:o.size,tpl:o.tpl,need:o.need,prog:{},qs:0,qn:0,phase:"dev",
    pay:o.pay,days:o.days,left:o.days,minQ:o.minQ,started:G.day};
  contractStart(p,o);
  G.projects.push(p);
  HOOK.log("接下「"+o.client+"」的"+o.name+"（"+fmtMoney(o.pay)+"，"+o.days+" 天內完成）","");
  return "";
}
function declineOffer(id){G.offers=G.offers.filter(function(x){return x.id!==id;});}
function finishContract(p){
  G.projects=G.projects.filter(function(x){return x!==p;});
  var q=projQuality(p),late=Math.max(0,-p.left),qf=clamp(.85+(q-p.minQ)*.012,.75,1.25),lf=Math.max(.4,1-late*.04);
  var pay=Math.round(p.pay*qf*lf/10)*10;
  var got=contractPaid(p,pay,q,late);if(got)addMoney(got,"contract");
  var drep=(CSIZE[p.size].rep*(qf-.8)*1.4*(1-G.rep/110))-(late?CSIZE[p.size].rep*.6:0);
  G.rep=clamp(G.rep+drep,0,100);
  G.stats.contracts++;if(p.size>=3)G.stats.bigC++;if(late)G.stats.lateC++;
  G.qc=(G.qc||0)+1;
  HOOK.log("完成「"+p.client+"」"+p.name+"，收款 "+fmtMoney(pay)+(late?"（逾期 "+late+" 天）":qf>1.08?"（客戶非常滿意）":""),"good");
  HOOK.sfx("good");
  checkAch();
}
/* ---------- 自家產品 ---------- */
/* 產品名稱不能重複：上架中、已結束（下架、賣掉、開源、獨立）、開發中、內部創業中的都算 */
function nameTaken(n){
  n=String(n).trim().toLowerCase();function same(x){return String(x.name).trim().toLowerCase()===n;}
  return G.products.some(same)||G.projects.some(function(p){return p.kind==="product"&&same(p);})||G.inno.some(same);
}
function uniqueName(n){
  if(!nameTaken(n))return n;
  for(var b=n.replace(/ \d+$/,""),i=2;;i++){var e=" "+i,m=b.slice(0,10-e.length)+e;if(!nameTaken(m))return m;}
}
function catUnlocked(c){var C=CATS[c];return (!C.res||G.research.done[C.res])&&(!C.stage||G.stage>=C.stage);}
function productCost(cat,size){return Math.round(PSIZE[size].pts*CATS[cat].pts*(1+G.stage*.1)/10)*10;}
function startProduct(o){
  var C=CATS[o.cat],pts=productCost(o.cat,o.size),need={};
  Object.keys(C.need).forEach(function(t){need[t]=Math.round(pts*C.need[t]);});
  var p={id:G.nextPid++,kind:"product",name:uniqueName((o.name||productName(o.cat)).slice(0,10)),cat:o.cat,aud:o.aud,size:o.size,need:need,prog:{},qs:0,qn:0,
    phase:"dev",polish:(o.polish||0)+(o.lm==="beta"?7:0),hype:0,started:G.day,bm:o.bm||"std",price:o.price||"mid",sell:o.sell||"quality",dm:o.dm||"own",lm:o.lm||"normal"};
  var D=DEVM[p.dm]||DEVM.own,dc=devmCost(o);Object.keys(need).forEach(function(t){need[t]=Math.round(need[t]*D.pts);});if(dc)addMoney(-dc,"rnd");p.inv=dc;
  if(G.flags.learn){p.learn=1;G.flags.learn--;}
  G.projects.push(p);
  HOOK.log("開始開發新產品「"+p.name+"」（"+C.name+"）","");
  return p;
}
function expectation(){return 4.05+.3*Math.min(9,G.year-1)+.08*Math.max(0,G.year-10)+(G.month-1)*(G.year>9?.006:.025)+(DIFFS[G.diff].exp||0)+(modeOf().exp||0)+fameExp()+sty("hope",0);}
/* 做過好作品的公司，大家的期待也會比較高 */
function fameExp(){var l=G.products.slice(-6);return l.length<3?0:clamp((sum(l,function(p){return p.score;})/l.length-7.2)*.4,0,.9);}
function rivalBest(cat){return Math.max.apply(null,G.rivals.map(function(r){return r.str[cat];}));}
function rivalTop(cat){var b=G.rivals[0];G.rivals.forEach(function(r){if(r.str[cat]>b.str[cat])b=r;});return b;}
function reviewScore(p){
  var q=projQuality(p)/10,C=CATS[p.cat];
  var s=5.6+(q-expectation())*1.15+PSIZE[p.size].score+(G.research.done.qa?.4:0)+(C.aud[p.aud]-1)*.8+(p.polish>=10?.45:p.polish>=5?.25:0)+gauss()*.45;
  s+=scoreAdd(p)+(p.price==="high"?-.1:0)+(1+cd("risk")*.3)*gauss()*.1;
  if(G.trend&&G.trend.hot===p.cat)s+=.15;
  return Math.round(clamp(s,1,9.9)*10)/10;
}
function trendMult(cat){return G.trend?(G.trend.hot===cat?1.35:G.trend.cold===cat?.75:1):1;}
function potential(p){
  var C=CATS[p.cat],share=clamp(Math.pow(p.score/Math.max(4,rivalBest(p.cat)),2.6),.12,1.4);
  return C.base*PSIZE[p.size].pot*C.aud[p.aud]*trendMult(p.cat)*share*(.75+G.brand/100*.8)*
    (G.research.done.data?1.15:1)*(G.research.done.global?1.3:1)*Math.pow(1.12,Math.min(9,G.year-1))*Math.pow(1.04,Math.max(0,G.year-10))*(p.fresh/100);
}
function dailyRev(p){return p.status==="live"?p.users*CATS[p.cat].arpu:0;}
function launchProduct(p){
  G.projects=G.projects.filter(function(x){return x!==p;});
  var score=reviewScore(p);
  var L={id:p.id,name:p.name,cat:p.cat,aud:p.aud,size:p.size,score:score,users:0,fresh:100,launched:G.day,rev:0,revM:0,hype:p.hype||0,updates:0,status:"live",peak:0,quality:projQuality(p),bm:p.bm,price:p.price,sell:p.sell,dm:p.dm,lm:p.lm};
  L.users=Math.round(potential(L)*(.06+.5*L.hype/(L.hype+500)));
  L.peak=L.users;
  G.products.push(L);G.ybest=Math.max(G.ybest||0,score);
  G.stats.products++;G.stats.cats[p.cat]=1;G.stats.bestScore=Math.max(G.stats.bestScore,score);
  G.qp=(G.qp||0)+1;G.qpBest=Math.max(G.qpBest||0,score);
  var flop=score<5.4?sty("flop",1):1;G.rep=clamp(G.rep+(score-5.4)*1.3*flop,0,100);
  if(flop>1){G.brand=clamp(G.brand+(score-5.4)*2,0,100);HOOK.log("粉絲對「"+p.name+"」很失望，名聲與知名度下滑","bad");}
  G.buzz=clamp(G.buzz+(score-6)*3,-15,20);
  G.queue.push({type:"launch",pid:L.id,reviews:makeReviews(score,p.cat)});
  HOOK.log("「"+L.name+"」上市！評分 "+score.toFixed(1)+"，首日 "+fmtNum(L.users)+" 位使用者",score>=7?"good":score<5?"bad":"");
  productLaunched(L,p);
  checkAch();
}
function makeReviews(score,cat){
  var src=["科技小報","3C 達人誌","玩家評論網","數位生活週刊"],good=["介面很順手","細節用心","完成度很高","上手超快","讓人一用就愛上"],
    bad=["功能有點陽春","偶爾會當機","設計不夠直覺","跟別家差不多","需要更多打磨"];
  return src.map(function(n){var s=Math.round(clamp(score+gauss()*.9,1,10)*10)/10;return {src:n,score:s,text:s>=7?pick(good):s>=5?pick(good.concat(bad)):pick(bad)};});
}
function startUpdate(pid,type){
  type=UPD[type]?type:"big";
  var L=G.products.filter(function(x){return x.id===pid;})[0];if(!L)return "";
  if(G.projects.some(function(p){return p.kind==="update"&&p.pid===pid;}))return "已經在做更新了";
  fillProduct(L);var ub=updBlock(L,type);if(ub)return ub;
  var pts=updatePts(L,type),C=CATS[L.cat],need={};
  Object.keys(C.need).forEach(function(t){need[t]=Math.round(pts*C.need[t]);});
  G.projects.push({id:G.nextPid++,kind:"update",pid:pid,ut:type,cat:L.cat,name:L.name+" "+UPD[type].name,need:need,prog:{},qs:0,qn:0,phase:"dev",polish:0,hype:0,started:G.day});
  return "";
}
function finishUpdate(p){
  G.projects=G.projects.filter(function(x){return x!==p;});
  var L=G.products.filter(function(x){return x.id===p.pid;})[0];if(!L||L.status!=="live")return;
  var ns=reviewScore({qs:p.qs,qn:p.qn,cat:L.cat,aud:L.aud,size:L.size,polish:0});
  updateDone(L,p,ns);
  HOOK.log("「"+L.name+"」完成"+UPD[p.ut||"big"].name+"，評分 "+L.score.toFixed(1),"good");
}
function retireProduct(pid){var L=G.products.filter(function(x){return x.id===pid;})[0];if(L){L.status="retired";L.users=0;L.endY=G.year;L.open=null;memoClear();}}
var CAMPAIGNS=[{name:"社群廣告",cost:3000,boost:.06,brand:.8},{name:"網紅合作",cost:15000,boost:.14,brand:2.5},{name:"電視廣告",cost:70000,boost:.3,brand:6}];
function campaignCost(i){return Math.round(CAMPAIGNS[i].cost*(1+G.stage*.35)*sty("adcost",1)/100)*100;}
function runCampaign(pid,i){
  var L=G.products.filter(function(x){return x.id===pid;})[0];if(!L||L.status!=="live")return "";
  var cb=campBlock(i);if(cb)return cb;
  var c=campaignCost(i);if(G.money<c)return "資金不足";
  if(L.camp&&G.day-L.camp<7)return "這週已經辦過活動了";
  var m=(roomLvSum("media")?1.4+.1*Math.min(4,roomLvSum("media")):1)*mktFatigue(i)*(1+cov("data")*.1)*sty("camp",1);
  addMoney(-c,"mkt");L.camp=G.day;
  var P=potential(L);L.users=Math.round(L.users+P*CAMPAIGNS[i].boost*m);L.hype+=200*(Math.min(3,Math.round(CAMPAIGNS[i].boost*12))||1);campaignDone(L,i);
  G.brand=clamp(G.brand+CAMPAIGNS[i].brand*m,0,100);
  return "";
}

/* ---------- 研究 ---------- */
function canResearch(k){
  var R=RESEARCH[k];if(G.research.done[k])return "已完成";
  if(!roomsOf("lab").length)return "需要研發實驗室";
  var miss=(R.need||[]).filter(function(n){return !G.research.done[n];});
  if(miss.length)return "先完成「"+miss.map(function(n){return RESEARCH[n].name;}).join("、")+"」";
  return "";
}
function labRP(){
  var lv=sum(roomsOf("lab"),function(k){return powAt(LAB_RP,roomPow(k));});
  if(!lv)return 0;
  var eng=sum(staffOf("eng").filter(present),function(s){return s.skill;});
  return lv*(1+eng/450)*(roomLvSum("dev")?1.15:1)*(G.year===1?sty("rd",1):1);
}
function tickResearch(){
  if(G.dow<5)G.research.rp+=labRP();
  var cur=G.research.cur;
  if(cur&&G.research.rp>=RESEARCH[cur].cost){
    G.research.rp-=RESEARCH[cur].cost;G.research.done[cur]=true;G.research.cur=null;G.qr=(G.qr||0)+1;
    memoClear();if(RESEARCH[cur].cost>=900)chron("研發完成「"+RESEARCH[cur].name+"」","tech");
    HOOK.log("研究完成：「"+RESEARCH[cur].name+"」— "+RESEARCH[cur].desc,"good");HOOK.sfx("good");
    checkAch();
  }
}
function serverCap(){return sum(roomsOf("server"),function(k){return powAt(SERVER_CAP,roomPow(k));})*(G.research.done.cloud?1.5:1);}
function serverLoad(){return sum(G.products,function(p){return p.status==="live"?p.users*CATS[p.cat].load:0;});}
function ticketsOf(p){return p.status!=="live"?0:p.cat==="saas"?p.users*.06:p.users/1700;}
function supportCap(){return (G.supToday+8)*(G.research.done.bot?1.5:1);}

/* ---------- 每天 ---------- */
function endDay(){
  var wk=G.dow<5;
  // 產品
  var tickets=sum(G.products,ticketsOf),cap=supportCap(),sat=tickets>0?clamp(cap/tickets,0,1):1;
  if(wk)G.satW=sat;else sat=Math.max(sat,G.satW==null?1:G.satW);   // 週末有值班，不會整天沒人處理
  G.sat=sat;G.ticketsY=tickets;
  var rev=0;
  G.products.forEach(function(p){
    if(p.status!=="live")return;
    var P=potential(p),hf=p.hype/(p.hype+500);
    if(p.users<P)p.users+=(P-p.users)*(.035+.05*hf);else p.users-=(p.users-P)*.05;
    p.users*=1-(.003*lossMult(p)+.02*(1-sat));
    p.users=Math.max(0,Math.round(p.users));
    p.hype*=.965;
    p.fresh=Math.max(15,p.fresh-CATS[p.cat].decay*rand(.85,1.15));
    p.peak=Math.max(p.peak,p.users);
    var r=dailyRev(p);p.rev+=r;p.revM+=r;rev+=r;
    G.stats.maxUsers=Math.max(G.stats.maxUsers,p.users);
  });
  if(rev>0)addMoney(Math.round(rev),"product");
  if(sat<.7&&tickets>40){G.rep=clamp(G.rep-(.7-sat)*.12,0,100);if(chance(.15))HOOK.log("客服忙不過來，使用者開始抱怨（處理率 "+pct(sat)+"）","bad");}
  var over=Math.max(0,serverLoad()-serverCap());
  if(over>0)addMoney(-Math.round(over*.0045),"cloud");
  G.supToday=0;
  // 研究、施工
  tickResearch();tickBuild();
  // 外包案期限
  G.projects.forEach(function(p){
    if(p.kind!=="contract")return;p.left--;
    if(p.left===3||p.left===sty("warn",3)){var w=dueWarn(p);if(w){HOOK.log(w,"bad");HOOK.toast("⚠ "+w);HOOK.sfx("error");}}      // left 每天減 1，所以同一個時間點只會提醒一次
  });
  G.projects.slice().forEach(function(p){
    if(p.kind==="contract"&&p.left<-12){G.projects=G.projects.filter(function(x){return x!==p;});cancelContract(p);G.rep=clamp(G.rep-CSIZE[p.size].rep*1.5,0,100);G.stats.lateC++;HOOK.log("「"+p.client+"」等不下去，取消了"+p.name+"","bad");HOOK.sfx("error");}
    if(p.phase==="polish"){p.polishLeft--;if(p.polishLeft<=0){if(p.kind==="product")launchProduct(p);else finishUpdate(p);}}
  });
  // 案源
  if(wk)genOffers();
  G.offers.forEach(function(o){o.expire--;});G.offers=G.offers.filter(function(o){return o.expire>0;});
  // 員工
  tickStaff(wk);
  // 品牌與名聲
  if(G.brandPts){G.brand=clamp(G.brand+G.brandPts/(260+G.brand*32)*(roomLvSum("media")?1.3:1),0,100);G.brandPts=0;}
  G.brand=Math.max(0,G.brand-.04);
  var best=Math.max.apply(null,[0].concat(G.products.filter(function(p){return p.status==="live";}).map(function(p){return p.score;})));
  G.rep=clamp(G.rep+(12+Math.min(6,G.stage)*7+G.brand*.22+best*2.4-G.rep)*.004,0,100);
  G.buzz*=.97;
  G.idleY={tech:G.idle.tech||0,des:G.idle.des||0};G.idle={tech:0,des:0};
  // 對手偶爾出新品
  if(chance(.035))rivalRelease();
  extDay(wk);
  // 換日
  G.day++;G.dow=(G.dow+1)%7;G.dom++;G.clock=DAY_START;
  if(G.dow===0)refreshCands();
  if(G.dom>MONTH_DAYS){endMonth();G.dom=1;}
  checkObjectives(false);
}
function meetingLv(){var ks=roomsOf("meeting");return ks.length?Math.max.apply(null,ks.map(function(k){return Math.floor(roomPow(k)+.001);})):0;}
function leadCost(i){return CSIZE[i].lead*(1+Math.min(6,G.stage)*.4);}
function genOffers(){
  G.leads+=7+G.rep/5+G.brand/10;
  var mlv=meetingLv(),maxSize=0;
  CSIZE.forEach(function(S,i){if(S.room<=mlv&&S.stage<=G.stage)maxSize=i;});
  var top=Math.min(CSIZE.length-1,maxSize+1);if(CSIZE[top].stage>G.stage)top=maxSize;
  var guard=0;
  while(G.offers.length<7&&guard++<6){
    var opts=[];for(var i=0;i<=top;i++)if(G.leads>=leadCost(i))opts.push(i);
    if(!opts.length)break;
    var size=wpick(opts,function(i){return i>maxSize?.35:i===maxSize?1.5:i===0?.8:1;});
    G.leads-=leadCost(size);addOffer(size);
  }
  G.leads=Math.min(G.leads,leadCost(top)*3);
}
function tickStaff(wk){
  var perks=PERKS[G.policy.perks],hrs=HOURS[G.policy.hours],social=G.staff.filter(function(s){return has(s,"social");}).length;
  var pc=pantryCov(),lc=loungeCov(),cc=canteenCov(),hrLv=roomLvSum("hr"),ments=G.staff.filter(function(s){return has(s,"mentor");});
  G.staff.slice().forEach(function(s){
    // 疲勞恢復
    var rec=wk?38:58;rec+=lc*10+cc*6+restAdd();
    if(s.sick>0){s.sick--;rec+=15;}
    if(s.train>0&&wk){s.train--;if(s.train===0){var g=irand(2,5)+(roomLvSum("classroom")?1:0);s.skill=Math.min(99,s.skill+g);s.pot=Math.max(s.pot,s.skill);HOOK.log(s.name+" 上完課，能力 +"+g,"good");}}
    s.fat=clamp(s.fat-rec,0,100);
    if(wk&&s.fat>82&&s.sick<=0&&chance((s.fat-80)/250*sickMult())){s.sick=irand(2,4);HOOK.log(s.name+" 累到生病了，請假 "+s.sick+" 天","bad");}
    // 士氣
    var fw=wageOf(s),target=60+perks.mor*20+(wk?hrs.mor*20:hrs.mor*10)+clamp((s.wage/fw-1)*70,-25,14)+pc*5+lc*10+cc*8+Math.min(social,4)*2+G.buzz*.6+moraleAdd(s);
    if(s.fat>70)target-=10;if(!s.seat&&!deskFree(s))target-=15;if(G.money<0)target-=10;
    var sp=has(s,"fragile")?.16:.08;
    s.mor=clamp(s.mor+(target-s.mor)*sp+(has(s,"fragile")?gauss()*3:0),0,100);
    // 成長
    if(wk&&present(s)&&s.skill<s.pot){
      var mentor=ments.some(function(o){return o.role===s.role&&o.skill>s.skill&&G.staff.indexOf(o)>=0;});
      var gr=(s.pot-s.skill)*.0013*(has(s,"genius")?1.6:1)*(1+.12*hrLv)*(mentor?1.2:1)*(s.age<26?1.3:s.age>40?.6:1)*(.7+.6*s.mor/100)*growMult(s);
      s.skillF=(s.skillF||0)+gr;
      if(s.skillF>=1){var n=Math.floor(s.skillF);s.skillF-=n;var old=titleOf(s.skill);s.skill=Math.min(s.pot,s.skill+n);
        if(titleOf(s.skill)!==old)HOOK.log(s.name+" 升為"+titleOf(s.skill)+"！","good");
        if(s.skill>=92)unlock("legend");}
    }
    // 離職
    if(s.mor<35&&!has(s,"loyal")){
      var p=(35-s.mor)/35*.022*(has(s,"hopper")?2:1)*(1-.5*lc)*quitMult(s);
      if(chance(p)){leaveCompany(s,s.goal==="startup"?"自己創業":"離職");HOOK.log(s.name+" 受不了，遞出辭呈離開了","bad");HOOK.sfx("error");}
    }
  });
  if(G.staff.length>=10&&avgMorale()>=85)unlock("happy");
}
function rivalRelease(){
  var r=pick(G.rivals),cat=pick(CAT_KEYS);
  r.str[cat]=Math.min(9.6,r.str[cat]+rand(.2,.55));
  G.news.unshift({d:G.day,t:r.name+" 推出新的"+CATS[cat].name+"，評價不錯"});if(G.news.length>20)G.news.pop();
}
function rollTrend(){var c=shuffle(CAT_KEYS.filter(function(k){return (CATS[k].stage||0)<=G.stage+1;}));return {hot:c[0],cold:c[1]};}
function newTrend(){
  var n=G.trendNext;G.trend=n&&CATS[n.hot]&&CATS[n.cold]?n:rollTrend();
  if(sty("see",0))G.trendNext=rollTrend();         // 數據分析師：先決定下一季，介面會顯示出來
  G.news.unshift({d:G.day,t:"市場風向：「"+CATS[G.trend.hot].name+"」正夯，「"+CATS[G.trend.cold].name+"」退燒"});if(G.news.length>20)G.news.pop();
}

/* ---------- 每月 ---------- */
function endMonth(){
  extMonthPre();
  var wages=monthlyWages(),rent=rentNow(),up=upkeepMonthly(),perks=perksMonthly(),interest=Math.round(G.loan*loanRate());
  addMoney(-wages,"wage");addMoney(-rent,"rent");addMoney(-up,"upkeep");if(perks)addMoney(-perks,"perks");if(interest)addMoney(-interest,"interest");
  var f=G.fin.cur,inc=0,exp=0;
  Object.keys(f).forEach(function(k){if(k==="invest"||!f[k])return;if(f[k]>0)inc+=f[k];else exp-=f[k];});
  var income=incomeOf(f);
  G.hist.push({y:G.year,m:G.month,inc:Math.round(inc),exp:Math.round(exp)});if(G.hist.length>24)G.hist.shift();
  G.rev3.push(income);if(G.rev3.length>3)G.rev3.shift();
  G.stats.revenueBest=Math.max(G.stats.revenueBest,income);
  if(income>=1e5)unlock("month100k");if(income>=1e6)unlock("month1m");
  G.products.forEach(function(p){p.revLast=p.revM;p.revM=0;});
  // 對手
  G.rivals.forEach(function(r){r.val*=1+r.grow/3+gauss()*.012;CAT_KEYS.forEach(function(c){r.str[c]=Math.min(9.6,r.str[c]+.025);});});
  extMonth(inc,exp);
  if(G.rivals.every(function(r){return valuation()>r.val;}))unlock("no1");
  // 負債
  var warn="";
  if(G.money<0){G.debtMonths++;warn=G.debtMonths>=debtMax()?"":"帳上是負的！"+(debtMax()>90?"沙盒模式不會倒閉。":debtMax()-G.debtMonths>1?"再 "+(debtMax()-G.debtMonths)+" 個月":"下個月底前")+(debtMax()>90?"":"還是負數，公司就會倒閉。");}
  else G.debtMonths=0;
  var rep={y:G.year,m:G.month,fin:JSON.parse(JSON.stringify(f)),inc:inc,exp:exp,income:income,money:G.money,staff:G.staff.length,
    users:sum(G.products,function(p){return p.status==="live"?p.users:0;}),val:valuation(),warn:warn};
  rep.why=G.fin.why||{};G.fin.why={};G.fin.last=f;G.fin.cur={};
  G.lastReport=rep;
  if(G.debtMonths>=debtMax()){G.over="bankrupt";G.queue.push({type:"over"});return;}
  // 季、年
  if(G.month%3===0){checkObjectives(true);newTrend();extQuarter();}
  G.month++;
  if(G.month>12){G.month=1;G.year++;endYear();}
  checkScenario(true);
  G.queue.push({type:"month"});
}
function debtMax(){return (modeOf().debt||2)+sty("debt",0);}
function endYear(){
  G.staff.forEach(function(s){s.age++;if(s.age>45)s.pot=Math.max(s.skill-2,s.pot-1);});
  G.rivals.forEach(function(r){CAT_KEYS.forEach(function(c){r.str[c]=Math.min(9.6,r.str[c]+.08);});});
  HOOK.log("新的一年開始了！市場期待更高，對手也更強","");
  extYear();
}

/* ---------- 公司升級 ---------- */
function repNow(){return Math.floor(G.rep);}      // 名聲有小數，畫面和升級門檻一律用這個值
function stageReqs(i){
  var S=STAGES[i];if(!S||!S.req)return [];
  var q=S.req,out=[],rq=modeOf().req||1;
  function need(v){return Math.round(v*rq);}
  function add(t,v,n,f){out.push({t:t,ok:v>=n,v:f?f(v):Math.floor(v)});}
  if(q.staff)out.push({t:"員工 "+need(q.staff)+" 人",ok:G.staff.length>=need(q.staff),v:G.staff.length+" 人"});
  if(q.rep)out.push({t:"名聲 "+need(q.rep),ok:repNow()>=need(q.rep),v:repNow()});
  if(q.products)out.push({t:"推出 "+q.products+" 款產品",ok:G.stats.products>=q.products,v:G.stats.products+" 款"});
  if(q.revenue)out.push({t:"上月收入 "+fmtMoney(q.revenue*rq),ok:lastIncome()>=q.revenue*rq,v:fmtMoney(lastIncome())});
  if(q.valuation)out.push({t:"估值 "+fmtMoney(q.valuation*rq),ok:valuation()>=q.valuation*rq,v:fmtMoney(valuation())});
  if(q.org)add("組織能力 "+q.org,orgScore(),q.org);
  if(q.floors)add("辦公室 "+q.floors+" 層樓",G.floors,q.floors);
  if(q.cities)add("在 "+q.cities+" 個城市有辦公室",1+G.sites.filter(function(t){return !t.build;}).length,q.cities);
  if(q.countries)add("進入 "+q.countries+" 個海外市場",countryCount(),q.countries);
  if(q.overseas)add("海外收入占比 "+q.overseas+"%",overseasShare()*100,q.overseas);
  if(q.subs)add("擁有 "+q.subs+" 家子公司",G.subs.length,q.subs);
  if(q.patents)add("持有 "+q.patents+" 項專利",ownPatents(),q.patents);
  if(q.standards)add("推動 "+q.standards+" 項產業標準",G.stats.standards||0,q.standards);
  if(q.trust)add("品牌信任度 "+q.trust,G.bdim.trust,q.trust);
  if(q.first)add("估值超越所有對手",G.rivals.every(function(r){return valuation()>r.val;})?1:0,1,function(v){return v?"已達成":"還沒";});
  if(q.morale)add("平均士氣 "+q.morale,avgMorale(),q.morale);
  if(q.museum)add("蓋好公司博物館",roomsOf("museum").length,1);
  if(q.heir)add("培養好接班人",(G.heir&&G.heir.left<=0)||G.stats.gen?1:0,1,function(v){return v?"已達成":"還沒";});
  if(q.years)add("公司滿 "+q.years+" 年",G.year-1,Math.round(q.years*rq));
  out.push({t:"費用 "+fmtMoney(S.fee),ok:G.money>=S.fee,v:fmtMoney(G.money)});
  return out;
}
function canStageUp(){var n=G.stage+1;if(!STAGES[n])return "已經是最高階級";var r=stageReqs(n);return r.every(function(x){return x.ok;})?"":"條件還沒達成";}
/* 上市那一刻：拿到錢、讓出股份、開始有股價。完整的 12 週過程在 sys-ipo.js，會換掉這個函式 */
function goPublic(){var v=valuation();addMoney(Math.round(v*.15),"invest");G.equity*=.8;initStock();if(G.equity>=.51)unlock("owner");unlock("ipo");}
function stageUp(){
  var e=canStageUp();if(e)return e;
  var n=G.stage+1,S=STAGES[n];
  addMoney(-S.fee,"stage");G.stage=n;G.stageY=(G.stageY||[]).concat([G.year+"."+G.month]);G.loanMax=S.loan;
  G.rep=clamp(G.rep+3,0,100);G.brand=clamp(G.brand+4,0,100);
  G.staff.forEach(function(s){s.mor=clamp(s.mor+10,0,100);});
  if(n===4)goPublic();
  else unlock("stage"+n);
  G.queue.push({type:"stage",n:n});chron("升級為「"+S.name+"」","stage");memoClear();
  HOOK.log("公司升級為「"+S.name+"」！","good");HOOK.sfx("fanfare");
  refreshCands();
  return "";
}

/* ---------- 季度任務 ---------- */
/* 每一行都用得到的任務；行業自己的寫在設定檔的 milestones.quarter */
var QUEST={
  staff:{make:function(st){var n=G.staff.length+2+st;return {t:"員工達到 "+n+" 人",n:n,cash:2000+st*5000};},get:function(){return G.staff.length;}},
  morale:{make:function(st){return {t:"季末平均士氣 70 以上",n:70,cash:2500+st*4000};},get:function(){return Math.round(avgMorale());}},
  income:{make:function(st){var n=Math.max(15000,Math.round(lastIncome()*1.3/1000)*1000);return {t:"單月收入達 "+fmtMoney(n),n:n,cash:4000+st*9000};},get:function(){return Math.max(lastIncome(),incomeOf(G.fin.cur));}}
};
function makeObjectives(){
  var pool=cfgCo().milestones.quarter.filter(function(q){return !q.when||q.when();}).map(function(q){var o=(q.make||QUEST[q.id].make)(G.stage);return {k:q.id,t:o.t,n:o.n,cash:o.cash};});
  G.objectives=shuffle(pool).slice(0,3).map(function(o){o.done=false;return o;});
  G.qc=0;G.qp=0;G.qpBest=0;G.qr=0;
}
function totalUsers(){return sum(G.products,function(p){return p.status==="live"?p.users:0;});}
function objProgress(o){var q=cfgQuest(o.k);return q?[q.get(),o.n]:[0,1];}
function checkObjectives(quarterEnd){
  G.objectives.forEach(function(o){
    if(o.done)return;
    if(o.k==="morale"&&!quarterEnd)return;
    var p=objProgress(o);
    if(p[0]>=p[1]){o.done=true;evSrc("季度任務獎金",function(){addMoney(o.cash,"event");});G.rep=clamp(G.rep+1.5,0,100);HOOK.log("季度任務完成：「"+o.t+"」，獎金 "+fmtMoney(o.cash),"good");HOOK.sfx("good");}
  });
  if(quarterEnd)makeObjectives();
}

/* ---------- 成就 ---------- */
function unlock(id){
  if(!G||G.ach[id]||G.demo)return;
  var a=ACH.filter(function(x){return x[0]===id;})[0];if(!a)return;
  G.ach[id]=G.day+1;HOOK.ach(a);
}
function checkAch(){
  if(G.stats.contracts>=1)unlock("first_c");
  if(G.stats.products>=1)unlock("first_p");
  if(G.stats.bestScore>=8.5)unlock("hit");
  if(G.stats.bestScore>=9.5)unlock("masterpiece");
  if(G.stats.maxUsers>=1e4)unlock("users10k");
  if(G.stats.maxUsers>=1e6)unlock("users1m");
  if(G.staff.length>=10)unlock("team10");
  if(G.staff.length>=30)unlock("team30");
  if(G.staff.length>=50)unlock("team50");
  if(G.stats.bigC>=1)unlock("big_c");
  var nd=Object.keys(G.research.done).length;
  if(nd>=5)unlock("research5");if(RES_BASE.every(function(k){return G.research.done[k];}))unlock("researchAll");
  if(CAT_BASE.every(function(c){return G.stats.cats[c];}))unlock("all_cats");
  if(G.stats.everLoan&&G.loan<=0)unlock("no_debt");
}

/* ---------- 貸款 ---------- */
function takeLoan(v){if(G.loan+v>G.loanMax)return "超過貸款額度";G.loan+=v;G.money+=v;G.stats.everLoan=true;return "";}
function repayLoan(v){v=Math.min(v,G.loan);if(G.money<v)return "資金不足";G.loan-=v;G.money-=v;checkAch();return "";}

/* ---------- 時間前進（瀏覽器與模擬共用） ---------- */
function stepTime(m){
  var a=G.clock,b=Math.min(DAY_END,a+m);
  produce(workMinutes(a,b));
  G.clock=b;
  if(G.clock>=DAY_END){endDay();return true;}
  return false;
}

/* 有沒有正在等客服人力的案子 */
function supWork(){return G.projects.some(function(p){return p.phase==="dev"&&!p.hold&&needLeft(p,"sup")>0;});}
