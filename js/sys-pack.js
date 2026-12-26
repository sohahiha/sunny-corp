"use strict";
/* ================= 接案的更多玩法：規則 =================
   整包案 G.pack.off（來詢問的）、G.pack.on（進行中）；分潤 sh；轉包出去 sub；作品牆 wall；人脈 net；跟同行的關係 al。
   文字在 data-pack.js，畫面在 ui-pack.js。每一種公司都用得到。 */
var PKP={share:.4,shareN:36,out:.78,outQ:60,exp:21,wait:21,bonus:.15};
function pkOwn(b){return b==="soft"?G.staff.some(function(s){return s.role==="eng";}):!!bizL(b);}
function pkName(b){return b==="soft"?"軟體":BIZ[b].name;}
function pkSize(){var s=G.stage>=4?2:G.stage>=1?1:0;while(s>0&&(CSIZE[s].room>meetingLv()||CSIZE[s].stage>G.stage))s--;return s;}
/* 一段值多少錢：跟同樣大小的案子差不多，多三成；自己做的那一段至少比市價多 5% */
function pkPay(s){var S=CSIZE[s];return round100((S.pts[0]+S.pts[1])/2*(1+Math.min(6,G.stage)*.3)*S.ppp*(.8+G.rep/220)*1.3);}
function pkOf(id){return G.pack.on.filter(function(k){return k.id===+id;})[0]||null;}
function pkFit(P){var own=P.s.filter(function(x){return pkOwn(x[0]);}).length;return P.big?G.stage>=4&&own>=4&&!G.pack.done[P.id]:own>=2||own>=1&&P.s.length<=4&&G.stage>=2;}
function pkRoll(){
  var K=G.pack,used=K.off.concat(K.on).map(function(k){return k.p;}),l=PACKS.filter(function(P){return used.indexOf(P.id)<0&&pkFit(P);});if(!l.length||K.off.length)return null;
  var min=Math.min.apply(null,l.map(function(P){return K.done[P.id]||0;}));l=l.filter(function(P){return (K.done[P.id]||0)===min;});
  var P=wpick(l,function(q){return .4+q.s.filter(function(x){return pkOwn(x[0]);}).length/q.s.length;}),s=pkSize()+(P.big&&pkSize()<2?1:0),o={p:P.id,s:s,v:pkPay(s),exp:G.day+PKP.exp};K.off.push(o);
  HOOK.log("整包案：「"+P.n+"」想把整件事交給你","good");kitAsk("pknew",{p:P.id},{days:PKP.exp});return o;
}
function pkTotal(o){return o.v*PACK_BY[o.p].s.length;}
KIT.pknew=function(a){
  var o=G.pack.off.filter(function(k){return k.p===a.d.p;})[0],P=PACK_BY[a.d.p];if(!o||!P)return null;var own=P.s.filter(function(x){return pkOwn(x[0]);}).length;
  return {kick:"整包案",title:P.n,ic:"brief",tone:"#f6dfae",who:P.who,text:P.x,note:"一共 "+P.s.length+" 段："+P.s.map(function(x){return pkName(x[0]);}).join("→")+"。你們自己能做 "+own+" 段，其他的可以轉包。",
    choices:[{t:"我們全部負責",sub:"總共 "+fmtMoney(pkTotal(o))+"，全部自己做再多 "+pct(PKP.bonus),fn:function(){return pkTake(o.p);}},{t:"先放著想一想",sub:"在「專案」頁等你，還有 "+(o.exp-G.day)+" 天",fn:function(){return "";}},{t:"這次先不接",sub:"",fn:function(){pkNo(o.p);return "他說沒關係，把資料收進袋子裡";}}]};
};
function pkMax(){return G.stage>=4?2:1;}
function pkTake(p){
  var K=G.pack,o=K.off.filter(function(k){return k.p===p;})[0];if(!o)return "這件事已經找別人了";if(K.on.length>=pkMax())return "手上已經有整包案了，先做完再接";
  K.off.splice(K.off.indexOf(o),1);var c=PACK_BY[p].who;K.on.push({id:K.n++,p:p,s:o.s,v:o.v,i:0,q:[],own:[],st:"pick",ref:0,due:G.day+PKP.wait,end:0,got:0,late:0});addClient(c,Math.max(1,o.s));return "";
}
function pkNo(p){G.pack.off=G.pack.off.filter(function(k){return k.p!==p;});return "";}
/* 前一段做得好不好，會影響下一段：好的省 10% 工，差的多 15% */
function pkPrev(k){var q=k.q.length?k.q[k.q.length-1]:60;return q>=72?.9:q<50?1.15:1;}
function pkTpl(b,s){
  for(;s>=0;s--){var l=CONTRACT_TYPES.filter(function(t){return (b==="soft"?!t.biz&&!t.ind:t.biz===b&&!t.xm)&&t.sizes.indexOf(s)>=0&&tplOpen(t)&&Object.keys(t.need).every(function(o){return G.staff.some(function(x){return ROLES[x.role].out===o;});});});if(l.length)return {t:pick(l),s:s};}return null;
}
/* 這一段自己做：變成一件真的案子 */
function pkSelf(id){
  var k=pkOf(id);if(!k||k.st!=="pick")return "";var P=PACK_BY[k.p],S=P.s[k.i];if(!pkOwn(S[0]))return "還沒有"+pkName(S[0])+"這條事業，可以轉包";
  return own(function(){
    var T=pkTpl(S[0],k.s);if(!T)return "現在沒有人會做這一段，可以先請人，或轉包";var n=G.offers.length;_jAdd(T.s,T.t.id);var o=G.offers[n];if(!o)return "現在接不了，晚一點再試";
    var c=clientBy(P.who);o.client=P.who;if(c){o.ind=c.ind;o.p=c.p;}o.bid=0;delete o.rv;o.term="std";o.name=S[1];o.pay=Math.max(k.v,round100(o.pay*1.05));o.days=Math.round(o.days*1.25);o.pack=k.id;var f=pkPrev(k);Object.keys(o.need).forEach(function(t){o.need[t]=Math.max(1,Math.round(o.need[t]*f));});
    var e=acceptOffer(o.id);if(e){declineOffer(o.id);return e;}k.st="work";k.ref=o.id;return "";
  });
}
function pkOutCost(k){return round100(k.v*PKP.out);}
function pkOut(id){
  var k=pkOf(id);if(!k||k.st!=="pick")return "";var c=pkOutCost(k);if(G.money<c)return "資金不足";
  addMoney(-c,"event");k.st="out";k.end=G.day+Math.round([10,18,30,48][k.s]||18);return "";
}
/* 一段做完 */
function pkStep(k,q,self,late){
  var P=PACK_BY[k.p],S=P.s[k.i];k.q.push(Math.round(q));k.own.push(self?1:0);k.late+=late||0;k.i++;k.ref=0;k.st="pick";k.wt=0;k.due=G.day+PKP.wait;
  if(!self){addMoney(k.v,"contract");k.got+=k.v;}
  if(k.i<P.s.length){kitTell({kick:"整包案・第 "+k.i+" 段完成",title:P.n,text:S[2],ic:"brief",tone:"#f6dfae",note:"接下來："+P.s[k.i][1]+"（"+pkName(P.s[k.i][0])+"）。"+(q>=72?"這一段做得好，下一段會省 10% 的工。":q<50?"這一段有點趕，下一段要多花 15% 的工。":"")+"到「專案」頁決定誰來做。"});return;}
  var all=k.own.every(function(x){return x;}),a=sum(k.q,function(x){return x;})/k.q.length,good=a>=55,b=all?round100(k.v*P.s.length*PKP.bonus):0,c=addClient(P.who,Math.max(1,k.s));
  if(b)addMoney(b,"contract");c.trust=clamp(c.trust+(good?all?20:12:-6),0,100);G.rep=clamp(G.rep+(good?1.5+k.s:0)+(P.big?6:0),0,100);G.brand=clamp(G.brand+(good?1+k.s:0)+(P.big?6:0),0,100);mor(good?3:0);
  G.pack.on.splice(G.pack.on.indexOf(k),1);G.pack.done[k.p]=(G.pack.done[k.p]||0)+1;kitStat("pack");if(all)kitStat("packAll");if(P.big)G.stats.expo=1;
  pkWall({n:P.n,c:P.who,b:P.s[P.s.length-1][0],q:Math.round(a),k:"pack",t:P.fin});chron("完成整包案「"+P.n+"」","deal");
  kitTell({kick:"整包案・完成",title:P.n,text:S[2]+"\n\n"+P.fin,ic:"star",tone:"#f6dfae",good:1,note:(all?"全部都是自己做的，多拿 "+fmtMoney(b)+"，":"")+"平均品質 "+Math.round(a)+"，已經掛上作品牆"});
}
function pkFail(k,t){G.pack.on.splice(G.pack.on.indexOf(k),1);var P=PACK_BY[k.p],c=clientBy(P.who);if(c)c.trust=clamp(c.trust-15,0,100);G.rep=clamp(G.rep-1.5,0,100);HOOK.log("整包案「"+P.n+"」停在第 "+(k.i+1)+" 段："+t,"bad");}
function pkQuit(id){var k=pkOf(id);if(!k||k.st==="work")return "這一段還在做";pkFail(k,"你們決定不做了");return "";}

