"use strict";
/* ================= 接案玩法：規則 =================
   比稿 o.pitch、急件 o.rush／p.ot、需求變更 p.chg、沒說出口的需求 p.hid、連載客戶 G.job.ser。
   17 種公司都用得到。文字在 data-job.js，畫面在 ui-job.js。
   會跳出來問玩家的事，每週最多 jobCap() 件，其他的留在「專案」頁或直接跳過，免得一直打斷。 */
var JASK={};
function jobCap(){return bizKeys().length||G.stage>=3?1:2;}      // 事業線自己也會問問題，公司大了案子又多，所以少問一點
function jobProj(id){return G.projects.filter(function(p){return p.id===+id&&p.kind==="contract";})[0]||null;}
function jobTrust(p,v){var c=addClient(p.client,p.size);c.trust=clamp(c.trust+v*(v>0&&c.p==="rel"?1.4:1),0,100);return c;}
function round100(v){return Math.round(v/100)*100;}

/* ---------- 要決定的事 ----------
   跟事業線的 ASK 一樣：G.job.todo 只存資料，JASK[kind] 有 title／text／ch，第一個選項是沒處理時的預設 */
function jobAsk(kind,ref,days,free){           // free：不算進每週次數
  var J=G.job,a={id:J.nid++,kind:kind,ref:ref,until:G.day+(days||3)};J.todo.push(a);
  if(!free)J.pop++;jobShow(a);return a;
}
function jobText(a){var A=JASK[a.kind],l=A.ch(a);return {title:A.title(a),text:A.text(a),ch:l.length?l:[{t:"好",fn:function(){return "";}}]};}
function jobShow(a){var x=jobText(a);G.queue.push({type:"event",ev:{title:x.title,text:x.text,choices:x.ch.map(function(c,i){return {t:c.t,sub:c.sub,fn:function(){return jobDo(a.id,i);}};})}});}
function jobDo(id,i){
  var J=G.job,a=J.todo.filter(function(x){return x.id===+id;})[0];if(!a)return "";J.todo.splice(J.todo.indexOf(a),1);
  var l=jobText(a).ch,c=l[i]||l[0],m=c.fn();memoClear();return m||"";
}
/* 工作量變多或變少；少做的部分只能從還沒做的扣。工地的工序要跟著改 */
function jobWork(p,f){
  Object.keys(p.need).forEach(function(t){
    var n=f>0?Math.round(p.need[t]*f):-Math.round(Math.min(p.need[t]*-f,Math.max(0,needLeft(p,t))*.8));if(!n)return;
    p.need[t]+=n;if(t!=="con"||!p.site)return;
    var a=p.site.ph,i=a.length-1,left=-n;if(n>0){a[i].n+=n;return;}
    for(;i>=0&&left>0;i--){var g=Math.min(left,Math.max(0,a[i].n-a[i].d));a[i].n-=g;left-=g;}
  });
}

