"use strict";
/* ================= 餐飲和農場：左邊分頁的規則 =================
   只管新開的餐飲、農場（L.v2=1）。內容在 data-ff.js，畫面在 ui-ff.js。
   所有紀錄都放在 L.ff 裡面，舊存檔沒有的話 ffFix 會補一份新的：
   pt 意見或紀錄、cur 正在做的升級、done 做好的升級、mk 商標、ct 認證到期日、ctW 評審日、nb 附近同業、nn 消息、su 供應商、ne 談到的折扣、nd 上次談的日子、
   tag 品牌定位、tagD 換定位的日子、mv 競爭手段到哪天、mvD 哪天做的、gd 招牌菜或加工品、heat 排隊熱度、ig 食材價格、
   ac 通路客戶 {o 忠誠度、w 供貨幾週、l 上次談的日子}、raw 加工原料、cr／crl 這個月和上個月的作物成績 [批數, 收入, 品質總和]、hi 行情紀錄、pf 契作農家、pfD 上次簽約 */
function ffK(){var k=v2co();return FF[k]?k:"";}
function ffL(){var k=ffK(),L=k&&v2L(k);return L&&L.ff?L:null;}
function ffInit(k,L){
  var D=FF[k],X=L.ff={pt:0,cur:null,done:{},mk:[],ct:{},ctW:{},nb:[],nn:[],su:{},ne:{},nd:{},tag:"none",tagD:-99,mv:{},mvD:{},gd:[],heat:0,ig:{},ac:{},raw:0,cr:{},crl:{},hi:{},pf:0,pfD:-99};
  Object.keys(D.su).forEach(function(s){X.su[s]=1;X.ne[s]=0;X.nd[s]=-99;});if(k==="food")FFING_KEYS.forEach(function(g){X.ig[g]=1;});
  X.nb=D.nb.map(function(b){return {n:b.n,t:b.t,p:b.p,rv:b.rv,s:b.s,d:b.d,rel:10,pact:0,war:0,seen:-99};});
}
function ffFix(k,L){
  var D=FF[k],Z={},X;ffInit(k,Z);Z=Z.ff;if(!isObj(L.ff)){L.ff=Z;return;}X=L.ff;
  ["done","ct","ctW","su","ne","nd","mv","mvD","ig","ac","cr","crl","hi"].forEach(function(f){if(!isObj(X[f]))X[f]=Z[f];});["mk","nb","nn","gd"].forEach(function(f){if(!Array.isArray(X[f]))X[f]=Z[f];});
  X.pt=numOr(X.pt,0,0);X.heat=numOr(X.heat,0,0,100);X.raw=numOr(X.raw,0,0);X.pf=Math.floor(numOr(X.pf,0,0,99));X.pfD=numOr(X.pfD,-99);X.tagD=numOr(X.tagD,-99);if(!D.tag[X.tag])X.tag="none";
  Object.keys(X.done).forEach(function(t){if(!D.tree[t]||!X.done[t])delete X.done[t];});if(!D.tree[X.cur]||X.done[X.cur])X.cur=null;
  X.mk=X.mk.filter(function(m,i,a){return isObj(m)&&D.mk[m.k]&&a.map(function(x){return x&&x.k;}).indexOf(m.k)===i;});X.mk.forEach(function(m){m.d=numOr(m.d,0);m.ok=m.ok?1:0;});
  [X.ct,X.ctW].forEach(function(o){Object.keys(o).forEach(function(c){if(!D.ct[c]||typeof o[c]!=="number"||!isFinite(o[c]))delete o[c];});});[X.mv,X.mvD].forEach(function(o){Object.keys(o).forEach(function(c){if(!D.mv[c]||typeof o[c]!=="number"||!isFinite(o[c]))delete o[c];});});
  Object.keys(D.su).forEach(function(s){if(!D.su[s].o[X.su[s]])X.su[s]=1;X.ne[s]=numOr(X.ne[s],0,0,.15);X.nd[s]=numOr(X.nd[s],-99);});
  X.nb=X.nb.filter(function(b){return isObj(b)&&typeof b.n==="string";});if(!X.nb.length)X.nb=Z.nb;X.nb.forEach(function(b){b.p=numOr(b.p,1,.4,3);b.rv=numOr(b.rv,58,20,98);if(!D.nbS[b.s])b.s="plain";b.rel=numOr(b.rel,10,-50,100);["pact","war"].forEach(function(f){b[f]=numOr(b[f],0,0);});b.seen=numOr(b.seen,-99);if(typeof b.t!=="string")b.t=D.nbK[b.s];if(typeof b.d!=="string")b.d="";});
  X.nn=X.nn.filter(function(n){return isObj(n)&&typeof n.t==="string";}).slice(0,8);X.nn.forEach(function(n){n.d=numOr(n.d,0);});
  X.gd=X.gd.filter(function(g,i,a){return isObj(g)&&(k==="food"?DISH[g.k]:D.gd[g.k])&&a.map(function(x){return x&&x.k;}).indexOf(g.k)===i;});X.gd.forEach(function(g){if(["prep","trial","live"].indexOf(g.st)<0)g.st="live";g.d=numOr(g.d,0);g.q=numOr(g.q,55,5,99);["n","ln","v"].forEach(function(f){g[f]=numOr(g[f],0);});if(g.u!==undefined)g.u=numOr(g.u,-99);});
  if(k==="food")FFING_KEYS.forEach(function(g){X.ig[g]=numOr(X.ig[g],1,.6,1.6);});
  else{Object.keys(X.ac).forEach(function(a){var x=X.ac[a];if(!D.ac[a]||!isObj(x)){delete X.ac[a];return;}x.o=numOr(x.o,0,0,100);x.w=numOr(x.w,0,0);x.l=numOr(x.l,-99);});[X.cr,X.crl].forEach(function(o){Object.keys(o).forEach(function(c){if(!CROP[c]||!Array.isArray(o[c]))delete o[c];else o[c]=[0,1,2].map(function(i){return numOr(o[c][i],0,0);});});});
    Object.keys(X.hi).forEach(function(c){if(!CROP[c]||!Array.isArray(X.hi[c]))delete X.hi[c];else X.hi[c]=X.hi[c].slice(-12).map(function(v){return numOr(v,1,.3,2.5);});});}
}
FF_KEYS.forEach(function(k){
  var a=IN2[k].init,b=IN2[k].fix;IN2[k].init=function(L){a(L);ffInit(k,L);};IN2[k].fix=function(L){b(L);ffFix(k,L);};
});

