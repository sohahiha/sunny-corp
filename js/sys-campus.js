"use strict";
/* ================= 擴充規則（五）：公司園區 =================
   總部旁邊的土地分三區買下，每塊地蓋一棟大樓。大樓跟上下左右的鄰居會有搭配，也會互相吵到。
   還有進駐員工、開放參觀、園區特色、園區星級和地標。不碰 DOM，畫面在 ui-campus.js。 */

/* ---------- 土地：橫的 A～E，直的 1～3，總部在正中間 C2 ---------- */
var CZ={core:{name:"中庭區",stage:6,cost:2e7},west:{name:"西區",stage:7,cost:8e7},east:{name:"東區",stage:8,cost:2e8}},CZ_KEYS=Object.keys(CZ);
var HQ_LOT="C2",LOTS={},LOT_KEYS=[],LOT_EDGE=[],LOT_NB={};
["A","B","C","D","E"].forEach(function(c,i){for(var r=0;r<3;r++){var k=c+(r+1);LOTS[k]={c:i,r:r,z:k===HQ_LOT?"hq":k==="B2"||k==="D2"||i===2?"core":i<2?"west":"east"};LOT_NB[k]=[];if(k!==HQ_LOT)LOT_KEYS.push(k);}});
Object.keys(LOTS).forEach(function(a){Object.keys(LOTS).forEach(function(b){var A=LOTS[a],B=LOTS[b];if(A.c===B.c&&B.r-A.r===1||A.r===B.r&&B.c-A.c===1){LOT_EDGE.push([a,b]);LOT_NB[a].push(b);LOT_NB[b].push(a);}});});

/* ---------- 大樓 ----------
   fx 是 1 級、效果 100% 時的數字：rp 研究點數、out 全公司產出、mor 士氣、sick 生病、quit 離職、fat 疲勞、grow 新人成長、cand 應徵者能力、
   srv 機房容量、yld 硬體良率、hype 新產品上市聲量、up 維護費、inc 每月收入、att 對訪客的吸引力、cap 每天能接待的訪客、soc 每月社會形象 */
var CB={
  rd:{name:"研發大樓",grp:"tech",cost:3e7,max:2,seats:[0,24,36,48],roles:["eng","res","data","sec","hwe"],desc:"技術部門專用的大樓"},
  inst:{name:"未來研究院",grp:"tech",cost:2.6e7,max:1,fx:{rp:.08},desc:"安靜做研究的地方"},
  cloud:{name:"園區資料中心",grp:"tech",cost:2.4e7,max:1,fx:{srv:.25},desc:"整棟都是伺服器"},
  fab:{name:"智慧工廠",grp:"tech",cost:3.2e7,max:1,fx:{inc:1.2e6,yld:.02},desc:"幫別人代工賺錢，自家硬體也做得更好"},
  cre:{name:"創意大樓",grp:"city",cost:2.6e7,max:2,seats:[0,20,30,40],roles:["des","cre","mkt","pm"],desc:"設計、行銷和產品經理的大樓"},
  biz:{name:"商務大樓",grp:"city",cost:2.8e7,max:2,seats:[0,20,30,40],roles:["sal","sup","law","fin","ops","hrs","scm","exe"],desc:"業務、客服和管理部門的大樓"},
  hall:{name:"發表會館",grp:"city",cost:2.2e7,max:1,fx:{hype:120,att:20},desc:"新產品在自己的舞台發表"},
  hub:{name:"交通轉運站",grp:"city",cost:1.8e7,max:1,fx:{cap:5000,fat:-.04},desc:"接駁車和捷運出口，通勤不累"},
  dorm:{name:"員工宿舍",grp:"life",cost:1.6e7,max:2,fx:{quit:-.07,sick:-.07},desc:"住得近，睡得飽"},
  food:{name:"美食街",grp:"life",cost:1.2e7,max:1,fx:{mor:1.2,att:15},desc:"員工和訪客都愛去"},
  sport:{name:"運動中心",grp:"life",cost:1.4e7,max:1,fx:{fat:-.06,mor:.6},desc:"跑道、球場和泳池"},
  school:{name:"企業大學",grp:"life",cost:2e7,max:1,fx:{grow:.1,cand:2},desc:"自己培養人才"},
  visit:{name:"訪客中心",grp:"open",cost:1.4e7,max:1,fx:{att:25,cap:4000},desc:"蓋好才能開放大家來參觀"},
  expo:{name:"科技館",grp:"open",cost:2.8e7,max:1,fx:{att:45},desc:"把公司的技術做成展覽"},
  park:{name:"湖畔公園",grp:"open",cost:6e6,max:3,fx:{att:10,soc:.3},desc:"幾乎跟誰都合得來"},
  energy:{name:"綠能中心",grp:"open",cost:1.8e7,max:1,fx:{up:-.1,soc:.6},desc:"太陽能和風車，省下維護費"},
  mark:{name:"地標",grp:"mark",cost:5e8,max:1,one:1,fx:{att:90},desc:"讓全世界認得你的公司"}
},CB_KEYS=Object.keys(CB);
var MARKS={sky:{name:"天空塔",fx:{out:.03},desc:"站在最上面，整座城市都看得到"},crystal:{name:"水晶圖書館",fx:{rp:.1,grow:.1},desc:"全世界的學者都想來看書"},dome:{name:"森林穹頂",fx:{mor:4,quit:-.1},desc:"下雨天也能在森林裡散步"}};
var CLV=[0,1,1.6,2.2],CLC=[0,1,1.4,2.2],CDAY=[0,14,20,28],MARK_DAY=56;
/* 施工方式 */
var CWAY={std:{name:"一般",cost:1,day:1,desc:"照正常步調"},fast:{name:"趕工",cost:1.25,day:.6,desc:"費用多 25%，時間少 40%"},green:{name:"綠建材",cost:1.15,day:1.1,desc:"費用多 15%，這棟維護費少 30%，社會形象 +2"}};