/* ================= 分潤 =================
   少拿六成現金，換三年的一部分營收。多半會賺一點，有些會倒，少數會爆紅 */
function pkShareOk(o){return !!o&&!!o.shc&&!o.pitch&&!o.rush&&!o.bid&&!o.ser;}
function pkShare(id){var o=G.offers.filter(function(x){return x.id===+id;})[0];if(!pkShareOk(o))return "";o.shr=o.shr?0:1;return "";}
function pkShareNew(p,q){
  var r=G.pack,cut=p.pay/PKP.share*(1-PKP.share),x=_rand(),g=(q-p.minQ)*.006,k=x<.3-g?"dead":x>.9-g*.6?"hot":"ok";
  r.sh.push({c:p.client,n:p.name,m:Math.max(10,Math.round(cut*.036)),left:PKP.shareN,age:0,k:k,got:0,cut:Math.round(cut)});if(r.sh.length>12)r.sh.shift();kitStat("share");
  HOOK.log("跟「"+p.client+"」簽了三年的分潤，每個月會收到一點","good");
}
function _rand(){return rand(0,1);}
function pkShareMonth(){
  var K=G.pack;K.sh=K.sh.filter(function(s){
    s.age++;s.left--;var f=s.k==="dead"?s.age>10?0:.7:s.k==="hot"?s.age<6?.8:Math.min(4,.8+(s.age-5)*.4):Math.min(1.25,.7+s.age*.035);
    if(s.k==="dead"&&s.age>10){HOOK.log("「"+s.c+"」"+pick(SHARE_T.dead),"bad");return false;}if(s.k==="hot"&&s.age===6){kitStat("shHot");HOOK.log("「"+s.c+"」"+pick(SHARE_T.hot),"good");}
    var v=Math.round(s.m*f);addMoney(v,"contract");s.got+=v;if(s.left<=0){HOOK.log("「"+s.c+"」的分潤到期了，三年一共收到 "+fmtMoney(s.got),"good");return false;}return true;
  });
}

