"use strict";
/* ================= 員工自動入座 =================
   seatPlan() 先算好要放幾張桌子、放哪裡、多少錢，畫面拿去給玩家看；seatGo() 真的放。
   順序：現有的辦公室 → 還沒有用途的空房間 → 在自己的空地圍一間新的。
   每一步都走建造模式的同一套規則（SP.plan／SP.commit），所以放不下、走不到、錢不夠的情形都一樣，也能復原。 */
var SEAT={max:80,pass:4,bad:{}};
function seatNeed(){return seatedStaff().filter(function(s){return !s.seat&&!s.camp;});}
/* 這間房間現在能不能放辦公桌，能坐哪些職位；不能就回傳 null */
function seatRoom(k){
  var R=SP.reg[k],r=G.rooms[k];if(!R||R.hall||roomShut(k)||R.f>TOW_BASE&&["own","lobby"].indexOf(floorUse(R.f))<0)return null;
  if(r)return ROOMS[r.type].office&&r.type!=="boss"&&!r.build&&r.lv>0&&!roomFit(k,r.type)?ROOMS[r.type].roles.filter(function(x){return seatOk(r.type,x);}):null;
  return roomFit(k,"open")?null:ROLE_KEYS.filter(function(x){return seatOk("open",x);});
}
function seatKeys(){
  return PLOT_KEYS.filter(seatRoom).sort(function(a,b){var x=G.rooms[a],y=G.rooms[b];return (x?0:1)-(y?0:1)||(x&&y?(ROOMS[y.type].bonus||0)-(ROOMS[x.type].bonus||0):0)||SP.reg[b].n-SP.reg[a].n;});
}
/* 這間要放哪一種座位：一般是辦公桌；行業專屬的房間是爐台、櫃台這些 */
function seatItem(k){return G.rooms[k]?stationOf(G.rooms[k].type):"desk";}
function seatDesks(k,n){var l=[];while(l.length<n)l.push(seatItem(k));return SP.plan(SP.reg[k].f,"furnish",k,l);}
/* 自己的地上，哪裡還圍得出房間，回傳夠 need 個人坐的幾塊 [{f,R:[x,y,寬,高],n,cost}]。
   先看整塊的空地（北邊、東西兩側照土地切，南邊留一排走道），不夠再找零碎的位置；不佔到別人的門口，也不把樓梯圍起來 */
