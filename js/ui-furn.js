"use strict";
/* ================= 介面擴充（八）：家具、地板、房間效果、辦公室分數 =================
   建造模式的家具盤和地板盤、房間面板的效果算法、辦公室分數五項、裝飾目錄。規則在 sys-furn.js，圖在 pixel-furn.js。 */

/* ---------- 家具說明 ---------- */
/* 這件家具在哪些房間有用，最多列幾種 */
function furnFor(id,max){
  var a=[],b=[];ROOM_KEYS.forEach(function(t){if(t==="open"||aiCo()&&!roomBiz(t))return;var q=RNEED[t];if(q.need.some(function(x){return x.id===id;}))a.push(t);else if(q.plus.some(function(x){return x.id===id;}))b.push(t);});
  function n(l){return l.slice(0,max).map(function(t){return ROOMS[t].name;}).join("、")+(l.length>max?"等 "+l.length+" 種":"");}
  return (a.length?"必要："+n(a):"")+(a.length&&b.length?"；":"")+(b.length?"加分："+n(b):"");
}
function furnSpec(id){
  var T=BD.ITEMS[id],o=[T.w+"×"+T.h+" 格"];if(T.pt)o.push("裝飾 "+T.pt);if(T.gr)o.push("綠化 "+T.gr);if(T.lit)o.push("照明 "+T.lit+" 格");if(T.hush)o.push("隔音 "+T.hush);if(T.out)o.push("可放室外");return o.join("・");
}
function furnPrice(id){var T=BD.ITEMS[id],n=T.deco&&G.store[T.deco]||0;return n>0?"倉庫有 "+n+" 件":fmtMoney(T.cost);}
function furnLock(id){var T=BD.ITEMS[id];return T.deco&&DECO[T.deco].war&&!(G.store[T.deco]>0)&&!decoOk(T.deco)?DECO[T.deco].how:"";}

