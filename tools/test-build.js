/* 自由建造的空間模型測試：node tools/test-build.js
   亂蓋亂拆幾千步，每一步都用另一套寫法重算一次來對答案，再放員工進去走。 */
var BD=require("../js/build-core.js"),bad=0,ok=0;
function t(n,c,i){if(c)ok++;else{bad++;console.log("✗ "+n+(i!==undefined?"　→ "+JSON.stringify(i):""));}}
function snap(B){return JSON.stringify([B.money,Array.from(B.floor),Array.from(B.H),Array.from(B.V),B.items.slice().sort(function(a,b){return a.id-b.id;})]);}
/* 對答案用的房間偵測：併查集，和正式寫法無關 */
function rooms2(B){
  var W=BD.W,H=BD.H,p=[],i;for(i=0;i<=W*H;i++)p.push(i);
  function f(a){while(p[a]!==a)a=p[a]=p[p[a]];return a;}
  for(i=0;i<W*H;i++){if(!B.land[i])p[f(i)]=f(W*H);var x=i%W,y=(i-x)/W;if(x+1<W&&!BD.edge(B,{o:"v",x:x+1,y:y}))p[f(i)]=f(i+1);if(y+1<H&&!BD.edge(B,{o:"h",x:x,y:y+1}))p[f(i)]=f(i+W);}
  return function(a,b){return b===undefined?f(a)===f(W*H):f(a)===f(b);};
}
function sameRooms(B){
  var D=BD.detect(B),q=rooms2(B),n=BD.W*BD.H,i;
  for(i=0;i<n;i++)if((D.id[i]===0)!==q(i))return false;
  return D.rooms.every(function(r){return r.cells.length===r.n&&r.cells.every(function(c){return D.id[c]===r.id&&q(c,r.first);});})&&D.rooms.every(function(r,j){return D.rooms.every(function(s,k){return j===k||!q(r.first,s.first);});});
}
/* 線段有沒有切進矩形 */
function cuts(a,b,r,m){for(var k=0;k<=20;k++){var x=a[0]+(b[0]-a[0])*k/20,y=a[1]+(b[1]-a[1])*k/20;if(x>r[0]+m&&x<r[0]+r[2]-m&&y>r[1]+m&&y<r[1]+r[3]-m)return true;}return false;}

/* ---------- 開局 ---------- */
var B=BD.studio(),S=BD.world(B);BD.refresh(S);
t("開局一間 30 格",S.D.rooms.length===1&&S.D.rooms[0].n===30,S.D.rooms.map(function(r){return r.n;}));
t("四張桌子都走得到",Object.keys(S.seats).length===4&&!S.lost.length,S.lost);
t("開局房間可以進出",S.D.rooms[0].open===1);

/* ---------- 轉向：四個方向的椅子、桌子都在佔地裡，椅子朝著桌子 ---------- */
[0,1,2,3].forEach(function(r){
  var it={t:"desk",x:5,y:5,r:r},s=BD.seatOf(it),q=BD.solids(it)[0],d=[[0,-1],[1,0],[0,1],[-1,0]][r],mx=q[0]+q[2]/2,my=q[1]+q[3]/2;
  t("桌子轉向 "+r,s.x>5&&s.x<7&&s.y>5&&s.y<7&&(mx-s.x)*d[0]+(my-s.y)*d[1]>.5&&q[0]>=5&&q[1]>=5&&q[0]+q[2]<=7&&q[1]+q[3]<=7,[s,q]);
});

