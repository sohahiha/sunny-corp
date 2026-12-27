"use strict";
/* ================= 農場：看天氣、照季節、等價錢 =================
   一塊田 f：c 現在種什麼（空白是沒種）、g 長了幾成 0～1、q 品質、so 土壤、rd 熟了幾天、st idle／grow／ripe／rest、nx 下一輪種什麼（auto 自動、rest 休耕）、net 有沒有網子、w 空了幾天
   L.px 每種作物的行情（1 是平常）、L.dr 這一週往上還是往下、L.stock 冷藏庫裡的貨 {c,v,q,d}、L.hold 等到哪一天再問、L.auto 熟了就自動收 */
var _nWx=usesWx;usesWx=function(){return _nWx()||!!(bizL("farm")||bizL("ship")||bizL("space"));};      // 這三種公司也看得到三天預報
COMBO.push(["farm","food","產地直送","農作物賣價 +12%"],["farm","ship","早上採，下午到","收起來的農作物放得更久"],["ship","shop","自己的貨自己送","每條路線的包裹多 15%"],["vet","talent","毛孩也是明星","寵物醫院的新客人 +25%"],["space","aico","電腦比人冷靜","發射成功率 +3%"],["space","film","真的在太空拍","發射成功的名聲 ×1.5"]);
Object.assign(ROLE_W,{farmer:2.2,drv:2.2,vetd:2.2,rkt:2.2});
/* 這四種公司的花費：輕鬆難度打對折 */
function n4Cost(v){return v*(REAL_DIFF[G.diff]||1);}
function n4Ok(){return "";}
var N4_NO=[{t:"好",fn:n4Ok}];                                // 問題過期時的唯一選項

function faBig(L){return FABIG[L.lv];}
function faField(so){return {c:"",g:0,q:70,so:so||70,rd:0,st:"idle",nx:"auto",net:0,w:0};}
function faIn(c,m){return CROP[c].mo.indexOf(m||G.month)>=0;}
function faCan(L,c,f){return !!CROP[c]&&CROP[c].lv<=L.lv&&(faIn(c)||!!f&&!!f.gh);}        // f.gh：溫室裡的植床，不看季節也不怕風雨
/* 種下去大約能賺多少（每天），用來自動選作物 */
function faWorth(L,f,c){var C=CROP[c],n=L.f.filter(function(x){return x.c===c;}).length;return C.v*(L.px[c]||1)*(1-n*.09)+(f.so<45?C.so*2.2:0);}
function faBest(L,f){return CROP_KEYS.filter(function(c){return faCan(L,c,f);}).sort(function(a,b){return faWorth(L,f,b)-faWorth(L,f,a);})[0]||"";}
function faSize(L,f){return L.v2?fmSize(f):1;}
function faSeed(L,c,f){return Math.round(n4Cost(CROP[c].v*CROP[c].d*.17*faBig(L)*opsMul()*faSize(L,f))/10)*10;}
function faBase(L,f){var C=CROP[f.c];return C.v*C.d*faBig(L)*opsMul()*faSize(L,f);}
function faPx(L,c){return L.ch===1?1.03:(L.px[c]||1)*(L.ch===2?1.2:1);}
function faMul(L){return (L.v2?fmMul(L):FAHOW[L.how].p)*(L.spec==="org"?1.1:1)*(combo("farm","food")?1.12:1);}
/* 現在收下來可以賣多少 */
function faValue(L,f){var q=f.q,x=faBase(L,f)*(.45+q/143)*Math.min(1,f.g)*faMul(L)*faPx(L,f.c);return L.ch===1&&q<65?x*.8:x;}
function faGoalQ(L,f){return L.v2?fmGoalQ(L,f):56+(covOf("gro")-.8)*32+(roleSkill("farmer")-45)*.4+FAHOW[L.how].q+(L.spec==="org"?10:0)+Math.min(9,roomLvSum("greenroom")*3)+(f.so-60)*.24+14;}
function faPlant(L,f,c){
  if(!faCan(L,c,f))return "這個月不能種"+(CROP[c]?CROP[c].n:"");var s=faSeed(L,c,f);if(G.money<s)return "資金不足";
  bizPay("farm",s,"種子與肥料");f.c=c;f.g=0;f.q=68;f.rd=0;f.st="grow";f.w=0;return "";
}
function faSell(L,f,part){
  var C=CROP[f.c],v=Math.round(faValue(L,f)*rand(.95,1.05)*(part||1)),p=L.px[f.c]||1;bizInc("farm",v,false,L.ch===1?"契作收入":L.ch===2?"自己賣的收入":"農產銷售");if(L.v2)fmSold(L,f,v,p);
  if((p>=1.05||L.ch===2)&&f.q>=70&&f.g>=1){L.good++;G.stats.faGood=(G.stats.faGood||0)+1;}G.stats.crops=(G.stats.crops||0)+1;if(p>=1.45)G.stats.faTop=1;L.say=C.n+"賣了 "+fmtMoney(v);faClear(L,f);return v;
}
function faClear(L,f){f.so=clamp(f.so+CROP[f.c].so+FAHOW[L.how].so,10,100);f.last=f.c;f.c="";f.g=0;f.rd=0;f.st="idle";f.w=0;}
function faStoreCap(L){return L.v2?fmCold():L.cold*3;}
function faStore(L,f){if(L.stock.length>=faStoreCap(L))return "冷藏庫放滿了";L.stock.push({c:f.c,v:Math.round(faBase(L,f)*(.45+f.q/143)*faMul(L)),q:Math.round(f.q),d:G.day});faClear(L,f);return "";}
function faStockVal(L,s){return Math.round(s.v*(L.ch===1?1.03:L.px[s.c]||1)*(L.ch===2?1.2:1));}
function faRipe(L){return L.f.filter(function(f){return f.st==="ripe";});}
function faAll(L){var v=0;faRipe(L).forEach(function(f){v+=faSell(L,f);});L.hold=0;return v?"收完了，賣了 "+fmtMoney(v):"沒有可以收的田";}

