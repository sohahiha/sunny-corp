"use strict";
/* ================= 介面擴充（七）：建造模式、買地 =================
   在地圖上圍房間、拉牆、裝門、拆除、買地（家具、窗戶、地板、搬動和工具列寫在 ui-furn.js）。能不能蓋、多少錢都由 sys-space.js 的 SP.plan 決定，
   這裡只處理工具列、預覽和滑鼠觸控。進入建造模式時間會先暫停，可以自己按播放。 */
var BM={on:false,tool:"pick",r:0,hover:null,drag:null,pts:{},pass:false,memo:null,was:false,wheel:0};
function bmName(k){var r=G.rooms[k],R=SP.reg[k];return R&&R.hall?"走道":r?ROOMS[r.type].name:"空房間";}
function bmFloor(){return SP.fl[curFloor()];}

/* ---------- 進出 ---------- */
BM.open=function(tool){
  if(!G||!G.started||G.over)return;
  if(UI.campus)UI.setFloor(UI.floor||1);
  if(!BM.on){BM.on=true;BM.was=G.paused;G.paused=true;MAIN.skip=false;document.body.classList.add("building");}
  UI.view.office="room";UI.tab="office";document.querySelectorAll("#toolbar button").forEach(function(b){b.classList.toggle("on",b.dataset.tab==="office");});
  BM.set(tool||"pick");BM.fit();fitCamera();UI.render();UI.hud();
  if(window.innerWidth<=860)$("stage").scrollIntoView({block:"start"});
};
BM.close=function(){
  if(!BM.on)return;BM.on=false;BM.drag=null;BM.memo=null;BM.hover=null;BM.pass=false;BM.pts={};PX.under=PX.over=null;PX.mute=false;G.paused=BM.was;
  document.body.classList.remove("building");BM.bar();BM.fit();if(!UI.campus)PX.flyFit();UI.render();UI.hud();
};
BM.set=function(t){
  if(t==="land"&&!G.bd.old&&curFloor()>1){UI.setFloor(1);toast("買地在一樓");}
  var land=t==="land"||BM.tool==="land";BM.tool=t;BM.drag=null;BM.memo=null;BM.hover=null;if(BD.ITEMS[t]&&BD.ITEMS[t].turns===1)BM.r=0;
  PX.under=BM.grid;PX.over=BM.draw;PX.mute=t!=="pick"&&t!=="land";BM.bar();if(land&&t==="land"&&!G.bd.old)PX.flyFit();
};
/* 地圖讓出上下兩條工具列的位置，才不會有東西被蓋住 */
BM.fit=function(){
  var s=$("stage"),t=BM.on?$("buildTop").offsetHeight:0,b=BM.on?$("buildBar").offsetHeight:0;if(BM.ins===t+"|"+b)return;
  BM.ins=t+"|"+b;s.style.setProperty("--bt",t+"px");s.style.setProperty("--bb",b+"px");document.body.style.setProperty("--bb",b+"px");resizeCanvas();
};
window.addEventListener("resize",function(){if(BM.on)BM.fit();});
ACT.buildOn=function(v){if(BM.on&&!v)BM.close();else BM.open(v||"pick");sfx("click");};
ACT.bmTool=function(v){BM.set(v);sfx("click");};
ACT.bmTurn=function(){BM.r=(BM.r+1)%4;BM.memo=null;sfx("click");};
ACT.bmTime=function(){G.paused=!G.paused;UI.hud();};
ACT.bmUndo=function(){BM.back("undo","redo");};ACT.bmRedo=function(){BM.back("redo","undo");};
BM.back=function(a,b){var e=SP.back(a,b);if(e){toast(e);sfx("error");}else sfx("click");BM.done();};
/* 蓋好、拆掉、復原之後：重算、更新面板 */
BM.done=function(){memoClear();BM.memo=null;if(OFF.sel&&!SP.reg[OFF.sel]){OFF.sel=null;UI.insp=null;}PX.hover=null;BM.bar();UI.render();UI.hud();};
BM.home=function(R){          // 買地時「全區」要看到旁邊可以買的地
  yardOpen().forEach(function(q){var x1=Math.max(R.x+R.w,(q.x+q.w)*32+16),y1=Math.max(R.y+R.h,(q.y+q.h)*32+16);R.x=Math.min(R.x,q.x*32-16);R.y=Math.min(R.y,q.y*32-16);R.w=x1-R.x;R.h=y1-R.y;});return R;
};
var _bmHome=PX.home;PX.home=function(){var R=_bmHome();return R&&BM.on&&BM.tool==="land"&&curFloor()===1?BM.home(R):R;};

