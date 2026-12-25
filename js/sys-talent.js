"use strict";
/* ================= 網紅經紀 =================
   藝人不是員工，不佔座位。每週五收工時照三格行程結算一次粉絲、黏著、心力、收入。
   a：g 人設、fans 粉絲、st 黏著、ta 內容力、ml 口條、en 心力、tr 信任、rk 風險、cut 公司抽成、until 合約到哪天、slots 三格行程、man 玩家自己排、ad 這週找上門的業配 */
var TADS=["餐飲","旅遊","遊戲","3C","教育","金融","生活","保養","服飾","健康"];
function artCap(L){return Math.min(L.spec==="family"?12:99,TCAP[L.lv]);}
function artOf(id){var L=bizL("talent");return L&&L.art.filter(function(a){return a.id===+id;})[0]||null;}
function newArtist(fans,o){
  var g=o&&o.v?"music":pick(Object.keys(TPER)),a={id:G.nextId++,name:makeArtName(o&&o.v),g:g,fans:Math.round(fans),st:clamp(Math.round(38*TPER[g].s+gauss()*7),15,80),ta:clamp(Math.round((o&&o.ta||40)+gauss()*9),18,85),ml:clamp(Math.round(42+gauss()*14),10,90),
    en:90,tr:o&&o.tr||50,rk:TPER[g].r,cut:.4,until:0,dream:irand(0,TDREAM.length-1),dd:0,slots:["film","film","ad"],man:0,ad:pick(TADS),h:[0,0,0,0],team:0,br:0,off:0,f0:0,since:G.day,lf:0,li:0,v:o&&o.v?1:0,ch:o&&o.ch||""};
  a.f0=Math.max(1000,a.fans);return a;
}
var ART_A=["阿","小","大","老"],ART_B=["米","布","果","虎","星","樂","桃","熊","糖","葉","風","豆","海","月"],ART_V=["星野Echo","夜貓零號","像素公主","電波小隊長","雲端狐狸"];
function makeArtName(v){var L=bizL("talent"),used=L&&L.art?L.art.map(function(a){return a.name;}):[],n;for(var i=0;i<12;i++){n=v?pick(ART_V):pick(ART_A)+pick(ART_B);if(used.indexOf(n)<0)return n;}return n+irand(2,99);}
function fanStr(a){return fmtNum(a.fans);}
/* 每個等級帶得動的粉絲規模：越接近上限長得越慢 */
var TFAN=[0,1.5e6,4e6,1.2e7,3e7,8e7];
function effFans(f){return f<1e5?f:1e5*Math.pow(f/1e5,.72);}            // 越大的帳號，單價成長越慢
function adMatch(a,c){return TPER[a.g].ad.indexOf(c)>=0?1.3:a.g==="fun"?1:.75;}
BZ.talent={
  init:function(L,start){L.art=[];L.cand=[];L.wind="short";L.next=pick(Object.keys(TWIND));L.scoutD=-9;L.lost=0;L.bye=0;L.cost=0;if(start){var a=newArtist(3000,{ta:46,tr:60});a.until=G.day+672;a.cut=.4;L.art.push(a);}},
  fix:function(L){L.art=L.art.filter(function(a){return a&&TPER[a.g]&&Array.isArray(a.slots)&&isFinite(a.fans);});L.cand=L.cand.filter(function(a){return a&&TPER[a.g];});L.art.forEach(function(a){if(!Array.isArray(a.h))a.h=[0,0,0,0];a.team=a.team?1:0;a.br=a.br>0&&isFinite(a.br)?a.br:0;a.slots=[0,1,2].map(function(i){return TSLOT[a.slots[i]]?a.slots[i]:"film";});});if(!TWIND[L.wind])L.wind="short";if(!TWIND[L.next])L.next="live";},
  goal:function(L){return L.art.some(function(a){return a.fans>=1e4;});},
  duty:function(L){return L.art.length?{tal:sum(L.art,function(a){return a.off?1:6.5+Math.max(0,Math.log(a.fans/1e4)/Math.LN10)*3;})}:{};},
  week:function(L){
    L.cost=0;var tot=0,cols=L.art.filter(function(a){return !a.off&&artSlots(L,a).indexOf("col")>=0;});
    L.art.slice().forEach(function(a){tot+=artWeek(L,a,cols);});
    if(tot>0)bizInc("talent",tot);if(L.cost>0)bizPay("talent",L.cost,"拍片與剪輯");L.cost=0;
    L.art.slice().forEach(function(a){artTalk(L,a);});
    G.brand=clamp(G.brand+Math.min(.5,sum(L.art,function(a){return Math.max(0,Math.log(a.fans/1e4)/Math.LN10)*.05;})),0,100);
  },
  why:function(L){var a=L.art.slice().sort(function(x,y){return x.en-y.en;})[0];return a&&a.en<30&&!a.v?a.name+" 的心力只剩 "+Math.round(a.en)+"，先讓他休息。":"";},
  month:function(L){
    L.art.forEach(function(a){if(a.br)bizInc("talent",effFans(a.fans)*.03*a.br*a.st/50,false,"聯名商品");if(a.team)bizPay("talent",teamPay(a)*realF(),"專屬剪輯");});
    var v=L.art.filter(function(a){return a.v;}).length;if(v)bizPay("talent",v*2500*bizScale(),"虛擬藝人維護");
  },
  quarter:function(L){L.wind=L.next;L.next=pick(Object.keys(TWIND).filter(function(k){return k!==L.wind;}));newsPush("平台風向："+TWIND[L.wind].name+"，"+TWIND[L.wind].d+"。聽說下一季是"+TWIND[L.next].name);},
  fx:function(L,q){L.art.forEach(function(a){if(q.en)a.en=clamp(a.en+q.en,0,100);if(q.tr)a.tr=clamp(a.tr+q.tr,0,100);if(q.st)a.st=clamp(a.st+q.st,0,100);if(q.ta)a.ta=clamp(a.ta+q.ta,1,99);if(q.fan)a.fans=Math.max(0,Math.round(a.fans*(1+q.fan)));});},
  evOk:function(L){return L.art.length>0;}
};
/* 這週實際的行程：沒有自己排的，經紀人會照心力和業配合不合適來排 */
function artSlots(L,a){
  if(a.man)return a.slots;var s=[],rush=leadOf("talent")&&L.sty==="rush",safe=leadOf("talent")&&L.sty==="safe",low=rush?22:safe?50:36;
  if(a.en<low&&!a.v)s.push("rest");if(a.en<low-14&&!a.v)s.push("rest");
  if(s.length<3&&a.fans>=2000&&(rush||adMatch(a,a.ad)>=1&&a.st>28||a.st>48)&&a.h[0]+a.h[1]+a.h[2]<4)s.push("ad");
  while(s.length<3)s.push(L.wind==="live"&&s.indexOf("live")<0?"live":s.indexOf("film")>=0&&a.ta<55&&s.indexOf("study")<0&&G.day%28<7?"study":s.filter(function(x){return x==="film";}).length>=1&&a.st<45?"live":"film");
  return s.slice(0,3);
}
function artWeek(L,a,cols){
  var P=TPER[a.g],cv=covOf("tal"),ag=roleSkill("agt"),W=L.wind,inc=0,gr=0,f0=a.fans,ef=effFans(a.fans),sat=clamp(1.2-.33*Math.log(Math.max(a.fans,3e3)/1e4)/Math.LN10,.12,1.3)*clamp(1-a.fans/TFAN[L.lv],0,1),ads=0,bad=0;
  if(a.off){a.off--;a.en=clamp(a.en+9,0,100);a.tr=clamp(a.tr+1.5,0,100);a.fans=Math.round(a.fans*.994);a.lf=a.fans-f0;a.li=0;if(!a.off)HOOK.log(a.name+" 休息回來了，看起來很有精神","good");return 0;}
  var tired=a.en<25?.55:1,help=(.45+.55*cv)*(.85+ag/300)*tired,ta=W==="long"?.4+(a.ta/50)*(a.ta/50)*.6:a.ta/50;
  artSlots(L,a).forEach(function(s){
    a.en-=a.v?0:-TSLOT[s].e*(s==="rest"?1:.9);
    if(s==="film"){var x=a.fans*.023*ta*P.g*(W==="short"?1.4:1)*sat*help*(1+Math.min(.3,roomLvSum("media")*.1));if(a.fans<5000)x=Math.max(x,200*ta*P.g*help);gr+=x;inc+=ef*.006*sat;if(chance(.2*(1+Math.min(.6,roomLvSum("content")*.2))*(1-a.ta/115)*2))a.ta=Math.min(95,a.ta+1);}
    else if(s==="live"){gr+=a.fans*.01*(W==="live"?2:1)*sat*help;a.st+=2;inc+=ef*a.st/100*.02*(W==="live"?1.5:1)*(1+Math.min(.3,roomLvSum("livestudio")*.15));}
    else if(s==="ad"){var m=adMatch(a,a.ad);ads++;inc+=ef*a.st/100*.04*m*(a.fans<8000?3:1);if(m<1){a.st-=5;bad=1;}else a.st-=1.8;}
    else if(s==="col"){var o=cols.filter(function(b){return b!==a;}).sort(function(x,y){return y.fans-x.fans;})[0];if(o){gr+=Math.min(a.fans*.12+300,o.fans*.015*(W==="social"?1.5:1));a.st+=1;}else gr+=a.fans*.012*help;}
    else if(s==="study"){var g=irand(2,4)*(roomLvSum("rehearse")?1.5:1);if(a.ta<=a.ml+12)a.ta=Math.min(95,Math.round(a.ta+Math.max(1,g*(1.15-a.ta/100))));else a.ml=Math.min(95,Math.round(a.ml+g));bizPay("talent",250*bizScale());}
    else if(s==="rest"){a.tr+=1;if(a.en<20)G.stats.restOk=1;}
    else if(s==="meet"&&L.lv>=3){a.st+=8;inc+=ef*a.st/100*.05;}
  });
  a.h.unshift(ads);a.h.length=4;if(sum(a.h)>4)a.st-=3;
  a.en=clamp(a.en+17,0,100);a.st=clamp(a.st+(50-a.st)*.02,5,98);a.fans=Math.max(0,Math.round(a.fans*.995+gr));
  a.tr=clamp(a.tr+(.55-(a.cut-.3)*2)*(L.spec==="family"?1.5:1)-(a.en<20?3:0),0,100);G.stats.fanTop=Math.max(G.stats.fanTop||0,a.fans);
  if(ads&&L.lv>=3&&a.fans>=1e5&&realRamp()>=1&&chance(TKPI.p*ads)){        // 大業配講好觀看數
    var ok=chance(clamp(.45+(a.ta-50)*.008+(a.st-45)*.006+(bad?-.2:0),.1,.92));if(ok)inc*=1+TKPI.up;else if(a.en>45&&!a.v){a.en-=10;HOOK.log(a.name+" 的業配沒達標，補拍了一支","");}else{inc*=1-TKPI.cut;HOOK.log(a.name+" 的業配沒達標，退了兩成","bad");}
  }
  if(a.fans>=TTEAM&&!a.team&&!a.v&&realRamp()>=1)a.en-=4;
  var mine=inc*a.cut*(L.spec==="star"&&a.fans>=5e5?1.25:1);a.lf=a.fans-f0;a.ad=pick(TADS);
  var shots=artSlots(L,a).filter(function(s){return s==="film"||s==="live"||s==="col";}).length,cost=shots*Math.max(a.fans>=5000?TPROD.min:TPROD.small,mine*TPROD.p)*(roomLvSum("media")+roomLvSum("livestudio")>0?.5:1)*(a.team?.6:1)*realF();L.cost+=cost;a.li=Math.round(mine-cost);
  [1e4,1e5,1e6].forEach(function(n){if(f0<n&&a.fans>=n){HOOK.log(a.name+" 突破 "+fmtNum(n)+" 粉絲！","good");if(n>=1e5)chron("旗下的"+a.name+"突破 "+fmtNum(n)+" 粉絲","people");}});
  // 炎上
  var pr=(.002+a.rk*.0035)*(a.en<25?3:1)*(bad?2:1)*(leadOf("talent")?L.sty==="rush"?1.8:L.sty==="safe"?.5:1:1)*(1-ag/220);
  if(a.fans>5000&&chance(pr))bizAsk("talent","tscan",{id:a.id,k:wpick(["wrong","mis","small","rumor"],function(k){return k==="wrong"?.6+a.rk*.4:1;})},3);
  return mine;
}
/* 每週最多一件：合約、夢想、累了、爆紅、挖角 */
function artTalk(L,a){
  if(a.off||L.art.indexOf(a)<0||G.biz.todo.some(function(t){return t.line==="talent"&&(t.ref===a.id||t.ref&&t.ref.id===a.id);}))return;
  if(a.until<=G.day)return void bizAsk("talent","tren",a.id,6);
  if(a.v)return;
  if(a.fans>=TTEAM&&!a.team&&!a.tq&&realRamp()>=1){a.tq=1;return void bizAsk("talent","tteam",a.id,6);}
  if(a.fans>=TBRAND&&a.tr>=70&&!a.br&&G.day>=(a.bq||0)&&realRamp()>=1){a.bq=G.day+336;return void bizAsk("talent","tbrand",a.id,6);}
  if(a.en<8)return void bizAsk("talent","ttired",a.id,4);
  if(a.cut>=.4&&a.fans>=a.f0*10&&a.fans>3e4){a.f0=a.fans;return void bizAsk("talent","tcut",a.id,5);}
  if(!a.dd&&a.tr>=75&&a.fans>=1e5&&chance(.12))return void bizAsk("talent","tdream",a.id,5);
  if(chance(.01))return void bizAsk("talent","tviral",a.id,3);
  if(a.fans>2e5&&a.tr<70&&chance(.012))bizAsk("talent","tpoach",a.id,4);
}
/* 專屬剪輯的月薪 */
function teamPay(a){return Math.round(Math.max(600,effFans(a.fans)*.0045)/10)*10;}
function artTeam(id){var a=artOf(id);if(a)a.team=a.team?0:1;return "";}
ASK.tteam={title:function(a){var x=artOf(a.ref);return (x?x.name:"")+" 需要自己的剪輯";},text:function(a){return "粉絲破 10 萬以後，他每天剪片剪到半夜三點。昨天他把自己剪掉了，過了十分鐘才發現。";},ch:function(a){var x=artOf(a.ref);if(!x)return [{t:"好",fn:function(){return "";}}];return [{t:"幫他請一位",sub:"每月 "+fmtMoney(teamPay(x))+"，拍片花費 −40%，信任 +5",fn:function(){x.team=1;x.tr=clamp(x.tr+5,0,100);return "他當天晚上十點就睡著了";}},{t:"先自己剪",sub:"心力會掉得比較快",fn:function(){return "他說沒關係，他有咖啡";}}];}};
ASK.tbrand={title:function(a){var x=artOf(a.ref);return "幫 "+(x?x.name:"他")+" 出聯名商品？";},text:function(){return "他拿出一本畫滿設計圖的筆記本。第一頁是杯子，第二頁還是杯子。";},ch:function(a){var x=artOf(a.ref),c=bizUnit()*6*(bizL("shop")?.6:1);if(!x)return [{t:"好",fn:function(){return "";}}];return [{t:"做！",sub:"花 "+fmtMoney(c)+(bizL("shop")?"（有電商線，便宜四成）":"")+"，之後每月都有收入",fn:function(){bizPay("talent",c,"聯名商品開發");x.br=rand(.7,1.4);x.tr=clamp(x.tr+6,0,100);return "杯子上印著他說過最好笑的一句話";}},{t:"等一年再說",sub:"",fn:function(){return "他把筆記本收好";}}];}};
function artLeave(a,nice){var L=bizL("talent");L.art=L.art.filter(function(x){return x!==a;});if(nice){L.bye++;G.rep=clamp(G.rep+1.5,0,100);HOOK.log(a.name+" 畢業了，臨走前跟每個人擁抱","good");chron(a.name+"從公司畢業，大家好聚好散","people");}else{L.lost++;G.rep=clamp(G.rep-.8,0,100);HOOK.log(a.name+" 離開了公司","bad");}}
ASK.tscan={title:function(a){var x=artOf(a.ref.id);return "炎上："+(x?x.name:"藝人")+"上了熱搜";},
  text:function(a){var ag=G.staff.some(function(s){return s.role==="agt"&&s.sk&&(s.sk.crisis>=45||s.skill>=60);});return "留言區一片混亂。目前知道的是："+TSCAN[a.ref.k].hint+"。"+(ag?"經紀人判斷：「這次是"+TSCAN[a.ref.k].name+"。」":"經紀人說：「我還看不出來是哪一種。」");},
  auto:function(a,L){var ag=roleSkill("agt"),b=[1,0,2,3,4].indexOf(TSCAN[a.ref.k].best);return ag>=50||L.sty==="safe"?b:0;},
  ch:function(a){return [1,0,2,3,4].map(function(i){return {t:TSCAN_ACT[i],sub:["承認並改進","把前因後果講清楚","等它過去","自嘲一下","先休息兩週"][i],fn:function(){return scanDo(a.ref,i);}};});}};
