"use strict";
/* ================= 旅宿：用語、文化、招募、成就、結局、連鎖與海外 =================
   只管「旅宿開局、沒有另外開軟體事業線」的公司（ihOn）。別的行業和舊玩法的存檔走不到這裡。
   一、用語：ihT(字) 照 data-inn2.js 的表換字，只換畫面，存檔裡還是原本的字。畫面怎麼套用在 ui-inn3.js。
   二、改了名字的東西都有旅宿自己的效果：制度、招募管道、定位、成就、年度目標、結局、評分、顧問、智慧化。
   三、品牌延伸成功、買下同業，都變成一間分館（G.subs）；海外分館的收入看本館一晚能收多少。
   新的紀錄都放在 G.stats：ihPpl 住過多少人、ihBest 最高評價、ihGood 評價 70 以上連續幾天、ihFull 客滿的夜晚。 */
function ihOn(){return typeof G!=="undefined"&&!!G&&!!G.started&&v2co()==="inn"&&!swOn();}
function ihL(){return ihOn()?v2L("inn"):null;}
/* 現在要用哪一個行業的字：旅宿、餐飲、農場開局，而且沒有另外開軟體事業線 */
function wdKey(){return typeof G!=="undefined"&&!!G&&!!G.started&&!swOn()&&WDT[v2co()]?v2co():"";}
/* 畫面上用哪一份字：多了 AI 公司。它沿用原本的玩法，所以不算在 wdKey 裡（sys-ai2.js） */
function wdWord(){return wdKey()||(aiOnly()&&G.started&&WDT.aico?"aico":"");}
/* 只做這一行，沒有開別的事業 */
function wdPure(){return !!v2co()&&!swOn()&&bizKeys().length<2;}
/* 每個行業的用語表。旅宿的在 data-inn2.js，餐飲和農場的在 sys-ff2.js 裝進來 */
var WDT={inn:{word:IHWORD,full:IHFULL,tab:IHTAB,posi:IHPOSI,cult:IHCULT,inno:IHINNO,auto:IHAUTO,foe:IHFOE,suf:[IHSUF_S,IHSUF_M,IHSUF_L],style:IHSTYLE,near:["recep","maid","bfcook","nite"],ach:function(){return IHACH;}}};

