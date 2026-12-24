"use strict";
/* ================= 活動展演、餐飲品牌、選物電商、教育學院、旅宿 =================
   活動是案子做完那天要過五關；其他四種是自己經營，每週五結算一次。 */

/* ---------- 活動展演 ---------- */
var EPAY=[.55,.68,.8,.92,1.04,1.18],EOUT=["慘不忍睹","勉強收場","有點狼狽","還算順利","很成功","完美落幕"];
function evBox(p,m){                       // m：0 平均、1 押一半、2 重押
  var o={},r=p.risk,rest=EBOX_KEYS.filter(function(k){return r.indexOf(k)<0;});EBOX_KEYS.forEach(function(k){o[k]=2;});
  if(m===1){o[r[0]]=3;o[r[1]]=3;o[rest[0]]=2;o[rest[1]]=1;o[rest[2]]=1;}if(m===2){o[r[0]]=4;o[r[1]]=4;o[rest[0]]=1;o[rest[1]]=1;o[rest[2]]=0;}p.box=o;
}
function evOf(id){return G.projects.filter(function(p){return p.id===+id&&p.box;})[0]||(bizL("event")&&bizL("event").own&&bizL("event").own.id===+id?bizL("event").own:null);}
function evMove(id,k,d){var p=evOf(id);if(!p||!EBOX[k]||p.phase==="show")return "";var n=sum(EBOX_KEYS,function(q){return p.box[q];});if(d>0&&n>=10)return "預算用完了，先從別的箱子拿一格";if(p.box[k]+d<0||p.box[k]+d>5)return d>0?"一個箱子最多 5 格":"";p.box[k]+=d;return "";}
function evInit(p){p.risk=shuffle(EBOX_KEYS.slice()).slice(0,2);if(p.open&&chance(.5)&&p.risk.indexOf("back")<0)p.risk[1]="back";evBox(p,0);}
/* 開場：抽五個狀況，場勘發現的弱點比較常出現 */
function evShow(p){p.phase="show";p.ok=0;p.seg=0;p.burn=0;var l=[];while(l.length<5){var f=chance(.55)?pick(p.risk):null,x=pick(EVTS.filter(function(e){return (!f||e.b===f);}));var i=EVTS.indexOf(x);if(l.indexOf(i)<0)l.push(i);}p.evs=l;bizAsk("event","eshow",p.id,1,true);}
function evOdds(p,i){var e=EVTS[p.evs[p.seg]],o=(p.open?{storm:-.2,rain:-.1,wind:-.04}[G.wx]||0:0);return clamp(.3+p.box[e.b]*.115+roleSkill("crew")/260+EFIX[i][1]+o-(leadOf("event")&&bizL("event").sty==="rush"?.05:0),.05,.97);}
ASK.eshow={rush:0,safe:1,title:function(a){var p=evOf(a.ref);return p?"第 "+(p.seg+1)+" 段："+EVTS[p.evs[p.seg]].t:"活動結束了";},
  text:function(a){var p=evOf(a.ref);return p?"「"+p.name+"」進行中，已經化解 "+p.ok+" 個狀況。這件事要靠「"+EBOX[EVTS[p.evs[p.seg]].b]+"」，你準備了 "+p.box[EVTS[p.evs[p.seg]].b]+" 格。":"";},
  ch:function(a){var p=evOf(a.ref);if(!p||p.phase!=="show")return [{t:"好",fn:function(){return "";}}];return EFIX.map(function(f,i){return {t:f[0],sub:"成功率 "+pct(evOdds(p,i))+(f[2]?"，花 "+fmtMoney(p.pay*f[2]):i===2?"，現場人員會很累":""),fn:function(){return evStep(p,i);}};});}};
