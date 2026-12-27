"use strict";
/* ================= 旅宿：員工上限、訂單佔房間、帳目、家具清單 =================
   只管新開的旅宿（L.v2=1），別的行業走不到這裡。
   一、員工上限：看客房數和員工休息室的更衣櫃，不看辦公桌。旅宿的人在自己的工作區做事，沒有座位也不會扣產出。
   二、訂單：p.st={d 入住日, n 幾晚, r 幾間, pol 取消條款, on 住進來了沒, k 住在哪幾間, t 每晚一間的錢, sh 少給了幾間}。
       訂單先佔住那幾天的房間，散客只能住剩下的。退房那天結帳，不再累積工作點數。
   三、錢：訂金、尾款、收回的應收、退還的訂金，都記在「事業收入」，收到現金的那天才算。
   舊存檔裡已經接下的案子沒有 p.st，照原本的方式做完。 */

/* 只做旅宿的公司：沒有開軟體，也沒有開別的事業 */
noDesk=function(){return ihPure();};
function ihPure(){return v2co()==="inn"&&!swOn()&&bizKeys().length<2;}

/* ================= 員工上限 ================= */
function ihHome(r){return dayMemo("ihh:"+r,function(){var x=CFG.inn.rooms.filter(function(q){return q.name&&q.office&&q.roles.indexOf(r)>=0;})[0];return x?x.id:"ihall";});}
/* 這種職位現在最好的工作區是哪一間 */
function ihWork(r){return dayMemo("ihw:"+r,function(){return roomsOf(ihHome(r)).sort(function(a,b){return roomPow(b)-roomPow(a);})[0]||"";});}
deskFree=function(s){return v2co()==="inn"&&!away(s)&&(ihPure()||!!indRole(s.role));};
workOk=function(r){return v2co()!=="inn"||!!ihWork(r);};
function ihLock(){return sum(roomsOf("staffrm"),function(k){return SP.count(k).locker||0;});}
function ihCap(){return IHCAP.base+Math.floor(innAll().length/IHCAP.room)+ihLock()*IHCAP.lock;}
function ihHeads(){return G.staff.filter(deskFree).length;}
/* 旅宿的職位還能不能再聘；空字串是可以 */
function ihFull(r){return v2co()==="inn"&&(ihPure()||!!indRole(r))&&ihHeads()>=ihCap()?"員工休息區不足，現在最多 "+ihCap()+" 位員工":"";}
var _i4Hire=hire;hire=function(id){var c=G.cands.filter(function(x){return x.id===id;})[0],e=c?ihFull(c.role):"";return e||_i4Hire(id);};
var _i4Free=deskless;deskless=function(r){return v2co()==="inn"&&(ihPure()||!!indRole(r))||_i4Free(r);};
var _i4All=0,_i4Seated=seatedStaff;seatedStaff=function(){var l=_i4Seated();return _i4All||v2co()!=="inn"?l:l.filter(function(s){return !deskFree(s);});};
var _i4Assign=assignSeats;assignSeats=function(){_i4All=1;try{_i4Assign();}finally{_i4All=0;}};
var _i4Total=totalSeats;totalSeats=function(){return v2co()!=="inn"?_i4Total():sum(PLOT_KEYS,function(k){var r=roomReady(k);return r&&ROOMS[r.type].office&&!ROOMS[r.type].ind?seatCount(k):0;});};
/* 工作台不夠的時候，大家輪流用；整間都沒有，產出剩一半 */
var _i4Mult=roomMult;roomMult=function(s){
  if(s.seat||!deskFree(s))return _i4Mult(s);var k=ihWork(s.role),v;if(!k)return .5;s.seat={k:k,i:0};try{v=_i4Mult(s);}finally{s.seat=null;}return v;
};
/* 一鍵加人數上限：休息室放得下就多放一個更衣櫃，放不下就再蓋一間 */
function ihMoreRoom(){return roomsOf("staffrm").filter(function(k){var P=SP.plan(SP.reg[k].f,"furnish",k,["locker"]);return P.ok&&!P.no.length;})[0]||"";}
function ihMore(){
  var k=ihMoreRoom();if(!k){if(PLOT_KEYS.some(function(q){var r=G.rooms[q];return r&&r.type==="staffrm"&&r.build;}))return "員工休息室還在裝修，完工就能多聘人";return autoRoom("staffrm");}
  if(G.money<BD.ITEMS.locker.cost)return "資金不足";return SP.commit(SP.reg[k].f,SP.plan(SP.reg[k].f,"furnish",k,["locker"]));
}
/* 有好的休息室，比較多人想來應徵 */
var _i4Lv=roomLvSum;roomLvSum=function(t){return t==="hr"&&v2co()==="inn"?_i4Lv(t)+.5*Math.min(2,_i4Lv("staffrm")):_i4Lv(t);};
/* 用不到的辦公室房間不列出來；已經蓋好的照常使用 */
var _i4Biz=roomBiz;roomBiz=function(t){return !(IHNOROOM.indexOf(t)>=0&&ihPure())&&_i4Biz(t);};