/* ================= 換字 ================= */
/* 兩份名單：同業的名字換成旅宿的名字 */
function ihFoeNames(W){
  if(!W.foe)return [];var IHFOE=W.foe,IHSUF_S=W.suf[0],IHSUF_M=W.suf[1],IHSUF_L=W.suf[2],o=[],cut=/(食品科技|實驗室|工作室|系統|聯合|網路|工業|控股|集團|運算|數據|科技|通訊|實業|軟體|能源|資本|媒體|物流|機電|互動|金融|平台|雲端|資料|航太|齒輪|健康|家居|影音|分析|精機|支付|數位|車庫|物聯)$/;
  Object.keys(IHFOE).forEach(function(k){o.push([k,IHFOE[k]]);});
  WN_A.forEach(function(a){WN_B.forEach(function(b,i){o.push([a+b,a+IHSUF_S[i]]);});});WN_C.forEach(function(a){WN_D.forEach(function(b,i){o.push([a+b,a+IHSUF_M[i]]);});});
  WN_G.forEach(function(n,i){o.push([n,n.replace(cut,"")+IHSUF_L[i%IHSUF_L.length]]);});MA_NAMES.forEach(function(n,i){o.push([n,n.replace(cut,"")+IHSUF_S[i%IHSUF_S.length]]);});return o;
}
/* 遊戲資料表裡的字（ACH、CH_REC 這些）直接拿原文來對，不用再抄一次 */
function ihPairs(key){
  var W=WDT[key||"inn"],IHACH=W.ach(),T={CH_REC:CH_REC,PROGRAMS:PROGRAMS,CATS:CATS,ENTRY:ENTRY,SITE_TYPES:SITE_TYPES,MATYPE:MATYPE,POSI:POSI,ERAS:ERAS,CHARS:CHARS,CB:CB},o=[],s=START_STYLES.innkeep;
  function add(a,b){if(a&&b&&a!==b)o.push([a,b]);}
  W.tab.forEach(function(t){var l=T[t[0]],x=t[0]==="CH_REC"?l.filter(function(q){return q.id===t[1];})[0]:l[t[1]];if(!x)throw new Error("IHTAB 沒有 "+t[0]+" "+t[1]);add(x.name,t[2]);add(x.desc,t[3]);});
  Object.keys(W.posi).forEach(function(k){add(POSI[k].good,W.posi[k][0]);add(POSI[k].bad,W.posi[k][1]);});Object.keys(W.cult).forEach(function(k){add(CULTURE[k].a,W.cult[k][0]);add(CULTURE[k].b,W.cult[k][1]);});
  INNO_ST.forEach(function(n,i){add(n,W.inno[i]);});Object.keys(W.auto).forEach(function(k){add(AUTO[k],W.auto[k]);});
  ACH.forEach(function(a){var x=IHACH[a[0]];if(x){add("「"+a[1]+"」","「"+x[0]+"」");add(a[2],x[1]);}});if(W.style){add(s.pro,W.style.pro);add(s.con,W.style.con);add(s.tag,W.style.tag);}
  return W.word.concat(o,ihFoeNames(W));
}
/* 成就的名字很短，放在句子裡會換錯：整段剛好是名字，或前後有「」才換 */
var _ihWh={},_ihIdx={},_ihC=Object.create(null),_ihCn=0,_ihCk="";
/* 依照開頭兩個字分組，長的排前面 */
/* 換好的字也放進來、對到自己，這樣「旺季價格戰」不會再變成「旺季旺季價格戰」 */
function ihIndex(key){var IHACH=WDT[key].ach(),wh=_ihWh[key]=Object.create(null);ACH.forEach(function(a){if(IHACH[a[0]])wh[a[1]]=IHACH[a[0]][0];});var o=Object.create(null),seen=Object.create(null),l=ihPairs(key);l.concat(l.map(function(p){return [p[1],p[1]];})).forEach(function(p){if(seen[p[0]]||p[0].length<2)return;seen[p[0]]=1;var k=p[0].slice(0,2);(o[k]=o[k]||[]).push(p);});Object.keys(o).forEach(function(k){o[k].sort(function(a,b){return b[0].length-a[0].length;});});return o;}
function ihWord(s,key){
  key=key||wdKey()||"inn";if(!_ihIdx[key])_ihIdx[key]=ihIndex(key);var X=_ihIdx[key],IHFULL=WDT[key].full;if(_ihWh[key][s])return _ihWh[key][s];if(s.slice(0,2)==="★ "&&_ihWh[key][s.slice(2)])return "★ "+_ihWh[key][s.slice(2)];      // 已經解鎖的成就前面有星星
  var i,j,l,o="",from=0,hit;for(i=0;i<IHFULL.length;i++)if(IHFULL[i][0].test(s))return s.replace(IHFULL[i][0],IHFULL[i][1]);
  for(i=0;i<s.length-1;){l=X[s.substr(i,2)];hit=null;if(l)for(j=0;j<l.length;j++)if(s.substr(i,l[j][0].length)===l[j][0]){hit=l[j];break;}if(hit){o+=s.slice(from,i)+hit[1];i+=hit[0].length;from=i;}else i++;}
  return from?o+s.slice(from):s;
}
/* 開局之前也能用：創立公司的畫面選了旅宿 */
function ihSay(s,key){return ihWord(s,key||"inn");}
/* 換字的入口：公司名字、員工名字這些自己取的字不換 */
/* 自己取的名字：公司、模型（模型只看「名字」和「名字-版本」這兩種寫法） */
function ihMine(){var l=G.name?[G.name]:[],L=G.biz&&G.biz.lines.aico;if(L&&L.vn)L.vn.forEach(function(q){l.push("「"+q[0]+"」",q[0]+"-");});return l;}
function ihKeep(s,key,l){for(var i=0;i<l.length;i++)if(s.indexOf(l[i])>=0)return s.split(l[i]).map(function(x){return ihKeep(x,key,l.slice(i+1));}).join(l[i]);return ihWord(s,key);}
function ihForget(){_ihC=Object.create(null);_ihCn=0;}
function ihT(s){
  var key;if(typeof s!=="string"||s.length<2||!(key=wdWord()))return s;if(key!==_ihCk){_ihCk=key;_ihC=Object.create(null);_ihCn=0;}
  var c=_ihC[s];if(c!==undefined)return c;var r=ihKeep(s,key,ihMine());
  if(s.length<300){if(_ihCn++>6000){_ihC=Object.create(null);_ihCn=0;}_ihC[s]=r;}return r;
}
var _i7New=newGame;newGame=function(o){var g=_i7New(o);_ihC=Object.create(null);return g;};