/* ---------- 鄰居搭配：每一組讓兩棟的效果各 +12% ---------- */
var CL={
  paper:{name:"論文變產品",a:["rd"],b:["inst"]},rack:{name:"機房就在對面",a:["rd"],b:["cloud"]},make:{name:"圖紙到成品",a:["fab"],b:["rd"]},
  uni:{name:"產學合作",a:["inst"],b:["school"]},stage:{name:"靈感現場",a:["cre"],b:["hall"]},deal:{name:"帶客戶去逛逛",a:["biz"],b:["visit","expo"]},
  walk:{name:"走路就能開會",a:["rd","cre","biz"],b:["hq"]},eat:{name:"下樓就有得吃",a:["dorm"],b:["food"]},study:{name:"宿舍到教室三分鐘",a:["dorm"],b:["school"]},
  tour:{name:"一日遊路線",a:["visit"],b:["expo"]},snack:{name:"逛累了吃點東西",a:["food"],b:["visit","expo","hall"]},show:{name:"展演雙星",a:["expo"],b:["hall"]},
  green:{name:"綠電直送",a:["energy"],b:["cloud","fab"]},ship:{name:"出貨快車道",a:["fab"],b:["hub"]},bus:{name:"下車就到",a:["hub"],b:["visit","hq"]},
  run:{name:"湖邊慢跑",a:["sport"],b:["park"]},lake:{name:"窗外有湖",a:["park"],b:["rd","inst","cre","biz","dorm","school","visit","food","energy"]},world:{name:"明信片風景",a:["mark"],b:["visit","hub","park","hq"]}
},CL_KEYS=Object.keys(CL),CL_PAIR={},CL_UP=.12,CL_DOWN=.15;
CL_KEYS.forEach(function(id){CL[id].a.forEach(function(a){CL[id].b.forEach(function(b){CL_PAIR[a+"|"+b]=CL_PAIR[b+"|"+a]=id;});});});
var CB_LOUD=["fab","hall","sport","hub"],CB_QUIET=["inst","dorm","school"];
function campLoud(a,b){return CB_LOUD.indexOf(a)>=0&&CB_QUIET.indexOf(b)>=0;}
/* 園區特色：同一類大樓蓋到 3 棟成立，5 棟加倍 */
var CG={tech:{name:"科技園區",fx:{rp:.06}},city:{name:"商業園區",fx:{out:.015}},life:{name:"宜居園區",fx:{mor:2}},open:{name:"觀光園區",fx:{vis:.3}}},CG_KEYS=Object.keys(CG),CG_NEED=[3,5];
/* 園區星級：分數＝每棟等級（地標算 8）＋搭配 −2×太吵 ＋3×特色 */
var CSTAR=[{s:0},{s:8,d:"應徵者能力 +2",fx:{cand:2}},{s:20,d:"士氣 +1.5",fx:{mor:1.5}},{s:34,d:"投標勝率 +3%，可以蓋地標",fx:{bid:.03}},{s:50,d:"離職率 −10%",fx:{quit:-.1}},{s:66,d:"全公司產出 +3%",fx:{out:.03}}];

