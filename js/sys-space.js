"use strict";
/* ================= 擴充規則（六）：自由建造接到正式遊戲 =================
   空間模型在 build-core.js（牆、門、家具、房間偵測、能不能走到），這裡把它接到遊戲狀態 G。不碰 DOM。
   G.bd 是存檔用的空間資料：f[樓層] 是壓縮過的土地、牆、地板、家具；k[房間代號] 記這間房間在哪一層、裡面的一格。
   房間的形狀不存檔，每次由牆重新偵測，再用那一格對回代號。用途、等級、裝飾照舊放在 G.rooms、G.decor。
   其他規則讀的 PLOTS、PLOT_KEYS、LAY_EDGE、LAY_NB 都由 SP.index 依目前的隔間重新產生。 */
var OLD_KEYS=PLOT_BASE,OLD_PLOTS=PLOTS;                        // 以前固定的 12 間，只用來轉換舊存檔和老租約
var SP={g:null,fl:[],reg:{},slots:{},keys:[],gap:{},undo:[],redo:[],ver:0};

/* ---------- 土地：20 塊，由一樓的格子決定哪些已經買下 ---------- */
var YARD=[],YARD_HOME="23",YARD_RING=[0,1,2,4,8,14],YARD_CELL=75;
var YARD_MAX=[3,7,12,20,20,20,20,20,20,20];                     // 各階級最多可以有幾塊地
var YARD_STD=[144,330,590,930,1218,1218,1218,1218,1218,1218];     // 租金的基準：地有這麼多格時，租金和階級表寫的一樣
(function(){
  var X=[[2,8],[10,8],[18,10],[28,8],[36,8]],Y=[[2,7],[9,7],[16,7],[23,8]];
  Y.forEach(function(y,j){X.forEach(function(x,i){YARD.push({id:""+i+j,i:i,j:j,x:x[0],y:y[0],w:x[1],h:y[1],ring:Math.abs(i-2)+3-j});});});
})();
function yardOf(id){for(var i=0;i<YARD.length;i++)if(YARD[i].id===id)return YARD[i];return null;}
/* 這塊地還有幾格不是自己的 */
function yardMiss(q){
  var n=SP.miss[q.id];if(n!==undefined)return n;var L=SP.fl[1].B.land;n=0;
  for(var y=q.y;y<q.y+q.h;y++)for(var x=q.x;x<q.x+q.w;x++)if(!L[y*BD.W+x])n++;return SP.miss[q.id]=n;
}
function yardOwn(){return YARD.filter(function(q){return !yardMiss(q);});}
function yardMax(){return YARD_MAX[Math.min(G.stage,YARD_MAX.length-1)];}
function yardCost(id){var q=yardOf(id);return Math.round(yardMiss(q)*YARD_CELL*YARD_RING[q.ring]/100)*100;}
function yardName(id){var q=yardOf(id),a=["最西側","西側","中間","東側","最東側"][q.i];return a+["最北排","北二排","北一排","臨街"][q.j];}
/* 能不能買：要和自己的地相連、不超過階級上限 */
function yardBlock(id){
  var q=yardOf(id);if(!q)return "沒有這塊地";
  if(G.bd.old)return "老租約：公司升級就會多給土地，不用另外買";
  if(!yardMiss(q))return "已經是你的了";
  if(!YARD.some(function(o){return Math.abs(o.i-q.i)+Math.abs(o.j-q.j)===1&&!yardMiss(o);}))return "要先買下旁邊的地";
  if(yardOwn().length>=yardMax()){var n=G.stage+1;while(YARD_MAX[n]===yardMax())n++;return YARD_MAX[n]?"土地已達上限，升級為"+STAGES[n].name+"後可以再買":"土地已達上限";}
  if(G.money<yardCost(id))return "資金不足，需要 "+fmtMoney(yardCost(id));
  return "";
}
function yardOpen(){return G.bd.old?[]:YARD.filter(function(q){return yardMiss(q)&&YARD.some(function(o){return Math.abs(o.i-q.i)+Math.abs(o.j-q.j)===1&&!yardMiss(o);});});}
function buyYard(id){
  var e=yardBlock(id);if(e)return e;
  var c=yardCost(id),q=yardOf(id),r=rentNow();addMoney(-c,"land");SP.grow(function(x,y){return x>=q.x&&x<q.x+q.w&&y>=q.y&&y<q.y+q.h;});
  var n=yardOwn().length;G.stats.yard=(G.stats.yard||0)+1;
  chron("買下"+yardName(id)+"的土地，公司現在有 "+yardCells()+" 格地","stage");
  HOOK.log("買下"+yardName(id)+"的土地！現在有 "+n+" 塊地、"+yardCells()+" 格，每月租金 "+fmtMoney(r)+" → "+fmtMoney(rentNow()),"good");HOOK.sfx("fanfare");return "";
}
function yardCells(){return SP.cells||0;}
/* 每月租金：照一樓土地的格數算。老租約（舊存檔轉過來的辦公室）維持原本的總額 */
function rentAt(st){var r=STAGES[st].rent*sty("fix",1);return Math.round(G.bd&&!G.bd.old?r*yardCells()/YARD_STD[st]:r);}
/* 一樓多出土地，樓上的樓板跟著變大 */
SP.grow=function(f){
  var n=0;SP.fl.forEach(function(F,i){if(!i)return;for(var y=0;y<BD.H;y++)for(var x=0;x<BD.W;x++){var c=y*BD.W+x;if(F.B.land[c]||!f(x,y)||i>1&&y>=30)continue;F.B.land[c]=1;if(i===1)n++;}F.src=null;});
  SP.undo=[];SP.redo=[];SP.save();SP.load();return n;
};