/* ================= 成就 ================= */
/* 原本要做產品才拿得到的成就，旅宿換成自己的：[名字, 條件, 怎麼判斷]。IHACHNO 是旅宿沒有的，不列出來 */
function ihSvN(){return ihL().sv.filter(function(s){return s.st==="live";}).length;}
function ihInN(){return Object.keys(ihL().io.done).length;}
function ihMkN(){return ihL().mk.filter(function(m){return m.ok;}).length;}
var IHACH={
  first_c:["第一組住客","第一次有客人住進來",function(){return (G.stats.nights||0)>=1;}],first_p:["第一項服務","正式推出第一種服務方案",function(){return ihSvN()>=1;}],
  hit:["口碑爆棚","評價達到 75 分",function(L){return L.open&&L.rv>=75;}],masterpiece:["夢幻旅宿","評價達到 88 分",function(L){return L.open&&L.rv>=88;}],
  users10k:["一萬個晚上","累計賣出 10,000 間夜",function(){return (G.stats.nights||0)>=1e4;}],users1m:["五萬個晚上","累計賣出 50,000 間夜",function(){return (G.stats.nights||0)>=5e4;}],u10m:["十五萬個晚上","累計賣出 150,000 間夜",function(){return (G.stats.nights||0)>=15e4;}],
  research5:["越做越順","完成 3 項服務創新",function(){return ihInN()>=3;}],r15:["服務達人","完成 8 項服務創新",function(){return ihInN()>=8;}],researchAll:["服務創新全開","完成所有的服務創新",function(){return ihInN()>=IHIN_KEYS.length;}],
  p10:["菜單越來越長","同時推出 3 種服務方案",function(){return ihSvN()>=3;}],all_cats:["什麼都幫你想好","同時推出 6 種服務方案",function(){return ihSvN()>=6;}],cat10:["四種房型","單人房、雙人房、家庭房、套房都有",function(){return IHTYPE.every(function(g){return ihCount(g)>0;});}],
  classic:["常客回流","做好常客方案，而且六成的客人直接找你訂房",function(L){return ihDone(L,"loyal")&&innDirect(L)>=.6;}],syn4:["滿房之夜","5 間以上的客房，一個晚上全部住滿",function(){return (G.stats.ihFull||0)>=1;}],oss:["零負評一季","評價連續 84 天都在 70 分以上",function(){return (G.stats.ihGood||0)>=84;}],
  plat1:["互相介紹","跟一家附近的旅宿約好互相介紹客人",function(L){return L.nb.some(function(b){return b.pact>0;});}],dev500:["整條街都認識你","跟 2 家附近的旅宿交情 60 以上",function(L){return L.nb.filter(function(b){return b.rel>=60;}).length>=2;}],
  clean:["一塵不染","10 間以上的客房，早上全部打掃乾淨",function(L){return L.rooms>=10&&L.tn&&L.tn.dirty===0&&L.tn.sold>=5;}],dev3:["五星旅宿","星級評鑑拿到五顆星",function(L){return L.star>=5;}],std1:["第一張認證","拿到一種品質認證",function(L){return Object.keys(L.ct).length>=1;}],
  pat1:["這是我們的名字","登記第一個商標",function(){return ihMkN()>=1;}],pat10:["商標牆","登記 5 個商標",function(){return ihMkN()>=5;}],inno1:["新的招牌","品牌延伸成功，開了一間新品牌的分館",function(){return (G.stats.inno||0)>=1;}],
  role17:["全館到齊","旅宿的八種職位都有人",function(){return CFG.inn.roles.every(function(r){return !r.name||staffOf(r.id).length>0;});}],
  h_flop:["一顆星","開張之後，評價掉到 25 分以下",function(L){return L.open&&L.rv<=25;}],h_debt:["鬼屋","客房老舊到 90 還在賣",function(L){return L.open&&L.wr>=90;}]
};
var IHACHNO=["r30","p30","cat22","spec3","quantum","space","patopen","fact","auto3","indall","role10","w_all","w_giant","ip_own"];
function ihAchHide(id){if(ffK())return ffAchHide(id);return !G.ach[id]&&(IHACHNO.indexOf(id)>=0||/^jb_/.test(id)||bizKeys().length<2&&(/^n[48]_/.test(id)||/^bz_/.test(id)&&["bz_open","bz_all","bz_top","bz_full"].indexOf(id)<0));}
function ihAchList(){return ACH.filter(function(a){return !ihAchHide(a[0]);});}
function ihAchCheck(){var L=ihL();if(L)Object.keys(IHACH).forEach(function(k){if(!G.ach[k]&&IHACH[k][2](L))unlock(k);});}
var _i7Ach=checkAch;checkAch=function(){_i7Ach();ihAchCheck();};