/* ---------- 上方的說明列 ---------- */
BM.TIP={pick:"點房間可以看效果、指定用途，拖曳移動畫面。",wall:"從一個格點拖到另一個格點拉出牆，轉彎會變成 L 型。",door:"點一面牆裝門，每間房間至少要有一扇。",land:"點標了價格的空地買下來。"};
BM.top=function(){
  var w=0;for(var f=1;f<=G.floors;f++)w+=spaceWarn(f).length;
  var ld=SP.undo.concat(SP.redo)[0];if(ld&&ld.day!==G.day){SP.undo=[];SP.redo=[];}      // 隔天就不能復原了
  var t='<b>建造模式</b><span>'+BM.tipText()+(w?' <em>！'+w+' 個地方要處理</em>':"")+'</span><div>'+btn("復原 "+(SP.undo.length||""),"bmUndo","","ghost",!SP.undo.length)+btn("重做 "+(SP.redo.length||""),"bmRedo","","ghost",!SP.redo.length)+btn(G.paused?"▶ 時間":"❚❚ 時間","bmTime","","ghost")+btn("完成","buildOn","","")+'</div>',el=$("buildTop");
  if(el.dataset.h!==t){el.dataset.h=t;el.innerHTML=t;BM.fit();}
};

/* ---------- 指著什麼 ---------- */
function bmKnot(w){return {x:clamp(Math.round(w.x/32),0,BD.W),y:clamp(Math.round(w.y/32),0,BD.H)};}
function bmWall(w,far){            // 最近的一段牆，far 是最遠幾格內才算
  var B=bmFloor().B,gx=w.x/32,gy=w.y/32,best=null,bd=far,fx=Math.floor(gx),fy=Math.floor(gy);
  for(var y=fy-1;y<=fy+2;y++)for(var x=fx-1;x<=fx+2;x++)["h","v"].forEach(function(o){
    var e={o:o,x:x,y:y};if(!BD.has(e)||!BD.edge(B,e))return;
    var d=o==="h"?Math.hypot(Math.max(x-gx,0,gx-x-1),gy-y):Math.hypot(gx-x,Math.max(y-gy,0,gy-y-1));if(d<bd){bd=d;best=e;}});
  return best;
}
/* 指著哪件家具：先看佔的格子，再看高的家具往上伸出來的圖 */
function bmItem(w){
  var c=cellOf(w.x,w.y),L=bmFloor().B.items,i,b=null;if(c<0)return null;for(i=0;i<L.length;i++)if(BD.cells(L[i]).indexOf(c)>=0)return L[i];
  for(i=0;i<L.length;i++){var it=L[i],y=w.y-it.y*32;if(y>0||y<-40||w.x<it.x*32||w.x>(it.x+BD.size(it)[0])*32||b&&b.y<=it.y)continue;
    if(PX.furn(it).some(function(q){var X=it.x*32+q[1]-q[0].width/2,Y=it.y*32+q[2]-q[0].height;return w.x>=X&&w.x<X+q[0].width&&w.y>=Y+3;}))b=it;}
  return b;
}
function bmYard(w){var x=w.x/32,y=w.y/32;return yardOpen().filter(function(q){return x>=q.x&&x<q.x+q.w&&y>=q.y&&y<q.y+q.h;})[0]||null;}
/* 試算目前的動作。同一個位置只算一次 */
BM.preview=function(){
  var w=BM.hover,d=BM.drag,t=BM.tool,f=curFloor(),k,P,e;if(!w||t==="pick"||t==="land"||BM.pass)return null;
  var a=bmKnot(w);function memo1(key,fn){key=SP.ver+"|"+f+"|"+G.money+"|"+key;if(BM.memo&&BM.memo.k===key)return BM.memo;return BM.memo={k:key,P:fn()};}
  if(t==="wall"||t==="box"){
    if(!d)return {dot:a};var L=t==="box"?BD.box(d.x,d.y,a.x,a.y):BD.path(d.x,d.y,a.x,a.y,d.first);if(!L.length)return {dot:a};
    return memo1([t,d.x,d.y,a.x,a.y,d.first].join(),function(){
      var P=SP.plan(f,"wall",L),Q;if(t==="wall"&&!P.edges.length&&a.x!==d.x&&a.y!==d.y){Q=SP.plan(f,"wall",BD.path(d.x,d.y,a.x,a.y,d.first==="v"?"h":"v"));if(Q.ok)return Q;}      // 這個方向轉彎都已經有牆了，改走另一邊
      return P;});
  }
  if(t==="door"){e=bmWall(w,.8);return e?memo1("door"+e.o+e.x+","+e.y,function(){return SP.plan(f,"door",e);}):null;}
  if(t==="off"){
    if(d&&d.on)return memo1(["off",d.x,d.y,a.x,a.y,d.first].join(),function(){return SP.plan(f,"unwall",BD.path(d.x,d.y,a.x,a.y,d.first));});
    var it=bmItem(w);e=bmWall(w,it?.2:.45);if(!e&&!it)return null;
    return memo1("off"+(e?e.o+e.x+","+e.y:"i"+it.id),function(){return e?SP.plan(f,"unwall",[e],1):SP.plan(f,"remove",it.id);});
  }
  var s=BD.size({t:t,r:BM.r%BD.ITEMS[t].turns}),x=Math.round(w.x/32-s[0]/2),y=Math.round(w.y/32-s[1]/2);if(cellOf(w.x,w.y)<0)return null;
  return memo1([t,x,y,BM.r].join(),function(){return SP.plan(f,"item",t,x,y,BM.r);});
};
BM.commit=function(){
  var v=BM.preview(),w=BM.hover;BM.drag=null;
  if(BM.tool==="land"){var q=w&&bmYard(w);if(q)ACT.buyYard(q.id);return;}
  if(!v||!v.P)return;var had=PLOT_KEYS.length,wall=BM.tool==="box"||BM.tool==="wall",e=SP.commit(curFloor(),v.P);
  if(e){toast(e);sfx("error");BM.memo=null;return;}
  sfx("build");SP.say.forEach(function(t){toast(t);});
  if(!SP.say.length&&wall&&PLOT_KEYS.length>had)toast("圍好了，記得裝一扇門");
  if(!SP.say.length&&BM.tool==="door"){var k=v.P.edges[0][0],s=BD.sides(k),F=bmFloor(),r=s.map(function(c){return c<0?null:F.key[F.D.id[c]];}).filter(function(n){return n&&!G.rooms[n]&&!SP.reg[n].hall;})[0];if(r)toast(noDesk()?"門裝好了。點房間指定用途":"門裝好了。放辦公桌，或點房間指定用途");}
  BM.done();
};
ACT.buyYard=function(id){
  var q=yardOf(id),e=yardBlock(id);if(!q)return;if(e){toast(e);sfx("error");return;}
  var now=rentNow(),add=rentAt(G.stage,yardMiss(q));
  confirmBox("買下"+yardName(id)+"的土地？",fmtMoney(yardCost(id))+"，多 "+yardMiss(q)+" 格空地。每月租金 "+fmtMoney(now)+" → "+fmtMoney(add)+"。",function(){
    var err=buyYard(id);if(err){toast(err);sfx("error");return;}
    toast("買下"+yardName(id)+"！現在有 "+yardCells()+" 格地");if(typeof WU!=="undefined"&&WU.boom)WU.boom(4);BM.done();if(BM.on)PX.flyFit();
  });
};

