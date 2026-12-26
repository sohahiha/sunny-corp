"use strict";
/* ================= 音樂唱片：錄試聽帶、猜哪首會紅、發歌、開演唱會 =================
   L.a 簽約的歌手 {id, n 名字, g 曲風, v 唱功 0～100, f 歌迷, m 心情 0～100}
   L.d 試聽帶 {id, n 歌名, g 曲風, t 快慢, h 真正有多好聽 0～100（看不到）, e 我們覺得有多好聽, k 聽過幾次, a 誰唱的}
   L.o 發過的歌 {n, g, t, a 誰唱, q 好聽, h 現在的熱度, w 第幾週, pk 最高第幾名, al 是不是專輯}
   L.p 錄歌的進度、L.st 錄音室、L.tr 曲風行情、L.old 老歌累積的播放量、L.pro 宣傳、L.ab 正在做的專輯（試聽帶的 id） */
function msAct(L,v){
  var used=L.a.map(function(a){return a.n;}),n=irand(0,MSART.length-1),g=0;while(used.indexOf(n)>=0&&g++<20)n=irand(0,MSART.length-1);
  return {id:L.nid++,n:n,g:pick(MSG_K),v:Math.round(v||rand(38,62)),f:Math.round(rand(400,2200)),m:75};
}
function msArt(L,id){return L.a.filter(function(a){return a.id===+id;})[0]||null;}
function msName(a){return a?MSART[a.n]:"以前的歌手";}
function msDemo(L,a){
  var used=L.d.concat(L.o).map(function(x){return x.n;}),l=[];MSNAME.forEach(function(x,i){if(used.indexOf(i)<0)l.push(i);});
  var g=chance(.68)?a.g:pick(MSG_K),s=roleSkill("muse"),h=clamp(Math.round(34+(a.v-50)*.28+(s-45)*.35+(a.m-70)*.12+Math.min(6,roomLvSum("recstudio")*2)+L.bo+(g===a.g?4:-3)+gauss()*21),3,99);L.bo*=.5;
  var d={id:L.nid++,n:l.length?pick(l):irand(0,MSNAME.length-1),g:g,t:pick(MSTEMPO_K),h:h,e:0,k:0,a:a.id};msGuess(d);return d;
}
/* 聽一次，猜得更準一點 */
function msGuess(d){var w=[24,11,5][Math.min(2,d.k)]*(1.25-roleSkill("muse")/180);d.e=Math.round(clamp(d.h+clamp(gauss(),-1.6,1.6)*w,1,99));d.k++;}
function msErr(d){return [0,20,10,5][Math.min(3,d.k)];}
function msOf(L,id){return L.d.filter(function(d){return d.id===+id;})[0]||null;}
function msPace(L){return L.st*.62*(.25+.85*covOf("tune"));}                 // 一週錄好幾首
function msProCost(i){return Math.round(n4Cost(MSPRO[i].c*620*opsMul(.75))/10)*10;}
/* 熱度換算成排行榜名次；一首歌一週賺多少 */
function msRank(h){return h>=96?1:Math.max(1,Math.round(1+Math.pow(Math.max(0,96-h)/8,2.05)*1.55));}
function msWeek(L,s){return Math.pow(Math.max(0,s.h)/50,2.3)*360*MSVAL[L.lv]*(s.al?2.6:1)*opsMul();}
function msHeat(L,d,a,pro,al){
  var h=d.h*.74+(a?Math.min(18,Math.log(a.f+10)*1.75):4)+MSPRO[pro].h*(L.spec==="hit"?1.3:1)*(.6+d.h/170)+((L.tr[d.g]||1)-1)*42+(a&&a.g===d.g?3:-3)+(al||0);
  return clamp(h*(combo("music","film")?1.12:1)-6,2,100);
}
BZ.music={
  init:function(L,start){
    L.nid=1;L.a=[];L.d=[];L.o=[];L.p=0;L.st=1;L.tr={};MSG_K.forEach(function(g){L.tr[g]=+rand(.85,1.2).toFixed(2);});L.old=0;L.pro=1;L.ab=[];L.bo=0;L.top=0;L.say="";L.cc=0;L.lvD=G.day+20;L.adD=G.day+60;L.cand=null;L.sgD=0;
    L.a.push(msAct(L,start?52:42));if(start)for(var i=0;i<4;i++)L.d.push(msDemo(L,L.a[0]));if(start)L.d[0].h=Math.max(L.d[0].h,72);
  },
  fix:function(L){
    function n(o,k,a,b,d){if(!(o[k]>=a&&o[k]<=b))o[k]=d;}
    L.a=L.a.filter(function(a){return isObjN4(a)&&MSART[a.n]&&MSG[a.g]&&a.id>0;}).slice(0,MSCAP[5]);L.a.forEach(function(a){n(a,"v",0,100,45);n(a,"f",0,1e9,500);n(a,"m",0,100,70);});
    L.d=L.d.filter(function(d){return isObjN4(d)&&MSNAME[d.n]&&MSG[d.g]&&MSTEMPO[d.t]&&d.id>0;}).slice(0,24);L.d.forEach(function(d){n(d,"h",0,100,45);n(d,"e",0,100,45);n(d,"k",0,99,1);});
    L.o=L.o.filter(function(s){return isObjN4(s)&&MSNAME[s.n]&&MSG[s.g]&&MSTEMPO[s.t];}).slice(0,30);L.o.forEach(function(s){n(s,"h",0,120,0);n(s,"q",0,100,45);n(s,"w",0,9999,0);n(s,"pk",1,999,200);s.al=s.al?1:0;});
    MSG_K.forEach(function(g){n(L.tr,g,.5,1.6,1);});if(!MSPRO[L.pro])L.pro=1;L.st=clamp(Math.floor(L.st)||1,1,MSROOM[5]);L.ab=L.ab.filter(function(i,x,l){return msOf(L,i)&&l.indexOf(i)===x;}).slice(0,3);if(L.cand&&!(isObjN4(L.cand)&&MSART[L.cand.n]&&MSG[L.cand.g]&&L.cand.v>=0))L.cand=null;
    L.nid=Math.max.apply(null,[L.nid||1].concat(L.a.concat(L.d).map(function(x){return x.id+1;})));L.bo=clamp(L.bo,-10,20);
  },
  goal:function(L){return L.top>0&&L.top<=40;},
  duty:function(L){return {tune:L.st*8.4+(L.a.length-1)*1.1};},
  week:function(L){
    var o=opsMul(),cv=covOf("tune"),inc=0,tail=0;
    L.o.forEach(function(s){
      var a=msArt(L,s.a);inc+=msWeek(L,s);s.w++;var r=msRank(s.h);s.pk=Math.min(s.pk,r);if(!L.top||s.pk<L.top)L.top=s.pk;if(a)a.f=Math.round(a.f+Math.pow(s.h/50,3)*260*(s.al?1.6:1)*MSVAL[L.lv]);
      L.old+=s.h*.012*(s.al?2:1);s.h=Math.max(0,s.h*(L.spec==="indie"?.9:.86)-1.1-(s.fd||0)*s.h);if(s.pk===1&&!s.one){s.one=1;G.stats.msOne=(G.stats.msOne||0)+1;G.rep=clamp(G.rep+1,0,100);bizXp("music",3+L.lv);HOOK.log("「"+MSNAME[s.n]+"」拿到排行榜第一名！","good");}
    });
    L.o=L.o.filter(function(s){return s.h>3||s.w<8;});tail=L.old*15*MSVAL[L.lv]*o*(L.spec==="indie"?1.6:1);L.old*=.985;
    bizBook("music",[["歌曲收入",inc*rand(.95,1.05)],["老歌的播放費",tail],["歌手分紅",-inc*.26],["錄音室與設備",-n4Cost((L.st*165+90)*o)],["歌手的生活費",-n4Cost(L.a.length*105*o)]]);
    // 睡了很久的歌忽然醒過來
    if(L.old>4&&chance(.012)){var z=irand(0,MSNAME.length-1);L.o.push({n:z,g:pick(MSG_K),t:"slow",a:0,q:80,h:88,w:0,pk:12,al:0,fd:0,one:0});G.stats.msWake=(G.stats.msWake||0)+1;HOOK.log("三年前發的「"+MSNAME[z]+"」忽然紅了。沒有人知道是誰先開始放的","good");}
    L.p+=msPace(L)*rand(.8,1.2);while(L.p>=1){L.p--;if(L.d.length<8+L.st*3&&L.a.length)L.d.push(msDemo(L,pick(L.a)));}
    MSG_K.forEach(function(g){L.tr[g]=+clamp(L.tr[g]+rand(-.05,.05)+(1-L.tr[g])*.06,.7,1.4).toFixed(3);});
    L.a.forEach(function(a){a.m=clamp(a.m+(70-a.m)*.06+(L.o.some(function(s){return s.a===a.id&&s.h>40;})?1.5:-.6),5,100);a.v=clamp(a.v+.05,0,96);a.f*=.998;});
    if(L.lv>=2&&G.day>=L.adD&&!faAsked("msad")&&L.o.length){L.adD=G.day+irand(45,80);var s=L.o.slice().sort(function(x,y){return y.h-x.h;})[0];bizAsk("music","msad",{n:s.n,i:irand(0,MSADS.length-1)},4);}
    var low=L.a.filter(function(a){return a.m<38;})[0];if(low&&G.day>=L.lvD&&!faAsked("mslow")){L.lvD=G.day+50;bizAsk("music","mslow",low.id,4);}
    if(chance(.25))L.say=pick(MSSAY);if(leadOf("music"))msAutoRun(L);
  },
  month:function(L){if(L.a.length<MSCAP[L.lv])L.cand=msAct(L,clamp(rand(36,54)+L.lv*4+G.rep*.1,30,88));},
  why:function(L){
    if(!L.a.length)return "沒有歌手，錄不出新歌。";if(!L.o.some(function(s){return s.h>25;})&&L.d.length)return "排行榜上沒有我們的歌，還有 "+L.d.length+" 首試聽帶在等。";if(L.d.length>=8+L.st*3)return "試聽帶放滿了，先發幾首或丟掉幾首。";return covOf("tune")<.6?"錄音師不夠，新歌做得很慢。":"";
  },
  fx:function(L,q){if(q.hook)L.bo=clamp(L.bo+q.hook,-10,20);if(q.old)L.old+=q.old*8;if(q.m)L.a.forEach(function(a){a.m=clamp(a.m+q.m,0,100);});}
};
/* 發歌。d 是試聽帶，al 是專輯加的熱度（單曲是 0） */
function msOut(L,d,pro,al){
  var a=msArt(L,d.a),h=msHeat(L,d,a,pro,al);L.o.unshift({n:d.n,g:d.g,t:d.t,a:d.a,q:d.h,h:h,w:0,pk:msRank(h),al:al?1:0,fd:MSPRO[pro].fade||0,one:0});L.d=L.d.filter(function(x){return x!==d;});L.ab=L.ab.filter(function(i){return i!==d.id;});
  if(L.o.length>30)L.o.pop();L.top=L.top?Math.min(L.top,msRank(h)):msRank(h);if(a)a.m=clamp(a.m+(h>55?9:h>35?3:-6),0,100);G.stats.msOut=(G.stats.msOut||0)+1;bizXp("music",(al?3:1)+h/40);return msRank(h);
}
function msSay(d,r){return "「"+MSNAME[d.n]+"」發了，第一週第 "+r+" 名。"+(r<=5?"大街上都在放。":r<=20?"電台開始有人點播了。":r<=60?"有人在聽，還不多。":"很安靜，像掉進水裡的一張紙。");}
function msSingle(id){
  var L=bizL("music"),d=msOf(L,id),c=msProCost(L.pro);if(!d)return "這首歌已經發了";if(G.money<c)return "資金不足";if(L.sgD===G.day)return "一天只發一首，讓大家好好聽完";
  bizPay("music",c,"宣傳");L.sgD=G.day;var r=msOut(L,d,L.pro,0);L.say=msSay(d,r);return "";
}
function msHear(id){var L=bizL("music"),d=msOf(L,id),c=msHearCost();if(!d)return "";if(d.k>=3)return "已經聽到會背了";if(G.money<c)return "資金不足";bizPay("music",c,"試聽會");msGuess(d);var i=d.e>=78?3:d.e>=58?2:d.e>=38?1:0;L.say="放了「"+MSNAME[d.n]+"」給全公司聽。"+pick(MSHEAR[i]);return "";}
function msHearCost(){return Math.round(n4Cost(bizUnit()*.05)/10)*10;}
function msDrop(id){var L=bizL("music");L.d=L.d.filter(function(d){return d.id!==+id;});L.ab=L.ab.filter(function(i){return i!==+id;});return "";}