/* ================= 每天的紀錄 ================= */
var _i7Day=IN2.inn.day;IN2.inn.day=function(L){
  var m=L.m,a=m.nt,S=G.stats;_i7Day(L);if(S.ihPpl===undefined)S.ihPpl=Math.round((S.nights||0)*1.9);else if(L.m===m)S.ihPpl+=Math.max(0,m.nt-a);
  if(!S.ihBest||L.rv>S.ihBest)S.ihBest=L.rv;S.ihGood=L.rv>=70?(S.ihGood||0)+1:0;if(L.tn&&L.tn.all>=5&&L.tn.sold>=L.tn.all)S.ihFull=(S.ihFull||0)+1;ihAchCheck();
};
/* 累計住客：頂列和總覽用 */
function ihGuests(){return Math.round(G.stats.ihPpl===undefined?(G.stats.nights||0)*1.9:G.stats.ihPpl);}
/* 旅宿沒有研發：拿到的研究點數全部變成住客意見 */
KDAY.push(function(){var k=wdKey(),L=k&&v2L(k);if(!L||!(G.research.rp>0))return;if(k==="inn")L.io.pt+=G.research.rp;else if(L.ff)L.ff.pt+=G.research.rp;else return;G.research.rp=0;});
KMONTH.push(function(){
  var L=ihL(),F=G.flags,n,c;if(!L||!L.open)return;var p=ihOurP(L);if(p>1.12)posAdd("lux",2);else if(p<.95)posAdd("cost",2);if(L.ota&&innDirect(L)<.45)posAdd("plat",1.5);
  n=ihInN();if(n>(F.ihpi||0))posAdd("inno",3*(n-(F.ihpi||0)));F.ihpi=n;c=G.stats.contracts;if(c>(F.ihpc||0))posAdd("ent",Math.min(4,c-(F.ihpc||0)));F.ihpc=c;
});

