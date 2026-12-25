"use strict";
/* ================= 聖誕節：規則 =================
   G.xm：y 今年（第幾年的十二月）、op 打開了哪幾格、show 剛打開的那一格、ask 那一格還沒選的、mk 市集、pt 派對、gf 交換禮物、room 收到的禮物、
   np 神秘客戶、eve 講過的平安夜故事、sn 雪球大戰、free 免費家具、half 半價券、candle 蠟燭、scarf 誰戴圍巾、bk 今年最好和最壞的一天、st 累計。
   十二月以外只有「記帳」和「牆上的信」會動。所有的抽籤都在 own() 裡，不影響其他系統。 */
var XM_LAST=28,XM_EVE=24;
function xmOn(){return !!(G&&G.xm&&!G.demo&&G.month===12);}
function xmNew(y){return {y:y,op:[],show:null,ask:null,mk:null,pt:null,gf:null,sn:null};}
/* 明天是幾月幾日：每天結算完就先準備好隔天早上的事 */
function morrow(){var d=G.dom+1,m=G.month,y=G.year;if(d>MONTH_DAYS){d=1;if(++m>12){m=1;y++;}}return {d:d,m:m,y:y};}
function xmTruce(){return !!(G&&G.month===12&&(G.dom===24||G.dom===25));}
function xmYears(s){return Math.max(0,(G.day-s.hired)/(MONTH_DAYS*12));}
function xmGiveFurn(id){G.xm.free[id]=(G.xm.free[id]||0)+1;return "免費的「"+BD.ITEMS[id].name+"」";}
function xmFurnPick(){var l=Object.keys(BD.ITEMS).filter(function(k){return BD.ITEMS[k].xm&&k!=="x_tree";});return pick(l);}

/* ---------- 月曆 ---------- */
function xmCan(d){return xmOn()&&d>=1&&d<=24&&G.dom>=d&&G.xm.op.indexOf(d)<0;}
function xmOpen(d){
  d=+d;if(!xmOn())return "十二月才有";if(!XCAL[d])return "";if(G.xm.op.indexOf(d)>=0)return "這一格開過了";if(G.dom<d)return "還沒到 "+d+" 日";
  var X=G.xm,C=XCAL[d];if(C.k==="sock2"&&X.op.indexOf(5)<0)return "另一隻襪子還沒找到，先打開 5 日那一格";
  X.op.push(d);X.ask=null;kitStat("xop");
  own(function(){var r=XOP[C.k]?XOP[C.k](C):null;if(C.f)kitFx(C.f);X.show={d:d,x:r&&r.x||C.x||"",n:[kitHint(C.f),r&&r.n].filter(Boolean).join("・")};if(r&&r.ask)X.ask={d:d,k:C.k,o:r.o||0};});
  memoClear();kitAchs();return "";
}
var XOP={
  wish:function(){
    var s=pick(G.staff);if(!s)return {x:"願望卡是空白的。公司還沒有員工，你在上面寫了自己的名字。"};
    return {x:s.name+"的願望卡："+XWISH[s.goal][0],ask:1,o:s.id};
  },
  card:function(){var c=G.clients.slice().sort(function(a,b){return b.done-a.done;})[0];if(!c){G.rep=clamp(G.rep+1,0,100);return {x:"卡片上寫著「給未來的合作夥伴」。看起來是印錯的，但是你把它收起來了。",n:"名聲 +1"};}c.trust=clamp(c.trust+5,0,100);return {x:"「"+c.name+"」寄來的卡片。裡面只有一句：「今年有你們，比較不累。」",n:c.name+"的信任 +5"};},
  sock1:function(){return null;},
  cake:function(){return {x:"一盒還沒組裝的薑餅屋。屋頂要做成什麼顏色，由你決定。做好會擺在大門口，一直到月底。",ask:1};},
  photo:function(){if(!G.flags.xmPhoto){G.flags.xmPhoto=1;chron("找到一張開業第一天的照片：沒有客戶，但是有椅子","stage");return {x:XPHOTO,n:"公司年表多了一頁"};}return {x:"還是去年那一張照片。今年再看，才發現桌上有兩個杯子。",n:"士氣 +1",y:mor(1)};},
  scarf:function(){var l=G.staff.filter(present),s=pick(l.length?l:G.staff);if(!s)return {x:"一條紅色的圍巾，先掛在門口。"};G.xm.scarf={id:s.id,y:G.year};s.mor=clamp(s.mor+6,0,100);return {x:"大家抽籤，"+s.name+"抽到了紅圍巾。他說要戴到春天。",n:s.name+"的士氣 +6"};},
  fruit:function(){charAdd("supply",3);return {n:"老周關係 +3"};},
  half:function(){G.xm.half=1;return {n:"下一件家具半價"};},
  candle:function(){G.xm.candle=Math.min(3,G.xm.candle+1);return {n:"蠟燭 "+G.xm.candle+" 根，遇到停電可以用"};},
  rival:function(){var r=pick(G.rivals);if(!r)return {x:"一張沒有署名的賀卡。"};return {x:r.name+"寄來一張賀卡。裡面寫：「"+pick(XTEXT.rival)+"」",ask:1,o:r.name};},
  push:function(){G.xm.push=G.day;memoClear();return {n:"今天產出 +10%"};},
  parcel:function(){return {x:XTEXT.parcel,ask:1};},
  alum:function(){var a=pick(G.alumni);if(!a){mor(1);return {x:"門口多擺了一張椅子，說是給以後的校友坐的。大家都笑了。",n:"士氣 +1"};}return {x:"以前的"+ROLES[a.role].name+" "+a.name+"路過，上來坐了一下。他看著自己以前的位子說：「椅子換了。」",ask:1,o:G.alumni.indexOf(a)};},
  letter:function(){G.xm.letter=1;return {n:"以後每個月士氣 +0.2"};},
  box:function(){var n=0;G.projects.forEach(function(p){if(p.qn>0){addQ(p,2);n++;}});return {n:n?"進行中的 "+n+" 件工作，品質 +2":"手上沒有工作，感謝信先貼起來"};},
  snow:function(){return {n:"可以打雪球大戰了"};},
  book:function(){var B=G.xm.bk;if(!B||!B.hi)return {x:"帳本才剛開始寫，明年再來看。"};mor(1);return {x:"今年最賺錢的一天是 "+B.hi[1]+" 月 "+B.hi[2]+" 日，多了 "+fmtMoney(B.hi[0])+"。最慘的一天是 "+B.lo[1]+" 月 "+B.lo[2]+" 日"+(B.lo[0]<0?"，少了 "+fmtMoney(-B.lo[0]):"，也還有 "+fmtMoney(B.lo[0]))+"。兩天的晚上，大家都有回家。",n:"士氣 +1"};},
  hint:function(){return {x:XHINT[Math.min(XHINT.length-1,G.xm.np.st)]};},
  sock2:function(){
    var X=G.xm,st=G.stage,u=2+Math.min(1,st*.25),m=Math.round(u*festU());addMoney(m,"fest");G.research.rp+=20*(1+st);kitStat("xsock");
    var f=G.stats.xsock===1?"x_tree":xmFurnPick(),t=xmGiveFurn(f);
    return {x:"右腳。兩隻襪子放在一起，裡面就有東西了。"+(st>=4?"箱子很大，三個人才搬得動。上面寫：「你們今年很努力，我們在天上都有看到。」":"盒子不大，但是包得很仔細。上面寫：「慢慢來，明年還有。」"),n:"+"+fmtMoney(m)+"、研究點數 +"+20*(1+st)+"、"+t};
  }
};
/* 要選的那幾格：[選項, 說明, 做法] */
function xmChoices(){
  var A=G.xm&&G.xm.ask;if(!A)return [];var s,r,a;
  if(A.k==="wish"){s=findStaff(A.o);if(!s)return [["好","",function(){return "他已經離開了，願望卡先收著";}]];var w=XWISH[s.goal],c=Math.round(w[2]*festU());return [[w[1],(c?"花 "+fmtMoney(c)+"，":"")+s.name+"的士氣 +12",function(){if(c)addMoney(-c,"event");s.mor=clamp(s.mor+12,0,100);s.raise=G.day;return s.name+"的願望實現了";}],["先記在心裡","士氣 +2",function(){s.mor=clamp(s.mor+2,0,100);return "你把卡片放進抽屜最上面";}]];}
  if(A.k==="cake")return XROOFS.map(function(q,i){return [q[0],"",function(){G.xm.cake={y:G.year,c:i};VSDIRTY();return "薑餅屋擺在大門口了";}];});
  if(A.k==="rival"){r=G.rivals.filter(function(x){return x.name===A.o;})[0];if(!r)return [["收起來","",function(){return "";}]];return [["認真寫一封回信","關係 +8",function(){relAdd(r,8);return "他們的櫃台說，那封信貼在牆上";}],["回送一箱橘子","花 "+fmtMoney(.2*festU())+"，關係 +12",function(){addMoney(-Math.round(.2*festU()),"event");relAdd(r,12);return "三天後，他們回送了一箱更大的";}],["不回信","關係 −3",function(){relAdd(r,-3);return "卡片放在桌上，一直放到明年";}]];}
  if(A.k==="parcel")return [["送回去","名聲 +1",function(){G.rep=clamp(G.rep+1,0,100);return "對方打開以後，請你們吃了裡面的餅乾";}],["留下來打開","拿到一件聖誕家具，社會形象 −1",function(){G.bdim.soc=clamp(G.bdim.soc-1,0,100);return "裡面是"+xmGiveFurn(xmFurnPick());}]];
  if(A.k==="alum"){a=G.alumni[A.o];if(!a)return [["好","",function(){return "";}]];return [["問他要不要回來","兩週內都在應徵名單上",function(){xmBack(a);return a.name+"說：「我想一下。」他沒有把椅子推回去";}],["一起吃晚飯","士氣 +2",function(){mor(2);return "吃到最後，沒有人記得他已經離職了";}]];}
  return [];
}
function xmPick(i){var c=xmChoices()[+i];if(!c)return "";var t=own(function(){return c[2]();})||"";if(G.xm.show)G.xm.show.r=t;G.xm.ask=null;memoClear();kitAchs();return "";}
function VSDIRTY(){if(typeof VS!=="undefined")VS.key="";}
function xmBack(a){var c=newStaff(a.role,clamp(a.skill+irand(1,5),20,95),{age:clamp((a.age||32),24,60)});c.id=-(9500000+G.day*20);c.name=a.name;c.alum=1;fillStaff(c);c.mor=85;c.saga=G.day+14;G.cands.unshift(c);}