/* ---------- 畫在地圖上 ---------- */
BM.grid=function(c,z){
  var F=bmFloor(),L=F.B.land,W=BD.W,x,y,t=1/z;
  if(BM.tool==="land"){c.fillStyle="rgba(59,36,23,.1)";}else c.fillStyle="rgba(59,36,23,.28)";
  for(y=0;y<BD.H;y++)for(x=0;x<W;x++)if(L[y*W+x]){c.fillRect(x*32,y*32,32,t);c.fillRect(x*32,y*32,t,32);if(!L[y*W+x+1])c.fillRect(x*32+32,y*32,t,32);if(!L[(y+1)*W+x])c.fillRect(x*32,y*32+32,32,t);}
};
function bmSign(c,x,y,text,col,ink){PX.onScreen(c,x,y,function(){c.font="700 13px "+PX.FONT;var w=2*Math.ceil((c.measureText(text).width+20)/2);PX.box(c,-w/2,-12,w,24,col||PX.PAL.wood[2],PX.PAL.gold[0],PX.PAL.wood[1]);c.fillStyle=ink||PX.EDGE;c.fillText(text,0,0);});}
BM.draw=function(c,z){
  var F=bmFloor(),D=F.D,W=BD.W,RD=PX.PAL.red,GR=PX.PAL.green;
  F.un.forEach(function(id){var it=BD.find(F.B,id),s=BD.size(it),k=F.key[D.id[it.y*W+it.x]];if(k&&SP.reg[k].open)PX.put(c,PX.bubble("!"),it.x*32+s[0]*16-10,it.y*32-12);});
  c.fillStyle="rgba(217,79,69,.75)";D.loose.forEach(function(e){if(e.o==="h")c.fillRect(e.x*32,e.y*32-13,32,3);else c.fillRect(e.x*32-2,e.y*32-6,3,32);});
  if(BM.tool==="land"&&!G.bd.old&&curFloor()===1){
    var h=BM.hover&&bmYard(BM.hover);
    yardOpen().forEach(function(q){
      var e=yardBlock(q.id),x=q.x*32,y=q.y*32,w=q.w*32,H=q.h*32,mx=x+w/2,my=y+H/2,a;
      c.fillStyle=e?"rgba(90,80,70,.28)":h===q?"rgba(240,184,64,.5)":"rgba(240,184,64,.28)";c.fillRect(x+3,y+3,w-6,H-6);c.fillStyle=e?PX.PAL.wood[3]:PX.PAL.gold[3];
      for(a=6;a<w-10;a+=20){c.fillRect(x+a,y+3,12,3);c.fillRect(x+a,y+H-6,12,3);}for(a=6;a<H-10;a+=20){c.fillRect(x+3,y+a,3,12);c.fillRect(x+w-6,y+a,3,12);}
      bmSign(c,mx,my-14/z,yardMiss(q)+" 格・"+fmtMoney(yardCost(q.id)));bmSign(c,mx,my+14/z,e?e.indexOf("資金")===0?"資金不足":"已達土地上限":"可以買",e?RD[0]:GR[2],e?RD[1]:GR[4]);
    });
  }
  var v=BM.preview();if(!v)return;
  if(v.dot){c.fillStyle=PX.PAL.gold[2];c.fillRect(v.dot.x*32-5,v.dot.y*32-5,10,10);c.fillStyle=PX.EDGE;c.fillRect(v.dot.x*32-2,v.dot.y*32-2,4,4);return;}
  if(!v.P)return;                                                // 搬動工具：還沒拿起東西，只是指著
  var P=v.P,col=P.ok?"rgba(47,140,98,.62)":"rgba(217,79,69,.62)",off=BM.tool==="off",txt;            // 綠色可以蓋，紅色不行
  if(P.rooms.length){c.fillStyle="rgba(79,178,134,.32)";P.rooms.forEach(function(r){r.cells.forEach(function(i){c.fillRect(i%W*32,Math.floor(i/W)*32,32,32);});});}
  P.edges.forEach(function(q){PX.edgeBar(c,q[0],off?"rgba(217,79,69,.62)":col);});P.bad.forEach(function(e){PX.edgeBar(c,e,"rgba(217,79,69,.75)");});
  P.add.forEach(function(it){BD.cells(it).forEach(function(i){c.fillStyle=col;c.fillRect(i%W*32+1,Math.floor(i/W)*32+1,30,30);});c.globalAlpha=.8;PX.drawFurn(c,it);c.globalAlpha=1;});
  P.del.forEach(function(id){var it=BD.find(F.B,id);if(it)BD.cells(it).forEach(function(i){c.fillStyle=P.move?"rgba(240,184,64,.3)":"rgba(217,79,69,.5)";c.fillRect(i%W*32,Math.floor(i/W)*32,32,32);});});
  txt=P.ok?BM.word(P):P.why;
  bmSign(c,BM.hover.x,BM.hover.y-34/z,txt,P.ok?GR[2]:RD[0],P.ok?GR[4]:RD[1]);
};