/* ---------- 壓縮：值＋連續幾格（36 進位） ---------- */
SP.rle=function(A){var o="",i=0;while(i<A.length){var v=A[i],j=i;while(j<A.length&&A[j]===v)j++;o+=v+(j-i).toString(36)+".";i=j;}return o;};
SP.unrle=function(s,A){var i=0;if(typeof s!=="string")return false;s.split(".").forEach(function(q){if(!q)return;var v=+q[0],n=parseInt(q.slice(1),36);if(!(v>=0&&v<3)||!(n>0))i=1e9;for(;n>0&&i<A.length;n--)A[i++]=v;if(n>0)i=1e9;});return i===A.length;};
SP.pack=function(B){return {l:SP.rle(B.land),p:SP.rle(B.floor),h:SP.rle(B.H),v:SP.rle(B.V),i:B.items.map(function(t){return [t.id,t.t,t.x,t.y,t.r];}),n:B.nid};};
SP.unpack=function(s,f){
  if(!s||typeof s!=="object")return null;var B=BD.create(0),ids={},m=new Uint8Array(BD.W*BD.H);
  if(!SP.unrle(s.l,B.land)||!SP.unrle(s.h,B.H)||!SP.unrle(s.v,B.V))return null;
  if(!SP.unrle(s.p,B.floor))B.floor.fill(0);
  (Array.isArray(s.i)?s.i:[]).forEach(function(a){
    if(!Array.isArray(a)||!Object.prototype.hasOwnProperty.call(BD.ITEMS,a[1])||ids[a[0]])return;var it={id:a[0],t:a[1],x:a[2],y:a[3],r:a[4]},z;
    if(![it.id,it.x,it.y,it.r].every(function(v){return Math.floor(v)===v;})||it.id<1||it.r<0||it.r>3)return;z=BD.size(it);
    if(it.x<0||it.y<0||it.x+z[0]>BD.W||it.y+z[1]>BD.H||BD.cells(it).some(function(c){return m[c]||!B.land[c];}))return;
    BD.cells(it).forEach(function(c){m[c]=1;});ids[it.id]=1;B.items.push(it);
  });
  B.nid=B.items.reduce(function(a,b){return Math.max(a,b.id+1);},Math.floor(s.n)||1);
  if(f>1)B.gate=SP.GATE;return B;
};
SP.save=function(){SP.fl.forEach(function(F,i){if(i&&!F.src){F.src=SP.pack(F.B);G.bd.f[i]=F.src;}});};

