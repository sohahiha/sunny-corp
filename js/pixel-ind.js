"use strict";
/* ================= 像素畫面：旅宿、餐飲、農場的房間、家具、作物、制服 =================
   畫法和 pixel-furn.js、pixel-new4.js 一樣：全部程式畫、沒有圖檔，光從左上來、描邊 PX.EDGE、一格 32 像素。
   會隨營業改變的有兩種：客房的床（鋪好、睡人、還沒打掃）和田裡的作物（種下到成熟），變了就在 staticKey 記一筆，場景會重畫。 */
Object.assign(PX.HUE,{ihall:"gold",guest:"blue",linen:"green",laundry:"blue",bfroom:"orange",fixroom:"grey",gift:"pink",spa:"green",banq:"purple",
  kitch:"grey",dining:"orange",bbar:"wood",fcold:"blue",washr:"green",takeo:"gold",waita:"wood",rdkit:"purple",ckit:"grey",
  nursr:"leaf",ghouse:"green",barn:"wood",packr:"orange",coldw:"blue",stall:"gold",agtour:"leaf",procs:"orange"});
Object.assign(PX.FLOOR,{ihall:["marble"],guest:["oak"],linen:["tile","green"],laundry:["tile","blue"],bfroom:["check","orange"],fixroom:["concrete"],gift:["oak"],spa:["eco"],banq:["carpet","red2"],
  kitch:["tile","grey"],dining:["walnut"],bbar:["check","gold"],fcold:["tile","blue"],washr:["tile","green"],takeo:["check","gold"],waita:["oak"],rdkit:["tile","purple"],ckit:["tile","grey"],
  nursr:["check","green"],ghouse:["concrete"],barn:["concrete"],packr:["concrete"],coldw:["tile","blue"],stall:["oak"],agtour:["eco"],procs:["tile","orange"]});
Object.assign(PX.ALIAS,{calendar:"cal"});