/* ---------- 建造模式：家具盤、地板盤 ---------- */
Object.assign(BM,{cat:"work",item:"desk",floor:2,whole:true,hold:null});
/* 家具分類；「行業」只有新玩法的公司看得到，而且排在最前面 */
function furnCats(){if(!v2co())return FURN_CATS;return [["ind","行業"]].concat(FURN_CATS).filter(function(c){return FURN_KEYS.some(function(id){return BD.ITEMS[id].cat===c[0]&&furnOk(id);});});}
/* 目前選的房間，有指定用途才會多一頁「這間要的」 */
BM.room=function(){var k=OFF.sel,r=k&&SP.reg[k]&&floorOf(k)===curFloor()&&G.rooms[k];return r&&r.type!=="open"?k:null;};
BM.list=function(){
  if(BM.cat!=="room")return FURN_KEYS.filter(function(id){return BD.ITEMS[id].cat===BM.cat&&furnOk(id);});
  var k=BM.room(),c=roomCalc(k,G.rooms[k].type),l=[];c.need.concat(c.plus).forEach(function(x){if(l.indexOf(x.id)<0)l.push(x.id);});return l;
};
BM.tray=function(){
  var h="",t=BM.tool,k=BM.room();
  if(BD.ITEMS[t]){
    if(BM.cat==="room"&&!k)BM.cat=BD.ITEMS[t].cat;
    h='<div class="bb-cats" role="tablist" aria-label="家具分類">'+(k?[["room","「"+ROOMS[G.rooms[k].type].name+"」要的"]]:[]).concat(furnCats()).map(function(c){return '<button type="button" role="tab" data-act="bmCat" data-v="'+c[0]+'" class="'+(BM.cat===c[0]?"on":"")+'" aria-selected="'+(BM.cat===c[0])+'">'+c[1]+'</button>';}).join("")+'</div>';
    var C=BM.cat==="room"?roomCalc(k,G.rooms[k].type):null;
    h+='<div class="bb-list">'+BM.list().map(function(id){
      var T=BD.ITEMS[id],x=C&&(C.need.filter(function(q){return q.id===id&&q.have<q.n;})[0]||C.plus.filter(function(q){return q.id===id;})[0]||C.need.filter(function(q){return q.id===id;})[0]),L=furnLock(id);
      return '<button type="button" data-act="bmTool" data-v="'+id+'" class="'+(t===id?"on":"")+(x&&x.v===undefined&&x.have<x.n?" miss":"")+'" aria-pressed="'+(t===id)+'" title="'+esc(furnSpec(id)+(L?"。解鎖條件："+L:""))+'"><span class="pic">'+PX.furnImg(id,52,34)+'</span>'+T.name+'<small>'+(L?"未解鎖":furnPrice(id))+(x?"・"+x.have+"/"+x.n:"")+'</small></button>';}).join("")+'</div>';
  }
  if(t==="floor"){
    h='<div class="bb-cats"><button type="button" data-act="bmWhole" data-v="1" class="'+(BM.whole?"on":"")+'" aria-pressed="'+BM.whole+'">整間套用</button><button type="button" data-act="bmWhole" data-v="" class="'+(BM.whole?"":"on")+'" aria-pressed="'+!BM.whole+'">一格一格</button></div>'+
      '<div class="bb-list">'+BD.FLOORS.map(function(F,i){return !F?"":'<button type="button" data-act="bmFloor" data-v="'+i+'" class="'+(BM.floor===i?"on":"")+'" aria-pressed="'+(BM.floor===i)+'"><span class="pic">'+(i===1?'<b class="auto">自動</b>':PX.floorImg(i,34))+'</span>'+F.name+'<small>'+(F.cost?"每格 "+fmtMoney(F.cost):"免費")+'</small></button>';}).join("")+'</div>';
  }
  return h;
};
BM.bar=function(){
  var el=$("buildBar"),h="",t=BM.tool,it=BD.ITEMS[t];$("buildBtn").style.display=BM.on||!G.started?"none":"";
  el.hidden=$("buildTop").hidden=!BM.on;if(!BM.on)return;
  function b(v,n,s,dis,act,on){h+='<button type="button" data-act="'+(act||"bmTool")+'" data-v="'+v+'" class="'+(on||t===v?"on":"")+'" aria-pressed="'+!!(on||t===v)+'"'+(dis?" disabled":"")+'>'+n+'<small>'+s+'</small></button>';}
  b("pick","選取","看房間");h+="<i></i>";b("box","圍房間","每格 "+fmtMoney(BD.COST.wall));b("wall","拉牆","每格 "+fmtMoney(BD.COST.wall));b("door","裝門",fmtMoney(BD.COST.door));b("window","裝窗",fmtMoney(BD.COST.win));h+="<i></i>";
  b("","家具",it?it.name:furnCats().length+" 類",false,"bmFurn",!!it);b("floor","地板",BD.FLOORS[BM.floor].name);b("move","搬動","免費");b("off","拆除","退三成");h+="<i></i>";b("land","買地",G.bd.old?"老租約":yardOwn().length+"/"+yardMax()+" 塊",!!G.bd.old);h+="<i></i>";
  var tn=BM.hold?BD.ITEMS[BM.hold.t].turns:it?it.turns:1;h+='<button type="button" data-act="bmTurn"'+(tn>1?"":" disabled")+'>轉向<small>R 鍵</small></button>';
  h='<div class="bb-tray">'+BM.tray()+'</div><div class="bb-tools">'+h+'</div>';
  if(el.dataset.h!==h){
    var S=[".bb-cats",".bb-list",".bb-tools"],x=S.map(function(s){var q=el.querySelector(s);return q?q.scrollLeft:0;}),key=t+BM.cat,same=el.dataset.k===key;el.dataset.h=h;el.dataset.k=key;el.innerHTML=h;
    S.forEach(function(s,i){var q=el.querySelector(s);if(!q)return;if(i!==1||same)q.scrollLeft=x[i];var o=q.querySelector(".on");if(o&&!same&&(o.offsetLeft<q.scrollLeft||o.offsetLeft+o.offsetWidth>q.scrollLeft+q.clientWidth))q.scrollLeft=o.offsetLeft-20;});
  }
  BM.top();BM.fit();
};
Object.assign(BM.TIP,{box:"按住拖出一個方框，放開就圍好四面牆。",window:"點外牆裝窗戶，按住拖曳可以一次裝一排。一扇窗照亮 "+BD.LIT+" 格。",floor:"選好樣式，點房間整間換掉。七種主題整間鋪滿時，牆面會跟著換色。",move:"點一件家具拿起來，再點新的位置放下。",off:"點牆、門窗或家具拆掉，退三成；裝飾會收進倉庫。按住拖曳可以一次拆一排牆。"});
BM.tipText=function(){
  if(BM.tool==="floor"&&!BM.whole)return "按住拖曳，把一塊範圍換成「"+BD.FLOORS[BM.floor].name+"」。";
  if(BM.tool==="move"&&BM.hold&&BM.hold.t==="lift")return "樓梯和電梯每一層會一起搬，要 "+fmtMoney(coreMoveCost())+"。每一層的新位置都要是空的 2×2 格。按 Esc 取消。";
  if(BM.tool==="move"&&BM.hold)return "拿著「"+BD.ITEMS[BM.hold.t].name+"」，點新的位置放下。"+(BD.ITEMS[BM.hold.t].turns>1?"按 R 換方向，":"")+"按 Esc 放回原位。";
  if(BM.TIP[BM.tool])return BM.TIP[BM.tool];
  var id=BM.tool,T=BD.ITEMS[id],L=furnLock(id),f=furnFor(id,3);return "<strong>"+T.name+"</strong>（"+furnSpec(id)+"）"+(L?"解鎖條件："+L+"。":(T.turns>1?"按 R 換方向。":"")+(f?f+"。":""));
};
var _fuSet=BM.set;BM.set=function(t){
  var T=BD.ITEMS[t];BM.hold=null;BM.fresh=false;if(T){BM.item=t;if(BM.cat!=="room"||!BM.room()||BM.list().indexOf(t)<0)BM.cat=T.cat;}_fuSet(t);
};
ACT.bmFurn=function(){if(BM.room()&&!BD.ITEMS[BM.tool]){BM.cat="room";var l=BM.list();if(l.indexOf(BM.item)<0)BM.item=l[0];}BM.set(BM.item);sfx("click");};
ACT.bmCat=function(c){BM.cat=c;var l=BM.list();if(l.length&&l.indexOf(BM.tool)<0)BM.set(l[0]);else BM.bar();sfx("click");};
ACT.bmFloor=function(v){BM.floor=+v;BM.memo=null;BM.bar();sfx("click");};
ACT.bmWhole=function(v){BM.whole=!!v;BM.memo=null;BM.bar();sfx("click");};
ACT.bmTurn=function(){var T=BD.ITEMS[BM.hold?BM.hold.t:BM.tool];if(!T||T.turns<2)return;BM.r=(BM.r+1)%T.turns;BM.memo=null;sfx("click");};