/* ---------- 開局、樓上的空樓板 ---------- */
SP.LIFT={x:19,y:25};SP.GATE={x:19,y:26,w:2,h:1};                // 電梯與電梯口，每層樓都在同一個位置
SP.fence=function(B,lab){                                        // 依分區表在交界蓋牆。lab 是 0 的地方是室外
  var W=BD.W,H=BD.H,x,y;function at(a,b){return a<0||b<0||a>=W||b>=H?0:lab[b*W+a];}
  for(y=0;y<=H;y++)for(x=0;x<W;x++)if(at(x,y-1)!==at(x,y))B.H[y*W+x]=BD.WALL;
  for(y=0;y<H;y++)for(x=0;x<=W;x++)if(at(x-1,y)!==at(x,y))B.V[y*(W+1)+x]=BD.WALL;
};
SP.put=function(B,t,x,y,r){B.items.push({id:B.nid++,t:t,x:x,y:y,r:r||0});};
SP.finish=function(B){var id=BD.detect(B).id;for(var i=0;i<id.length;i++)B.floor[i]=id[i]?B.floor[i]||1:0;return SP.pack(B);};
function startOffice(){
  var B=BD.create(0),q=yardOf(YARD_HOME),lab=new Uint8Array(BD.W*BD.H),x,y;BD.addLand(B,q.x,q.y,q.w,q.h);
  for(y=24;y<29;y++)for(x=18;x<24;x++)lab[y*BD.W+x]=1;SP.fence(B,lab);B.H[29*BD.W+22]=BD.DOOR;
  SP.put(B,"desk",18,24);SP.put(B,"desk",20,24);SP.put(B,"desk",18,26);SP.put(B,"desk",20,26);SP.put(B,"plant",23,24);
  G.bd={v:1,old:0,f:[0,SP.finish(B)],k:{R1:{f:1,c:24*BD.W+18}},n:2};G.rooms.R1={type:"open",lv:1,build:null};
}
/* 新樓層：和一樓的地一樣大的空樓板，外牆圍好，只有電梯 */
SP.slab=function(L){
  var B=BD.create(0),lab=new Uint8Array(BD.W*BD.H);for(var i=0;i<lab.length;i++)if(L[i]&&i<30*BD.W)B.land[i]=lab[i]=1;
  SP.fence(B,lab);SP.put(B,"lift",SP.LIFT.x,SP.LIFT.y);return SP.finish(B);
};

/* ---------- 舊存檔的固定房間 → 牆、門、家具 ----------
   牆放在原本兩間房間的交界線上，牆不再佔格子，所以房間裡面會比以前多出一圈。
   走道和大廳連成一間「大廳與走道」。桌子放在原本的位置，取整數格，最多差半格。 */
