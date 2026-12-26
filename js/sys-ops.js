"use strict";
/* ================= 活動展演、餐飲品牌、選物電商、教育學院、旅宿 =================
   活動是案子做完那天要過五關；其他四種是自己經營，每週五結算一次。 */

/* ---------- 活動展演 ---------- */
var EPAY=[.6,.68,.78,.88,1.02,1.18],EOUT=["慘不忍睹","勉強收場","有點狼狽","還算順利","很成功","完美落幕"];
function evBox(p,m){                       // m：0 平均、1 押一半、2 重押
  var o={},r=p.risk,rest=EBOX_KEYS.filter(function(k){return r.indexOf(k)<0;});EBOX_KEYS.forEach(function(k){o[k]=2;});
  if(m===1){o[r[0]]=3;o[r[1]]=3;o[rest[0]]=2;o[rest[1]]=1;o[rest[2]]=1;}if(m===2){o[r[0]]=4;o[r[1]]=4;o[rest[0]]=1;o[rest[1]]=1;o[rest[2]]=0;}p.box=o;
}
function evOf(id){return G.projects.filter(function(p){return p.id===+id&&p.box;})[0]||(bizL("event")&&bizL("event").own&&bizL("event").own.id===+id?bizL("event").own:null);}
function evCap(p){return 10+(p.ven===0?1:0);}                                    // 便宜的場地多 1 格預算
/* 接案時和準備時可以改的：場地、保險。錢在結案時一起扣 */
function evVenue(id,v){var p=evOf(id);if(!p||!EVEN[v]||p.phase==="show")return "";p.ven=+v;while(sum(EBOX_KEYS,function(q){return p.box[q];})>evCap(p)){var k=EBOX_KEYS.slice().sort(function(a,b){return p.box[b]-p.box[a];})[0];p.box[k]--;}return "";}
function evInsure(id){var p=evOf(id);if(!p||p.phase==="show")return "";p.ins=p.ins?0:1;return "";}
function evExtra(p){return p.pay*((p.own?0:(EVEN[p.ven]||EVEN[1])[2])+(p.ins?EINS:0));}
function evMove(id,k,d){var p=evOf(id);if(!p||!EBOX[k]||p.phase==="show")return "";var n=sum(EBOX_KEYS,function(q){return p.box[q];});if(d>0&&n>=evCap(p))return "預算用完了，先從別的箱子拿一格";if(p.box[k]+d<0||p.box[k]+d>5)return d>0?"一個箱子最多 5 格":"";p.box[k]+=d;return "";}
function evInit(p){p.risk=shuffle(EBOX_KEYS.slice()).slice(0,2);if(p.open&&chance(.5)&&p.risk.indexOf("back")<0)p.risk[1]="back";evBox(p,0);}
/* 開場：抽五個狀況，場勘發現的弱點比較常出現 */
function evShow(p){p.phase="show";p.ok=0;p.seg=0;p.burn=0;var l=[];while(l.length<5){var f=chance(.55)?pick(p.risk):null,x=pick(EVTS.filter(function(e){return (!f||e.b===f);}));var i=EVTS.indexOf(x);if(l.indexOf(i)<0)l.push(i);}p.evs=l;bizAsk("event","eshow",p.id,1,true);}
function evOdds(p,i){var e=EVTS[p.evs[p.seg]],o=(p.open?{storm:-.2,rain:-.1,wind:-.04}[G.wx]||0:0)+(e.b==="flow"&&p.ven===0?-.08:0)+(e.b==="pr"&&p.ven===2?.12:0);return clamp(.3+p.box[e.b]*.115+roleSkill("crew")/260+EFIX[i][1]+o-(leadOf("event")&&bizL("event").sty==="rush"?.05:0),.05,.97);}
ASK.eshow={rush:0,safe:1,title:function(a){var p=evOf(a.ref);return p?"第 "+(p.seg+1)+" 段："+EVTS[p.evs[p.seg]].t:"活動結束了";},
  text:function(a){var p=evOf(a.ref);return p?"「"+p.name+"」進行中，已經化解 "+p.ok+" 個狀況。這件事要靠「"+EBOX[EVTS[p.evs[p.seg]].b]+"」，你準備了 "+p.box[EVTS[p.evs[p.seg]].b]+" 格。":"";},
  ch:function(a){var p=evOf(a.ref);if(!p||p.phase!=="show")return [{t:"好",fn:function(){return "";}}];return EFIX.map(function(f,i){return {t:f[0],sub:"成功率 "+pct(evOdds(p,i))+(f[2]?"，花 "+fmtMoney(p.pay*f[2]):i===2?"，現場人員會很累":""),fn:function(){return evStep(p,i);}};});}};
function evStep(p,i){
  var ok=chance(evOdds(p,i)),L=bizL("event"),m;if(EFIX[i][2]){bizPay("event",p.pay*EFIX[i][2]);}if(i===2)staffOf("crew").forEach(function(s){s.fat=clamp(s.fat+9,0,100);});
  if(!ok&&L.spec==="safe"&&!p.save){p.save=1;ok=true;}if(ok)p.ok++;m=ok?pick(["漂亮地化解了","觀眾完全沒發現","掌聲更大了"]):pick(["沒撐住，現場有點尷尬","大家都看到了","只好跟觀眾道歉"]);
  p.seg++;if(p.seg<5)bizAsk("event","eshow",p.id,1,true);else evEnd(p,L);return m;
}
function evEnd(p,L){
  var k=p.ok;HOOK.log("「"+p.name+"」"+EOUT[k]+"（化解 "+k+"／5）",k>=3?"good":"bad");G.rep=clamp(G.rep+(k-2.4)*(k<2.4?.9:.6),0,100);
  if(k===5){L.perf++;G.stats.perfect=1;chron("「"+p.name+"」成了傳說中的活動","stage");addOffer(Math.min(p.size||0,G.stage>=2?2:1));}L.shows++;
  var x=evExtra(p)*realF();if(x)bizPay("event",x,"場地與保險");if(p.ven===2)G.brand=clamp(G.brand+.6,0,100);
  if(p.own){
    var E=EOWN[p.k],c=E.c*Math.sqrt(bizScale()),r=c*(.5+.21*k)*(.85+G.brand/260)*(L.spec==="grand"?1.25:1)*({storm:.6,rain:.8}[G.wx]||1.05)*(p.tk==null?1:.35+.65*p.tk);if(p.ins&&k<3)r+=(c-r)*EINS_PAY*(r<c?1:0);
    r=Math.max(0,r-(p.early||0));bizInc("event",r,false,"門票");L.own=null;L.ownD=G.day;HOOK.log("自辦活動收入 "+fmtMoney(r+(p.early||0))+(p.early?"（早鳥票先收了 "+fmtMoney(p.early)+"）":""),"good");return;
  }
  if(p.perm&&G.day<p.perm&&chance(.4*realRamp())){var f=p.pay*.06;bizPay("event",f,"罰單");HOOK.log("路權還沒下來就開場，吃了一張 "+fmtMoney(f)+" 的罰單","bad");}
  var m=EPAY[k];if(p.ins&&m<1){HOOK.log("保險公司付了一部分損失","good");m+=(1-m)*EINS_PAY;}
  p.pay=Math.round(p.pay*m*(combo("event","food")?1.08:1)/10)*10;p.shown=1;p.phase="dev";finishContract(p);
}
/* 颱風天的戶外場：要不要延期 */
function evStorm(p){if(!p.open||p.dly||G.wx!=="storm"||realRamp()<=0)return false;p.dly=1;p.wait=G.day+4;bizAsk("event","estorm",p.id,1,true);return true;}
ASK.estorm={rush:1,title:"颱風來了，活動要照辦嗎？",text:function(a){var p=evOf(a.ref);return p?"「"+p.name+"」是戶外場。帳篷已經在搖了，氣象主播也在搖。":"活動已經結束了。";},
  ch:function(a){var p=evOf(a.ref),f=p?p.pay*.05:0;if(!p||!p.wait)return [{t:"好",fn:function(){return "";}}];return [{t:"延期四天",sub:"再付一次場地費 "+fmtMoney(f),fn:function(){bizPay("event",f,"場地與保險");return "大家鬆了一口氣，回家收衣服";}},{t:"照辦！",sub:"戶外的成功率會低很多",fn:function(){p.wait=0;evShow(p);return "雨衣先發下去";}}];}};