/* ================= 效果：每一個來源的 e 加在一起 ================= */
var FFPROG={food:{review:{q:1.5,cook:-.02},ship:{cook:.05,rv:-1},audit:{insp:.05},talk:{want:.015},fail:{waste:-.1},propose:{pt:.12}},farm:{review:{q:2,sp:-.02},ship:{sp:.03,q:-1.5},audit:{insp:.05},talk:{v:.01},fail:{loss:-.01},propose:{pt:.12}}};
var FFPOSE={food:{inno:{pt:.15,fcost:.02},ent:{want:-.03},plat:{cut:-.03},lux:{chk:.08,want:-.06}},farm:{inno:{pt:.15,seed:.05},ent:{v:-.02},plat:{room:4},lux:{v:.06,room:-3}}};
function ffSum(){
  var L=ffL(),o={};if(!L)return o;var k=ffK(),D=FF[k],X=L.ff;function add(e,m){for(var f in e)o[f]=(o[f]||0)+e[f]*(m||1);}
  Object.keys(X.done).forEach(function(t){add(D.tree[t].e);});X.mk.forEach(function(m){if(m.ok)add(D.mk[m.k].e);});Object.keys(X.ct).forEach(function(c){add(D.ct[c].e);});
  Object.keys(D.su).forEach(function(s){add(D.su[s].o[X.su[s]][3]);});var T=D.tag[X.tag];if(!T.need||!T.need(L))add(T.e);Object.keys(X.mv).forEach(function(m){if(X.mv[m]>G.day)add(D.mv[m].e);});
  add(D.pact,Math.min(3,X.nb.filter(function(b){return b.pact>0;}).length));
  if(k==="food")ffLive(L).forEach(function(g){if(L.menu.indexOf(g.k)>=0)add({want:.02,chk:.01},g.q/60);});else Object.keys(X.ac).forEach(function(a){if(X.ac[a].o>0){add(D.ac[a].e);add({room:D.ac[a].room});}});
  if(!swOn()){var P=FFPROG[k],c=cd("qual");Object.keys(G.progs).forEach(function(p){if(G.progs[p]&&P[p])add(P[p]);});if(FFPOSE[k][G.posi])add(FFPOSE[k][G.posi]);add(k==="food"?{q:1.5,cook:-.03}:{q:1.5,sp:-.02},c);}
  return o;
}
function ffE(f){return ffK()?dayMemo("ffe",ffSum)[f]||0:0;}
/* 一項效果寫成字 */
function ffTxt(e){return Object.keys(e).map(function(f){var T=FFT[f],v=e[f];return (f==="q"&&ffK()==="food"?"味道":T[0])+" "+(v>0?"+":"−")+(T[1]?+(Math.abs(v)*100).toFixed(1)+"%":Math.abs(v));}).join("、");}

/* ================= 小工具 ================= */
function ffU(v){return Math.max(100,Math.round(n4Cost(v*opsMul(.6))/50)*50);}
function ffDone(L,t){return !!(L&&L.ff&&L.ff.done[t]);}
function ffLive(L){return L&&L.ff?L.ff.gd.filter(function(g){return g.st==="live";}):[];}
function ffMk(L,k){return L.ff.mk.some(function(m){return m.k===k&&m.ok;});}
function ffMkN(L){return L.ff.mk.filter(function(m){return m.ok;}).length;}
function ffSoil(L){return L.f&&L.f.length?sum(L.f,function(f){return f.so;})/L.f.length:0;}
function ffNews(L,t){L.ff.nn.unshift({d:G.day,t:t});if(L.ff.nn.length>8)L.ff.nn.length=8;}
function ffGdName(k){return ffK()==="food"?DISH[k][0]:FF.farm.gd[k].n;}
/* 供應商的成本倍數（含談到的折扣） */
function ffSu(s){var L=ffL();return L?FF[ffK()].su[s].o[L.ff.su[s]][1]*(1-L.ff.ne[s]):1;}

/* ================= 升級 ================= */
function ffPtDay(L){
  var a;if(ffK()==="food"){var g=L.t?L.t.lu.g+L.t.di.g:0;a=.4+.55*Math.sqrt(g*.13)*(.7+.35*covOf("srv"))+.4*cov("smgr");}else a=.4+.5*Math.sqrt(L.f.length)*(.6+.4*covOf("cul"))+.4*cov("farmgr");
  return a*(1+ffE("pt"))*(swOn()?1:1+charPerk("prof",.05)+campNow().rp);
}
function ffTreeCost(t){return ffU(FF[ffK()].tree[t].c);}
function ffTreeBlock(L,t){var D=FF[ffK()].tree,T=D[t];if(!T)return "";if(L.ff.done[t])return "做好了";if(L.ff.cur===t)return "正在做";if(L.ff.cur)return "一次只能做一項";if(T.need&&!L.ff.done[T.need])return "先完成「"+D[T.need].n+"」";return G.money<ffTreeCost(t)?"資金不足":"";}
function ffTreeGo(t){var L=ffL();if(!L||!FF[ffK()].tree[t])return "";var e=L.open?ffTreeBlock(L,t):"先開張";if(e)return e;bizPay(ffK(),ffTreeCost(t),FF[ffK()].lab);L.ff.cur=t;ffTreeEnd(L);return "";}
function ffTreeEnd(L){
  var k=ffK(),c=L.ff.cur,T=FF[k].tree[c];if(!T||L.ff.pt<T.pt)return;L.ff.pt-=T.pt;L.ff.done[c]=1;L.ff.cur=null;memoClear();bizXp(k,2+T.pt/40);G.stats.ffIn=(G.stats.ffIn||0)+1;
  HOOK.log(FF[k].lab+"「"+T.n+"」完成了："+ffTxt(T.e),"good");HOOK.sfx("good");chron("完成「"+T.n+"」","tech");
}