/* ================= 文化、制度、定位的效果 ================= */
function ihPg(k){return ihOn()&&!!G.progs[k];}
function ihPo(k){return ihOn()&&G.posi===k;}
var _i7Goal=ihGoal;ihGoal=function(L){return _i7Goal(L)+(ihOn()?cd("qual")*3+(ihPg("review")?2:0)+(ihPg("audit")?1:0)-(ihPg("ship")?1:0):0);};
var _i7Clean=ihCleanM;ihCleanM=function(L){return _i7Clean(L)*(ihOn()?(1-cd("qual")*.05)*(ihPg("ship")?1.06:1):1);};
var _i7Dem=ihDemand;ihDemand=function(L,wk){return _i7Dem(L,wk)*(ihPg("talk")?1.015:1)*(ihPo("lux")?.94:ihPo("ent")?.97:1);};
var _i7Rent=ihRent;ihRent=function(L){return _i7Rent(L)*(ihPo("lux")?1.08:1);};
var _i7Fee=ihFee;ihFee=function(L){return _i7Fee(L)*(ihPo("plat")?.9:1);};
var _i7Pow=ihPowerM;ihPowerM=function(L){return _i7Pow(L)*(ihPo("inno")?1.05:1);};
var _i7Pt=ihPtDay;ihPtDay=function(L){return _i7Pt(L)*(ihPg("propose")?1.12:1)*(ihPo("inno")?1.15:1)*(ihOn()?1+charPerk("prof",.05)+campNow().rp:1);};
var _i7Cost=ihCostM;ihCostM=function(L,k){return _i7Cost(L,k)*(ihOn()?1-charPerk("supply",.03):1);};
/* 老周和阿布：沒有做產品，也會來找旅宿 */
var _i7Char=charEvent;charEvent=function(){if(!wdKey()||!chance(.15))return _i7Char();var id=chance(.5)?"supply":"fan",h=hasHw,l=liveProducts,K=CHAR_KEYS;try{hasHw=function(){return true;};liveProducts=function(){return [{}];};CHAR_KEYS=[id];return _i7Char();}finally{hasHw=h;liveProducts=l;CHAR_KEYS=K;}};
/* 庭院裡旅宿用不到的大樓不能蓋；用不到的效果不寫 */
var IHCBNO=["rd","cloud","cre"];
function ihCbKeys(){return CB_KEYS.filter(function(t){return IHCBNO.indexOf(t)<0;});}
var _i7Lot=lotBlock;lotBlock=function(k,t,way){return wdPure()&&IHCBNO.indexOf(t)>=0?CFG[v2co()].info.name+"用不到這種大樓":_i7Lot(k,t,way);};
var _i7Cfx=campFx;campFx=function(fx,m){if(wdPure()){fx=Object.assign({},fx);["srv","yld","hype"].forEach(function(k){delete fx[k];});}return _i7Cfx(fx,m);};
var _i7Cd=campDesc;campDesc=function(t,lv,p,s){var h=_i7Cd(t,lv,p,s);if(wdPure()&&CB[t].roles){var R=openRoles(),f=function(l){return l.map(function(r){return ROLES[r].name;}).join("、");};h=h.replace(f(CB[t].roles),f(CB[t].roles.filter(function(r){return R.indexOf(r)>=0;})));}return h;};
var _i7Mor=moraleAdd;moraleAdd=function(s){return _i7Mor(s)+(ihPg("fail")?2:0);};
var _i7Grow=growMult;growMult=function(s){return _i7Grow(s)*(ihPg("mentor")&&ihLow()?1.1:1);};

/* ================= 招募 ================= */
var _i7Way="",IHNEAR=WDT.inn.near;
var _i7Cands=refreshCands;refreshCands=function(ch){_i7Way=ch||"";try{_i7Cands(ch);}finally{_i7Way="";}if(ihPg("fail")&&G.cands.length>3)G.cands.pop();};
var _i7RoleW=roleW;roleW=function(r){var w=_i7RoleW(r);return _i7Way==="social"&&wdKey()?w*(WDT[wdKey()].near.indexOf(r)>=0?2.5:r==="mkt"?1/3:1):w;};

/* ================= 智慧化：旅宿版的自動補人、自動整修、自動選創新 ================= */
var _i7Auto=autoDay;autoDay=function(){
  _i7Auto();var L=ihL(),A=G.auto;if(!L||!L.open)return;
  if(A.research&&!L.io.cur){var k=IHIN_KEYS.filter(function(x){return !ihInBlock(L,x);}).sort(function(a,b){return IHIN[a].pt-IHIN[b].pt;})[0];if(k&&autoSpend(ihInCost(k))&&!ihInGo(k))autoNote("開始做「"+IHIN[k].n+"」");}
  if(A.update&&L.wr>=45&&autoSpend(innFixCost(L))&&!innFix())autoNote("整修客房");
  if(A.hire&&G.dow===0&&ihPure()&&ihHeads()<ihCap()){
    var d=[["hkp","maid"],["rec","recep"],["rsv","resv"]].map(function(x){return [covOf(x[0]),x[1]];}).sort(function(a,b){return a[0]-b[0];})[0],c=d[0]<.85&&G.cands.filter(function(x){return x.role===d[1];}).sort(function(a,b){return (b.skill+b.pot*.3)/b.wage-(a.skill+a.pot*.3)/a.wage;})[0];
    if(c&&profitAvg()>c.wage&&autoSpend(hireFee(c))&&!hire(c.id))autoNote("錄取"+ROLES[c.role].name+" "+c.name);
  }
};

