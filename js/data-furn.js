"use strict";
/* ================= 家具目錄、地板、房間需求表 =================
   純資料，不碰 DOM。家具接在 build-core.js 的 BD.ITEMS 後面；22 種裝飾（DECO）也變成可以自己擺的家具。
   一格 32 像素。w、h 是 r=0 時佔的格數，solid 是人不能踩的範圍，out:1 可以放室外。
   pw 是放在合適的房間裡時的效果加成（%），照價錢分五級；pt 裝飾分、gr 綠化分、lit 照亮幾格、hush 隔音。 */
var FURN_CATS=[["work","辦公"],["meet","會議"],["rest","休息"],["food","餐飲"],["tech","設備"],["care","健康"],["show","倉儲展示"],["green","植物"],["deco","裝飾"]];
var FURN_KEYS=[];
(function(){
  var I=BD.ITEMS;
  function pw(c){return c<300?3:c<800?5:c<1600?8:c<3200?12:16;}
  function F(cat,id,name,cost,w,h,o){var T=I[id]||(I[id]={solid:[[0,0,w,h]],turns:1});T.name=name;T.cost=cost;T.w=w;T.h=h;T.cat=cat;for(var k in o||{})T[k]=o[k];if(!T.pw)T.pw=pw(cost);FURN_KEYS.push(id);}
  /* 辦公 */
  F("work","desk","辦公桌",600,2,2);
  F("work","bossdesk","主管桌",2400,3,2,{boss:[1.5,.72],solid:[[.95,0,1.1,.55],[0,.85,3,1.05]]});
  F("work","shelf","書架",300,2,1,{hush:.4});
  F("work","cabinet","檔案櫃",420,1,1,{turns:4});
  F("work","whiteb","白板",900,2,1,{solid:[[0,.35,2,.55]],pt:.8});
  F("work","printer","影印機",1300,1,1);
  F("work","counter","接待櫃台",2600,3,1,{pt:.6});
  F("work","divider","隔音屏風",500,2,1,{hush:1.5,turns:2,solid:[[0,.5,2,.35]]});
  /* 會議 */
  F("meet","meet","會議桌",1800,2,2,{turns:2,solid:[[.1,.25,1.8,1.55]],sit:[[.5,.5,2],[1.4,.5,2],[.5,1.85,0],[1.4,1.85,0]]});
  F("meet","meetl","長會議桌",3600,4,2,{solid:[[.1,.25,3.8,1.55]],sit:[[.6,.5,2],[1.5,.5,2],[2.5,.5,2],[3.4,.5,2],[.6,1.85,0],[1.5,1.85,0],[2.5,1.85,0],[3.4,1.85,0]]});
  F("meet","podium","講台",1500,1,1);
  F("meet","proj","投影幕",3200,3,1,{solid:[[0,.4,3,.5]]});
  /* 休息 */
  F("rest","sofa","沙發",1800,2,1,{turns:4,pt:.8,sit:[[.6,.8,2],[1.4,.8,2]]});
  F("rest","armchair","單人椅",900,1,1,{turns:4,pt:.5,sit:[[.5,.8,2]]});
  F("rest","tea","茶几",350,1,1,{solid:[[.1,.25,.8,.6]]});
  F("rest","massage","按摩椅",3200,1,1);
  F("rest","pingpong","桌球桌",2800,3,2,{solid:[[.1,.4,2.8,1.4]]});
  F("rest","toys","玩具區",900,2,1,{solid:[[.3,.4,1.4,.5]]});
  F("rest","bench2","長椅",450,2,1,{out:1,solid:[[.05,.35,1.9,.5]],sit:[[.6,.75,2],[1.4,.75,2]]});
  /* 餐飲 */
  F("food","kitchen","流理台",2600,3,1);
  F("food","fridge","冰箱",1200,1,1);
  F("food","cooler","飲水機",250,1,1,{pt:.2});
  F("food","coffee","咖啡吧",1900,2,1,{pt:.4});
  F("food","dine","餐桌",900,2,2,{turns:2,solid:[[.1,.25,1.8,1.55]],sit:[[.5,.5,2],[1.4,.5,2],[.5,1.85,0],[1.4,1.85,0]]});
  F("food","dinel","長餐桌",1900,4,2,{solid:[[.1,.25,3.8,1.55]],sit:[[.6,.5,2],[1.5,.5,2],[2.5,.5,2],[3.4,.5,2],[.6,1.85,0],[1.5,1.85,0],[2.5,1.85,0],[3.4,1.85,0]]});
  F("food","vending","販賣機",3600,1,1,{pt:.9});
  /* 設備 */
  F("tech","srv","機櫃",4200,1,1);
  F("tech","ac","機房空調",3400,1,1);
  F("tech","ups","不斷電系統",2800,1,1);
  F("tech","bench","實驗桌",3400,4,1);
  F("tech","screens","監控牆",6400,3,1,{pt:.8});
  F("tech","tool","工作台",2200,2,1);
  F("tech","print3","3D 印表機",4200,1,1);
  F("tech","tester","測試機台",6000,2,1);
  F("tech","camera","攝影機",3000,1,1,{solid:[[.2,.3,.6,.6]]});
  F("tech","light","補光燈",900,1,1,{lit:3,solid:[[.2,.4,.6,.5]]});
  F("tech","bdrop","背景布",1200,3,1,{solid:[[0,.3,3,.6]]});
  F("tech","solar","太陽能板",2600,2,1,{out:1});
  /* 健康 */
  F("care","tread","跑步機",2800,2,1);
  F("care","weights","啞鈴架",1400,2,1);
  F("care","bed","診療床",1600,2,1);
  F("care","medcab","藥櫃",900,1,1);
  /* 倉儲展示 */
  F("show","rackl","貨架",1200,3,1,{hush:.4});
  F("show","crate","木箱",160,1,1);
  F("show","carton","紙箱",80,1,1,{solid:[[.1,.2,.8,.7]]});
  F("show","glass","展示櫃",2600,2,1,{pt:.8});
  /* 植物 */
  F("green","plant","盆栽",80,1,1,{gr:.25});
  F("green","bush","灌木",160,1,1,{out:1,gr:.3,solid:[[.1,.3,.8,.6]]});
  F("green","flowerb","花圃",320,2,1,{out:1,gr:.6});
  F("green","tree","庭園樹",800,2,2,{out:1,gr:1.4,solid:[[.5,.8,1,1]]});
  /* 裝飾：DECO 的代號 → 家具的代號，和一般家具重複的直接共用 */
  var M={sofa:"sofa",arm:"armchair",cooler:"cooler",vending:"vending",board:"whiteb"},Z={neon:[2,1],xmas:[2,1],warcup:[2,1],warmap:[2,1]};
  Object.keys(DECO).forEach(function(k){
    var D=DECO[k],p=0;["com","eff","cre","brd"].forEach(function(x){p+=D[x]||0;});
    if(M[k]){D.it=M[k];I[D.it].deco=k;D.cost=I[D.it].cost;D.name=I[D.it].name;return;}
    var z=Z[k]||[1,1];D.it="d_"+k;
    F(D.grn&&k!=="sort"?"green":"deco",D.it,D.name,D.cost,z[0],z[1],{deco:k,pt:Math.round(p*10)/10,gr:D.grn||0,solid:[[.08,.2,z[0]-.16,.72]]});
  });
  I.d_lamp.lit=3;
})();
function furnPt(id){return BD.ITEMS[id].pt||0;}

