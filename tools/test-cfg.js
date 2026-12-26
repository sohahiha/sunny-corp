/* 行業設定檔的測試，由 test.js 載入。組別：cfg */
var vm=require("vm"),L=require("./load.js");
module.exports=function(group,t,run){
  group("cfg",function(){
    t("每一份設定檔都檢查得過",run('Object.keys(CFG).every(function(k){return !cfgCheck(k).length;})'),run('Object.keys(CFG).map(function(k){return k+"："+cfgCheck(k).join("；");}).join(" ")'));
    t("設定檔有 11 段，軟體設計是第一份",run('CFG_PARTS.length===11&&CFG_PARTS.every(function(p){return !!CFG.soft[p];})&&CO_SOFT===CFG.soft.info&&COGUIDE.soft===CFG.soft.tutorial.guide'));
    t("遊戲的表就是設定檔的內容",run('CFG.soft.roles.every(function(x,i){return ROLE_KEYS[i]===x.id&&(!x.name||ROLES[x.id].name===x.name);})&&CFG.soft.products.every(function(x,i){return CAT_KEYS[i]===x.id&&CATS[x.id].arpu===x.arpu;})&&CFG.soft.contracts.every(function(x,i){return CONTRACT_TYPES[i].id===x.id;})&&CFG.soft.events.every(function(x,i){return EVENTS[i].id===x.id;})&&CFG.soft.rooms.every(function(x){return ROOMS[x.id]&&(!x.name||ROOMS[x.id].cost===x.cost);})'));
    /* 改設定檔，遊戲要跟著變：證明沒有另外一份寫死的 */
    var c=L.load({patch:'CFG.soft.roles[0].name="程式師";CFG.soft.contracts[0].name="小網站";CFG.soft.start.first="brand";CFG.soft.products[0].arpu=9;CFG.soft.rooms[1].cost=77;CFG.soft.furniture[0].cost=55;CFG.soft.events=CFG.soft.events.filter(function(x){return x.id!=="outage";});CFG.soft.milestones.quarter=CFG.soft.milestones.quarter.slice(0,3);CFG.soft.tutorial.guide.flow[0]="改過";CFG.soft.roles[1].w=0;'});
    function q(s){return vm.runInContext(s,c);}
    t("改設定檔，職位、案子、產品、房間、家具、事件、教學都跟著變",q('ROLES.eng.name==="程式師"&&TPL.site.name==="小網站"&&CATS.tool.arpu===9&&ROOMS.dev.cost===77&&BD.ITEMS.srv.cost===55&&!EVENTS.some(function(e){return e.id==="outage";})&&COGUIDE.soft.flow[0]==="改過"&&!ROLE_W.des'));
    q('newGame({name:"a",color:"sun",style:"tech",diff:"normal",seed:5})');
    t("改設定檔，開局的案子和季度任務跟著變",q('G.offers[0].tpl==="brand"&&G.objectives.map(function(o){return o.k;}).sort().join()==="contracts,score,staff"'),q('G.offers[0].tpl+" "+G.objectives.map(function(o){return o.k;}).join()'));
    /* 檢查程式抓得到寫錯的地方 */
    [["少一段",'delete CFG.soft.kpis'],["開局案子寫錯",'CFG.soft.start.first="xx"'],["沒有核心空間",'CFG.soft.rooms.forEach(function(x){x.layer="support";})'],["職位沒地方坐",'ROOMS.open.roles=[];ROOMS.dev.roles=[]'],["產出沒有人做",'CFG.soft.contracts[0].need={zz:1}'],["任務不存在",'CFG.soft.milestones.quarter.push({id:"zz"})']].forEach(function(b){
      var d=L.load();vm.runInContext(b[1],d);t("抓得到："+b[0],vm.runInContext('cfgCheck("soft").length>0',d));});
    [["職位名字打錯",'CFG.soft.roles[2].id="zz"'],["事件不存在",'CFG.soft.events.push({id:"zz"})']].forEach(function(b){var e="";try{L.load({patch:b[1]});}catch(x){e=x.message;}t("載入時就擋下："+b[0],/設定檔 soft/.test(e),e);});
    /* 第二份設定檔：自己的事件和任務不會跑到別家公司 */
    var d=L.load({old:true});function r(s){return vm.runInContext(s,d);}
    r('CFG.farm=Object.assign({},CFG.soft,{info:BIZ.farm,start:{need:["farmer"],first:"site"},events:CFG.soft.events.filter(function(x){return !x.make;}).concat([{id:"cow",w:1,cond:function(){return true;},make:function(){return {title:"牛",text:"",choices:[]};}}]),milestones:{steps:CFG.soft.milestones.steps,quarter:["staff","morale","income"].map(function(k){return {id:k};})}});cfgEvents("farm",EVENTS);');
    r('cfgCo=function(){return G&&G.co==="farm"?CFG.farm:CFG.soft;};swOn=function(){return !G||G.co!=="farm";};newGame({name:"a",color:"sun",style:"tech",diff:"normal",seed:5,co:"farm"})');
    t("有自己設定檔的公司，用自己的事件和任務",r('var p=evPool().map(function(e){return e.id;});p.indexOf("cow")>=0&&p.indexOf("outage")<0&&p.indexOf("trip")>=0&&G.objectives.map(function(o){return o.k;}).sort().join()==="income,morale,staff"'));
    r('newGame({name:"a",color:"sun",style:"tech",diff:"normal",seed:5})');t("軟體公司遇不到別行的事件",r('var p=evPool().map(function(e){return e.id;});p.indexOf("cow")<0&&p.indexOf("outage")>=0'));
    r('newGame({name:"a",color:"sun",style:"tech",diff:"normal",seed:5,co:"build"})');t("還沒有設定檔的公司，跟以前一樣",r('var p=evPool().map(function(e){return e.id;});p.indexOf("cow")<0&&p.indexOf("outage")>=0'));
    /* 指標 */
    run('newGame({name:"a",color:"sun",style:"tech",diff:"normal",seed:5})');
    t("剛開局，指標不會出現怪數字",run('kpiList("soft").every(function(x){return x.t&&!/NaN|undefined|Infinity/.test(x.t);})'),run('kpiList("soft").map(function(x){return x.name+x.t;}).join()'));
    run('runBot({strat:"adv",style:"tech",diff:"normal",seed:11,years:2})');
    t("看指標不會改到遊戲",run('var a=JSON.stringify(G)+_seed;kpiList("soft");cfgStep("soft");a===JSON.stringify(G)+_seed'));
    t("玩兩年後每個指標都算得出來",run('G.dow=2;kpiList("soft").every(function(x){return x.v!==null&&isFinite(x.v);})'),run('kpiList("soft").map(function(x){return x.name+x.t;}).join()'));
    t("指標跟帳本對得上",run('var K={};kpiList("soft").forEach(function(x){K[x.id]=x.v;});Math.abs(K.perhead*G.staff.length-lastIncome())<1&&Math.abs(K.margin-(lastIncome()+G.fin.last.wage+(G.fin.last.cloud||0))/lastIncome())<1e-9&&K.recv===sum(G.recv,function(r){return r.v;})'));
    t("好壞的判斷方向正確",run('kpiLv({lv:[.2,.3]},.1)==="bad"&&kpiLv({lv:[.2,.3]},.4)==="good"&&kpiLv({lv:[3,0]},5)==="bad"&&kpiLv({lv:[3,0]},0)==="good"&&kpiLv({lv:[3,0]},2)==="mid"'));
    t("認不得的季度任務不會壞",run('objProgress({k:"zz",n:3}).join()==="0,1"'));
  });
};