/* ---------- 市集 ---------- */
function mkOk(){return xmOn()&&G.stage>=2;}
function mkPair(k){return XSTALL[k].biz.some(function(b){return b==="soft"?G.co==="soft":!!bizL(b);});}
function mkCost(ks){return Math.round(sum(ks,function(k){return XSTALL[k].set;})*festU());}
/* 交給員工挑：配對的、去年賣得好的先選 */
function mkAuto(){return XSTALL_KEYS.slice().sort(function(a,b){function v(k){var S=XSTALL[k];return S.day*27*(mkPair(k)?1.3:1)*(G.xm.best===k?1.15:1)-S.set;}return v(b)-v(a);}).slice(0,3);}
function mkOpen(ks){
  ks=(ks||[]).filter(function(k,i,a){return XSTALL[k]&&a.indexOf(k)===i;});if(!mkOk())return G.stage<2?"中型企業才能擺攤":"十二月才能擺攤";if(G.xm.mk)return "攤位已經擺好了";if(ks.length!==3)return "要選 3 個攤位";
  var c=mkCost(ks);if(G.money<c)return "資金不足，需要 "+fmtMoney(c);addMoney(-c,"event");
  var M=G.xm.mk={d0:G.day,cost:c,inc:0,vis:0,st:{},say:"攤位擺好了，明天早上開始。"};ks.forEach(function(k){M.st[k]={p:1,c:1,inc:0,vis:0,w:-1};});kitStat("xmk");kitDrop("xmk");HOOK.log("聖誕市集開張："+ks.map(function(k){return XSTALL[k].n;}).join("、"),"good");VSDIRTY();return "";
}
function mkWeek(){return Math.floor((G.dom-1)/7);}
function mkSet(k,f,v){
  var M=G.xm.mk,s=M&&M.st[k];v=+v;if(!s||!(f==="p"?XPRICE:XCREW)[v])return "";if(s[f]===v)return "";if(s.w===mkWeek()&&s.wf!==f)return "這一週已經調整過了，下週一再說";if(s.w===mkWeek()&&s.wf===f)return "這一週已經調整過了，下週一再說";
  s[f]=v;s.w=mkWeek();s.wf=f;return "";
}
function mkWx(S){return G.wx==="cold"?S.wx.snow||S.wx.cold||1:S.wx[G.wx]||1;}
function mkDay(){
  var M=G.xm.mk,ks=Object.keys(M.st),crowd=1,say="";if(M.st.sign&&!(M.st.sign.off>=G.day))crowd=1.5;
  ks.forEach(function(k){
    var S=XSTALL[k],s=M.st[k],P=XPRICE[s.p],C=XCREW[s.c],n=G.day-M.d0;if(S.late&&n<S.late)return;
    var v=S.day*mkWx(S)*(k==="sign"?1:Math.min(1.25,1+(crowd-1)*.5))*(mkPair(k)?1.3:1)*(G.xm.best===k?1.15:1)*(S.prod?.8+mkGoods()*.05:1)*rand(.85,1.15),inc=Math.round((v*P[1]*P[2]*C[1]-.006*C[2])*festU()),vis=Math.round((30+G.stage*18+G.brand)*mkWx(S)*P[2]*crowd*rand(.8,1.2)*(k==="hut"?.4:1));
    if(k==="sign"&&s.c===0&&chance(.14)){s.off=G.day;G.bdim.like=clamp(G.bdim.like-.6,0,100);say="排隊的人吵起來了，藝人簽名今天提早收攤。人手不夠，隊伍太長。";return;}
    s.inc+=inc;s.vis+=vis;M.inc+=inc;M.vis+=vis;addMoney(inc,inc>0?"fest":"event");if(S.like)G.bdim.like=clamp(G.bdim.like+S.like,0,100);if(S.rep)G.rep=clamp(G.rep+S.rep,0,100);
  });
  if(!say){var k=pick(ks);say=XSTALL[k].x;}M.say=say;
}
function mkGoods(){var l=G.products.filter(function(p){return p.status==="live";}).map(function(p){return p.score;});return l.length?Math.max.apply(null,l):4;}
function mkEnd(){
  var M=G.xm.mk;if(!M)return;var ks=Object.keys(M.st).sort(function(a,b){return M.st[b].inc-M.st[a].inc;}),b=ks[0],net=M.inc-M.cost;G.xm.best=b;G.stats.xmkBest=Math.max(G.stats.xmkBest||0,net);if(net>0)kitStat("xmkWin");
  kitTell({kick:"聖誕市集・最後一天",title:"收攤了",text:"燈一盞一盞關掉，剩下最後一個客人，還在問還有沒有。\n今年一共來了 "+fmtNum(M.vis)+" 個人，賣了 "+fmtMoney(M.inc)+"，扣掉擺攤的 "+fmtMoney(M.cost)+"，"+(net>=0?"賺了 ":"少了 ")+fmtMoney(Math.abs(net))+"。\n最受歡迎的是「"+XSTALL[b].n+"」，已經有人在問明年還會不會來。",note:"明年再擺「"+XSTALL[b].n+"」，老客人會回來，收入 +15%",ic:"cart",tone:"#fdeedd",snd:"xm_market"});
  G.xm.mk.end=1;HOOK.log("聖誕市集結束，"+(net>=0?"賺了 ":"少了 ")+fmtMoney(Math.abs(net)),net>=0?"good":"");
}

