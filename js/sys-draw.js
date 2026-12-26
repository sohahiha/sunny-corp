"use strict";
/* ================= 圖紙模式、標案戰、海外工程、夜市攤位、災後重建、旅館房間與分館 =================
   圖紙 P：{z:[每格是哪個房間，0 是走道], e:[[x,y,o,k]…] 門窗（o 0 是上邊、1 是左邊；k 2 門、3 窗）, f:[[家具,x,y]…]}
   G.draw：off 等你決定的委託 {b,fee,exp}、on 正在畫的 {b,fee,exp,p}、done 作品集 {b,s,p,y,m,by}、get 下一次委託是哪天 */
function drIt(t){return DRI[t]||BD.ITEMS[t];}
function drBrief(id){return DRBK[id]||DRROOM.filter(function(r){return r.id===id;})[0]||null;}
function drRooms(b){return b.r||[["臥室",6,{},""],["浴室",2,{},""]];}
function drTag(r,t){return r[3].split(" ").indexOf(t)>=0;}
function drNew(b){var z=[];for(var i=0;i<b.w*b.h;i++)z.push(0);return {z:z,e:[],f:[]};}
function drCopy(P){return JSON.parse(JSON.stringify(P));}
function drZ(b,P,x,y){return x<0||y<0||x>=b.w||y>=b.h?-1:P.z[y*b.w+x];}
/* 這條格線兩邊是什麼：o 0 是格子 (x,y) 的上邊，1 是左邊 */
function drSide(b,P,x,y,o){return o?[drZ(b,P,x-1,y),drZ(b,P,x,y)]:[drZ(b,P,x,y-1),drZ(b,P,x,y)];}
function drEdge(P,x,y,o){for(var i=0;i<P.e.length;i++){var q=P.e[i];if(q[0]===x&&q[1]===y&&q[2]===o)return q[3];}return 0;}
/* 這件家具擋住哪些格子 */
function drCells(t,x,y,all){var T=drIt(t),l=[];for(var j=0;j<T.h;j++)for(var i=0;i<T.w;i++){var a=0;T.solid.forEach(function(q){a+=Math.max(0,Math.min(i+1,q[0]+q[2])-Math.max(i,q[0]))*Math.max(0,Math.min(j+1,q[1]+q[3])-Math.max(j,q[1]));});if(all||a>.35)l.push([x+i,y+j]);}return l;}
function drFits(b,P,t,x,y,skip){
  var T=drIt(t),z=-1,ok=true;if(!T||x<0||y<0||x+T.w>b.w||y+T.h>b.h)return "放不下";
  drCells(t,x,y,true).forEach(function(c){var v=drZ(b,P,c[0],c[1]);if(z<0)z=v;if(v!==z)ok=false;});if(!ok)return "不能壓在牆上";
  return P.f.some(function(q,i){return i!==skip&&q[1]<x+T.w&&q[1]+drIt(q[0]).w>x&&q[2]<y+T.h&&q[2]+drIt(q[0]).h>y;})?"這裡已經有東西了":"";
}
/* 改了隔間以後，把壓到牆的家具和沒有牆的門窗拿掉 */
function drClean(b,P){
  P.e=P.e.filter(function(q){var s=drSide(b,P,q[0],q[1],q[2]);return s[0]!==s[1]&&(q[3]===2?s[0]>=0&&s[1]>=0:s[0]<0||s[1]<0);});
  var f=P.f;P.f=[];f.forEach(function(q){if(!drFits(b,P,q[0],q[1],q[2]))P.f.push(q);});return P;
}
/* 從大門走得到哪些格子 */
function drWalk(b,P){
  var N=b.w*b.h,bl=new Uint8Array(N),go=new Uint8Array(N),D={},s=(b.h-1)*b.w+b.dx,q=[s];P.f.forEach(function(f){drCells(f[0],f[1],f[2]).forEach(function(c){bl[c[1]*b.w+c[0]]=1;});});P.e.forEach(function(e){if(e[3]===2)D[e.join()]=1;});
  if(!bl[s])go[s]=1;else q=[];
  while(q.length){var i=q.pop(),x=i%b.w,y=(i-x)/b.w;[[x,y-1,x,y,0],[x,y+1,x,y+1,0],[x-1,y,x,y,1],[x+1,y,x+1,y,1]].forEach(function(n){var v=drZ(b,P,n[0],n[1]),j=n[1]*b.w+n[0];if(v<0||go[j]||bl[j])return;if(v!==P.z[i]&&!D[[n[2],n[3],n[4],2].join()])return;go[j]=1;q.push(j);});}
  return {go:go,bl:bl};
}
function drCost(b,P){
  var c=0,x,y;for(y=0;y<b.h;y++)for(x=0;x<b.w;x++){if(x&&P.z[y*b.w+x]!==P.z[y*b.w+x-1])c+=DRC.wall;if(y&&P.z[y*b.w+x]!==P.z[(y-1)*b.w+x])c+=DRC.wall;}
  P.e.forEach(function(e){c+=e[3]===2?DRC.door:DRC.win;});P.f.forEach(function(f){c+=drIt(f[0]).cost;});return c;
}
/* 每個房間的資料 */
function drInfo(b,P){
  var R=drRooms(b).map(function(){return {n:0,x0:99,x1:-1,y0:99,y1:-1,c:{},win:0,bl:0,go:0,fr:0,near:{},deco:0,parts:0,see:99};}),W=drWalk(b,P),x,y,i;
  for(i=0;i<P.z.length;i++){var r=R[P.z[i]-1];if(!r)continue;x=i%b.w;y=(i-x)/b.w;r.n++;r.x0=Math.min(r.x0,x);r.x1=Math.max(r.x1,x);r.y0=Math.min(r.y0,y);r.y1=Math.max(r.y1,y);if(W.bl[i])r.bl++;if(W.go[i])r.go++;r.see=Math.min(r.see,Math.abs(x-b.dx)+b.h-1-y);
    [[x-1,y],[x+1,y],[x,y-1],[x,y+1]].forEach(function(q){var v=drZ(b,P,q[0],q[1]);if(v>0&&v!==P.z[i])r.near[v]=1;});}
  P.e.forEach(function(e){if(e[3]!==3)return;var s=drSide(b,P,e[0],e[1],e[2]),r=R[Math.max(s[0],s[1])-1];if(r)r.win++;});
  P.f.forEach(function(f){var r=R[P.z[f[2]*b.w+f[1]]-1];if(!r)return;r.c[f[0]]=(r.c[f[0]]||0)+1;r.fr++;if(drCells(f[0],f[1],f[2],true).some(function(c){return [[c[0]-1,c[1]],[c[0]+1,c[1]],[c[0],c[1]-1],[c[0],c[1]+1],c].some(function(q){return drZ(b,P,q[0],q[1])>0&&W.go[q[1]*b.w+q[0]]&&P.z[q[1]*b.w+q[0]]===P.z[f[2]*b.w+f[1]];});}))r.ok=(r.ok||0)+1;});
  var seen=new Uint8Array(P.z.length);for(i=0;i<P.z.length;i++){if(seen[i]||!P.z[i])continue;R[P.z[i]-1].parts++;var q=[i];seen[i]=1;while(q.length){var k=q.pop(),a=k%b.w,c=(k-a)/b.w;[[a-1,c],[a+1,c],[a,c-1],[a,c+1]].forEach(function(n){var j=n[1]*b.w+n[0];if(drZ(b,P,n[0],n[1])===P.z[i]&&!seen[j]){seen[j]=1;q.push(j);}});}}
  return {R:R,W:W};
}
/* 評分：需求 50、空間好用 20、走得順 10、採光與安靜 10、預算 10 */
function drScore(b,P,bud){
  var I=drInfo(b,P),A=b.r,n=A.length,need=0,use=0,walk=0,li=0,no=[],per=[],fr=0,ok=0;
  A.forEach(function(a,i){
    var r=I.R[i],ks=Object.keys(a[2]),miss=[],fa=Math.min(1,r.n/a[1]),ff=r.n&&ks.length?sum(ks,function(k){var h=Math.min(a[2][k],r.c[k]||0);if(h<a[2][k])miss.push(drIt(k).name+"少 "+(a[2][k]-h)+" 個");return h/a[2][k];})/ks.length:0,T=[],near=Object.keys(r.near).map(Number);
    if(!r.n){no.push("還沒有畫「"+a[0]+"」");per.push({n:0,f:0,t:0,miss:["還沒畫"]});return;}
    if(drTag(a,"sun"))T.push([r.win>0,"沒有窗戶"]);if(drTag(a,"dark"))T.push([!r.win,"不能有窗戶"]);if(drTag(a,"see"))T.push([r.see<=2,"離大門太遠"]);if(drTag(a,"quiet"))T.push([!near.some(function(v){return drTag(A[v-1],"loud");}),"隔壁太吵"]);
    var ft=T.length?T.filter(function(q){return q[0];}).length/T.length:1;T.forEach(function(q){if(!q[0])miss.push(q[1]);});if(fa<1)miss.unshift("還差 "+(a[1]-r.n)+" 格");
    need+=(T.length?.25*fa+.5*ff+.25*ft:.35*fa+.65*ff)/n;
    var free=1-r.bl/r.n,box=(r.x1-r.x0+1)*(r.y1-r.y0+1),dc=sum(DRDECO,function(k){return Math.max(0,(r.c[k]||0)-(a[2][k]||0));});
    var small=b.w*b.h<=6;use+=(r.parts===1?1:.35)*(.5*clamp((free-.1)/.25,0,1)*(free>.92&&!small?.5:1)+.3*Math.min(1,r.n/box+.1)+.2*(small?1:Math.min(1,dc/1)))/n;if(r.parts>1)miss.push("分成好幾塊");
    if(r.go)walk+=6/n;else miss.push("走不進去");fr+=r.fr;ok+=r.ok||0;
    li+=(drTag(a,"dark")?!r.win:r.win>0||r.n<8&&!drTag(a,"sun"))?5/n:0;li+=drTag(a,"quiet")&&near.some(function(v){return drTag(A[v-1],"loud");})?0:5/n;per.push({n:r.n,f:ff,t:ft,miss:miss});
  });
  walk+=fr?4*ok/fr:0;if(fr>ok)no.push("有 "+(fr-ok)+" 件家具走不到");var c=drCost(b,P),ov=c/bud-1,bd=need<.3?0:ov<=0?10:Math.max(0,10-ov*50);if(ov>0)no.push("超出預算 "+fmtMoney(c-bud));
  var o={need:need*50,use:use*20,walk:walk,li:li,bud:bd,cost:c,no:no,per:per};o.tot=Math.round(o.need+o.use+o.walk+o.li+o.bud);return o;
}
/* ---------- 自動排：預算照這個算，草稿只用它的隔間 ---------- */
function drSplit(b){                                             // 中間一條走道，房間分在兩邊
  var P=drNew(b),A=b.r,n=A.length,best=null,L=b.dx,R=b.w-b.dx-1;if(n===1){P.z=P.z.map(function(){return 1;});return P;}
  function hs(l,w){if(!l.length)return [];var h=l.map(function(i){var m=0;Object.keys(A[i][2]).forEach(function(k){m=Math.max(m,drIt(k).h+1);if(drIt(k).w>w)m=99;});return Math.max(Math.ceil(A[i][1]/w),m,2);}),s=sum(h,function(v){return v;});if(s>b.h)return null;for(var j=0;s<b.h;s++,j++){var q=0;h.forEach(function(v,x){if(v*w/A[l[x]][1]<h[q]*w/A[l[q]][1])q=x;});h[q]++;}return h;}
  function perm(l){if(l.length<2)return [l];var o=[];l.forEach(function(v,i){perm(l.slice(0,i).concat(l.slice(i+1))).forEach(function(p){o.push([v].concat(p));});});return o;}
  for(var m=0;m<1<<n;m++){
    var l=[],r=[];A.forEach(function(a,i){(m>>i&1?l:r).push(i);});if(!l.length||!r.length)continue;
    perm(l).forEach(function(pl){var h1=hs(pl,L);if(!h1)return;perm(r).forEach(function(pr){var h2=hs(pr,R);if(!h2)return;var bad=0;[[pl,h1],[pr,h2]].forEach(function(q){q[0].forEach(function(i,x){var j=q[0][x+1];if(j!==undefined&&(drTag(A[i],"quiet")&&drTag(A[j],"loud")||drTag(A[i],"loud")&&drTag(A[j],"quiet")))bad+=3;if(drTag(A[i],"see")&&x<q[0].length-1)bad+=2;});});if(!best||bad<best.bad)best={bad:bad,l:pl,r:pr,h1:h1,h2:h2};});});
    if(best&&!best.bad)break;
  }
  if(!best)return P;[[best.l,best.h1,0,L],[best.r,best.h2,L+1,R]].forEach(function(q){var y=0;q[0].forEach(function(i,x){for(var j=y;j<y+q[1][x];j++)for(var k=0;k<q[3];k++)P.z[j*b.w+q[2]+k]=i+1;P.e.push([q[2]?q[2]:L,y+q[1][x]-1,1,2]);y+=q[1][x];});});return P;
}
var DRAUTO={};
function drAuto(b){
  if(DRAUTO[b.id])return DRAUTO[b.id];var P=drSplit(b),A=b.r;
  A.forEach(function(a,i){
    var c=[];P.z.forEach(function(v,j){if(v===i+1)c.push([j%b.w,Math.floor(j/b.w)]);});if(!drTag(a,"dark")){var w=0;c.forEach(function(q){if(w<(b.w*b.h<=6?1:2)&&(q[1]===0)){P.e.push([q[0],0,0,3]);w++;}else if(w<2&&q[1]%2===0&&(q[0]===0||q[0]===b.w-1)){P.e.push([q[0]===0?0:b.w,q[1],1,3]);w++;}});}
    var l=[];Object.keys(a[2]).forEach(function(k){for(var j=0;j<a[2][k];j++)l.push(k);});l.sort(function(x,y){return drIt(y).w*drIt(y).h-drIt(x).w*drIt(x).h;});if(b.w*b.h>6)l.push("plant");
    l.forEach(function(t){for(var j=0;j<c.length;j++){var q=c[j];if(drFits(b,P,t,q[0],q[1]))continue;P.f.push([t,q[0],q[1]]);var I=drInfo(b,P),r=I.R[i],free=r.n-r.bl;if((r.ok||0)===r.fr&&r.go===free&&free>0)return;P.f.pop();}});
  });
  return DRAUTO[b.id]=P;
}
function drBud(b){return Math.ceil(drCost(b,drAuto(b))*1.1/500)*500;}
/* 和上次畫的有多像 */
function drSame(P,Q){if(!Q||Q.z.length!==P.z.length)return 0;var n=0;P.z.forEach(function(v,i){if(v===Q.z[i])n++;});var f=P.f.filter(function(a){return Q.f.some(function(b){return a.join()===b.join();});}).length;return n/P.z.length*.6+(P.f.length?f/P.f.length:1)*.4;}

