"use strict";
/* ================= 行業專屬玩法：共用規則 =================
   新開的旅宿、餐飲、農場走這裡（L.v2=1），內容寫在 cfg-*.js。
   流程：在空地上蓋核心空間 → 按「開張」（L.open 記開張的那一天）→ 每天營業。
   IN2[行業] 是新玩法的規則，方法和 BZ 一樣；BZ[行業] 看到 L.v2 就轉給它，沒有的話走舊的。
   L.m／L.ml 是這個月／上個月的營業紀錄（指標面板用），L.lic 證照，L.licW 正在申請的證照哪一天會好。 */
var IN2={},IND_OLD={},IND_NO=[{t:"好",fn:function(){return "";}}];
function indItem2(k){var C=CFG[v2co()];return C?C[k]:null;}
function indRole(r){var C=CFG[v2co()];return C?C.roles.filter(function(x){return x.id===r;})[0]||null:null;}
function indRoom(t){var C=CFG[v2co()];return C?C.rooms.filter(function(x){return x.id===t;})[0]||null:null;}

/* ---------- 座位：現場的人站在自己的工作台，不坐辦公桌 ---------- */
function deskless(r){var x=indRole(r);return !!x&&x.layer!=="mgmt"&&!x.desk&&(!!x.name||r==="farmer");}
function seatOk(t,r){return ROOMS[t].roles.indexOf(r)>=0&&!(t==="open"&&deskless(r));}
/* 這種房間的工作台是哪一件家具 */
function stationOf(t){if(!ROOMS[t]||!ROOMS[t].ind)return "desk";var q=RNEED[t].need.concat(RNEED[t].plus).filter(function(x){return BD.ITEMS[x.id].seat;})[0];return q?q.id:"desk";}
function roomFor(r){var t=ROOM_KEYS.filter(function(k){return ROOMS[k].ind===v2co()&&ROOMS[k].office&&ROOMS[k].roles.indexOf(r)>=0&&ROOMS[k].stage<=G.stage;})[0];return t?ROOMS[t].name:"辦公室";}
var _inDesk=SP.deskOk;SP.deskOk=function(P,k,id){
  _inDesk(P,k);if(!P.ok||!id)return;var r=G.rooms[k],t=r&&r.type,I=BD.ITEMS[id];
  if(t&&ROOMS[t].ind&&stationOf(t)!==id&&!RNEED[t].need.concat(RNEED[t].plus).some(function(x){return x.id===id;})){P.ok=false;P.why=ROOMS[t].name+"要放的是"+BD.ITEMS[stationOf(t)].name;}
  else if(I.ind&&(!t||!ROOMS[t].ind)){var w=ROOM_KEYS.filter(function(q){return ROOMS[q].ind===v2co()&&RNEED[q].need.concat(RNEED[q].plus).some(function(x){return x.id===id;});})[0];P.ok=false;P.why=I.name+"要放在"+(w?ROOMS[w].name:"專用的房間")+"，先把這間設好用途";}
};
/* 只能放在室外的東西：農田、招牌、停車格 */
var _inCan=BD.canPut;BD.canPut=function(B,D,m,it){var T=BD.ITEMS[it.t];return T.yard&&BD.cells(it).some(function(c){return c>=0&&D.id[c];})?"要放在室外的空地上":_inCan(B,D,m,it);};
/* 家具庫只列這一行用得到的：自己的專屬家具、自己空間（need/plus/auto）和開局小店會用到的，
   加上一般辦公/休息/裝飾。別的行業（包括已刪除的網紅、影視、房屋仲介、音樂唱片、旅行社）的專用家具不列，
   除非自己的空間需求表裡有它（例如資安的機房要用機櫃、電競要用電競桌）。 */
var IND_FURN_NO={draft:1,editd:1,helmet:1,cardw:1,standee:1,mirror:1,speaker:1,piano:1,stove:1,esdesk:1,
  seedbed:1,harvest:1,parcels:1,routemap:1,examt:1,petcage:1,mctrl:1,rockmod:1,
  keywall:1,housemod:1,mixdesk:1,vinyl:1,travmap:1,luggage:1,toybench:1,toyshelf:1,
  srv:1,ac:1,ups:1,bench:1,screens:1,tool:1,print3:1,tester:1,camera:1,light:1,bdrop:1,toys:1};