/* ================= 比稿 ================= */
var _jBlock=offerBlock;offerBlock=function(o,bidding){return _jBlock(o,bidding)||(o.pitch&&!bidding?"要先比稿":"");};
function tasteRoll(p){var a=wpick(PDIR_K,function(k){return PTASTE[p][k];}),b=wpick(PDIR_K.filter(function(k){return k!==a;}),function(k){return PTASTE[p][k];});return [a,b];}
/* 線索記成「組別:第幾句」。clear 是只指向一個方向的線索 */
function clueRoll(like,clear){
  var g=clear||chance(.6)?like:pick(["sb","sc","bc"].filter(function(k){return PCLUE_OF[k].indexOf(like)>=0;}));
  return g+":"+irand(0,PCLUE[g].length-1);
}
function clueText(c){var a=String(c).split(":");return PCLUE[a[0]]&&PCLUE[a[0]][+a[1]]||"";}
function makePitch(o){var k=G.job.know[o.client]||tasteRoll(o.p);o.pitch={like:k.slice(),clue:[clueRoll(k[0])],n:irand(2,3)};o.pay=round100(o.pay*1.2);}
/* 提案實力：做得好的人加上會說話的人 */
function pitchPower(o){
  var t=Object.keys(o.need).sort(function(a,b){return o.need[b]-o.need[a];})[0];
  return Math.round(clamp(outSkill(t)*.6+Math.max(roleSkill("sal",2),22+G.rep*.2)*.4,0,100));
}
/* 猜中第幾個喜歡的方向（0 最喜歡、1 第二、2 完全猜錯），被選中的機率 */
function pitchFit(o,rank){var c=clientBy(o.client);return clamp([.86,.4,.1][rank]+(pitchPower(o)-50)*.003+(c?(c.trust-30)*.002:0),.05,.96);}
function pitchOdds(o,d){var i=o.pitch.like.indexOf(d);return pitchFit(o,i<0?2:i);}
function pitchKnow(n,like){var K=G.job.know,l;K[n]=like.slice();l=Object.keys(K);if(l.length>60)delete K[l[0]];}
function visitCost(o){return Math.max(100,round100(o.pay*.015));}
function pitchVisit(id){
  var o=G.offers.filter(function(x){return x.id===+id;})[0];if(!o||!o.pitch)return "案子已經不在了";if(o.pitch.v)return "已經去過了";var c=visitCost(o);if(G.money<c)return "資金不足";
  addMoney(-c,"event");o.pitch.v=1;o.pitch.clue.push(clueRoll(o.pitch.like[0],true));return "";
}
/* 送出提案：中了回傳空字串並直接接下，沒中回傳 "lost"。結果寫在 G.job.res 給畫面用 */
function placePitch(id,d){
  var o=G.offers.filter(function(x){return x.id===+id;})[0];if(!o||!o.pitch)return "案子已經不在了";var e=offerBlock(o,true);if(e)return e;if(!PDIR[d])return "選一個方向";
  var P=o.pitch,like=P.like[0],win=chance(pitchOdds(o,d)),S=G.stats,D=PDIR[d];pitchKnow(o.client,P.like);S.pitch=(S.pitch||0)+1;
  G.job.res={win:win,d:d,like:like,c:o.client,n:o.name,t:win?pick(PWIN[d]):PLOSE[d]};
  if(!win){S.pitchRun=0;declineOffer(o.id);HOOK.log("比稿沒中：「"+o.client+"」選了"+PLIKE[like],"bad");return "lost";}
  S.pitchWon=(S.pitchWon||0)+1;S.pitchRun=(S.pitchRun||0)+1;S.pitchBest=Math.max(S.pitchBest||0,S.pitchRun);
  delete o.pitch;o.dir=d;o.pay=round100(o.pay*D.pay);o.minQ+=D.q;Object.keys(o.need).forEach(function(t){o.need[t]=Math.max(1,Math.round(o.need[t]*D.work));});
  HOOK.log("比稿選上了！「"+o.client+"」的"+o.name+"交給我們","good");return acceptOffer(o.id);
}
/* 自動接案和電腦玩家：不看線索，只照客戶個性猜最有可能的 */
function autoPitch(o){var k=G.job.know[o.client],T=PTASTE[o.p]||PTASTE.rel;return placePitch(o.id,k?k[0]:PDIR_K.slice().sort(function(a,b){return T[b]-T[a];})[0]);}

/* ================= 急件 =================
   三個上班日內做完，報酬 ×1.8。趕工時這件案子快三成，做的人每天多累一截 */
