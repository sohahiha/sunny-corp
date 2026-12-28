/* 房屋仲介、音樂唱片、旅行社、玩具工廠、員工自動入座、玩法說明、整包案的測試，由 test.js 載入。
   組別：new8 規則、new8ask 每個問題的每個選項、new8save 存檔、seat 自動入座和玩法說明、pack 接案的新玩法、packsave 存檔 */
module.exports=function(group,t,run){
  var K8=["realty","music","tour","toy"];
  run('function N8(co,lv,seed){newGame({name:"a",color:"sun",style:"tech",diff:"normal",seed:seed||31,co:co});G.stage=3;G.money=1e8;G.queue=[];memoClear();var L=bizL(co);if(lv){L.xp=BIZ_XP[lv-1]||0;L.lv=lv;}return L;}function D8(n){for(var i=0;i<n;i++){var g=0;while(!stepTime(60)&&g++<50);G.queue=[];}}function AS8(q){return G.biz.todo.filter(function(a){return a.kind===q;})[0];}');
  group("new8",function(){
    t("四種公司的資料都齊全",run('NEW8.every(function(k){var B=BIZ[k];return B&&BZ[k]&&BZ[k].init&&BZ[k].goal&&B.lv.length===5&&Object.keys(B.spec).length===2&&SAGA[k]&&RIV2[k].length===2&&XJOB[k]&&XEVE[k]&&ROOM_KEYS.some(function(r){return ROOMS[r].biz&&ROOMS[r].biz.indexOf(k)>=0;})&&PROT.filter(function(p){return p.biz===k;}).length===2&&DIS_KEYS.some(function(d){return DIS[d].hit.indexOf(k)>=0;})&&BIZEV.filter(function(e){return e[0]===k&&e[4]!=="v2";}).length===5&&CONTRACT_TYPES.filter(function(c){return c.biz===k&&!c.v2&&!c.xm;}).length===9;})'));
    K8.forEach(function(k){t(k+" 已經開業的公司也能加開",run('newGame({name:"a",color:"sun",style:"tech",diff:"normal",seed:8,co:"soft"});G.stage=4;G.money=1e8;memoClear();var e=openLine("'+k+'");D8(60);e===""&&!!bizL("'+k+'")&&scan(G,"G",0,[]).join()===""'),run('e'));});
    t("代號沒有重複，抗議和客戶產業也沒有",run('[ROOM_KEYS,FURN_KEYS,ROLE_KEYS,LAYS_KEYS,CO_KEYS,BIZ_OUTS,ACH.map(function(a){return a[0];}),CONTRACT_TYPES.map(function(c){return c.id;}),PROT.map(function(p){return p[0]||p.id;})].every(function(l){return l.every(function(x,i){return l.indexOf(x)===i;});})'));
    // 房屋仲介
    run('var L=N8("realty",3);');t("第一組客人一定有適合的房子",run('(function(){for(var i=0;i<20;i++){var a=N8("realty",1,i+1),b=a.b[0];if(a.h[0].t.indexOf(b.w1)<0||a.h[0].t.indexOf(b.w2)<0||a.h[0].t.indexOf(b.no)>=0)return false;}return true;})()'));
    t("客人的話對應到第一個需求，需求和地雷不會打架",run('HSBUY.every(function(b){return HSTAG[b[2]]&&HSTAG[b[3]]&&HSTAG[b[4]]&&b[2]!==b[3]&&b[2]!==b[4]&&b[3]!==b[4];})&&(function(){for(var i=0;i<300;i++){var b=hsBuyer({b:[],nid:1});if(b.w1===b.w2||b.no===b.w1||b.no===b.w2)return false;}return true;})()'));
    t("適合的房子比不適合的容易成交，地雷會讓機會變很低",run('L=N8("realty",3);var b=hsBuyer(L);b.w1="sun";b.w2="pet";b.no="old";var A={t:["sun","pet","lift"],p:1,z:1,f:-1},B={t:["lift","mrt","kit"],p:1,z:1,f:-1},C={t:["sun","pet","old"],p:1,z:1,f:-1},x=hsOdds(L,b,A,true).p,y=hsOdds(L,b,B,true).p,z=hsOdds(L,b,C,true).p;x>y+.4&&z<x-.3'),run('[x,y,z].join()'));
    t("不知道的事不會偷偷洩漏在機率上",run('b.kn=0;hsOdds(L,b,A).p===hsOdds(L,b,B).p&&hsOdds(L,b,A).un===3&&(b.kn=3,hsOdds(L,b,A).p===x)'));
    t("喝咖啡會多知道一件事，一週一次",run('L.b=[b];b.id=900;b.kn=0;b.ch=0;hsTalk(900)===""&&b.kn===1&&hsTalk(900)!==""&&b.kn===1'));
    t("一週帶看有次數上限",run('L=N8("realty",1);while(L.b.length<6)L.b.push(hsBuyer(L));L.b.forEach(function(q){hsGo(q.id,L.h[0].id);});L.b.filter(function(q){return q.go;}).length===HSSLOT[1]'));
    t("自動配對不會一間配兩組",run('L=N8("realty",4);while(L.b.length<8)L.b.push(hsBuyer(L));while(L.h.length<9)L.h.push(hsHouse(L));hsAuto(L);var g=L.b.map(function(q){return q.go;}).filter(Boolean);g.length===HSSLOT[4]&&g.every(function(q,i){return g.indexOf(q)===i;})'));
    t("服務費收少，屋主比較多，但每件賺得少",run('L.cr=0;var a=hsNew(L),c=hsGet(L,L.h[0]);L.cr=2;a>hsNew(L)*1.8&&c<hsGet(L,L.h[0])'));
    t("代銷賣到七成拿回保證金，賣不到就沒了",run('L=N8("realty",3);function PR(s){L.pre=null;hsPreGo(1);var d=L.pre.dep;L.pre.sold=Math.round(L.pre.tot*s);L.pre.w=1;var r=chance;L.pre.fee=0;var m=G.money;hsPreWeek(L);return [L.pre,G.money-m>=d*.9];}PR(.99)[1]===true&&PR(0)[1]===false'));
    // 音樂
    run('L=N8("music",3);');t("聽越多次猜得越準",run('(function(){var a=0,b=0;for(var i=0;i<400;i++){var d=msDemo(L,L.a[0]);a+=Math.abs(d.e-d.h);msGuess(d);msGuess(d);b+=Math.abs(d.e-d.h);}return b<a*.4;})()'));
    t("好聽的歌名次比較前面，名次會往下掉",run('var a=L.a[0],d=msDemo(L,a);d.h=95;var x=msHeat(L,d,a,1,0);d.h=20;var y=msHeat(L,d,a,1,0);msRank(x)<msRank(y)&&(L.o=[{n:0,g:"pop",t:"up",a:a.id,q:80,h:80,w:0,pk:9,al:0,fd:0,one:0}],BZ.music.week(L),L.o[0].h<80)'));
    t("掉出榜外變成老歌，還是有收入",run('L.o=[];L.old=30;var i0=L.inc||0;L.a.forEach(function(q){q.f=0;});L.st=1;var ac0=L.ac["老歌的播放費"]||0;BZ.music.week(L);(L.ac["老歌的播放費"]||0)>ac0'));
    t("專輯順序有差：快、中、慢最好",run('L.d=["up","mid","slow","slow","up"].map(function(q,i){return {id:800+i,n:i,g:"pop",t:q,h:60,e:60,k:1,a:L.a[0].id};});msAlbum(L,[800,801,802]).s>msAlbum(L,[803,801,804]).s+10&&msAlbum(L,[800])===null'));
    t("專輯會用掉三首試聽帶",run('L.ab=[800,801,802];msAlGo()===""&&L.d.length===2&&L.o[0].al===1&&L.ab.length===0'));
    t("演唱會三段全對賺最多",run('function LV(good){L=N8("music",3);L.a[0].f=20000;L.o=[{n:0,g:"pop",t:"up",a:L.a[0].id,q:80,h:50,w:0,pk:9,al:0,fd:0,one:0}];var e=msShow(L.a[0].id),m=G.money;for(var i=0;i<3;i++){var a=AS8("mslive"),w=MSLIVE[a.ref.l[a.ref.i]][1],K=Object.keys(MSONG),j=K.indexOf(w);askDo(a.id,good?j:(j+1)%4);}return G.money-m;}var p=LV(1),q=LV(0);p>q*1.9&&q>0&&G.stats.msPerf===undefined'),run('p+" "+q'));
    t("歌手太低落會有事件，心情不會破表",run('L=N8("music",2);L.a[0].m=20;L.lvD=0;BZ.music.week(L);!!AS8("mslow")&&(askDo(AS8("mslow").id,0),L.a[0].m>50&&L.a[0].m<=100)'));
    // 旅行社
    run('L=N8("tour",3);var T=L.t[0];');t("排太滿會累，放休息的地方會更好玩",run('T.p="town";T.g="old";T.s=[0,4,2,1];var a=tvPlan(T);T.s=[0,3,4,2];var b=tvPlan(T);b.sc>a.sc&&a.end>b.end'),run('a.sc+" "+b.sc'));
    t("連續兩天做一樣的事會無聊",run('TVP_K.every(function(p){return TVP[p].sp.length===6&&TVP[p].sp.every(function(s){return TVKIND[s[1]];})&&TVP[p].sp.filter(function(s){return s[1]==="shop";}).length===1;})&&(T.p="hill",T.s=[0,1,2,3],T.g="solo",tvPlan(T).rep===0)'));
    t("不同客人喜歡的排法不一樣",run('var bs={};TVGRP_K.forEach(function(g){bs[tvBest({p:"sea",g:g},L,0).join()]=1;});Object.keys(bs).length>=3'),run('Object.keys(bs).join(" ")'));
    t("購物站有回扣，評價會掉",run('T.p="town";T.g="fam";T.s=[0,3,4,1];var a=tvGoal(L,T);T.s=[0,3,4,5];tvGoal(L,T)<a-8&&tvPlan(T).shop===1'));
    t("旺季人比較多，便宜人比較多，但每人賺得少",run('G.month=1;T.pr=1;var a=tvDem(L,T);G.month=7;var b=tvDem(L,T);T.pr=0;var c=tvDem(L,T),e=tvEach(L,T).rev;T.pr=1;a>b*1.4&&c>b&&e<tvEach(L,T).rev'));
    t("兩天對調，不會排到重複的地方",run('T.s=[0,1,2,3];tvSpot(T.id,0,2);T.s.join()==="2,1,0,3"&&(tvSpot(T.id,3,5),T.s.join()==="2,1,0,5")'));
    t("車子不會派超過，自動派車會用完",run('L=N8("tour",4);L.bus=5;["kyoto","snow","sea"].forEach(tvAdd);for(var i=0;i<9;i++)tvBusSet(L.t[0].id,1);var a=tvFree(L)>=0;tvAuto(L);a&&tvFree(L)>=0&&L.t.some(function(q){return q.bus>0;})'));
    t("匯率鎖住就不受影響",run('L.fx=1.2;tvLock();L.fx=.9;tvFx(L)===1.2&&(L.lk=0,tvFx(L)===.9)'));
    t("包機賣完才起飛，優惠賣得快",run('var e=tvCharter("snow"),a=tvChRate(L);L.ch.off=1;e===""&&tvChRate(L)>a*1.5&&(L.ch.w=1,tvChWeek(L),L.ch===null)'),run('e'));
    // 玩具
    run('L=N8("toy",3);');t("每種玩具都有合的主題和特色，也有不合的",run('TYK_K.every(function(k){var a=TYFIT.t[k],b=TYFIT.f[k],v=function(o){return Object.keys(o).map(function(q){return o[q];});};return Object.keys(a).every(function(q){return TYT[q];})&&Object.keys(b).every(function(q){return TYF[q];})&&Math.max.apply(null,v(a))>=10&&Math.min.apply(null,v(a))<0&&Math.max.apply(null,v(b))>=11&&Math.min.apply(null,v(b))<0;})'));
    t("試玩會講的是最不對的那一件事",run('function TT(tt,f){L.d={k:"doll",t:tt,f:f,z:0,sf:80,rd:0,say:"",wh:"",ok:0};tyTest();return L.d.wh;}TT("work","soft")==="t"&&TT("cat","change")==="f"&&TT("cat","soft")==="ok"'),run('[TT("work","soft"),TT("cat","change"),TT("cat","soft")].join()'));
    t("合的搭配比較好玩",run('tyFun({k:"doll",t:"cat",f:"soft",z:0})>tyFun({k:"doll",t:"work",f:"change",z:0})+30'));
    t("最慢的那一站決定全部，加對站才有用",run('L=N8("toy",3);L.t=[tyMake(L,{k:"blind",t:"store",f:"secret",sf:80},70)];L.mac=[4,4,4];var a=tyPlan(L);L.mac=[8,4,4];var b=tyPlan(L);L.mac=[4,8,4];var c=tyPlan(L);a.btl===1&&b.n===a.n&&c.n>a.n*1.3'),run('[a.n,b.n,c.n,a.btl].join()'));
    t("倉庫滿了會停下來",run('L.t[0].st=tyStore(L);tyPlan(L).n===0'));
    t("聖誕節賣得比平常多一倍以上，過時會賣得少",run('var x=L.t[0];x.st=0;G.month=6;var a=tyDem(L,x);G.month=12;var b=tyDem(L,x);x.w=60;b>a*2&&tyDem(L,x)<b*.6'));
    t("檢查越仔細，壞的越少",run('L.qc=0;var a=tyBadRate(L);L.qc=1;var b=tyBadRate(L);L.qc=2;a>b&&b>tyBadRate(L)'));
    K8.forEach(function(k){t(k+" 專精有效果",run('(function(){var L=N8("'+k+'",5),S=Object.keys(BIZ.'+k+'.spec);function M(s){L.spec=s;memoClear();var K="'+k+'";if(K==="realty")return hsOdds(L,L.b[0],L.h[0],true).p*1e3+hsSlots(L);if(K==="music"){L.o=[{n:0,g:"pop",t:"up",a:0,q:80,h:60,w:0,pk:9,al:0,fd:0,one:0}];var h=msHeat(L,{h:60,g:"pop"},L.a[0],3,0);BZ.music.week(L);return h*1e3+L.o[0].h;}if(K==="tour")return tvGoal(L,L.t[0])*1e3+tvSeat(L);return tyPrice(L,L.t[0])*1e3+tyCap(L,0);}return M(S[0])!==M("")&&M(S[1])!==M("");})()'));});
    K8.forEach(function(k){t(k+" 交給負責人半年不會壞",run('var L=N8("'+k+'",3,5);setLead("'+k+'",G.staff[0].id,Object.keys(LEAD_STY)[0]);D8(150);scan(G,"G",0,[]).join()===""&&!!bizL("'+k+'")'),run('scan(G,"G",0,[]).join()'));});
    t("成就都有名字和條件，條件跑得動",run('ACH_BIZ.filter(function(a){return /^n8_/.test(a[0]);}).length===12&&ACH_BIZ.every(function(a){return typeof a[3]()==="boolean";})'));
  });
  group("new8ask",function(){
    var Q={hsflaw:"realty",hsneg:"realty",hstent:"realty",msad:"music",mslow:"music",mslive:"music",tvlost:"tour",tvfly:"tour",tyrec:"toy",tyxmas:"toy",tybox:"toy"};
    run('function AR8(k,q,j){var L=N8(k,3);j=j||0;if(k==="realty"){L.rn=5;return q==="hstent"?j%HSTEN.length:{b:j%HSBUY.length,h:j%HSNAME.length,v:9000,f:j%HSFLAW.length};}if(k==="music"){L.a[0].m=20;return q==="msad"?{n:j%MSNAME.length,i:j%MSADS.length}:q==="mslow"?L.a[0].id:{a:L.a[0].id,l:[j%MSLIVE.length,(j+1)%MSLIVE.length,(j+2)%MSLIVE.length],i:j%3,ok:1,v:9000,h:0,x:200};}if(k==="tour")return q==="tvfly"?L.t[0].id:{t:L.t[0].id,i:j%TVLOST.length};L.t[0].sold=4000;L.box=2;return q==="tyrec"?L.t[0].id:null;}');
    Object.keys(Q).forEach(function(q){
      var k=Q[q],bad=[],n=run('var r=AR8("'+k+'","'+q+'"),a={id:1,line:"'+k+'",kind:"'+q+'",ref:r,until:G.day+3},x=askText(a);x.ch.length');
      t(q+" 每一種題目都有標題、說明和選項",run('(function(){for(var j=0;j<20;j++){a.ref=AR8("'+k+'","'+q+'",j);var x=askText(a);if(!x.title||!x.text||x.ch.length<2||x.ch.length>4||/undefined|NaN/.test(x.title+x.text+x.ch.map(function(y){return y.t+(y.sub||"");}).join()))return j+x.title+x.text;}return "";})()')==="",run('JSON.stringify(x)'));
      for(var j=0;j<4;j++)for(var i=0;i<n;i++){run('r=AR8("'+k+'","'+q+'",'+j+');a.ref=r;var o=askText(a).ch['+i+'];o=o?o.fn():"沒有這個選項";');if(!run('typeof o==="string"&&o.length>0&&isFinite(G.money)&&!/undefined|NaN/.test(o)'))bad.push(i+":"+run('String(o)'));run('D8(3)');if(run('scan(G,"G",0,[]).join()'))bad.push(i+" 之後數字壞掉");}
      t(q+" 每個選項都能按、按完能繼續玩",!bad.length,bad.join());
      if(["mslow","tvlost","tvfly","tyrec"].indexOf(q)>=0)t(q+" 對象不在了也不會出錯",run('N8("'+k+'",2);var y=askText({line:"'+k+'",kind:"'+q+'",ref:'+(q==="tvlost"?'{t:9999,i:0}':'9999')+'});y.ch.length>=1&&!/undefined|NaN/.test(y.title+y.text)'));
      t(q+" 交給負責人會自己處理",run('["safe","even","rush"].every(function(s){var r=AR8("'+k+'","'+q+'");setLead("'+k+'",G.staff[0].id,s in LEAD_STY?s:Object.keys(LEAD_STY)[0]);var n=G.biz.todo.length;bizAsk("'+k+'","'+q+'",r,3);return G.biz.todo.length<=n;})'));
    });
  });
  group("new8save",function(){
    K8.forEach(function(k){
      t(k+" 存檔讀檔後一模一樣",run('N8("'+k+'",3,77);D8(90);var s=serialize(),o=JSON.parse(s);o=o.g||o.G||o;var b=JSON.stringify(o.biz);G=migrate(o);JSON.stringify(G.biz)===b'));
      t(k+" 每個欄位壞掉都救得回來",run('(function(){var bad=[];N8("'+k+'",3,78);D8(40);var s=serialize(),L0=JSON.parse(JSON.stringify(bizL("'+k+'")));Object.keys(L0).forEach(function(f){[null,"壞",-5,[null,{x:1},3],{y:null}].forEach(function(v){var o=JSON.parse(s);o=o.g||o.G||o;o.biz.lines["'+k+'"][f]=v;try{G=migrate(o);G.queue=[];D8(15);var e=scan(G,"G",0,[]).join();if(e)bad.push(f+"="+JSON.stringify(v)+" "+e);}catch(x){bad.push(f+"="+JSON.stringify(v)+" "+x.message);}});});globalThis.__bad=bad.join(" | ");return __bad;})()')==="",run('__bad.slice(0,500)'));
    });
  });
  group("seat",function(){
    run('function SE(co,n,m){newGame({name:"a",color:"sun",style:"tech",diff:"normal",seed:5,co:co});G.money=m;for(var i=0;i<n;i++){var s=JSON.parse(JSON.stringify(G.staff[i%G.staff.length]));s.id=9000+i;s.name="新"+i;s.seat=null;G.staff.push(s);}memoClear();assignSeats&&assignSeats();memoClear();return seatNeed();}');
    t("沒有缺座位的時候什麼都不做",run('newGame({name:"a",color:"sun",style:"tech",diff:"normal",seed:5,co:"soft"});G.money=1e6;memoClear();var m=G.money,n0=seatNeed(),r=n0?null:seatGo();!!n0||r.put===0&&G.money===m'));
    t("有錢有地就會全部入座，錢扣得跟說的一樣",run('var a=SE("soft",6,1e6);a=typeof a==="number"?a:a.length;var p=seatPlan(),m=G.money,r=seatGo();memoClear();var b=seatNeed();b=typeof b==="number"?b:b.length;a>0&&b<a&&r.put>0&&Math.abs(m-G.money-r.cost)<2'),run('JSON.stringify([a,p,r,m-G.money])'));
    t("一直買地、一直排，60 位都坐得下，不會卡在走不到的位置",run('SE("shop",60,1e8);G.stage=5;memoClear();var lg=[],ok=1;for(var z=0;z<30&&seatNeed().length;z++){var n0=seatNeed().length,PP=seatPlan(),q;if(PP.put){var r=seatGo();lg.push(n0+">"+seatNeed().length);}else{q=seatLand();if(!q){lg.push("沒地");break;}buyYard(q.id);lg.push("買"+q.id);}memoClear();}lg.push(seatNeed().length);seatNeed().length===0||lg.indexOf("沒地")>=0'),run('lg.join(" ")'));
    t("沒錢的時候不會花到負的",run('SE("soft",6,300);seatGo();G.money>=0'));
    t("每一種公司都有完整的玩法說明",run('CO_KEYS.every(function(k){var g=COGUIDE[k];return g&&g.flow.length>=3&&g.l.length>=5&&g.tip.length>=1&&g.l.every(function(x){return x[0]&&x[1]&&(x[2]===undefined||x[2]>=1&&x[2]<=5);});})&&Object.keys(COGUIDE).length===CO_KEYS.length'),run('CO_KEYS.filter(function(k){return !COGUIDE[k];}).join()'));
    t("上市的財測沒有被玩法說明蓋掉",run('["mid","low","high"].every(function(k){return GUIDE[k]&&GUIDE[k].n&&GUIDE[k].exp>0;})'));
  });
  group("pack",function(){
    run('function PK(co){newGame({name:"a",color:"sun",style:"tech",diff:"normal",seed:9,co:co||"consult"});G.stage=3;G.money=1e8;G.queue=[];G.stats.contracts=20;memoClear();return G.pack;}function PO(p){var K=G.pack;K.off=[{p:p,s:0,v:5000,exp:G.day+21}];pkTake(p);return K.on[K.on.length-1];}function FIN(k,q){var p=jobProj(k.ref);p.qs=q*10;p.qn=10;p.left=3;finishContract(p);}');
    t("12 種整包案的流程都對得到公司，文字齊全",run('PACKS.length===12&&PACKS.every(function(P){return P.s.length>=4&&P.x&&P.fin&&P.who&&P.s.every(function(x){return (x[0]==="soft"||BIZ[x[0]])&&x[1]&&x[2];});})&&CO_KEYS.filter(function(k){return !PACKS.some(function(P){return P.s.some(function(x){return x[0]===k;});});}).join()==="vet"'),run('CO_KEYS.filter(function(k){return !PACKS.some(function(P){return P.s.some(function(x){return x[0]===k;});});}).join()'));
    t("自己做的那一段會變成真的案子",run('PK();var k=PO("cafe"),e=pkSelf(k.id),p=jobProj(k.ref);e===""&&k.st==="work"&&!!p&&p.pack===k.id&&p.client===PACK_BY.cafe.who&&!p.hid&&!p.chg'),run('e'));
    t("做完會到下一段，品質會影響下一段",run('FIN(k,90);k.i===1&&k.st==="pick"&&pkPrev(k)===.9&&(k.q[0]=30,pkPrev(k)===1.15)'));
    t("沒有的事業不能自己做，可以轉包",run('var e=pkSelf(k.id),m=G.money,f=pkOut(k.id);e!==""&&f===""&&m-G.money===pkOutCost(k)&&(k.end=G.day,KDAY.length>0&&own(function(){KDAY.forEach(function(g){g(true);});}),k.i===2)'),run('e+f+k.i'));
    t("全部做完會拿到錢、信任，並掛上作品牆",run('PK();k=PO("cafe");var w=G.pack.wall.length,m=G.money;for(var i=0;i<PACK_BY.cafe.s.length;i++)pkStep(k,80,true,0);G.pack.on.length===0&&G.pack.wall.length===w+1&&G.stats.packAll===1&&G.money-m===round100(5000*6*.15)&&clientBy(PACK_BY.cafe.who).trust>40'),run('G.money-m'));
    t("放著不管會自己開始，不會卡住",run('PK();k=PO("oldinn");G.staff.forEach(function(s){s.fat=0;});D8(40);k.i>0||k.st!=="pick"||G.pack.on.indexOf(k)<0'));
    t("案子沒做完，整包案會停下來",run('PK();k=PO("cafe");pkSelf(k.id);G.projects=[];D8(1);G.pack.on.length===0'));
    t("分潤：先拿四成，之後每月收錢，最多三年",run('PK("soft");addOffer(0);var o=G.offers[G.offers.length-1];o.pitch=o.rush=o.ser=undefined;o.bid=0;o.shc=1;o.pay=10000;pkShare(o.id);var id=o.id,e=acceptOffer(id),p=jobProj(id);e===""&&p.pay===4000&&(p.qs=700,p.qn=10,finishContract(p),G.pack.sh.length===1&&G.pack.sh[0].cut===6000)'),run('JSON.stringify([e,p.pay,G.pack.sh])'));
    t("分潤長期平均比一次拿多一點，但是有風險",run('(function(){var s=0,z=0,N=600;for(var i=0;i<N;i++){G.pack.sh=[];pkShareNew({client:"a",name:"b",pay:4000,minQ:40},50);var S=G.pack.sh[0];for(var j=0;j<40&&G.pack.sh.length;j++)pkShareMonth();s+=S.got;if(S.got<3000)z++;}globalThis.__s=[s/N,z/N];return s/N>6000&&s/N<11500&&z/N>.15&&z/N<.45;})()'),run('__s.join()'));
    t("轉包出去：賺差價，品質不好客戶會生氣",run('PK();function SB(q){addOffer(0);var o=G.offers[G.offers.length-1];["pitch","rush","ser"].forEach(function(x){delete o[x];});o.bid=0;o.minQ=50;o.pay=10000;G.pack.sub=[];var e=pkSub(o.id,1),u=G.pack.sub[0],m=G.money;u.q=q;u.end=G.day;pkSubDay();return [e,G.money-m,clientBy(o.client).trust];}var a=SB(90),b=SB(20);a[0]===""&&a[1]===10000&&b[1]===6000&&b[2]<a[2]'),run('JSON.stringify([a,b])'));
    t("轉包有件數上限",run('for(var i=0;i<9;i++){addOffer(0);var o=G.offers[G.offers.length-1];["pitch","rush","ser"].forEach(function(x){delete o[x];});o.bid=0;pkSub(o.id,0);}G.pack.sub.length===pkSubMax()'));
    t("一起做：工作和報酬都會變少，對方的品質會影響",run('PK();G.stage=4;own(function(){_jAdd(2);});var o=G.offers[G.offers.length-1];o.bid=0;delete o.pitch;var y=o.pay,n=Object.keys(o.need)[0],w=o.need[n],e=pkJoin(o.id);e===""&&o.pay<y*.7&&o.need[n]<w*.7&&projQuality({qs:900,qn:10,join:o.join,jp:"cheap"})<90'),run('e'));
    t("公益案：沒有錢，但是形象會變好",run('PK();pkPubNew();var i=G.pack.pub,e=pkPubGo(i),p=G.projects[G.projects.length-1],m=G.money,s=G.bdim.soc;p.qs=700;p.qn=10;finishContract(p);e===""&&G.money===m&&G.bdim.soc>s&&G.pack.pubs[0]===i&&G.pack.wall[0].k==="pub"'),run('e+(G.money-m)'));
    t("每一件公益案每種公司都接得了",run('CO_KEYS.every(function(k){PK(k);return PUBS.every(function(P){G.projects=[];return pkPubGo(P[0])==="";});})'));
    t("作品牆最多 60 件，整包案不會被擠掉",run('PK();pkWall({n:"整",c:"甲",b:"soft",q:80,k:"pack",t:""});for(var i=0;i<90;i++)pkWall({n:"案"+i,c:"甲",b:"soft",q:80,k:"job",t:""});G.pack.wall.length===60&&G.pack.wall.some(function(w){return w.k==="pack";})'));
    t("客戶會介紹朋友，做壞了介紹人會失望",run('PK();var c=addClient("老朋友",0);c.trust=95;for(var i=0;i<60&&!Object.keys(G.pack.net).length;i++){G.offers=[];pkIntro({client:"老朋友",minQ:30,size:0,tpl:"site"},80,0);}var n=Object.keys(G.pack.net)[0],a=clientBy("老朋友").trust;pkIntro({client:n,minQ:60,size:0},20,0);!!n&&clientBy("老朋友").trust<a'));
    t("成就條件都跑得動",run('PK();KACH.filter(function(a){return /^pk_/.test(a[0]);}).every(function(a){return typeof a[3]()==="boolean";})'));
  });
  group("packsave",function(){
    t("存檔讀檔後一模一樣",run('PK=function(){newGame({name:"a",color:"sun",style:"tech",diff:"normal",seed:9,co:"consult"});G.stage=3;G.money=1e8;G.queue=[];G.stats.contracts=20;memoClear();};PK();G.pack.off=[{p:"cafe",s:0,v:5000,exp:G.day+21},{p:"town",s:0,v:5000,exp:G.day+21}];pkTake("cafe");pkSelf(G.pack.on[0].id);pkWall({n:"a",c:"b",b:"soft",q:80,k:"job",t:"c"});D8(12);var s=serialize(),o=JSON.parse(s);o=o.g||o.G||o;var b=JSON.stringify(o.pack);G=migrate(o);JSON.stringify(G.pack)===b'));
    t("每個欄位壞掉都救得回來",run('(function(){var bad=[],s=serialize(),P0=JSON.parse(JSON.stringify(G.pack));Object.keys(P0).forEach(function(f){[null,"壞",-5,[null,{x:1},3],{y:null}].forEach(function(v){var o=JSON.parse(s);o=o.g||o.G||o;o.pack[f]=v;try{G=migrate(o);G.queue=[];D8(30);var e=scan(G,"G",0,[]).join();if(e)bad.push(f+"="+JSON.stringify(v)+" "+e);}catch(x){bad.push(f+"="+JSON.stringify(v)+" "+x.message);}});});globalThis.__bad=bad.join(" | ");return __bad;})()')==="",run('__bad.slice(0,500)'));
  });
};