/* ================= 商標和認證 ================= */
function ffMkCost(m){return ffU(FF[ffK()].mk[m].c);}
function ffMkBlock(L,m){var M=FF[ffK()].mk[m];if(L.ff.mk.some(function(x){return x.k===m;}))return "已經申請了";var e=M.need?M.need(L):"";return e||(G.money<ffMkCost(m)?"資金不足":"");}
function ffMkGo(m){var L=ffL();if(!L||!FF[ffK()].mk[m])return "";var e=ffMkBlock(L,m);if(e)return e;bizPay(ffK(),ffMkCost(m),"商標");L.ff.mk.push({k:m,d:G.day+28,ok:0});HOOK.log("送出「"+FF[ffK()].mk[m].n+"」的申請，28 天後會有結果","");return "";}
function ffCtOk(L,c){return FF[ffK()].ct[c].get(L).every(function(q){return q[1];});}
function ffCtBlock(L,c){
  var C=FF[ffK()].ct[c];if(L.ff.ctW[c])return "評審中，還有 "+Math.max(1,L.ff.ctW[c]-G.day)+" 天";if(L.ff.ct[c]&&L.ff.ct[c]-G.day>56)return "還有效，到期前兩個月可以複評";
  if(!ffCtOk(L,c))return "條件還沒達成";return G.money<ffU(C.c)?"資金不足":"";
}
function ffCtGo(c){var L=ffL(),C=L&&FF[ffK()].ct[c];if(!C)return "";var e=ffCtBlock(L,c);if(e)return e;bizPay(ffK(),ffU(C.c),"認證");L.ff.ctW[c]=G.day+C.day;HOOK.log("送出「"+C.n+"」的申請，"+C.day+" 天後評審","");return "";}
var FFCT_DAYS=672;
function ffCtDay(L){
  var D=FF[ffK()].ct,X=L.ff;
  Object.keys(X.ctW).forEach(function(c){
    if(X.ctW[c]>G.day)return;delete X.ctW[c];var C=D[c],first=!X.ct[c];if(!ffCtOk(L,c)){HOOK.log("「"+C.n+"」這次沒有通過，條件要維持到評審那一天","bad");return;}
    X.ct[c]=G.day+FFCT_DAYS;memoClear();if(first){if(C.rep)G.rep=clamp(G.rep+C.rep,0,100);if(C.soc)G.bdim.soc=clamp(G.bdim.soc+C.soc,0,100);chron("拿到「"+C.n+"」","stage");}HOOK.log("拿到「"+C.n+"」！兩年內有效","good");HOOK.sfx("fanfare");
  });
  Object.keys(X.ct).forEach(function(c){var left=X.ct[c]-G.day;if(left===56)HOOK.log("「"+D[c].n+"」兩個月後到期，記得申請複評","warn");if(left<=0){delete X.ct[c];memoClear();HOOK.log("「"+D[c].n+"」到期了，加成停止","bad");}});
}

/* ================= 供應商 ================= */
function ffSuSet(s,i){var L=ffL(),S=L&&FF[ffK()].su[s];if(!S||!S.o[i]||L.ff.su[s]===+i)return "";L.ff.su[s]=+i;L.ff.ne[s]=0;return "";}
function ffNegP(L,s){return clamp(.3+.4*cov(FF[ffK()].su[s].out)*(ffK()==="food"?1:0)+(ffK()==="farm"?.35*covOf(FF.farm.su[s].out):0)+G.brand/300,.2,.85);}
function ffNegBlock(L,s){return G.day-L.ff.nd[s]<56?"還要 "+(56-(G.day-L.ff.nd[s]))+" 天才能再談":L.ff.ne[s]>=.145?"已經談到最低了":"";}
function ffNeg(s){var L=ffL(),S=L&&FF[ffK()].su[s];if(!S)return "";var e=ffNegBlock(L,s);if(e)return e;L.ff.nd[s]=G.day;own(function(){var n=S.o[L.ff.su[s]][0];if(chance(ffNegP(L,s))){L.ff.ne[s]=Math.min(.15,L.ff.ne[s]+rand(.03,.06));HOOK.log(n+"答應算便宜一點，現在 −"+pct(L.ff.ne[s]),"good");}else HOOK.log(n+"說：「現在什麼都漲，我也沒辦法。」","");});return "";}

/* ================= 品牌定位 ================= */
function ffTagBlock(L,t){return L.ff.tag===t?"現在就是這個":G.day-L.ff.tagD<84?"還要 "+(84-(G.day-L.ff.tagD))+" 天才能換":G.money<ffU(900)&&t!=="none"?"資金不足":"";}
function ffTagGo(t){var L=ffL();if(!L||!FF[ffK()].tag[t])return "";var e=ffTagBlock(L,t);if(e)return e;if(t!=="none")bizPay(ffK(),ffU(900),"換招牌和菜單");L.ff.tag=t;L.ff.tagD=G.day;HOOK.log("品牌定位改成「"+FF[ffK()].tag[t].n+"」","");return "";}

