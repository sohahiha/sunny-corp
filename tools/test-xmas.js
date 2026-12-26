/* 聖誕節的測試，由 test.js 載入。組別：xmas 內容和規則、xmasjob 21 件限定案子、xmassim 21 種公司各玩一個十二月 */
module.exports=function(group,t,run){
  var CO=run("CO_KEYS");
  run('function XN(co,st,seed){newGame({name:"a",color:"sun",style:"tech",diff:"normal",seed:seed||77,co:co||"soft"});G.money=1e7;G.stage=st===undefined?3:st;G.rev3=[2e5,2e5,2e5];G.year=1;G.month=12;G.dom=1;G.day=11*28+1;G.queue=[];G.offers=[];while(G.staff.length<8)G.staff.push(fillStaff(newStaff(["eng","des","sal","sup"][G.staff.length%4],50+G.staff.length,{age:30}))||G.staff[0]);G.staff=G.staff.filter(function(s,i,a){return s&&a.indexOf(s)===i;});Object.assign(G.xm,xmNew(1));memoClear();}'+
    'function XQ(f){return G.queue.filter(function(q){return q.ev&&q.ev.kit&&(!f||f(q.ev));});}'+
    'function XD(n,pk){for(var i=0;i<(n||1);i++){endDay();var g=0;while(G.queue.length&&g++<30){var q=G.queue.shift();if(q.ev){(XD.log=XD.log||[]).push(G.month+"/"+G.dom+" "+q.ev.title);var c=q.ev.choices[pk?pk(q.ev):0]||q.ev.choices[0];XTXT(q.ev.title,q.ev.text,q.ev.kit&&q.ev.kit.note,c.t,c.sub,c.fn());}}}}'+
    'var XB=[];function XTXT(){[].slice.call(arguments).forEach(function(s){if(s!==undefined&&s!==null&&(typeof s!=="string"||/undefined|NaN|\\[object|null/.test(s)))XB.push(String(s));});}');
  function clean(){var b=run('XB.slice(0,3).join(" / ")');run("XB=[]");return b;}

  group("xmas",function(){
    t("月曆 24 格都有名字、圖示、內容或做法",run('XCAL.length===25&&XCAL.slice(1).every(function(c){return c.n&&c.ic&&(c.k?XOP[c.k]:c.x);})'));
    t("八種攤位、六個主題、十個節目、十六種禮物、八種衣服",run('[XSTALL_KEYS.length,Object.keys(XTHEMES).length,Object.keys(XPROGS).length,XGIFT.length,XHATS.length].join()')==="8,6,10,16,8");
    t("攤位和限定案子配到的行業都存在，21 種行業都有",run('XSTALL_KEYS.every(function(k){return XSTALL[k].biz.every(function(b){return CO_KEYS.indexOf(b)>=0;});})&&CO_KEYS.every(function(k){return XJOB[k]&&XEVE[k]&&["a","b","c"].every(function(e){return XEVE[k][e];})&&XEVE[k].card;})'));
    t("16 件聖誕家具都買得到",run('Object.keys(BD.ITEMS).filter(function(k){return BD.ITEMS[k].xm;}).length')===16);
    // 月曆
    run('XN("soft",3);G.dom=5;');t("還沒到的格子打不開",run('xmOpen(6)').indexOf("還沒到")>=0&&run("G.xm.op.length")===0);
    t("打開一格有效果，不能重複打開",run('var f0=G.staff[0].fat=50;xmOpen(3)')===""&&run('G.staff[0].fat')===40&&run('xmOpen(3)').length>0&&run('G.staff[0].fat')===40);
    run('XN("soft",3);G.dom=24;');t("沒有左腳的襪子，24 日打不開",run('xmOpen(24)').indexOf("襪子")>=0);
    ["soft","build"].forEach(function(co){run('for(var sd=1;sd<=6;sd++){XN("'+co+'",sd,sd*31);G.dom=28;for(var d=1;d<=24;d++){var e=xmOpen(d);if(e)XB.push(d+":"+e);XTXT(G.xm.show.x,G.xm.show.n);if(!G.xm.show.x)XB.push("空白 "+d);var c=xmChoices();c.forEach(function(q){XTXT(q[0],q[1]);});if(c.length){xmPick(sd%c.length);XTXT(G.xm.show.r);if(!G.xm.show.r)XB.push("沒有回應 "+d);}}}');var b=clean();t(co+" 24 格全部打開都正常",!b,b);});
    t("24 格全部打開拿到成就和一棵大樹",run('!!G.ach.xm_full&&!!G.ach.xm_sock')&&run('G.xm.op.length')===24);
    run('XN("soft",0);G.staff=[];G.clients=[];G.rivals=[];G.alumni=[];G.projects=[];G.dom=28;for(d=1;d<=24;d++){e=xmOpen(d);if(e)XB.push(e);XTXT(G.xm.show.x,G.xm.show.n);xmPick(0);}');b=clean();t("什麼都沒有的公司，也能全部打開",!b,b);
    // 免費和半價家具
    run('XN("soft",3);G.xm.free={x_tree2:1};var X0=BD.ITEMS.x_tree2.cost;');t("免費家具只有一件",run('G.xm.free.x_tree2')===1&&run('(function(){var F=SP.fl[1],p=null;for(var y=2;y<30&&!p;y++)for(var x=1;x<44&&!p;x++){var P=SP.plan(1,"item","x_tree2",x,y,0);if(P.ok)p=P;}if(!p)return "找不到位置";if(p.cost!==0)return "要錢 "+p.cost;var m=G.money,e=SP.commit(1,p);return e||(G.money===m&&!G.xm.free.x_tree2?"ok":"沒扣掉");})()')==="ok");
    t("半價券用過一次就沒有",run('(function(){G.xm.half=1;var p=null;for(var y=2;y<30&&!p;y++)for(var x=1;x<44&&!p;x++){var P=SP.plan(1,"item","x_rock",x,y,0);if(P.ok)p=P;}if(!p)return "找不到位置";if(p.cost!==Math.round(BD.ITEMS.x_rock.cost/2))return "價錢 "+p.cost;SP.commit(1,p);return G.xm.half?"還在":"ok";})()')==="ok");
    // 市集：56 種組合都跑完
    run('var MK=[];for(var a=0;a<8;a++)for(b=a+1;b<8;b++)for(var c=b+1;c<8;c++){XN(["soft","food","build","shop"][(a+b+c)%4],3,a*64+b*8+c+1);G.dom=3;var e=mkOpen([XSTALL_KEYS[a],XSTALL_KEYS[b],XSTALL_KEYS[c]]);if(e)XB.push(e);for(var i=0;i<25;i++){G.day++;G.dom++;G.wx=["sun","cloud","rain","cold","wind","storm"][(i*5+a)%6];if(i%7===5)mkSet(XSTALL_KEYS[a],"p",i%3);if(i%7===6)mkSet(XSTALL_KEYS[b],"c",i%3);mkDay();XTXT(G.xm.mk.say);}mkEnd();XTXT(G.queue[G.queue.length-1].ev.text);MK.push((G.xm.mk.inc-G.xm.mk.cost)/festU());}MK.sort(function(a,b){return a-b;});');
    b=clean();t("56 種攤位組合都能擺到最後",!b&&run("MK.length")===56,b);t("擺攤大多會賺，但是不會太多",run("MK.filter(function(v){return v>0;}).length")>=40&&run("MK[55]")<6,run('[MK[0],MK[28],MK[55]].map(function(v){return v.toFixed(2);}).join()+"／賺錢 "+MK.filter(function(v){return v>0;}).length'));
    run('XN("soft",3);G.dom=3;mkOpen(["tea","film","quiz"]);');t("每週只能調整一次",run('mkSet("tea","p",2)')===""&&run('mkSet("tea","p",0)').length>0&&run('G.dom=9;mkSet("tea","p",0)')===""&&run('G.xm.mk.st.tea.p')===0);
    t("小公司不能擺攤",run('XN("soft",1);mkOpen(["tea","film","quiz"])').length>0);t("沒選滿三個不能擺",run('XN("soft",3);mkOpen(["tea","tea","film"])').length>0);
    // 派對：每個主題 × 預算 × 720 種節目順序
    run('var PT=[],K=Object.keys(XPROGS),TH=Object.keys(XTHEMES);for(var i=0;i<720;i++){var l=K.slice(),p=[],n=i;for(var j=0;j<3;j++){p.push(l.splice(n%(10-j),1)[0]);n=Math.floor(n/(10-j));}if(i%60===0)XN("soft",3,i+1);G.xm.pt=null;G.queue=[];G.dom=12;var e=ptPlan({th:TH[i%6],bd:i%3,pr:p});if(e)XB.push(e);ptRun();XTXT(G.queue[0].ev.text,G.queue[0].ev.kit.note);PT.push(G.xm.pt.score);}PT.sort(function(a,b){return a-b;});');
    b=clean();t("720 種節目順序都辦得完",!b,b);t("順序排得好不好，差很多",run("PT[719]-PT[0]")>=6&&run("PT[719]")<=14,run('[PT[0],PT[360],PT[719]].join()'));
    // 禮物
    run('var GS=[0,0,0];for(i=0;i<320;i++){if(i%16===0)XN("soft",3,i+1);G.xm.gf=null;G.queue=[];gfDraw();var s=findStaff(G.xm.gf.to);XTXT(gfClue(s));if(i%2)s.hired=G.day-28*12*4;var e=gfGive(XGIFT[i%16].id);if(e)XB.push(e);GS[G.xm.gf.sc]++;XTXT(G.queue[0].ev.title,G.queue[0].ev.text,G.queue[0].ev.kit.note);}');
    b=clean();t("16 種禮物都送得出去",!b,b);t("禮物有好有壞",run("GS.every(function(n){return n>=20;})"),run("GS.join()"));t("架子最多放 12 樣",run("G.xm.room.length")<=12);
    t("手寫信送給老同事最好",run('XN("soft",3);var s=G.staff[0],N=XGIFT.filter(function(g){return g.id==="note";})[0];s.hired=G.day;var a=gfScore(s,N);s.hired=G.day-28*12*4;gfScore(s,N)-a')===5);
    t("空盒子只有愛搞笑的人喜歡",run('var E=XGIFT.filter(function(g){return g.id==="empty";})[0];s.traits=["social"];a=gfScore(s,E);s.traits=["perfect"];a-gfScore(s,E)')>=6);
    // N.P. 物流
    run('var NPS=[];for(var sd=0;sd<6;sd++){XN("soft",5,sd+3);["build","food","shop","film","edu"].forEach(function(k){openLine(k);});for(var y=0;y<12&&G.xm.np.st<5;y++){var N=G.xm.np;N.y=0;N.c=-1;G.dom=8;G.queue=[];G.kit.ask=[];var A=kitAsk("xnp",null,{now:1}),ev=G.queue.shift().ev;ev.choices.forEach(function(c){XTXT(c.t,c.sub);});XTXT(ev.title,ev.text,ev.choices[(y+sd)%(ev.choices.length)].fn());if(N.c>=0&&XNP[N.st].c[N.c][1].o!=="none"){kitAsk("xnpr",null,{now:1});ev=G.queue.shift().ev;XTXT(ev.title,ev.text,ev.kit.note);ev.choices[0].fn();}G.year++;}NPS.push(G.xm.np.st+"/"+y);}');
    b=clean();t("N.P. 物流五封信寫得完，最後有鈴鐺",!b&&run('NPS.every(function(x){return x[0]==="5";})')&&run("G.xm.np.bell")===1,b||run("NPS.join()"));
    t("什麼行業第一封信都有機會做成",run('CO_KEYS.every(function(k){XN(k,1);return XNP[0].c.some(function(c){return npOdds(c[1])>=.4;});})'),run('CO_KEYS.map(function(k){XN(k,1);return k+":"+XNP[0].c.map(function(c){return Math.round(npOdds(c[1])*100);}).join("/");}).join(" ")'));
    // 平安夜
    CO.forEach(function(k){run('["a","b","c"].forEach(function(e){XN("'+k+'",3);G.saga={l:{},day:-99};sagaDay();var L=sagaOf("'+k+'");if(!L){XB.push("沒有故事");return;}L.end=e;L.y=1;L.p=[0,0,0,0,0];G.queue=[];G.kit.ask=[];eveNight();kitPump();var q=XQ(function(v){return v.kit.kick==="平安夜";})[0];if(!q){XB.push("沒有出現");return;}XTXT(q.ev.title,q.ev.text,q.ev.kit.who,q.ev.kit.role);if(q.ev.text.indexOf(XEVE["'+k+'"][e])<0)XB.push("結局不對");q.ev.choices[0].fn();if(G.xm.eve["'+k+'"]!==G.year)XB.push("沒有記下來");});');b=clean();t(k+" 三種結局的平安夜都不一樣",!b,b);});
    // 雪球和休戰
    run('var SW=[0,0,0];for(i=0;i<90;i++){if(i%9===0)XN("soft",3,i+1);G.xm.sn=null;G.xm.op=[20];G.dom=21;var r=G.rivals[i%G.rivals.length],v=r.rel||0;var e=snStart(r.name);if(e)XB.push(e);for(var j=0;j<3;j++)snMove(XSNOW_KEYS[(i+j*2)%4]);if(!G.xm.sn.end)XB.push("沒有結束");G.xm.sn.log.forEach(function(g){XTXT(g.x);});SW[G.xm.sn.w+1]++;if(!((r.rel||0)>v||v>=100))XB.push("關係沒有變好");}');b=clean();t("雪球大戰三回合結束，輸贏都讓關係變好",!b,b);t("雪球大戰有輸有贏",run("SW.every(function(n){return n>=5;})"),run("SW.join()"));
    t("平安夜和聖誕節休戰",run('XN("soft",3);G.dom=24;xmTruce()&&/休戰/.test(warBlock({kind:"raid"}))&&(G.dom=26,!xmTruce())'));
    // 只有十二月
    run('XN("soft",3);G.month=11;G.dom=20;G.day-=9;G.queue=[];XD.log=[];');t("十一月什麼都沒有",run('XD(5);XD.log.every(function(x){return !/聖誕|N\\.P\\./.test(x);})&&xmOpen(1).length>0'));
    run('XN("soft",3);G.month=11;G.dom=26;G.day-=3;G.xm.off=1;XD.log=[];XD(12);');t("設定關掉以後，十二月沒有活動",!run('XD.log.some(function(x){return /擺攤|派對|十二月了/.test(x);})'),run("XD.log.join()"));
    // 存檔
    run('XN("build",4);G.dom=2;XD(9,function(){return 0;});var S1=serialize();applySave(S1);var S2=serialize();');t("十二月中間存檔讀檔，內容一樣",run("JSON.stringify(JSON.parse(S1).xm)===JSON.stringify(JSON.parse(S2).xm)")&&run("JSON.stringify(JSON.parse(S1).kit)===JSON.stringify(JSON.parse(S2).kit)"));
    run('var BADS=[null,5,"x",[],{op:"a",np:3,mk:{st:{zzz:1}},pt:{th:"no"},gf:7,sn:[],room:[1,{g:"zz"}],eve:[],free:{nope:3},bk:1,cake:{c:99},candle:-4,ask:{d:99},show:3}],BE="";BADS.forEach(function(x,i){try{var o=JSON.parse(S1);o.xm=x;o.kit=i%2?x:{ask:[{k:"nope"},3],n:"a"};applySave(JSON.stringify(o));G.month=12;G.dom=10;XD(4);xmOpen(4);xmTodoTest=1;var n=scan(G,"G",0,[]).join();if(n)BE+=i+n+";";}catch(e){BE+=i+":"+e.message+";";}});');t("壞掉的聖誕資料會自動修好",!run("BE"),run("BE"));clean();
    run('var o=JSON.parse(S1);delete o.xm;delete o.kit;o.v=7;applySave(JSON.stringify(o));');t("舊存檔讀進來有聖誕資料",run('!!G.xm&&G.xm.op.length===0&&!!G.kit&&G.v===SAVE_VER'));
  });

  group("xmasjob",function(){
    CO.forEach(function(k){
      // 每件案子走過每一個選項
      run('var RS={n:0,ok:0,seen:{}};for(var i=0;i<18;i++){XN("'+k+'",3,i+1);G.dom=1;var o=own(function(){return xmOffer("'+k+'");});if(!o){XB.push("沒有案子");break;}var e=acceptOffer(o.id);if(e){XB.push("接不了 "+e);break;}var p=G.projects.filter(function(p){return p.xm;})[0];if(!p){XB.push("沒有變成案子");break;}'+
        'G.queue=[];kitPump();var g=0,pk=[i%3,Math.floor(i/3)%3,Math.floor(i/9)%3,i%4];while(g<8){var q=XQ(function(v){return /限定/.test(v.kit.kick)&&v.choices.length>1;})[0];if(!q){if(g>=8||p.xm.s>=2)break;kitAsk("xjob",{p:p.id,s:p.xm.s});G.queue=[];kitPump();q=XQ(function(v){return v.choices.length>1;})[0];if(!q)break;}G.queue=[];var c=q.ev.choices[pk[g%4]%q.ev.choices.length];XTXT(q.ev.title,q.ev.text,q.ev.kit.who,q.ev.kit.role);q.ev.choices.forEach(function(x){XTXT(x.t,x.sub);});RS.seen[q.ev.title+c.t]=1;XTXT(c.fn());G.queue.forEach(function(q){if(q.ev)XTXT(q.ev.text,q.ev.kit&&q.ev.kit.note);});g++;}'+
        'p.qs=900;p.qn=10;p.left=Math.max(1,p.left);finishContract(p);var h=0;while(G.projects.indexOf(p)>=0&&h++<9)finishContract(p);RS.n++;if((G.stats.xjobOk||0)>0)RS.ok++;if(!G.xm.jobs["'+k+'"]&&G.projects.indexOf(p)<0)XB.push("沒有記下來");}');
      var b=clean();t(k+" 限定案子每個選項都走得完",!b&&run("RS.n")===18,b||run("RS.n"));t(k+" 不同的選擇會看到不同的內容",run("Object.keys(RS.seen).length")>=5,run("Object.keys(RS.seen).length"));
    });
    t("平常不會出現限定案子",run('XN("build",5);G.month=6;var z=0;for(i=0;i<300;i++){G.offers=[];addOffer(i%3);if(G.offers.some(function(o){return o.xm||/^xm_/.test(o.tpl||o.id);}))z++;}z')===0);
  });

  group("xmassim",function(){
    CO.forEach(function(k,i){
      run('XB=[];XD.log=[];XN("'+k+'",'+(i%5)+','+(i+9)+');G.month=11;G.dom=27;G.day-=2;G.stats.contracts=9;var m0=0,F0=0;for(var i=0;i<33;i++){XD(1,function(e){return (i+e.title.length)%e.choices.length;});if(G.month===12){for(var d=1;d<=24;d++)if(xmCan(d)&&!xmOpen(d))xmPick(d%2);G.offers.filter(function(o){return o.xm;}).forEach(function(o){acceptOffer(o.id);});if(G.dom===4&&mkOk()&&!G.xm.mk)mkOpen(mkAuto());if(G.dom===21&&snOk()===""){snStart(G.rivals[0].name);snMove("rush");snMove("wall");snMove("back");}}}');
      var b=clean(),n=run('scan(G,"G",0,[]).join()');t(k+" 從 12 月 1 日玩到月底都有內容",!b&&!n&&run("G.xm.y===1&&(G.stats.xop||0)>=23&&XD.log.some(function(x){return /十二月了/.test(x);})&&G.month===1"),b||n||run('G.stats.xop+" "+G.month'));
    });
  });
};
