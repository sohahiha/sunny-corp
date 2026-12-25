/* 「更像現實」的測試，由 test.js 載入。組別：real real2 realask realsave realsim */
module.exports=function(group,t,run){
  var KEYS=run("BIZ_KEYS");
  run('var _ob0=offerBlock;function RB(co,lv,seed){newGame({name:"a",color:"sun",style:"tech",diff:"normal",seed:seed||41,co:co});G.stage=3;G.money=1e7;G.day=200;G.queue=[];memoClear();if(!G.clients.length)G.clients.push({name:"測試客戶",trust:60,n:1,last:1,rev:0,size:0,ind:null});var L=bizL(co);if(L&&lv){L.xp=BIZ_XP[lv-1]||0;L.lv=lv;}return L;}function RD(n){for(var i=0;i<n;i++){var g=0;while(!stepTime(60)&&g++<50);G.queue=[];}}function RT(id,size){G.offers=[];addOffer(size||0,id);var o=G.offers[G.offers.length-1];if(!o)return null;o.bid=null;o.pitch=null;acceptOffer(o.id);G.queue=[];return G.projects.filter(function(p){return p.id===o.id;})[0]||null;}');

  group("real",function(){                    // 共用規則和直接賣東西的行業
    run('newGame({name:"a",color:"sun",style:"tech",diff:"normal",seed:3,co:"food"});');t("新遊戲第一個月不算新的花費，之後全算",run('realRamp()===0&&(G.day=REAL_FREE,realRamp()===1)'));
    t("舊存檔 84 天慢慢加滿",run('G.biz.r0=100;G.day=142;var a=realRamp();G.day=184;var b=realRamp();G.day=100;Math.abs(a-.5)<1e-9&&b===1&&realRamp()===0'));
    t("輕鬆難度只多算一半的花費",run('G.biz.r0=0;G.day=200;G.diff="easy";var x=realMix(100,40),y=realMix(100,140);G.diff="normal";x===70&&y===140&&realMix(100,40)===40'));
    run('var L=RB("food",3),m0=G.money;var v=bizBook("food",[["營業額",1000],["食材",-300]],null,1);');t("帳上每一項加起來等於真的進帳",run('Math.abs(G.money-m0-v)<1&&Math.abs(sum(Object.keys(L.ac),function(k){return L.ac[k];})-v)<=2'),run('JSON.stringify([L.ac,v])'));
    t("賠錢的時候真的會扣錢",run('var m1=G.money;bizBook("food",[["營業額",100],["店租",-900]],null,1);G.money===m1-800'),run('G.money-m1'));
    t("行情不會跑出範圍",run('var ok=1;for(var i=0;i<400;i++){mkMonth();Object.keys(MKT).forEach(function(k){if(mkOf(k)<MKT[k].lo-1e-9||mkOf(k)>MKT[k].hi+1e-9)ok=0;});}ok')===1);
    // 呆帳：拖一次、再拖就問、三種處理都會有結果
    run('RB("food",2);function DB(){G.recv=[{d:G.day,v:5000,c:G.clients[0].name}];G.biz.todo=[];return G.recv[0];}var n1=0;for(var i=0;i<600;i++){var r=DB();if(debtHold(r))n1++;}');t("大約 8% 的尾款會晚收",run('n1>20&&n1<90'),run('n1'));
    run('var out={};[0,1,2].forEach(function(k){var r;for(var i=0;i<60;i++){r=DB();r.n=1;if(debtHold(r)&&r.q)break;}var a=G.biz.todo.filter(function(x){return x.kind==="debt";})[0]||{ref:{c:r.c}},c=JASK.debt.ch(a);out[k]=c.length;if(c[k]){var m=G.money;c[k].fn();out["m"+k]=G.money-m;out["r"+k]=G.recv.length;}});');
    t("拖第二次可以慢慢催、打折、請法務",run('out[0]===3&&out.m1===3500&&out.r1===0&&out.r0===1&&out.r2===1'),run('JSON.stringify(out)'));
    t("催過之後一定會有結果，不會永遠掛著",run('var stuck=0;for(var i=0;i<100;i++){var r=DB();r.n=1;r.w=1;if(debtHold(r))stuck++;}stuck')===0);
    t("輕鬆難度不會有新的呆帳",run('G.diff="easy";var z=0;for(i=0;i<200;i++)if(debtHold(DB()))z++;G.diff="normal";z')===0);
    // 餐飲
    run('var L=RB("food",3);L.shops=[];Object.keys(FSHOP).forEach(function(k){L.shops.push(shopFill(L,{t:k,d:1,n:k}));});L.q=75;');
    t("每一種店，生意剛好在打平點時淨利是零",run('Object.keys(FREAL).every(function(k){var s={t:k,b:1,rt:1},f=foodTrade(L,s);s.b=foodEven(k)/f;return Math.abs(shopCalc(L,s,1,1).net)<FREAL[k].r*opsMul()*.02;})'));
    t("生意正常的店都會賺",run('L.shops.every(function(s){s.b=1;return shopNet(L,s)>0;})'),run('L.shops.map(function(s){return Math.round(shopNet(L,s));}).join()'));t("生意很差的店會賠",run('L.shops.every(function(s){s.b=.4;return shopNet(L,s)<0;})'));
    t("食材漲價，淨利會變少",run('var s=L.shops[1];s.b=1;G.biz.mk.food=.85;var a=shopNet(L,s);G.biz.mk.food=1.3;var b=shopNet(L,s);G.biz.mk.food=1;a>b'));
    t("提早解約要賠店租，有建造線賠比較少",run('s.le=G.day+200;var a=closeFee(s);G.biz.lines.build=newLine?bizL("food"):1;var b=closeFee(s);delete G.biz.lines.build;memoClear();a>0&&Math.abs(b-a/2)<1'),run('closeFee(s)'));
    // 電商
    run('var L=RB("shop",3);shopNew(L);');t("四種商品都有自己的種類、成本和退貨率",run('L.goods.length>0&&L.goods.every(function(g){return SKIND[g.k]&&g.c<SPRICE&&g.s<g.c&&g.r>0&&g.r<.3;})')&&run('Object.keys(SGK).every(function(n){return SKIND[SGK[n]];})'));
    t("每一季的商品都有分類",run('[].concat.apply([],SEASON_ALL()).every(function(n){return SGK[n];});function SEASON_ALL(){var l=[];for(var m=1;m<=12;m++){G.month=m;l.push(seaNow().goods.map(function(g){return g[0];}));}return l;}'));
    t("打折賣得多、每件賺得少",run('var g=L.goods[0];g.pr=0;var a=shopUnit(L,g);g.pr=2;var b=shopUnit(L,g);g.pr=1;a<b&&SPR[0][2]>SPR[2][2]'));
    run('shopBuy();var b0=sum(L.goods,function(g){return g.buy;});for(var i=0;i<9&&L.st==="sell";i++)BZ.shop.week(L);');t("賣出去的不會比進貨多",run('L.goods.every(function(g){return g.left>=0&&g.left<=g.buy;})'),run('JSON.stringify(L.goods)'));
    t("冷門的檔期會賠錢",run('var L=RB("shop",3),n=0;for(var i=0;i<30;i++){shopNew(L);L.goods.forEach(function(g){g.D*=.25;});shopBuy();for(var j=0;j<10&&L.st==="sell";j++)BZ.shop.week(L);if(L.st==="sell")shopEnd(L);if(L.hist[0].p<0)n++;}n')>15);
    // 教育
    run('var L=RB("edu",3);L.cls=[];var e=eduOpen("code",1,{});var c=L.cls[0];');t("新班先招生兩週才上課",run('e===""&&c.rec===14&&c.st<=c.aim'));run('for(var i=0;i<14;i++)BZ.edu.day(L);');t("招生結束，人數不超過座位",run('c.rec===0&&c.st>=3&&c.st<=eduSize(L,1)'),run('JSON.stringify(c)'));
    t("坐到打平的人數才不會賠",run('[0,1,2,3].every(function(n){var c={n:n,how:0},e=eduEven(c);return e>3&&e<ESIZE[n][0];})'),run('[0,1,2,3].map(function(n){return eduEven({n:n,how:1});}).join()'));
    t("快畢業的班不佔位子，可以先招下一班",run('var a=eduRun(L);c.left=10;eduRun(L)===a-1'));
    t("名師班需要能力夠的現場人員",run('G.staff.forEach(function(s){s.skill=40;});memoClear();eduBlock("code",0,1)!==""&&(G.staff[0].role="crew",G.staff[0].skill=90,memoClear(),eduBlock("code",0,1)==="")'),run('eduBlock("code",0,1)'));
  });

  group("real2",function(){                   // 其他行業
    run('RB("event",3);var p=TAKEV();function TAKEV(){var l=CONTRACT_TYPES.filter(function(x){return x.biz==="event"&&(x.lv||1)<=3;});return RT(l[0].id,l[0].sizes[0]);}');
    t("活動接案先收三成訂金",run('p&&p.got>0&&Math.abs(p.got-p.pay*.3)<=10'),run('p&&p.got+"/"+p.pay'));
    t("便宜的場地多一格預算，換回來會收走",run('evVenue(p.id,0);var a=evCap(p);EBOX_KEYS.forEach(function(k){p.box[k]=2;});p.box[EBOX_KEYS[0]]=3;evVenue(p.id,1);a===11&&sum(EBOX_KEYS,function(k){return p.box[k];})<=10'));
    t("保險可以開關",run('evInsure(p.id);var a=p.ins;evInsure(p.id);a===1&&p.ins===0'));
    t("颱風天的戶外場會先問",run('p.open=1;p.dly=0;p.wait=0;G.wx="storm";G.biz.todo=[];var a=evStorm(p);G.wx="sun";a&&p.wait>G.day&&G.biz.todo.some(function(x){return x.kind==="estorm";})'));
    run('var L=RB("event",4);G.money=1e8;var k=Object.keys(EOWN)[0],e=ownStart(k);');t("自己主辦的票會慢慢賣",run('e===""&&(function(){for(var i=0;i<20;i++){G.day++;evTicket(L,L.own);}return L.own.tk>.1&&L.own.tk<=1.25;})()'),run('e+JSON.stringify(L.own)'));
    // 顧問
    t("顧問三種收費：猜對都比猜錯多",run('CFEE.every(function(f,i){return conFeeM(i,1,2)>=conFeeM(i,0,2);})&&conFeeM(1,1,2)>conFeeM(0,1,2)&&conFeeM(1,0,2)<conFeeM(0,0,2)'));
    run('var L=RB("consult",3);L.fol=[{c:G.clients[0].name,f:500,w:0,g:20,ok:1,say:""}];for(var i=0;i<8;i++)BZ.consult.week(L);');t("陪跑八週會結束，生意變好就是成功案例",run('L.fol.length===0&&L.cases===1'),run('JSON.stringify([L.fol,L.cases])'));
    // 影視
    run('var L=RB("film",5);G.money=1e9;var e=filmStart(Object.keys(FGEN)[0],"s",0,2);');t("大明星比較貴，可能要等檔期",run('e===""&&L.cur.cast===2&&L.cur.up>0&&L.cur.wait>=0'),run('e'));t("沒有紅的藝人就不能請自家藝人",run('!castOk(3)'));
    run('L.cur.d=L.cur.n;L.cur.wait=0;L.cur.qx=40;var c=ASK.fprem.ch({line:"film",ref:null}),m0=G.money,mv=filmStream(L.cur);');t("上映選項前三個沒變，多了賣給串流",run('c.length===5'),run('c.map(function(x){return x.t;}).join()'));
    t("賣給串流，錢照講好的進來",run('c[4].fn();Math.abs(G.money-m0-Math.round(mv))<=1&&!L.cur&&L.lib>0'),run('G.money-m0+"/"+mv'));
    // 資安
    run('var L=RB("cyber",3);');t("三種工作加起來永遠 100",run('var ok=1;for(var i=0;i<300;i++){cyWork(irand(0,2),pick([-10,10,30,-45]));if(L.wk[0]+L.wk[1]+L.wk[2]!==100||L.wk.some(function(v){return v<0;}))ok=0;}ok')===1,run('L.wk.join()'));
    t("安全分數低的客戶比較容易出事",run('L.wk=[40,30,30];cyRisk(L,{sc:20})>cyRisk(L,{sc:90})'));t("幫客戶更新會付錢、分數變高",run('var c=L.cl[0];c.sc=30;var m=G.money;cyFix(0);c.sc===55&&G.money<m'));
    t("連續四週不輪休會疲勞，輪休就好了",run('L.on=99;for(var i=0;i<5;i++)L.dw++;var a=cyTired(L);cyRest();a&&!cyTired(L)'));t("演練一年一次",run('L.drD=-999;cyDrill()===""&&cyDrill()!==""'));
    // 建造
    run('var L=RB("build",4),id=WPERM[0];offerBlock=function(){return "";};var p=RT(id,TPL[id].sizes[0]);offerBlock=_ob0;');t("學校這類案子要等執照，等的時候不能動工",run('p&&p.site.per>0&&projMult(p,"con")===0'),run('id+JSON.stringify(p&&p.site)'));
    run('G.projects=[];var p=RT("plumb",0);p.site.per=0;matBuy(p,1);var i=p.site.cur,m=G.money,e=workSub(p.id,i,0);p.site.sub[i].late=0;');t("工序可以包出去，包過不能再包",run('e===""&&G.money<m&&workSub(p.id,i,0)!==""'),run('e'));
    t("下包商會把那一道做完，不會超過",run('G.wx="cloud";for(var j=0;j<60;j++)subDay(p);var x=p.site.ph[i];Math.abs(x.d-x.n)<1e-6'),run('JSON.stringify(p.site.ph[i])'));t("熟識的師傅要合作過三次",run('L.subN=0;p.site.sub={};p.site.ph[i].d=0;workSub(p.id,i,1)!==""&&(L.subN=3,workSub(p.id,i,1)==="")'));
    run('var L=RB("build",4);G.money=1e8;landRoll(L);var m=G.money,e=landBuy(0);');t("可以買地、賣地",run('e===""&&L.land.length===1&&L.lot.length===2&&(landSell(0),L.land.length===0&&G.money<m)'));
    // 網紅、AI、電競、旅宿
    run('var L=RB("talent",4),a=L.art[0];a.fans=2e5;artTeam(a.id);');t("專屬剪輯可以請也可以不請",run('var x=a.team;artTeam(a.id);x===1&&a.team===0&&teamPay(a)>0'));t("拍片要花錢",run('L.cost=0;a.man=1;a.slots=["film","live","film"];artWeek(L,a,1);L.cost>0'),run('L.cost'));
    run('var L=RB("aico",3);');t("AI 三種收費，正常用量時差不多",run('[0,1,2].every(function(m){var v=aiFeeM({fm:m,g:1,um:1});return v>=.9&&v<=1.1;})')&&run('aiFeeM({fm:1,g:1,um:.6})<aiFeeM({fm:2,g:1,um:.6})'));
    run('var L=RB("esport",3);esMarket(L);var n=L.pl.length,e=esBuy(L.mk[0].id);');t("轉會可以買，也可以賣",run('e===""&&L.pl.length===n+1&&esSell(L.pl[0].id)===""&&L.pl.length===n'),run('e'));t("隊伍至少留六個人",run('for(var i=0;i<9;i++)esSell(L.pl[0].id);L.pl.length>=6'));t("教練可以請、可以不續",run('esCoach("warm");var a=L.coach;esCoach("warm");a==="warm"&&L.coach===""'));
    run('var L=RB("inn",3);L.rooms=10;L.q=70;');t("旅宿一週的帳：收入大於花費",run('var x=innCalc(L,.8,.9);x.rent+x.grp>x.ota+x.brk+x.cln&&x.ota>0'),run('JSON.stringify(innCalc(L,.8,.9))'));
    t("評價越好，靠訂房網站的客人越少",run('L.rv=20;var a=innShare(L);L.rv=95;innShare(L)<a'));t("裝修時少三分之一的房間",run('L.reno=0;var a=innCalc(L,.8,.9).n;L.reno=2;Math.abs(innCalc(L,.8,.9).n/a-2/3)<.02'));
    // 軟體
    run('newGame({name:"a",color:"sun",style:"tech",diff:"normal",seed:9});G.stage=3;G.day=200;G.queue=[];var p=null;for(var i=0;i<30&&!p;i++){offerBlock=function(){return "";};p=RT(null,1);offerBlock=_ob0;if(p&&p.biz)p=null;}');
    t("品質不夠，驗收會要求修改，而且只有一次",run('var hit=0;for(var i=0;i<30;i++){p.acc=0;p.qs=0;p.qn=1;Object.keys(p.need).forEach(function(k){p.prog[k]=p.need[k];});if(softCheck(p)){hit++;if(softCheck(p))hit=-99;}}hit')>10,run('hit'));
    t("保固會用掉工程師一點時間，修完就沒了",run('G.biz.wty=[{d:G.day,c:"x",u:5}];softDawn();G.biz.wty.length===0&&G.biz.duty.tech>0&&G.biz.fixT===0'),run('JSON.stringify([G.biz.fixT,G.biz.duty])'));
  });

  group("realask",function(){                 // 新的問題：每個選項都按一次
    var Q={hpoach:["edu","consult","aico"],floss:["food"],flease:["food"],ffran:["food"],smid:["shop"],eopen:["edu"],ecorp:["edu"],etick:["event"],cfol:["consult"],cwrong:["consult"],fover:["film"],tteam:["talent"],tbrand:["talent"],alic:["aico"],esraise:["esport"]};
    run('function RF(k,q){var L=RB(k,3),s=G.staff[0];if(q==="hpoach")return {id:s.id};if(k==="food"){L.shops=[];foodOpen("cloud");foodOpen("street");var x=L.shops[L.shops.length-1];x.le=G.day+5;x.ls=9;x.nt=-50;L.fr=2;return q==="floss"?x.id:q==="flease"?{up:9}:null;}if(k==="shop"){shopNew(L);shopBuy();L.wk=3;return L.sid;}'+
      'if(q==="eopen"){L.cls=[];eduOpen("code",0,{});eduOpen("wood",0,{});L.cls.forEach(function(c){c.rec=0;c.st=20;});L.cls[0].st=4;return {s:"code",n:0,d:G.day};}if(q==="ecorp")return {c:G.clients[0].name,s:"code"};if(q==="etick"){G.money=1e8;ownStart(Object.keys(EOWN)[0]);return L.own.id;}if(q==="cfol")return {c:G.clients[0].name,f:300,ok:1};if(q==="cwrong"){L.fol=[{c:G.clients[0].name,f:300,w:4,g:0,ok:0,say:""}];return {c:G.clients[0].name};}'+
      'if(q==="fover"){G.money=1e9;filmStart(Object.keys(FGEN)[0],"s",0,1);return null;}if(k==="talent"){L.art[0].fans=6e5;return L.art[0].id;}if(q==="alic"){L.models=[{id:7,n:"x",cap:40,sp:"lang",k:"s",day:1,lic:1}];return {id:7,c:900};}return null;}');
    Object.keys(Q).forEach(function(q){Q[q].forEach(function(k){
      var n=run('var r0=RF("'+k+'","'+q+'"),a={line:"'+k+'",kind:"'+q+'",ref:r0,until:G.day+3},x=askText(a),c=ASK.'+q+'.ch(a);c.length'),bad=[];
      t(k+"/"+q+" 有題目、有說明、至少兩個選項",n>=2&&run('!!x.title&&!!x.text&&!/undefined|NaN/.test(x.title+x.text+c.map(function(y){return y.t+(y.sub||"");}).join())'),run('JSON.stringify([x,c.map(function(y){return y.t+(y.sub||"");})])'));
      for(var i=0;i<n;i++){run('r0=RF("'+k+'","'+q+'");a.ref=r0;c=ASK.'+q+'.ch(a);var o=c['+i+']?c['+i+'].fn():"";');if(!run('typeof o==="string"&&isFinite(G.money)&&!/undefined|NaN/.test(o)'))bad.push(i+":"+run('String(o)'));}
      t(k+"/"+q+" 每個選項都能按",!bad.length,bad.join());run('RD(8)');t(k+"/"+q+" 按完還能繼續玩",run('scan(G,"G",0,[]).join()')==="");
    });});
    t("問題過期的時候也不會出錯",run('var ok=1;["floss","smid","eopen","etick","cwrong","fover","tteam","tbrand","alic","estorm","hpoach","flease"].forEach(function(q){var k={floss:"food",flease:"food",smid:"shop",eopen:"edu",etick:"event",estorm:"event",cwrong:"consult",fover:"film",tteam:"talent",tbrand:"talent",alic:"aico",hpoach:"edu"}[q];RB(k,3);var a={line:k,kind:q,ref:q==="cwrong"||q==="eopen"||q==="alic"||q==="hpoach"?{c:"沒有",id:-1,s:"code",n:9}:-1};if(k==="food")bizL("food").shops=[];var x=askText(a),c=ASK[q].ch(a);if(!c.length||typeof x.text!=="string")ok=q;else c[0].fn();});ok')===1,run('ok'));
  });

  group("realsave",function(){                // 舊存檔與壞存檔
    KEYS.forEach(function(k){
      run('RB("'+k+'",3);G.day=300;var o=JSON.parse(serialize());o=o.g||o.G||o;o.v=9;delete o.biz.mk;delete o.biz.r0;delete o.biz.wty;var N={food:["prep","cut","sn","lossD"],shop:["ad","rf","ads","md"],edu:["how","pp","re"],consult:["fee","fol","cases"],film:["lib"],cyber:["wk","tier","dw","rest","dr","drD"],build:["subN","land","lot"],esport:["coach","wm","spm","mk","req"],inn:["ota","grp","cx","ob","brk","reno"],aico:["fm","give"],talent:["cost"]}["'+k+'"]||[];N.concat(["ac","acl"]).forEach(function(x){delete o.biz.lines["'+k+'"][x];});if("'+k+'"==="food")o.biz.lines.food.shops=[{t:"cloud",d:3,n:"舊店"},{t:"street",d:9,n:"舊店 2"}];if("'+k+'"==="edu")o.biz.lines.edu.cls=[{s:"code",n:0,st:12,left:30,qs:10,qn:1}];if("'+k+'"==="shop"){o.biz.lines.shop.st="sell";o.biz.lines.shop.goods=[{n:"桌遊",D:100,est:90,q:2,buy:90,left:40,err:.3}];}G=migrate(o);memoClear();');
      t(k+" 舊存檔讀得進來，從讀檔那天開始慢慢加",run('G.v===10&&G.biz.r0===300&&realRamp()===0'),run('G.v+"/"+G.biz.r0'));run('RD(100)');t(k+" 舊存檔再玩 100 天沒有壞掉的數字",run('scan(G,"G",0,[]).join()')===""&&run('realRamp()')===1,run('scan(G,"G",0,[]).join()'));
    });
    t("壞掉的新資料會修好",run('RB("cyber",3);var o=JSON.parse(serialize());o=o.g||o.G||o;o.biz.lines.cyber.wk=[1,"x"];o.biz.mk="壞";o.biz.wty=[null,{d:"x"}];o.biz.fixT=null;o.biz.lines.cyber.tier=99;G=migrate(o);var L=bizL("cyber");L.wk.length===3&&L.wk[0]+L.wk[1]+L.wk[2]===100&&G.biz.mk.food===1&&G.biz.wty.length===0&&G.biz.fixT===0&&L.tier===1'),run('JSON.stringify([G.biz.mk,G.biz.wty,G.biz.fixT])'));
  });

  group("realsim",function(){                 // 三種難度各玩一年
    var sh=(process.env.SHARD||"0/1").split("/"),l=[];KEYS.concat(["soft"]).forEach(function(k,i){l.push([k,["easy","normal","hard"][i%3],i]);});
    l.forEach(function(a,i){if(i%sh[1]!==+sh[0])return;run('var OVR=null;runBot({strat:"adv",style:"tech",diff:"'+a[1]+'",seed:'+(9100+a[2])+',years:1.2,co:"'+a[0]+'"});');var n=run('scan(G,"G",0,[]).join()');t(a[0]+"（"+a[1]+"）玩一年多，數字都正常",!n,n);t(a[0]+" 帳本有記到東西",a[0]==="soft"||run('Object.keys(bizL("'+a[0]+'").acl).length>0')||run('!!G.over'));});
  });
};