var _i4Open=openRoles;openRoles=function(){var l=_i4Open();return ihPure()?l.filter(function(r){return IHNOROLE.indexOf(r)<0;}):l;};

/* ================= 家具清單 ================= */
/* 每一類有哪些家具：從那些房間的需求表整理出來 */
var _ihFl=null;
function ihFurnList(){
  if(_ihFl)return _ihFl;var o={},all={};
  IHFCAT.forEach(function(c){var l=o[c[0]]=[];c[2].forEach(function(t){RNEED[t].need.concat(RNEED[t].plus).forEach(function(x){if(l.indexOf(x.id)<0&&!/^d_/.test(x.id)&&!BD.ITEMS[x.id].out)l.push(x.id);});});l.forEach(function(id){all[id]=1;});});
  FURN_KEYS.forEach(function(id){var T=BD.ITEMS[id];if(T.ind&&T.ind.indexOf("inn")<0||IHNOFURN.indexOf(id)>=0)return;if(T.out&&(T.ind||T.cat!=="tech"))o.ihout.push(id);else if(!all[id]&&["green","deco","xmas","mem"].indexOf(T.cat)>=0)o.ihdeco.push(id);});
  IHFCAT.slice().reverse().forEach(function(c){o[c[0]].forEach(function(id){all[id]=c[0];});});return _ihFl={by:o,cat:all};
}
function ihFurnOk(id){return !!ihFurnList().cat[id];}
var _i4Plan=SP.plan;SP.plan=function(f,kind,a,c,d,e){var P=_i4Plan(f,kind,a,c,d,e);if(kind==="item"&&P.ok&&ihPure()&&!ihFurnOk(a))BD.fail(P,"旅宿用不到"+BD.ITEMS[a].name);return P;};

/* ================= 房價：全遊戲同一個算法 ================= */
/* 景氣已經算在客人數裡；負責人、時代這些加成算在這裡，所以畫面上的房價就是真的收到的錢 */
function ihX(){return leadMul("inn")*bizMul("inn")/(BIZ.inn.eco[G.econ.k]||1);}
function ihNow(L,k,i){return innNight(L,k,i)*ihX();}
/* 這間現有的床 */
function ihBeds(k){var c=SP.count(k),l=[];["dbed","sbed"].forEach(function(id){if(c[id])l.push(BD.ITEMS[id].name+(c[id]>1?" ×"+c[id]:""));});return l.join("、");}
/* 每天的帳：每一列先算成整數，加起來就是實際收到的錢 */
function ihBook(rows){
  var n=sum(rows,function(r){return r[1];}),x=n>0?ihX():1,t=0;
  rows.forEach(function(r){var v=Math.round(r[1]*x);t+=v;bizAcc("inn",r[0],v);});bizInc("inn",t,true,0);if(t>0)bizXp("inn",t/2400/opsMul());return x;
}