/* ---------- 委託 ---------- */
function drPOk(b,P){return isObj(P)&&Array.isArray(P.z)&&P.z.length===b.w*b.h&&Array.isArray(P.e)&&Array.isArray(P.f)&&P.z.every(function(v){return v>=0&&v<=drRooms(b).length&&v===Math.floor(v);})&&P.e.every(function(e){return Array.isArray(e)&&e.length===4&&e.every(isFinite);})&&P.f.every(function(f){return Array.isArray(f)&&drIt(f[0])&&f[1]>=0&&f[2]>=0&&f[1]+drIt(f[0]).w<=b.w&&f[2]+drIt(f[0]).h<=b.h;});}
kitState("draw",function(){return {off:[],on:null,done:[],get:0,best:0,n:0};},function(D){
  D.off=(Array.isArray(D.off)?D.off:[]).filter(function(o){return isObj(o)&&DRBK[o.b]&&isFinite(o.fee)&&isFinite(o.exp);});if(D.on&&!(isObj(D.on)&&DRBK[D.on.b]&&D.on.fee>=0&&isFinite(D.on.exp)&&drPOk(DRBK[D.on.b],D.on.p)))D.on=null;if(!D.on)D.on=null;
  D.done=(Array.isArray(D.done)?D.done:[]).filter(function(o){return isObj(o)&&DRBK[o.b]&&isFinite(o.s)&&(o.p===null||drPOk(DRBK[o.b],o.p));}).slice(0,24);D.get=numOr(D.get,0);D.best=numOr(D.best,0,0,100);D.n=numOr(D.n,0,0,1e6);
});
function drSz(b){return b.lv-2;}
function drOffer(){
  var L=bizL("build"),D=G.draw;if(!L||L.lv<2||D.off.length>=2)return;var l=DRB.filter(function(b){return b.lv<=L.lv&&!D.off.some(function(o){return o.b===b.id;})&&!(D.on&&D.on.b===b.id)&&!D.done.slice(0,8).some(function(o){return o.b===b.id;});});
  if(!l.length)return;var b=pick(l);D.off.push({b:b.id,fee:Math.round(kitU()*[1.6,3,5][drSz(b)]*rand(.9,1.15)/50)*50,exp:G.day+24});HOOK.log("「"+b.who+"」拿著一塊空地來找你："+b.n,"good");
}
function drTake(id){var D=G.draw,o=D.off.filter(function(x){return x.b===id;})[0];if(!o)return "";if(D.on)return "先把手上的圖畫完";D.off=D.off.filter(function(x){return x!==o;});D.on={b:id,fee:o.fee,exp:G.day+28,p:drNew(DRBK[id])};return "";}
function drNo(id){G.draw.off=G.draw.off.filter(function(x){return x.b!==id;});return "";}
/* 交給設計師：能力 −5 上下 */
function drGive(id){var D=G.draw,o=D.on&&D.on.b===id?D.on:D.off.filter(function(x){return x.b===id;})[0];if(!o)return "";if(!staffOf("des").length)return "公司裡沒有設計師";if(D.on===o)D.on=null;D.off=D.off.filter(function(x){return x!==o;});own(function(){drPay(o,clamp(Math.round(roleSkill("des")-5+Math.min(8,roomLvSum("design")*3)+gauss()*4),20,94),null,"設計師");});return "";}
/* 自己畫完，交出去 */
function drSend(){
  var D=G.draw,o=D.on;if(!o)return "";var b=DRBK[o.b],S=drScore(b,o.p,drBud(b)),s=S.tot;if(S.need<10)return "還有房間沒有畫";
  var old=D.done.filter(function(x){return x.b===o.b&&x.p;})[0],same=old&&b.id!=="six"&&drSame(o.p,old.p)>.9;if(same)s=Math.max(0,s-15);D.on=null;own(function(){drPay(o,s,drCopy(o.p),same?"客戶說好像看過這張圖":"");});return "";
}
function drPay(o,s,P,who){
  var D=G.draw,b=DRBK[o.b],save=P?Math.max(0,1-drCost(b,P)/drBud(b)):0,v=Math.round(o.fee*(clamp(s/75,.35,1.3)+Math.min(.15,save*.5))/10)*10;D.n++;D.best=Math.max(D.best,P?s:0);
  bizInc("build",v,true,"圖紙設計費");bizXp("build",.6+drSz(b)*.8+s/100);D.done.unshift({b:b.id,s:s,p:P,y:G.year,m:G.month,by:P?1:0});if(D.done.length>24)D.done.length=24;if(P)kitStat("drew");if(P&&b.id==="six"&&s>=80)G.stats.six=1;
  var t=s>=95?"他把圖紙裱起來，掛在還沒蓋好的牆上。":s>=80?"他看了很久，說：「就是這個。」":s>=60?"他點點頭，說這樣可以。":"他把圖紙轉了一圈，又轉回來。";
  if(s>=95){G.rep=clamp(G.rep+2,0,100);G.brand=clamp(G.brand+1.5,0,100);kitStat("drWin");if(G.pack)pkWall({n:b.n+"的圖紙",c:b.who,b:"build",q:s,k:"job",t:"得獎的那一張。評審說，連門的方向都有想過。"});t+="這張圖得獎了。";}
  if(s>=80&&G.offers.length<14){var n=G.offers.length;addOffer(0);if(G.offers.length>n){t+="他還介紹了一位朋友來。";}}
  if(s>=65){var m=G.offers.length;_jAdd(drSz(b)?1:0,drSz(b)?"officefit":"shopfit");var q=G.offers[m];if(q){q.client=b.who;q.dr=s;q.bid=0;q.expire=14;t+="蓋房子的工程也想交給你，在「案子」裡。";}}
  kitTell({kick:"圖紙・"+b.who,title:b.n+"："+s+" 分",text:t+(who&&P?"\n"+who+"，扣 15 分。":""),note:"設計費 "+fmtMoney(v)+(P?"":"・由"+who+"畫的"),ic:"hammer",tone:"#f6dcb8",good:s>=80});HOOK.log("「"+b.n+"」的圖紙 "+s+" 分，收到 "+fmtMoney(v),s>=60?"good":"");
}
/* 圖紙畫得好，之後蓋起來品質也好 */
var _drStart=contractStart;contractStart=function(p,o){_drStart(p,o);if(o.dr)p.dr=o.dr;};

