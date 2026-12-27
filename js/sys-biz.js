"use strict";
/* ================= 公司種類與事業線：共用規則 =================
   G.biz.lines[代號] 是一條事業線：xp 經驗、lv 等級、lead 負責人、sty 作風、spec 專精，其他欄位由各行業自己用。
   各行業的規則放在 BZ[代號]：init 開線、duty 每天要留的人手、day／week／month 定時結算、start 接案、pre 結案前、fin 結案後、goal 第一個目標。
   只有本業的公司不會走進任何一段，亂數順序也跟原本一樣。 */
var BZ={},ASK={};
function bizKeys(){return G&&G.biz?Object.keys(G.biz.lines):[];}
function bizL(k){return G&&G.biz&&G.biz.lines[k]||null;}
function bizScale(){return BIZ_SCALE[Math.min(BIZ_SCALE.length-1,G.stage)];}
function opsMul(e){return Math.max(1,Math.pow(bizScale(),e||.8));}          // 自營事業跟著公司名氣變大
function bizUnit(){return Math.round(1000*bizScale());}                 // 小事件用的一份錢
function lineCap(){return Math.min(8,G.stage+1);}
function lineFee(){return BIZ_FEE[Math.min(BIZ_FEE.length-1,G.stage)];}
function eraId(){return ERAS[G.era.i].id;}
/* 目前環境對這條線的倍率：景氣、時代、管太多條線會分心 */
function bizMul(k){
  return memo("bzm:"+k,function(){var B=BIZ[k],n=bizKeys().length;return (B.eco[G.econ.k]||1)*(B.era.indexOf(eraId())>=0?1.08:1)*(1-Math.max(0,n-2)*.04*(1-cov("prod")))*(1+.06*cov("prod"));});
}
function leadOf(k){var L=bizL(k),s=L&&L.lead?findStaff(L.lead):null;return s;}
function leadMul(k){return leadOf(k)?LEAD_STY[bizL(k).sty].m:1;}
/* 某個職位最好的幾位平均能力（沒有人就是 0） */
function roleSkill(role,n){return memo("bzs:"+role+(n||3),function(){var l=staffOf(role).filter(present).map(function(s){return s.skill;}).sort(function(a,b){return b-a;}).slice(0,n||3);return l.length?sum(l)/l.length:0;});}
function outSkill(out){return Math.max.apply(null,[0].concat(ROLE_KEYS.filter(function(r){return ROLES[r].out===out&&!ROLES[r].support;}).map(function(r){return roleSkill(r);})));}
function covOf(t){var c=G.biz.cov[t];return c==null?(outSkill(t)>0?.8:.2):c;}

/* ---------- 錢與經驗 ---------- */
FIN_NAMES.biz="事業收入";FIN_NAMES.bizx="事業支出";INCOME_KEYS.push("biz");
function bizInc(k,v,raw,tag){                                // tag：帳上的名字，0 表示自己已經記過了
  var L=bizL(k);if(!L)return 0;v=Math.round(v*(raw?1:leadMul(k)*bizMul(k)));if(!v)return 0;
  addMoney(v,"biz");L.inc+=v;L.tot+=v;if(tag!==0)bizAcc(k,tag||ACC_IN[k],v);if(!raw)bizXp(k,v/2400/opsMul());return v;
}
function bizPay(k,v,tag){v=Math.round(v);if(!v)return;addMoney(-v,"bizx");var L=bizL(k);if(L){L.exp+=v;bizAcc(k,tag||"其他支出",-v);}}
function bizXp(k,x){
  var L=bizL(k);if(!L||!(x>0))return;L.xp+=x*(G.biz.main===k?1.1:1);
  while(L.lv<5&&L.xp>=BIZ_XP[L.lv]){
    L.lv++;G.rep=clamp(G.rep+1.5,0,100);memoClear();
    HOOK.log(BIZ[k].name+"升到 "+L.lv+" 級「"+BIZ[k].lv[L.lv-1]+"」！","good");HOOK.sfx("fanfare");chron(BIZ[k].name+"成為「"+BIZ[k].lv[L.lv-1]+"」","stage");
    if(BZ[k].up)BZ[k].up(L);
  }
}
/* 事業等級可以抵產品數，讓不做軟體的公司也能升級 */
function bizCredit(){return sum(bizKeys(),function(k){return BIZ_LV_PROD[bizL(k).lv];});}
var _bReqs=stageReqs;stageReqs=function(i){
  var l=_bReqs(i),q=STAGES[i]&&STAGES[i].req;
  if(q&&q.products&&bizKeys().length)l.forEach(function(x){if(x.t.indexOf("推出 ")===0){var c=bizCredit(),n=G.stats.products+c;x.t="推出 "+q.products+" 款產品（事業 2 級抵 1 款、3 級抵 3 款、4 級抵 6 款）";x.ok=n>=q.products;x.v=n+" 款"+(c?"（事業抵 "+c+"）":"");}});
  return l;
};

