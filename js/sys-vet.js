"use strict";
/* ================= 寵物醫院：誰先看、住院、老朋友 =================
   L.rm 幾間診間、L.bed 幾個住院籠位、L.reg 常客數、L.rv 評價、L.wait 候診的擁擠程度（1 是剛好滿）
   L.inp 住院的動物 {n 名字, k 種類, o 主人, il 生什麼病, hp 身體 0～100, w 住幾週}、L.fr 老朋友 {n,k,o,y 幾歲,v 來過幾次} */
function vtPet(k,o){var k2=k||pick(["dog","dog","cat","cat","rab","bird","turt","hog","ham"]),T=VTK[k2];return {n:pick(VTNAME),k:k2,o:o||pick(VTOWN),y:Math.max(1,Math.round(T.life*rand(.1,.75))),v:1};}
function vtSick(hp){var p=vtPet();return {n:p.n,k:p.k,o:p.o,y:p.y,il:pick(VTILL),hp:Math.round(hp||rand(30,58)),w:0,v:1};}
function vtNight(L){return L.nt&&L.lv>=2;}
/* 一週能看幾隻、會來幾隻 */
function vtCanSee(L){return L.rm*27*(.3+.75*covOf("med"))*(1+(roleSkill("vetd")-45)/220);}
function vtNew(L){return VTPR[L.pr].come*(4+L.rv*.13+G.rep*.05+G.brand*.05)*(1+(L.rm-1)*.55)*(combo("vet","talent")?1.25:1)*(vtNight(L)?1.15:1);}
function vtCome(L){return L.reg*.115*(.6+.4*VTPR[L.pr].come)*({3:1.15,4:1.2,7:1.1,1:.92}[G.month]||1)+vtNew(L);}
function vtEqSum(L,f){return sum(Object.keys(VTEQ),function(k){return L.eq[k]?VTEQ[k][f]:0;});}
function vtFee(L){return 41*VTUP[L.lv]*VTPR[L.pr].m*(1+vtEqSum(L,"f"))*opsMul();}
function vtHeal(L){return 13+(roleSkill("vetd")-45)*.28+(covOf("med")-.8)*24+VTCARE[L.care].h+vtEqSum(L,"h")+Math.min(6,roomLvSum("petroom")*2)+(L.spec==="er"?5:0);}
function vtBedFee(L){return 74*VTUP[L.lv]*VTPR[L.pr].m*(1+vtEqSum(L,"f"))*(L.spec==="er"?1.3:1)*opsMul();}
/* 每週的帳：看診、住院、藥品、值班、店租。pets 是住院的數量 */
function vtCalc(L){var c=vtCome(L),m=vtCanSee(L),x=Math.min(c,m),n=L.inp.length,f=vtFee(L);
  return {come:c,see:x,wait:m?c/m:9,rev:x*f,bed:n*vtBedFee(L),drug:n4Cost((x*41*.24+n*30)*opsMul()),care:n4Cost(n*VTCARE[L.care].c*opsMul()),rent:n4Cost((L.rm*105+L.bed*12+(vtNight(L)?95*L.rm:0))*opsMul())};}