/* ================= 家具 ================= */
(function(){
  var ST=[PX.PAL.grey[0],PX.PAL.grey[1],PX.PAL.grey[2],PX.PAL.grey[4]];      // 不鏽鋼
  function plate(p,x,y,N,c){p(x,y,8,4,N[0]);p(x,y+3,8,1,N[2]);p(x+2,y,4,2,c);}
  function sign(p,N,B,W,c,lo){p(8,36,4,20,W[3]);p(50,36,4,20,W[3]);p(8,36,1,20,W[2]);p(50,36,1,20,W[2]);p(1,5,60,33,W[4]);p(1,5,60,2,W[2]);p(4,8,54,27,c);p(4,8,54,2,W[0]);p(4,33,54,2,lo);p(5,55,10,2,W[4]);p(47,55,10,2,W[4]);}
  Object.assign(PX.FI,{
    /* ---------- 旅宿 ---------- */
    parkc:[62,94,function(p,N){p(1,1,60,92,"#8b8d96");var r=PX.rng(9);for(var i=0;i<60;i++)p(3+Math.floor(r()*55),3+Math.floor(r()*86),2,1,i%2?"#9a9ca5":"#7c7e88");p(1,1,3,92,N[0]);p(58,1,3,92,N[0]);p(1,1,60,3,N[0]);p(25,68,3,16,N[0]);p(25,68,10,3,N[0]);p(33,70,3,6,N[0]);p(25,75,10,3,N[0]);}],
    /* ---------- 餐飲 ---------- */
    /* ---------- 農場 ---------- */
  });
  ["recdesk","gbath","tvset","gdesk","mcart","linensh","washm","bfbar","wbench","keyrack","locker","aircon","lugg","souvsh","onsen","innsign","cstove","prept","ovenb","wstat","barct","menub","ckdesk","coldcab","sinkw","pickw","foodsign","seedt","toolrk","tractor","sprnk","packt","stallt","farmsign","scarec","tourt","juicer"].forEach(function(k){PX.ONE[k]="fi:"+k;});
  /* 靠牆的工作台：圖在上面那一格，人站在下面那一格 */
  ["mcart","wbench","cstove","ckdesk","sinkw","seedt","toolrk","packt"].forEach(function(k){PX.SETS[k]=function(){return [[PX.fi(k),32,30]];};});
  PX.SETS.wstat=function(){return [[PX.fi("wstat"),16,30]];};
})();
/* 服務站的人站在後面那一格的前方，面向客人 */
PX.SETS.table2=function(it,T){return [[PX.seat("orange"),16,22],[PX.fi("tbl2"),16,48],[PX.seat("orange",1),16,62]];};
PX.SETS.parkc=function(it){var o=[[PX.fi("parkc"),32,95,0,.4]],L=v2L("inn"),n=PX.nth("parkc",it);if(L&&L.oc&&n<ihIn(L).length*.6)o.push([PX.carUp(n),32,84,0,84]);return o;};
/* 旅館、餐廳、農場的公司名字掛在門口的招牌上，不擋住大廳 */
PX.signAt=function(){if(!v2co())return null;var it=SP.fl[1].B.items.filter(function(i){return /^(inn|food|farm)sign$/.test(i.t);})[0];return it?[it.x*32+32,it.y*32-22]:null;};
/* 這是第幾件同樣的東西 */
PX.nth=function(id,it){var n=0;SP.fl[1]&&SP.fl[1].B.items.some(function(q){if(q.t!==id)return false;if(q.id===it.id)return true;n++;return false;});return n;};
PX.carUp=function(n){var h=["red","blue","gold","green"][n%4];return PX.asset("carup_"+h,44,72,function(p){var N=PX.PAL.grey,R=PX.PAL[h],a=R[h==="red"?0:2],b=h==="red"?"#ec7a6c":R[1],d=h==="red"?R[1]:R[3];
  p(3,12,4,12,N[6]);p(37,12,4,12,N[6]);p(3,48,4,12,N[6]);p(37,48,4,12,N[6]);p(5,2,34,66,a);p(5,2,3,66,b);p(36,2,3,66,d);p(8,1,28,2,b);p(9,18,26,10,N[5]);p(11,19,22,8,PX.PAL.blue[1]);p(12,20,6,2,N[0]);p(9,28,26,20,a);p(9,28,26,1,b);p(9,48,26,8,N[5]);p(11,49,22,5,PX.PAL.blue[2]);p(5,64,34,4,d);p(8,3,6,3,PX.PAL.gold[0]);p(30,3,6,3,PX.PAL.gold[0]);p(7,65,6,2,PX.PAL.red[0]);p(31,65,6,2,PX.PAL.red[0]);p(17,65,10,2,N[0]);});};

/* ---------- 床：0 鋪好、1 有人睡、2 還沒打掃 ---------- */
PX.bed2=function(dbl,st,hue){
  var k="gbed_"+(dbl?"d":"s"),b=PX.pic(k+(st===2?2:0)+hue);if(st!==1||!LPC.ok)return b;
  return PX.sprite("sleep_"+k+hue,b.width,b.height,function(p,c){c.drawImage(b,0,0);(dbl?[17,46]:[16]).forEach(function(x,i){LPC.sleep(c,x,dbl?8:4,i);});},null);
};
/* 晚上和清晨看得到客人在睡覺，早上床是亂的，房務打掃完才鋪好 */
PX.bedSt=function(k){
  var L=v2L("inn");if(!L||!L.open||!k)return 0;if(L.dk.indexOf(k)>=0)return 2;if(ihIn(L).indexOf(k)<0)return 0;
  var t=G.clock;return t<555||t>1170?1:t<660+(SP.reg[k]?SP.reg[k].box[0]%6:0)*30?2:0;
};
["sbed","dbed"].forEach(function(id){PX.SETS[id]=function(it){var F=SP.fl[curFloor()],k=F&&F.key[F.D.id[it.y*BD.W+it.x]],h=["blue","green","pink","purple"][(k&&SP.reg[k]?SP.reg[k].box[0]+SP.reg[k].box[1]*3:0)%4];return [[PX.bed2(id==="dbed",it.id===1&&it.x===1&&it.y===0?0:PX.bedSt(k),h),id==="dbed"?32:16,63]];};});