/* ================= 創辦人：民宿主人 ================= */
KNEW.push(function(){if(ihOn()&&sty("room",0))G.money+=1000;});
var _i7Gen=genOffers;genOffers=function(){var a=G.leads;_i7Gen();if(ihPure()&&sty("room",0)&&G.leads>a)G.leads=a+(G.leads-a)*.9;};

/* ================= 年度目標 ================= */
var _i7Goals=makeYearGoals;makeYearGoals=function(){
  _i7Goals();var L=ihL();if(!L)return;var left=IHIN_KEYS.length-ihInN(),st=G.stage,have=[];G.flags.ihy=ihInN();
  G.yearGoals.forEach(function(o){
    if(o.k==="yscore"||o.k==="yres"&&left<1){o.k="ihrv";o.n=Math.min(88,Math.max(62+st*2,Math.round(L.rv)+3));o.t="年底評價 "+o.n+" 分以上";o.end=1;}
    else if(o.k==="yres"){o.k="ihin";o.n=Math.min(left,2+(st>1?1:0));o.t="今年完成 "+o.n+" 項服務創新";}
    else if(o.k==="ypat"){o.k="ihoc";o.n=Math.min(90,70+st*2);o.t="年底住房率 "+o.n+"% 以上";o.end=1;}
    if(have.indexOf(o.k)>=0){o.k="ihoc";o.n=75;o.t="年底住房率 75% 以上";o.end=1;}have.push(o.k);
  });
};
var _i7Prog=yearProgress;yearProgress=function(o){var L=/^ih/.test(o.k)&&v2L("inn");if(!L)return _i7Prog(o);return [o.k==="ihrv"?Math.round(L.rv):o.k==="ihoc"?Math.round(L.occ*100):Object.keys(L.io.done).length-(G.flags.ihy||0),o.n];};

/* ================= 結局和評分 ================= */
function ihEndOk(){return ihOn()&&G.over!=="bankrupt"&&G.over!=="sold";}
(function(){
  var i=ENDINGS.findIndex(function(e){return e.id==="standard";}),j;
  ENDINGS.splice(i<0?0:i,0,
    {id:"ih_resort",name:"度假村集團",d:"三個國家、五間分館，每一間的早餐都有自己的味道",t:function(){return ihEndOk()&&countryCount()>=3&&G.subs.length>=5;}},
    {id:"ih_old",name:"百年老店",d:"開了十二年以上，評價 75 分。第一組客人的孫子，自己訂了同一間房",t:function(){return ihEndOk()&&G.year>=12&&v2L("inn").rv>=75;}},
    {id:"ih_local",name:"在地傳奇民宿",d:"第 5 年以後還是 14 間房以下，評價 85 分。計程車司機都說「那一家啊」",t:function(){var L=ihEndOk()&&v2L("inn");return !!L&&G.year>=5&&L.rooms>0&&L.rooms<=14&&L.rv>=85;}});
  j=ENDINGS.findIndex(function(e){return e.id==="fall";});
  ENDINGS.splice(j<0?ENDINGS.length:j,0,{id:"ih_fall",name:"燈還亮著的旅宿",d:"旅宿收起來了。還是有人路過的時候，會抬頭看看那扇窗",t:function(){return ihOn()&&G.over==="bankrupt"&&(G.stats.ihBest||0)>=75;}});
})();
var IHENDNO=["standard","change","legendp"];
function ihEndList(){var L=typeof legacy==="function"?legacy():{ends:{}},k=wdKey(),no=k==="inn"?/^f[ad]_/:k==="food"?/^(ih|fa)_/:k==="farm"?/^(ih|fd)_/:/^(ih|fd|fa)_/;return ENDINGS.filter(function(e){return IHENDNO.indexOf(e.id)<0&&!no.test(e.id)||L.ends[e.id];});}
var _i7Score=scoreParts;scoreParts=function(){
  var l=_i7Score(),L=ihL();if(!L)return l;
  l[1]=["服務口碑",clamp((G.stats.ihBest||L.rv)*.7+Math.log(Math.max(1,G.stats.nights||0))/Math.LN10*6,0,100)];l[3]=["住客滿意度",clamp(L.rv,0,100)];l[4]=["服務創新",clamp(ihInN()*4+Object.keys(L.ct).length*8+ihMkN()*3,0,100)];return l;
};

