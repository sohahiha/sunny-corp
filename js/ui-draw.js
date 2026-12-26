"use strict";
/* ================= 圖紙模式、標案、海外工程、旅館房間與分館：畫面 =================
   UI.dw 是正在畫的圖：m 是 job（客戶委託）或 inn（自己的客房），b 需求單，P 圖，tool 現在的工具，v 選到的東西，undo 上一步。 */
var DWC=["#efe3cc","#f7d9a8","#bfe0d0","#c9d7f2","#f3c9cf","#ddd0ef","#d8e6a8"];
function dwColor(i){return DWC[i%DWC.length];}
/* 只在圖紙上出現的家具 */
var DWART={
  dbed:function(p){p(3,4,58,56,"#6b4226");p(5,6,54,52,"#fff8ec");p(9,9,20,13,"#ffffff");p(35,9,20,13,"#ffffff");p(9,20,20,2,"#d9cbb4");p(35,20,20,2,"#d9cbb4");p(5,27,54,31,"#7fa8d8");p(5,27,54,4,"#a8c8ec");p(30,31,2,27,"#6a92c2");},
  sbed:function(p){p(4,4,24,56,"#6b4226");p(6,6,20,52,"#fff8ec");p(8,9,16,11,"#ffffff");p(8,18,16,2,"#d9cbb4");p(6,25,20,33,"#e79a7e");p(6,25,20,4,"#f3bba6");},
  bath:function(p){p(3,6,58,22,"#8a9aa8");p(5,4,54,22,"#ffffff");p(9,8,46,14,"#a9d8ee");p(12,10,12,2,"#e4f5fc");p(48,2,4,7,"#b8c2cc");p(46,2,8,2,"#dfe6ec");},
  wc:function(p){p(8,3,16,9,"#dfe6ec");p(8,3,16,2,"#ffffff");p(9,12,14,15,"#ffffff");p(11,14,10,10,"#bcd9e6");p(9,26,14,2,"#aab6c0");},
  sink:function(p){p(4,6,24,22,"#b98a58");p(4,6,24,3,"#d9ae7a");p(8,10,16,11,"#ffffff");p(10,12,12,7,"#a9d8ee");p(15,6,3,7,"#9aa6b0");},
  tvset:function(p){p(3,16,58,13,"#8a5a34");p(3,16,58,3,"#b07a4a");p(14,2,36,17,"#2c2a33");p(16,4,32,12,"#7fc0e0");p(18,5,10,3,"#c5e8f6");},
  wdesk:function(p){p(3,9,58,8,"#c99a62");p(3,9,58,2,"#e6bf8a");p(5,17,4,11,"#8a5a34");p(55,17,4,11,"#8a5a34");p(12,3,14,7,"#fff8ec");p(38,1,6,9,"#f0b840");p(24,20,16,9,"#6fae6a");},
  closet:function(p){p(3,1,26,28,"#8a5a34");p(5,3,11,24,"#c08a55");p(17,3,10,24,"#c08a55");p(14,13,1,4,"#f6e0b4");p(18,13,1,4,"#f6e0b4");}
};
function dwItem(c,t,x,y,id){if(DWART[t]){c.save();c.translate(x*32,y*32);DWART[t](PX.painter(c));c.restore();}else PX.drawFurn(c,{t:t,x:x,y:y,r:0,id:id||0});}
/* 把一張圖畫到畫布上；g 是滑鼠現在指到的地方 */
function dwPaint(cv,b,P,g){
  var M=14,K=2,W=b.w*32+M*2,H=b.h*32+M*2+8;cv.width=W*K;cv.height=H*K;cv.style.aspectRatio=W+"/"+H;cv.style.maxWidth=W*1.5+"px";var c=cv.getContext("2d");c.imageSmoothingEnabled=false;c.scale(K,K);c.fillStyle="#a9c48a";c.fillRect(0,0,W,H);c.translate(M,M);var x,y,i,rs=drRooms(b);
  for(y=0;y<b.h;y++)for(x=0;x<b.w;x++){i=P.z[y*b.w+x];c.fillStyle=dwColor(i);c.fillRect(x*32,y*32,32,32);if((x+y)%2){c.fillStyle="rgba(255,255,255,.22)";c.fillRect(x*32,y*32,32,32);}c.strokeStyle="rgba(90,60,30,.13)";c.lineWidth=1;c.strokeRect(x*32+.5,y*32+.5,31,31);}
  if(!b.r){c.fillStyle="#8d8a97";c.fillRect(b.w*32+2,0,M-2,b.h*32);c.fillStyle="#fff";c.font="bold 10px sans-serif";c.save();c.translate(b.w*32+M-3,b.h*16+20);c.rotate(-Math.PI/2);c.fillText("電梯",0,0);c.restore();}
  function line(q,col,w){c.fillStyle=col;if(q[2])c.fillRect(q[0]*32-w/2,q[1]*32-w/2,w,32+w);else c.fillRect(q[0]*32-w/2,q[1]*32-w/2,32+w,w);}
  for(y=0;y<=b.h;y++)for(x=0;x<=b.w;x++)[0,1].forEach(function(o){if(o?y>=b.h:x>=b.w)return;var s=drSide(b,P,x,y,o);if(s[0]===s[1])return;line([x,y,o],"#5a3a22",6);line([x,y,o],"#b98a58",2);});
  P.e.forEach(function(e){var a=e[2]?[e[0]*32-4,e[1]*32+5,8,22]:[e[0]*32+5,e[1]*32-4,22,8];if(e[3]===2){c.fillStyle="#f6e6c6";c.fillRect(a[0],a[1],a[2],a[3]);c.fillStyle="#e0803c";if(e[2])c.fillRect(a[0]+2,a[1],4,a[3]);else c.fillRect(a[0],a[1]+2,a[2],4);}else{c.fillStyle="#3f6f93";c.fillRect(a[0],a[1],a[2],a[3]);c.fillStyle="#bfe6f8";c.fillRect(a[0]+1,a[1]+1,a[2]-2,a[3]-2);}});
  c.fillStyle="#e0803c";c.fillRect(b.dx*32+4,b.h*32-4,24,8);c.fillStyle="#fff3dc";c.fillRect(b.dx*32+7,b.h*32+4,18,6);
  P.f.map(function(f,j){return [f,j];}).sort(function(a,d){return a[0][2]+drIt(a[0][0]).h-d[0][2]-drIt(d[0][0]).h;}).forEach(function(q){dwItem(c,q[0][0],q[0][1],q[0][2],q[1]);});
  c.font="bold 11px sans-serif";c.textBaseline="top";rs.forEach(function(r,k){var a=999,d=999;P.z.forEach(function(v,j){if(v===k+1){var yy=Math.floor(j/b.w),xx=j%b.w;if(yy<d||yy===d&&xx<a){d=yy;a=xx;}}});if(a>99)return;c.fillStyle="rgba(255,253,246,.88)";var w=c.measureText(r[0]).width+6;c.fillRect(a*32+4,d*32+4,w,14);c.fillStyle="#3b2417";c.fillText(r[0],a*32+7,d*32+6);});
  if(g&&g.box){c.strokeStyle="#d9534f";c.lineWidth=2;c.strokeRect(g.box[0]*32+1,g.box[1]*32+1,(g.box[2]-g.box[0]+1)*32-2,(g.box[3]-g.box[1]+1)*32-2);}
  if(g&&g.it){var T=drIt(g.it);c.globalAlpha=.65;dwItem(c,g.it,g.x,g.y);c.globalAlpha=1;c.strokeStyle=g.bad?"#d9534f":"#4d8c48";c.lineWidth=2;c.strokeRect(g.x*32+1,g.y*32+1,T.w*32-2,T.h*32-2);}
  if(g&&g.edge)line(g.edge,"rgba(224,128,60,.7)",8);
}
function dwAt(cv,b,e){var r=cv.getBoundingClientRect(),k=(b.w*32+28)/r.width;return [((e.clientX-r.left)*k-14)/32,((e.clientY-r.top)*k-14)/32];}
/* 離手指最近的那條牆 */
function dwEdgeAt(b,P,p){var x=Math.floor(p[0]),y=Math.floor(p[1]),fx=p[0]-x,fy=p[1]-y,l=[[fy,x,y,0],[1-fy,x,y+1,0],[fx,x,y,1],[1-fx,x+1,y,1]].filter(function(q){if(q[1]<0||q[2]<0||q[1]>b.w||q[2]>b.h||(q[3]?q[2]>=b.h:q[1]>=b.w))return false;var s=drSide(b,P,q[1],q[2],q[3]);return s[0]!==s[1];}).sort(function(a,c){return a[0]-c[0];});return l.length&&l[0][0]<.55?[l[0][1],l[0][2],l[0][3]]:null;}
function dwSpot(b,t,p){var T=drIt(t);return [clamp(Math.round(p[0]-T.w/2),0,b.w-T.w),clamp(Math.round(p[1]-T.h/2),0,b.h-T.h)];}
function dwPush(){var D=UI.dw;D.undo.push(JSON.stringify(D.P));if(D.undo.length>40)D.undo.shift();}
function dwEdgeTap(D,q){
  var b=D.b,s=drSide(b,D.P,q[0],q[1],q[2]),out=s[0]<0||s[1]<0,i;if(out&&q[2]===0&&q[1]===b.h&&q[0]===b.dx)return "大門不能改";dwPush();for(i=0;i<D.P.e.length;i++)if(D.P.e[i][0]===q[0]&&D.P.e[i][1]===q[1]&&D.P.e[i][2]===q[2]){D.P.e.splice(i,1);return "";}
  if(!b.r&&out&&q[2]===1&&q[0]===b.w){D.undo.pop();return "這面牆後面是電梯，不能開窗";}D.P.e.push([q[0],q[1],q[2],out?3:2]);return "";
}
function dwBind(){
  var cv=$("dwCv"),D=UI.dw;if(!cv||!D)return;var b=D.b,st=null;dwPaint(cv,b,D.P);if(D.view)return;
  function over(p){
    if(D.tool==="furn"){var s=dwSpot(b,D.v,p);dwPaint(cv,b,D.P,{it:D.v,x:s[0],y:s[1],bad:!!drFits(b,D.P,D.v,s[0],s[1])});}
    else if(D.tool==="edge"){var q=dwEdgeAt(b,D.P,p);dwPaint(cv,b,D.P,q?{edge:q}:null);}
    else if(st){dwPaint(cv,b,D.P,{box:box(st,p)});}
  }
  function box(a,p){var x=clamp(Math.floor(p[0]),0,b.w-1),y=clamp(Math.floor(p[1]),0,b.h-1);return [Math.min(a[0],x),Math.min(a[1],y),Math.max(a[0],x),Math.max(a[1],y)];}
  cv.onpointerdown=function(e){e.preventDefault();var p=dwAt(cv,b,e);try{cv.setPointerCapture(e.pointerId);}catch(x){}if(D.tool==="zone"){st=[clamp(Math.floor(p[0]),0,b.w-1),clamp(Math.floor(p[1]),0,b.h-1)];}over(p);};
  cv.onpointermove=function(e){if(e.pointerType==="touch"&&!e.buttons)return;over(dwAt(cv,b,e));};
  cv.onpointerleave=function(){if(!st)dwPaint(cv,b,D.P);};cv.onpointercancel=function(){st=null;dwPaint(cv,b,D.P);};
  cv.onpointerup=function(e){
    var p=dwAt(cv,b,e),er="",i;if(D.tool==="zone"&&st){var q=box(st,p);st=null;dwPush();for(var y=q[1];y<=q[3];y++)for(var x=q[0];x<=q[2];x++)D.P.z[y*b.w+x]=+D.v;drClean(b,D.P);}
    else if(D.tool==="edge"){var g=dwEdgeAt(b,D.P,p);er=g?dwEdgeTap(D,g):"點在牆上";}
    else if(D.tool==="furn"){var s=dwSpot(b,D.v,p);er=drFits(b,D.P,D.v,s[0],s[1]);if(!er){dwPush();D.P.f.push([D.v,s[0],s[1]]);}}
    else if(D.tool==="del"){i=-1;D.P.f.forEach(function(f,j){var T=drIt(f[0]);if(p[0]>=f[1]&&p[0]<f[1]+T.w&&p[1]>=f[2]&&p[1]<f[2]+T.h)i=j;});if(i>=0){dwPush();D.P.f.splice(i,1);}else er="點一下要拿掉的家具";}
    if(er)toast(er);sfx(er?"error":"click");UI.dlgR();
  };
}
function dwLeft(D){var c={};D.P.f.forEach(function(f){c[f[0]]=(c[f[0]]||0)+1;});return c;}
function dwTools(D){
  var b=D.b,rs=drRooms(b),need={},c=dwLeft(D),h;if(b.r)b.r.forEach(function(r){Object.keys(r[2]).forEach(function(k){need[k]=(need[k]||0)+r[2][k];});});var ks=b.r?Object.keys(need).concat(DRDECO.filter(function(k){return !need[k];})):DRROOM_F;
  h='<div class="chip-row dw-t">'+rs.map(function(r,i){return '<button type="button" class="'+(D.tool==="zone"&&+D.v===i+1?"on":"")+'" data-act="dwT" data-v="zone:'+(i+1)+'"><i style="background:'+dwColor(i+1)+'"></i>'+r[0]+'</button>';}).join("")+'<button type="button" class="'+(D.tool==="zone"&&+D.v===0?"on":"")+'" data-act="dwT" data-v="zone:0"><i style="background:'+dwColor(0)+'"></i>走道</button><button type="button" class="'+(D.tool==="edge"?"on":"")+'" data-act="dwT" data-v="edge:0">門和窗</button><button type="button" class="'+(D.tool==="del"?"on":"")+'" data-act="dwT" data-v="del:0">拿掉家具</button></div>';
  h+='<div class="chip-row dw-f">'+ks.map(function(k){var n=need[k];return '<button type="button" class="'+(D.tool==="furn"&&D.v===k?"on":"")+'" data-act="dwT" data-v="furn:'+k+'">'+drIt(k).name+'<small>'+(n?(c[k]||0)+"／"+n+"・":"")+fmtMoney(drIt(k).cost)+'</small></button>';}).join("")+'</div>';
  return h+sub({zone:"在圖上拖一個方塊，就會變成這個房間。房間和房間中間會自動出現牆。",edge:"點房間中間的牆是開門，點最外面的牆是開窗。再點一次就會拿掉。",furn:"點一下就放上去。紅色的框代表放不下。",del:"點一下要拿掉的家具。"}[D.tool]);
}
function dwScoreBox(D){
  var b=D.b,bud=drBud(b),S=drScore(b,D.P,bud);
  return '<div class="dw-score"><b>'+S.tot+'<small> 分</small></b><div>'+[["需求",S.need,50],["空間好用",S.use,20],["走得順",S.walk,10],["採光安靜",S.li,10],["預算",S.bud,10]].map(function(q){return '<span><small>'+q[0]+" "+Math.round(q[1])+"/"+q[2]+'</small>'+bar(q[1],q[2],"var(--bar-info)")+'</span>';}).join("")+'</div></div>'+
    '<div class="dw-need">'+b.r.map(function(r,i){var p=S.per[i],t=r[3].split(" ").filter(Boolean).map(function(k){return DRT[k];});return '<div class="'+(p.miss.length?"":"ok")+'"><b><i style="background:'+dwColor(i+1)+'"></i>'+r[0]+(p.miss.length?"":"　✓")+'</b><small>'+r[1]+" 格以上"+Object.keys(r[2]).map(function(k){return "・"+drIt(k).name+" ×"+r[2][k];}).join("")+(t.length?"・"+t.join("、"):"")+'</small>'+(p.miss.length?'<small class="bad-t">'+p.miss.join("、")+'</small>':"")+'</div>';}).join("")+'</div>'+
    sub("花費 "+fmtMoney(S.cost)+"／預算 "+fmtMoney(bud)+(S.no.length?"・"+S.no.join("、"):""));
}
function dwRoomBox(D){
  var b=D.b,R=dzCalc(b,D.P),T=INNTY[R.ty];return '<div class="dw-score"><b>'+R.s+'<small> 分</small></b><div class="dw-ty"><strong>'+T.n+'</strong><small>'+T.d+'</small></div></div>'+(R.no?'<p class="advice warn">'+R.no+'</p>':"")+(R.say.length&&!R.no?bzHead("客人大概會這樣說")+R.say.map(function(k){return '<p class="advice">「'+INNSAY[k]+'」</p>';}).join(""):"")+sub("改裝要 "+fmtMoney(dzCost(b))+"，兩週內有三分之一的房間不能住。右邊那面牆後面是電梯，床不要靠過去。");
}
function dwOpen(D,title,kick){
  UI.dw=D;UI.dlg(kick,title,function(){
    if(D.view)return '<canvas id="dwCv" class="dw-cv"></canvas>'+(D.note||"");
    return '<div class="dw"><div><canvas id="dwCv" class="dw-cv" aria-label="圖紙"></canvas></div><div>'+(D.b.say?'<p class="advice">「'+D.b.say+'」</p>':"")+dwTools(D)+(D.m==="job"?dwScoreBox(D):dwRoomBox(D))+'</div></div>';
  },D.view?null:function(){return '<div class="btnrow">'+btn("上一步","dwUndo","","ghost",!D.undo.length)+(D.m==="job"?btn("先幫我隔間","dwRough","","ghost"):"")+btn("全部清掉","dwClear","","ghost")+(D.m==="job"?btn("交給客戶","dwSend","","",drScore(D.b,D.P,drBud(D.b)).need<10):btn("照這張圖改裝 "+fmtMoney(dzCost(D.b)),"dwInn","","",!!dzCalc(D.b,D.P).no||G.money<dzCost(D.b)))+'</div>';},!D.view);
  var f=UI.dlgR;UI.dlgR=function(){f();dwBind();};dwBind();
}
ACT.dwT=function(v){var i=v.indexOf(":");UI.dw.tool=v.slice(0,i);UI.dw.v=v.slice(i+1);sfx("click");UI.dlgR();};
function dwSet(P){var D=UI.dw;D.P.z=P.z;D.P.e=P.e;D.P.f=P.f;}
ACT.dwUndo=function(){var D=UI.dw;if(!D.undo.length)return;dwSet(JSON.parse(D.undo.pop()));sfx("click");UI.dlgR();};
ACT.dwClear=function(){dwPush();dwSet(drNew(UI.dw.b));sfx("click");UI.dlgR();};
ACT.dwRough=function(){dwPush();dwSet(drCopy(drSplit(UI.dw.b)));sfx("click");UI.dlgR();toast("牆和門先畫好了，家具和窗戶換你");};
ACT.dwSend=function(){var e=drSend();memoClear();if(e){toast(e);sfx("error");return;}UI.dw=null;ACT.dlgX();sfx("good");UI.render();};
ACT.dwInn=function(){var D=UI.dw,e=dzBuild(D.b.id,D.P);memoClear();if(e){toast(e);sfx("error");return;}UI.dw=null;ACT.dlgX();toast("開始改裝了");sfx("good");UI.render();};
ACT.dwGo=function(){var o=G.draw.on;if(!o)return;var b=DRBK[o.b];dwOpen({m:"job",b:b,P:o.p,tool:"zone",v:1,undo:[]},b.n,"圖紙・"+b.who);};
ACT.dwTake=function(id){var e=drTake(id);if(e){toast(e);sfx("error");return;}UI.render();ACT.dwGo();};
act("dwGive",drGive,"設計師畫好了","good");act("dwNo",drNo);
ACT.dwView=function(i){var o=G.draw.done[+i];if(!o||!o.p)return;var b=DRBK[o.b];dwOpen({view:1,b:b,P:o.p,note:sub("第 "+o.y+" 年 "+o.m+" 月・"+o.s+" 分")+'<p class="advice">「'+b.say+'」</p>'},b.n,"作品集");};
ACT.dwRoom=function(id){var b=DRROOM.filter(function(r){return r.id===id;})[0],L=bizL("inn"),P=L.dz&&L.dz.k===id?drCopy(L.dz.p):drNew(b);if(!P.f.length&&!P.z.some(Boolean))P.z=P.z.map(function(){return 1;});dwOpen({m:"inn",b:b,P:P,tool:"furn",v:"dbed",undo:[]},"畫一間客房","旅宿・"+b.n);};