/* ---------- 規則：該擋的有擋 ---------- */
function D(){return BD.detect(B);}function N(){return BD.nav(B);}
t("外牆不能拆到敞開",!BD.planUnwall(B,D(),[{o:"v",x:20,y:25}],1).ok);
t("土地外不能蓋牆",!BD.planWall(B,D(),BD.path(10,10,14,10)).ok);
t("不能穿過桌子蓋牆",!BD.planWall(B,D(),BD.path(21,24,21,26)).ok);
t("門不能裝在沒牆的地方",!BD.planDoor(B,{o:"h",x:22,y:26}).ok);
t("桌子不能放室外",!BD.planItem(B,D(),N(),"desk",18,23,0).ok);
t("桌子不能重疊",!BD.planItem(B,D(),N(),"desk",21,25,0).ok);
t("家具不能擋門",BD.planItem(B,D(),N(),"plant",24,28,0).why==="會擋住門",BD.planItem(B,D(),N(),"plant",24,28,0).why);
t("盆栽可以放室外",BD.planItem(B,D(),N(),"plant",18,23,0).ok);
(function(){var k=B.money;B.money=100;t("資金不夠不能蓋",BD.planWall(B,D(),BD.path(26,24,28,24)).why==="資金不夠");B.money=k;})();
(function(){                                                    // 圍新房間 → 裝門 → 放桌子 → 全部復原
  var a=snap(B),m=B.money,P=BD.planWall(B,D(),BD.path(26,24,28,29,"h"));
  P=BD.planWall(B,D(),BD.box(26,24,28,29));t("新房間 10 格",P.ok&&P.rooms.length===1&&P.rooms[0].n===10,[P.why,P.rooms.map(function(r){return r.n;})]);
  t("共用的牆不重複收錢",P.edges.length===9&&P.cost===9*BD.COST.wall,P.edges.length);BD.commit(B,P);t("扣款正確",B.money===m-P.cost);
  BD.refresh(S);t("沒有門的房間不能用",S.D.rooms.length===2&&S.D.rooms.some(function(r){return !r.open;}));
  t("共用牆可以拆",BD.planUnwall(B,D(),[{o:"v",x:26,y:26}],1).ok);
  BD.commit(B,BD.planDoor(B,{o:"v",x:26,y:27}));BD.refresh(S);t("裝門之後可以用",S.D.rooms.every(function(r){return r.open;}));
  P=BD.planItem(B,D(),N(),"desk",26,24,0);t("新房間放得下桌子",P.ok,P.why);BD.commit(B,P);BD.refresh(S);t("新桌子坐得到",Object.keys(S.seats).length===5);
  P=BD.planRaze(B,D(),BD.detect(B).id[24*BD.W+27]);var c=-P.cost;t("整間拆掉退三成",P.ok&&c===9*Math.round(BD.COST.wall*BD.REFUND)+180&&P.del.length===1,[c,P.edges.length]);BD.commit(B,P);t("拆完只剩工作室",D().rooms.length===1);
  while(B.undo.length)t("復原",!BD.back(B,"undo","redo"));t("全部復原和一開始一樣",snap(B)===a);
  while(B.redo.length)BD.back(B,"redo","undo");while(B.undo.length)BD.back(B,"undo","redo");t("重做再復原也一樣",snap(B)===a);
})();