function evStep(p,i){
  var ok=chance(evOdds(p,i)),L=bizL("event"),m;if(EFIX[i][2]){bizPay("event",p.pay*EFIX[i][2]);}if(i===2)staffOf("crew").forEach(function(s){s.fat=clamp(s.fat+9,0,100);});
  if(!ok&&L.spec==="safe"&&!p.save){p.save=1;ok=true;}if(ok)p.ok++;m=ok?pick(["漂亮地化解了","觀眾完全沒發現","掌聲更大了"]):pick(["沒撐住，現場有點尷尬","大家都看到了","只好跟觀眾道歉"]);
  p.seg++;if(p.seg<5)bizAsk("event","eshow",p.id,1,true);else evEnd(p,L);return m;
}
function evEnd(p,L){
  var k=p.ok;HOOK.log("「"+p.name+"」"+EOUT[k]+"（化解 "+k+"／5）",k>=3?"good":"bad");G.rep=clamp(G.rep+(k-2.4)*.6,0,100);
  if(k===5){L.perf++;G.stats.perfect=1;chron("「"+p.name+"」成了傳說中的活動","stage");addOffer(Math.min(p.size||0,G.stage>=2?2:1));}L.shows++;
  if(p.own){var E=EOWN[p.k],c=E.c*Math.sqrt(bizScale()),r=c*(.5+.21*k)*(.85+G.brand/260)*(L.spec==="grand"?1.25:1)*({storm:.6,rain:.8}[G.wx]||1.05);bizInc("event",r);L.own=null;L.ownD=G.day;HOOK.log("自辦活動收入 "+fmtMoney(r),"good");return;}
  p.pay=Math.round(p.pay*EPAY[k]*(combo("event","food")?1.08:1)/10)*10;p.shown=1;p.phase="dev";finishContract(p);
}
BZ.event={
  init:function(L){L.shows=0;L.perf=0;L.own=null;L.ownD=-99;},
  goal:function(L){return L.perf>0;},
  duty:function(L){return L.own&&L.own.phase!=="show"?{fld:12*Math.sqrt(bizScale())}:{};},
  start:function(p,L){p.open=TPL[p.tpl].open?1:0;evInit(p);bizAsk("event","ebox",p.id,3);},
  day:function(L){if(L.own&&L.own.phase!=="show"&&G.day>=L.own.day)evShow(L.own);},
  busy:function(L){return L.own?"自辦活動還沒辦完":"";},
  fix:function(L){if(L.own&&!EOWN[L.own.k])L.own=null;}
};
/* 活動案做完之後先開場，過完五關才結案 */
var _evFinish=finishContract;finishContract=function(p){if(p.biz==="event"&&p.box&&!p.shown&&bizL("event")){if(p.phase!=="show")evShow(p);return;}_evFinish(p);};
ASK.ebox={rush:2,safe:0,title:"把預算分到五個箱子",text:function(a){var p=evOf(a.ref);return p?"「"+p.client+"」的"+p.name+"。場勘的人說，最擔心「"+EBOX[p.risk[0]]+"」和「"+EBOX[p.risk[1]]+"」。"+(p.open?"這場在戶外，要看當天天氣。":"")+"細節可以在「事業」頁慢慢調。":"";},
  ch:function(a){var p=evOf(a.ref);return [["平均分配","每箱 2 格"],["加強擔心的兩箱","3、3，其他少一點"],["重押擔心的兩箱","4、4，其他幾乎沒有"]].map(function(x,i){return {t:x[0],sub:x[1],fn:function(){if(p)evBox(p,i);return "";}};});}};
function ownBlock(k){var L=bizL("event"),E=EOWN[k];if(!L||!E)return "";if(L.lv<E.lv)return "事業 "+E.lv+" 級才能自己主辦";if(L.own)return "已經在準備一場了";if(G.day-L.ownD<56)return "辦完一場要休息兩個月";return G.money<E.c*Math.sqrt(bizScale())?"資金不足":"";}
function ownStart(k){var e=ownBlock(k);if(e)return e;var L=bizL("event"),E=EOWN[k],c=Math.round(E.c*Math.sqrt(bizScale())/100)*100;bizPay("event",c);L.own={own:1,id:G.nextPid++,k:k,name:G.name+E.name,client:G.name,pay:c*.8,open:1,day:G.day+28,phase:"prep"};evInit(L.own);HOOK.log("開始籌備「"+L.own.name+"」，28 天後開場","");return "";}