/* ---------- 派對 ---------- */
function ptCost(b){return Math.round(XBUD[b][1]*festU());}
function ptAward(){var a=G.staff.slice(),l=[];function t(f){var s=a.filter(function(x){return l.indexOf(x.id)<0;}).sort(f)[0];if(s)l.push(s.id);}t(function(x,y){return y.skill-x.skill;});t(function(x,y){return x.mor-y.mor;});t(function(x,y){return y.hired-x.hired;});return l;}
function ptPlan(o){
  if(!xmOn())return "十二月才能辦";if(G.xm.pt&&G.xm.pt.done)return "今年已經辦過了";if(G.dom>23)return "來不及了，明年早一點準備";if(!XTHEMES[o.th]||!XBUD[o.bd])return "先選主題和預算";
  var pr=(o.pr||[]).filter(function(k,i,a){return XPROGS[k]&&a.indexOf(k)===i;});if(pr.length!==3)return "要排 3 個節目";if(G.money<ptCost(o.bd))return "資金不足，需要 "+fmtMoney(ptCost(o.bd));
  G.xm.pt={th:o.th,bd:+o.bd,pr:pr,aw:o.aw&&o.aw.length?o.aw.slice(0,3):ptAward(),day:Math.max(17,G.dom),done:0};kitDrop("xpt");return "";
}
function ptAuto(){var k=Object.keys(XTHEMES),t=k[(G.year+G.staff.length)%k.length],g=XTHEMES[t].good,pr=["speech","band","prize"];if(g&&pr.indexOf(g)<0){var at=XPROGS[g].at[0];pr[at]=g;}return {th:t,bd:G.money>ptCost(1)*20?1:0,pr:pr};}
function ptRun(){
  var P=G.xm.pt,B=XBUD[P.bd],T=XTHEMES[P.th],m=0,fat=-4,tx=[T.x],nt=[];if(!P||P.done)return;P.done=1;addMoney(-ptCost(P.bd),"event");
  P.pr.forEach(function(k,i){
    var R=XPROGS[k],ok=R.at.indexOf(i)>=0,v;if(k==="song")ok=chance(.5);v=k==="song"?(ok?3:-2):R.mor*(ok?1:.15);
    if(ok&&k==="band"&&!G.staff.some(function(s){return HOBBIES[s.hobby]==="樂團"||has(s,"social");})){tx.push("員工樂團：沒有人真的會樂器，所以是走音版。唱到第二句，全場都在幫忙唱。");m+=1.2;return;}
    tx.push(R.n+"："+(ok||!R.no?R.ok:R.no));m+=v;if(R.fat)fat+=R.fat;
    if(k==="talent"&&ok){var s=pick(G.staff);if(s){s.pot=Math.min(99,s.pot+6);s.pot=Math.max(s.pot,s.skill);tx.push("沒有人知道"+s.name+"會這個。（"+s.name+"的潛力 +6）");}}
    if(k==="guess"&&ok)G.staff.forEach(function(s){if(xmYears(s)<1)s.mor=clamp(s.mor+4,0,100);});
    if(k==="wish"&&ok){var l=shuffle(G.staff.slice()).slice(0,3);if(l.length)tx.push(l.map(function(s){return s.name+"寫的是「"+GOALS[s.goal]+"」";}).join("，")+"。");}
    if(k==="film"&&ok){var c=G.chron.length&&G.chron[G.chron.length-1];if(c)tx.push("影片的最後一段是：「"+c.t+"」。");}
    if(k==="award"){var a=P.aw.map(findStaff).filter(Boolean);a.forEach(function(s){s.mor=clamp(s.mor+(ok?12:6),0,100);});if(a.length)nt.push(a.map(function(s){return s.name;}).join("、")+"得獎，士氣大漲");}
  });
  if(P.pr.indexOf(T.good)>=0)m+=1.5;m=Math.round(m*B[2]*10)/10;P.score=m;m=clamp(m,-3,9);mor(m);G.staff.forEach(function(s){s.fat=clamp(s.fat+fat,0,100);});G.stats.xptBest=Math.max(G.stats.xptBest||0,P.score);kitStat("xpt");
  nt.unshift("士氣 "+(m>=0?"+":"−")+Math.abs(m),"疲勞 −"+-fat);
  kitTell({kick:"聖誕派對",title:T.n,text:tx.join("\n"),note:nt.join("・"),good:1,ic:"heart",tone:"#fbe3e6",snd:"xm_choir",ok:P.score>=7?"大家都不想回家":"收拾一下，回家了"});HOOK.log("聖誕派對「"+T.n+"」結束了，士氣 "+(m>=0?"+":"−")+Math.abs(m),"good");
}

