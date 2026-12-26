"use strict";
/* ================= 太空公司：造火箭、測試、發射 =================
   L.rk 正在造的火箭 {k 大小, f 做好幾成, st build／test／ready, r 測試加的成功率, bug 還沒找到的問題, ck 檢查過幾次, t 做過的測試, tl 測試剩幾天, tk 哪一種測試, hold 等到哪天再問, late}
   L.od 要送的東西 {c 客戶, n 名字, w 重量, fee 運費, due 期限, on 有沒有裝上去, own 自己的衛星種類}、L.sat 自己的衛星 {k,d 哪天上去}、L.kn 飛過幾次累積的經驗 */
var SCWX={sun:0,cloud:0,rain:-.05,wind:-.12,cold:-.04,storm:-1};
function scOrder(L,own){
  if(own){var W=SCOWN[own];return {c:G.name,n:W.n,w:W.w,fee:0,due:9999999,on:0,own:own};}
  var m=[0,2,5,12,26,40][L.lv],w=Math.max(1,Math.min(m,Math.round(1+Math.pow(rand(0,1),1.6)*m)));
  return {c:clientName(L.lv>=3?2:0),n:pick(SCSAT),w:w,fee:Math.round(w*SCFEE*rand(.9,1.18)*(L.lv>=3?1.05:1)*opsMul()/100)*100,due:G.day+irand(70,130)+L.lv*12,on:0,own:""};
}
function scLoad(L){return sum(L.od,function(o){return o.on?o.w:0;});}
function scParts(L,k){return Math.round(n4Cost(RSZ[k].c*(L.spec==="reuse"?.65:1)*opsMul())/100)*100;}
function scBase(L,k){return RSZ[k].r+Math.min(15,L.kn*1.1)+(roleSkill("rkt")-46)*.3+Math.min(5,roomLvSum("cleanroom")*1.5)+(L.spec==="safe"?6:0)+(combo("space","aico")?3:0)+(L.bo||0);}
/* 大家以為的成功率（沒算還沒找到的問題）、真正的成功率 */
function scSay(L,wx){var r=L.rk;return r?clamp((scBase(L,r.k)+r.r)/100+(wx?SCWX[G.wx]||0:0),.05,.98):0;}
function scReal(L){var r=L.rk;return clamp(scSay(L,true)-r.bug*.1,.03,.98);}
BZ.space={
  init:function(L,start){L.rk=null;L.od=[];L.sat=[];L.kn=0;L.fly=0;L.ok=0;L.row=0;L.eff=1;L.ins=0;L.bo=0;L.say="";L.hist=[];L.odD=0;L.found=0;
    if(start){L.rk=scRk("s");L.rk.f=.5;L.od=[{c:"北嶺學院",n:"學校自己做的衛星",w:1,fee:Math.round(SCFEE*1.1/100)*100,due:G.day+90,on:1,own:""}];}},
  fix:function(L){
    L.od=L.od.filter(function(o){return o&&isFinite(o.w)&&isFinite(o.fee)&&isFinite(o.due)&&(!o.own||SCOWN[o.own]);});L.od.forEach(function(o){if(typeof o.n!=="string")o.n=SCSAT[0];if(typeof o.c!=="string")o.c="晨光天文台";});L.sat=L.sat.filter(function(s){return s&&SCOWN[s.k]&&isFinite(s.d);});
    if(L.rk){var d=scRk("s",0);if(!isObjN4(L.rk)||!RSZ[L.rk.k])L.rk=null;else{Object.keys(d).forEach(function(k){if(typeof L.rk[k]!==typeof d[k]||typeof d[k]==="number"&&!isFinite(L.rk[k]))L.rk[k]=d[k];});if(["build","test","ready"].indexOf(L.rk.st)<0)L.rk.st="build";}}
    if(!SCEFF[L.eff])L.eff=1;L.hist=L.hist.filter(function(h){return isObjN4(h)&&RSZ[h.k];});
  },
  goal:function(L){return L.ok>0;},
  duty:function(L){return L.rk&&L.rk.st==="build"?{aer:SCDUTY[L.lv]*SCEFF[L.eff].m}:{};},
  day:function(L,wk){
    var r=L.rk;
    if(G.day>=L.odD){L.odD=G.day+irand(9,17)-L.lv;if(L.od.length<5+L.lv)L.od.push(scOrder(L));}
    L.od.slice().forEach(function(o){if(o.due<=G.day){L.od.splice(L.od.indexOf(o),1);G.rep=clamp(G.rep-.8,0,100);HOOK.log("「"+o.c+"」等不到火箭，把"+o.n+"交給別家了","bad");}});
    if(!r)return;
    if(r.st==="build"){r.f+=dutyGot("space","aer")/RSZ[r.k].p;if(r.f>=1){r.f=1;r.st="ready";r.hold=0;HOOK.log(RSZ[r.k].n+"組裝完成！大家輪流上去簽名","good");HOOK.sfx("good");}}
    else if(r.st==="test"&&--r.tl<=0)scTestEnd(L);
    if(L.rk&&r.st==="ready"&&G.day>=r.hold&&!faAsked("sclaun"))bizAsk("space","sclaun",null,2);
  },
  week:function(L){L.bo*=.93;},
  month:function(L){
    var o=opsMul(),t={};L.sat=L.sat.filter(function(s){if(G.day-s.d<336*4)return true;HOOK.log("「"+SCOWN[s.k].n+"」工作了四年，在大氣層裡變成一顆流星","");return false;});
    L.sat.forEach(function(s){t[s.k]=(t[s.k]||0)+1;});Object.keys(t).forEach(function(k){var n=t[k],v=0;for(var i=0;i<n;i++)v+=SCOWN[k].inc*Math.pow(.86,i);bizInc("space",v*o,false,"衛星月費");});
    bizPay("space",n4Cost([0,700,1500,3600,9000,18000][L.lv]*o),"發射場租金");
  },
  why:function(L){
    if(!L.rk)return L.od.length?"有 "+L.od.length+" 件東西等著上太空，但是現在沒有火箭在造。":"";var b=L.od.filter(function(o){return !o.own&&o.due-G.day<21;}).length;
    if(b)return "有 "+b+" 位客戶的期限快到了。";if(L.rk.st==="build"&&covOf("aer")<.55)return "火箭工程師不夠，火箭造得很慢。";return L.rk.k!=="moon"&&!scLoad(L)?"火箭上還沒有裝任何東西。":"";
  },
  busy:function(L){return L.rk?"火箭還在發射場，先把它送上去":"";},
  fx:function(L,q){if(q.r)L.bo=clamp((L.bo||0)+q.r*1.5,-6,8);if(q.kn)L.kn+=q.kn;}
};
function scRk(k,b){return {k:k,f:0,st:"build",r:0,bug:b!==undefined?b:k==="s"?irand(0,2):irand(0,3),ck:0,t:[],tl:0,tk:"",hold:0};}