/* ---------- 開線、收線、主業、專精、負責人 ---------- */
function newLine(k,start){var L={xp:0,lv:1,lead:null,sty:"even",spec:null,day:G.day,inc:0,last:0,tot:0,exp:0,elast:0,n:0,fee:0,ac:{},acl:{}};if(BZ[k].init)BZ[k].init(L,start);return L;}
function lineBlock(k){
  if(!BIZ[k])return "沒有這種事業";if(bizL(k))return "已經開了";
  if(bizKeys().length>=lineCap())return G.stage>=7?"最多 8 條事業線":"公司階級再往上，才能多開一條";
  if(BIZ[k].min>G.stage)return STAGES[BIZ[k].min].name+"才能加開";
  return G.money<lineFee()?"資金不足":"";
}
function openLine(k){
  var e=lineBlock(k);if(e)return e;var f=lineFee(),old=G.biz.old[k];addMoney(-f,"bizx");
  G.biz.lines[k]=newLine(k,false);var L=bizL(k);L.fee=f;if(!G.biz.main)G.biz.main=k;if(old){delete G.biz.old[k];memoClear();bizXp(k,old);}
  memoClear();HOOK.log("新事業「"+BIZ[k].name+"」開張了","good");chron("開始做"+BIZ[k].name,"stage");bizCands([BIZ[k].team[0]]);
  if(!G.offers.some(function(o){return o.biz===k;}))addOffer(0,BIZ[k].first);return "";
}
function closeBlock(k){if(!bizL(k))return "沒有這條事業線";if(G.projects.some(function(p){return p.biz===k;}))return "還有進行中的案子，先做完";if(BZ[k].busy)return BZ[k].busy(bizL(k))||"";return "";}
function closeLine(k){
  var e=closeBlock(k);if(e)return e;var L=bizL(k);if(L.fee)addMoney(Math.round(L.fee*.3),"bizx");G.biz.old[k]=L.xp/2;delete G.biz.lines[k];
  G.biz.todo=G.biz.todo.filter(function(a){return a.line!==k;});G.offers=G.offers.filter(function(o){return o.biz!==k;});if(G.biz.main===k)G.biz.main=bizKeys()[0]||null;
  memoClear();HOOK.log("收掉「"+BIZ[k].name+"」，累積的經驗保留一半","");return "";
}
function setMain(k){if(!bizL(k)||G.biz.main===k)return "";if(G.biz.mainY===G.year)return "一年只能換一次主業";if(G.money<lineFee())return "要付一次開辦費 "+fmtMoney(lineFee());bizPay(k,lineFee(),k==="aico"?"換主業開辦費":undefined);G.biz.main=k;G.biz.mainY=G.year;return "";}
function setSpec(k,v){var L=bizL(k);if(!L||!BIZ[k].spec[v])return "";if(L.lv<5)return "5 級才能選專精";if(L.spec)return "已經選過專精了";L.spec=v;memoClear();chron(BIZ[k].name+"走向「"+BIZ[k].spec[v][0]+"」","stage");return "";}
function setLead(k,id,sty){var L=bizL(k);if(!L)return "";if(sty&&LEAD_STY[sty])L.sty=sty;if(id!==undefined){var s=id?findStaff(+id):null;if(id&&!s)return "";if(s&&bizKeys().some(function(q){return q!==k&&bizL(q).lead===s.id;}))return s.name+" 已經在顧別條事業線";L.lead=s?s.id:null;}memoClear();return "";}
function specOf(k){var L=bizL(k);return L?L.spec:null;}

