"use strict";
/* ================= 玩具工廠：設計、試玩、三站產線、囤貨等聖誕節 =================
   L.t 在賣的玩具 {id, k 種類, t 主題, f 特色, fun 好玩 0～100, sf 安全, st 庫存, sold 賣了幾個, hy 熱度, w 上市幾週, pr 生產比重 0～3, cls 是不是經典, wk 上週賣幾個}
   L.d 正在設計的 {k,t,f, z 運氣, sf 安全, rd 改了幾次, say 小朋友說的話, wh 哪裡不對, ok 試玩過沒}
   L.mac 三站的機器 [開模, 上色, 組裝]、L.qc 檢查、L.box 盲盒的隱藏版機率、L.hos 玩具醫院、L.bad 賣出去的壞玩具、L.btl 上週卡在哪一站 */
function tyFit(k,t,f){return (TYFIT.t[k][t]||0)+(TYFIT.f[k][f]||0);}
function tyName(x){return TYT[x.t]+TYK[x.k].n;}
function tyFun(d){return Math.round(clamp(45+tyFit(d.k,d.t,d.f)*1.15+(roleSkill("toym")-45)*.35+Math.min(6,roomLvSum("toyroom")*1.6)+(d.z||0),5,99));}
function tyMake(L,d,fun){return {id:L.nid++,k:d.k,t:d.t,f:d.f,fun:fun,sf:d.sf,st:0,sold:0,hy:combo("toy","film")?1.6:1.35,w:0,pr:2,cls:0,wk:0};}
function tyOf(L,id){return L.t.filter(function(t){return t.id===+id;})[0]||null;}
/* 一週：每一站做得了多少；照比重分，最慢的那一站決定全部 */
function tyCap(L,i){return L.mac[i]*TYST[i].cap*(.3+.8*covOf("toyw"))*(L.spec==="fast"?1.25:1)*(TYQC[L.qc].s||1);}
function tyStore(L){return 1500+L.lv*L.lv*900+(roomLvSum("warehouse")>0?2500:0)+(combo("toy","ship")?2000:0);}
function tyDem(L,x){
  var K=TYK[x.k],age=x.cls?Math.max(.8,1-x.w*.0015):Math.max(L.spec==="long"?.55:.3,1-Math.max(0,x.w-8)*(L.spec==="long"?.008:.016));
  return 164*Math.pow(L.lv,.85)*Math.pow(x.fun/58,2)*x.hy*age*TYSEA[G.month]*Math.pow(14/K.p,.42)*(x.k==="blind"?TYBOX[L.box].m:1)*(combo("toy","shop")?1.12:1)*(.8+G.brand/260+G.rep/300)/(1+.22*(L.t.filter(function(t){return t!==x&&t.k===x.k;}).length));
}
function tyPrice(L,x){return TYK[x.k].p*(L.spec==="long"?1.08:1)*TYVAL[L.lv]/Math.pow(L.lv,.35)*opsMul(.7);}
function tyMat(L,x){return n4Cost(TYK[x.k].c*(1+TYQC[L.qc].c*.18)*(L.spec==="fast"?.92:1)*TYVAL[L.lv]/Math.pow(L.lv,.35)*opsMul(.7));}
function tyPlan(L){
  var room=tyStore(L)-sum(L.t,function(t){return t.st;}),l=L.t.filter(function(t){return t.pr>0;}),W=sum(l,function(t){return t.pr;}),u=[0,0,0];if(!W||room<=0)return {x:{},n:0,btl:-1,use:u};
  l.forEach(function(t){TYK[t.k].w.forEach(function(w,i){u[i]+=t.pr/W*w;});});
  var c=[0,1,2].map(function(i){return tyCap(L,i)/Math.max(.01,u[i]);}),n=Math.min(Math.min.apply(null,c),room),b=n<Math.min.apply(null,c)?-2:c.indexOf(Math.min.apply(null,c)),x={};l.forEach(function(t){x[t.id]=Math.round(n*t.pr/W);});
  return {x:x,n:Math.round(n),btl:b,use:u.map(function(v,i){return tyCap(L,i)?n*v/tyCap(L,i):0;})};
}
function tyBadRate(L){return clamp((.028-(roleSkill("toym")-45)*.0004+(covOf("toyw")<.6?.02:0))*TYQC[L.qc].b,.002,.12);}
BZ.toy={
  init:function(L,start){L.nid=1;L.mac=start?[1,1,1]:[1,1,1];L.t=[];L.d=null;L.qc=1;L.box=1;L.hos=0;L.bad=0;L.btl=-1;L.say="";L.top=0;L.xm=0;L.rcD=G.day+40;L.bxD=G.day+60;L.sum=0;var x=tyMake(L,{k:"car",t:"work",f:"tough",sf:78},start?64:52);x.st=start?320:80;L.t.push(x);},
  fix:function(L){
    function ok(d){return isObjN4(d)&&TYK[d.k]&&TYT[d.t]&&TYF[d.f];}function n(o,k,a,b,d){if(!(o[k]>=a&&o[k]<=b))o[k]=d;}
    if(Array.isArray(L.m)){L.mac=L.m;delete L.m;}if(!Array.isArray(L.mac)||L.mac.length!==3)L.mac=[1,1,1];      // 舊存檔的機器數量放在 L.m
    L.mac=L.mac.map(function(v){return clamp(Math.floor(v)||1,1,TYLN[5]);});
    L.t=L.t.filter(function(t){return ok(t)&&t.id>0;}).slice(0,TYTOY[5]);L.t.forEach(function(t){n(t,"fun",0,100,50);n(t,"sf",0,100,75);n(t,"st",0,1e7,0);n(t,"sold",0,1e12,0);n(t,"hy",0,4,1);n(t,"w",0,1e5,0);n(t,"pr",0,3,2);n(t,"wk",0,1e9,0);t.cls=t.cls?1:0;});
    if(L.d&&!ok(L.d))L.d=null;if(L.d){n(L.d,"z",-30,30,0);n(L.d,"sf",0,100,70);n(L.d,"rd",0,99,0);if(typeof L.d.say!=="string")L.d.say="";if(typeof L.d.wh!=="string")L.d.wh="";L.d.ok=L.d.ok?1:0;}
    if(!TYQC[L.qc])L.qc=1;if(!TYBOX[L.box])L.box=1;L.bad=clamp(L.bad,0,1e7);L.nid=Math.max.apply(null,[L.nid||1].concat(L.t.map(function(t){return t.id+1;})));
  },
  goal:function(L){return L.top>=2000;},
  duty:function(L){return {toyw:sum(L.mac)*2.7+(L.hos?3:0)+(L.d?2:0)};},
  week:function(L){
    var P=tyPlan(L),rev=0,mat=0,br=tyBadRate(L),o=opsMul(.7),N=0;L.btl=P.btl;
    L.t.forEach(function(t){
      var mk=P.x[t.id]||0,bad=Math.round(mk*br);mat+=mk*tyMat(L,t);t.st+=mk;if(L.qc)t.st-=Math.min(t.st,bad*(L.qc===2?.9:.4));
      var x=Math.floor(Math.min(t.st,tyDem(L,t)*rand(.85,1.15)));t.st=Math.round(t.st-x);t.sold+=x;t.wk=x;t.w++;N+=x;rev+=x*tyPrice(L,t);L.bad+=x*br*(100-t.sf)/40;L.top=Math.max(L.top,t.sold);
      t.hy=clamp(t.hy+((t.cls?1.02:.82)+(t.fun-55)*.006-t.hy)*.12,.3,3);
      if(!t.cls&&t.w>=40&&t.sold>=6000*L.lv&&t.fun>=66){t.cls=1;G.stats.tyCls=(G.stats.tyCls||0)+1;G.rep=clamp(G.rep+1.5,0,100);HOOK.log("「"+tyName(t)+"」成為經典款了，以後不容易過時","good");}
    });
    L.sum+=N;G.stats.toys=(G.stats.toys||0)+N;var ret=N*br*.8;
    bizBook("toy",[["玩具銷售",rev],["材料",-mat],["退貨與換新",-n4Cost(ret*9*TYVAL[L.lv]*o)],["檢查",-n4Cost(P.n*TYQC[L.qc].c*1.1*TYVAL[L.lv]*o)],["機器與倉庫",-n4Cost((sum(L.mac)*62+sum(L.t,function(t){return t.st;})*.035)*o)],["玩具醫院",L.hos?-n4Cost((70+L.lv*60)*o):0]]);
    if(L.hos){G.bdim.soc=clamp(G.bdim.soc+.16,0,100);G.rep=clamp(G.rep+.07,0,100);G.stats.tyFix=(G.stats.tyFix||0)+Math.round(2+L.lv*2);L.t.forEach(function(t){if(!t.cls)t.w=Math.max(0,t.w-.25);});}
    if(L.t.some(function(t){return t.k==="blind"&&t.wk>0;}))G.bdim.like=clamp((G.bdim.like||50)+TYBOX[L.box].like,0,100);
    if(L.bad>34*L.lv&&G.day>=L.rcD&&!faAsked("tyrec")){L.rcD=G.day+90;var b=L.t.slice().sort(function(x,y){return x.sf-y.sf||y.wk-x.wk;})[0];if(b)bizAsk("toy","tyrec",b.id,3);}L.bad*=.93;
    if(G.month===11&&L.xm!==G.year){L.xm=G.year;bizAsk("toy","tyxmas",null,5);}
    if(L.box===2&&L.t.some(function(t){return t.k==="blind"&&t.wk>0;})&&G.day>=L.bxD){L.bxD=G.day+120;bizAsk("toy","tybox",null,4);}
    if(chance(.22))L.say=pick(TYSAY);if(leadOf("toy"))tyAutoRun(L);
  },
  why:function(L){
    var st=sum(L.t,function(t){return t.st;}),s=tyStore(L),e=L.t.filter(function(t){return t.pr>0&&t.st<5&&t.wk>0;})[0];if(st>=s*.97)return "倉庫滿了，產線停下來等。少做一點，或蓋倉庫。";if(e)return "「"+tyName(e)+"」賣到沒有貨了。";
    if(L.btl>=0&&Math.min.apply(null,L.mac)<Math.max.apply(null,L.mac))return "產線卡在「"+TYST[L.btl].n+"」，其他站都在等它。";return G.month>=8&&G.month<=10?"聖誕節快到了，現在多做一點，十二月才有得賣。":"";
  },
  fx:function(L,q){if(q.hype)L.t.forEach(function(t){t.hy=clamp(t.hy+q.hype*.05,.3,3);});if(q.bad)L.bad=Math.max(0,L.bad+q.bad);}
};
/* 壞掉的玩具太多了 */
ASK.tyrec={safe:0,rush:2,title:function(a,L){var t=tyOf(L,a.ref);return t?"「"+tyName(t)+"」的零件掉下來了":"收到很多退貨";},text:"這個星期有十一位家長打電話來。沒有人受傷。最後一位說：「他沒有吃下去。但是，他本來要吃。」",ch:function(a,L){
  var t=tyOf(L,a.ref);if(!t)return N4_NO;var c=Math.round(n4Cost(Math.min(t.sold,900*L.lv)*TYK[t.k].c*.55*TYVAL[L.lv]*opsMul(.7)+bizUnit()*.5)),d=c*.35;
  return [{t:"全部召回，一個一個換",sub:"花 "+fmtMoney(c)+"，名聲 +2，之後安全 +15",fn:function(){bizPay("toy",c,"召回");L.bad=0;t.sf=clamp(t.sf+15,0,98);t.st=Math.round(t.st*.5);G.rep=clamp(G.rep+2,0,100);G.stats.tyRec=(G.stats.tyRec||0)+1;return "寄回來的箱子裡，有很多張卡片：「請幫我修好它，它叫小飛。」";}},
    {t:"只換有問題的那一批",sub:"花 "+fmtMoney(d)+"，之後安全 +6",fn:function(){bizPay("toy",d,"換貨");L.bad*=.4;t.sf=clamp(t.sf+6,0,98);if(chance(.3)){G.rep=clamp(G.rep-1.5,0,100);return "另外一批也有問題。早知道就全部收回來。名聲 −1.5";}return "換好了。品檢的同事那天沒有下班";}},
    {t:"在盒子上加一行字：請勿放入口中",sub:"幾乎不花錢，可能上新聞",fn:function(){if(chance(.55)){G.rep=clamp(G.rep-5,0,100);G.brand=clamp(G.brand-2,0,100);t.hy=clamp(t.hy-.5,.3,3);return "晚間新聞第二條。主播把玩具放在桌上，零件自己掉了下來。名聲 −5";}L.bad*=.8;return "沒有人看到那一行字。小朋友還不認識字";}}];}};