var RUSH={pay:1.8,days:3,sp:1.3,fat:20,late:.12},RUSH_NO=["build","event","consult"];
function rushFit(o){return Object.keys(o.need).every(function(t){return dailyOut(t)*2.2>=o.need[t];});}
function rushSpan(){var d=G.dow,n=RUSH.days,l=0;if(d<5&&G.clock<LUNCH_END)n--;while(n>0){l++;d=(d+1)%7;if(d<5)n--;}return l;}
function rushOt(id){var p=jobProj(id);if(!p||!p.rush)return "";p.ot=p.ot?0:1;return "";}
/* 一起趕的人：每種工作最多 3 位（中型案 6 位），不會全公司陪著熬夜 */
function rushTeam(p){
  var l=[];Object.keys(p.need).forEach(function(t){if(needLeft(p,t)<=0)return;l=l.concat(G.staff.filter(function(s){return ROLES[s.role].out===t&&present(s);}).slice(0,p.size?6:3));});return l;
}
var _jPM=projMult;projMult=function(p,t){var m=_jPM(p,t);return p.rush&&p.ot?m*RUSH.sp:m;};
var _jAccept=acceptOffer;acceptOffer=function(id){
  var e=_jAccept(id),P=G.projects,p=P[P.length-1];if(!e&&p&&p.id===id&&p.rush){P.pop();P.unshift(p);}return e;      // 急件直接排到最前面
};

/* ---------- 新案子來的時候，決定它是哪一種 ---------- */
var _jAdd=addOffer;addOffer=function(size,tplId){var n=G.offers.length;_jAdd(size,tplId);if(G.offers.length>n)jobDress(G.offers[n]);};
function jobDress(o){
  var J=G.job,c=clientBy(o.client);if(!J||G.stats.contracts<3||o.bid)return;
  if(!(c&&c.trust>=70)&&chance(o.size?.3:G.stage<2?.1:.03))makePitch(o);if(o.pitch||o.size>1||o.size&&G.stage<2)return;
  if(G.day-J.rushD<12||RUSH_NO.indexOf(o.biz)>=0||!chance(.15)||!rushFit(o))return;
  J.rushD=G.day;o.rush=1;o.pay=round100(o.pay*RUSH.pay);o.days=RUSH.days;o.expire=3;o.minQ=Math.max(20,o.minQ-6);HOOK.log("急件！「"+o.client+"」的"+o.name+"三天內就要，報酬 "+fmtMoney(o.pay),"");HOOK.toast("急件！「"+o.client+"」三天內就要，報酬 "+fmtMoney(o.pay));
}
function hidOdds(p){return clamp(.22+roleSkill("sal",2)*.007+((clientBy(p.client)||{trust:20}).trust)*.003,.1,.95);}      // 業務問得出來的機率
var CHG_P=[.1,.4,.65,.85,0];                 // 每種規模會遇到需求變更的機率；戰略級有自己的里程碑
var _jStart=contractStart;contractStart=function(p,o){
  if(o.dir)p.dir=o.dir;if(o.rush){p.rush=1;p.ot=1;p.days=p.left=rushSpan();}
  if(o.ser){p.ser=o.ser;var s=serOf(o.ser);if(s){s.st="work";s.ref=p.id;}}
  _jStart(p,o);if(p.rush||!G.job)return;
  if(chance(CHG_P[p.size]*(p.size===0&&G.stage>=2?.3:1)*(p.site||p.box||p.pz?.5:1)))p.chg=rand(.3,.7);
  if(!p.ser&&G.stats.contracts>=2&&chance(p.size?.25:.16)){
    var r=chance(hidOdds(p))?"open":chance(.4)?"near":"miss";p.hid={i:irand(0,HIDS.length-1),st:r};
    if(r==="open")hidFound(p);
  }
};