/* 只看大樓怎麼擺，算出所有效果。plan 為真時，施工中的也當成蓋好 */
var CFX=["rp","out","mor","sick","quit","fat","grow","cand","srv","yld","hype","up","inc","att","cap","soc","vis","bid"];
function campCalc(b,plan){
  var o={pw:{},links:[],good:0,bad:0,grp:{},score:0,star:0,n:0},cn={},bn={};CFX.forEach(function(f){o[f]=0;});
  function live(k){if(k===HQ_LOT)return "hq";var x=b[k];return x&&(plan||x.lv>0)?x.t:null;}
  function add(fx,m){Object.keys(fx).forEach(function(f){o[f]+=fx[f]*m;});}
  LOT_EDGE.forEach(function(e){
    var A=live(e[0]),B=live(e[1]);if(!A||!B)return;var id=CL_PAIR[A+"|"+B];
    if(id){o.good++;o.links.push({a:e[0],b:e[1],id:id});cn[e[0]]=(cn[e[0]]||0)+1;cn[e[1]]=(cn[e[1]]||0)+1;}
    if(campLoud(A,B)||campLoud(B,A)){var q=campLoud(A,B)?e[1]:e[0];o.bad++;o.links.push({a:e[0],b:e[1],bad:1,q:q});bn[q]=(bn[q]||0)+1;}
  });
  LOT_KEYS.forEach(function(k){
    var t=live(k);if(!t)return;var x=b[k],T=CB[t],lv=Math.max(1,x.lv),p=clamp(1+(cn[k]||0)*CL_UP-(bn[k]||0)*CL_DOWN,.55,1.48);
    o.pw[k]=p;o.n++;o.score+=T.one?8:lv;o.grp[T.grp]=(o.grp[T.grp]||0)+1;if(T.fx)add(T.fx,CLV[lv]*p);if(T.one&&MARKS[x.s])add(MARKS[x.s].fx,p);
  });
  o.spec={};CG_KEYS.forEach(function(g){var n=o.grp[g]||0,l=n>=CG_NEED[1]?2:n>=CG_NEED[0]?1:0;if(l){o.spec[g]=l;o.score+=3*l;add(CG[g].fx,l);}});
  o.score=Math.max(0,o.score+o.good-2*o.bad);CSTAR.forEach(function(s,i){if(i&&o.score>=s.s){o.star=i;add(s.fx,1);}});
  o.quit=clamp(o.quit,-.4,0);o.sick=clamp(o.sick,-.4,0);o.fat=clamp(o.fat,-.25,0);o.up=clamp(o.up,-.35,0);o.out=clamp(o.out,0,.12);o.mor=clamp(o.mor,0,9);
  return o;
}
var CNOW=null,CNOW_T=-1;             // 每位員工都會問，所以另外記著，隔天或內容變動才重算
function campNow(){var t=dayPart();if(t!==CNOW_T||!CNOW){CNOW=campCalc(G.camp.b);CNOW_T=t;}return CNOW;}
function campOn(){return G.stage>=CZ.core.stage||CZ_KEYS.some(function(z){return G.camp.z[z];});}
function lotOpen(k){return !!LOTS[k]&&k!==HQ_LOT&&!!G.camp.z[LOTS[k].z];}
function lotFree(){return LOT_KEYS.filter(function(k){return lotOpen(k)&&!G.camp.b[k];});}
function campOf(t){return LOT_KEYS.filter(function(k){return G.camp.b[k]&&G.camp.b[k].t===t;});}
function campHas(t){return campOf(t).some(function(k){return G.camp.b[k].lv>0;});}
function campName(k){if(k===HQ_LOT)return "總部";var x=G.camp.b[k];return x?x.t==="mark"&&MARKS[x.s]?MARKS[x.s].name:CB[x.t].name:"空地";}
/* 某塊地的鄰居關係；如果在這裡蓋某種大樓會怎樣 */
function campLinks(k,o){return (o||campCalc(G.camp.b,true)).links.filter(function(l){return l.a===k||l.b===k;}).map(function(l){return {id:l.id,bad:l.bad,q:l.q,k:l.a===k?l.b:l.a};});}
function campTry(k,t){var b=Object.assign({},G.camp.b);b[k]={t:t,lv:1,s:"sky"};return campCalc(b,true);}
function campFx(fx,m){
  m=m||1;var o=[];function P(v){v=Math.round(v*m*1000)/10;return (v>0?"+":"−")+Math.abs(v)+"%";}function N(v,d){d=d||1;return Math.round(v*m*d)/d;}
  if(fx.out)o.push("全公司產出 "+P(fx.out));if(fx.rp)o.push("研究點數 "+P(fx.rp));if(fx.mor)o.push("士氣 +"+N(fx.mor,10));if(fx.grow)o.push("新人成長 "+P(fx.grow));if(fx.cand)o.push("應徵者能力 +"+N(fx.cand,10));
  if(fx.quit)o.push("離職率 "+P(fx.quit));if(fx.sick)o.push("生病機率 "+P(fx.sick));if(fx.fat)o.push("疲勞增加 "+P(fx.fat));if(fx.bid)o.push("投標勝率 "+P(fx.bid));if(fx.srv)o.push("機房容量 "+P(fx.srv));if(fx.yld)o.push("硬體良率 "+P(fx.yld));
  if(fx.hype)o.push("新產品上市聲量 +"+N(fx.hype));if(fx.inc)o.push("每月收入 "+fmtMoney(fx.inc*m));if(fx.up)o.push("房間與園區維護費 "+P(fx.up));if(fx.att)o.push("吸引力 +"+N(fx.att));if(fx.cap)o.push("每天多接待 "+fmtNum(fx.cap*m)+" 位訪客");if(fx.vis)o.push("訪客 "+P(fx.vis));if(fx.soc)o.push("每月社會形象 +"+N(fx.soc,10));
  return o.join("、");
}
/* 一棟大樓在某個等級、某個效果倍率下的說明 */
function campDesc(t,lv,p,s){var T=CB[t],m=CLV[lv||1]*(p||1),o=[];if(T.seats)o.push("可以坐 "+T.seats[lv||1]+" 人，"+T.roles.map(function(r){return ROLES[r].name;}).join("、")+"在這裡產出 +"+Math.round((CAMP_BASE-1+.1*(p||1)+.02*((lv||1)-1))*100)+"%");if(T.fx)o.push(campFx(T.fx,m));if(T.one&&MARKS[s])o.push(campFx(MARKS[s].fx,p||1));return o.join("；");}