/* 試算：窗戶、地板、搬家具 */
var _fuPrev=BM.preview;BM.preview=function(){
  var t=BM.tool,w=BM.hover,d=BM.drag,f=curFloor(),W=BD.W,key,e,c;if(!w||BM.pass||t!=="window"&&t!=="floor"&&t!=="move")return _fuPrev();
  function memo1(q,fn){q=SP.ver+"|"+f+"|"+G.money+"|"+q;if(BM.memo&&BM.memo.k===q)return BM.memo;return BM.memo={k:q,P:fn()};}
  if(t==="window"){
    var a=bmKnot(w);if(d&&d.on)return memo1(["win",d.x,d.y,a.x,a.y,d.first].join(),function(){return SP.plan(f,"window",BD.path(d.x,d.y,a.x,a.y,d.first).filter(function(e){return BD.has(e)&&BD.edge(bmFloor().B,e)===BD.WALL;}));});
    e=bmWall(w,.8);return e?memo1("win"+e.o+e.x+","+e.y,function(){return SP.plan(f,"window",[e]);}):null;
  }
  c=cellOf(w.x,w.y);if(c<0)return null;
  if(t==="floor"){
    var F=bmFloor(),v=BM.floor,id=F.D.id[c];if(BM.whole)return memo1("fl"+v+"r"+(id||"c"+c),function(){return SP.plan(f,"floor",id?F.D.rooms[id-1].cells:[c],v);});
    var s=d&&d.cell!==undefined?d.cell:c;return memo1("fl"+v+","+s+","+c,function(){var l=[],x0=Math.min(s%W,c%W),x1=Math.max(s%W,c%W),y0=Math.min(s/W|0,c/W|0),y1=Math.max(s/W|0,c/W|0);for(var y=y0;y<=y1;y++)for(var x=x0;x<=x1;x++)l.push(y*W+x);return SP.plan(f,"floor",l,v);});
  }
  if(!BM.hold){var it=bmItem(w);return it?{pick:it}:null;}
  var z=BD.size({t:BM.hold.t,r:BM.r}),X=Math.round(w.x/32-z[0]/2),Y=Math.round(w.y/32-z[1]/2);
  if(BM.hold.t==="lift")return memo1(["core",X,Y].join(),function(){var P=BD.plan(),o=SP.liftAt(f),w=o.x===X&&o.y===Y?"就在這個位置":SP.coreWhy(X,Y);P.add=[{id:0,t:"lift",x:X,y:Y,r:0}];P.del=[o.id];P.move=P.core=1;P.cost=coreMoveCost();if(!w&&G.money<P.cost)w="資金不足，需要 "+fmtMoney(P.cost);return w?BD.fail(P,w):P;});
  return memo1(["mv",BM.hold.id,X,Y,BM.r].join(),function(){return SP.plan(f,"move",BM.hold.id,X,Y,BM.r);});
};
BM.grab=function(){
  var it=BM.hover&&bmItem(BM.hover);if(!it)return false;
  BM.hold={id:it.id,t:it.t};BM.r=it.r;BM.memo=null;BM.bar();sfx("click");return true;
};
var _fuCommit=BM.commit;BM.commit=function(){
  if(BM.tool!=="move")return _fuCommit();
  BM.drag=null;if(!BM.hold){BM.grab();return;}
  var v=BM.preview();if(!v||!v.P)return;var e=v.P.core?v.P.ok?moveCore(v.P.add[0].x,v.P.add[0].y):v.P.why:SP.commit(curFloor(),v.P);if(e){toast(e);sfx("error");BM.memo=null;return;}
  BM.hold=null;sfx("build");if(!v.P.core)SP.say.forEach(function(t){toast(t);});BM.done();
};
var _fuDraw=BM.draw;BM.draw=function(c,z){
  var v=BM.preview(),W=BD.W;
  if(v&&v.pick){_fuDraw(c,z);c.fillStyle="rgba(240,184,64,.45)";BD.cells(v.pick).forEach(function(i){c.fillRect(i%W*32,Math.floor(i/W)*32,32,32);});bmSign(c,BM.hover.x,BM.hover.y-34/z,"拿起"+BD.ITEMS[v.pick.t].name);return;}
  if(v&&v.P&&v.P.floor&&v.P.ok){var g=PX.GROUND[BM.floor];c.globalAlpha=.6;v.P.floor.forEach(function(q){var x=q[0]%W*32,y=Math.floor(q[0]/W)*32;if(g)PX.fill(c,x,y,32,32,g[0],g[1]);else{c.fillStyle="#f0b840";c.fillRect(x+6,y+6,20,20);}});c.globalAlpha=1;}
  _fuDraw(c,z);
};
/* 指標旁邊的說明 */
BM.word=function(P){
  if(BM.tool==="off")return "拆除，"+(P.cost?"退 "+fmtMoney(-P.cost):P.store&&P.store.length?"收進倉庫":"不退錢");
  if(P.core)return "每層一起搬，"+fmtMoney(P.cost);if(P.move)return "搬到這裡";
  if(P.floor)return P.floor.length+" 格"+(P.cost?"・"+fmtMoney(P.cost):"・免費");
  if(BM.tool==="window")return (P.edges.length>1?P.edges.length+" 扇窗 ":"")+fmtMoney(P.cost);
  return (P.edges.length&&P.edges[0][1]===BD.WALL?P.edges.length+" 段牆 ":"")+(P.store&&P.store.length?"倉庫的，免費":fmtMoney(P.cost))+(P.rooms.length?"・圍出 "+P.rooms.map(function(r){return r.n;}).join("、")+" 格":"");
};