/* ================= 需求變更 ================= */
function chgPick(p){return pick(CHGS.filter(function(c){return (c.o==="any"||p.need[c.o]>0)&&(c.k!=="early"||p.left>=6);}));}
function chgInfo(p,c){
  var d=Math.max(1,Math.ceil(p.days*c.w*.7)),e=Math.max(1,Math.ceil(p.left*.25));
  return {pay:round100(p.pay*c.w*1.15)||100,day:d,cut:round100(p.pay*c.w*.6),early:e,bonus:round100(p.pay*.12)||100,free:4+p.size*2};
}
function chgRaise(p){
  var J=G.job,i=CHGS.indexOf(chgPick(p));p.chg=0;if(i<0)return;p.chgN=1;
  if(J.rule==="ask"&&!p.tm){jobAsk("chg",{p:p.id,i:i},3);return;}
  var a={ref:{p:p.id,i:i}},l=JASK.chg.ch(a),n=J.rule==="pay"||p.tm?0:J.rule==="no"?l.length-1:CHGS[i].k==="early"?0:1,m=l[n].fn();HOOK.log("「"+p.client+"」："+CHGS[i].t+"。"+m,"");
}
JASK.chg={
  title:function(a){return CHGS[a.ref.i].t;},
  text:function(a){var p=jobProj(a.ref.p);return p?"「"+p.client+"」的"+p.name+"做到一半。"+CHGS[a.ref.i].x:"這件案子已經結束了。";},
  ch:function(a){
    var p=jobProj(a.ref.p),c=CHGS[a.ref.i];if(!p||p.phase!=="dev")return [];var I=chgInfo(p,c),pr=p.p==="price";
    if(c.k==="early")return [
      {t:"可以，但是要加錢",sub:"期限提早 "+I.early+" 天，報酬 +"+fmtMoney(I.bonus),fn:function(){p.left-=I.early;p.days-=I.early;p.pay+=I.bonus;return "說好了，期限剩 "+p.left+" 天";}},
      {t:"照原本的日子",sub:"客戶信任 −3",fn:function(){jobTrust(p,-3);return "他說好，然後嘆了一口很長的氣";}}];
    if(c.k==="cut")return [
      {t:"陪他想一個更省的做法",sub:"工作量 −"+pct(c.w*.5)+"，報酬 −"+fmtMoney(I.cut*.6)+"，信任 +"+(I.free-1),fn:function(){jobWork(p,-c.w*.5);p.pay-=Math.round(I.cut*.6/10)*10;jobTrust(p,I.free-1);return "他說沒想到你會站在他那一邊";}},
      {t:"砍掉那一塊",sub:"工作量 −"+pct(c.w)+"，報酬 −"+fmtMoney(I.cut),fn:function(){jobWork(p,-c.w);p.pay-=I.cut;return "案子變小了，兩邊都輕鬆一點";}},
      {t:"照合約做完",sub:"都不變，信任 −4",fn:function(){jobTrust(p,-4);return "他點點頭，把計算機收起來";}}];
    return [
      {t:"可以，這要另外算",sub:"工作量 +"+pct(c.w)+"，報酬 +"+fmtMoney(I.pay)+"，期限 +"+I.day+" 天"+(pr?"，信任 −3（他很看價錢）":""),fn:function(){jobWork(p,c.w);p.pay+=I.pay;p.days+=I.day;p.left+=I.day;if(pr)jobTrust(p,-3);return pr?"他算了三次，還是簽了":"客戶簽了追加單";}},
      {t:"這次幫你做，不收錢",sub:"工作量 +"+pct(c.w)+"，信任 +"+I.free+"，名聲 +",fn:function(){jobWork(p,c.w);var k=jobTrust(p,I.free);k.sat=clamp(k.sat+10,0,100);G.rep=clamp(G.rep+.3+p.size*.2,0,100);return "他到處跟人說你們很好";}},
      {t:"照原本說好的做",sub:"都不變，信任 −"+(p.p==="rel"?8:5),fn:function(){jobTrust(p,p.p==="rel"?-8:-5);return "他說沒關係，語氣有一點有關係";}}];
  }
};

/* ================= 沒說出口的需求 =================
   st：open 問出來了、near 差一點、miss 完全沒發現、do 做進去、no 照合約 */