/* ================= 轉包出去 ================= */
function pkSubMax(){return 1+Math.floor(G.stage/2);}
function pkSubBlock(o){return !o?"案子已經不在了":o.pitch||o.bid||o.rush||o.ser||o.pub||o.free?"這種案子要自己做":G.pack.sub.length>=pkSubMax()?"同時最多轉包 "+pkSubMax()+" 件":CSIZE[o.size].room>meetingLv()?"需要會議室":"";}
function pkSubCost(o,i){var a=G.pack.al["s"+i]||0;return round100(o.pay*(SUBS[i].r-a*.0006));}
function pkSub(id,i){
  var o=G.offers.filter(function(x){return x.id===+id;})[0],e=pkSubBlock(o),S=SUBS[i];if(e)return e;if(!S)return "";var c=pkSubCost(o,i);if(G.money<c)return "資金不足";
  addMoney(-c,"event");declineOffer(o.id);G.pack.sub.push({c:o.client,n:o.name,s:o.size,pay:o.pay,minQ:o.minQ,w:+i,end:G.day+Math.round(o.days*S.t),q:own(function(){return Math.round(clamp(S.q+gauss()*S.s,10,98));})});return "";
}
function pkSubDay(){
  var K=G.pack;K.sub=K.sub.filter(function(u){
    if(u.end>G.day)return true;var good=u.q>=u.minQ,c=addClient(u.c,u.s),v=Math.round(u.pay*(good?1:.6)/10)*10;addMoney(v,"contract");c.trust=clamp(c.trust+(good?3:-9),0,100);G.rep=clamp(G.rep+(good?.3:-1),0,100);
    K.al["s"+u.w]=clamp((K.al["s"+u.w]||0)+5,0,100);kitStat("subbed");HOOK.log("轉包的「"+u.n+"」交件了，品質 "+u.q+(good?"，收到 ":"，客戶不滿意，只付了 ")+fmtMoney(v),good?"good":"bad");return false;
  });
}

