"use strict";
/* ================= 上市、股東、董事會、股市：規則 =================
   G.ipo：st 0 還沒決定、1 準備上市中、2 已上市、3 不上市。
   準備中：uw 承銷商、d0 開始那天、au 查帳 {項目:{lv 問題大小,a 0 沒事 1 改好 2 公開 3 先不說}}、rd 路演選的四站、ri 走到第幾題、rs 分數、hype 話說太滿幾次、sell／pr 賣多少和價錢、step 走到哪。
   上市後：h 五種股東 {w 佔外部股份的比例, s 滿意度}、bd 董事 {代號:交情}、bell 誰敲鐘、hid 沒說的問題、gd 這季的財測、raid 經營權大戰、lost 失去公司、port 買了誰的股票。
   股價本身還是用 sys-world.js 的 tickStock，這裡加上原因和倍率。 */
var IPO_OPEN=null;goPublic=function(){if(IPO_OPEN)IPO_OPEN();};       // 敲鐘那天才會真的上市
var IPO_GO=0,IPO_NAME=STAGES[4].name,IPO_DESC=STAGES[4].desc;
function isPub(){return !!(G&&G.stock);}
function isPriv(){return !!(G&&G.ipo&&G.ipo.st===3&&!G.stock);}
/* 不上市的公司，第 5 級叫「大型集團」 */
Object.defineProperty(STAGES[4],"name",{enumerable:true,configurable:true,get:function(){return isPriv()?"大型集團":IPO_NAME;},set:function(v){IPO_NAME=v;}});
Object.defineProperty(STAGES[4],"desc",{enumerable:true,configurable:true,get:function(){return isPriv()?"股份都在自己手上，沒有財報的壓力":IPO_DESC;},set:function(v){IPO_DESC=v;}});
/* 大公司的一份錢：估值的千分之一 */
function capU(){return Math.max(2000,Math.round(valuation()*.001/1000)*1000);}
KFXS.push({k:"cap",run:function(v){addMoney(Math.round(v*capU()),v>0?"fest":"event");},hint:function(v){return (v>0?"+":"−")+fmtMoney(Math.abs(v)*capU());}},
  {k:"stk",run:function(v){stockHit(v,"");},hint:function(v){return isPub()?"股價 "+(v>0?"+":"−")+Math.round(Math.abs(v)*1000)/10+"%":"";}},
  {k:"hs",run:function(o){Object.keys(o).forEach(function(k){holdSat(k,o[k]);});},hint:function(o){return isPub()?Object.keys(o).map(function(k){return HOLD[k].n+"滿意 "+(o[k]>0?"+":"−")+Math.abs(o[k]);}).join("、"):"";}},
  {k:"bd",run:function(v){dirAll(v);},hint:function(v){return isPub()?"董事交情 "+(v>0?"+":"−")+Math.abs(v):"";}});

/* ---------- 看公司的狀況（0～1） ---------- */
var IPOM={
  safe:function(){return clamp((G.money-G.loan)/Math.max(1,avgRevenue3()*3)+.2,0,1);},profit:function(){return G.exp3.length?G.exp3.filter(function(v){return v>0;}).length/G.exp3.length:.4;},
  grow:function(){var l=G.rev3;return l.length>1?clamp(.45+(l[l.length-1]/Math.max(1,l[0])-1)*2.2,0,1):.4;},tech:function(){return clamp(ownPatents()*.08+Object.keys(G.research.done).length*.02+(G.research.cur?.15:0),0,1);},
  brand:function(){return clamp(G.brand/75,0,1);},care:function(){return clamp((avgMorale()-45)/40+(G.policy.hours?-.15:.1),0,1);},soc:function(){return clamp(G.bdim.soc/75,0,1);},
  peer:function(){return G.rivals.length?clamp(.5+sum(G.rivals,function(r){return r.rel||0;})/G.rivals.length/60,0,1):.5;},like:function(){return clamp(G.bdim.like/75,0,1);},sea:function(){return clamp(countryCount()*.14+overseasShare()*1.5,0,1);},mor:function(){return clamp((avgMorale()-40)/45,0,1);}
};
var AUDF={
  acct:function(){var m=G.loan/Math.max(1,avgRevenue3()),b=G.exp3.filter(function(v){return v<0;}).length;return m>2.5||b>=2?2:m>.8||b?1:0;},
  law:function(){var n=REG_KEYS.filter(function(k){var r=regOf(k);return r.lv>0&&regHot(k)>.4&&r.comp<55;}).length;return n>=4?2:n>=2?1:0;},
  prod:function(){var l=liveProducts(),d=l.length?sum(l,function(p){return p.debt||0;})/l.length:0,w=G.projects.filter(function(p){return p.kind==="contract"&&p.left<0;}).length;return d>50||w>=2?2:d>25||w?1:0;},
  staff:function(){var m=avgMorale(),t=sum(G.staff,function(s){return s.fat;})/Math.max(1,G.staff.length);return m<50||t>65?2:m<62||t>48||G.policy.hours>1?1:0;},
  client:function(){var l=G.clients.map(function(c){return c.done||0;}),t=sum(l,function(x){return x;}),m=l.length?Math.max.apply(null,l):0;return t<4?0:m/t>.35?2:m/t>.2?1:0;},
  hold:function(){var s=invSat();return s<40||G.equity<.4?2:s<58||G.equity<.55?1:0;}
};

/* ---------- 開始 ---------- */
function ipoReqs(){return stageReqs(4);}
function ipoBlock(){
  var I=G.ipo;if(I.st===1)return "正在準備上市";if(isPub())return "已經上市了";if(G.stage<3)return STAGES[3].name+"才能準備上市";if(G.day<(I.cool||0))return "上次中途喊停，還要等 "+Math.ceil((I.cool-G.day)/28)+" 個月";
  if(G.stage===3&&!ipoReqs().every(function(x){return x.ok;}))return "條件還沒達成";return "";
}
function ipoStart(){
  var e=ipoBlock();if(e)return e;var I=G.ipo;Object.assign(I,ipoFresh(),{st:1,d0:G.day,step:"uw"});kitDrop("ipogo");kitAsk("ipouw",null,{pri:1});HOOK.log("開始準備上市","good");chron("決定要上市","stage");return "";
}
function ipoFresh(){return {uw:"",au:{},ai:0,rd:null,ri:0,rs:0,hype:0,sell:.2,pr:.92,step:"",dis:0,got:[]};}
function ipoPrivate(){
  if(isPub())return "已經上市了";if(G.ipo.st===1)return "正在準備上市，要先喊停";if(G.stage!==3)return "";var e=canStageUp0();if(e)return e;G.ipo.st=3;IPO_GO=1;try{e=stageUp();}finally{IPO_GO=0;}if(e){G.ipo.st=0;return e;}kitDrop("ipogo");chron("決定不上市，股份都留在自己手上","stage");return "";
}
/* 中途喊停：錢不退，半年後才能再試 */
function ipoStop(){var I=G.ipo;if(I.st!==1)return "";I.st=G.stage>=4?3:0;I.cool=G.day+168;["ipouw","ipoau","iporp","ipord","ipopr","ipobl"].forEach(function(k){kitDrop(k);});HOOK.log("上市喊停了，半年後可以再試","warn");return "";}
var canStageUp0=canStageUp;canStageUp=function(){return IPO_GO?"":canStageUp0();};
var _iUp=stageUp;stageUp=function(){
  if(G.stage!==3||IPO_GO||!G.ipo||!kitOk())return _iUp();var e=canStageUp0();if(G.ipo.st===1)return "正在準備上市，第 "+ipoWeek()+" 週";if(e)return e;if(!kitHas("ipogo"))kitAsk("ipogo",null,{pri:1,now:1});return "";
};
/* 不上市：之後的升級費 +25% */
var _iReqs=stageReqs;stageReqs=function(n){var l=_iReqs(n);if(n>=5&&isPriv()&&l.length){var f=Math.round(STAGES[n].fee*1.25);l[l.length-1]={t:"費用 "+fmtMoney(f)+"（沒有上市 +25%）",ok:G.money>=f,v:fmtMoney(G.money)};}return l;};
var _iUp2=stageUp;stageUp=function(){var a=G.stage,p=isPriv(),e=_iUp2();if(!e&&p&&G.stage>a&&G.stage>=5)addMoney(-Math.round(STAGES[G.stage].fee*.25),"stage");return e;};
KIT.ipogo=function(){
  if(G.stage!==3||G.ipo.st)return null;return {kick:"公司的下一步",title:"要不要上市？",text:"公司夠大了，交易所寄來了一份表格，還附了一張參觀票。\n上市可以拿到一大筆錢，用股票買公司，更多人認識你。但是以後會有股東、財報，做的決定也會被大家看著。\n不上市，股份都在自己手上，沒有人催你。只是以後升級費多 25%，也沒有這筆錢。",note:"選了不上市，以後還是可以改變主意",ic:"crown",tone:"#fcf1d8",snd:"stk_bell",
    choices:[{t:"準備上市",sub:"大約 12 週，賣出一部分的股份",fn:function(){return ipoStart()||"承銷商開始打電話來了";}},{t:"不上市",sub:"馬上升級為「大型集團」",fn:function(){return ipoPrivate()||"你把那張參觀票夾在書裡";}},{t:"再想想",sub:"到「財務」的「股市」可以決定",fn:function(){return "表格先放在抽屜裡";}}]};
};
function ipoWeek(){return Math.floor((G.day-G.ipo.d0)/7)+1;}
function ipoK(){return G.ipo.uw?IPO_UW[G.ipo.uw].days/84:1;}
function ipoAt(d){return G.day-G.ipo.d0>=Math.round(d*ipoK());}