SP.oldLab=function(f,st){
  var W=BD.W,lab=new Uint8Array(W*BD.H),ks=OLD_KEYS.filter(function(k){return f>1||OLD_PLOTS[k].stage<=st;}),HALL=20,x0=99,x1=0,a0=99,a1=0,top=false;
  function fill(x,y,w,h,v){for(var j=y;j<y+h;j++)for(var i=x;i<x+w;i++)lab[j*W+i]=v;}
  ks.forEach(function(k){var P=OLD_PLOTS[k],r=k[0];fill(P.x,P.y,P.w,P.h,OLD_KEYS.indexOf(k)+1);if(r==="T")top=true;if(r!=="L"){x0=Math.min(x0,P.x);x1=Math.max(x1,P.x+P.w);}if(r!=="T"){a0=Math.min(a0,P.x);a1=Math.max(a1,P.x+P.w);}});
  fill(x0,13,x1-x0,2,HALL);fill(a0,23,a1-a0,2,HALL);fill(22,top?2:13,2,top?23:12,HALL);fill(18,25,10,5,HALL+1);
  return {lab:lab,ks:ks,x0:a0,x1:a1};
};
function oldSlots(k){
  var P=OLD_PLOTS[k],iw=P.w-2,ih=P.h-2,cols=Math.floor((iw-1)/2),rows=Math.floor(ih/3),out=[],ox=P.x+1+(iw-(cols*2-1))/2,oy=P.y+1+(ih-rows*3)/2;
  for(var r=0;r<rows;r++)for(var c=0;c<cols;c++)out.push([Math.floor(ox+c*2-.5),Math.floor(oy+r*3)]);
  return out;
}
SP.oldFloor=function(o,f){
  var B=BD.create(0),Q=SP.oldLab(f,o.stage),W=BD.W,p=f>1?"F"+f:"",i;
  for(i=0;i<Q.lab.length;i++)if(Q.lab[i])B.land[i]=1;
  if(f===1)for(i=Q.x0;i<Q.x1;i++)B.land[30*W+i]=1;                // 大樓和人行道之間的一排
  SP.fence(B,Q.lab);
  Q.ks.forEach(function(k){var P=OLD_PLOTS[k];P.doors.forEach(function(d){var y=d[1]===P.y?P.y:P.y+P.h;B.H[y*W+d[0]]=B.H[y*W+d[0]+1]=BD.DOOR;});});
  B.H[25*W+22]=B.H[25*W+23]=0;if(f===1)B.H[30*W+22]=B.H[30*W+23]=BD.DOOR;else SP.put(B,"lift",SP.LIFT.x,SP.LIFT.y);
  o.bd.k["H"+f]={f:f,c:25*W+18,h:1};
  Q.ks.forEach(function(k){
    var P=OLD_PLOTS[k],r=o.rooms[p+k];o.bd.k[p+k]={f:f,c:P.y*W+P.x};if(!r||!ROOMS[r.type].office)return;
    var n=oldSlots(k),lv=r.build?r.build.to:r.lv||1;n.slice(0,Math.ceil(n.length*[0,.5,.75,1][clamp(lv,1,3)])).forEach(function(s){SP.put(B,"desk",s[0],s[1]);});
    SP.put(B,"plant",P.x+P.w-1,P.y);
  });
  o.bd.f[f]=SP.finish(B);
};
/* o 是存檔。原本認不得的房間代號會改放到還空著、大小合適的房間，不會不見 */
SP.fromOld=function(o){
  var all=[],lost=[];for(var f=1;f<=(o.floors||1);f++)OLD_KEYS.forEach(function(k){if(f>1||OLD_PLOTS[k].stage<=o.stage)all.push((f>1?"F"+f:"")+k);});
  Object.keys(o.rooms).forEach(function(k){if(all.indexOf(k)<0)lost.push(k);});
  lost.forEach(function(k){
    var r=o.rooms[k],d=o.decor&&o.decor[k],need=ROOMS[r.type].office||ROOMS[r.type].big;delete o.rooms[k];if(o.decor)delete o.decor[k];
    var a=all.filter(function(q){return !o.rooms[q]&&(!need||OLD_PLOTS[q.slice(-2)].h>=8);})[0];if(a){o.rooms[a]=r;if(d)o.decor[a]=d;}
  });
  o.bd={v:1,old:1,f:[0],k:{},n:1};for(f=1;f<=(o.floors||1);f++)SP.oldFloor(o,f);return o;
};
/* 租現成的辦公大樓開始（劇本、示範公司） */
SP.lease=function(rooms){G.rooms={};Object.keys(rooms).forEach(function(k){G.rooms[k]={type:rooms[k][0],lv:rooms[k][1],build:null};});G.bd=null;SP.fromOld(G);memoClear();};
/* 沙盒從高階級開始：直接送到該階級的土地上限 */
SP.gift=function(){memoClear();var l=YARD.slice().sort(function(a,b){return a.ring-b.ring;}).slice(0,yardMax());SP.grow(function(x,y){return l.some(function(q){return x>=q.x&&x<q.x+q.w&&y>=q.y&&y<q.y+q.h;});});};
/* 公司升級：老租約照以前的約定，多給幾間隔好的空房間 */
SP.oldStage=function(){
  if(!G.bd.old)return 0;var F=SP.fl[1],B=F.B,W=BD.W,L=SP.oldLab(1,G.stage),lab=L.lab,neu=new Uint8Array(W*BD.H),ks=[],n=0,x,y;
  for(y=0;y<=30;y++)for(x=0;x<W;x++){var c=y*W+x;if(!B.land[c]&&(lab[c]||y===30&&x>=L.x0&&x<L.x1)){B.land[c]=neu[c]=1;n++;}}
  if(!n)return 0;
  function open(c){var k=F.key[F.D.id[c]];return neu[c]||k&&SP.reg[k].hall;}
  function set(A,i,a,b){if(!neu[a]&&!neu[b])return;if(lab[a]!==lab[b]){if(!A[i])A[i]=BD.WALL;}else if(lab[a]&&open(a)&&open(b))A[i]=0;}
  for(y=1;y<BD.H;y++)for(x=0;x<W;x++)set(B.H,y*W+x,(y-1)*W+x,y*W+x);
  for(y=0;y<BD.H;y++)for(x=1;x<W;x++)set(B.V,y*(W+1)+x,y*W+x-1,y*W+x);
  L.ks.forEach(function(k){
    var P=OLD_PLOTS[k];if(P.stage!==G.stage||!neu[P.y*W+P.x]||G.bd.k[k])return;ks.push(k);G.bd.k[k]={f:1,c:P.y*W+P.x};
    P.doors.forEach(function(d){var e=(d[1]===P.y?P.y:P.y+P.h)*W+d[0];if(B.H[e]===BD.WALL&&B.H[e+1]===BD.WALL)B.H[e]=B.H[e+1]=BD.DOOR;});
  });
  G.bd.f[1]=SP.finish(B);SP.undo=[];SP.redo=[];SP.load();
  if(ks.length)HOOK.log("老租約多給了 "+ks.length+" 間空房間","good");return ks.length;
};
var _pStageUp=stageUp;stageUp=function(){var e=_pStageUp();if(!e){SP.gave=SP.oldStage();memoClear();}return e;};
/* 升到第 n 階，空間上多了什麼 */
function stageSpace(n){
  var o=[];if(G.bd.old){var k=OLD_KEYS.filter(function(q){return OLD_PLOTS[q].stage===n;}).length;if(k)o.push("老租約多給 "+k+" 間空房間");}
  else if(YARD_MAX[n]>YARD_MAX[n-1])o.push("土地上限 "+YARD_MAX[n-1]+" → "+YARD_MAX[n]+" 塊");
  FLOORS.forEach(function(F,f){if(f>1&&F.stage===n)o.push("可以加開 "+f+" 樓");});return o;
}

