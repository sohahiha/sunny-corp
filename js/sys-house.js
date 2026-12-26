"use strict";
/* ================= 房屋仲介：聽懂客人要什麼，帶他看對的房子 =================
   L.h 手上的房子 {id, n 名字, t 三個特點, f 缺點（-1 是沒有）, p 開價（1 是行情）, z 大小, w 放了幾週}
   L.b 找房子的客人 {id, b 第幾種人, w1 w2 想要的, no 絕對不行的, kn 知道幾件事 0～3, pt 還願意等幾週, go 這週帶他看哪一間（0 是還沒排）, ch 這週聊過了沒}
   L.cr 服務費、L.rv 評價、L.rn 代管幾間、L.pre 代銷的新房子 */
COMBO.push(["realty","build","蓋好就有人住","代銷新房子快 25%"],["realty","inn","先住住看","房子帶看成功率 +6%"],["music","film","片尾那首歌","新歌的熱度 +12%"],["music","event","全場一起唱","演唱會收入 +15%"],
  ["tour","inn","行程裡的那間旅館","每團成本 −8%"],["tour","food","吃了才算去過","行程評價 +4"],["toy","shop","一打開就尖叫","玩具多賣 12%"],["toy","ship","倉庫借我放一下","玩具倉庫多放 2,000 個"],["toy","film","卡通裡的那一隻","新玩具的熱度 +20%"]);