/* ---------- 滑鼠與觸控 ----------
   選取、右鍵、兩指縮放交給原本的地圖操作；其他工具在這裡處理，不讓地圖跟著移動 */
(function(){
  var bind0=bindInput,tap0=tapFocus;
  function n(){return Object.keys(BM.pts).length;}
  tapFocus=function(h,w){if(!BM.on)tap0(h,w);};
  bindInput=function(){
    cv.addEventListener("contextmenu",function(e){if(BM.on)e.preventDefault();});
    cv.addEventListener("pointerdown",function(e){
      if(!BM.on)return;BM.pts[e.pointerId]={x:e.offsetX,y:e.offsetY};if(BM.pass)return;
      if(n()===2){          // 第二隻手指：改成縮放移動
        BM.drag=null;BM.hover=null;BM.pass=true;Object.keys(BM.pts).forEach(function(i){if(+i!==e.pointerId)PTR.pts[i]={x:BM.pts[i].x,y:BM.pts[i].y};});PTR.down=true;return;
      }
      if(BM.tool==="pick"||e.button){BM.pass=true;BM.rb=e.button===2;BM.hover=null;return;}
      e.stopImmediatePropagation();try{cv.setPointerCapture(e.pointerId);}catch(x){}
      BM.down={x:e.offsetX,y:e.offsetY,move:0};BM.hover=toWorld(e.offsetX,e.offsetY);PX.hover=null;PX.flyStop();
      if(BM.tool==="wall"||BM.tool==="box"||BM.tool==="off"||BM.tool==="window"||BM.tool==="floor"){var a=bmKnot(BM.hover),q=cellOf(BM.hover.x,BM.hover.y);BM.drag={x:a.x,y:a.y,first:null,on:BM.tool==="wall"||BM.tool==="box",cell:q<0?undefined:q};}
      else if(BM.tool==="move"&&!BM.hold)BM.fresh=BM.grab();
      else if(BM.tool==="land")BM.drag={pan:{x:e.offsetX,y:e.offsetY}};
    },true);
    cv.addEventListener("pointermove",function(e){
      if(!BM.on)return;var o=BM.pts[e.pointerId];
      if(BM.pass){if(o)BM.pts[e.pointerId]={x:e.offsetX,y:e.offsetY};return;}
      if(!o){if(BM.tool!=="pick"){if(e.pointerType==="mouse")BM.hover=toWorld(e.offsetX,e.offsetY);PX.hover=null;e.stopImmediatePropagation();}return;}
      e.stopImmediatePropagation();BM.pts[e.pointerId]={x:e.offsetX,y:e.offsetY};
      if(BM.down)BM.down.move+=Math.abs(e.offsetX-o.x)+Math.abs(e.offsetY-o.y);
      if(BM.drag&&BM.drag.pan){CAM.x-=(e.offsetX-o.x)/CAM.z;CAM.y-=(e.offsetY-o.y)/CAM.z;clampCam();return;}      // 買地：拖曳是移動畫面
      BM.hover=toWorld(e.offsetX,e.offsetY);
      if(BM.drag){
        var d=BM.drag,a=bmKnot(BM.hover),dx=Math.abs(BM.hover.x/32-d.x),dy=Math.abs(BM.hover.y/32-d.y);
        if(!d.first&&Math.max(dx,dy)>.5)d.first=dx>=dy?"h":"v";if(a.x===d.x&&a.y===d.y)d.first=null;if((BM.tool==="off"||BM.tool==="window")&&Math.max(dx,dy)>.8)d.on=true;
      }
    },true);
    function up(e){
      if(!BM.on||!BM.pts[e.pointerId])return;delete BM.pts[e.pointerId];
      if(BM.pass){if(!n())BM.pass=false;if(BM.rb){BM.rb=false;if(PTR.moved<8){PTR.moved=99;BM.set("pick");}}return;}
      e.stopImmediatePropagation();
      if(e.type==="pointercancel"){BM.drag=null;return;}
      if(BM.tool==="move"&&(BM.fresh&&BM.down.move<10||!BM.fresh&&!BM.hold)){BM.fresh=false;return;}BM.fresh=false;      // 剛拿起來，還沒移動：先拿在手上
      if(!(BM.drag&&BM.drag.pan&&BM.down.move>=8))BM.commit();BM.drag=null;if(e.pointerType!=="mouse")BM.hover=null;
    }
    cv.addEventListener("pointerup",up,true);cv.addEventListener("pointercancel",up,true);
    cv.addEventListener("pointerleave",function(){if(!n())BM.hover=null;});
    bind0();
  };
  document.addEventListener("keydown",function(e){
    if(!BM.on||anyOverlay()||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||!(e.ctrlKey||e.metaKey))return;var k=e.key.toLowerCase();
    if(k==="z"){e.preventDefault();if(e.shiftKey)ACT.bmRedo();else ACT.bmUndo();}else if(k==="y"){e.preventDefault();ACT.bmRedo();}
  });
  var keys0=UI.keys,hud0=UI.hud,after0=UI.afterLoad,photo0=ACT.photo,camp0=UI.goCampus,set0=UI.setTab;
  UI.keys=function(e){
    var k=e.key.toLowerCase();if(anyOverlay()||!G||!G.started||document.body.classList.contains("photo"))return keys0(e);
    if(k==="b"){ACT.buildOn("");return true;}
    if(BM.on&&k==="r"){ACT.bmTurn();return true;}
    if(BM.on&&e.key==="Escape"){if(BM.drag)BM.drag=null;else if(BM.hold){BM.hold=null;BM.memo=null;BM.bar();}else if(BM.tool!=="pick")BM.set("pick");else BM.close();return true;}
    return keys0(e);
  };
  UI.hud=function(){hud0();if(G)BM.bar();};
  UI.afterLoad=function(){if(BM.on){BM.on=false;PX.under=PX.over=null;PX.mute=false;document.body.classList.remove("building");BM.bar();BM.fit();}BM.pass=false;BM.pts={};after0();};
  ACT.photo=function(){BM.close();photo0();};
  UI.goCampus=function(){BM.close();camp0();};
  UI.setTab=function(t){if(BM.on&&t!=="office")BM.close();set0(t);};
})();