function scanDo(r,i){
  var a=artOf(r.id);if(!a)return "";var s=TSCAN_M[r.k][i];if(i===3&&s===0&&a.ml>=60)s=1;if(i===1&&r.k==="rumor"&&cov("law")>.3)s=3;
  var F={"3":[7,.05,"造謠的人出面道歉了"],"2":[4,.02,"處理得很漂亮，粉絲更挺他了"],"1":[-1,-.01,"事情慢慢平息"],"0":[-4,-.04,"討論了一週才散"],"-1":[-10,-.12,"越描越黑"],"-2":[-18,-.25,"變成大災難，連新聞都報了"]}[s];
  a.st=clamp(a.st+F[0],5,98);a.fans=Math.round(a.fans*(1+F[1]));if(s<0)G.rep=clamp(G.rep+s*1.2,0,100);if(i===4)a.off=2;return F[2];
}
ASK.tren={safe:1,title:function(a){var x=artOf(a.ref);return (x?x.name:"")+" 的合約到期了";},text:function(a){var x=artOf(a.ref);return x?"他現在有 "+fanStr(x)+" 粉絲，信任 "+Math.round(x.tr)+"，公司抽 "+Math.round(x.cut*100)+"%。":"";},
  ch:function(a){var x=artOf(a.ref);function go(d){var c=Math.max(.2,x.cut-d),p=clamp(x.tr/100+.15+d*2.5-(x.fans>2e5?.12:0),.05,.98);return {t:d?"降抽成到 "+Math.round(c*100)+"% 續約":"照原條件續約兩年",sub:"成功率 "+pct(p),fn:function(){if(!artOf(a.ref))return "";if(chance(p)){x.cut=c;x.until=G.day+672;x.tr=clamp(x.tr+(d?8:3),0,100);x.f0=x.fans;return "續約成功！";}artLeave(x,x.tr>=60);return x.name+" 決定離開";}};}
    if(!x)return [{t:"好",fn:function(){return "";}}];return [go(0),go(.1),{t:"好好道別",sub:"名聲 +",fn:function(){artLeave(x,true);return "辦了一場溫暖的歡送會";}}];}};
