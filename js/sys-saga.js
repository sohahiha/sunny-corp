"use strict";
/* ================= 行業故事：規則 =================
   G.saga.l[代號] 是一條故事：st 下一幕（0 開始，5 是結局）、p 每一幕選了什麼、v 信任、ask 正在等玩家回答、due 最快哪天、day 上一幕哪天、n 上一幕時做完幾件案子、did 哪幾幕之前有把案子做完、end 結局、y 哪一年走完。
   代號是事業線；做軟體的公司用 soft。收掉事業線時故事停在原地，重新開就接下去。
   什麼時候發生不抽籤，所以不影響遊戲其他地方的亂數。 */
var SAGA_ACT=2,SAGA_REST=6;                                        // 同時最多走兩條；兩幕之間至少隔幾天
function sagaOf(k){return G&&G.saga&&G.saga.l[k]||null;}
function sagaKeys(){var l=(G.co==="soft"?["soft"]:[]).concat(bizKeys()).filter(function(k){return SAGA[k];}),m=G.biz.main;return l.sort(function(a,b){return (b===m)-(a===m);});}
function sagaOn(k){return k==="soft"?G.co==="soft":!!bizL(k);}
function sagaName(k){return k==="soft"?CO_SOFT.name:BIZ[k].name;}
/* 做完幾件案子：軟體公司連推出的產品也算 */
function sagaCount(k){return k==="soft"?(G.stats.contracts||0)+(G.stats.products||0):bizL(k)?bizL(k).n:0;}
function sagaNew(k){return {st:0,p:[],v:0,ask:0,day:G.day,due:G.day+SAGA_GAP[0],n:sagaCount(k),did:[],end:"",y:0};}
/* 這一幕之前要做的事：need 幾件、got 做了幾件、left 最快還要幾天、max 沒做完最晚幾天後也會繼續 */
function sagaTask(k){
  var L=sagaOf(k);if(!L)return null;var c=sagaCount(k),need=SAGA_NEED[L.st]||0;if(c<L.n)L.n=c;
  return {need:need,got:Math.min(need,c-L.n),left:Math.max(0,L.due-G.day),max:Math.max(0,L.day+(SAGA_MAX[L.st]||0)-G.day)};
}
function sagaReady(k){var L=sagaOf(k),t=sagaTask(k);return !!L&&!L.end&&!L.ask&&t.left<=0&&(t.got>=t.need||t.max<=0);}
function sagaEnd(L){return L.v<SAGA_T?"c":L.p[4]?"b":"a";}
/* 第 i 幕的內容，加上跟前面選擇有關的那一句 */
function sagaText(k,i,p){var A=SAGA[k].acts[i],s=[A.x];if(A.by)Object.keys(A.by).forEach(function(q){var a=q.split(":");if(p[+a[0]]===+a[1])s.push(A.by[q]);});return s;}

/* ---------- 選項的效果 ---------- */
var SAGA_Q={q:"餐點品質",w:"口碑",rv:"評價",so:"土壤",ot:"準時率",r:"發射把握"};
function sagaRp(f){return Math.round(f.x*4*(1+G.stage));}
function sagaHint(f,k){
  var l=[];function n(v,t){if(v)l.push(t+" "+(v>0?"+":"−")+Math.abs(v));}
  if(f.m)l.push((f.m>0?"收入 ":"花 ")+fmtMoney(Math.abs(f.m)*bizUnit()));n(f.rep,"名聲");n(f.bra,"知名度");n(f.soc,"社會形象");n(f.mor,"士氣");
  if(f.x)l.push(k==="soft"?"研究點數 +"+sagaRp(f):"事業經驗 +");if(f.grow)l.push(ROLES[f.grow].name+"能力 +2");if(f.q)Object.keys(f.q).forEach(function(q){n(f.q[q],SAGA_Q[q]);});return l.join("、");
}
function sagaFx(k,f){
  if(k==="soft"){if(f.m)addMoney(f.m*bizUnit(),f.m>0?"contract":"event");if(f.x)G.research.rp+=sagaRp(f);}
  else{if(f.m>0)bizInc(k,f.m*bizUnit(),true,k==="aico"?"故事收入":undefined);else if(f.m)bizPay(k,-f.m*bizUnit(),k==="aico"?"故事支出":undefined);if(f.x)bizXp(k,f.x*4);if(f.q&&BZ[k].fx)BZ[k].fx(bizL(k),f.q,f);}
  if(f.rep)G.rep=clamp(G.rep+f.rep,0,100);if(f.bra)G.brand=clamp(G.brand+f.bra,0,100);if(f.soc)G.bdim.soc=clamp(G.bdim.soc+f.soc,0,100);if(f.mor)mor(f.mor);
  if(f.grow)staffOf(f.grow).forEach(function(s){s.skill=Math.min(99,s.skill+2);s.pot=Math.max(s.pot,s.skill);});
}