var HID_W=.1,HID_PAY=.18;
function hidFound(p){
  var J=G.job;p.hid.st="open";HOOK.log("業務多聊了幾句，發現「"+p.client+"」有話沒說出口","");
  if(J.pop<jobCap())jobAsk("hid",{p:p.id},3);
}
function hidBonus(p){return Math.max(100,round100(p.pay*HID_PAY));}
function hidDo(id,yes){var p=jobProj(id);if(!p||!p.hid||p.hid.st!=="open")return "";p.hid.st=yes?"do":"no";if(yes)jobWork(p,HID_W);return "";}
function askCost(p){return Math.max(100,round100(p.pay*.01));}
function hidAsk(id){              // 再問一次：花一點錢請他吃飯
  var p=jobProj(id);if(!p||!p.hid||p.hid.st!=="near")return "";var c=askCost(p);if(G.money<c)return "資金不足";addMoney(-c,"event");p.hid.st="open";return "";
}
JASK.hid={
  title:function(){return "他有一件事沒說出口";},
  text:function(a){var p=jobProj(a.ref.p);return p&&p.hid?"業務跟「"+p.client+"」多聊了一會兒。"+HIDS[p.hid.i].h:"這件案子已經結束了。";},
  ch:function(a){
    var p=jobProj(a.ref.p);if(!p||!p.hid||p.hid.st!=="open")return [];
    return [{t:HIDS[p.hid.i].d,sub:"工作量 +"+pct(HID_W)+"，品質夠好的話，他會多給大約 "+fmtMoney(hidBonus(p)),fn:function(){hidDo(p.id,true);return "加進去了，先不要告訴他";}},
      {t:"先照合約做",sub:"工作量不變",fn:function(){hidDo(p.id,false);return "記在本子上了";}}];
  }
};

/* ================= 連載客戶 =================
   G.job.ser 每一筆是 {id 故事, c 客戶, ep 第幾集, pick 回答, st wait／offer／work, due 哪天出現, miss 沒做好幾次, ref 案子編號} */