function hsHouse(L){
  var l=shuffle(HSTAG_K.slice()),t=l.slice(0,3);if(t.indexOf("quiet")>=0&&t.indexOf("shop")>=0)t[t.indexOf("shop")]=l[3]==="quiet"?l[4]:l[3];
  var used=L.h.map(function(h){return h.n;}),n=irand(0,HSNAME.length-1),g=0;while(used.indexOf(n)>=0&&g++<20)n=irand(0,HSNAME.length-1);
  return {id:L.nid++,n:n,t:t,f:chance(.34)?irand(0,HSFLAW.length-1):-1,p:+(rand(.92,1.1)-(t.indexOf("cheap")>=0?.07:0)).toFixed(2),z:+rand(.8,1.3).toFixed(2),w:0};
}
function hsBuyer(L){
  var used=L.b.map(function(x){return x.b;}),i=irand(0,HSBUY.length-1),g=0;while(used.indexOf(i)>=0&&g++<20)i=irand(0,HSBUY.length-1);
  var B=HSBUY[i],o=HSTAG_K.filter(function(t){return t!==B[2];}),w2=chance(.65)?B[3]:pick(o),no=chance(.65)&&B[4]!==w2?B[4]:pick(o.filter(function(t){return t!==w2;}));
  return {id:L.nid++,b:i,w1:B[2],w2:w2,no:no,kn:0,pt:irand(5,8),go:0,ch:0};
}
function hsOf(L,id){return L.h.filter(function(h){return h.id===+id;})[0]||null;}
function hsBu(L,id){return L.b.filter(function(b){return b.id===+id;})[0]||null;}
function hsSlots(L){return HSSLOT[L.lv]+(L.spec==="vol"?4:0);}
function hsVal(L,h){return 52000*HSVAL[L.lv]*h.z*h.p*L.mk;}
function hsGet(L,h){return hsVal(L,h)*HSFEE[L.cr].r*(L.spec==="vol"?.94:1)*opsMul();}
/* 成交機率。real 為假時，只用已經知道的事來猜，畫面上給玩家看的是這個 */
function hsOdds(L,b,h,real){
  var k=real?3:b.kn,has=function(t){return h.t.indexOf(t)>=0;},s=.1,un=0;
  if(k>=1)s+=has(b.w1)?.32:0;else un++;if(k>=2)s+=has(b.w2)?.3:0;else un++;if(k>=3)s-=has(b.no)?.4:0;else un++;
  s+=(HSBUY[b.b][5]-h.p)*1.3+(roleSkill("hagt")-45)*.004+(covOf("hse")-.8)*.25+Math.min(.08,roomLvSum("houseroom")*.02)+(L.spec==="heart"?.1:0)+(combo("realty","inn")?.06:0);
  return {p:clamp(s,.02,.95),un:un};
}
function hsCome(L){return (.55+L.lv*.38)*(.6+L.rv/140+G.rep/300)*(G.econ.k==="boom"?1.15:G.econ.k==="crisis"?.7:1);}
function hsNew(L){return (.7+L.lv*.42)*HSFEE[L.cr].list*(.7+L.rv/200)*(G.econ.k==="crisis"?1.25:1);}
BZ.realty={
  init:function(L,start){
    L.nid=1;L.h=[];L.b=[];L.cr=1;L.rv=60;L.rn=0;L.mk=1;L.ok=0;L.row=0;L.pre=null;L.say="";L.tnD=30;L.rnD=0;L.ad=0;
    for(var i=0;i<(start?3:2);i++){L.h.push(hsHouse(L));L.b.push(hsBuyer(L));}
    if(start){L.h[0].f=-1;L.h[0].t=[L.b[0].w1,L.b[0].w2,HSTAG_K.filter(function(t){return [L.b[0].w1,L.b[0].w2,L.b[0].no].indexOf(t)<0;})[0]];}      // 第一組客人一定有適合的房子
  },
  fix:function(L){
    L.h=L.h.filter(function(h){return isObjN4(h)&&HSNAME[h.n]&&Array.isArray(h.t)&&h.id>0;}).slice(0,HSCAP[5]+2);L.h.forEach(function(h){h.t=h.t.filter(function(t){return HSTAG[t];});if(!HSFLAW[h.f])h.f=-1;["p","z"].forEach(function(q){if(!(h[q]>=.5&&h[q]<=2))h[q]=1;});if(!(h.w>=0))h.w=0;});
    L.b=L.b.filter(function(b){return isObjN4(b)&&HSBUY[b.b]&&b.id>0&&HSTAG[b.w1]&&HSTAG[b.w2]&&HSTAG[b.no];}).slice(0,HSBUYC[5]+2);L.b.forEach(function(b){b.kn=clamp(Math.floor(b.kn)||0,0,3);if(!(b.pt>=0))b.pt=4;if(!hsOf(L,b.go))b.go=0;b.ch=b.ch?1:0;});
    if(!HSFEE[L.cr])L.cr=1;L.rv=clamp(L.rv,0,99);L.mk=clamp(L.mk,.6,1.6);L.rn=clamp(Math.floor(L.rn)||0,0,HSRENT[5]);L.nid=Math.max.apply(null,[L.nid||1].concat(L.h.concat(L.b).map(function(x){return x.id+1;})));
    var P=L.pre;if(P&&!(isObjN4(P)&&P.tot>0&&P.sold>=0&&P.w>=0&&HSPRE[P.st]&&P.fee>=0&&P.dep>=0&&typeof P.n==="string"))L.pre=null;
  },
  goal:function(L){return L.ok>0;},
  duty:function(L){return {hse:L.b.filter(function(b){return b.go;}).length*4.6+L.h.length*.9+L.rn*.14+(L.pre?7:0)};},
  week:function(L){
    var got=0,cv=covOf("hse");L.b.forEach(function(b){b.ch=0;});
    var l=L.b.filter(function(b){return hsOf(L,b.go);}).slice(0,hsSlots(L));
    l.forEach(function(b){
      var h=hsOf(L,b.go);b.go=0;if(!h||L.h.indexOf(h)<0)return;
      if(!chance(.35+cv*.65)){HOOK.log("這週太忙，"+HSBUY[b.b][0]+"的帶看取消了","");return;}
      if(chance(hsOdds(L,b,h,true).p)){hsDeal(L,b,h);got++;return;}
      b.pt--;if(b.kn<3){b.kn++;HOOK.log("帶"+HSBUY[b.b][0]+"看了「"+HSNAME[h.n]+"」，沒有看上。不過你知道了："+hsKnow(b,b.kn),"");}
    });
    L.b=L.b.filter(function(b){b.pt-=.5;if(b.pt>0)return true;L.rv=clamp(L.rv-1.5,0,99);L.row=0;HOOK.log(HSBUY[b.b][0]+"等太久，去找別人了","bad");return false;});
    L.h=L.h.filter(function(h){h.w++;if(h.w<12+irand(0,8))return true;L.rv=clamp(L.rv-.5,0,99);return false;});
    function more(n,cap,len,f){for(n=Math.floor(n)+(chance(n%1)?1:0);n>0&&len()<cap;n--)f();}
    more(hsNew(L),HSCAP[L.lv],function(){return L.h.length;},function(){L.h.push(hsHouse(L));});more(hsCome(L),HSBUYC[L.lv],function(){return L.b.length;},function(){L.b.push(hsBuyer(L));});
    var o=opsMul();bizBook("realty",[["代管月費",L.rn*24*HSVAL[L.lv]*o*(.6+cv*.4)],["店租與水電",-n4Cost((150+L.lv*70)*o)],["刊登與廣告",-n4Cost((L.h.length*13+30)*o)]]);
    if(L.pre)hsPreWeek(L);
    L.rv=clamp(L.rv+((L.spec==="heart"?63:58)+(roleSkill("hagt")-45)*.3+(cv-.8)*20-L.rv)*.04,5,99);
    if(L.rn>=4&&G.day>=L.tnD&&!faAsked("hstent")){L.tnD=G.day+irand(40,64);bizAsk("realty","hstent",irand(0,HSTEN.length-1),4);}
    if(chance(.25))L.say=pick(HSSAY);if(leadOf("realty"))hsAuto(L);
  },
  month:function(L){var g={boom:1.12,grow:1.04,reco:1,slow:.93,crisis:.84}[G.econ.k]||1;L.mk=clamp(L.mk+(g-L.mk)*.2+rand(-.03,.03),.7,1.4);},
  why:function(L){
    var n=L.b.filter(function(b){return b.go;}).length;if(!n&&L.b.length&&L.h.length)return "這週還沒有排帶看，"+L.b.length+" 組客人在等。";if(!L.h.length)return "手上沒有房子。服務費收少一點，屋主比較願意交給你。";
    return L.b.some(function(b){return b.pt<=1.5;})?"有客人快要沒有耐心了。":"";
  },
  busy:function(L){return L.pre?"代銷的新房子還沒賣完":"";},
  fx:function(L,q){if(q.rv)L.rv=clamp(L.rv+q.rv,0,99);if(q.mk)L.mk=clamp(L.mk+q.mk,.7,1.4);}
};
function hsKnow(b,n){return n===1?"他想要「"+HSTAG[b.w1]+"」":n===2?"他還想要「"+HSTAG[b.w2]+"」":"他絕對不要「"+HSTAG[b.no]+"」";}
/* 談成了。有缺點先問要不要說，有時候還要談價錢 */
function hsDeal(L,b,h){
  L.b=L.b.filter(function(x){return x!==b;});L.h=L.h.filter(function(x){return x!==h;});L.b.forEach(function(x){if(x.go===h.id)x.go=0;});
  var r={b:b.b,h:h.n,v:Math.round(hsGet(L,h)),f:h.f};if(h.f>=0)bizAsk("realty","hsflaw",r,3);else if(chance(.4))bizAsk("realty","hsneg",r,3);else hsDone(L,r,1,"");
}
function hsDone(L,r,m,t){
  bizInc("realty",r.v*m,false,"服務費");L.ok++;L.row++;L.rv=clamp(L.rv+1.6,0,99);G.stats.hsOk=(G.stats.hsOk||0)+1;G.stats.hsRow=Math.max(G.stats.hsRow||0,L.row);G.rep=clamp(G.rep+.15,0,100);bizXp("realty",.8);
  HOOK.log(HSBUY[r.b][0]+"買下了「"+HSNAME[r.h]+"」"+(t||""),"good");
}
ASK.hsflaw={safe:0,rush:1,title:function(a){return "「"+HSNAME[a.ref.h]+"」有一件事";},text:function(a){return HSBUY[a.ref.b][0]+"很喜歡，已經在討論沙發要放哪裡了。\n可是你知道："+HSFLAW[a.ref.f][0]+"。";},
  ch:function(a,L){
    var r=a.ref,F=HSFLAW[r.f],c=n4Cost(F[3]*bizUnit()*.5);
    return [{t:"老實告訴他",sub:"八成還是會買，評價 +4",fn:function(){L.rv=clamp(L.rv+4,0,99);G.stats.hsTrue=(G.stats.hsTrue||0)+1;if(chance(.8)){hsDone(L,r,.95);return F[1];}L.b.push({id:L.nid++,b:r.b,w1:HSBUY[r.b][2],w2:HSBUY[r.b][3],no:HSBUY[r.b][4],kn:3,pt:5,go:0,ch:0});return "他想了很久，說還是算了。走的時候他說：「謝謝你告訴我。下一間也找你。」";}},
      {t:"先不要說",sub:"馬上成交，但是他可能會發現",fn:function(){hsDone(L,r,1);if(chance(.62)){L.rv=clamp(L.rv-9,0,99);G.rep=clamp(G.rep-1.5,0,100);L.row=0;return F[2]+"\n評價 −9，名聲 −1.5";}return "他一直沒有發現。你每次經過那條街，都會走快一點";}},
      {t:"我們出錢修好",sub:"花 "+fmtMoney(c)+"，評價 +3",fn:function(){bizPay("realty",c,"修理房子");L.rv=clamp(L.rv+3,0,99);hsDone(L,r,1);return "修好那天，屋主也來看了。他說：「早知道我就不賣了。」";}}];
  }};