/* ---------- 夜市攤位、災後重建、標案、海外：接在建造線上 ---------- */
var _bdInit=BZ.build.init;BZ.build.init=function(L,s){_bdInit(L,s);L.td=null;L.tdh=[];L.ab=null;L.abn=0;L.spyD=-99;};
var _bdFix=BZ.build.fix;BZ.build.fix=function(L){
  _bdFix(L);if(L.td&&!(isObj(L.td)&&isObj(L.td.o)&&isObj(L.td.o.need)&&L.td.o.pay>0&&TPL[L.td.o.tpl]&&isFinite(L.td.exp)&&Array.isArray(L.td.r)&&L.td.r.length===3&&L.td.r.every(function(r){return isObj(r)&&TDR[r.i]&&r.v>0;})))L.td=null;
  L.tdh=(Array.isArray(L.tdh)?L.tdh:[]).filter(function(h){return isObj(h)&&TDR[h.i]&&h.v>0;}).slice(0,40);if(L.ab&&!(isObj(L.ab)&&ABJ[L.ab.i]&&L.ab.w>=0&&L.ab.fx>0&&L.ab.v>0&&isFinite(L.ab.x)&&isFinite(L.ab.q)&&isFinite(L.ab.lk)))L.ab=null;L.abn=numOr(L.abn,0);L.spyD=numOr(L.spyD,-99);
};
var _bdBusy=BZ.build.busy;BZ.build.busy=function(L){return L.ab?"海外的工程還沒做完":_bdBusy(L);};
var _bdDuty=BZ.build.duty;BZ.build.duty=function(L){var d=_bdDuty(L);if(L.ab)d.con=(d.con||0)+34*Math.sqrt(bizScale());return d;};
var _bdStart=BZ.build.start;BZ.build.start=function(p,L){_bdStart(p,L);if(TPL[p.tpl].stall){p.stl=shuffle(NST.map(function(x,i){return i;})).slice(0,4);p.stn=0;p.stv=0;bizAsk("build","wstall",p.id,4);}};
var _bdPre=BZ.build.pre;BZ.build.pre=function(p,L){_bdPre(p,L);if(p.dr)addQ(p,clamp((p.dr-60)*.2,0,8));if(p.stl)addQ(p,clamp(p.stv,-10,10));};
var _bdFin=BZ.build.fin;BZ.build.fin=function(p,L,q,pay){_bdFin(p,L,q,pay);if(TPL[p.tpl].relief){kitStat("relief");G.bdim.trust=clamp(G.bdim.trust+2,0,100);HOOK.log("災區的人在新房子前面拍了一張合照","good");}if(p.stl&&p.stv>=6){kitStat("stall");G.rep=clamp(G.rep+2,0,100);HOOK.log("20 位攤主一起請你們吃宵夜，每一攤都不收錢","good");}};
var _bdDay=BZ.build.day;BZ.build.day=function(L,wk){_bdDay(L,wk);bizProj("build").forEach(function(p){if(p.stl&&p.stn>0&&p.stn<p.stl.length&&(p.prog.con||0)/p.need.con>=p.stn*.24&&!G.biz.todo.some(function(a){return a.kind==="wstall"&&a.ref===p.id;}))bizAsk("build","wstall",p.id,4);});};
function stProj(a){return G.projects.filter(function(p){return p.id===a.ref&&p.stl;})[0]||null;}
ASK.wstall={safe:0,rush:1,title:function(a){var p=stProj(a),x=p&&NST[p.stl[Math.min(p.stn,p.stl.length-1)]];return x?"夜市的意見："+x[0]:"夜市改造結束了";},text:function(a){var p=stProj(a),x=p&&NST[p.stl[Math.min(p.stn,p.stl.length-1)]];return x?x[1]+"\n20 位攤主都在看你怎麼處理。現在的支持度 "+(p.stv>0?"+":"")+p.stv+"。":"";},
  ch:function(a){var p=stProj(a),x=p&&NST[p.stl[p.stn]];if(!x)return [{t:"好",fn:function(){return "";}}];return [x[2],x[3]].map(function(c){return {t:c[0],sub:"支持度 "+(c[1]>0?"+":"")+c[1]+(c[2]<0?"，花掉報酬的 "+Math.round(-c[2]*100)+"%":c[2]>0?"，提早 "+c[2]+" 天":""),fn:function(){p.stv+=c[1];p.stn++;if(c[2]<0)bizPay("build",p.pay*-c[2],"攤位的修改");if(c[2]>0)p.left+=c[2];return c[1]>0?"攤主們點點頭":c[1]<0?"攤主們小聲討論了一下":"大家都沒有意見";}};});}};