function serDef(id){return SERIAL.filter(function(x){return x.id===id;})[0]||null;}
function serOf(id){return G.job.ser.filter(function(x){return x.id===id;})[0]||null;}
function serEp(s,ep){var D=serDef(s.id);return ep<2?D.e[ep]:D[s.pick||"a"][ep-2];}
function serStart(){
  var J=G.job,used=J.ser.concat(J.done).map(function(x){return x.id;}),l=SERIAL.filter(function(x){return used.indexOf(x.id)<0;});if(J.ser.length>=(G.stage?2:1))return null;
  if(!l.length)l=SERIAL.filter(function(x){return !J.ser.concat(J.done).some(function(d){return d.id===x.id&&(d.st||d.ok);});});if(!l.length)return null;      // 全部看過之後，中斷的故事會換一位客戶再來
  var D=pick(l),n,g=0;do{n=pick(CLIENT_A)+D.suf;}while(clientBy(n)&&g++<20);
  var s={id:D.id,c:n,ep:0,pick:"",st:"wait",due:G.day+irand(4,9),miss:0,ref:0};J.ser.push(s);J.serD=G.day;return s;
}
/* 找一種公司現在做得來的案子：先找故事指定的，再找自己那一行的 */
function serTpl(s,size){
  function can(t){return t&&!t.ind&&t.sizes.indexOf(size)>=0&&tplOpen(t)&&Object.keys(t.need).every(function(o){return G.staff.some(function(x){return ROLES[x.role].out===o;});});}
  var D=serDef(s.id),j=D.job,l=[];if(G.co==="soft"||!bizKeys().length)l=[j[s.ep]].concat(j).map(function(id){return TPL[id];}).filter(can);
  if(!l.length)l=shuffle(CONTRACT_TYPES.filter(function(t){return t.biz&&can(t);}));if(!l.length)l=j.map(function(id){return TPL[id];}).filter(can);if(!l.length)l=shuffle(CONTRACT_TYPES.filter(can));
  return l[0]||null;
}
function serOffer(s){
  var want=[0,0,1,1][s.ep]+(G.stage>=4?1:0),t=null,size=want;for(;size>=0;size--){if(CSIZE[size].room>meetingLv()||CSIZE[size].stage>G.stage)continue;t=serTpl(s,size);if(t)break;}
  if(!t){s.due=G.day+14;return null;}
  var n=G.offers.length;_jAdd(size,t.id);var o=G.offers[n];if(!o){s.due=G.day+14;return null;}
  var c=clientBy(s.c);o.client=s.c;o.ind=c?c.ind:indOf(s.c);if(c)o.p=c.p;o.bid=0;delete o.rv;o.pay=round100(o.pay*(1.1+s.ep*.05)*(s.ep>1&&s.pick==="a"?1.15:1));o.expire=21;o.ser=s.id;G.offers.unshift(G.offers.pop());
  s.st="offer";s.ref=o.id;HOOK.log("「"+s.c+"」"+(s.ep?"又":"")+"來找你了（"+serDef(s.id).name+" 第 "+(s.ep+1)+" 集）","good");return o;
}
function serMiss(s){
  s.miss++;if(s.miss<3){s.st="wait";s.due=G.day+irand(28,42);HOOK.log("「"+s.c+"」說沒關係，過一陣子再來找你","");return;}
  serEnd(s,0);HOOK.log("後來「"+s.c+"」沒有再聯絡，故事停在第 "+(s.ep+1)+" 集","bad");
}
function serEnd(s,ok){var J=G.job;J.ser.splice(J.ser.indexOf(s),1);J.done.push({id:s.id,c:s.c,ep:s.ep,pick:s.pick,ok:ok,y:G.year});}
function serNext(s,p,good){
  if(!good){HOOK.log("「"+s.c+"」這次不太滿意","bad");serMiss(s);return;}
  s.miss=0;s.ep++;s.st="wait";s.due=G.day+irand(60,80);s.ref=0;jobTrust(p,8);
  if(s.ep===2){s.st="ask";jobAsk("serq",{s:s.id},7,true);return;}
  if(s.ep<4){jobAsk("sere",{s:s.id,e:s.ep-1},7,true);return;}
  var c=jobTrust(p,20),D=serDef(s.id),m=Math.max(100,Math.round(p.pay*.03/10)*10);c.maint={m:m,left:24};G.stats.serOk=(G.stats.serOk||0)+1;G.rep=clamp(G.rep+3,0,100);
  if(s.pick==="b")G.bdim.soc=clamp(G.bdim.soc+4,0,100);else G.brand=clamp(G.brand+3,0,100);
  mor(3);chron("陪「"+s.c+"」走完了「"+D.name+"」","deal");serEnd(s,1);jobAsk("serf",{s:s.id,c:s.c,k:s.pick||"a",m:m},7,true);
}
JASK.sere={title:function(a){return serDef(a.ref.s).name+"・第 "+(a.ref.e+1)+" 集";},text:function(a){var s=serOf(a.ref.s);return s?"「"+s.c+"」的案子做好了。"+serEp(s,a.ref.e).o:"這個故事已經結束了。";},ch:function(){return [{t:"下次見",sub:"大約一季之後，他會再來找你",fn:function(){return "";}}];}};
JASK.serq={title:function(a){return serDef(a.ref.s).q.t;},text:function(a){var s=serOf(a.ref.s);return s?"「"+s.c+"」："+serDef(s.id).e[1].o+serDef(s.id).q.x:"這個故事已經結束了。";},
  ch:function(a){var s=serOf(a.ref.s);if(!s||s.st!=="ask")return [];return ["a","b"].map(function(k){var q=serDef(s.id).q[k];return {t:q[0],sub:q[1],fn:function(){
    s.pick=k;s.st="wait";s.due=G.day+irand(60,80);if(k==="b"){var c=addClient(s.c,0);c.trust=clamp(c.trust+15,0,100);}return k==="a"?"他說：「好，那我試試看！」":"他說：「嗯，我也是這樣想的。」";}};});}};
JASK.serf={title:function(a){return serDef(a.ref.s).name+"・完";},text:function(a){return "「"+a.ref.c+"」的故事到這裡告一段落。"+serDef(a.ref.s).fin[a.ref.k];},
  ch:function(a){return [{t:"謝謝你們一路找我們",sub:"簽下兩年維護合約，每月 "+fmtMoney(a.ref.m)+"，全公司士氣 +3",fn:function(){return "他說：「有空來坐，不收錢。」";}}];}};