/* ---------- 每天的人手：先顧自己的店、藝人、學生，有剩才接案子（最多用掉八成） ---------- */
function bizDuty(){
  var B=G.biz,n={},by={};bizKeys().forEach(function(k){if(!BZ[k].duty)return;var q=BZ[k].duty(bizL(k));by[k]=q;Object.keys(q).forEach(function(t){n[t]=(n[t]||0)+q[t];});});
  B.need=n;B.by=by;B.duty={};B.got={};Object.keys(n).forEach(function(t){B.duty[t]=n[t];});
}
function dutyGot(k,t){var B=G.biz,q=B.by[k]&&B.by[k][t];return q&&B.need[t]?(B.got[t]||0)*q/B.need[t]:0;}
var _bFeed=feedProjects;feedProjects=function(t,pts,s){
  var B=G.biz,d=B&&B.duty[t];
  if(d>0&&pts>0){var x=Math.min(d,pts*.8);B.duty[t]-=x;B.got[t]=(B.got[t]||0)+x;pts-=x;}
  return _bFeed(t,pts,s);
};

/* ---------- 案子 ---------- */
var _bTpl=tplOpen;tplOpen=function(t){if(t.biz){var L=bizL(t.biz);if(!L||L.lv<(t.lv||1))return false;}return _bTpl(t);};
/* 做這一行的人比較會來應徵；不是軟體公司的話，工程師和設計師沒那麼多 */
var _bRoleW=roleW;roleW=function(r){
  var w=_bRoleW(r),k=bizKeys();if(!k.length)return w;if(k.some(function(b){return BIZ[b].team.indexOf(r)>=0;}))return Math.max(w,1.2)*(G.co==="soft"?1.4:2);
  return G.co!=="soft"&&(r==="eng"||r==="des")?w*.5:w;
};
/* 事業專用的房間：有那條事業線才蓋得了 */
function roomBiz(t){var b=ROOMS[t].biz;return !b||b.some(function(k){return !!bizL(k);});}
var _bCanRoom=canBuildRoom;canBuildRoom=function(k,t){return ROOMS[t]&&!roomBiz(t)?"先開「"+ROOMS[t].biz.map(function(x){return BIZ[x].name;}).join("」或「")+"」":_bCanRoom(k,t);};
/* 本業的案子最常來；做軟體起家的公司照舊，其他公司只偶爾遇到自己做不來的外包案 */
var _bTplW=tplW;tplW=function(t){
  if(!bizKeys().length)return _bTplW(t);if(t.biz)return G.biz.main===t.biz?2.4:1.6;
  return G.co==="soft"?1:Object.keys(t.need).every(function(x){return G.staff.some(function(s){return ROLES[s.role].out===x;});})?.7:.15;
};
var _bDress=dressOffer;dressOffer=function(o){
  var t=TPL[o.tpl],k=t&&t.biz;if(!k){_bDress(o);return;}
  var c=BIZ_CLIENT[k];if(c&&chance(.4))o.client=pick(CLIENT_A)+pick(c);
  _bDress(o);o.biz=k;o.pay=Math.round(o.pay*(t.rate||1)*(t.pay||1)*bizMul(k)*(BZ[k].payM?BZ[k].payM(t):1)/100)*100;
  if(k==="build"){o.days=Math.round(o.days*1.3)+2;if(o.tpl==="heritage")o.minQ+=12;}
};
var _bStart=contractStart;contractStart=function(p,o){_bStart(p,o);if(!o.biz)return;p.biz=o.biz;if(!bizL(p.biz)||!BZ[p.biz].start)return;
  var P=G.projects,on=P.indexOf(p)>=0;if(!on)P.push(p);BZ[p.biz].start(p,bizL(p.biz));if(!on)P.splice(P.indexOf(p),1);      // 開工就會問問題，問題要找得到這件案子
};
var _bFinish=finishContract;finishContract=function(p){
  var L=p.biz&&bizL(p.biz);if(!L){_bFinish(p);return;}
  if(BZ[p.biz].pre)BZ[p.biz].pre(p,L);p.pay=Math.round(p.pay*leadMul(p.biz)*(1+.06*cov("prod"))/10)*10;
  var q=projQuality(p),pay=Math.round(p.pay*clamp(.85+(q-p.minQ)*.012,.75,1.25)*Math.max(.4,1-Math.max(0,-p.left)*.04));
  _bFinish(p);L.n++;L.inc+=pay;L.tot+=pay;bizAcc(p.biz,"案子",pay);bizXp(p.biz,projTotal(p)/100*clamp(.85+(q-p.minQ)*.012,.75,1.25));
  if(BZ[p.biz].fin)BZ[p.biz].fin(p,L,q,pay);var t=TPL[p.tpl];if(t&&t.soc&&q>=p.minQ)G.bdim.soc=clamp(G.bdim.soc+t.soc,0,100);
};
function addQ(p,d){p.qs=Math.max(0,p.qs+d*p.qn);}
var _bPM=projMult;projMult=function(p,t){if(p.stop>0)return 0;var z=p.biz&&BZ[p.biz];return z&&z.mult&&bizL(p.biz)?z.mult(p,t):_bPM(p,t);};
function bizProj(k){return G.projects.filter(function(p){return p.biz===k;});}