/* 自辦活動的賣票進度：越接近開場賣越快 */
function evTicket(L,p){
  if(p.tk==null)return;var d=28-(p.day-G.day);p.tk=Math.min(1.25,p.tk+p.dm/28*(d<8?1.3:d<20?.7:1.2));
  if(d<=8){var e=EOWN[p.k].c*Math.sqrt(bizScale())*p.dm/28*1.3*.45*realRamp();p.early=(p.early||0)+Math.round(e);bizInc("event",e,true,"早鳥票");}
  if(d===14&&p.tk<.42)bizAsk("event","etick",p.id,4);
}
ASK.etick={safe:2,rush:0,title:"票賣得有點慢",text:function(a){var p=evOf(a.ref);return p?"「"+p.name+"」再兩週就開場，票才賣掉 "+pct(p.tk)+"。":"活動已經結束了。";},
  ch:function(a){var p=evOf(a.ref),c=p?p.pay*.08:0;if(!p||p.tk==null)return [{t:"好",fn:function(){return "";}}];return [{t:"加強宣傳",sub:"花 "+fmtMoney(c)+"，後面會賣得比較快",fn:function(){bizPay("event",c,"宣傳");p.dm*=1.5;return "海報貼到連廁所都有";}},{t:"送票給附近的學校",sub:"人會變多，收入少一點，社會形象 +2",fn:function(){p.tk+=.12;G.bdim.soc=clamp(G.bdim.soc+2,0,100);return "校長說他也要來";}},{t:"縮小規模",sub:"拿回一些成本",fn:function(){bizInc("event",p.pay*.18,true,"退回的場地費");p.dm*=.85;return "搬走了一半的椅子，看起來剛剛好";}}];}};
BZ.event={
  init:function(L){L.shows=0;L.perf=0;L.own=null;L.ownD=-99;},
  goal:function(L){return L.perf>0;},
  duty:function(L){return L.own&&L.own.phase!=="show"?{fld:12*Math.sqrt(bizScale())}:{};},
  start:function(p,L){p.open=TPL[p.tpl].open?1:0;p.ven=1;p.ins=0;evInit(p);if(p.open&&p.size>=1)p.perm=G.day+(cov("law")>.2?EPERM_LAW:EPERM);if(!p.got){p.got=Math.round(p.pay*.3/10)*10;addMoney(p.got,"contract");}bizAsk("event","ebox",p.id,3);},
  day:function(L){
    var o=L.own;if(o&&o.phase!=="show"){evTicket(L,o);if(o.wait?G.day>=o.wait:G.day>=o.day&&!evStorm(o)){o.wait=0;evShow(o);}}
    bizProj("event").forEach(function(p){if(p.wait&&G.day>=p.wait&&p.phase!=="show"){p.wait=0;evShow(p);}});
  },
  why:function(L){var n=0;bizProj("event").forEach(function(p){if(p.perm>G.day)n++;});return n?"有 "+n+" 場的路權還在辦。":"";},
  busy:function(L){return L.own?"自辦活動還沒辦完":"";},
  fix:function(L){if(L.own&&!EOWN[L.own.k])L.own=null;}
};
/* 活動案做完之後先開場，過完五關才結案 */
var _evFinish=finishContract;finishContract=function(p){if(p.biz==="event"&&p.box&&!p.shown&&bizL("event")){if(p.phase!=="show"&&!p.wait&&!evStorm(p))evShow(p);return;}_evFinish(p);};
ASK.ebox={rush:2,safe:0,title:"把預算分到五個箱子",text:function(a){var p=evOf(a.ref);return p?"「"+p.client+"」的"+p.name+"。場勘的人說，最擔心「"+EBOX[p.risk[0]]+"」和「"+EBOX[p.risk[1]]+"」。"+(p.open?"這場在戶外，要看當天天氣。":"")+"場地、保險和細節可以在「事業」頁調。":"";},
  ch:function(a){var p=evOf(a.ref);return [["平均分配","每箱 2 格"],["加強擔心的兩箱","3、3，其他少一點"],["重押擔心的兩箱","4、4，其他幾乎沒有"]].map(function(x,i){return {t:x[0],sub:x[1],fn:function(){if(p)evBox(p,i);return "";}};});}};
function ownBlock(k){var L=bizL("event"),E=EOWN[k];if(!L||!E)return "";if(L.lv<E.lv)return "事業 "+E.lv+" 級才能自己主辦";if(L.own)return "已經在準備一場了";if(G.day-L.ownD<56)return "辦完一場要休息兩個月";return G.money<E.c*Math.sqrt(bizScale())?"資金不足":"";}
function ownStart(k){var e=ownBlock(k);if(e)return e;var L=bizL("event"),E=EOWN[k],c=Math.round(E.c*Math.sqrt(bizScale())/100)*100;bizPay("event",c);L.own={own:1,id:G.nextPid++,k:k,name:G.name+E.name,client:G.name,pay:c*.8,open:1,day:G.day+28,phase:"prep",ven:1,ins:0,tk:0,dm:clamp(.62+G.brand/220+roleSkill("mkt")/400+gauss()*.16,.35,1.25),early:0};evInit(L.own);HOOK.log("開始籌備「"+L.own.name+"」，28 天後開場","");return "";}

/* ---------- 餐飲品牌 ---------- */
function menuMul(L){
  var l=L.menu.filter(function(k){return DISH[k];}),n=l.length;if(!n)return .5;function av(i){return sum(l,function(k){return DISH[k][i];})/n;}
  return .62+av(1)*.075+av(3)*.03-av(2)*.035+[0,-.1,-.05,0,.03,.06,.05,.02,-.02][Math.min(8,n)]+l.filter(function(k){return L.hot.indexOf(k)>=0;}).length*.05+Math.min(3,L.sig)*.04;
}
function foodQ(L){return L.v2?fd2Q(L):clamp(75+(roleSkill("crew")-45)*.35-(L.shops.length-1)*(L.spec==="fine"?.6:1)-L.fr*(L.spec==="chain"?1.2:2.4)+Math.min(12,roomLvSum("testkit")*4)+(covOf("fld")-.8)*28+L.qx,5,99);}
/* 一家店的帳：生意 × 營業額 − 食材 − 抽成 − 店租 − 店員與水電。生意 1 是正常。
   店 s：t 店型、id 編號、a 開幕第幾週、b 自己的人氣、rt 店租倍率、le 租約到哪天、nt 上週淨利、ls 連續賠錢幾週、why 生意變差的原因 */