BZ.vet={
  init:function(L,start){L.rm=1;L.bed=2;L.reg=start?46:20;L.rv=62;L.wait=.8;L.inp=[];L.fr=start?[vtPet("dog","退休老師"),vtPet("cat","早餐店老闆")]:[];L.eq={};L.pr=1;L.care=0;L.nt=0;L.ok=0;L.bad=0;L.tri=0;L.triN=0;L.say="";L.oldD=60;L.triD=8;L.out=0;L.turn=0;},
  fix:function(L){
    function pf(p){if(!p||typeof p!=="object"||!VTK[p.k])return false;["n","o"].forEach(function(q){if(typeof p[q]!=="string")p[q]="小虎";});if(!(p.y>=0))p.y=2;if(!(p.v>=0))p.v=1;return true;}
    L.inp=L.inp.filter(pf).slice(0,VTBED[5]);L.inp.forEach(function(p){if(!(p.hp>=0&&p.hp<=100))p.hp=50;if(!(p.w>=0))p.w=0;if(typeof p.il!=="string")p.il=VTILL[3];});L.fr=L.fr.filter(pf).slice(0,12);
    if(!VTPR[L.pr])L.pr=1;if(!VTCARE[L.care])L.care=0;L.rm=clamp(Math.floor(L.rm)||1,1,VTCAP[5]);L.bed=clamp(Math.floor(L.bed)||0,0,VTBED[5]);L.rv=clamp(L.rv,0,99);L.reg=clamp(L.reg,0,1e6);
  },
  goal:function(L){return L.ok>0;},
  duty:function(L){return {med:L.rm*6.2+L.inp.length*.8+(vtNight(L)?L.rm*1.6:0)};},
  week:function(L){
    var c=vtCalc(L);L.wait+=(Math.min(3,c.wait)-L.wait)*.5;
    bizBook("vet",[["看診",c.rev*rand(.95,1.05)],["住院",c.bed],["出院結清",L.out],["藥品與耗材",-c.drug],["夜間照顧",-c.care],["店租與水電",-c.rent]]);L.out=0;G.stats.vtSee=(G.stats.vtSee||0)+Math.round(c.see);
    var goal=clamp(58+(roleSkill("vetd")-45)*.35+VTPR[L.pr].rv+(L.spec==="home"?6:0)+(covOf("med")-.8)*26-Math.max(0,c.wait-1)*34-L.bad*4+vtEqSum(L,"h")*.6,8,97);L.rv=clamp(L.rv+(goal-L.rv)*.14,5,99);L.bad*=.75;
    L.reg=clamp(L.reg+vtNew(L)*Math.min(1,c.see/Math.max(1,c.come))*(L.rv/100)*.62-L.reg*(L.spec==="home"?.009:.017)*(1+Math.max(0,60-L.rv)*.05),5,9e4);
    vtWard(L);
    // 重病的動物：有籠位就住下來
    var n=c.see*.042*(vtNight(L)?1.6:1);for(n=Math.floor(n)+(chance(n%1)?1:0);n>0;n--){if(L.inp.length<L.bed)L.inp.push(vtSick());else{L.turn=(L.turn||0)+1;if(chance(.3))HOOK.log("住院籠位滿了，有一隻動物只好轉去別家","bad");break;}}
    if(vtNight(L)&&chance(.5))staffOf("vetd").forEach(function(s){s.fat=clamp(s.fat+3,0,100);});
    if(G.day>=L.triD&&c.wait>.45&&!faAsked("vttri")){L.triD=G.day+irand(12,20);vtTriage(L);}
    if(chance(.28))L.say=pick(VTSAY[L.rv>=56?"good":"bad"]);
  },
  month:function(L){
    L.fr.forEach(function(p){if(chance(1/12))p.y++;if(chance(.5))p.v++;});
    var p=L.fr.length&&chance(.5)?pick(L.fr):null;if(p)HOOK.log("「"+p.n+"」（"+VTK[p.k].n+"）"+pick(["今天生日，戴了一頂很小的帽子來","來剪指甲，全程閉著眼睛","在體重計上假裝自己很輕","把你們的門墊帶回家了","來打預防針，走的時候自己開門"]),"");
    var o=L.fr.filter(function(q){return q.y>=VTK[q.k].life;})[0];if(o&&G.day>=L.oldD){L.oldD=G.day+150;bizAsk("vet","vtold",{n:o.n,k:o.k},5);}
  },
  why:function(L){
    if(L.wait>1.15)return "候診室太擠了，有些客人等不下去。多一間診間，或多找一位獸醫師。";var w=L.inp.filter(function(p){return p.hp<30;})[0];if(w)return "住院的「"+w.n+"」情況不太好。";
    if(L.inp.length>=L.bed)return "住院籠位滿了，重病的動物只好轉去別家。";return covOf("med")<.65?"獸醫師不夠，看得慢，住院的動物也好得慢。":"";
  },
  busy:function(L){return L.inp.length?"還有動物在住院，等牠們回家":"";},
  fx:function(L,q){if(q.rv)L.rv=clamp(L.rv+q.rv,0,99);if(q.reg)L.reg=Math.max(5,L.reg+q.reg);}
};
/* 住院的動物每週的變化 */
function vtWard(L){
  var h=vtHeal(L);L.inp.slice().forEach(function(p){
    p.w++;p.hp=Math.round(clamp(p.hp+h+gauss()*11-(p.y>=VTK[p.k].life?7:0),0,100));
    if(p.hp>=82){
      L.inp.splice(L.inp.indexOf(p),1);L.ok++;L.out+=vtBedFee(L)*1.7;G.stats.vtHome=(G.stats.vtHome||0)+1;L.reg+=1.5;L.rv=clamp(L.rv+.5,0,99);G.rep=clamp(G.rep+.12,0,100);if(chance(.35))HOOK.log("「"+p.n+"」（"+VTK[p.k].n+"）好了，"+p.o+"來接牠回家","good");
      if(L.fr.length<12&&(L.fr.length<3||chance(.3))&&!L.fr.some(function(f){return f.n===p.n;}))L.fr.push({n:p.n,k:p.k,o:p.o,y:p.y,v:1});
    }else if(p.hp<=0){L.inp.splice(L.inp.indexOf(p),1);L.bad=Math.min(6,L.bad+1);G.stats.vtBye=(G.stats.vtBye||0)+1;mor(-1.2);HOOK.log("「"+p.n+"」沒有撐過來。"+p.o+"抱著牠的毯子坐了很久，你們沒有關燈","bad");}
  });
}
/* 候診室滿了，先看誰：三隻裡面一定剛好有一隻最急 */
function vtTriage(L){
  function ix(f){var l=[];VTCASE.forEach(function(c,i){if(f(c))l.push(i);});return l;}
  var a=pick(ix(function(c){return c[2]===3;})),r=shuffle(ix(function(c){return c[2]<3;})).slice(0,2),l=shuffle([a].concat(r));bizAsk("vet","vttri",{l:l,n:l.map(function(i){return pick(VTNAME);})},2);
}
ASK.vttri={
  auto:function(a){var b=0;a.ref.l.forEach(function(x,i){if(VTCASE[x]&&VTCASE[x][2]===3)b=i;});return chance(clamp(.45+roleSkill("vetd")/170,.4,.95))?b:irand(0,2);},
  title:"候診室滿了，先看誰？",text:"門一開，三位主人同時站起來，每一位都說自己的最急。叫得最大聲的，不一定是最痛的。",
  ch:function(a,L){return a.ref.l.map(function(x,i){var c=VTCASE[x]||VTCASE[0];return {t:"先看"+VTK[c[0]].n+"「"+a.ref.n[i]+"」",sub:c[1],fn:function(){return vtPickOne(L,a,i);}};});}
};
function vtPickOne(L,a,i){
  var c=VTCASE[a.ref.l[i]]||VTCASE[0],b=0;a.ref.l.forEach(function(x,j){if(VTCASE[x]&&VTCASE[x][2]===3)b=j;});var u=VTCASE[a.ref.l[b]]||VTCASE[0];L.triN++;
  if(i===b){L.tri++;G.stats.vtTri=(G.stats.vtTri||0)+1;L.rv=clamp(L.rv+3,0,99);L.reg+=3+L.reg*.015;G.rep=clamp(G.rep+.6,0,100);bizXp("vet",1.2);return "看對了！"+c[3];}
  G.stats.vtTri=0;L.rv=clamp(L.rv-4,0,99);L.reg*=.98;if(L.inp.length<L.bed)L.inp.push({n:a.ref.n[b],k:u[0],o:pick(VTOWN),y:4,il:"等太久了",hp:24,w:0,v:1});return c[3]+"\n可是最急的是"+VTK[u[0]].n+"「"+a.ref.n[b]+"」："+u[1]+"。"+u[4];
}
/* 老朋友老了 */
ASK.vtold={safe:0,title:function(a){return a.ref.n+"走不太動了";},text:function(a,L){var p=vtFr(L,a);return p?p.o+"抱著"+VTK[p.k].n+"「"+p.n+"」來。牠 "+p.y+" 歲了，來過你們這裡 "+p.v+" 次。牠聞了聞你的手，尾巴動了一下。\n「醫生，我們還能做什麼？」":"牠睡得很安穩。";},
  ch:function(a,L){
    var p=vtFr(L,a),c=n4Cost(bizUnit()*.4);if(!p)return N4_NO;function bye(){L.fr.splice(L.fr.indexOf(p),1);G.stats.vtOld=(G.stats.vtOld||0)+1;}
    return [{t:"以後我們去家裡看牠",sub:"花 "+fmtMoney(c)+"，評價 +4，社會形象 +2",fn:function(){bizPay("vet",c,"到府看診");bye();L.rv=clamp(L.rv+4,0,99);G.bdim.soc=clamp(G.bdim.soc+2,0,100);return "最後那天，牠睡在自己的墊子上，曬得到太陽的地方";}},
      {t:"陪他們坐一個下午",sub:"士氣 +2，名聲 +1",fn:function(){bye();mor(2);G.rep=clamp(G.rep+1,0,100);return "他說了很多牠小時候的事。後來大家都笑了";}},
      {t:"再試一種新的藥",sub:"花 "+fmtMoney(c*2)+"，有一半機會再陪主人一年",fn:function(){bizPay("vet",c*2,"特別的藥");if(chance(.5)){p.y=Math.max(1,p.y-1);L.rv=clamp(L.rv+2,0,99);return "隔天早上，牠自己走到碗旁邊";}bye();return "牠努力過了。大家都知道";}}];
  }};