/* ---------- 餐飲品牌 ---------- */
function menuMul(L){
  var l=L.menu.filter(function(k){return DISH[k];}),n=l.length;if(!n)return .5;function av(i){return sum(l,function(k){return DISH[k][i];})/n;}
  return .62+av(1)*.075+av(3)*.03-av(2)*.035+[0,-.1,-.05,0,.03,.06,.05,.02,-.02][Math.min(8,n)]+l.filter(function(k){return L.hot.indexOf(k)>=0;}).length*.05+Math.min(3,L.sig)*.04;
}
function foodQ(L){return clamp(75+(roleSkill("crew")-45)*.35-(L.shops.length-1)*(L.spec==="fine"?.6:1)-L.fr*(L.spec==="chain"?1.2:2.4)+Math.min(12,roomLvSum("testkit")*4)+(covOf("fld")-.8)*28+L.qx,5,99);}
function shopNet(L,s){var T=FSHOP[s.t],w=G.wx==="rain"?1-T.wx:G.wx==="storm"?1-T.wx*2:1,e=s.t==="rail"?BIZ.food.eco[G.econ.k]||1:1;return T.net*opsMul()*clamp(.5+L.q/145,.5,1.2)*menuMul(L)*w*e*(L.spec==="fine"?1.15:1)*(combo("talent","food")?1.08:1);}
BZ.food={
  init:function(L,start){L.shops=start?[{t:"cloud",d:G.day,n:"第一家店"}]:[];L.menu=["rice","bento","bubble"];L.hot=["dump","toast","curry"];L.q=72;L.qx=0;L.fr=0;L.frD=-99;L.sig=0;L.newD=-99;},
  fix:function(L){L.shops=L.shops.filter(function(s){return s&&FSHOP[s.t];});L.menu=L.menu.filter(function(k){return DISH[k];});},
  goal:function(L){return L.shops.length>=2;},
  duty:function(L){return L.shops.length?{fld:L.shops.length*5.5+L.fr*1.2}:{};},
  week:function(L){
    L.q+=(foodQ(L)-L.q)*.2;L.qx*=.93;var v=sum(L.shops,function(s){return shopNet(L,s)/4*rand(.93,1.07);})+L.fr*1500*opsMul()/4*clamp(.5+L.q/145,.5,1.2);
    if(v)bizInc("food",v);G.stats.bowls=(G.stats.bowls||0)+Math.round(v/2.5);
    if(L.q<50&&L.shops.length+L.fr>1&&chance((50-L.q)*.004))bizAsk("food","fsafe",null,3);
  },
  quarter:function(L){L.hot=shuffle(Object.keys(DISH)).slice(0,3);if(L.shops.length)HOOK.log("這一季大家想吃："+L.hot.map(function(k){return DISH[k][0];}).join("、"),"");},
  fx:function(L,q,f){if(q.q)L.qx+=q.q;if(f.foodTest){var ok=L.q>=72;G.rep=clamp(G.rep+(ok?3:-2),0,100);G.brand=clamp(G.brand+(ok?3:0),0,100);HOOK.log(ok?"評論家寫：「這家店沒有一道菜在敷衍。」":"評論家寫：「第一口很驚豔，第三口就膩了。」",ok?"good":"bad");}}
};
ASK.fsafe={safe:1,title:"有客人吃完不舒服",text:"三位客人說，昨天吃完肚子痛。衛生單位也打電話來了。",ch:function(){var L=bizL("food"),c=bizUnit()*3;return [{t:"全部停業檢查三天",sub:"花 "+fmtMoney(c)+"，品質 +14",fn:function(){bizPay("food",c);L.qx+=14;L.q=clamp(L.q+10,0,99);return "查出是冰箱溫度，全部換新";}},{t:"親自去探望客人，再全面檢查",sub:"花 "+fmtMoney(c*1.5)+"，社會形象 +2",fn:function(){bizPay("food",c*1.5);L.qx+=14;L.q=clamp(L.q+10,0,99);G.bdim.soc=clamp(G.bdim.soc+2,0,100);return "其中一位後來變成熟客";}},{t:"說是他們自己腸胃不好",sub:"名聲 −5",fn:function(){G.rep=clamp(G.rep-5,0,100);return "新聞播了一整天";}}];}};
function shopCost(t){return Math.round(FSHOP[t].cost*opsMul(.7)*(bizL("build")?.85:1)/100)*100;}
function foodOpenBlock(t){var L=bizL("food"),T=FSHOP[t];if(!L||!T)return "";if(L.lv<T.lv)return "事業 "+T.lv+" 級才能開"+T.name;if(L.shops.length>=FCAP[L.lv])return "最多 "+FCAP[L.lv]+" 家直營店，事業升級才能再開";return G.money<shopCost(t)?"資金不足":"";}
function foodOpen(t){var e=foodOpenBlock(t);if(e)return e;var L=bizL("food");bizPay("food",shopCost(t));L.shops.push({t:t,d:G.day,n:"第 "+(L.shops.length+1)+" 家店"});bizXp("food",FSHOP[t].cost/9000);HOOK.log("新的"+FSHOP[t].name+"開幕了！","good");if([5,10,20].indexOf(L.shops.length)>=0)chron("餐飲品牌開到第 "+L.shops.length+" 家店","stage");return "";}
function foodClose(i){var L=bizL("food"),s=L.shops[i];if(!s)return "";bizPay("food",-shopCost(s.t)*.2);L.shops.splice(i,1);return "";}
function foodFr(){var L=bizL("food");if(L.lv<2)return "事業 2 級才能開放加盟";if(L.fr>=L.shops.length*2)return "加盟店最多是直營店的兩倍";if(G.day-L.frD<14)return "兩週簽一家就好，太快顧不來";L.frD=G.day;L.fr++;bizInc("food",30000*opsMul(.5),true);return "";}
function foodDish(k){var L=bizL("food"),i=L.menu.indexOf(k);if(!DISH[k])return "";if(i>=0){if(L.menu.length<=FMENU[0])return "菜單至少要 "+FMENU[0]+" 道";L.menu.splice(i,1);return "";}if(L.menu.length>=FMENU[1])return "菜單最多 "+FMENU[1]+" 道";L.menu.push(k);return "";}
function foodNew(){var L=bizL("food"),c=Math.round(bizUnit()*.8);if(G.day-L.newD<28)return "一個月試一次新菜就好";if(G.money<c)return "資金不足";bizPay("food",c);L.newD=G.day;mor(1);if(L.sig<3&&chance(.25+Math.min(.25,roomLvSum("testkit")*.1))){L.sig++;HOOK.log("試吃大會誕生了招牌菜！全公司都吃到撐","good");HOOK.sfx("good");}else{L.qx+=2;HOOK.log("員工試吃後說：「"+pick(["有點鹹","醬汁不錯，肉可以再嫩一點","我奶奶做的比較好吃","這個配飯剛剛好"])+"」","");}return "";}