/* ---------- 1 找承銷商 ---------- */
KIT.ipouw=function(){
  if(G.ipo.st!==1||G.ipo.uw)return null;return {kick:"上市準備・第 1 週",title:"找誰幫忙上市？",text:"承銷商會陪你走完全程，幫你找買股票的人。\n"+IPO_UWK.map(function(k){return IPO_UW[k].n+"："+IPO_UW[k].x;}).join("\n"),ic:"bank",tone:"#e4eef7",snd:"stk_bell",
    choices:IPO_UWK.map(function(k){var U=IPO_UW[k];return {t:U.n,sub:"手續費 "+pct(U.fee)+"。"+U.t,fn:function(){return ipoUw(k);}};})};
};
function ipoUw(k){var I=G.ipo;if(I.st!==1||!IPO_UW[k])return "";I.uw=k;I.step="au";addMoney(-2*capU(),"event");IPO_AUDK.forEach(function(a){I.au[a]={lv:AUDF[a](),a:0};});I.aq=IPO_AUDK.filter(function(a){return I.au[a].lv>0;});return IPO_UW[k].n+"說：下週開始查帳";}

/* ---------- 2 查帳 ---------- */
KIT.ipoau=function(a){
  var I=G.ipo,k=a.d.k,A=IPO_AUD[k],q=I.au[k];if(I.st!==1||!q||q.a||!q.lv)return null;var strict=I.uw==="trust",big=q.lv>1,c=(big?7:3),n=IPO_AUDK.indexOf(k)+1;
  return {kick:"上市準備・查帳",title:A.n+(big?"有大問題":"有一點問題"),text:A.t[q.lv]+"\n要怎麼處理？",ic:A.ic,tone:"#fdeedd",snd:"paper",
    choices:[{t:A.fix[0],sub:"花 "+fmtMoney(c*capU())+(k==="prod"||k==="staff"?"，今天大家比較累":""),fx:{cap:-c,fat:k==="prod"?6:0},say:A.fix[1],fn:function(){q.a=1;audFix(k);return "";}},
      {t:A.dis[0],sub:"賣股票的價錢 −"+(big?5:2)+"%，信任 +",fx:{trust:big?2:1},say:A.dis[1],fn:function(){q.a=2;I.dis+=big?.05:.02;return "";}},
      {t:A.hid[0],sub:strict?"百年信託查得很細，很難瞞過去":"現在不花錢。之後 18 個月，有 35% 的機率被發現",say:function(){return strict&&q.a===2?"你還沒開口，查帳的人就把那一頁翻開了。最後還是寫進了說明書，寫得比較大。":A.hid[1];},fn:function(){if(strict&&chance(.75)){q.a=2;I.dis+=big?.08:.04;return "";}q.a=3;return "";}}].map(function(x){var f=x.fn,s=x.say;x.say=null;x.fn=function(){f();return audSay(typeof s==="function"?s():s);};return x;})};
};
function audSay(t){kitTell({kick:"上市準備・查帳",title:"處理好了",text:t,ic:"check",tone:"#e6f3e2",snd:"click"},true);return "";}
function audFix(k){
  if(k==="law")REG_KEYS.forEach(function(q){var r=regOf(q);if(r.comp<65)r.comp=65;});if(k==="prod")liveProducts().forEach(function(p){p.debt=Math.max(0,(p.debt||0)-25);});if(k==="acct"&&G.loan>0){var v=Math.min(G.loan,Math.max(0,Math.round(G.money*.2)));if(v>0){G.loan-=v;addMoney(-v,"loan");}}
  if(k==="staff"){mor(3);G.policy.hours=0;}if(k==="client"){var c=G.clients.slice().sort(function(a,b){return (b.done||0)-(a.done||0);})[0];if(c)c.trust=clamp(c.trust+10,0,100);}if(k==="hold")G.invs.forEach(function(i){i.sat=clamp(i.sat+15,0,100);});
}

/* ---------- 3 路演 ---------- */
function roadAuto(){return IPO_ROADK.slice().sort(function(a,b){function v(k){return sum(IPO_ROAD[k].qs,function(q){return IPOM[q.m]();});}return v(b)-v(a);}).slice(0,4);}
function ipoRoad(l){l=(l||[]).filter(function(k,i,a){return IPO_ROAD[k]&&a.indexOf(k)===i;});var I=G.ipo;if(I.st!==1||I.step!=="rp")return "現在還不能選";if(l.length!==4)return "要選 4 種";I.rd=l;I.step="rd";I.ri=0;kitDrop("iporp");return "";}
KIT.iporp=function(){
  var I=G.ipo;if(I.st!==1||I.rd)return null;var l=roadAuto();return {kick:"上市準備・路演",title:"要去拜訪誰？",text:"接下來四個星期，要去跟投資人說明你的公司。8 種人只來得及見 4 種，每一種想聽的都不一樣。",note:"承銷商建議："+l.map(function(k){return IPO_ROAD[k].n;}).join("、"),good:1,ic:"brief",tone:"#e4eef7",snd:"stk_bell",
    choices:[{t:"照承銷商的建議",sub:"都是公司比較有把握的",fn:function(){return ipoRoad(l)||"行李箱拿出來了";}},{t:"我自己挑",sub:"到「財務」的「股市」選",fn:function(){ipoPage("road");return "";}}]};
};
KIT.ipord=function(){
  var I=G.ipo;if(I.st!==1||!I.rd||I.ri>=8)return null;var k=I.rd[Math.floor(I.ri/2)],R=IPO_ROAD[k],q=R.qs[I.ri%2],v=IPOM[q.m](),good=v>=.5,first=I.ri%2===0;
  function done(s,t,h){
    I.rs+=s;if(h)I.hype++;I.ri++;var end=I.ri%2===0,m=(s>=2?"他們滿意地點頭":s>=1?"他們覺得還可以":"他們的表情沒有變");if(end)m+="。"+ipoGot(k);
    if(!end)kitAsk("ipord",null,{now:1,pri:1});kitTell({kick:"路演・"+R.n,title:end?"第 "+I.ri/2+" 站結束了":"他們寫了筆記",text:t,note:m,good:s>=1.5?1:s<1?0:undefined,ic:"brief",tone:"#e4eef7",snd:"click"},true);return "";
  }
  return {kick:"路演・第 "+(Math.floor(I.ri/2)+1)+" 站，第 "+(I.ri%2+1)+" 題",title:R.n,text:(first?R.x+"\n":"")+"「"+q.q+"」",note:"他們想聽："+R.w,ic:"brief",tone:"#e4eef7",snd:"paper",
    choices:[{t:"照實說",sub:good?"公司這方面不錯":"公司這方面不太好，但是他們喜歡老實的人",fn:function(){return done(.7+v*1.8,q.a[good?0:1]);}},
      {t:"說大一點",sub:"加分比較多。做不到的話，第一季財報會扣更多",fn:function(){return done(good?2.4:1.7,q.a[2],!good||v<.75);}},{t:"說小一點",sub:"不會加分，也不會出錯",fn:function(){return done(.9,q.a[3]);}}]};
};
function ipoGot(k){var I=G.ipo;I.got.push(k);if(k==="team")mor(4);if(k==="local")G.bdim.like=clamp(G.bdim.like+2,0,100);if(k==="sea")worldList().forEach(function(c){G.world[c].brand=clamp(G.world[c].brand+6,0,100);});return IPO_ROAD[k].ok;}

/* ---------- 4 定價 ---------- */
/* 有幾倍的人想買：路演成績、價錢、公開說明的問題 */
function ipoDemand(pr){var I=G.ipo;return clamp(1.5*(.55+I.rs/18)*Math.pow(.92/(pr||I.pr),3)*(1-I.dis*.6)*(ECON[G.econ.k].fund>1?1.1:ECON[G.econ.k].fund<.8?.75:1),.3,6);}
function ipoVal(){return valuation()*(1-G.ipo.dis)*(G.ipo.got.indexOf("growth")>=0?1.04:1);}
function ipoCash(s,p){return Math.round(ipoVal()*(s||G.ipo.sell)*(p||G.ipo.pr)*(1-IPO_UW[G.ipo.uw||"corner"].fee)/1e4)*1e4;}
function ipoPrice(s,p){
  var I=G.ipo;s=+s;p=+p;if(I.st!==1||I.step!=="pr")return "現在還不能定價";if(!IPO_SELL.some(function(x){return x[0]===s;})||!IPO_PRICE.some(function(x){return x[0]===p;}))return "";I.sell=s;I.pr=p;I.step="bl";kitDrop("ipopr");return "";
}
KIT.ipopr=function(){
  var I=G.ipo;if(I.st!==1||I.step!=="pr")return null;function C(t,s,p){return {t:t,sub:"大約拿到 "+fmtMoney(ipoCash(s,p))+"，搶著買的人有 "+ipoDemand(p).toFixed(1)+" 倍，你剩 "+pct(G.equity*(1-s)),fn:function(){return ipoPrice(s,p)||"價錢定好了";}};}
  return {kick:"上市準備・定價",title:"賣多少？賣多貴？",text:"承銷商把一張白紙推過來，請你寫兩個數字。\n賣得越多，拿到越多錢，你自己的股份也越少。低於 34%，比較容易被人搶走公司。",note:"路演成績 "+I.rs.toFixed(1)+" 分"+(I.dis?"・因為公開說明的問題，價錢 −"+pct(I.dis):""),ic:"coin",tone:"#fcf1d8",snd:"paper",
    choices:[C("賣 20%，價錢合理",.2,.92),C("賣 10%，價錢保守",.1,.8),C("賣 30%，價錢大膽",.3,1.05),{t:"我自己決定",sub:"到「財務」的「股市」選",fn:function(){ipoPage("price");return "";}}]};
};