/* ---------- 每天：長大、天氣、行情 ---------- */
function faSpeed(L,f){
  var C=CROP[f.c],w=C.in||f.gh?1:{sun:C.wet?.94:1.06,cloud:1,rain:C.wet?1.16:.95,wind:.96,cold:1-C.cold*(f.net?.4:1),storm:.7}[G.wx]||1;
  return w*(.5+.55*covOf("gro"))*(.58+f.so*.006)*FAHOW[L.how].g*(L.spec==="mass"?1.2:1)*(faIn(f.c)||f.gh?1:.8)*(L.v2?fmSpeed(L,f):1);
}
function faHurt(f,m){if(f.gh)return 0;var C=CROP[f.c],h=C.storm*(f.net?.35:1)*m*rand(.6,1.2);f.q=clamp(f.q-h*34,5,99);if(f.st==="grow")f.g=Math.max(0,f.g-h*.18);return h;}
function faDay(L){
  CROP_KEYS.forEach(function(c){var p=L.px[c]||1;L.px[c]=clamp(p+(1-p)*.03+(L.dr[c]||0)+gauss()*.018,.55,1.75);});
  var hurt=0;
  L.f.forEach(function(f){
    if(f.st==="rest"){f.so=Math.min(100,f.so+1.8);f.w++;if(f.nx!=="rest"){f.st="idle";f.w=1;}return;}
    if(f.st==="idle"){f.so=Math.min(100,f.so+1);if(++f.w>=2){if(f.nx==="rest"){f.st="rest";f.w=0;}else{var c=f.nx!=="auto"&&faCan(L,f.nx,f)?f.nx:f.nx==="auto"&&f.last&&f.so>50&&faCan(L,f.last,f)&&chance(.4)?f.last:faBest(L,f);if(c)faPlant(L,f,c);}}return;}
    if(G.wx==="storm")hurt+=faHurt(f,1);
    if(f.st==="grow"){f.q=clamp(f.q+(faGoalQ(L,f)-f.q)*.05,5,99);f.g+=faSpeed(L,f)/CROP[f.c].d;if(f.g>=1){f.g=1;f.st="ripe";f.rd=0;}return;}
    f.rd++;f.q=clamp(f.q+(f.rd<=4?2.6:-3.4),5,99);if(f.rd>=12){HOOK.log(CROP[f.c].n+"放太久了，只好便宜賣掉","bad");faSell(L,f,.6);}
  });
  if(G.wx==="storm"){CROP_KEYS.forEach(function(c){if(!CROP[c].in)L.px[c]=clamp(L.px[c]+CROP[c].storm*.32,.55,1.75);});if(hurt>.4)HOOK.log("大雨把田打壞了一些，不過菜價也漲了","bad");L.f.forEach(function(f){f.net=f.gh?1:0;});}
  var r=faRipe(L);if(r.length&&G.day>=L.hold){if(L.auto)faAll(L);else if(!faAsked("farip"))bizAsk("farm","farip",null,3);}
  if(G.day>=L.stD&&G.biz.fc.slice(0,2).indexOf("storm")>=0&&L.f.some(function(f){return f.c&&CROP[f.c].storm>.2&&!f.net;})){L.stD=G.day+9;bizAsk("farm","fastm",null,1);}
  if(G.day>=L.bugD&&L.f.some(function(f){return f.st==="grow";})&&chance(.022*FAHOW[L.how].bug*(L.v2?Math.max(.2,1+ffE("bug")):1))){L.bugD=G.day+24;var i=pick(L.f.map(function(f,i){return f.st==="grow"&&!CROP[f.c].in&&!f.gh?i:-1;}).filter(function(i){return i>=0;}).concat(L.f.some(function(f){return f.st==="grow"&&!CROP[f.c].in;})?[]:[-1]));if(i>=0)bizAsk("farm","fabug",{i:i,s:irand(0,FABUG.length-1)},3);}
}
function faAsked(k){return G.biz.todo.some(function(a){return a.kind===k;});}
function faTrend(L,c){var d=L.dr[c]||0;return d>.007?1:d<-.007?-1:0;}
BZ.farm={
  init:function(L,start){
    L.f=[faField(72),faField(66)];if(start)L.f.push(faField(60));L.px={};L.dr={};CROP_KEYS.forEach(function(c){L.px[c]=1;L.dr[c]=0;});L.stock=[];L.how=1;L.ch=0;L.cold=0;L.hold=0;L.auto=0;L.good=0;L.stD=0;L.bugD=20;L.say="";
    if(start)[["bean",.6],["spud",.35]].forEach(function(x,i){var f=L.f[i];if(!faIn(x[0]))x=["spud",x[1]];f.c=x[0];f.g=x[1];f.st="grow";});
  },
  fix:function(L){
    L.f=L.f.filter(function(f){return f&&typeof f==="object";}).slice(0,L.v2?90:FACAP[5]);if(!L.f.length&&!L.v2)L.f=[faField()];
    L.f.forEach(function(f){var d=faField();Object.keys(d).forEach(function(k){if(typeof f[k]!==typeof d[k]||typeof d[k]==="number"&&!isFinite(f[k]))f[k]=d[k];});if(f.c&&!CROP[f.c]||!f.c&&(f.st==="grow"||f.st==="ripe")){f.c="";f.st="idle";}if(f.c&&f.st!=="grow"&&f.st!=="ripe")f.st="grow";if(["idle","grow","ripe","rest"].indexOf(f.st)<0)f.st="idle";if(f.nx!=="auto"&&f.nx!=="rest"&&!CROP[f.nx])f.nx="auto";f.so=clamp(f.so,10,100);});
    CROP_KEYS.forEach(function(c){if(!(L.px[c]>.4&&L.px[c]<2))L.px[c]=1;if(!(Math.abs(L.dr[c])<.1))L.dr[c]=0;});L.stock=L.stock.filter(function(s){return s&&CROP[s.c]&&isFinite(s.v);});if(!FAHOW[L.how])L.how=1;if(!FACH[L.ch])L.ch=0;L.cold=clamp(Math.floor(L.cold),0,4);
  },
  goal:function(L){return L.good>0;},
  duty:function(L){var n=L.f.filter(function(f){return f.c;}).length;return n?{gro:n*4*(L.spec==="mass"?.7:1)*(L.ch===2?1.5:1)}:{};},
  day:function(L){faDay(L);},
  week:function(L){
    CROP_KEYS.forEach(function(c){L.dr[c]=clamp(gauss()*.019,-.042,.042);});
    L.stock.forEach(function(s){s.v=Math.round(s.v*(1-CROP[s.c].keep*(combo("farm","ship")?.2:.35)));});if(L.how===2)G.bdim.soc=clamp(G.bdim.soc+.15,0,100);if(chance(.12))HOOK.log("田裡的事："+pick(FASAY),"");
  },
  month:function(L){bizPay("farm",n4Cost((L.f.length*150*faBig(L)+L.cold*160)*opsMul()),"水電與農具");},
  quarter:function(L){L.px[pick(CROP_KEYS)]=rand(1.25,1.5);},
  why:function(L){
    var b=L.f.filter(function(f){return f.so<40;}).length,r=faRipe(L).length;if(r)return "有 "+r+" 塊田熟了，等你決定要不要收。";
    if(b)return "有 "+b+" 塊田的土壤累了，種毛豆或休耕會變好。";return covOf("gro")<.65?"農夫不夠，作物長得慢，品質也會掉。":"";
  },
  busy:function(L){return L.f.some(function(f){return f.st==="ripe";})?"有田已經熟了，先收完":"";},
  fx:function(L,q){if(q.so)L.f.forEach(function(f){f.so=clamp(f.so+q.so,10,100);});if(q.q)L.f.forEach(function(f){f.q=clamp(f.q+q.q,5,99);});}
};
/* 現在就收，還是再等幾天 */
ASK.farip={safe:0,rush:1,auto:function(a,L){var r=faRipe(L),t=sum(r,function(f){return faTrend(L,f.c);}),st=G.biz.fc.slice(0,3).indexOf("storm")>=0;return !st&&t>0&&r.every(function(f){return f.rd<3;})?1:0;},
  title:function(a,L){var r=faRipe(L);return r.length?CROP[r[0].c].n+(r.length>1?"等 "+r.length+" 塊田":"")+"可以收了":"已經收完了";},
  text:function(a,L){
    var r=faRipe(L);if(!r.length)return "田裡空空的，風吹過來很舒服。";
    return r.slice(0,4).map(function(f){var t=faTrend(L,f.c);return CROP[f.c].n+"：品質 "+Math.round(f.q)+"，現在賣 "+fmtMoney(faValue(L,f))+"（行情 "+pct(L.px[f.c]||1)+(t>0?"，正在漲":t<0?"，正在跌":"")+"）";}).join("\n")+"\n接下來三天的天氣："+G.biz.fc.slice(0,3).map(function(w){return WX[w];}).join("、")+"。\n熟了以後，前四天會越來越甜，之後就會開始變老。";
  },
  ch:function(a,L){
    var r=faRipe(L);if(!r.length)return N4_NO;var l=[{t:"現在就收",sub:"馬上進帳大約 "+fmtMoney(sum(r,function(f){return faValue(L,f);})),fn:function(){return faAll(L);}},
      {t:"再等三天",sub:"可能更甜、更貴，也可能遇到下雨",fn:function(){L.hold=G.day+3;return "大家坐在田邊，看著它再甜一點";}}];
    if(L.cold)l.push({t:"收進冷藏庫",sub:"還有 "+(faStoreCap(L)-L.stock.length)+" 格，等價錢好再賣",fn:function(){var n=0;r.forEach(function(f){if(!faStore(L,f))n++;});L.hold=G.day+1;return n?"放進去 "+n+" 批":"冷藏庫已經滿了";}});return l;
  }};
