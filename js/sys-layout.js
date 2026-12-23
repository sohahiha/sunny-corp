"use strict";
/* ================= 擴充規則（四）：辦公室佈局 =================
   房間搭配與噪音、樓層特色、員工心願、電梯、裝飾倉庫、拆除退款、升級預覽、辦公室評級、開幕與建築事件。
   不碰 DOM。上下左右的房間算隔壁，隔著走廊對面也算；一樓大廳和電梯廳隔開的兩間不算。 */

/* ---------- 哪些房間互為隔壁 ---------- */
var LAY_BASE=[["T1","T2"],["T2","T3"],["T3","T4"],["M1","M2"],["M2","M3"],["M3","M4"],["L1","L2"],["L3","L4"],["T1","M1"],["T2","M2"],["T3","M3"],["T4","M4"],["M1","L1"],["M2","L2"],["M3","L3"],["M4","L4"]];
var LAY_EDGE=[],LAY_NB={};
PLOT_KEYS.forEach(function(k){LAY_NB[k]=[];});
for(var _lf=1;_lf<FLOORS.length;_lf++)LAY_BASE.forEach(function(e){var p=_lf>1?"F"+_lf:"",a=p+e[0],b=p+e[1];LAY_EDGE.push([a,b]);LAY_NB[a].push(b);LAY_NB[b].push(a);});

/* ---------- 搭配表 ----------
   a 和 b 相鄰就成立。out 有座位的那間產出、rp 研究點數、mor 士氣、bid 投標勝率、sick 生病機率、grow 新人成長、up 房間維護費、brand 每月品牌知名度 */
var LAY_OFFICE=ROOM_KEYS.filter(function(k){return ROOMS[k].office;});
var LAYS={
  coffee:{name:"咖啡續命",a:LAY_OFFICE,b:["pantry"],mor:.6},
  talk:{name:"隨時開會",a:["open","sales","opsroom","pmroom"],b:["meeting"],out:.04},
  boss:{name:"老闆來坐鎮",a:["boss"],b:["meeting","board","finroom"],bid:.015},
  code:{name:"設計對碼",a:["dev"],b:["studio"],out:.05},
  spec:{name:"規格不漏接",a:["pmroom"],b:["dev","studio"],out:.04},
  help:{name:"問題馬上解",a:["support"],b:["dev","opsroom"],out:.05},
  rack:{name:"機房就在隔壁",a:["dev","seccenter"],b:["server","datacenter"],out:.05},
  data:{name:"數據說話",a:["datalab"],b:["mkt","pmroom","finroom"],out:.05},
  user:{name:"聽使用者說",a:["uxlab"],b:["studio","pmroom","support"],out:.05},
  law:{name:"合約快手",a:["legal"],b:["meeting","finroom","sales"],out:.05},
  promo:{name:"一條龍宣傳",a:["mkt"],b:["media","content","press"],out:.05},
  live:{name:"鏡頭不停",a:["content"],b:["media","livestudio"],out:.05},
  make:{name:"從圖紙到成品",a:["proto"],b:["hwtest","studio"],out:.05},
  ship:{name:"出貨順暢",a:["warehouse"],b:["hwtest","opsroom"],out:.05},
  world:{name:"世界在這裡",a:["gops"],b:["board","opsroom","datalab"],out:.05,brand:.15},
  rnd:{name:"邊做邊研究",a:["lab"],b:["dev","hwtest"],rp:.04},
  book:{name:"資料隨手查",a:["lab"],b:["library"],rp:.05},
  idea:{name:"點子工廠",a:["innolab"],b:["lab","proto","uxlab"],rp:.04},
  food:{name:"吃飽再動",a:["canteen"],b:["gym","lounge"],mor:.8},
  green:{name:"樹下發呆",a:["garden"],b:["lounge","library","canteen"],mor:1},
  care:{name:"安心上班",a:["clinic"],b:["nursery","hr","garden"],mor:.4,sick:-.06},
  newbie:{name:"新人村",a:["classroom"],b:["hr","library"],grow:.05},
  show:{name:"帶客戶走一圈",a:["showroom"],b:["sales","meeting","press"],bid:.03},
  past:{name:"公司的故事",a:["museum"],b:["showroom","board","press"],brand:.25},
  power:{name:"綠色供電",a:["solar"],b:["server","datacenter"],up:-.03}
},LAYS_KEYS=Object.keys(LAYS);
/* 吵的房間放在需要安靜的房間旁邊會扣分 */
var LAY_LOUD=["gym","canteen","livestudio","press","warehouse","proto"],LAY_QUIET=["lab","library","legal","finroom","clinic","nursery","datalab","uxlab","classroom"];
var LAY_PAIR={};
LAYS_KEYS.forEach(function(id){LAYS[id].a.forEach(function(a){LAYS[id].b.forEach(function(b){[a+"|"+b,b+"|"+a].forEach(function(p){var l=LAY_PAIR[p]||(LAY_PAIR[p]=[]);if(l.indexOf(id)<0)l.push(id);});});});});
function layLoud(a,b){return LAY_LOUD.indexOf(a)>=0&&LAY_QUIET.indexOf(b)>=0;}
function layPower(la,lb){return 1+.25*(clamp(Math.min(la||1,lb||1),1,3)-1);}      // 兩間都升級，加成跟著變大