/* ================= 跟同行一起做（大型以上） ================= */
function pkMate(o){var T=TPL[o.tpl],b=T&&T.biz||(G.co&&G.co!=="soft"?G.co:"soft"),l=RIV2[b]||RIV2.soft,r=l&&l[o.id%l.length];return r?{n:r[0],d:r[1],p:r[3],b:b}:null;}
function pkJoinOk(o){return !!o&&o.size>=2&&!o.join&&!o.pitch&&!o.bid&&!!pkMate(o);}
function pkAlly(n){return G.pack.al[n]||0;}
function pkJoin(id){
  var o=G.offers.filter(function(x){return x.id===+id;})[0];if(!pkJoinOk(o))return "這件案子不能一起做";var M=pkMate(o),A=ALLY[M.p];if(pkAlly(M.n)<=-40)return "「"+M.n+"」不想再跟你們合作了";
  o.join=M.n;o.jp=M.p;o.pay=round100(o.pay*(1-A.r));Object.keys(o.need).forEach(function(t){o.need[t]=Math.max(1,Math.round(o.need[t]*(1-A.r-.08)));});return "";
}
function pkJoinEnd(p,q,late){
  var K=G.pack,good=q>=p.minQ&&!late;K.al[p.join]=clamp(pkAlly(p.join)+(good?12:late?-14:-5),-100,100);kitStat("join");
  if(p.jp==="wolf"&&pkAlly(p.join)<30&&chance(.3)){var c=clientBy(p.client);if(c)c.trust=clamp(c.trust-12,0,100);HOOK.log("「"+p.join+"」私下請「"+p.client+"」吃了一頓飯","bad");}
  else HOOK.log(good?"和「"+p.join+"」合作得很好，下次會更順":"和「"+p.join+"」合作得不太愉快",good?"good":"");
}