ASK.tcut={safe:1,title:function(a){var x=artOf(a.ref);return (x?x.name:"")+" 想談一談抽成";},text:function(){return "「我剛來的時候沒有人認識我，現在不一樣了。可以少抽一點嗎？」";},ch:function(a){var x=artOf(a.ref);if(!x)return [{t:"好",fn:function(){return "";}}];
  return [{t:"降 5%，再加一位剪輯",sub:"信任 +6",fn:function(){x.cut=Math.max(.2,x.cut-.05);bizPay("talent",bizUnit());x.tr=clamp(x.tr+6,0,100);return "他笑著說謝謝";}},{t:"降 10%",sub:"信任 +12",fn:function(){x.cut=Math.max(.2,x.cut-.1);x.tr=clamp(x.tr+12,0,100);return "他說要跟公司走很久";}},{t:"先不調整",sub:"信任 −14",fn:function(){x.tr=clamp(x.tr-14,0,100);return "他點點頭，沒有再說什麼";}}];}};
ASK.ttired={title:function(a){var x=artOf(a.ref);return (x?x.name:"")+" 說他累了";},text:function(){return "「我打開鏡頭，卻不知道要說什麼。」他看起來好幾天沒睡好。";},ch:function(a){var x=artOf(a.ref);if(!x)return [{t:"好",fn:function(){return "";}}];
  return [{t:"讓他休息一個月",sub:"粉絲會少一點，信任 +15",fn:function(){x.off=4;x.tr=clamp(x.tr+15,0,100);G.stats.restOk=1;return "他說會記得一輩子";}},{t:"休三個月，薪水照給",sub:fmtMoney(bizUnit()*2)+"，信任 +30",fn:function(){bizPay("talent",bizUnit()*2);x.off=12;x.tr=clamp(x.tr+30,0,100);G.stats.restOk=1;return "他抱著公司的貓哭了";}},{t:"請他再撐一下",sub:"信任 −20",fn:function(){x.tr=clamp(x.tr-20,0,100);x.en=22;return "他擠出一個笑容";}}];}};
