"use strict";
/* ================= 農場新玩法：田和植床都是真的蓋出來的 =================
   L.f 的每一塊田多了 i（家具編號）、fl（樓層）、gh（1 是溫室的植床）。玩家在建造模式放農田或植床，這裡就多一塊；拆掉就少一塊。
   生長、行情、天氣沿用 sys-farm.js；這裡加上人手、農機、採收損耗、冷藏、通路和驗證。L.qn／L.qg 這一季收了幾批、賣到行情以上幾批。 */
function fmSize(f){return f&&f.gh?.5:.72;}
function fmCold(){return dayMemo("fmc"+SP.ver,function(){return sum(roomsOf("coldw"),function(k){return (SP.count(k).coldcab||0)*2;});});}
/* 把田的清單對齊現在的農田和植床 */
function fmSync(L){
  var old={},l=[],n=0;L.f.forEach(function(f){old[(f.fl||1)+":"+f.i]=f;});var F=SP.fl[1];if(!F)return;
  F.B.items.forEach(function(it){if(it.t==="field"&&!F.D.id[it.y*BD.W+it.x])l.push([1,it.id,0]);});
  roomsOf("ghouse").filter(function(k){return !roomMiss(k,"ghouse").length;}).forEach(function(k){if(n++&&!indLic("gh"))return;var R=SP.reg[k];SP.fl[R.f].B.items.forEach(function(it){if(it.t==="gbed"&&SP.fl[R.f].D.id[it.y*BD.W+it.x]===R.r.id)l.push([R.f,it.id,1]);});});
  L.f=l.slice(0,90).map(function(q){var f=old[q[0]+":"+q[1]];if(!f){f=faField(q[2]?72:62);f.w=1;}f.fl=q[0];f.i=q[1];f.gh=q[2];if(q[2])f.net=1;return f;});L.cold=fmCold()?1:0;
}
function farmCells(){var L=v2L("farm");return L?sum(L.f,function(f){return f.gh?2:6;}):0;}
function farmLoss(){return clamp(.3-.15*covOf("har")-.05*Math.min(1.5,roomLvSum("packr"))-(roomsOf("coldw").length?.03+.02*cov("fwh"):0),.05,.35);}
/* 田很多的時候，一次出太多貨會把價錢壓低。冷藏倉庫可以錯開出貨，直銷攤位和企業銷售有自己的客人 */
function fmRoom(L){return 14+(L.cold?6:0)+(L.ch===2?4:0)+4*staffOf("fsale").length;}
function fmGlut(L){return 1/(1+Math.max(0,sum(L.f,function(f){return f.gh?.5:1;})-fmRoom(L))*.035);}
function fmMul(L){return fmGlut(L)*(L.how===2&&!indLic("org")?1:L.how===2?1.35:FAHOW[L.how].p)*(1-farmLoss())*(1+.06*cov("fdrv"))*(1+.1*cov("farmbr"))*(L.ch===2?1+.08*cov("fsale"):1);}
function fmSpeed(L,f){
  var t=Math.min(.24,.12*indItem("tractor")*(.6+.4*cov("fmech"))),w=G.wx==="rain"||G.wx==="storm"?0:Math.min(.12,indItem("sprnk")*.02*(.7+.3*cov("fmech")));
  return (1+(f.gh?t*.2:t)+w)*(1+.1*cov("farmgr"))*(f.gh?1.12:1);
}
function fmGoalQ(L,f){return 58+(covOf("gro")-.8)*20+(covOf("cul")-.7)*22+(roleSkill("farmer")-45)*.25+(roleSkill("agron")?(roleSkill("agron")-45)*.35+3:-4)+FAHOW[L.how].q+(L.spec==="org"?10:0)+Math.min(8,Math.max(0,roomLvSum("nursr")-1)*6)+(f.so-60)*.24+(f.gh?5:0)+11;}
/* 一批賣掉（或收進冷藏）之後記帳 */
function fmKg(L,f){return faBase(L,f)/opsMul()/1.7;}
function fmSold(L,f,v,p){
  var m=L.m,k=fmKg(L,f);L.rv=clamp(L.rv+(f.q-6-L.rv)*.12,5,99);m.r+=v;m.kg+=k;if(f.q>=70)m.gd+=k;m.cut++;if(f.rd<=5)m.ok++;L.qn=(L.qn||0)+1;if((p>=1.05||L.ch===2)&&f.q>=70)L.qg=(L.qg||0)+1;
  if(f.q<62&&roomsOf("procs").length){var x=v*.35*Math.min(1.6,roomLvSum("procs"));bizInc("farm",x,false,"果醬與果汁");m.r+=x;}
}
var _f2Store=faStore;faStore=function(L,f){var c=f.c,q=f.q,rd=f.rd,k=L.v2&&c?fmKg(L,f):0,e=_f2Store(L,f);if(!e&&L.v2){L.m.kg+=k;if(q>=70)L.m.gd+=k;L.m.cut++;if(rd<=5)L.m.ok++;L.qn=(L.qn||0)+1;}return e;};
var _f2Out=faOut;faOut=function(i){var L=bizL("farm"),s=L&&L.stock[i],b=G.money,p=s?L.px[s.c]||1:0,e=_f2Out(i);if(s&&L.v2&&!e){L.m.r+=G.money-b;if(p>=1.05){G.stats.faKept=(G.stats.faKept||0)+1;L.qg=(L.qg||0)+1;}}return e;};
var _f2Plant=faPlant;faPlant=function(L,f,c){if(L.v2&&!roomsOf("nursr").length)return "沒有可以用的育苗室，不能播種";var b=G.money,e=_f2Plant(L,f,c);if(L.v2&&!e)L.m.x+=b-G.money;return e;};
var _f2Buy=faBuy;faBuy=function(){return v2L("farm")?"到「建造」的空地放農田":_f2Buy();};
var _f2Cold=faCold;faCold=function(){return v2L("farm")?"到「建造」蓋冷藏倉庫，放冷藏櫃":_f2Cold();};
var _f2Ch=faCh;faCh=function(v){var L=v2L("farm");if(!L)return _f2Ch(v);if(!FACH[v])return "";if(+v===2&&!roomsOf("stall").length)return "先蓋直銷攤位，才能自己賣";L.ch=+v;return "";};
IN2.farm={
  stat:["kg","gd","x","r","cut","ok","tour"],
  init:function(L){L.f=[];L.stock=[];L.cold=0;L.qn=0;L.qg=0;L.say="";L.how=1;L.ch=0;L.auto=0;L.rv=58;},
  fix:function(L){L.f.forEach(function(f){f.i=numOr(f.i,0);f.fl=numOr(f.fl,1,1);f.gh=f.gh?1:0;});L.qn=numOr(L.qn,0,0);L.qg=numOr(L.qg,0,0);L.rv=numOr(L.rv,58,0,99);},
  open:function(L){fmSync(L);L.f.forEach(function(f,i){var c=faBest(L,f);if(c&&!faPlant(L,f,c))f.g=[.55,.35,.2,.1][i%4];});},      // 開張前大家已經先種了一些
  goal:function(L){return L.good>0;},love:function(L){return L.rv;},
  duty:function(L){
    var n=sum(L.f,function(f){return f.c?f.gh?.55:1:0;}),r=faRipe(L).length;
    return n||L.f.length?{gro:Math.max(6,n*4.2*(L.spec==="mass"?.7:1)*(1-Math.min(.3,.12*indItem("tractor")))),har:Math.max(6,n*2.4+r*7+(L.ch===2?6:0)),cul:staffOf("agron").length?Math.max(5,n*1.9):0}:{};
  },
  day:function(L){
    fmSync(L);faDay(L);L.m.x+=indWageDay();
    if((G.dow===5||G.dow===6)&&roomsOf("agtour").length&&G.wx!=="storm"){var v=360*opsMul()*(G.wx==="rain"?.5:1)*clamp(.5+G.rep/90,.5,1.5)*Math.min(2,roomLvSum("agtour"))*rand(.8,1.2)*(1+ffE("tour"));bizInc("farm",v,false,"觀光體驗");L.m.tour+=v;L.m.r+=v;}
  },
  week:function(L){var v=L.stock.map(function(s){return s.v;});IND_OLD.farm.week(L);L.stock.forEach(function(s,i){s.v=Math.round(s.v+(v[i]-s.v)*.4*cov("fwh"));});},
  month:function(L){var x=n4Cost((sum(L.f,function(f){return f.gh?60:32;})*faBig(L)+fmCold()*18+120)*opsMul()*(1+ffE("pw")));bizPay("farm",x,"水電與農具");L.m.x+=x;},
  quarter:function(L){L.qn=0;L.qg=0;L.px[pick(CROP_KEYS)]=rand(1.25,1.5);},
  why:function(L){
    if(!roomsOf("nursr").length)return "沒有可以用的育苗室，田空著也種不了。";if(!L.f.length)return "還沒有田。到「建造」在空地放農田。";var r=faRipe(L).length,b=L.f.filter(function(f){return f.so<40;}).length;if(r)return "有 "+r+" 塊田熟了，等你決定要不要收。";
    if(covOf("gro")<.6)return "農夫忙不過來，作物長得慢。";if(covOf("har")<.6)return "採收的人不夠，有 "+pct(farmLoss())+" 的作物在路上壞掉。";if(b)return "有 "+b+" 塊田的土壤累了，種毛豆或休耕會變好。";return "";
  },
  busy:function(){return "";},
  fx:function(L,q){if(q.so)L.f.forEach(function(f){f.so=clamp(f.so+q.so,10,100);});if(q.q)L.f.forEach(function(f){f.q=clamp(f.q+q.q,5,99);});},
  insp:function(L){return .5+(L.how===2?.35:L.how===1?.2:0)+(covOf("cul")-.5)*.25;},
  fail:function(L){L.f.forEach(function(f){f.q=clamp(f.q-8,5,99);});if(L.how===2)delete L.lic.org;}
};
