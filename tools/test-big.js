/* 聖誕大更新的測試，由 test.js 載入。組別：big 天災、大時代、後期事件、年度主題，bigipo 搶經營權、下市、買股票，bigsave 新劇本和存檔 */
module.exports=function(group,t,run){
  run("var zBB=[];function zBX(){[].slice.call(arguments).forEach(function(s){if(typeof s===\"string\"&&/undefined|NaN|\\[object|\\{(old|riv)\\}/.test(s))zBB.push(s.slice(0,90));});}\nfunction zBN(sd,o){newGame(Object.assign({name:\"a\",color:\"sun\",diff:\"normal\",seed:sd,co:\"soft\"},o||{}));G.queue=[];G.kit.ask=[];}\nfunction zBQ(j){var g=0;while(G.queue.length&&g++<20){var q=G.queue.shift(),e=q.ev;if(!e)continue;zBX(e.title,e.text,e.kit&&e.kit.note);e.choices.forEach(function(c){zBX(c.t,c.sub);});zBX(e.choices[j%e.choices.length].fn());}}\nfunction zBP(sd){zBN(sd);G.stage=3;G.money=9e6;G.rep=75;while(G.staff.length<14)G.staff.push(newStaff([\"eng\",\"des\"][G.staff.length%2],55));G.rev3=[9e5,1.2e6,1.6e6];G.exp3=[2e5,2e5,2e5];Object.assign(G.ipo,ipoFresh(),{st:1,d0:G.day,step:\"uw\"});ipoUw(\"corner\");G.ipo.rd=roadAuto();G.ipo.step=\"go\";G.ipo.rs=12;G.ipo.bell=\"all\";var e=ipoRing();dirSet(dirAuto());return e;}\nfunction zBR(n,j){for(var d=0;d<n&&!G.over;d++){endDay();zBQ(j||0);}}\nfunction zBD(id,j){zBN(DIS_KEYS.indexOf(id)*3+j+1,{co:DIS[id].hit[0]});G.stage=3;G.money=6e5;G.rev3=[2e5,2e5,2e5];G.exp3=[5e4,5e4,5e4];G.day=400;G.dom=9;G.month=DIS[id].mo[0];if(j===2)DPREP_KEYS.forEach(function(k){G.dis.prep[k]=1;});disStart(id);for(var d=0;d<110&&(G.dis.cur||d<2);d++){own(function(){disDay();});kitPump();zBQ(j);G.day++;}return !G.dis.cur&&G.dis.hist.length===1&&G.money>0;}\nfunction zBC(k,j){zBN(CHAP_KEYS.indexOf(k)*3+j+1);G.stage=4;G.money=5e6;G.rev3=[1e6,1e6,1e6];G.day=1100;G.lng.chs=[k];for(var i=0;i<700&&!G.lng.chd[k];i++){G.day++;own(chDay);kitPump();zBQ(j);}return G.lng.chd[k]===j+1;}\nfunction zBL(j){G.equity=.12;function low(){HOLD_KEYS.forEach(function(k){G.ipo.h[k].s=8;});}low();raidStart();for(var d=0;d<50&&G.ipo.raid;d++){low();zBR(1,j);}}");
  function clean(){var b=run('zBB.slice(0,3).join(" / ")');run("zBB=[]");return b;}

  group("big",function(){
    run("DIS_KEYS").forEach(function(id){t("天災「"+run("DIS['"+id+"'].n")+"」三種選法都走得完，不會倒閉",[0,1,2].every(function(j){return run("zBD('"+id+"',"+j+")");})&&!clean());});
    run("CHAP_KEYS").forEach(function(k){t("大時代「"+run("CHAP['"+k+"'].n")+"」三種開頭都有結果",[0,1,2].every(function(j){return run("zBC('"+k+"',"+j+")");})&&!clean());});
    run('zBN(5);G.stage=5;G.money=9e6;G.rev3=[1e6,1e6,1e6];LATE.forEach(function(l){for(var j=0;j<2;j++){var e=KIT.late({d:{id:l[0]}});zBX(e.title,e.text);var c=e.choices[j];if(!c.t||!c.say)zBB.push("空白 "+l[0]);kitFx(c.fx);c.fn();zBX(c.say,kitHint(c.fx));}});');
    t("40 件後期的事都有兩種選擇",run("Object.keys(G.lng.late).length")===40&&!clean());
    t("12 個年度主題都算得出進度",run('YTH_KEYS.length===12&&YTH_KEYS.every(function(k){zBN(7);G.stage=5;G.lng.th={id:k,y:1,b:yCount()};var p=yProg();yEnd();return p&&p.length===3&&p[0]===p[0]&&G.lng.th===null;})'));
    t("做到主題有永久的好處",run('zBN(3);var a=loanRate(),b=lineCap();G.lng.dn={debt:1,second:1};loanRate()<a&&lineCap()===b+1'));
    t("傳奇規則：政策一年只能改兩項",run('zBN(3);G.stage=9;G.lng.dy=2;var k=POL_KEYS;[polSet(k[0],1),polSet(k[1],1),polSet(k[2],1)].map(function(x){return x?1:0;}).join("")')==="001");
  });
  group("bigipo",function(){
    t("從準備走到敲鐘",run("zBP(2)")===""&&run("isPub()")===true);
    t("股東都不滿意的時候會輸掉公司，照顧好可以拿回來",run('zBP(1);zBL(0);var L=!!G.ipo.lost;HOLD_KEYS.forEach(function(k){G.ipo.h[k].s=90;});zBR(130);L&&!G.ipo.lost&&!G.over')&&!clean());
    t("自己下市以後可以走到「買回自己的公司」",run('zBP(5);G.money=5e8;G.equity=.9;var e=delist();zBR(30);e===""&&!G.stock&&G.equity===1&&endingOf().id==="buyself"')&&!clean());
    t("買到 51% 就變成子公司",run('zBP(8);G.money=9e8;var r=rivAll().filter(rivPub)[0],s0=G.subs.length;[.05,.05,.1,.31].map(function(q){return portBuy(r.name,q);}).join("")===""&&G.subs.length===s0+1')&&!clean());
  });
  group("bigsave",function(){
    run("SCENARIOS.slice(-6)").forEach(function(s){t("劇本「"+s.name+"」開得起來，玩 30 天沒有錯",run('zBN(9,{co:null,mode:"scen",scen:"'+s.id+'"});G.queue=[];zBR(30);G.scen.id')===s.id&&!clean());});
    t("新系統的存檔讀回來一樣",run('zBP(3);zBR(20);var s1=serialize();applySave(s1);var a=JSON.parse(s1),b=JSON.parse(serialize());["ipo","pol","riv","dis","lng"].filter(function(k){return JSON.stringify(a[k])!==JSON.stringify(b[k]);}).join()')==="");
    t("壞掉的新資料讀得進來，也能繼續玩",run('[null,5,"x",[],{th:3,l:[1],ang:4,cur:{id:"zz"},on:[3],st:9,h:3,bd:{q:1},chs:[1]}].filter(function(x){var o=JSON.parse(s1);["ipo","pol","riv","dis","lng"].forEach(function(k){o[k]=x;});try{applySave(JSON.stringify(o));endDay();return false;}catch(e){return true;}}).length')===0);
    t("沒有新資料的舊存檔讀得進來",run('var o=JSON.parse(s1);["ipo","pol","riv","dis","lng","kit","xm"].forEach(function(k){delete o[k];});applySave(JSON.stringify(o));endDay();!!(G.ipo&&G.pol&&G.riv&&G.dis&&G.lng)'));
  });
};