/* ---------- 讀取：把 G.bd 展開，再整理出其他規則要用的表 ---------- */
SP.load=function(){
  var b=G.bd;if(!b)return;if(SP.g!==b){SP.fl=[];SP.undo=[];SP.redo=[];SP.g=b;}
  while(b.f.length<=(G.floors||1)){if(b.old)SP.oldFloor(G,b.f.length);else b.f.push(SP.slab(SP.unpack(b.f[1],1).land));}
  for(var f=1;f<b.f.length;f++){
    var F=SP.fl[f];if(F&&F.src===b.f[f])continue;
    F=SP.fl[f]={src:b.f[f],B:SP.unpack(b.f[f],f)};F.D=BD.detect(F.B);F.N=BD.nav(F.B);SP.bind(f);
  }
  SP.fl.length=b.f.length;SP.index();
};
/* 這一層的每一塊空間各自是哪個代號；沒有代號的給新的 */
SP.bind=function(f){
  var F=SP.fl[f],b=G.bd;F.key=[];
  Object.keys(b.k).forEach(function(k){var q=b.k[k];if(!q||q.f!==f)return;var v=F.D.id[q.c];if(!v||F.key[v]){if(!G.rooms[k])delete b.k[k];return;}F.key[v]=k;});
  F.D.rooms.forEach(function(r){if(F.key[r.id])return;var k="R"+b.n++;b.k[k]={f:f,c:r.first};if(f>1&&r.n>500)b.k[k].h=1;F.key[r.id]=k;});
};
/* 裡面最大的長方形 [x,y,寬,高] */
SP.rect=function(r){
  var W=BD.W,x0=99,x1=0,y0=99,y1=0,s={},best=[0,0,0,0],h=[],x,y;
  r.cells.forEach(function(c){var a=c%W,b=(c-a)/W;s[c]=1;x0=Math.min(x0,a);x1=Math.max(x1,a);y0=Math.min(y0,b);y1=Math.max(y1,b);});
  for(y=y0;y<=y1;y++){for(x=x0;x<=x1;x++)h[x]=s[y*W+x]?(h[x]||0)+1:0;for(x=x0;x<=x1;x++)for(var m=99,j=x;j<=x1&&h[j];j++){m=Math.min(m,h[j]);if((j-x+1)*m>best[2]*best[3])best=[x,y-m+1,j-x+1,m];}}
  return {box:best,x:x0,y:y0,w:x1-x0+1,h:y1-y0+1};
};
SP.index=function(){
  var b=G.bd,W=BD.W,f;SP.ver++;SP.miss={};SP.reg={};SP.slots={};SP.keys=[];PLOTS={};PLOT_KEYS=[];LAY_EDGE=[];LAY_NB={};SP.gap={};
  SP.cells=0;SP.fl[1].B.land.forEach(function(v){SP.cells+=v;});
  for(f=1;f<SP.fl.length;f++){
    var F=SP.fl[f],id={};SP.keys[f]=[];
    F.D.rooms.forEach(function(r){r.open=r.doors.some(function(e){return BD.doorOk(F.N,e).every(Boolean);})||!!F.B.gate&&F.D.id[F.B.gate.y*W+F.B.gate.x]===r.id&&F.N.gate;id[F.key[r.id]]=r;});
    F.un=[];
    Object.keys(b.k).forEach(function(k){
      var r=id[k];if(!r)return;var q=SP.rect(r);
      SP.reg[k]={fit:{},k:k,f:f,r:r,n:r.n,open:!!r.open,hall:!!b.k[k].h,box:q.box,desks:r.seats};SP.slots[k]=[];SP.keys[f].push(k);PLOT_KEYS.push(k);LAY_NB[k]=[];
      PLOTS[k]={x:q.x,y:q.y,w:q.w,h:q.h,floor:f,stage:0,doors:[],n:r.n};
    });
    F.B.items.forEach(function(it){
      if(!BD.ITEMS[it.t].seat)return;var k=F.key[F.D.id[it.y*W+it.x]];if(!k)return;
      if(BD.seatNode(F.B,F.N,it)<0){F.un.push(it.id);return;}var s=BD.seatOf(it);SP.slots[k].push({x:s.x,y:s.y,id:it.id,r:it.r,it:it});
    });
    SP.near(f);
  }
};
/* 隔壁：共用 2 格以上的牆，或隔著 3 格以內的走道、空地面對面 3 格以上 */
SP.near=function(f){
  var F=SP.fl[f],W=BD.W,H=BD.H,id=F.D.id,C={};
  function hit(a,b,x,y,d){if(a===b)return;var p=a<b?a+","+b:b+","+a,q=C[p]||(C[p]={s:0,g:0,x:0,y:0,n:0});if(d)q.g++;else q.s++;q.x+=x;q.y+=y;q.n++;}
  function pass(v){return !v||SP.reg[F.key[v]].hall;}
  function scan(x,y,dx,dy){
    var v=id[y*W+x],u,i;if(pass(v))return;
    for(i=1;i<=4;i++){u=x+dx*i;var w=y+dy*i;if(u>=W||w>=H)return;var g=id[w*W+u];if(g===v)return;if(!pass(g)){hit(v,g,x+dx*(i+1)/2+(dx?0:.5),y+dy*(i+1)/2+(dy?0:.5),i>1);return;}}
  }
  for(var y=0;y<H;y++)for(var x=0;x<W;x++)if(id[y*W+x]){scan(x,y,1,0);scan(x,y,0,1);}
  Object.keys(C).forEach(function(p){
    var q=C[p],v=p.split(",").map(function(i){return F.key[i];});if(q.s<2&&q.g<3)return;
    if(PLOT_KEYS.indexOf(v[0])>PLOT_KEYS.indexOf(v[1]))v.reverse();LAY_EDGE.push(v);LAY_NB[v[0]].push(v[1]);LAY_NB[v[1]].push(v[0]);SP.gap[v[0]+"|"+v[1]]={x:q.x/q.n,y:q.y/q.n};
  });
};
var _pMemoClear=memoClear;memoClear=function(){if(G&&G.bd&&(SP.g!==G.bd||G.bd.f.length<=(G.floors||1)))SP.load();_pMemoClear();};