function vtFr(L,a){return L.fr.filter(function(p){return p.n===a.ref.n&&p.k===a.ref.k;})[0]||null;}

/* ---------- 玩家可以做的事 ---------- */
function vtRmCost(L){return Math.round(n4Cost(24000*Math.pow(1.17,L.rm-1)*opsMul(.7))/100)*100;}
function vtBedCost(L){return Math.round(n4Cost(2600*Math.pow(1.05,L.bed)*opsMul(.7))/100)*100;}
function vtEqCost(k){return Math.round(n4Cost(VTEQ[k].c*opsMul(.55))/100)*100;}
function vtRoom(){var L=bizL("vet"),c=vtRmCost(L);if(L.rm>=VTCAP[L.lv])return "最多 "+VTCAP[L.lv]+" 間診間，事業升級才能再加";if(G.money<c)return "資金不足";bizPay("vet",c,"新診間");L.rm++;bizXp("vet",3);return "";}
function vtBedAdd(){var L=bizL("vet"),c=vtBedCost(L);if(L.bed>=VTBED[L.lv])return "最多 "+VTBED[L.lv]+" 個籠位，事業升級才能再加";if(G.money<c)return "資金不足";bizPay("vet",c,"住院籠位");L.bed++;return "";}
function vtEqBlock(k){var L=bizL("vet"),E=VTEQ[k];if(!E||L.eq[k])return "已經有了";if(L.lv<E.lv)return "事業 "+E.lv+" 級才能買";return G.money<vtEqCost(k)?"資金不足":"";}
function vtBuyEq(k){var e=vtEqBlock(k);if(e)return e;bizPay("vet",vtEqCost(k),"設備");bizL("vet").eq[k]=1;bizXp("vet",2);return "";}
function vtPrice(v){if(VTPR[v])bizL("vet").pr=+v;return "";}
function vtCareSet(v){if(VTCARE[v])bizL("vet").care=+v;return "";}
function vtNightSet(){var L=bizL("vet");if(L.lv<2)return "事業 2 級才能開夜間急診";L.nt=L.nt?0:1;return "";}