/* ---------- 要決定的事 ----------
   存進 G.biz.todo 的只有資料，文字和做法在 ASK[kind]：title／text／ch(a) 回傳 [{t,sub,fn}]，第一個是預設；safe／rush 是負責人兩種作風會選的編號。
   每條線每週最多跳出 1 個、全公司 3 個，其他的留在「事業」頁，三天沒處理就用預設。 */
function bizAsk(line,kind,ref,days,now){                  // now：接著上一件事馬上問，不算次數；-1 只放在事業頁，不跳出來
  var B=G.biz,A=ASK[kind],L=bizL(line);if(!A||!L)return null;
  var a={id:B.nid++,line:line,kind:kind,ref:ref===undefined?null:ref,until:G.day+(days||3)};B.todo.push(a);
  if(leadOf(line)){var i=A.auto?A.auto(a,L):L.sty==="safe"?A.safe||0:L.sty==="rush"?A.rush||0:0;askDo(a.id,i);return null;}
  if(now>0||now===true)askShow(a);else if(now!==-1&&!B.pop[line]&&B.popN<3){B.pop[line]=1;B.popN++;askShow(a);}else HOOK.log(BIZ[line].name+"：「"+askText(a).title+"」等你決定（專案 → 事業）","");
  return a;
}
function askText(a){var A=ASK[a.kind],L=bizL(a.line);function v(x){return typeof x==="function"?x(a,L):x;}return {title:v(A.title),text:v(A.text),ch:A.ch(a,L)};}
function askShow(a){var x=askText(a);G.queue.push({type:"event",ev:{title:x.title,text:x.text,choices:x.ch.map(function(c,i){return {t:c.t,sub:c.sub,fn:function(){return askDo(a.id,i);}};})}});}
function askDo(id,i){
  var B=G.biz,a=B.todo.filter(function(x){return x.id===id;})[0];if(!a)return "";B.todo.splice(B.todo.indexOf(a),1);
  if(!ASK[a.kind]||!bizL(a.line))return "";var c=ASK[a.kind].ch(a,bizL(a.line)),q=c[i]||c[0],m=q?q.fn():"";memoClear();if(m&&leadOf(a.line))HOOK.log(BIZ[a.line].name+"："+m,"");return m||"";
}
/* 小事件：效果寫在 BIZEV */
function evFx(k,f){
  var u=bizUnit(),L=bizL(k),m=[];
  if(f.m){if(f.m>0)bizInc(k,f.m*u,true,k==="aico"?"事件收入":undefined);else bizPay(k,-f.m*u,k==="aico"?"事件支出":undefined);m.push((f.m>0?"+":"−")+fmtMoney(Math.abs(f.m*u)));}
  if(f.risk&&!chance(f.risk))return "幸好沒事";
  if(f.rep){G.rep=clamp(G.rep+f.rep,0,100);m.push("名聲 "+(f.rep>0?"+":"−")+Math.abs(f.rep));}
  if(f.bra){G.brand=clamp(G.brand+f.bra,0,100);m.push("知名度 +"+f.bra);}
  if(f.soc){G.bdim.soc=clamp(G.bdim.soc+f.soc,0,100);m.push("社會形象 "+(f.soc>0?"+":"−")+Math.abs(f.soc));}
  if(f.mor){mor(f.mor);m.push("士氣 "+(f.mor>0?"+":"−")+Math.abs(f.mor));}
  if(f.x)bizXp(k,f.x*4);
  if(f.grow)staffOf(f.grow).forEach(function(s){s.skill=Math.min(99,s.skill+2);s.pot=Math.max(s.pot,s.skill);});
  if(f.wait)bizProj(k).forEach(function(p){p.stop=Math.max(p.stop||0,f.wait);});
  if(f.win)G.stats.window=(G.stats.window||0)+1;
  if(BZ[k].fx)BZ[k].fx(L,f.q||{},f);
  return m.join("、")||"就這麼辦";
}
ASK.ev={title:function(a){return BIZEV[a.ref][1];},text:function(a){return BIZEV[a.ref][2];},ch:function(a){return BIZEV[a.ref][3].map(function(c){return {t:c[0],sub:c[1],fn:function(){return evFx(a.line,c[2]);}};});}};
function bizEvent(){
  var B=G.biz,ks=bizKeys();if(!ks.length||G.day<B.ev)return;B.ev=G.day+irand(16,30);
  var k=pick(ks),l=[];BIZEV.forEach(function(e,i){if(e[0]===k&&(!e[4]||bizL(k).v2)&&B.seen.indexOf(i)<0)l.push(i);});
  if(!l.length){B.seen=B.seen.filter(function(i){return BIZEV[i][0]!==k;});return;}
  if(BZ[k].evOk&&!BZ[k].evOk(bizL(k)))return;var i=pick(l);B.seen.push(i);bizAsk(k,"ev",i);
}