/* ---------- 交換禮物 ---------- */
function gfScore(s,g){
  var v=1;s.traits.forEach(function(t){v+=g.tr&&g.tr[t]||0;});v+=g.go&&g.go[s.goal]||0;v+=g.ho&&g.ho[HOBBIES[s.hobby]]||0;
  if(g.old)v+=xmYears(s)>=3?g.old:-1;if(g.dud&&!has(s,"social"))v-=3;return v;
}
function gfDraw(){if(!xmOn()||G.xm.gf||!G.staff.length)return "";var s=pick(G.staff);G.xm.gf={to:s.id,g:"",done:0};return "";}
/* 對方的提示：不直接說答案 */
function gfClue(s){return "興趣是"+HOBBIES[s.hobby]+"，心裡想的是「"+GOALS[s.goal]+"」"+(s.traits.length?"，大家說他"+s.traits.map(function(t){return "是"+TRAITS[t].name;}).join("、"):"")+"。"+(xmYears(s)>=1?"在公司 "+Math.floor(xmYears(s))+" 年了。":"今年才來的。");}
function gfGive(id){
  var F=G.xm.gf,g=XGIFT.filter(function(x){return x.id===id;})[0];if(!xmOn()||!F)return "";if(F.done)return "今年已經送過了";if(!g)return "選一樣禮物";var s=findStaff(F.to);if(!s){G.xm.gf=null;return "他已經離開公司了，重新抽一次";}
  return own(function(){
    var v=gfScore(s,g),t=v>=4?2:v>=2?1:0,x=g.dud&&!has(s,"social")?XGIFT_EMPTY:t?g.x:pick(XGIFT_BAD),b=pick(XGIFT.filter(function(q){return q.id!=="off"&&q.id!=="empty"||chance(.15);}));
    F.done=1;F.g=id;F.sc=t;s.mor=clamp(s.mor+[3,9,16][t],0,100);if(t===2)s.raise=G.day;if(id==="off")s.fat=clamp(s.fat-25,0,100);if(id==="note"&&t===2)G.stats.xnote=1;if(t===2)kitStat("xgift");kitStat("xgf");
    G.xm.room.push({y:G.year,n:s.name,g:b.id});if(G.xm.room.length>12)G.xm.room.shift();kitDrop("xgf");VSDIRTY();memoClear();
    F.say=x;F.back=b.n;kitTell({kick:"交換禮物",title:"你送了"+g.n+"給"+s.name,text:x+"\n他也送了你一樣東西：「"+b.n+"」。你把它放在老闆辦公室的架子上。",note:s.name+"的士氣 +"+[3,9,16][t]+(t===2?"・剛剛好的禮物":""),good:t?1:0,ic:"heart",tone:"#fbe3e6",snd:"xm_gift"});return "";
  });
}