function shopFill(L,s){if(!s.id)s.id=++L.sn;["a","b","rt","le","nt","ls"].forEach(function(k,i){if(typeof s[k]!=="number"||!isFinite(s[k]))s[k]=[99,1,1,0,0,0][i];});if(!s.le)s.le=G.day+60+s.id*37%276;return s;}
function shopOld(L,s){var T=FSHOP[s.t],w=G.wx==="rain"?1-T.wx:G.wx==="storm"?1-T.wx*2:1,e=s.t==="rail"?BIZ.food.eco[G.econ.k]||1:1;return T.net*opsMul()*clamp(.5+L.q/145,.5,1.2)*menuMul(L)*w*e;}
function shopPlus(L){return (L.spec==="fine"?1.15:1)*(combo("talent","food")?1.08:1);}
function menuCost(L){var l=L.menu.filter(function(k){return DISH[k];});return l.length?sum(l,function(k){return DISH[k][2];})/l.length:3;}
function foodRatio(L){return (.3+(menuCost(L)-3)*.05)*(L.v2?fd2Buy():1);}
/* 生意有幾成：品質、菜單、天氣、這家店自己的人氣、開太多家同一種店 */
function foodTrade(L,s){
  var T=FSHOP[s.t],c=menuCost(L),n=L.shops.filter(function(x){return x.t===s.t;}).length,w=G.wx==="rain"?1-T.wx*.5:G.wx==="storm"?1-T.wx:1,e=s.t==="rail"?BIZ.food.eco[G.econ.k]||1:1;
  return clamp(.56+L.q/165,.5,1.16)*(menuMul(L)+c*.035-.105)*(1+(c-3)*.06)*1.2*w*e*(s.b||1)*(L.v2?fd2Mgr(L):1)*Math.max(.7,1-Math.max(0,n-2-L.lv*2)*.03)*FPREP[L.prep][1];
}
function shopCalc(L,s,f,z){           // f 幾個月、z 這週的運氣
  var R=FREAL[s.t],o=opsMul()*f,r=R.r*o*foodTrade(L,s)*z,x={rev:r,food:r*foodRatio(L)*mkOf("food")*FPREP[L.prep][2],cut:R.cut?r*(R.cut+(s.t==="cloud"?L.cut:0)):0,rent:R.rent*o*(s.rt||1),run:R.run*o};
  x.net=x.rev-x.food-x.cut-x.rent-x.run;return x;
}
/* 每月淨利（新舊算法照進度混合） */
function shopNet(L,s){var n=shopCalc(L,s,1,1).net,p=shopPlus(L);return realMix(shopOld(L,s)*p,n>0?n*p:n);}
/* 打平要幾成生意 */
function foodEven(t){var L=bizL("food"),R=FREAL[t];return (R.rent+R.run)/(R.r*(1-foodRatio(L)*mkOf("food")*FPREP[L.prep][2]-R.cut-(t==="cloud"?L.cut:0)));}
/* 每家店的人氣：開幕熱鬧四週，掉下來，再慢慢養熟；偶爾附近出事 */
function shopMood(L,s){
  s.a++;if(s.a===5&&s.b>1)s.b=.82;else if(s.a>5)s.b=clamp(s.b+(1.06+(L.q-70)*.004-s.b)*.06+gauss()*.125,.35,1.55);
  if(s.a>5&&chance(.032)){s.b=Math.max(.4,s.b-rand(.22,.42));s.why=pick(FBAD);}else if(s.why&&s.b>.92)s.why="";
}
BZ.food={
  init:function(L,start){L.shops=start?[{t:"cloud",d:G.day,n:"第一家店"}]:[];L.menu=["rice","bento","bubble"];L.hot=["dump","toast","curry"];L.q=72;L.qx=0;L.fr=0;L.frD=-99;L.sig=0;L.newD=-99;L.prep=1;L.cut=0;L.sn=0;L.lossD=0;},
  fix:function(L){L.shops=L.shops.filter(function(s){return s&&FSHOP[s.t];});L.menu=L.menu.filter(function(k){return DISH[k];});if(!FPREP[L.prep])L.prep=1;L.cut=clamp(L.cut,0,.2);L.shops.forEach(function(s){L.sn=Math.max(L.sn,s.id||0);});},
  goal:function(L){return L.shops.length>=2;},
  duty:function(L){return L.shops.length?{fld:L.shops.length*5.5+L.fr*1.2}:{};},
  why:function(L){
    var l=L.shops.filter(function(s){return s.nt<0;}).sort(function(a,b){return a.nt-b.nt;}),m=mkOf("food");if(l.length)return "「"+l[0].n+"」（"+FSHOP[l[0].t].name+"）上週賠了 "+fmtMoney(-l[0].nt)+(l[0].why?"，因為"+l[0].why:"")+"。";
    if(m>1.1){var d=L.menu.slice().sort(function(a,b){return DISH[b][2]-DISH[a][2];})[0];return "食材比平常貴 "+pct(m-1)+"，菜單裡最貴的是"+DISH[d][0]+"。";}return "";
  },
  week:function(L){
    L.q+=(foodQ(L)-L.q)*.2;L.qx*=.93;var S={rev:0,food:0,cut:0,rent:0,run:0},old=0,pl=shopPlus(L),add=0;
    L.shops.forEach(function(s){shopFill(L,s);var x=shopCalc(L,s,.25,rand(.9,1.1)),o=shopOld(L,s)/4*rand(.93,1.07)*pl;Object.keys(S).forEach(function(k){S[k]+=x[k];});if(x.net>0)add+=x.net*(pl-1);old+=o;s.nt=Math.round(realMix(o,x.net>0?x.net*pl:x.net));s.ls=s.nt<0?s.ls+1:Math.max(0,s.ls-2);shopMood(L,s);});
    var fr=L.fr*1500*opsMul()/4*clamp(.5+L.q/145,.5,1.2);old+=fr;
    if(L.shops.length||L.fr)bizBook("food",[["營業額",S.rev],["食材",-S.food],["外送與百貨抽成",-S.cut],["店租",-S.rent],["店員與水電",-S.run],["專精與搭配",add],["加盟權利金",fr]],old);G.stats.bowls=(G.stats.bowls||0)+Math.round(realMix(old,S.rev*.3)/2.5);
    if(L.q<50&&L.shops.length+L.fr>1&&chance((50-L.q)*.004))bizAsk("food","fsafe",null,3);
    else if(realRamp()>=1&&G.day>=L.lossD){
      var b=L.shops.filter(function(s){return s.ls>=8;}).sort(function(x,y){return x.nt-y.nt;})[0];
      if(b){L.lossD=G.day+42;bizAsk("food","floss",b.id,5);}else if(L.fr&&L.q<60&&chance(.03)){L.lossD=G.day+42;bizAsk("food","ffran",null,5);}
    }
  },
  quarter:function(L){
    L.hot=shuffle(Object.keys(DISH)).slice(0,3);if(L.shops.length)HOOK.log("這一季大家想吃："+L.hot.map(function(k){return DISH[k][0];}).join("、"),"");L.cut=Math.max(0,L.cut-.01);
    var l=L.shops.filter(function(s){shopFill(L,s);return FREAL[s.t].rent&&s.le<=G.day+42;});if(l.length&&realRamp()>=1)bizAsk("food","flease",{up:Math.round(rand(5,15)+(G.econ.k==="boom"?4:G.econ.k==="slow"||G.econ.k==="crisis"?-4:0))},6);
  },
  fx:function(L,q,f){
    if(q.q)L.qx+=q.q;if(q.cut)L.cut=Math.min(.12,L.cut+q.cut);if(q.bc)L.shops.forEach(function(s){if(s.t==="cloud")s.b=Math.max(.4,(s.b||1)+q.bc);});if(q.b1&&L.shops.length){var s1=pick(L.shops);s1.b=Math.max(.4,(s1.b||1)+q.b1);}
    if(f.foodTest){var ok=L.q>=72;G.rep=clamp(G.rep+(ok?3:-2),0,100);G.brand=clamp(G.brand+(ok?3:0),0,100);HOOK.log(ok?"評論家寫：「這家店沒有一道菜在敷衍。」":"評論家寫：「第一口很驚豔，第三口就膩了。」",ok?"good":"bad");}
  }
};
function foodShop(id){return bizL("food").shops.filter(function(s){return s.id===id;})[0]||null;}
ASK.floss={safe:1,rush:0,title:"有一家店一直在賠錢",text:function(a){var s=foodShop(a.ref);return s?"「"+s.n+"」（"+FSHOP[s.t].name+"）已經連續賠了 "+s.ls+" 週，上週賠 "+fmtMoney(Math.abs(s.nt))+"。"+(s.why?"店長說："+s.why+"。":"店長說他也不知道為什麼。"):"那家店已經收掉了。";},
  ch:function(a){var L=bizL("food"),s=foodShop(a.ref),c;if(!s)return [{t:"好",fn:function(){return "";}}];c=FREAL[s.t].r*opsMul()*.12;
    return [{t:"辦一波活動，把客人找回來",sub:"花 "+fmtMoney(c)+"，生意 +",fn:function(){bizPay("food",c,"活動與宣傳");s.b=Math.min(1.25,s.b+.35);s.ls=0;s.why="";return "門口又開始排隊了";}},{t:"收掉這家店",sub:"拿回 "+fmtMoney(shopCost(s.t)*.2)+(closeFee(s)?"，賠房東 "+fmtMoney(closeFee(s)):""),fn:function(){foodClose(L.shops.indexOf(s));G.stats.shutLoss=1;return "店長把招牌擦乾淨，才拿下來";}},{t:"再看八週",sub:"不花錢",fn:function(){s.ls=0;return "店長說他會想辦法";}}];}};
