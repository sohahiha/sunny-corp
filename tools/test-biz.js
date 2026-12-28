/* 公司種類與事業線的測試，由 test.js 載入。組別：biz biz2 biz3 biz4 bizsave bizsim */
module.exports=function(group,t,run){
  var KEYS=run("BIZ_KEYS");
  run('function NB(co,st,seed){newGame({name:"a",color:"sun",style:"tech",diff:"normal",seed:seed||33,co:co});if(st)G.stage=st;G.money=1e7;G.queue=[];memoClear();return bizL(co);}function DAYS(n){for(var i=0;i<n;i++){var g=0;while(!stepTime(60)&&g++<50);G.queue=[];}}function OFR(id,size){G.offers=[];addOffer(size||0,id);return G.offers[G.offers.length-1];}function TAKE(id,size){var o=OFR(id,size);if(!o)return null;G.projects=G.projects.filter(function(p){return !p.biz;});o.bid=null;var e=acceptOffer(o.id);if(e)throw new Error(id+" "+e);G.biz.todo=[];G.queue=[];return G.projects[G.projects.length-1];}function LVL(k,n){bizL(k).lv=n;memoClear();}');

  group("biz",function(){                     // 開局、職位、案子、開線收線
    t("一共 12 種事業，加上軟體設計是 13 種公司，被刪的 8 種不在清單",KEYS.length===12&&run('CO_KEYS.length')===13&&KEYS.every(function(k){return !run('CO_CUT["'+k+'"]');}));
    KEYS.forEach(function(k){
      run('var L=NB("'+k+'",0);var B=BIZ["'+k+'"];');
      t(k+" 開局團隊和資金正確",run('G.co==="'+k+'"&&G.staff.map(function(s){return s.role;}).join()===B.team.join()&&G.biz.main==="'+k+'"&&bizKeys().length===1'),run('G.staff.map(function(s){return s.role;}).join()'));
      t(k+" 開局就有自己的案子",run('newGame({name:"a",color:"sun",style:"tech",diff:"normal",seed:5,co:"'+k+'"});G.offers.some(function(o){return o.biz==="'+k+'"&&o.tpl===B.first;})'),run('G.offers.map(function(o){return o.tpl;}).join()'));
      t(k+" 資料寫齊",run('B.lv.length===5&&Object.keys(B.spec).length===2&&B.d&&B.start&&B.goal&&B.hard>=0&&BIZ_HARD[B.hard]&&TPL[B.first].biz==="'+k+'"&&typeof BZ["'+k+'"].goal==="function"&&["boom","slow","crisis"].every(function(e){return B.eco[e]>0;})&&B.era.every(function(e){return ERAS.some(function(x){return x.id===e;});})&&B.team.every(function(r){return ROLES[r]&&openRoles().indexOf(r)>=0;})'));
      t(k+" 每一級都有新案子可接，而且做得出來",run('CONTRACT_TYPES.filter(function(x){return !x.v2&&x.biz==="'+k+'";}).every(function(x){return x.sizes.every(function(s){return CSIZE[s];})&&Math.abs(sum(Object.keys(x.need),function(o){return x.need[o];})-1)<1e-9&&Object.keys(x.need).every(function(o){return ROLE_KEYS.some(function(r){return ROLES[r].out===o&&!ROLES[r].support&&openRoles().indexOf(r)>=0;});});})'),run('CONTRACT_TYPES.filter(function(x){return !x.v2&&x.biz==="'+k+'"&&Object.keys(x.need).some(function(o){return !ROLE_KEYS.some(function(r){return ROLES[r].out===o&&!ROLES[r].support&&openRoles().indexOf(r)>=0;});});}).map(function(x){return x.name;}).join()'));
      t(k+" 小事件的選項都能按",run('BIZEV.every(function(e,i){if(e[0]!=="'+k+'")return true;return e[3].every(function(c){var m=evFx("'+k+'",c[2]);return typeof m==="string"&&m.length>0&&!/NaN|undefined/.test(m);});})&&isFinite(G.money)'));
    });
    run('newGame({name:"a",color:"sun",style:"tech",diff:"normal",seed:5});');
    t("軟體公司沒有事業線，也看不到新職位",run('G.co==="soft"&&!bizKeys().length&&["wrk","agt","mle","crew","prod"].every(function(r){return openRoles().indexOf(r)<0;})'));
    t("軟體公司不會出現事業的案子",run('G.stage=6;RES_KEYS.forEach(function(k){G.research.done[k]=1;});memoClear();var bad=0;for(var i=0;i<600;i++){G.offers=[];addOffer(i%5);if(G.offers[0]&&G.offers[0].biz)bad++;}bad')===0);
    // 等級不到的案子不會出現，等級到了全部抽得到
    KEYS.forEach(function(k){
      run('NB("'+k+'",6);RES_KEYS.forEach(function(x){G.research.done[x]=1;});function GET(lv){LVL("'+k+'",lv);var c={};for(var i=0;i<900;i++){G.offers=[];addOffer(i%5);var o=G.offers[0];if(o&&o.biz)c[o.tpl]=1;}return c;}var c1=GET(1),c5=GET(5);');
      t(k+" 1 級不會來高級案",run('Object.keys(c1).every(function(x){return (TPL[x].lv||1)<=1;})'),run('Object.keys(c1).join()'));
      t(k+" 5 級全部案子都抽得到",run('CONTRACT_TYPES.filter(function(x){return !x.v2&&x.biz==="'+k+'"&&!x.xm&&!x.relief&&!x.dept&&!c5[x.id];}).map(function(x){return x.name;}).join()')==="",run('CONTRACT_TYPES.filter(function(x){return !x.v2&&x.biz==="'+k+'"&&!x.xm&&!x.relief&&!x.dept&&!c5[x.id];}).map(function(x){return x.name;}).join()'));
    });
    // 加開、收掉、換主業、專精
    run('NB("build",0);');t("階級不夠不能加開第二條線",run('lineBlock("talent")!==""'),run('lineBlock("talent")'));
    run('G.stage=3;G.money=1e7;memoClear();var f0=lineFee(),m0=G.money,e1=openLine("talent");');t("階級到了可以加開，付開辦費",run('e1===""&&bizKeys().length===2&&m0-G.money===f0'),run('e1'));
    t("同一種不能開兩次",run('lineBlock("talent")!==""'));t("加開之後看得到新職位",run('openRoles().indexOf("agt")>=0&&openRoles().indexOf("prod")>=0'));
    run('bizL("talent").xp=300;bizL("talent").art=[];G.projects=[];var e2=closeLine("talent");');t("收掉的線保留一半經驗，重開還在",run('e2===""&&!bizL("talent")&&G.biz.old.talent===150&&(openLine("talent"),bizL("talent").xp>=150)'),run('e2'));
    t("換主業一年一次",run('setMain("talent")===""&&G.biz.main==="talent"&&setMain("build")!==""'));
    t("5 級才能選專精，選了不能改",run('LVL("build",4);var a=setSpec("build","craft");LVL("build",5);var b=setSpec("build","craft"),c=setSpec("build","mass");a!==""&&b===""&&c!==""&&bizL("build").spec==="craft"'));
    t("最多幾條線照階級",run('G.stage=9;lineCap()===8'));
    // 轉職
    run('NB("build",2);var s=G.staff[2],sk=s.skill,e=retrain(s.id,"wrk");');t("轉職：能力剩七成，上課 10 天",run('e===""&&s.role==="wrk"&&s.train===10&&s.skill===Math.max(20,Math.round(sk*.7))'),run('e'));t("沒有這種工作就不能轉",run('retrain(G.staff[0].id,"mle")!==""'));
    // 升級門檻可以用事業等級抵
    run('NB("cyber",2);var r0=stageReqs(3);LVL("cyber",4);var r1=stageReqs(3);');t("事業等級可以抵產品數",run('var a=r0.filter(function(x){return x.t.indexOf("推出 ")===0;})[0],b=r1.filter(function(x){return x.t.indexOf("推出 ")===0;})[0];!a||(!a.ok&&b.ok)'),run('JSON.stringify([r0,r1]).slice(0,300)'));
  });

  group("biz2",function(){                    // 建造、網紅、AI
    // 建造：拆除地基先做、下雨停工、材料、期限、意外
    run('var L=NB("build",2);LVL("build",3);var p=TAKE("oldhouse",0);');
    t("工程有工序，前面的地基拆除先做",run('p.site.ph.length>=3&&p.site.ph[0].k==="demo"&&workPhase(p.id,2)!==""'),run('JSON.stringify(p.site.ph)'));
    t("工序加起來等於全部的施工點數",run('Math.abs(sum(p.site.ph,function(x){return x.n;})-p.need.con)<1e-6'));
    t("颱風天外面的工序停工，室內照做",run('var o=Object.keys(WPH).filter(function(k){return WPH[k].storm===0;}),n=Object.keys(WPH).filter(function(k){return WPH[k].storm!==0;});o.length>0&&n.length>0&&o.every(function(k){return phMult(p,{k:k},"storm")===0;})&&n.every(function(k){return phMult(p,{k:k},"storm")>0;})'));
    t("材料越好越貴，品質越高、保固越少",run('matCost(p,0)<matCost(p,1)&&matCost(p,1)<matCost(p,2)&&WMAT[0].q<WMAT[1].q&&WMAT[1].q<WMAT[2].q&&WMAT[0].w>WMAT[1].w&&WMAT[1].w>WMAT[2].w'));
    run('var m0=G.money;matBuy(p,2);');t("買材料會付錢",run('G.money<m0&&p.site.mat===2'));
    t("停工的工地沒有進度",run('p.stop=3;var a=projMult(p,"con");p.stop=0;a===0&&projMult(p,"con")>0'));
    run('var L=NB("build",2),p=TAKE("plumb",0);matBuy(p,1);var n0=L.n;DAYS(40);');t("工程會做完、算進事業",run('L.n>n0&&!G.projects.some(function(x){return x.id===p.id;})'),run('JSON.stringify(p.site)+needLeft(p,"con")'));
    t("工地數量有上限",run('NB("build",3);G.projects=[];for(var i=0;i<9;i++){var o=OFR("plumb",0);if(!offerBlock(o)){acceptOffer(o.id);G.queue=[];}}bizProj("build").length===siteCapN(bizL("build"))'),run('bizProj("build").length'));
    run('var L=NB("build",4);LVL("build",4);G.money=1e8;var k=Object.keys(WDEV)[0],e=devStart(k,1);');t("4 級可以自己蓋房子賣",run('e===""&&L.dev.length===1&&closeBlock("build")!==""'),run('e'));
    run('L.dev[0].f=.999;for(var i=0;i<20&&L.dev[0]&&L.dev[0].st==="build";i++){G.biz.got.con=1e9;devDay(L,L.dev[0],true);}var inc0=L.tot;for(i=0;i<20&&L.dev.length;i++)devSell(L,L.dev[0]);');t("蓋好會賣光，錢進帳",run('L.dev.length===0&&L.tot>inc0'),run('JSON.stringify(L.dev)'));
    // 網紅
    run('var L=NB("talent",2);LVL("talent",3);var a=L.art[0];');t("開局有一位素人",run('L.art.length===1&&a.fans>=2000&&a.fans<=5000'),run('a&&a.fans'));
    t("行程可以改，改了就照你的",run('var w=Object.keys(TSLOT)[0],e=setSlot(a.id,1,"rest");e===""&&artSlots(L,a)[1]==="rest"&&!!a.man&&(autoSlot(a.id),!a.man)'),run('JSON.stringify(a.slots)'));
    t("休息會恢復心力，一直工作會累",run('a.man=1;a.en=40;a.slots=["rest","rest","rest"];var c=G.biz.cov;c.tal=1;for(var i=0;i<4;i++)artWeek(L,a,1);var up=a.en;a.slots=["ad","live","film"];a.en=90;for(i=0;i<6;i++)if(L.art.indexOf(a)>=0)artWeek(L,a,1);up>40&&a.en<90'),run('up+"/"+a.en'));
    run('var L=NB("talent",2);var g0=scoutBlock("open"),e=scout("open");DAYS(10);');t("可以找新人來簽",run('e===""&&L.cand.length>0&&(function(){var c=L.cand[0],n=L.art.length;LVL("talent",3);var x=signArt(c.id,.4,2);return x===""&&L.art.length===n+1;})()'),run('e+" "+L.cand.length'));
    t("藝人數量有上限",run('L.art.length<=artCap(L)&&(function(){for(var i=0;i<60;i++){L.cand=[newArtist(3000)];signArt(L.cand[0].id,.4,2);}return L.art.length<=artCap(L);})()'),run('L.art.length+"/"+artCap(L)'));
    // AI
    run('var L=NB("aico",2);LVL("aico",4);');t("算力分配加起來永遠 100",run('var ok=1;for(var i=0;i<200;i++){setSplit(irand(0,2),pick([-10,10,5,-25]));if(sum(L.split,function(x){return x;})!==100||L.split.some(function(x){return x<0;}))ok=0;}ok')===1,run('L.split.join()'));
    t("機櫃要有地方放",run('var c=rackCap();buyRack(c)===""&&buyRack(1)!==""'));t("雲端最短租 28 天",run('setCloud(1)===""&&setCloud(-1)!==""'));
    run('L.split=[0,100,0];var e=trainStart("s","lang","buy");L.train.n=1;L.train.chk=1;DAYS(1);');t("訓練完會有自己的模型",run('e===""&&(L.models.length===1||L.odd===1)&&!L.train'),run('e+JSON.stringify(L.train)'));
    run('L.live=[{c:"測試",n:"客服",fee:500,u:1e6,m:L.models[0]?L.models[0].id:0,t:"ai_bot",e:.01,sat:80,d:G.day}];if(!L.models.length){L.models=[{id:7,n:"x",cap:50,sp:"lang",k:"s",day:1}];L.live[0].m=7;}var s0=80;L.split=[60,30,10];for(var i=0;i<6&&L.live.length;i++)BZ.aico.week(L);');t("算力不夠，客戶會不滿意",run('!L.live.length||L.live[0].sat<60'),run('JSON.stringify(L.live)'));
    run('var L=NB("aico",2);var p=TAKE("ai_bot",0);DAYS(45);');t("AI 案做完會變成每月付費的客戶",run('L.live.length+L.wait.length+G.biz.todo.length>0||L.n>0'),run('JSON.stringify([L.live,L.wait])'));
  });

  group("biz3",function(){                    // 活動、餐飲、電商、教育、旅宿
    run('var L=NB("event",2);var p=TAKE("ev_party",0);');t("活動有五個箱子，總共 10 格",run('EBOX_KEYS.length===5&&sum(EBOX_KEYS,function(k){return p.box[k];})===10'));
    t("箱子滿 10 格就不能再加",run('evMove(p.id,EBOX_KEYS[0],1)!==""&&evMove(p.id,EBOX_KEYS[0],-1)===""&&evMove(p.id,EBOX_KEYS[1],1)===""&&sum(EBOX_KEYS,function(k){return p.box[k];})===10'));
    run('G.queue=[];evShow(p);var n=0,w=p.box;while(p.phase==="show"&&n<9){n++;var a=G.biz.todo.filter(function(x){return x.kind==="eshow";})[0];if(!a)break;askDo(a.id,0);}');t("當天剛好五關，過完才結案",run('n===5&&L.shows===1&&!G.projects.some(function(x){return x.id===p.id;})'),run('n+" "+L.shows'));
    t("準備越多，成功率越高",run('var p=TAKE("ev_party",0);evShow(p);var k=EVTS[p.evs[0]].b;p.box[k]=0;var a=evOdds(p,0);p.box[k]=5;var b=evOdds(p,0);b>a+.3||b>=.97'),run('a+"/"+b'));
    run('var L=NB("event",3);LVL("event",5);var k=Object.keys(EOWN)[0],e=ownStart(k);for(var i=0;i<34;i++){DAYS(1);G.biz.todo.slice().forEach(function(a){askDo(a.id,0);});}');t("自己主辦的活動會開場、有收入",run('e===""&&!L.own&&L.tot>0'),run('e+JSON.stringify(L.own)'));
    // 餐飲
    run('var L=NB("food",2);LVL("food",3);G.money=1e8;');t("可以開店，有上限",run('var c=0;while(!foodOpen("cloud")&&c++<40);L.shops.length===FCAP[3]&&foodOpen("cloud")!==""'),run('L.shops.length'));
    t("加盟店不能比直營的兩倍還多",run('LVL("food",3);for(var i=0;i<60;i++){L.frD=-99;foodFr();}L.fr<=L.shops.length*2'),run('L.fr'));t("菜單數量有上下限",run('Object.keys(DISH).forEach(function(k){if(L.menu.indexOf(k)<0)foodDish(k);});var mx=L.menu.length;L.menu.slice().forEach(function(k){foodDish(k);});mx<=FMENU[1]&&L.menu.length===FMENU[0]'),run('mx+"/"+L.menu.length'));
    t("主廚能力好，餐點品質比較高",run('memoClear();staffOf("crew").forEach(function(s){s.skill=30;});var a=foodQ(L);memoClear();staffOf("crew").forEach(function(s){s.skill=90;});var b=foodQ(L);b>a'));
    // 電商
    run('var L=NB("shop",2);DAYS(2);');t("每兩個月一個檔期，有三樣以上商品",run('L.goods.length>=3&&L.goods.every(function(g){return g.est>0&&isFinite(g.D);})'),run('JSON.stringify(L.goods)'));
    run('L.st="plan";G.biz.todo=[];var m0=G.money,c=shopCash(L),e=shopBuy();');t("進貨付錢，只能進一次",run('e===""&&Math.abs(m0-G.money-c)<=1&&shopBuy()!==""'),run('e+" "+(m0-G.money)+"/"+c'));
    run('DAYS(75);');t("檔期結束會結算和出清",run('L.hist.length>=1&&L.hist.every(function(h){return h.r>=0&&h.r<=1&&isFinite(h.p);})'),run('JSON.stringify(L.hist)'));
    // 教育
    run('var L=NB("edu",2);DAYS(60);');t("第一班 56 天後畢業",run('L.term>=1&&L.grad>=15'),run('L.term+"/"+L.grad'));t("班越大，教得越吃力",run('memoClear();var a=eduQ(L,{s:"code",n:0}),b=eduQ(L,{s:"code",n:3});a>b'));t("同一門課開越多班，想上的人越少",run('L.cls=[];var a=eduDemand(L,"code");L.cls=[{s:"code",n:0,st:9},{s:"code",n:0,st:9}];eduDemand(L,"code")<a'));
    // 旅宿
    run('var L=NB("inn",2);');t("旺季滿、淡季空，價格高的住房率低",run('var a=[];[1,2,3,4,5,6,7,8,9,10,11,12].forEach(function(m){G.month=m;a.push(innOcc(L,false));});G.month=1;L.price=[0,0,0];var lo=innOcc(L,false);L.price=[3,3,3];var hi=innOcc(L,false);Math.max.apply(null,a)>Math.min.apply(null,a)*1.2&&hi<lo&&a.every(function(x){return x>=0&&x<=1;})'),run('a.join()+" "+lo+" "+hi'));
    t("客房有上限",run('G.money=1e9;var n=0;while(!innAdd(1)&&n++<500);L.rooms===INCAP[L.lv]'),run('L.rooms'));
  });

  group("biz4",function(){                    // 顧問、影視、資安、電競、組合技、要決定的事
    run('var L=NB("consult",2);var p=TAKE("co_shop",0);');t("診斷：能查的次數有限，不能重複查",run('var n=p.pz.act;for(var i=0;i<PLACE.length;i++)conLook(p.id,i);p.pz.seen.length===Math.min(n,PLACE.length)&&p.pz.act===Math.max(0,n-PLACE.length)'),run('JSON.stringify(p.pz)'));
    t("每一題四個原因，線索分得出來",run('PUZ.every(function(q){return q.c.length===4&&q.c.every(function(c){return c[0]&&Object.keys(c[1]).length>=2;})&&q.c.every(function(c,i){return q.c.every(function(d,j){return i===j||JSON.stringify(c[1])!==JSON.stringify(d[1]);});});})'));
    run('p.pz.ans=-1;conAns(p.id,p.pz.c);var a=p.pay;BZ.consult.pre(p,L);var g=p.pay;p.pay=a;p.pz.ans=(p.pz.c+1)%4;BZ.consult.pre(p,L);');t("答對多拿，答錯少拿",run('g>a&&p.pay<a'),run('a+" "+g+" "+p.pay'));
    // 影視
    run('var L=NB("film",3);LVL("film",3);G.money=1e8;var e=filmStart(Object.keys(FGEN)[0],"s",0);');t("可以開拍，拍的時候不能開第二部",run('e===""&&!!L.cur&&filmBlock("s",0)!==""'),run('e'));
    t("票房機率加起來是 100%",run('var o=filmOdds(L,L.cur);Math.abs(sum(o,function(x){return Array.isArray(x)?x[x.length-1]:x;})-1)<.02'),run('JSON.stringify(o)'));
    run('for(var i=0;i<400&&(L.cur||!i);i++){DAYS(1);G.biz.todo.slice().forEach(function(a){askDo(a.id,0);});}');t("片子會拍完上映",run('!L.cur&&L.done.length>=1&&L.done[0].v>=0'),run('JSON.stringify(L).slice(0,300)'));
    // 資安
    run('var L=NB("cyber",2);');t("開局兩位客戶，待命人數不能比工程師多",run('L.cl.length===2&&(function(){for(var i=0;i<20;i++)cyOn(1);return L.on<=Math.max(1,staffOf("eng").length);})()'),run('L.cl.length+" "+L.on'));
    t("成功率在合理範圍，工程師越強越高",run('memoClear();staffOf("eng").forEach(function(s){s.skill=35;});var a=cyOdds(L);memoClear();staffOf("eng").forEach(function(s){s.skill=90;});var b=cyOdds(L);b>a&&a>=.1&&b<=.97'));
    // 電競
    run('var L=NB("esport",2);');t("五位先發、兩位替補，不算員工",run('L.pl.length===7&&esTop(L).length===5&&G.staff.length===3'));t("戰術互相剋",run('Object.keys(ESTAC).every(function(k){return ESTAC[ESTAC[k].beat]&&ESTAC[k].beat!==k;})'));
    run('DAYS(336);');t("一年打完兩季，名次和勝場合理",run('L.hist.length===2&&L.hist.every(function(h){return h.r>=1&&h.r<=8&&h.w>=0&&h.w<=14;})'),run('JSON.stringify(L.hist)'));
    // 組合技
    t("組合技：兩條線都到 3 級才有",run('NB("build",5);openLine("aico");LVL("build",3);LVL("aico",2);var a=combo("build","aico");LVL("aico",3);!a&&combo("build","aico")&&COMBO.every(function(c){return BIZ[c[0]]&&BIZ[c[1]]&&c[2]&&c[3];})'));
    // 要決定的事：沒處理會自己用預設
    run('NB("build",2);G.biz.todo=[];var a=bizAsk("build","wacc","小明",3);');t("要決定的事留在清單，過期用預設",run('G.biz.todo.length===1&&(DAYS(5),!G.biz.todo.some(function(x){return x.kind==="wacc";}))'));
    t("有負責人就不用自己選",run('setLead("build",G.staff[0].id,"safe")===""&&(G.biz.todo=[],bizAsk("build","wacc","小華",3),G.biz.todo.length===0)'));t("同一個人不能顧兩條線",run('G.stage=4;openLine("talent");setLead("talent",G.staff[0].id)!==""'));
    t("所有要決定的事都能顯示",run('Object.keys(ASK).every(function(k){return typeof ASK[k].ch==="function"&&ASK[k].title&&ASK[k].text;})'));
    // 接案當下跳出來的問題，要認得是哪一件案子
    [["build","plumb"],["event","ev_party"],["consult","co_shop"]].forEach(function(x){
      run('NB("'+x[0]+'",2);var o=OFR("'+x[1]+'",0);o.bid=null;G.queue=[];G.biz.pop={};G.biz.popN=0;acceptOffer(o.id);var q=G.queue.filter(function(e){return e.type==="event";})[0],p=G.projects[G.projects.length-1];');
      t(x[0]+" 接案時的問題有寫出客戶",run('!!q&&q.ev.text.indexOf(p.client)>=0&&q.ev.choices.length>=2'),run('q&&q.ev.title+q.ev.text'));
    });
    run('NB("event",2);var o=OFR("ev_party",0);o.bid=null;G.queue=[];acceptOffer(o.id);var p=G.projects[G.projects.length-1];G.queue[0].ev.choices[2].fn();');t("按下去真的有用：重押的兩箱變成 4 格",run('p.box[p.risk[0]]===4&&p.box[p.risk[1]]===4'),run('JSON.stringify(p.box)'));
    // 專用房間
    t("專用房間要有那條線才能蓋",run('NB("build",4);G.money=1e8;var r="";["siteoffice","agency","modellab","rehearse","testkit","editroom","esroom"].map(function(x){return roomBiz(x)?1:0;}).join("")')==="1000000");
    t("負責的人手：顧店優先，最多用掉八成",run('NB("food",2);bizL("food").shops=[1,2,3,4,5,6,7,8].map(function(){return {t:"cloud",d:1,n:"x"};});bizDuty();var d0=G.biz.duty.fld;feedProjects("fld",10,G.staff[0]);Math.abs(d0-G.biz.duty.fld-8)<1e-9'),run('d0+" "+G.biz.duty.fld'));
  });

  group("bizsave",function(){                 // 存檔
    KEYS.forEach(function(k){
      run('runBot({strat:"adv",style:"tech",diff:"normal",seed:77,years:.45,co:"'+k+'"});var J=serialize(),er="";try{applySave(JSON.parse(J));}catch(x){er=x.stack;}');
      t(k+" 存檔讀回來一樣",!run('er')&&run('(function(){function f(j){var l=[];(function g(o,p){if(o&&typeof o==="object")Object.keys(o).forEach(function(k){if(k!=="seat")g(o[k],p+"."+k);});else if(o!=null)l.push(p+"="+o);})(JSON.parse(j),"");return l.sort().join();}return f(serialize())===f(J);})()'),run('er'));
      // 每個欄位都弄壞一次：不能當掉，也不能留下壞數字
      t(k+" 欄位壞掉也讀得進來",run('(function(){var L0=JSON.parse(J).biz.lines["'+k+'"],bad=[];Object.keys(L0).forEach(function(f){["x",{},[null]].forEach(function(v){var o=JSON.parse(J);o.biz.lines["'+k+'"][f]=v;try{applySave(o);DAYS(7);if(!isFinite(G.money))bad.push(f+"→錢");}catch(e){bad.push(f+"="+JSON.stringify(v)+" "+e.message+(e.stack||"").split("\\n")[1]);}});});return bad.slice(0,4).join(" | ");})()')==="",run('(function(){var L0=JSON.parse(J).biz.lines["'+k+'"],bad=[];Object.keys(L0).forEach(function(f){["x",{},[null]].forEach(function(v){var o=JSON.parse(J);o.biz.lines["'+k+'"][f]=v;try{applySave(o);DAYS(7);if(!isFinite(G.money))bad.push(f+"→錢");}catch(e){bad.push(f+"="+JSON.stringify(v)+" "+e.message+(e.stack||"").split("\\n")[1]);}});});return bad.slice(0,6).join(" | ");})()'));
    });
    run('runBot({strat:"adv",style:"tech",diff:"normal",seed:5,years:.5});var o=JSON.parse(serialize());delete o.biz;delete o.co;o.v=4;var er="";try{applySave(o);}catch(x){er=x.stack;}');
    t("第 4 版舊存檔會變成軟體公司，可以加開事業",run('!er&&G.co==="soft"&&!bizKeys().length&&G.v===SAVE_VER&&SAVE_VER>=5&&(G.stage=3,G.money=1e7,memoClear(),openLine("build")===""&&bizKeys().length===1)'),run('er'));
    run('DAYS(60);');t("舊存檔加開事業後繼續玩，數字正常",!run('scan(G,"G",0,[]).join()'),run('scan(G,"G",0,[]).join()'));
    ['{"lines":5}','[]','"x"','{"lines":{"nope":{}},"main":"nope"}','{"lines":{"build":7},"todo":[1,{"kind":"zzz"}]}'].forEach(function(b){run('var o=JSON.parse(serialize());o.biz='+b+';var er="";try{applySave(o);DAYS(3);}catch(x){er=x.stack;}');t("事業資料整塊壞掉 "+b.slice(0,24),!run('er'),run('er'));});
  });

  group("bizsim",function(){                  // 每種公司真的玩一年半。SHARD=0/3 只跑其中三分之一，可以同時開三個
    var SH=(process.env.SHARD||"0/1").split("/"),KL=KEYS.filter(function(k,i){return i%SH[1]===+SH[0];});
    KL.forEach(function(k){
      run('BOTERR.length=0;runBot({strat:"adv",style:"tech",diff:"normal",seed:616,years:1.5,co:"'+k+'"});');var n=run('scan(G,"G",0,[]).join()');
      t(k+" 一年半後數字都正常",!n,n);t(k+" 沒有倒閉，事業有升級",run('!G.over&&bizL("'+k+'").lv>=2'),run('G.over+" "+bizL("'+k+'").lv'));t(k+" 蓋房間沒有失敗",!run('BOTERR.join()'),run('BOTERR.slice(0,2).join()'));
    });
    KL.forEach(function(k){var A=[0,1].map(function(){run('runBot({strat:"adv",style:"tech",diff:"normal",seed:88,years:.35,co:"'+k+'"})');return run('serialize()');});t(k+" 同種子同操作結果相同",A[0]===A[1]);});
    if(SH[0]==="0"){run('runBot({strat:"adv",style:"tech",diff:"normal",seed:12,years:.6,co:"build"});G.stage=6;G.money=1e8;memoClear();["talent","aico","food","edu"].forEach(function(k){openLine(k);});for(var i=0;i<250;i++){botDay();var g=0;while(!stepTime(60)&&g++<50);maybeEvent();botQueue();}');t("一家公司同時經營五條線",run('bizKeys().length===5')&&!run('scan(G,"G",0,[]).join()'),run('bizKeys().join()+scan(G,"G",0,[]).join()'));}
  });
};