/* ================= 日期 ================= */
function ihDow(d){return ((G.dow+d-G.day)%7+7)%7;}
function ihMd(d){var t=(G.month-1)*28+G.dom-1+d-G.day;t=((t%336)+336)%336;return [Math.floor(t/28)+1,t%28+1];}
function ihDate(d){var m=ihMd(d);return m[0]+"/"+m[1]+"（"+"一二三四五六日".charAt(ihDow(d))+"）";}
function ihSlot(d){return INS[ihMd(d)[0]-1]>=1.2?2:ihDow(d)===4||ihDow(d)===5?1:0;}

/* ================= 訂單 ================= */
function ihOrds(){return G.projects.filter(function(p){return p.st;});}
/* 某一天晚上，訂單佔了幾間 */
function ihBooked(d){return sum(ihOrds(),function(p){return d>=p.st.d&&d<p.st.d+p.st.n?p.st.r:0;});}
function ihOrdKeys(){return dayMemo("ihok",function(){var l=[];ihOrds().forEach(function(p){if(p.st.on)l=l.concat(p.st.k);});return l;});}
/* 昨晚有人住的房間：散客和訂單都算 */
function ihIn(L){return ihOrds().length?L.oc.concat(ihOrdKeys()):L.oc;}
function ihOrdT(o){return IHORD[o.tpl]||IHORD.in2_tour;}
/* 團體價：照平常的房價算，不看你現在把價錢調高還是調低 */
function ihOrdNight(L,d){
  var l=innKeys(),b=ihBase(L)/185,i=ihSlot(d);
  return (l.length?sum(l,function(k){return innGrade(k).r*(.86+.14*roomPow(k));})/l.length:185)*b*[1,1.12,1.3][i]*ihX();
}
function ihOrdPrice(L,o,T){
  var s=o.st,v=0,d;for(d=s.d;d<s.d+s.n;d++)v+=ihOrdNight(L,d);
  return Math.max(100,Math.round(v*s.r*T.m*(roomsOf("banq").length?1.2:1)*(L.sv&&ihLive(L,"whole")?1.1:1)*(o.p==="price"?.94:o.p==="quality"?1.06:1)*o.st.x/10)*10);
}
function ihOrdPay(o){return Math.round(o.pay*IHPOL[o.st.pol].m/10)*10;}
function ihOrdDep(o){return Math.round(ihOrdPay(o)*IHPOL[o.st.pol].dep/10)*10;}
/* 把一件新案子變成訂房的訂單：哪天住、幾晚、幾間、多少錢 */
function ihOrdMake(o){
  var L=v2L("inn"),T=ihOrdT(o),all=Math.max(innKeys().length,3),q=IHOS[Math.min(IHOS.length-1,o.size)],w=IHOLEAD[Math.min(IHOLEAD.length-1,o.size)];if(!L)return;
  own(function(){
    var r=T.all?Math.min(all,q[1]):Math.min(all,Math.max(1,Math.round(irand(q[0],q[1])*(T.k||1)))),n=irand(T.n[0],T.n[1]),d,g=0,ok;
    do{d=G.day+irand(w[0],w[1]);ok=true;for(var i=0;i<n;i++)if(ihBooked(d+i)+r>all)ok=false;}while(!ok&&++g<8);
    o.st={d:d,n:n,r:r,pol:o.st?o.st.pol:"std",x:rand(.95,1.08)};
  });
  o.bid=0;delete o.rv;o.term="std";o.days=o.st.d+o.st.n-G.day;o.expire=Math.max(1,Math.min(Math.max(5,o.expire||6),o.st.d-G.day-1));o.pay=ihOrdPrice(L,o,T);
}
function ihOrdIs(o){var T=TPL[o.tpl];return !!T&&T.biz==="inn"&&!!T.v2&&!!v2L("inn");}
var _i4Dress=dressOffer;dressOffer=function(o){_i4Dress(o);if(ihOrdIs(o))ihOrdMake(o);};
/* 訂房的訂單沒有比稿、急件、需求變更 */
var _i4Job=jobDress;jobDress=function(o){if(!o.st)_i4Job(o);};
var _i4Pk=pkDress;pkDress=function(o){if(!o.st)_i4Pk(o);};
var _i4Miss=missRoles;missRoles=function(q){return q.st?"":_i4Miss(q);};
var _i4Due=dueWarn;dueWarn=function(p){return p.st?"":_i4Due(p);};
var _i4Eta=projETA;projETA=function(p){return p.st?Math.max(0,p.st.d+p.st.n-G.day):_i4Eta(p);};
/* 客房越多，越常有大團來問 */
var _i4Meet=meetingLv;meetingLv=function(){if(!ihPure())return _i4Meet();var n=innKeys().length;return Math.max(_i4Meet(),n>=IHOS[3][0]?3:n>=IHOS[2][0]?2:n>=IHOS[1][0]?1:0);};
/* 訂單一張就佔好幾天，來問的次數比接案公司少，桌上最多擺 IHASK.max 張，不用一直按 */
var _i4Gen=genOffers;genOffers=function(){
  if(!ihPure()){_i4Gen();return;}var g=7+G.rep/5+G.brand/10,q=clamp(IHASK.first-G.rep*IHASK.dn,IHASK.rate,1);G.leads=Math.max(0,G.leads-g*(1-q));
  if(G.offers.length>=IHASK.max){G.leads+=g*q;return;}_i4Gen();
};
/* 能不能接：那幾天有沒有房間。有開「多賣一點房間」的，可以多收一成，但是真的住滿要賠錢 */
function ihOrdRoom(L){return Math.floor(innKeys().length*(L.ob?1.12:1)+(L.ob?.5:0));}
function ihOrdBlock(o){
  var L=v2L("inn"),s=o.st,cap,d;if(!L)return "";if(!L.open)return "開張之後才能接訂單";if(s.d<=G.day)return "入住日已經到了，來不及準備";
  cap=ihOrdRoom(L);for(d=s.d;d<s.d+s.n;d++)if(ihBooked(d)+s.r>cap)return ihDate(d)+" 只剩 "+Math.max(0,cap-ihBooked(d))+" 間空房";return "";
}
/* 接這張訂單會不會超賣 */
function ihOrdOver(o){var n=innKeys().length,s=o.st,m=0;for(var d=s.d;d<s.d+s.n;d++)m=Math.max(m,ihBooked(d)+s.r-n);return m;}
var _i4Block=offerBlock;offerBlock=function(o,b){
  if(o.st)return ihOrdBlock(o);if(v2co()!=="inn"||!G.projects.some(function(p){return p.st;}))return _i4Block(o,b);
  var P=G.projects;G.projects=P.filter(function(p){return !p.st;});try{return _i4Block(o,b);}finally{G.projects=P;}
};
/* 訂單的錢都走這裡：現金、事業收入、這個月的帳，三邊同時記 */
function ihOrdMoney(tag,v){return v?bizInc("inn",v,true,tag):0;}
function ihOrdPol(id,k){var o=G.offers.filter(function(x){return x.id===+id;})[0];if(o&&o.st&&IHPOL[k])o.st.pol=k;return "";}
var _i4Accept=acceptOffer;acceptOffer=function(id){
  var o=G.offers.filter(function(x){return x.id===id;})[0];if(!o||!o.st)return _i4Accept(id);var e=ihOrdBlock(o);if(e)return e;
  var s=o.st,p={id:o.id,kind:"contract",name:o.name,client:o.client,size:o.size,tpl:o.tpl,need:o.need,prog:{},qs:0,qn:0,phase:"stay",pay:ihOrdPay(o),days:0,left:0,minQ:o.minQ,started:G.day,
    term:"std",ind:o.ind,p:"rel",got:ihOrdDep(o),ms:0,biz:"inn",st:{d:s.d,n:s.n,r:s.r,pol:s.pol,on:0,k:[],t:0,sh:0}};
  p.st.t=p.pay/(s.r*s.n);p.days=p.left=s.d+s.n-G.day+2;if(o.pack)p.pack=o.pack;if(o.ser){p.ser=o.ser;var q=serOf(o.ser);if(q){q.st="work";q.ref=p.id;}}
  G.offers=G.offers.filter(function(x){return x!==o;});G.projects.push(p);ihOrdMoney("訂單訂金",p.got);memoClear();
  HOOK.log("接下「"+o.client+"」的"+o.name+"："+ihDate(s.d)+" 入住 "+s.n+" 晚、"+s.r+" 間，總價 "+fmtMoney(p.pay)+(p.got?"，訂金 "+fmtMoney(p.got)+" 已收":""),"");return "";
};
function ihOrdOff(p){G.projects=G.projects.filter(function(x){return x!==p;});memoClear();}
function ihOrdTrust(p,v){var c=clientBy(p.client);if(c){c.trust=clamp(c.trust+v,0,100);c.sat=clamp(c.sat+v,0,100);}}
/* 客人自己取消：照取消條款退訂金 */
function ihOrdFreeCx(p){return p.st.d-G.day>=IHPOL[p.st.pol].free;}
function ihOrdGone(p,why){
  var back=ihOrdFreeCx(p)?p.got:0;ihOrdOff(p);if(back)ihOrdMoney("退還訂金",-back);
  HOOK.log("「"+p.client+"」取消了 "+ihDate(p.st.d)+" 的訂單"+(why?"（"+why+"）":"")+(p.got?back?"，訂金 "+fmtMoney(back)+" 全部退還":"，照取消條款不退訂金 "+fmtMoney(p.got):""),back?"":"bad");
}
/* 我們取消：訂金全退，再賠總價一成 */
function ihOrdDropCost(p){return Math.round(p.pay*.1/10)*10;}
function ihOrdDrop(id){
  var p=ihOrds().filter(function(x){return x.id===+id;})[0];if(!p)return "這張訂單已經不在了";if(p.st.on)return "客人已經住進來了";
  ihOrdOff(p);ihOrdMoney("退還訂金",-p.got);bizPay("inn",ihOrdDropCost(p),"賠償客人");ihOrdTrust(p,-25);G.rep=clamp(G.rep-CSIZE[p.size].rep*.6,0,100);
  HOOK.log("我們取消了「"+p.client+"」的訂單，退還訂金、賠了 "+fmtMoney(ihOrdDropCost(p)),"bad");return "";
}
/* 入住那天完全沒有房間 */
function ihOrdFail(p,why){
  var c=Math.round(p.pay*.3/10)*10;ihOrdOff(p);ihOrdMoney("退還訂金",-p.got);bizPay("inn",c,"賠償客人");ihOrdTrust(p,-30);G.rep=clamp(G.rep-CSIZE[p.size].rep,0,100);G.stats.lateC++;
  HOOK.log("「"+p.client+"」到了門口，"+why+"。退還訂金，再賠 "+fmtMoney(c),"bad");HOOK.toast("⚠ 「"+p.client+"」沒有房間住");HOOK.sfx("error");
}
/* 少給了 m 間、剩 n 晚：那幾間的錢不收，再賠一半 */
function ihOrdShort(L,p,m,n){
  var v=Math.round(p.st.t*m*n/10)*10,c=Math.round(v*.5/10)*10;p.pay=Math.max(0,p.pay-v);p.st.sh+=m;p.st.r-=m;bizPay("inn",c,"賠償客人");L.rv=clamp(L.rv+ihHurt(L,-1.5),5,99);ihOrdTrust(p,-8);
  HOOK.log("「"+p.client+"」少了 "+m+" 間房，少收 "+fmtMoney(v)+"，再賠 "+fmtMoney(c)+"，請他們住到隔壁","bad");
}
/* 退房結帳。總價＝訂金＋尾款；對方說晚點付，尾款就先變成應收帳款 */
function ihOrdEnd(L,p){
  ihOrdOff(p);p.st.k.forEach(function(k){if(L.dk.indexOf(k)<0)L.dk.push(k);});
  var q=projQuality(p),good=q>=p.minQ,qf=clamp(.85+(q-p.minQ)*.012,.75,1.25),n0=G.recv.length,rest=contractPaid(p,p.pay,q,0),r=G.recv.length>n0?G.recv[G.recv.length-1]:null,t=TPL[p.tpl];
  rest=Math.round(rest);if(r)r.b="inn";if(rest)ihOrdMoney("訂單尾款",rest);
  G.rep=clamp(G.rep+CSIZE[p.size].rep*(qf-.8)*.18*(1-G.rep/110),0,100);G.stats.contracts++;if(p.size>=3)G.stats.bigC++;if(p.size<=1)G.stats.smallC=(G.stats.smallC||0)+1;G.qc=(G.qc||0)+1;
  L.n++;bizXp("inn",projTotal(p)/100*qf*.35);if(t&&t.soc&&good)G.bdim.soc=clamp(G.bdim.soc+t.soc,0,100);
  HOOK.log("「"+p.client+"」退房了：總價 "+fmtMoney(p.got+rest+(r?r.v:0))+(p.got?"，訂金 "+fmtMoney(p.got)+" 之前收了":"")+(r?"，尾款 "+fmtMoney(r.v)+" 還沒付，記在應收帳款":"，尾款 "+fmtMoney(rest)+" 今天入帳")+(qf>1.08?"（住得非常滿意）":good?"":"（不太滿意）"),good?"good":"bad");
  HOOK.sfx("good");checkAch();
}
/* 早上：退房、沒有 st 的舊邀約補上日期、客人取消 */
function ihOrdMorning(L){
  ihOrds().forEach(function(p){if(p.st.on&&G.day>=p.st.d+p.st.n)ihOrdEnd(L,p);});
  G.offers.forEach(function(o){if(!o.st&&ihOrdIs(o)&&!o.pitch)ihOrdMake(o);});
  if(L.oa&&staffOf("resv").length)G.offers.slice().forEach(function(o){if(o.st&&!offerBlock(o)&&ihOrdOver(o)<=0)acceptOffer(o.id);});
  ihOrds().forEach(function(p){
    if(p.st.on||p.pack||p.ser||p.st.d<=G.day&&G.wx!=="storm")return;var s=G.wx==="storm"&&p.st.d-G.day<=1;
    own(function(){if(chance(s?.3:IHPOL[p.st.pol].cx*ihCancelM(L)))ihOrdGone(p,s?"颱風":"");});
  });
}
/* 傍晚：訂單的客人先住進打掃好的房間，回傳今晚被訂單佔住的房間 */
function ihOrdEvening(L,l){
  var use=[],free;ihOrds().forEach(function(p){
    if(!p.st.on)return;var m=p.st.k.filter(function(k){return l.indexOf(k)<0;}).length;p.st.k=p.st.k.filter(function(k){return l.indexOf(k)>=0;});
    if(m)ihOrdShort(L,p,m,p.st.d+p.st.n-G.day);if(!p.st.k.length){ihOrdEnd(L,p);return;}use=use.concat(p.st.k);
  });
  free=l.filter(function(k){return L.dk.indexOf(k)<0&&use.indexOf(k)<0;});
  ihOrds().filter(function(p){return !p.st.on&&p.st.d<=G.day;}).sort(function(a,b){return a.id-b.id;}).forEach(function(p){
    var k=free.splice(0,p.st.r);if(!k.length){ihOrdFail(p,L.dk.length?"房間還沒打掃好":"卻沒有空房");return;}
    if(k.length<p.st.r)ihOrdShort(L,p,p.st.r-k.length,p.st.n);p.st.on=1;p.st.k=k;use=use.concat(k);
  });
  var s=L.rv*.45+(L.q||50)*.35+Math.min(1,covOf("rec"))*20;ihOrds().forEach(function(p){if(p.st.on){p.qs+=s-p.st.sh*2;p.qn++;}});memoClear();return use;
}
/* 停業的時候：該入住的進不來，住到一半的提早退房 */
function ihOrdShut(L){
  ihOrds().forEach(function(p){
    if(p.st.on){var n=p.st.d+p.st.n-G.day;if(n>0)ihOrdShort(L,p,p.st.k.length,n);p.st.k=[];ihOrdEnd(L,p);}else if(p.st.d<=G.day)ihOrdFail(p,"但是旅宿停業中");
  });
}
/* 開張：之前來問的人，現在可以把日期定下來 */
function ihOrdOpen(){
  if(ihPure()){for(var i=0;G.offers.length<IHASK.open&&i<6;i++)addOffer(0);var o=G.offers[G.offers.length-1];if(o&&TPL.in2_long){o.tpl="in2_long";o.name=TPL.in2_long.name;}}      // 親友和附近的公司先來捧場，其中一張是長住
  G.offers.forEach(function(o){if(ihOrdIs(o)){ihOrdMake(o);o.expire=Math.max(o.expire,Math.min(6,o.st.d-G.day-1));}});}