/* ---------- 地板 ----------
   編號 1 是照房間用途自動鋪。cost 是每格價錢；th 是七種主題之一，整間套用時牆面也會一起換 */
BD.FLOORS=[null,{name:"照用途",cost:0},{name:"淺木地板",cost:40},{name:"深木地板",cost:60},{name:"米色地磚",cost:50},{name:"格子地磚",cost:60},{name:"藍色地毯",cost:70},{name:"紅色地毯",cost:70},{name:"清水模",cost:40},{name:"大理石",cost:160},{name:"榻榻米",cost:90}];
var FLOOR_TH=BD.FLOORS.length;
Object.keys(THEMES).forEach(function(k){BD.FLOORS.push({name:THEMES[k].name,cost:k==="start"?60:120,th:k});});

/* ---------- 40 種用途（事業專用的 7 種在 data-biz.js） ----------
   min [最少幾格, 短邊, 長邊]、good 寬敞的格數（面積加成到這裡滿）、need 必要家具（第一樣沒有就不能用）、
   plus 有加成的家具，*n 是最多算幾件（沒寫就是 4 件）。長桌算兩張一般的桌子 */
var RNEED={};
var FURN_AS={meetl:["meet",2],dinel:["dine",2]};
(function(){
  function P(s){return s.split(" ").filter(Boolean).map(function(x){var a=x.split(/[:*]/);return {id:a[0],n:+a[1]||0};});}
  function R(k,min,good,need,plus){RNEED[k]={min:min,good:good,need:P(need).map(function(x){x.n=x.n||1;return x;}),plus:P(plus).map(function(x){x.n=x.n||4;return x;})};}
  R("open",[6,2,3],40,"desk","");
  R("boss",[9,3,3],30,"bossdesk","");
  // 部門
  R("dev",[12,3,4],54,"desk:2 whiteb","shelf cabinet printer*2 srv*2 divider cooler*1 screens*1");
  R("studio",[12,3,4],54,"desk:2 whiteb","shelf printer*2 tool*2 d_lamp d_poster d_model*2 divider");
  R("sales",[12,3,4],48,"desk:2 cabinet","whiteb*2 printer*2 sofa*2 d_trophy*2 cabinet cooler*1 d_plant");
  R("mkt",[12,3,4],48,"desk:2 whiteb","d_poster camera*1 printer*2 shelf d_neon*1 d_model*2");
  R("support",[12,3,4],48,"desk:2 divider","divider cabinet cooler*1 whiteb*2 screens*1 d_plant");
  R("pmroom",[12,3,4],48,"desk:2 whiteb","whiteb*3 shelf meet*1 screens*1 printer*2 d_model*2");
  R("opsroom",[12,3,4],48,"desk:2 cabinet","cabinet screens*2 printer*2 whiteb*2 shelf");
  R("legal",[12,3,4],48,"desk:2 shelf","shelf cabinet printer*2 armchair*2 d_lamp divider");
  R("finroom",[12,3,4],48,"desk:2 cabinet","cabinet printer*2 shelf divider d_lamp screens*1");
  R("datalab",[12,3,4],48,"desk:2 srv","srv screens*2 whiteb*2 shelf cabinet");
  R("seccenter",[16,4,4],54,"desk:2 screens","screens*3 srv cabinet ac*1 divider");
  R("content",[24,4,6],80,"desk:2 camera light","camera*3 light bdrop*2 shelf d_neon*2 d_poster");
  R("hwtest",[24,4,6],96,"desk:2 tester","tester tool bench*2 cabinet srv*2 crate");
  // 會議與招募
  R("meeting",[12,3,4],54,"meet","meet*3 meetl*2 whiteb*2 proj*1 podium*1 cooler*1 d_plant d_lamp");
  R("hr",[12,3,4],42,"meet cabinet:2","cabinet sofa*2 armchair printer*2 shelf whiteb*1 d_plant");
  R("classroom",[20,4,4],64,"meet:2 podium","meet meetl*3 proj*1 whiteb*2 shelf d_lamp");
  R("board",[48,6,6],120,"meet:4 proj","meetl sofa armchair d_trophy d_statue*1 d_lamp d_plant whiteb*1");
  R("press",[48,6,6],120,"podium proj camera:2","camera light armchair*8 sofa d_poster d_plant bdrop*1 screens*1");
  // 福利
  R("pantry",[9,3,3],40,"cooler kitchen","kitchen*2 fridge*2 coffee*2 dine vending*2 armchair d_plant");
  R("canteen",[48,6,6],120,"dine:4 kitchen:2","kitchen*3 dine*8 dinel fridge*3 vending*3 coffee*2 cooler*2 d_sort*2 d_plant");
  R("lounge",[15,3,4],56,"sofa tea","sofa armchair massage pingpong*1 d_game*2 vending*1 tea*2 d_rack*2 d_lamp d_plant");
  R("gym",[20,4,4],64,"tread:2 weights","tread weights*3 pingpong*1 massage*2 cooler*1 d_plant2");
  R("library",[15,3,4],56,"shelf:3 armchair","shelf*8 armchair sofa*2 tea*2 d_lamp d_rack meet*2");
  R("clinic",[15,3,4],48,"bed medcab","bed*3 medcab*3 divider armchair cooler*1 d_plant d_lamp*2");
  R("nursery",[15,3,4],48,"toys:2","toys bed*3 armchair shelf d_rack*2 dine*2 d_plant2");
  R("garden",[15,3,4],64,"tree flowerb:2 bench2","tree*5 flowerb*6 bush*6 bench2 d_plant d_plant2 d_lantern*2");
  // 研發與設備
  R("lab",[15,3,4],60,"bench whiteb","bench*4 cabinet shelf print3*2 tester*2 srv*2 whiteb*2 medcab*1");
  R("server",[12,3,3],48,"srv:3 ac","srv*8 ac*2 ups*3 screens*1");
  R("datacenter",[48,6,6],120,"srv:8 ac:2 ups","srv*12 ac*4 ups*4 screens*2");
  R("uxlab",[15,3,4],52,"sofa camera","camera*2 divider whiteb*2 armchair screens*1 tea*1 d_plant");
  R("proto",[20,4,4],64,"tool print3","tool print3 bench*2 rackl cabinet crate tester*1");
  R("innolab",[48,6,6],120,"bench sofa whiteb","bench print3*3 whiteb screens*2 sofa coffee*1 d_model d_game*2 meet*3 d_plant");
  // 對外與物流
  R("media",[24,4,6],96,"camera light:2 bdrop","camera*3 light bdrop*2 armchair crate screens*1 d_neon*2");
  R("livestudio",[15,3,4],48,"camera light:2 armchair","light camera*3 d_neon*2 d_game*2 bdrop*2 screens*1 armchair*2");
  R("showroom",[48,6,6],120,"glass:2 d_model","glass*6 d_model d_poster d_neon*2 proj*1 sofa*2 counter*1 d_plant d_statue*1");
  R("museum",[48,6,6],120,"glass:3 d_poster","glass*6 d_trophy d_statue*2 d_poster d_model d_warcup*1 d_seacup*1 d_lamp bench2");
  R("solar",[12,3,4],48,"solar:4","solar*12 ups*2");
  R("warehouse",[48,6,6],140,"rackl:4 crate:2","rackl*10 crate*8 carton*8 counter*1 tool*1");
  R("gops",[48,6,6],140,"screens:2 meet:2","screens meetl*2 srv whiteb shelf coffee*1 d_poster d_statue*1 printer*2");
})();