ASK.tdream={title:function(a){var x=artOf(a.ref);return (x?x.name:"")+" 的夢想";},text:function(a){var x=artOf(a.ref);return x?"聊天的時候他說，他一直想"+TDREAM[x.dream]+"。":"";},ch:function(a){var x=artOf(a.ref),c=bizUnit()*5;if(!x)return [{t:"好",fn:function(){return "";}}];
  return [{t:"我們一起完成",sub:"花 "+fmtMoney(c)+"，信任 +20、黏著 +8",fn:function(){bizPay("talent",c);x.dd=1;x.tr=clamp(x.tr+20,0,100);x.st=clamp(x.st+8,0,98);x.fans=Math.round(x.fans*1.08);chron(x.name+"在公司的幫忙下，"+TDREAM[x.dream],"people");return "那天他哭了三次";}},{t:"等公司更大再說",sub:"",fn:function(){x.dd=0;x.tr=clamp(x.tr-2,0,100);return "他說沒關係";}}];}};
ASK.tviral={safe:1,rush:0,title:function(a){var x=artOf(a.ref);return (x?x.name:"")+" 的影片爆紅了";},text:function(){return "一早醒來，手機的通知停不下來。連隔壁早餐店的阿姨都在問。";},ch:function(a){var x=artOf(a.ref);if(!x)return [{t:"好",fn:function(){return "";}}];
  return [{t:"趁勢多拍幾支",sub:"心力 −30，粉絲 +45%",fn:function(){x.en=clamp(x.en-30,0,100);x.fans=Math.round(x.fans*1.45+800);return "粉絲衝到 "+fanStr(x);}},{t:"照原本步調",sub:"粉絲 +25%、黏著 +3",fn:function(){x.fans=Math.round(x.fans*1.25+500);x.st=clamp(x.st+3,0,98);return "粉絲來到 "+fanStr(x);}},{t:"休息，讓話題發酵",sub:"心力 +20、粉絲 +15%",fn:function(){x.en=clamp(x.en+20,0,100);x.fans=Math.round(x.fans*1.15);return "大家都在問他去哪了";}}];}};