/* ---------- 組合技：兩條線都到 3 級 ---------- */
var COMBO=[["build","aico","會思考的房子","智慧大樓報酬 +20%"],["build","inn","自己蓋自己住","增加客房的費用 −25%"],["build","film","場景是真的","拍片成本 −10%"],["talent","shop","開箱即售","商品多賣 15%"],["talent","food","排隊名店","餐飲淨利 +8%"],["talent","esport","選手也是明星","戰隊粉絲成長 +30%"],
  ["aico","shop","知道你想買什麼","需求預測誤差再減三分之一"],["aico","cyber","自動守門員","每位待命的人多顧 1 位客戶"],["aico","film","後製快手","拍片工作量 −15%"],["event","food","市集教父","每場活動多一筆餐飲收入"],["event","inn","節慶包棟","旅宿住房率 +6%"],["edu","consult","師傅帶徒弟","客戶診斷多一條線索"],["film","edu","線上名師","學費收入 +10%"]];
function combo(a,b){var x=bizL(a),y=bizL(b);return !!x&&!!y&&x.lv>=3&&y.lv>=3;}

/* ---------- 每天、每月 ---------- */
function bizDay(wk){
  var B=G.biz,ks=bizKeys();if(!ks.length)return;
  if(wk)Object.keys(B.need).forEach(function(t){var c=B.need[t]>0?clamp((B.got[t]||0)/B.need[t],0,1):1;B.cov[t]=B.cov[t]==null?c:B.cov[t]*.7+c*.3;});
  Object.keys(B.cov).forEach(function(t){if(!(B.need[t]>0))delete B.cov[t];});
  ks.forEach(function(k){var L=bizL(k);if(L.lead&&!findStaff(L.lead))L.lead=null;if(BZ[k].day)BZ[k].day(L,wk);if(G.dow===4&&BZ[k].week)BZ[k].week(L);});       // 週五下班結算這一週
  G.projects.forEach(function(p){if(p.stop>0)p.stop--;});
  if(G.dow===6){B.pop={};B.popN=0;}
  B.todo.slice().forEach(function(a){if(a.until<=G.day)askDo(a.id,0);});
  mkStorm();bizEvent();
  ks.forEach(function(k){if(!B.goal[k]&&bizL(k)&&BZ[k].goal(bizL(k))){B.goal[k]=G.day+1;var r=bizUnit()*4;bizInc(k,r,true,k==="aico"?"第一個目標獎金":undefined);G.rep=clamp(G.rep+2,0,100);HOOK.log("達成"+BIZ[k].name+"的第一個目標：「"+BIZ[k].goal+"」，獎金 "+fmtMoney(r),"good");HOOK.sfx("good");}});
  bizDuty();
}
var _bExtDay=extDay;extDay=function(wk){if(bizKeys().length){memoClear();bizDay(wk);}_bExtDay(wk);};
var _bMonthPre=extMonthPre;extMonthPre=function(){if(bizKeys().length)mkMonth();bizKeys().forEach(function(k){if(BZ[k].month)BZ[k].month(bizL(k));});_bMonthPre();};
var _bMonth=extMonth;extMonth=function(inc,exp){bizKeys().forEach(function(k){var L=bizL(k);L.last=L.inc;L.elast=L.exp;L.inc=0;L.exp=0;L.acl=L.ac;L.ac={};});_bMonth(inc,exp);bizAch();};
var _bQuarter=extQuarter;extQuarter=function(){_bQuarter();bizKeys().forEach(function(k){if(BZ[k].quarter)BZ[k].quarter(bizL(k));});};
/* 會看天氣的事業有三天預報：先抽好，每天拿最前面那一天 */
function usesWx(){return !!(bizL("build")||bizL("event")||bizL("food"));}
var _bRoll=rollWeather;rollWeather=function(){
  if(!bizKeys().length||!usesWx()){_bRoll();return;}
  var f=G.biz.fc;while(f.length<4){_bRoll();f.push(G.wx);}G.wx=f.shift();
};