/* ---------- 買地、蓋、擴建、拆、對調 ---------- */
function landBlock(z){var Z=CZ[z];if(!Z)return "沒有這塊地";if(G.camp.z[z])return "已經買下了";if(G.stage<Z.stage)return "要先成為"+STAGES[Z.stage].name;if(z!=="core"&&!G.camp.z.core)return "要先買下"+CZ.core.name;if(G.money<Z.cost)return "資金不足，需要 "+fmtMoney(Z.cost);return "";}
function buyLand(z){
  var e=landBlock(z);if(e)return e;addMoney(-CZ[z].cost,"land");G.camp.z[z]=G.year;memoClear();chron("買下園區"+CZ[z].name,"build");HOOK.log("買下園區"+CZ[z].name+"！可以在新的土地蓋大樓了","good");
  if(z==="core")newsPush(G.name+" 要在總部旁邊蓋公司園區");return "";
}
function campCost(t,lv,way){return Math.round(CB[t].cost*CLC[lv]*(CWAY[way]||CWAY.std).cost/1e5)*1e5;}
function campDays(t,lv,way){return Math.max(1,Math.round((CB[t].one?MARK_DAY:CDAY[lv])*(CWAY[way]||CWAY.std).day));}
function lotBlock(k,t,way){
  var T=CB[t];if(!T)return "沒有這種大樓";if(!lotOpen(k))return "先買下這塊地";if(G.camp.b[k])return "這塊地已經有大樓了";
  if(campOf(t).length>=T.max)return T.max>1?"最多蓋 "+T.max+" 棟":"整個園區只能有一棟";
  if(T.one){if(G.stage<8)return "要先成為"+STAGES[8].name;if(campNow().star<3)return "園區要先到三顆星";}
  if(G.money<campCost(t,1,way))return "資金不足，需要 "+fmtMoney(campCost(t,1,way));return "";
}
function campBuild(k,t,way,s){
  var e=lotBlock(k,t,way);if(e)return e;if(CB[t].one&&!MARKS[s])return "先選一種地標";var d=campDays(t,1,way);
  addMoney(-campCost(t,1,way),"build");G.camp.b[k]={t:t,lv:0,build:{to:1,left:d,total:d},g:way==="green"?1:0};if(CB[t].one)G.camp.b[k].s=s;if(way==="green")dim("soc",2);memoClear();return "";
}
function campUpBlock(k,way){var x=G.camp.b[k];if(!x)return "這裡還沒有大樓";if(x.build)return "施工中";if(CB[x.t].one)return "地標不能擴建";if(x.lv>=3)return "已經是最高級";if(G.money<campCost(x.t,x.lv+1,way))return "資金不足，需要 "+fmtMoney(campCost(x.t,x.lv+1,way));return "";}
function campUp(k,way){var e=campUpBlock(k,way);if(e)return e;var x=G.camp.b[k],d=campDays(x.t,x.lv+1,way);addMoney(-campCost(x.t,x.lv+1,way),"build");x.build={to:x.lv+1,left:d,total:d};if(way==="green"&&!x.g){x.g=1;dim("soc",2);}memoClear();return "";}
/* 這棟到目前為止花了多少（用一般施工的價錢算） */
function campSpent(x){var s=0,n=x.build?x.build.to:x.lv;for(var i=1;i<=n;i++)s+=campCost(x.t,i);return s;}
function campRefund(k){return Math.round(campSpent(G.camp.b[k])*REFUND/1e5)*1e5;}
function campClear(k){campStaff(k).forEach(function(s){s.camp=null;});}
function campDemolish(k){var x=G.camp.b[k];if(!x)return "";if(x.build)return "施工中不能拆";addMoney(campRefund(k),"build");campClear(k);delete G.camp.b[k];assignSeats();return "";}
function campSwapCost(a,b){return Math.round(((G.camp.b[a]?campSpent(G.camp.b[a]):0)+(G.camp.b[b]?campSpent(G.camp.b[b]):0))*.05/1e5)*1e5;}
function campSwap(a,b){
  var A=G.camp.b[a],B=G.camp.b[b];if(!A&&!B||a===b)return "";if(!lotOpen(a)||!lotOpen(b))return "先買下這塊地";if(A&&A.build||B&&B.build)return "施工中不能搬";
  var c=campSwapCost(a,b);if(G.money<c)return "資金不足，需要 "+fmtMoney(c);addMoney(-c,"build");
  G.staff.forEach(function(s){if(s.camp===a)s.camp=b;else if(s.camp===b)s.camp=a;});if(B)G.camp.b[a]=B;else delete G.camp.b[a];if(A)G.camp.b[b]=A;else delete G.camp.b[b];memoClear();return "";
}
function campSwapTry(a,b){var r=Object.assign({},G.camp.b),x=r[a],y=r[b],o=campCalc(G.camp.b,true);if(y)r[a]=y;else delete r[a];if(x)r[b]=x;else delete r[b];var n=campCalc(r,true);return {now:o.good-o.bad,next:n.good-n.bad};}
function campUpkeep(){var m=1+campNow().up;return Math.round(sum(LOT_KEYS,function(k){var x=G.camp.b[k];return x&&x.lv?CB[x.t].cost*(CB[x.t].one?.002:.006)*(1+.6*(x.lv-1))*(x.g?.7:1):0;})*m);}

/* ---------- 進駐：員工到園區大樓上班 ---------- */
var CAMP_BASE=1.05;
function campStaff(k){return G.staff.filter(function(s){return s.camp===k;});}
function campSeats(k){var x=G.camp.b[k];return x&&x.lv&&CB[x.t].seats?CB[x.t].seats[x.lv]:0;}
function sendToCamp(sid,k){
  var s=findStaff(sid);if(!s)return "";if(s.camp===(k||null))return "";
  if(k){if(!campSeats(k))return "這棟還不能進駐";if(campStaff(k).length>=campSeats(k))return "這棟坐滿了";}
  s.camp=k||null;if(k){s.site=null;s.remote=false;}assignSeats();return "";
}
/* 專長對的人先去；沒座位的人也會排進來 */
function campFill(k){
  var x=G.camp.b[k],free=campSeats(k)-campStaff(k).length;if(!(free>0))return 0;var R=CB[x.t].roles;
  function v(s){return (R.indexOf(s.role)>=0?2:0)+(s.seat?0:1);}
  var l=G.staff.filter(function(s){return !away(s)&&v(s)>0;}).sort(function(a,b){return v(b)-v(a)||b.skill-a.skill;}).slice(0,free);
  l.forEach(function(s){s.camp=k;});if(l.length)assignSeats();return l.length;
}
var _cSeated=seatedStaff;seatedStaff=function(){return _cSeated().filter(function(s){return !s.camp;});};
var _cSendSite=sendToSite;sendToSite=function(sid,id){var s=findStaff(sid),e=_cSendSite(sid,id);if(!e&&id&&s&&s.camp){s.camp=null;assignSeats();}return e;};
var _cSetRemote=setRemote;setRemote=function(id,v){var s=findStaff(id),e=_cSetRemote(id,v);if(!e&&v&&s&&s.camp){s.camp=null;assignSeats();}return e;};

