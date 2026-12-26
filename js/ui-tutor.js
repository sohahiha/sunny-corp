"use strict";
/* ================= 介面擴充（九）：新手教學 =================
   帶新玩家實際動手一次：拉第一面牆、圍成房間、裝門、放第一張桌子；手頭寬裕之後再帶第一次擴建。
   每一步只看「現在的辦公室長什麼樣子」來判斷做到了沒有，所以用別的方法蓋、蓋在別的地方也算，復原了就退回上一步。
   地圖上的紅色虛線是建議的位置，不照著做也可以。中途離開不會記住進度，下次再問一次。 */
var TUT={c:"",base:null,box:null,bk:""};

/* ---------- 看一樓現在的樣子 ---------- */
TUT.now=function(){
  var F=SP.fl[1],w=0,d=0;BD.eachEdge(F.B,function(e,v){if(v)w++;});F.B.items.forEach(function(it){if(BD.ITEMS[it.t].seat)d++;});
  return {wall:w,room:F.D.rooms.length,desk:d,land:yardOwn().length};
};
TUT.shut=function(){return floorKeys(1).filter(function(k){return !SP.reg[k].hall&&!SP.reg[k].r.doors.length;})[0]||"";};      // 還沒裝門的房間
TUT.bare=function(){return floorKeys(1).filter(function(k){var R=SP.reg[k];return !R.hall&&!R.desks&&!G.rooms[k]&&R.r.doors.length;})[0]||"";};
/* 建議的新房間：貼著原本的辦公室、全部在自己的空地上、不擋到別人的門，新拉的牆越少越好 */
TUT.spot=function(){
  if(TUT.box&&TUT.bk===SP.ver)return TUT.box;TUT.bk=SP.ver;var F=SP.fl[1],B=F.B,D=F.D,W=BD.W,best=null,bs=1e9,m=BD.itemMap(B),block={};
  if(TUT.box&&TUT.left(TUT.box).length>1&&!D.id[TUT.box.y*W+TUT.box.x])return TUT.box;           // 拉到一半，位置不要換
  BD.eachEdge(B,function(e,v){if(v===BD.DOOR)BD.sides(e).forEach(function(c){if(c>=0)block[c]=1;});});
  [[4,5],[5,4],[4,4],[4,3],[3,4]].forEach(function(z){for(var y=1;y+z[1]<BD.H;y++)for(var x=1;x+z[0]<W;x++){
    if(!B.land[y*W+x]||D.id[y*W+x])continue;var ok=true;for(var j=0;j<z[1]&&ok;j++)for(var i=0;i<z[0];i++){var c=(y+j)*W+x+i;if(!B.land[c]||D.id[c]||m[c]||block[c]){ok=false;break;}}
    if(!ok)continue;var b={x:x,y:y,w:z[0],h:z[1]},l=BD.box(x,y,x+z[0],y+z[1]),n=l.filter(function(e){return !BD.edge(B,e);}).length;
    if(n===l.length)continue;n-=z[0]*z[1]*.5;if(n<bs&&SP.plan(1,"wall",l).ok){bs=n;best=b;}}});
  return TUT.box=best;
};
/* 方框上還缺牆的那一段，照順序排成一串格點 */
TUT.left=function(b){
  var P=[],i,B=SP.fl[1].B,out=[],run=[];for(i=0;i<b.w;i++)P.push([b.x+i,b.y]);for(i=0;i<b.h;i++)P.push([b.x+b.w,b.y+i]);for(i=b.w;i>0;i--)P.push([b.x+i,b.y+b.h]);for(i=b.h;i>0;i--)P.push([b.x,b.y+i]);
  var n=P.length;function miss(i){var a=P[i%n],c=P[(i+1)%n];return !BD.edge(B,a[1]===c[1]?{o:"h",x:Math.min(a[0],c[0]),y:a[1]}:{o:"v",x:a[0],y:Math.min(a[1],c[1])});}
  var s=0;while(s<n&&miss((s+n-1)%n))s++;if(s===n)s=0;
  for(i=0;i<n;i++){if(miss(s+i)){if(!run.length)run.push(P[(s+i)%n]);run.push(P[(s+i+1)%n]);}else{if(run.length>out.length)out=run;run=[];}}
  return run.length>out.length?run:out;
};
/* 從頭開始一次拖曳能拉到哪裡：最多轉一個彎 */
TUT.reach=function(l){for(var i=2,t=0;i<l.length;i++)if((l[i][0]===l[i-1][0])!==(l[i-1][0]===l[i-2][0])&&++t>1)return l.slice(0,i);return l;};
/* 門裝在哪裡：先看下面那道牆的中間 */
TUT.door=function(k){
  var R=SP.reg[k];if(!R)return null;var a=[],W=BD.W,b=R.box,mx=b[0]+b[2]/2-.5;
  R.r.cells.forEach(function(c){var x=c%W,y=(c-x)/W;[["h",x,y+1,0],["v",x,y,3],["v",x+1,y,3],["h",x,y,6]].forEach(function(q){var e={o:q[0],x:q[1],y:q[2]};if(BD.edge(SP.fl[1].B,e)===BD.WALL)a.push([q[3]+Math.abs(x-mx),e]);});});
  a.sort(function(p,q){return p[0]-q[0];});for(var i=0;i<a.length;i++)if(SP.plan(1,"door",a[i][1]).ok)return a[i][1];return null;
};
TUT.desk=function(k){var R=SP.reg[k],F=SP.fl[1];return R&&SP.arrange(F.B,F.D,F.N,R.r,["desk"]).add[0]||null;};
TUT.plot=function(){return yardOpen().filter(function(q){return !yardBlock(q.id);}).sort(function(a,b){return yardCost(a.id)-yardCost(b.id);})[0]||null;};