/* ---------- 樓層特色：同一層放滿同一類的房間 ---------- */
var LAY_GRP={
  tech:{name:"科技樓",rooms:["dev","lab","server","datacenter","datalab","seccenter","proto","hwtest","uxlab","innolab","pmroom"],rp:.05,desc:"研究點數"},
  biz:{name:"商務樓",rooms:["sales","meeting","showroom","press","support","board","gops","legal","finroom","opsroom","hr"],bid:.03,desc:"投標勝率"},
  cre:{name:"創意樓",rooms:["studio","mkt","content","media","livestudio","museum"],brand:.4,desc:"品牌知名度"},
  life:{name:"生活樓",rooms:["pantry","lounge","canteen","gym","clinic","nursery","garden","library","classroom","solar"],mor:1.5,desc:"士氣"}
},LAY_GRP_KEYS=Object.keys(LAY_GRP),LAY_NEED=[5,8],LAY_OF={};
LAY_GRP_KEYS.forEach(function(g){LAY_GRP[g].rooms.forEach(function(t){LAY_OF[t]=g;});});

/* rooms 是 G.rooms 這種格式。plan 為真時，施工中的房間也當成蓋好了（預覽用） */
function layCalc(rooms,plan){
  var o={rooms:{},links:[],good:0,bad:0,rp:0,mor:0,bid:0,sick:0,grow:0,up:0,brand:0,floors:{}};
  function ok(r){return r&&(plan||r.lv>0&&!r.build);}
  function add(k,v){if(ROOMS[rooms[k].type].office)o.rooms[k]=(o.rooms[k]||0)+v;}
  LAY_EDGE.forEach(function(e){
    var A=rooms[e[0]],B=rooms[e[1]];if(!ok(A)||!ok(B))return;
    (LAY_PAIR[A.type+"|"+B.type]||[]).forEach(function(id){
      var L=LAYS[id],p=layPower(A.type==="boss"?B.lv:A.lv,B.type==="boss"?A.lv:B.lv);o.good++;o.links.push({a:e[0],b:e[1],id:id,p:p});
      if(L.out){add(e[0],L.out*p);add(e[1],L.out*p);}
      ["rp","mor","bid","sick","grow","up","brand"].forEach(function(f){if(L[f])o[f]+=L[f]*p;});
    });
    if(layLoud(A.type,B.type)||layLoud(B.type,A.type)){
      var q=layLoud(A.type,B.type)?e[1]:e[0];o.bad++;o.links.push({a:e[0],b:e[1],bad:1,q:q});
      if(ROOMS[rooms[q].type].office)add(q,-.05);else if(rooms[q].type==="lab")o.rp-=.04;else o.mor-=.6;
    }
  });
  Object.keys(o.rooms).forEach(function(k){o.rooms[k]=clamp(o.rooms[k],-.1,.15);});
  for(var f=1;f<FLOORS.length;f++){
    var n={},best=null;floorKeys(f).forEach(function(k){var r=rooms[k],g=ok(r)&&LAY_OF[r.type];if(g)n[g]=(n[g]||0)+1;});
    LAY_GRP_KEYS.forEach(function(g){if(n[g]&&(!best||n[g]>n[best]))best=g;});if(!best)continue;
    var lv=n[best]>=LAY_NEED[1]?2:n[best]>=LAY_NEED[0]?1:0,Q=LAY_GRP[best];o.floors[f]={g:best,n:n[best],lv:lv};
    if(lv)["rp","mor","bid","brand"].forEach(function(x){if(Q[x])o[x]+=Q[x]*lv;});
  }
  o.rp=clamp(o.rp,-.12,.25);o.mor=clamp(o.mor,-4,6);o.bid=clamp(o.bid,0,.12);o.sick=clamp(o.sick,-.25,0);o.grow=clamp(o.grow,0,.2);o.up=clamp(o.up,-.09,0);o.brand=clamp(o.brand,0,2);
  return o;
}
function layNow(){return memo("lay",function(){return layCalc(G.rooms);});}
/* 某個房間目前跟誰有搭配 */
function layOfRoom(k,o){return (o||layCalc(G.rooms,true)).links.filter(function(l){return l.a===k||l.b===k;}).map(function(l){return {id:l.id,bad:l.bad,p:l.p,k:l.a===k?l.b:l.a,q:l.q};});}
/* 如果在這裡蓋某種房間會怎樣 */
function layTry(k,type){var r=Object.assign({},G.rooms);r[k]={type:type,lv:1,build:null};return layOfRoom(k,layCalc(r,true));}
function layPts(l){return sum(l,function(x){return x.bad?-1:1;});}
/* 對調後，搭配數增加或減少多少 */
function laySwap(a,b){var r=Object.assign({},G.rooms),x=r[a],y=r[b],o=layCalc(G.rooms,true);if(y)r[a]=y;else delete r[a];if(x)r[b]=x;else delete r[b];var n=layCalc(r,true);return {now:o.good-o.bad,next:n.good-n.bad};}
function layPct(v){return (v>0?"+":"−")+Math.round(Math.abs(v)*1000)/10+"%";}
function layFx(L,p){
  p=p||1;var o=[];if(L.out)o.push("產出 "+layPct(L.out*p));if(L.rp)o.push("研究點數 "+layPct(L.rp*p));if(L.mor)o.push("士氣 +"+Math.round(L.mor*p*10)/10);if(L.bid)o.push("投標勝率 "+layPct(L.bid*p));if(L.sick)o.push("生病機率 "+layPct(L.sick*p));if(L.grow)o.push("新人成長 "+layPct(L.grow*p));if(L.up)o.push("房間維護費 "+layPct(L.up*p));if(L.brand)o.push("每月品牌 +"+Math.round(L.brand*p*100)/100);
  return o.join("、");
}