/* ---------- 造火箭、裝東西、測試 ---------- */
function scBlock(k){var L=bizL("space"),R=RSZ[k];if(!L||!R)return "";if(L.rk)return "一次只能造一枚火箭";if(L.lv<R.lv)return "事業 "+R.lv+" 級才能造"+R.n;return G.money<scParts(L,k)?"資金不足":"";}
function scBuild(k){var e=scBlock(k);if(e)return e;var L=bizL("space");bizPay("space",scParts(L,k),"火箭零件");L.rk=scRk(k);scFill(L);return "";}
/* 自動裝貨：快到期的、運費高的先上 */
function scFill(L){L=L||bizL("space");if(!L.rk)return "";var cap=RSZ[L.rk.k].cap,u=0;L.od.forEach(function(o){o.on=0;});
  L.od.slice().sort(function(a,b){return (b.due-G.day<40?1:0)-(a.due-G.day<40?1:0)||(b.own?opsMul()*SCFEE*1.2:b.fee/b.w)-(a.own?opsMul()*SCFEE*1.2:a.fee/a.w);}).forEach(function(o){if(u+o.w<=cap){o.on=1;u+=o.w;}});return "";}
function scPut(i){var L=bizL("space"),o=L.od[i];if(!o)return "";if(!L.rk)return "先造一枚火箭";if(o.on){o.on=0;return "";}if(scLoad(L)+o.w>RSZ[L.rk.k].cap)return "太重了，先拿下別的東西";o.on=1;return "";}
function scTestCost(L,t){return Math.round(n4Cost(RSZ[L.rk.k].c*SCTEST[t].c*opsMul())/10)*10;}
function scTest(t){
  var L=bizL("space"),r=L.rk,T=SCTEST[t];if(!r||!T)return "";if(r.st==="build")return "火箭還沒組裝好";if(r.st==="test")return "正在測試";if(r.t.indexOf(t)>=0)return "這個測試做過了";var c=scTestCost(L,t);if(G.money<c)return "資金不足";
  bizPay("space",c,"測試");r.st="test";r.tk=t;r.tl=T.d;G.biz.todo=G.biz.todo.filter(function(a){return a.kind!=="sclaun";});return "";
}
function scTestEnd(L){
  var r=L.rk,T=SCTEST[r.tk];r.st="ready";r.hold=G.day;if(!T)return;r.t.push(r.tk);r.r+=T.r;
  if(T.boom&&chance(T.boom*(1-roleSkill("rkt")/160))){r.st="build";r.f=.6;r.t=[];r.bug=Math.max(0,r.bug-1);L.kn+=1;G.stats.scBoom=1;HOOK.log("測試的時候，試車台炸了。沒有人受傷，火箭要重做四成","bad");return;}
  if(r.bug&&chance(.6)){r.bug--;HOOK.log(T.n+"："+T.x+"還發現"+pick(SCBUG)+"，修好了","good");}else HOOK.log(T.n+"完成："+T.x,"good");
}
function scEff(v){if(SCEFF[v])bizL("space").eff=+v;return "";}
function scIns(){var L=bizL("space");L.ins=L.ins?0:1;return "";}
function scInsCost(L){return n4Cost(sum(L.od,function(o){return o.on?o.fee:0;})*.07+scParts(L,L.rk.k)*.05);}
function scOwnCost(k){return Math.round(n4Cost(SCOWN[k].c*opsMul())/100)*100;}
function scOwn(k){var L=bizL("space"),c;if(!SCOWN[k])return "";c=scOwnCost(k);if(L.lv<3)return "事業 3 級才能有自己的衛星";if(L.sat.length+L.od.filter(function(o){return o.own;}).length>=[0,0,0,4,8,14][L.lv])return "衛星已經夠多了，事業升級才能再加";if(G.money<c)return "資金不足";bizPay("space",c,"自己的衛星");L.od.push(scOrder(L,k));return "";}