/* ---------- 創立公司 ---------- */
var _bStyle=startStyle;startStyle=function(o){
  var st=_bStyle(o),B=BIZ[o.co];if(!B)return st;var c={},k,d=clamp(Math.round(sum(st.skill)/st.skill.length-42),-6,5),df=DIFFS[o.diff]||DIFFS.normal;for(k in st)c[k]=st[k];
  c.team=B.team;c.skill=B.skill.map(function(v){return v+d;});c.money=(st.money||0)+Math.round(B.money*df.money/60000);c.first=B.first;return c;
};
startBiz=function(o){if(!BIZ[o.co])return;G.co=o.co;G.biz.main=o.co;G.biz.lines[o.co]=newLine(o.co,true);bizDuty();memoClear();
  if(usesWx()){var w=G.wx,f=G.biz.fc;while(f.length<3){_bRoll();f.push(G.wx);}G.wx=w;}      // 第一天就看得到預報
};
/* 第一批應徵者一定找得到自己這行的人 */
function bizCands(l){l.forEach(function(r){if(G.cands.some(function(c){return c.role===r;}))return;var c=newStaff(r,irand(38,46),{age:irand(22,34)});c.id=-(G.cands.length+1)-G.day*20;fillStaff(c);G.cands.push(c);});}
var _bSeed=seedCands;seedCands=function(){if(G.co&&BIZ[G.co])bizCands(BIZ[G.co].team.filter(function(r,i,a){return a.indexOf(r)===i;}));else _bSeed();};
Object.assign(ROLE_W,{wrk:2.2,agt:2.2,mle:2.2,crew:2.2,prod:.5});
COV_NEED.prod=function(n){return 40+bizKeys().length*14+n*.6;};
/* 轉職：上課 10 天，能力剩七成 */
function retrainCost(s){return Math.round(s.wage*2/100)*100;}
function retrain(id,role){
  var s=findStaff(id);if(!s||!ROLES[role]||s.role===role)return "";if(openRoles().indexOf(role)<0)return "還沒有這個職位的工作";if(s.train>0)return "正在上課";if(s.site||s.camp)return "先調回總部";
  if(mgrOf(s.role)===s)return "先請他卸下主管職務";var c=retrainCost(s);if(G.money<c)return "資金不足";
  addMoney(-c,"train");s.role=role;s.skill=Math.max(20,Math.round(s.skill*.7));s.sk=null;fillStaff(s);s.train=10;assignSeats();memoClear();HOOK.log(s.name+" 去上課了，10 天後轉做"+ROLES[role].name,"");return "";
}