/* ================= 顧問 ================= */
var _i7Adv=advisors;advisors=function(){
  var l=_i7Adv(),L=ihL();if(!L)return l;function add(who,t,why,eff,tab,lv){l.push({who:who,t:t,why:why,eff:eff,tab:tab,lv:lv});}
  l=l.filter(function(a){return !/^快進入「/.test(a.t);});l.forEach(function(a){a.who=IHADV[a.who]||a.who;});if(!L.open)return l;
  var t=L.tn,nx=INS[G.month%12],b=innAll().length-L.rooms,old=l.length;
  if(t&&L.occ<.45&&L.rooms>=3)add("旅宿顧問","住房率只有 "+pct(L.occ),"昨晚 "+t.all+" 間住了 "+t.sold+" 間","降一點價、開訂房網站，或多接團體訂單","proj",2);
  if(covOf("hkp")<.7)add("旅宿顧問","房務忙不過來","人手只夠做 "+pct(covOf("hkp")),"多一位房務人員，房間才不會空著等打掃","staff",3);
  if(L.rv<55)add("旅宿顧問","評價偏低，只有 "+Math.round(L.rv)+" 分","到「住客數據」看哪一項最低","評價越高，來的客人越多","prod",2);
  if(L.wr>45)add("旅宿顧問","客房該整修了","老舊程度 "+Math.round(L.wr),"整修完，評價馬上 +2","proj",2);
  if(nx<.85&&INS[G.month-1]>=.85)add("行銷顧問","下個月開始是淡季","人潮大約是平常的 "+pct(nx),"先存一點錢，談幾張長住的訂單","proj",2);
  if(b>0)add("消防顧問","有 "+b+" 間客房還不能賣","超過證照可以賣的間數","到「專案 → 事業」辦"+(indLic("hotel")?"消防安檢":"旅館業登記"),"proj",2);
  if(IN2.inn.insp(L)<.5&&L.rooms>=5)add("消防顧問","突然來稽查，可能過不了","通過的機會大約 "+pct(IN2.inn.insp(L)),"補房務和維修技師，順便整修","staff",1);
  if(ihPure()&&ihHeads()>=ihCap())add("人事顧問","員工人數到上限了","現在最多 "+ihCap()+" 位","多放更衣櫃，或蓋員工休息室","staff",1);
  if(worldOpen()&&!countryCount())add("行銷顧問","可以到海外開分館了","本館一晚大約收 "+fmtMoney(ihNightly()),"從新加坡或日本開始","world",1);
  return l.sort(function(a,b){return b.lv-a.lv;});
};