/* ================= 作物 =================
   PX.crop(種類, 0~4)：剛種下、發芽、長大、快好了、可以收。圖 22×34，底部是土面。 */
PX.crop=function(c,s){return PX.pic("crop_"+c+s)||PX.pic("crop_leaf"+s);};
PX.cropImg=function(c,g){var s=PX.cropSt(g),k="cropimg_"+c+s;if(!PX.cache[k])PX.cache[k]=PX.crop(c,s).toDataURL();return '<img class="furn-img" alt="" src="'+PX.cache[k]+'" height="30">';};
PX.cropSt=function(g){return g>=1?4:g>=.68?3:g>=.34?2:g>=.1?1:0;};
/* 田的樣子由那一塊田現在種什麼決定 */
PX.fieldOf=function(it){var L=v2L("farm"),f=curFloor();return L&&L.f.filter(function(x){return x.i===it.id&&(x.fl||1)===f&&BD.ITEMS[it.t][x.gh?"id_":"id_"]===undefined&&(it.t==="gbed")===!!x.gh;})[0]||null;};
PX.soil=function(kind,wet){return PX.pic(kind==="gbed"?"gbed_box"+wet:"soil_field"+wet);};
function cropRows(it,f,xs,ys,base){
  var o=[],s=f&&f.c?f.st==="ripe"?4:PX.cropSt(f.g):-1;if(s<0){if(f&&f.st==="rest")ys.forEach(function(y,j){o.push([PX.crop("leaf",1),xs[(j*2+1)%xs.length],y,0,y-6]);});return o;}
  var S=PX.crop(f.c,s);ys.forEach(function(y){xs.forEach(function(x,i){o.push([S,x,y+(i%2),0,y-6+i*.01]);});});return o;
}
PX.SETS.field=function(it){
  var f=PX.fieldOf(it),o=[[PX.soil("field",G&&G.wx==="rain"||indItem("sprnk")>0?1:0),48,64,0,.3]].concat(cropRows(it,f,[14,31,48,65,82],[21,39,57]));
  if(f&&f.net&&f.c)o.push([PX.sprite("cropnet",96,54,function(p){var N=PX.PAL.grey;[4,48,90].forEach(function(x){p(x,8,2,44,N[3]);});for(var y=4;y<34;y+=4)p(3,y,90,1,"rgba(255,255,255,.75)");for(var x=3;x<94;x+=6)p(x,4,1,30,"rgba(255,255,255,.6)");p(3,3,90,2,N[0]);},null),48,60,0,60]);return o;
};
PX.SETS.gbed=function(it){return [[PX.soil("gbed",1),32,31]].concat(cropRows(it,PX.fieldOf(it),[10,25,40,55],[15]).map(function(q){q[4]=31.5;return q;}));};

/* 作物長大、客房的床變了，場景就重畫 */
var _iKey=staticKey;staticKey=function(){
  var k=v2co(),L=k&&v2L(k);if(!L||k==="food")return _iKey();
  return _iKey()+"|"+(k==="farm"?(G.wx==="rain"?"r":"")+L.f.map(function(f){return (f.c||f.st||"-")+(f.c?f.st==="ripe"?4:PX.cropSt(f.g):"")+(f.net?"n":"");}).join(","):k==="inn"?innKeys().map(PX.bedSt).join("")+ihIn(L).length:"");
};

/* ================= 制服 =================
   這裡決定誰穿哪一種制服；衣服和帽子的圖在 js/pixel-lpc.js。 */