/* ---------- 應收帳款：旅宿的尾款收到時，一樣記在事業收入 ---------- */
var _i4Tick=tickClients;tickClients=function(){
  var keep=[],mine=G.recv.filter(function(r){return r.b==="inn"&&!!bizL("inn");});if(!mine.length){_i4Tick();return;}
  mine.forEach(function(r){if(r.d>G.day||debtHold(r)){keep.push(r);return;}G.recv.splice(G.recv.indexOf(r),1);if(!r.v)return;ihOrdMoney("收回應收",r.v);HOOK.log("收到「"+r.c+"」的尾款 "+fmtMoney(r.v),"good");});
  G.recv=G.recv.filter(function(r){return keep.indexOf(r)<0;});_i4Tick();G.recv=keep.concat(G.recv);
};
var _i4Debt=JASK.debt.ch;JASK.debt.ch=function(a){
  var r=debtOf(a.ref.c),l=_i4Debt(a);if(!r||r.b!=="inn"||l.length<2)return l;
  l[1].fn=function(){ihOrdMoney("收回應收",Math.round(r.v*DEBT.cut));G.recv.splice(G.recv.indexOf(r),1);return "錢馬上進來了";};return l;
};
/* 財務頁那張表用的數字。五個數字互相對得起來：
   事業收入＝訂金＋尾款＋收回應收－退還＋房租和其他；資金變化＝事業收入＋其他收入－支出 */