/* ---------- 接到各種倍率 ---------- */
var CMUL=1,CMUL_T=-1;
function campMul(){var t=dayPart();if(t!==CMUL_T){CMUL_T=t;CMUL=1+campNow().out-(campOpenNow()===2?.015:0);}return CMUL;}
var _cMemoClear=memoClear;memoClear=function(){CMUL_T=CNOW_T=-1;PSC={};_cMemoClear();};
/* 算產出時每個人的倍率一天只算一次；換座位、換職位或任何變動就重算 */
var PSC={};
function perStaff(s){
  var c=PSC[s.id],n=PARTC*2+(G.clock>1080?1:0);if(c&&c.n===n&&c.s===s.seat&&c.r===s.role)return c;
  return PSC[s.id]={n:n,s:s.seat,r:s.role,o:_pOut(s),f:_pFat(s)};
}
var _cOutMult=outMult;outMult=function(s){return _cOutMult(s)*campMul();};
var _cRoomMult=roomMult;roomMult=function(s){if(!s.camp)return _cRoomMult(s);var x=G.camp.b[s.camp];if(!x||!x.lv)return .5;return CAMP_BASE+(CB[x.t].roles.indexOf(s.role)>=0?.1*(campNow().pw[s.camp]||1):0)+.02*(x.lv-1);};
var _cLabRP=labRP;labRP=function(){return _cLabRP()*(1+campNow().rp);};
var _cMoraleAdd=moraleAdd;moraleAdd=function(s){return clamp(_cMoraleAdd(s)+(s.site||s.remote?0:campNow().mor),-20,28);};
var _cSick=sickMult;sickMult=function(){return Math.max(.15,_cSick()*(1+campNow().sick));};
var _cGrow=growMult;growMult=function(s){return _cGrow(s)*(1+campNow().grow);};
var _cQuit=quitMult;quitMult=function(s){return _cQuit(s)*(1+campNow().quit);};
var _cFat=fatMult;fatMult=function(s){return _cFat(s)*(1+campNow().fat);};
var _cUp=upkeepMult;upkeepMult=function(){return _cUp()*(1+campNow().up);};
var _cBid=bidChance;bidChance=function(o,b){return clamp(_cBid(o,b)+campNow().bid,.05,.95);};
var _cCand=candBase;candBase=function(){return _cCand()+campNow().cand;};
var _cServer=serverCap;serverCap=function(){return _cServer()*(1+campNow().srv);};
var _cYield=yieldRate;yieldRate=function(){return clamp(_cYield()+campNow().yld,.7,.995);};
var _cLaunch=launchProduct;launchProduct=function(p){p.hype=(p.hype||0)+campNow().hype;return _cLaunch(p);};
var _pOut=outMult,_pFat=fatMult;
outMult=function(s){return PARTC>=0?perStaff(s).o:_pOut(s);};
fatMult=function(s){return PARTC>=0?perStaff(s).f:_pFat(s);};
var _cValue=valuation;valuation=function(){return _cValue()+campWorth();};
function campWorth(){return sum(CZ_KEYS,function(z){return G.camp.z[z]?CZ[z].cost*.6:0;})+sum(LOT_KEYS,function(k){var x=G.camp.b[k];return x&&x.lv?campSpent(x)*.4:0;});}

/* ---------- 開放參觀 ---------- */
FIN_NAMES.camp="園區維護";FIN_NAMES.campin="園區收入";INCOME_KEYS.push("campin");
var COPEN=[{name:"不開放",desc:"員工專用，最安靜"},{name:"週末開放",desc:"週六、週日讓大家進來走走"},{name:"每天開放",desc:"平日也有人來，但全公司產出 −1.5%"}],CTICKET={paid:45,free:12},CVM=[1e5,5e5,2e6,1e7];
function campOpenNow(){return G.camp.open&&campHas("visit")?G.camp.open:0;}
/* 今天想來的人數（還沒算接待上限） */
function campDemand(we,plain){
  var o=campNow(),M=G.month,se=M>=3&&M<=5?1.2:M===12||M<=2?.8:1,wx=plain?1:{sun:1.15,rain:.55,storm:.15,cold:.7,wind:.9}[G.wx]||1;
  return Math.round(o.att*36*(.5+G.brand/100)*se*wx*(1+o.vis)*(we?1:.5)*(G.camp.free?1.5:1));
}
function campCap(){return Math.round(2000+campNow().cap);}
function tickVisit(){
  var C=G.camp,m=campOpenNow(),we=G.dow>=5;C.vd=0;C.lost=0;if(!m||m===1&&!we)return;
  var d=campDemand(we),v=Math.min(d,campCap());C.vd=v;C.lost=d-v;C.vt+=v;C.vm+=v;addMoney(v*(C.free?CTICKET.free:CTICKET.paid),"campin");G.fans+=Math.round(v*.01);if(C.free)dim("soc",.04);dim("like",.02);
  if(CVM[C.ms]&&C.vt>=CVM[C.ms])visitParty(CVM[C.ms++]);
}
function visitParty(n){
  var c=scaleCash(6000);G.stats.vparty=(G.stats.vparty||0)+1;chron("園區迎來第 "+fmtNum(n)+" 位訪客","people");
  G.queue.push({type:"event",ev:{title:"第 "+fmtNum(n)+" 位訪客",text:"園區門口的計數器剛剛跳到 "+fmtNum(n)+"。那位訪客還不知道發生什麼事。",choices:[
    {t:"送他終身免費入場",sub:"好感 +4、粉絲增加",fn:function(){dim("like",4);G.fans+=Math.round(n*.02);return "他當場打電話告訴全家人";}},
    {t:"整個園區放煙火",sub:"花 "+fmtMoney(c)+"，士氣 +8、名聲 +3",fn:function(){addMoney(-c,"event");mor(8);G.rep=clamp(G.rep+3,0,100);return "煙火放了二十分鐘";}},
    {t:"把日期刻在門口",sub:"不花錢，士氣 +3",fn:function(){mor(3);return "以後每個人都會經過這行字";}}]}});
}