/* ---------- 電梯 ---------- */
var LIFT_CAP=[0,55,125,240],LIFT_COST=[0,0,260000,1100000];
function liftUse(){return memo("lift",function(){if((G.floors||1)<2)return 0;return sum(G.staff,function(s){return s.seat&&floorOf(s.seat.k)>1?1:0;});});}
function liftSlow(){if((G.floors||1)<2)return 0;if(G.lift.down>0)return .06;return clamp((liftUse()-LIFT_CAP[G.lift.lv])*.0012,0,.05);}
function liftBlock(){if(G.floors<2)return "二樓以上才需要電梯";if(G.lift.lv>=3)return "已經是最快的電梯";if(G.money<LIFT_COST[G.lift.lv+1])return "資金不足，需要 "+fmtMoney(LIFT_COST[G.lift.lv+1]);return "";}
function liftUp(){var e=liftBlock();if(e)return e;G.lift.lv++;G.lift.down=0;addMoney(-LIFT_COST[G.lift.lv],"build");HOOK.log("電梯升級到 "+G.lift.lv+" 級，可以載 "+LIFT_CAP[G.lift.lv]+" 人","good");memoClear();return "";}

/* ---------- 接到產出、研究、士氣等倍率 ---------- */
/* 每位員工每分鐘都會用到，所以同一小時內每間房間只算一次 */
var LMUL=null,LMUL_T=-1;
function layMul(k){
  var t=G.day*24+(G.clock/60|0);if(!LMUL||t!==LMUL_T){LMUL={};LMUL_T=t;}
  var v=LMUL[k];if(v===undefined){var T=THEMES[G.theme];v=LMUL[k]=1+(layNow().rooms[k]||0)-(floorOf(k)>1?liftSlow():0)+(T&&T.out||0);}return v;
}
var _lMemoClear=memoClear;memoClear=function(){LMUL=null;_lMemoClear();};
var _lRoomMult=roomMult;roomMult=function(s){return s.seat&&!s.site&&!s.remote?_lRoomMult(s)*layMul(s.seat.k):_lRoomMult(s);};
var _lLabRP=labRP;labRP=function(){var T=THEMES[G.theme];return _lLabRP()*(1+layNow().rp+(T&&T.rp||0));};
var _lMoraleAdd=moraleAdd;moraleAdd=function(s){var T=THEMES[G.theme];return clamp(_lMoraleAdd(s)+(away(s)?0:layNow().mor)+(T&&T.mor||0)+(offRank().i>=4?2:0),-20,24);};
var _lSickMult=sickMult;sickMult=function(){return Math.max(.2,_lSickMult()*(1+layNow().sick));};
var _lGrowMult=growMult;growMult=function(s){var T=THEMES[G.theme];return _lGrowMult(s)*(1+layNow().grow+(T&&T.grow||0));};
var _lQuitMult=quitMult;quitMult=function(s){return _lQuitMult(s)*(offRank().i>=2?.92:1);};
var _lUpkeepMult=upkeepMult;upkeepMult=function(){var T=THEMES[G.theme];return _lUpkeepMult()*(1+layNow().up+(T&&T.up||0));};
var _lBidChance=bidChance;bidChance=function(o,b){var T=THEMES[G.theme];return clamp(_lBidChance(o,b)+layNow().bid+(T&&T.bid||0)+(offRank().i>=3?.03:0),.05,.95);};
var _lCandBase=candBase;candBase=function(){return _lCandBase()+(offRank().i>=1?1:0)+(offRank().i>=3?2:0);};