/* ---------- 限定案子 ---------- */
Object.keys(XJOB).forEach(function(k){
  var J=XJOB[k],t={id:"xm_"+k,name:J.n,need:J.need,sizes:[0,1,2],xm:1};if(k!=="soft"){t.biz=k;t.lv=1;}["ph","cap","open","sign","soc"].forEach(function(x){if(J[x]!==undefined)t[x]=J[x];});
  if(k==="build")t.rate=1.6;if(k==="aico")t.rate=1.15;CONTRACT_TYPES.push(t);TPL[t.id]=t;WANT[t.id]=J.sk;
});
var XOPEN=0;var _xTpl=tplOpen;tplOpen=function(t){return t.xm&&!XOPEN?false:_xTpl(t);};
function xmLines(){return (G.co==="soft"?["soft"]:[]).concat(bizKeys()).filter(function(k){return XJOB[k];});}
function xmSize(){var n=0;for(var i=0;i<3;i++)if(CSIZE[i].room<=meetingLv()&&CSIZE[i].stage<=G.stage)n=i;return n;}
function xmOffer(k){
  var n=G.offers.length;XOPEN=1;try{_jAdd(xmSize(),"xm_"+k);}finally{XOPEN=0;}var o=G.offers[n];if(!o)return null;
  o.client=XJOB[k].c;o.ind=indOf(o.client);o.days=21;o.expire=12;o.bid=null;o.pitch=null;o.rush=0;o.xm=k;o.pay=Math.round(o.pay*1.1/100)*100;return o;
}
var _xStart=contractStart;contractStart=function(p,o){
  if(!o.xm){_xStart(p,o);return;}p.xm={k:o.xm,s:0,q:0};
  var B=o.xm==="consult"&&BZ.consult,f=B&&B.start;if(f)B.start=null;try{_xStart(p,o);}finally{if(f)B.start=f;}
  p.chg=0;p.hid=null;kitStat("xjs");kitAsk("xjob",{p:p.id,s:0});
};
function xjOf(id){return G.projects.filter(function(p){return p.id===id&&p.xm;})[0]||null;}
/* 效果：品質直接加在做完的部分；還沒開始做的先記著，結案時一起算 */
function xjFx(p,f){
  if(!f)return;if(f.q)p.xm.q+=f.q;if(f.pay)p.pay=Math.round(p.pay*(1+f.pay)/10)*10;if(f.day){p.left+=f.day;p.days+=f.day;}if(f.u)addMoney(Math.round(f.u*festU()),"event");kitFx(f.fx);
}
function xjHint(f){
  var l=[];if(f.q)l.push("品質 "+(f.q>0?"+":"−")+Math.abs(f.q));if(f.pay)l.push("報酬 "+(f.pay>0?"+":"−")+Math.round(Math.abs(f.pay)*100)+"%");if(f.day)l.push(f.day>0?"期限多 "+f.day+" 天":"少 "+-f.day+" 天");if(f.u)l.push("花 "+fmtMoney(-f.u*festU()));if(f.fx)l.push(kitHint(f.fx));if(f.rk)l.push("失敗機率 "+Math.round(f.rk[0]*100)+"%");return l.join("、")||"沒有特別的影響";
}
function xjPick(p,f,say){
  xjFx(p,f);var r=f.rk&&chance(f.rk[0]);if(r){xjFx(p,f.rk[1]);say=f.rk[2];}p.xm.s++;
  return say+(r?"\n（"+xjHint(f.rk[1])+"）":"");
}
KIT.xjob=function(a){
  var p=xjOf(a.d.p);if(!p||p.xm.s!==a.d.s)return null;var J=XJOB[p.xm.k],h={kick:"聖誕限定・"+J.n,ic:p.xm.k==="soft"?CO_SOFT.ic:BIZ[p.xm.k].ic,tone:p.xm.k==="soft"?CO_SOFT.tone:BIZ[p.xm.k].tone,who:p.client,role:"剩下 "+p.left+" 天",snd:"xm_bell"};
  if(J.kind)return XJK[J.kind](p,h);var S=J.s[p.xm.s];if(!S)return null;var v=S.v?S.v[G.year%S.v.length]:null;h.title=S.t;h.text=S.x+(v?v[0]:"");
  h.choices=S.c.map(function(c,i){var f=v&&v[1]===i?{q:7}:c[1];return {t:c[0],sub:v?"看看今年的小孩適合哪一種":xjHint(c[1]),say:function(){return xjPick(p,f,c[2])+(v?v[1]===i?"\n這個分法剛剛好。（品質 +7）":"\n好像有更適合的分法。（品質 +1）":"");}};});return h;
};
/* 兩種特別的：查線索、找真的網站。題目每年不一樣，存在案子裡 */
var XJK={
  clue:function(p,h){
    var x=p.xm;if(x.z===undefined){x.z=(G.year*3+G.co.length)%XCLUE.causes.length;x.seen=[];}var hot=XCLUE.causes[x.z][1];h.role=x.s<3?"還可以看 "+(3-x.s)+" 個地方":"該下判斷了";
    function clue(i){return XCLUE.places[i]+"："+(hot.indexOf(i)>=0?XCLUE.hot[i]:XCLUE.cold[i]);}
    if(x.s<3){h.title="玩具工廠為什麼不賺錢？";h.text="廠長說不知道，他每天都很忙。你有三次機會，先去哪裡看？"+(x.seen.length?"\n目前看到的：\n"+x.seen.map(clue).join("\n"):"");
      h.choices=XCLUE.places.map(function(n,i){return i;}).filter(function(i){return x.seen.indexOf(i)<0;}).map(function(i){return {t:"去看"+XCLUE.places[i],sub:"",fn:function(){x.seen.push(i);x.s++;kitAsk("xjob",{p:p.id,s:x.s},{now:1});return "";}};});return h;}
    if(x.s>3)return null;h.title="真正的原因是什麼？";h.text="你看到的：\n"+x.seen.map(clue).join("\n");
    h.choices=XCLUE.causes.map(function(c,i){return {t:c[0],sub:"線索會在"+c[1].slice().sort().map(function(q){return XCLUE.places[q];}).join("和"),say:function(){var ok=i===x.z;x.s++;x.ok=ok?1:0;xjFx(p,ok?{q:12,pay:.15}:{q:-6,pay:-.1});return (ok?"你說對了。":"他們照著做了一個月，沒有用。真正的原因是「"+XCLUE.causes[x.z][0]+"」。")+XCLUE.causes[x.z][2]+"\n（"+xjHint(ok?{q:12,pay:.15}:{q:-6,pay:-.1})+"）";}};});return h;
  },
  fake:function(p,h){
    var x=p.xm;if(!x.z)x.z=shuffle(shuffle(XFAKE.good.map(function(q,i){return i;})).slice(0,2).concat(shuffle(XFAKE.bad.map(function(q,i){return 100+i;})).slice(0,4)));
    function S(v){return v>=100?XFAKE.bad[v-100]:XFAKE.good[v];}if(x.s>1)return null;x.pk=x.pk||[];
    h.title=x.s?"還有一個是真的":"六個網站，只有兩個是真的";h.role=x.s?"已經選了「"+S(x.pk[0])[0]+"」":"其他四個會騙走大家的錢";h.text="有民眾寄來六個折扣網站，問哪些可以買。每個都看一看，"+(x.s?"再選一個真的。":"先選一個真的。");
    h.choices=x.z.filter(function(v){return x.pk.indexOf(v)<0;}).map(function(v){return {t:S(v)[0],sub:S(v)[1],fn:function(){x.pk.push(v);x.s++;if(x.s<2){kitAsk("xjob",{p:p.id,s:x.s},{now:1});return "";}
      var n=x.pk.filter(function(q){return q<100;}).length,f=[{q:-10,fx:{rep:-2}},{q:1},{q:12,pay:.12,fx:{trust:2}}][n];x.ok=n===2?1:0;xjFx(p,f);
      kitTell({kick:h.kick,title:["兩個都是假的","對了一個","兩個都找對了"][n],text:["民眾照著買，錢就不見了。真的是「","假的那個，網頁隔天就消失了。真的是「","其他四個都送去檢舉了。真的就是「"][n]+x.z.filter(function(q){return q<100;}).map(function(q){return S(q)[0];}).join("」和「")+"」。",note:xjHint(f),good:n===2?1:0,ic:h.ic,tone:h.tone,who:h.who,role:"",snd:"click"},true);return "";}};});return h;
  }
};
function xjDay(){
  G.projects.forEach(function(p){
    if(!p.xm||p.phase==="show")return;var J=XJOB[p.xm.k],n=J.kind?0:J.s.length;if(!n||p.xm.s!==1||n<2)return;var tot=projTotal(p),pr=tot?sum(Object.keys(p.prog),function(t){return p.prog[t]||0;})/tot:0;
    if((pr>=.45||p.left<=11)&&!kitHas("xjob",function(d){return d.p===p.id;}))kitAsk("xjob",{p:p.id,s:1});
  });
}
var _xFin=finishContract;finishContract=function(p){
  if(!p.xm){_xFin(p);return;}var J=XJOB[p.xm.k];if(p.xm.q){addQ(p,p.xm.q);p.xm.q=0;}var q=projQuality(p),ok=q>=p.minQ&&p.left>=0;_xFin(p);if(G.projects.indexOf(p)>=0)return;      // 晚會做完還要過五關
  kitDrop("xjob",function(d){return d.p===p.id;});
  kitStat("xjob");if(ok){kitStat("xjobOk");G.bdim.like=clamp(G.bdim.like+1,0,100);}G.xm.jobs[p.xm.k]=1;chron("做完聖誕限定案子「"+J.n+"」"+(ok?"，客戶很滿意":""),"deal");
};