/* ---------- 新案子來的時候，決定有沒有這些玩法 ---------- */
var _pkAdd=addOffer;addOffer=function(size,tplId){var n=G.offers.length;_pkAdd(size,tplId);if(G.offers.length>n&&G.pack)own(function(){pkDress(G.offers[n]);});};
function pkDress(o){
  if(o.pitch||o.rush||o.bid||o.ser||G.stats.contracts<4)return;
  if(o.size<=1&&!clientBy(o.client)&&chance(.12)){o.shc=1;return;}
  var T=TPL[o.tpl],b=T&&T.biz||"soft",l=RIV2[b]||RIV2.soft;if(l&&!clientBy(o.client)&&chance(G.econ.k==="slow"||G.econ.k==="crisis"?.12:.04)){o.under=pick(l)[0];o.pay=round100(o.pay*.85);Object.keys(o.need).forEach(function(t){o.need[t]=Math.max(1,Math.round(o.need[t]*.92));});o.days=Math.round(o.days*1.4);o.minQ=Math.max(15,o.minQ-12);}
}
var _pkStart=contractStart;contractStart=function(p,o){
  ["pack","join","jp","under","pub","intro"].forEach(function(k){if(o[k])p[k]=o[k];});if(o.shr&&!o.pub){p.shr=1;o.term="std";p.pay=Math.round(p.pay*PKP.share/10)*10;}
  _pkStart(p,o);if(p.pub){p.pay=0;p.got=0;}if(p.pack||p.pub||p.under){delete p.hid;p.chg=0;}
};
var _pkQ=projQuality;projQuality=function(p){var q=_pkQ(p);if(p.join&&ALLY[p.jp]&&G.pack)q=q*.62+(ALLY[p.jp].q+pkAlly(p.join)*.1)*.38;return q;};
var _pkPaid=contractPaid;contractPaid=function(p,pay,q,late){
  var K=G.pack,k,r;if(!K)return _pkPaid(p,pay,q,late);r=_pkPaid(p,p.pub?0:pay,q,late);
  if(p.shr)pkShareNew(p,q);if(p.join)pkJoinEnd(p,q,late);if(p.under){K.al[p.under]=clamp(pkAlly(p.under)+6,-100,100);}
  if(p.pub)pkPubEnd(p,q);else if(p.pack){k=pkOf(p.pack);if(k&&k.ref===p.id)pkStep(k,q,true,late);}
  else own(function(){if(p.size>=1&&q>=Math.max(p.minQ+8,66)&&!late&&chance(.5))pkWall({n:p.name,c:p.client,b:(TPL[p.tpl]||{}).biz||"soft",q:Math.round(q),k:"job",t:pick(WALL_T)});pkIntro(p,q,late);});
  return r;
};

/* ================= 客戶的客戶 ================= */
function pkIntro(p,q,late){
  var K=G.pack,c=clientBy(p.client),up=K.net[p.client];
  if(up&&(q<p.minQ||late>3)){var u=clientBy(up);if(u){u.trust=clamp(u.trust-6,0,100);HOOK.log("「"+up+"」聽說你們沒有把「"+p.client+"」的事做好","bad");}return;}
  if(!c||c.trust<62||q<p.minQ||late||G.offers.length>=7||!chance(.22))return;
  var n=G.offers.length;_jAdd(Math.min(p.size,1),TPL[p.tpl]&&TPL[p.tpl].sizes.indexOf(Math.min(p.size,1))>=0?p.tpl:undefined);var o=G.offers[n];if(!o||clientBy(o.client)||K.net[o.client])return;
  o.bid=0;delete o.rv;o.intro=1;o.expire=14;K.net[o.client]=p.client;var d=addClient(o.client,o.size);d.trust=clamp(26+c.trust*.25,0,100);kitStat("intro");
  var l=Object.keys(K.net);if(l.length>40)delete K.net[l[0]];HOOK.log("「"+p.client+"」把你們介紹給「"+o.client+"」","good");
}

