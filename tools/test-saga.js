/* 行業故事的測試，由 test.js 載入。組別：saga 內容和規則、sagasave 存檔、sagasim 13 種公司各跑兩年（被刪的 8 種故事保留給舊存檔） */
module.exports=function(group,t,run){
  var CO=run("CO_KEYS");
  run('function SN(co,seed){newGame({name:"a",color:"sun",style:"tech",diff:"normal",seed:seed||77,co:co||"soft"});G.money=1e7;G.queue=[];G.offers=[];G.day=30;G.saga={l:{},day:-99};memoClear();}'+
    'function SQ(k){return G.queue.filter(function(q){return q.ev&&q.ev.saga&&(!k||q.ev.saga.k===k);});}'+
    // 走一條故事：picks 是五個原本的選項編號，task 有沒有把案子做完
    'function SR(k,picks,task){SN(k==="soft"?"soft":k);sagaDay();var L=sagaOf(k),seen=[];for(var i=0;i<6;i++){if(i&&i<5&&task){if(k==="soft")G.stats.contracts+=9;else bizL(k).n+=9;}G.day+=i&&!task?130:45;G.queue=[];sagaDay();var q=SQ(k)[0];if(!q)return "no "+i;var e=q.ev;seen.push(e);'+
    'if(i<5){var A=SAGA[k].acts[i],c=e.choices.filter(function(c){return c.t===A.c[picks[i]][0];})[0];c.fn();var r=G.queue[0].ev;seen.push(r);r.choices[0].fn();}else e.choices[0].fn();}SR.seen=seen;return L.end;}');

  group("saga",function(){
    t("13 種公司都有故事，被刪職業的故事留給舊存檔",run('CO_KEYS.length===13&&CO_KEYS.every(function(k){return !!SAGA[k];})&&Object.keys(SAGA).length>=CO_KEYS.length&&Object.keys(CO_CUT).every(function(k){return !!SAGA[k];})'));
    t("主角和故事的名字都不重複",run('(function(){var s={};return Object.keys(SAGA).every(function(k){return [SAGA[k].name,SAGA[k].who].every(function(n){if(!n||s[n])return false;s[n]=1;return true;});});})()'));
    t("每條五幕三個結局，每一句都寫好了",run('Object.keys(SAGA).every(function(k){var S=SAGA[k];return S.acts.length===5&&["a","b","c"].every(function(e){var E=S.ends[e];return E.t&&E.x.length>20&&Object.keys(E.pk).length&&Object.keys(E.pk).every(function(p){return SAGA_PK[p]&&E.pk[p]>0;})&&(!E.join||ROLES[E.join.r]);})&&S.acts.every(function(A,i){return A.t&&A.x.length>20&&A.c.length===(i<4?3:2)&&A.c.every(function(c){return c.length===4&&c[0]&&c[1]>=0&&c[1]<=2&&c[3];});});})'));
    t("前四幕的三個選項，信任剛好是 2、1、0",run('Object.keys(SAGA).every(function(k){return SAGA[k].acts.slice(0,4).every(function(A){return A.c.map(function(c){return c[1];}).join()==="2,1,0";});})'));
    t("「看前面的選擇」都指到真的選項",run('Object.keys(SAGA).every(function(k){return SAGA[k].acts.every(function(A,i){return !A.by||Object.keys(A.by).every(function(q){var a=q.split(":");return +a[0]<i&&!!SAGA[k].acts[+a[0]].c[+a[1]];});});})'));
    t("選項的位置會變，不會永遠是第一個最好",run('(function(){var n=[0,0,0];Object.keys(SAGA).forEach(function(k){for(var i=0;i<4;i++)n[sagaOrder(k,i).indexOf(0)]++;});return n.every(function(x){return x>=8;});})()'),run('(function(){var n=[0,0,0];Object.keys(SAGA).forEach(function(k){for(var i=0;i<4;i++)n[sagaOrder(k,i).indexOf(0)]++;});return n.join();})()'));
    // 每一種公司、每一個選項、三種結局都真的走一遍
    CO.forEach(function(k){
      var a=run('SR("'+k+'",[0,0,0,0,0],true)'),bad=run('SR.seen.map(function(e){return [e.title,e.text,e.saga.note].concat(e.choices.map(function(c){return c.t+(c.sub||"");})).join("|");}).filter(function(s){return /undefined|NaN|null|\\[object/.test(s);}).join("／")');
      var b=run('SR("'+k+'",[1,1,1,1,1],true)'),bb=run('SR("'+k+'",[0,1,0,1,1],false)'),c=run('SR("'+k+'",[2,2,2,2,0],false)'),c2=run('SR("'+k+'",[2,2,2,2,1],false)');
      t(k+" 三種結局都走得到",a==="a"&&b==="b"&&bb==="b"&&c==="c"&&c2==="c"&&!bad,[a,b,bb,c,c2,bad].join());
    });
    // 節奏
    run('SN("build");sagaDay();var d0=G.day,L=sagaOf("build");for(var i=0;i<11;i++){G.day++;sagaDay();}');t("開張大約兩週後才有第一幕",run('SQ().length')===0&&run('G.day++;sagaDay();SQ().length')===1);
    run('SQ()[0].ev.choices[0].fn();G.queue=[];G.day+=SAGA_GAP[1];sagaDay();');t("案子沒做完，時間到了也先不往下走",run('SQ().length')===0);
    run('bizL("build").n+=SAGA_NEED[1];var v0=L.v;sagaDay();');t("做完案子就往下走，信任 +1",run('SQ().length===1&&L.v===v0+1&&SQ()[0].ev.saga.note.length>5'));
    run('SQ()[0].ev.choices[0].fn();G.queue=[];v0=L.v;G.day+=SAGA_MAX[2]-1;sagaDay();var n1=SQ().length;G.day++;sagaDay();');t("一直沒做案子，等久一點也會繼續，信任不加",run('n1===0&&SQ().length===1&&L.v===v0'));
    t("同一幕不能回答兩次",run('var c=SQ()[0].ev.choices[0],m=G.money;c.fn();var p1=L.p.length;c.fn();L.p.length===p1&&p1===3'));
    run('SN("build");G.stage=6;["food","shop","inn"].forEach(function(k){openLine(k);});sagaDay();');t("同時最多走兩條，主業先走",run('Object.keys(G.saga.l).length===2&&!!G.saga.l.build'),run('Object.keys(G.saga.l).join()'));
    run('G.day+=60;Object.keys(G.saga.l).forEach(function(k){G.saga.l[k].st=0;});sagaDay();');t("兩條故事不會在同一天跳出來",run('SQ().length')===1);
    run('SN("soft");openLine("build");sagaDay();');t("軟體公司加開事業，兩邊的故事都有",run('!!sagaOf("soft")&&!!sagaOf("build")'));
    // 收線、重開
    run('SN("build");G.stage=6;openLine("food");sagaDay();G.day+=20;sagaDay();G.queue=[];G.day+=SAGA_REST;sagaDay();var F=sagaOf("food"),q=SQ("food")[0];if(q)q.ev.choices[0].fn();G.queue=[];var st=F.st;closeLine("food");G.day+=200;sagaDay();');
    t("收掉事業線，故事停在原地",run('st===1&&SQ("food").length===0&&F.st===1'),run("st"));t("重新開就接下去",run('openLine("food")===""&&(sagaDay(),SQ("food").length===1||(G.queue=[],G.day+=7,sagaDay(),SQ("food").length===1))'));
    // 好處
    run('SR("film",[1,1,1,1,0],true);var m1=bizMul("film"),L=sagaOf("film");L.end="";memoClear();var m0=bizMul("film");L.end="a";');t("結局的收入加成有效",Math.abs(run("m1/m0")-1.06)<1e-9,run("m1/m0"));
    run('SR("build",[0,0,0,0,0],true);var p={kind:"contract",biz:"build",qn:10,qs:500},p2={kind:"contract",qn:10,qs:500};');t("結局的品質加成只給那一行",run('projQuality(p)===54&&projQuality(p2)===50'));
    t("故事裡的人來應徵，而且不會被每週換掉",run('var c=G.cands.filter(function(c){return c.saga;})[0];refreshCands();refreshCands();!!c&&c.role==="wrk"&&G.cands.filter(function(x){return x.id===c.id;}).length===1'));
    t("可以錄取他",run('var n=G.staff.length;hire(c.id)===""&&G.staff.length===n+1&&!G.staff[n].saga'));
    run('SR("build",[0,0,0,0,0],true);G.day+=20;refreshCands();');t("兩週後就不等了",run('G.cands.filter(function(c){return c.saga;}).length')===0);
    run('SR("soft",[0,0,0,0,1],true);var a=[G.rep=50,G.staff.map(function(s){return s.mor=60;})[0]];');t("每個月的好處",run('sagaSum("mor")===1&&Math.abs(sagaSum("rep")-.4)<1e-9'));
    t("走完會記進公司史和成就",run('G.chron.some(function(x){return x.t.indexOf(SAGA.soft.name)>=0;})&&!!G.ach.sg_one&&!!G.ach.sg_close'));
    // 選項的說明和真的效果一致
    run('var wrong=[];CO_KEYS.forEach(function(k){SAGA[k].acts.forEach(function(A,i){A.c.forEach(function(c,j){SN(k);G.rep=50;G.brand=50;G.bdim.soc=50;G.staff.forEach(function(s){s.mor=50;});var f=c[2],m=G.money,s0=[G.rep,G.brand,G.bdim.soc,G.staff[0].mor];sagaFx(k,f);if(Math.abs(G.money-m-(f.m||0)*bizUnit())>1||Math.abs(G.rep-s0[0]-(f.rep||0))>1e-9||Math.abs(G.brand-s0[1]-(f.bra||0))>1e-9||Math.abs(G.bdim.soc-s0[2]-(f.soc||0))>1e-9||Math.abs(G.staff[0].mor-s0[3]-(f.mor||0))>1e-9||!sagaHint(f,k)||/undefined|NaN/.test(sagaHint(f,k)))wrong.push(k+i+j+":"+sagaHint(f));});});});');
    t("每個選項寫的效果，和真的發生的一樣",run("wrong.length")===0,run("wrong.slice(0,5).join()"));
    run('newGame({name:"a",color:"sun",style:"tech",diff:"normal",seed:3});G.demo=true;for(i=0;i<40;i++){G.day++;sagaDay();}');t("主選單後面的示範公司不會有故事",run('Object.keys(G.saga.l).length')===0);
  });

  group("sagasave",function(){
    run('SN("inn");sagaDay();G.day+=20;sagaDay();SQ()[0].ev.choices[1].fn();G.day+=100;G.queue=[];sagaDay();var L0=JSON.stringify(G.saga),s=serialize();applySave(s);');
    t("故事存得起來、讀得回來",run('JSON.stringify(G.saga)')===run("L0"),run("JSON.stringify(G.saga)"));
    t("讀檔後，還沒回答的那一幕會再出現",run('G.queue=[];sagaDay();SQ("inn").length')===1);t("不會重複跳出來",run('sagaDay();sagaDay();SQ("inn").length')===1);
    run('var o=JSON.parse(s),d=o.d||o.g||o;function OLD(f){var x=JSON.parse(s),g=x.G||x.g||x.d||x;f(g);return x;}');
    [["沒有故事的舊存檔","delete g.saga;g.v=6;",'Object.keys(G.saga.l).length===0'],["故事整包壞掉",'g.saga="x";','Object.keys(G.saga.l).length===0'],["清單壞掉",'g.saga.l=[1];','Object.keys(G.saga.l).length===0'],["不認識的行業",'g.saga.l.zzz={p:[]};','!G.saga.l.zzz&&!!G.saga.l.inn'],["選了不存在的選項",'g.saga.l.inn.p=[7];','!G.saga.l.inn'],["數字壞掉",'g.saga.l.inn.v="a";g.saga.l.inn.due=null;g.saga.day=null;','G.saga.l.inn.v===0&&isFinite(G.saga.l.inn.due)&&G.saga.day===-99'],["結局對不起來",'g.saga.l.inn.end="q";','G.saga.l.inn.end===""']].forEach(function(x){
      run('var g=migrate((function(){newGame({name:"a",color:"sun",style:"tech",diff:"normal",seed:77,co:"inn",bare:true});G.day=60;G.saga={l:{inn:{st:1,p:[1],v:1,ask:0,day:50,due:78,n:0,did:[],end:"",y:0}},day:50};var g=JSON.parse(JSON.stringify(G));'+x[1]+'return g;})());G=g;memoClear();');
      t("讀得回來："+x[0],run(x[2]),run("JSON.stringify(G.saga)"));t("之後還能繼續玩："+x[0],run('(function(){for(var i=0;i<200;i++){G.day++;sagaDay();SQ().forEach(function(q){q.ev.choices[0].fn();});G.queue=[];}return sagaOf("inn").p.length>=1;})()'));
    });
  });

  group("sagasim",function(){                 // SHARD=0/3 只跑其中三分之一
    var SH=(process.env.SHARD||"0/1").split("/");
    run('var LOG={};var _tr=sagaRaise,_td=sagaDone;sagaRaise=function(k){var L=sagaOf(k);if(L.st===0)LOG[k]={a:G.day,m:0,b:0};_tr(k);if(L.did.length>LOG[k].b)LOG[k].b=L.did.length;};sagaDone=function(k){var r=_td(k);LOG[k].e=G.day;LOG[k].end=sagaOf(k).end;return r;};');
    CO.filter(function(k,i){return i%SH[1]===+SH[0];}).forEach(function(k){
      run('LOG={};');var bad="";try{run('runBot({strat:"'+(k==="soft"?"contract":"build")+'",style:"tech",diff:"normal",seed:'+(500+CO.indexOf(k))+',years:1.6,co:"'+k+'"});');}catch(e){bad=e.message;}
      var x=run('JSON.stringify(LOG["'+k+'"]||{})+(G.over?"／"+G.over:"")');t(k+" 兩年內走得完故事",!bad&&run('!!LOG["'+k+'"]&&(!!LOG["'+k+'"].end||!!G.over)'),bad||x);console.log("    "+k+" "+x);
    });
    run("sagaRaise=_tr;sagaDone=_td;");
  });
};
