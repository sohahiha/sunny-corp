"use strict";
/* ================= 介面：旅宿的員工上限、團體訂單、對帳表、家具分類 =================
   規則在 sys-inn4.js。只有新開的旅宿會看到，別的行業還是原本的畫面。 */
PX.HEAD.unshift([/^團體訂單|^手上的訂單/,"calendar"],[/^未來 14 天/,"calendar"],[/^旅宿的錢/,"coin"]);

/* ================= 員工上限 ================= */
function ihStaffTxt(){return ihHeads()+"/"+ihCap();}
var _i5Line=seatLine;seatLine=function(){return ihPure()?"員工 "+ihStaffTxt():_i5Line();};
var _i5Stat=seatStat;seatStat=function(a){return ihPure()?stat2("員工上限",a?ihStaffTxt():ihCap()):_i5Stat(a);};
var _i5Name=seatName;seatName=function(s){var k=deskFree(s)&&(s.seat?s.seat.k:ihWork(s.role));return deskFree(s)?"工作地點："+(k&&G.rooms[k]?ROOMS[G.rooms[k].type].name:"還沒有"+ROOMS[ihHome(s.role)].name):_i5Name(s);};
var _i5Full=seatFull;seatFull=function(){return ihPure()?ihHeads()>=ihCap()?"員工休息區不足，最多 "+ihCap()+" 位。想再聘人，先蓋員工休息室或多放更衣櫃。":"":_i5Full();};
/* 上限怎麼算、怎麼加 */
function ihCapBox(){
  var n=innAll().length,k=ihLock(),full=ihHeads()>=ihCap(),r=ihMoreRoom();
  return '<p class="'+(full?"advice warn":"sub")+'">員工 '+ihStaffTxt()+(full?"。員工休息區不足，不能再聘人。":"，還能聘 "+(ihCap()-ihHeads())+" 人。")+'</p>'+
    sub("上限＝"+IHCAP.base+"＋客房 "+n+" 間 → "+Math.floor(n/IHCAP.room)+"＋更衣櫃 "+k+" 個 → "+k*IHCAP.lock)+
    '<div class="btnrow">'+btn((r?"加一個更衣櫃 "+fmtMoney(BD.ITEMS.locker.cost):"蓋員工休息室 約 "+fmtMoney(indCost("staffrm")))+(full?"":"（多 "+IHCAP.lock+" 人）"),"ihMore","",full?"sm":"ghost sm",G.money<(r?BD.ITEMS.locker.cost:indCost("staffrm")))+'</div>';
}
ACT.ihMore=function(){var r=ihMoreRoom(),e=ihMore();memoClear();toast(e||(r?"多了一個更衣櫃，可以再聘 "+IHCAP.lock+" 人":"員工休息室開始裝修了，三天後可以用"));sfx(e?"error":"build");UI.render();UI.hud();};
var _i5Hire=hirePanel;hirePanel=function(){
  var h=_i5Hire();if(v2co()!=="inn")return h;
  if(!ihPure())return h.replace(/(<div class="card[^"]*"><h2>(?:<[^>]*>)*應徵者)/,function(x){return card("旅宿的員工上限",ihCapBox())+x;});
  /* 「座位 n/m」那一段換成員工上限 */
  return h.replace(/<p class="(?:advice warn|sub)">座位 \d+\/\d+[^<]*<\/p>(?:<button[^>]*data-act="buildOn"[^>]*>.*?<\/button>)?/,function(){return ihCapBox();}).replace("人資室越高級，應徵者越多、潛力看得越準；","有員工休息室，來應徵的人會多一點；");
};
var _i5AHire=ACT.hire;ACT.hire=function(v){
  var c=G.cands.filter(function(x){return x.id===+v;})[0];if(!c||v2co()!=="inn"||!(ihPure()||indRole(c.role)))return _i5AHire(v);
  var e=hire(+v);if(e){toast(e);sfx("error");}else{toast(c.name+" 加入公司！");sfx("good");}UI.render();
};
var _i5Eff=roomEffect;roomEffect=function(k){
  var r=G.rooms[k],L=v2L("inn"),T=r&&ROOMS[r.type];if(!L||!T||T.ind!=="inn")return _i5Eff(k);var p=roomPow(k),g;
  if(r.type==="staffrm")return p<=0?roomIdle(k):"更衣櫃 "+(SP.count(k).locker||0)+" 個，可以多聘 "+(SP.count(k).locker||0)*IHCAP.lock+" 人";
  if(r.type==="guest"){if(p<=0)return roomIdle(k);g=innGrade(k);return g.name+"・"+ihBeds(k)+"・現在一晚 "+fmtMoney(ihNow(L,k,innSlot(false)));}
  if(!T.office)return _i5Eff(k);var b=Math.round(T.bonus*Math.min(1,p)*100);
  return G.staff.filter(function(s){return deskFree(s)&&(s.seat?s.seat.k:ihWork(s.role))===k;}).length+" 人在這裡工作"+(b?"・"+T.roles.map(function(x){return ROLES[x].name;}).join("、")+"產出 +"+b+"%":"");
};
var _i5Card=roomCard;roomCard=function(k){
  var h=_i5Card(k),r=G.rooms[k],L=v2L("inn");if(!L||!r||!indN(r.type)||r.type==="guest"&&!SP.reg[k])return h;
  if(r.type==="guest"&&!r.build&&roomPow(k)>0)h=h.replace(ROOMS.guest.name+"　效果",innGrade(k).name+"　效果");
  return h.replace("坐在這裡：","在這裡工作：");
};
/* 必要家具寫「單人床」，但是放雙人床也算：照實際放的那一張寫 */
var _i5Row=fRow;fRow=function(k,x){var c=x.id==="sbed"&&x.v===undefined&&v2L("inn")&&SP.count(k);return c&&!c.sbed&&c.dbed?_i5Row(k,Object.assign({},x,{id:"dbed"})):_i5Row(k,x);};
/* 空房間的用途：旅宿沒有「辦公」這一類，老闆辦公室放到後面 */
var _i5Grp=roomGrps;roomGrps=function(){return _i5Grp().map(function(x){return x[0]==="work"&&noDesk()?["work","管理",x[2]]:x[0]==="biz"&&noDesk()?null:x;}).filter(Boolean);};

/* ================= 團體訂單 ================= */
function ihOrdWhen(s){return ihDate(s.d)+" 入住・"+s.n+" 晚・"+s.r+" 間";}
/* 取消條款一句話說完 */
function ihPolTxt(q,d){var P=IHPOL[q];return P.free>999?"取消一律不退訂金":d-P.free<=G.day?"現在取消就不退訂金了（離入住不到 "+P.free+" 天）":ihDate(d-P.free)+" 以前取消，訂金全退；之後不退";}
function ihOrdCard(o){
  var s=o.st,e=offerBlock(o),c=clientBy(o.client),ov=e?0:ihOrdOver(o),pay=ihOrdPay(o),dep=ihOrdDep(o);
  return '<div class="proj"><div class="proj-head"><span class="tag ih-kind">'+ihOrdT(o).t+'</span><b>'+esc(o.client)+'</b><span class="price">'+fmtMoney(pay)+'</span></div>'+
    '<div class="sub"><b>'+ihOrdWhen(s)+'</b></div><div class="sub">一間一晚約 '+fmtMoney(pay/s.r/s.n)+"・"+(c?"信任 "+Math.round(c.trust):"新客戶")+"・"+o.expire+" 天內要回覆</div>"+
    (e?"":'<div class="mini strong">取消條款</div><div class="diff">'+Object.keys(IHPOL).map(function(k){var P=IHPOL[k],q=Math.round(o.pay*P.m/10)*10;return '<button type="button" class="'+(s.pol===k?"on":"")+'" data-act="ihPol" data-v="'+o.id+":"+k+'">'+P.n+'<small>訂金 '+pct(P.dep)+"・"+fmtMoney(q)+'</small></button>';}).join("")+'</div>'+
      sub("接單當天收訂金 "+fmtMoney(dep)+"，退房那天收尾款 "+fmtMoney(pay-dep)+"。客人"+ihPolTxt(s.pol,s.d)+"。"))+
    (ov>0?'<p class="advice warn">那幾天會超賣 '+ov+" 間。如果大家都來，少一間要賠半間的錢，評價也會掉。</p>":"")+(e?'<div class="sub bad-t">'+e+'</div>':"")+
    '<div class="btnrow">'+btn("接單，收訂金 "+fmtMoney(dep),"acceptO",o.id,"sm",!!e)+btn("婉拒","declineO",o.id,"ghost sm")+'</div></div>';
}
act("ihPol",function(v){var a=v.split(":");return ihOrdPol(a[0],a[1]);});
act("ihAuto",function(v){v2L("inn").oa=+v;return "";});
var _i5Offer=offerPanel;offerPanel=function(){
  var L=v2L("inn");if(!L)return _i5Offer();var a=G.offers.filter(function(o){return o.st;}),b=G.offers.filter(function(o){return !o.st;}),h;
  h=card("團體訂單",(a.length?a.map(ihOrdCard).join(""):sub(L.open?"現在沒有人來問。名聲越高、訂房專員和業務越強，來問的團體越多。":"開張之後，才會有團體來訂房。"))+
    (staffOf("resv").length?bzTog("有空房就自動接單","訂房專員每天早上幫你接，不會超賣","ihAuto",L.oa?0:1,L.oa):"")+sub("接下的訂單會先佔住那幾天的房間，散客只能住剩下的。"));
  if(b.length||!ihPure()){var all=G.offers;G.offers=b;try{h+=_i5Offer();}finally{G.offers=all;}}return h+ihCalCard();
};
/* 未來 14 天，每天被訂單佔掉幾間 */
function ihCalCard(){
  var n=innKeys().length,h="",i,d,b;for(i=0;i<14;i++){d=G.day+i;b=ihBooked(d);h+='<div class="'+(ihDow(d)>3&&ihDow(d)<6?"we":"")+(b>n?" ov":"")+'"><small>'+"一二三四五六日".charAt(ihDow(d))+'</small><i><b style="height:'+Math.round(Math.min(1,n?b/n:0)*100)+'%"></b></i><span>'+Math.max(0,n-b)+'</span><small>'+(i===0||ihMd(d)[1]===1?ihMd(d).join("/"):ihMd(d)[1])+'</small></div>';}
  return card("未來 14 天",'<div class="ih-cal">'+h+'</div>'+sub("橘色是團體訂單佔掉的房間，數字是還能賣給散客的間數。一共 "+n+" 間客房。"));
}
function ihOrdState(p){var s=p.st;return s.on?"住宿中，"+ihDate(s.d+s.n)+" 退房":s.d<=G.day?"今天入住":(s.d-G.day)+" 天後入住";}
function ihOrdRow(p){
  var s=p.st,n=Math.max(0,Math.min(s.n,G.day-s.d));
  return '<div class="proj"><div class="proj-head"><span class="tag ih-kind">'+ihOrdT(p).t+'</span><b>'+esc(p.client)+'</b><span class="price">'+fmtMoney(p.pay)+'</span></div><div class="sub">'+ihOrdWhen(s)+"・<b>"+ihOrdState(p)+'</b></div>'+(s.on?bar(n,s.n,"var(--bar-mid)"):"")+
    sub("訂金 "+fmtMoney(p.got)+" 已收・尾款 "+fmtMoney(p.pay-p.got)+" 退房那天收"+(s.sh?'・<span class="bad-t">少給了 '+s.sh+" 間</span>":""))+(s.on?"":sub("取消條款「"+IHPOL[s.pol].n+"」：客人"+ihPolTxt(s.pol,s.d)+"。")+'<div class="btnrow">'+btn("取消這張訂單","ihDrop",p.id,"ghost sm danger")+'</div>')+'</div>';
}
ACT.ihDrop=function(id){
  var p=ihOrds().filter(function(x){return x.id===+id;})[0];if(!p)return;
  confirmBox("取消「"+p.client+"」的訂單？","是我們反悔，所以訂金 "+fmtMoney(p.got)+" 要全部退還，再賠總價的一成 "+fmtMoney(ihOrdDropCost(p))+"。名聲和對方的信任也會下降。",function(){var e=ihOrdDrop(id);toast(e||"訂單取消了");sfx(e?"error":"click");UI.render();});
};
function ihOrdPanel(){
  var l=ihOrds().slice().sort(function(a,b){return a.st.d-b.st.d;});
  return card("手上的訂單 "+l.length,(l.length?longList("ihord",l,ihOrdRow,8):sub("手上沒有訂單。到「案子」看看有誰來問。"))+(G.offers.some(function(o){return o.st;})?'<div class="btnrow">'+btn("看新的訂單","sv","proj:offer","sm")+'</div>':""))+ihCalCard();
}
/* 舊的進行中專案（軟體案、更新前接的案子）照原本的卡片；沒有就不顯示 */
var _i5Proj=PANELS.proj;PANELS.proj=function(){
  var L=v2L("inn"),c=UI.view.proj;if(!L||c==="offer"||c==="biz"||c==="client")return _i5Proj();
  var P=G.projects,h;G.projects=P.filter(function(p){return !p.st;});try{h=_i5Proj();}finally{var keep=G.projects.length;G.projects=P;}
  var i=h.indexOf('<div class="card');if(i<0)i=h.length;
  return h.slice(0,i)+ihOrdPanel()+(keep||!ihPure()?h.slice(i):h.slice(i).split('<div class="card').filter(function(x){return x&&x.indexOf("由上往下優先")<0&&x.indexOf("需求變更")<0;}).map(function(x){return '<div class="card'+x;}).join(""));
};
var _i5Mini=projMini;projMini=function(p){
  if(!p.st)return _i5Mini(p);var s=p.st;
  return '<div class="item proj-mini" data-act="tab" data-v="proj"><span class="who"><b>'+esc(p.client)+"・"+ihOrdT(p).t+'</b>'+bar(s.on?Math.max(0,G.day-s.d):0,s.n,"var(--bar-mid)")+'<small>'+ihDate(s.d)+"・"+s.n+" 晚・"+s.r+" 間・"+ihOrdState(p)+'</small></span></div>';
};
/* 右上角的小標籤：訂單不是「剩幾天」，改說誰要入住 */
var _i5Hud=UI.hud;UI.hud=function(){
  if(!G||!G.started||!G.projects.some(function(p){return p.st;}))return _i5Hud();var P=G.projects,l=ihOrds();G.projects=P.filter(function(p){return !p.st;});try{_i5Hud();}finally{G.projects=P;}
  var t=l.filter(function(p){return !p.st.on&&p.st.d-G.day<=2;}).sort(function(a,b){return a.st.d-b.st.d;})[0];if(t&&$("objectiveChip").textContent.indexOf("發薪日")===0&&MONTH_DAYS-G.dom+1>2)$("objectiveChip").textContent="「"+t.client+"」"+(t.st.d<=G.day?"今天":t.st.d-G.day+" 天後")+"入住";
};

/* ================= 財務：錢怎麼對起來 ================= */
function ihMoneyCard(){
  var L=v2L("inn");if(!L||!L.open)return "";var t=ihLedger();
  function r(a,b,v,c){return '<tr'+(c?' class="total"':"")+'><td>'+a+(b?'<br><small>'+b+'</small>':"")+'</td><td class="'+(v<0?"neg":"pos")+'">'+(v>0?"+":"")+fmtMoney(v)+'</td></tr>';}
  return card("旅宿的錢怎麼算（這個月）",'<table class="settle">'+
      r("訂單訂金","接單那天收",t.dep)+r("訂單尾款","退房那天收",t.bal)+r("收回應收","之前欠的尾款，今天才付",t.rec)+(t.back?r("退還訂金","訂單取消",t.back):"")+r("房租和其他","散客房租、服務方案，扣掉抽成和備品",t.other)+r("＝ 事業收入","",t.biz,1)+
      r("其他收入和支出","薪水、蓋房間、投資款等等",t.out)+r("＝ 這個月資金變化","",t.net,1)+'</table>'+
    bzHead("還沒進來的錢")+'<table class="settle">'+r("應收帳款","客人退房了，尾款還沒付",t.recv)+r("還沒收的尾款","手上 "+t.n+" 張訂單，退房那天才會收",t.wait)+'</table>'+
    sub("收到現金的那一天，才算進事業收入和資金。應收帳款和還沒收的尾款都不算。"+(t.held?"手上的訂單已經先收了訂金 "+fmtMoney(t.held)+"。":"")));
}
var _i5Money=PANELS.money;PANELS.money=function(){
  var h=_i5Money();if(!v2L("inn"))return h;if(noDesk())h=h.replace(/外包案收入/g,"老客戶合作費");var c=UI.view.money;if(c==="flow"||c==="inv")return h;
  var i=h.indexOf('<div class="card');return i<0?h+ihMoneyCard():h.slice(0,i)+ihMoneyCard()+h.slice(i);
};

/* ================= 家具清單：只列旅宿用得到的 ================= */
var _i5Cats=furnCats;furnCats=function(){return noDesk()?IHFCAT.map(function(c){return [c[0],c[1]];}):_i5Cats();};
function ihCatOf(id){return ihFurnList().cat[id]||"ihf1";}
var _i5List=BM.list;BM.list=function(){
  if(!noDesk()||BM.cat==="room")return _i5List();var by=ihFurnList().by;if(!by[BM.cat])BM.cat=ihCatOf(BM.tool);return by[BM.cat].filter(furnOk);
};
var _i5Set=BM.set;BM.set=function(t){_i5Set(t);if(noDesk()&&BD.ITEMS[t]&&BM.cat!=="room"){BM.cat=ihCatOf(t);BM.bar();}};
var _i5Tray=BM.tray;BM.tray=function(){if(noDesk()&&BD.ITEMS[BM.tool]&&BM.cat!=="room"&&!ihFurnList().by[BM.cat])BM.cat=ihCatOf(BM.tool);return _i5Tray();};
var _i5Furn=ACT.bmFurn;ACT.bmFurn=function(){if(noDesk()&&!ihFurnOk(BM.item)){BM.item="recdesk";BM.cat="ihf1";}_i5Furn();};
var _i5For=furnFor;furnFor=function(id,max){
  if(!noDesk())return _i5For(id,max);var K=ROOM_KEYS;ROOM_KEYS=K.filter(function(t){return roomBiz(t)&&(ROOMS[t].ind||IHFCAT.some(function(c){return c[2].indexOf(t)>=0;})||t==="garden");});try{return _i5For(id,max);}finally{ROOM_KEYS=K;}
};