/* ---------- 房間面板：效果怎麼算、還缺什麼 ---------- */
function pct0(v){return Math.round(v*100)+"%";}
/* 自動擺一批家具；回傳空字串或原因 */
function furnishNow(k,list){
  var f=floorOf(k),P=SP.plan(f,"furnish",k,list),e=P.ok?SP.commit(f,P):P.why;return e||(P.no&&P.no.length?"放不下"+P.no.map(function(t){return BD.ITEMS[t].name;}).join("、"):"");
}
function needCost(k,type){var st=Object.assign({},G.store),s=0;needList(k,type).forEach(function(id){var T=BD.ITEMS[id];if(T.deco&&st[T.deco]>0)st[T.deco]--;else s+=T.cost;});return s;}
ACT.fillRoom=function(k){var e=furnishNow(k);toast(e||"必要的家具都擺好了");sfx(e?"error":"build");BM.done();};
ACT.putOne=function(v){var a=v.split(":"),e=furnishNow(a[0],[a[1]]);if(!e)toast("放好了："+BD.ITEMS[a[1]].name);else toast(e);sfx(e?"error":"build");BM.done();};
ACT.addFurn=function(k){if(floorOf(k)!==UI.floor)UI.setFloor(floorOf(k));OFF.sel=k;BM.cat="room";var l=BM.list(),m=roomMiss(k,G.rooms[k].type);BM.open(m.length?m[0].id:l[0]);focusOn(k);OFF.sel=k;BM.cat="room";BM.bar();};
ACT.widen=function(k){if(floorOf(k)!==UI.floor)UI.setFloor(floorOf(k));BM.open("wall");focusOn(k);OFF.sel=k;toast("先往外拉出新的牆，再用「拆除」拿掉中間的舊牆");};
function fRow(k,x){
  var T=BD.ITEMS[x.id],ok=x.have>=x.n,L=furnLock(x.id);
  return '<div class="fneed'+(ok?" ok":"")+'"><span class="pic">'+PX.furnImg(x.id,40,30)+'</span><span><b>'+T.name+'</b><small>'+(x.v===undefined?"":"每件 +"+pct0(x.v)+"・")+"有 "+x.have+"，"+(x.v===undefined?"需要 ":"最多算 ")+x.n+(L?"・"+L:"")+'</small></span>'+(ok?"<i>✓</i>":btn(furnPrice(x.id).replace(/倉庫有 .*/,"倉庫"),"putOne",k+":"+x.id,"ghost sm",!!L||!(T.deco&&G.store[T.deco]>0)&&G.money<T.cost))+'</div>';
}
function powCard(k){
  var r=G.rooms[k],R=SP.reg[k],T=ROOMS[r.type],q=RNEED[r.type],c=roomCalc(k,r.type),fit=roomFit(k,r.type),h="",m=roomMiss(k,r.type);if(r.type==="open"||R.hall)return "";
  if(fit)h+='<p class="advice warn">這間'+fit+"。擴大房間，或換一種比較小的用途。</p>"+'<div class="btnrow">'+btn("擴大房間","widen",k,"sm")+(r.type==="boss"?"":btn("換用途","demolish",k,"ghost sm",!!r.build))+'</div>';
  if(r.type!=="boss"){
    var full=c.good>c.n?"到 "+c.good+" 格加滿":"已經加滿",p=roomPow(k);
    h+='<table class="ltable calc"><tr><td>必要家具</td><td>'+sum(c.need,function(x){return x.have;})+"/"+sum(c.need,function(x){return x.n;})+' 件</td><td>'+pct0(c.base)+'</td></tr><tr><td>面積</td><td>'+c.n+" 格，"+full+'</td><td>+'+pct0(c.area)+'</td></tr><tr><td>加分家具</td><td>'+sum(c.plus,function(x){return x.have;})+" 件"+(c.raw>POW_FURN?"，加成已滿":"")+'</td><td>+'+pct0(c.furn)+'</td></tr><tr class="sum"><td>效果</td><td>'+(r.keep?"舊房間從 "+r.keep*100+"% 起算":pct0(c.base)+" ×（100% + "+pct0(c.area+c.furn)+"）")+'</td><td>'+(r.build?powText(c.pow):powText(p))+'</td></tr></table>'+
      sub(r.build?"完工後開始有效果。":(T.office&&T.roles.length===1?"100% 以上，每多 100% 產出再 +4%。":T.office?"不到 100% 時，部門加成會打折。":"這間的作用都照這個比例算，最高 "+POW_MAX*100+"%。")+(r.keep?"這是舊存檔的房間，效果不會比以前低。之後加的家具和面積會再往上加。":""));
  }
  h+='<div class="mini strong">必要家具</div>'+c.need.map(function(x){return fRow(k,x);}).join("");
  if(m.length){var cost=needCost(k,r.type);h+='<button class="big-btn" data-act="fillRoom" data-v="'+k+'"'+(G.money<cost?" disabled":"")+'>自動擺好缺的家具（'+(cost?fmtMoney(cost):"倉庫有")+'）</button>';}
  if(c.plus.length)h+='<details class="fplus"'+(UI.fplus?" open":"")+' data-keep="fplus"><summary>加分家具（目前 +'+pct0(c.furn)+"，最多 +"+pct0(POW_FURN)+'）</summary>'+c.plus.map(function(x){return fRow(k,x);}).join("")+'</details>';
  return '<div class="card insp"><h2>效果怎麼算</h2>'+h+'<div class="btnrow">'+btn("自己擺家具","addFurn",k,"ghost sm")+'</div></div>';
}
document.addEventListener("toggle",function(e){var k=e.target&&e.target.dataset&&e.target.dataset.keep;if(k)UI[k]=e.target.open;},true);
/* 環境：採光、擁擠度、噪音 */
function envCard(k){
  var r=G.rooms[k],R=SP.reg[k];if(!r||R.hall||r.type==="garden"||r.type==="solar")return "";
  var l=roomLight(k),no=SUN_NO.indexOf(r.type)>=0,more=Math.ceil((1-l)*R.n/BD.LIT),bad=layOfRoom(k).filter(function(x){return x.bad;}).length,per=R.desks?R.n/R.desks:0,out=0;
  var B=SP.fl[R.f].B,D=SP.fl[R.f].D;BD.eachEdge(B,function(e,v){if(v!==BD.WALL)return;var s=BD.sides(e),a=s[0]<0?0:D.id[s[0]],b=s[1]<0?0:D.id[s[1]];if(!a!==!b&&(a||b)===R.r.id)out++;});
  var h=no?sub("這種房間不需要陽光，不算進採光分數。"):pline("採光",l*100,pct0(l))+sub("對外的窗 "+R.win+" 扇"+(more>0?out?"，再裝 "+Math.min(more,out)+" 扇會更亮。":"，沒有空的外牆可以裝窗了，可以放落地燈。":"，光線充足。"));
  if(per)h+=pline("寬敞",clamp((per-4)/6,0,1)*100,per.toFixed(1)+" 格/人");
  h+=sub(bad?'<span class="bad-t">隔壁太吵。</span>換位置，或放隔音屏風、書架。':"沒有吵到的問題。");
  return '<div class="card insp"><h2>環境</h2>'+h+(!no&&more>0&&out?'<div class="btnrow">'+btn("去裝窗戶","addWin",k,"ghost sm")+'</div>':"")+'</div>';
}
ACT.addWin=function(k){if(floorOf(k)!==UI.floor)UI.setFloor(floorOf(k));BM.open("window");focusOn(k);OFF.sel=k;};
/* 相鄰加成和噪音的規則，寫在隔壁搭配那張卡的下面 */
function layRules(t){
  var loud=LAY_LOUD.map(function(x){return ROOMS[x].name;}).join("、"),quiet=LAY_QUIET.map(function(x){return ROOMS[x].name;}).join("、");
  return '<details class="fplus"'+(UI.layRule?" open":"")+' data-keep="layRule"><summary>相鄰和噪音的規則</summary>'+sub("共用一面牆，或隔著走道面對面，都算鄰居。全部有 "+LAYS_KEYS.length+" 種搭配，兩間都能用才算。")+
    sub("加成看兩間裡效果比較低的那間：100% 是基本值，每多 100% 再加四分之一。單一房間的產出加成最多 15%。")+sub("比較吵："+loud+"。")+sub("需要安靜："+quiet+"。")+sub("吵的房間緊鄰需要安靜的房間：辦公部門產出 −5%、實驗室研究點數 −4%、其他房間士氣 −0.6，也會扣辦公室分數的噪音項目。")+'</details>';
}