/* ---------- 主題：除了加分，各有一個專屬效果 ---------- */
[["tech","效率 +3，研究點數 +4%",{rp:.04}],["design","創意 +3，新人成長 +6%",{grow:.06}],["finance","品牌 +3，投標勝率 +4%",{bid:.04}],["gamey","舒適 +3，士氣 +1.5",{mor:1.5}],["eco","永續 +3，房間維護費 −5%",{up:-.05}],["future","創意與效率 +2，產出 +2%、研究點數 +3%",{out:.02,rp:.03}]].forEach(function(x){THEMES[x[0]].d=x[1];Object.assign(THEMES[x[0]],x[2]);});

/* ---------- 辦公室評級：五項分數加總 ---------- */
var OFF_RANK=[{n:"普通的辦公室",s:0,d:"沒有額外效果"},{n:"舒服的辦公室",s:15,d:"應徵者能力 +1"},{n:"優質辦公室",s:30,d:"離職率 −8%"},{n:"人氣辦公室",s:50,d:"應徵者能力再 +2、投標勝率 +3%"},{n:"夢幻辦公室",s:70,d:"士氣 +2"}];
function offRank(){return memo("orank",function(){var t=officeScore().total,i=0;OFF_RANK.forEach(function(r,j){if(t>=r.s)i=j;});return {i:i,t:t,now:OFF_RANK[i],next:OFF_RANK[i+1]||null};});}
/* 每一項分數現在實際換到什麼 */
function offFx(){var o=officeScore();return [["舒適",o.com,"士氣 +"+Math.min(4,o.com*.1).toFixed(1),"最多 +4"],["效率",o.eff,"產出 +"+(o.eff*.06).toFixed(1)+"%","最多 +3%"],["創意",o.cre,"新人成長 +"+(o.cre*.1).toFixed(1)+"%","最多 +5%"],["品牌",o.brd,"每月品牌 +"+(o.brd*.0006*28).toFixed(2),"最多 +0.84"],["永續",o.grn,"社會形象目標 +"+(o.grn*.5).toFixed(0),"最多 +25"]];}

/* ---------- 拆除退款、裝飾倉庫、搬動費 ---------- */
var REFUND=.3;
function demolishRefund(k){var r=G.rooms[k],s=0;if(!r||r.type==="boss")return 0;for(var i=1;i<=r.lv;i++)s+=roomCost(r.type,i);return Math.round(s*REFUND/100)*100;}
function storeAdd(id,n){G.store[id]=(G.store[id]||0)+(n||1);}
function storeCount(){return sum(Object.keys(G.store),function(k){return G.store[k];});}
demolishRoom=function(k){
  var r=G.rooms[k];if(!r||r.type==="boss"||r.build)return;
  addMoney(demolishRefund(k),"build");(G.decor[k]||[]).forEach(function(d){if(DECO[d.id])storeAdd(d.id);});
  delete G.rooms[k];delete G.decor[k];assignSeats();
};
var _lAddDeco=addDeco;addDeco=function(k,id){
  if(!(G.store[id]>0))return _lAddDeco(k,id);
  if(!G.rooms[k]||!DECO[id])return "";var l=G.decor[k]||(G.decor[k]=[]);if(l.length>=DECO_MAX)return "這個房間最多放 "+DECO_MAX+" 件";
  l.push({id:id});if(--G.store[id]<=0)delete G.store[id];memoClear();return "";
};
removeDeco=function(k,i){var l=G.decor[k];if(!l||!l[i])return;storeAdd(l[i].id);l.splice(i,1);if(!l.length)delete G.decor[k];memoClear();};
function sellDeco(id){if(!(G.store[id]>0))return "倉庫裡沒有這個";addMoney(Math.round(DECO[id].cost*.4),"build");if(--G.store[id]<=0)delete G.store[id];return "";}
/* 每個月第一次搬房間免費，讓人敢試不同的擺法 */
function moveKey(){return G.year*12+G.month;}
function moveCost(){return G.flags.mvM===moveKey()?Math.round(2000*(1+G.stage*.6)/100)*100:0;}
var _lSwapRooms=swapRooms;swapRooms=function(a,b){
  var free=!moveCost(),fee=Math.round(2000*(1+G.stage*.6)/100)*100,m=G.money;
  if(free)G.money=Math.max(m,0)+fee;                       // 先墊著，搬完再把帳還原
  var e=_lSwapRooms(a,b);
  if(free){if(!e&&G.money!==Math.max(m,0)+fee){G.fin.cur.build+=fee;G.flags.mvM=moveKey();}G.money=m;}
  memoClear();return e;
};