/* ================= 招牌菜和加工品：開發 → 試賣兩週 → 決定 ================= */
function ffGdCap(L){return ffK()==="food"?Math.min(4,1+L.lv):2+L.lv;}
function ffGdInfo(k){return ffK()==="food"?{n:DISH[k][0],c:380+DISH[k][2]*120,day:5+DISH[k][1]}:FF.farm.gd[k];}
function ffGdCost(k,ef){return ffU(ffGdInfo(k).c*FFEF[ef][1]);}
function ffGdBlock(L,k,ef){
  if(!L.open)return "先開張";if(L.ff.gd.some(function(g){return g.k===k;}))return "已經在做了";var X=ffGdInfo(k),n=X.need?X.need(L):"";if(n)return n;if(ffK()==="food"&&L.menu.indexOf(k)<0)return "先放上菜單";
  if(L.ff.gd.length>=ffGdCap(L))return "現在最多 "+ffGdCap(L)+" 種，事業升級可以再多";return G.money<ffGdCost(k,ef||0)?"資金不足":"";
}
function ffGdSkill(){return ffK()==="food"?(roleSkill("hchef")-45)*.35+cov("rdchef")*10+Math.min(8,roomLvSum("rdkit")*4):(roleSkill("agron")-45)*.25+(covOf("har")-.6)*12+Math.min(8,roomLvSum("procs")*4);}
function ffGdGo(k,ef){
  var L=ffL();ef=+ef;if(!L||!FFEF[ef]||!(ffK()==="food"?DISH[k]:FF.farm.gd[k]))return "";var e=ffGdBlock(L,k,ef);if(e)return e;var X=ffGdInfo(k);bizPay(ffK(),ffGdCost(k,ef),ffK()==="food"?"試做招牌菜":"試做加工品");
  var q=own(function(){return clamp(46+FFEF[ef][2]+ffGdSkill()+gauss()*7,12,96);});L.ff.gd.push({k:k,st:"prep",d:G.day+X.day,q:Math.round(q),n:0,ln:0,v:0});HOOK.log("開始試做「"+X.n+"」，"+X.day+" 天後試賣","");return "";
}
function ffGd(L,k){return L&&L.ff.gd.filter(function(g){return g.k===k;})[0];}
function ffGdUpCost(g){return ffU(ffGdInfo(g.k).c*.4);}
function ffGdUp(k){var L=ffL(),g=ffGd(L,k);if(!g||g.st==="prep")return "";if(g.q>=92)return "已經很好了";if(G.day-(g.u===undefined?-99:g.u)<14)return "兩週才能改一次";var c=ffGdUpCost(g);if(G.money<c)return "資金不足";bizPay(ffK(),c,"改良");g.u=G.day;g.q=clamp(g.q+own(function(){return irand(8,14);}),5,96);if(g.st==="trial")g.d=G.day+7;return "";}
function ffGdLive(k){var L=ffL(),g=ffGd(L,k);if(!g||g.st!=="trial")return "";g.st="live";g.d=G.day;memoClear();bizXp(ffK(),1.5);G.stats.ffGd=(G.stats.ffGd||0)+1;ffNews(L,"你們推出「"+ffGdName(k)+"」");HOOK.log("「"+ffGdName(k)+"」正式推出","good");return "";}
function ffGdOff(k){var L=ffL();if(L)L.ff.gd=L.ff.gd.filter(function(g){return g.k!==k;});return "";}
/* 一天大約賣幾份、一份多少錢 */
function ffGdUnit(k){return FF.farm.gd[k].p*opsMul(.6);}
function ffGdN(L,g){
  var X=FF.farm.gd[g.k];if(X.need&&X.need(L)&&g.st!=="prep"&&g.k!=="gift")return 0;
  return X.n0*.8*Math.pow(g.q/60,1.2)*clamp(L.rv/60,.5,1.5)*Math.sqrt(Math.max(1,L.f.length)/6)*(X.mo?X.mo.indexOf(G.month)>=0?1.9:.7:1)*(1+ffE("proc"))*(1+.25*cov("fsale"))*(roomsOf("stall").length?1.15:1)*(g.st==="trial"?.5:1);
}
function ffGdDay(L){
  var X=L.ff;
  if(ffK()==="food"){var t=L.t;if(t)X.gd.forEach(function(g){if(g.st!=="prep"&&L.menu.indexOf(g.k)>=0)g.n+=(t.lu.g+t.di.g)*clamp(.16*g.q/60,.05,.3)*(g.st==="trial"?.5:1);});return;}
  var l=X.gd.filter(function(g){return g.st!=="prep";}),need=sum(l,function(g){return ffGdN(L,g)*FF.farm.gd[g.k].raw;}),f=need>0?Math.min(1,X.raw/need):0,a=0,b=0;
  l.forEach(function(g){var G1=FF.farm.gd[g.k],n=ffGdN(L,g)*f,u=ffGdUnit(g.k);X.raw=Math.max(0,X.raw-n*G1.raw);g.n+=n;g.v+=n*u*(1-G1.cost);a+=n*u;b+=n*u*G1.cost;});
  if(a>0){bizInc("farm",a,false,"加工品");bizPay("farm",b,"包材和人工");L.m.r+=a;L.m.x+=b;}
}
ASK.fftrial={safe:0,rush:0,title:function(a){return "「"+(ffK()?ffGdName(a.ref.k):"")+"」試賣兩週了";},
  text:function(a,L){var g=ffGd(L.ff?L:null,a.ref.k);if(!g)return "這一項已經停了。";var X=ffK()==="farm"&&FF.farm.gd[g.k],ok=g.q>=60;return "客人平均給 "+Math.round(g.q)+" 分。有人說：「"+(X?ok?X.good:X.bad:(ok?FFSAY.good:FFSAY.bad)[a.id%4])+"。」";},
  ch:function(a,L){
    var k=a.ref.k,g=ffGd(L.ff?L:null,k);if(!L.v2||!g||g.st!=="trial")return IND_NO;
    return [{t:"正式推出",sub:g.q>=60?"客人喜歡，可以放心賣":"評價普通，效果會比較小",fn:function(){ffGdLive(k);return "門口多了一張新的海報";}},{t:"再改一改",sub:"花 "+fmtMoney(ffGdUpCost(g))+"，品質 +8～14，再試一週",fn:function(){return ffGdUp(k)||"大家圍著桌子，又試做了一次";}},{t:"先不做了",sub:"試做的錢不會退",fn:function(){ffGdOff(k);return "食譜夾回筆記本，也許明年再試";}}];}};