/* ---------- 每天、每月 ---------- */
var CAMP_OPEN=["rd","cre","biz","expo","hall","school","mark"];
function campDay(){
  if(G.demo)return;var C=G.camp;if(!CZ_KEYS.some(function(z){return C.z[z];}))return;
  LOT_KEYS.forEach(function(k){
    var x=C.b[k];if(!x||!x.build||--x.build.left>0)return;var first=!x.lv;x.lv=x.build.to;x.build=null;memoClear();
    HOOK.log("園區的"+campName(k)+(first?"完工了":" 擴建到 "+x.lv+" 級"),"good");HOOK.sfx("build");if(first){if(CAMP_OPEN.indexOf(x.t)>=0)openParty(campName(k),"open_c_"+x.t);if(x.t==="mark")newsPush(G.name+"的"+campName(k)+"啟用，成為新的世界地標");}
  });
  var o=campNow();
  o.links.forEach(function(l){if(!l.id||C.seen[l.id])return;C.seen[l.id]=G.year;var n=60+G.stage*20;G.research.rp+=n;HOOK.log("園區新搭配「"+CL[l.id].name+"」："+campName(l.a)+"和"+campName(l.b)+"的效果各 +12%。研究點數 +"+n,"good");HOOK.sfx("good");});
  Object.keys(o.spec).forEach(function(g){if(o.spec[g]>(C.spec[g]||0)){C.spec[g]=o.spec[g];HOOK.log("園區成為"+(o.spec[g]>1?"高級":"")+"「"+CG[g].name+"」："+campFx(CG[g].fx,o.spec[g]),"good");chron("園區成為"+CG[g].name,"stage");}});
  while(o.star>C.star){C.star++;HOOK.log("園區升到 "+C.star+" 顆星！"+CSTAR[C.star].d,"good");HOOK.sfx("fanfare");chron("園區評為 "+C.star+" 顆星","stage");newsPush(G.name+"的園區拿到 "+C.star+" 顆星");mor(3);}
  G.staff.forEach(function(s){if(s.camp&&!campSeats(s.camp))s.camp=null;});
  tickVisit();checkAchCamp();
}
function campMonth(){
  if(!Object.keys(G.camp.b).length)return;var o=campNow(),u=campUpkeep();if(u)addMoney(-u,"camp");if(o.inc)addMoney(Math.round(o.inc),"campin");if(o.soc)dim("soc",o.soc);
  G.camp.vl=G.camp.vm;G.camp.vm=0;
}

