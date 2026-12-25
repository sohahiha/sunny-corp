"use strict";
/* ================= 大更新共用的底層 =================
   聖誕節、上市、政策、對手、天災、長期玩法都用這裡：
   KIT[種類](a)：把一件待回答的事變成視窗 {kick,title,text,note,ic,tone,who,role,snd,choices:[{t,sub,fx,say,fn}]}，回傳 null 代表已經過期。
   待回答的事只存資料（G.kit.ask），所以存檔、讀檔以後還在；一天最多跳出 KIT_DAY 個，其他排到隔天。
   own(f)：新系統抽籤用自己的一串亂數，不影響遊戲其他地方的順序。
   kitState(代號,預設,修理)：登記一塊存檔資料，壞掉或缺少時會自動補。 */
var KIT={},KIT_DAY=2,KITS=[],OWN=0;
function kitOk(){return !!(G&&G.kit&&!G.demo&&!G.over);}
function own(f){
  if(OWN||!G||!G.kit)return f();OWN=1;var s=_seed;if(!G.kit.rs)G.kit.rs=(s*48271+11)%2147483646+1;_seed=G.kit.rs;
  try{return f();}finally{G.kit.rs=_seed;_seed=s;OWN=0;}
}
function isObj(x){return !!x&&typeof x==="object"&&!Array.isArray(x);}
function numOr(v,d,a,b){v=typeof v==="number"&&isFinite(v)?v:d;return a===undefined?v:clamp(v,a,b);}
/* 一份錢：跟著公司大小走 */
function kitU(){return bizUnit();}
/* 活動用的一份錢：上月收入的 1%，小公司至少 $150 */
function festU(){return Math.max(150,Math.round(avgRevenue3()*.01/10)*10);}

/* ---------- 效果與說明 ---------- */
var KFX={rep:"名聲",bra:"知名度",mor:"士氣",fat:"疲勞",like:"好感",trust:"信任",soc:"社會形象",inv:"投資人滿意"};
function kitFx(f){
  if(!f)return;
  if(f.m)addMoney(Math.round(f.m*kitU()),f.m>0?"fest":"event");if(f.u)addMoney(Math.round(f.u*festU()),f.u>0?"fest":"event");if(f.cash)addMoney(Math.round(f.cash),f.cash>0?"fest":"event");
  if(f.rep)G.rep=clamp(G.rep+f.rep,0,100);if(f.bra)G.brand=clamp(G.brand+f.bra,0,100);if(f.mor)mor(f.mor);
  if(f.fat)G.staff.forEach(function(s){s.fat=clamp(s.fat+f.fat,0,100);});
  ["like","trust","soc"].forEach(function(k){if(f[k])G.bdim[k]=clamp(G.bdim[k]+f[k],0,100);});
  if(f.rp)G.research.rp+=Math.round(f.rp*(1+G.stage));if(f.inv)G.invs.forEach(function(i){i.sat=clamp(i.sat+f.inv,0,100);});
  if(f.ang)Object.keys(f.ang).forEach(function(k){kitAnger(k,f.ang[k]);});
  KFXS.forEach(function(q){if(f[q.k])q.run(f[q.k]);});
}
var KFXS=[];                             // 其他系統自己加的效果 {k:代號,run:做法,hint:說明}
function kitAnger(){}                    // 六種人的怒氣，在 sys-pol.js 接上
function kitHint(f){
  var l=[];if(!f)return "";
  if(f.m)l.push((f.m>0?"+":"−")+fmtMoney(Math.abs(f.m*kitU())));if(f.u)l.push((f.u>0?"+":"−")+fmtMoney(Math.abs(f.u*festU())));if(f.cash)l.push((f.cash>0?"+":"−")+fmtMoney(Math.abs(f.cash)));
  Object.keys(KFX).forEach(function(k){if(f[k])l.push(KFX[k]+" "+(f[k]>0?"+":"−")+Math.abs(f[k]));});
  if(f.rp)l.push("研究點數 +"+Math.round(f.rp*(1+G.stage)));
  if(f.ang)Object.keys(f.ang).forEach(function(k){if(typeof POLG!=="undefined"&&POLG[k])l.push(POLG[k].name+"怒氣 "+(f.ang[k]>0?"+":"−")+Math.abs(f.ang[k]));});
  KFXS.forEach(function(q){if(f[q.k]){var h=q.hint(f[q.k]);if(h)l.push(h);}});return l.join("、");
}

