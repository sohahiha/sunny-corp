"use strict";
/* ================= 競爭對手：規則 =================
   原本的 5 家主要對手還是在 G.rivals（影響市占、升級條件）。其他公司放在 G.riv.l：
   {name,b 行業,p 個性,c 執行長,val,grow,rel,pub 上市,born,mem 記得的事 [{t,y,s}],tr 出事幾次,ex 是不是你以前的員工,color}
   每個月算一次：開業、長大、上市、換老闆、合併、出事、倒閉、回來。 */
var RIV_N=[13,19,19,29,29,40,40,40,40,40];
function rivWant(){return RIV_N[Math.min(9,G.stage)]+(G.riv.more||0);}
function rivAll(){return G.rivals.concat(G.riv?G.riv.l:[]);}
rivBy=function(n){var l=rivAll();for(var i=0;i<l.length;i++)if(l[i].name===n)return l[i];return null;};
function rivT(t,r,m){return t.replace(/\{n\}/g,r.name).replace(/\{c\}/g,r.c||"他們的老闆").replace(/\{m\}/g,m||"");}
function rivNews(k,r,m){var t=rivT(pick(RNEWS[k]),r,m);newsPush(t);G.riv.log.unshift({d:G.day,t:t});if(G.riv.log.length>24)G.riv.log.pop();}
function rivName(){for(var i=0;i<40;i++){var n=pick(RNAME[0])+pick(RNAME[1]);if(!rivBy(n))return n;}return pick(RNAME[0])+pick(RNAME[1])+irand(2,99);}
function rivNew(o){
  var p=o&&o.p||pick(RPER_KEYS),P=RPER[p],b=o&&o.b||pick(CO_KEYS),y=G.year+G.stage*.6,r=Object.assign({name:"",b:b,p:p,c:makeName(),val:Math.round(rand(.15,1.2)*3e5*Math.pow(1.45,Math.min(12,y))),grow:P.g*rand(.6,1.5),rel:0,pub:0,born:G.day,mem:[],tr:0,color:pick(["#a98bc0","#7fa66a","#c98a6a","#6a9db0","#b0737f","#8c8f5a"])},o||{});if(!r.name)r.name=rivName();G.riv.l.push(r);return r;
}
/* 你開了哪一行，就會遇到那一行的兩家 */
function rivNamed(k){(RIV2[k]||[]).forEach(function(a){if(!G.riv.met[a[0]]&&!rivBy(a[0])){G.riv.met[a[0]]=1;var r=rivNew({name:a[0],b:k,p:a[3],c:a[2],d:a[1],nm:1});r.val=Math.max(r.val,3e5*Math.pow(1.5,G.year));}});}
function rivMem(r,t,s){if(!r||!r.mem)return;r.mem.push({t:t,y:G.year,s:s});if(r.mem.length>5)r.mem.shift();}
function rivDrop(r){G.riv.l=G.riv.l.filter(function(x){return x!==r;});}
function rivMonth(){
  var R=G.riv,E=ECON[G.econ.k].fund,W=rivWant(),i,l;if(G.co)rivNamed(G.co);bizKeys().forEach(rivNamed);if(liveProducts().length)rivNamed("soft");
  R.l.forEach(function(r){var P=RPER[r.p];r.val=Math.max(2e4,r.val*(1+r.grow*(E>1?1.3:E<.8?-.3:1)+gauss()*P.v));r.rel=clamp(r.rel*.995,-100,100);
    if(!r.pub&&r.val>6e6&&chance(.12)){r.pub=1;rivNews("pub",r);kitStat("rvPub");}else if(chance(.004)){r.c=r.c.charAt(0)+pick(GIVEN);r.p=pick(RPER_KEYS);r.grow=RPER[r.p].g*rand(.5,1.6);rivNews("boss",r);}
    else if(chance(.012)){r.tr++;r.val*=rand(.55,.8);rivNews("trouble",r);if(rivNear(r)&&chance(.45))kitAsk("rvhelp",{n:r.name},{days:14});}});
  // 倒閉
  l=R.l.filter(function(r){return G.day-r.born>300&&(r.tr>=2&&chance(.1)||r.val<9e4*Math.pow(1.25,Math.min(12,G.year))&&chance(.14)||chance(r.nm?.0008:.004));});l.slice(0,2).forEach(function(r){rivDead(r);});
  // 合併：兩家小的變一家中的
  if(R.l.length>14&&chance(.13)){var s=R.l.filter(function(r){return !r.nm;}).sort(function(a,b){return a.val-b.val;}),a=s[irand(0,Math.min(6,s.length-1))],b=a&&s.filter(function(x){return x!==a;})[irand(0,5)];if(a&&b){rivNews("merge",a,b.name);a.val=(a.val+b.val)*1.35;a.grow=Math.max(a.grow,b.grow)*1.1;a.tr=0;R.l=R.l.filter(function(x){return x!==b;});portMerge(b,a);kitStat("rvMerge");}}
  // 開業，或倒過的老闆回來
  for(i=0;i<3&&R.l.length<W;i++){var g=R.dead.length&&chance(.18)?R.dead.shift():null,k=bizKeys();if(k.length===0&&G.co)k=[G.co];var n=rivNew({b:k.length&&chance(.45)?pick(k):pick(CO_KEYS),c:g?g.c:makeName(),back:g?1:0,rel:g?g.rel:0});if(g){n.mem=g.mem||[];n.grow*=1.3;}rivNews(g?"back":"open",n);kitStat(g?"rvBack":"rvOpen");}
  if(R.l.length>W+6){var o=R.l.filter(function(r){return !r.nm&&!portN(r.name);}).sort(function(a,b){return a.val-b.val;})[0];if(o)rivDead(o);}
  rivAct();
}
function portMerge(b,a){var p=G.ipo.port[b.name];if(p){var q=G.ipo.port[a.name]||(G.ipo.port[a.name]={n:0,c:0,y:G.year});q.n=Math.min(.5,q.n+p.n*b.val/Math.max(1,a.val));q.c+=p.c;delete G.ipo.port[b.name];}}
function rivNear(r){return r.nm||r.ex||r.b===G.co||!!bizL(r.b);}
function rivDead(r){rivDrop(r);rivNews("dead",r);kitStat("rvDead");G.riv.dead.push({c:r.c,rel:r.rel,mem:r.mem});if(G.riv.dead.length>8)G.riv.dead.shift();if(rivNear(r)&&G.stage>=1&&!kitHas("rvdead"))kitAsk("rvdead",{n:r.name,c:r.c,ex:r.ex||0,v:r.val},{days:14});}
/* 對手出招：一個月最多 2 家，公司小的時候只有前 4 種 */
function rivAct(){
  if(G.day<84)return;for(var i=0;i<2;i++){if(!chance(i?.05:.17))continue;var l=RACT_KEYS.filter(function(k){var A=RACTS[k];return G.stage>=A.lv&&(k!=="buyme"||isPub())&&G.riv.lk!==k;}),c=G.riv.l.filter(rivNear);if(!c.length)c=G.riv.l;if(!c.length)return;
    var r=wpick(c,function(x){return 1+(x.mem.length?1.2:0)+(x.rel<-20?1:0);}),k=wpick(l,function(k){return G.riv.seen[k]?.5:1.5;});G.riv.lk=k;kitAsk("rvact",{a:k,n:r.name},{days:14});}
}
KIT.rvact=function(a){
  var A=RACTS[a.d.a],r=rivBy(a.d.n);if(!A||!r)return null;var bad=(r.mem||[]).filter(function(m){return m.s<0;})[0];
  return {kick:"競爭對手",title:rivT(A.t,r),text:rivT(A.x,r)+(bad?"\n臨走前他說：「第 "+bad.y+" 年的事，我還記得。」（"+bad.t+"）":""),note:"執行長 "+(r.c||"")+"・"+(r.d||(RPER[r.p]||{}).t||""),ic:"war",tone:"#fdeedd",snd:"paper",
    choices:A.c.map(function(c){return {t:c[0],fx:c[1],say:rivT(c[2],r),fn:function(){r.rel=clamp((r.rel||0)+c[3],-100,100);if(c[4])rivMem(r,c[4],c[3]>0?1:-1);G.riv.seen[a.d.a]=G.year;kitStat("rvact");return "跟"+r.name+"的關係 "+(c[3]>=0?"+":"−")+Math.abs(c[3]);}};})};
};
KIT.rvhelp=function(a){
  var r=rivBy(a.d.n);if(!r)return null;return {kick:"競爭對手",title:r.name+"出事了",text:"他們的客戶打電話來你們這裡問：「你們可以先幫忙嗎？」\n"+r.c+"的公司今天沒有人接電話。",ic:"warn",tone:"#fdeedd",snd:"paper",
    choices:[{t:"借他們人手",fx:{u:-1.5,fat:2,soc:2},say:r.c+"來拿工具的時候，一直說會還。你說不急。",fn:function(){r.rel=clamp(r.rel+22,-100,100);rivMem(r,"你救過他",1);kitStat("rvHelp");return "關係 +22，他會記得";}},{t:"趁機接他們的客戶",fx:{u:5},say:"那個月你們多了三位客戶。其中一位問：「他們還好嗎？」",fn:function(){r.rel=clamp(r.rel-24,-100,100);r.val*=.85;rivMem(r,"出事時被你搶走客戶",-1);return "關係 −24，他也會記得";}},{t:"什麼都不做",say:"你把電話轉回去給他們。響了很久，有人接了。"}]};
};
KIT.rvdead=function(a){
  var d=a.d,m=(d.ex?"他以前坐在你們三樓靠窗的位子。":"");return {kick:"競爭對手",title:d.n+"關門了",text:d.c+"站在門口發最後的薪水，一個一個發，用信封裝。"+m+"\n兩個星期內，你可以接手一些東西。",ic:"office",tone:"#e6e9ef",snd:"sad",
    choices:[{t:"接他們的員工",sub:"來一位不錯的應徵者",say:"他帶著紙箱來報到。箱子裡有一盆植物，和一個寫著舊公司名字的杯子。",fn:function(){var c=newStaff(pick(openRoles()),clamp(Math.round(candBase()+irand(6,16)),20,92),d.ex?{}:{});c.id=-(9400000+G.day*20);if(d.ex)c.name=d.c;fillStaff(c);G.cands.unshift(c);kitStat("rvHire");return "到「員工」的應徵名單看看";}},
      {t:"接他們的客戶",fx:{u:4,rep:1},say:"客戶把以前的合約也帶來了，問可不可以照舊。你說可以。"},{t:"買下他們的研究",fx:{u:-2,rp:30},say:"三十本筆記。最後一頁寫著：「如果再多三個月。」"},{t:"送一束花",fx:{u:-.2,like:1},say:"他把花放在最後一個紙箱上面。他說，他會再試一次。"}]};
};
/* 離職創業的員工，真的會變成對手 */
var _rLeave=leaveCompany;leaveCompany=function(s,why){var r=_rLeave(s,why);if(why==="自己創業"&&G.riv&&!G.demo)own(function(){var n=rivNew({c:s.name,b:G.co||pick(CO_KEYS),p:has(s,"social")?"kind":pick(RPER_KEYS),ex:1,rel:s.mor>50?20:-15});n.grow*=1.3;rivMem(n,"以前是你的員工",s.mor>50?1:-1);rivNews("ex",n);});return r;};
/* 記得好事的公司，在你被搶經營權的時候買股票幫你；記得壞事的站到另一邊 */
var _rRaid=raidStart;raidStart=function(by){var e=_rRaid(by),R=G.ipo.raid;if(R&&G.riv){var g=0,b=0,who="";G.riv.l.forEach(function(r){r.mem.forEach(function(m){if(m.s>0){g++;who=who||r.name;}else b++;});});R.ex+=clamp(g*.015,0,.06)-clamp(b*.01,0,.04);if(who)HOOK.log(who+"說會買你的股票，站在你這邊","good");}return e;};
var _rOwn=portOwn;portOwn=function(r){if(G.riv&&G.riv.l.indexOf(r)>=0){rivDrop(r);r.str={};CAT_KEYS.forEach(function(c,i){r.str[c]=5+(i===r.name.length%CAT_KEYS.length?1:0);});}_rOwn(r);};
rivPub=function(r){return r.pub!==undefined?!!r.pub:r.val>=6e6;};
KMONTH.push(function(){if(G.riv)rivMonth();});
KNEW.push(function(){while(G.riv.l.length<rivWant())rivNew({born:-300});if(G.co)rivNamed(G.co);});
kitAch([["rv_help","說會還的","在對手出事的時候幫忙",function(){return (G.stats.rvHelp||0)>=1;}],["rv_hire","舊公司的杯子","接手倒閉公司的員工",function(){return (G.stats.rvHire||0)>=1;}],["rv_ex","邀請卡","離職的員工開了自己的公司",function(){return !!(G.riv&&G.riv.l.some(function(r){return r.ex;}));}],
  ["rv_seen","都遇過了","遇過 8 種對手的招式",function(){return !!G.riv&&Object.keys(G.riv.seen).length>=8;}],["rv_met","同行大會","遇到 10 家有名字的對手",function(){return !!G.riv&&Object.keys(G.riv.met).length>=10;}]]);