/* ================= 收不到的尾款 ================= 規則在 sys-real.js 的 debtHold */
JASK.debt={
  title:function(a){return "「"+a.ref.c+"」又說再等等";},
  text:function(a){var r=debtOf(a.ref.c);return r?"尾款 "+fmtMoney(r.v)+" 已經拖第二次了。電話那頭說：「老闆不在。」但你聽得到老闆的聲音。":"這筆錢已經收到了。";},
  ch:function(a){
    var r=debtOf(a.ref.c),c=clientBy(a.ref.c);if(!r)return [];
    return [{t:"慢慢催",sub:"再等 28 天，八成會付",fn:function(){r.q=0;r.w=1;r.d=G.day+DEBT.wait;return "每週三打一次電話";}},
      {t:"打折結清",sub:"現在就收 "+fmtMoney(r.v*DEBT.cut),fn:function(){addMoney(Math.round(r.v*DEBT.cut),"contract");G.recv.splice(G.recv.indexOf(r),1);return "錢馬上進來了";}},
      {t:"請法務寄信",sub:"九成收得到，客戶信任 −"+DEBT.lawTrust,fn:function(){r.q=0;r.law=1;r.d=G.day+DEBT.lawDay;if(c)c.trust=clamp(c.trust-DEBT.lawTrust,0,100);return "信寄出去了";}}];
  }
};

/* ================= 結案 ================= */
var _jPaid=contractPaid;contractPaid=function(p,pay,q,late){
  var good=q>=p.minQ,S=G.stats,H=p.hid;
  if(p.rush){if(late){var cut=Math.round(pay*Math.min(.6,late*RUSH.late)/10)*10;pay-=cut;G.rep=clamp(G.rep-1,0,100);HOOK.log("急件遲到，「"+p.client+"」少付 "+fmtMoney(cut),"bad");}else S.rushOk=(S.rushOk||0)+1;}
  var r=_jPaid(p,pay,q,late);
  if(p.dir&&good&&!late){if(p.dir==="bold"){G.rep=clamp(G.rep+.6+p.size*.5,0,100);G.brand=clamp(G.brand+.4+p.size*.3,0,100);}if(p.dir==="safe")jobTrust(p,3);}
  if(H&&H.st==="do"){
    if(good){var b=hidBonus(p);r+=b;S.hidOk=(S.hidOk||0)+1;jobTrust(p,6);HOOK.log("「"+p.client+"」："+HIDS[H.i].y+"（驚喜獎金 "+fmtMoney(b)+"）","good");}
    else{jobTrust(p,2);HOOK.log("「"+p.client+"」看得出你們有心，只是成果差了一點","");}
  }else if(H&&(H.st==="miss"||H.st==="near")){var c=clientBy(p.client);if(c)c.sat=clamp(c.sat-4,0,100);HOOK.log("交件之後才聽說「"+p.client+"」的事："+HIDS[H.i].h,"");}
  var s=p.ser&&serOf(p.ser);if(s)serNext(s,p,good&&late<=3);
  else if(good&&S.contracts>=3&&G.job.serD+70<=G.day&&chance(.3))serStart();
  return r;
};

/* ================= 每天 ================= */
function jobDay(wk){
  var J=G.job;if(!J)return;if(G.dow===6)J.pop=0;
  J.todo.slice().forEach(function(a){if(a.until<=G.day)jobDo(a.id,0);});
  G.projects.forEach(function(p){
    if(p.kind!=="contract")return;
    if(wk&&p.rush&&p.ot&&p.phase==="dev"&&!p.hold)rushTeam(p).forEach(function(s){s.fat=clamp(s.fat+RUSH.fat,0,100);s.mor=clamp(s.mor-1,0,100);});
    if(!wk||!(p.chg>0)||p.phase!=="dev"||p.hold)return;var f=projDone(p)/projTotal(p);
    if(f>=.85)p.chg=0;else if(f>=p.chg&&(J.rule!=="ask"||J.pop<jobCap()))chgRaise(p);
  });
  J.ser.slice().forEach(function(s){
    if(s.st==="wait"&&s.due<=G.day)serOffer(s);
    else if(s.st==="offer"&&!G.offers.some(function(o){return o.id===s.ref;}))serMiss(s);
    else if(s.st==="work"&&!jobProj(s.ref))serMiss(s);      // 放棄或被取消
  });
  ACH_JOB.forEach(function(a){if(!G.ach[a[0]]&&a[3]())unlock(a[0]);});
}
var _jExtDay=extDay;extDay=function(wk){_jExtDay(wk);jobDay(wk);memoClear();};
ACH_JOB.forEach(function(a){ACH.push([a[0],a[1],a[2],0]);});