/* 聖誕節前 */
ASK.tyxmas={safe:1,rush:0,title:"聖誕老人打電話來了",text:"其實是百貨公司的採購。他說，十二月的貨架幫你們留了一整面牆。問題是，你們有沒有那麼多玩具可以放。",ch:function(a,L){
  var n=Math.round(sum([0,1,2],function(i){return tyCap(L,i);})/3*1.4),x=L.t.slice().sort(function(p,q){return tyDem(L,q)*tyPrice(L,q)-tyDem(L,p)*tyPrice(L,p);})[0];if(!x)return N4_NO;var c=Math.round(n*tyMat(L,x)*1.9);
  return [{t:"請別的工廠幫忙做",sub:"花 "+fmtMoney(c)+"，多 "+fmtNum(n)+" 個「"+tyName(x)+"」，安全 −4",fn:function(){bizPay("toy",c,"外包生產");x.st+=n;x.sf=clamp(x.sf-4,5,100);return "他們做得很快。快到有一點擔心";}},
    {t:"我們自己加班",sub:"多 "+fmtNum(Math.round(n*.55))+" 個，玩具師會很累",fn:function(){bizPay("toy",Math.round(n*.55*tyMat(L,x)*1.15),"加班材料");x.st+=Math.round(n*.55);staffOf("toym").forEach(function(s){s.fat=clamp(s.fat+20,0,100);s.mor=clamp(s.mor-3,0,100);});return "最後一箱封好的時候，有人在箱子上畫了一個笑臉";}},
    {t:"有多少賣多少",sub:"熱度 +，大家都買不到",fn:function(){L.t.forEach(function(t){t.hy=clamp(t.hy+.22,.3,3);});return "有人半夜就來排隊。隊伍最前面，是一位穿西裝的爸爸";}}];}};