/* ---------- 5 敲鐘 ---------- */
function ipoOld(){return G.staff.slice().sort(function(a,b){return a.hired-b.hired||a.id-b.id;})[0]||null;}
function ipoYoung(){return G.staff.slice().sort(function(a,b){return a.age-b.age||b.hired-a.hired||a.id-b.id;})[0]||null;}
function ipoClient(){return G.clients.length?G.clients.slice().sort(function(a,b){return (b.done||0)-(a.done||0);})[0].name:"";}
function ipoSaga(){var k=Object.keys(G.saga.l).filter(function(k){return G.saga.l[k].end&&(k==="soft"||bizL(k));})[0];return k||"";}
KIT.ipobl=function(){
  var I=G.ipo;if(I.st!==1||I.step!=="bl")return null;var l=["all","old","self","client","intern","saga"].filter(function(k){return k==="client"?ipoClient():k==="saga"?ipoSaga():k==="old"||k==="intern"?G.staff.length:true;});
  return {kick:"上市準備・最後一週",title:"誰來敲鐘？",text:"交易所打電話來，說那天可以帶一位代表上台。槌子有點重，請他先練習。",ic:"crown",tone:"#fcf1d8",snd:"stk_bell",
    choices:l.map(function(k){var B=IPO_BELL[k],w=k==="old"?ipoOld().name:k==="intern"?ipoYoung().name:k==="client"?ipoClient():k==="saga"?SAGA[ipoSaga()].who:"";return {t:B.n+(w?"（"+w+"）":""),sub:"以後一直有效："+B.t,fn:function(){I.bell=k;I.bellW=w;I.bellK=k==="saga"?ipoSaga():"";I.step="go";return "後天就要敲鐘了";}};})};
};
/* 敲鐘那天 */
function ipoRing(){
  var I=G.ipo,v0=ipoVal(),U=IPO_UW[I.uw],cash=ipoCash(),dm=ipoDemand(),x4=G.stage===3,B,t;
  var pop=clamp((dm-1)*.1+(I.got.indexOf("trader")>=0?.06:0)+gauss()*.03*U.vol*2,-.18,.45);
  function open(){addMoney(cash,"invest");G.equity*=1-I.sell;if(I.got.indexOf("team")>=0)G.equity*=.98;initStock();var S=G.stock,fair=valuation()/S.n;S.ipo=fair*I.pr*(1-I.dis);S.p=S.ipo*(1+pop);S.sent=clamp(S.p/fair-1,-.2,.3);S.hist=[Math.round(S.ipo*100)/100,Math.round(S.p*100)/100];S.exp=Math.max(1000,avgRevenue3()*3*(I.got.indexOf("growth")>=0?1.06:1.02));if(G.equity>=.51)unlock("owner");unlock("ipo");}
  IPO_OPEN=open;I.st=2;if(x4){var e;IPO_GO=1;try{e=stageUp();}finally{IPO_GO=0;IPO_OPEN=null;}if(e){I.st=1;return e;}}else open();IPO_OPEN=null;
  G.brand=clamp(G.brand+8,0,100);if(U.like)G.bdim.like=clamp(G.bdim.like+U.like,0,100);
  holdInit();I.date=G.day;I.hid=IPO_AUDK.filter(function(k){return I.au[k]&&I.au[k].a===3;}).map(function(k){return {k:k,d:chance(.35)?G.day+irand(70,18*28):0,lv:I.au[k].lv};});I.bd={};if(I.got.indexOf("peer")>=0)I.bd.exrival=60;
  if(I.bell==="all")memGive("i_bell");if(I.bell==="self")G.invs.forEach(function(i){i.sat=clamp(i.sat+3,0,100);});if(G.month===12){G.wx="cold";G.stats.bell2=1;}
  B=IPO_BELL[I.bell]||IPO_BELL.all;t=B.x.replace("{old}",I.bellW).replace("{young}",I.bellW).replace("{client}",I.bellW).replace("{saga}",I.bellW);
  t+="\n第一天的股價，從 $"+G.stock.ipo.toFixed(2)+(pop>=0?" 漲到 $":" 跌到 $")+G.stock.p.toFixed(2)+(pop>.2?"。交易所門口有人在歡呼，其中一個是你的承銷商。":pop>=0?"。不多不少，大家都鬆了一口氣。":"。回公司的車上很安靜，司機把收音機關了。")+(G.month===12?"\n外面下雪了。鐘聲跟街上的聖誕歌混在一起，分不出是哪一個。":"");
  stockWhy("上市第一天",pop>=0?1:-1);G.stock.why[0].w=pop;
  kitTell({kick:"敲鐘上市",title:G.name+"上市了",text:t,note:"拿到 "+fmtMoney(cash)+"・你還有 "+pct(G.equity)+" 的股份・"+B.t,good:1,ic:"crown",tone:"#fcf1d8",snd:"stk_open",ok:"回公司吧"},true);kitAsk("dirs",null,{});G.stats.ipoPop=pop;HOOK.fx&&HOOK.fx("ring");chron("敲鐘上市，敲鐘的是"+(I.bellW||B.n)+(G.month===12?"。那天下雪":""),"stage");return "";
}
/* 每天看看要做哪一步 */
function ipoDay(){
  var I=G.ipo;if(I.st!==1)return;
  if(I.step==="uw"){if(!kitHas("ipouw"))kitAsk("ipouw",null,{pri:1});return;}
  if(I.step==="au"){
    if(I.aq.length&&ipoAt(7+I.ai*5)&&!kitHas("ipoau")){kitAsk("ipoau",{k:I.aq.shift()},{pri:1});I.ai++;}
    else if(!I.aq.length&&!kitHas("ipoau")&&ipoAt(35)){I.step="rp";kitAsk("iporp",null,{pri:1});}return;}
  if(I.step==="rp"){if(I.rd)I.step="rd";else if(!kitHas("iporp")&&ipoAt(46))ipoRoad(roadAuto());return;}
  if(I.step==="rd"){if(I.ri>=8){if(ipoAt(65)){I.step="pr";kitAsk("ipopr",null,{pri:1});}}else if(ipoAt(37+I.ri/2*7)&&!kitHas("ipord"))kitAsk("ipord",null,{pri:1});return;}
  if(I.step==="pr"){if(!kitHas("ipopr")&&ipoAt(74)){ipoPrice(.2,.92);}return;}
  if(I.step==="bl"){if(ipoAt(76)&&!kitHas("ipobl"))kitAsk("ipobl",null,{pri:1});return;}
  if(I.step==="go"&&ipoAt(83)&&G.dow<5)ipoRing();
}
function ipoPage(){}                      // 打開股市頁，在 ui-ipo.js 接上

/* ---------- 敲鐘的好處 ---------- */
var _iQuit=quitMult;quitMult=function(s){return _iQuit(s)*(G.ipo&&G.ipo.bell==="old"&&isPub()?.9:1);};
var _iBiz=bizMul;bizMul=function(k){return _iBiz(k)*(G.ipo&&G.ipo.bell==="saga"&&G.ipo.bellK===k&&isPub()?1.04:1);};
var _iFin=finishContract;finishContract=function(p){var c=G.ipo&&G.ipo.bell==="client"&&isPub()?clientBy(p.client):null,t=c?c.trust:0;_iFin(p);if(c&&c.trust>t)c.trust=clamp(c.trust+(c.trust-t)*.1,0,100);};

/* ================= 股價 ================= */
/* 一件事讓股價動：一半馬上反應，剩下的幾天內慢慢反映 */
function stockHit(v,t){var S=G.stock;if(!S||!v)return;S.p=Math.max(.05,S.p*(1+v*.5));S.sent=clamp(S.sent+v,-.6,.6);if(t){stockWhy(t,v>0?1:-1);S.why[0].w=v;}}
/* 沒有另外說明原因的效果，用視窗的標題當原因 */
var _iPick=kitPick;kitPick=function(a,x,c){var S=G.stock,n=S?S.why.length&&S.why[0]:null,r=_iPick(a,x,c);if(G.stock&&c.fx&&c.fx.stk&&G.stock.why[0]===n){stockWhy(x.title,c.fx.stk>0?1:-1);G.stock.why[0].w=c.fx.stk;}return r;};
stockMul=function(){return dayMemo("stkm",function(){return (hasDir("shorty")?1.03:1)*(1+(holdAvg()-55)*.0022);});};
stockVol=function(){var I=G.ipo,U=I&&IPO_UW[I.uw];return (U&&G.day-(I.date||0)<336?U.vol:1)*(I&&I.got&&I.got.indexOf("green")>=0?.85:1);};

/* ---------- 股東 ---------- */
function holdInit(){
  var I=G.ipo,U=IPO_UW[I.uw]||{own:{}},g=I.got||[];I.h={};HOLD_KEYS.forEach(function(k){I.h[k]={w:HOLD[k].w+(U.own[k]||0),s:62};});
  if(g.indexOf("pension")>=0)I.h.long.w+=.1;if(g.indexOf("trader")>=0)I.h.short.w+=.08;if(g.indexOf("local")>=0){I.h.retail.w+=.08;I.h.retail.s+=10;}if(g.indexOf("team")>=0){I.h.emp.w+=.08;I.h.emp.s+=12;}if(g.indexOf("green")>=0)I.h.long.s+=5;holdNorm();
}
function holdNorm(){var h=G.ipo.h,t=sum(HOLD_KEYS,function(k){return h[k].w;})||1;HOLD_KEYS.forEach(function(k){h[k].w/=t;});}
function holdOf(k){return G.ipo.h&&G.ipo.h[k]?G.ipo.h[k].w*(1-G.equity):0;}      // 佔全公司幾成
function holdSat(k,v){var h=G.ipo.h&&G.ipo.h[k];if(h&&isPub())h.s=clamp(h.s+v,0,100);}
function holdAvg(){var h=G.ipo&&G.ipo.h;if(!h)return 60;var l=HOLD_KEYS.filter(function(k){return k!=="rival";});return sum(l,function(k){return h[k].s*h[k].w;})/Math.max(.01,sum(l,function(k){return h[k].w;}));}
function holdWeek(){
  var h=G.ipo.h,S=G.stock,l=S.hist,ch=l.length>1?l[l.length-1]/Math.max(.01,l[l.length-2])-1:0,mo=l.length>5?l[l.length-1]/Math.max(.01,l[l.length-6])-1:0,g=IPOM.grow(),self=G.ipo.bell==="self"?.15:0;
  function to(k,v){h[k].s=clamp(h[k].s+(v+self-h[k].s)*.06,0,100);}
  to("emp",38+avgMorale()*.4+clamp(mo*60,-8,12));to("long",42+g*30+clamp(mo*50,-14,8)+(G.debtMonths?-20:0));to("short",44+Math.min(30,Math.abs(ch)*420)+(G.div?8:0));
  to("retail",34+G.bdim.like*.28+(G.div?G.div*36:0)+Math.min(9,mkGoods()));to("rival",clamp(55-mo*90,20,85));
  HOLD_KEYS.forEach(function(k){
    var q=h[k];if(k==="rival")return;if(q.s<30&&q.w>.04){var d=q.w*.1;q.w-=d;h[pick(HOLD_KEYS.filter(function(x){return x!==k&&(x==="rival"||h[x].s>=45);}).concat(["rival"]))].w+=d;stockHit(-.012,HOLD[k].sell);q.s+=4;}
    else if(q.s>74&&q.w<.5){var f=HOLD_KEYS.filter(function(x){return x!==k&&h[x].s<50&&h[x].w>.05;})[0];if(f){h[f].w-=.006;q.w+=.006;}}});
  holdNorm();
}