var _indFurnSet={};
function indFurnSet(k){
  if(_indFurnSet[k])return _indFurnSet[k];var o={},C=CFG[k];
  function add(s){if(s)s.split(" ").forEach(function(t){o[t.split(/[:*]/)[0]]=1;});}
  C.furniture.forEach(function(x){o[x.id]=1;});
  C.rooms.forEach(function(x){add(x.need);add(x.plus);add(x.auto);
    var q=RNEED[x.id];if(q)q.need.concat(q.plus).forEach(function(n){o[n.id]=1;});});
  if(C.start.shop){C.start.shop.rooms.forEach(function(r){add(r.put);});
    (C.start.shop.items||[]).forEach(function(q){o[q[0]]=1;});}
  if(k==="inn"&&typeof IHFCAT!=="undefined")IHFCAT.forEach(function(c){c[2].forEach(function(t){
    if(RNEED[t])RNEED[t].need.concat(RNEED[t].plus).forEach(function(n){o[n.id]=1;});});});
  return _indFurnSet[k]=o;
}
function furnOk(id){
  var T=BD.ITEMS[id],k=v2co();
  if(T.ind)return T.ind.indexOf(k)>=0;
  if(!k)return true;
  return !IND_FURN_NO[id]||!!indFurnSet(k)[id]||swOn()&&!!indFurnSet("soft")[id];
}
var _inPlan=SP.plan;SP.plan=function(f,kind,a,c,d,e){
  var P=_inPlan(f,kind,a,c,d,e),T,F,k,it;
  if(kind==="item"||kind==="move"){
    T=BD.ITEMS[a];if(kind==="move"){it=P.add[0];T=it&&BD.ITEMS[it.t];}F=SP.fl[f];
    if(T&&T.seat&&P.ok){k=F.key[F.D.id[kind==="move"?d*BD.W+c:d*BD.W+c]];if(k)SP.deskOk(P,k,kind==="move"?it.t:a);}
    if(T&&kind==="item"&&!furnOk(a))BD.fail(P,"這是別的行業用的");if(T&&T.yard&&f>1)BD.fail(P,"只能放在一樓的空地上");
  }
  return P;
};

/* ---------- 職位和房間：只開放這一行用得到的，加上其他事業線的 ---------- */
function indOther(f){return bizKeys().some(function(k){return k!==v2co()&&f(BIZ[k],k);});}
var _inRoles=openRoles;openRoles=function(){var l=_inRoles();return !v2co()||swOn()?l:l.filter(function(r){return !!indRole(r)||indOther(function(B){return B.team.indexOf(r)>=0;});});};
var _inRoomBiz=roomBiz;roomBiz=function(t){var R=ROOMS[t],k=v2co();return R.ind?R.ind===k:_inRoomBiz(t)&&(!k||swOn()||!!R.biz||!!indRoom(t));};
var _inCanRoom=canBuildRoom;canBuildRoom=function(k,t){var R=ROOMS[t];return R&&R.ind&&R.ind!==v2co()?"這是"+BIZ[R.ind].name+"用的":R&&!roomBiz(t)&&!R.biz?"要先開軟體設計事業線":_inCanRoom(k,t);};
var _inRoleW=roleW;roleW=function(r){var x=indRole(r);return x?x.w||.6:_inRoleW(r);};
/* 還沒開張以前，裝修馬上就好，不用等三天 */
roomFast=function(){var L=v2L(v2co());return !!L&&!L.open;};
var _inBuild=buildRoom;buildRoom=function(k,t){
  var e=_inBuild(k,t),L=v2L(v2co());if(e||!L||L.open||!G.rooms[k]||!G.rooms[k].build)return e;
  G.rooms[k]={type:t,lv:1,build:null};memoClear();assignSeats();return "";
};