/* ---------- 選物電商 ---------- */
function seaId(){return G.year*6+Math.floor((G.month-1)/2);}
function seaNow(){return SSEA[Math.floor((G.month-1)/2)];}
function shopErr(L){return .4*(1-cov("data")*.6)*(combo("aico","shop")?.67:1)*(L.spec==="member"?.7:1);}
function shopNew(L){
  var U=95*[1,1.6,2.5,3.8,5.6][L.lv-1]*bizScale()*(.8+G.brand/160)*bizMul("shop"),e=shopErr(L);L.sid=seaId();L.wk=0;L.st="plan";L.due=G.day+5;
  L.goods=seaNow().goods.map(function(g){var D=U*g[1]*Math.exp(gauss()*.28);return {n:g[0],D:D,est:Math.round(D*Math.exp(clamp(gauss(),-1.6,1.6)*e*.6)/5)*5,err:e,q:2,buy:0,left:0};});bizAsk("shop","sbuy",null,5);
}
function shopCash(L){return sum(L.goods,function(g){return Math.round(g.est*SQTY[g.q][1])*SCOST;});}
function shopBuy(){var L=bizL("shop"),c;if(!L||L.st!=="plan")return "這個檔期已經進貨了";c=shopCash(L);if(G.money<c)return "資金不足，少進一點";L.goods.forEach(function(g){g.buy=g.left=Math.round(g.est*SQTY[g.q][1]);});bizInc("shop",-c,true);L.st="sell";L.cost=c;L.rev=0;HOOK.log("進了 "+sum(L.goods,function(g){return g.buy;})+" 件貨，花了 "+fmtMoney(c),"");return "";}
function shopQty(i,v){var L=bizL("shop"),g=L.goods[i];if(!g||L.st!=="plan"||!SQTY[v])return "";g.q=+v;return "";}
function shopEnd(L){
  var b=sum(L.goods,function(g){return g.buy;}),l=sum(L.goods,function(g){return g.left;});if(L.st!=="sell"||!b)return;
  if(l)bizInc("shop",l*SCLEAR,true);L.rev+=l*SCLEAR;var r=1-l/b,pf=L.rev-L.cost;L.hist.unshift({n:L.name,r:r,p:pf});if(L.hist.length>8)L.hist.pop();if(r>=.8)L.good++;if(r>=.9)G.stats.soldOut=1;
  HOOK.log(L.name+"結束：賣掉 "+pct(r)+"，"+(pf>=0?"賺 ":"賠 ")+fmtMoney(Math.abs(pf))+(l?"，剩下的 "+l+" 件出清了":""),pf>=0?"good":"bad");
}
var SWK=[.12,.15,.16,.15,.13,.11,.1,.08];
BZ.shop={
  init:function(L){L.goods=[];L.sid=0;L.st="none";L.wk=0;L.hist=[];L.good=0;L.cost=0;L.rev=0;L.due=0;L.name="";},
  goal:function(L){return L.good>0;},
  day:function(L){if(L.sid!==seaId()){shopEnd(L);shopNew(L);L.name=seaNow().name;}else if(L.st==="plan"&&G.day>=L.due){if(G.money<shopCash(L))L.goods.forEach(function(g){g.q=1;});if(shopBuy()){L.st="skip";}}},
  week:function(L){
    if(L.st!=="sell")return;var f=(.82+Math.min(.28,roleSkill("mkt")/220))*(combo("talent","shop")?1.15:1),w=SWK[Math.min(7,L.wk)],n=0;L.wk++;
    L.goods.forEach(function(g){var x=Math.min(g.left,Math.round(g.D*w*f*rand(.85,1.15)));g.left-=x;n+=x;});if(n){var v=bizInc("shop",n*SPRICE*(L.spec==="brand"?1.08:1)/bizMul("shop"));L.rev+=v;}
  },
  busy:function(L){return L.st==="sell"?"這個檔期的貨還沒賣完":"";}
};
ASK.sbuy={safe:1,rush:2,title:function(){return seaNow().name+"要進多少貨？";},text:function(){var L=bizL("shop");return "一件成本 $"+SCOST+"，賣 $"+SPRICE+"，賣不完只能用 $"+SCLEAR+" 出清。預測誤差大約 ±"+Math.round(shopErr(L)*100)+"%。想一樣一樣決定，到「事業」頁調整。";},
  ch:function(){var L=bizL("shop");if(L.st!=="plan")return [{t:"好",fn:function(){return "";}}];function go(q){return function(){L.goods.forEach(function(g){g.q=q;});var e=shopBuy();return e||"貨進好了";};}function c(q){return fmtMoney(sum(L.goods,function(g){return Math.round(g.est*SQTY[q][1])*SCOST;}));}
    return [{t:"照預測進貨",sub:c(2),fn:go(2)},{t:"保守一點",sub:c(1),fn:go(1)},{t:"大膽多進",sub:c(3),fn:go(3)},{t:"這檔先不做",sub:"",fn:function(){L.st="skip";return "先觀望";}}];}};

