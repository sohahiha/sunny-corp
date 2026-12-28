/* AI 公司的專屬框架（階段 1），由 test.js 載入。組別：ai1（規則）、ai2（模型工坊）、aisave（舊存檔）、aisim（電腦玩家，可分片） */
module.exports=function(group,t,boot){
  group("ai1",function(){
    var A=boot(),q=A.q;q('var L;function CL(n,fm){L.live=[];for(var i=0;i<n;i++)L.live.push({c:"客"+i,n:"客服機器人",fee:300+i*70,u:4,m:0,t:["ai_bot","ai_doc","ai_see"][i%3],e:0,sat:90,d:G.day,fm:fm,g:1,um:1,b:[0,0,0,0,0]});}'+
      'function AI(st){NG("aico");L=bizL("aico");G.money=5e6;G.stage=st||0;memoClear();}function OKB(B){var s=sum(B.l,function(x){return x.f+x.u+x.s+x.o-x.k;})+(B.rest?B.rest[1]:0);return s===B.t&&B.got===B.t+sum(B.add,function(a){return a[1];});}AI();');
    t("開局就是 AI 公司，不做軟體產品",q('aiCo()&&aiOnly()&&!swOn()&&!v2co()&&!wdKey()&&wdWord()==="aico"&&!startProduct({cat:"tool"})&&G.products.length===0'));
    t("起手團隊是 AI 工程師、工程師、設計師，租來的模型已經在用",q('G.staff.map(function(s){return s.role;}).sort().join()==="des,eng,mle"&&L.use===0&&aiMainName(L)==="租來的模型"'));
    t("案子池只有 AI 案",q('var bad=[];for(var i=0;i<300;i++){G.offers=[];addOffer(i%4);G.offers.forEach(function(o){if(o.biz!=="aico"||!AIKIND[o.tpl])bad.push(o.tpl);});}!bad.length'),q('bad.slice(0,8).join()'));
    /* 三種收費：月結真的照算，明細加起來就是入帳的錢 */
    [0,1,2].forEach(function(fm){
      q('AI(1);L.lv=3;CL(6,'+fm+');L.fm='+fm+';var g0=L.live.map(aiUseQ);for(var i=0;i<28;i++)aiMeter(L);var x=L.live.map(aiBillOf),um=L.live.map(function(c){return c.b[4]*aiUnitP(c);}),m0=G.fin?0:0;aiMonthBill(L);');
      t("收費 "+fm+"：明細加總等於入帳",q('OKB(L.bill)&&L.bill.n===6&&L.bill.got>0'),q('JSON.stringify(L.bill)'));
      t("收費 "+fm+"：算法對",q(fm===0?'x.every(function(b,i){return b.f===300+i*70&&!b.u&&!b.s&&b.a===b.f;})':fm===1?'x.every(function(b,i){return !b.f&&!b.s&&Math.abs(b.u-um[i])<=1&&b.a===b.u;})':'x.every(function(b,i){return !b.f&&!b.u&&Math.abs(b.s-.8*(300+i*70))<=1&&b.o>=0;})'),q('JSON.stringify(x)'));
    });
    t("照用量：客戶用兩倍，帳單就是兩倍",q('AI(1);L.lv=3;CL(1,1);L.fm=1;L.live[0].b=[0,100,0,0,100];var a=aiBillOf(L.live[0]).a;L.live[0].b=[0,200,0,0,200];aiBillOf(L.live[0]).a===a*2&&a===100*aiUnitP(L.live[0])'));
    t("月中換收費，現在的客戶一起換，前面照舊",q('AI(1);L.lv=3;CL(2,0);for(var i=0;i<14;i++)aiMeter(L);var e=aiFm(1);for(var i=0;i<14;i++)aiMeter(L);var b=aiBillOf(L.live[0]);!e&&b.f===150&&b.u>0&&L.live.every(function(c){return c.fm===1;})'),q('JSON.stringify(b)'));
    t("滿意度太低會少收，寫在明細裡",q('AI(1);CL(1,0);for(var i=0;i<28;i++)aiMeter(L);L.live[0].sat=30;var b=aiBillOf(L.live[0]);b.f===300&&b.k===150&&b.a===150'));
    t("真的跑一個月，帳目和明細一樣",q('AI(1);CL(8,1);L.fm=1;var m=G.month;for(var i=0;i<40&&G.month===m;i++)DAYS(1);!!L.bill&&L.bill.n>=6&&OKB(L.bill)'),q('JSON.stringify(L.bill)'));
    /* 接案當下就看得到抽成後實收 */
    t("接案前算的實收，就是接下來專案的案款",q('var r=[];["std","dep","mile","maint","ip"].forEach(function(tm){AI(1);G.offers=[];addOffer(0);var o=G.offers[0];if((TERMS[tm].min||0)<=o.size)o.term=tm;var Q=aiQuote(o.pay,o.term);acceptOffer(o.id);var p=G.projects[G.projects.length-1];if(!p||p.al!==Q.l||p.ac!==Q.c||p.pay!==Q.n)r.push(tm+":"+JSON.stringify(Q)+JSON.stringify(p&&[p.al,p.ac,p.pay]));});!r.length'),q('r.join()'));
    t("租模型抽兩成，自家模型不抽",q('var Q=aiQuote(3200);Q.l===3200&&Q.c===640&&Q.n===2560&&aiCut(3200,7)===0'));
    /* 用語 */
    t("換過的字不會再被換一次",q('var z=WDT.aico.word.filter(function(p){return ihWord(p[1],"aico")!==p[1];}).map(function(p){return p[1];});!z.length'),q('z.join()'));
    t("研發名稱、種類、分頁都換了",q('AI();ihT(RESEARCH.agile.name)===AIRES.agile.n&&AIRES_KEYS.every(function(k){return ihT("研究完成：「"+RESEARCH[k].name+"」").indexOf(AIRES[k].n)>=0;})&&ihT(CATS.game.name)===AICAT.game[0]&&ihT("外包案邀約")==="AI 案邀約"'));
    t("年度目標、季度任務、成就、結局沒有軟體產品",q('var bad=[];for(var s=0;s<5;s++){AI(s);L.lv=1+s;for(var i=0;i<12;i++){G.objectives=[];makeObjectives();makeYearGoals();G.objectives.concat(G.yearGoals).forEach(function(o){if(/產品|使用者|評分/.test(ihT(o.t)))bad.push(o.t);});}}ACH.forEach(function(a){if(!aiAchHide(a[0])&&/產品|使用者|App/.test(ihT(a[2])))bad.push(ihT(a[2]));});aiEndList().forEach(function(e){if(/產品/.test(ihT(e.name+(e.desc||""))))bad.push(e.name);});!bad.length'),q('bad.slice(0,6).join()'));
    /* 分開：其他行業和加開軟體的 AI 公司 */
    t("加開軟體事業線以後，軟體內容回來",q('AI(3);G.rep=90;var n=PLOT_KEYS.length;G.biz.sw=1;memoClear();!aiOnly()&&aiCo()&&swOn()&&wdWord()===""&&CONTRACT_TYPES.some(function(x){return !x.biz&&!x.ai2&&tplOpen(x);})'));
    t("其他行業沒有受影響",q('var r=[];Object.keys(BIZ).concat(["soft"]).forEach(function(k){if(k==="aico")return;NG(k);if(aiCo()||aiOnly()||wdWord()!==wdKey()||CONTRACT_TYPES.some(function(x){return x.ai2&&tplOpen(x);}))r.push(k);});!r.length'),q('r.join()'));
    t("軟體公司加開 AI 線：收費一樣按用量，軟體照舊",q('NG("soft");G.money=1e7;G.stage=2;G.rep=90;memoClear();var oe=openLine("aico");L=bizL("aico");CL(3,1);L.fm=1;for(var i=0;i<28;i++)aiMeter(L);aiMonthBill(L);!aiOnly()&&swOn()&&OKB(L.bill)&&L.bill.l[0].u>0'),q('String(oe)'));
    t("同一個種子跑兩次結果一樣",q('function RR(){NG("aico",9);DAYS(45);return serialize().replace(/"(t|at|time|saved)":\\d+/g,"").length+"|"+G.money+"|"+G.staff.length;}RR()===RR()'));
    t("劇本「算力寒冬」也用 AI 公司的內容",q('newGame({name:"a",color:"sun",style:"tech",diff:"normal",seed:19,scen:"gpucold"});G.started=true;aiOnly()&&G.biz.aiv===1&&!G.yearGoals.concat(G.objectives).some(function(o){return o.k==="yscore"||o.k==="score"||o.k==="users";})'));
    t("數字都正常",q('AI(2);L.lv=3;CL(12,2);L.fm=2;L.racks=4;DAYS(100);!BADNUM()'),q('BADNUM()'));
  });
  group("ai2",function(){
    var A=boot(),q=A.q;q('var L;function AI(st,lv){NG("aico");L=bizL("aico");G.money=5e6;G.stage=st||0;L.lv=lv||3;L.racks=2;L.split=[0,100,0];memoClear();}function CL(n,t,m){for(var i=0;i<n;i++)L.live.push({c:"客"+i,n:"客服機器人",fee:300,u:4,m:m||0,t:t||"ai_bot",e:.06,sat:90,d:G.day,fm:0,g:1,um:1,b:[0,0,0,0,0]});}'+
      'function TR(k,d,o){var e=trainStart(k,"lang",d,o);if(e)return e;var T=L.train;T.ev=[];T.pw=0;T.d=T.n;aiTrainDay(L);return L.models[L.models.length-1];}function SUM(m){return Math.abs(m.rp.e+sum(m.rp.why,function(x){return x[1];})-m.cap)<.051;}function ASKS(k){return G.biz.todo.filter(function(a){return a.kind===k;});}');
    /* 取名和版本 */
    t("自己取名，同一個名字再練，版本自動加一",q('AI();var a=TR("ft","buy",{nm:"小橘"}),b=TR("ft","buy",{nm:"小橘"}),c=TR("ft","buy",{nm:"大福"});a.n==="小橘-1"&&b.n==="小橘-2"&&c.n==="大福-1"&&L.nm==="大福"'),q('JSON.stringify(L.models.map(function(m){return m.n;}))'));
    t("名字裡的特殊符號會拿掉，太長會剪短，空的不能開始",q('AI();aiNm("<b>貓\\"\'&-1</b>")==="b貓1/b"&&aiNm("一二三四五六七八九十").length===8&&trainBlock("ft","buy",{nm:"  "})==="先幫模型取一個名字"'),q('aiNm("<b>貓\\"\'&-1</b>")'));
    t("改名：公司史、故事、成就、版本一起改",q('AI();var m=TR("ft","buy",{nm:"小橘"});G.saga.l.aico={st:1,p:[0],v:2,ask:0,day:G.day,due:G.day+9,n:0,did:[],end:"",y:0};aiSagaKeep(L);L.am.first_p="小橘-1";var e=aiRename("小橘","阿虎");!e&&m.n==="阿虎-1"&&SAGA.aico.name==="阿虎"&&G.chron.some(function(c){return c.t.indexOf("「阿虎-1」")>=0;})&&!G.chron.some(function(c){return c.t.indexOf("小橘")>=0;})&&L.am.first_p==="阿虎-1"&&aiVer(L,"阿虎")===1'),q('SAGA.aico.name+JSON.stringify(L.vn)'));
    t("不能改成已經有的名字",q('AI();TR("ft","buy",{nm:"小橘"});TR("ft","buy",{nm:"大福"});/已經有/.test(aiRename("小橘","大福"))'));
    /* 規格真的有用 */
    t("事業等級：小型、中型 1 級，大型 2 級，旗艦 4 級",q('AI(0,1);!trainBlock("s","buy")&&!trainBlock("m","buy")&&/2 級/.test(trainBlock("l","buy"))&&(L.lv=2,!trainBlock("l","buy"))&&/4 級/.test(trainBlock("x","buy"))&&(L.lv=4,!trainBlock("x","buy"))'));
    t("量化：高精度比較強比較慢，快速比較省",q('AI();var f=function(z){return aiOpt(L,"m","lang","buy",{qz:z});};aiEst(f(0))>aiEst(f(1))&&aiEst(f(1))>aiEst(f(2))&&aiInfOf(f(0))>aiInfOf(f(1))&&aiInfOf(f(1))>aiInfOf(f(2))&&aiMetric(Object.assign(f(0),{dq:70}),0).lat>aiMetric(Object.assign(f(2),{dq:70}),0).lat'));
    t("上下文長的，文件案比較強，客戶比較吃算力",q('AI();var m=TR("s","buy",{ctx:2}),n=TR("s","buy",{ctx:0});n.cap=m.cap;aiCap(m,TPL.ai_kb)-aiCap(n,TPL.ai_kb)===8&&aiCap(m,TPL.ai_bot)===aiCap(n,TPL.ai_bot)&&m.inf>n.inf'));
    t("客戶佔的算力會照模型算",q('AI();var m=TR("s","buy",{qz:0});CL(2,"ai_bot",m.id);var a=aiNeed(L);m.inf=1;Math.abs(a-8*1.13)<.2&&aiNeed(L)===8'),q('String(a)'));
    t("第二專長：要先有模型才能選，那種案子 +3",q('AI();var a=TR("ft","buy",{sp2:"vis"}),b=TR("ft","buy",{sp2:"vis"});a.sp2===""&&b.sp2==="vis"&&aiCap(b,TPL.ai_see)===b.cap+3&&aiCap(a,TPL.ai_see)===a.cap-10'));
    t("專長不對口，案子品質真的比較低",q('AI();var m=TR("m","buy",{});function Q(tp){G.offers=[];addOffer(0,tp);var o=G.offers[0];acceptOffer(o.id);var p=G.projects.pop();return p;}L.use=m.id;m.cap=200;var a=aiQAdd(m,TPL.ai_kb)-aiQAdd(m,TPL.ai_see);Q("ai_kb").ai===m.id&&aiFitT(m,TPL.ai_see)===-1&&aiFitT(m,TPL.ai_kb)===1&&a===5'));
    /* 資料 */
    t("四種資料可以混，加起來要 100%",q('AI();/100%/.test(trainBlock("ft",{pub:50}))&&!trainBlock("ft",{pub:50,self:50})&&aiDq({pub:50,self:50})===65&&dataCost("ft",{pub:50,self:50})>dataCost("ft","pub")&&dataCost("ft",{pub:50,self:50})<dataCost("ft","self")'));
    t("最少的資料費跟企劃寫的一樣：公開 700、授權 2,500、標註 3,200",q('[["pub",700],["buy",2500],["self",3200]].every(function(x){return Math.abs(dataCost("ft",x[0])-x[1])<=100;})'),q('["pub","buy","self"].map(function(d){return dataCost("ft",d);}).join()'));
    t("客戶回饋：沒有 3 位客戶不能用，客戶越多能用越多",q('AI();var a=trainBlock("ft",{own:50,buy:50});CL(3);var b=trainBlock("ft",{own:50,buy:50}),c=trainBlock("ft",{own:75,buy:25});CL(20);/3 位/.test(a)&&b===""&&/50%/.test(c)&&trainBlock("ft",{own:100})===""&&dataCost("ft","own")===0'),q('[a,b,c].join("|")'));
    t("資料品質低，幻覺多、跟預估差比較多",q('AI();var x=[0,0],h=[0,0];for(var i=0;i<30;i++)["pub","self"].forEach(function(d,j){L.models=[];var m=TR("m",d);x[j]+=m.cap-m.rp.e;h[j]+=m.mt.hal;});x[0]<x[1]-50&&h[0]>h[1]+60'),q('x.concat(h).join()'));
    t("自己標註要先等幾天才開始練",q('AI();trainStart("s","lang","self");var T=L.train,w=T.pw;aiTrainDay(L);w>=2&&T.d===0&&T.pw===w-1&&(T.pw=1,aiTrainDay(L),aiTrainDay(L),T.d>0||!L.train)'));
    /* 訓練 */
    t("每場 0 到 2 件事，種類和時間都合理，也三種都會出現",q('AI();var c=[0,0,0],k={},ok=1;for(var i=0;i<300;i++){var e=aiEvPlan(L,{dq:60,mix:{pub:50,buy:50}});c[e.length]++;e.forEach(function(x){k[x[1]]=1;if(x[0]<.2||x[0]>.8||x[1]==="over"&&x[0]<.55)ok=0;});}ok&&c.every(function(x){return x>40;})&&Object.keys(k).length===4'),q('c.join()+Object.keys(k)'));
    t("沒有機櫃就不會有機器壞掉",q('AI();L.racks=0;L.cloud=20;var bad=0;for(var i=0;i<200;i++)aiEvPlan(L,{dq:80,mix:{buy:100}}).forEach(function(x){if(x[1]==="gpu"||x[1]==="dirty")bad++;});!bad'));
    t("預估範圍越練越窄",q('AI();trainStart("m","lang","buy");var T=L.train,w=[0,.3,.6,1].map(function(p){T.d=T.n*p;var r=aiRange(T);return r[1]-r[0];});w.every(function(x,i){return !i||x<w[i-1];})'),q('w.join()'));
    t("損失曲線會往下，過擬合以後測驗的損失往上",q('AI();trainStart("m","lang","buy");var T=L.train,a=aiLoss(T,0)>aiLoss(T,.3)&&aiLoss(T,.3)>aiLoss(T,1),b=aiLoss(T,1,true);T.of=.6;T.adj.push(["over",-6]);a&&aiLoss(T,1,true)>b+.8&&aiLoss(T,.5,true)<aiLoss(T,.9,true)'));
    t("提早停：四成以前不行，之後能力照比例變少，報告寫輪數不夠",q('AI();trainStart("m","lang","buy",{nm:"小橘"});var T=L.train;T.ev=[];T.d=T.n*.3;var e=aiStop();T.d=T.n*.6;var e2=aiStop(),m=L.models[0];/40%/.test(e)&&!e2&&!L.train&&m.rp.why.some(function(x){return x[0]==="ep"&&x[1]===-aiCutEp(.6);})&&m.rp.ep===24&&aiCutEp(.5)>aiCutEp(.8)&&SUM(m)'),q('JSON.stringify(m&&m.rp)'));
    [["achk",4],["adirt",2],["agpu",2],["aluck",2]].forEach(function(x){
      t("訓練中的「"+x[0]+"」每個選項都能選，之後練得完",q('(function(){for(var i=0;i<'+x[1]+';i++){AI();trainStart("m","lang","pub",{nm:"小橘"});var T=L.train;T.ev=[];T.d=T.n*.6;bizAsk("aico","'+x[0]+'",T.id,4);var a=ASKS("'+x[0]+'")[0],s=askText(a);if(!a||s.ch.length!=='+x[1]+'||!s.title||/undefined|NaN/.test(JSON.stringify(s)))return "text"+i;if((s.title+s.text).indexOf("「小橘-1」")<0)return "name"+i;askDo(a.id,i);if('+(x[0]==="achk")+'&&i>=2){if(L.train)return "stop"+i;if(i===3&&!L.models.length&&!L.odd)return "none";continue;}for(var d=0;d<900&&L.train;d++){G.day++;aiTrainDay(L);}if(L.train)return "never"+i;var m=L.models[0];if(m&&!SUM(m))return "sum"+i+JSON.stringify(m.rp);}return "";})()')==="",q('""'));});
    t("事情還沒決定，訓練不會先結束",q('AI();trainStart("ft","lang","buy");var T=L.train;T.ev=[[.2,"over"]];T.d=T.n;aiTrainDay(L);var a=!!L.train;aiTrainDay(L);var b=!!L.train;askDo(ASKS("achk")[0].id,0);aiTrainDay(L);a&&b&&!L.train'));
    t("算力都拿去訓練，客戶真的變慢",q('AI();var m=TR("s","buy");CL(5,"ai_bot",m.id);L.split=[60,40,0];var a=aiLat(L,m),r=aiServe(L);L.split=[10,90,0];var b=aiLat(L,m);b>a&&aiServe(L)<r'),q('a+","+b'));
    /* 報告 */
    t("報告：每一項原因加起來，剛好是預估和實際的差",q('var bad=[];for(var i=0;i<60;i++){AI(1,4);CL(i%3*8,["ai_see","ai_bot"][i%2]);var d=["pub","buy","self","own"][i%4],m=TR(AISZ_KEYS[i%5],d==="own"&&!L.live.length?"pub":d,{qz:i%3,ctx:(i+1)%3,amt:(i+2)%3});if(typeof m==="string")bad.push(m);else if(m&&(!SUM(m)||m.rp.why.some(function(w){return !AIWHY[w[0]];})))bad.push(JSON.stringify(m.rp));}!bad.length'),q('bad.slice(0,3).join()'));
    t("報告：六項成績都有，也有上一版可以比",q('AI();TR("s","buy",{nm:"小橘"});var m=TR("m","self",{nm:"小橘"}),S=aiSnap(m);["cap","acc","hal","lat","cost","saf"].every(function(k){return isFinite(S[k])&&S[k]>0;})&&m.rp.pv.n==="小橘-1"&&m.rp.b1>0'),q('JSON.stringify(S)'));
    t("練好會跳出來，寫能力和主要原因",q('AI();G.queue=[];TR("m","pub",{nm:"小橘"});var e=G.queue.filter(function(x){return x.ev&&x.ev.title==="「小橘-1」練好了";})[0];!!e&&/能力 \\d/.test(e.ev.text)&&/預估/.test(e.ev.text)&&e.ev.choices.length>=2'),q('JSON.stringify(G.queue.map(function(x){return x.ev&&x.ev.title;}))'));
    t("幻覺多、安全低，客戶比較常出狀況",q('AI();var m=TR("s","buy"),a=aiErrOf(ATEST[0],TPL.ai_bot,m);m.mt.hal=20;m.mt.saf=20;var b=aiErrOf(ATEST[0],TPL.ai_bot,m);b>a*1.8&&aiErrK(null)===1'));
    t("上榜前三名：名聲比較多，有大公司來詢價",q('AI(2,4);G.offers=[];var r=G.rep=20;roleSkill;ASIZE.x.cap+=20;var m=TR("x","buy");ASIZE.x.cap-=20;m.rp.b1===1&&G.rep===23&&m.rp.ask===1&&G.offers.length===1&&G.offers[0].size===3&&G.news.some(function(n){return n.t.indexOf(m.n)>=0;})'),q('JSON.stringify([m.rp,G.rep,G.offers.length])'));
    t("練壞的模型不會變成主力",q('AI();trainStart("s","lang","buy");var T=L.train;T.adj=[["over",-30]];T.ev=[];T.d=T.n;aiTrainDay(L);L.odd===1&&!L.models.length&&!L.use'));
    t("最多留 12 個，客戶在用的不會被收掉",q('AI();var m=TR("ft","buy");CL(1,"ai_bot",m.id);for(var i=0;i<20;i++)TR("ft","buy");L.models.length===12&&!!aiModel(m.id)&&!!aiModel(L.use)'),q('L.models.length'));
    t("隱私事件：三種選法都能選",q('AI();var m=TR("s","buy"),r=[];[0,1,2].forEach(function(i){bizAsk("aico","apriv",m.id,5);var a=ASKS("apriv")[0];r.push(typeof askDo(a.id,i));});r.join()==="string,string,string"&&!ASKS("apriv").length'));
    /* 名字出現在事件和專案裡 */
    t("故事、聖誕、小事件都用玩家取的名字，沒有「七號」",q('AI();TR("s","buy",{nm:"小橘"});G.saga.l.aico={st:0,p:[],v:0,ask:1,day:G.day,due:0,n:0,did:[],end:"",y:0};aiSagaKeep(L);var j=JSON.stringify(SAGA.aico),x=XEVE.aico.a,b=BIZEV.filter(function(e){return e[0]==="aico";}).map(function(e){return e[1]+e[2];}).join();!/七號|\\{[MNA]\\}/.test(j+x+b)&&j.indexOf("「小橘」")>=0&&x.indexOf("小橘說")===0&&b.indexOf("「小橘-1」")>=0'),q('b'));
    t("第二幕：換了新模型，新舊分得清楚",q('var S=G.saga.l.aico;S.st=1;S.p=[0];TR("m","buy",{nm:"小橘"});useModel(L.models[1].id);aiSagaKeep(L);var A=SAGA.aico.acts[1];A.x.indexOf("新的「小橘-2」上線了")===0&&A.t==="這不是小橘-1"'),q('A&&A.x'));
    t("沒有自家模型的時候，故事也讀得通",q('AI();G.saga.l.aico={st:1,p:[0],v:0,ask:1,day:G.day,due:0,n:0,did:[],end:"",y:0};aiSagaKeep(L);SAGA.aico.name==="小幫手"&&SAGA.aico.acts[1].x.indexOf("新版本上線了")===0&&BIZEV.filter(function(e){return e[0]==="aico";})[0][1].indexOf("你們的模型")===0'));
    t("交件、出狀況都會寫是哪個模型",q('AI();var m=TR("s","buy",{nm:"小橘"});var x=askText({kind:"atest",line:"aico",ref:{c:"甲",n:"客服",v:200,u:1,m:m.id,t:"ai_bot",f:null}}),y=askText({kind:"aerr",line:"aico",ref:{c:"甲",n:"客服",v:200,t:"ai_bot",m:m.id}});x.text.indexOf("「小橘-1」")>=0&&y.text.indexOf("「小橘-1」")>=0'));
    t("進行中的案子可以換模型",q('AI();var a=TR("s","buy"),b=TR("s","buy");G.offers=[];addOffer(0);acceptOffer(G.offers[0].id);var p=G.projects[G.projects.length-1],e=aiProjSet(p.id+":"+a.id);!e&&p.ai===a.id&&!!aiProjSet(p.id+":999")'));
    t("自己取的名字不會被換字",q('AI();TR("ft","buy",{nm:"產品"});ihForget();ihT("「產品-1」是最好的產品")==="「產品-1」是最好的模型"&&ihT("「產品」走到了結局")==="「產品」走到了結局"'),q('ihT("「產品-1」是最好的產品")'));
    t("成就會寫是哪個模型拿到的",q('AI();G.ach={};TR("s","buy",{nm:"小橘"});aiAchCheck();L.am.first_p==="小橘-1"'));
    t("其他公司加開的 AI 線，也用同一套工坊",q('NG("soft");G.money=1e7;G.stage=2;G.rep=90;memoClear();openLine("aico");L=bizL("aico");L.racks=2;L.split=[0,100,0];var m=TR("ft","buy",{nm:"小橘"});!aiCo()&&m.n==="小橘-1"&&SUM(m)'));
    t("一路玩：取名、訓練、評測，數字都正常",q('AI(1,3);trainStart("s","lang",{pub:25,buy:50,self:25},{nm:"小橘",ctx:2,qz:0,amt:2});for(var i=0;i<60;i++){DAYS(1);G.biz.todo.slice().forEach(function(a){askDo(a.id,0);});}L.models.length+L.odd>=1&&!L.train&&!BADNUM()'),q('BADNUM()+JSON.stringify(L.train)'));
  });
  group("aisave",function(){
    var A=boot(),q=A.q;q('function OLD(f){var o=JSON.parse(serialize()),g=o.g||o;delete g.biz.aiv;delete g.biz.swf;var l=g.biz.lines.aico;["bill","fins","hs","okm"].forEach(function(k){delete l[k];});l.live.forEach(function(c){delete c.b;});f&&f(g,l);applySave(JSON.stringify(o));}');
    t("沒做過產品的舊存檔：換成 AI 內容，客戶和錢都在",q('NG("aico");var L=bizL("aico");L.live=[{c:"甲",n:"客服機器人",fee:400,u:4,m:0,t:"ai_bot",e:0,sat:80,d:1,fm:1,g:1.1,um:1}];DAYS(3);var m=G.money;OLD();L=bizL("aico");var ok=aiOnly()&&G.money===m&&L.live.length===1&&L.bill===null&&Array.isArray(L.fins);DAYS(35);ok&&!!L.bill&&!BADNUM()'),q('JSON.stringify([aiOnly(),L.bill,BADNUM()])'));
    t("做過產品的舊存檔：軟體事業線免費留著，產品照樣賺錢",q('NG("aico");G.stage=1;OLD(function(g){g.projects.push({id:999,kind:"product",name:"x",cat:"tool",need:{tech:9},prog:{},phase:"dev",aim:0,feats:[],q:0,left:0});});G.biz.sw===1&&G.biz.swf===1&&aiCo()&&!aiOnly()&&swOn()'));
    t("新的存檔再讀一次，內容一樣",q('NG("aico");DAYS(40);var a=serialize();applySave(a);var b=serialize(),z=function(s){return s.split(/[,{}]/).filter(function(x){return !/^"(t|at|time|saved)":/.test(x);}).sort().join();};z(a)===z(b)'),q('a.length+"/"+b.length'));
    t("壞掉的欄位也讀得進來",q('NG("aico");DAYS(3);OLD(function(g,l){l.bill={l:7};l.fins="x";l.hs="?";l.okm="a";l.live=[{c:"甲",n:"n",fee:300,u:4,m:0,t:"ai_bot",e:0,sat:80,d:1,b:[1,2]}];});DAYS(35);!BADNUM()&&!!bizL("aico").bill'),q('BADNUM()'));
    t("舊的「夢想-1」：能力和專長都在，其他成績推算，可以改名",q('NG("aico");DAYS(2);OLD(function(g,l){["nm","vn","am","rk"].forEach(function(k){delete l[k];});l.models=[{id:71,n:"夢想-1",cap:52.5,sp:"vis",k:"m",day:30,lic:400},{id:72,n:"夢想-2",cap:48,sp:"lang",k:"s",day:60}];l.use=71;l.live=[{c:"甲",n:"n",fee:300,u:4,m:71,t:"ai_bot",e:.06,sat:80,d:1,fm:0,g:1,um:1}];});var L=bizL("aico"),m=aiModel(71);var ok=m.nm==="夢想"&&m.v===1&&m.cap===52.5&&m.sp==="vis"&&m.inf===1&&Math.abs(aiNeed(L)-4-aiMoreU(L))<1e-9&&m.mt.acc>0&&!m.rp&&aiVer(L,"夢想")===2;ok&&!aiRename("夢想","阿虎")&&aiModel(72).n==="阿虎-2"&&(DAYS(35),!BADNUM())'),q('JSON.stringify(bizL("aico").models)+BADNUM()'));
    t("舊存檔訓練到一半：進度留著，照樣練得完",q('NG("aico");DAYS(2);G.money=1e6;OLD(function(g,l){["nm","vn","am","rk"].forEach(function(k){delete l[k];});l.racks=2;l.split=[0,100,0];l.models=[{id:71,n:"夢想-1",cap:52.5,sp:"lang",k:"m",day:1}];l.train={id:80,k:"s",sp:"lang",data:"gray",d:150,n:300,chk:1,bad:6};});var L=bizL("aico"),T=L.train,a=!!T&&T.d===150&&T.nm==="夢想"&&T.v===2&&T.risk===1&&T.adj[0][1]===-6;for(var i=0;i<60&&L.train;i++)DAYS(1);a&&!L.train&&L.models.length+L.odd===2'),q('JSON.stringify(bizL("aico").train)'));
    t("壞掉的模型和訓練資料也讀得進來",q('NG("aico");DAYS(2);OLD(function(g,l){l.models=[null,7,{id:5},{id:6,cap:50,n:"<img>",mt:"x",mix:3,rp:{e:1},inf:-1,ctx:9},{id:7,cap:50,nm:"a",v:"x"}];l.train={id:9,k:"s",d:1,n:300,mix:{zz:1},ev:"a",adj:[1],sp:"?"};l.vn="x";l.am=[];l.nm=5;l.use=6;});DAYS(35);!BADNUM()&&bizL("aico").models.length===2&&!/[<>]/.test(aiModel(6).n)'),q('BADNUM()+JSON.stringify(bizL("aico").models)'));
    t("舊存檔的故事走到一半，換成自己的模型名",q('NG("aico");DAYS(2);OLD(function(g,l){l.models=[{id:71,n:"夢想-1",cap:52.5,sp:"lang",k:"m",day:1}];l.use=71;g.saga.l.aico={st:2,p:[0,1],v:3,ask:0,day:g.day,due:g.day+90,n:0,did:[],end:"",y:0};});DAYS(1);SAGA.aico.name==="夢想"&&G.saga.l.aico.p.length===2'),q('SAGA.aico.name'));
    var B=boot({old:true});t("軟體公司的 1.0 存檔不受影響",B.q('typeof aiOnly==="function"'));
  });
  group("aisim",function(){
    var sh=(process.env.SHARD||"0/1").split("/");[[31,"normal","tech"],[47,"hard","design"],[63,"normal","sales"]].forEach(function(j,i){
      if(i%+sh[1]!==+sh[0])return;var A=boot(),q=A.q;q('runBot({strat:"adv",style:"'+j[2]+'",diff:"'+j[1]+'",seed:'+j[0]+',years:2,co:"aico"});');
      t("種子"+j[0]+" 兩年後還在，而且有付費客戶",q('!G.over&&bizL("aico").live.length>=20&&G.staff.length>=10'),q('[G.over,bizL("aico").live.length,G.staff.length].join()'));
      t("種子"+j[0]+" 沒有軟體產品和軟體案",q('!G.products.length&&G.offers.every(function(o){return !!TPL[o.tpl].biz;})'));t("種子"+j[0]+" 月結加總對",q('var B=bizL("aico").bill;sum(B.l,function(x){return x.a;})+(B.rest?B.rest[1]:0)+sum(B.add,function(a){return a[1];})===B.got'));t("種子"+j[0]+" 數字都正常",!q('BADNUM()'),q('BADNUM()'));
    });
  });
};
