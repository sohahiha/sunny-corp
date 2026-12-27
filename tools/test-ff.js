/* 餐飲和農場左邊分頁的規則測試（data-ff.js、sys-ff.js、sys-ff2.js），由 test.js 載入。組別：ff */
module.exports=function(group,t,boot){
  group("ff",function(){
    var A=boot(),q=A.q;
    q('var L,X,b0,e0,k0;function A7(){L=v2L(v2co());X=L.ff;memoClear();}function N(k){NG(k);BUILD(k);indOpen(k);G.money=5e6;DAYS(3);A7();}function KEEP(n){for(var i=0;i<n;i++){L.rv=85;G.money=5e6;DAYS(1);A7();}}');
    ["food","farm"].forEach(function(k){
      var nm=k==="food"?"餐飲":"農場";q('N("'+k+'");k0="'+k+'"');
      t(nm+"：只有自己有這些欄位，附近有七家同業",q('!!X&&X.nb.length===7&&(function(){NG("inn");return !v2L("inn").ff&&!ffL();})()'));q('N(k0)');
      t(nm+"：每一項內容用到的效果都有名字",q('var D=FF[k0],bad=[];function ck(e,n){Object.keys(e).forEach(function(f){if(!FFT[f])bad.push(n+":"+f);});}["tree","mk","ct","tag","mv","ac"].forEach(function(s){if(D[s])Object.keys(D[s]).forEach(function(i){ck(D[s][i].e,s+"."+i);});});Object.keys(D.su).forEach(function(s){D.su[s].o.forEach(function(o){ck(o[3],s);});});bad.length===0'),q('bad.join()'));
      t(nm+"：升級一路做完，前面沒做就不能跳",q('var D=FF[k0].tree,K=Object.keys(D),jump=K.filter(function(i){return D[i].need;}).every(function(i){return !!ffTreeBlock(L,i);});K.forEach(function(i){X.pt=9999;G.money=5e6;ffTreeGo(i);A7();});jump&&K.length===20&&K.every(function(i){return X.done[i];})&&!X.cur'),q('JSON.stringify(X.done)'));
      t(nm+"：四個分支各有五項",q('Object.keys(FF[k0].br).every(function(b){return Object.keys(FF[k0].tree).filter(function(i){return FF[k0].tree[i].b===b;}).length===5;})'));
      q('N(k0)');t(nm+"：意見或紀錄每天會變多，夠了就自己完成",q('var p0=X.pt;DAYS(5);A7();var up=X.pt>p0;ffTreeGo(Object.keys(FF[k0].tree)[0])===""&&!!X.cur&&(X.pt=60,DAYS(1),A7(),!X.cur&&Object.keys(X.done).length===1)&&up'),q('X.pt+" "+X.cur'));
      t(nm+"：商標 28 天後登記好",q('ffMkGo("name")===""&&!!ffMkBlock(L,"name")&&!ffMk(L,"name")&&(DAYS(29),A7(),ffMk(L,"name"))'));
      t(nm+"：換供應商、談價錢，成本跟著變",q('var s=Object.keys(FF[k0].su)[0],c1=ffSu(s);ffSuSet(s,2);var c2=ffSu(s);for(var i=0;i<40;i++){X.nd[s]=-99;ffNeg(s);}c2>c1&&ffSu(s)<c2&&X.ne[s]<=.15&&ffNegBlock(L,s)!==""'));
      t(nm+"：定位要隔 84 天才能再換",q('var g=Object.keys(FF[k0].tag);ffTagGo(g[1])===""&&X.tag===g[1]&&/84/.test(ffTagGo(g[2]))'));
      t(nm+"：競爭手段有期限也要休息",q('var m=Object.keys(FF[k0].mv).filter(function(m){return !FF[k0].mv[m].need;}),M=FF[k0].mv;m.length>=3&&m.every(function(i){G.money=5e6;return ffMvGo(i)===""&&X.mv[i]>G.day;})&&(DAYS(30),A7(),m.every(function(i){return !(X.mv[i]>G.day)&&(M[i].cd<=30||/休息/.test(ffMvBlock(L,i)));}))'),q('JSON.stringify(X.mv)'));
      t(nm+"：去看同業、請客、約定都有條件",q('X.nb[0].seen=-99;X.nb[0].rel=0;L.rv=70;var n0=X.pt;ffNaGo(0,"look")===""&&X.pt===n0+6&&!!ffNaBlock(L,X.nb[0],"look")&&!!ffNaBlock(L,X.nb[0],"pact")&&(X.nb[0].rel=40,ffNaGo(0,"pact")===""&&X.nb[0].pact===12)'));
      t(nm+"：評價高又便宜比較吸引人，同業降價會被搶走一點，差距有上下限",q('L.rv=85;var h=ffRival(L);L.rv=35;var l=ffRival(L);L.rv=62;var m=ffRival(L);X.nb.forEach(function(b){b.war=3;});var w=ffRival(L);X.nb.forEach(function(b){b.war=0;});h>m&&m>l&&w<=m&&h<=1.08&&l>=.9'),q('[h,m,l,w].join()'));
      t(nm+"：客人給分的五個分項都在範圍裡",q('var d=ffDims(L);d.length===5&&d.every(function(x){return x[1]>=5&&x[1]<=99&&x[2];})'));
      t(nm+"：後期升級改看商標和認證",q('var tx=[].concat.apply([],STAGES.map(function(_,i){return stageReqs(i).map(function(x){return x.t;});})).join();!/專利|產業標準/.test(tx)&&/商標/.test(tx)&&/認證/.test(tx)'),q('tx'));
      t(nm+"：年度目標沒有產品、研究、專利",q('var ok=true;for(var i=0;i<30;i++){makeYearGoals();ok=ok&&G.yearGoals.every(function(o){var p=yearProgress(o);return !/^(yscore|yres|ypat)$/.test(o.k)&&isFinite(p[0])&&isFinite(p[1]);})&&new Set(G.yearGoals.map(function(o){return o.k;})).size===G.yearGoals.length;}ok'),q('JSON.stringify(G.yearGoals)'));
      t(nm+"：成就換成自己的，做產品的不列出來",q('Object.keys(IHACH).every(function(i){return !!FFACH[k0][i];})&&Object.keys(FFACH[k0]).every(function(i){return ACH.some(function(a){return a[0]===i;})&&(FFACH[k0][i][2](L),true);})&&!ihAchList().some(function(a){return /(^|[^農])產品|專利|研究/.test(ihT(a[1])+"。"+ihT(a[2]));})'),q('ihAchList().filter(function(a){return /(^|[^農])產品|專利|研究/.test(ihT(a[1])+"。"+ihT(a[2]));}).map(function(a){return a[0]+ihT(a[2]);}).join()'));
      t(nm+"：結局只列自己的",q('var e=ihEndList().map(function(x){return x.id;}).join();!/ih_|standard|change|legendp/.test(e)&&(k0==="food"?/fd_/.test(e)&&!/fa_/.test(e):/fa_/.test(e)&&!/fd_/.test(e))'),q('e'));
      t(nm+"：評分和顧問都算得出來，沒有軟體的說法",q('var s=scoreParts(),a=advisors();s.every(function(x){return isFinite(x[1]);})&&!/產品長|研究長|產品口碑/.test(s.concat(a.map(function(x){return [x.who,x.t];})).join())'),q('s.join("|")+a.map(function(x){return x.who+x.t;}).join("|")'));
      t(nm+"：開新品牌或收購，會多一個子品牌，不是產品",q('G.stage=6;G.money=5e8;var n=G.subs.length,p=G.products.length;var it={};G.products.push(it={id:G.nextId=(G.nextId||1)+1,name:"x",cat:"web",score:7,rev:0});G.stats.products++;ihToSub(it,1e5,"inno");G.subs.length===n+1&&G.products.length===p&&!/undefined/.test(ihBrandName("web"))'),q('ihBrandName("web")'));
      t(nm+"：海外分店看現在一天的收入",q('DAYS(3);A7();var m=ihNightly();G.world.sg={mode:"online",brand:30,loc:40,users:0};var x=marketTarget("sg");delete G.world.sg;m>0&&x.u>0&&x.r>0&&isFinite(x.u+x.r)'),q('ihNightly()'));
      q('N(k0)');t(nm+"：存檔讀回來，接下來每天都一樣",q('ffTreeGo(Object.keys(FF[k0].tree)[0]);ffMkGo("logo");ffMvGo(Object.keys(FF[k0].mv)[0]);var a=serialize();DAYS(20);var x=G.money+"|"+JSON.stringify(v2L(k0));applySave(a);DAYS(20);x===G.money+"|"+JSON.stringify(v2L(k0))'));
      t(nm+"：沒有這些欄位的舊存檔讀得進來",q('var o=JSON.parse(serialize());delete (o.g||o).biz.lines[k0].ff;applySave(JSON.stringify(o));A7();DAYS(30);A7();X.nb.length>=4&&X.pt>0&&!BADNUM()'));
      t(nm+"：壞掉的欄位會自己修好",q('var o=JSON.parse(serialize()),z=(o.g||o).biz.lines[k0];z.ff={pt:null,cur:"zz",done:{zz:1},mk:[{k:"name"},5,{k:"name"},{k:"no"}],ct:{zz:3},nb:[{n:"甲"},3],su:{ing:9,sd:9},tag:"q",mv:{zz:1},gd:[{k:"rice",st:"?"},{k:"box"},7],heat:"x",ig:{meat:"a"},ac:{bento:3,zz:{}},raw:-5,pf:"a",cr:{tomato:3},nn:[1]};applySave(JSON.stringify(o));A7();DAYS(10);A7();X.mk.length===1&&!X.cur&&X.tag==="none"&&X.raw>=0&&!BADNUM()&&isFinite(ffRival(L))'),q('JSON.stringify(X).slice(0,400)'));
    });
    q('N("food")');
    t("招牌菜：要先在菜單上，研發完試賣兩週，再決定",q('var o=Object.keys(DISH).filter(function(k){return L.menu.indexOf(k)<0;})[0];!!ffGdBlock(L,o,1)&&ffGdGo(L.menu[0],1)===""&&X.gd[0].st==="prep"&&(DAYS(10),A7(),X.gd[0].st==="trial")&&(DAYS(15),A7(),G.biz.todo.some(function(a){return a.kind==="fftrial";}))'),q('JSON.stringify(X.gd)'));
    t("推出招牌菜，客人變多；從菜單拿掉就沒有效果",q('var w0=ffE("want");askDo(G.biz.todo.filter(function(a){return a.kind==="fftrial";})[0].id,0);A7();var w1=ffE("want"),m=L.menu;X.gd[0].st==="live"&&w1>w0&&(L.menu=m.slice(1),memoClear(),ffE("want")===w0)&&(L.menu=m,true)'));
    t("外送平台：抽成跟著合約變，錢真的少付",q('ffSuSet("dli",0);A7();var a=ffCut(L);ffSuSet("dli",2);A7();a===.22&&ffCut(L)===.36'));
    t("食材價格：平均接近原價，漲價會讓成本變高",q('var a=ffIng(L);FFING_KEYS.forEach(function(g){X.ig[g]=1.3;});A7();var hi=foodRatio(L);FFING_KEYS.forEach(function(g){X.ig[g]=1;});A7();var lo=foodRatio(L);Math.abs(a-1)<.25&&Math.abs(hi/lo-1.3)<.001'));
    t("食材價格跑五年，不會越來越貴",q('var s=0,n=0;for(var i=0;i<260;i++){ffIngWeek(L);FFING_KEYS.forEach(function(g){s+=X.ig[g];n++;});}Math.abs(s/n-1)<.08'),q('s/n'));
    t("客群比例加起來是 1，菜單合不合口味只影響一點點",q('[false,true].every(function(w){var s=ffShare(w);return Math.abs(sum(FFSEG_KEYS,function(k){return s[k];})-1)<1e-9&&ffFit(L,w)>=.94&&ffFit(L,w)<=1.07;})'));
    t("排隊熱度：評分好又坐不下才會變熱，會慢慢退",q('X.heat=0;L.rv=80;L.t.lost=40;ffHeatDay(L);var a=X.heat;L.t.lost=0;ffHeatDay(L);a>0&&X.heat<a&&(X.heat=80,ffHeatW(L)>1.05)'));
    t("外送排名在 1 到 80 名，衝排名會往前",q('X.heat=0;delete X.mv.plat;var a=ffPlatRank(L);X.mv.plat=G.day+9;var b=ffPlatRank(L);delete X.mv.plat;a>=1&&a<=80&&b<a'));
    q('N("food");L.rv=85;');t("食安認證：條件做到才能申請，做不到會說",q('!!ffCtGo("clean")&&(licGo("hyg"),X.done.temp=1,KEEP(20),e0=ffCtGo("clean"),e0==="")&&(KEEP(15),!!X.ct.clean)'),q('e0+JSON.stringify(X.ctW)+JSON.stringify(X.ct)+FF.food.ct.clean.get(L).join()'));
    q('N("farm")');
    t("收成會留下加工原料和作物成績，收進冷藏也算",q('L.f.forEach(function(f){if(f.c){f.g=1;f.st="ripe";}});X.raw=0;var r0=faRipe(L).length;faAll(L);A7();r0>0&&X.raw>0&&Object.keys(X.cr).length>0&&G.stats.ffKg>0'),q('r0+" "+X.raw'));
    t("加工品吃原料賺錢，沒有原料就沒有收入",q('e0=ffGdGo("box",1);var ok=e0===""||/包裝場/.test(e0);X.gd=[{k:"pick",st:"live",d:G.day,q:70,n:0,ln:0,v:0}];FF.farm.gd.pick.need=null;X.raw=500;var m=G.money;ffGdDay(L);var a=G.money-m;X.raw=0;m=G.money;ffGdDay(L);ok&&a>0&&G.money===m'),q('e0+" "+a'));
    t("搶通路客戶：評價不夠談不了，搶到每週有收入，品質差會走掉",q('L.rv=40;!!ffAcGo("bento")&&(function(){for(var i=0;i<30&&!ffAcHold(L,"bento");i++){L.rv=90;G.money=5e6;delete X.ac.bento;memoClear();ffAcGo("bento");}return ffAcHold(L,"bento");})()&&(L.f.forEach(function(f){f.c=f.c||"cabbage";}),b0=G.money,ffAcWeek(L),G.money>b0)&&(function(){for(var i=0;i<60&&ffAcHold(L,"bento");i++){L.rv=20;ffAcWeek(L);}return !ffAcHold(L,"bento");})()'));
    t("通路讓農場吃得下更多田的貨",q('X.ac={};A7();var a=fmRoom(L);X.ac.mart={o:80,w:1,l:0};A7();fmRoom(L)===a+4'));
    t("契作農家：事業 2 級以後才有，每週有收入",q('X.ac={};L.lv=1;!!ffPfGo()&&(L.lv=3,G.money=5e6,ffPfGo()==="")&&X.pf===1&&ffPfPay(L)>0&&!!ffPfBlock(L)&&(ffPfOff(),X.pf===0)'));
    /* 用語 */
    ["food","farm"].forEach(function(k){
      q('N("'+k+'")');
      t(k+"：軟體公司的說法都換掉",q('var tx=["推出評分 7.0 以上的產品","放辦公桌","進行中的專案","外包案邀約","海外市場喜歡手機遊戲","產品創新者","小燈泡軟體","內部創業","工程師"].map(ihT).join("|");!/(^|[^農])產品|專案|外包|辦公桌|遊戲|軟體/.test(tx)'),q('tx'));
      t(k+"：公司名字和員工名字不換，換過的字不會再換一次",q('G.name="專案產品公司";_ihC=Object.create(null);ihT("專案產品公司")==="專案產品公司"&&WDT[wdKey()].word.every(function(p){return ihWord(p[1])===p[1]||ihWord(ihWord(p[1]))===ihWord(p[1]);})'),q('WDT[wdKey()].word.filter(function(p){return ihWord(ihWord(p[1]))!==ihWord(p[1]);}).slice(0,5).join("|")'));
      t(k+"：沒有旅宿的字",q('WDT[wdKey()].word.every(function(p){return !/旅宿|住客|客房|房務|住房|分館|館舍/.test(p[1]);})'),q('WDT[wdKey()].word.filter(function(p){return /旅宿|住客|客房|房務|住房|分館|館舍/.test(p[1]);}).slice(0,9).join("|")'));
    });
    /* 商戰和應徵 */
    ["food","farm"].forEach(function(k){
      q('N("'+k+'")');
      t(k+"：用不到的職位不會來應徵",q('var r=openRoles();r.length>=5&&r.indexOf("wrk")<0&&r.indexOf("crew")<0'),q('openRoles().join()'));
      t(k+"：開張以後能比品質，試賣準備也能用",q('G.stage=3;G.money=5e6;typeBlock("prod")===""&&prepAdd("ver")===""'),q('typeBlock("prod")'));
      t(k+"：評分越高實力越強，自己的員工算得上戰力，算完名單有換回來",q('var ro=JSON.stringify(WTYPE);L.rv=40;memoClear();var a=myComp("prod","c1").prod;L.rv=90;memoClear();var c=myComp("prod","c1");c.prod>a+20&&c.prod<=99&&warTeam("prod").length>0&&JSON.stringify(WTYPE)===ro'),q('a+" "+c.prod+" "+c.team'));
      t(k+"：打一場品質對決，從開打到領獎都不會壞",q('G.money=9e6;G.stats.contracts=5;var n9=0,w9=W(),k9=WREG_KEYS.filter(function(x){return regLv(x)===1&&!regBlock(x);})[0],e9=enterReg(k9),f9=respawn(k9);w9.cd=0;f9.cd=0;memoClear();e9+=warStart({reg:k9,foe:f9.id,type:"prod",main:"care",bud:1});while(G.war.cur&&n9++<20){if(G.war.cur.ev){if(warEvent(0).indexOf("ok")!==0)warEvent(1);continue;}var v9=warAdvice(G.war.cur,0);if(warRound(v9[0],null)&&warRound("soc",null))warRetreat();}e9===""&&n9>0&&!G.war.cur&&G.queue.some(function(x){return x.type==="wend";})&&(DAYS(20),!BADNUM())'),q('e9+" "+n9'));
    });
    t("開了軟體事業線就變回原本的字",q('N("food");var a=ihT("外包案邀約");G.biz.on=G.biz.on;var s=swOn;swOn=function(){return true;};var b=ihT("外包案邀約");swOn=s;a!=="外包案邀約"&&b==="外包案邀約"'),q('a+b'));
  });
};