/* ---------- 財測和財報 ---------- */
KIT.guide=function(){
  if(!isPub()||G.ipo.gd)return null;return {kick:"新的一季",title:"這一季會做多少？",text:"分析師打電話來，問你這一季的看法。他們目前猜營收是 "+fmtMoney(G.stock.exp)+"。你說的話，明天會變成新聞。",note:G.ipo.lose?"上一季話說得太滿，沒有做到":"",good:0,ic:"up",tone:"#e4eef7",snd:"paper",
    choices:["mid","low","high"].map(function(k){return {t:GUIDE[k].n,sub:GUIDE[k].t,say:GUIDE[k].x,fn:function(){guideSet(k);return "";}};})};
};
function guideSet(k){var D=GUIDE[k];if(!D||!isPub())return "";G.ipo.gd=k;G.stock.exp=Math.round(G.stock.exp*D.exp);if(D.now)stockHit(D.now,"財測："+D.n);return "";}
var _iQuarter=quarterReport;quarterReport=function(){
  if(!isPub()||!G.ipo||!G.ipo.h){_iQuarter();return;}
  var I=G.ipo,S=G.stock,gd=I.gd||"mid",hx=G.flags.hostile,x0;G.flags.hostile=G.day;_iQuarter();if(hx===undefined)delete G.flags.hostile;else G.flags.hostile=hx;
  if(hasDir("shorty")&&G.div)dirRel("shorty",6);
  var r=S.q[0]/Math.max(1,S.q[1]),beat=r>=1.05,miss=r<=.93,w=S.why.filter(function(q){return /^營收/.test(q.t);})[0];x0=beat?.06:miss?-.09:.01;
  var ex=beat?(gd==="low"?-.02:gd==="high"?-.03:0):miss?(gd==="high"?-.08:0):0;if(I.hype&&miss)ex-=.03*Math.min(4,I.hype);I.hype=0;
  if(ex){S.sent=clamp(S.sent+ex,-.6,.6);x0+=ex;}S.p=Math.max(.05,S.p*(1+x0*.5));if(w)w.w=x0;
  holdSat("long",beat?5:miss?-7:1);holdSat("short",beat?6:miss?-8:-1);holdSat("retail",beat?3:miss?-4:0);holdSat("emp",beat?2:miss?-3:0);
  if(miss&&gd==="high"){I.lose=(I.lose||0)+1;holdSat("long",-8);if(I.lose>=2){var L=I.h.long,d=L.w*.6;L.w-=d;I.h.short.w+=d*.5;I.h.rival.w+=d*.5;I.lose=0;stockHit(-.03,"長期基金離開了");HOOK.log("財測連續兩次說太滿，長期基金離開了","bad");}}else I.lose=0;
  if(beat&&gd!=="mid")kitStat("gdOk");if(beat&&gd==="high")G.stats.gdHigh=(G.stats.gdHigh||0)+1;I.gd=null;I.gq=1;raidCheck();
};

/* ================= 董事會 ================= */
function hasDir(k){return !!(G&&G.stock&&G.ipo&&G.ipo.bd&&G.ipo.bd[k]!==undefined);}
function dirKeys(){return isPub()?DIR_KEYS.filter(hasDir):[];}
function dirRel(k,v){if(hasDir(k))G.ipo.bd[k]=clamp(G.ipo.bd[k]+v,0,100);}
function dirAll(v){dirKeys().forEach(function(k){dirRel(k,v);});}
function dirAuto(){var b=G.ipo.bd||{};return DIR_KEYS.slice().sort(function(x,y){function v(k){return (b[k]!==undefined?50:0)+{mentor:9,abacus:7,union:6,inventor:5,exrival:4,judge:3,young:2,shorty:1}[k];}return v(y)-v(x);}).slice(0,5);}
function dirSet(l){
  l=(l||[]).filter(function(k,i,a){return DIRS[k]&&a.indexOf(k)===i;});if(!isPub())return "上市以後才有董事會";if(l.length!==5)return "要選 5 位";var I=G.ipo;if(Object.keys(I.bd||{}).length>=5)return "董事會已經坐滿了";var o=I.bd||{};I.bd={};l.forEach(function(k){I.bd[k]=o[k]||50;});kitDrop("dirs");memoClear();chron("第一屆董事會："+l.map(function(k){return DIRS[k].n;}).join("、"),"people");return "";
}
KIT.dirs=function(){
  if(!isPub()||Object.keys(G.ipo.bd).length>=5)return null;var l=dirAuto();return {kick:"董事會",title:"請誰來當董事？",text:"8 位候選人，5 張椅子。他們會幫你，也會管你。大的決定，要他們投票過了才算。",note:"建議名單："+l.map(function(k){return DIRS[k].n;}).join("、"),good:1,ic:"staff",tone:"#e8def6",snd:"stk_gavel",
    choices:[{t:"照建議名單",sub:"之後在股東大會可以換人",fn:function(){return dirSet(l)||"椅子都坐滿了";}},{t:"我自己選",sub:"到「財務」的「股市」選",fn:function(){ipoPage("board");return "";}}]};
};
/* 表決。通過以後，28 天內可以做這件事；沒過，28 天後才能再提 */
function boardVote(k){
  var l=dirKeys(),y=[],n=[];l.forEach(function(d){var v=(G.ipo.bd[d]-46)/55+(DIRS[d].lean[k]||0);(v>=0?y:n).push(d);});
  if(G.equity>=.5&&y.length+1>=n.length)y.push("you");return {ok:y.length>n.length,y:y,n:n};
}
function boardNeed(k){
  if(!isPub()||dirKeys().length<3)return "";var V=G.ipo.vt,o=V[k];if(o&&G.day-o.d<28)return o.ok?"":"董事會沒有通過「"+BVOTE[k]+"」，還要等 "+(28-(G.day-o.d))+" 天才能再提";
  var r=boardVote(k);V[k]={d:G.day,ok:r.ok?1:0};kitStat(r.ok?"bvY":"bvN");var t=r.n.filter(function(d){return DIRS[d];}).map(function(d){return DIRS[d].n;});
  HOOK.log("董事會表決「"+BVOTE[k]+"」："+r.y.length+" 比 "+r.n.length+(r.ok?"，通過":"，沒有通過"),r.ok?"good":"bad");HOOK.sfx("stk_gavel");
  if(r.ok){t.length&&r.n.forEach(function(d){dirRel(d,-5);});return "";}return "董事會沒有通過。反對的人："+t.join("、");
}
function dirDinner(k){if(!hasDir(k))return "";if(G.day-(G.ipo.dn||-99)<14)return "兩個禮拜只能約一次";var c=capU();if(G.money<c)return "資金不足，需要 "+fmtMoney(c);addMoney(-c,"event");G.ipo.dn=G.day;dirRel(k,12);kitStat("dinner");return "";}
/* 董事平常的影響 */
var _iFine=fineMult;fineMult=function(){return _iFine()*(hasDir("judge")?.7:1);};
var _iLineB=lineBlock;lineBlock=function(k){var e=_iLineB(k);if(e||!hasDir("judge"))return e;var W=G.ipo.wt;return W[k]&&G.day>=W[k]?"":W[k]?"退休法官還在看文件，再等 "+(W[k]-G.day)+" 天":"";};
var _iLine=openLine;openLine=function(k){if(hasDir("judge")&&!_iLineB(k)&&!G.ipo.wt[k]){G.ipo.wt[k]=G.day+14;return "退休法官說要先看過文件，14 天後就能開";}var e=_iLine(k);if(!e&&G.ipo)delete G.ipo.wt[k];return e;};
var _iFee=lineFee;lineFee=function(){return Math.round(_iFee()*(hasDir("young")?.85:1));};
var _iUpkeep=upkeepMonthly;upkeepMonthly=function(){return Math.round(_iUpkeep()*(hasDir("abacus")?.95:1));};
var _iParty=ptCost;ptCost=function(b){return Math.round(_iParty(b)*(hasDir("abacus")?.5:1));};
var _iLab=labRP;labRP=function(){return _iLab()*(hasDir("inventor")?1.08:1);};
var _iFire=fire;fire=function(id){
  var F=G.ipo&&G.ipo.fr;if(!F||!isPub()||G.staff.length<10)return _iFire(id);F=G.ipo.fr=F.filter(function(d){return G.day-d<28;});
  if((F.length+1)/G.staff.length>.1){var e=boardNeed("cut");if(e)return e;}F.push(G.day);var r=_iFire(id);if(!r){holdSat("emp",-3);holdSat("short",.5);dirRel("union",-4);}return r;
};
var _iSub=subAct;subAct=function(id,a){if(a==="sell"){var e=boardNeed("sell");if(e)return e;}return _iSub(id,a);};
var _iAcq=acquireCo;acquireCo=function(id,sub){var m=G.ma.filter(function(x){return x.id===id;})[0];if(m&&isPub()&&m.price>marketCap()*.05){var e=boardNeed("buy");if(e)return e;}return _iAcq(id,sub);};
/* 用股票買公司：不花現金，你的股份變少 */
function acquireStock(id,sub){
  var m=G.ma.filter(function(x){return x.id===id;})[0];if(!m)return "這家公司已經被買走了";if(!isPub())return "上市以後才能用股票買公司";var d=m.price/marketCap();if(G.equity*(1-d)<.12)return "再稀釋下去就會失去公司了";
  addMoney(m.price,"invest");var e=acquireCo(id,sub);if(e){addMoney(-m.price,"invest");return e;}G.stock.n/=1-d;G.equity*=1-d;stockWhy("用股票買下"+m.name,0);kitStat("maStk");return "";
}
/* 每季：董事各自做一點事 */
function dirQuarter(){
  if(hasDir("mentor")){var h=G.ipo.hid.filter(function(x){return x.d;})[0],b=HOLD_KEYS.filter(function(k){return k!=="rival"&&G.ipo.h[k].s<40;})[0];HOOK.log("顧明哲提醒："+(h?"上市時沒說的「"+IPO_AUD[h.k].n+"」問題，有人開始在問了":b?HOLD[b].n+"不太開心，他們喜歡"+HOLD[b].like:G.equity<.34?"你的股份只剩 "+pct(G.equity)+"，有人會打主意":"目前沒有看到風險，「但是不要跟別人說我這樣講」"),h||b?"warn":"");}
  if(hasDir("exrival")&&G.rivals.length){var r=pick(G.rivals),c=CAT_KEYS.slice().sort(function(a,b){return r.str[b]-r.str[a];})[0];HOOK.log("前對手執行長說："+r.name+"接下來會把力氣放在"+CATS[c].name,"");}
  if(hasDir("shorty")){if(G.div)dirRel("shorty",3);else{dirRel("shorty",-5);HOOK.log("短線基金代表又問了一次：「所以股利呢？」","");}}
  if(hasDir("inventor")&&chance(.4)){var v=2*capU(),n=40+G.stage*20;addMoney(-v,"rnd");G.research.rp+=n;HOOK.log("發明家花了 "+fmtMoney(v)+"，做出一個沒有人看得懂的東西。研究點數 +"+n,"");}
  if(hasDir("judge")&&hasDir("young")&&chance(.6))kitAsk("dirq",null,{days:20});
  dirKeys().forEach(function(k){G.ipo.bd[k]+=(52-G.ipo.bd[k])*.08;});dirRel("union",avgMorale()>=65?3:avgMorale()<50?-6:0);dirRel("abacus",profitAvg()>0?2:-5);
}
KIT.dirq=function(){
  if(!hasDir("judge")||!hasDir("young"))return null;var n=G.year*4+Math.floor(G.month/3),T=[["會議室又吵起來了","年輕人說：「先做再說！」法官說：「先寫下來再做。」其他人都在看窗外。"],["一張三十頁的表格","法官要大家每件事都填表。年輕人用兩個字填完了：「可以。」"],["誰先說話","兩個人同時舉手。他們看著對方，看了四十秒。算盤還在響。"]][n%3];
  return {kick:"董事會",title:T[0],text:T[1],ic:"staff",tone:"#e8def6",snd:"stk_gavel",choices:[{t:"請兩個人一起去吃麵",sub:"花一點錢，兩個人都開心",fx:{cap:-.5},say:"他們發現彼此都不吃香菜。下一次開會，坐得比較近。",fn:function(){dirRel("judge",6);dirRel("young",6);return "";}},
    {t:"支持法官",say:"年輕人說好，然後把椅子轉了半圈。",fn:function(){dirRel("judge",9);dirRel("young",-6);G.bdim.trust=clamp(G.bdim.trust+1,0,100);return "信任 +1";}},{t:"支持年輕人",say:"法官把筆蓋蓋上，聲音特別大。",fn:function(){dirRel("young",9);dirRel("judge",-6);G.research.rp+=30;return "研究點數 +30";}}]};
};