/* ---------- 房間能不能用 ---------- */
var ROOM_MIN={office:4,small:15,big:48};
function isBigPlot(k){var R=SP.reg[k];return !!R&&R.n>=ROOM_MIN.big&&Math.min(R.box[2],R.box[3])>=6;}
/* 這一間放不放得下某種用途。空字串是可以 */
function roomFit(k,type){
  var R=SP.reg[k];if(!R)return "找不到這間房間";var w=R.fit[type];return w!==undefined?w:R.fit[type]=SP.fit(k,R,ROOMS[type]);
}
SP.fit=function(k,R,T){
  var a,b;a=Math.min(R.box[2],R.box[3]);b=Math.max(R.box[2],R.box[3]);
  if(T.office)return R.n<ROOM_MIN.office?"太小了，至少要 "+ROOM_MIN.office+" 格":"";
  if(T.big)return isBigPlot(k)?"":"太小了，要 "+ROOM_MIN.big+" 格以上，而且最窄的地方要有 6 格";
  return R.n<ROOM_MIN.small||a<3||b<4?"太小了，要 "+ROOM_MIN.small+" 格以上，而且放得下 3×4 的方形":"";
};
function roomShut(k){var R=SP.reg[k];return !R?"找不到這間房間":!R.r.doors.length&&!R.open?"還沒有門，員工進不去":!R.open?"門走不到，員工進不去":"";}
/* 門走得到、用途放得下，才算能用 */
SP.on=function(k){var R=SP.reg[k],r=G.rooms[k];if(!R||!R.open||!r)return false;if(R.t!==r.type){R.t=r.type;R.ok=!roomFit(k,r.type);}return R.ok;};
function seatSlots(k){return SP.slots[k]||[];}
function seatCount(k){return seatSlots(k).length;}