function ihLedger(){
  var L=v2L("inn"),a=L.ac,f=G.fin.cur,o=ihOrds(),t={dep:a["訂單訂金"]||0,bal:a["訂單尾款"]||0,rec:a["收回應收"]||0,back:a["退還訂金"]||0,biz:Math.round(f.biz||0)};
  t.ord=t.dep+t.bal+t.rec+t.back;t.other=t.biz-t.ord;t.net=sum(Object.keys(f),function(k){return f[k];});t.out=t.net-t.biz;t.recv=sum(G.recv,function(r){return r.v;});
  t.wait=sum(o,function(p){return p.pay-p.got;});t.held=sum(o,function(p){return p.got;});t.n=o.length;return t;
}

/* ---------- 存檔：壞掉的訂單修好，修不好就拿掉 ---------- */
var _i4Mig=migrate;migrate=function(o){
  o=_i4Mig(o);var L=o.biz&&o.biz.lines.inn;
  function fix(s){
    if(!isObj(s)||!isFinite(s.d)||!isFinite(s.n)||!isFinite(s.r)||typeof s.d!=="number"||s.n<1||s.r<1)return null;
    s.n=Math.min(60,Math.round(s.n));s.r=Math.min(999,Math.round(s.r));if(!IHPOL[s.pol])s.pol="std";s.x=numOr(s.x,1,.5,2);s.sh=numOr(s.sh,0,0);s.t=numOr(s.t,0,0);s.on=s.on?1:0;s.k=(Array.isArray(s.k)?s.k:[]).filter(function(k){return typeof k==="string";});if(s.on&&!s.k.length)s.on=0;return s;
  }
  o.offers=o.offers.filter(function(x){if(!x.st)return true;x.st=fix(x.st);return !!x.st&&!!L&&!!L.v2;});
  o.projects=o.projects.filter(function(p){if(!p.st)return p.phase!=="stay";p.st=fix(p.st);p.got=numOr(p.got,0,0);p.pay=numOr(p.pay,0,0);return !!p.st&&!!L&&!!L.v2;});return o;
};