/* ---------- 選用途：順便買齊家具 ---------- */
function useNeed(k,t){
  var q=RNEED[t],m=needList(k,t);return "至少 "+q.min[0]+" 格・要有 "+q.need.map(function(x){return BD.ITEMS[x.id].name+(x.n>1?" ×"+x.n:"");}).join("、")+(m.length?"（還差 "+fmtMoney(needCost(k,t))+"）":"（都有了）");
}
ACT.autoF=function(){UI.autoF=UI.autoF===false;sfx("click");UI.renderInspector();};
ACT.buildRoom=function(v){
  var a=v.split(":"),k=a[0],t=a[1],e=buildRoom(k,t),m;if(e){toast(e);sfx("error");UI.render();return;}
  m=ROOMS[t].name+(t==="boss"?"好了":roomFast()?"蓋好了":"開始裝修");if(UI.autoF!==false&&roomMiss(k,t).length){e=furnishNow(k);m+=e?"。家具沒擺好："+e:"，家具也擺好了";}
  toast(m);sfx("build");BM.done();
};

/* ---------- 辦公室分數五項、裝飾目錄 ---------- */
function osWhy(k){
  var q=officeScore().raw;return {sun:q.sa?"照得到光的面積 "+pct0(q.sl/q.sa):"還沒有需要採光的房間",green:"綠化 "+q.gr.toFixed(1)+"，這麼大的空間要 "+q.grNeed.toFixed(1),deco:"裝飾 "+q.pt.toFixed(1)+"，這麼大的空間要 "+q.ptNeed.toFixed(1)+"。同一種放超過 3 件，效果減半",
    space:"平均每人 "+q.per.toFixed(1)+" 格，14 格就滿分",quiet:q.noise>=.5?"吵鬧 "+q.noise.toFixed(1)+" 分，換位置或放隔音屏風":"很安靜"}[k];
}
function osBars(why){var o=officeScore();return OS_KEYS.map(function(k){return pline(OS_NAME[k],o[k]/OS_MAX[k]*100,o[k]+"/"+OS_MAX[k])+(why?sub(osWhy(k)+"。"):"");}).join("");}
ACT.placeDeco=function(id){if(typeof ACT.dlgX==="function"&&$("productOverlay").classList.contains("show"))ACT.dlgX();BM.open(DECO[id].it);};
function decoView(){
  var tip=officeTip(),n=decoCount();
  return offCard()+card("五項分數",osBars(true)+(tip?'<p class="advice">'+tip+'。</p>':"")+(G.bd.os?sub("這是舊存檔，各項效果保留在改版前的水準，不會變差。"):"")+'<div class="btnrow">'+btn("去裝窗戶","buildOn","window","ghost sm")+btn("去放盆栽","buildOn","plant","ghost sm")+btn("拍照模式","photo","","ghost sm")+'</div>')+storeCard()+
    card("裝飾目錄",sub("已經擺了 "+n+" 件。點一種，再到地圖上選位置。拆下來的會收進倉庫，再擺不用錢。")+'<div class="deco-grid">'+Object.keys(DECO).map(function(id){var D=DECO[id],T=BD.ITEMS[D.it],L=furnLock(D.it);return '<button type="button" class="deco-cell" data-act="placeDeco" data-v="'+id+'"'+(L?" disabled":"")+'>'+PX.furnImg(D.it,84,60)+'<b>'+T.name+'</b><small>'+(L||furnPrice(D.it)+"<br>"+[T.pt?"裝飾 "+T.pt:"",T.gr?"綠化 "+T.gr:"",T.lit?"照明 "+T.lit:""].filter(Boolean).join("・"))+'</small></button>';}).join("")+'</div>')+
    card("主題風格",sub("換的是整棟的走道和外觀。想只換一間，用建造模式的「地板」。")+Object.keys(THEMES).map(function(k){var T=THEMES[k];return item(T.name,T.d,G.theme===k?"<small>使用中</small>":btn(T.cost?fmtMoney(T.cost):"換回","theme",k,"sm",G.money<T.cost));}).join(""));
}
PX.HEAD=[[/^效果怎麼算/,"goal"],[/^環境$/,"bulb"],[/^五項分數|^裝飾目錄/,"sofa"]].concat(PX.HEAD);