/* ---------- 待回答的事 ---------- */
function kitAsk(kind,d,o){
  if(!KIT[kind]||!kitOk())return null;var a={id:G.kit.n++,k:kind,d:d===undefined?null:d,day:G.day,until:o&&o.days?G.day+o.days:0,pri:o&&o.pri?1:0};
  if(a.pri)G.kit.ask.unshift(a);else G.kit.ask.push(a);if(o&&o.now)kitShow(a,true);return a;
}
function kitHas(kind,f){return !!G.kit&&G.kit.ask.some(function(a){return a.k===kind&&(!f||f(a.d));});}
function kitDrop(kind,f){G.kit.ask=G.kit.ask.filter(function(a){return !(a.k===kind&&(!f||f(a.d)));});G.queue=G.queue.filter(function(q){return !(q.ev&&q.ev.kit&&!G.kit.ask.some(function(a){return a.id===q.ev.kit.id;})&&q.ev.kit.id);});}
function kitBuild(a){
  var x=null;try{x=own(function(){return KIT[a.k](a);});}catch(e){x=null;}
  if(!x){G.kit.ask=G.kit.ask.filter(function(b){return b!==a;});return null;}
  return {title:x.title,text:x.text,snd:x.snd,kit:{id:a.id,kick:x.kick,note:x.note,good:x.good,ic:x.ic,tone:x.tone,who:x.who,role:x.role,dots:x.dots},
    choices:x.choices.map(function(c){return {t:c.t,sub:c.sub!==undefined?c.sub:kitHint(c.fx),fn:function(){return kitPick(a,x,c);}};})};
}
function kitShow(a,first){var ev=kitBuild(a);if(!ev)return false;var q={type:"event",ev:ev};if(first)G.queue.unshift(q);else G.queue.push(q);return true;}
function kitPick(a,x,c){
  if(!G.kit||G.kit.ask.indexOf(a)<0&&!G.kit.ask.some(function(b){return b.id===a.id;}))return "";
  G.kit.ask=G.kit.ask.filter(function(b){return b.id!==a.id;});
  var m=own(function(){kitFx(c.fx);return c.fn?c.fn()||"":"";});memoClear();
  var say=typeof c.say==="function"?c.say():c.say;
  if(say)kitTell({kick:x.kick,title:x.title,text:say,note:[kitHint(c.fx),m].filter(Boolean).join("・"),ic:x.ic,tone:x.tone,who:x.who,role:x.role,snd:"click",dots:x.dots},true);
  return say?"":m;
}
/* 只是告訴玩家一件事，不用存檔 */
function kitTell(x,first){
  var q={type:"event",ev:{title:x.title,text:x.text,snd:x.snd,kit:{id:0,kick:x.kick,note:x.note,good:x.good,ic:x.ic,tone:x.tone,who:x.who,role:x.role,dots:x.dots},choices:[{t:x.ok||"繼續",sub:x.okSub||"",fn:function(){return "";}}]}};
  if(first)G.queue.unshift(q);else G.queue.push(q);
}
function kitPump(){
  if(!kitOk())return;G.kit.ask=G.kit.ask.filter(function(a){return !a.until||a.until>=G.day;});
  var on={},n=0;G.queue.forEach(function(q){if(q.ev&&q.ev.kit){n++;if(q.ev.kit.id)on[q.ev.kit.id]=1;}});
  G.kit.ask.slice().forEach(function(a){if(n<KIT_DAY&&!on[a.id]&&kitShow(a))n++;});
}