/* ---------- 教育學院 ---------- */
function eduStale(L,s){var e=ESUB[s].era;return e.length&&(L.mat[s]||0)<G.era.i&&e.indexOf(eraId())<0;}
function eduDemand(L,s){var n=L.cls.filter(function(c){return c.s===s;}).length;return Math.round((12+L.w*.5)*(1+(L.lv-1)*.3)*(ESUB[s].era.indexOf(eraId())>=0?1.25:1)*(BIZ.edu.eco[G.econ.k]||1)/(1+n*.45));}
function eduSize(L,n){return Math.round(ESIZE[n][0]*(L.spec==="mass"&&n>=2?1.5:1));}
function eduCost(st){return Math.round((500+st*30)*opsMul()/10)*10;}
function eduBlock(s,n){var L=bizL("edu");if(!L||!ESUB[s]||!ESIZE[n])return "";if(L.cls.length>=ECAP[L.lv])return "最多同時 "+ECAP[L.lv]+" 班，事業升級才能再開";if(eduDemand(L,s)<8)return "想上這門課的人太少了";return G.money<eduCost(eduSize(L,n))?"資金不足":"";}
function eduOpen(s,n){var e=eduBlock(s,n);if(e)return e;var L=bizL("edu"),st=Math.min(eduSize(L,n),eduDemand(L,s));bizPay("edu",eduCost(st));L.cls.push({s:s,n:+n,st:st,left:56,qs:0,qn:0});return "";}
function eduQ(L,c){return clamp(roleSkill("crew")*.95+8+[7,1,-7,-17][c.n]+Math.min(9,roomLvSum("classroom")*3)-(eduStale(L,c.s)?7:0)-(1-covOf("fld"))*26,5,99);}
function eduMat(s){var L=bizL("edu"),c=bizUnit();if(!eduStale(L,s))return "教材還是新的";if(G.money<c)return "資金不足";bizPay("edu",c);L.mat[s]=G.era.i;return "";}
BZ.edu={
  init:function(L,start){L.cls=start?[{s:"code",n:0,st:15,left:56,qs:0,qn:0}]:[];L.w=55;L.grad=0;L.term=0;L.mat={};L.auto=1;L.back=0;},
  fix:function(L){L.cls=L.cls.filter(function(c){return c&&ESUB[c.s]&&ESIZE[c.n];});},
  goal:function(L){return L.term>0;},
  duty:function(L){return L.cls.length?{fld:sum(L.cls,function(c){return 7.5+c.st*.12;})}:{};},
  week:function(L){var v=0;L.cls.forEach(function(c){v+=c.st*ETUI/8;c.qs+=eduQ(L,c);c.qn++;});if(v)bizInc("edu",v*opsMul()*(combo("film","edu")?1.1:1)/(BIZ.edu.eco[G.econ.k]||1));},
  day:function(L){L.cls.slice().forEach(function(c){c.left--;if(c.left<=0)eduEnd(L,c);});},
  fx:function(L,q){if(q.w)L.w=clamp(L.w+q.w,0,100);}
};
function eduEnd(L,c){
  var q=c.qn?c.qs/c.qn:45,S=ESUB[c.s],came=0,i;L.cls=L.cls.filter(function(x){return x!==c;});L.term++;L.grad+=c.st;G.stats.grads=(G.stats.grads||0)+c.st;L.w=clamp(L.w+(q-50)*.14,5,100);
  if(openRoles().indexOf(S.r)>=0)for(i=0;i<Math.min(3,Math.round(c.st*.07));i++)if(chance(.4+q/200)){var s=newStaff(S.r,clamp(Math.round(candBase()+5+(L.spec==="elite"?8:0)+(q-50)*.15+gauss()*6),20,90),{age:irand(21,30)});s.id=-(G.cands.length+31)-G.day*20;fillStaff(s);s.alum=1;s.mor=85;G.cands.push(s);came++;}
  if(chance(c.st*.004)){var k=addClient(clientName(0),0);k.trust=Math.max(k.trust,50);HOOK.log("畢業生開了自己的店，「"+k.name+"」成為你的客戶","good");}
  if(L.term===1||L.grad>=100&&!L.g100){if(L.grad>=100)L.g100=1;chron(L.term===1?"學院第一屆畢業，"+c.st+" 位學生":"學院累積 100 位畢業生","people");}
  HOOK.log(S.name+ESIZE[c.n][1]+" "+c.st+" 人畢業"+(came?"，有 "+came+" 位想來應徵":"")+(q>=62?"，口碑很好":q<45?"，評價普通":""),"good");L.back+=came;if(L.auto&&!eduBlock(c.s,c.n))eduOpen(c.s,c.n);
}