ASK.fastm={safe:1,rush:2,title:"大雨要來了",text:function(a,L){var n=L.f.filter(function(f){return f.c&&CROP[f.c].storm>.2;}).length;return "氣象說這兩天會有豪雨。外面有 "+n+" 塊田還在風裡，稻草人已經先倒了。";},
  ch:function(a,L){
    var o=L.f.filter(function(f){return f.c&&CROP[f.c].storm>.2&&!f.net;}),e=o.filter(function(f){return f.g>=.8;}),c=n4Cost(o.length*170*faBig(L)*opsMul());if(!o.length)return N4_NO;
    return [{t:"全部蓋上網子",sub:"花 "+fmtMoney(c)+"，傷害少三分之二",fn:function(){bizPay("farm",c,"防災");o.forEach(function(f){f.net=1;});return "網子蓋好了，大家全身都是泥巴";}},
      {t:"快熟的先搶收，其他蓋網子",sub:(e.length?e.length+" 塊田提早收，":"沒有快熟的田，")+"農夫會很累",fn:function(){var v=0,k=o.length-e.length;e.forEach(function(f){v+=faSell(L,f,.92);});if(k)bizPay("farm",c*k/o.length,"防災");o.forEach(function(f){if(f.c)f.net=1;});staffOf("farmer").forEach(function(s){s.fat=clamp(s.fat+8,0,100);});return v?"搶在下雨前收了 "+fmtMoney(v):"網子蓋好了";}},
      {t:"賭它會轉彎",sub:"不花錢。下過雨以後，菜價會漲",fn:function(){return "大家回家以後，每個人都在看窗外";}}];
  }};