function seatYards(need,money){
  var out=[],D=BD.ITEMS.desk.cost,W=BD.W,f,used;
  function tryAt(R,n){
    var F=SP.fl[f],m=F.im||(F.im=BD.itemMap(F.B)),x,y,c,v;
    for(y=R[1];y<R[1]+R[3];y++)for(x=R[0];x<R[0]+R[2];x++){c=y*W+x;v=F.D.id[c];if(!F.B.land[c]||used[c]||m[c]||v&&!SP.reg[F.key[v]].hall)return;}
    if(SEAT.bad[seatSig({f:f,R:R})])return;
    var P=SP.plan(f,"wall",BD.box(R[0],R[1],R[0]+R[2],R[1]+R[3])),k=Math.min(n,need),cost;if(!P.ok)return;
    k=Math.min(k,Math.floor((money-P.cost-BD.COST.door)/D));if(k<1)return;cost=P.cost+BD.COST.door+k*D;
    for(y=R[1]-1;y<=R[1]+R[3];y++)for(x=R[0]-1;x<=R[0]+R[2];x++)if(y===R[1]+R[3]||n<7||x>=R[0]&&x<R[0]+R[2]&&y>=R[1])used[y*W+x]=1;
    out.push({f:f,R:R,n:k,cost:cost});need-=k;money-=cost;
  }
  for(f=1;f<=Math.min(G.floors,TOW_BASE)&&need>0;f++){
    used={};SP.fl[f].im=null;BD.eachEdge(SP.fl[f].B,function(e,v){if(v===BD.DOOR)BD.sides(e).forEach(function(c){if(c>=0)used[c]=1;});});
    YARD.slice().sort(function(a,b){return a.ring-b.ring;}).forEach(function(q){if(need>0&&q.id!==YARD_HOME&&!yardMiss(q))tryAt(f>1&&q.j===3?[q.x,q.y+1,8,6]:[q.x,q.y,8,q.h-1],7);});
    [[4,6,4],[6,4,4],[4,5,3],[4,4,2],[3,4,1]].forEach(function(z){for(var y=1;y+z[1]<BD.H&&need>0;y++)for(var x=1;x+z[0]<W&&need>0;x++)tryAt([x,y,z[0],z[1]],z[2]);});
    SP.fl[f].im=null;
  }
  return out;
}
/* 算一份：{n 缺幾個, put 會放幾張, cost, l:[{k,n,cost}] 現有的房間, y:[…] 新圍的房間, left 還是沒位子的人數, why} */
function seatPlan(){
  var U=seatNeed(),o={n:U.length,put:0,cost:0,l:[],y:[],left:0,why:""},money=G.money,D=BD.ITEMS.desk.cost;U=U.slice(0,SEAT.max);
  seatKeys().forEach(function(k){
    var role=seatRoom(k),w=U.filter(function(s){return role.indexOf(s.role)>=0;}),n=Math.min(w.length,Math.floor((money-o.cost)/BD.ITEMS[seatItem(k)].cost));if(n<=0)return;
    var P=seatDesks(k,n),c=P.add?P.add.length:0;if(!P.ok||!c)return;
    o.l.push({k:k,n:c,cost:P.cost});o.cost+=P.cost;o.put+=c;w.slice(0,c).forEach(function(s){U.splice(U.indexOf(s),1);});
  });
  var N=U.filter(function(s){return deskless(s.role);});if(U.length>N.length){o.y=seatYards(U.length-N.length,money-o.cost);o.y.forEach(function(y){o.cost+=y.cost;o.put+=y.n;});}
  o.left=o.n-o.put;
  if(o.left>0&&N.length)o.why=N[0].name+"等 "+N.length+" 位不坐辦公桌，要多蓋一間"+roomFor(N[0].role)+"，或把現在的擴大。";
  else if(o.left>0)o.why=money-o.cost<D*2?"錢不夠再放桌子了。":G.bd.old||!yardOpen().length?"現在的辦公室放滿了。可以搬走一些家具、多蓋一層樓，或把人派到據點"+(done("remote")?"、改成遠端上班。":"。"):"自己的地都用完了。到「建造」買下旁邊的空地，再按一次就會接著蓋。";
  return o;
}
/* 試過走不到的位置先記著，不再推薦；多買地、多蓋房間以後會重新試（只記在畫面上，不進存檔） */
function seatSig(y){return [G.seed,y.f,y.R.join(),yardOpen().length,Object.keys(SP.reg).length].join("|");}
/* 從一格走得到的整片戶外（碰到牆就停） */
function seatArea(f,c){
  var B=SP.fl[f].B,W=BD.W,o={},l=[c],x,y;if(c<0||!B.land[c])return o;o[c]=1;
  function go(e,n){if(n>=0&&n<W*BD.H&&!o[n]&&B.land[n]&&BD.edge(B,e)!==BD.WALL){o[n]=1;l.push(n);}}
  while(l.length){c=l.pop();x=c%W;y=Math.floor(c/W);if(x>0)go({o:"v",x:x,y:y},c-1);if(x<W-1)go({o:"v",x:x+1,y:y},c+1);go({o:"h",x:x,y:y},c-W);go({o:"h",x:x,y:y+1},c+W);}
  return o;
}
/* 新房間外面是一條被圍住的走道：在旁邊走得到的房間牆上，也開一扇門通過去 */
function seatPass(f,k,A){
  var F=SP.fl[f],l=[],i,q;
  BD.eachEdge(F.B,function(e,v){
    if(v!==BD.WALL)return;
    BD.sides(e).forEach(function(a,i,s){
      var b=s[1-i],Q=a>=0&&F.D.id[a]?SP.reg[F.key[F.D.id[a]]]:null;if(Q&&A[b]&&!A[a]&&!Q.hall&&Q.open&&F.key[F.D.id[a]]!==k)l.push({o:e.o,x:e.x,y:e.y});
    });
  });
  for(i=0;i<Math.min(l.length,8);i++){q=SP.plan(f,"door",l[Math.floor(i*l.length/Math.min(l.length,8))]);if(!q.ok||SP.commit(f,q))continue;if(!roomShut(k))return true;SP.back("undo","redo");}
  return false;
}
/* 圍一間、裝門（先試下面那道牆，再試旁邊）、放桌子。門走不到就整個復原 */
function seatShell(y){
  SP.undo=SP.undo.slice(-40);                    // 步驟滿了就退不回來，先空出位置
  /* 旅宿、餐飲、農場：新房間不能堵住原本走得到的房間 */
  var was=v2co()?PLOT_KEYS.filter(function(z){return !roomShut(z);}):[];
  var R=y.R,n=SP.undo.length,e=SP.commit(y.f,SP.plan(y.f,"wall",BD.box(R[0],R[1],R[0]+R[2],R[1]+R[3])));if(e)return e;
  var F=SP.fl[y.f],k=F.key[F.D.id[R[1]*BD.W+R[0]]],l=[],i,q;function done_(){while(SP.undo.length>n)if(SP.back("undo","redo"))break;SEAT.bad[seatSig(y)]=1;return "那個位置走不到，換別的地方試試";}
  function put(){if(was.some(function(z){return roomShut(z);}))return done_();q=seatDesks(k,y.n);return q.ok?SP.commit(y.f,q):q.why;}
  for(i=0;i<R[2];i++)l.push([Math.abs(i-R[2]+1),{o:"h",x:R[0]+i,y:R[1]+R[3]}],[20+i,{o:"h",x:R[0]+i,y:R[1]}]);for(i=0;i<R[3];i++)l.push([10+i,{o:"v",x:R[0],y:R[1]+i}],[10+i,{o:"v",x:R[0]+R[2],y:R[1]+i}]);
  l.sort(function(a,b){return a[0]-b[0];});
  /* 每一片戶外只試一次：直接走得到最好，走不到就從隔壁的房間開門過來 */
  var seen={};for(i=0;i<l.length&&k;i++){
    var d=l[i][1],o;if(BD.edge(SP.fl[y.f].B,d)!==BD.WALL)continue;o=BD.sides(d).filter(function(c){return c>=0&&SP.fl[y.f].key[SP.fl[y.f].D.id[c]]!==k;})[0];if(o===undefined||seen[o])continue;
    q=SP.plan(y.f,"door",d);if(!q.ok||SP.commit(y.f,q))continue;if(!roomShut(k))return put();
    var A=seatArea(y.f,o);if(seatPass(y.f,k,A))return put();Object.assign(seen,A);seen[o]=1;SP.back("undo","redo");
  }
  return done_();
}
/* 照算好的放。估算和實際會差一兩張，所以最多接著補三次。回傳 {put, cost, left, err} */
function seatGo(){
  var m=G.money,b=totalSeats(),err="",g=0,P;
  do{
    P=seatPlan();var t=totalSeats();
    P.l.forEach(function(x){if(!SP.reg[x.k])return;var q=seatDesks(x.k,x.n),e=q.ok?SP.commit(SP.reg[x.k].f,q):q.why;if(e)err=e;});
    P.y.forEach(function(y){var e=seatShell(y);if(e)err=e;});assignSeats();
  }while((totalSeats()>t||err&&P.y.length)&&seatNeed().length&&++g<SEAT.pass*2);
  memoClear();return {put:totalSeats()-b,cost:m-G.money,left:seatNeed().length,err:err};
}
/* 放不下的時候，直接買最便宜的那塊地，買完再算一次 */
function seatLand(){return seatNeed().length?yardOpen().filter(function(q){return !yardBlock(q.id);}).sort(function(a,b){return yardCost(a.id)-yardCost(b.id);})[0]||null:null;}