ASK.flease={safe:0,rush:1,title:"房東說要調整店租",text:function(a){var L=bizL("food"),l=leaseDue(L);return l.length?"這一季有 "+l.length+" 家店的租約到期，房東們都說要漲 "+a.ref.up+"%。其中一位說：「不然我自己開。」":"租約都處理好了。";},
  ch:function(a){var L=bizL("food"),l=leaseDue(L),u=a.ref.up/100,p=clamp(.45+cov("law")*.3+roleSkill("sal")/400,.2,.85),c=sum(l,function(s){return shopCost(s.t)*.18;});if(!l.length)return [{t:"好",fn:function(){return "";}}];
    function sign(m){l.forEach(function(s){s.rt=clamp(s.rt*(1+m),.8,1.5);s.le=G.day+336;});}
    return [{t:"接受，再簽一年",sub:"店租 +"+a.ref.up+"%",fn:function(){sign(u);return "簽好了，明年再說";}},{t:"坐下來談",sub:pct(p)+" 機率不漲，談不成多漲 3%",fn:function(){if(chance(p)){sign(0);return "房東說：「好啦，看你們認真。」";}sign(u+.03);return "房東越談越生氣";}},{t:"搬到附近便宜的地方",sub:"花 "+fmtMoney(c)+"，店租回到原價，生意要重新養",fn:function(){bizPay("food",c,"搬家");l.forEach(function(s){s.rt=1;s.le=G.day+336;s.b=Math.min(s.b,.85);});return "搬了三天，冰箱最難搬";}}];}};
function leaseDue(L){return L.shops.filter(function(s){return FREAL[s.t].rent&&s.le<=G.day+48;});}
ASK.ffran={safe:0,rush:1,title:"加盟主來公司找你",text:"他坐下來，喝完一整杯水，才說這三個月都在賠錢。",ch:function(){var L=bizL("food"),c=bizUnit()*1.2;return [{t:"派人去幫他整理店面",sub:"花 "+fmtMoney(c)+"，品質 +4",fn:function(){bizPay("food",c,"幫助加盟主");L.qx+=4;return "他隔週寄來一箱自己種的芭樂";}},{t:"請他再撐一下",sub:"有一半機率會少一家加盟店",fn:function(){if(chance(.5)&&L.fr){L.fr--;return "他把鑰匙放在桌上，說謝謝";}return "他點點頭，回去了";}}];}};
ASK.fsafe={safe:1,title:"有客人吃完不舒服",text:"三位客人說，昨天吃完肚子痛。衛生單位也打電話來了。",ch:function(){var L=bizL("food"),c=bizUnit()*3;return [{t:"全部停業檢查三天",sub:"花 "+fmtMoney(c)+"，品質 +14",fn:function(){bizPay("food",c);L.qx+=14;L.q=clamp(L.q+10,0,99);return "查出是冰箱溫度，全部換新";}},{t:"親自去探望客人，再全面檢查",sub:"花 "+fmtMoney(c*1.5)+"，社會形象 +2",fn:function(){bizPay("food",c*1.5);L.qx+=14;L.q=clamp(L.q+10,0,99);G.bdim.soc=clamp(G.bdim.soc+2,0,100);return "其中一位後來變成熟客";}},{t:"說是他們自己腸胃不好",sub:"名聲 −5",fn:function(){G.rep=clamp(G.rep-5,0,100);return "新聞播了一整天";}}];}};
function shopCost(t){return Math.round(FSHOP[t].cost*opsMul(.7)*(bizL("build")?.85:1)/100)*100;}
function foodOpenBlock(t){var L=bizL("food"),T=FSHOP[t];if(!L||!T)return "";if(L.v2&&!indLic("hyg"))return "要先有衛生管理人員，才能開分店";if(L.lv<T.lv)return "事業 "+T.lv+" 級才能開"+T.name;if(L.v2&&L.shops.length>=fd2Span())return "分店管不過來，再請一位店長或區經理";if(L.shops.length>=FCAP[L.lv])return "最多 "+FCAP[L.lv]+" 家直營店，事業升級才能再開";return G.money<shopCost(t)?"資金不足":"";}
function foodOpen(t){var e=foodOpenBlock(t);if(e)return e;var L=bizL("food");bizPay("food",shopCost(t));L.shops.push(shopFill(L,{t:t,d:G.day,n:"第 "+(L.sn+1)+" 家店",a:0,b:1.3,rt:1,le:G.day+336,nt:0,ls:0}));bizXp("food",FSHOP[t].cost/9000);HOOK.log("新的"+FSHOP[t].name+"開幕了！","good");if([5,10,20].indexOf(L.shops.length)>=0)chron("餐飲品牌開到第 "+L.shops.length+" 家店","stage");return "";}
/* 租約還沒到期就收，要賠 2 個月店租；有建造線的話，自己拆裝潢，少賠 1 個月 */
function closeFee(s){return s.le>G.day&&realRamp()>=1&&G.day-s.d>28?FREAL[s.t].rent*opsMul()*(s.rt||1)*(bizL("build")?1:2):0;}
function foodClose(i){var L=bizL("food"),s=L.shops[i];if(!s)return "";bizPay("food",-shopCost(s.t)*.2,"收店拿回");bizPay("food",closeFee(s),"提早解約");L.shops.splice(i,1);return "";}
function foodPrep(v){if(FPREP[v])bizL("food").prep=+v;return "";}
function foodFr(){var L=bizL("food");if(L.lv<2)return "事業 2 級才能開放加盟";if(L.fr>=L.shops.length*2)return "加盟店最多是直營店的兩倍";if(G.day-L.frD<14)return "兩週簽一家就好，太快顧不來";L.frD=G.day;L.fr++;bizInc("food",30000*opsMul(.5),true);return "";}
function foodDish(k){var L=bizL("food"),i=L.menu.indexOf(k);if(!DISH[k])return "";if(i>=0){if(L.menu.length<=FMENU[0])return "菜單至少要 "+FMENU[0]+" 道";L.menu.splice(i,1);return "";}if(L.menu.length>=FMENU[1])return "菜單最多 "+FMENU[1]+" 道";L.menu.push(k);return "";}
function foodNew(){var L=bizL("food"),c=Math.round(bizUnit()*.8);if(G.day-L.newD<28)return "一個月試一次新菜就好";if(G.money<c)return "資金不足";bizPay("food",c);L.newD=G.day;mor(1);if(L.sig<3&&chance(.25+Math.min(.25,(L.v2?roomLvSum("rdkit")+cov("rdchef"):roomLvSum("testkit"))*.1))){L.sig++;HOOK.log("試吃大會誕生了招牌菜！全公司都吃到撐","good");HOOK.sfx("good");}else{L.qx+=2;HOOK.log("員工試吃後說：「"+pick(["有點鹹","醬汁不錯，肉可以再嫩一點","我奶奶做的比較好吃","這個配飯剛剛好"])+"」","");}return "";}