ASK.fabug={safe:1,rush:0,title:"田裡有蟲",text:function(a,L){var f=L.f[a.ref.i];return f&&f.c?"種"+CROP[f.c].n+"的那塊田："+(FABUG[a.ref.s]||FABUG[0]):"那塊田已經收掉了，蟲也搬家了。";},
  ch:function(a,L){
    var f=L.f[a.ref.i],c=n4Cost(260*faBig(L)*opsMul());if(!f||!f.c)return N4_NO;var org=L.how===2;
    return [{t:"請瓢蟲來幫忙",sub:"花 "+fmtMoney(c)+"，兩千隻，效果很好",fn:function(){bizPay("farm",c,"防蟲");f.q=clamp(f.q-2,5,99);G.stats.faBug=(G.stats.faBug||0)+1;return "瓢蟲第一天就上班了，沒有人遲到";}},
      {t:"噴藥",sub:org?"有機會失去有機的資格，名聲 −2":"花 "+fmtMoney(c*.35)+"，品質 −5",fn:function(){bizPay("farm",c*.35,"防蟲");f.q=clamp(f.q-5,5,99);if(org){L.how=1;G.rep=clamp(G.rep-2,0,100);return "蟲不見了，有機的牌子也拿下來了";}return "隔天就安靜了";}},
      {t:"大家下田用手抓",sub:"不花錢，品質 −8，大家會累",fn:function(){f.q=clamp(f.q-8,5,99);staffOf("farmer").forEach(function(s){s.fat=clamp(s.fat+6,0,100);});return "抓了三桶。有人幫最胖的那隻取了名字";}}];
  }};