/* 災後重建：天災之後的兩個月才有 */
function reliefOn(){return !!(G.dis&&(G.dis.cur&&G.dis.cur.st>=2||G.dis.last>0&&G.day-G.dis.last<56))||G.scen&&G.scen.id==="rebuild";}
var _drTplW=tplW;tplW=function(t){return t.relief?reliefOn()?4:0:_drTplW(t);};
var _drTpl=tplOpen;tplOpen=function(t){return t.relief&&!reliefOn()?false:_drTpl(t);};
KDAY.push(function(){var C=G.dis&&G.dis.cur,L=bizL("build");if(!L||L.lv<3||!C||C.st<2||C.rb||C.st===2&&C.i<3)return;C.rb=1;for(var i=0;i<2;i++)addOffer(chance(.5)?1:2,"wk_relief");HOOK.log("災區需要重建，有人來問你們能不能幫忙","");});

/* 標案：L.td {o 案子, exp, r:[{i 哪一家, v 他會出幾成}], spy 打聽到誰, n 名字}，L.tdh 以前的開標紀錄 */
function tdNew(L){
  var sz=chance(.35)&&CSIZE[2].room<=meetingLv()?2:CSIZE[1].room<=meetingLv()?1:0,n=G.offers.length;_jAdd(sz,sz===2?pick(["school","center"]):sz?"officefit":"shopfit");var o=G.offers[n];if(!o)return false;G.offers.splice(n,1);delete o.bid;o.pay=Math.round(o.pay*1.25/100)*100;o.client=pick(["市政府工務局","區公所","交通局","文化局"]);
  L.td={o:o,exp:G.day+14,spy:-1,n:pick(TDN),r:shuffle(TDR.map(function(x,i){return i;})).slice(0,3).map(function(i){var s=TDS[TDR[i].s];return {i:i,v:Math.round(clamp(s[0]+gauss()*s[1],.76,1.16)*1000)/1000};})};
  HOOK.log("公共工程「"+L.td.n+"」開始招標","");return true;
}
function tdSpy(j){var L=bizL("build"),T=L.td,c=Math.round(kitU()*.6);if(!T||!T.r[j])return "";if(T.spy>=0)return "已經打聽過一家了";if(G.money<c)return "資金不足";bizPay("build",c,"打聽消息");T.spy=+j;return "";}
function tdBid(i){
  var L=bizL("build"),T=L&&L.td,b=TDP[i];if(!T||!b)return "";L.td=null;var ok=T.r.filter(function(r){return r.v>=.8;}),low=ok.slice().sort(function(a,c){return a.v-c.v;})[0],win=!low||b<low.v;
  T.r.forEach(function(r){L.tdh.unshift({i:r.i,v:r.v});});if(L.tdh.length>40)L.tdh.length=40;var x=T.r.map(function(r){return TDR[r.i].n+" "+Math.round(r.v*100)+"%"+(r.v<.8?"（太低，不算）":"");}).join("、");
  if(win){T.o.pay=Math.round(T.o.pay*b/100)*100;T.o.name=T.n;T.o.expire=14;T.o.tender=1;G.offers.push(T.o);kitStat("tender");G.rep=clamp(G.rep+.8,0,100);}
  kitTell({kick:"開標",title:win?"得標！「"+T.n+"」是你的了":"沒有得標",text:"你出底價的 "+Math.round(b*100)+"%。"+x+"。"+(win?"\n到「案子」把它接下來。":"\n得標的是"+TDR[low.i].n+"。他們的總經理對你點了點頭。"),note:win?"報酬 "+fmtMoney(T.o.pay):"記下他們的價錢，下次會更準",ic:"hammer",tone:"#f6dcb8",good:win});return "";
}
/* 海外工程：L.ab {i 哪一個, w 做了幾週, x 還要多做幾週, v 全部的報酬, fx 匯率, lk 鎖住的匯率, q 品質} */
function abVal(L,i){return Math.round(kitU()*46*ABJ[i].v/1000)*1000;}
function abGo(i){var L=bizL("build"),J=ABJ[i];if(!L||!J)return "";if(L.lv<5)return "事業 5 級才有海外的工程";if(L.ab)return "先做完手上的海外工程";if(staffOf("wrk").length<4)return "要有 4 位工務人員";var c=Math.round(abVal(L,i)*.12);if(G.money<c)return "資金不足";bizPay("build",c,"海外工程的準備");L.ab={i:+i,w:0,x:0,v:abVal(L,i),fx:1,lk:0,q:60};HOOK.log("出發去"+J.c+"蓋「"+J.n+"」","good");chron("第一次去"+J.c+"蓋房子："+J.n,"stage");return "";}
function abLock(){var A=bizL("build").ab;if(!A||A.lk)return "";bizPay("build",A.v*.02,"鎖住匯率");A.lk=A.fx;return "";}
function abWeek(L){
  var A=L.ab,J;if(!A)return;J=ABJ[A.i];var sp=clamp(.35+covOf("con")*.75,.35,1);A.w+=sp;A.q+=(roleSkill("wrk")-A.q)*.08;A.fx=clamp(A.fx*(1+gauss()*(J.id==="br"?.035:.016)),.7,1.35);
  var n=J.wk+A.x;bizInc("build",A.v*.7*sp/J.wk*Math.max(0,1-Math.max(0,A.w-J.wk)*.5)*(A.lk||A.fx),true,"海外工程");bizPay("build",A.v*.38*sp/n,"海外的材料與工錢");
  if(A.w<n-1&&chance(J.risk)&&!G.biz.todo.some(function(a){return a.kind==="wabroad";}))bizAsk("build","wabroad",{e:irand(0,ABEV.length-1)},4);
  if(A.w>=n){var g=clamp(A.q/70,.5,1.25);L.ab=null;L.abn++;kitStat("abroad");bizInc("build",A.v*.3*g*(A.lk||A.fx),true,"海外工程的尾款");bizXp("build",30);G.rep=clamp(G.rep+3,0,100);G.brand=clamp(G.brand+3,0,100);
    kitTell({kick:"海外工程",title:"「"+J.n+"」完工了",text:"開幕那天，"+J.c+"的人排了很長的隊。同事們站在最後面，誰都沒有先走進去。",note:"品質 "+Math.round(A.q)+"・名聲 +3、知名度 +3",ic:"hammer",tone:"#f6dcb8",good:1});if(G.pack)pkWall({n:J.n,c:J.c,b:"build",q:Math.round(A.q),k:"job",t:"在"+J.c+"。聽說現在是很多人約見面的地方。"});}
}
BZ.build.week=function(L){abWeek(L);};
ASK.wabroad={safe:0,rush:1,title:function(a){return ABEV[a.ref.e]?ABEV[a.ref.e][0]:"海外的消息";},text:function(a){var L=bizL("build"),A=L&&L.ab;return A?ABJ[A.i].c+"傳來的消息："+ABEV[a.ref.e][1]:"工程已經結束了。";},ch:function(a){
  var A=bizL("build").ab,E=ABEV[a.ref.e];if(!A||!E)return [{t:"好",fn:function(){return "";}}];return E[2].map(function(c){var m=Math.round(A.v*.02*c[2]/10)*10;return {t:c[0],sub:[c[1],m?"花 "+fmtMoney(m):"",c[3]>0?"晚 "+c[3]+" 週":c[3]<0?"早 "+-c[3]+" 週":"",c[4]?"品質 "+(c[4]>0?"+":"")+c[4]:""].filter(Boolean).join("，"),fn:function(){if(m)bizPay("build",m,"海外的狀況");A.x+=c[3];A.q=clamp(A.q+c[4],10,99);return "已經告訴當地的同事了";}};});}};