/* ---------- 專輯（2 級）：選三首，依序是開場、主打、最後一首 ---------- */
var MSPOS=["開場","主打歌","最後一首"];
function msAlbum(L,l){          // 順序排得好不好：開場要有精神、主打要好聽、最後要慢慢收
  var a=l.map(function(i){return msOf(L,i);});if(a.length<3||a.some(function(d){return !d;}))return null;
  var s=0,n=[];if(a[0].t==="up"){s+=6;n.push("開場就讓人想站起來");}else if(a[0].t==="slow"){s-=4;n.push("第一首太慢，有人聽到一半睡著了");}
  if(a[2].t==="slow"){s+=6;n.push("最後一首慢慢收尾，很完整");}else if(a[2].t==="up"){s-=3;n.push("結束得太突然");}
  if(a[0].t!==a[1].t&&a[1].t!==a[2].t){s+=3;n.push("三首的速度有變化");}if(a[0].g===a[1].g&&a[1].g===a[2].g){s+=4;n.push("整張是同一種味道");}
  return {s:s,why:n,lead:a[1]};
}
function msAlCost(){return Math.round(n4Cost(2400*opsMul(.8))/100)*100;}
function msAlSet(id){var L=bizL("music"),i=L.ab.indexOf(+id);if(L.lv<2)return "事業 2 級才能做專輯";if(i>=0){L.ab.splice(i,1);return "";}if(!msOf(L,id))return "";if(L.ab.length>=3)return "一張專輯選三首，先拿掉一首";L.ab.push(+id);return "";}
function msAlGo(){
  var L=bizL("music"),A=msAlbum(L,L.ab),c=msAlCost()+msProCost(L.pro);if(L.lv<2)return "事業 2 級才能做專輯";if(!A)return "先選三首：開場、主打歌、最後一首";if(G.money<c)return "資金不足";
  var l=L.ab.map(function(i){return msOf(L,i);}),d=A.lead;bizPay("music",c,"專輯製作與宣傳");d.h=Math.round(clamp(d.h*.62+l[0].h*.19+l[2].h*.19+A.s*.5,3,99));L.ab=[];L.d=L.d.filter(function(x){return x!==l[0]&&x!==l[2];});
  var r=msOut(L,d,L.pro,4+A.s);G.stats.msAl=(G.stats.msAl||0)+1;L.say="專輯「"+MSNAME[d.n]+"」發行了，第一週第 "+r+" 名。"+(A.why.length?A.why.join("，")+"。":"");return "";
}