/* ---------- 軟體案和自家產品：要另外開軟體事業線 ---------- */
var _inTpl=tplOpen;tplOpen=function(t){
  var k=v2co();if(t.v2)return !!t.biz&&!!v2L(t.biz)&&_inTpl(t);if(!k)return _inTpl(t);
  if(t.biz===k)return false;if(!t.biz&&!G.biz.sw&&!(t.xm&&Object.keys(t.need).every(function(o){return G.staff.some(function(s){return ROLES[s.role].out===o;});})))return false;return _inTpl(t);
};
function swBlock(){var n=bizKeys().length;return swOn()?"已經開了":n>=lineCap()?(G.stage>=7?"最多 8 條事業線":"公司階級再往上，才能多開一條"):G.money<lineFee()?"資金不足":"";}
function swOpen(){var e=swBlock();if(e)return e;var f=lineFee();addMoney(-f,"bizx");G.biz.sw=1;memoClear();HOOK.log("新事業「軟體設計」開張了，可以接軟體案、做自己的產品","good");chron("開始做軟體設計","stage");return "";}
/* 本業自成一套、軟體要另外開的公司：旅宿、餐飲、農場，還有 AI 公司（sys-ai2.js） */
function coK(){return v2co()||(aiCo()?"aico":"");}
var _inLB=lineBlock;lineBlock=function(k){return coK()&&G.biz.sw&&!G.biz.swf&&BIZ[k]&&!bizL(k)&&bizKeys().length+1>=lineCap()?(G.stage>=7?"最多 8 條事業線":"公司階級再往上，才能多開一條"):_inLB(k);};
var _inCB=closeBlock;closeBlock=function(k){return v2L(k)||k==="aico"&&aiCo()?"這是公司的本業，不能收掉":_inCB(k);};
var _inProd=startProduct;startProduct=function(o){return swOn()?_inProd(o):null;};
var _inReqs=stageReqs;stageReqs=function(i){
  var l=_inReqs(i),q=STAGES[i]&&STAGES[i].req,k=coK();if(!k||swOn()||!q||!q.products)return l;
  var n=1;while(n<5&&BIZ_LV_PROD[n]<q.products)n++;l.forEach(function(x){if(x.t.indexOf("推出 ")===0){x.t=BIZ[k].name+"事業升到 "+n+" 級";if(bizKeys().length<2){x.ok=bizL(k).lv>=n;x.v=bizL(k).lv+" 級";}else x.v=x.ok?"做到了":"目前 "+bizL(k).lv+" 級（其他事業也算）";}});return l;
};

/* ---------- 開局 ---------- */
function indNew(o){return !!(o&&CFG_NEW[o.co]&&!o.scen);}
var _inStyle=startStyle;startStyle=function(o){
  var st=_inStyle(o);if(!indNew(o))return st;var C=CFG[o.co].start,B=BIZ[o.co],c={},f,d=st.skill[0]-B.skill[0];for(f in st)c[f]=st[f];
  c.team=C.team;c.skill=C.skill.map(function(v){return v+d;});c.first=C.first;c.money+=Math.round((C.money||0)*(DIFFS[o.diff]||DIFFS.normal).money/60000);return c;
};
var _inStart=startBiz;startBiz=function(o){_inStart(o);if(!indNew(o))return;var L=G.biz.lines[o.co];L.v2=1;indFresh(o.co,L);memoClear();bizDuty();};
function indFresh(k,L){L.open=0;L.lic={};L.licW={};L.m=indZero(k);L.ml=null;L.insp=0;CFG[k].licenses.forEach(function(x){if(x.auto)L.lic[x.id]=1;});IN2[k].init(L);}
function indZero(k){var o={day:0};IN2[k].stat.forEach(function(x){o[x]=0;});return o;}
/* 空地：只有土地、招牌和樹，核心空間由玩家自己蓋 */
var _inOffice=startOffice;startOffice=function(){
  var k=v2co();if(!k){_inOffice();return;}var B=BD.create(0),q;
  [YARD_HOME].concat(CFG[k].start.land||[]).forEach(function(id){q=yardOf(id);BD.addLand(B,q.x,q.y,q.w,q.h);});q=yardOf(YARD_HOME);
  SP.put(B,{inn:"innsign",food:"foodsign",farm:"farmsign",build:"buildsign",ship:"shipsign",toy:"toysign",esport:"essign",cyber:"cysign",edu:"edsign",vet:"hpsign",space:"scsign"}[k],q.x,q.y+q.h-1);SP.put(B,k==="farm"?"scarec":"bush",q.x+q.w-1,q.y+q.h-1);
  G.bd={v:1,old:0,f:[0,SP.finish(B)],k:{},n:1};G.rooms={};
};
var _inSeed=seedCands;seedCands=function(){var k=v2co();if(!k){_inSeed();return;}bizCands(CFG[k].start.team.concat(CFG[k].start.need).filter(function(r,i,a){return a.indexOf(r)===i;}));};