/* ---------- 蓋：套用一份 BD 的試算結果 ---------- */
SP.buy=function(f){var F=SP.fl[f];F.B.money=G.money;return F;};
SP.state=function(){return JSON.stringify([G.rooms,G.decor,G.store,G.bd.k,G.bd.n]);};
SP.commit=function(f,P){
  if(!P.ok)return P.why;if(P.cost>G.money)return "資金不夠";
  var F=SP.buy(f),old=F.D,ok=F.key.slice(),step={f:f,day:G.day,src:F.src,pre:SP.state(),m:G.money},say=[];
  BD.apply(F.B,P);addMoney(-P.cost,"build");F.src=SP.pack(F.B);G.bd.f[f]=F.src;F.D=BD.detect(F.B);F.N=BD.nav(F.B);
  SP.match(f,old,ok,say);SP.index();SP.auto(say);step.to=F.src;step.post=SP.state();step.cost=step.m-G.money;
  SP.undo.push(step);if(SP.undo.length>60)SP.undo.shift();SP.redo=[];SP.say=say;assignSeats();return "";
};
/* 改過牆之後，每個代號跟著重疊最多的那一塊；有用途的優先。兩間併成一間時，小的那間取消用途 */
SP.match=function(f,old,ok,say){
  var F=SP.fl[f],b=G.bd,L=[],got={};F.key=[];
  old.rooms.forEach(function(r){var n={},k=ok[r.id];r.cells.forEach(function(c){var v=F.D.id[c];if(v)n[v]=(n[v]||0)+1;});Object.keys(n).forEach(function(v){L.push([n[v]+(G.rooms[k]||b.k[k].h?1e4:0),k,+v]);});});
  L.sort(function(x,y){return y[0]-x[0]||PLOT_KEYS.indexOf(x[1])-PLOT_KEYS.indexOf(y[1]);});
  L.forEach(function(q){if(got[q[1]]||F.key[q[2]])return;got[q[1]]=1;F.key[q[2]]=q[1];b.k[q[1]].c=F.D.rooms[q[2]-1].first;});
  ok.forEach(function(k){if(!k||got[k])return;if(G.rooms[k]&&G.rooms[k].type!=="open")say.push("「"+ROOMS[G.rooms[k].type].name+"」取消了"+(demolishRefund(k)?"，退回裝修費 "+fmtMoney(demolishRefund(k)):""));SP.drop(k);delete b.k[k];});
  F.D.rooms.forEach(function(r){if(!F.key[r.id]){var k="R"+b.n++;b.k[k]={f:f,c:r.first};F.key[r.id]=k;}});
};
/* 取消用途：退三成裝修費，裝飾收進倉庫 */
SP.drop=function(k){if(!G.rooms[k])return;addMoney(demolishRefund(k),"build");(G.decor[k]||[]).forEach(function(d){if(DECO[d.id])storeAdd(d.id);});delete G.rooms[k];delete G.decor[k];};
/* 放了桌子又沒指定用途的房間，就是開放辦公區；桌子搬光就變回空房間 */
SP.auto=function(){
  PLOT_KEYS.forEach(function(k){
    var R=SP.reg[k],r=G.rooms[k];
    if(!r&&R.desks&&!R.hall)G.rooms[k]={type:"open",lv:1,build:null};
    else if(r&&r.type==="open"&&r.lv<2&&!r.build&&!R.desks)SP.drop(k);
  });
};
/* 復原、重做：整份換回去。隔天，或中間動過房間用途、裝飾就不能再復原 */
SP.back=function(a,b){
  var L=SP[a],s=L[L.length-1],w=a==="undo"?"復原":"重做";if(!s)return "沒有可以"+w+"的步驟";
  var u=a==="undo";if(s.day!==G.day||SP.state()!==(u?s.post:s.pre)||G.bd.f[s.f]!==(u?s.to:s.src)){SP.undo=[];SP.redo=[];return "已經過了一段時間，不能"+w+"了";}
  var d=u?s.cost:-s.cost;if(d<0&&G.money+d<0)return "資金不夠，要先把退款 "+fmtMoney(-d)+" 補回去";
  var o=JSON.parse(u?s.pre:s.post);G.rooms=o[0];G.decor=o[1];G.store=o[2];G.bd.k=o[3];G.bd.n=o[4];G.bd.f[s.f]=u?s.src:s.to;addMoney(d,"build");
  L.pop();SP[b].push(s);SP.load();assignSeats();return "";
};