/* ---------- 選物電商 ---------- */
function seaId(){return G.year*6+Math.floor((G.month-1)/2);}
function seaNow(){return SSEA[Math.floor((G.month-1)/2)];}
function shopErr(L){return .4*(1-cov("data")*.6)*(combo("aico","shop")?.67:1)*(L.spec==="member"?.7:1);}
/* 一種商品 g：n 名字、k 種類、D 真正會賣的量、est 預測、buy 進了幾件、left 剩幾件、c 成本、s 出清價、r 退貨率、pr 訂價。L.rf：這一檔新成本算幾成（進貨時決定，中途不變） */
function shopNew(L){
  var ra=realRamp(),U=95*(1+.42*ra)*[1,1.6,2.5,3.8,5.6][L.lv-1]*bizScale()*(.8+G.brand/160)*bizMul("shop"),e=shopErr(L);L.sid=seaId();L.wk=0;L.st="plan";L.due=G.day+5;L.rf=realF();L.ads=0;L.md="";var mo=1;if(ra>0)["cold","hot"].some(function(k){var M=SMOOD[k];if(!chance(M.p*ra))return false;mo=rand(M.lo,M.hi);L.md=pick(M.why);return true;});
  L.goods=seaNow().goods.map(function(g){var D=U*g[1]*Math.exp(gauss()*.28),k=SGK[g[0]]||"life",K=SKIND[k];return {n:g[0],k:k,D:D*mo,est:Math.round(D*Math.exp(clamp(gauss(),-1.6,1.6)*e*.6)/5)*5,err:e,q:2,buy:0,left:0,c:Math.round(SCOST+(K.c-SCOST)*ra),s:Math.round(SCLEAR+(K.s-SCLEAR)*ra),r:K.r,pr:1};});bizAsk("shop","sbuy",null,5);
}
function shopWant(g){return Math.round(g.est*SQTY[g.q][1]);}
function shopCash(L){return sum(L.goods,function(g){return shopWant(g)*g.c;});}
/* 賣一件平均賺多少（已扣抽成、運費、退貨） */
function shopUnit(L,g){var P=SPRICE*SPR[g.pr][1]*(L.spec==="brand"?1.08:1),f=L.rf,fee=P*SFEE*f,r=g.r*Math.min(1,f);return P-g.c-fee-SSHIP*f-r*(P-fee+SBACK*f-SAGAIN*g.c-(1-SAGAIN)*g.s);}
/* 整檔的廣告費 */
function shopAdCost(L,a){return sum(L.goods,function(g){return Math.min(g.est,g.buy||shopWant(g));})*SPRICE*SAD[a][1]*adsPx()*(bizL("talent")?.8:1)*L.rf;}
function shopBuy(){
  var L=bizL("shop"),c;if(!L||L.st!=="plan")return "這個檔期已經進貨了";c=shopCash(L);if(G.money<c)return "資金不足，少進一點";L.goods.forEach(function(g){g.buy=g.left=shopWant(g);});
  bizInc("shop",-c,true,"進貨");L.st="sell";L.cost=c;L.rev=0;HOOK.log("進了 "+sum(L.goods,function(g){return g.buy;})+" 件貨，花了 "+fmtMoney(c),"");return "";
}
function shopQty(i,v){var L=bizL("shop"),g=L.goods[i];if(!g||L.st!=="plan"||!SQTY[v])return "";g.q=+v;return "";}
function shopPrice(i,v){var L=bizL("shop"),g=L.goods[i];if(g&&SPR[v])g.pr=+v;return "";}
function shopAd(v){if(SAD[v])bizL("shop").ad=+v;return "";}
function shopEnd(L){
  var b=sum(L.goods,function(g){return g.buy;}),l=sum(L.goods,function(g){return g.left;}),v=sum(L.goods,function(g){return g.left*g.s;});if(L.st!=="sell"||!b)return;
  if(v)bizInc("shop",v,true,"出清");L.rev+=v;var r=clamp(1-l/b,0,1),pf=L.rev-L.cost;L.hist.unshift({n:L.name,r:r,p:pf});if(L.hist.length>8)L.hist.pop();if(r>=.8)L.good++;if(r>=.9)G.stats.soldOut=1;
  HOOK.log(L.name+"結束：賣掉 "+pct(r)+"，"+(pf>=0?"賺 ":"賠 ")+fmtMoney(Math.abs(pf))+(l?"，剩下的 "+l+" 件出清了":""),pf>=0?"good":"bad");
}
/* 照現在的速度，這一檔最後會剩幾成 */
function shopLeft(L){var b=sum(L.goods,function(g){return g.buy;}),l=sum(L.goods,function(g){return g.left;}),d=sum(SWK.slice(0,L.wk),function(x){return x;})||.12;return b?clamp(1-(1-l/b)/d,-1,1):0;}
var SWK=[.12,.15,.16,.15,.13,.11,.1,.08];
BZ.shop={
  init:function(L){L.goods=[];L.sid=0;L.st="none";L.wk=0;L.hist=[];L.good=0;L.cost=0;L.rev=0;L.due=0;L.name="";L.ad=1;L.rf=0;L.ads=0;L.md="";},
  fix:function(L){L.goods=L.goods.filter(function(g){return g&&isFinite(g.D)&&isFinite(g.est);});L.goods.forEach(function(g){if(!SKIND[g.k])g.k=SGK[g.n]||"life";["c","s","r","buy","left"].forEach(function(k,i){if(typeof g[k]!=="number"||!isFinite(g[k]))g[k]=[SCOST,SCLEAR,.05,0,0][i];});if(!SPR[g.pr])g.pr=1;if(!SQTY[g.q])g.q=2;});if(!SAD[L.ad])L.ad=1;},
  goal:function(L){return L.good>0;},
  why:function(L){if(L.st!=="sell"||L.wk<2)return "";var x=shopLeft(L),g=L.goods.slice().sort(function(a,b){return b.left/Math.max(1,b.buy)-a.left/Math.max(1,a.buy);})[0];var md=L.md&&L.wk>=3&&Math.abs(x)>.15?"因為"+L.md+"，":"";return x>.2?md+"賣得比預期慢，最後可能剩 "+pct(x)+"。賣最慢的是"+g.n+"。":x<-.15?md+"賣得很快，可能會提早賣完。":"";},
  day:function(L){if(L.sid!==seaId()){shopEnd(L);shopNew(L);L.name=seaNow().name;}else if(L.st==="plan"&&G.day>=L.due){if(G.money<shopCash(L))L.goods.forEach(function(g){g.q=1;});if(shopBuy()){L.st="skip";}}},
  week:function(L){
    if(L.st!=="sell")return;var f=(.82+Math.min(.28,roleSkill("mkt")/220))*(combo("talent","shop")?1.15:1)*SAD[L.ad][2],w=SWK[Math.min(7,L.wk)],T={sale:0,fee:0,ship:0,back:0},rf=L.rf,bs=L.spec==="brand"?1.08:1;L.wk++;
    L.goods.forEach(function(g){
      var P=SPRICE*SPR[g.pr][1]*bs,x=Math.min(g.left,Math.round(g.D*w*f*SPR[g.pr][2]*rand(.85,1.15))),b=x*g.r*Math.min(1,rf)*rand(.7,1.3);g.left-=x;if(!x)return;
      T.sale+=x*P;T.fee+=(x-b)*P*SFEE*rf;T.ship+=x*SSHIP*rf+b*SBACK*rf;T.back+=b*P-b*(1-SAGAIN)*g.s;g.back=(g.back||0)+b*SAGAIN;var n=Math.floor(g.back);g.back-=n;g.left+=n;
    });
    var ad=shopAdCost(L,L.ad)*w;L.ads+=ad;L.rev+=bizBook("shop",[["營業額",T.sale],["退貨退款",-T.back],["平台抽成",-T.fee],["運費與整理",-T.ship],["倉庫",-sum(L.goods,function(g){return g.left;})*SSTORE*rf],["廣告",-ad]],null,bizMul("shop"));
    if((L.wk===3||L.wk===6)&&rf>0){var z=shopLeft(L);if(z>.2||z<-.2)bizAsk("shop","smid",L.sid,4);}
  },
  busy:function(L){return L.st==="sell"?"這個檔期的貨還沒賣完":"";}
};
ASK.smid={title:function(){return shopLeft(bizL("shop"))>0?"賣得比預期慢":"快要賣完了";},text:function(a){var L=bizL("shop"),x=shopLeft(L);return L.sid!==a.ref||L.st!=="sell"?"這一檔已經結束了。":x>0?(L.md?L.md+"。":"")+"第 "+L.wk+" 週了，照這個速度，最後會剩下 "+pct(x)+"。倉庫的同事已經沒地方坐了。":"第 "+L.wk+" 週了，照這個速度會提早賣完。客服說，大家都在問還有沒有。";},
  auto:function(a,L){return shopLeft(L)>0?1:L.sty==="safe"?0:1;},
  ch:function(a){var L=bizL("shop"),x=shopLeft(L);if(L.sid!==a.ref||L.st!=="sell")return [{t:"好",fn:function(){return "";}}];function all(v){return function(){L.goods.forEach(function(g){if(g.left)g.pr=v;});return "價錢改好了";};}
    return x>0?[{t:"照原本的賣",sub:"",fn:function(){return "再等等看";}},{t:"全部打九折",sub:"賣出數量 ×1.25",fn:all(0)},{t:"加強廣告",sub:"剩下的檔期大約多花 "+fmtMoney((shopAdCost(L,2)-shopAdCost(L,L.ad))*(1-sum(SWK.slice(0,L.wk),function(q){return q;}))),fn:function(){L.ad=Math.max(L.ad,2);return "廣告加碼了";}},{t:"大促七五折",sub:"數量 ×1.6，主要是清庫存",fn:all(3)}]:
      [{t:"照原本的賣",sub:"",fn:function(){return "賣完就賣完";}},{t:"漲一成",sub:"賣得慢一點，每件多賺",fn:all(2)},{t:"把廣告停掉",sub:"省下廣告費",fn:function(){L.ad=0;return "不用廣告也有人買";}}];}};
