/* 八種新背景、七個新劇本、四個新結局、時代變冷的測試，由 test.js 載入。組別：scen8 背景和結局、scen8b 劇本 */
module.exports=function(group,t,run){
  run('function S8(st,co){newGame({name:"a",color:"sun",style:st,diff:"normal",seed:71,co:co});memoClear();return co?bizL(co):null;}function S9(n){for(var i=0;i<n&&!G.over;i++){var g=0;while(!stepTime(60)&&g++<50);G.queue=[];}}');
  group("scen8",function(){
    t("八種背景的加成都有對到一行",run('Object.keys(START_STYLES).filter(function(k){return sty.call,START_STYLES[k].fx&&START_STYLES[k].fx.biz;}).map(function(k){return START_STYLES[k].fx.biz;}).join()')==="build,talent,aico,food,edu,film,esport,inn");
    t("工地主任：安全 75、多看兩天天氣、技術案 −10%",run('var L=S8("foreman","build"),a=L.safe;S9(2);var f=G.biz.fc.length;function PY(st){S8(st);G.offers=[];addOffer(0,"site");return G.offers[0].pay;}var p=PY("foreman")/PY("tech");a>=75&&f===5&&Math.abs(p-.9)<.04'),run('a+" "+f+" "+p'));
    t("經紀人：第一位藝人 8,000 粉，之後才開也有",run('var L=S8("manager","talent"),a=L.art[0].fans;S8("manager");G.stage=3;G.money=1e8;var e=openLine("talent");a===8000&&e===""&&bizL("talent").art[0].fans===8000'));
    t("研究員：2 個機櫃、研究 +15%、信任 −20%",run('var L=S8("scholar","aico"),a=L.racks-S8("tech","aico").racks;S8("scholar");addClient("甲",0);var c=clientBy("甲"),t0=c.trust;trustAdd("甲",10);var d=c.trust-t0;G.flags.rpv=0;G.research.rp=100;KDAY.forEach(function(f){f();});a===2&&Math.abs(d-8)<.01&&G.research.rp>=114'),run('a+" "+d+" "+G.research.rp'));
    t("餐車：第二家店 −30%",run('S8("tech","food");var a=shopCost("street");S8("cart","food");var b=shopCost("street");bizL("food").shops.push(bizL("food").shops[0]);var c=shopCost("street");Math.abs(b/a-.7)<.01&&c===a'));
    t("老師：第一班 +5、新人學得快、第一年收入 −10%",run('var a=S8("tech","edu").cls[0].st,b=S8("tutor","edu").cls[0].st;var m=G.money;bizInc("edu",1000,true);var v=G.money-m;G.year=2;m=G.money;bizInc("edu",1000,true);var g=growMult(G.staff[0]);G.staff[0].hired=-999;g/growMult(G.staff[0])>1.24&&b-a===5&&v===900&&G.money-m===1000'));
    t("導演：影片 +6、支出 +5%",run('function QX(st){var L=S8(st,"film");G.money=1e7;filmStart("love","s",0,1);return L.cur.qx;}var a=QX("director")-QX("tech");S8("director","film");var m=G.money;bizPay("film",1000);a===6&&m-G.money===1050'));
    t("選手：商戰 +3、恢復快",run('S8("tech");var a=restAdd();S8("athlete");restAdd()-a===12&&sty("war",0)===3'));
    t("民宿主人：多一間房、找案子慢一點",run('var a=S8("tech","inn").rooms,l=leadCost(0),b=S8("innkeep","inn").rooms;b===a+1&&Math.abs(leadCost(0)/l-1.15)<.01'));
    t("時代往前走，有些事業會變冷",run('S8("tech","food");var i=ERAS.findIndex(function(e){return e.id==="robo";});G.era.i=i;memoClear();var b=bizMul("food"),a=_s8Mul("food");eraCold("food")&&Math.abs(b/a-.93)<.01&&Object.keys(ERA_COLD).every(function(e){return ERAS.some(function(x){return x.id===e;})&&ERA_COLD[e].every(function(k){return BIZ[k]&&BIZ[k].era.indexOf(e)<0;});})'),run('b/a'));
    t("四個新結局都到得了",run('function EN(){return endingOf().id;}var r=[];var L=S8("tech","build");L.lv=5;L.n=30;r.push(EN());L=S8("tech","talent");L.lv=5;G.stats.famous=20;r.push(EN());L=S8("tech","aico");L.lv=5;for(var i=0;i<10;i++)L.live.push({c:"a",n:"b",fee:9,u:1,m:0,t:"ai_bot",e:.005,sat:80,d:0,fm:0,g:1,um:1});r.push(EN());S8("tech");Object.keys(BIZ).slice(0,8).forEach(function(k){G.biz.lines[k]=newLine(k,true);G.biz.lines[k].lv=4;});memoClear();r.push(EN());r.join()')==="builder,launch,kindai,hundred",run('r.join()'));
    t("結局、劇本的代號不重複",run('[ENDINGS,SCENARIOS].every(function(l){return new Set(l.map(function(x){return x.id;})).size===l.length;})'));
  });
  group("scen8b",function(){
    ["hands","faded","gpucold","summer","allsorts","onething","champ"].forEach(function(id){
      run('newGame({name:"a",color:"sun",style:"tech",diff:"normal",seed:19,scen:"'+id+'"});var S=scenOf(),ks=bizKeys().join(),st0=G.scen.st,ok0=S.test();var s=serialize(),o=JSON.parse(s);o=o.g||o.G||o;var b=JSON.stringify(o.biz);G=migrate(o);var same=JSON.stringify(G.biz)===b;');
      t(id+" 開得起來，一開始還沒達成，存讀檔一樣",run('st0==="on"&&!ok0&&same'),run('ks+" "+st0+ok0+same'));
      t(id+" 一開始大家都有座位，錢沒有少",run('seatNeed().length===0&&G.money===(S.set.money==null?G.money:S.set.money)'),run('seatNeed().length+" "+G.money'));
      run('S9(120);');t(id+" 玩 120 天數字正常",run('scan(G,"G",0,[]).join()')==="");
    });
    t("算力寒冬的機櫃是三倍",run('newGame({name:"a",color:"sun",style:"tech",diff:"normal",seed:19});var a=RACK.cost;newGame({name:"a",color:"sun",style:"tech",diff:"normal",seed:19,scen:"gpucold"});RACK.cost===a*3'));
    t("什麼都做一點：8 條線、最高 3 級",run('newGame({name:"a",color:"sun",style:"tech",diff:"normal",seed:19,scen:"allsorts"});bizXp("food",99999);bizXp("food",99999);lineCap()===8&&bizL("food").lv===3'),run('bizL("food").lv'));
    t("只做一件事：開了一條就不能再開",run('newGame({name:"a",color:"sun",style:"tech",diff:"normal",seed:19,scen:"onething"});var a=openLine("toy"),b=lineBlock("food");a===""&&b!==""'),run('a+b'));
    t("最後一個夏天：9 月就會知道結果",run('newGame({name:"a",color:"sun",style:"tech",diff:"normal",seed:19,scen:"summer"});G.money=1e6;G.stats.profit=-9e9;S9(28*8+2);G.scen.st')==="fail",run('G.scen.st+G.month'));
    t("最後一個夏天：賺夠了就贏",run('newGame({name:"a",color:"sun",style:"tech",diff:"normal",seed:19,scen:"summer"});G.stats.profit=9e5;S9(30);G.scen.st')==="win");
  });
};