/* ---------- 升級預覽：實際排一次座位，再還原 ---------- */
function upImpact(k){
  var r=G.rooms[k];if(!r||r.type==="boss"||r.build||r.lv>=3)return null;
  function out(){return sum(G.staff,function(s){return away(s)||s.sick>0||s.train>0?0:staffRate(s);});}
  function none(){return seatedStaff().filter(function(s){return !s.seat;});}
  var o={to:r.lv+1,days:ROOM_DAYS[r.lv+1],cost:roomCost(r.type,r.lv+1),here:seatedIn(k).length,office:!!ROOMS[r.type].office};
  o.up0=ROOMS[r.type].up*(1+.7*(r.lv-1))*upkeepMult();o.up1=ROOMS[r.type].up*(1+.7*r.lv)*upkeepMult();
  if(o.office){o.s0=seatCount(k,r.lv);o.s1=seatCount(k,o.to);}
  memoClear();var a=out(),n0=none().length;r.build={to:o.to,left:1,total:1};assignSeats();var b=out(),l=none();o.lost=Math.max(0,l.length-n0);o.names=l.slice(0,4).map(function(s){return s.name;});
  r.build=null;assignSeats();o.drop=a>0?clamp(1-b/a,0,1):0;return o;
}

/* ---------- 員工的佈局心願 ---------- */
function wishDone(w){return layNow().links.some(function(l){return l.id&&[G.rooms[l.a].type,G.rooms[l.b].type].sort().join()===[w.a,w.b].sort().join();});}
function wishNew(){
  if(!G.staff.length)return;var have={},c=[];PLOT_KEYS.forEach(function(k){var r=G.rooms[k];if(r)have[r.type]=1;});
  function can(t){var T=ROOMS[t];return T&&t!=="boss"&&T.stage<=G.stage&&(!T.res||done(T.res))&&(!T.office||T.roles.some(function(r){return staffOf(r).length;}));}
  Object.keys(LAY_PAIR).forEach(function(p){var t=p.split("|"),w={a:t[0],b:t[1]};if(t[0]==="boss"||t[1]==="boss"||t[0]===t[1]||!have[t[0]]||!can(t[1])||wishDone(w))return;c.push([w,(have[t[1]]?1.6:1)*(G.lay.seen[LAY_PAIR[p][0]]?.5:1)]);});
  if(!c.length)return;var x=wpick(c,function(y){return y[1];})[0],T=ROOMS[x.a],s=T.office?pick(G.staff.filter(function(q){return T.roles.indexOf(q.role)>=0;})):null;s=s||pick(G.staff);
  G.lay.wish={a:x.a,b:x.b,who:s.name,left:70,cash:scaleCash(2500)};HOOK.log(s.name+" 許願：希望「"+ROOMS[x.a].name+"」旁邊就是「"+ROOMS[x.b].name+"」","");
}
function layDay(){
  if(G.demo)return;memoClear();var o=layNow(),Y=G.lay;
  o.links.forEach(function(l){if(!l.id||Y.seen[l.id])return;Y.seen[l.id]=G.year;var n=6+G.stage*8;G.research.rp+=n;HOOK.log("發現新的房間搭配「"+LAYS[l.id].name+"」："+layFx(LAYS[l.id],l.p)+"。研究點數 +"+n,"good");HOOK.sfx("good");});
  for(var f in o.floors){var F=o.floors[f],q=Y.fl[f]||0;if(F.lv>q){HOOK.log(f+" 樓變成"+(F.lv>1?"高級":"")+"「"+LAY_GRP[F.g].name+"」了","good");chron(f+" 樓成為"+LAY_GRP[F.g].name,"stage");Y.fl[f]=F.lv;}}
  if(o.brand)G.brand=clamp(G.brand+o.brand/28,0,100);
  if(G.lift.down>0&&--G.lift.down===0)HOOK.log("電梯修好了","good");
  if(Y.wish){
    if(wishDone(Y.wish)){mor(5);addMoney(Y.wish.cash,"event");G.stats.wish=(G.stats.wish||0)+1;HOOK.log(Y.wish.who+" 的心願實現了，大家都很開心。士氣 +5，獎金 "+fmtMoney(Y.wish.cash),"good");HOOK.sfx("fanfare");Y.wish=null;Y.next=G.day+irand(25,45);}
    else if(--Y.wish.left<=0){Y.wish=null;Y.next=G.day+irand(20,40);}
  }else if(G.day>=Y.next&&Object.keys(G.rooms).length>=4){wishNew();if(!Y.wish)Y.next=G.day+15;}
  checkAchLay();
}