/* ================= 公益案（一年一件） ================= */
function pkPubNew(){
  var K=G.pack,l=PUBS.filter(function(x){return K.pubs.indexOf(x[0])<0;});if(!l.length){K.pubs=[];l=PUBS;}var P=pick(l);K.pubY=G.year;K.pub=P[0];kitAsk("pkpub",{i:P[0]},{days:28});return P;
}
function pubOf(i){return PUBS.filter(function(x){return x[0]===i;})[0];}
KIT.pkpub=function(a){
  var P=pubOf(a.d.i);if(!P||G.pack.pub!==a.d.i)return null;
  return {kick:"公益案",title:P[1],ic:"heart",tone:"#f6d9cf",who:P[2],text:P[4],note:"沒有報酬。做完會提高社會形象、名聲和士氣，也會掛上作品牆。",choices:[
    {t:"我們來做",sub:"會變成一件小案子，28 天內做完就好",fn:function(){return pkPubGo(P[0])||"他們一直鞠躬，你也一直鞠躬";}},{t:"捐一筆錢，請別人做",sub:"花 "+fmtMoney(kitU()*1.5)+"，社會形象 +2",fn:function(){addMoney(-Math.round(kitU()*1.5),"event");G.bdim.soc=clamp(G.bdim.soc+2,0,100);G.pack.pub="";return "他們寄來一張謝卡，每個人都簽了名";}},{t:"今年沒有辦法",sub:"",fn:function(){G.pack.pub="";return "他們說，明年再來問問看";}}]};
};
function pkPubGo(i){
  var P=pubOf(i),need={},pts=Math.round(150*(1+Math.min(4,G.stage)*.3)),id=G.nextPid++;if(!P)return "";
  var o={id:id,tpl:"site",name:P[1],size:0,client:P[2],need:need,pay:0,days:28,expire:9,minQ:30,bid:0,term:"std",ind:"edu",p:"rel",pub:i},t=Object.keys(P[3]).filter(function(q){return G.staff.some(function(s){return ROLES[s.role].out===q;});});
  if(!t.length){var c={};G.staff.forEach(function(s){var u=ROLES[s.role].out;if(u&&!ROLES[s.role].support)c[u]=1;});t=Object.keys(c).slice(0,1);}if(!t.length)return "現在沒有人可以做這件事";t.forEach(function(q){need[q]=Math.round(pts*(P[3][q]||1)/sum(t,function(z){return P[3][z]||1;}));});
  if(!TPL.site)o.tpl=CONTRACT_TYPES[0].id;G.offers.push(o);var e=acceptOffer(id);if(e)declineOffer(id);return e;
}
function pkPubEnd(p,q){
  var P=pubOf(p.pub),K=G.pack;if(!P)return;K.pubs.push(P[0]);K.pub="";kitStat("pub");G.bdim.soc=clamp(G.bdim.soc+5,0,100);G.rep=clamp(G.rep+1.5,0,100);mor(3);pkWall({n:P[1],c:P[2],b:"soft",q:Math.round(q),k:"pub",t:P[5]});
  kitTell({kick:"公益案・完成",title:P[1],text:P[5],ic:"heart",tone:"#f6d9cf",good:1,note:"社會形象 +5、名聲 +1.5、士氣 +3"});
}

/* ================= 作品牆 ================= */
function pkWall(x){var W=G.pack.wall;x.y=G.year;x.m=G.month;W.unshift(x);if(W.length>60){for(var i=W.length-1;i>=0;i--)if(W[i].k==="job"){W.splice(i,1);break;}if(W.length>60)W.pop();}if(W.length>=6&&!G.pack.fu){G.pack.fu=1;var m=memGive("p_works");if(m)HOOK.log(m,"good");}}
/* 作品越多，比稿越有說服力 */
var _pkPow=pitchPower;pitchPower=function(o){return Math.round(clamp(_pkPow(o)+Math.min(8,G.pack?G.pack.wall.length*.25:0),0,100));};