/* ================= 附近的同業 ================= */
function ffVal(rv,p){return rv/Math.pow(p,.5);}
function ffOurP(L){return ffK()==="food"?FD_PRICE[L.pr][1]*(1+ffE("chk")):L.ch===2?1.15:L.how===2&&indLic("org")?1.2:1;}
function ffNbP(b){return b.p*(b.war>0?.82:1);}
/* 我們跟附近比起來的吸引力，1 是差不多 */
function ffRival(L){
  var X=L.ff;if(!X||!X.nb.length)return 1;var v=sum(X.nb,function(b){return ffVal(b.rv,ffNbP(b));})/X.nb.length,r=ffVal(L.rv,ffOurP(L))/v-1;
  return ffK()==="food"?clamp(1+r*.22,.9,1.08):clamp(1+r*.1,.96,1.04);
}
function ffRank(L){return 1+L.ff.nb.filter(function(b){return b.rv>L.rv;}).length;}
function ffNaCost(L,b,a){return a==="look"?ffU(90*b.p):a==="eat"?ffU(180):0;}
function ffNaBlock(L,b,a){
  if(!b)return "這家已經不在了";if(a==="look"&&G.day-b.seen<28)return "這個月去過了";if(a==="eat"&&b.rel>=60)return "你們已經很熟了";
  if(a==="pact")return b.pact>0?"已經約好了":b.rel<30?"關係到 30 才願意":L.ff.nb.filter(function(x){return x.pact>0;}).length>=3?"最多跟三家約定":L.rv<b.rv-15?"他們覺得你們的評價還不夠好":"";return G.money<ffNaCost(L,b,a)?"資金不足":"";
}
function ffNaGo(i,a){
  var L=ffL(),b=L&&L.ff.nb[i];if(!L||!FF[ffK()].na[a])return "";var e=ffNaBlock(L,b,a),c;if(e)return e;c=ffNaCost(L,b,a);if(c)bizPay(ffK(),c,"和同業往來");
  if(a==="look"){b.seen=G.day;L.ff.pt+=6;b.rel=clamp(b.rel+3,-50,100);}else if(a==="eat")b.rel=clamp(b.rel+15,-50,100);else{b.pact=12;b.war=0;ffNews(L,"你們和"+b.n+"約好互相幫忙");}return "";
}
function ffNbWeek(L){own(function(){
  var k=ffK(),D=FF[k],X=L.ff;
  X.nb.forEach(function(b){
    b.rv=clamp(b.rv+(D.nbT[b.s]-b.rv)*.04+gauss()*.9,30,95);b.p=clamp(b.p+(D.nbP[b.s]-b.p)*.06+gauss()*.01,.5,2.2);b.rel=clamp(b.rel-.15,-50,100);
    if(b.pact>0&&!--b.pact)ffNews(L,"你們和"+b.n+"的約定到期了");if(b.war>0&&!--b.war)ffNews(L,b.n+"的降價活動結束了");
    if(!b.war&&b.pact<=0&&chance(b.s==="cheap"?.02:.005)){b.war=irand(3,6);ffNews(L,b.n+"降價兩成，大概會持續 "+b.war+" 週");}
    else if(b.s==="style"&&chance(.02)){b.rv=clamp(b.rv+4,30,95);ffNews(L,b.n+(k==="food"?"換了新菜單，評價變高了":"種出新品種，評價變高了"));}
  });
  if(chance(.25))ffNews(L,pick(D.say).replace("{a}",pick(X.nb).n));
  if(X.nb.length>4&&chance(.006)){var w=X.nb.slice().sort(function(a,b){return a.rv-b.rv;})[0];X.nb.splice(X.nb.indexOf(w),1);ffNews(L,w.n+"貼出「謝謝大家」的紙條，收起來不做了");HOOK.log("附近的"+w.n+"歇業了","");}
  if(X.nb.length<8&&chance(.012)){var u=D.nbNew.filter(function(n){return !X.nb.some(function(b){return b.n===n;});});if(u.length){var s=pick(Object.keys(D.nbS)),n=pick(u);X.nb.push({n:n,t:D.nbK[s],p:D.nbP[s],rv:irand(50,60),s:s,d:"剛開幕，門口的花籃還很新鮮",rel:0,pact:0,war:0,seen:-99});ffNews(L,n+"在附近開張了");HOOK.log("附近多了一家"+D.nbK[s]+"："+n,"warn");}}
  // 沒有登記的招牌菜、包裝，可能被學走
  var g=ffLive(L);if(g.length&&!ffMk(L,k==="food"?"dish":"pack")&&chance(.015)){var c=pick(g),r=pick(X.nb);c.q=clamp(c.q-8,5,99);r.rv=clamp(r.rv+2,30,95);ffNews(L,r.n+D.copy);HOOK.log(r.n+"學走了你們的「"+ffGdName(c.k)+"」。登記「"+D.mk[k==="food"?"dish":"pack"].n+"」就不會再發生","warn");}
});}