/* ---------- 亂蓋 ---------- */
[11,22,33].forEach(function(seed){
  var r=BD.rng(seed),B=BD.studio(true),S=BD.world(B),i,n={wall:0,door:0,item:0,off:0,undo:0,raze:0},e={rooms:0,undo:0,open:0,solid:0,through:0,far:0,seat:0,lost:0,money:0},hist=[snap(B)],steps=0,worst=0;
  B.money=1e6;hist=[snap(B)];
  function I(a){return Math.floor(r()*a);}
  for(i=0;i<14;i++)BD.hire(S);
  for(i=0;i<650;i++){
    var k=r(),D=S.D,P,x=3+I(38),y=3+I(26),t0=process.hrtime();
    if(k<.2){P=BD.planWall(B,D,BD.box(x,y,Math.min(43,x+3+I(6)),Math.min(31,y+3+I(5))));if(P.ok)n.wall++;}
    else if(k<.3){P=BD.planWall(B,D,BD.path(x,y,3+I(38),3+I(26),r()<.5?"h":"v"));if(P.ok)n.wall++;}
    else if(k<.48){var L=[];BD.eachEdge(B,function(q,v){if(v===1)L.push(q);});P=BD.planDoor(B,L[I(L.length)]);if(P.ok)n.door++;}
    else if(k<.8){var tp=["desk","desk","desk","shelf","cooler","plant"][I(6)];P=BD.planItem(B,D,S.N,tp,x,y,I(4));if(P.ok)n.item++;}
    else if(k<.9){var ins=D.rooms.map(function(q){return q.n;}).length;P=BD.planUnwall(B,D,BD.path(x,y,Math.min(43,x+I(4)),y),r()<.5);if(P.ok)n.off++;}
    else if(k<.93&&D.rooms.length>1){P=BD.planRaze(B,D,1+I(D.rooms.length));n.raze++;}
    else if(k<.95&&B.items.length)P=BD.planRemove(B,B.items[I(B.items.length)].id);
    else{if(!B.undo.length)continue;var a=hist[hist.length-2];BD.back(B,"undo","redo");hist.pop();n.undo++;if(a!==undefined&&a!==snap(B))e.undo++;P=null;}
    if(P){
      var before=D.rooms.reduce(function(s,q){return s+q.n;},0),m=B.money;
      if(!P.ok){var keep=snap(B);BD.commit(B,P);if(keep!==snap(B))e.undo++;continue;}
      BD.commit(B,P);if(B.money!==m-P.cost)e.money++;hist.push(snap(B));if(hist.length>60)hist.shift();
      if(k>=.8&&k<.9&&BD.detect(B).rooms.reduce(function(s,q){return s+q.n;},0)<before)e.open++;       // 拆牆不能讓室內變少
    }
    BD.refresh(S);t0=process.hrtime(t0);worst=Math.max(worst,t0[1]/1e6);steps++;
    if(!sameRooms(B))e.rooms++;
    var used={};S.staff.forEach(function(p){if(p.seat){if(used[p.seat]||!S.seats[p.seat]||S.seats[p.seat].who!==p.id)e.seat++;used[p.seat]=1;}});
    if(S.staff.some(function(p){return !p.seat;})&&Object.keys(S.seats).some(function(q){return !S.seats[q].who;}))e.seat++;       // 有空位卻有人沒座位
    // 走 1.5 秒，逐步檢查有沒有穿牆、踩進家具
    for(var f=0;f<30;f++){
      var was=S.staff.map(function(p){return [p.x,p.y,p.st,p.sit];}),sv=(S.saved||0)+(S.moved||0);BD.tick(S,.05);var jump=(S.saved||0)+(S.moved||0)!==sv;
      S.staff.forEach(function(p,j){
        if(!isFinite(p.x)||!isFinite(p.y))e.lost++;if(p.st==="home"||was[j][2]==="home")return;
        var a=[was[j][0],was[j][1]],b=[p.x,p.y],last=!p.path.length||p.path[0][2]||was[j][3];
        if(!jump){
          var d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(d>.2)e.far++;
          if(d>0){var u=BD.crosses(B,a[0],a[1],b[0],b[1]);if(u&&!doorBetween(B,a,b))e.through++;}
        }
        if(!jump&&!last&&!p.sit)B.items.forEach(function(it){BD.solids(it).forEach(function(q){if(cuts(a,b,q,.02)){e.solid++;if(!e.eg)e.eg=[it.t,it.r,it.x,it.y,q,a,b,was[j][2],p.st,p.path.slice(0,3)];}});});
      });
    }
  }
  console.log("  種子 "+seed+"："+steps+" 步 "+JSON.stringify(n)+" 房間 "+S.D.rooms.length+" 家具 "+B.items.length+" 牆 "+(function(){var c=0;BD.eachEdge(B,function(){c++;});return c;})()+"　移動受困 "+(S.saved||0)+" 次　單步最久 "+worst.toFixed(1)+"ms");
  if(e.eg){console.log("    例："+JSON.stringify(e.eg));delete e.eg;}
  Object.keys(e).forEach(function(k){t("亂蓋 "+seed+" "+k,e[k]===0,e[k]);});
});
/* 這一小步跨過的格線是不是門 */
function doorBetween(B,a,b){
  var x0=Math.floor(a[0]),x1=Math.floor(b[0]),y0=Math.floor(a[1]),y1=Math.floor(b[1]);
  if(x0!==x1&&BD.edge(B,{o:"v",x:Math.max(x0,x1),y:y0})===BD.WALL)return false;
  if(y0!==y1&&BD.edge(B,{o:"h",x:x1,y:Math.max(y0,y1)})===BD.WALL)return false;
  return true;
}

/* ---------- 滿員 ---------- */
(function(){
  var B=BD.full(),S=BD.world(B),i,a,w=0;BD.refresh(S);var n=Object.keys(S.seats).length;
  t("滿員場景的桌子都坐得到",!S.lost.length&&n>=180,[n,S.lost.length]);
  for(i=0;i<n;i++)S.staff.push({id:S.sid++,x:8+S.rnd()*30,y:BD.STREET+.5,path:[],st:"idle",t:S.rnd(),seat:0,old:0,sit:0,dir:0,walk:0});
  a=process.hrtime();BD.refresh(S);a=process.hrtime(a);var rf=a[1]/1e6;
  var sat={};
  for(i=0;i<1600;i++){a=process.hrtime();BD.tick(S,.05);S.staff.forEach(function(p){if(p.sit)sat[p.id]=1;});a=process.hrtime(a);w=Math.max(w,a[1]/1e6);}
  t("80 秒內每個人都坐過自己的位子",Object.keys(sat).length===n,[Object.keys(sat).length,n]);
  a=process.hrtime();for(i=0;i<20;i++)BD.planItem(B,S.D,S.N,"desk",11,8,0);a=process.hrtime(a);
  console.log("  滿員 "+n+" 座：重算 "+rf.toFixed(1)+"ms　坐著 "+S.staff.filter(function(p){return p.sit;}).length+"　每幀最久 "+w.toFixed(1)+"ms　一次試算 "+(a[1]/2e7).toFixed(1)+"ms");
  S.off=true;for(i=0;i<1600;i++)BD.tick(S,.05);t("下班全部走得出去",S.staff.every(function(p){return p.st==="home";}),S.staff.filter(function(p){return p.st!=="home";}).length);
})();
console.log((bad?"✗ 有 "+bad+" 項沒過":"全部通過")+"，通過 "+ok+" 項");process.exit(bad?1:0);