/* 盲盒抽不到 */
ASK.tybox={safe:1,rush:2,title:"有人買了一百四十四盒",text:"他拍了一支影片，一盒一盒打開，開了四個小時，沒有抽到隱藏版。最後他把鏡頭轉過來，沒有說話。",ch:function(a,L){
  return [{t:"寄一個隱藏版給他",sub:"知名度 +3，好感 +1",fn:function(){G.brand=clamp(G.brand+3,0,100);G.bdim.like=clamp((G.bdim.like||50)+1,0,100);return "他打開，看了很久，然後送給旁邊的妹妹";}},{t:"改成大家都比較好抽",sub:"隱藏版改成十二分之一，名聲 +1.5",fn:function(){L.box=0;G.rep=clamp(G.rep+1.5,0,100);return "那個週末，有很多人在便利商店門口尖叫";}},{t:"公布機率，其他不變",sub:"名聲 +0.3，還是會有人罵",fn:function(){G.rep=clamp(G.rep+.3,0,100);G.bdim.like=clamp((G.bdim.like||50)-1.5,0,100);return "數學老師們把它拿去出考題了";}}];}};

/* ---------- 設計新玩具：選三樣東西，請小朋友試玩，改到滿意 ---------- */
function tyDesign(k){var L=bizL("toy"),K=TYK[k];if(!K||K.lv>L.lv)return "事業 "+(K?K.lv:1)+" 級才能做";if(L.t.length>=TYTOY[L.lv])return "最多同時賣 "+TYTOY[L.lv]+" 款，先停掉一款";L.d={k:k,t:pick(TYT_K),f:pick(TYF_K),z:Math.round(gauss()*6),sf:Math.round(clamp(66+(roleSkill("toym")-45)*.4+rand(-10,10),30,95)),rd:0,say:"",wh:"",ok:0};return "";}
function tySet(q,v){var L=bizL("toy"),d=L.d;if(!d)return "";if(q==="t"&&TYT[v])d.t=v;if(q==="f"&&TYF[v])d.f=v;d.say="";d.wh="";d.ok=0;return "";}
function tyTestCost(L){return Math.round(n4Cost(180*TYVAL[L.lv]*opsMul(.7))/10)*10;}
/* 試玩：小朋友只會說最不對的那一件事 */
function tyTest(){
  var L=bizL("toy"),d=L.d,c=tyTestCost(L);if(!d)return "先畫一款玩具";if(G.money<c)return "資金不足";bizPay("toy",c,"試玩會");d.rd++;d.ok=1;G.stats.tyTest=(G.stats.tyTest||0)+1;
  var a=TYFIT.t[d.k][d.t]||0,b=TYFIT.f[d.k][d.f]||0;d.wh=d.sf<55?"s":a<4&&a<=b?"t":b<4?"f":a>=9&&b>=9?"ok":"so";if(d.wh==="s")d.sf=Math.min(96,d.sf+14);d.say=pick(TYKID[d.wh]).replace("{t}",TYT[d.t]).replace("{f}",TYF[d.f]);return "";
}
function tyToolCost(L,k){return Math.round(n4Cost(TYK[k].p*210*TYVAL[L.lv]*opsMul(.7)+600)/100)*100;}
function tyGo(){
  var L=bizL("toy"),d=L.d;if(!d)return "";if(L.t.length>=TYTOY[L.lv])return "最多同時賣 "+TYTOY[L.lv]+" 款，先停掉一款";var c=tyToolCost(L,d.k);if(G.money<c)return "資金不足";
  bizPay("toy",c,"開模具");var x=tyMake(L,d,tyFun(d));L.t.push(x);L.d=null;bizXp("toy",2+x.fun/30);G.stats.tyNew=(G.stats.tyNew||0)+1;if(x.fun>=85)G.stats.tyTop=1;L.say="「"+tyName(x)+"」開始生產了。"+(x.fun>=80?"試做的第一個不見了，後來在會計的桌上找到。":x.fun>=60?"大家都覺得不錯。":"有人說，它很……特別。");return "";
}
function tyCancel(){bizL("toy").d=null;return "";}