/* ---------- 今天發射，還是再檢查一次 ---------- */
ASK.sclaun={
  auto:function(a,L){var r=L.rk;if(!r||r.st!=="ready")return 0;if(SCWX[G.wx]<=-.12)return 2;return r.ck<(L.sty==="safe"?3:L.sty==="rush"?0:1)?1:0;},
  title:function(a,L){return L.rk&&L.rk.st==="ready"?RSZ[L.rk.k].n+"站在發射台上了":"發射台是空的";},
  text:function(a,L){
    var r=L.rk;if(!r||r.st!=="ready")return "風從發射台上吹過去。";var n=L.od.filter(function(o){return o.on;});
    return (r.k==="moon"?"這一次，要去月球。":n.length?"上面裝著"+n.slice(0,3).map(function(o){return "「"+o.n+"」";}).join("、")+(n.length>3?"等 "+n.length+" 件":"")+"。":"上面什麼都沒有裝。")+"今天的天氣是"+WX[G.wx]+"，接下來三天："+G.biz.fc.slice(0,3).map(function(w){return WX[w];}).join("、")+"。\n大家估計成功率 "+pct(scSay(L,true))+"。"+(r.ck?"已經多檢查過 "+r.ck+" 次。":"還沒有多檢查過。")+"沒有找到的問題，不會算在裡面。";
  },
  ch:function(a,L){
    var r=L.rk;if(!r||r.st!=="ready")return N4_NO;var c=Math.round(n4Cost(RSZ[r.k].c*.018*opsMul())/10)*10;
    return [{t:G.wx==="storm"?"大雨，今天不能發射":"今天發射！",sub:G.wx==="storm"?"等明天":"成功率大約 "+pct(scSay(L,true))+(L.ins?"，保險 "+fmtMoney(scInsCost(L)):""),fn:function(){if(G.wx==="storm"){r.hold=G.day+1;return "雨下得太大，看不到發射台";}return scGo(L);}},
      {t:"再檢查一次",sub:"花 "+fmtMoney(c)+"，兩天後再決定",fn:function(){
        bizPay("space",c,"檢查");r.ck++;r.hold=G.day+2;if(r.bug&&chance(.75)){r.bug--;L.found=(L.found||0)+1;G.stats.scBug=(G.stats.scBug||0)+1;return "找到了："+pick(SCBUG)+"。大家都沒有說話，然後一起笑了出來";}if(r.r<14)r.r+=1;return "什麼都沒找到。這不代表沒有";}},
      {t:"等天氣好一點",sub:"兩天後再看，不花錢",fn:function(){r.hold=G.day+2;return "大家坐在發射台下面，看著雲";}}];
  }};