/* ---------- 事件 ---------- */
function campN(){return LOT_KEYS.filter(function(k){return G.camp.b[k]&&G.camp.b[k].lv>0;}).length;}
EVENTS.push(
  {id:"crun",w:.9,cond:function(){return campN()>=3;},make:function(){var c=scaleCash(2500),s=campHas("sport")||campHas("park");
    return {title:"園區路跑",text:"員工想辦一場繞園區一圈的路跑，連隔壁公司都來報名了。",choices:[
      {t:"辦大一點",sub:"花 "+fmtMoney(c)+"，士氣 +"+(s?8:6)+"、好感 +2",fn:function(){addMoney(-c,"event");mor(s?8:6);dim("like",2);return s?"跑道和湖邊都擠滿了人":"大家在大樓之間繞來繞去";}},
      {t:"自己人跑就好",sub:"士氣 +3，大家會有點累",fn:function(){mor(3);G.staff.forEach(function(x){x.fat=clamp(x.fat+4,0,100);});return "冠軍是平常最安靜的那位同事";}},
      {t:"下次再說",fn:function(){return "";}}]};}},
  {id:"cbird",w:.7,cond:function(){return LOT_KEYS.some(function(k){return G.camp.b[k]&&G.camp.b[k].build&&G.camp.b[k].build.left>4;});},make:function(){var k=LOT_KEYS.filter(function(q){return G.camp.b[q]&&G.camp.b[q].build&&G.camp.b[q].build.left>4;})[0],x=G.camp.b[k],B=x.build,c=scaleCash(3000);
    return {title:"工地來了一窩水鳥",text:campName(k)+"的工地裡，有水鳥築巢，蛋已經生了。",choices:[
      {t:"停工等牠們長大",sub:"多等 7 天，社會形象 +5",fn:function(){if(x.build===B){B.left+=7;B.total+=7;}dim("soc",5);return "工人們自己做了一塊「請小聲」的牌子";}},
      {t:"請專家搬到安全的地方",sub:"花 "+fmtMoney(c)+"，社會形象 +2",fn:function(){addMoney(-c,"event");dim("soc",2);return "水鳥一家搬到新的水池了";}},
      {t:"照常施工",sub:"不花錢，社會形象 −5",fn:function(){dim("soc",-5);return "照片被放上網路，大家不太高興";}}]};}},
  {id:"cfilm",w:.8,cond:function(){return campN()>=4;},make:function(){var c=scaleCash(5000),p=clamp(.35+campNow().star*.1+(campHas("mark")?.15:0),.3,.95);
    return {title:"劇組想借園區拍片",text:"一部科幻片想在園區拍三天，主角會從你們的大樓上跳下來（用替身）。",choices:[
      {t:"免費借，片尾要有公司名字",sub:"爆紅機率約 "+pct(p)+"，品牌大增",fn:function(){if(chance(p)){G.brand=clamp(G.brand+5,0,100);G.fans+=20000;G.rep=clamp(G.rep+2,0,100);return "電影大賣，很多人來找那棟大樓";}G.brand=clamp(G.brand+1,0,100);return "電影沒什麼人看，但劇照很漂亮";}},
      {t:"收場地費",sub:"得到 "+fmtMoney(c),fn:function(){addMoney(c,"event");return "拍攝順利，場地費已經入帳";}},
      {t:"婉拒",sub:"大家專心上班",fn:function(){return "";}}]};}},
  {id:"cfire",w:.7,cond:function(){return campN()>=5;},make:function(){var c=scaleCash(4000);
    return {title:"市政府想借園區辦跨夜晚會",text:"預計會來好幾萬人。市長說園區的夜景很適合。",choices:[
      {t:"全力支援",sub:"花 "+fmtMoney(c)+"，信任 +4、粉絲增加",fn:function(){addMoney(-c,"event");dim("trust",4);G.fans+=15000;G.camp.vt+=30000;return "整座城市都看到你們的大樓亮起來";}},
      {t:"只借停車場",sub:"信任 +1",fn:function(){dim("trust",1);return "晚會在隔壁公園辦得很順利";}},
      {t:"怕吵，不借",sub:"士氣 +1",fn:function(){mor(1);return "大家那天早早回家";}}]};}},
  {id:"cnoise",w:.8,cond:function(){return campNow().bad>0||campHas("fab")||campHas("hall");},make:function(){var c=scaleCash(3500);
    return {title:"附近住戶抗議太吵",text:"晚上十點還聽得到園區的聲音，住戶拉起了布條。",choices:[
      {t:"加裝隔音牆",sub:"花 "+fmtMoney(c)+"，信任 +3",fn:function(){addMoney(-c,"event");dim("trust",3);return "住戶送來一箱自己種的橘子";}},
      {t:"送住戶免費參觀券",sub:campHas("visit")?"好感 +2":"要有訪客中心才有用",fn:function(){if(campHas("visit")){dim("like",2);return "他們帶著孩子來玩了一整天";}dim("like",-2);return "沒有地方可以參觀，大家更生氣了";}},
      {t:"不理會",sub:"好感 −4",fn:function(){dim("like",-4);return "布條又多了兩條";}}]};}},
  {id:"cblack",w:.7,cond:function(){return campN()>=3;},make:function(){var c=scaleCash(4500);
    if(campHas("energy"))return {title:"全區停電，只有你們亮著",text:"附近的變電所壞了，綠能中心的電剛好夠整個園區用。",choices:[
      {t:"開放大廳讓居民充電吹冷氣",sub:"信任 +5、好感 +3",fn:function(){dim("trust",5);dim("like",3);return "大廳變成整區最熱鬧的地方";}},
      {t:"把多的電賣出去",sub:"得到 "+fmtMoney(c),fn:function(){addMoney(c,"event");return "這個月的電費單是負的";}}]};
    return {title:"園區停電",text:"附近的變電所壞了，整個園區一片黑。（有綠能中心就不會停電）",choices:[
      {t:"調發電機來",sub:"花 "+fmtMoney(c)+"，不影響工作",fn:function(){addMoney(-c,"event");return "一小時後燈就亮了";}},
      {t:"讓大家提早下班",sub:"士氣 +2，信任 −2",fn:function(){mor(2);dim("trust",-2);return "有客戶打電話來沒人接";}}]};}},
  {id:"cclass",w:.8,cond:function(){return campN()>=3;},make:function(){var c=scaleCash(1500),s=campHas("school")||campHas("expo");
    return {title:"國小想來校外教學",text:"三個班的小朋友想看看「做遊戲和 App 的地方」。",choices:[
      {t:"安排一整天的行程",sub:"花 "+fmtMoney(c)+"，社會形象 +"+(s?5:3),fn:function(){addMoney(-c,"event");dim("soc",s?5:3);G.camp.vt+=90;return "收到九十張手寫的感謝卡";}},
      {t:"讓工程師帶他們寫程式",sub:"士氣 +2，工程師有點累",fn:function(){mor(2);staffOf("eng").forEach(function(x){x.fat=clamp(x.fat+6,0,100);});return "有個小朋友找到一個真的錯誤";}},
      {t:"最近太忙了",fn:function(){return "";}}]};}}
);

/* ---------- 成就 ---------- */
var ACH_CAMP=[["cp1","有自己的土地","買下第一塊園區土地",function(){return !!G.camp.z.core;}],["cp3","整片都是我們的","買下園區全部三塊地",function(){return CZ_KEYS.every(function(z){return G.camp.z[z];});}],["cp14","寸土寸金","園區每一塊地都蓋好大樓",function(){return campN()>=LOT_KEYS.length;}],
  ["cpl6","好鄰居協會","同時有 6 組園區搭配",function(){return campNow().good>=6;}],["cplall","都市計畫大師","發現所有園區搭配",function(){return CL_KEYS.every(function(k){return G.camp.seen[k];});}],["cps3","三星園區","園區升到 3 顆星",function(){return campNow().star>=3;}],["cps5","五星園區","園區升到 5 顆星",function(){return campNow().star>=5;}],
  ["cpv1","人山人海","園區累積 100 萬位訪客",function(){return G.camp.vt>=1e6;}],["cpg5","綠色工地","有 5 棟大樓使用綠建材",function(){return LOT_KEYS.filter(function(k){return G.camp.b[k]&&G.camp.b[k].g&&G.camp.b[k].lv;}).length>=5;}],["cpm","世界地標","完成園區地標",function(){return campHas("mark");}],["cpw","大樓裡的燈","有 60 位員工在園區大樓上班",function(){return G.staff.filter(function(s){return s.camp;}).length>=60;}]];