/* ---------- 開幕活動：新樓層與指標性的大房間 ---------- */
var OPEN_BIG=["showroom","press","museum","board","gops","innolab"];
function openParty(name,flag){
  if(G.demo||G.flags[flag])return;G.flags[flag]=1;var c=scaleCash(4000),c2=c*4;
  G.queue.push({type:"event",ev:{title:name+"開幕",text:name+"完工了，要怎麼慶祝？",choices:[
    {t:"簡單剪綵",sub:"不花錢，士氣 +2",fn:function(){mor(2);return "大家拍了一張合照";}},
    {t:"員工開放日",sub:"花 "+fmtMoney(c)+"，士氣 +7",fn:function(){addMoney(-c,"event");mor(7);return "家人和朋友都來參觀了";}},
    {t:"邀請客戶與媒體",sub:"花 "+fmtMoney(c2)+"，品牌、名聲和客戶信任 +",fn:function(){addMoney(-c2,"event");G.brand=clamp(G.brand+2.5,0,100);G.rep=clamp(G.rep+2,0,100);G.clients.forEach(function(x){x.trust=clamp(x.trust+3,0,100);});newsPush(G.name+name+"開幕，現場很熱鬧");return "隔天上了新聞";}}]}});
  chron(name+"開幕","stage");
}
var _lRentFloor=rentFloor;rentFloor=function(){var e=_lRentFloor();if(!e)openParty(G.floors+" 樓","openF"+G.floors);return e;};
var _lTickBuild=tickBuild;tickBuild=function(){
  var w=OPEN_BIG.filter(function(t){return !G.flags["open_"+t]&&PLOT_KEYS.some(function(k){var r=G.rooms[k];return r&&r.type===t&&r.build&&r.lv===0&&r.build.left<=1;});});
  _lTickBuild();w.forEach(function(t){openParty(ROOMS[t].name,"open_"+t);});
};