/* ---------- 演唱會（2 級）：看台下的樣子，決定下一首唱什麼 ---------- */
var MSHALL=[{n:"小小的展演空間",cap:300,lv:2},{n:"學校體育館",cap:2400,lv:3},{n:"大巨蛋",cap:15000,lv:4},{n:"河邊的大草地",cap:40000,lv:5}],MSONG={up:"快歌",slow:"慢歌",hit:"最紅的那首",new:"還沒發的新歌"};
function msTicket(L,a){var H=MSHALL.filter(function(h){return h.lv<=L.lv&&(h.lv===2||a.f*.12>=h.cap*.5);}).pop()||MSHALL[0];return {h:H,x:Math.round(Math.min(H.cap,a.f*.1+60))};}
function msShowVal(L,a){var T=msTicket(L,a);return T.x*13*Math.pow(MSVAL[L.lv],.35)*opsMul(.55)*(combo("music","event")?1.15:1);}
function msShowCost(L,a){return Math.round(n4Cost((700+msTicket(L,a).h.cap*3)*opsMul(.55))/100)*100;}
function msShow(id){
  var L=bizL("music"),a=msArt(L,id);if(!a)return "";if(L.lv<2)return "事業 2 級才能開演唱會";if(L.cc>G.day)return "舞台還在拆，"+(L.cc-G.day)+" 天後才能再辦";if(L.o.filter(function(s){return s.a===a.id;}).length<1)return "他還沒有發過歌";var c=msShowCost(L,a);if(G.money<c)return "資金不足";if(faAsked("mslive"))return "這一場還沒唱完";
  bizPay("music",c,"演唱會場地");L.cc=G.day+42;var l=shuffle(MSLIVE.map(function(x,i){return i;})).slice(0,3);bizAsk("music","mslive",{a:a.id,l:l,i:0,ok:0,v:Math.round(msShowVal(L,a)),h:MSHALL.indexOf(msTicket(L,a).h),x:msTicket(L,a).x},2,true);return "";
}
ASK.mslive={
  auto:function(a){var w=MSLIVE[a.ref.l[a.ref.i]],k=Object.keys(MSONG);return w&&chance(clamp(.4+roleSkill("muse")/160,.4,.9))?k.indexOf(w[1]):irand(0,3);},
  title:function(a,L){return msName(msArt(L,a.ref.a))+"的演唱會・第 "+(a.ref.i+1)+" 段";},text:function(a){return (a.ref.i?"":(MSHALL[a.ref.h]||MSHALL[0]).n+"，來了 "+fmtNum(a.ref.x)+" 個人。\n")+(MSLIVE[a.ref.l[a.ref.i]]||MSLIVE[0])[0]+"\n主唱回頭看你。下一首唱什麼？";},
  ch:function(a,L){return Object.keys(MSONG).map(function(k){return {t:MSONG[k],sub:{up:"把大家拉起來",slow:"讓大家喘一口氣",hit:"每個人都會唱",new:"只有今天聽得到"}[k],fn:function(){return msLiveGo(L,a.ref,k);}};});}
};
function msLiveGo(L,r,k){
  var w=MSLIVE[r.l[r.i]]||MSLIVE[0],hit=w[1]===k,m=hit?w[2]:w[3];r.ok+=hit?1:0;r.i++;if(r.i<3){bizAsk("music","mslive",r,2,true);return m;}
  var a=msArt(L,r.a),v=r.v*[.62,.88,1.14,1.42][r.ok];bizInc("music",v,false,"演唱會門票");G.stats.msShow=(G.stats.msShow||0)+1;if(r.ok===3)G.stats.msPerf=(G.stats.msPerf||0)+1;bizXp("music",2+r.ok*1.5);
  if(a){a.f=Math.round(a.f*(1.02+r.ok*.035));a.m=clamp(a.m+(r.ok-1)*8,0,100);}G.rep=clamp(G.rep+r.ok*.4,0,100);return m+"\n\n"+["大家安安靜靜地回家了。","散場的時候，有人在哼歌。","燈亮了，沒有人想走。","燈亮了二十分鐘，還有人在唱。掃地的阿伯也在唱。"][r.ok]+"門票收入 "+fmtMoney(v)+"。";
}
/* 有人想買歌去做廣告 */
var MSADS=[["馬桶刷","廣告裡，馬桶刷會跟著副歌跳舞。",1],["即溶咖啡","他們想把歌詞的「你」，改成「咖啡」。",.9],["搬家公司","畫面是一個人搬走以後，空空的房間。他們只想用前奏。",.7],["一位市長候選人","他想在每一個路口放這首歌，從早上六點開始。",1.3],["兒童醫院","他們沒有錢。想在病房裡放，小聲地放。",0]];
ASK.msad={safe:2,rush:0,title:function(a){return (MSADS[a.ref.i]||MSADS[0])[0]+"想用這首歌";},text:function(a){return "他們要「"+MSNAME[a.ref.n]+"」。"+(MSADS[a.ref.i]||MSADS[0])[1];},ch:function(a,L){
  var A=MSADS[a.ref.i]||MSADS[0],v=bizUnit()*2.6*A[2];if(!A[2])return [{t:"送他們用，永遠不用錢",sub:"社會形象 +4，士氣 +2",fn:function(){G.bdim.soc=clamp(G.bdim.soc+4,0,100);mor(2);return "護理師說，三樓的小朋友現在要聽兩次才肯睡";}},{t:"請他們跟平常一樣付費",sub:"收 "+fmtMoney(bizUnit()*.5),fn:function(){bizInc("music",bizUnit()*.5,true,"授權費");return "他們說謝謝，回去開會討論要不要買";}}];
  return [{t:"賣給他們",sub:"收 "+fmtMoney(v)+"，歌手的心情 −10",fn:function(){bizInc("music",v,true,"授權費");L.a.forEach(function(x){x.m=clamp(x.m-10,0,100);});return "歌手在電視上看到了，把電視轉到靜音";}},{t:"賣，但是不能改歌",sub:"收 "+fmtMoney(v*.6),fn:function(){bizInc("music",v*.6,true,"授權費");return "他們考慮了三天，說好。廣告還滿好看的";}},{t:"這首歌不賣",sub:"歌手的心情 +12，名聲 +1",fn:function(){L.a.forEach(function(x){x.m=clamp(x.m+12,0,100);});G.rep=clamp(G.rep+1,0,100);return "歌手沒說什麼，隔天早上，桌上多了一杯豆漿";}}];}};