/* ================= 連鎖品牌：分館 ================= */
/* 旅宿開的新品牌不看研究，看旅宿等級 */
var _i7Cat=catUnlocked;catUnlocked=function(c){return wdKey()?!CATS[c].stage||G.stage>=CATS[c].stage:_i7Cat(c);};
/* 品牌延伸成功：原本會變成一款產品，旅宿變成一間分館。值多少錢看花了多少、做得好不好 */
function ihToSub(p,val,from){G.products=G.products.filter(function(x){return x!==p;});G.stats.products=Math.max(0,G.stats.products-1);delete G.stats.cats[p.cat];var s=newSub(p.name,p.cat,Math.round(val),Math.round(val*.032),from);memoClear();return s;}
var _i7Inno=tickInno;tickInno=function(){
  if(!wdKey()){_i7Inno();return;}var a=G.products.slice(),b=G.stats.bestScore;_i7Inno();G.stats.bestScore=b;
  G.products.filter(function(p){return a.indexOf(p)<0;}).forEach(function(p){p.name=ihBrandName(p.cat);ihToSub(p,(innoCost(0)+innoCost(1)+innoCost(2))*4*p.score/8,"inno");});
};
var IHBRAND=["日光","小巷","山腳","海邊","轉角","晚風","早安","木窗","石階","雲上","河岸","老街"];
function ihBrandName(c){var n=IHWORD_CAT(c),l=IHBRAND.map(function(x){return x+n;}).filter(function(x){return !G.subs.some(function(s){return s.name===x;})&&!G.inno.some(function(s){return s.name===x;});});return own(function(){return l.length?pick(l):IHBRAND[0]+n+(G.subs.length+1);});}
function IHWORD_CAT(c){return WDT[wdKey()||"inn"].tab.filter(function(t){return t[0]==="CATS"&&t[1]===c;})[0][2];}
var _i7Start=startInno;startInno=function(c){var n=G.inno.length,e=_i7Start(c);if(wdKey()&&G.inno.length>n)G.inno[n].name=ihBrandName(c);return e;};
/* 買下同業：地段型、改裝型變成分館 */
var _i7Acq=acquireCo;acquireCo=function(id,sub){
  if(!wdKey())return _i7Acq(id,sub);var m=G.ma.filter(function(x){return x.id===id;})[0],a=G.products.slice(),e=_i7Acq(id,sub);if(!e)G.products.filter(function(p){return a.indexOf(p)<0;}).forEach(function(p){p.name=m.name;ihToSub(p,m.price*1.1,"ma");});return e;
};

/* ================= 跨國分館 ================= */
/* 本館平均一晚收多少 */
function ihNightly(){var L=ffL();if(L){var m=indM(ffK());return L.open&&m&&m.day?m.r/m.day:0;}L=v2L("inn");return L&&L.open?dayMemo("ihnt",function(){return sum(innKeys(),function(k){return innNight(L,k,1);})*L.occ;}):0;}
var _i7Entry=entryBlock;entryBlock=function(c,mode){var e=_i7Entry(c,mode),L=v2L(wdKey());if(e!=="沒有可以賣的產品"||!L||!L.open)return e;var v=entryCost(c,mode);return G.money<v?"資金不足，需要 "+fmtMoney(v):"";};
/* 這個國家喜歡的主題，有沒有剛好開過那種分館 */
function ihPref(c){var P=COUNTRIES[c].pref;return G.subs.reduce(function(m,s){return Math.max(m,P[s.cat]||1);},1);}
var _i7Mt=marketTarget;marketTarget=function(c){
  if(!wdKey())return _i7Mt(c);
  return memo("ihmt:"+c,function(){
    var ff=ffL(),L=ff||v2L("inn"),m=G.world[c],K=COUNTRIES[c],E=ENTRY[m.mode],eff=E.eff*(1-K.lang*(1-m.loc/100)*.75*(!ff&&ihDone(L,"lang")?.7:1))*(.55+m.brand/100*.9)*(sunCover()>=2?1.04:1)*(G.sites.some(function(t){return t.type==="support"&&!t.build;})?1.05:1);
    if(gevOn("tradewar"))eff*=.93;if(gevOn("quake")&&G.gev.c===c)eff*=.6;var x=.6*Math.pow(K.size,.6)*ihPref(c)*eff*clamp(1.25-K.comp*.045,.6,1.1)*clamp(L.rv/65,.5,1.4);
    return {u:(ff?ffPplDay(L)*336:L.rooms*L.occ*1.9*336)*x,r:ihNightly()*x*(1-K.price*.22)};
  });
};
var _i7Enter=enterMarket;enterMarket=function(c,mode){var is=!!G.world[c],e=_i7Enter(c,mode);if(!e&&!is&&mode==="buy"&&wdKey())G.world[c].users=Math.round(marketTarget(c).u*.6);return e;};
/* 旅宿用得到的據點：研發、設計、資料中心、工廠沒有旅宿的職位 */
var IHSITE=["general","sales","support","inno","train","hub"];