/* ---------- 產線與其他設定 ---------- */
function tyLnCost(L,i){return Math.round(n4Cost(TYST[i].c*Math.pow(1.07,L.mac[i]-1)*opsMul(.7))/100)*100;}
function tyLn(i){var L=bizL("toy"),c;if(!TYST[i])return "";c=tyLnCost(L,i);if(L.mac[i]>=TYLN[L.lv])return "這一站最多 "+TYLN[L.lv]+" 台，事業升級才能再加";if(G.money<c)return "資金不足";bizPay("toy",c,"買機器");L.mac[i]++;bizXp("toy",1.5);return "";}
function tyPr(id,v){var t=tyOf(bizL("toy"),id);if(t)t.pr=clamp(+v,0,3);return "";}
function tyQc(v){if(TYQC[v])bizL("toy").qc=+v;return "";}
function tyBox(v){if(TYBOX[v])bizL("toy").box=+v;return "";}
function tyHos(){var L=bizL("toy");L.hos=L.hos?0:1;return "";}
function tyStop(id){var L=bizL("toy"),t=tyOf(L,id);if(!t)return "";if(L.t.length<2)return "至少要留一款玩具";if(t.st>0)bizInc("toy",t.st*TYK[t.k].c*.6*TYVAL[L.lv]*opsMul(.7),true,"出清庫存");L.t=L.t.filter(function(x){return x!==t;});return "";}
/* 負責人每週會做的事 */
function tyAutoRun(L){
  L.t.forEach(function(t){var w=t.st/Math.max(1,tyDem(L,t));t.pr=w>(G.month>=8&&G.month<=11?9:4)?0:w>2.5?1:3;});
  var old=L.t.filter(function(t){return !t.cls&&t.w>45;})[0];if(old&&L.t.length>1&&L.t.length>=TYTOY[L.lv])tyStop(old.id);
  if(!L.d&&L.t.length<TYTOY[L.lv]&&chance(.16)){var k=pick(TYK_K.filter(function(q){return TYK[q].lv<=L.lv;}));tyDesign(k);if(L.d){L.d.t=Object.keys(TYFIT.t[k]).sort(function(a,b){return TYFIT.t[k][b]-TYFIT.t[k][a];})[irand(0,1)];L.d.f=Object.keys(TYFIT.f[k]).sort(function(a,b){return TYFIT.f[k][b]-TYFIT.f[k][a];})[irand(0,1)];if(G.money>tyToolCost(L,k)*4)tyGo();else L.d=null;}}
}