ASK.sbuy={safe:1,rush:2,title:function(){return seaNow().name+"要進多少貨？";},text:function(){var L=bizL("shop");var K={};L.goods.forEach(function(g){(K[g.k]=K[g.k]||[]).push(g.n);});return Object.keys(K).map(function(k){return K[k].join("、")+"（"+SKIND[k].d+"）";}).join("；")+"。預測誤差大約 ±"+Math.round(shopErr(L)*100)+"%。想一樣一樣決定、改價錢和廣告，到「事業」頁調整。";},
  ch:function(){var L=bizL("shop");if(L.st!=="plan")return [{t:"好",fn:function(){return "";}}];function go(q){return function(){L.goods.forEach(function(g){g.q=q;});var e=shopBuy();return e||"貨進好了";};}function c(q){return fmtMoney(sum(L.goods,function(g){return Math.round(g.est*SQTY[q][1])*g.c;}));}
    return [{t:"照預測進貨",sub:c(2),fn:go(2)},{t:"保守一點",sub:c(1),fn:go(1)},{t:"大膽多進",sub:c(3),fn:go(3)},{t:"這檔先不做",sub:"",fn:function(){L.st="skip";return "先觀望";}}];}};

/* ---------- 教育學院 ---------- */
function eduStale(L,s){var e=ESUB[s].era;return e.length&&(L.mat[s]||0)<G.era.i&&e.indexOf(eraId())<0;}
/* 一班 c：s 科目、n 大小、st 學生、aim 最後會有幾位報名、rec 招生還剩幾天、left 還有幾天畢業、how 招生方式、star 名師班、corp 企業包班、re 續報幾位 */
function eduPop(L,s){return L.pp[s]||1;}
function eduRun(L){return L.cls.filter(function(c){return !(c.left<=EREAL.rec&&!c.rec);}).length;}              // 快畢業的不算，位子可以先招下一班
function eduDemand(L,s){var n=L.cls.filter(function(c){return c.s===s&&!(c.left<=EREAL.rec&&!c.rec);}).length;return Math.round((12+L.w*.5)*(1+(L.lv-1)*.3)*(ESUB[s].era.indexOf(eraId())>=0?1.25:1)*eduPop(L,s)*(BIZ.edu.eco[G.econ.k]||1)/(1+n*.45));}
/* 想上的人裡面，真的會來報名的 */
function eduCome(L,s,how,star){return eduDemand(L,s)*(1-.58*realRamp())*(how===0?.5+L.w/170:how===2?.95:1)*(star?.85:1);}
function eduSize(L,n){return Math.round(ESIZE[n][0]*(L.spec==="mass"&&n>=2?1.5:1));}
function eduCost(st){return Math.round((500+st*30)*opsMul()/10)*10;}
function eduFee(){return Math.round(ETUI+(EREAL.fee-ETUI)*realRamp());}
function eduStars(){return staffOf("crew").filter(function(s){return s.skill>=EREAL.starSk;}).length;}
function eduStarM(s){var b=EPOP_LINE[s];return EREAL.star+(b&&bizL(b)||s==="code"&&G.co==="soft"?.1:0);}
function eduBlock(s,n,star){var L=bizL("edu");if(!L||!ESUB[s]||!ESIZE[n])return "";if(eduRun(L)>=ECAP[L.lv])return "最多同時 "+ECAP[L.lv]+" 班，事業升級才能再開";if(star&&L.cls.filter(function(c){return c.star;}).length>=eduStars())return "名師班要有能力 "+EREAL.starSk+" 以上的現場人員，一人帶一班";if(eduDemand(L,s)<8)return "想上這門課的人太少了";return G.money<eduCost(eduSize(L,n))?"資金不足":"";}
/* 開班：先招生兩週，再上課八週。how 不寫就照平常的設定 */
function eduOpen(s,n,o){
  o=o||{};var e=eduBlock(s,n,o.star);if(e)return e;var L=bizL("edu"),sz=eduSize(L,n),how=EHOW[o.how]?+o.how:L.how,re=Math.min(sz,L.re[s]||0);L.re[s]=0;
  var D=eduCome(L,s,how,o.star)*Math.exp(clamp(gauss(),-2,2)*.38)*(chance(.2*realRamp())?.28:1);
  bizPay("edu",eduCost(Math.min(sz,eduDemand(L,s))),"開班準備");L.cls.push({s:s,n:+n,st:re,re:re,aim:clamp(Math.round(D),3,sz),rec:EREAL.rec,left:56,qs:0,qn:0,how:how,star:o.star?1:0,corp:0,mx:0});return "";
}
/* 招生中：人數一天一天往上跑，廣告費跟著付 */
function eduRec(L,c){
  c.rec--;var t=Math.max(c.re||0,Math.round((c.re||0)+(c.aim-(c.re||0))*Math.pow(1-c.rec/EREAL.rec,1.2))),add=t-c.st;c.st=Math.max(c.st,t);
  if(add>0&&c.how===1)bizPay("edu",add*EREAL.ad*opsMul()*adsPx()*(bizL("talent")?.8:1)*realF(),"招生廣告");if(c.how===2&&c.rec===7)staffOf("crew").forEach(function(s){s.fat=clamp(s.fat+7,0,100);});
  if(!c.rec&&c.st<eduEven(c)&&realRamp()>=.5)bizAsk("edu","eopen",{s:c.s,n:c.n,d:G.day},3);
}
function eduRoom(c){return EREAL.room[c&&c.n||0];}
/* 幾位學生才會打平 */
function eduEven(c){var f=EREAL.fee*(1-EREAL.back)*(c&&c.star?eduStarM(c.s):1);return Math.ceil((eduRoom(c)+500)/(f-30-(c&&c.how!==1?0:EREAL.ad)));}
function eduBackP(L,c){var q=c.qn?c.qs/c.qn:eduQ(L,c);return (q<45?.15:q>=70?.02:EREAL.back)*(c.how===2?.5:1);}
function eduQ(L,c){return clamp(roleSkill("crew")*.95+8+[7,1,-7,-17][c.n]+Math.min(9,roomLvSum("classroom")*3)-(eduStale(L,c.s)?7:0)-(1-covOf("fld"))*26+(c.star?6:0)+(c.mx||0),5,99);}
function eduHow(v){if(EHOW[v])bizL("edu").how=+v;return "";}
function eduMat(s){var L=bizL("edu"),c=bizUnit();if(!eduStale(L,s))return "教材還是新的";if(G.money<c)return "資金不足";bizPay("edu",c);L.mat[s]=G.era.i;return "";}
BZ.edu={
  init:function(L,start){L.cls=start?[{s:"code",n:0,st:15,left:56,qs:0,qn:0,rec:0,how:1,star:0,re:0,corp:0,mx:0}]:[];L.w=55;L.grad=0;L.term=0;L.mat={};L.auto=1;L.back=0;L.how=1;L.pp={};L.re={};L.corpD=0;},
  fix:function(L){L.cls=L.cls.filter(function(c){return c&&ESUB[c.s]&&ESIZE[c.n]&&isFinite(c.st);});L.cls.forEach(function(c){["rec","star","re","corp","mx"].forEach(function(k){if(typeof c[k]!=="number"||!isFinite(c[k]))c[k]=0;});if(!EHOW[c.how])c.how=1;if(c.rec&&!isFinite(c.aim))c.rec=0;});if(!EHOW[L.how])L.how=1;[L.pp,L.re].forEach(function(o){Object.keys(o).forEach(function(k){if(!(o[k]>=0&&o[k]<1e4))delete o[k];});});},
  goal:function(L){return L.term>0;},
  duty:function(L){return L.cls.length?{fld:sum(L.cls,function(c){return c.rec?1.5:7.5+c.st*.12;})}:{};},
  why:function(L){var l=L.cls.filter(function(c){return !c.rec&&c.st<eduEven(c);})[0],r=L.cls.filter(function(c){return c.rec;})[0];return l?ESUB[l.s].name+"班只有 "+l.st+" 位學生，坐到 "+eduEven(l)+" 位才會打平。":r?ESUB[r.s].name+"班正在招生，現在 "+r.st+" 位。":"";},
  week:function(L){
    var T={fee:0,back:0,room:0},old=0,o=opsMul()/8,m=(combo("film","edu")?1.1:1);
    L.cls.forEach(function(c){if(c.rec)return;c.qs+=eduQ(L,c);c.qn++;var f=c.corp||c.st*EREAL.fee*(c.star?eduStarM(c.s):1);T.fee+=f*o*m;T.back+=c.corp?0:f*o*m*eduBackP(L,c);T.room+=eduRoom(c)*o;old+=(c.corp?c.corp*.8:c.st*ETUI*(c.star?1.4:1))*o*m;});
    if(T.fee)bizBook("edu",[["學費",T.fee],["退費",-T.back],["教室與助教",-T.room]],old,BIZ.edu.eco[G.econ.k]||1);
  },
  day:function(L){
    L.cls.slice().forEach(function(c){
      if(c.rec>0){eduRec(L,c);return;}c.left--;
      if(c.left===EREAL.rec){var q=c.qn?c.qs/c.qn:45;if(q>=62&&!c.corp)L.re[c.s]=Math.round(c.st*rand(.2,.4));if(L.auto&&!c.corp&&!eduBlock(c.s,c.n,c.star))c.nx=eduOpen(c.s,c.n,{how:c.how,star:c.star})?0:1;}
      if(c.left<=0)eduEnd(L,c);
    });
  },
  month:function(L){
    if(L.cls.some(function(c){return c.star;}))hpMonth("edu","crew",EREAL.starSk,.12);
    if(L.lv>=3&&G.day>=L.corpD&&eduRun(L)<ECAP[L.lv]&&G.clients.some(function(c){return c.trust>=50;})&&chance(.35)){L.corpD=G.day+112;bizAsk("edu","ecorp",{c:pick(G.clients.filter(function(c){return c.trust>=50;})).name,s:pick(Object.keys(ESUB))},6);}
  },
  quarter:function(L){Object.keys(ESUB).forEach(function(k){L.pp[k]=Math.round(rand(.68,1.32)*100)/100;});var l=Object.keys(ESUB).sort(function(a,b){return L.pp[b]-L.pp[a];});HOOK.log("這一季很多人想學"+ESUB[l[0]].name+"和"+ESUB[l[1]].name+"，"+ESUB[l[l.length-1]].name+"比較冷門","");},
  fx:function(L,q){if(q.w)L.w=clamp(L.w+q.w,0,100);}
};
ASK.eopen={title:"報名的人不夠多",text:function(a){var c=eduFind(a.ref);return c?ESUB[c.s].name+"班只招到 "+c.st+" 位，要 "+eduEven(c)+" 位才會打平。教室的燈已經開了。":"這一班已經處理好了。";},
  auto:function(a){var c=eduFind(a.ref);return c&&c.st<7?1:0;},
  ch:function(a){var L=bizL("edu"),c=eduFind(a.ref),o;if(!c)return [{t:"好",fn:function(){return "";}}];o=L.cls.filter(function(x){return x!==c&&!x.rec&&x.left>28&&!x.corp;}).sort(function(x,y){return (y.s===c.s)-(x.s===c.s);})[0];
    var l=[{t:"照開",sub:"會少賺或小賠，口碑 +2",fn:function(){L.w=clamp(L.w+2,0,100);return "老師說：「人少，剛好可以慢慢教。」";}},{t:"取消，把錢退給大家",sub:"招生的錢拿不回來，口碑 −3",fn:function(){L.cls=L.cls.filter(function(x){return x!==c;});L.w=clamp(L.w-3,0,100);return "一位一位打電話道歉";}}];
    if(o)l.splice(1,0,{t:"跟"+ESUB[o.s].name+"班一起上",sub:"不會賠，那一班的品質 −4",fn:function(){o.st+=c.st;o.mx=(o.mx||0)-4;L.cls=L.cls.filter(function(x){return x!==c;});return "教室多搬了幾張椅子";}});return l;}};