/* 歌手很低落 */
ASK.mslow={safe:0,rush:2,title:function(a,L){return msName(msArt(L,a.ref))+"寫不出歌了";},text:function(a,L){return msArt(L,a.ref)?"他在錄音室坐了一整天，錄到的只有椅子的聲音。\n「我覺得，沒有人在聽。」":"他已經回家了。";},ch:function(a,L){
  var x=msArt(L,a.ref),c=n4Cost(bizUnit()*.5);if(!x)return N4_NO;
  return [{t:"帶他去看，誰在聽他的歌",sub:"花 "+fmtMoney(c)+"，心情 +35",fn:function(){bizPay("music",c,"陪歌手散步");x.m=clamp(x.m+35,0,100);return "一家自助餐，老闆娘一邊洗菜一邊唱，全部唱錯，唱得很大聲。他站在門口聽完";}},{t:"放他兩個月的假",sub:"試聽帶會少一點，心情 +25、唱功 +3",fn:function(){x.m=clamp(x.m+25,0,100);x.v=clamp(x.v+3,0,96);L.p=Math.max(-3,L.p-2);return "他去學開挖土機。回來以後，低音變得很好聽";}},{t:"請他撐一下，專輯快到了",sub:"多一首試聽帶，心情 −8",fn:function(){x.m=clamp(x.m-8,0,100);L.d.push(msDemo(L,x));return "他寫了一首叫「撐一下」的歌。沒有人敢問";}}];}};

