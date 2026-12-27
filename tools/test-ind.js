/* 行業專屬玩法（旅宿、餐飲、農場）的測試，由 test.js 載入。組別：ind、indsim（indsim 用 SHARD=0/3 分開跑） */
var L=require("./load.js"),vm=require("vm");
function boot(o){
  var c=L.load(Object.assign({bot:true},o)),s={};c.console={log:function(){},error:console.error};c.toast=function(){};c.window=c;c.document={createElement:function(){return {};}};c.SETTINGS={};
  c.localStorage={getItem:function(k){return k in s?s[k]:null;},setItem:function(k,v){s[k]=String(v);},removeItem:function(k){delete s[k];}};
  vm.runInContext(require("fs").readFileSync(__dirname+"/../js/save.js","utf8"),c,{filename:"save.js"});
  vm.runInContext('function NG(co,seed){newGame({name:"a",color:"sun",style:"tech",diff:"normal",seed:seed||5,co:co,bare:true});G.started=true;}'+
    'function BUILD(k){var e="";indSteps(k).forEach(function(x){for(var i=x.have;i<x.n;i++){var q=x.s.i?autoItem(x.s.i,1):autoRoom(x.s.r);if(q&&!x.s.skip)e+=x.s.r+q;}});return e;}'+
    'function DAYS(n){var d=G.day+n,g=0;while(G.day<d&&g++<n*40){stepTime(60);maybeEvent();G.queue.length=0;}}'+
    'function BADNUM(){var o=[];(function f(x,p,d){if(d>7||o.length>4)return;if(typeof x==="number"){if(!isFinite(x))o.push(p);return;}if(x&&typeof x==="object")Object.keys(x).forEach(function(k){if(k!=="queue")f(x[k],p+"."+k,d+1);});})(G,"G",0);return o.join();}',c);
  return {c:c,q:function(s){return vm.runInContext(s,c);}};
}
module.exports=function(group,t){
  require("./test-inn.js")(group,t,boot);
  require("./test-ff.js")(group,t,boot);
  require("./test-ai.js")(group,t,boot);
  var ONLY={inn:["ihall","guest","linen"],food:["kitch","dining"],farm:["nursr"]};
  group("ind",function(){
    var A=boot(),q=A.q;
    t("三個行業都有自己的設定檔",q('NEW_IND.join()')==="inn,food,farm"&&q('NEW_IND.every(function(k){return !cfgCheck(k).length;})'));
    t("沒有蓋掉原本的客戶產業清單",q("IND_KEYS.length>5&&IND_KEYS.every(function(k){return !!INDS[k];})"));
    t("三個行業的空間、職位、家具都不一樣",q('var a=[];NEW_IND.forEach(function(k){CFG[k].rooms.concat(CFG[k].roles,CFG[k].furniture).forEach(function(x){if(x.name)a.push(x.name);});});a.length===a.filter(function(n,i){return a.indexOf(n)===i;}).length'),q('a.filter(function(n,i){return a.indexOf(n)!==i;}).join()'));
    ["inn","food","farm"].forEach(function(k){
      q('var K="'+k+'";NG(K);');
      t(k+" 新公司先準備，不能直接開張",q('!!v2L(K)&&!v2L(K).open&&!!indOpenBlock(K)'));
      t(k+" 一開始的人都是這一行的職位",q('G.staff.every(function(s){return !!indRole(s.role);})&&G.cands.length>0&&!G.cands.some(function(s){return ["eng","des","qa","sup"].indexOf(s.role)>=0;})'),q('G.staff.concat(G.cands).map(function(s){return s.role;}).join()'));
      t(k+" 開局資金夠蓋完核心空間",q('var e0=BUILD(K);e0===""&&G.money>5000'),q('e0+" $"+G.money'));
      t(k+" 蓋好馬上能用，每個人都有位置",q('indOpenBlock(K)===""&&indOpen(K)===""&&seatNeed().length===0'),q('indOpenBlock(K)+seatNeed().length'));
      t(k+" 不能接軟體案、做產品",q('CONTRACT_TYPES.filter(function(x){return !x.biz&&!x.xm&&tplOpen(x);}).length===0&&G.offers.every(function(o){return TPL[o.tpl].biz===K;})'));
      t(k+" 薪水每種職位不一樣，數字都對",q('var w=CFG[K].roles.filter(function(x){return x.name;}).map(function(x){return x.pay;});w.every(function(x){return x>0;})&&w.filter(function(n,i){return w.indexOf(n)===i;}).length>=5'));
      var m0=q('G.money');q('DAYS(K==="farm"?20:6)');
      t(k+" 開張不久就有收入",q('bizL(K).m.r>0'),q('JSON.stringify(bizL(K).m)'));
      t(k+" 指標沒有怪數字",q('kpiList(K).length>=8&&kpiList(K).every(function(x){return !/NaN|undefined|Infinity/.test(x.t);})'),q('kpiList(K).map(function(x){return x.name+x.t;}).join()'));
      ONLY[k].forEach(function(r){
        t(k+" 少了"+q('ROOMS.'+r+'.name')+"就停業",q('var sv=G.rooms;G.rooms=JSON.parse(JSON.stringify(G.rooms));Object.keys(G.rooms).forEach(function(z){if(G.rooms[z]&&G.rooms[z].type==="'+r+'")G.rooms[z]=null;});memoClear();SP.ver+="x";var sh=indShut(K);G.rooms=sv;SP.ver+="x";memoClear();!!sh&&!indShut(K)'));
      });
      t(k+" 存檔讀回來，接下來每天都一樣",q('var a=serialize();DAYS(10);var x=G.money+"|"+G.rep+"|"+JSON.stringify(bizL(K).m);applySave(a);DAYS(10);var y=G.money+"|"+G.rep+"|"+JSON.stringify(bizL(K).m);x===y'),q('x.slice(0,80)+" / "+y.slice(0,80)'));
      t(k+" 開了軟體事業線，才接得到軟體案",q('G.money=1e6;G.stage=2;memoClear();var e=swOpen();!e&&swOn()&&CONTRACT_TYPES.some(function(x){return !x.biz&&tplOpen(x);})'),q('String(e)'));
      t(k+" 壞掉的存檔欄位也讀得進來",q('var o=JSON.parse(serialize()),l=(o.g||o).biz.lines[K];Object.keys(l).forEach(function(z){if(["v2","open","lv"].indexOf(z)<0)delete l[z];});applySave(JSON.stringify(o));DAYS(3);!BADNUM()&&!!v2L(K)'),q('BADNUM()'));
    });
    /* 規則本身 */
    q('NG("inn");BUILD("inn");indOpen("inn");DAYS(3);');
    t("旅宿：髒的房間不能賣",q('var V=v2L("inn");G.staff=G.staff.filter(function(s){return s.role!=="maid";});memoClear();DAYS(14);V.tn.free<V.tn.all&&V.tn.sold<=V.tn.free'),q('JSON.stringify(V.tn)'));
    q('NG("food");BUILD("food");indOpen("food");DAYS(5);');
    t("餐飲：吃到的人不會比座位、廚房、想來的人還多",q('var z=v2L("food").t;["lu","di"].every(function(p){return z[p].g<=z[p].d+1&&z[p].g<=z[p].k+1&&z[p].g<=z[p].s+1;})'),q('JSON.stringify(z)'));
    t("餐飲：沒有店長和區經理，分店開不多",q('var V=v2L("food");V.lic.hyg=1;V.lv=5;G.money=1e9;G.stage=3;for(var i=0;i<9;i++)foodOpen("street");V.shops.length===fd2Span()&&fd2Span()===2'),q('V.shops.length+" "+foodOpenBlock("street")'));
    q('NG("farm");BUILD("farm");indOpen("farm");DAYS(3);');
    t("農場：蓋幾塊田就有幾塊田，拆了就少一塊",q('var V=v2L("farm"),n=V.f.filter(function(f){return !f.gh;}).length;n===indItem("field")&&(G.money+=5000,autoItem("field",1)==="")&&(fmSync(V),V.f.filter(function(f){return !f.gh;}).length===n+1)'),q('n+" "+indItem("field")'));
    t("農場：田太多價錢會被壓低",q('var g0=fmGlut(V),f=V.f;V.f=[];for(var i=0;i<50;i++)V.f.push({gh:0});var g1=fmGlut(V);V.f=f;g0===1&&g1<.6'));
    /* 加開的事業線、情境、舊存檔用原本的玩法 */
    t("軟體公司加開旅宿，用原本的玩法",q('NG("soft");G.money=1e7;G.stage=2;memoClear();G.rep=90;var oe=openLine("inn");!!bizL("inn")&&!v2L("inn")&&(DAYS(20),!BADNUM())'),q('String(oe)'));
    var B=boot({old:true});["inn","food","farm"].forEach(function(k){
      var s=B.q('runBot({strat:"adv",style:"tech",diff:"normal",seed:9,years:.4,co:"'+k+'"});serialize()'),z=B.q('DAYS(20);G.money+"|"+G.rep');q('0');A.c.__s=s;
      t(k+" 舊存檔讀進來，玩法和結果都跟以前一樣",q('applySave(__s);!v2L("'+k+'")&&v2co()===""||!v2co()')&&q('DAYS(20);G.money+"|"+G.rep')===z,q('G.money+"|"+G.rep')+" / "+z);
    });
  });
  group("shop",function(){                    // 開局小店
    var A=boot(),q=A.q;q('function NS(co,diff,x){newGame(Object.assign({name:"a",color:"sun",style:"tech",diff:diff||"normal",seed:5,co:co},x||{}));}');
    ["inn","food","farm"].forEach(function(k){
      q('var K="'+k+'",S=CFG[K].start.shop;NS(K);');
      t(k+" 小店：一開局就在營業，每個人都有位置",q('TKERR===""&&!!v2L(K).open&&!indShut(K)&&seatNeed().length===0&&PLOT_KEYS.every(function(z){return !G.rooms[z]||!G.rooms[z].build&&!roomShut(z)&&!roomMiss(z,G.rooms[z].type).length;})'),q('TKERR+indShut(K)+seatNeed().length'));
      t(k+" 小店：房間跟設定檔一樣",q('PLOT_KEYS.filter(function(z){return G.rooms[z];}).map(function(z){return G.rooms[z].type;}).sort().join()===S.rooms.map(function(r){return r.t;}).sort().join()'));
      t(k+" 小店：蓋店的錢不算在帳上，也不能復原換錢",q('G.money===S.cash&&Object.keys(G.fin.cur).length===0&&!SP.undo.length'),q('G.money+JSON.stringify(G.fin.cur)'));
      t(k+" 小店：難度和創辦人會影響周轉金",q('NS(K,"hard");var a=G.money;NS(K,"easy");var b=G.money;NS(K,"normal",{legacy:{n:1}});a===Math.round(S.cash*.7/100)*100&&b===S.cash*1.5&&G.money===S.cash+8000'),q('a+" "+b+" "+G.money'));
      t(k+" 小店：買了北邊的地，走得過去、蓋得了房間",q('NS(K);G.money=1e7;G.stage=1;memoClear();var e1=buyYard("22"),c1=CFG[K].start.shop.rooms[0].t,F1=SP.fl[1],y1=yardOf("22"),e2=e1||SP.commit(1,SP.plan(1,"wall",BD.box(y1.x+1,y1.y,y1.x+6,y1.y+4)));if(!e2)e2=SP.commit(1,SP.plan(1,"door",{o:"h",x:y1.x+3,y:y1.y+4}));var z1=SP.fl[1].key[SP.fl[1].D.id[y1.y*BD.W+y1.x+2]];!e2&&!!z1&&!roomShut(z1)'),q('e2+" "+(z1&&roomShut(z1))'));
      t(k+" 空地開局照舊",q('NS(K,"normal",{bare:true});!v2L(K).open&&!G.flags.shop&&PLOT_KEYS.every(function(z){return !G.rooms[z];})&&G.money===60000+BIZ[K].money'));
      t(k+" 接手教學做得完",q('NS(K);var n=0;while(tkStep()&&n++<20){if(tkStep().keep)tkNext();else{if(K==="farm"&&faRipe(v2L(K)).length)faAll(v2L(K));else DAYS(1);tkCheck();}}!tkStep()&&n<20'),q('G.flags.shop.i+" "+n'));
      t(k+" 教學做到一半存檔，讀回來接著做",q('NS(K);tkNext();var a=serialize();NS("soft");applySave(a);G.flags.shop.i===1&&!!tkStep()&&!!v2L(K).open'));
      t(k+" 教學紀錄壞掉也讀得進來",q('var o=JSON.parse(a);(o.g||o).flags.shop=7;applySave(JSON.stringify(o));!tkStep()&&(DAYS(3),!BADNUM())'),q('BADNUM()'));
    });
    t("其他行業沒有小店",q('CO_KEYS.filter(function(k){return !CFG_NEW[k];}).every(function(k){NS(k);return !G.flags.shop;})')===true);
    t("小店不會白送「自己蓋的房間」",q('NS("inn");var g=ACH_GROW.filter(function(x){return x[0]==="gr0";})[0],w=g[3]();G.money=1e6;autoRoom("guest");DAYS(12);!w&&g[3]()'));
  });
  group("indsim",function(){
    var sh=(process.env.SHARD||"0/1").split("/"),J=[];["inn","food","farm"].forEach(function(k){[3,19].forEach(function(s){J.push([k,s]);});});
    J.forEach(function(j,i){
      if(i%+sh[1]!==+sh[0])return;var A=boot(),q=A.q,k=j[0];q('var K="'+k+'";runBot({strat:"adv",style:"tech",diff:"normal",seed:'+j[1]+',years:2,co:K})');
      t(k+" 種子"+j[1]+" 兩年後沒倒閉、升過階級",q('!G.over&&G.stage>=1&&G.money>0'),q('G.stage+" $"+G.money'));
      t(k+" 種子"+j[1]+" 第一個目標做得到",q('!!G.biz.goal[K]'));
      t(k+" 種子"+j[1]+" 數字都正常",!q('BADNUM()'),q('BADNUM()'));
      t(k+" 種子"+j[1]+" 指標都算得出來",q('kpiList(K).filter(function(x){return x.v===null||!isFinite(x.v);}).length<=1'),q('kpiList(K).filter(function(x){return x.v===null||!isFinite(x.v);}).map(function(x){return x.id;}).join()'));
      t(k+" 種子"+j[1]+" 房間沒有被牆困住",q('PLOT_KEYS.filter(function(z){return G.rooms[z]&&!G.rooms[z].build&&roomShut(z);}).length===0'));
    });
  });
};