/* ---------- 成就 ---------- */
var ACH_BIZ=[
  ["bz_open","不只一種本事","開第二條事業線",function(){return bizKeys().length>=2;}],["bz_all","百業集團","同時有 6 條事業線",function(){return bizKeys().length>=6;}],["bz_top","代名詞","一條事業線升到 5 級",function(){return bizKeys().some(function(k){return bizL(k).lv>=5;});}],
  ["bz_brick","第一塊磚","完成第一件工程",function(){var L=bizL("build");return !!L&&L.n>0;}],["bz_rain","雨停了","一件工程停工 6 天以上，還是準時完成",function(){return !!G.stats.rainOk;}],["bz_house","我蓋的","自己的建案全部賣完",function(){return !!G.stats.devDone;}],
  ["bz_star","伯樂","把藝人帶到 100 萬粉絲",function(){return (G.stats.fanTop||0)>=1e6;}],["bz_rest","先睡一覺","讓心力見底的藝人好好休息",function(){return !!G.stats.restOk;}],
  ["bz_model","自己練的","第一個自家模型完成",function(){return !!G.stats.models;}],["bz_world","追上世界","自家模型超過市場水準",function(){return !!G.stats.modelTop;}],["bz_window","開窗戶","機房太熱時真的選了開窗戶",function(){return !!G.stats.window;}],
  ["bz_night","完美之夜","一場活動的 5 個狀況全部化解",function(){return !!G.stats.perfect;}],["bz_dish","十萬碗","賣出十萬份餐點",function(){return (G.stats.bowls||0)>=1e5;}],["bz_exact","剛剛好","一個檔期賣掉九成以上的貨",function(){return !!G.stats.soldOut;}],
  ["bz_det","名偵探","連續 5 個顧問案判斷正確",function(){return (G.stats.detBest||0)>=5;}],["bz_film","賠光也要拍","慘賠三部之後，拍出賣座片",function(){return !!G.stats.comeback;}],["bz_guard","全世界只有你","準時救援 20 次",function(){return (G.stats.rescue||0)>=20;}],
  ["bz_grad","桃李滿天下","累積 500 位畢業生",function(){return (G.stats.grads||0)>=500;}],["bz_cup","冠軍","戰隊拿下一次總冠軍",function(){return (G.stats.cups||0)>0;}],["bz_full","旺季滿房","旅宿連續兩週幾乎全滿",function(){return !!G.stats.fullHouse;}]
];
ACH_BIZ.forEach(function(a){ACH.push([a[0],a[1],a[2],0]);});
function bizAch(){if(bizKeys().length)ACH_BIZ.forEach(function(a){if(!G.ach[a[0]]&&a[3]())unlock(a[0]);});}