/* ---------- 簽歌手、蓋錄音室 ---------- */
function msSignCost(a){return Math.round(n4Cost((900+Math.pow(Math.max(0,a.v-30),1.6)*22+a.f*.25)*opsMul(.65))/100)*100;}
function msSign(){var L=bizL("music"),a=L.cand;if(!a)return "這個月沒有人來試唱";if(L.a.length>=MSCAP[L.lv])return "最多簽 "+MSCAP[L.lv]+" 位，事業升級才能再多";var c=msSignCost(a);if(G.money<c)return "資金不足";bizPay("music",c,"簽約金");a.id=L.nid++;L.a.push(a);L.cand=null;bizXp("music",1.5);return "";}
function msLeave(id){var L=bizL("music");if(L.a.length<2)return "至少要留一位歌手";L.a=L.a.filter(function(a){return a.id!==+id;});L.d=L.d.filter(function(d){return d.a!==+id;});L.ab=L.ab.filter(function(i){return msOf(L,i);});return "";}
function msRmCost(L){return Math.round(n4Cost(21000*Math.pow(1.5,L.st-1)*opsMul(.7))/100)*100;}
function msRoom(){var L=bizL("music"),c=msRmCost(L);if(L.st>=MSROOM[L.lv])return "最多 "+MSROOM[L.lv]+" 間錄音室，事業升級才能再加";if(G.money<c)return "資金不足";bizPay("music",c,"新錄音室");L.st++;bizXp("music",3);return "";}
function msProSet(v){if(MSPRO[v])bizL("music").pro=+v;return "";}
/* 負責人每週會做的事：聽一首、發一首 */
function msAutoRun(L){
  var l=L.d.slice().sort(function(a,b){return b.e-a.e;});if(!l.length)return;if(l[0].k<2)msHear(l[0].id);
  var hot=L.o.filter(function(s){return s.h>45;}).length;if(hot<1+L.a.length*.4&&l[0].e>42&&G.money>msProCost(L.pro)*6)msSingle(l[0].id);while(L.d.length>7+L.st*3)msDrop(l.pop().id);
  if(L.lv>=2&&L.cc<=G.day){var a=L.a.slice().sort(function(x,y){return y.f-x.f;})[0];if(a&&msShowVal(L,a)>msShowCost(L,a)*1.5&&G.money>msShowCost(L,a)*3)msShow(a.id);}
}