/* ---------- 一幕一幕往下走 ---------- */
function sagaPush(ev,first){var q={type:"event",ev:ev};if(first)G.queue.unshift(q);else G.queue.push(q);}
function sagaRaise(k){
  var L=sagaOf(k),t=sagaTask(k);if(L.st>0&&L.st<5&&t.got>=t.need){L.v++;L.did.push(L.st);}
  L.ask=1;G.saga.day=G.day;sagaShow(k);
}
/* 選項的位置每一幕不一樣，免得第一個永遠最好 */
function sagaOrder(k,i){var n=SAGA[k].acts[i].c.length,o=[],r=i<4?(k.charCodeAt(0)+k.length+i*2)%n:0;for(var j=0;j<n;j++)o.push((j+r)%n);return o;}
function sagaShow(k){
  var L=sagaOf(k),S=SAGA[k];if(!L||!L.ask)return;if(L.st>=5){sagaFinal(k);return;}
  var i=L.st,A=S.acts[i];
  sagaPush({title:A.t,text:sagaText(k,i,L.p).join(""),snd:"do_"+k,saga:{k:k,st:i,kind:"act",note:L.did.indexOf(i)>=0?"這段時間你們又做完了 "+SAGA_NEED[i]+" 件案子，"+S.who+"都看在眼裡。（信任 +1）":""},
    choices:sagaOrder(k,i).map(function(j){return {t:A.c[j][0],sub:sagaHint(A.c[j][2],k),fn:function(){return sagaDo(k,i,j);}};})});
}
function sagaDo(k,i,j){
  var L=sagaOf(k),S=SAGA[k],c=S.acts[i]&&S.acts[i].c[j];if(!L||!L.ask||L.st!==i||!c||!sagaOn(k))return "";
  sagaFx(k,c[2]);L.p.push(j);if(i<4)L.v+=c[1];L.ask=0;L.st++;L.day=G.day;L.n=sagaCount(k);L.due=G.day+SAGA_GAP[L.st];memoClear();
  HOOK.log("「"+S.name+"」第 "+(i+1)+" 幕："+c[0],"");
  var h=sagaHint(c[2],k);sagaPush({title:S.acts[i].t,text:c[3],snd:"click",saga:{k:k,st:i,kind:"res",note:[h,i<4?["信任沒有增加","信任 +1","信任 +2"][c[1]]:""].filter(Boolean).join("・")},choices:[{t:"繼續",fn:function(){return "";}}]},true);
  return "";
}
function sagaFinal(k){
  var L=sagaOf(k),S=SAGA[k],e=sagaEnd(L),E=S.ends[e];
  sagaPush({title:E.t,text:E.x,snd:"co_"+k,saga:{k:k,st:5,kind:"end",note:sagaPkText(E)+(e==="c"?"。"+S.who+"的信任是 "+L.v+"，要到 "+SAGA_T+" 才會有別的結局":"")},choices:[{t:"收進公司史",sub:E.join?S.who+"的故事裡，有人來應徵了，兩週內都在應徵名單上":"",fn:function(){return sagaDone(k);}}]});
}
function sagaPkText(E){return Object.keys(E.pk).map(function(x){return SAGA_PK[x](E.pk[x]);}).join("、");}
function sagaDone(k){
  var L=sagaOf(k);if(!L||!L.ask||L.st!==5||L.end)return "";var S=SAGA[k],e=sagaEnd(L),E=S.ends[e];L.ask=0;L.end=e;L.y=G.year;L.day=G.day;G.stats.saga=(G.stats.saga||0)+1;
  G.rep=clamp(G.rep+(e==="c"?1:3),0,100);chron("「"+S.name+"」走到了結局："+E.t,"people");HOOK.log("「"+S.name+"」走完了："+E.t,"good");
  if(E.join)sagaJoin(k,E.join);memoClear();sagaAch();return "";
}
/* 故事裡的人來應徵：在應徵名單上留兩週，不會被每週換掉 */
function sagaJoin(k,J){
  if(openRoles().indexOf(J.r)<0)return;var c=newStaff(J.r,clamp(Math.round(candBase()+J.s),45,88),{age:28});c.id=-(9000000+G.day*20+Object.keys(SAGA).indexOf(k));fillStaff(c);c.mor=85;c.saga=G.day+14;
  if(c.traits.indexOf("hopper")>=0)c.traits=c.traits.filter(function(t){return t!=="hopper";});G.cands.unshift(c);
}
var _sgCands=refreshCands;refreshCands=function(){var l=(G.cands||[]).filter(function(c){return c.saga>G.day;});_sgCands.apply(this,arguments);if(l.length)G.cands=l.concat(G.cands);};
var _sgHire=hire;hire=function(id){var c=G.cands.filter(function(x){return x.id===id;})[0],e=_sgHire(id);if(!e&&c&&c.saga)delete c.saga;return e;};