/* ---------- 房間卡與面板（面板放在「辦公室」分頁的「房間」小頁） ---------- */
ACT.hall=function(k){var R=SP.reg[k];if(!R)return;var e=setHall(k,!R.hall);if(e){toast(e);sfx("error");}else{SP.auto();assignSeats();sfx("click");}BM.done();};
ACT.raze=function(k){
  var R=SP.reg[k];if(!R)return;var P=SP.plan(R.f,"raze",R.r.first);if(!P.ok){toast(P.why);sfx("error");return;}
  var r=G.rooms[k],n=seatedIn(k).length;
  confirmBox("把這間"+bmName(k)+"整間拆掉？","靠室外的牆和裡面的家具會拆掉，退 "+fmtMoney(-P.cost)+(r?"，再退裝修費 "+fmtMoney(demolishRefund(k)):"")+"。和別間共用的牆會留著。"+(n&&!noDesk()?"坐在這裡的 "+n+" 人要換位置。":""),function(){
    var e=SP.commit(R.f,SP.plan(R.f,"raze",R.r.first));if(e){toast(e);sfx("error");}else sfx("build");OFF.sel=null;UI.insp=null;BM.done();});
};
ACT.addDesk=function(k){if(floorOf(k)!==UI.floor)UI.setFloor(floorOf(k));BM.open("desk");focusOn(k);OFF.sel=k;};
/* 員工進不去的房間：為什麼、怎麼修 */
function wayOut(k){
  var w=roomShut(k),R=SP.reg[k];if(!w||!R)return "";
  return '<p class="advice warn">'+w+"。"+(R.r.doors.length?"從"+(R.f>1?"樓梯口":"街上")+"走不到這扇門：被別的房間隔開，就在中間的牆上加一扇門；被家具擋住，就把家具搬開。":"用「裝門」在牆上加一扇門，門外要走得到"+(R.f>1?"樓梯口":"街上")+"。")+'</p>';
}
/* 房間卡最下面：和建造有關的操作 */
function buildCard(k){
  var R=SP.reg[k],r=G.rooms[k],w=roomShut(k),b=[];if(!R)return "";
  if(!R.hall&&!noDesk()&&(!r||ROOMS[r.type].office))b.push(btn(R.desks?"加辦公桌":"放辦公桌","addDesk",k,"ghost sm"));if(r&&!R.hall&&r.type!=="open")b.push(btn("擺家具","addFurn",k,"ghost sm"));
  if(w)b.push(btn(R.r.doors.length?"去建造模式看看":"去裝門","buildOn",R.r.doors.length?"pick":"door","sm"));
  if(!r&&!R.desks)b.push(btn(R.hall?"改回一般房間":"當作走道","hall",k,"ghost sm"));
  if(r&&r.lv&&r.type!=="boss"&&r.type!=="open")b.push(btn("搬到別的位置","swapFrom",k,"ghost sm"));
  if(BM.on)b.push(btn("整間拆掉","raze",k,"ghost sm danger",!!(r&&r.build)));
  return '<div class="card insp"><h2>空間</h2>'+sub(R.n+" 格・門 "+R.r.doors.length+" 扇・窗 "+R.win+" 扇"+(R.desks?noDesk()?"・工作台 "+R.desks+" 個":"・辦公桌 "+R.desks+" 張":""))+(r?wayOut(k):"")+(b.length?'<div class="btnrow">'+b.join("")+'</div>':"")+(R.hall?sub("走道只給人經過。隔著走道面對面的房間也算鄰居。"):"")+'</div>';
}
function landCard(){
  var o=yardOpen(),nx=G.stage+1,h='<div class="statline four">'+stat2("土地",yardCells()+" 格")+seatStat(1)+stat2("每月租金",fmtMoney(rentNow()+floorRent()))+stat2("每月維護",fmtMoney(upkeepMonthly()))+'</div>';
  if(G.bd.old)return card("土地",h+sub("這是整棟的老租約：租金照原本的談好，公司升級時會多給隔好的空房間，不用另外買地。牆和房間一樣可以改。"));
  var cp=careParts(G.stage);h+=sub("維護包括全部 "+roomCells()+" 格室內的水電清潔 "+fmtMoney(cp.cell)+(cp.room?"、房間設備 "+fmtMoney(cp.room):"")+"。");
  h+=sub("有 "+yardOwn().length+" 塊地，"+STAGES[G.stage].name+"最多 "+yardMax()+" 塊"+(YARD_MAX[nx]>yardMax()?"，升級為"+STAGES[nx].name+"後最多 "+YARD_MAX[nx]+" 塊":"")+"。");
  return card("土地",h+o.map(function(q){var e=yardBlock(q.id);return item(yardName(q.id),yardMiss(q)+" 格"+(e?'・<span class="bad-t">'+e+'</span>':""),btn(fmtMoney(yardCost(q.id)),"buyYard",q.id,"sm",!!e,e),icBox("land"));}).join(""));
}
function warnCard(){
  var h="";for(var f=1;f<=G.floors;f++)spaceWarn(f).forEach(function(w){h+=w.k?'<div class="item link" data-act="focusRoom" data-v="'+w.k+'"><span class="who"><b class="bad-t">！'+w.t+'</b><small>'+(G.floors>1?f+" 樓・":"")+'點一下看位置</small></span></div>':sub('<span class="bad-t">！'+(G.floors>1?f+" 樓：":"")+w.t+'</span>');});
  var n=seatedStaff().filter(function(s){return !s.seat;}).length;if(n&&!seatQuiet())h+=sub('<span class="bad-t">！'+n+" 位員工沒有座位</span>");
  return h?card("要處理的地方",h,"hot"):"";
}
/* 每一層的房間清單 */
function roomList(f){
  return floorKeys(f).slice().sort(function(a,b){return (SP.reg[a].hall?1:0)-(SP.reg[b].hall?1:0)||(G.rooms[a]?0:1)-(G.rooms[b]?0:1);}).map(function(k){
    var r=G.rooms[k],R=SP.reg[k],T=r&&ROOMS[r.type],bad=roomShut(k)||r&&roomFit(k,r.type)||roomIdle(k);
    var s=bad?'<span class="bad-t">'+bad+'</span>':R.hall?R.n+" 格":!r?R.n+" 格・點一下指定用途":r.build?"裝修中，剩 "+r.build.left+" 天":r.type==="boss"?R.n+" 格":roomEffect(k);
    return '<div class="item link" data-act="focusRoom" data-v="'+k+'"><span class="ic" style="background:'+(r?T.tone:"#f6efe2")+'">'+(r?icon(T.ic):R.hall?icon("office"):"+")+'</span><span class="who"><b>'+bmName(k)+(r&&r.type!=="boss"&&r.type!=="open"&&!r.build?" "+powText(roomPow(k)):"")+'</b><small>'+s+'</small></span></div>';}).join("")||sub("這層還沒有房間。");
}
function buildPanel(){
  return (BM.on?"":'<button class="big-btn" data-act="buildOn" data-v="pick">進入建造模式</button>'+sub("圍房間、裝門窗、擺家具、鋪地板。進去後時間會先暫停。快捷鍵 B。"))+warnCard()+landCard()+
    card("房間"+(G.floors>1?"・"+UI.floor+" 樓":""),roomList(UI.floor||1))+
    card("怎麼蓋",'<div class="steps">'+[["圍起來","選「圍房間」拖出方框，或用「拉牆」自己畫形狀。"],["裝門","每間房間至少一扇門，員工才進得去。"],noDesk()?["指定用途","點房間，選客房、早餐餐廳、員工休息室等等，家具可以一鍵擺好。"]:["放辦公桌","有幾張走得到的桌子，就有幾個座位。放了桌子的房間會變成開放辦公區。"],noDesk()?["掛上證照","客房超過登記的間數，多的房間不能賣。到「專案 → 事業」辦登記。"]:["指定用途","點房間，選會議室、茶水間、專屬部門等等，家具可以一鍵擺好。"],["讓它更好","裝窗戶採光，換地板，放加分的家具和裝飾。房間越大、家具越齊，效果越高。"]].map(function(s,i){return '<div class="step"><span class="n">'+(i+1)+'</span><span><b>'+s[0]+'</b><br>'+s[1]+'</span></div>';}).join("")+'</div>');
}
var _bmRoomCard=roomCard;roomCard=function(k){
  var h=_bmRoomCard(k),t='<div class="card insp">',i=h.indexOf(t,1);if(!SP.reg[k])return h;return i<0?h+buildCard(k):h.slice(0,i)+buildCard(k)+h.slice(i);      // 放在第二張
};
PX.HEAD=[[/^土地$/,"land"],[/^擴建花費/,"office"],[/^要處理/,"shield"],[/^怎麼蓋|^空間/,"office"]].concat(PX.HEAD);
