/* 接案玩法的測試，由 test.js 載入。組別：job2 比稿與急件、job3 需求變更與沒說出口的需求、job4 連載客戶、jobsave 存檔 */
module.exports=function(group,t,run){
  var CO=run("CO_KEYS");
  run('function JN(co,st,seed){newGame({name:"a",color:"sun",style:"tech",diff:"normal",seed:seed||41,co:co||"soft"});if(st)G.stage=st;G.money=1e7;G.queue=[];G.projects=[];G.offers=[];G.stats.contracts=9;G.job.rushD=0;G.day=30;memoClear();}'+
    'function JO(size,x){G.offers=[];_jAdd(size,"system");if(!G.offers.length)_jAdd(size);var o=G.offers[0];o.bid=0;for(var k in x||{})o[k]=x[k];return o;}'+
    'function JP(size,x){var o=JO(size);G.rooms.zz={type:"meeting",lv:3};var n=G.projects.length,_b=offerBlock;offerBlock=function(){return "";};acceptOffer(o.id);offerBlock=_b;delete G.rooms.zz;var p=G.projects[0].id===o.id?G.projects[0]:G.projects[n];p.chg=0;delete p.hid;for(var k in x||{})p[k]=x[k];G.queue=[];G.job.todo=[];G.job.pop=0;return p;}'+
    'function JD(n){for(var i=0;i<n;i++){var g=0;while(!stepTime(60)&&g++<50);}}function TOT(p){return projTotal(p);}function BAD(s){return /undefined|NaN|\\[object|null/.test(s);}');

  group("job2",function(){                    // 比稿、急件
    // 比稿：什麼時候會出現
    run('JN("soft",1);var n0=0,n1=0,nb=0;for(var i=0;i<900;i++){G.offers=[];addOffer(i%2);var o=G.offers[0];if(o.pitch){if(o.size===0)n0++;else n1++;if(o.bid||o.rush)nb++;}}');
    t("中型以上大約三成要比稿，小案子大約一成",run("n0>20&&n0<75&&n1>90&&n1<180&&nb===0"),run("n0+'/'+n1+'/'+nb"));
    run('G.stats.contracts=2;var np=0;for(i=0;i<300;i++){G.offers=[];addOffer(i%2);if(G.offers[0].pitch||G.offers[0].rush)np++;}');t("前三件案子不會遇到比稿和急件",run("np")===0);
    run('JN("soft",1);addClient("晨光百貨",1).trust=80;var nt=0;for(i=0;i<300;i++){var o=JO(1,{client:"晨光百貨"});jobDress(o);if(o.pitch)nt++;}');t("信任 70 以上的老客戶不用比稿",run("nt")===0);
    // 線索一定是真的
    t("線索不會騙人",run('(function(){for(var i=0;i<600;i++){var l=PDIR_K[i%3],g=clueRoll(l).split(":")[0];if(g!==l&&PCLUE_OF[g].indexOf(l)<0)return false;if(clueRoll(l,true).split(":")[0]!==l)return false;}return true;})()'));
    t("每一句線索都讀得到",run('Object.keys(PCLUE).every(function(g){return PCLUE[g].every(function(x,i){return clueText(g+":"+i)===x&&x.length>5;});})'));
    run('JN("soft",1);var o=JO(1);makePitch(o);var m0=G.money,c0=visitCost(o),e1=pitchVisit(o.id),m1=G.money,e2=pitchVisit(o.id);');
    t("拜訪一次：付錢、多一條明確的線索，只能去一次",run('e1===""&&m0-m1===c0&&o.pitch.clue.length===2&&o.pitch.clue[1].split(":")[0]===o.pitch.like[0]&&e2!==""'),run('e1+"/"+e2'));
    // 沒選方向前不能直接接
    run('JN("soft",1);var _ml=meetingLv;meetingLv=function(){return 3;};var o=JO(1);makePitch(o);');t("要比稿的案子不能直接接",run('acceptOffer(o.id)!==""&&G.offers.length===1&&G.projects.length===0'));
    // 猜中的機率比猜錯高很多，三種方向的效果正確
    run('function PT(rank,n){var w=0;for(var i=0;i<n;i++){G.projects=[];G.offers=[];G.job.know={};var o=JO(1);makePitch(o);var l=o.pitch.like,d=rank<2?l[rank]:PDIR_K.filter(function(k){return l.indexOf(k)<0;})[0];if(placePitch(o.id,d)==="")w++;}return w/n;}var w0=PT(0,400),w1=PT(1,400),w2=PT(2,400);');
    t("猜中 > 猜到第二 > 猜錯，差距明顯",run("w0>w1+.2&&w1>w2+.15&&w0>.7&&w2<.3"),run('[w0,w1,w2].map(function(x){return x.toFixed(2);}).join()'));
    run('function PF(d){for(var i=0;i<60;i++){G.projects=[];var o=JO(1);o.pay=10000;o.minQ=40;o.need={tech:1000};makePitch(o);var pay=o.pay;if(placePitch(o.id,d)==="")return {r:G.projects[0].pay/pay,w:G.projects[0].need.tech,q:G.projects[0].minQ,dir:G.projects[0].dir};}}');
    PDIRS(["safe",1,1000,40],["bold",1.15,1080,44],["cheap",.85,750,40]);
    function PDIRS(){[].slice.call(arguments).forEach(function(x){run('var f=PF("'+x[0]+'");');t("提案方向 "+x[0]+" 的報酬、工作量、品質要求正確",run('Math.abs(f.r-'+x[1]+')<.02&&f.w==='+x[2]+'&&f.q==='+x[3]+'&&f.dir==="'+x[0]+'"'),run("JSON.stringify(f)"));});}
    run('G.job.know={};G.offers=[];var o=JO(1);makePitch(o);var L=o.pitch.like.slice(),N=o.client;placePitch(o.id,"safe");var o=JO(1,{client:N});makePitch(o);');t("比過稿的客戶，喜好會記住而且不會變",run('G.job.know[N].join()===L.join()&&o.pitch.like.join()===L.join()'));
    run('for(i=0;i<120;i++)pitchKnow("客戶"+i,["safe","bold"]);');t("喜好最多記 60 位",run("Object.keys(G.job.know).length")===60);
    t("沒這個案子、沒選方向都有說明",run('placePitch(99999,"safe")!==""&&placePitch(o.id,"zz")!==""&&pitchVisit(99999)!==""'));
    run('G.auto.offer=true;var a0=G.stats.pitch;for(i=0;i<30;i++){G.projects=[];var o=JO(1);o.need={tech:20};o.days=60;makePitch(o);autoDay();}G.auto.offer=false;');t("自動接案也會去比稿",run("G.stats.pitch>a0+20"),run("G.stats.pitch-a0"));
    run("meetingLv=_ml;");

    // 急件
    run('JN("soft",0);var nr=0,ok=true;for(i=0;i<1500;i++){G.offers=[];G.job.rushD=0;addOffer(0);var o=G.offers[0];if(o.rush){nr++;if(!rushFit(o)||o.days!==3||o.pitch)ok=false;}}');t("急件會出現，而且是做得完的量",run("nr>40&&ok"),run("nr"));
    run('G.job.rushD=G.day-5;var n2=0;for(i=0;i<300;i++){G.offers=[];addOffer(0);if(G.offers[0].rush)n2++;}');t("兩次急件至少隔 12 天",run("n2")===0);
    ["build","event","consult"].forEach(function(k){run('JN("'+k+'",0);var n3=0;for(i=0;i<300;i++){G.offers=[];G.job.rushD=0;addOffer(0);if(G.offers[0]&&G.offers[0].rush&&G.offers[0].biz==="'+k+'")n3++;}');t(k+" 的案子沒有急件",run("n3")===0);});
    run('JN("soft",0);var sp=[0,1,2,3,4,5,6].map(function(d){G.dow=d;G.clock=DAY_START;return rushSpan();});G.dow=0;G.clock=LUNCH_END+1;var late=rushSpan();');t("期限算上班日，會跳過週末",run("sp.join()")==="2,2,2,4,4,4,3"&&run("late")===3,run("sp.join()+'/'+late"));
    run('JN("soft",0);G.dow=0;var q=JP(0);var o=JO(0,{rush:1,days:3});acceptOffer(o.id);var p=G.projects[0];');t("接下急件會排到最前面、開始趕工",run("p.id===o.id&&p.rush===1&&p.ot===1&&p.left===2&&G.projects.length===2"));
    t("趕工快三成，可以停止再開始",run('var a=projMult(p,"tech");rushOt(p.id);var b=projMult(p,"tech");rushOt(p.id);Math.abs(a/b-1.3)<1e-9&&projMult(p,"tech")===a'));
    run('p.need={tech:1e5};var F0=G.staff.map(function(s){s.fat=0;return s.role;});jobDay(true);');t("只有做這件案子的人會累",run('G.staff.every(function(s){return ROLES[s.role].out==="tech"?s.fat===RUSH.fat:s.fat===0;})'),run('G.staff.map(function(s){return s.role+s.fat;}).join()'));
    run('function RL(left){JN("soft",0);var p=JP(0,{rush:1,ot:1,pay:10000,minQ:40,qs:500,qn:10,left:left});var m=G.money,r=G.stats.rushOk||0;finishContract(p);return [G.money-m,(G.stats.rushOk||0)-r];}var r0=RL(0),r1=RL(-2);');t("準時算一次成就，遲到兩天多扣 24%",run("r0[1]===1&&r1[1]===0&&Math.abs(r1[0]/r0[0]-(1-.08)*(1-.24))<.02"),run('r0.join()+"/"+r1.join()'));
  });

  group("job3",function(){                    // 需求變更、沒說出口的需求
    t("需求變更的文字都在 24 和 160 字以內",run('CHGS.every(function(c){return c.t.length<=24&&c.x.length<=160&&["add","cut","early"].indexOf(c.k)>=0&&c.w>=0&&c.w<.3;})'));
    // 每一種變更、每個選項都按一次
    run('JN("soft",2);var bad=[];CHGS.forEach(function(c,i){[0,1,2].forEach(function(k){G.projects=[];var p=JP(1,{days:20,left:20,pay:20000});p.need[c.o==="any"?"tech":c.o]=500;p.prog={};var a={id:1,kind:"chg",ref:{p:p.id,i:i},until:99};G.job.todo=[a];var x=jobText(a),w0=TOT(p),P0=p.pay;if(BAD(x.title+x.text+x.ch.map(function(z){return z.t+z.sub;}).join()))bad.push("文字 "+i);if(k>=x.ch.length)return;var m=jobDo(1,k),w1=TOT(p);if(typeof m!=="string"||!m||BAD(m))bad.push("回答 "+i+"-"+k);if(!isFinite(p.pay)||p.pay<=0||p.left<1||w1<=0)bad.push("數字 "+i+"-"+k);'+
      'if(c.k==="add"&&(k===2?w1!==w0||p.pay!==P0:!(w1>w0)||(k===0)!==(p.pay>P0)))bad.push("效果 "+i+"-"+k);if(c.k==="cut"&&(k===2?w1!==w0||p.pay!==P0:!(w1<w0)||!(p.pay<P0)))bad.push("效果 "+i+"-"+k);if(c.k==="early"&&(k===0?!(p.left<20&&p.pay>P0):p.left!==20))bad.push("效果 "+i+"-"+k);if(G.job.todo.length)bad.push("沒清掉 "+i);});});');
    t("28 種需求變更，每個選項的文字和效果都正確",run("bad.length===0&&CHGS.length===28"),run('CHGS.length+" "+bad.slice(0,6).join("、")'));
    // 觸發：做到一半才問；每週有上限；戰略級不會
    run('JN("soft",1);G.dow=1;var p=JP(1,{chg:.5,need:{tech:100},prog:{tech:20}});jobDay(true);var a=G.job.todo.length;p.prog.tech=60;jobDay(true);var b=G.job.todo.length,c=G.queue.length;');t("做到設定的進度才會問",run("a===0&&b===1&&c===1&&p.chg===0"),run("a+'/'+b+'/'+c"));
    run('JN("soft",1);G.dow=1;for(i=0;i<8;i++)JP(1,{chg:.5,need:{tech:100},prog:{tech:60}});G.projects.forEach(function(p){p.chg=.5;});jobDay(true);var a=G.job.todo.length;G.stage=4;G.job.pop=0;G.job.todo=[];G.projects.forEach(function(p){p.chg=.5;p.prog.tech=60;});jobDay(true);var b=G.job.todo.length;');t("一週最多問 2 次，公司大了只問 1 次",run("a===2&&b===1"),run("a+'/'+b"));
    run('G.job.pop=1;G.projects.forEach(function(p){p.chg=.5;p.prog.tech=90;});jobDay(true);');t("快做完了就不會再問",run("G.projects.every(function(p){return p.chg===0;})"));
    [["pay","p.pay>P0&&TOT(p)>w0"],["free","p.pay===P0&&TOT(p)>w0"],["no","p.pay===P0&&TOT(p)===w0"]].forEach(function(x){run('JN("soft",1);G.dow=1;G.job.rule="'+x[0]+'";var p=JP(1,{need:{tech:1000},pay:20000,p:"speed"}),w0=TOT(p),P0=p.pay,_cp=chgPick;chgPick=function(){return CHGS[0];};chgRaise(p);chgPick=_cp;');t("設定「"+run('CHG_RULE["'+x[0]+'"]')+"」不會跳出來問",run('G.queue.length===0&&G.job.todo.length===0&&'+x[1]));});
    run('JN("soft",1);var p=JP(1,{chg:.3});JASK.chg;jobAsk("chg",{p:p.id,i:0},3);G.projects=[];var x=jobText(G.job.todo[0]);');t("案子已經結束，問題還是打得開",run('x.ch.length===1&&jobDo(G.job.todo[0].id,0)===""&&!G.job.todo.length'));
    run('JN("soft",1);var p=JP(1,{need:{tech:1000},prog:{}}),w0=TOT(p);jobAsk("chg",{p:p.id,i:0},3);G.queue=[];JD(4);');t("三天沒回答就用第一個做法",run("!G.job.todo.length&&TOT(p)>w0"));
    // 工地的工序要跟著變
    run('JN("build",1);function PH(p){return Math.abs(sum(p.site.ph,function(x){return x.n;})-p.need.con)<1.5;}var o=JO(1,{});G.offers=[];_jAdd(1,"shopfit");var _ob=offerBlock;offerBlock=function(){return "";};acceptOffer(G.offers[0].id);offerBlock=_ob;var p=G.projects[0],h0=PH(p);jobWork(p,.2);var h1=PH(p);p.site.ph[0].d=p.site.ph[0].n;p.prog.con=p.site.ph[0].n;jobWork(p,-.3);var h2=PH(p);');t("工程案的工序跟著需求變更一起改",run("h0&&h1&&h2&&p.site.ph.every(function(x){return x.n>=x.d-1e-6;})"),run('[h0,h1,h2].join()'));

    // 沒說出口的需求
    t("沒說出口的需求，文字都寫齊",run('HIDS.length===12&&HIDS.every(function(h){return h.h&&h.d&&h.y&&h.d.length<=24;})'));
    run('function HR(sk){JN("soft",1);G.staff.push(newStaff("sal",sk));G.staff[G.staff.length-1].skill=sk;memoClear();return hidOdds({client:"x"});}');t("業務能力越高，越問得出來",run("HR(80)>HR(40)+.2"),run("HR(80)+'/'+HR(40)"));
    run('function HF(st,q){JN("soft",1);var p=JP(1,{pay:20000,minQ:40,qs:q*10,qn:10,hid:{i:0,st:st}});var m=G.money;finishContract(p);return G.money-m;}var a=HF("no",60),b=HF("do",60),c=HF("do",30),d=HF("no",30);');t("做到了多拿 18%，品質不夠就沒有",run("b-a===3600&&c===d"),run("[a,b,c,d].join()"));
    run('JN("soft",1);var p=JP(1,{hid:{i:2,st:"open"}}),w0=TOT(p);hidDo(p.id,true);var w1=TOT(p);hidDo(p.id,true);var w2=TOT(p);var q=JP(1,{hid:{i:2,st:"near"}}),m=G.money,c=askCost(q),e=hidAsk(q.id);');t("做進去只算一次；差一點的可以花錢再問",run('p.hid.st==="do"&&w1>w0&&w2===w1&&e===""&&q.hid.st==="open"&&m-G.money===c'));
    run('var bad=[];HIDS.forEach(function(h,i){[0,1].forEach(function(k){JN("soft",1);var p=JP(1,{hid:{i:i,st:"open"}});jobAsk("hid",{p:p.id},3);var x=jobText(G.job.todo[0]);if(BAD(x.title+x.text+x.ch.map(function(z){return z.t+z.sub;}).join())||!jobDo(G.job.todo[0].id,k)||p.hid.st!==["do","no"][k])bad.push(i+"-"+k);});});');t("12 種都問得出來、兩個選項都能按",run("bad.length")===0,run("bad.join()"));
  });

  group("job4",function(){                    // 連載客戶
    t("8 個故事，每個都有四集、兩種走法和兩種結尾",run('SERIAL.length===8&&SERIAL.every(function(D){return D.e.length===2&&D.a.length===2&&D.b.length===2&&D.e.concat(D.a,D.b).every(function(x){return x.i&&x.o;})&&D.q.t.length<=24&&D.q.a.length===2&&D.q.b.length===2&&D.fin.a&&D.fin.b&&D.job.every(function(j){return TPL[j]&&!TPL[j].biz;})&&IND_OF[D.suf];})'));
    t("故事客戶的產業認得出來",run('SERIAL.every(function(D){return INDS[indOf("晨光"+D.suf)];})'));
    // 每個故事從頭走到尾，兩種回答都走
    run('function WALK(co,id,k,bad){JN(co,2);G.projects=[];var _ml=meetingLv,_pk=pick;meetingLv=function(){return 3;};pick=function(l){return l===undefined?l:l.length&&l[0]&&l[0].suf?l.filter(function(x){return x.id===id;})[0]||_pk(l):_pk(l);};var s=serStart();pick=_pk;if(!s||s.id!==id){meetingLv=_ml;return bad.push("沒開始 "+id);}var log=[];'+
      'for(var e=0;e<4;e++){s.due=G.day;jobDay(false);var o=G.offers.filter(function(x){return x.ser===id;})[0];if(!o){bad.push(co+" "+id+" 第"+(e+1)+"集沒有案子");break;}if(o.bid||o.pitch||o.client!==s.c||BAD(serEp(s,s.ep).i)||!(o.pay>0))bad.push("案子 "+id);var x=acceptOffer(o.id);if(x){bad.push("接不了 "+x);break;}var p=jobProj(o.id);if(s.st!=="work"||p.ser!==id)bad.push("狀態 "+id);p.hid=null;p.shown=1;p.qs=900;p.qn=10;finishContract(p);G.queue=[];'+
      'G.job.todo.slice().forEach(function(a){var y=jobText(a);if(BAD(y.title+y.text+y.ch.map(function(z){return z.t+(z.sub||"");}).join())||y.text.length>160)bad.push("文字 "+id+e+" "+y.text.length);if(a.kind==="serq"&&y.ch.length!==2)bad.push("沒有兩個選項");jobDo(a.id,a.kind==="serq"&&k==="b"?1:0);});}meetingLv=_ml;if(G.job.ser.length||!G.job.done.length||!G.job.done[0].ok||G.job.done[0].pick!==k||!clientBy(s.c).maint)bad.push("沒走完 "+id+k);}');
    run('var bad=[];SERIAL.forEach(function(D){["a","b"].forEach(function(k){WALK("soft",D.id,k,bad);});});');t("8 個故事、兩種回答都走得完",run("bad.length")===0,run("bad.slice(0,5).join('、')"));
    CO.forEach(function(k){run('var bad=[];WALK("'+k+'","tofu","a",bad);');t(k+" 公司也接得到連載客戶",run("bad.length")===0,run("bad.join('、')"));});
    // 沒做好、沒接、放棄
    run('JN("soft",1);function MISS(f){JN("soft",1);var s=serStart();for(var i=0;i<3;i++){s.due=G.day;jobDay(false);f(s);jobDay(false);if(i<2&&(s.miss!==i+1||s.st!=="wait"))return "第 "+(i+1)+" 次 "+s.miss+s.st;}return G.job.ser.length===0&&G.job.done.length===1&&!G.job.done[0].ok?"":"沒有結束";}');
    t("婉拒三次，故事會停下來",run('MISS(function(s){declineOffer(s.ref);})')==="",run('MISS(function(s){declineOffer(s.ref);})'));
    t("接了又放棄也算一次",run('MISS(function(s){acceptOffer(s.ref);G.projects=[];})')==="",run('MISS(function(s){acceptOffer(s.ref);G.projects=[];})'));
    t("品質不夠也算一次",run('MISS(function(s){acceptOffer(s.ref);var p=G.projects[0];p.hid=null;p.qs=1;p.qn=1;finishContract(p);G.queue=[];})')==="",run('MISS(function(s){acceptOffer(s.ref);var p=G.projects[0];p.hid=null;p.qs=1;p.qn=1;finishContract(p);G.queue=[];})'));
    run('JN("soft",1);var a=!!serStart(),b=!!serStart(),c=!!serStart();G.stage=0;G.job.ser=[];var d=!!serStart(),e=!!serStart();');t("同時最多兩個故事，新創時一個",run("a&&b&&!c&&d&&!e"));
    run('JN("soft",1);G.job.done=SERIAL.map(function(D,i){return {id:D.id,c:"x",ep:4,pick:"a",ok:i?1:0,y:1};});var s=serStart();G.job.ser=[];G.job.done.forEach(function(d){d.ok=1;});var s2=serStart();');t("全部看過之後，只有中斷的故事會再來",run("s&&s.id===SERIAL[0].id&&s2===null"));
    run('JN("soft",1);G.job.serD=-99;var n=0;for(i=0;i<40&&!n;i++){var p=JP(0,{minQ:20,qs:900,qn:10});finishContract(p);n=G.job.ser.length;}');t("把小案子做好就會遇到連載客戶",run("n")===1);
    // 真的玩一段時間，新玩法都會遇到
    ["soft","build","talent","cyber"].forEach(function(k){run('var SEEN={},_js=jobShow;jobShow=function(a){SEEN[a.kind]=1;_js(a);};runBot({strat:"adv",style:"tech",diff:"normal",seed:909,years:1.3,co:"'+k+'"});jobShow=_js;');var n=run('scan(G,"G",0,[]).join()');t(k+" 玩一年多，數字都正常",!n,n);t(k+" 每種新玩法都會遇到",run('SEEN.chg&&SEEN.hid&&SEEN.sere&&(G.stats.pitch||0)>0'),run('JSON.stringify(SEEN)+G.stats.pitch'));});
    run('function JS(){runBot({strat:"contract",style:"sales",diff:"normal",seed:515,years:1});return serialize();}var A=JS(),B=JS();');t("同種子同操作結果相同（接案型）",run("A===B"));
    t("新成就代號不重複、一開始都沒達成",run('newGame({name:"a",color:"sun",style:"tech",diff:"normal",seed:1});ACH_JOB.length===5&&ACH_JOB.every(function(a){return !a[3]()&&ACH.filter(function(x){return x[0]===a[0];}).length===1;})'));
  });

  group("jobsave",function(){                 // 存檔
    run('runBot({strat:"contract",style:"sales",diff:"normal",seed:88,years:.9});G.offers=[];addOffer(1);makePitch(G.offers[0]);var p=JP(0,{hid:{i:1,st:"open"},rush:1,ot:1,chg:.5});G.job.know={"晨光咖啡":["bold","safe"]};if(!G.job.ser.length)serStart();jobAsk("hid",{p:p.id},3);jobAsk("chg",{p:p.id,i:3},3);'+
      'function SK(j){var l=[];(function g(o,p){if(o&&typeof o==="object")Object.keys(o).forEach(function(k){if(k!=="seat")g(o[k],p+"."+k);});else if(o!=null)l.push(p+"="+o);})(JSON.parse(j),"");return l.sort().join();}var J=serialize(),er="";try{applySave(JSON.parse(J));}catch(x){er=x.stack;}');
    t("比稿、急件、連載存檔讀回來一樣",run("!er&&SK(serialize())===SK(J)"),run("er"));
    run('var o=JSON.parse(J);delete o.job;o.v=5;var er="";try{applySave(o);DAYS(40);}catch(x){er=x.stack;}');t("第 5 版舊存檔可以繼續玩",run('!er&&G.v===SAVE_VER&&SAVE_VER===6&&G.job.rule==="ask"&&!scan(G,"G",0,[]).join()'),run('er||scan(G,"G",0,[]).join()'));
    var F=run("Object.keys(G.job)");F.forEach(function(k){['"x"','{}','[null]','-1','null'].forEach(function(v){run('var o=JSON.parse(J);o.job["'+k+'"]='+v+';var er="";try{applySave(o);DAYS(5);}catch(x){er=x.stack;}');t("接案資料 "+k+" 壞成 "+v+" 也讀得進來",run('!er&&isFinite(G.money)'),run("er"));});});
    ['5','[]','"x"','{"ser":[{"id":"zz"},5],"todo":[1,{"kind":"zz"},{"kind":"chg","ref":{"i":999}}],"done":[{"id":"nope"}]}'].forEach(function(v){run('var o=JSON.parse(J);o.job='+v+';o.offers.forEach(function(x){x.pitch=3;});o.projects.forEach(function(x){x.hid=7;x.ser="zz";});var er="";try{applySave(o);DAYS(5);}catch(x){er=x.stack;}');t("接案資料整塊壞掉 "+v.slice(0,20),!run("er"),run("er"));});
  });
};