/* ================= 存檔 ================= */
SAVE_VER=6;
var _jDefaults=stateDefaults;stateDefaults=function(){var o=_jDefaults();o.job={todo:[],nid:1,pop:0,rule:"ask",know:{},ser:[],done:[],rushD:-99,serD:-99,res:null};return o;};
var _jMigrate=migrate;migrate=function(o){
  var isO=function(x){return !!x&&typeof x==="object"&&!Array.isArray(x);},num=function(v,d){return typeof v==="number"&&isFinite(v)?v:d;};
  if(!isO(o.job))delete o.job;else{["todo","ser","done"].forEach(function(k){if(!Array.isArray(o.job[k]))o.job[k]=[];});if(!isO(o.job.know))o.job.know={};}
  o=_jMigrate(o);var J=o.job,D=function(k){return PDIR_K.indexOf(k)>=0;};
  ["nid","pop","rushD","serD"].forEach(function(k){J[k]=num(J[k],k==="nid"?1000:k==="pop"?0:-99);});if(!CHG_RULE[J.rule])J.rule="ask";
  Object.keys(J.know).forEach(function(n){var l=J.know[n];if(!Array.isArray(l)||!D(l[0])||!D(l[1]))delete J.know[n];});
  J.ser=J.ser.filter(function(s){return isO(s)&&serDef(s.id)&&typeof s.c==="string"&&s.ep>=0&&s.ep<4&&["wait","offer","work","ask"].indexOf(s.st)>=0;});
  J.ser.forEach(function(s){s.due=num(s.due,o.day);s.miss=num(s.miss,0);if(["a","b"].indexOf(s.pick)<0)s.pick="";});
  J.done=J.done.filter(function(s){return isO(s)&&serDef(s.id)&&typeof s.c==="string";});
  J.todo=J.todo.filter(function(a){
    if(!isO(a)||!JASK[a.kind]||!isO(a.ref))return false;a.until=num(a.until,o.day+1);
    return a.kind==="chg"?!!CHGS[a.ref.i]:a.kind==="hid"||a.kind==="debt"||a.kind==="tm"?true:!!serDef(a.ref.s)&&(a.kind!=="sere"||a.ref.e>=0&&a.ref.e<4)&&(a.kind!=="serf"||!!serDef(a.ref.s).fin[a.ref.k]);
  });
  J.ser.forEach(function(s){if(s.st==="ask"&&!J.todo.some(function(a){return a.kind==="serq"&&a.ref.s===s.id;}))J.todo.push({id:J.nid++,kind:"serq",ref:{s:s.id},until:o.day+3});});
  o.offers.forEach(function(x){var P=x.pitch;if(P&&!(isO(P)&&Array.isArray(P.like)&&D(P.like[0])&&Array.isArray(P.clue)))delete x.pitch;if(x.ser&&!J.ser.some(function(s){return s.id===x.ser;}))delete x.ser;});
  o.projects.forEach(function(p){if(p.hid&&!(isO(p.hid)&&HIDS[p.hid.i]))delete p.hid;if(p.ser&&!J.ser.some(function(s){return s.id===p.ser;}))delete p.ser;if(p.chg!==undefined)p.chg=num(p.chg,0);});
  o.v=SAVE_VER;return o;
};