/* ---------- 兩段教學的步驟 ----------
   ok 是做到了沒有；tool 是要選的工具；t 標題、d 說明；mark 是地圖上的記號 */
TUT.STEP={
  a:[{t:"拉出第一面牆",tool:"wall",d:"從左上的亮點按住，拖到另一個亮點再放開。虛線是建議的位置，你也可以蓋在別的地方。",ok:function(n,b){return n.wall>b.wall||n.room>b.room;},
      mark:function(){var b=TUT.spot();return b?{line:TUT.reach(TUT.left(b)),rest:TUT.left(b)}:null;}},
    {t:"把房間圍起來",tool:"wall",d:"照同樣的方法，把剩下的缺口接起來。圍好的地方會自動鋪上地板。",ok:function(n,b){return n.room>b.room;},
      mark:function(){var b=TUT.spot();return b?{line:TUT.reach(TUT.left(b)),rest:TUT.left(b)}:null;}},
    {t:"裝一扇門",tool:"door",d:"點牆上閃爍的位置。沒有門，員工進不去。",ok:function(n,b){return n.room>b.room&&!TUT.shut();},mark:function(){var e=TUT.door(TUT.shut());return e?{edge:e}:null;}},
    {t:"放第一張桌子",tool:"desk",d:"點房間裡的位置放下辦公桌。一張走得到的桌子，就是一個座位。",ok:function(n,b){return n.desk>b.desk;},mark:function(){var it=TUT.desk(TUT.bare());return it?{item:it}:null;}}],
  b:[{t:"買下旁邊的地",tool:"land",d:"點一塊標著「可以買」的空地，再按確定。地越大，每月的租金也越高。",ok:function(n,b){return n.land>b.land;},mark:function(){var q=TUT.plot();return q?{plot:q}:null;}}]
};
TUT.END={a:"完成了！按「完成」回到遊戲，時間會繼續走。之後要裝窗戶、擺家具，都在這條工具列。",b:"地是你的了！可以現在圍一間新房間，或按「完成」回到遊戲。"};
TUT.BYE={a:"第一間自己蓋的房間完成了！到「員工」找新同事來坐吧",b:"第一次擴建完成！新的地可以慢慢規劃"};
/* 目前在哪一步：0 還沒進建造模式、1 起是各步驟、最後是按完成 */
TUT.at=function(){
  var L=TUT.STEP[TUT.c],n=TUT.now(),i=0;while(i<L.length&&L[i].ok(n,TUT.base))i++;return {i:i,n:L.length+2,all:i>=L.length,step:L[i]};
};