/* ---------- 核心空間和開張 ---------- */
/* 開張前要做的事：[{s 設定, ok, have, n}] */
function indSteps(k){
  return CFG[k].tutorial.build.map(function(s){var n=s.n||1,h=s.i?indItem(s.i):indN(s.r);return {s:s,n:n,have:Math.min(n,h),ok:h>=n};});
}
function coreMiss(k){return indSteps(k).filter(function(x){return !x.ok&&!x.s.skip;});}
/* 現在能不能營業。開張以後把核心空間拆了也會停業（農田不算，沒有田只是沒收成） */
function indShut(k){
  var L=v2L(k);if(!L)return "";if(!L.open)return "還沒開張";
  var m=CFG[k].rooms.filter(function(x){return x.layer==="core"&&!indN(x.id)&&!(k==="farm"&&x.id==="ghouse");})[0];return m?"沒有可以用的"+ROOMS[m.id].name+"，現在停業中":"";
}
function indOpenBlock(k){var L=v2L(k),m;if(!L)return "";if(L.open)return "已經開張了";m=coreMiss(k)[0];return m?(m.s.i?"還要 "+(m.n-m.have)+" 個"+BD.ITEMS[m.s.i].name:"還沒有可以用的"+ROOMS[m.s.r].name):"";}
function indOpen(k){
  var e=indOpenBlock(k);if(e)return e;var L=v2L(k);L.open=Math.max(1,G.day);memoClear();if(IN2[k].open)IN2[k].open(L);bizDuty();mor(4);
  HOOK.log("「"+G.name+"」今天開張了！","good");HOOK.sfx("fanfare");chron(CFG[k].info.name+"開張，第一天營業","stage");return "";
}