PX.wearOf=function(s){var k=v2co(),x=k&&indRole(s.role);return x&&x.wear||"";};
var _iLook=PX.look;PX.look=function(p){
  if(p.lk)return Object.assign({},p.lk);var o=_iLook(p),s=p.kind==="staff"?p.s||findStaff(p.sid):null,w=s&&PX.wearOf(s);
  if(w){o.wear=w;o.top=s.skill>=65?1:0;o.suit=w==="suit";}
  return o;
};
/* 站在工作台前面的人不坐下；房務人員出門會推車 */
PX.stands=function(p){if(p.kind!=="staff"||!p.sit||p.state!=="work")return false;var s=findStaff(p.sid),q=s&&s.seat&&(SP.slots[s.seat.k]||[])[s.seat.i];return !!(q&&q.it&&BD.ITEMS[q.it.t].stand);};
PX.cartS=function(){return PX.pic("hk_cart");};
var _iDraw=drawPerson;drawPerson=function(c,p){
  if(p.job==="cart"&&!p.sit){var m=PX.mem.get(p),f=m&&m.flip;PX.put(c,PX.cartS(),Math.round(p.x)+(f?-32:9),Math.round(p.y)-17,!!f);}
  _iDraw(c,p);
};

/* ================= 現場的作息：週末輪班、客人、下田、打掃 ================= */
function onSite(s){var L=v2L(v2co());return !!L&&!!L.open&&!!indRole(s.role)&&indRole(s.role).layer!=="mgmt"&&!!ROLES[s.role].ind||!!L&&!!L.open&&s.role==="farmer";}
var _iOff=offToday;offToday=function(s){return onSite(s)?(s.id+G.dow)%7===0||(s.id+G.dow)%7===3:_iOff(s);};
var _iEnd=endOf;endOf=function(s,e){return onSite(s)&&v2co()!=="farm"?Math.max(e,1235):_iEnd(s,e);};
var _iLunch=noLunch;noLunch=function(s){return onSite(s)&&v2co()!=="farm"||_iLunch(s);};
/* 去別的地方工作一下：房務去客房、農夫和採收工人下田、服務生走到桌邊 */
var _iJob=jobSpot;jobSpot=function(p,s){
  var k=v2co(),L=k&&v2L(k),q;if(!L||!L.open||p.f!==1)return _iJob(p,s);
  if(k==="inn"&&s.role==="maid"){var l=innKeys().filter(function(r){return floorOf(r)===1&&PX.bedSt(r)===2;});if(!l.length)l=innKeys().filter(function(r){return floorOf(r)===1;});q=roomSpot(l);if(q)p.job="cart";return q;}
  if(k==="inn"&&s.role==="fixer")return roomSpot(innKeys().filter(function(r){return floorOf(r)===1;}));
  if(k==="farm"&&["farmer","picker","agron"].indexOf(s.role)>=0){var F=SP.fl[1].B.items.filter(function(i){return i.t==="field";});if(!F.length)return roomSpot(roomsOn("ghouse",1));var i=F[Math.floor(Math.random()*F.length)];q=here(i.x+.4+Math.random()*2.2,i.y+.5+Math.random()*1.2,1);return q<0?null:spotOf(q);}
  if(k==="food"&&s.role==="waiter")return roomSpot(roomsOn("dining",1));
  return _iJob(p,s);
};
function onOpen(k){var L=v2L(k);return !!L&&!!L.open;}
function dinnerTime(){return v2co()==="food"&&onOpen("food")&&G.dow<5&&G.clock>720&&G.clock<1215;}      // 晚餐尖峰照正常速度走（main.js 會看）
function guestLook(){var r=Math.random,h=["blue","pink","gold","green","orange","purple","leaf"];return {shirt:h[Math.floor(r()*7)],fit:Math.floor(r()*3),skin:PX.SKINS[Math.floor(r()*6)],hair:PX.HAIRS[Math.floor(r()*8)],style:Math.floor(r()*5),suit:false};}
function guestNew(at,st){var h=at||streetSpot(),p={kind:"guest",f:1,x:h.x*TS,y:h.y*TS,path:[],hidden:false,state:st,walk:0,shirt:"#5b9fd8",skin:SKIN[0],hair:HAIR[0],lk:guestLook(),until:0};if(at&&at.n!==undefined)p.at=at.n;return p;}
function guestSpawn(dt,gm){
  var k=v2co(),L=k&&v2L(k);if(!L||!L.open||indShut(k)||curFloor()>1||!G.started)return;
  var t=G.clock,all=OFF.people.filter(function(p){return p.kind==="guest";}),n=all.length,go=Math.random()<dt*Math.min(6,gm*3),p,q;if(!go)return;
  if(k==="food"){
    var pk=t>690&&t<810?"lu":t>1050&&t<1210?"di":"",r=L.t?Math.min(1,L.t[pk||"lu"].g/Math.max(1,fdSeats()*2.4)):.6,cap=Math.min(22,Math.ceil(fdSeats()*(pk?r:.18)));
    if(t<600||t>1215||n>=cap||G.wx==="storm"&&Math.random()<.6)return;p=guestNew(null,"in");p.until=0;q=sitSpot(roomsOn("dining",1))||roomSpot(roomsOn("waita",1));if(q&&goTo(p,q))OFF.people.push(p);return;
  }
  if(k==="inn"){
    if(t>540&&t<680){if(n<Math.min(6,ihIn(L).length)&&L.gm!==G.day){q=roomSpot(ihIn(L).filter(function(r){return SP.reg[r]&&floorOf(r)===1;}));if(q){p=guestNew(q,"out");OFF.people.push(p);goTo(p,streetSpot());}}return;}
    if(t>880&&t<1180&&n<Math.min(7,Math.max(1,ihIn(L).length))){p=guestNew(null,"in");p.inn=1;if(goTo(p,roomSpot(roomsOn("ihall",1))))OFF.people.push(p);}return;
  }
  if(t<600||t>1050)return;var tour=G.dow>=5&&roomsOn("agtour",1).length,st=roomsOn("stall",1);if(!tour&&(L.ch!==2||!st.length)||n>=(tour?7:3))return;
  p=guestNew(null,"in");if(goTo(p,roomSpot(tour?roomsOn("agtour",1):st)))OFF.people.push(p);
}
function guestStep(p){
  p.sit=false;var t=G.clock;
  if(p.state==="in"&&!enRoute(p)){p.state="stay";p.until=t+(p.inn?8+Math.random()*10:v2co()==="food"?35+Math.random()*35:15+Math.random()*25);p.bubble=p.inn?null:"talk";}
  if(p.state==="stay"){sitDown(p);if(t>p.until||t>1240){p.bubble=null;var L=v2L("inn");if(p.inn&&L){p.inn=0;var q=roomSpot(innKeys().filter(function(r){return floorOf(r)===1;}));if(q&&goTo(p,q)){p.state="room";return;}}p.state="out";goTo(p,streetSpot());}return;}
  if(p.state==="room"&&!enRoute(p)||p.state==="out"&&!enRoute(p))p.dead=true;
}
var _iPeople=updatePeople;updatePeople=function(dt,gm){
  if(gm>0&&v2co()){guestSpawn(dt,gm);OFF.people.forEach(function(p){if(p.kind==="guest")guestStep(p);});}
  _iPeople(dt,gm);
};
/* 熟了的田上面有一個小籃子 */
PX.ripeB=function(){return PX.sprite("status_ripe",20,20,function(p){var N=PX.PAL.grey,B=PX.PAL,W=B.wood;p(2,1,16,12,N[0]);p(1,2,18,10,N[0]);p(2,12,16,1,N[2]);p(8,13,4,2,N[0]);p(9,15,2,2,N[0]);p(5,6,10,5,W[2]);p(5,6,10,1,W[1]);p(5,10,10,1,W[4]);p(6,3,3,3,B.red[0]);p(9,3,3,3,B.leaf[2]);p(12,4,2,2,B.orange[2]);});};
PX.fxHigh.push(function(c,z){
  var L=v2L(v2co());if(!L||v2co()!=="farm"||z<.45||PX.mute)return;var F=SP.fl[curFloor()];if(!F)return;
  L.f.forEach(function(f,i){if(f.st!=="ripe"||(f.fl||1)!==curFloor())return;var it=BD.find(F.B,f.i);if(!it)return;var w=BD.ITEMS[it.t].w*32,y=SETTINGS.calm?0:Math.round(Math.sin(OFF.t*2.4+i)*2);PX.put(c,PX.ripeB(),it.x*32+w/2-10,it.y*32-10+y);});
});