/* ---------- 建築與城市事件 ---------- */
function readyRoom(f){return pick(PLOT_KEYS.filter(function(k){var r=roomReady(k);return r&&r.type!=="boss"&&(!f||f(r));}));}
function farSite(){return pick(G.sites.filter(function(t){return !t.build;}));}
EVENTS.push(
  {id:"lift",w:1,cond:function(){return G.floors>=2&&G.lift.lv<3&&!G.lift.down;},make:function(){var c=scaleCash(1800);
    return {title:"電梯故障",text:"電梯卡在兩層樓中間，樓上的同事只好走樓梯。",choices:[
      {t:"請原廠馬上來修",sub:"花 "+fmtMoney(c)+"，今天就好",fn:function(){addMoney(-c,"event");return "師傅一小時就修好了";}},
      {t:"排一般維修",sub:"花 "+fmtMoney(Math.round(c*.25))+"，樓上產出 −6%，5 天",fn:function(){addMoney(-Math.round(c*.25),"event");G.lift.down=5;return "這幾天先走樓梯";}},
      {t:"辦爬樓梯比賽",sub:"停用 5 天、有點累，但士氣 +3",fn:function(){G.lift.down=5;mor(3);G.staff.forEach(function(s){s.fat=clamp(s.fat+6,0,100);});return "冠軍得到一雙新拖鞋";}}]};}},
  {id:"leak",w:.7,cond:function(){return !!readyRoom(function(r){return !ROOMS[r.type].office;});},make:function(){var k=readyRoom(function(r){return !ROOMS[r.type].office;}),R=G.rooms[k],n=ROOMS[R.type].name,c=scaleCash(1200);
    return {title:n+"漏水了",text:"天花板開始滴水，"+n+"的地板濕了一大片。",choices:[
      {t:"徹底重做防水",sub:"花 "+fmtMoney(c)+"，不影響使用",fn:function(){addMoney(-c,"event");return "這次應該不會再漏了";}},
      {t:"先關起來慢慢修",sub:"不花錢，"+n+"停用 4 天",fn:function(){if(G.rooms[k]===R&&!R.build){R.build={to:R.lv,left:4,total:4};assignSeats();}return n+"暫停使用";}}]};}},
  {id:"acwar",w:.7,cond:function(){return G.staff.length>=8;},make:function(){
    return {title:"冷氣戰爭",text:"一半的人說太冷，一半的人說太熱，遙控器已經不見三次了。",choices:[
      {t:"買分區空調",sub:"花 "+fmtMoney(scaleCash(1500))+"，士氣 +4",fn:function(){addMoney(-scaleCash(1500),"event");mor(4);return "每個人都有自己的溫度了";}},
      {t:"發公司毛毯",sub:"花 "+fmtMoney(scaleCash(300))+"，士氣 +1",fn:function(){addMoney(-scaleCash(300),"event");mor(1);return "毛毯意外地受歡迎";}},
      {t:"由你決定溫度",sub:"免費，但一定有人不開心",fn:function(){mor(-2);return "遙控器現在鎖在老闆抽屜裡";}}]};}},
  {id:"tour",w:.9,cond:function(){return G.stage>=1&&G.clients.length>0;},make:function(){var t=officeScore().total,p=clamp(.3+t*.009+layNow().good*.015-layNow().bad*.05,.2,.95),x=pick(G.clients),c=scaleCash(800);
    return {title:"客戶想參觀辦公室",text:x.name+" 想親眼看看你們在什麼樣的地方工作。辦公室分數和房間搭配越好，越容易留下好印象。",choices:[
      {t:"帶他們走一圈",sub:"成功率約 "+pct(p)+"，信任 +12、名聲 +2",fn:function(){if(chance(p)){x.trust=clamp(x.trust+12,0,100);G.rep=clamp(G.rep+2,0,100);return x.name+" 說這裡讓人想來上班";}x.trust=clamp(x.trust-3,0,100);return "他們皺著眉頭走完了";}},
      {t:"先打掃再請他們來",sub:"花 "+fmtMoney(c)+"，信任 +5",fn:function(){addMoney(-c,"event");x.trust=clamp(x.trust+5,0,100);return "辦公室從來沒有這麼乾淨過";}},
      {t:"約在外面談",fn:function(){return "";}}]};}},
  {id:"roomvote",w:.7,cond:function(){return Object.keys(G.rooms).length>=6;},make:function(){var ks=shuffle(PLOT_KEYS.filter(function(k){var r=roomReady(k);return r&&r.type!=="boss";})).slice(0,2),gift=pick(["plant","arm","lamp","sofa","game"]);
    function ch(k){var n=ROOMS[G.rooms[k].type].name;return {t:n,sub:"得到裝飾「"+DECO[gift].name+"」，士氣 +2",fn:function(){storeAdd(gift);mor(2);return n+"當選！獎品放進裝飾倉庫了";}};}
    if(ks.length<2)return null;return {title:"最喜歡的房間票選",text:"員工辦了一場投票，兩個房間票數一樣，請你投下關鍵一票。",choices:[ch(ks[0]),ch(ks[1])]};}},
  {id:"safety",w:.6,cond:function(){return G.stage>=2&&Object.keys(G.rooms).length>=8;},make:function(){var c=scaleCash(1500),b=PLOT_KEYS.filter(function(k){return G.rooms[k]&&G.rooms[k].build;}).length;
    return {title:"消防安全檢查",text:"檢查人員明天會來。"+(b?"現在有 "+b+" 間在施工，走道堆了不少東西。":"走道還算乾淨。"),choices:[
      {t:"全面整理",sub:"花 "+fmtMoney(c)+"，一定通過，信任感 +2",fn:function(){addMoney(-c,"event");dim("trust",2);return "檢查人員很滿意";}},
      {t:"照平常的樣子",sub:b?"施工中，不一定會過":"很可能會過",fn:function(){if(chance(b?.45:.85))return "順利通過";addMoney(-c*2,"event");return "被開罰 "+fmtMoney(c*2);}}]};}},
  {id:"cityfest",w:1,cond:function(){return !!farSite();},make:function(){var t=farSite(),C=CITIES[t.city],c=scaleCash(600);
    return {title:C.name+"："+C.fest,text:C.name+"正在舉辦「"+C.fest+"」，當地同事想用公司名義參加。",choices:[
      {t:"贊助活動",sub:"花 "+fmtMoney(c)+"，當地品牌與同事士氣 +",fn:function(){addMoney(-c,"event");siteStaff(t.id).forEach(function(s){s.mor=clamp(s.mor+8,0,100);});var m=G.world[C.c];if(m)m.brand=clamp(m.brand+5,0,100);else G.brand=clamp(G.brand+1,0,100);return "公司的名字出現在"+C.fest+"上";}},
      {t:"放大家一天假",sub:"據點同事士氣 +4",fn:function(){siteStaff(t.id).forEach(function(s){s.mor=clamp(s.mor+4,0,100);s.fat=clamp(s.fat-10,0,100);});return "大家玩得很開心";}}]};}},
  {id:"citydis",w:.8,cond:function(){return !!farSite();},make:function(){var t=farSite(),C=CITIES[t.city],c=Math.round(siteMonthly(t)*.8/100)*100;
    return {title:C.name+C.dis,text:C.name+"遇到"+C.dis+"，據點的同事正在等你決定。",choices:[
      {t:"安全第一，在家上班並補助",sub:"花 "+fmtMoney(c)+"，同事士氣 +6",fn:function(){addMoney(-c,"site");siteStaff(t.id).forEach(function(s){s.mor=clamp(s.mor+6,0,100);});dim("soc",1);return "大家都平安";}},
      {t:"照常上班",sub:"不花錢，同事士氣 −8，可能受損",fn:function(){siteStaff(t.id).forEach(function(s){s.mor=clamp(s.mor-8,0,100);});if(chance(.35)){addMoney(-c*2,"site");return "設備受損，修理花了 "+fmtMoney(c*2);}return "撐過去了，但大家不太高興";}}]};}}
);