/* ================= 股東大會（三月） ================= */
var PIF={
  div:function(){return G.div<.25;},back:function(){return G.money>marketCap()*.04;},seat:function(){return dirKeys().length>=5;},pay:function(){return !G.ipo.did.pay;},green:function(){return G.bdim.soc<75;},
  sell:function(){return bizKeys().length+liveProducts().length>3;},worker:function(){return !G.ipo.did.worker;},split:function(){return G.stock.p>12;},stop:function(){return liveProducts().length>0;},fund:function(){return !G.ipo.did.fund;},cap:function(){return !G.ipo.did.cap;},move:function(){return true;}
};
var PDO={
  div:[function(){G.div=.25;},function(){G.div=Math.max(G.div,.1);}],
  back:[function(){buyFree(.02);},function(){buyFree(.01);}],
  seat:[function(){var l=dirKeys().sort(function(a,b){return G.ipo.bd[a]-G.ipo.bd[b];}),o=l[0],n=pick(DIR_KEYS.filter(function(k){return !hasDir(k);}));if(o&&n){delete G.ipo.bd[o];G.ipo.bd[n]=55;memoClear();return DIRS[o].n+"離開，"+DIRS[n].n+"加入董事會";}}],
  split:[function(){var S=G.stock;S.n*=2;S.p/=2;S.ipo/=2;S.hist=S.hist.map(function(v){return Math.round(v*50)/100;});return "股價變成 $"+S.p.toFixed(2);}],
  stop:[function(){G.priv=0;}],worker:[function(){G.ipo.did.worker=G.year;}],pay:[function(){G.ipo.did.pay=G.year;}],fund:[function(){G.ipo.did.fund=G.year;}],cap:[function(){G.ipo.did.cap=G.year;}]
};
function buyFree(p){var c=Math.round(marketCap()*p);if(G.money<c)return;addMoney(-c,"div");G.stock.n*=1-p;G.equity=Math.min(1,G.equity/(1-p));}
KIT.agm0=function(){
  if(!isPub()||G.ipo.agm&&G.ipo.agm.y===G.year)return null;var c=capU();
  function go(l){return function(){G.ipo.agm={y:G.year,l:l,i:0,pr:shuffle(PROP_KEYS.filter(function(k){return PIF[k]();})).slice(0,3),out:[]};l.forEach(function(k){holdSat(k,7);});if(l.length)addMoney(-c*l.length,"event");return l.length?"你去拜訪了"+l.map(function(k){return HOLD[k].n;}).join("和"):"你決定當天再說";};}
  return {kick:"股東大會・下個禮拜",title:"要先去拜訪誰？",text:"一年一次的股東大會快到了。會有 3 個提案，還有很多人想拿紀念品。\n開會以前，可以先去拜訪兩種股東，聽他們說話。",ic:"staff",tone:"#e8def6",snd:"paper",
    choices:[{t:"長期基金和散戶",sub:"花 "+fmtMoney(c*2)+"，兩邊滿意 +7",fn:go(["long","retail"])},{t:"員工和散戶",sub:"花 "+fmtMoney(c*2)+"，兩邊滿意 +7",fn:go(["emp","retail"])},{t:"長期基金和短線基金",sub:"花 "+fmtMoney(c*2)+"，兩邊滿意 +7",fn:go(["long","short"])},{t:"都不去",sub:"省錢",fn:go([])}]};
};
/* 一個提案：你的意見會影響投票，但是不保證 */
function propVote(k,side){var P=PROPS[k],y=0,n=0;HOLD_KEYS.forEach(function(h){var w=holdOf(h),v=P.v[h]*.5+.5,t=(G.ipo.h[h].s-50)/140;v=clamp(v+(side>0?t+.1:side<0?-t-.1:0),0,1);y+=w*v;n+=w*(1-v);});if(side>0)y+=G.equity;else if(side<0)n+=G.equity;return {y:y/(y+n),n:n/(y+n)};}
KIT.agmp=function(a){
  var A=G.ipo.agm;if(!isPub()||!A||A.i>=A.pr.length||a.d.i!==A.i)return null;var k=A.pr[A.i],P=PROPS[k],s=AGM_SAY[(G.year*3+A.i*5)%AGM_SAY.length];
  function go(j){return function(){
    var o=P[["yes","mid","no"][j]],side=j===2?-1:1,v=propVote(k,side),t=o[2],pass=v.y>=.5,m="";
    if(j===2&&pass&&v.y>.56){o=P.mid;t="你反對，但是贊成的有 "+pct(v.y)+"。最後照折衷的做法。\n"+P.mid[2];j=1;}
    kitFx(o[1]);if(o[1].stk&&G.stock.why[0]&&!G.stock.why[0].w){stockWhy("股東大會："+P.n,o[1].stk>0?1:-1);G.stock.why[0].w=o[1].stk;}var f=PDO[k]&&PDO[k][j];if(f)m=f()||"";A.out.push([k,j]);A.i++;kitStat("props");
    kitAsk(A.i<A.pr.length?"agmp":"agmg",{i:A.i},{pri:1,now:1});
    kitTell({kick:"股東大會・開票",title:P.n+(j===2?"：沒有通過":j===1?"：折衷通過":"：通過"),text:t,note:["贊成 "+pct(v.y),kitHint(o[1]),m].filter(Boolean).join("・"),ic:"check",tone:"#e8def6",snd:"stk_gavel"},true);
    return "";};}
  return {kick:"股東大會・第 "+(A.i+1)+" 個提案",title:P.n,text:P.x+"\n（"+s[0]+"站起來。"+s[1]+"）",note:"支持："+(HOLD_KEYS.filter(function(h){return P.v[h]>=.4;}).map(function(h){return HOLD[h].n;}).join("、")||"沒有人")+"　反對："+(HOLD_KEYS.filter(function(h){return P.v[h]<=-.4;}).map(function(h){return HOLD[h].n;}).join("、")||"沒有人"),ic:"staff",tone:"#e8def6",snd:"stk_gavel",
    choices:["yes","mid","no"].map(function(q,j){return {t:["支持：","折衷：","反對："][j]+P[q][0],sub:kitHint(P[q][1]),fn:go(j)};})};
};
KIT.agmg=function(){
  var A=G.ipo.agm;if(!isPub()||!A||A.g!==undefined)return null;return {kick:"股東大會・最後",title:"紀念品要送什麼？",text:"門口排了很長的隊伍。老實說，有一半的人是為了這個來的。",ic:"heart",tone:"#fbe3e6",snd:"xm_market",
    choices:GIFTS.map(function(g,i){return {t:g.n,sub:(g.u?"花 "+fmtMoney(g.u*capU())+"。":"")+g.t,say:g.x,fn:function(){A.g=i;if(g.u)addMoney(-Math.round(g.u*capU()),"event");if(g.ug){G.bdim.like=clamp(G.bdim.like+4,0,100);G.brand=clamp(G.brand+2,0,100);holdSat("retail",3);kitStat("ugly");}else holdSat("retail",g.hs);kitStat("agm");raidBackVote();return g.ug?"變成話題：好感 +4、知名度 +2":"散戶滿意 "+(g.hs>0?"+":"−")+Math.abs(g.hs);}};})};
};