/* ---------- 直接蓋一間：找位置、圍牆、裝門、擺家具、設好用途，失敗就整個復原 ---------- */
function indList(t){var x=indRoom(t),o=[],q=x&&x.auto?x.auto.split(" ").map(function(s){var a=s.split(":");return {id:a[0],n:+(a[1]||1)};}):RNEED[t].need;q.forEach(function(z){for(var i=0;i<z.n;i++)o.push(z.id);});return o;}
function indCost(t){var d=indRoom(t).dim;return (d[0]+d[1])*2*BD.COST.wall+BD.COST.door+BD.COST.win+roomCost(t,1)+sum(indList(t),function(id){return BD.ITEMS[id].cost;});}
function indSpots(w,h,f){
  var F=SP.fl[f],B=F.B,D=F.D,W=BD.W,m=BD.itemMap(B),res={},out=[],x,y,i,j;
  BD.eachEdge(B,function(e,v){if(v!==BD.DOOR)return;BD.sides(e).forEach(function(c){if(c>=0&&!D.id[c]){res[c]=2;}});});
  D.rooms.forEach(function(R){var q=SP.reg[F.key[R.id]];if(!q||!R.doors.some(function(e){return e.o==="h"&&e.y===q.box[1]+q.box[3];}))return;for(var a=q.box[0];a<q.box[0]+q.box[2];a++){var c=(q.box[1]+q.box[3])*W+a;if(!res[c])res[c]=1;}});
  for(y=0;y+h<=BD.H;y++)for(x=0;x+w<=W;x++){
    var ok=true,s=0,c;
    for(j=y;j<y+h&&ok;j++)for(i=x;i<x+w;i++){c=j*W+i;if(!B.land[c]||D.id[c]||m[c]||res[c]===2){ok=false;break;}if(res[c])s+=6;}
    if(!ok)continue;
    for(i=x;i<x+w;i++){c=(y+h)*W+i;if(y+h>=BD.H||!B.land[c])s+=y+h===BD.STREET?1:5;else if(D.id[c])s+=8;else if(m[c]&&BD.ITEMS[BD.find(B,m[c]).t].solid.length)s+=6;if(B.H[y*W+i])s-=2.2;}
    for(j=y;j<y+h;j++){if(B.V[j*(W+1)+x])s-=2.2;if(B.V[j*(W+1)+x+w])s-=2.2;}
    if(y>0&&!D.id[(y-1)*W+x]&&B.land[(y-1)*W+x]&&(y<2||!B.land[(y-2)*W+x]||D.id[(y-2)*W+x]))s+=2;
    out.push([s+y*.9+x*.12,x,y]);
  }
  return out.sort(function(a,b){return a[0]-b[0];});
}
function autoRoom(t,f){
  var x=indRoom(t),e,i,n0,k0=v2co();if(!x||!x.dim)return "這種房間要自己圍";if(ROOMS[t].stage>G.stage)return STAGES[ROOMS[t].stage].name+"才能蓋";
  if(G.money<indCost(t))return "資金不足，大約要 "+fmtMoney(indCost(t));
  SP.undo=SP.undo.slice(-20);                    // 復原步驟最多留 60 步，先空出位置，失敗時才退得回來
  var L=[],fl=f?[f]:SP.fl.map(function(_,i){return i;}).slice(1,TOW_BASE+1);
  fl.forEach(function(q){[x.dim,[x.dim[1],x.dim[0]]].forEach(function(d,r){if(r&&d[0]===d[1])return;indSpots(d[0],d[1],q).slice(0,14).forEach(function(s){L.push([s[0]+r*3+q*40,q,s[1],s[2],d[0],d[1]]);});});});
  L.sort(function(a,b){return a[0]-b[0];});
  for(i=0;i<L.length&&i<22;i++){n0=SP.undo.length;e=indTry(t,L[i]);if(!e)return "";while(SP.undo.length>n0)if(SP.back("undo","redo"))break;}
  return L.length?"剩下的空地擺不下"+ROOMS[t].name+"，或會擋到別的門。搬開一些東西，或多買一塊地":"沒有 "+x.dim.join("×")+" 的空地了。到「建造」買下旁邊的地，再試一次";
}
function indTry(t,q){
  var f=q[1],x=q[2],y=q[3],w=q[4],h=q[5],W=BD.W,F=SP.fl[f],was=PLOT_KEYS.filter(function(k){return !roomShut(k);}),e=SP.commit(f,SP.plan(f,"wall",BD.box(x,y,x+w,y+h)));if(e)return e;
  var k=SP.fl[f].key[SP.fl[f].D.id[y*W+x]],l=[],i,P;if(!k||SP.reg[k].n!==w*h)return "圍不起來";
  for(i=0;i<w;i++)l.push([i===w-1?0:i===0?1:2+i,{o:"h",x:x+i,y:y+h}],[30+i,{o:"h",x:x+i,y:y}]);for(i=0;i<h;i++)l.push([12-i,{o:"v",x:x+w,y:y+i}],[13-i,{o:"v",x:x,y:y+i}]);
  l.sort(function(a,b){return a[0]-b[0];});var n=0;
  for(i=0;i<l.length&&n<7;i++){
    var d=l[i][1],s=BD.sides(d);if(BD.edge(SP.fl[f].B,d)!==BD.WALL||s.some(function(c){return c<0||!SP.fl[f].B.land[c]&&Math.floor(c/W)!==BD.STREET;}))continue;
    P=SP.plan(f,"door",d);if(!P.ok||SP.commit(f,P))continue;n++;
    if(!roomShut(k)&&was.every(function(z){return !roomShut(z);})){
      P=SP.plan(f,"furnish",k,indList(t));
      if(P.ok&&!P.no.length&&!SP.commit(f,P)){e=canBuildRoom(k,t);if(!e&&!seatsLost(k,t)){indWin(f,x,y,w,h);return buildRoom(k,t);}SP.back("undo","redo");}
    }
    SP.back("undo","redo");
  }
  return "門開不了";
}
function seatsLost(k,t){return ROOMS[t].office&&seatCount(k)<indList(t).filter(function(i){return BD.ITEMS[i].seat;}).length;}
/* 朝外的牆順手裝一扇窗 */
function indWin(f,x,y,w,h){
  var F=SP.fl[f],l=[];for(var i=1;i<w-1;i++)l.push({o:"h",x:x+i,y:y+h});for(i=1;i<h;i++)l.push({o:"v",x:x+w,y:y+i},{o:"v",x:x,y:y+i});
  l=l.filter(function(e){return BD.edge(F.B,e)===BD.WALL&&BD.sides(e).some(function(c){return c>=0&&!F.D.id[c];});}).slice(0,1);if(l.length&&G.money>BD.COST.win*6){var P=SP.plan(f,"window",l);if(P.ok)SP.commit(f,P);}
}
/* 自動放室外的東西（農田、灌溉噴頭） */
function autoItem(id,n){
  var F=SP.fl[1],B=F.B,T=BD.ITEMS[id],W=BD.W,put=0,g=0;n=n||1;
  while(put<n&&g++<60){
    F=SP.fl[1];B=F.B;var m=BD.itemMap(B),res={},best=null;BD.eachEdge(B,function(e,v){if(v===BD.DOOR)BD.sides(e).forEach(function(c){if(c>=0){res[c]=1;}});});
    for(var y=0;y+T.h<=BD.H;y++)for(var x=0;x+T.w<=W;x++){
      var ok=true,s=0,i,j,c;for(j=y;j<y+T.h&&ok;j++)for(i=x;i<x+T.w;i++){c=j*W+i;if(!B.land[c]||F.D.id[c]||m[c]||res[c]){ok=false;break;}}if(!ok)continue;
      s=y*.3+x*.02;[[x-1,y],[x+T.w,y],[x,y-1],[x,y+T.h]].forEach(function(q){var z=q[1]*W+q[0];if(q[0]>=0&&q[1]>=0&&q[0]<W&&q[1]<BD.H){if(m[z]&&B.items.some(function(it){return it.id===m[z]&&it.t===id;}))s-=1.5;if(F.D.id[z])s+=.8;}});if(y+T.h>=BD.STREET)s+=3;
      if(!best||s<best[0])best=[s,x,y];
    }
    if(!best)return put?"放了 "+put+" 個，空地不夠了":"空地不夠了，多買一塊地";
    var P=SP.plan(1,"item",id,best[1],best[2],0);if(!P.ok)return P.why;var e=SP.commit(1,P);if(e)return e;put++;
  }
  return "";
}