/* ---------- 成就 ---------- */
var ACH_LAY=[["ly1","好鄰居","第一次讓兩個房間產生搭配",function(){return Object.keys(G.lay.seen).length>=1;}],["ly12","空間設計師","發現 12 種房間搭配",function(){return Object.keys(G.lay.seen).length>=12;}],["lyall","風水大師","發現所有房間搭配",function(){return LAYS_KEYS.every(function(k){return G.lay.seen[k];});}],
  ["lyfl","特色樓層","讓一層樓得到樓層特色",function(){return Object.keys(G.lay.fl).length>=1;}],["lyfl3","垂直城市","三層樓都有樓層特色",function(){return Object.keys(layNow().floors).filter(function(f){return layNow().floors[f].lv;}).length>=3;}],["lyw5","有求必應","實現 5 個佈局心願",function(){return (G.stats.wish||0)>=5;}],["lyrk","夢幻辦公室","辦公室評級達到最高",function(){return offRank().i>=4;}],
  ["lyq","安靜的好地方","有 10 間以上的房間，沒有任何一間被吵到",function(){return Object.keys(G.rooms).length>=10&&layNow().bad===0&&LAY_QUIET.some(function(t){return roomsOf(t).length;})&&LAY_LOUD.some(function(t){return roomsOf(t).length;});}],["lylift","直達車","把電梯升到最高級",function(){return G.lift.lv>=3;}]];
ACH_LAY.forEach(function(a){ACH.push([a[0],a[1],a[2],0]);});
function checkAchLay(){ACH_LAY.forEach(function(a){if(!G.ach[a[0]]){var ok=false;try{ok=a[3]();}catch(e){}if(ok)unlock(a[0]);}});}

/* ---------- 顧問 ---------- */
var _lAdvisors=advisors;advisors=function(){
  var o=_lAdvisors(),l=layNow(),b=l.links.filter(function(x){return x.bad;})[0],w=G.lay.wish;
  if(b){var q=b.q,n=b.a===q?b.b:b.a;o.push({who:"營運長",t:ROOMS[G.rooms[q].type].name+"太吵了",why:"旁邊是"+ROOMS[G.rooms[n].type].name,eff:"搬開就不會再扣分，每月第一次搬房間免費",tab:"office",lv:1});}
  if(w)o.push({who:"人資長",t:w.who+" 有一個佈局心願",why:"希望「"+ROOMS[w.a].name+"」旁邊是「"+ROOMS[w.b].name+"」，還有 "+w.left+" 天",eff:"士氣 +5、獎金 "+fmtMoney(w.cash),tab:"office",lv:1});
  if(liftSlow()>=.02)o.push({who:"營運長",t:G.lift.down?"電梯正在維修":"電梯排隊太長了",why:"樓上有 "+liftUse()+" 人，電梯能載 "+LIFT_CAP[G.lift.lv]+" 人",eff:"樓上產出少 "+Math.round(liftSlow()*100)+"%",tab:"office",lv:1});
  return o.sort(function(a,b2){return b2.lv-a.lv;});
};

/* ---------- 存檔與每天 ---------- */
var _lStateDefaults=stateDefaults;stateDefaults=function(){var o=_lStateDefaults();o.lay={seen:{},wish:null,next:35,fl:{}};o.lift={lv:1,down:0};o.store={};return o;};
var _lMigrate=migrate;migrate=function(o){
  var old=!o.lift,isO=function(x){return x&&typeof x==="object"&&!Array.isArray(x);};
  if(!isO(o.lay))delete o.lay;else{if(!isO(o.lay.seen))delete o.lay.seen;if(!isO(o.lay.fl))delete o.lay.fl;}
  if(!isO(o.lift))delete o.lift;if(!isO(o.store))delete o.store;
  o=_lMigrate(o);var w=o.lay.wish;
  if(w&&(!ROOMS[w.a]||!ROOMS[w.b]||!isFinite(w.left)||!isFinite(w.cash)||typeof w.who!=="string"))o.lay.wish=null;if(!isFinite(o.lay.next))o.lay.next=o.day+20;
  if(old)o.lift.lv=clamp((o.floors||1)-1,1,3);          // 舊存檔已經有的樓層，配好夠用的電梯
  o.lift.lv=clamp(Math.floor(o.lift.lv)||1,1,3);o.lift.down=clamp(Math.floor(o.lift.down)||0,0,30);
  Object.keys(o.store).forEach(function(k){var n=Math.floor(o.store[k]);if(!Object.prototype.hasOwnProperty.call(DECO,k)||!(n>0))delete o.store[k];else o.store[k]=Math.min(n,999);});
  return o;
};
var _lExtDay=extDay;extDay=function(wk){layDay();_lExtDay(wk);};