KMONTH.push(function(){
  var L=bizL("build"),D=G.draw;if(L){if(L.lv>=2){if(chance(.75))drOffer();}if(L.lv>=3&&!L.td&&chance(.45))tdNew(L);}
});
KDAY.push(function(){
  var L=bizL("build"),D=G.draw;if(!L)return;D.off=D.off.filter(function(o){return o.exp>G.day;});if(D.on&&D.on.exp<=G.day){if(staffOf("des").length)drGive(D.on.b);else{D.on=null;G.rep=clamp(G.rep-1,0,100);HOOK.log("圖紙沒有準時交出去，客戶找了別人","bad");}}
  if(L.td&&L.td.exp<=G.day){if(leadOf("build")){tdBid(L.sty==="safe"?4:L.sty==="rush"?2:3);}else{L.td=null;HOOK.log("這次的標案沒有參加","");}}
  if(leadOf("build")&&D.off.length&&!D.on&&staffOf("des").length&&D.off[0].exp-G.day<10)drGive(D.off[0].b);
});

/* ================= 旅宿：自己畫房間、到別的城市開店 =================
   L.dz {s 分數, ty 房型, k 哪一種大小, say:[評語], p 圖}；L.br [{c 城市, r 幾間, rv 評價, d 開幕, o 上週住房率, n 上週賺多少, x 停業幾週}] */