/* ================= 股市事件 ================= */
var SIF={
  shorts:function(){return holdAvg()<62||G.ipo.hid.length;},fever:function(){return chg(4)>.08;},inx:function(){return !G.ipo.inx&&marketCap()>1.2e8&&G.rep>=60;},inxout:function(){return G.ipo.inx&&chg(12)<-.2;},lock:function(){return G.day-G.ipo.date>=168&&!G.ipo.did.lock;},
  leak:function(){return dirKeys().length>=3;},crash:function(){return G.econ.k==="crisis"||G.econ.k==="slow";},swap:function(){return G.rivals.length>0;},letter:function(){return !G.ipo.did.letter;},down:function(){return !G.ipo.did.down;},meme:function(){return G.bdim.like>=45;}
};
var SDO={inx:function(){G.ipo.inx=1;},inxout:function(){G.ipo.inx=0;},lock:function(){G.ipo.did.lock=G.year;},letter:function(){G.ipo.did.letter=G.year;},down:function(){G.ipo.did.down=G.year;}};
function chg(w){var l=G.stock.hist;return l.length>w?l[l.length-1]/Math.max(.01,l[l.length-1-w])-1:0;}
KIT.sev=function(a){
  var E=SEV[a.d.k];if(!E||!isPub())return null;return {kick:"股市消息",title:E.t,text:E.x,ic:"up",tone:"#e4eef7",snd:a.d.k==="crash"||a.d.k==="shorts"||a.d.k==="inxout"?"stk_down":"stk_up",choices:E.c.map(function(c){return {t:c[0],fx:c[1],say:c[2],fn:function(){if(SDO[a.d.k])SDO[a.d.k]();G.ipo.sv[a.d.k]=G.year;kitStat("sev");return "";}};})};
};
function sevMonth(){
  if(G.day-G.ipo.date<28||kitHas("sev"))return;if(!chance(.3))return;var l=SEV_KEYS.filter(function(k){return (!SIF[k]||SIF[k]())&&G.year-(G.ipo.sv[k]||-9)>=2;});if(!l.length)return;kitAsk("sev",{k:wpick(l,function(k){return G.ipo.sv[k]?1:3;})},{days:12});
}
/* 上市時沒說的問題被發現 */
KIT.leakd=function(a){
  var A=IPO_AUD[a.d.k];if(!A||!isPub())return null;var h=a.d.lv>1?.2:.12;
  return {kick:"被發現了",title:"上市的時候，你沒有說",text:A.out+"\n說明書裡沒有寫到「"+A.n+"」的問題。今天每一家報紙都寫了。",ic:"warn",tone:"#fbe0dc",snd:"stk_down",
    choices:[{t:"道歉，把全部都說出來",fx:{stk:-h,trust:-2,hs:{long:-6,retail:-8}},say:"你站在台上，沒有看稿子。有人說，這是他第一次聽完一整場道歉。",fn:leakDone},{t:"賠償小股東",fx:{stk:-h*.7,cap:-8,hs:{retail:-2,long:-4}},say:"支票寄出去了。有一位老先生把支票退回來，附了一張紙條：「下次先說就好。」",fn:leakDone},{t:"說那是誤會",fx:{stk:-h*1.3,trust:-8,hs:{long:-12,retail:-14},ang:{holder:25}},say:"沒有人相信。包括你自己。",fn:leakDone}]};
};
function leakDone(){kitAnger("holder",12);kitStat("leakd");return "";}

/* ================= 買別家的股票 ================= */
function rivPub(r){return r.pub!==undefined?!!r.pub:r.val>=6e6;}
function rivCap(r){return Math.max(1e5,r.val);}
function portOf(n){return G.ipo.port[n]||null;}
function portN(n){var p=portOf(n);return p?p.n:0;}
function portVal(){return sum(Object.keys(G.ipo.port),function(n){var r=rivBy(n);return r?rivCap(r)*G.ipo.port[n].n:0;});}
function rivBy(n){for(var i=0;i<G.rivals.length;i++)if(G.rivals[i].name===n)return G.rivals[i];return null;}
function portMax(){return Math.max(0,(Math.max(0,G.money)+sum(Object.keys(G.ipo.port),function(n){return G.ipo.port[n].c;}))*.3);}
function portBuy(n,q){
  var r=rivBy(n),p=portOf(n);q=+q;if(G.stage<4)return STAGES[4].name+"才能買別家的股票";if(!r)return "找不到這家公司";if(!rivPub(r))return "這家公司還沒上市";if(!(q>0))return "";if(p&&p.n>=.51)return "已經是你的子公司了";
  var a=p?p.n:0,b=Math.min(.51,a+q),c=Math.round(rivCap(r)*(b-a)*(b>.2?1.25:b>.05?1.1:1)),used=sum(Object.keys(G.ipo.port),function(x){return G.ipo.port[x].c;});
  if(b<.5&&used+c>portMax())return "股票最多只能用現金的 30%，還能買 "+fmtMoney(Math.max(0,portMax()-used));if(G.money<c)return "資金不足，需要 "+fmtMoney(c);if(b>=.5&&isPub()){var e=boardNeed("buy");if(e)return e;}
  addMoney(-c,"invest");if(!p)p=G.ipo.port[n]={n:0,c:0,y:G.year};p.n=b;p.c+=c;kitStat("port");
  if(a<.05&&b>=.05){relAdd(r,-8);kitTell({kick:"公開持股",title:r.name+"打電話來了",text:"買到 5% 就要公開。電話那頭安靜了一下，然後問：「你們想做什麼？」\n你說只是看好他們。他說：「我們上次也是這樣說的。」",ic:"mail",tone:"#e4eef7",snd:"click"},true);}
  if(b>=.51){portOwn(r);}return "";
}
function portSell(n,all){var r=rivBy(n),p=portOf(n);if(!p)return "";var q=all?p.n:Math.min(p.n,.01),v=r?Math.round(rivCap(r)*q*.99):0;addMoney(v,"invest");p.c*=1-q/p.n;p.n-=q;if(p.n<.0005)delete G.ipo.port[n];return "";}
function portOwn(r){
  var v=r.val;delete G.ipo.port[r.name];G.rivals=G.rivals.filter(function(x){return x!==r;});var c=CAT_KEYS.slice().sort(function(a,b){return r.str[b]-r.str[a];})[0];newSub(r.name,c,v*.95,Math.round(v*.03),"rival");kitStat("portOwn");
  kitTell({kick:"51%",title:r.name+"變成你的子公司",text:"你第一次走進他們的大樓。櫃台的人看著你，不知道該不該請你登記。\n會議室的白板上還寫著：「怎麼贏過"+G.name+"」。沒有人來得及擦掉。",note:"到「集團」的「子公司」可以看到",good:1,ic:"crown",tone:"#fcf1d8",snd:"stk_open"},true);chron("買下對手"+r.name,"deal");memoClear();
}
function portQuarter(){Object.keys(G.ipo.port).forEach(function(n){var r=rivBy(n),p=G.ipo.port[n];if(!r){var v=Math.round(p.c*.1);if(v)addMoney(v,"invest");delete G.ipo.port[n];HOOK.log(n+"不在了，股票只拿回 "+fmtMoney(v),"bad");return;}if(p.n>=.1){var d=Math.round(rivCap(r)*p.n*.012);addMoney(d,"license");HOOK.log("收到"+n+"的股利 "+fmtMoney(d),"good");}
  if(p.n>=.01&&p.n<.05&&G.month===3)HOOK.log("參加了"+n+"的股東大會。紀念品是一把扇子，上面印錯了他們自己的電話","");});}
/* 有 10% 以上，對方比較不敢攻擊；20% 以上可以一年否決一次 */
function portVeto(n){var r=rivBy(n),p=portOf(n);if(!r||!p||p.n<.2)return "要有 20% 才有一席董事";if(p.v===G.year)return "一年只能反對一次";if(!r.war)return "目前沒有要反對的事";p.v=G.year;r.war=null;relAdd(r,-5);return "";}

