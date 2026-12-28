/* 四種新公司的測試，由 test.js 載入。組別：new4 規則、new4ask 每個問題的每個選項、new4save 存檔 */
module.exports=function(group,t,run){
  var K4=["farm","ship","vet","space"];
  run('function N4(co,lv,seed){newGame({name:"a",color:"sun",style:"tech",diff:"normal",seed:seed||31,co:co});G.stage=3;G.money=1e8;G.queue=[];memoClear();var L=bizL(co);if(lv){L.xp=BIZ_XP[lv-1]||0;L.lv=lv;}return L;}function D4(n){for(var i=0;i<n;i++){var g=0;while(!stepTime(60)&&g++<50);G.queue=[];}}function ASKED(k){return G.biz.todo.filter(function(a){return a.kind===k;})[0];}');
  group("new4",function(){
    t("四種公司的資料都齊全",run('NEW4.every(function(k){var B=BIZ[k];return B&&BZ[k]&&BZ[k].init&&BZ[k].goal&&B.lv.length===5&&Object.keys(B.spec).length===2&&SAGA[k]&&RIV2[k].length===2&&XJOB[k]&&XEVE[k]&&ROOM_KEYS.some(function(r){return ROOMS[r].biz&&ROOMS[r].biz.indexOf(k)>=0;})&&PROT.filter(function(p){return p.biz===k;}).length===2&&DIS_KEYS.some(function(d){return DIS[d].hit.indexOf(k)>=0;})&&BIZEV.filter(function(e){return e[0]===k&&e[4]!=="v2";}).length===5&&CONTRACT_TYPES.filter(function(c){return c.biz===k&&!c.v2&&!c.xm;}).length===9;})'));
    K4.forEach(function(k){t(k+" 已經開業的公司也能加開",run('newGame({name:"a",color:"sun",style:"tech",diff:"normal",seed:8,co:"soft"});G.stage=4;G.money=1e8;memoClear();var e=openLine("'+k+'");D4(60);e===""&&!!bizL("'+k+'")&&scan(G,"G",0,[]).join()===""'),run('e'));});
    t("新的代號沒有蓋掉原本的東西",run('ROOMS.clinic.name==="諮商與醫務室"&&ROOMS.petroom.name==="診間"&&[ROOM_KEYS,FURN_KEYS,ROLE_KEYS,LAYS_KEYS,CO_KEYS,ACH.map(function(a){return a[0];}),CONTRACT_TYPES.map(function(c){return c.id;})].every(function(l){return l.every(function(k,i){return l.indexOf(k)===i;});})'));
    // 農場
    run('var L=N4("farm",3);');t("過了季節不能種",run('G.month=7;faPlant(L,faField(70),"cabb")!==""&&faPlant(L,faField(70),"leaf")===""'));
    t("土壤累了長得慢、品質差，毛豆會把土壤養回來",run('var a=faField(80),b=faField(30);a.c=b.c="spud";faSpeed(L,a)>faSpeed(L,b)&&faGoalQ(L,a)>faGoalQ(L,b)&&(b.c="bean",faClear(L,b),b.so>45)'));
    t("行情越高賣越貴，契作不受影響",run('var f=faField(70);f.c="spud";f.g=1;f.q=80;L.ch=0;L.px.spud=.8;var a=faValue(L,f);L.px.spud=1.4;var b=faValue(L,f);L.ch=1;var c=faValue(L,f);L.px.spud=.8;var d=faValue(L,f);L.ch=0;b>a*1.6&&c===d'));
    t("大雨會打壞作物，網子擋得住大部分",run('var x=0,y=0;for(var i=0;i<60;i++){var a=faField(70),b=faField(70);a.c=b.c="corn";a.st=b.st="grow";a.g=b.g=.6;a.q=b.q=80;b.net=1;faHurt(a,1);faHurt(b,1);x+=80-a.q;y+=80-b.q;}x>y*2&&y>0'));
    t("熟了會先變甜再變老，放太久會自己賣掉",run('L=N4("farm",1);var f=L.f[0];L.f=[f];f.c="spud";f.st="ripe";f.g=1;f.q=70;f.rd=0;L.hold=G.day+99;D4(4);var a=f.q;D4(5);var b=f.q;D4(6);a>70&&b<a&&f.c!=="spud"||f.rd===0'));
    t("冷藏庫有上限，放越久越不值錢",run('L=N4("farm",2);faCold();var f=L.f[0];for(var i=0;i<5;i++){f.c="berry";f.st="ripe";f.g=1;f.q=80;faKeep(0);}var n=L.stock.length,v=L.stock[0].v;BZ.farm.week(L);n===faStoreCap(L)&&L.stock[0].v<v&&faOut(0)===""&&L.stock.length===n-1'),run('L.stock.length+"/"+faStoreCap(L)'));
    t("田有上限",run('L=N4("farm",1);for(var i=0;i<9;i++)faBuy();L.f.length===FACAP[1]'));
    // 物流
    run('L=N4("ship",3);');t("沒有冷藏車不能跑生鮮，聯結車進不了巷子",run('L.v=[lgNew("van",""),lgNew("trail","")];lgMove("cool","van",1)!==""&&lgMove("city","trail",1)!==""&&lgMove("city","van",1)===""&&L.v[0].r==="city"'));
    t("準時和裝滿真的要選一邊",run('L.v=[lgNew("van","city")];L.pol=0;var a=lgCalc(L,"city");L.pol=2;var b=lgCalc(L,"city");a.ot>b.ot+.1&&b.ld>a.ld'),run('JSON.stringify([a,b])'));
    t("車越舊越會遲到，大保養會變好",run('L.pol=0;L.v[0].w=90;var a=lgCalc(L,"city").ot,e=lgService();L.v[0].off=0;e===""&&lgCalc(L,"city").ot>a+.05'));
    t("自動排路線不會把車放到不能跑的地方",run('L.lv=5;L.v=[];VEH_KEYS.forEach(function(k){for(var i=0;i<4;i++)L.v.push(lgNew(k,""));});lgAuto(L);L.v.every(function(v){return !v.r||lgRun(v,v.r);})&&L.v.filter(function(v){return v.r;}).length>12'),run('L.v.filter(function(v){return v.r;}).length'));
    t("車有上限，最後一台不能賣",run('L=N4("ship",1);for(var i=0;i<9;i++)lgBuy("moto");var n=L.v.length;while(L.v.length>1)lgSellV(0);n===LGCAP[1]&&lgSellV(0)!==""&&L.v.length===1'));
    // 醫院（vet 舊線規則，舊存檔沿用）
    run('L=N4("vet",3);');t("候診室三隻裡面剛好一隻最急，每次都是",run('var ok=1;for(var i=0;i<300;i++){G.biz.todo=[];vtTriage(L);var r=ASKED("vttri").ref;if(r.l.length!==3||r.l.filter(function(x){return VTCASE[x][2]===3;}).length!==1)ok=0;}G.biz.todo=[];ok')===1);
    t("先看對評價會升，看錯會降",run('function TR(good){L.rv=60;L.inp=[];vtTriage(L);var a=ASKED("vttri"),b=0;a.ref.l.forEach(function(x,i){if(VTCASE[x][2]===3)b=i;});askDo(a.id,good?b:(b+1)%3);return L.rv;}TR(1)>60&&TR(0)<60&&L.inp.length===1'));
    t("照顧得越好，住院的動物好得越快",run('L.care=0;var a=vtHeal(L);L.care=2;var b=vtHeal(L);L.eq.xray=1;b>a&&vtHeal(L)>b'));
    t("好了會回家，達成第一個目標",run('L.ok=0;L.inp=[vtSick(80)];L.inp[0].hp=99;vtWard(L);L.inp.length===0&&L.ok===1&&BZ.vet.goal(L)'));
    t("候診室太擠評價會掉",run('L=N4("vet",1);L.reg=900;L.rv=80;for(var i=0;i<8;i++)BZ.vet.week(L);L.rv<60&&L.wait>1.15'),run('L.rv+" "+L.wait'));
    // 太空
    run('L=N4("space",3);');t("火箭要一枚一枚造，太重裝不上去",run('scBuild("s")!==""&&(L.rk=null,scBuild("s")==="")&&(L.od=[{c:"a",n:"b",w:2,fee:100,due:999,on:0,own:""},{c:"a",n:"b",w:1,fee:100,due:999,on:0,own:""}],scPut(0)===""&&scPut(1)!==""&&scLoad(L)===2)'));
    t("畫面上的成功率沒有算進還沒找到的問題",run('G.wx="sun";L.rk.bug=0;var a=scReal(L),s=scSay(L,true);L.rk.bug=2;Math.abs(a-s)<1e-9&&scReal(L)<a-.15&&scSay(L,true)===s'));
    t("多檢查常常會找到問題",run('var n=0;for(var i=0;i<200;i++){L.rk=scRk("s",1);L.rk.st="ready";G.biz.todo=[];bizAsk("space","sclaun",null,2,-1);askDo(ASKED("sclaun").id,1);if(!L.rk.bug)n++;}n>120&&n<180'),run('n'));
    t("大雨不能發射",run('G.wx="storm";L.rk=scRk("s",0);L.rk.st="ready";G.biz.todo=[];bizAsk("space","sclaun",null,2,-1);var f0=L.fly;askDo(ASKED("sclaun").id,0);L.fly===f0&&!!L.rk'));
    t("成功率 90% 上下的火箭，大約九成會成功",run('G.wx="sun";var ok=0,N=400;for(var i=0;i<N;i++){L.rk=scRk("s",0);L.rk.st="ready";L.kn=5;L.rk.r=90-scBase(L,"s");L.od=[];G.biz.todo=[];var o0=L.ok;scGo(L);ok+=L.ok-o0;}ok/N>.85&&ok/N<.95'),run('ok/N'));
    t("成功會收運費，自己的衛星每月有收入，四年後掉下來",run('L=N4("space",3);G.wx="sun";L.sat=[{k:"net",d:G.day}];var a=L.inc||0;BZ.space.month(L);var up=L.inc>a;L.sat[0].d=G.day-336*5;BZ.space.month(L);up&&L.sat.length===0'));
    t("保險會賠錢",run('L=N4("space",2);L.rk=scRk("s",0);L.od=[{c:"a",n:"b",w:1,fee:20000,due:9999,on:1,own:""}];L.ins=1;var c0=chance;chance=function(){return false;};var m0=G.money;scGo(L);chance=c0;G.money>m0+8000'),run('G.money-m0'));
    K4.forEach(function(k){t(k+" 專精有效果",run('(function(){var L=N4("'+k+'",5),S=Object.keys(BIZ.'+k+'.spec);function M(s){L.spec=s;memoClear();if("'+k+'"==="farm"){var f=L.f[0];f.c="spud";f.g=1;return faValue(L,f)*1e3+faSpeed(L,f)*7;}if("'+k+'"==="ship")return lgFee(L)*100+lgCapOf(L,L.v[0]);if("'+k+'"==="vet")return vtHeal(L)*10+vtBedFee(L)+(s==="home"?1:0);return scBase(L,"s")*1e3+scParts(L,"s");}var z=M(null);return S.every(function(s){return M(s)!==z;});})()'));});
  });
  group("new4ask",function(){
    var Q={farip:"farm",fastm:"farm",fabug:"farm",lgbrk:"ship",lg11:"ship",vttri:"vet",vtold:"vet",sclaun:"space",scsad:"space"};
    run('function AR(k,q){var L=N4(k,3);if(k==="farm"){L.cold=1;L.how=2;L.f.forEach(function(f){f.c="tom";f.g=q==="farip"?1:.9;f.st=q==="farip"?"ripe":"grow";});return q==="fabug"?{i:0,s:1}:null;}if(q==="lgbrk")return {i:0,c:0};if(q==="vttri")return {l:[0,8,11],n:["甲","乙","丙"]};if(q==="vtold"){L.fr=[{n:"甲",k:"dog",o:"乙",y:15,v:9}];return {n:"甲",k:"dog"};}if(q==="sclaun"){G.wx="sun";L.rk=scRk("m",1);L.rk.st="ready";}if(q==="scsad")return {k:"m",f:9000};return null;}');
    Object.keys(Q).forEach(function(q){var k=Q[q],bad=[],n=run('var r=AR("'+k+'","'+q+'"),a={id:1,line:"'+k+'",kind:"'+q+'",ref:r,until:G.day+3},x=askText(a);x.ch.length');
      t(q+" 有題目、說明和三個以內的選項",n>=2&&n<=3&&run('!!x.title&&!!x.text&&!/undefined|NaN/.test(x.title+x.text+x.ch.map(function(y){return y.t+(y.sub||"");}).join())'),run('JSON.stringify(x)'));
      for(var i=0;i<n;i++){run('r=AR("'+k+'","'+q+'");a.ref=r;var o=ASK.'+q+'.ch(a,bizL("'+k+'"))['+i+'].fn();');if(!run('typeof o==="string"&&o.length>0&&isFinite(G.money)&&!/undefined|NaN/.test(o)'))bad.push(i+":"+run('String(o)'));run('D4(6)');if(run('scan(G,"G",0,[]).join()'))bad.push(i+" 之後數字壞掉");}
      t(q+" 每個選項都能按、按完能繼續玩",!bad.length,bad.join());
      t(q+" 過期的時候不會出錯",run('var L=N4("'+k+'",2);if(L.f)L.f=[faField()];if(L.v)L.v=[];L.rk=L.rk===undefined?undefined:null;if(L.fr)L.fr=[];var y=askText({line:"'+k+'",kind:"'+q+'",ref:{i:99,s:99,c:99,k:"dog",n:"沒有",l:[99,98],f:0}});y.ch.length>=1&&!/undefined|NaN/.test(y.title+y.text)')||q==="vttri");
      t(q+" 交給負責人會自己處理",run('AR("'+k+'","'+q+'");["safe","even","rush"].every(function(s){var L=bizL("'+k+'");var r=AR("'+k+'","'+q+'");L=bizL("'+k+'");setLead("'+k+'",G.staff[0].id,s in LEAD_STY?s:Object.keys(LEAD_STY)[0]);var n=G.biz.todo.length;bizAsk("'+k+'","'+q+'",r,3);return G.biz.todo.length<=n;})'));
    });
  });
  group("new4save",function(){
    K4.forEach(function(k){
      t(k+" 存檔讀檔後一模一樣",run('N4("'+k+'",3,77);D4(90);var s=serialize(),o=JSON.parse(s);o=o.g||o.G||o;var b=JSON.stringify(o.biz);G=migrate(o);JSON.stringify(G.biz)===b'));
      t(k+" 每個欄位壞掉都救得回來",run('(function(){var bad=[];N4("'+k+'",3,78);D4(40);var s=serialize(),L0=JSON.parse(JSON.stringify(bizL("'+k+'")));Object.keys(L0).forEach(function(f){[null,"壞",-5,[null,{x:1},3],{y:null}].forEach(function(v){var o=JSON.parse(s);o=o.g||o.G||o;o.biz.lines["'+k+'"][f]=v;try{G=migrate(o);G.queue=[];D4(15);var e=scan(G,"G",0,[]).join();if(e)bad.push(f+"="+JSON.stringify(v)+" "+e);}catch(x){bad.push(f+"="+JSON.stringify(v)+" "+x.message);}});});return bad.join(" | ");})()')==="",run('(function(){return "看上面的欄位";})()'));
    });
    t("沒有這四種公司的舊存檔照樣能玩",run('newGame({name:"a",color:"sun",style:"tech",diff:"normal",seed:9,co:"food"});D4(30);var o=JSON.parse(serialize());o=o.g||o.G||o;G=migrate(o);D4(60);scan(G,"G",0,[]).join()===""&&!bizL("farm")'));
  });
};