/* ================= 競爭手段 ================= */
function ffMvCost(m){return ffU(FF[ffK()].mv[m].c);}
function ffMvBlock(L,m){
  var M=FF[ffK()].mv[m],X=L.ff;if(!L.open)return "先開張";if(X.mv[m]>G.day)return "進行中，還有 "+(X.mv[m]-G.day)+" 天";var w=X.mvD[m]===undefined?0:X.mvD[m]+M.cd-G.day;if(w>0)return "還要休息 "+w+" 天";
  var e=M.need?M.need(L):"";return e||(G.money<ffMvCost(m)?"資金不足":"");
}
function ffMvGo(m){
  var L=ffL(),k=ffK(),M=L&&FF[k].mv[m],X=L&&L.ff;if(!M)return "";var e=ffMvBlock(L,m);if(e)return e;bizPay(k,ffMvCost(m),"競爭活動");X.mv[m]=G.day+M.day;X.mvD[m]=G.day;memoClear();G.stats.ffMv=(G.stats.ffMv||0)+1;
  if(M.e.heat)X.heat=clamp(X.heat+M.e.heat,0,100);if(M.rel)X.nb.forEach(function(b){b.rel=clamp(b.rel+M.rel,-50,100);});
  if(M.war)own(function(){X.nb.forEach(function(b){if(b.war<=0&&b.pact<=0&&chance(M.war)){b.war=4;b.rel=clamp(b.rel-6,-50,100);ffNews(L,b.n+"看到你們降價，也跟著降了");}});});
  HOOK.log("「"+M.n+"」開始了，"+M.day+" 天："+ffTxt(M.e),"");return "";
}
/* 排隊名店：評分好、又有人坐不下，隊伍會越排越長；隊伍長了，更多人想來看 */
function ffHeatDay(L){var X=L.ff,t=L.t,up=t&&L.rv>=60&&t.lost>2?Math.min(2.2,.25*Math.sqrt(t.lost)*(L.rv-50)/20):0;X.heat=clamp(X.heat+up-X.heat*.035,0,100);}
function ffHeatW(L){return L.ff?1+Math.max(0,L.ff.heat-25)*.0014:1;}
/* 外送平台上的排名：全區 80 家 */
function ffPlatRank(L){var s=clamp((L.rv-45)/45,0,1)*.5+clamp((L.t?L.t.out:0)/Math.max(20,45*opsMul(.32)),0,1)*.35+(L.ff.mv.plat>G.day?.15:0);return Math.max(1,Math.round(80-78*Math.pow(s,.8)));}

/* ---------- 農場：搶通路客戶 ---------- */
function ffAcHold(L,a){return !!(L.ff.ac[a]&&L.ff.ac[a].o>0);}
/* 還沒跟我們買的客戶，現在跟哪一家買 */
function ffAcWho(L,a){var l=L.ff.nb,i=Object.keys(FF.farm.ac).indexOf(a);return l[(i*3+1)%l.length];}
function ffAcCost(a){return ffU(260+FF.farm.ac[a].pay*2);}
function ffAcP(L,a){var A=FF.farm.ac[a],b=ffAcWho(L,a);return clamp(.4+(L.rv-A.rq)*.022+.18*cov("fsale")+.08*cov("farmbr")-(b.rv-60)*.008+(b.war>0?-.1:0),.05,.92);}
function ffAcBlock(L,a){
  var A=FF.farm.ac[a],x=L.ff.ac[a],e;if(!L.open)return "先開張";if(ffAcHold(L,a))return "已經在供貨";if(x&&G.day-x.l<28)return "還要 "+(28-(G.day-x.l))+" 天才能再去談";if(L.rv<A.rq-6)return "農場評價要 "+(A.rq-6)+" 分，他們才願意談";
  e=A.need?A.need(L):"";return e||(G.money<ffAcCost(a)?"資金不足":"");
}
function ffAcGo(a){
  var L=ffL();if(ffK()!=="farm"||!FF.farm.ac[a])return "";var A=FF.farm.ac[a],e=ffAcBlock(L,a);if(e)return e;bizPay("farm",ffAcCost(a),"拜訪通路");var ok=own(function(){return chance(ffAcP(L,a));}),b=ffAcWho(L,a);
  L.ff.ac[a]={o:ok?50:0,w:0,l:G.day};if(ok){memoClear();b.rel=clamp(b.rel-8,-50,100);bizXp("farm",2);G.stats.ffAc=(G.stats.ffAc||0)+1;ffNews(L,A.n+"改跟你們買菜了，原本的"+b.n+"很不開心");HOOK.log("搶到「"+A.n+"」的訂單，每週固定供貨","good");}else HOOK.log("「"+A.n+"」說他們再想想，還是先跟"+b.n+"買","");return "";
}
function ffAcOff(a){var L=ffL();if(L&&ffAcHold(L,a)){L.ff.ac[a].o=0;L.ff.ac[a].l=G.day;}return "";}
/* 田夠不夠供應：手上的客戶要幾塊田，種了幾塊 */
function ffAcFill(L){var n=sum(Object.keys(L.ff.ac),function(a){return ffAcHold(L,a)?FF.farm.ac[a].room:0;});return n?clamp(sum(L.f,function(f){return f.c?f.gh?.5:1:0;})/n,0,1):1;}
function ffAcWeek(L){
  var f=ffAcFill(L),v=0;Object.keys(L.ff.ac).forEach(function(a){
    var x=L.ff.ac[a],A=FF.farm.ac[a];if(!(x.o>0))return;x.w++;v+=A.pay*f;x.o=clamp(x.o+(L.rv-A.rq)*.35+(f<.8?-8:1)+(A.need&&A.need(L)?-10:0),0,100);
    if(x.o<=0||own(function(){return chance(x.o<30?.08:.004);})){x.o=0;x.l=G.day;ffNews(L,A.n+"改跟"+ffAcWho(L,a).n+"買了");HOOK.log("「"+A.n+"」不跟你們買了。"+(f<.8?"他們說常常叫不到貨。":"他們說品質不夠穩定。"),"bad");}
  });if(v){v*=opsMul(.7);bizInc("farm",v,false,"通路供貨");L.m.r+=v;}
}
/* ---------- 農場：契作農家（產地聯盟） ---------- */
function ffPfCap(L){return Math.max(0,(L.lv-1)*3);}
function ffPfCost(){return ffU(1500);}
function ffPfBlock(L){return L.lv<2?"事業 2 級才有農家願意加入":L.ff.pf>=ffPfCap(L)?"現在最多 "+ffPfCap(L)+" 戶，事業升級可以再多":G.day-L.ff.pfD<14?"兩週簽一戶就好，太快顧不來":G.money<ffPfCost()?"資金不足":"";}
function ffPfGo(){var L=ffL();if(ffK()!=="farm")return "";var e=ffPfBlock(L);if(e)return e;bizPay("farm",ffPfCost(),"輔導契作農家");L.ff.pf++;L.ff.pfD=G.day;bizXp("farm",1);HOOK.log("多了一戶契作農家，照你們的方法種","good");return "";}
function ffPfOff(){var L=ffL();if(L&&L.ff.pf>0)L.ff.pf--;return "";}
function ffPfPay(L){return L.ff.pf*85*opsMul(.75)*clamp(L.rv/62,.4,1.4);}
function ffPfSpan(){return 2+staffOf("farmgr").length*4+staffOf("agron").length*2;}