/* ================= 經營權大戰 ================= */
function raidCheck(){
  var I=G.ipo;if(I.raid||I.lost||!isPub()||G.equity>=.34||G.day-(G.flags.hostile||-999)<=500||G.day-I.date<168)return;
  if(chance(.3+(holdAvg()<50?.2:0)+(G.stock.p<G.stock.ipo?.12:0)-(holdAvg()>70?.2:0)))raidStart();
}
function raidStart(by){
  var I=G.ipo,r=by?rivBy(by):G.rivals.slice().sort(function(a,b){return (a.rel||0)-a.val/1e8-((b.rel||0)-b.val/1e8);})[0];G.flags.hostile=G.day;I.raid={by:r?r.name:"神秘基金",d0:G.day,know:0,ally:{},mv:[],st:0,ex:0};holdMove("rival",.06);stockHit(.04,"有人在大量買股票");kitAsk("raid0",null,{pri:1});kitStat("raid");chron("有人想搶走公司","crisis");return "";
}
function holdMove(k,v){var h=G.ipo.h;h[k].w+=v/Math.max(.05,1-G.equity);holdNorm();}
KIT.raid0=function(){
  var R=G.ipo.raid;if(!R||R.st)return null;function go(k,f){return function(){R.know=k;R.st=1;if(!k)R.d0-=7;};}
  return {kick:"經營權大戰・第 1 週",title:RAIDT.find[0],text:RAIDT.find[1].replace("{eq}",pct(G.equity)),ic:"warn",tone:"#fbe0dc",snd:"stk_down",
    choices:[{t:"請人查清楚是誰",sub:"花 "+fmtMoney(2*capU())+"，會有 6 週可以準備",say:function(){return RAIDT.who.replace("{by}",R.by);},fn:function(){addMoney(-2*capU(),"event");go(1)();return "";}},{t:"問問以前的對手",sub:"看交情，不一定問得到",say:function(){return R.know?RAIDT.who.replace("{by}",R.by):"他們說不知道。說的時候看著別的地方。";},fn:function(){var p=IPOM.peer();go(hasDir("exrival")||chance(p*.8)?1:0)();return "";}},{t:"先不管他",sub:"少一個星期準備",say:"那家公司的名字，每天都出現在買賣紀錄的第一行。",fn:function(){go(0)();return "";}}]};
};
KIT.raidA=function(a){
  var R=G.ipo.raid,k=a.d.k,T=RAIDT.ask[k];if(!R||R.ally[k]!==undefined)return null;return {kick:"經營權大戰・拉票",title:T[0],text:T[1],note:HOLD[k].n+"有 "+pct(holdOf(k))+" 的票，目前滿意 "+Math.round(G.ipo.h[k].s),ic:HOLD[k].ic,tone:"#fdeedd",snd:"paper",
    choices:T[2].map(function(c,i){return {t:c[0],sub:i===0?"花 "+fmtMoney(1.5*capU())+"，最有用":i===1?(k==="long"&&!hasDir("mentor")?"他現在不是董事，還是願意幫忙":"也不錯"):"最省事",say:c[1],fn:function(){if(i===0)addMoney(-Math.round(1.5*capU()),"event");R.ally[k]=c[2];holdSat(k,i===0?6:i===1?4:-2);if(k==="emp"&&i===1)R.keep=G.day+336;return "";}};})};
};
KIT.raidM=function(){
  var R=G.ipo.raid;if(!R||R.mv.length>=3)return null;var al=clientTop(),K=["back","emps","reform","knight","past"].filter(function(k){return R.mv.indexOf(k)<0;});
  return {kick:"經營權大戰・出招 "+(R.mv.length+1)+"／3",title:"還有什麼辦法？",text:"桌上有一張紙，寫著幾個辦法。時間只夠做三個。\n現在算起來，支持你的票大約有 "+pct(raidCount().me)+"。",ic:"war",tone:"#fdeedd",snd:"stk_gavel",
    choices:K.map(function(k){var M=RAIDT.mv[k],c=k==="back"?Math.round(marketCap()*.04):0;return {t:M.n,sub:(c?"花 "+fmtMoney(c)+"。":"")+M.t,say:function(){return k==="past"&&!R.know?M.bad:M.x.replace("{ally}",al).replace("{by}",R.by);},fn:function(){return raidMove(k);}};})};
};
function clientTop(){return ipoClient()||"一位老客戶";}
function raidMove(k){
  var I=G.ipo,R=I.raid;if(!R||R.mv.indexOf(k)>=0)return "";R.mv.push(k);
  if(k==="back"){if(G.money<marketCap()*.04)return "錢不夠，只買回一點點";buyFree(.04);stockHit(.03,"公司買回股票");}
  if(k==="knight"){G.equity*=.97;G.stock.n/=.97;holdMove("long",.04);R.ex+=.03;}if(k==="emps"){holdMove("emp",.05);R.ally.emp=Math.max(R.ally.emp||0,.4);holdSat("emp",6);}
  if(k==="past"){if(R.know)R.ex+=.05;else{R.ex-=.04;G.bdim.trust=clamp(G.bdim.trust-4,0,100);return "信任 −4";}}if(k==="reform"){["long","retail","short"].forEach(function(h){R.ally[h]=(R.ally[h]||0)+.14;});G.div=Math.max(G.div,.1);}return "";
}
/* 目前的票數：每種股東依滿意度和你談過的結果，分成支持你或支持對方 */
function raidCount(){var R=G.ipo.raid,me=G.equity,op=0;HOLD_KEYS.forEach(function(k){var w=holdOf(k),p=k==="rival"?.08:clamp((G.ipo.h[k].s-28)/62+(R.ally[k]||0)*.8-(k==="short"?.18:0),.03,.97);me+=w*p;op+=w*(1-p);});me+=R.ex;var t=me+op;return {me:me/t,op:op/t};}
function raidDay(){
  var I=G.ipo,R=I.raid;if(!R||!R.st)return;var d=G.day-R.d0;
  if(R.st===1&&d>=7){R.st=2;kitAsk("raidA",{k:"long"},{pri:1});}else if(R.st===2&&d>=12&&!kitHas("raidA")){R.st=3;kitAsk("raidA",{k:"retail"},{pri:1});}else if(R.st===3&&d>=17&&!kitHas("raidA")){R.st=4;kitAsk("raidA",{k:"emp"},{pri:1});}
  else if(R.st>=4&&R.st<7&&d>=22+(R.st-4)*5&&!kitHas("raidA")&&!kitHas("raidM")){R.st++;kitAsk("raidM",null,{pri:1});}else if(R.st===7&&d>=41&&!kitHas("raidM"))raidEnd();
}
function raidEnd(){
  var I=G.ipo,R=I.raid,c=raidCount(),w=c.me>=.5,r=rivBy(R.by),t=RAIDT[w?"win":"lose"].replace("{me}",pct(c.me)).replace("{op}",pct(c.op)).replace(/\{by\}/g,R.by);I.raid=null;
  if(w){if(r)r.rel=clamp((r.rel||0)-45,-100,100);kitStat("raidW");mor(5);stockHit(.05,"守住了公司");holdMove("rival",-.04);dirAll(6);}else{I.lost={d:G.day,by:R.by};mor(-8);stockHit(-.08,"換人當家");kitStat("raidL");}
  kitTell({kick:"經營權大戰・開票",title:w?"你守住了公司":"你輸了這次投票",text:t+(w?"":"\n"+RAIDT.lost.replace(/\{by\}/g,R.by)),good:w?1:0,note:w?"士氣 +5・"+R.by+"變成永遠的對手":"士氣 −8",ic:"war",tone:w?"#e6f3e2":"#fbe0dc",snd:w?"victory":"sad"},true);chron(w?"守住了公司，沒有讓"+R.by+"搶走":"輸給"+R.by+"，變成只剩職位的老闆","crisis");
}
function lostCost(){return Math.round(marketCap()*.12/1e4)*1e4;}
function lostBuy(){if(!G.ipo.lost)return "";var c=lostCost();if(G.money<c)return "資金不足，需要 "+fmtMoney(c);addMoney(-c,"div");G.equity=Math.min(1,G.equity+.1);lostEnd();return "";}
function lostEnd(){var b=G.ipo.lost.by;G.ipo.lost=null;holdMove("rival",-.05);mor(8);kitStat("raidBack");stockHit(.04,"創辦人回來了");kitTell({kick:"經營權大戰",title:"公司回來了",text:RAIDT.back,note:"士氣 +8",good:1,ic:"crown",tone:"#fcf1d8",snd:"victory"},true);chron("把公司從"+b+"手上拿回來","stage");}
/* 股東大會的時候，股東夠滿意就會投票請你回來 */
function raidBackVote(){if(G.ipo.lost&&holdAvg()>=58)lostEnd();}
KIT.lastv=function(){
  var L=G.ipo.lost;if(!L)return null;var c=Math.min(lostCost(),Math.max(0,Math.round(G.money*.4/1e4)*1e4));return {kick:"經營權大戰・三年後",title:"拿回去吧",text:RAIDT.last.replace("{by}",L.by),ic:"crown",tone:"#fcf1d8",snd:"stk_bell",
    choices:[{t:"買回來",sub:"花 "+fmtMoney(c),fn:function(){addMoney(-c,"div");G.equity=Math.min(1,G.equity+.08);lostEnd();return "";}},{t:"再給他一年",sub:"每季繼續拿走 15% 盈餘",fn:function(){L.d=G.day-1008+336;return "他嘆了一口氣";}}]};
};

/* ================= 下市 ================= */
function delistCost(){return Math.round(marketCap()*(1-G.equity)*1.15/1e4)*1e4;}
function delist(){
  if(!isPub())return "還沒上市";if(G.ipo.raid)return "有人正在搶公司，現在不能下市";if(G.ipo.lost)return "現在公司不是你說了算";var c=delistCost();if(G.money<c)return "資金不足，需要 "+fmtMoney(c);var e=boardNeed("out");if(e)return e;addMoney(-c,"div");G.equity=1;G.invs=[];delistDo("花了 "+fmtMoney(c)+"，把股份全部買回來，公司下市");kitStat("delist");return "";
}
function delistDo(t){G.stock=null;var I=G.ipo;I.st=3;I.h=null;I.bd={};I.raid=null;I.hid=[];I.gd=null;I.low=0;I.due=0;I.cool=G.day+336;["guide","sev","agm0","agmp","agmg","dirs","dirq","leakd","raid0","raidA","raidM","lastv"].forEach(function(k){kitDrop(k);});I.lost=null;chron(t,"stage");HOOK.log(t,"");memoClear();}
/* 十股併成一股 */
function mergeStock(){var S=G.stock;if(!S)return "";if(S.p>=3)return "股價 $3 以下才需要";S.n/=10;S.p*=10;S.ipo*=10;S.hist=S.hist.map(function(v){return Math.round(v*1000)/100;});stockHit(-.08,"十股併成一股");G.ipo.low=0;G.ipo.due=0;return "";}
KIT.lowp=function(){
  if(!isPub()||!G.ipo.due)return null;return {kick:"交易所來信",title:"股價太低，可能會下市",text:"股價已經連續 6 個月低於 $1。交易所給你們 3 個月的時間想辦法。\n信的最後寫：「我們也很希望你們留下來。」",ic:"warn",tone:"#fbe0dc",snd:"stk_down",
    choices:[{t:"十股併成一股",sub:"股價變成 10 倍，但是大家會有點擔心",fn:function(){return mergeStock()||"股價變成 $"+G.stock.p.toFixed(2);}},{t:"買回 5% 的股票",sub:"花 "+fmtMoney(marketCap()*.05),fn:function(){if(G.money<marketCap()*.05)return "錢不夠";buyFree(.05);stockHit(.12,"公司買回股票");return "股價動了一下";}},{t:"努力把公司做好",sub:"還有 3 個月",fn:function(){return "你把那封信貼在螢幕旁邊";}}]};
};