/* ---------- 開始、結束 ---------- */
TUT.start=function(c){
  if(!G||!G.started||G.over||G.bd.old)return;TUT.tip(c);UI.tipId=null;TUT.c=c;TUT.box=null;TUT.bk="";TUT.base=TUT.now();TUT.mk="";
  if(curFloor()!==1)UI.setFloor(1);TUT.html="";TUT.show();
};
TUT.tip=function(c){var id=c==="a"?"build":"land",L=legacy();G.flags.tips=G.flags.tips||{};G.flags.tips[id]=1;UI.seen[id]=1;L.seen[id]=1;legacySave(L);};
TUT.stop=function(){TUT.c="";TUT.html="";var el=$("tipBox");el.classList.remove("tut");el.style.display="none";TUT.hi(null);};
ACT.tutGo=function(c){sfx("click");TUT.start(c);};
ACT.tutEnd=function(){sfx("click");TUT.stop();toast("想再看一次，到「辦公室」的「房間」按「一步一步教我」");};
TUT.show=function(){
  if(!TUT.c)return;if(!G.started||G.over||G.bd.old){TUT.stop();return;}if(anyOverlay())return;
  var a=TUT.at(),el=$("tipBox"),t,d,k;
  if(a.all&&!BM.on){var c=TUT.c;TUT.stop();toast(TUT.BYE[c]);sfx("good");return;}
  if(!BM.on){t="打開建造模式";d="按地圖左下角的「建造」。時間會先停下來，可以慢慢蓋。";k=1;}
  else if(a.all){t="學會了";d=TUT.END[TUT.c];k=a.n;}
  else{
    t=a.step.t;k=a.i+2;d=typeof a.step.d==="function"?a.step.d():a.step.d;if(a.step.tool&&a.step.tn&&BM.tool!==a.step.tool)d="先在下面的工具列選「"+(BD.ITEMS[a.step.tool]?"家具」的「行業」，再點「":"")+a.step.tn+"」。";else if(a.step.tool&&BM.tool!==a.step.tool)d="先在下面的工具列選「"+{wall:"拉牆",door:"裝門",desk:"家具",land:"買地"}[a.step.tool]+"」"+(a.step.tool==="desk"&&BD.ITEMS[BM.tool]?"裡的「辦公桌」":"")+"。";
  }
  var h='<small class="tut-n">教學 '+k+" / "+a.n+'</small><b>'+t+'</b><p>'+d+'</p><div class="btnrow">'+(BM.on&&!a.all&&a.step.go?a.step.go():"")+btn("結束教學","tutEnd","","ghost sm")+'</div>';
  if(TUT.html!==h){TUT.html=h;el.innerHTML=h;}el.classList.add("tut");el.style.display="block";
  TUT.hi(!BM.on?"#buildBtn":a.all?'#buildTop [data-act="buildOn"]':!a.step.tool||BM.tool===a.step.tool?null:a.step.tn&&BD.ITEMS[a.step.tool]?(BD.ITEMS[BM.tool]?BM.cat==="ind"?'#buildBar [data-v="'+a.step.tool+'"]':'#buildBar [data-act="bmCat"][data-v="ind"]':'#buildBar [data-act="bmFurn"]'):a.step.tool!=="desk"?'#buildBar [data-v="'+a.step.tool+'"]':BD.ITEMS[BM.tool]&&BM.cat==="work"?'#buildBar [data-v="desk"]':BD.ITEMS[BM.tool]?'#buildBar [data-act="bmCat"][data-v="work"]':'#buildBar [data-act="bmFurn"]');
};
/* 讓該按的按鈕閃爍 */
TUT.hi=function(s){
  var o=document.querySelector(".tut-hi"),e=s?document.querySelector(s):null;if(o===e)return;if(o)o.classList.remove("tut-hi");
  if(e){e.classList.add("tut-hi");var q=e.closest(".bb-tools,.bb-list,.bb-cats");if(q&&(e.offsetLeft<q.scrollLeft||e.offsetLeft+e.offsetWidth>q.scrollLeft+q.clientWidth))q.scrollLeft=e.offsetLeft-40;}
};

