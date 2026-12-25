"use strict";
/* ================= 擴充規則（九）：樓梯與電梯 =================
   有二樓以上時，一樓也要有樓梯和電梯，樓上的人從這裡上去。它佔 2×1 格，左邊是樓梯、右邊是電梯，前面 2 格是出入口。
   每一層都在同一個位置。加蓋二樓時選好位置，之後可以付錢整座搬走。不碰 DOM。 */
Object.assign(BD.ITEMS.lift,{name:"樓梯與電梯",out:1});
var CORE_MOVE=6000;                                              // 整座搬走，每層樓的費用
SP.liftAt=function(f){var F=SP.fl[f],L=F?F.B.items:[];for(var i=0;i<L.length;i++)if(L[i].t==="lift")return L[i];return null;};
SP.isCore=function(it){return it.t==="lift"||it.t==="shaft";};            // shaft 是第二台以後的電梯，見 sys-lift.js
/* 出入口的範圍 */
SP.mouth=function(x,y){return {x:x,y:y+1,w:2,h:1};};
/* 放在 (x,y) 行不行，每一層都要檢查。空字串是可以 */
SP.coreWhy=function(x,y,first){
  var W=BD.W,n=first?1:SP.fl.length-1;if(x<0||y<0||x+2>W||y+2>30)return "樓上沒有這麼大，換個位置";
  for(var f=1;f<=n;f++){
    var F=SP.fl[f],B=F.B,D=F.D,cs=[y*W+x,y*W+x+1,(y+1)*W+x,(y+1)*W+x+1],at=f>1?f+" 樓的":"",m={};
    B.items.forEach(function(it){if(!SP.isCore(it))BD.cells(it).forEach(function(c){m[c]=1;});});
    if(cs.some(function(c){return !B.land[c];}))return "超出自己的土地";
    if(cs.some(function(c){return m[c];}))return at+"這裡有家具，先搬走";
    if(B.H[(y+1)*W+x]||B.H[(y+1)*W+x+1]||B.V[y*(W+1)+x+1]||B.V[(y+1)*(W+1)+x+1])return at+"這裡有牆，放不下";
    var k=D.id[cs[0]]&&F.key[D.id[cs[0]]],r=k&&G.rooms[k];if(r&&r.type!=="open"&&f===1)return "要放在走道、空房間、開放辦公區或室外";
    var X={money:1e12,land:B.land,floor:B.floor,H:B.H,V:B.V,nid:B.nid,items:B.items.filter(function(i){return !SP.isCore(i);})};
    if(f===1){
      var P=BD.planItem(X,D,BD.nav(X),"lift",x,y,0,1);if(!P.ok)return P.why;
      X.items.push(P.add[0]);X.core=SP.mouth(x,y);if(!BD.coreOk(X,BD.nav(X)))return "從街上走不到這裡";
    }else{var w=BD.canPut(X,D,BD.itemMap(X),{id:0,t:"lift",x:x,y:y,r:0});if(w)return at+w;}
  }
  return "";
};
/* 自動選位置：先看走道和空房間，再看室外、開放辦公區；靠牆、離大門近的優先 */
SP.coreSpot=function(){
  var F=SP.fl[1],B=F.B,D=F.D,W=BD.W,L=[],m=BD.itemMap(B);if(!SP.coreWhy(SP.LIFT.x,SP.LIFT.y))return {x:SP.LIFT.x,y:SP.LIFT.y};
  for(var y=0;y<29;y++)for(var x=0;x<W-1;x++){
    var c=y*W+x,v=D.id[c];if(!B.land[c]||!B.land[c+1]||!B.land[c+W]||!B.land[c+W+1]||m[c]||m[c+1]||m[c+W]||m[c+W+1]||D.id[c+1]!==v||D.id[c+W]!==v)continue;
    var k=v&&F.key[v],r=k&&G.rooms[k];if(r&&r.type!=="open")continue;
    L.push([(k?SP.reg[k].hall?0:r?9:3:5)+(B.H[c]&&B.H[c+1]?0:4)+Math.hypot(x+1-22.5,y-29)*.35,x,y]);
  }
  L.sort(function(a,b){return a[0]-b[0];});for(var i=0;i<L.length&&i<90;i++)if(!SP.coreWhy(L[i][1],L[i][2]))return {x:L[i][1],y:L[i][2]};
  return null;
};
/* 每一層都放到同一個位置，原本的拆掉 */
SP.putCore=function(x,y){
  SP.fl.forEach(function(F,f){
    if(!F)return;var B=F.B;B.items=B.items.filter(function(i){return i.t!=="lift";});SP.put(B,"lift",x,y);if(f>1)B.gate=SP.mouth(x,y);else B.core=SP.mouth(x,y);
    F.src=SP.pack(B);G.bd.f[f]=F.src;F.D=BD.detect(B);F.N=BD.nav(B);});
  SP.undo=[];SP.redo=[];SP.index();
};
/* 樓上走不走得到：一樓的樓梯口要能從街上走到 */
SP.upOk=function(){var F=SP.fl[1];return !F||!F.B.core||BD.coreOk(F.B,F.N);};
function coreMoveCost(){return CORE_MOVE*(G.floors||1)*(1+G.stage*.4);}
function moveCore(x,y){
  var o=SP.liftAt(1),c=coreMoveCost();if(!o)return "還沒有樓梯和電梯";if(o.x===x&&o.y===y)return "就在這個位置";
  var w=SP.coreWhy(x,y);if(w)return w;if(G.money<c)return "資金不足，需要 "+fmtMoney(c);
  addMoney(-c,"build");SP.putCore(x,y);memoClear();assignSeats();HOOK.log("樓梯和電梯搬到新的位置","");return "";
}
/* 加蓋樓層：第一次要先有放樓梯和電梯的地方。x、y 沒給就自動選 */
var _sRentFloor=rentFloor;rentFloor=function(x,y){
  var e=floorBlock();if(e)return e;
  if(!SP.liftAt(1)){
    var p=x===undefined?SP.coreSpot():{x:x,y:y};if(!p)return "一樓放不下樓梯和電梯，先清出 2×2 格的空間";
    e=SP.coreWhy(p.x,p.y);if(e)return e;SP.putCore(p.x,p.y);
  }
  return _sRentFloor();
};
/* 讀檔：以前的樓層沒有一樓的樓梯，補一座。和樓上同一個位置最好，不行就找最近的空位 */
var _sLoad=SP.load;SP.load=function(){
  _sLoad();if(!G.bd||(G.floors||1)<2||SP.liftAt(1)||SP.adding)return;SP.adding=true;
  try{
    var p=SP.coreSpot();if(!p)return;var F=SP.fl[1],B=F.B;SP.put(B,"lift",p.x,p.y);B.core=SP.mouth(p.x,p.y);F.src=SP.pack(B);G.bd.f[1]=F.src;F.D=BD.detect(B);F.N=BD.nav(B);SP.index();
  }finally{SP.adding=false;}
};