ASK.tpoach={safe:1,title:function(a){var x=artOf(a.ref);return "別家公司開兩倍價碼挖 "+(x?x.name:"");},text:function(a){var x=artOf(a.ref);return x?"他把訊息拿給你看。信任是 "+Math.round(x.tr)+"。":"";},ch:function(a){var x=artOf(a.ref),c=x?Math.round(effFans(x.fans)*.12/100)*100:0;if(!x)return [{t:"好",fn:function(){return "";}}];var p=clamp(x.tr/100+.2,.1,.95);
  return [{t:"坐下來好好聊",sub:"留下的機率 "+pct(p),fn:function(){if(chance(p)){x.tr=clamp(x.tr+6,0,100);return "他說：「我只是想讓你知道。」";}artLeave(x,false);return x.name+" 跳槽了";}},{t:"加發獎金留人",sub:fmtMoney(c),fn:function(){bizPay("talent",c);x.tr=clamp(x.tr+4,0,100);return "他留下來了";}},{t:"祝他順利",sub:"名聲 +1.5",fn:function(){artLeave(x,true);return "山水有相逢";}}];}};

/* ---------- 找人、簽約、排行程 ---------- */
var TCH={open:{name:"素人海選",c:2000,desc:"粉絲 0～3,000，能力看不準"},campus:{name:"校園社團",c:1500,desc:"內容力低一點，但信任高"},hunt:{name:"挖角",c:0,lv:2,desc:"馬上有粉絲，費用看規模，信任只有 25"},virt:{name:"虛擬藝人",c:80000,lv:4,desc:"不會累，每月要維護費"}};
function scoutBlock(ch){var L=bizL("talent"),T=TCH[ch];if(!L||!T)return "";if(T.lv&&L.lv<T.lv)return "事業 "+T.lv+" 級才能用";if(G.day-L.scoutD<7)return "這週已經找過了";return G.money<T.c*(ch==="virt"?1:bizScale())?"資金不足":"";}
function scout(ch){
  var e=scoutBlock(ch);if(e)return e;var L=bizL("talent"),T=TCH[ch],n=ch==="virt"?1:3,i;L.scoutD=G.day;bizPay("talent",T.c*(ch==="virt"?1:bizScale()));L.cand=[];
  for(i=0;i<n;i++)L.cand.push(ch==="hunt"?newArtist(rand(8e3,4e4)*Math.pow(3,Math.max(0,L.lv-2))*rand(.6,1.6),{ta:55,tr:25,ch:ch}):ch==="virt"?newArtist(2e4,{ta:62,tr:80,v:1,ch:ch}):newArtist(rand(0,3000),{ta:ch==="campus"?36:44,tr:ch==="campus"?65:50,ch:ch}));
  L.cand.forEach(function(a){a.gs=clamp(a.ta+Math.round(gauss()*(9-Math.min(7,roleSkill("agt")/12))),10,95);});return "";
}
function signFee(a){return a.ch==="hunt"?Math.round(effFans(a.fans)*.1/100)*100:0;}
function signArt(id,cut,yr){
  var L=bizL("talent"),a=L.cand.filter(function(x){return x.id===+id;})[0];if(!a)return "";if(L.art.length>=artCap(L))return "最多帶 "+artCap(L)+" 位，事業升級才能再多";
  var f=signFee(a);if(G.money<f)return "資金不足";cut=clamp(cut||.4,.2,.5);if(a.ch==="hunt"&&cut>.4)return "他說抽五成太多了";
  if(f)bizPay("talent",f);a.cut=cut;a.until=G.day+336*clamp(yr||2,1,3);a.tr=clamp(a.tr+(.4-cut)*40,5,90);a.f0=Math.max(1000,a.fans);a.since=G.day;L.cand=L.cand.filter(function(x){return x!==a;});L.art.push(a);HOOK.log("簽下"+TPER[a.g].name+"藝人 "+a.name,"good");return "";
}
function setSlot(id,i,v){var a=artOf(id),L=bizL("talent");if(!a||!TSLOT[v])return "";if(TSLOT[v].lv&&L.lv<TSLOT[v].lv)return "事業 "+TSLOT[v].lv+" 級才能辦見面會";if(!a.man){a.slots=artSlots(L,a).slice();a.man=1;}a.slots[i]=v;return "";}
function autoSlot(id){var a=artOf(id);if(a)a.man=0;return "";}