/* ---------- 證照：錢和幾天，沒有表要填 ---------- */
function licOf(id){return CFG[v2co()].licenses.filter(function(x){return x.id===id;})[0];}
function licBlock(id){var k=v2co(),L=k&&v2L(k),x=k&&licOf(id);if(!x)return "";if(L.lic[id])return "已經有了";if(L.licW[id])return "審查中，還有 "+Math.max(1,L.licW[id]-G.day)+" 天";var e=x.need?x.need(L):"";return e||(G.money<x.cost?"資金不足":"");}
function licGo(id){var e=licBlock(id);if(e)return e;var k=v2co(),L=v2L(k),x=licOf(id);bizPay(k,x.cost,"證照");L.licW[id]=G.day+x.days;HOOK.log("送出「"+x.name+"」的申請，"+x.days+" 天後會有結果","");return "";}
function licDay(k,L){Object.keys(L.licW).forEach(function(id){if(L.licW[id]>G.day)return;delete L.licW[id];L.lic[id]=1;memoClear();var x=CFG[k].licenses.filter(function(q){return q.id===id;})[0];HOOK.log("拿到「"+x.name+"」了！"+x.gives,"good");HOOK.sfx("good");chron("拿到"+x.name,"stage");bizXp(k,3);});}

/* ---------- 每天 ---------- */
NEW_IND.forEach(function(k){
  var Z=BZ[k];IND_OLD[k]={};
  ["duty","day","week","month","quarter","why","busy","goal","fix","up","fx"].forEach(function(m){
    var old=Z[m];IND_OLD[k][m]=old;Z[m]=function(L,a,b){
      if(!L||!L.v2)return old?old.call(Z,L,a,b):m==="duty"?{}:m==="why"||m==="busy"?"":undefined;
      var f=IN2[k][m];if(m==="fix"){indFix(k,L);if(old)old.call(Z,L);if(f)f(L);return;}
      if(m==="duty")return indShut(k)?{}:f(L);
      if(m==="day"){licDay(k,L);if(!L.open)return;if(k!=="farm"&&indShut(k)){L.shut=1;if(IN2[k].idle)IN2[k].idle(L);return;}L.shut=0;L.m.day++;f(L,a);indInsp(k,L);return;}
      if(m==="month"){if(L.open&&f)f(L);if(L.m.day>=4){L.ml=L.m;L.m=indZero(k);}return;}
      if(m==="why"){var w=indShut(k);return w?(L.open?w+"。":""):f?f(L):"";}
      if((m==="week"||m==="quarter")&&!L.open)return;if(m==="week"&&!indShut(k))indFame(L,IN2[k].love(L));
      return f?f(L,a,b):m==="busy"?"":undefined;
    };
  });
  if(!Z.day)Z.day=function(){};
});
function indFix(k,L){
  var Z=indZero(k);["lic","licW"].forEach(function(f){if(!isObj(L[f]))L[f]={};});L.open=numOr(L.open,0,0);L.insp=numOr(L.insp,0,0);if(!isObj(L.m))L.m=Z;Object.keys(Z).forEach(function(f){L.m[f]=numOr(L.m[f],0);});if(L.ml&&!isObj(L.ml))L.ml=null;if(L.ml)Object.keys(Z).forEach(function(f){L.ml[f]=numOr(L.ml[f],0);});
  Object.keys(L.lic).forEach(function(id){if(!CFG[k].licenses.some(function(x){return x.id===id;}))delete L.lic[id];});Object.keys(L.licW).forEach(function(id){if(!CFG[k].licenses.some(function(x){return x.id===id;})||!isFinite(L.licW[id]))delete L.licW[id];});CFG[k].licenses.forEach(function(x){if(x.auto)L.lic[x.id]=1;});
}
/* 稽查：開張兩個月以後，大約每一季一次 */
var INSP={inn:["消防和衛生稽查","兩位稽查員走進來，手上拿著一疊表格。其中一位先去看滅火器，另一位在聞毛巾。"],food:["衛生稽查","衛生單位的人來了。他打開冰箱，看了一眼溫度計，在本子上寫了一個字。"],farm:["農藥抽檢","檢查員拿走三把菜，放進有編號的袋子。他說兩天就會有結果。"],
build:["工地安全檢查","勞檢員戴著安全帽走進來，先看鷹架，再翻工安訓練紀錄。"],
ship:["貨運安全稽查","監理站的人來了。他抽查車輛保養紀錄和司機的工時表。"],
toy:["玩具安全抽檢","檢驗員拿走幾件玩具，說要送去驗小零件和塗料。"],
cyber:["資安稽核","稽核員打開監控紀錄，逐筆核對應變時間。"],
edu:["補習班稽查","教育局的人來了。他先數教室座位，再看消防安檢申報。"]};
function indInsp(k,L){if(!L.insp)L.insp=G.day+own(function(){return irand(56,84);});if(G.day<L.insp)return;L.insp=G.day+own(function(){return irand(80,120);});bizAsk(k,"insp",null,3);}
function inspP(k,L){return clamp(IN2[k].insp(L),.1,.97);}
ASK.insp={safe:0,rush:1,title:function(a){return INSP[a.line][0];},text:function(a){return INSP[a.line][1];},ch:function(a,L){
  if(!L.v2)return IND_NO;var k=a.line,c=bizUnit()*.9,p=inspP(k,L);
  return [{t:"請他們喝茶，大家馬上整理",sub:"花 "+fmtMoney(c)+"，一定會過",fn:function(){bizPay(k,c,"整理與檢查");return "檢查員說：「很乾淨。」";}},
    {t:"直接請他們看",sub:pct(p)+" 會過，過了名聲 +1；沒過要罰錢，評價 −",fn:function(){return own(function(){if(chance(p)){G.rep=clamp(G.rep+1,0,100);return "全部合格。檢查員走的時候，還問了你們有沒有在賣";}bizPay(k,c*2.2,"罰款");IN2[k].fail(L);return "有三個地方要改，罰了 "+fmtMoney(c*2.2);});}}];
}};
/* 每日收支記進帳上，也記進指標用的紀錄 */
/* 做得好，口碑會傳出去：每週照評價加減名聲 */
function indFame(L,v){G.rep=clamp(G.rep+clamp((v-56)*.055,-.5,1.4)*(1-G.rep/160),0,100);G.brand=clamp(G.brand+clamp((v-62)*.012,0,.3),0,100);}
function indWageDay(){return monthlyWages()/MONTH_DAYS;}

/* 存檔：這幾個欄位壞掉也要讀得進來 */
var _inMig=migrate;migrate=function(o){o=_inMig(o);var k=o.co,L=o.biz.lines[k];if(L&&L.v2&&!IN2[k])delete L.v2;Object.keys(o.biz.lines).forEach(function(q){if(q!==k)delete o.biz.lines[q].v2;});if(o.biz.sw)o.biz.sw=1;else delete o.biz.sw;return o;};