/* ---------- N.P. 物流 ---------- */
function npOdds(c){var s=c.o==="none"?-9:c.o==="any"?.05:c.o==="lines"?xmLines().length*.13:(outSkill(c.o)-45)*.008+(outSkill(c.o)?0:-.25);return clamp(c.p+s,0,.97);}
KIT.xnp=function(a){
  var N=G.xm.np,L=XNP[N.st];if(!L||N.y===G.year&&N.c>=0)return null;
  return {kick:"N.P. 物流・第 "+(N.st+1)+" 封信",title:L.t,text:L.x,ic:"mail",tone:"#e4eef7",who:"N.P. 物流",role:"地址：一直往北",dots:N.st,snd:"xm_bell",
    choices:L.c.map(function(c,i){return {t:c[0],sub:c[1].o==="none"?"明年再說":"成功機率 "+pct(npOdds(c[1]))+(c[1].u?"，花 "+fmtMoney(-c[1].u*festU()):"")+(c[1].o==="lines"?"（事業線越多越順利）":""),fn:function(){
      if(c[1].u)addMoney(Math.round(c[1].u*festU()),"event");N.y=G.year;N.c=i;N.due=G.day+12;return c[1].o==="none"?"你寫了一封很長的回信，說明年再試試看":"回信放在窗台上，隔天早上就不見了";}};})};
};
KIT.xnpr=function(){
  var N=G.xm.np,L=XNP[N.st];if(!L||N.c<0)return null;var c=L.c[N.c][1],ok=N.ok;if(ok===undefined){ok=N.ok=chance(npOdds(c))?1:0;}
  return {kick:"N.P. 物流・第 "+(N.st+1)+" 封信",title:ok?"他們回信了":"沒有成功",text:ok?L.ok:L.no,ic:"mail",tone:"#e4eef7",who:"N.P. 物流",role:"地址：一直往北",dots:N.st+(ok?1:0),snd:"xm_bell",note:ok?"+"+fmtMoney(L.pay*festU()):"",good:1,
    choices:[{t:ok?"收進抽屜":"明年再試",sub:"",fn:function(){return npDone(ok);}}]};
};
function npDone(ok){
  var N=G.xm.np,L=XNP[N.st];N.c=-1;delete N.ok;if(!ok||!L)return "";addMoney(Math.round(L.pay*festU()),"fest");N.st++;kitStat("xnp");
  if(N.st===1){N.coin=1;chron("收到一枚不知道哪一國的舊金幣","deal");}if(L.join){var c=newStaff(pick(["des","eng","sup"].filter(function(r){return openRoles().indexOf(r)>=0;})),clamp(Math.round(candBase()+10),45,85),{age:22});c.id=-(9700000+G.day*20);fillStaff(c);c.mor=90;c.saga=G.day+14;c.pot=Math.min(99,c.pot+12);G.cands.unshift(c);chron("找到了那個每年寫信的孩子："+c.name,"people");}
  if(N.st>=XNP.length){N.bell=1;chron("幫 N.P. 物流送了一整晚的貨。屋頂上多了一個小鈴鐺","deal");VSDIRTY();}kitAchs();return "";
}

/* ---------- 平安夜 ---------- */
function eveList(){
  var E=G.xm.eve,full=[],cards=[];xmLines().forEach(function(k){var L=sagaOf(k);if(L&&L.end){if(!E[k])full.push(k);}else if(L&&L.p.length&&!E["c_"+k])cards.push(k);});
  if(!full.length)xmLines().forEach(function(k){var L=sagaOf(k);if(L&&L.end&&G.year-(E[k]||0)>=6)full.push(k);});return {full:full.slice(0,1),cards:cards.slice(0,3)};
}
KIT.xeve=function(a){
  var k=a.d.k,V=XEVE[k],L=sagaOf(k);if(!V||!L||!L.end)return null;
  return {kick:"平安夜",title:V.t,text:V.x+"\n"+V[L.end],who:SAGA[k].who,role:"「"+SAGA[k].name+"」走完以後",ic:k==="soft"?CO_SOFT.ic:BIZ[k].ic,tone:k==="soft"?CO_SOFT.tone:BIZ[k].tone,snd:"xm_choir",choices:[{t:"一起待一會兒",fx:{mor:2},fn:function(){G.xm.eve[k]=G.year;kitStat("xeve");return "";}}]};
};
function eveNight(){
  var l=eveList(),X=G.xm;l.full.forEach(function(k){kitAsk("xeve",{k:k},{pri:1,days:3});});
  if(l.cards.length){l.cards.forEach(function(k){X.eve["c_"+k]=G.year;});kitTell({kick:"平安夜",title:"收到 "+l.cards.length+" 張卡片",text:l.cards.map(function(k){return SAGA[k].who+"寄來的："+XEVE[k].card;}).join("\n"),note:"故事走完以後，他們會在平安夜親自來",ic:"mail",tone:"#fdeedd",snd:"xm_bell"});}
  if(X.np.bell){HOOK.log(XTEXT.bell,"");X.np.ring=G.year;HOOK.sfx("xm_bell");}else HOOK.log(XTEXT.fly,"");
}