ASK.hsneg={safe:2,rush:1,title:"差一點點就談成了",text:function(a){return HSBUY[a.ref.b][0]+"想買「"+HSNAME[a.ref.h]+"」，可是屋主的價錢和他的預算，中間差了一點。兩邊都看著你。";},
  ch:function(a,L){
    var r=a.ref,k=clamp(.4+roleSkill("hagt")/160,.4,.92);
    return [{t:"請屋主想想，房子空著也會寂寞",sub:"成功率 "+pct(k)+"，服務費照收",fn:function(){if(chance(k)){hsDone(L,r,.97);return "屋主把鑰匙放在桌上，說：「那盆花也留給他們。」";}L.row=0;return "屋主說，他考慮看看。後來房子被他兒子住進去了";}},
      {t:"告訴客人還有別人在看",sub:"成功率 "+pct(Math.min(.9,k+.12))+"，評價 −4",fn:function(){L.rv=clamp(L.rv-4,0,99);if(chance(Math.min(.9,k+.12))){hsDone(L,r,1.03);return "其實沒有別人。他簽名的時候，手有一點抖";}L.row=0;return "「那就讓給他吧。」他說完就走了";}},
      {t:"我們少收一點，補中間的差",sub:"一定成交，服務費少四成，評價 +3",fn:function(){L.rv=clamp(L.rv+3,0,99);hsDone(L,r,.6);return "三個人握了手。屋主說，沒看過仲介自己掏錢的";}}];
  }};