/* ---------- 四種新公司的成就 ---------- */
[["n8_home","找到了","幫 50 組客人找到家",function(){return (G.stats.hsOk||0)>=50;}],["n8_true","先說壞消息","5 次老實告訴客人房子的缺點",function(){return (G.stats.hsTrue||0)>=5;}],["n8_pre","一戶都不剩","代銷新房子成功 3 次",function(){return (G.stats.hsPre||0)>=3;}],
  ["n8_one","第一名","一首歌拿到排行榜第一名",function(){return (G.stats.msOne||0)>=1;}],["n8_wake","睡了三年的歌","一首老歌忽然紅了",function(){return (G.stats.msWake||0)>=1;}],["n8_live","再唱一首","一場演唱會三段都選對",function(){return (G.stats.msPerf||0)>=1;}],
  ["n8_go","上車了","帶 10,000 位客人出去玩",function(){return (G.stats.tvPax||0)>=1e4;}],["n8_find","一個都不能少","3 次把走丟的客人找回來",function(){return (G.stats.tvFind||0)>=3;}],["n8_full","滿座起飛","一架包機的位子全部賣完",function(){return (G.stats.tvFull||0)>=1;}],
  ["n8_kid","可以帶回家嗎","做出一款好玩 85 分以上的玩具",function(){return !!G.stats.tyTop;}],["n8_cls","每個人都有過","一款玩具成為經典款",function(){return (G.stats.tyCls||0)>=1;}],["n8_fix","玩具醫院","修好 300 個玩具",function(){return (G.stats.tyFix||0)>=300;}]
].forEach(function(a){ACH_BIZ.push(a);ACH.push([a[0],a[1],a[2],0]);});