kitState("riv",function(){return {l:[],dead:[],log:[],met:{},seen:{},lk:"",more:0};},function(S,o){
  ["l","dead","log"].forEach(function(k){if(!Array.isArray(S[k]))S[k]=[];});["met","seen"].forEach(function(k){if(!isObj(S[k]))S[k]={};});S.more=numOr(S.more,0,0,20);
  S.l=S.l.filter(function(r){return isObj(r)&&typeof r.name==="string"&&r.val>0;}).slice(0,60);S.l.forEach(function(r){if(!RPER[r.p])r.p="kind";if(!Array.isArray(r.mem))r.mem=[];r.rel=numOr(r.rel,0,-100,100);r.grow=numOr(r.grow,.01);r.born=numOr(r.born,0);r.tr=numOr(r.tr,0);if(CO_KEYS.indexOf(r.b)<0)r.b="soft";});S.dead=S.dead.filter(isObj);S.log=S.log.filter(isObj);
});
/* 商戰接到市場：你打敗的公司背後都有一家合作的行業對手，它也會變弱，並且記得這件事。五家主要對手原本就會變弱，不在這裡算 */
var _rWarFin=warFinish;warFinish=function(){
  var b=G.war.cur,f=b&&foeById(b.foe),w0=f?f.w:0,o=_rWarFin(),l=G.riv&&G.riv.l;
  if(f&&l&&l.length&&f.w>w0&&!rivalOf(f)){var r=l[(+f.id||0)%l.length],t=r.name+"的夥伴「"+f.n+"」輸給"+G.name+"，生意少了一些";r.val*=.95;r.rel=clamp((r.rel||0)-2,-100,100);rivMem(r,"打敗過他們的夥伴"+f.n,-1);G.riv.log.unshift({d:G.day,t:t});if(G.riv.log.length>24)G.riv.log.pop();}
  return o;
};