/* ================= 食材價格和客群（餐飲） ================= */
function ffIng(L){var l=L.menu.filter(function(k){return DISH[k];});return L.ff&&l.length?sum(l,function(k){return L.ff.ig[FFDISH_OF[k]]||1;})/l.length:1;}
function ffIngWeek(L){own(function(){FFING_KEYS.forEach(function(g){var s=g==="veg"?(G.month>=6&&G.month<=9?1.08:.97):g==="sea"?(G.month<=2?1.08:.98):1;L.ff.ig[g]=clamp(L.ff.ig[g]+(s-L.ff.ig[g])*.12+gauss()*.045+(g==="veg"&&G.wx==="storm"?.16:0),.7,1.5);if(chance(.012)){L.ff.ig[g]=clamp(L.ff.ig[g]+.2,.7,1.5);ffNews(L,FFING[g][0]+"突然變貴了，聽說是"+pick(["船沒有出海","運送的車塞在路上","大家都在搶"]));}});});}
function ffShare(wk){var o={},s=0;FFSEG_KEYS.forEach(function(k){var v=FFSEG[k][wk?"we":"wd"];if(k==="tour"&&[2,7,8,10].indexOf(G.month)>=0)v*=1.5;if(k==="stu"&&[1,2,7,8].indexOf(G.month)>=0)v*=.7;o[k]=v;s+=v;});FFSEG_KEYS.forEach(function(k){o[k]/=s;});return o;}
/* 一種客人有多喜歡現在的菜單 */
function ffLikeS(L,s){var l=L.menu.filter(function(k){return DCAT_OF[k];});return l.length?sum(l,function(k){return FFSEG[s].like[DCAT_OF[k]];})/l.length:1;}
function ffFit(L,wk){var S=ffShare(wk);return L.ff?clamp(1+(sum(FFSEG_KEYS,function(s){return S[s]*ffLikeS(L,s);})-1.02)*.5,.94,1.07):1;}
/* 客人給的分數，分成五項 */
function ffDims(L){
  var t=L.t;if(ffK()==="food")return [["味道",clamp(L.q,5,99),"找更厲害的主廚，或把食材換好一點"],["等多久",clamp(100-Math.max(0,(t?t.wait:15)-9)*2.6,5,99),"多一位廚師，或換出餐快的菜"],["服務",clamp(58+(covOf("srv")-.6)*70+(staffOf("cashr").length?6:0),5,99),"多找一位服務生"],["環境",clamp(52+(roomLvSum("dining")-1)*9+(roomsOf("waita").length?10:0)+(roomsOf("washr").length?6:0)+(ffDone(L,"open")?10:0),5,99),"擴大用餐區、蓋候位區和洗碗區"],["划算",clamp(70-(ffOurP(L)-1)*70+(L.q-65)*.2,5,99),"價錢調低一點，或把味道變好"]];
  var m=indM("farm"),n=ffLive(L);return [["甜度和口感",clamp(L.rv,5,99),"養好土壤、多一位栽培技師"],["新鮮",clamp(100-farmLoss()*180,5,99),"多找採收工人，蓋包裝場和冷藏倉庫"],["安全",clamp(inspP("farm",L)*100,5,99),"種法改成友善或有機，申請產銷履歷"],["穩定供貨",clamp(40+ffAcFill(L)*20+Math.min(30,L.f.length*3)+(L.cold?10:0),5,99),"多開幾塊田，不要一次全部熟"],["選擇多",clamp(30+Object.keys(L.ff.cr).length*9+n.length*8,5,99),"多種幾種作物，再開發加工品"]];
}

/* ================= 每天、每週、每月 ================= */
FF_KEYS.forEach(function(k){
  var d=IN2[k].day,w=IN2[k].week,m=IN2[k].month,ins=IN2[k].insp;
  IN2[k].day=function(L){
    d(L);if(!L.ff)return;var X=L.ff;ffGdDay(L);if(k==="food")ffHeatDay(L);
    X.gd.slice().forEach(function(g){if(g.st==="prep"&&G.day>=g.d){g.st="trial";g.d=G.day+14;HOOK.log("「"+ffGdName(g.k)+"」開始試賣，兩週後看客人怎麼說","");}else if(g.st==="trial"&&G.day>=g.d&&!faAsked("fftrial")){g.d=G.day+7;bizAsk(k,"fftrial",{k:g.k},6);}});
    X.pt+=ffPtDay(L);ffTreeEnd(L);ffCtDay(L);X.mk.forEach(function(q){if(!q.ok&&G.day>=q.d){q.ok=1;memoClear();HOOK.log("「"+FF[k].mk[q.k].n+"」登記好了："+ffTxt(FF[k].mk[q.k].e),"good");bizXp(k,1);}});
    Object.keys(X.mv).forEach(function(q){if(X.mv[q]<=G.day){delete X.mv[q];memoClear();HOOK.log("「"+FF[k].mv[q].n+"」結束了","");}});
  };
  IN2[k].week=function(L){
    w(L);if(!L.ff)return;var X=L.ff;ffNbWeek(L);X.gd.forEach(function(g){if(g.st==="live"&&g.q>50)g.q-=.22;});
    if(k==="food")ffIngWeek(L);else{ffAcWeek(L);if(X.pf){var v=ffPfPay(L);bizInc("farm",v,false,"契作農家");L.m.r+=v;L.rv=clamp(L.rv-Math.max(0,X.pf-ffPfSpan())*.25,5,99);}CROP_KEYS.forEach(function(c){(X.hi[c]=X.hi[c]||[]).push(+(L.px[c]||1).toFixed(3));if(X.hi[c].length>12)X.hi[c].shift();});}
  };
  IN2[k].month=function(L){m(L);if(!L.ff)return;var X=L.ff;X.gd.forEach(function(g){g.ln=Math.round(g.n);g.n=0;});Object.keys(X.ne).forEach(function(s){X.ne[s]=Math.max(0,X.ne[s]-.004);});if(k==="farm"){X.crl=X.cr;X.cr={};}};
  IN2[k].insp=function(L){return ins(L)+(L.ff?ffE("insp"):0);};
});