/* ---------- 雪球大戰 ---------- */
function snOk(){return !xmOn()?"十二月才能打雪仗":G.xm.op.indexOf(20)<0?"先打開 20 日那一格":G.xm.sn&&G.xm.sn.end?"今年已經打過了":"";}
function snStart(id){var e=snOk();if(e)return e;if(G.xm.sn)return "";var r=G.rivals.filter(function(x){return x.name===id;})[0];if(!r)return "選一家對手";G.xm.sn={n:r.name,me:0,op:0,r:0,log:[],end:0};return "";}
function snStar(){return G.staff.slice().sort(function(a,b){function v(s){return (xmYears(s)<1?20:0)-s.age*.3-s.skill*.15+(HOBBIES[s.hobby]==="打羽球"?8:0)+(s.id*7%11);}return v(b)-v(a);})[0]||null;}
function snMove(m){
  var S=G.xm.sn;if(!S||S.end||!XSNOW[m])return "";return own(function(){
    var o=pick(XSNOW_KEYS),w=XSNOW[m].beat===o?1:XSNOW[o].beat===m?-1:0,s=snStar();if(!w&&s&&chance(.35))w=1;
    if(w>0)S.me++;else if(w<0)S.op++;S.r++;S.log.push({m:m,o:o,w:w,x:(w>0&&s&&chance(.5)?s.name+"最厲害，平常開會都不說話。":"")+pick(XSNOW_T[w>0?"win":w<0?"lose":"tie"])});
    if(S.r>=3){S.end=1;S.w=S.me>S.op?1:S.me<S.op?-1:0;var r=G.rivals.filter(function(x){return x.name===S.n;})[0];if(r)relAdd(r,S.w<0?12:8);mor(2);kitStat("xsn");if(S.w>0)kitStat("xsnW");HOOK.log("跟"+S.n+"打雪仗，"+(S.w>0?"贏了":S.w<0?"輸了，請大家喝熱可可":"平手")+"。兩邊的關係變好了","good");memoClear();kitAchs();}
    return "";
  });
}
/* 平安夜和聖誕節休戰 */
var _xWar=warBlock;warBlock=function(o){return xmTruce()&&!o.def&&!o.cup?"平安夜和聖誕節休戰，後天再說":_xWar(o);};
var _xInc=warIncoming;warIncoming=function(){if(!xmTruce())return _xInc.apply(this,arguments);};

/* ---------- 每天 ---------- */
var XM_ASK={
  mk:["今年要在門口擺攤嗎？","十二月會有很多人經過公司門口。8 種攤位可以選 3 種，每週能調整一次價錢和人手，月底結算。"],
  pt:["聖誕派對要怎麼辦？","平安夜前一週舉辦。選一個主題、一份預算，再排 3 個節目。節目的順序會影響氣氛。"]
};
KIT.xmk=function(){
  if(!mkOk()||G.xm.mk||G.dom>20)return null;var l=mkAuto(),c=mkCost(l);return {kick:"聖誕市集",title:XM_ASK.mk[0],text:XM_ASK.mk[1],ic:"cart",tone:"#fdeedd",snd:"xm_market",
    choices:[{t:"交給大家去擺",sub:l.map(function(k){return XSTALL[k].n;}).join("、")+"，花 "+fmtMoney(c),fn:function(){return mkOpen(l)||"攤位擺好了";}},{t:"我自己選攤位",sub:"到地圖左下角的聖誕圖示",fn:function(){xmPage("mk");return "";}},{t:"今年不擺",sub:"",fn:function(){return "門口今年安安靜靜的";}}]};
};
KIT.xpt=function(){
  if(!xmOn()||G.xm.pt||G.dom>23)return null;var o=ptAuto();return {kick:"聖誕派對",title:XM_ASK.pt[0],text:XM_ASK.pt[1],ic:"heart",tone:"#fbe3e6",snd:"xm_bell",
    choices:[{t:"交給福委會",sub:XTHEMES[o.th].n+"，"+XBUD[o.bd][0]+"，花 "+fmtMoney(ptCost(o.bd)),fn:function(){return ptPlan(o)||"福委會已經開始吹氣球了";}},{t:"我自己排節目",sub:"到地圖左下角的聖誕圖示",fn:function(){xmPage("pt");return "";}},{t:"今年不辦",sub:"士氣 −1",fx:{mor:-1},fn:function(){return "大家說沒關係，聲音有點小";}}]};
};
KIT.xgf=function(){
  if(!xmOn()||!G.xm.gf||G.xm.gf.done)return null;var s=findStaff(G.xm.gf.to);if(!s)return null;var l=shuffle(XGIFT.slice()).sort(function(a,b){return gfScore(s,b)-gfScore(s,a);}),three=shuffle([l[1],l[5],l[10]]);
  return {kick:"交換禮物",title:"你抽到了"+s.name,text:s.name+"，"+ROLES[s.role].name+"。"+gfClue(s)+"\n要送什麼好呢？",ic:"heart",tone:"#fbe3e6",snd:"xm_gift",choices:three.map(function(g){return {t:g.n,sub:"",fn:function(){return gfGive(g.id);}};}).concat([{t:"慢慢挑",sub:"到聖誕頁，從 16 樣裡面選",fn:function(){xmPage("gf");return "";}}])};
};
function xmPage(){}                      // 打開聖誕頁：在 ui-xmas.js 接上
KDAY.push(function(){
  var X=G.xm,B=X.bk;
  // 記帳：今年最好和最壞的一天
  if(!B||B.y!==G.year)B=X.bk={y:G.year,m:G.money,hi:null,lo:null};else{var v=Math.round(G.money-B.m);if(!B.hi||v>B.hi[0])B.hi=[v,G.month,G.dom];if(!B.lo||v<B.lo[0])B.lo=[v,G.month,G.dom];}B.m=G.money;
  xjDay();if(G.month!==12)return;if(X.mk&&!X.mk.end){mkDay();if(G.dom>=XM_LAST-1)mkEnd();}if(G.dom>=XM_LAST)xmClose();
});
/* 換日以後才做的事：日期已經是新的一天 */
KDAWN.push(function(){
  if(G.month!==12)return;var X=G.xm,d=G.dom;if(X.y!==G.year)Object.assign(X,xmNew(G.year));
  if(d===1){
    if(!X.off){var t=XTEXT.start;kitTell({kick:"聖誕節",title:t[0],text:t[1][Math.min(2,X.n||0)],note:"點地圖左下角的聖誕圖示",good:1,ic:"spark",tone:"#e4eef7",snd:"xm_bell"});}
    X.n=(X.n||0)+1;xmLines().forEach(xmOffer);
  }
  if(X.off)return;
  if(d===3&&G.stage>=2&&!X.mk)kitAsk("xmk",null,{days:9});
  if(d===8&&X.np.st<XNP.length&&X.np.y!==G.year){X.np.c=-1;delete X.np.ok;kitAsk("xnp",null,{days:12});}
  if(d===10){gfDraw();if(X.gf)kitAsk("xgf",null,{days:13});}
  if(d===12&&!X.pt)kitAsk("xpt",null,{days:9});
  if(X.pt&&!X.pt.done&&d>=X.pt.day)ptRun();
  if(X.np.c>=0&&G.day>=X.np.due&&X.np.y===G.year&&!kitHas("xnpr")&&!(X.np.st===4&&X.np.c===2))kitAsk("xnpr",null,{days:9});
  if(d===XM_EVE)eveNight();
  if(d===23&&X.gf&&!X.gf.done){kitDrop("xgf");var s=findStaff(X.gf.to);if(s){s.mor=clamp(s.mor-2,0,100);HOOK.log("忘了準備交換禮物，"+s.name+"說沒關係","");}X.gf.done=1;}
});
function xmClose(){
  var X=G.xm;if(X.mk&&!X.mk.end)mkEnd();["xmk","xpt","xgf","xnp"].forEach(function(k){kitDrop(k);});X.ask=null;X.show=null;if(X.op.length===24){kitStat("xfull");}if(X.op.length)HOOK.log(XTEXT.end,"");
}
KMONTH.push(function(){if(G.xm.bk)G.xm.bk.m=G.money;if(G.xm.letter)mor(.2);});
/* 倒數那天全公司產出 +10%：放進每天的共用倍率 */
KOUT.push(function(){return G.xm&&G.xm.push===G.day?1.1:1;});