/* ---------- 建造的卡片 ---------- */
function drawCard(L){
  var D=G.draw,h;if(L.lv<2)return card("建造的圖紙委託",sub("事業 2 級以後，客戶會拿著空地來找你畫圖。"));h=D.on?(function(){var b=DRBK[D.on.b];return '<div class="proj"><div class="proj-head"><b>'+b.n+'</b><span class="price">剩 '+(D.on.exp-G.day)+' 天</span></div>'+sub(b.who+"：「"+b.say+"」")+'<div class="btnrow">'+btn("繼續畫","dwGo","","sm")+btn("改交給設計師","dwGive",b.id,"ghost sm",!staffOf("des").length)+'</div></div>';})():"";
  h+=D.off.map(function(o){var b=DRBK[o.b];return '<div class="proj"><div class="proj-head"><b>'+b.n+'</b><span class="price">設計費 '+fmtMoney(o.fee)+'</span></div>'+sub(b.who+"：「"+b.say+"」")+sub(b.w*b.h+" 格空地・"+b.r.length+" 個房間・還有 "+(o.exp-G.day)+" 天")+'<div class="btnrow">'+btn("自己畫","dwTake",b.id,"sm",!!D.on)+btn("交給設計師","dwGive",b.id,"ghost sm",!staffOf("des").length)+btn("婉拒","dwNo",b.id,"ghost sm")+'</div></div>';}).join("");
  if(!h)h=sub("現在沒有委託。大約每個月會有一位客戶來。");h+=sub("自己畫，分數看你的設計。交給設計師，分數大約是他的能力減 5。80 分以上客戶會介紹朋友，95 分以上會得獎。");
  if(D.done.length)h+=bzHead("作品集")+'<div class="chip-row">'+D.done.slice(0,12).map(function(o,i){return '<button type="button" data-act="dwView" data-v="'+i+'"'+(o.p?"":" disabled")+'>'+DRBK[o.b].n+'<small>'+o.s+" 分"+(o.by?"":"・設計師")+'</small></button>';}).join("")+'</div>';
  return card("建造的圖紙委託",h);
}
function tenderCard(L){
  if(L.lv<3)return "";var T=L.td,i=bf("tdb",3);if(!T)return card("建造的標案",sub("現在沒有公共工程在招標。大約兩個月會有一件。"));
  return card("建造的標案",'<div class="proj"><div class="proj-head"><b>'+T.n+'</b><span class="price">底價 '+fmtMoney(T.o.pay)+'</span></div>'+sub(T.o.client+"・"+CSIZE[T.o.size].name+"・"+(T.exp-G.day)+" 天後截止・最低價得標，低於底價的 80% 不算")+
    T.r.map(function(r,j){var X=TDR[r.i],hs=L.tdh.filter(function(h){return h.i===r.i;}).slice(0,4);return item(X.n,X.d+"<br>"+(hs.length?"以前出過 "+hs.map(function(h){return Math.round(h.v*100)+"%";}).join("、"):"沒有遇過他們"),T.spy===j?"這次大約 "+Math.round(r.v*100/3)*3+"%":T.spy<0?btn("打聽 "+fmtMoney(kitU()*.6),"tdSpy",j,"ghost sm",G.money<kitU()*.6):"");}).join("")+
    bzHead("你要出底價的幾成？")+bzPick("bfs","tdb:",TDP.map(function(v,k){return [k,Math.round(v*100)+"%",fmtMoney(T.o.pay*v)];}),i)+'<div class="btnrow">'+btn("投標","tdGo","","")+'</div></div>'+sub("同業的習慣不會變，多投幾次就看得出來。"));
}
act("tdSpy",tdSpy,"有一點消息了");ACT.tdGo=function(){var e=tdBid(+bf("tdb",3));memoClear();if(e){toast(e);return;}sfx("deal");UI.render();};
function abroadCard(L){
  if(L.lv<5)return "";var A=L.ab,J;if(A){J=ABJ[A.i];return card("建造的海外工程",'<div class="proj"><div class="proj-head"><b>'+J.c+"・"+J.n+'</b><span class="price">共 '+fmtMoney(A.v)+'</span></div>'+bar(A.w,J.wk+A.x,"var(--bar-info)")+sub("第 "+Math.ceil(A.w)+"／"+(J.wk+A.x)+" 週・品質 "+Math.round(A.q)+"・匯率 "+Math.round((A.lk||A.fx)*100)+"%"+(A.lk?"（鎖住了）":""))+(A.lk?"":'<div class="btnrow">'+btn("鎖住現在的匯率 "+fmtMoney(A.v*.02),"abLock","","ghost sm")+'</div>')+'</div>'+sub("會用掉很多工務人員的時間。人手不夠就會變慢。"));}
  return card("建造的海外工程",ABJ.map(function(J,i){return item(J.c+"・"+J.n,J.d+"大約 "+J.wk+" 週・風險"+(J.risk>=.24?"高":J.risk>=.18?"中":"低"),btn(fmtMoney(abVal(L,i)),"abGo",i,"sm"));}).join("")+sub("出發前要準備報酬的 12%，每週收一部分，完工再收尾款。匯率會變。"));
}
act("abGo",function(v){return abGo(+v);},"出發！","fanfare");act("abLock",abLock,"匯率鎖住了","good");
var _dwBuild=UIB.build;UIB.build=function(L){return drawCard(L)+tenderCard(L)+_dwBuild(L)+abroadCard(L);};
var _dwSite=siteMore;siteMore=function(p,L){return (p.stl?sub("攤主的支持度 "+(p.stv>0?"+":"")+p.stv+"，已經問了 "+p.stn+"／"+p.stl.length+" 件意見"):"")+(p.dr?sub("照 "+p.dr+" 分的圖紙蓋，品質會更好"):"")+_dwSite(p,L);};