/* ================= 把效果接到原本的規則 ================= */
function ffOn(k,L){return !!(L&&L.v2&&L.ff&&ffK()===k);}
var _ffWant=fdWant;fdWant=function(L,wk){return _ffWant(L,wk)*(ffOn("food",L)?(1+ffE("want"))*ffRival(L)*ffFit(L,wk)*ffHeatW(L):1);};
var _ffChk=fdCheck;fdCheck=function(L){return _ffChk(L)*(1+(ffOn("food",L)?ffE("chk"):0));};
var _ffCook=fdCook;fdCook=function(L){return _ffCook(L)*(1+(ffOn("food",L)?ffE("cook"):0));};
var _ffTurn=fdTurn;fdTurn=function(L){return _ffTurn(L)*(1+(ffOn("food",L)?ffE("turn"):0));};
var _ffWaste=fdWaste;fdWaste=function(L){return ffOn("food",L)?clamp(_ffWaste(L)*Math.max(.3,1+ffE("waste")),.01,.2):_ffWaste(L);};
var _ffQ=fd2Q;fd2Q=function(L){return ffOn("food",L)?clamp(_ffQ(L)+ffE("q"),5,99):_ffQ(L);};
var _ffMgr=fd2Mgr;fd2Mgr=function(L){return _ffMgr(L)*(1+(ffOn("food",L)?ffE("shop"):0));};
var _ffRat=foodRatio;foodRatio=function(L){return _ffRat(L)*(ffOn("food",L)?ffSu("ing")*(1+ffE("fcost"))*ffIng(L)*(swOn()?1:1-charPerk("supply",.03)):1);};
function ffCut(L){return ffOn("food",L)?clamp(ffSu("dli")+ffE("cut"),.1,.45):.3;}
var _ffLoss=farmLoss;farmLoss=function(){var L=v2L("farm");return ffOn("farm",L)?clamp(_ffLoss()+ffE("loss"),.03,.35):_ffLoss();};
var _ffRoom=fmRoom;fmRoom=function(L){return Math.max(4,_ffRoom(L)+(ffOn("farm",L)?ffE("room"):0));};
var _ffMul=fmMul;fmMul=function(L){return _ffMul(L)*(ffOn("farm",L)?(1+ffE("v"))*ffRival(L)*(1-.03*(ffSu("box")-1)-.04*(ffSu("trk")-1)):1);};
var _ffSpd=fmSpeed;fmSpeed=function(L,f){return _ffSpd(L,f)*(1+(ffOn("farm",L)?ffE("sp"):0));};
var _ffGq=fmGoalQ;fmGoalQ=function(L,f){return _ffGq(L,f)+(ffOn("farm",L)?ffE("q"):0);};
var _ffSeed=faSeed;faSeed=function(L,c,f){var s=_ffSeed(L,c,f);return ffOn("farm",L)?Math.max(10,Math.round(s*(.5*ffSu("sd")+.5*ffSu("fer"))*Math.max(.5,1+ffE("seed"))*(swOn()?1:1-charPerk("supply",.03))/10)*10):s;};
var _ffHurt=faHurt;faHurt=function(f,m){return _ffHurt(f,m*Math.max(.3,1+ffE("storm")));};
var _ffClear=faClear;faClear=function(L,f){_ffClear(L,f);if(ffOn("farm",L))f.so=clamp(f.so+ffE("so"),10,100);};
/* 收成的時候：記成績，留一些做加工品 */
function ffCrop(L,f,v){if(!ffOn("farm",L)||!CROP[f.c])return;var r=L.ff.cr[f.c]=L.ff.cr[f.c]||[0,0,0];r[0]++;r[1]+=v;r[2]+=f.q;L.ff.raw=Math.min(300*faBig(L)*(1+L.f.length*.2),L.ff.raw+fmKg(L,f)*(f.q<62?.22:.08)*(1+ffE("raw")));}
var _ffSold=fmSold;fmSold=function(L,f,v,p){_ffSold(L,f,v,p);ffCrop(L,f,v);};

/* 沒做軟體：後期升級要的「專利」「產業標準」，改看商標和認證 */
var _ffReqs=stageReqs;stageReqs=function(i){
  var l=_ffReqs(i),L=ffL(),q=STAGES[i]&&STAGES[i].req;if(!L||swOn()||!q)return l;
  l.forEach(function(x){var n;if(q.patents&&/項專利$/.test(x.t)){n=ffMkN(L);x.t="登記 4 個商標";x.ok=n>=4;x.v=n+" 個";}if(q.standards&&/項產業標準$/.test(x.t)){n=Object.keys(L.ff.ct).length;x.t="同時有 3 種認證";x.ok=n>=3;x.v=n+" 種";}});return l;
};