/* ---------- 免費家具、半價券 ---------- */
var _xPlan=SP.plan;SP.plan=function(f,kind,a,c,d,e){
  var P=_xPlan(f,kind,a,c,d,e);if(kind!=="item"||!G.xm||!P.ok||!(P.cost>0))return P;
  if(BD.ITEMS[a]&&BD.ITEMS[a].mem&&!(G.xm.free[a]>0)){P.ok=false;P.why="這是紀念品，要在故事裡拿到";return P;}
  if(G.xm.free[a]>0){P.cost=0;P.xf=a;}else if(G.xm.half){P.cost=Math.round(P.cost/2);P.xh=1;}return P;
};
var _xCommit=SP.commit;SP.commit=function(f,P){var e=_xCommit(f,P);if(!e&&P.xf&&G.xm.free[P.xf]>0&&--G.xm.free[P.xf]<=0)delete G.xm.free[P.xf];if(!e&&P.xh)G.xm.half=0;return e;};

/* ---------- 晚會的狀況換成冬天版 ---------- */
(function(){var f=ASK.eshow.title;ASK.eshow.title=function(a){var p=evOf(a.ref);return p&&p.xm&&XEVTS[p.evs[p.seg]]?"第 "+(p.seg+1)+" 段："+XEVTS[p.evs[p.seg]]:f(a);};})();

/* ---------- 成就 ---------- */
kitAch([
  ["xm_one","第一片雪花","打開聖誕月曆的第一格",function(){return (G.stats.xop||0)>=1;}],
  ["xm_full","一格都沒有漏","同一年打開 24 格",function(){return xmOn()&&G.xm.op.length===24||(G.stats.xfull||0)>=1;}],
  ["xm_sock","左腳和右腳","找到兩隻襪子",function(){return (G.stats.xsock||0)>=1;}],
  ["xm_mk","收攤以後還有人排隊","聖誕市集賺到錢",function(){return (G.stats.xmkWin||0)>=1;}],
  ["xm_pt","沒有人想回家","派對氣氛達到 7",function(){return (G.stats.xptBest||0)>=7;}],
  ["xm_gift","剛剛好的禮物","送出一份對方很喜歡的禮物",function(){return (G.stats.xgift||0)>=1;}],
  ["xm_note","我看完了","送手寫信給認識 3 年以上的員工",function(){return !!G.stats.xnote;}],
  ["xm_job","聖誕限定","準時做好一件聖誕限定案子",function(){return (G.stats.xjobOk||0)>=1;}],
  ["xm_coin","一直往北","幫 N.P. 物流做成第一件事",function(){return (G.stats.xnp||0)>=1;}],
  ["xm_bell","沒有風也會響","完成 N.P. 物流的 5 封信",function(){return (G.stats.xnp||0)>=5;}],
  ["xm_snow","後門見","贏一次雪球大戰",function(){return (G.stats.xsnW||0)>=1;}],
  ["xm_eve","他們都回來了","在平安夜看完三個人的故事",function(){return (G.stats.xeve||0)>=3;}]
]);

/* ---------- 存檔 ---------- */
kitState("xm",function(){return {y:0,op:[],show:null,ask:null,mk:null,pt:null,gf:null,sn:null,room:[],np:{st:0,y:0,c:-1,due:0,bell:0},eve:{},jobs:{},free:{},half:0,candle:0,cake:null,scarf:null,letter:0,push:-1,best:"",bk:null,n:0,off:0};},function(S,o){
  var D=KITS.filter(function(q){return q.k==="xm";})[0].def();Object.keys(D).forEach(function(k){if(S[k]===undefined)S[k]=D[k];});
  ["op","room"].forEach(function(k){if(!Array.isArray(S[k]))S[k]=[];});["eve","jobs","free"].forEach(function(k){if(!isObj(S[k]))S[k]={};});S.op=S.op.filter(function(d){return d>=1&&d<=24;});
  if(!isObj(S.np))S.np=D.np;S.np.st=numOr(S.np.st,0,0,XNP.length);S.np.c=numOr(S.np.c,-1,-1,2);S.np.y=numOr(S.np.y,0);S.np.due=numOr(S.np.due,0);
  if(S.mk&&(!isObj(S.mk)||!isObj(S.mk.st)||!Object.keys(S.mk.st).every(function(k){return XSTALL[k]&&isObj(S.mk.st[k])&&XPRICE[S.mk.st[k].p]&&XCREW[S.mk.st[k].c];})))S.mk=null;
  if(S.pt&&(!isObj(S.pt)||!XTHEMES[S.pt.th]||!XBUD[S.pt.bd]||!Array.isArray(S.pt.pr)||!S.pt.pr.every(function(k){return XPROGS[k];})))S.pt=null;if(S.pt&&!Array.isArray(S.pt.aw))S.pt.aw=[];
  if(S.gf&&!isObj(S.gf))S.gf=null;if(S.sn&&(!isObj(S.sn)||!Array.isArray(S.sn.log)))S.sn=null;if(S.ask&&(!isObj(S.ask)||!XCAL[S.ask.d]))S.ask=null;if(S.show&&(!isObj(S.show)||!XCAL[S.show.d]))S.show=null;
  S.room=S.room.filter(function(g){return isObj(g)&&XGIFT.some(function(x){return x.id===g.g;});});Object.keys(S.free).forEach(function(k){if(!BD.ITEMS[k]||!(S.free[k]>0))delete S.free[k];});
  if(!isObj(S.bk))S.bk=null;if(S.cake&&!XROOFS[S.cake.c])S.cake=null;S.candle=numOr(S.candle,0,0,3);S.off=S.off?1:0;
  (o.projects||[]).forEach(function(p){if(p.xm&&(!isObj(p.xm)||!XJOB[p.xm.k]))delete p.xm;});
});