/* ================= 每天、每月 ================= */
KDAY.push(function(){
  var K=G.pack;K.off=K.off.filter(function(o){return o.exp>G.day;});pkSubDay();
  K.on.slice().forEach(function(k){
    if(k.st==="work"&&!G.projects.some(function(p){return p.id===k.ref;})&&pkOf(k.id)===k){pkFail(k,"案子沒有做完");return;}
    if(k.st==="out"&&k.end<=G.day){pkStep(k,PKP.outQ,false,0);return;}
    if(k.st==="pick"&&k.due<=G.day){if(!pkSelf(k.id))return;if(!pkOut(k.id))return;k.due=G.day+7;k.wt=(k.wt||0)+1;if(k.wt>=6)pkFail(k,"客戶等太久了");}
  });
});
KMONTH.push(function(){
  pkShareMonth();var K=G.pack;if(G.stage>=1&&G.stats.contracts>=10&&K.on.length<pkMax()&&chance(K.on.length?.14:.3))pkRoll();
  if(K.pubY!==G.year&&G.stats.contracts>=6&&(G.month>=9||chance(.2)))pkPubNew();
});
kitAch([["pk_one","從頭到尾","完成一件整包案",function(){return (G.stats.pack||0)>=1;}],["pk_all","都是我們做的","整包案的每一段都自己做",function(){return (G.stats.packAll||0)>=1;}],["pk_ten","什麼都能包","完成 6 件不同的整包案",function(){return Object.keys(G.pack.done).length>=6;}],["pk_expo","進來坐","完成國際博覽會台灣館",function(){return !!G.stats.expo;}],
  ["pk_hot","早知道全部換分潤","一位分潤的客戶爆紅",function(){return (G.stats.shHot||0)>=1;}],["pk_pub","沒有發票的案子","完成 3 件公益案",function(){return (G.stats.pub||0)>=3;}],["pk_wall","掛不下了","作品牆上有 40 件作品",function(){return G.pack.wall.length>=40;}],["pk_net","朋友的朋友","客戶介紹了 10 位新客戶",function(){return (G.stats.intro||0)>=10;}]]);

/* ================= 存檔 ================= */
kitState("pack",function(){return {off:[],on:[],sh:[],sub:[],wall:[],net:{},al:{},done:{},n:1,pubY:0,pub:"",pubs:[],fu:0};},function(S,o){
  ["off","on","sh","sub","wall","pubs"].forEach(function(k){if(!Array.isArray(S[k]))S[k]=[];});["net","al","done"].forEach(function(k){if(!isObj(S[k]))S[k]={};});
  S.off=S.off.filter(function(k){return isObj(k)&&PACK_BY[k.p]&&k.v>0&&k.exp>0;});S.on=S.on.filter(function(k){return isObj(k)&&PACK_BY[k.p]&&k.id>0&&k.i>=0&&k.i<PACK_BY[k.p].s.length&&k.v>0&&["pick","work","out"].indexOf(k.st)>=0&&Array.isArray(k.q)&&Array.isArray(k.own);});
  S.on.forEach(function(k){k.due=numOr(k.due,o.day+7);k.end=numOr(k.end,o.day+7);k.late=numOr(k.late,0);k.got=numOr(k.got,0);k.s=numOr(k.s,1,0,3);S.n=Math.max(numOr(S.n,1),k.id+1);});S.n=numOr(S.n,1,1,1e9);
  S.off.forEach(function(k){k.s=numOr(k.s,1,0,3);});S.sh=S.sh.filter(function(s){return isObj(s)&&typeof s.c==="string"&&s.m>=0&&s.left>0;});S.sh.forEach(function(s){s.age=numOr(s.age,0,0,99);s.got=numOr(s.got,0);if(["dead","ok","hot"].indexOf(s.k)<0)s.k="ok";});
  S.sub=S.sub.filter(function(u){return isObj(u)&&typeof u.c==="string"&&typeof u.n==="string"&&u.pay>0&&SUBS[u.w]&&u.end>0;});S.sub.forEach(function(u){u.q=numOr(u.q,50,0,100);u.minQ=numOr(u.minQ,40,0,100);u.s=numOr(u.s,0,0,4);});
  S.wall=S.wall.filter(function(w){return isObj(w)&&typeof w.n==="string"&&typeof w.c==="string"&&(w.b==="soft"||BIZ[w.b]);}).slice(0,60);S.wall.forEach(function(w){w.q=numOr(w.q,60,0,100);w.y=numOr(w.y,1);w.m=numOr(w.m,1,1,12);if(typeof w.t!=="string")w.t="";});
  Object.keys(S.net).forEach(function(k){if(typeof S.net[k]!=="string")delete S.net[k];});Object.keys(S.al).forEach(function(k){S.al[k]=numOr(S.al[k],0,-100,100);});Object.keys(S.done).forEach(function(k){if(!PACK_BY[k])delete S.done[k];});
  S.pubs=S.pubs.filter(pubOf);if(S.pub&&!pubOf(S.pub))S.pub="";S.pubY=numOr(S.pubY,0);
});