function eduFind(r){return bizL("edu").cls.filter(function(c){return c.s===r.s&&c.n===r.n&&!c.rec&&c.left>=52&&c.st<eduEven(c);})[0]||null;}
ASK.ecorp={safe:0,title:function(a){return "「"+a.ref.c+"」想包一整班";},text:function(a){return "他們想請全公司來學"+ESUB[a.ref.s].name+"，25 個人，價錢先講好，不怕招不滿。";},
  ch:function(a){var L=bizL("edu"),v=25*EREAL.fee*.92;return [{t:"好，幫他們留一間教室",sub:"八週一共收 "+fmtMoney(v*opsMul())+"，要佔一個班",fn:function(){if(eduRun(L)>=ECAP[L.lv])return "可惜，教室已經滿了";L.cls.push({s:a.ref.s,n:1,st:25,re:0,rec:0,left:56,qs:0,qn:0,how:1,star:0,corp:v,mx:0});trustAdd(a.ref.c,4);return "他們自己帶了零食來";}},{t:"這次先不接",sub:"",fn:function(){return "他說下次再約";}}];}};
function eduEnd(L,c){
  var q=c.qn?c.qs/c.qn:45,S=ESUB[c.s],came=0,i;L.cls=L.cls.filter(function(x){return x!==c;});L.term++;L.grad+=c.st;G.stats.grads=(G.stats.grads||0)+c.st;L.w=clamp(L.w+(q-50)*.14,5,100);
  if(openRoles().indexOf(S.r)>=0)for(i=0;i<Math.min(3,Math.round(c.st*.07));i++)if(chance(.4+q/200)){var s=newStaff(S.r,clamp(Math.round(candBase()+5+(L.spec==="elite"?8:0)+(q-50)*.15+gauss()*6),20,90),{age:irand(21,30)});s.id=-(G.cands.length+31)-G.day*20;fillStaff(s);s.alum=1;s.mor=85;G.cands.push(s);came++;}
  if(chance(c.st*.004)){var k=addClient(clientName(0),0);k.trust=Math.max(k.trust,50);HOOK.log("畢業生開了自己的店，「"+k.name+"」成為你的客戶","good");}
  if(L.term===1||L.grad>=100&&!L.g100){if(L.grad>=100)L.g100=1;chron(L.term===1?"學院第一屆畢業，"+c.st+" 位學生":"學院累積 100 位畢業生","people");}
  HOOK.log(S.name+ESIZE[c.n][1]+" "+c.st+" 人畢業"+(came?"，有 "+came+" 位想來應徵":"")+(q>=62?"，口碑很好":q<45?"，評價普通":""),"good");L.back+=came;if(L.auto&&!c.nx&&!c.corp&&!eduBlock(c.s,c.n,c.star))eduOpen(c.s,c.n,{how:c.how,star:c.star});
}