function sagaDay(){
  if(!G.saga||G.demo||G.over)return;var S=G.saga,ks=sagaKeys(),on=ks.filter(function(k){return S.l[k]&&!S.l[k].end;}).length;
  ks.forEach(function(k){if(!S.l[k]&&on<SAGA_ACT){S.l[k]=sagaNew(k);on++;}});
  ks.forEach(function(k){
    var L=S.l[k];if(!L||L.end)return;
    if(L.ask){if(!G.queue.some(function(q){return q.ev&&q.ev.saga&&q.ev.saga.k===k;}))sagaShow(k);return;}      // 讀檔以後，還沒回答的那一幕會再出現
    if(G.day-S.day>=SAGA_REST&&sagaReady(k))sagaRaise(k);
  });
}
var _sgDay=extDay;extDay=function(wk){_sgDay(wk);sagaDay();};
var _sgClose=closeLine;closeLine=function(k){var e=_sgClose(k);if(!e){var L=sagaOf(k);if(L)L.n=0;}return e;};

/* ---------- 結局的好處 ---------- */
function sagaPk(k,x){var L=sagaOf(k);return L&&L.end&&sagaOn(k)?SAGA[k].ends[L.end].pk[x]||0:0;}
function sagaSum(x){return sum(sagaKeys(),function(k){return sagaPk(k,x);});}
var _sgMul=bizMul;bizMul=function(k){return _sgMul(k)*(1+sagaPk(k,"inc"));};
var _sgXp=bizXp;bizXp=function(k,x){_sgXp(k,x*(1+sagaPk(k,"xp")));};
var _sgQ=projQuality;projQuality=function(p){var q=_sgQ(p);return p.qn>0&&p.kind==="contract"?q+sagaPk(p.biz||"soft","q"):q;};
var _sgPaid=contractPaid;contractPaid=function(p,pay,q,late){var i=p.biz?0:sagaPk("soft","inc");return _sgPaid(p,i?Math.round(pay*(1+i)/10)*10:pay,q,late);};
var _sgMonth=extMonth;extMonth=function(inc,exp){_sgMonth(inc,exp);if(!G.saga||G.demo)return;var m=sagaSum("mor"),r=sagaSum("rep"),b=sagaSum("bra");if(m)mor(m);if(r)G.rep=clamp(G.rep+r,0,100);if(b)G.brand=clamp(G.brand+b,0,100);};

/* ---------- 成就 ---------- */
var ACH_SAGA=[
  ["sg_one","有頭有尾","走完一條行業故事",function(){return (G.stats.saga||0)>=1;}],
  ["sg_three","很多人的公司","走完三條行業故事",function(){return (G.stats.saga||0)>=3;}],
  ["sg_close","自己人","一條行業故事走完時，信任有 10 以上",function(){return Object.keys(G.saga.l).some(function(k){return G.saga.l[k].end&&G.saga.l[k].v>=10;});}]
];
ACH_SAGA.forEach(function(a){ACH.push([a[0],a[1],a[2],0]);});
function sagaAch(){ACH_SAGA.forEach(function(a){if(!G.ach[a[0]]&&a[3]())unlock(a[0]);});}

/* ---------- 存檔 ---------- */
SAVE_VER=7;
var _sgDefaults=stateDefaults;stateDefaults=function(){var o=_sgDefaults();o.saga={l:{},day:-99};return o;};
var _sgMigrate=migrate;migrate=function(o){
  var isO=function(x){return !!x&&typeof x==="object"&&!Array.isArray(x);},num=function(v,d){return typeof v==="number"&&isFinite(v)?v:d;};
  if(!isO(o.saga))delete o.saga;else if(!isO(o.saga.l))o.saga.l={};
  o=_sgMigrate(o);var S=o.saga;S.day=num(S.day,-99);
  Object.keys(S.l).forEach(function(k){
    var L=S.l[k];if(!SAGA[k]||!isO(L)||!Array.isArray(L.p)){delete S.l[k];return;}
    var ok=L.p.length<=5&&L.p.every(function(j,i){return !!SAGA[k].acts[i].c[j];});if(!ok){delete S.l[k];return;}      // 選擇對不起來就從頭開始
    L.st=L.p.length;L.v=clamp(Math.round(num(L.v,0)),0,12);L.ask=L.ask?1:0;L.day=num(L.day,o.day);L.due=num(L.due,o.day+7);L.n=num(L.n,0);L.y=num(L.y,o.year);if(!Array.isArray(L.did))L.did=[];
    if(!(L.st===5&&SAGA[k].ends[L.end]))L.end="";
  });
  o.v=SAVE_VER;return o;
};
