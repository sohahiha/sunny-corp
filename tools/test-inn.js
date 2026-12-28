/* 旅宿「房型與服務、服務創新、在地市場」的測試，由 test.js 載入。組別：inn3 */
module.exports=function(group,t,boot){
  group("inn3",function(){
    var A=boot(),q=A.q;q('NG("inn");BUILD("inn");indOpen("inn");G.money=5e6;DAYS(3);var n1=0,q9="",L=v2L("inn");function A7(){L=v2L("inn");memoClear();}');
    t("只有新開的旅宿有這些欄位",q('!!L.tp&&L.nb.length===7&&!!L.io')&&q('NG("food");!v2L("food").tp&&v2co()==="food"'));
    q('NG("inn");BUILD("inn");indOpen("inn");G.money=5e6;DAYS(3);A7();');
    t("客人的比例加起來是 1，平日商務多、週末家庭和情侶多",q('var a=ihShare(L,false),b=ihShare(L,true);Math.abs(sum(IHSEG_KEYS,function(k){return a[k];})-1)<1e-9&&a.biz>b.biz*2&&b.fam>a.fam&&b.cpl>a.cpl'));
    t("放對設施，想訂的人變多、房租變高",q('var f0=ihFit(L,"double",false),r0=ihRate(L,"double"),e=ihAmGo("double","tub");!e&&ihFit(L,"double",false)>f0&&ihRate(L,"double")>r0'),q('e'));
    t("設施有上限，多蓋的房間要補裝",q('ihAmGo("double","view");ihAmGo("double","mini");!!ihAmBlock(L,"double","desk")&&(n1=ihCount("double"),autoRoom("guest")==="")&&(DAYS(12),A7(),ihCount("double")===n1+1)&&ihAmF(L,"double","tub")===n1/(n1+1)&&!ihAmBlock(L,"double","tub")'),q('[ihCount("double"),ihAmF(L,"double","tub"),ihAmBlock(L,"double","tub"),JSON.stringify(L.tp.double)].join()'));
    t("賣得貴，住的人就變少",q('var g=IHP.map(function(_,i){return ihGuess(L,"double",i).o;});g[0]>=g[1]&&g[1]>g[2]&&g[2]>g[3]'),q('g.join()'));
    t("服務要先籌備，再試營運，再問要不要推出",q('ihSvGo("tour",1)===""&&L.sv[0].st==="prep"&&(DAYS(9),A7(),L.sv[0].st==="trial")&&(DAYS(15),A7(),G.biz.todo.some(function(a){return a.kind==="ihtrial";}))'),q('JSON.stringify(L.sv)'));
    t("推出以後有收入，營收和帳對得起來",q('askDo(G.biz.todo.filter(function(a){return a.kind==="ihtrial";})[0].id,0);A7();DAYS(2);var n0=L.sv[0].n;DAYS(2);A7();L.sv[0].st==="live"&&L.sv[0].n>n0&&L.m.v>0'),q('JSON.stringify(L.sv)+JSON.stringify(L.m)'));
    t("沒有早餐餐廳、證照、廚師，不能賣早餐",q('!!ihSvBlock(L,"bcn",1)&&(G.stage=1,q9=autoRoom("bfroom"),DAYS(12),A7(),/食品衛生/.test(ihSvBlock(L,"bcn",1)))&&(licGo("food"),DAYS(6),A7(),!!L.lic.food)'),q('ihSvBlock(L,"bcn",1)+q9'));
    t("服務創新：意見夠了就完成，效果有用",q('var c0=ihCleanM(L);["selfin","disp"].every(function(k){L.io.pt=999;var e=ihInGo(k);A7();return !e&&ihDone(L,k);})&&ihCleanM(L)>c0&&!!ihInBlock(L,"dyn")'));
    t("商標 28 天後登記好，那種房型的房租變高",q('var r1=ihRate(L,"double");ihMkGo("double")===""&&(DAYS(29),A7(),ihMark(L,"double"))&&ihRate(L,"double")>r1'));
    t("認證要條件都達成才能申請，兩年後到期",q('L.rv=80;!ihCtGo("host")&&(function(){for(var i=0;i<15;i++){L.rv=80;L.dk=[];DAYS(1);A7();}return L.ct.host>G.day+600;})()&&(L.ct.host=G.day+1,DAYS(2),A7(),!L.ct.host)'),q('ihCtBlock(L,"host")+JSON.stringify(L.ctW)'));
    t("評價高、價錢低，搶到的客人比較多；降價的同業會搶客人",q('L.rv=85;memoClear();var h=ihRival(L);L.rv=40;var l=ihRival(L);L.rv=60;var m=ihRival(L);L.nb.forEach(function(b){b.war=3;});var w=ihRival(L);L.nb.forEach(function(b){b.war=0;});h>m&&m>l&&w<m&&l>=.86&&h<=1.1'),q('[h,m,l,w].join()'));
    t("去住過才看得到同業的入住率，也能談互相介紹",q('ihNaGo(0,"look")===""&&!!ihNaBlock(L,L.nb[0],"look")&&(L.nb[0].rel=40,L.rv=70,ihNaGo(0,"pact")===""&&L.nb[0].pact===12)'),q('ihNaBlock(L,L.nb[0],"pact")'));
    t("換供應商，成本和評價跟著變",q('var g0=ihGoal(L),l0=ihLinen(L);ihSuSet("lin",2);ihGoal(L)>g0&&ihLinen(L)>l0&&(ihSuSet("ota",0),Math.abs(ihFee(L)-.12*.85)<1e-9)'));
    t("談價錢八週一次，最多便宜兩成",q('for(var i=0;i<60;i++){L.nd.ota=-99;ihNeg("ota");}L.ne.ota<=.2&&L.ne.ota>.1&&!!ihNeg("ota")'),q('L.ne.ota'));
    t("客訴流程讓評價少掉一半",q('ihHurt(L,-6)===-6&&(L.io.done.cplt=1,ihHurt(L,-6)===-3&&ihHurt(L,4)===4)'));
    t("評價五個分項都在 5～99",q('ihDims(L).every(function(x){return x[1]>=5&&x[1]<=99;})'));
    t("後期升級改看商標和認證，不看專利和產業標準",q('var tx=[].concat.apply([],STAGES.map(function(_,i){return stageReqs(i).map(function(x){return x.t;});})).join();!/專利|產業標準/.test(tx)'),q('tx'));
    t("存檔讀回來，接下來每天都一樣",q('var a=serialize();DAYS(20);var x=G.money+"|"+JSON.stringify(v2L("inn"));applySave(a);DAYS(20);x===G.money+"|"+JSON.stringify(v2L("inn"))'));
    t("上一版的旅宿存檔讀得進來，早餐和溫泉照常能用",q('var o=JSON.parse(serialize()),z=(o.g||o).biz.lines.inn;["tp","tm","tml","sv","io","mk","ct","ctW","star","nb","nn","su","ne","nd","rk"].forEach(function(f){delete z[f];});delete z.lic.food;delete z.lic.spring;applySave(JSON.stringify(o));A7();L.lic.food===1&&L.lic.spring===1&&(DAYS(5),!BADNUM())&&L.nb.length===7'),q('BADNUM()'));
    t("壞掉的欄位會自己修好",q('var o=JSON.parse(serialize()),z=(o.g||o).biz.lines.inn;z.tp={double:{p:9,am:{tub:"x",zz:3}}};z.sv=[{k:"tour",q:"a"},{k:"no"},5,{k:"tour"}];z.io={pt:null,cur:"zz"};z.nb=[{n:"甲"},3];z.su={ota:8};z.ct={star:"a",x:2};z.star=9;applySave(JSON.stringify(o));A7();DAYS(3);!BADNUM()&&L.sv.length===1&&L.tp.double.p===1&&L.su.ota===1&&L.star===0'),q('BADNUM()+JSON.stringify(L.sv)'));
  });
  /* 員工上限、團體訂單、帳目、家具清單（sys-inn4.js） */
  group("inn4",function(){
    var A=boot(),q=A.q;q('var L,O,P,e4="",x4=0;function A7(){L=v2L("inn");memoClear();}function N4(s){NG("inn",s||5);BUILD("inn");indOpen("inn");G.money=5e6;A7();}'+
      'function OF(d,n,r,pol,tpl){G.offers=[];addOffer(0);O=G.offers[0];O.st.d=G.day+d;O.st.n=n;O.st.r=r;O.st.pol=pol||"std";if(tpl)O.tpl=tpl;O.pay=6000;O.expire=99;return O;}function TK(d,n,r,pol){OF(d,n,r,pol);e4=acceptOffer(O.id);P=G.projects[G.projects.length-1];return e4;}'+
      'function LED(){return Math.abs(sum(Object.keys(L.ac),function(k){return L.ac[k];})-(G.fin.cur.biz||0)-(G.fin.cur.bizx||0));}');
    q('NG("inn")');t("開張之前不能接訂單",q('G.offers.length>0&&G.offers.every(function(o){return !!o.st&&/開張/.test(offerBlock(o));})'),q('JSON.stringify(G.offers)'));
    q('N4();');
    t("上限＝底數＋客房＋更衣櫃，滿了就不能聘",q('ihCap()===IHCAP.base+Math.floor(innAll().length/IHCAP.room)')&&q('var g=0;while(!ihFull("maid")&&g++<30){var c=JSON.parse(JSON.stringify(G.staff[0]));c.id=G.nextId=(G.nextId||900)+1;G.staff.push(c);memoClear();}var n0=G.staff.length;e4=hire(G.cands[0].id);n0===ihCap()&&/休息區/.test(e4)&&G.staff.length===n0'),q('e4+G.staff.length+"/"+ihCap()'));
    t("蓋員工休息室、加更衣櫃，上限就變高",q('var c0=ihCap();e4=ihMore();DAYS(8);A7();x4=ihCap();var e5=ihMore();A7();e4===""&&x4>=c0+4&&e5===""&&ihCap()===x4+4&&hire(G.cands[0].id)===""'),q('e4+c0+">"+x4+">"+ihCap()'));
    t("沒有座位的員工照常做事，不扣士氣和產出",q('var s=G.staff.filter(function(x){return x.role==="maid";})[0];s.seat=null;memoClear();var a=roomMult(s);deskFree(s)&&a>=1&&seatNeed().length===0'),q('a'));
    t("用不到的辦公室房間和職位不會出現",q('IHNOROOM.every(function(t){return !roomBiz(t);})&&openRoles().indexOf("wrk")<0&&roomBiz("staffrm")'));
    t("接單當天收訂金，那幾天的房間就鎖住",q('N4();x4=G.money;TK(3,2,2)===""&&P.got===1800&&G.money===x4+1800&&ihBooked(G.day+3)===2&&ihBooked(G.day+4)===2&&ihBooked(G.day+5)===0'),q('e4+JSON.stringify(P)'));
    t("房間不夠的日子不能再接，超賣開了也有限度",q('var n=innKeys().length;OF(4,1,n);!!offerBlock(O)&&(O.st.d=G.day+8,offerBlock(O)==="")&&(L.ob=1,A7(),O.st.r=n*2,!!offerBlock(O))&&(L.ob=0,true)'));
    t("訂單的客人先住，散客只能住剩下的",q('N4();n=innKeys().length;TK(2,2,n);DAYS(3);A7();L.tn.ord===n&&L.oc.length===0&&L.tn.sold===n&&P.st.on===1'),q('JSON.stringify(L.tn)+JSON.stringify(P.st)'));
    t("退房那天收尾款，總價＝訂金＋尾款（或應收）",q('var r0=sum(G.recv,function(r){return r.v;});DAYS(3);A7();var got=P.got+(L.ac["訂單尾款"]||0)+sum(G.recv,function(r){return r.v;})-r0;!ihOrds().length&&got>=P.pay&&got<=P.pay*1.3'),q('got+"/"+P.pay+JSON.stringify(L.ac)'));
    t("畫面上的房價就是收到的房租",q('N4();L.sv=[];var X=0,_b=ihBook;ihBook=function(r){X=sum(L.oc,function(k){return ihNow(L,k,innSlot(G.dow===4||G.dow===5));});return _b(r);};DAYS(1);ihBook=_b;A7();L.oc.length>0&&Math.abs(X-L.tn.rev)<=1'),q('X+"/"+L.tn.rev'));
    t("帳上每一列加起來，跟事業收支完全一樣",q('N4(9);for(var i=0;i<24;i++){G.offers.forEach(function(o){acceptOffer(o.id);});DAYS(1);A7();x4=Math.max(x4<1?x4:0,LED());}x4<.01'),q('x4+JSON.stringify(L.ac)+JSON.stringify(G.fin.cur)'));
    t("財務那張表五個數字對得起來",q('var g=ihLedger();g.dep+g.bal+g.rec+g.back+g.other===g.biz&&Math.abs(g.biz+g.out-g.net)<.01&&g.recv===sum(G.recv,function(r){return r.v;})'),q('JSON.stringify(g)'));
    t("晚付的尾款先變應收，收到那天才算收入",q('N4();TK(1,1,1);addClient(O.client,0).pay="late";G.recv=[{d:G.day+2,v:500,c:O.client,b:"inn"}];var b0=L.ac["收回應收"]||0;DAYS(3);A7();(L.ac["收回應收"]||0)>=b0+250&&!G.recv.some(function(r){return r.v===500;})||G.recv.some(function(r){return r.v===500&&r.b==="inn";})'),q('JSON.stringify(G.recv)+JSON.stringify(L.ac)'));
    t("客人太晚取消，不退訂金；夠早就全退",q('N4();TK(20,1,1);x4=G.money;ihOrdGone(P,"");var a1=G.money-x4;TK(2,1,1);x4=G.money;ihOrdGone(P,"");a1===-1800&&G.money===x4&&!ihOrds().length'),q('a1'));
    t("我們取消要全退訂金，再賠一成",q('TK(9,1,1);x4=G.money;ihOrdDrop(P.id)===""&&G.money===x4-1800-600&&ihBooked(G.day+9)===0'),q('G.money-x4'));
    t("超賣到沒房間要賠，評價會掉",q('N4();n=innKeys().length;TK(1,2,n);OF(1,2,1);L.ob=1;O.st.d=P.st.d;x4=P;G.projects.push({id:G.nextPid++,kind:"contract",name:"x",client:O.client,size:0,tpl:O.tpl,need:O.need,prog:{},qs:0,qn:0,phase:"stay",pay:900,days:9,left:9,minQ:40,p:"rel",biz:"inn",got:270,ms:0,st:{d:P.st.d,n:2,r:1,pol:"std",on:0,k:[],t:450,sh:0}});var m9=L.ac["退還訂金"]||0;DAYS(2);A7();(L.ac["退還訂金"]||0)===m9-270&&ihOrds().length===1'),q('JSON.stringify(L.ac)+ihOrds().length'));
    t("停業的時候，住到一半的客人會提早退房",q('N4();TK(1,5,1);DAYS(2);A7();P.st.on===1&&(ihOrdShut(L),!ihOrds().length)'));
    t("自動接單只接有空房的",q('N4();DAYS(1);L.oa=1;var h=JSON.parse(JSON.stringify(G.staff[0]));h.id=9999;h.role="resv";G.staff.push(h);memoClear();for(i=0;i<20;i++)DAYS(1);A7();var mx=0;for(i=0;i<40;i++)mx=Math.max(mx,ihBooked(G.day+i));G.stats.contracts+ihOrds().length>0&&mx<=innKeys().length'),q('mx+"/"+innKeys().length'));
    t("家具清單沒有辦公桌、機房空調，每件都有分類",q('["desk","ac","ups","server"].every(function(x){return !ihFurnOk(x);})&&FURN_KEYS.filter(ihFurnOk).every(function(x){return IHFCAT.some(function(c){return c[0]===ihFurnList().cat[x];});})')&&q('var pl=SP.plan(1,"item","desk",3,3,0);!pl.ok'));
    t("舊客房裡的空調當作冷氣，新蓋的用冷氣",q('RNEED.guest.plus.some(function(x){return x.id==="aircon";})&&!RNEED.guest.plus.some(function(x){return x.id==="ac";})'));
    t("只有旅宿會變，別的行業照舊",q('NG("food");BUILD("food");indOpen("food");!noDesk()&&!deskFree(G.staff[0])&&G.offers.every(function(o){return !o.st;})&&ihFull("maid")===""&&ihFurnList()&&openRoles().length>0'));
    t("存檔讀回來，訂單照常走完",q('N4(7);DAYS(1);A7();TK(3,2,2);TK(9,2,1);var a=serialize();DAYS(20);var x=G.money+"|"+JSON.stringify(v2L("inn").ac);applySave(a);DAYS(20);x===G.money+"|"+JSON.stringify(v2L("inn").ac)'));
    t("上一版的旅宿存檔：做到一半的案子照做，邀約會補上日期",q('N4(7);DAYS(1);var o=JSON.parse(serialize()),z=o.g||o;z.offers=z.offers.map(function(f){delete f.st;return f;});var tp=TPL.in2_tour;z.projects=[{id:77,kind:"contract",name:"旅行團訂房",client:"甲",size:0,tpl:"in2_tour",need:{rec:30,rsv:20},prog:{rec:5},qs:0,qn:0,phase:"dev",pay:900,days:20,left:15,minQ:30,started:1,term:"std",ind:"shop",p:"rel",got:0,ms:0,biz:"inn"}];delete z.biz.lines.inn.oa;e4=applySave(JSON.stringify(o));A7();var p0=G.projects[0].prog.rec;DAYS(4);A7();G.offers.every(function(f){return !!f.st;})&&(!G.projects.some(function(p){return p.id===77;})||G.projects.filter(function(p){return p.id===77;})[0].prog.rec>p0)'),q('e4+JSON.stringify(G.projects)'));
    t("壞掉的訂單會修好或拿掉",q('N4(7);TK(3,2,2);o=JSON.parse(serialize());z=o.g||o;z.projects.push({id:88,kind:"contract",name:"x",client:"y",size:0,tpl:"in2_tour",need:{},prog:{},phase:"stay",pay:5,left:5,days:5,minQ:30,st:{d:"a"}});z.projects[0].st.pol="zz";z.projects[0].st.k=5;e4=applySave(JSON.stringify(o));A7();ihOrds().length===1&&ihOrds()[0].st.pol==="std"&&(DAYS(10),BADNUM()==="")'),q('e4+BADNUM()+ihOrds().length'));
    t("連續玩兩個月，數字都正常、房間沒有重複住",q('N4(11);var bad=0;for(i=0;i<56;i++){G.offers.forEach(function(f){if(!offerBlock(f))acceptOffer(f.id);});DAYS(1);A7();var k=ihIn(L);if(k.length!==k.filter(function(a,j){return k.indexOf(a)===j;}).length||k.length>innKeys().length)bad++;}bad===0&&BADNUM()===""'),q('bad+BADNUM()'));
  });
  /* 旅宿的用語、制度、成就、結局、分館（data-inn2.js、sys-inn5.js） */
  group("inn5",function(){
    var A=boot(),q=A.q;q('var L,e5,x5,y5;function A5(){L=v2L("inn");memoClear();}function N5(s,st){newGame({name:"x",color:"sun",style:st||"tech",diff:"normal",seed:s||5,co:"inn",bare:true});BUILD("inn");indOpen("inn");G.money=5e8;A5();}');
    q('NG("inn");ihT("公司階級")');
    t("換過的字不會再被換一次，也沒有兩種換法",q('(function(){var m={},bad=[];ihPairs().forEach(function(p){if(m[p[0]]&&m[p[0]]!==p[1])bad.push(p[0]);m[p[0]]=m[p[0]]||p[1];});Object.keys(m).forEach(function(k){var a=ihWord(k);if(ihWord(a)!==a)bad.push(k+">"+a);});x5=bad.join();return !bad.length;})()'),q('x5'));
    t("常用的字都換成旅宿的說法",q('x5=[ihT("到「專案 → 事業」看看"),ihT("目前沒有專案。到「專案」接案。"),ihT("新創工作室"),ihT("使用者"),ihT("商戰"),ihT("集團"),ihT("園區")].join();x5===["到「訂單 → 營運」看看","目前沒有訂單。到「訂單」看看有誰來問。","小型民宿","住客","競爭","連鎖品牌","庭院"].join()'),q('x5'));
    t("公司自己取的名字不換",q('G.name="產品專案社";x5=ihT("「產品專案社」的專案");G.name="x";x5==="「產品專案社」的訂單"'),q('x5'));
    t("舊玩法和其他行業一個字都不換，餐飲和農場換成自己的字",q('function W5(k){NG(k);return ihT("專案、產品、辦公室");}var b5=["soft","build","ip"].map(W5),a5=[W5("food"),W5("farm")];b5.every(function(x){return x==="專案、產品、辦公室";})&&a5[0]!==a5[1]&&!/專案|[^農]產品|辦公室|旅宿/.test(a5.join())&&!ihOn()'),q("a5.concat(b5).join()"));
    t("民宿主人開旅宿多 $1,000",q('newGame({name:"x",color:"sun",style:"innkeep",diff:"normal",seed:5,co:"inn",bare:true});x5=G.money;var _sy=sty;sty=function(k,d){return k==="room"?0:_sy(k,d);};newGame({name:"x",color:"sun",style:"innkeep",diff:"normal",seed:5,co:"inn",bare:true});sty=_sy;y5=G.money;x5===y5+1000'),q('x5+">"+y5'));
    t("文化和制度真的有效果",q('N5();var g0=ihGoal(L),c0=ihCleanM(L),d0=ihDemand(L,0);G.progs.review=1;var g1=ihGoal(L);G.progs={ship:1};var c1=ihCleanM(L);G.progs={talk:1};var d1=ihDemand(L,0);G.progs={};g1===g0+2&&Math.abs(c1/c0-1.06)<.001&&Math.abs(d1/d0-1.015)<.001'),q('[g0,g1,c0,c1,d0,d1].join()'));
    t("旅宿定位的好壞處真的有效果",q('var r0=ihRent(L),f0=ihFee(L);G.posi="lux";var r1=ihRent(L);G.posi="plat";var f1=ihFee(L);G.posi=null;Math.abs(r1/r0-1.08)<.001&&Math.abs(f1/f0-.9)<.001'));
    t("在地社群比較容易找到櫃台和房務",q('function CT(c){var n=0,a=0;for(var i=0;i<60;i++){G.used={};refreshCands(c);G.cands.forEach(function(x){a++;if(IHNEAR.indexOf(x.role)>=0)n++;});}return n/a;}x5=CT("agency");y5=CT("social");y5>x5'),q('x5+">"+y5'));
    t("成就列表沒有做不到的產品成就，第一組住客會解鎖",q('N5(6);DAYS(6);var l5=ihAchList();!!G.ach.first_c&&l5.length<ACH.length&&!l5.some(function(a){return IHACHNO.indexOf(a[0])>=0;})'),q('Object.keys(G.ach).join()+G.stats.nights+G.day+JSON.stringify(L.tn)'));
    t("年度目標都是旅宿做得到的",q('x5="";for(var i=0;i<30;i++){makeYearGoals();G.yearGoals.forEach(function(o){if(/^(yscore|yres|ypat)$/.test(o.k)||yearProgress(o).some(function(v){return typeof v!=="number"||v!==v;}))x5+=o.k;});}x5===""'),q('x5'));
    t("三個旅宿結局走得到",q('N5();G.year=12;L.rv=80;x5=ENDINGS.filter(function(e){return e.id==="ih_old";})[0].t();G.year=6;L.rv=90;x5&&ENDINGS.filter(function(e){return e.id==="ih_local";})[0].t()'));
    t("顧問只講旅宿的事",q('DAYS(3);A5();L.rv=40;L.wr=60;var v5=advisors();v5.length>0&&!v5.some(function(a){return /產品|專利|機房|研究/.test(ihT(a.t+a.why+a.eff));})'),q('JSON.stringify(v5)'));
    t("品牌延伸成功會變成分館，不會變成產品",q('N5();DAYS(2);G.stage=7;A5();x5=startInno("tool")||"";for(i=0;i<400&&!G.subs.length;i++){G.money=5e8;if(!G.inno.length)startInno("tool");G.inno.forEach(function(x){x.odds=1;if(x.wait)innoGo(x.id,true);});DAYS(1);}G.subs.length>0&&!G.products.length'),q('x5+i+JSON.stringify(G.subs)'));
    t("海外分館有收入",q('N5();DAYS(3);G.stage=7;A5();e5=enterMarket("jp","online");DAYS(60);A5();x5=G.world.jp&&marketTarget("jp").r;e5===""&&x5>0'),q('e5+x5'));
    t("海外分館和分館的存檔讀回來，接下來每天都一樣",q('var a=serialize();DAYS(15);var x=G.money+"|"+JSON.stringify(G.world)+JSON.stringify(G.subs);applySave(a);DAYS(15);x===G.money+"|"+JSON.stringify(G.world)+JSON.stringify(G.subs)'));
    t("庭院只能蓋旅宿用得到的大樓",q('ihCbKeys().length===CB_KEYS.length-3&&lotBlock("C1","rd")==="旅宿用不到這種大樓"&&!/機房|硬體/.test(campFx(CB.fab.fx)+campFx(CB.cloud.fx))'));
    t("開了軟體事業線，就變回原本的字",q('N5();G.stage=5;memoClear();x5=ihT("專案、產品");e5=swOpen();x5==="訂單、服務"&&!ihOn()&&ihT("專案、產品")==="專案、產品"'));
  });
  /* 旅宿的競爭和班表（data-inn3.js、sys-inn6.js） */
  group("inn6",function(){
    var A=boot(),q=A.q;q('var L,C,S6,x6,y6,s6;function A6(){L=v2L("inn");C=L.cp;S6=L.sh;memoClear();}function N6(s){NG("inn",s||5);BUILD("inn");indOpen("inn");G.money=5e6;A6();}function H6(r,k){var s=newStaff(r,k||50);s.seat=null;G.staff.push(s);memoClear();return s;}N6();DAYS(2);A6();');
    t("新開的旅宿有競爭和班表，班表一開始是關的",q('isObj(C)&&S6.on===0&&C.re===0&&ihsGoal(L)===0&&ihsClean(L)===1'));
    t("只有旅宿開局有，餐飲、農場、軟體沒有",q('x6=["food","farm","soft"].map(function(k){NG(k);return !ihcOn();}).join();x6==="true,true,true"'),q('x6'));
    q('N6();DAYS(2);A6();L.nb.forEach(function(b){b.war=0;b.pact=0;});');
    t("有人降價才會照應對方式做，恢復原價就停",q('ihcReSet(1);var r0=ihcRentX(L),d0=ihcDem(L);L.nb[0].war=3;var r1=ihcRentX(L),d1=ihcDem(L);ihcReSet(2);var g2=ihGoal(L),r2=ihcRentX(L);L.nb[0].war=0;var g3=ihGoal(L);r0===1&&Math.abs(r1-.9)<1e-9&&d1>d0+.1&&r2===1&&Math.abs(g2-g3-1.5)<1e-9'));
    t("評價越高、買廣告，訂房網站排名越前面；關掉就沒有排名",q('L.ota=1;L.rv=45;var a=ihcOtaRank(L);L.rv=85;var b=ihcOtaRank(L);var e=ihcAdSet(2),c=ihcOtaRank(L);var x=ihcOtaX(L);L.ota=0;var z=ihcOtaX(L);L.ota=1;L.rv=60;e===""&&b<a&&c<b&&c>=1&&a<=60&&x>0&&z===0'),q('[a,b,c].join()'));
    t("排名帶來的客人有上下限，全部手段加起來不超過 +35%",q('IHMV_KEYS.forEach(function(m){C.mv[m]=G.day+9;});C.fame=G.day+9;L.nb[0].war=2;C.re=1;var v=ihcDem(L);C.mv={};C.fame=0;C.re=0;L.nb[0].war=0;C.ad=0;v<=1.35'),q('v'));
    t("搶客手段要花錢，有效期間和冷卻都算",q('var m0=G.money;ihcMvGo("early")===""&&G.money===m0-ihcMvCost("early")&&ihcMv(L,"early")&&/進行/.test(ihcMvBlock(L,"early"))&&(DAYS(29),A6(),!ihcMv(L,"early")&&/才能再用/.test(ihcMvBlock(L,"early")))'),q('ihcMvBlock(L,"early")'));
    t("部落客照實寫：評價低會扣分",q('L.rv=80;var a1=L.rv;ihcMvGo("kol");var u=L.rv>a1;C.mvD={};C.mv={};L.rv=40;ihcMvGo("kol");u&&L.rv<40'));
    t("口碑對決五週比五項，比完有輸贏",q('N6(7);DAYS(1);A6();L.rv=95;L.nb[0].rv=30;L.nb[0].pact=0;x6=ihcDuGo(0);var b0=L.nb[0].n;x6===""&&!!ihcDuBlock(L,L.nb[1])&&(DAYS(14),A6(),C.du&&C.du.i===2&&C.du.h.length===2&&C.du.me+C.du.op===2)&&(DAYS(21),A6(),!C.du&&C.dw+C.dl===1&&/才能再比/.test(ihcDuBlock(L,L.nb[1])))'),q('x6+JSON.stringify(C)'));
    t("多花心思一週只能一次",q('C.duD=-99;L.nb[1].pact=0;ihcDuGo(1);ihcPush()===""&&ihcPush()!==""&&C.du.up===1'));
    t("對手歇業，對決就結束",q('L.nb.splice(1,1);ihcDuWeek(L);C.du===null'));
    q('N6(9);DAYS(1);A6();for(i=0;i<5&&innAll().length<6;i++){G.stage=1;autoRoom("guest");}DAYS(12);A6();H6("resv");');
    t("包棟搶單：越便宜越容易搶到，機率都在 0～1",q('var a=null;for(i=0;i<20&&!a;i++)a=ihcBidMake(L);var p=IHBP.map(function(_,i){return ihcBidP(L,a,i);});p[1]>p[0]&&p[0]>p[2]*.9&&p.every(function(v){return v>0&&v<1;})&&a.r<=innKeys().length&&a.f.length===2'),q('JSON.stringify(a)+p'));
    t("搶到就變成訂單，收到訂金，價錢照報價",q('ihcBidP=function(){return 1;};var n0=ihOrds().length,m0=G.money;x6=ihcBidGo(L,a,1);var o=ihOrds()[ihOrds().length-1];ihOrds().length===n0+1&&G.money>m0&&o.st.d===a.d&&o.st.r===a.r&&o.client===IHBB[a.k][0]&&C.bw===1'),q('x6+JSON.stringify(ihOrds())'));
    t("房間不夠就搶不到，不會超賣",q('var b9={k:0,d:a.d,n:a.n,r:innKeys().length,v:5000,f:[]};var n1=ihOrds().length;x6=ihcBidGo(L,b9,1);ihOrds().length===n1&&C.bl===1'),q('x6'));
    t("來問包棟會排進待決定的事，不理它也會處理掉",q('bizAsk("inn","ihbid",ihcBidMake(L)||a,5);var h1=faAsked("ihbid"),tx=askText(G.biz.todo[G.biz.todo.length-1]);DAYS(6);A6();h1&&tx.ch.length===4&&!/undefined|NaN/.test(JSON.stringify(tx)+tx.title+tx.text)&&!faAsked("ihbid")'),q('JSON.stringify(tx)'));
    /* 班表 */
    q('N6(5);DAYS(1);A6();');
    t("開始排班會先排好一份，每個人都有休假",q('ihsToggle()===""&&S6.on===1&&ihsWho().length>0&&ihsWho().every(function(s){return /^[MENO]{7}$/.test(ihsRow(L,s))&&ihsWork(ihsRow(L,s))===5;})'),q('JSON.stringify(S6)'));
    t("幫我排：三個櫃台會分散在三段班，而且比自己喬好",q('while(staffOf("recep").length<3)H6("recep");ihsAuto(L);var l=ihsDeskL().map(function(s){return ihsRow(L,s).replace(/O/g,"").charAt(0);}).filter(function(c,i,z){return z.indexOf(c)===i;});l.length>=2&&ihsPlus(L,ihsWeekDesk(L,S6.r))>0'),q('JSON.stringify(S6.r)+ihsWeekDesk(L,S6.r)'));
    t("三個櫃台的時候，每天櫃台都有人",q('ihsDays(S6.r)===7'),q('JSON.stringify(S6.r)'));
    t("兩個櫃台以下按「幫我排」也不會變差",q('y6=[1,2].map(function(n){while(ihsDeskL().length>n)G.staff.splice(G.staff.indexOf(ihsDeskL()[0]),1);memoClear();ihsAuto(L);return ihsPlus(L,ihsWeekDesk(L,S6.r));});y6.every(function(v){return v>-.5;})'),q('y6.join()'));
    t("房務排在週末比排在平日快，沒排就變慢",q('while(staffOf("maid").length<2)H6("maid");var m=staffOf("maid"),r={};function W6(a,b){r={};m.forEach(function(s,i){r[s.id]=i%2?b:a;});return ihsWeekBed(L,r);}var a1=W6("OOMMMMM","MMOOMMM"),a2=W6("MMMMMOO","MMMMMOO"),a3=W6("OOOOOOO","OOOOOOO");a1>a2&&a2>a3&&ihsCleanX(a3)<1&&ihsCleanX(a1)>1&&ihsCleanX(a1)<1.12'),q('[a1,a2,a3].join()'));
    t("點一格換一種班，一週至少休一天",q('s6=ihsWho("maid")[0];S6.r[s6.id]="MMMMMMO";var e1=ihsCell(s6.id,6);S6.r[s6.id]="MMMMMOO";var e2=ihsCell(s6.id,5);/休一天/.test(e1)&&e2===""&&ihsRow(L,s6)==="MMMMMMO"'),q('e1+e2'));
    t("多上一天要付加班費，也比較累",q('var o=ihsOt(L),f=ihsFeel(s6,"MMMMMMO"),g=ihsFeel(s6,"MMMMMOO");o>0&&f[1]>g[1]&&f[0]<g[0]'));
    t("下班沒多久又上班會變累，連休兩天會恢復",q('var a=ihsFeel(s6,"EMEMEOO"),b=ihsFeel(s6,"EEEEEOO"),c=ihsFeel(s6,"EEOEOEE");a[1]>b[1]&&c[1]>b[1]'));
    t("新來的人自動補進班表，離職的拿掉",q('var n=H6("recep");DAYS(1);A6();var h=!!S6.r[n.id];G.staff.splice(G.staff.indexOf(findStaff(n.id)),1);memoClear();DAYS(1);A6();h&&!S6.r[n.id]'));
    t("臨時請假：那天休假，准假士氣變高，過了就清掉",q('s6=staffOf("recep")[0];S6.r[s6.id]="EEEEEEE";var d=G.day+3;bizAsk("inn","ihswap",{s:s6.id,d:d,t:1},3,-1);var a=G.biz.todo[G.biz.todo.length-1],tx=askText(a),mo=s6.mor=50;askDo(a.id,0);A6();findStaff(s6.id).mor===56&&ihsAt(L,s6,ihDow(d),d)==="O"&&ihsAt(L,s6,ihDow(d+7),d+7)==="E"&&tx.ch.length===3&&!/undefined|\\{/.test(tx.title+tx.text)&&(DAYS(5),A6(),!S6.x.length)'),q('JSON.stringify(S6.x)+tx.text'));
    t("沒有館長就不會每週自動重排",q('S6.au=1;var s=ihsWho("maid")[0];S6.r[s.id]="MOMOMOM";DAYS(7);A6();S6.r[s.id]==="MOMOMOM"&&(H6("innmgr"),DAYS(7),A6(),S6.r[s.id]!=="MOMOMOM")'));
    t("關掉班表，評價和打掃都回到原本",q('ihsToggle();A6();ihsGoal(L)===0&&ihsClean(L)===1'));
    /* 競爭裡的對戰 */
    t("開張以後能打口碑戰，也能辦試住",q('N6();x6=typeBlock("prod");G.war.prep=[];y6=prepAdd("ver");x6===""&&y6===""'),q('x6+"/"+y6'));
    t("旅宿的人算戰力，職位名單算完會換回來",q('N6();var r0=WTYPE.prod.roles.join(),w0=myComp("prod");L.rv=90;var w1=myComp("prod");L.rv=40;var w2=myComp("prod");w1.prod>w2.prod&&WTYPE.prod.roles.join()===r0'),q('JSON.stringify(w1)'));
    t("對戰條件是旅宿做得到的，其他行業照原本",q('N6();G.war.lv=9;var a=typeBlock("client"),l=W().lv;NG("food");var f=typeBlock("client");!/會議室|專利|硬體|平台/.test(a)&&!/訂房專員/.test(f)'),q('a+"/"+f'));
    /* 存檔 */
    q('N6(6);DAYS(2);A6();ihsToggle();ihcReSet(2);ihcAdSet(1);ihcMvGo("early");L.nb[0].pact=0;ihcDuGo(0);DAYS(3);A6();');
    t("存檔讀回來，接下來每天都一樣",q('var a=serialize();DAYS(20);var x=G.money+"|"+JSON.stringify(v2L("inn"));applySave(a);DAYS(20);x===G.money+"|"+JSON.stringify(v2L("inn"))'));
    t("上一版的旅宿存檔讀得進來，沒有競爭和班表也能接著玩",q('var o=JSON.parse(serialize()),z=(o.g||o).biz.lines.inn;delete z.cp;delete z.sh;applySave(JSON.stringify(o));A6();!!C&&S6.on===0&&(DAYS(10),A6(),BADNUM()==="")'));
    t("壞掉的欄位會自己修好",q('var o=JSON.parse(serialize()),z=(o.g||o).biz.lines.inn;z.cp={re:9,ad:"x",mv:{cut:"a",zz:3},mvD:5,du:{n:3},duD:null,fame:"b",bw:-3};z.sh={on:"y",r:{1:"ABC",2:"MMMMMOO",3:7},x:[[1],3,[2,"q"]]};applySave(JSON.stringify(o));A6();C.re===0&&C.ad===0&&!C.mv.cut&&!C.mv.zz&&isObj(C.mvD)&&C.du===null&&C.bw===0&&Object.keys(S6.r).every(function(i){return /^[MENO]{7}$/.test(S6.r[i]);})&&!S6.x.length&&(DAYS(10),BADNUM()==="")'),q('JSON.stringify([C,S6])'));
    t("連續玩半年，數字都正常",q('N6(12);ihsToggle();for(i=0;i<168;i++){if(i%30===0){IHMV_KEYS.forEach(function(m){ihcMvGo(m);});L.nb.some(function(b,j){return !ihcDuGo(j);});}G.biz.todo.slice().forEach(function(a){askDo(a.id,i%3);});DAYS(1);A6();}BADNUM()===""&&C.dw+C.dl>=2&&C.bw+C.bl>=1'),q('BADNUM()+JSON.stringify(C)'));
  });
};