/* ---------- 玩家可以做的事 ---------- */
function faLandCost(L){return Math.round(n4Cost(7000*Math.pow(1.22,Math.max(0,L.f.length-2))*opsMul(.7)*faBig(L))/100)*100;}
function faBuy(){var L=bizL("farm"),c=faLandCost(L);if(L.f.length>=FACAP[L.lv])return "最多 "+FACAP[L.lv]+" 塊田，事業升級才能再開";if(G.money<c)return "資金不足";bizPay("farm",c,"開墾新田");L.f.push(faField(58));bizXp("farm",1);return "";}
function faNext(i,c){var f=bizL("farm").f[i];if(!f||c!=="auto"&&c!=="rest"&&!CROP[c])return "";f.nx=c;if(f.st==="rest"&&c!=="rest"){f.st="idle";f.w=1;}return "";}
function faCut(i){var L=bizL("farm"),f=L.f[i];if(!f||f.st!=="ripe")return "還沒熟";faSell(L,f);return "";}
function faKeep(i){var L=bizL("farm"),f=L.f[i];if(!f||f.st!=="ripe")return "還沒熟";return faStore(L,f);}
function faOut(i){var L=bizL("farm"),s=L.stock[i];if(!s)return "";L.stock.splice(i,1);var p=L.px[s.c]||1;bizInc("farm",faStockVal(L,s),false,"庫存銷售");if(p>=1.05){L.good++;}if(p>=1.45)G.stats.faTop=1;return "";}
function faHow(v){if(FAHOW[v])bizL("farm").how=+v;return "";}
function faCh(v){var L=bizL("farm");if(!FACH[v])return "";if(+v===2&&L.lv<2)return "事業 2 級才有人來跟你買";L.ch=+v;return "";}
function faColdCost(L){return Math.round(n4Cost(9000*(L.cold+1)*opsMul(.7)*faBig(L))/100)*100;}
function faCold(){var L=bizL("farm"),c=faColdCost(L);if(L.cold>=4)return "冷藏庫已經蓋到最大了";if(G.money<c)return "資金不足";bizPay("farm",c,"冷藏庫");L.cold++;return "";}
function faNet(i){var L=bizL("farm"),f=L.f[i],c=n4Cost(170*faBig(L)*opsMul());if(!f||f.net)return "";if(G.money<c)return "資金不足";bizPay("farm",c,"防災");f.net=1;return "";}
function faAutoSet(){var L=bizL("farm");L.auto=L.auto?0:1;return "";}