ACH_CAMP.forEach(function(a){ACH.push([a[0],a[1],a[2],0]);});
function checkAchCamp(){ACH_CAMP.forEach(function(a){if(!G.ach[a[0]]){var ok=false;try{ok=a[3]();}catch(e){}if(ok)unlock(a[0]);}});}

/* ---------- 顧問 ---------- */
var _cAdvisors=advisors;advisors=function(){
  var o=_cAdvisors(),C=G.camp,z=CZ_KEYS.filter(function(q){return !C.z[q]&&G.stage>=CZ[q].stage;})[0];
  function add(who,t,why,eff){o.push({who:who,t:t,why:why,eff:eff,tab:"office",view:"camp",lv:1});}
  if(z&&!landBlock(z)&&G.money>CZ[z].cost*2)add("營運長","可以買下園區"+CZ[z].name,"現金夠付 "+fmtMoney(CZ[z].cost),"多 "+LOT_KEYS.filter(function(k){return LOTS[k].z===z;}).length+" 塊地可以蓋大樓");
  if(!Object.keys(C.b).length)return o.sort(function(a,b){return b.lv-a.lv;});
  var n=campNow(),b=n.links.filter(function(l){return l.bad;})[0],e=LOT_KEYS.filter(function(k){return campSeats(k)-campStaff(k).length>=8;})[0],ns=seatedStaff().filter(function(s){return !s.seat;}).length;
  if(b)add("營運長","園區的"+campName(b.q)+"太吵了","旁邊是"+campName(b.a===b.q?b.b:b.a),"這棟效果 −15%，可以對調位置");
  if(e&&(ns>0||campStaff(e).length===0))add("人資長",campName(e)+"還有 "+(campSeats(e)-campStaff(e).length)+" 個空位",ns?"總部有 "+ns+" 人沒座位":"整棟都是空的","專長對的人過去，產出會提升");
  if(C.lost>1500)add("行銷長","園區擠不進去了","昨天有 "+fmtNum(C.lost)+" 人進不來","擴建訪客中心或蓋交通轉運站，可以接待更多人");
  return o.sort(function(x,y){return y.lv-x.lv;});
};

/* ---------- 存檔 ---------- */
var _cDefaults=stateDefaults;stateDefaults=function(){var o=_cDefaults();o.camp={z:{},b:{},seen:{},spec:{},star:0,open:0,free:0,vt:0,vm:0,vl:0,vd:0,lost:0,ms:0};return o;};
var _cMigrate=migrate;migrate=function(o){
  var isO=function(x){return x&&typeof x==="object"&&!Array.isArray(x);},has=function(q,k){return Object.prototype.hasOwnProperty.call(q,k);};
  if(!isO(o.camp))delete o.camp;else ["z","b","seen","spec"].forEach(function(k){if(!isO(o.camp[k]))o.camp[k]={};});
  o=_cMigrate(o);var C=o.camp,D=stateDefaults().camp,cnt={};
  Object.keys(D).forEach(function(k){if(typeof D[k]==="number"){var n=Number(C[k]);C[k]=isFinite(n)&&n>0?n:0;}else if(!C[k])C[k]=D[k];});
  C.open=clamp(Math.floor(C.open),0,2);C.free=C.free?1:0;C.star=clamp(Math.floor(C.star),0,5);C.ms=clamp(Math.floor(C.ms),0,CVM.length);
  Object.keys(C.z).forEach(function(z){if(!has(CZ,z)||!C.z[z])delete C.z[z];});
  Object.keys(C.b).forEach(function(k){
    var x=C.b[k],T=isO(x)&&has(CB,x.t)&&CB[x.t];if(!T||!has(LOTS,k)||k===HQ_LOT||!C.z[LOTS[k].z]||(cnt[x.t]=(cnt[x.t]||0)+1)>T.max||T.one&&!has(MARKS,x.s)){delete C.b[k];return;}
    var m=T.one?1:3;x.lv=clamp(Math.floor(Number(x.lv))||0,0,m);x.g=x.g?1:0;
    if(x.build&&(!isO(x.build)||!(x.build.left>0)||!isFinite(x.build.total)||x.build.to!==x.lv+1||x.build.to>m))x.build=null;if(!x.build){x.build=null;if(!x.lv)x.lv=1;}
  });
  var u={};o.staff.forEach(function(s){var x=s.camp&&typeof s.camp==="string"&&has(C.b,s.camp)?C.b[s.camp]:null,T=x&&CB[x.t];if(!T||!T.seats||!x.lv||s.site||s.remote||(u[s.camp]=(u[s.camp]||0)+1)>T.seats[x.lv])s.camp=null;});
  return o;
};
var _cExtDay=extDay;extDay=function(wk){campDay();_cExtDay(wk);};
var _cMonthPre=extMonthPre;extMonthPre=function(){campMonth();_cMonthPre();};

/* 共用的事件到這裡都登記完了，加上行業自己的，照設定檔排好 */
cfgEvents("soft",EVENTS);