function dzCalc(b,P){
  var I=drInfo(b,P),r=I.R[0],t=I.R[1],F={},say=[],s=30,W=I.W,sl;P.f.forEach(function(f){F[f[0]]=(F[f[0]]||0)+1;});var bed=P.f.filter(function(f){return f[0]==="dbed"||f[0]==="sbed";});
  sl=(F.dbed||0)*2+(F.sbed||0);if(!bed.length)return {s:0,ty:"std",say:["沒有床"],no:"至少要有一張床"};if(!r.n)return {s:0,ty:"std",say:[],no:"先畫出臥室"};
  var noisy=bed.some(function(f){return f[1]+drIt(f[0]).w>=b.w;}),bath=(F.wc?1:0)+(F.sink?1:0)+(F.bath?1:0),free=r.n-r.bl,rch=P.f.filter(function(f){return drCells(f[0],f[1],f[2],true).some(function(c){return [[c[0]-1,c[1]],[c[0]+1,c[1]],[c[0],c[1]-1],[c[0],c[1]+1]].some(function(q){return drZ(b,P,q[0],q[1])>=0&&W.go[q[1]*b.w+q[0]];});});}).length;
  s+=clamp((r.n-4)*1.2,0,14);if(r.n>=18)say.push("big");else if(r.n<8)say.push("small");s+=Math.min(2,r.win)*7;say.push(r.win?"sun":"dark");if(!r.win)s-=8;s+=noisy?-10:6;say.push(noisy?"noisy":"quiet");
  s+=bath*4+(t.n>=2&&t.go?5:0);if(F.bath)say.push("bath");if(!F.wc){s-=8;say.push("nowc");}var kinds=["tvset","wdesk","closet","sofa","armchair","tea","d_lamp","shelf"].filter(function(k){return F[k];}).length;s+=Math.min(6,kinds)*2.6;if(F.plant||F.d_plant){s+=3;say.push("green");}if(F.wdesk)say.push("desk");if(F.sofa)say.push("sofa");
  if(rch<P.f.length||free<r.n*.25){s-=8;say.push("block");}if(t.n&&!t.go){s-=6;}if(P.z.some(function(v){return !v;})&&P.z.filter(function(v){return !v;}).length>2)s-=4;if(say.length<3)say.push("plain");
  var ty=(F.sbed||0)>=3?"hostel":sl>=4?"family":F.dbed&&F.bath&&r.win>=2?"honey":F.wdesk&&!noisy?"biz":"std";return {s:Math.round(clamp(s,5,100)),ty:ty,say:say,no:""};
}
var _inInit=BZ.inn.init;BZ.inn.init=function(L,s){_inInit(L,s);L.dz=null;L.br=[];};
var _inFix=BZ.inn.fix;BZ.inn.fix=function(L){
  _inFix(L);if(L.dz){var b=isObj(L.dz)&&DRROOM.filter(function(r){return r.id===L.dz.k;})[0];if(!b||!INNTY[L.dz.ty]||!(L.dz.s>=0&&L.dz.s<=100)||!Array.isArray(L.dz.say)||L.dz.say.some(function(k){return !INNSAY[k];})||!drPOk(b,L.dz.p))L.dz=null;}
  L.br=(Array.isArray(L.br)?L.br:[]).filter(function(q){return isObj(q)&&INNCT[q.c]&&q.r>0;});L.br.forEach(function(q){q.rv=numOr(q.rv,60,0,100);q.d=numOr(q.d,0);q.o=numOr(q.o,0,0,1);q.n=numOr(q.n,0);q.x=numOr(q.x,0,0,20);});
};
function dzCost(b){return Math.round((innUpCost()*(.5+b.c*2))/100)*100;}
function dzBuild(id,P){
  var L=bizL("inn"),b=DRROOM.filter(function(r){return r.id===id;})[0];if(!L||!b||!drPOk(b,P))return "";var R=dzCalc(b,P),c=dzCost(b);if(R.no)return R.no;if(G.money<c)return "資金不足";if(L.reno>0)return "先等現在的裝修做完";
  bizPay("inn",c,"照圖紙改裝");L.reno=2;L.dz={s:R.s,ty:R.ty,k:b.id,say:R.say,p:drCopy(P)};kitStat("innRoom");HOOK.log("照你畫的圖，把客房改成"+INNTY[R.ty].n+"（"+R.s+" 分）","good");return "";
}
function dzI(L,i){return i===2?2:i;}
var _inRate=innRate;innRate=function(L,i){var v=_inRate(L,i),D=L.dz;if(!D)return v;var b=drBrief(D.k);return v*INNTY[D.ty].p[i]*(1+(D.s-60)*.0018)*(1+b.c*.7);};
var _inOcc=innOcc;innOcc=function(L,w){var v=_inOcc(L,w),D=L.dz;return D?clamp(v*INNTY[D.ty].o[innPeak()?2:w?1:0],.03,1):v;};
/* 分館 */
function brRate(c){return 62*opsMul(.6)*Math.pow(CITIES[c].rent,.55);}
function brSea(c,m){var x=INNCT[c];return x[0].indexOf(m)>=0?1.45:x[1].indexOf(m)>=0?.68:1;}
function brCost(c){return Math.round(brRate(c)*INNBR_N*165/100)*100;}
function brBlock(c){var L=bizL("inn");if(!L||!INNCT[c])return "";if(L.lv<4)return "事業 4 級才能到別的城市開店";if(L.br.length>=INNBR[L.lv])return "最多 "+INNBR[L.lv]+" 家分館";if(L.br.some(function(q){return q.c===c;}))return "這座城市已經有了";return G.money<brCost(c)?"資金不足":"";}
function brOpen(c){var e=brBlock(c);if(e)return e;var L=bizL("inn");bizPay("inn",brCost(c),"開分館");L.br.push({c:c,r:INNBR_N,rv:clamp(L.rv-8,30,80),d:G.day,o:0,n:0,x:0});bizXp("inn",8);kitStat("innBr");HOOK.log("旅館在"+CITIES[c].name+"開幕了","good");chron("旅館開到"+CITIES[c].name,"stage");return "";}
function brClose(c){var L=bizL("inn"),q=L.br.filter(function(x){return x.c===c;})[0];if(!q)return "";L.br=L.br.filter(function(x){return x!==q;});bizInc("inn",brCost(c)*.25,true,"收掉分館");return "";}
function brAdd(c){var L=bizL("inn"),q=L.br.filter(function(x){return x.c===c;})[0],m=Math.round(brCost(c)*.5);if(!q)return "";if(q.r>=INNBR_N*4)return "這座城市的分館已經最大了";if(G.money<m)return "資金不足";bizPay("inn",m,"分館加房間");q.r+=INNBR_N/2;return "";}
function brWeek(L){
  L.br.forEach(function(q){
    if(q.x>0){q.x--;q.o=0;q.n=-Math.round(q.r*7*brRate(q.c)*.12);bizPay("inn",-q.n,"分館的固定支出");return;}
    var C=CITIES[q.c],R=brRate(q.c),o=clamp(.62*brSea(q.c,G.month)*Math.pow(q.rv/60,.7)*(1-Math.max(0,q.r/INNBR_N-1)*.05)*rand(.9,1.1),.05,1),rev=q.r*7*R*o,ex=q.r*7*R*(.2+.27*o);q.o=o;q.n=Math.round(rev-ex);bizInc("inn",rev,false,"分館的房費");bizPay("inn",ex,"分館的支出");
    q.rv=clamp(q.rv+(58+(L.q-52)*.35+(covOf("fld")-.75)*20-q.rv)*.08+gauss()*1.2,20,95);if(chance(.005)){q.x=irand(1,3);HOOK.log(C.name+"遇到"+C.dis+"，分館停業 "+q.x+" 週","bad");}
  });
}
var _inWeek=BZ.inn.week;BZ.inn.week=function(L){_inWeek(L);var D=L.dz;if(D){L.rv=clamp(L.rv+(D.s-60)*.03,5,99);if(chance(.45))L.say=INNSAY[pick(D.say)];}if(L.br.length)brWeek(L);};
var _inDuty=BZ.inn.duty;BZ.inn.duty=function(L){var d=_inDuty(L);if(L.br.length)d.fld=(d.fld||0)+sum(L.br,function(q){return 1.1*Math.pow(q.r,.8);});return d;};