/* ---------- 試算時才知道的限制：電梯口、走道、設備房間 ---------- */
SP.plan=function(f,kind,a,c,d,e){
  var F=SP.buy(f),B=F.B,D=F.D,P,k,R;
  if(kind==="wall")P=BD.planWall(B,D,a);
  if(kind==="door")P=BD.planDoor(B,a);
  if(kind==="unwall")P=BD.planUnwall(B,D,a,c);
  if(kind==="remove")P=BD.planRemove(B,a);
  if(kind==="raze"){P=BD.planRaze(B,D,D.id[a]);k=F.key[D.id[a]];if(k&&f>1&&SP.reg[k].hall)BD.fail(P,"這是整層樓的外牆，不能拆");}
  if(kind==="item"){
    P=BD.planItem(B,D,F.N,a,c,d,e);k=F.key[D.id[d*BD.W+c]];R=k&&SP.reg[k];
    if(BD.ITEMS[a].seat&&R&&R.hall)BD.fail(P,"走道不能放桌子，先圍成房間");
    if(BD.ITEMS[a].seat&&R&&G.rooms[k]&&!ROOMS[G.rooms[k].type].office)BD.fail(P,ROOMS[G.rooms[k].type].name+"不能放辦公桌");
  }
  return P;
};

/* ---------- 房間用途 ---------- */
/* 只有老闆辦公室免費；開放辦公區放了桌子就自動成立 */
var _pUseList=null;
function useKeys(){return _pUseList||(_pUseList=["boss"].concat(ROOM_KEYS.filter(function(t){return t!=="open";})));}
function setHall(k,on){var R=SP.reg[k];if(!R||G.rooms[k])return "先取消這間的用途";if(on)G.bd.k[k].h=1;else delete G.bd.k[k].h;SP.index();memoClear();return "";}
/* 目前有什麼地方不對，建造模式和辦公室頁面共用 */
function spaceWarn(f){
  var F=SP.fl[f],o=[],n;if(!F)return o;
  (SP.keys[f]||[]).forEach(function(k){
    var R=SP.reg[k],r=G.rooms[k],w=roomShut(k),nm=r?"「"+ROOMS[r.type].name+"」":R.n+" 格的房間";
    if(w)o.push({k:k,t:nm+w});else if(r&&roomFit(k,r.type))o.push({k:k,t:nm+roomFit(k,r.type)});
    else if(r&&ROOMS[r.type].office&&!R.desks)o.push({k:k,t:nm+"還沒有桌子，沒有座位"});
  });
  n=F.un.filter(function(i){var it=BD.find(F.B,i),k=F.key[F.D.id[it.y*BD.W+it.x]];return k&&SP.reg[k].open;}).length;if(n)o.push({t:n+" 張桌子走不到，不算座位"});
  if(F.D.loose.length)o.push({t:F.D.loose.length+" 段牆還沒圍成房間"});
  return o;
}

/* ---------- 存檔 ---------- */
SAVE_VER=3;
var _pStateDefaults=stateDefaults;stateDefaults=function(){var o=_pStateDefaults();o.bd=null;return o;};
var _pMigrate=migrate;migrate=function(o){
  var b=o.bd,f,good=b&&typeof b==="object"&&Array.isArray(b.f)&&b.k&&typeof b.k==="object"&&!Array.isArray(b.k);
  o=_pMigrate(o);o.floors=clamp(Math.floor(o.floors)||1,1,FLOORS.length-1);
  if(good){
    b.f[0]=0;b.f.length=Math.min(b.f.length,o.floors+1);b.old=b.old?1:0;b.n=Math.max(1,Math.floor(b.n)||1);
    for(f=1;f<b.f.length&&good;f++)good=!!SP.unpack(b.f[f],f);good=good&&b.f.length>1;
  }
  if(good){
    Object.keys(b.k).forEach(function(k){var q=b.k[k],m=/^R(\d+)$/.exec(k);if(!q||typeof q!=="object"||!(q.f>=1&&q.f<b.f.length)||!(q.c>=0&&q.c<BD.W*BD.H))delete b.k[k];else if(m)b.n=Math.max(b.n,+m[1]+1);});
    for(f=1;f<b.f.length;f++){var id=BD.detect(SP.unpack(b.f[f],f)).id;Object.keys(b.k).forEach(function(k){if(b.k[k].f===f&&!id[Math.floor(b.k[k].c)])delete b.k[k];});}
    Object.keys(o.rooms).forEach(function(k){if(!b.k[k]){delete o.rooms[k];delete o.decor[k];}});
  }else SP.fromOld(o);
  return o;
};