/* ---------- 每天、每月：各系統登記自己的函式 ---------- */
var KDAY=[],KDAWN=[],KMONTH=[],KNEW=[];           // KDAY 一天結束時、KDAWN 換到新的一天以後
var _kDay=extDay;extDay=function(wk){_kDay(wk);if(!kitOk())return;own(function(){KDAY.forEach(function(f){f(wk);});});};
var _kStep=endDay;endDay=function(){_kStep();if(!kitOk())return;own(function(){KDAWN.forEach(function(f){f();});});memoClear();kitPump();kitAchs();};
var _kMonth=extMonth;extMonth=function(i,e){_kMonth(i,e);if(!kitOk())return;own(function(){KMONTH.forEach(function(f){f(i,e);});});memoClear();};
var _kNew=newGame;newGame=function(o){_kNew(o);if(G&&!G.demo&&G.kit)own(function(){KNEW.forEach(function(f){f(o);});});memoClear();return G;};

/* ---------- 每天的共用倍率 ----------
   KOUT 產出、KFAT 疲勞、KQ 案子品質（加法）、KPAY 案子報酬、KCOST 每月支出（回傳要多付多少錢）。每天只算一次 */
var KOUT=[],KFAT=[],KPAY=[];
function kitMul(l){var v=1;for(var i=0;i<l.length;i++)v*=l[i]();return v;}
function kitOutF(){return kitMul(KOUT);}function kitFatF(){return kitMul(KFAT);}function kitPayF(){return kitMul(KPAY);}
var _kOutM=outMult;outMult=function(s){return G.kit?_kOutM(s)*dayMemo("kout",kitOutF):_kOutM(s);};
var _kFatM=fatMult;fatMult=function(s){return G.kit?_kFatM(s)*dayMemo("kfat",kitFatF):_kFatM(s);};
var _kPaid=contractPaid;contractPaid=function(p,pay,q,late){var m=G.kit?dayMemo("kpay",kitPayF):1;return _kPaid(p,m===1?pay:Math.round(pay*m/10)*10,q,late);};

/* ---------- 成就 ---------- */
var KACH=[];
function kitAch(l){l.forEach(function(a){KACH.push(a);ACH.push([a[0],a[1],a[2],0]);});}
function kitAchs(){KACH.forEach(function(a){if(!G.ach[a[0]]&&a[3]&&a[3]())unlock(a[0]);});}
function kitStat(k,n){G.stats[k]=(G.stats[k]||0)+(n||1);}

/* ---------- 存檔 ---------- */
FIN_NAMES.fest="活動收入";INCOME_KEYS.push("fest");
SAVE_VER=8;
function kitState(k,def,fix){KITS.push({k:k,def:def,fix:fix});}
kitState("kit",function(){return {ask:[],n:1,rs:0};},function(S){
  S.n=numOr(S.n,1,1,1e9);S.rs=numOr(S.rs,0,0,2147483646);if(!Array.isArray(S.ask))S.ask=[];
  S.ask=S.ask.filter(function(a){return isObj(a)&&KIT[a.k]&&typeof a.id==="number";});S.ask.forEach(function(a){a.day=numOr(a.day,0);a.until=numOr(a.until,0);S.n=Math.max(S.n,a.id+1);});
});
var _kDefaults=stateDefaults;stateDefaults=function(){var o=_kDefaults();KITS.forEach(function(q){o[q.k]=q.def();});return o;};
var _kMigrate=migrate;migrate=function(o){
  KITS.forEach(function(q){if(!isObj(o[q.k]))delete o[q.k];});
  o=_kMigrate(o);KITS.forEach(function(q){try{q.fix(o[q.k],o);}catch(e){o[q.k]=q.def();}});o.v=SAVE_VER;return o;
};

/* ---------- 紀念品：只能在故事裡拿到的家具 ---------- */
FURN_CATS.push(["mem","紀念"]);
function memFurn(id,name,w,h,o){var T=BD.ITEMS[id]={solid:[[.08,.25,w-.16,h-.35]],turns:1,name:name,cost:100,w:w,h:h,cat:"mem",mem:1,pw:5,pt:1.4};for(var k in o||{})T[k]=o[k];FURN_KEYS.push(id);}
function memGive(id){if(!G.xm)return "";G.xm.free[id]=(G.xm.free[id]||0)+1;return "拿到「"+BD.ITEMS[id].name+"」，可以擺在公司裡";}