/* ================= 每天、每月 ================= */
KDAWN.push(function(){
  var I=G.ipo;ipoDay();if(!isPub())return;if(!I.h){I.st=2;I.date=I.date||G.day;holdInit();}
  if(G.dow===5)holdWeek();if(I.gq&&G.dom===2){I.gq=0;if(I.ga&&GUIDE[I.ga])guideSet(I.ga);else kitAsk("guide",null,{days:20});dirQuarter();portQuarter();if(I.lost){var v=Math.max(0,Math.round(profitAvg()*3*.15));if(v){addMoney(-v,"div");HOOK.log(I.lost.by+"拿走了 "+fmtMoney(v)+" 的盈餘","bad");}}}
  if(G.month===3&&G.dom===2&&G.day-I.date>=56)kitAsk("agm0",null,{days:8});if(G.month===3&&G.dom===10&&G.day-I.date>=56){if(!I.agm||I.agm.y!==G.year)I.agm={y:G.year,l:[],i:0,pr:shuffle(PROP_KEYS.filter(function(k){return PIF[k]();})).slice(0,3),out:[]};kitDrop("agm0");kitAsk("agmp",{i:0},{pri:1});}
  I.hid.forEach(function(x){if(x.d&&G.day>=x.d){x.d=-1;kitAsk("leakd",{k:x.k,lv:x.lv},{});}});I.hid=I.hid.filter(function(x){return x.d!==-1&&G.day-I.date<18*28;});
  raidDay();if(I.lost&&G.day-I.lost.d>=1008&&!kitHas("lastv"))kitAsk("lastv",null,{});
});
KDAWN.push(function(){if(!isPub()&&G.dom===2&&G.month%3===1&&G.ipo)portQuarter();});
KMONTH.push(function(){
  var I=G.ipo;if(!isPub()||!I.h)return;if(I.bell==="all")mor(.5);sevMonth();
  if(G.stock.p<1){I.low++;if(I.low>=6&&!I.due){I.due=G.day+84;kitAsk("lowp",null,{pri:1});}}else{I.low=0;I.due=0;}
  if(I.due&&G.day>=I.due&&G.stock.p<1){G.brand=clamp(G.brand-8,0,100);mor(-6);delistDo("股價太低，被交易所下市");kitTell({kick:"下市",title:"公司下市了",text:"螢幕上的那一行不見了。隔天早上，大家還是準時來上班。\n沒有股價以後，辦公室安靜了一點。過幾年，可以再試一次。",good:0,note:"知名度 −8・士氣 −6",ic:"warn",tone:"#fbe0dc",snd:"sad"},true);}
});
/* 最年輕的人敲鐘：每週多一位應徵者 */
var _iCands=refreshCands;refreshCands=function(){_iCands();if(G.ipo&&G.ipo.bell==="intern"&&isPub())own(function(){var c=newStaff(pick(openRoles()),clamp(Math.round(candBase()+irand(-4,8)),15,90),{age:irand(20,27)});c.id=-(9300000+G.day*20);fillStaff(c);G.cands.push(c);});};
/* 有 10% 以上股票的公司，比較少來打價格戰 */
warShy=function(f){var r=rivalOf(f);return r&&G.ipo&&portN(r.name)>=.1?.12:1;};

/* ---------- 成就 ---------- */
kitAch([
  ["ip_priv","我們自己來","選擇不上市",function(){return isPriv()&&G.stage>=4;}],["ip_honest","說明書很厚","查帳有問題，而且一件都沒有瞞著",function(){return isPub()&&IPO_AUDK.some(function(k){return G.ipo.au[k]&&G.ipo.au[k].a===2;})&&!IPO_AUDK.some(function(k){return G.ipo.au[k]&&G.ipo.au[k].a===3;});}],
  ["ip_pop","門口在歡呼","上市第一天漲 20% 以上",function(){return (G.stats.ipoPop||0)>=.2;}],["ip_bell2","兩種鐘聲","在十二月敲鐘上市",function(){return !!G.stats.bell2;}],
  ["ip_agm","大家都來了","開完第一次股東大會",function(){return (G.stats.agm||0)>=1;}],["ip_ugly","最醜的投資","送出一個變成話題的紀念品",function(){return (G.stats.ugly||0)>=1;}],
  ["ip_high","說到做到","充滿信心，而且真的做到",function(){return (G.stats.gdHigh||0)>=1;}],["ip_raid","下次見","守住一次經營權",function(){return (G.stats.raidW||0)>=1;}],
  ["ip_back","先笑的是他們","輸掉公司，又把它拿回來",function(){return (G.stats.raidBack||0)>=1;}],["ip_own","白板還沒擦","買下一家上市的對手",function(){return (G.stats.portOwn||0)>=1;}],
  ["ip_sev","什麼都遇過","遇到 10 次股市消息",function(){return (G.stats.sev||0)>=10;}],["ip_split","一變成二","把股票拆成兩股",function(){return isPub()&&G.stock.n>1.5*SHARES;}]
]);

/* ---------- 存檔 ---------- */
kitState("ipo",function(){return Object.assign(ipoFresh(),{st:0,d0:0,date:0,cool:0,aq:[],h:null,bd:{},vt:{},wt:{},fr:[],hid:[],gd:null,gq:0,ga:"",lose:0,agm:null,did:{},sv:{},inx:0,raid:null,lost:null,port:{},bell:"",bellW:"",bellK:"",dn:-99,low:0,due:0});},function(S,o){
  var D=KITS.filter(function(q){return q.k==="ipo";})[0].def();Object.keys(D).forEach(function(k){if(S[k]===undefined)S[k]=D[k];});
  ["au","bd","vt","wt","did","sv","port"].forEach(function(k){if(!isObj(S[k]))S[k]={};});["aq","fr","hid","got"].forEach(function(k){if(!Array.isArray(S[k]))S[k]=[];});["d0","date","cool","rs","hype","dis","low","due","lose","ri","ai"].forEach(function(k){S[k]=numOr(S[k],0);});S.dn=numOr(S.dn,-99);
  S.st=numOr(S.st,0,0,3);if(S.uw&&!IPO_UW[S.uw])S.uw="corner";S.aq=S.aq.filter(function(k){return IPO_AUD[k];});S.got=S.got.filter(function(k){return IPO_ROAD[k];});S.hid=S.hid.filter(function(x){return isObj(x)&&IPO_AUD[x.k];});if(S.rd&&(!Array.isArray(S.rd)||S.rd.length!==4||!S.rd.every(function(k){return IPO_ROAD[k];})))S.rd=null;
  Object.keys(S.bd).forEach(function(k){if(!DIRS[k])delete S.bd[k];else S.bd[k]=numOr(S.bd[k],50,0,100);});Object.keys(S.port).forEach(function(k){var p=S.port[k];if(!isObj(p)||!(p.n>0)||!(p.c>=0))delete S.port[k];});if(S.bell&&!IPO_BELL[S.bell])S.bell="";if(S.gd&&!GUIDE[S.gd])S.gd=null;if(S.ga&&!GUIDE[S.ga])S.ga="";
  if(S.st===1&&(S.step===""||["uw","au","rp","rd","pr","bl","go"].indexOf(S.step)<0||S.step!=="uw"&&!S.uw))S.st=0;if(S.st===1&&(S.step==="rd"||S.step==="pr"||S.step==="bl"||S.step==="go")&&!S.rd){S.step="rp";S.ri=0;}
  if(S.st===1&&[.1,.2,.3].indexOf(S.sell)<0)S.sell=.2;if(S.st===1&&!IPO_PRICE.some(function(x){return x[0]===S.pr;}))S.pr=.92;
  if(S.raid&&(!isObj(S.raid)||!S.raid.by||!isObj(S.raid.ally)||!Array.isArray(S.raid.mv)))S.raid=null;if(S.lost&&(!isObj(S.lost)||!S.lost.by))S.lost=null;if(S.agm&&(!isObj(S.agm)||!Array.isArray(S.agm.pr)||!S.agm.pr.every(function(k){return PROPS[k];})))S.agm=null;
  // 舊存檔已經上市：直接當作上市完成
  if(o.stock&&S.st!==2){S.st=2;S.date=S.date||0;}if(S.st===2&&!o.stock&&o.stage>=4&&!(o.flags&&o.flags.needStock)){S.st=3;}if(S.st===3&&o.flags)delete o.flags.needStock;
  if(S.st===2){var h=S.h,ok=isObj(h)&&HOLD_KEYS.every(function(k){return isObj(h[k])&&h[k].w>=0&&h[k].s>=0;});if(!ok){S.h={};HOLD_KEYS.forEach(function(k){S.h[k]={w:HOLD[k].w,s:60};});}if(!Object.keys(S.bd).length&&!S.date)["mentor","abacus","union","inventor","exrival"].forEach(function(k){S.bd[k]=50;});}else S.h=null;
  if(S.st!==2){S.raid=null;S.lost=null;}
});