/* 代管的房子 */
var HSTEN=[["房客說冰箱會自己講話","半夜兩點，它說：「好冷。」房客錄音給你聽，是真的。"],["房客想在牆上畫一片海","他是畫家，付不出下個月的房租，但是他有藍色顏料。"],["房客養了一隻不能養的鵝","牠比狗還會看門。隔壁的小偷去年之後就沒有來過了。"],["房東想把房租漲三成","房客是一位住了十一年的老師。她把牆壁上的鉛筆身高線擦掉了一半，又停下來。"]];
ASK.hstent={safe:0,rush:1,title:function(a){return (HSTEN[a.ref]||HSTEN[0])[0];},text:function(a){return (HSTEN[a.ref]||HSTEN[0])[1];},ch:function(a,L){
  var c=n4Cost(bizUnit()*.4);
  return [{t:"去一趟，坐下來跟兩邊談",sub:"花 "+fmtMoney(c)+"，評價 +4",fn:function(){bizPay("realty",c,"代管處理");L.rv=clamp(L.rv+4,0,99);return "談了三個小時，喝了四壺茶。最後，兩邊都比昨天早睡";}},{t:"照合約辦",sub:"不花錢，會少一間代管",fn:function(){L.rn=Math.max(0,L.rn-1);return "合約第七條寫得很清楚。沒有人喜歡第七條";}},{t:"請他們自己商量",sub:"評價 −3，士氣 +1",fn:function(){L.rv=clamp(L.rv-3,0,99);mor(1);return "他們商量了一個星期，商量的內容主要是在罵你們";}}];}};