/* ---------- 地圖上的記號 ---------- */
TUT.draw=function(c,z){
  if(!TUT.c||!BM.on||curFloor()!==1||BM.drag&&BM.drag.on)return;var a=TUT.at();if(a.all||!a.step.tool||BM.tool!==a.step.tool)return;
  var key=SP.ver+"|"+a.i;if(TUT.mk!==key){TUT.mk=key;TUT.mv=a.step.mark();if(TUT.mv)setTimeout(TUT.look,0);}var m=TUT.mv;if(!m)return;
  var now=SETTINGS.calm?0:performance.now(),p=SETTINGS.calm?1:.55+.45*Math.sin(now/220),R="#d94f45";
  function dot(x,y,s){c.fillStyle="#fffaf0";c.fillRect(x-s-3,y-s-3,s*2+6,s*2+6);c.fillStyle=R;c.fillRect(x-s,y-s,s*2,s*2);}
  if(m.line){
    c.fillStyle=R;c.globalAlpha=.75;for(var i=1;i<m.rest.length;i++){var u=m.rest[i-1],v=m.rest[i],h=u[1]===v[1];for(var j=0;j<2;j++)c.fillRect(Math.min(u[0],v[0])*32+(h?j*16+3:-2),Math.min(u[1],v[1])*32+(h?-2:j*16+3),h?10:4,h?4:10);}
    c.globalAlpha=1;var L=m.line,n=L.length-1,s=4+3*p;dot(L[0][0]*32,L[0][1]*32,s);dot(L[n][0]*32,L[n][1]*32,s);
    if(!SETTINGS.calm&&n){var t=Math.min(1,(now%2200)/1500)*n,q=Math.min(n-1,Math.floor(t)),f=t-q,X=(L[q][0]+(L[q+1][0]-L[q][0])*f)*32,Y=(L[q][1]+(L[q+1][1]-L[q][1])*f)*32;c.fillStyle="#3b2417";c.fillRect(X-7,Y-7,14,14);c.fillStyle="#f0b840";c.fillRect(X-4,Y-4,8,8);}
  }
  if(m.rect){
    var q0=m.rect,x0=q0.x*32,y0=q0.y*32,w0=q0.w*32,h0=q0.h*32,o,s0=4+3*p;c.fillStyle=R;c.globalAlpha=.75;for(o=3;o<w0;o+=16){c.fillRect(x0+o,y0-2,10,4);c.fillRect(x0+o,y0+h0-2,10,4);}for(o=3;o<h0;o+=16){c.fillRect(x0-2,y0+o,4,10);c.fillRect(x0+w0-2,y0+o,4,10);}
    c.globalAlpha=1;dot(x0,y0,s0);dot(x0+w0,y0+h0,s0);if(!SETTINGS.calm){var t0=Math.min(1,(now%2200)/1500);c.fillStyle="#3b2417";c.fillRect(x0+w0*t0-7,y0+h0*t0-7,14,14);c.fillStyle="#f0b840";c.fillRect(x0+w0*t0-4,y0+h0*t0-4,8,8);}
  }
  c.globalAlpha=.35+.5*p;
  if(m.edge)PX.edgeBar(c,m.edge,R);
  if(m.item){c.strokeStyle=R;c.lineWidth=4;var z2=BD.size(m.item);c.strokeRect(m.item.x*32+2,m.item.y*32+2,z2[0]*32-4,z2[1]*32-4);}
  if(m.plot){c.strokeStyle=R;c.lineWidth=6;c.strokeRect(m.plot.x*32+5,m.plot.y*32+5,m.plot.w*32-10,m.plot.h*32-10);}
  c.globalAlpha=1;
};

/* 記號被教學框蓋住，或在畫面外：把鏡頭移到看得到的地方 */
TUT.look=function(){
  var m=TUT.mv,el=$("tipBox"),cv=$("game");if(!TUT.c||!BM.on||!m||!el||!cv)return;
  var P=m.rest?m.rest:m.rect?[[m.rect.x,m.rect.y],[m.rect.x+m.rect.w,m.rect.y+m.rect.h]]:m.edge?[[m.edge.x,m.edge.y],[m.edge.x+1,m.edge.y+1]]:m.item?[[m.item.x,m.item.y],[m.item.x+2,m.item.y+2]]:[[m.plot.x,m.plot.y],[m.plot.x+m.plot.w,m.plot.y+m.plot.h]];
  var X=P.map(function(p){return p[0]*32;}),Y=P.map(function(p){return p[1]*32;}),r=cv.getBoundingClientRect(),b=el.getBoundingClientRect(),z=CAM.z;
  function sx(v){return r.left+(v-CAM.x)*z+r.width/2;}function sy(v){return r.top+(v-CAM.y)*z+r.height/2;}
  var x0=sx(Math.min.apply(null,X)),x1=sx(Math.max.apply(null,X)),y0=sy(Math.min.apply(null,Y)),y1=sy(Math.max.apply(null,Y));
  var L=r.left+16,R=r.right-16,T=r.top+16,B=r.bottom-16;
  if(b.width>r.width*.6){T+=46;B=b.top-14;}else if(x1>b.left-10&&y0<b.bottom+10)R=b.left-14;
  var dx=x0<L?x0-L:x1>R?Math.min(x1-R,x0-L):0,dy=y0<T?y0-T:y1>B?Math.min(y1-B,y0-T):0;
  if(dx||dy){CAM.x+=dx/z;CAM.y+=dy/z;clampCam();}
};

/* ---------- 接到原本的提示和建造模式 ---------- */
(function(){
  var tip0=UI.tip,bar0=BM.bar,draw0=BM.draw,load0=UI.afterLoad;
  UI.tip=function(){if(TUT.c)return TUT.show();tip0();};
  BM.bar=function(){bar0();if(TUT.c)TUT.show();};
  BM.draw=function(c,z){draw0(c,z);TUT.draw(c,z);};
  UI.afterLoad=function(){if(TUT.c)TUT.stop();load0();};
  var panel0=buildPanel;buildPanel=function(){var h=panel0(),m='<h2>怎麼蓋</h2>';return G.bd.old?h:h.replace(/<\/div>$/,'<div class="btnrow">'+btn("一步一步教我","tutGo","a","ghost sm")+(yardOpen().length?btn("教我擴建","tutGo","b","ghost sm"):"")+'</div></div>');};
})();
