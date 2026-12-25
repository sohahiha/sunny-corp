/* 高樓與電梯的測試，由 test.js 叫進來 */
module.exports=function(group,t,run){
  run('function zTow(n,st){newGame({name:"塔",color:"sun",style:"tech",diff:"normal",seed:7,co:"soft"});G.queue=[];G.stage=st||9;G.money=9e9;return towGift(n,"std",function(q){return q.i>=1&&q.i<=3;});}function zDays(n){for(var i=0;i<n;i++){endDay();var g=0;while(G.queue.length&&g++<40){var q=G.queue.shift();if(q.ev)q.ev.choices[0].fn();}}}');
  group("tower",function(){
    run('newGame({name:"a",color:"sun",style:"tech",diff:"normal",seed:5,co:"soft"});G.queue=[];G.stage=5;G.money=5e8;SP.gift();while(G.floors<4){var e_=rentFloor();if(e_)break;}');
    t("全國企業可以蓋到 4 樓",run('G.floors===4'));t("沒準備不能蓋 5 樓",run('!!rentFloor()&&G.floors===4'));
    t("選好塔樓大小",run('towPlate("std")===""&&G.tow.pl.w===20'));t("先做地質，才能做地基",run('!!prepGo("base")&&prepGo("geo")===""&&prepGo("permit")===""'));
    run('zDays(15)');t("地質有結果",run('prepDone("geo")&&!!TGEO[G.tow.pre.gv]&&prepGo("base")===""'));run('zDays(29)');
    t("一次蓋 4 層比較便宜",run('towQuote(4).c<4*towQuote(1).c'));t("開工扣錢",run('var m_=G.money;towStart(4,false)===""&&G.money===m_-G.tow.job.cost'));run('zDays(60)');t("蓋到 8 樓",run('G.floors===8&&!G.tow.job'));t("全國企業最高 8 樓",run('G.money=1e10,/跨國/.test(towWhy(1))'));
    t("有上樑紀念品",run('G.xm.free.t_beam>0||G.stats.beam>0'));
    run('G.stage=9');t("13 樓以前要深地基",run('towWhy(4)===""&&(G.floors=12,memoClear(),true)&&/深地基/.test(towWhy(1))'));
  });
  group("tower2",function(){
    t("可以做出 30 樓",run('zTow(30)===""&&G.floors===30&&SP.fl.length===31'));t("每一層樓梯口都走得到",run('SP.fl.every(function(F,f){return !F||f<5||BD.coreOk(F.B,F.N);})'));
    t("出租後那層不收月費",run('var f0=floorRent();useSet(6,"let");towOffers(3);var e1=towLet(0,6);e1===""&&!!G.tow.ten[6]&&floorRent()<f0'));t("租金有進帳",run('towRent(6)>0&&(G.tow.off=[],tenMonth(),G.tow.inc>=0)'));
    t("出租的樓不能裝修",run('/租給/.test(SP.commit(6,{ok:true}))'));t("避難層讓疏散變快",run('var a_=evacMin();useSet(9,"ref");useSet(20,"ref");evacMin()<a_'));t("避難層拿掉會擋下來",run('!!useSet(9,"own")'));
    t("照抄一層",run('towDesks(7,4)===4&&(SP.index(),SP.auto(),memoClear(),G.money=1e9,tplPaste(floorTpl(7),8)==="")&&SP.fl[8].B.items.filter(function(i){return i.t==="desk";}).length===4'));
    t("頂樓",run('roofSet("dome")===""&&/頂樓/.test(towWhy(1))||G.floors===30'));t("存檔讀回來一樣",run('var a1=serialize();applySave(a1);G.floors===30&&!!G.tow.ten[6]&&G.tow.roof==="dome"&&SP.fl.length===31'));t("存檔不會太大",run('serialize().length<700000'));
    t("壞掉的存檔也能開",run('var o_=JSON.parse(serialize());o_.tow={pl:"x",ten:5,job:{n:-1}};o_.lift={lv:9,down:-3,more:[{dx:1},5,{dx:3,lv:7,s:[1]}],fr:7};applySave(JSON.stringify(o_));G.lift.more.length===1&&G.lift.more[0].lv===3&&!G.lift.fr'));
  });
  group("lift",function(){
    run('zTow(12);G.money=1e9;for(var i_=5;i_<13;i_++)useSet(i_,"let");for(i_=5;i_<13;i_++)G.tow.ten[i_]={t:"law",n:"事務所",m:1,y:2,left:24,hap:70,riv:0};memoClear();');
    t("一台不夠載",run('liftWorst()>1&&liftSlowAt(9)>0&&liftSlowAt(9)<=.08'));t("加一台有預估",run('var q_=liftIf("std");q_[1]<q_[0]&&liftAll().length===1'));
    t("裝第二台",run('liftAdd("std")===""&&liftAll().length===2&&SP.fl.every(function(F,f){return !f||F.B.items.some(function(i){return i.t==="shaft";});})'));t("安裝中不能搭",run('liftOff(liftAll()[1])'));run('zDays(9)');t("裝好了",run('!liftOff(liftAll()[1])'));
    t("自動分區每層都停得到",run('liftAuto(),liftAm().un.length===0'));t("分區後比每層都停好",run('var a2=liftWorst(),z2=JSON.stringify(G.lift);liftAll().forEach(function(L){delete L.s;});memoClear();var b2=liftWorst();G.lift=JSON.parse(z2);memoClear();a2<=b2+.001'));
    t("至少要停一樓",run('/一樓/.test(liftSetStops(1,[3,4]))'));t("自己排會記住",run('liftSetStops(1,[1,8,9])===""&&G.lift.man===1&&liftRange(liftAll()[1])==="1、8～9 樓"'));t("升級變不擠",run('liftAuto();var w1=liftWorst();liftUpOne(0);liftUpOne(1);liftWorst()<w1'));
    t("故障會停用再修好",run('liftFail(1,"cable");liftOff(liftAll()[1])&&(zDays(8),liftAll()[1].x!=="cable")'));t("裝太多會擋下來",run('while(liftAll().length<liftMax(12)&&!liftAdd("std"));!!liftBuyBlock("std")'));
    t("小人知道要搭哪一台",run('for(var ok_=true,f_=2;f_<13;f_++){var h_=liftHop(1,f_);if(h_&&liftStops(liftAll()[h_.i]).indexOf(h_.f)<0)ok_=false;}ok_'));t("4 樓以下照舊",run('newGame({name:"b",color:"sun",style:"tech",diff:"normal",seed:5,co:"soft"});!liftTall()&&liftSlowAt(1)===0'));
  });
  group("towev",function(){
    run('zTow(30);G.money=1e9;G.stats=G.stats||{};');
    t("每個事件的每個選項都能用",run('var bad_=[];TOWEV.forEach(function(E){E[4].forEach(function(c,i){try{var x=KIT.towev({d:{id:E[0]}});if(!x||!x.text||/\\{/.test(x.text+x.choices[i].say))bad_.push(E[0]);x.choices[i].fn();}catch(e){bad_.push(E[0]+e.message);}});});LIFTEV.forEach(function(E){E[3].forEach(function(c,i){try{var x=KIT.liftev({d:{id:E[0]}});if(/\\{/.test(x.text))bad_.push(E[0]);x.choices[i].fn();}catch(e){bad_.push(E[0]+e.message);}});});["towtop","towhear","towevac","towfire","liftstuck"].forEach(function(k){for(var i=0;i<2;i++)try{var x=KIT[k]({d:{f:8,i:0,id:"quake"}});(x.choices[i].fn||String)();}catch(e){bad_.push(k+e.message);}});bad_.join()')==="");
    t("租客的故事走得完",run('TENANT_KEYS.forEach(function(k,i){G.tow.use[5+i]="let";G.tow.ten[5+i]={t:k,n:"x",m:1,y:1,left:9,hap:70,riv:0};});TSTORY.every(function(S){G.tow.st[S.id]=[0,1];for(var i=0;i<3;i++){var x=KIT.towsto({d:{id:S.id}});if(!x)return false;x.choices[0].fn();}return !KIT.towsto({d:{id:S.id}});})'));
    t("頂樓、說明會、接高樓案、沙盒都能用",run('G.tow.job={n:4,all:4,d:0,need:7,rush:0,cost:1e7};var h_=KIT.towhear(),ok2=h_.choices.length===3;h_.choices[2].fn();ok2=ok2&&G.tow.job.n===2;G.tow.job=null;G.tow.roof="dome";KIT.towroof({d:{k:"star"}}).choices[0].fn();G.tow.roof="mast";KIT.towroof({d:{k:"mast"}}).choices[1].fn();ok2'));
    t("租客那層不能指定房間",run('/出租/.test(canBuildRoom(floorKeys(5)[0],"open"))'));
    t("天天過得下去，沒有壞數字",run('zDays(400);isFinite(G.money)&&liftAll().every(function(L){return isFinite(L.c)&&L.c>=0;})'));
    t("沙盒可以直接從 20 樓開始",run('newGame({name:"s",color:"sun",style:"tech",diff:"normal",seed:3,mode:"sandbox",sand:{money:1e8,stage:8,fl:20},co:"soft"});G.floors===20&&!G.flags.towGift&&liftAm().un.length===0'));
    ["onelift","empty16"].forEach(function(id){t("劇本 "+id+" 開得起來",run('newGame({name:"c",color:"sun",style:"tech",diff:"normal",seed:3,scen:"'+id+'",co:"soft"});G.floors>=12&&!scenOf().test()'));});
  });
};