/* ---------- 旅宿 ---------- */
var INN_ROOM=9000,INN_Q=[0,62,72,82,91,99];
function innPeak(){return INS[G.month-1]>=1.2;}
function innRate(L,i){return 78*opsMul(.6)*(1+(L.lv-1)*.25)*Math.sqrt(L.q/50)*INP[L.price[i]][1]*(L.spec==="style"?1.12:1);}
function innOcc(L,wkend){var pi=innPeak()?2:wkend?1:0,p=INP[L.price[pi]][1];return clamp(.5*INS[G.month-1]*(wkend?1.35:.86)*Math.pow(L.rv/60,.8)*(BIZ.inn.eco[G.econ.k]||1)*(INC[G.wx]||1)/Math.pow(p,1.45)*(1+(BIZ.inn.era.indexOf(eraId())>=0?.08:0))+(combo("event","inn")?.06:0),.03,1);}
function innAuto(L){L.price=[INS[G.month-1]<.85?0:1,2,L.sty==="rush"?3:2];}
BZ.inn={
  init:function(L,start){L.rooms=start?3:0;L.q=52;L.rv=62;L.price=[1,1,2];L.occ=0;L.say="";L.fw=0;L.low=0;if(!start)L.rooms=2;},
  fix:function(L){L.price=[0,1,2].map(function(i){return INP[L.price[i]]?L.price[i]:1;});},
  goal:function(L){return L.low>0;},
  duty:function(L){var n=Math.pow(L.rooms,.85);return L.rooms?{fld:1.5*n,con:.4*n}:{};},
  week:function(L){
    if(leadOf("inn"))innAuto(L);var a=innOcc(L,false),b=innOcc(L,true),pk=innPeak(),v=L.rooms*(a*5*innRate(L,pk?2:0)+b*2*innRate(L,pk?2:1));L.occ=(a*5+b*2)/7;
    if(v)bizInc("inn",v/(BIZ.inn.eco[G.econ.k]||1));var hi=INP[L.price[pk?2:0]][1],goal=60+(L.q-52)*.55+(covOf("fld")-.75)*34+(covOf("con")-.75)*10-(hi-1)*13-(L.occ>.95?3:0);L.rv=clamp(L.rv+(goal-L.rv)*.13,5,99);
    L.q=Math.max(25,L.q-.16);if(chance(.3))L.say=pick(INREV[L.rv>=58?"good":"bad"]);L.fw=L.occ>=.93?L.fw+1:0;if(L.fw>=2)G.stats.fullHouse=1;
  },
  month:function(L){bizPay("inn",(L.rooms*110*opsMul(.6)+250)*(L.spec==="group"?.75:1));if(INS[G.month-1]<.85&&G.money>0&&G.day-L.day>=20)L.low=1;},
  fx:function(L,q){if(q.rv)L.rv=clamp(L.rv+q.rv,0,99);}
};
function innCost(){return Math.round(INN_ROOM*opsMul(.5)*(combo("build","inn")?.75:1)*(1+(bizL("inn").lv-1)*.25)/100)*100;}
function innAdd(n){var L=bizL("inn");n=n||1;if(L.rooms+n>INCAP[L.lv])return "最多 "+INCAP[L.lv]+" 間，事業升級才能再加";if(G.money<innCost()*n)return "資金不足";bizPay("inn",innCost()*n);L.rooms+=n;bizXp("inn",n*.9);return "";}
function innUpCost(){var L=bizL("inn");return Math.round(L.rooms*700*opsMul(.5)*(.6+L.q/60)/100)*100+800;}
function innUp(){var L=bizL("inn");if(L.q>=INN_Q[L.lv])return "這個等級的房間已經最好了，事業升級後再裝修";if(G.money<innUpCost())return "資金不足";bizPay("inn",innUpCost());L.q=Math.min(INN_Q[L.lv],L.q+8);return "";}
function innPrice(i,v){var L=bizL("inn");if(INP[v]&&i>=0&&i<3)L.price[i]=+v;return "";}