/* ---------- 旅宿的卡片 ---------- */
function innRoomCard(L){
  var D=L.dz;return card("旅宿的客房設計",(D?'<div class="proj"><div class="proj-head"><b>'+INNTY[D.ty].n+'</b><span class="price">'+D.s+' 分</span></div>'+sub(INNTY[D.ty].d)+D.say.slice(0,3).map(function(k){return '<p class="advice">「'+INNSAY[k]+'」</p>';}).join("")+'</div>':sub("現在是最普通的房間。自己畫一間，客人的評語會提到你真的畫了什麼。"))+bzHead(D?"重新畫一間":"要畫多大的房間？")+'<div class="btnrow">'+DRROOM.map(function(r){return btn(r.n+" "+r.w*r.h+" 格","dwRoom",r.id,"ghost sm");}).join("")+'</div>'+sub("房間越大，房價可以越高，改裝也越貴。"));
}
function branchCard(L){
  if(L.lv<4)return card("旅宿的分館",sub("事業 4 級以後，可以到別的城市開店。"));var l=bf("brs","taipei"),K=Object.keys(INNCT);
  return card("旅宿的分館（"+L.br.length+"/"+INNBR[L.lv]+"）",L.br.map(function(q){return '<div class="proj"><div class="proj-head"><b>'+CITIES[q.c].name+'分館</b><span class="price">'+(q.x>0?"停業 "+q.x+" 週":"上週 "+money(q.n))+'</span></div>'+sub(q.r+" 間・住房率 "+pct(q.o)+"・評價 "+Math.round(q.rv)+"・旺季 "+INNCT[q.c][0].join("、")+" 月・淡季 "+INNCT[q.c][1].join("、")+" 月")+'<div class="btnrow">'+btn("加 5 間 "+fmtMoney(brCost(q.c)*.5),"brAdd",q.c,"ghost sm",q.r>=INNBR_N*4)+btn("收掉","brClose",q.c,"ghost sm")+'</div></div>';}).join("")+
    (L.br.length<INNBR[L.lv]?bzHead("去哪一座城市？")+'<div class="frow">'+sel("bfs",K.map(function(c){return ["brs:"+c,CITIES[c].name];}),"brs:"+l,"城市")+btn("開分館 "+fmtMoney(brCost(l)),"brOpen",l,"sm",!!brBlock(l))+'</div>'+sub(CITIES[l].name+"："+CITIES[l].fest+"很多人來。旺季 "+INNCT[l][0].join("、")+" 月，淡季 "+INNCT[l][1].join("、")+" 月，要小心"+CITIES[l].dis+"。"+(brBlock(l)?'<br><span class="bad-t">'+brBlock(l)+'</span>':"")):"")+sub("挑旺季不一樣的城市，一年四季都會有收入。"));
}
act("brOpen",brOpen,"分館開幕！","fanfare");act("brAdd",brAdd,"房間加好了","good");
ACT.brClose=function(c){confirmBox("收掉"+CITIES[c].name+"分館？","會拿回開店費的四分之一。",function(){brClose(c);memoClear();toast("鑰匙還給房東了");UI.render();});};
var _dwInn=UIB.inn;UIB.inn=function(L){return _dwInn(L)+innRoomCard(L)+branchCard(L);};
PX.HEAD.unshift([/^旅宿的分館/,"globe"]);
TIPS.push(["draw","第一張圖紙","先把房間拖出來，再開門開窗，最後放家具。右邊會告訴你還少什麼。",function(){return !!G.draw&&(!!G.draw.on||G.draw.off.length>0);}],["tender","公共工程招標","出太高會被別人搶走，出太低會賺不到錢。先看同業以前出過多少。",function(){var L=bizL("build");return !!L&&!!L.td;}]);