/* ---------- 代銷新房子（3 級） ---------- */
function hsPreFee(L){return Math.round(700*HSVAL[L.lv]*opsMul());}
function hsPreDep(L){return Math.round(n4Cost(hsPreFee(L)*5)/100)*100;}
function hsPreGo(st){
  var L=bizL("realty");if(L.lv<3)return "事業 3 級才能代銷新房子";if(L.pre)return "一次只能代銷一個建案";var d=hsPreDep(L);if(G.money<d)return "資金不足";if(!HSPRE[st])st=0;
  bizPay("realty",d,"代銷保證金");L.pre={n:pick(["日光","慢慢走","第七大道","有風","樟樹","轉角","五月"])+pick(["花園","之家","大樓","新城","院子"]),tot:20+L.lv*8,sold:0,w:10,st:+st,fee:hsPreFee(L),dep:d};return "";
}
function hsPreRate(L){var P=L.pre;return P?P.tot/9*HSPRE[P.st].s*(.4+covOf("hse")*.6)*(.75+L.rv/240)*L.mk*(combo("realty","build")?1.25:1):0;}
function hsPreWeek(L){
  var P=L.pre,n=Math.min(P.tot-P.sold,Math.max(0,Math.round(hsPreRate(L)*rand(.7,1.3))));P.sold+=n;P.w--;if(n)bizInc("realty",n*P.fee*HSPRE[P.st].m,false,"代銷新房子");
  if(P.sold<P.tot&&P.w>0)return;var ok=P.sold>=P.tot*.7;L.pre=null;
  if(ok){bizInc("realty",P.dep,true,"保證金退回");L.rv=clamp(L.rv+3,0,99);G.stats.hsPre=(G.stats.hsPre||0)+1;bizXp("realty",4+L.lv*2);HOOK.log("「"+P.n+"」賣出 "+P.sold+"／"+P.tot+" 戶，保證金拿回來了","good");}
  else HOOK.log("「"+P.n+"」只賣出 "+P.sold+"／"+P.tot+" 戶，不到七成，保證金沒了","bad");
}
function hsPreSt(v){var L=bizL("realty");if(L.pre&&HSPRE[v])L.pre.st=+v;return "";}

/* ---------- 玩家可以做的事 ---------- */
/* 帶哪一組客人看哪一間：0 是不排 */
function hsGo(bid,hid){
  var L=bizL("realty"),b=hsBu(L,bid);if(!b)return "";if(!+hid){b.go=0;return "";}if(!hsOf(L,hid))return "這間已經賣掉了";
  if(!b.go&&L.b.filter(function(x){return x.go;}).length>=hsSlots(L))return "這週最多帶看 "+hsSlots(L)+" 次";b.go=+hid;return "";
}
function hsTalkCost(){return Math.round(n4Cost(bizUnit()*.06)/10)*10;}
function hsTalk(bid){var L=bizL("realty"),b=hsBu(L,bid),c=hsTalkCost();if(!b)return "";if(b.kn>=3)return "已經很了解他了";if(b.ch)return "這週已經聊過了，下週再聊";if(G.money<c)return "資金不足";bizPay("realty",c,"請客人喝咖啡");b.ch=1;b.kn++;L.say="你請"+HSBUY[b.b][0]+"喝咖啡。聊到第二杯，你知道了："+hsKnow(b,b.kn)+"。";return "";}
function hsFee(v){if(HSFEE[v])bizL("realty").cr=+v;return "";}
/* 幫忙配：照目前知道的事，把每組客人配給機會最大的房子，一間只給一組 */
function hsAuto(L){
  L=L||bizL("realty");var l=[],used={};L.b.forEach(function(b){b.go=0;});L.b.forEach(function(b){L.h.forEach(function(h){l.push([hsOdds(L,b,h,false).p,b,h]);});});l.sort(function(x,y){return y[0]-x[0];});
  var n=0;l.forEach(function(x){if(n>=hsSlots(L)||x[1].go||used[x[2].id])return;x[1].go=x[2].id;used[x[2].id]=1;n++;});return "";
}
function hsRentCost(L){return Math.round(n4Cost(520*HSVAL[L.lv]*opsMul(.7))/10)*10;}
function hsRentAdd(){var L=bizL("realty"),c=hsRentCost(L);if(L.lv<2)return "事業 2 級才能幫房東代管";if(L.rn>=HSRENT[L.lv])return "最多代管 "+HSRENT[L.lv]+" 間，事業升級才能再多";if(G.money<c)return "資金不足";bizPay("realty",c,"開發房東");L.rn+=1;return "";}