/* ---------- 旅宿 ---------- */
var INN_ROOM=9000,INN_Q=[0,62,72,82,91,99];
function innPeak(){return INS[G.month-1]>=1.2;}
function innRate(L,i){return 78*opsMul(.6)*(1+(L.lv-1)*.25)*Math.sqrt(L.q/50)*INP[L.price[i]][1]*(L.spec==="style"?1.12:1);}
function innOcc(L,wkend){var pi=innPeak()?2:wkend?1:0,p=INP[L.price[pi]][1];return clamp(.5*INS[G.month-1]*(wkend?1.35:.86)*Math.pow(L.rv/60,.8)*(BIZ.inn.eco[G.econ.k]||1)*(INC[G.wx]||1)/Math.pow(p,1.45)*(1+(BIZ.inn.era.indexOf(eraId())>=0?.08:0))+(combo("event","inn")?.06:0),.03,1);}
function innAuto(L){L.price=[INS[G.month-1]<.85?0:1,2,L.sty==="rush"?3:2];}
/* 訂房網站帶來幾成客人：評價和知名度越高，越多人直接找你 */
function innShare(L){return clamp(.95-L.rv*.005-G.brand/500,.35,.85);}
function innCancel(L){return (G.wx==="storm"?.4:.06)*(L.cx?.25:1);}
function innFood(){return mkOf("food")*(bizL("food")?.75:1);}
/* 一週的帳 */
function innCalc(L,a,b){
  var pk=innPeak(),sh=innShare(L),m=(L.ota?1:1-sh*.6)*(L.cx?.95:1.05)*(1-innCancel(L)),R=L.rooms*(L.reno>0?2/3:1),o=opsMul(.6),B=INB[L.brk],x=Math.min(1,a*m),y=Math.min(1,b*m),g=L.grp?Math.min(1-x,.16):0;
  if(L.ob){x=Math.min(1.03,x*1.06);y=Math.min(1.05,y*1.07);}
  var n=R*(x*5+y*2+g*5),r1=innRate(L,pk?2:0),r=R*(x*5*r1+y*2*innRate(L,pk?2:1))*INN_BASE*(1+B[1]),t=R*g*5*r1*.8;
  return {n:n,occ:n/7/Math.max(1,R),full:y,rent:r,grp:t,ota:L.ota?r*sh*INN_OTA:0,brk:n*B[2]*o*innFood(),cln:n*INN_CLEAN*o*(L.spec==="group"?.75:1)};
}
BZ.inn={
  init:function(L,start){L.rooms=start?3:0;L.q=52;L.rv=62;L.price=[1,1,2];L.occ=0;L.say="";L.fw=0;L.low=0;L.ota=1;L.grp=0;L.cx=0;L.ob=0;L.brk=1;L.reno=0;if(!start)L.rooms=2;},
  fix:function(L){L.price=[0,1,2].map(function(i){return INP[L.price[i]]?L.price[i]:1;});if(!INB[L.brk])L.brk=1;["ota","grp","cx","ob"].forEach(function(k){L[k]=L[k]?1:0;});L.reno=clamp(L.reno,0,9);},
  goal:function(L){return L.low>0;},
  duty:function(L){var n=Math.pow(L.rooms,.85);return L.rooms?{fld:1.5*n,con:.4*n}:{};},
  week:function(L){
    if(leadOf("inn")){innAuto(L);L.grp=INS[G.month-1]<.85?1:0;}var a=innOcc(L,false),b=innOcc(L,true),pk=innPeak(),v=L.rooms*(a*5*innRate(L,pk?2:0)+b*2*innRate(L,pk?2:1)),X=innCalc(L,a,b),ra=realRamp();L.occ=ra>0?Math.min(1,X.occ):(a*5+b*2)/7;
    if(v)bizBook("inn",[["房租",X.rent],["旅行團",X.grp],["訂房網站抽成",-X.ota],["早餐食材",-X.brk],["清潔與備品",-X.cln]],v,BIZ.inn.eco[G.econ.k]||1);
    var hi=INP[L.price[pk?2:0]][1],goal=60+(L.q-52)*.55+(covOf("fld")-.75)*34+(covOf("con")-.75)*10-(hi-1)*13-(L.occ>.95?3:0)+(INB[L.brk][3]+(L.brk&&bizL("food")?2:0)-(L.cx?3:0)-(L.grp?2:0))*ra;L.rv=clamp(L.rv+(goal-L.rv)*.13,5,99);if(L.reno>0)L.reno--;
    if(L.ob&&X.full>.97&&ra>0&&chance(.22)){var c=innRate(L,1)*2;bizPay("inn",c,"賠償客人");L.rv=clamp(L.rv-2.5,5,99);HOOK.log("訂房賣太多，有一組客人沒房間住，幫他們找了隔壁的旅館","bad");}
    L.q=Math.max(25,L.q-.16);if(chance(.3))L.say=pick(INREV[L.rv>=58?"good":"bad"]);L.fw=L.occ>=.93?L.fw+1:0;if(L.fw>=2)G.stats.fullHouse=1;
  },
  why:function(L){return L.reno>0?"正在裝修，三分之一的房間不能住。":L.ota&&innShare(L)>.7?"有 "+pct(innShare(L))+" 的客人從訂房網站來，評價越好，直接找你的人越多。":"";},
  month:function(L){var o=opsMul(.6),x=(L.rooms*110*o+250)*(L.spec==="group"?.75:1),y=(L.rooms*50*o+250)*(L.spec==="group"?.75:1);bizPay("inn",x+(y-x)*realRamp(),"水電與維護");if(INS[G.month-1]<.85&&G.money>0&&G.day-L.day>=20)L.low=1;},
  fx:function(L,q){if(q.rv)L.rv=clamp(L.rv+q.rv,0,99);}
};
function innCost(){return Math.round(INN_ROOM*opsMul(.5)*(combo("build","inn")?.75:1)*(1+(bizL("inn").lv-1)*.25)/100)*100;}
function innAdd(n){var L=bizL("inn");n=n||1;if(L.rooms+n>INCAP[L.lv])return "最多 "+INCAP[L.lv]+" 間，事業升級才能再加";if(G.money<innCost()*n)return "資金不足";bizPay("inn",innCost()*n);L.rooms+=n;bizXp("inn",n*.9);return "";}
function innUpCost(){var L=bizL("inn");return Math.round(L.rooms*700*opsMul(.5)*(.6+L.q/60)/100)*100+800;}
function innUp(){var L=bizL("inn");if(L.q>=INN_Q[L.lv])return "這個等級的房間已經最好了，事業升級後再裝修";if(G.money<innUpCost())return "資金不足";bizPay("inn",innUpCost(),"裝修");L.q=Math.min(INN_Q[L.lv],L.q+8);if(realRamp()>0)L.reno=2;return "";}
function innSet(k,v){var L=bizL("inn");if(k==="brk"){if(INB[v])L.brk=+v;}else if(["ota","grp","cx","ob"].indexOf(k)>=0)L[k]=+v?1:0;return "";}
function innPrice(i,v){var L=bizL("inn");if(INP[v]&&i>=0&&i<3)L.price[i]=+v;return "";}