kitAch([["dr_first","第一張圖紙","自己畫完一張圖紙",function(){return kitS("drew")>=1;}],["dr_100","圖紙大師","自己畫的圖紙拿到 97 分以上",function(){return G.draw&&G.draw.best>=97;}],["dr_six","六格的家","「只有 6 格的家」拿到 80 分以上",function(){return !!G.stats.six;}],["dr_ten","作品集","自己畫完 10 張圖紙",function(){return kitS("drew")>=10;}],
  ["td_five","知己知彼","標下 5 個公共工程",function(){return kitS("tender")>=5;}],["ab_three","地球上的三個工地","完成 3 個海外工程",function(){return kitS("abroad")>=3;}],["st_all","二十個意見","夜市改造時，攤主們都支持你",function(){return kitS("stall")>=1;}],["rl_five","一起站起來","完成 5 件災後重建",function(){return kitS("relief")>=5;}],
  ["in_room","客房設計師","照自己畫的圖改裝客房，80 分以上",function(){var L=bizL("inn");return !!L&&!!L.dz&&L.dz.s>=80;}],["in_br3","三座城市的鑰匙","在 3 座城市有分館",function(){var L=bizL("inn");return !!L&&L.br.length>=3;}]]);
function kitS(k){return G.stats[k]||0;}