/* ---------- 存檔 ---------- */
SAVE_VER=5;
var _bDefaults=stateDefaults;stateDefaults=function(){var o=_bDefaults();o.co="soft";o.biz={main:null,mainY:0,lines:{},old:{},todo:[],nid:1,duty:{},got:{},need:{},by:{},cov:{},pop:{},popN:0,fc:[],goal:{},ev:18,seen:[],mk:{food:1,ads:1},r0:0,hpD:-99};return o;};
var _bMigrate=migrate;migrate=function(o){
  var isO=function(x){return !!x&&typeof x==="object"&&!Array.isArray(x);};
  if(!isO(o.biz))delete o.biz;else{var B=o.biz;["lines","old","duty","got","need","by","cov","pop","goal","mk"].forEach(function(k){if(!isO(B[k]))B[k]={};});["todo","fc","seen"].forEach(function(k){if(!Array.isArray(B[k]))B[k]=[];});}
  o=_bMigrate(o);var b=o.biz,G0=G;if(!BIZ[o.co])o.co="soft";
  Object.keys(b.lines).forEach(function(k){
    var L=b.lines[k];if(!BIZ[k]||!isO(L)){delete b.lines[k];return;}
    G=o;var D,sd=_seed,id=[o.biz.nid,o.nextId,o.nextPid];try{D=newLine(k,false);}catch(e){D={};}G=G0;_seed=sd;o.biz.nid=id[0];o.nextId=id[1];o.nextPid=id[2];      // 只借來補缺的欄位，不動亂數和編號
    fillDefaults(L,D);
    Object.keys(D).forEach(function(q){if(Array.isArray(D[q]))L[q]=Array.isArray(L[q])?L[q].filter(function(x){return x!=null;}):[];else if(isO(D[q])&&!isO(L[q]))L[q]=D[q];if(typeof D[q]==="number"&&!(typeof L[q]==="number"&&isFinite(L[q])))L[q]=D[q];});
    L.lv=clamp(Math.floor(L.lv)||1,1,5);if(!LEAD_STY[L.sty])L.sty="even";if(L.spec&&!BIZ[k].spec[L.spec])L.spec=null;if(BZ[k].fix)BZ[k].fix(L);
  });
  Object.keys(MKT).forEach(function(k){if(!(b.mk[k]>.5&&b.mk[k]<2))b.mk[k]=1;});["r0","hpD"].forEach(function(k){if(typeof b[k]!=="number"||!isFinite(b[k]))b[k]=0;});
  if(!b.lines[b.main])b.main=Object.keys(b.lines)[0]||null;
  b.todo=b.todo.filter(function(a){return isO(a)&&ASK[a.kind]&&b.lines[a.line]&&(a.kind!=="ev"||BIZEV[a.ref]);});b.fc=b.fc.filter(function(w){return WX[w];});
  o.offers=o.offers.filter(function(x){return !x.biz||b.lines[x.biz];});o.projects.forEach(function(p){if(p.biz&&!b.lines[p.biz])delete p.biz;});
  o.v=SAVE_VER;return o;
};