function scGo(L){
  var r=L.rk,R=RSZ[r.k],ok=chance(scReal(L)),on=L.od.filter(function(o){return o.on;}),fee=sum(on,function(o){return o.fee;}),ins=L.ins?scInsCost(L):0,msg;
  if(ins)bizPay("space",ins,"發射保險");L.fly++;L.rk=null;L.od=L.od.filter(function(o){return !o.on;});L.hist.unshift({k:r.k,ok:ok?1:0,d:G.day,n:on.length});if(L.hist.length>8)L.hist.pop();HOOK.sfx(ok?"co_space":"error");
  if(ok){
    L.ok++;L.row++;L.kn+=1.5;G.stats.scOk=(G.stats.scOk||0)+1;G.stats.scRow=Math.max(G.stats.scRow||0,L.row);if(G.stats.scSad)G.stats.scBack=1;
    G.rep=clamp(G.rep+R.rep*(combo("space","film")?1.5:1),0,100);G.brand=clamp(G.brand+R.rep*.7,0,100);mor(2);
    var v=fee+(R.win?R.win*opsMul():0);if(v)bizInc("space",v,false,"發射運費");else bizXp("space",3);on.forEach(function(o){if(o.own)L.sat.push({k:o.own,d:G.day});else trustAdd(o.c,4);});
    msg=pick(SCGOOD);HOOK.log("發射成功！"+(v?"收到 "+fmtMoney(v):""),"good");if(L.ok===1)chron("第一枚火箭飛上了太空","stage");if(r.k==="moon"){G.stats.scMoon=1;chron("我們的火箭到了月球","stage");msg="它在月球上放下一塊小牌子。上面寫著全公司的名字，還有打掃阿姨的。";}
    L.say=msg;return "發射成功！"+msg;
  }
  L.row=0;L.kn+=3;G.stats.scSad=1;G.rep=clamp(G.rep-R.rep*.8,0,100);mor(-2);bizXp("space",2);msg=pick(SCFAIL);HOOK.log("發射失敗了","bad");
  if(ins)bizInc("space",fee*.6+scParts(L,r.k)*.5,true,"保險理賠");L.say=msg;bizAsk("space","scsad",{k:r.k,f:fee},3,true);return "發射失敗。"+msg;
}
ASK.scsad={safe:0,rush:2,title:"大家還坐在控制室",text:"螢幕已經沒有畫面了，沒有人去關。最年輕的工程師在紙上一直算，算到筆沒水。",ch:function(a,L){
  var c=n4Cost(Math.max(bizUnit()*.6,a.ref.f*.06));
  return [{t:"把失敗的原因全部公開",sub:"名聲 +1.5，社會形象 +2，下次更有把握",fn:function(){G.rep=clamp(G.rep+1.5,0,100);G.bdim.soc=clamp(G.bdim.soc+2,0,100);L.kn+=2;return "報告有四十頁。另外三家火箭公司寫信來說謝謝";}},
    {t:"請大家去吃火鍋",sub:"花 "+fmtMoney(bizUnit()*.15)+"，士氣 +5",fn:function(){bizPay("space",bizUnit()*.15,"火鍋");mor(5);return "吃到一半，有人忽然說：「是閥門！」";}},
    {t:"賠償客戶，請他們再給一次機會",sub:"花 "+fmtMoney(c)+"，馬上多兩件要送的東西",fn:function(){bizPay("space",c,"賠償客戶");L.od.push(scOrder(L),scOrder(L));return "客戶說：「我們的衛星，其實也做了兩顆。」";}}];}};

/* ---------- 成就：四種新公司 ---------- */
[["n4_farm","剛剛好的甜","在行情 145% 以上賣掉一批作物",function(){return !!G.stats.faTop;}],["n4_crop","一百次收成","農場收成 100 次",function(){return (G.stats.crops||0)>=100;}],["n4_bug","瓢蟲之友","請瓢蟲來幫忙 3 次",function(){return (G.stats.faBug||0)>=3;}],
  ["n4_time","說到就到","有 20 週的準時率在 97% 以上",function(){return (G.stats.lgOn||0)>=20;}],["n4_box","十萬個包裹","送出 10 萬件包裹",function(){return (G.stats.parcels||0)>=1e5;}],["n4_save","趕上婚禮了","車子拋錨時，派車去接 3 次",function(){return (G.stats.lgSave||0)>=3;}],
  ["n4_tri","安靜的那一隻","連續 5 次先看對最急的動物",function(){return (G.stats.vtTri||0)>=5;}],["n4_home","回家了","送 100 隻住院的動物回家",function(){return (G.stats.vtHome||0)>=100;}],["n4_old","謝謝你陪我","陪一位老朋友走完最後一段路",function(){return (G.stats.vtOld||0)>=1;}],
  ["n4_sky","雲上有一個洞","第一次發射成功",function(){return (G.stats.scOk||0)>=1;}],["n4_row","五次都成功","連續 5 次發射成功",function(){return (G.stats.scRow||0)>=5;}],["n4_back","再來一次","失敗過，之後又成功",function(){return !!G.stats.scBack;}],["n4_moon","月球上的小牌子","把火箭送到月球",function(){return !!G.stats.scMoon;}]
].forEach(function(a){ACH_BIZ.push(a);ACH.push([a[0],a[1],a[2],0]);});
/* 不等了，現在就來決定要不要發射 */
function scNow(){
  var L=bizL("space"),r=L&&L.rk;if(!r||r.st!=="ready")return "火箭還沒準備好";r.hold=G.day;if(leadOf("space"))return "負責人會決定什麼時候發射";
  if(!faAsked("sclaun"))bizAsk("space","sclaun",null,2,-1);return "";
}
