"use strict";
/* ================= 八種背景的加成、七個新劇本的規則、時代變冷 ================= */
/* ---------- 背景 ---------- */
lineWrap("build","init",function(L){L.safe=Math.max(L.safe||0,sty("safe",0));});
lineWrap("talent","init",function(L){var f=sty("fans",0),a;if(!f)return;if(!L.art.length){a=newArtist(f,{ta:46,tr:60});a.until=G.day+672;L.art.push(a);}a=L.art[0];a.fans=Math.max(a.fans,f);a.f0=a.fans;a.tr=clamp(a.tr+15,0,100);});
lineWrap("aico","init",function(L){L.racks+=sty("gpu",0);});
lineWrap("inn","init",function(L){L.rooms+=sty("room",0);});
lineWrap("edu","init",function(L){if(L.cls.length)L.cls[0].st=Math.min(25,L.cls[0].st+sty("cls",0));});
var _s8Come=eduCome;eduCome=function(L,s,how,star){return _s8Come(L,s,how,star)+(L.term===0&&!L.cls.length?sty("cls",0):0);};
var _s8Roll=rollWeather;rollWeather=function(){var n=sty("wxn",0),f=G.biz&&G.biz.fc;if(n&&f&&bizKeys().length&&usesWx()){while(f.length<4+n){_bRoll();f.push(G.wx);}}_s8Roll();};
var _s8Shop=shopCost;shopCost=function(t){var c=_s8Shop(t),L=bizL("food");return L&&L.shops.length===1?Math.round(c*sty("shop2",1)/100)*100:c;};
var _s8Film=filmStart;filmStart=function(g,s,f,c,x){var e=_s8Film(g,s,f,c,x),L=bizL("film");if(!e&&L.cur)L.cur.qx+=sty("film",0);return e;};
var _s8Pay=bizPay;bizPay=function(k,v,t){_s8Pay(k,v>0?v*sty("bizc",1):v,t);};
function y1Mul(){return G.year===1?sty("y1",1):1;}
var _s8Inc=bizInc;bizInc=function(k,v,raw,t){return _s8Inc(k,v>0?v*y1Mul():v,raw,t);};
var _s8Add=addOffer;addOffer=function(z,id){
  var n=G.offers.length;_s8Add(z,id);var o=G.offers[n],T;if(!o)return;T=TPL[o.tpl]||{};var m=y1Mul(),q=sty("tech",1);if(q!==1&&!T.biz&&o.need&&(o.need.tech||0)>=projTotal(o)*.5)m*=q;if(m!==1)o.pay=Math.round(o.pay*m/100)*100;
};
var _s8Trust=trustAdd;trustAdd=function(n,v){_s8Trust(n,v>0?v*sty("trust",1):v);};
var _s8Lead=leadCost;leadCost=function(i){return _s8Lead(i)*sty("lead",1);};
var _s8Rest=restAdd;restAdd=function(){return _s8Rest()+sty("rest",0);};
var _s8War=warMods;warMods=function(a,b,c,d){var l=_s8War(a,b,c,d),v=sty("war",0);if(v)l.push(["退役選手的經驗",v]);return l;};
lineWrap("esport","week",function(L){if(sty("form",0))L.pl.forEach(function(p){p.fm=clamp(p.fm+(62-p.fm)*.12,5,100);});});
var _s8Grow=growMult;growMult=function(s){return _s8Grow(s)*(G.day-s.hired<336?sty("grow",1):1);};
KNEW.push(function(){if(G.style==="innkeep")G.bdim.like=clamp(G.bdim.like+5,0,100);});
KDAY.push(function(){
  var r=sty("res",1),d;if(r!==1){d=G.research.rp-(G.flags.rpv||0);if(d>0)G.research.rp=Math.max(0,G.research.rp+d*(r-1));G.flags.rpv=G.research.rp;}
});

/* ---------- 時代變冷 ---------- */
function eraCold(k){return !!(G.era&&(ERA_COLD[eraId()]||[]).indexOf(k)>=0);}
var _s8Mul=bizMul;bizMul=function(k){return _s8Mul(k)*(eraCold(k)?.93:1);};

/* ---------- 新劇本 ---------- */
var _s8Scen=applyScenario;applyScenario=function(S){
  _s8Scen(S);(S.lines||(S.line?[S.line]:[])).forEach(function(k){
    var L=G.biz.lines[k]=newLine(k,true);if(!G.biz.main)G.biz.main=k;if(S.line){G.co=k;}memoClear();BIZ[k].team.forEach(function(r){if(!staffOf(r).length||S.line&&staffOf(r).length<2){var s=newStaff(r,irand(42,52),{age:irand(24,36)});fillStaff(s);s.mor=75;G.staff.push(s);}});addOffer(0,BIZ[k].first);
  });
  if(S.id==="faded"){
    var T=bizL("talent");T.lv=3;T.xp=BIZ_XP[2];T.art=[];[26e3,21e3,17e3,14e3,11e3].forEach(function(f,i){var a=newArtist(f,{ta:58,tr:44});a.g=["music","fun","look","fit","know"][i];a.rk=TPER[a.g].r;a.en=14;a.st=26;a.until=G.day+1344;a.cut=.35;T.art.push(a);});tgMake(T.art.map(function(a){return a.id;}));T.gp[0].n="七月合唱團";T.gp[0].b=34;
  }
  if(S.lines||S.line){
    bizDuty();memoClear();refreshCands();assignSeats();
    if(seatNeed().length){var m=G.money,f=JSON.stringify(G.fin);G.money=1e6;seatGo();G.money=m;G.fin=JSON.parse(f);SP.undo.length=0;memoClear();}      // 開局的座位先備好，不扣錢
  }
};
var _s8Cap=lineCap;lineCap=function(){return scIs("allsorts")?8:scIs("onething")?1:_s8Cap();};
var _s8Xp=bizXp;bizXp=function(k,x){var L=bizL(k);if(scIs("allsorts")&&L){if(L.lv>=3)return;x=Math.min(x,Math.max(0,BIZ_XP[3]-1-L.xp)/1.1);}_s8Xp(k,x);};
/* 機櫃的價錢：算力寒冬變三倍 */
(function(){var c=RACK.cost;Object.defineProperty(RACK,"cost",{enumerable:true,get:function(){return scIs("gpucold")?c*3:c;}});})();
KDAWN.push(function(){var S=scenOf();if(S&&S.until&&G.scen.st==="on"&&(G.year>1||G.month>S.until)){var ok=S.test();G.scen.st=ok?"win":"fail";chron("劇本「"+S.name+"」"+(ok?"完成！":"沒有達成"),"stage");G.queue.push({type:"scen",win:ok,id:S.id});if(HOOK.scen)HOOK.scen(S.id,ok);}});
/* 成名的人：第一次到 10 萬粉絲 */
lineWrap("talent","week",function(L){L.art.forEach(function(a){if(!a.fam&&a.fans>=1e5){a.fam=1;kitStat("famous");}});});
