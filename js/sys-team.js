"use strict";
/* ================= 六個行業補上的玩法：網紅、AI、餐飲、顧問、影視、電競 =================
   網紅線多出來的欄位
   gp 團體 [{id,n 名字,m:[藝人編號],b 感情,w 成立幾週,do 這週做什麼,l 上週的收入}]
   gd 正在賣的周邊 {k 種類,a 藝人編號,q 做了幾件,l 剩幾件,w 賣了幾週,e 預測,t 真正想買的人}、gdh 賣過的紀錄、gdD 每位藝人上次出周邊是哪天
   gl 今年的盛典 {y,s 規模}、glh 以前的得獎名單
   ov 海外出道 [{a,c 國家,w 第幾週,s 累積的好感}]、ovm 每月從海外收到的錢 */

/* ---------- 共用：幫一條線加上新欄位 ---------- */
function lineMore(k,init,fix){var a=BZ[k].init,b=BZ[k].fix;BZ[k].init=function(L,s){a(L,s);init(L);};BZ[k].fix=function(L){if(b)b(L);fix(L);};}
function lineWrap(k,f,fn){var o=BZ[k][f];BZ[k][f]=function(a,b,c,d){var r=o?o(a,b,c,d):undefined,x=fn(a,b,c,d,r);return x===undefined?r:x;};}
function arrOf(x){return Array.isArray(x)?x:[];}

/* ================= 網紅 ================= */
lineMore("talent",function(L){L.gp=[];L.gd=null;L.gdh=[];L.gdD={};L.gl=null;L.glh=[];L.ov=[];L.ovm=0;},function(L){
  var has=function(id){return L.art.some(function(a){return a.id===id;});};
  L.gp=arrOf(L.gp).filter(function(g){return isObj(g)&&typeof g.n==="string"&&Array.isArray(g.m)&&TGDO[g.do]&&isFinite(g.id);});L.gp.forEach(function(g){g.m=g.m.filter(has);g.b=numOr(g.b,50,0,100);g.w=numOr(g.w,0);g.l=numOr(g.l,0);});L.gp=L.gp.filter(function(g){return g.m.length>=3;});
  if(!(isObj(L.gd)&&TGD[L.gd.k]&&["q","l","w","e","t"].every(function(k){return L.gd[k]>=0&&isFinite(L.gd[k]);})&&has(L.gd.a)))L.gd=null;L.gdh=arrOf(L.gdh).filter(function(h){return isObj(h)&&TGD[h.k]&&isFinite(h.v)&&typeof h.n==="string"&&isFinite(h.q)&&isFinite(h.l);}).slice(0,8);
  if(!isObj(L.gdD))L.gdD={};Object.keys(L.gdD).forEach(function(k){if(!isFinite(L.gdD[k])||L.gdD[k]===null||!has(+k))delete L.gdD[k];});if(!(isObj(L.gl)&&L.gl.y>0&&TGALA[L.gl.s]))L.gl=null;L.glh=arrOf(L.glh).filter(function(h){return isObj(h)&&h.y>0&&Array.isArray(h.a)&&h.a.every(function(x){return Array.isArray(x)&&x.length===3;});}).slice(0,6);
  L.ov=arrOf(L.ov).filter(function(o){return isObj(o)&&TOUT[o.c]&&has(o.a)&&o.w>=0&&isFinite(o.s);});L.ovm=numOr(L.ovm,0,0,1e9);
});
/* ---------- 團體 ---------- */
function tgOf(id){var L=bizL("talent");return L&&L.gp.filter(function(g){return g.id===+id;})[0]||null;}
function tgIn(L,id){return L.gp.filter(function(g){return g.m.indexOf(id)>=0;})[0]||null;}
function tgArt(g){return g.m.map(artOf).filter(Boolean);}
function tgVibe(l){var v={};l.forEach(function(a){v[TVIBE[a.g]]=1;});return Object.keys(v).length;}
function tgBlock(L,ids){
  if(L.lv<3)return "事業 3 級才能組團";if(L.gp.length>=TGCAP[L.lv])return "最多 "+TGCAP[L.lv]+" 個團體";if(ids.length<3)return "要選 3 到 5 位";if(ids.length>5)return "最多 5 位";
  return ids.some(function(i){var a=artOf(i);return !a||a.off||tgIn(L,i);})?"有人已經在別的團裡，或是正在休息":"";
}
function tgMake(ids){
  var L=bizL("talent"),e=tgBlock(L,ids),l,n,i=0;if(e)return e;l=ids.map(artOf);do{n=pick(TGN_A)+pick(TGN_B);}while(L.gp.some(function(g){return g.n===n;})&&i++<9);
  L.gp.push({id:G.nextId++,n:n,m:ids.slice(),b:36+tgVibe(l)*9,w:0,do:"prac",l:0});kitStat("groups");HOOK.log("新團體「"+n+"」成立了："+l.map(function(a){return a.name;}).join("、"),"good");chron("新團體「"+n+"」成立","people");return "";
}
function tgSet(id,k){var g=tgOf(id);if(g&&TGDO[k])g.do=k;return "";}
function tgEnd(L,g,why){L.gp=L.gp.filter(function(x){return x!==g;});HOOK.log("團體「"+g.n+"」"+(why||"解散了"),why?"":"bad");}
function tgWeek(L){
  L.gp.slice().forEach(function(g){
    var l=tgArt(g);if(l.length<3){tgEnd(L,g,"的人不夠，先暫停活動了");return;}var tot=sum(l,function(a){return a.fans;}),top=l.slice().sort(function(a,b){return b.fans-a.fans;}),cv=.4+.6*covOf("tal"),auto=leadOf("talent"),d;g.w++;g.l=0;
    if(auto)g.do=g.b<45?"meal":Math.min.apply(null,l.map(function(a){return a.v?100:a.en;}))<35?"prac":g.w%3===0?"show":"film";d=g.do;
    if(d==="prac"){g.b+=3;l.forEach(function(a){if(!a.v)a.en=clamp(a.en-3,0,100);if(chance(.25)&&a.ml<90)a.ml++;});}
    else if(d==="film"){g.b-=1;l.forEach(function(a){a.fans=Math.round(a.fans+Math.min(a.fans*.05+200,(tot-a.fans)*.006*g.b/60)*cv*clamp(1-a.fans/TFAN[L.lv],0,1));});}
    else if(d==="show"){var v=effFans(tot)*.011*(g.b/60)*cv*Math.min(1.4,.7+g.w*.03);g.l=Math.round(v);bizInc("talent",v,false,"團體演出");g.b-=2;l.forEach(function(a){if(!a.v)a.en=clamp(a.en-6,0,100);a.st=clamp(a.st+.6,0,98);});}
    else{bizPay("talent",kitU()*.12*l.length,"團體聚餐");g.b+=7;l.forEach(function(a){a.en=clamp(a.en+2,0,100);});}
    g.b=clamp(g.b+(tgVibe(l)-2)*.5-(top[0].fans>top[1].fans*3?.8:0)-l.length*.12+gauss()*1.5,0,100);
    if(G.biz.todo.some(function(a){return a.kind==="tsolo"||a.kind==="tfight";}))return;
    if(g.b<24)bizAsk("talent","tfight",g.id,4);else if(g.w>16&&g.b<62&&top[0].fans>top[1].fans*2&&chance(.06))bizAsk("talent","tsolo",{g:g.id,a:top[0].id},5);
  });
}
ASK.tfight={safe:0,rush:2,title:function(a){var g=tgOf(a.ref);return g?"「"+g.n+"」吵架了":"團體已經解散了";},text:function(){return "起因是有人把最後一個便當吃掉了。但是大家都知道，不是因為便當。";},ch:function(a){var L=bizL("talent"),g=tgOf(a.ref);if(!g)return [{t:"好",fn:function(){return "";}}];var c=kitU()*1.2;return [{t:"大家一起去旅行兩天",sub:"花 "+fmtMoney(c)+"，感情 +30",fn:function(){bizPay("talent",c,"團體旅行");g.b=clamp(g.b+30,0,100);return "回來的時候，他們在車上睡成一排";}},{t:"讓他們把話說清楚",sub:"一半機率感情 +22，一半機率 −6",fn:function(){var ok=chance(.5);g.b=clamp(g.b+(ok?22:-6),0,100);return ok?"說到最後，大家都哭了，然後一起去買便當":"話是說清楚了，但是更生氣了";}},{t:"解散，各自發展",sub:"每個人粉絲 −4%",fn:function(){tgArt(g).forEach(function(x){x.fans=Math.round(x.fans*.96);});tgEnd(L,g,"辦了最後一場演出，解散了");return "最後一首歌，全場一起唱";}}];}};
ASK.tsolo={safe:1,rush:0,title:function(a){var x=artOf(a.ref.a);return (x?x.name:"他")+" 想單飛";},text:function(a){var g=tgOf(a.ref.g);return "「我很喜歡"+(g?g.n:"大家")+"。可是我也想知道，只有我一個人的時候，是什麼樣子。」";},ch:function(a){var L=bizL("talent"),g=tgOf(a.ref.g),x=artOf(a.ref.a);if(!g||!x)return [{t:"好",fn:function(){return "";}}];
  return [{t:"讓他去試試看",sub:"他的粉絲 +15%、信任 +12，團體會少一個人",fn:function(){x.fans=Math.round(x.fans*1.15);x.tr=clamp(x.tr+12,0,100);g.m=g.m.filter(function(i){return i!==x.id;});g.b=clamp(g.b-6,0,100);if(g.m.length<3)tgEnd(L,g,"辦了告別演出，大家好好說了再見");return "他的第一首歌，寫的是大家";}},{t:"出個人作品，但是留在團裡",sub:"花 "+fmtMoney(kitU()*2)+"，感情 +10",fn:function(){bizPay("talent",kitU()*2,"個人作品");g.b=clamp(g.b+10,0,100);return "團員都跑來幫他拍影片";}},{t:"請他先留下來",sub:"他的信任 −15",fn:function(){x.tr=clamp(x.tr-15,0,100);return "他點點頭，沒有把話說完";}}];}};
/* ---------- 自有周邊 ---------- */
function tgdEst(a,k){var T=TGD[k];return Math.max(20,Math.round(Math.pow(Math.max(a.fans,500),.62)*.9*(.4+a.st/70)*T[3]*(T[4].indexOf(a.g)>=0?1.45:1)/10)*10);}
function tgdBlock(L,a){if(L.lv<3)return "事業 3 級才能做周邊";if(L.gd)return "先賣完手上這一批";if(!a)return "選一位藝人";if(G.day-(L.gdD[a.id]===undefined?-999:L.gdD[a.id])<112)return a.name+" 的周邊剛賣過，隔 4 個月再做";return a.fans<5000?"要有 5,000 位粉絲":"";}
function tgdMake(id,k,q){
  var L=bizL("talent"),a=artOf(id),e=tgdBlock(L,a),T=TGD[k];if(e)return e;if(!T||!TGQ[q])return "";var E=tgdEst(a,k),n=Math.round(E*TGQ[q][1]/10)*10,c=n*T[1];if(G.money<c)return "資金不足";
  bizPay("talent",c,"製作周邊");L.gdD[a.id]=G.day;L.gd={k:k,a:a.id,q:n,l:n,w:0,e:E,t:Math.max(10,Math.round(E*Math.exp(clamp(gauss(),-1.8,1.8)*.27)))};HOOK.log(a.name+" 的"+T[0]+"做好了，一共 "+n+" 件","good");return "";
}
function tgdWeek(L){
  var D=L.gd,a,T,s,v;if(!D)return;a=artOf(D.a);T=TGD[D.k];s=Math.min(D.l,Math.round(D.t*[.34,.22,.16,.12,.09,.07][Math.min(5,D.w)]*rand(.92,1.08)));D.l-=s;D.w++;v=s*T[2]*(a&&a.cut<.35?.72:.78);bizInc("talent",v,false,"周邊商品");
  if(D.w<TGWK&&D.l>0)return;var out=D.l<=0&&D.w<4;if(D.l>0)bizInc("talent",D.l*T[1]*.35,true,"周邊出清");L.gd=null;if(a){a.st=clamp(a.st+(out?1:D.l>D.q*.4?-2:3),0,98);a.tr=clamp(a.tr+3,0,100);}
  L.gdh.unshift({k:D.k,n:a?a.name:"",q:D.q,l:D.l,v:Math.round((D.q-D.l)*T[2]*.76-D.q*T[1]+D.l*T[1]*.35)});if(L.gdh.length>8)L.gdh.length=8;kitStat("merch");if(D.l<=0)kitStat("merchOut");
  HOOK.log((a?a.name+" 的":"")+T[0]+(out?"第 "+D.w+" 週就賣光了，很多人沒買到":D.l>0?"賣完一輪，還剩 "+D.l+" 件，便宜賣掉了":"剛好賣完"),D.l>D.q*.4?"bad":"good");
}
/* ---------- 年度盛典：11 月決定，12 月 20 日舉行 ---------- */
function tglCost(i){return Math.round(TGALA[i][2]*kitU()/100)*100;}
ASK.tgala={safe:1,rush:2,title:"要不要辦今年的盛典？",text:function(){return "12 月 20 日，把這一年帶過的藝人都找來，也請別家公司的人來。頒獎給最努力的那幾位。";},ch:function(){var L=bizL("talent");return TGALA.map(function(g,i){return {t:g[0],sub:g[1]+"・花 "+fmtMoney(tglCost(i))+"・知名度 +"+g[4],fn:function(){if(G.money<tglCost(i))return "資金不足，今年先不辦";bizPay("talent",tglCost(i),"年度盛典");L.gl={y:G.year,s:i};return "邀請函寄出去了";}};}).concat([{t:"今年先不辦",sub:"",fn:function(){return "大家約好明年再說";}}]);}};
function tglShow(L){
  var g=L.gl,S=TGALA[g.s],l=L.art.slice(),host=l.slice().sort(function(a,b){return b.ml-a.ml;})[0],gp=L.gp.slice().sort(function(a,b){return b.b-a.b;})[0],aw=[],mine=0;L.gl=null;if(!l.length)return;
  var rv=shuffle(TGRIV.slice()).slice(0,3).map(function(n,i){return {n:n,f:TFAN[L.lv]*rand(.02,.35)*(i?.6:1),st:rand(35,70),nw:rand(.1,.9)};});
  function win(t,list,f){var b=list.slice().sort(function(x,y){return f(y)-f(x);})[0];if(!b)return;var me=!!b.slots;aw.push([t,me?b.name:b.n,me?1:0]);if(me){mine++;b.fans=Math.round(b.fans*1.06);b.tr=clamp(b.tr+6,0,100);b.st=clamp(b.st+2,0,98);}}
  win("年度創作者",l.concat(rv),function(x){return x.slots?x.fans:x.f;});win("最有人緣",l.concat(rv),function(x){return x.st;});
  win("最佳新人",l.filter(function(a){return G.day-a.since<=360;}).concat(rv.slice(1)),function(x){return x.slots?x.lf/Math.max(1000,x.fans)*8+.2:x.nw;});
  var q=clamp((host.ml-40)/60+(gp?.2+gp.b/300:0)+rand(-.1,.15),0,1),v=effFans(sum(l,function(a){return a.fans;}))*.03*S[3]+tglCost(g.s)*(.35+q*.75);bizInc("talent",v,true,"年度盛典");G.brand=clamp(G.brand+S[4]*(.5+q*.7),0,100);G.rep=clamp(G.rep+(q>.6?2:.5),0,100);L.art.forEach(function(a){a.tr=clamp(a.tr+3,0,100);});
  L.glh.unshift({y:G.year,a:aw});if(L.glh.length>6)L.glh.length=6;kitStat("gala");if(aw[0]&&aw[0][2])kitStat("galaTop");
  kitTell({kick:"年度盛典",title:mine?"我們拿到 "+mine+" 個獎":"今年的獎，都被別人拿走了",text:host.name+" 當主持人，"+(q>.6?"每一句話都有人笑。":q>.3?"有一點緊張，但是大家很捧場。":"把得獎人的名字念錯了兩次。")+(gp?"「"+gp.n+"」負責壓軸。":"最後請大家一起唱了一首歌。")+"\n"+aw.map(function(x){return x[0]+"："+x[1]+(x[2]?"（我們的！）":"");}).join("\n"),note:"收入 "+fmtMoney(v)+"、知名度上升",ic:"star",tone:"#f6cfd8",good:mine>0});chron("舉辦第 "+(G.stats.gala||1)+" 屆年度盛典","stage");
}
/* ---------- 海外出道 ---------- */
function tovCost(){return Math.round(kitU()*9/100)*100;}
function tovFit(a,c){var T=TOUT[c];return T[1].indexOf(a.g)>=0?1.4:T[2].indexOf(a.g)>=0?1:.6;}
function tovBlock(L,a){if(L.lv<5)return "事業 5 級才能送藝人出國";if(!a)return "選一位藝人";if(L.ov.length>=2)return "一次最多送 2 位";if(L.ov.some(function(o){return o.a===a.id;}))return "他已經在國外了";if(a.off)return "他正在休息";if(a.fans<2e5)return "要有 20 萬粉絲";return G.money<tovCost()?"資金不足":"";}
function tovGo(id,c){var L=bizL("talent"),a=artOf(id),e=TOUT[c]?tovBlock(L,a):"";if(e)return e;if(!TOUT[c]||!a)return "";bizPay("talent",tovCost(),"海外出道");L.ov.push({a:a.id,c:c,w:0,s:0});HOOK.log(a.name+" 出發去"+TOUT[c][0]+"了，要待 "+TOWK+" 週","good");return "";}
function tovWeek(L){
  L.ov.slice().forEach(function(o){
    var a=artOf(o.a),T=TOUT[o.c],f;if(!a){L.ov.splice(L.ov.indexOf(o),1);return;}o.w++;if(!a.v)a.en=clamp(a.en-5,0,100);o.s+=tovFit(a,o.c)*(a.ta*.6+a.ml*.4)/50*(a.en<25?.5:1)*(.5+.5*covOf("tal"))*rand(.7,1.3);
    if(o.w<TOWK)return;L.ov.splice(L.ov.indexOf(o),1);f=o.s/TOWK;var ok=f>=1.15,add=Math.round(Math.min(a.fans*clamp(f*.28,.04,.6),TFAN[L.lv]*.12));a.fans+=add;a.tr=clamp(a.tr+(ok?8:3),0,100);if(ok){L.ovm=Math.min(L.ovm+effFans(add)*.12,kitU()*20);G.brand=clamp(G.brand+4,0,100);G.rep=clamp(G.rep+2,0,100);kitStat("abroadArt");chron(a.name+"在"+T[0]+"出道，大受歡迎","people");}
    kitTell({kick:"海外出道",title:a.name+(ok?"在"+T[0]+"紅了":"從"+T[0]+"回來了"),text:ok?"機場有很多人舉著他的名字，有一半寫錯字，但是都很大聲。":"沒有像想的那麼順利。他說，他學會了用"+T[0]+"話點餐，還有說謝謝。",note:"多了 "+fmtNum(add)+" 位粉絲"+(ok?"，之後每月都有海外的收入":""),ic:"globe",tone:"#cfe3f6",good:ok});
  });
}
/* ---------- 從員工裡發掘 ---------- */
function tstfList(L){return G.staff.filter(function(s){return !s.art&&!s.lead&&s.role!=="agt"&&s.id!==(L.lead||0);}).map(function(s){return {s:s,v:clamp(Math.round(s.skill*.35+(s.pot||60)*.2+((s.id*37+11)%31)),20,80)};}).sort(function(a,b){return b.v-a.v;}).slice(0,3);}
function tstfBlock(L){return L.art.some(function(a){return a.sid;})?"一次只發掘一位同事":L.art.length>=artCap(L)?"最多帶 "+artCap(L)+" 位":G.staff.length<6?"公司要有 6 位以上的員工":"";}
function tstfGo(id){
  var L=bizL("talent"),e=tstfBlock(L),s=findStaff(+id),x;if(e)return e;x=tstfList(L).filter(function(q){return q.s===s;})[0];if(!x)return "";var R={eng:"game",mle:"know",des:"hand",mkt:"fun",crew:"food",wrk:"hand",sup:"pet"},a=newArtist(400,{ta:x.v,tr:72});a.name=s.name;a.g=R[s.role]||"know";a.rk=TPER[a.g].r;a.sid=s.id;a.cut=.4;a.until=G.day+672;s.art=1;L.art.push(a);memoClear();kitStat("artStaff");HOOK.log(s.name+" 開始拍影片了，題材是"+TPER[a.g].name,"good");return "";
}
var _tmRate=staffRate;staffRate=function(s){return s.art?_tmRate(s)*.5:_tmRate(s);};
KDAY.push(function(){
  var L=bizL("talent");if(!L)return;L.art.slice().forEach(function(a){if(a.sid&&!findStaff(a.sid)){HOOK.log(a.name+" 離職了，頻道也跟著搬走","bad");artLeave(a,true);}});
  G.staff.forEach(function(s){if(s.art&&!L.art.some(function(a){return a.sid===s.id;})){delete s.art;memoClear();}});
  if(L.lv>=4&&G.month===11&&G.dom===8&&!L.gl&&L.art.length>=3)bizAsk("talent","tgala",null,14);if(L.gl&&(G.month===12&&G.dom>=20||G.year>L.gl.y))own(function(){tglShow(L);});
});
var _tmLeave=artLeave;artLeave=function(a,n){_tmLeave(a,n);var L=bizL("talent");L.gp.slice().forEach(function(g){if(g.m.indexOf(a.id)>=0){g.m=g.m.filter(function(i){return i!==a.id;});g.b=clamp(g.b-8,0,100);if(g.m.length<3)tgEnd(L,g,"的人不夠，辦了告別演出");}});if(L.gd&&L.gd.a===a.id){bizInc("talent",L.gd.l*TGD[L.gd.k][1]*.5,true,"周邊出清");L.gd=null;}L.ov=L.ov.filter(function(o){return o.a!==a.id;});delete L.gdD[a.id];};
lineWrap("talent","week",function(L){if(L.gp.length||L.gd||L.ov.length)own(function(){tgWeek(L);tgdWeek(L);tovWeek(L);});});
lineWrap("talent","month",function(L){if(L.ovm>1){bizInc("talent",L.ovm,false,"海外收入");L.ovm*=.94;}});
lineWrap("talent","duty",function(L,b,c,d,r){if(!L.gp.length&&!L.ov.length&&!L.gd)return r;r=r||{};r.tal=(r.tal||0)+L.gp.length*4+L.ov.length*5+(L.gd?3:0);return r;});

/* ================= AI：檢查點可以停下來，退回一半的算力 ================= */
lineMore("aico",function(L){L.bk=0;},function(L){L.bk=numOr(L.bk,0,0,1e7);});
var _tmChk=ASK.achk.ch;ASK.achk.ch=function(a){var l=_tmChk(a),L=bizL("aico");l[2]={t:"停下來，換個方向",sub:"用掉的算力可以退回一半，下一次訓練直接用",fn:function(){if(L.train){L.bk+=L.train.d*.5;L.train=null;}return "工程師把那張圖表印出來，貼在牆上提醒自己";}};return l;};
var _tmTrain=trainStart;trainStart=function(k,sp,d,o){var e=_tmTrain(k,sp,d,o),L=bizL("aico"),v;if(!e&&L.train&&L.bk>0){v=Math.min(L.bk,L.train.n*.45);L.train.d+=v;L.bk=Math.round((L.bk-v)*100)/100;}return e;};

/* ================= 餐飲：流行的菜變多、菜單的種類、聯名商品 ================= */
lineMore("food",function(L){L.cl=null;L.clo=[];L.clh=[];},function(L){L.hot=arrOf(L.hot).filter(function(k){return DISH[k];});if(!(isObj(L.cl)&&FCOL[L.cl.i]&&L.cl.w>=0&&L.cl.v>=0&&isFinite(L.cl.v)&&isFinite(L.cl.g)&&isFinite(L.cl.c)))L.cl=null;L.clo=arrOf(L.clo).filter(function(i){return !!FCOL[i];});L.clh=arrOf(L.clh).filter(function(h){return isObj(h)&&FCOL[h.i]&&isFinite(h.v);}).slice(0,6);});
function dishCats(l){var c={};l.forEach(function(k){if(DCAT_OF[k])c[DCAT_OF[k]]=1;});return Object.keys(c).length;}
var _tmMenu=menuMul;menuMul=function(L){var v=_tmMenu(L),h=L.menu.filter(function(k){return L.hot.indexOf(k)>=0;}).length;return v-Math.max(0,h-3)*.05+(dishCats(L.menu)>=3?.02:0);};
lineWrap("food","quarter",function(L){own(function(){var k=shuffle(Object.keys(DISH).filter(function(x){return L.hot.indexOf(x)<0;}));L.hot=L.hot.concat(k.slice(0,3));L.clo=shuffle(FCOL.map(function(x,i){return i;})).slice(0,3);});});
/* 聯名：看菜單上有幾道適合的菜，賣 12 週 */
function fcoFit(L,i){var n=L.menu.filter(function(k){return DCAT_OF[k]===FCOL[i][1];}).length;return [.45,1,1.3,1.4][Math.min(3,n)];}
function fcoRev(L){return sum(L.shops,function(s){return shopCalc(L,shopFill(L,s),.25,1).rev;});}
function fcoCost(L){return Math.max(1500,Math.round(fcoRev(L)*.66/100)*100);}
function fcoBlock(L){return L.lv<2?"事業 2 級才有人找你聯名":L.cl?"正在賣一個聯名商品":!L.shops.length?"先開一家店":G.money<fcoCost(L)?"資金不足":"";}
function fcoGo(i){var L=bizL("food"),e=fcoBlock(L);if(e)return e;if(L.clo.indexOf(+i)<0)return "這一季他們沒有空";var c=fcoCost(L);bizPay("food",c,"聯名商品");L.clo=L.clo.filter(function(x){return x!==+i;});L.cl={i:+i,w:0,v:0,c:c,g:own(function(){return rand(.75,1.25);})};HOOK.log("跟"+FCOL[i][0]+"一起推出聯名商品","good");return "";}
lineWrap("food","week",function(L){
  if(!L.clo.length&&!L.cl&&L.lv>=2&&!L.clh.length)own(function(){L.clo=shuffle(FCOL.map(function(x,i){return i;})).slice(0,3);});var C=L.cl;if(!C)return;
  var v=fcoRev(L)*.075*fcoFit(L,C.i)*C.g*(C.w<3?1.4:C.w<8?1:.7);C.w++;C.v+=v;if(v>0)bizInc("food",v,true,"聯名商品");if(C.w<12)return;L.cl=null;L.clh.unshift({i:C.i,v:Math.round(C.v-C.c)});if(L.clh.length>6)L.clh.length=6;var ok=C.v>C.c*1.3;if(ok){kitStat("collab");G.brand=clamp(G.brand+1.5,0,100);}HOOK.log("跟"+FCOL[C.i][0]+"的聯名結束，"+(C.v>C.c?"賺了 ":"賠了 ")+fmtMoney(Math.abs(C.v-C.c)),C.v>C.c?"good":"bad");
});

/* ================= 影視：紀錄片的題目、海報 ================= */
lineMore("film",function(L){L.dt=[];},function(L){L.dt=arrOf(L.dt).filter(function(t){return typeof t==="string";}).slice(-40);L.done=arrOf(L.done).filter(function(d){return isObj(d)&&FGEN[d.g]&&typeof d.n==="string"&&isFinite(d.v)&&isFinite(d.c);});L.done.forEach(function(d){if(!(d.r>=0&&d.r<=4))d.r=2;});if(!FGEN[L.hot])L.hot="love";if(!FGEN[L.cold])L.cold="scare";});
var DOCK={people:["人的故事",6],stage:["公司的大日子",4],product:["一個產品的誕生",3],deal:["一筆生意",2],tech:["一次發明",3],build:["一棟房子",3]};
/* 公司歷史裡可以拍的事：沒拍過的，一種最多兩件 */
function docList(L){var n={},o=[];for(var i=G.chron.length-1;i>=0&&o.length<6;i--){var c=G.chron[i],k=DOCK[c.k]?c.k:"deal";if(L.dt.indexOf(c.t)>=0||(n[k]||0)>=2)continue;n[k]=(n[k]||0)+1;o.push({t:c.t,y:c.y,k:k});}return o;}
var _tmFilm=filmStart;filmStart=function(g,s,f,cast,topic){
  var e=_tmFilm(g,s,f,cast),L=bizL("film"),C=L.cur,d;if(e||g!=="docu"||!topic)return e;d=docList(L).filter(function(x){return x.t===topic;})[0];if(!d)return e;C.qx+=DOCK[d.k][1];C.name="那一年："+d.t.replace(/[「」《》]/g,"").slice(0,12);L.dt.push(d.t);kitStat("docu");return e;
};
memFurn("p_poster","電影海報",1,1,{pt:1.5});
function posterGet(L){if((G.stats.poster||0)<12){memGive("p_poster");kitStat("poster");}}
var _tmOut=filmOut,_tmSell=filmSell;filmOut=function(L,w){var r=_tmOut(L,w);posterGet(L);return r;};filmSell=function(L){var r=_tmSell(L);posterGet(L);return r;};

/* ================= 電競：把上一場比賽演給你看 =================
   L.rp {o 對手, w 贏了沒, t 我們的戰術, u 對手的戰術, s 亂數, p 賽前勝率, c 哪一個聯賽} */
lineMore("esport",function(L){L.rp=null;},function(L){var r=L.rp;if(r&&!(isObj(r)&&typeof r.o==="string"&&ESTAC[r.t]&&ESTAC[r.u]&&isFinite(r.s)&&r.p>=0&&r.p<=1&&ESCUP[r.c]))L.rp=null;if(!L.rp)L.rp=null;});
var _tmMatch=esMatch;esMatch=function(L,o,tac,add){var p=esP(L,o,tac,add),u=o.tac,c=L.tier,w=_tmMatch(L,o,tac,add);L.rp={o:o.n,w:w?1:0,t:tac||L.tac,u:u,s:(G.day*7919+o.n.length*131+(w?17:0))%99991,p:Math.round(p*1000)/1000,c:c};return w;};
/* 一場比賽的劇本：40 格，每格戰線在哪（−1 是我們的主堡、1 是對手的）、這時候發生什麼 */
function esScript(r){
  var s=r.s+1,F=[],x=0,i;function rn(){s=(s*48271)%2147483647;return s/2147483647;}var end=r.w?1:-1,up=r.p>.6&&r.w||r.p<.4&&!r.w?0:1,E=[],bias={rush:.5,hold:.12,late:-.45};
  for(i=0;i<=40;i++){var t=i/40,open=(bias[r.t]-bias[r.u])*Math.sin(Math.min(1,t*2)*Math.PI)*.8,turn=up?-end*.35*Math.sin(clamp((t-.25)/.45,0,1)*Math.PI):0,fin=t>.62?end*Math.pow((t-.62)/.38,1.5):0;x=clamp(open+turn+fin+(rn()-.5)*.16*(1-t),-.92,.92);if(i===40)x=end;F.push(Math.round(x*1000)/1000);}
  E.push([1,0,ESCAST[r.t][Math.floor(rn()*2)]]);E.push([6,1,ESCAST[r.u][Math.floor(rn()*2)]]);var m=ESCAST_M.slice();[12,17,22,27,31].forEach(function(k){E.push([k,2,m.splice(Math.floor(rn()*m.length),1)[0]]);});E.push([35,2,r.w?"打進對手的主堡了！":"我們的主堡快要守不住了！"]);E.push([39,r.w?0:1,r.w?"贏了！全隊抱在一起！":"輸了。他們站起來，跟對手握手。"]);
  var K=[];for(i=8;i<38;i+=3){var a=F[i+1]>F[i-1]?1:0;K.push([i,rn()<.25?1-a:a,Math.floor(rn()*5)]);}return {f:F,e:E,k:K};
}

/* ================= 開局專屬擺設 ================= */
memFurn("s_wood","一疊木料",1,1);memFurn("s_light","補光燈",1,1);memFurn("s_pot","小鍋子",1,1);
var STARTF={build:"s_wood",talent:"s_light",food:"s_pot"};
KNEW.push(function(){var k=G.co&&STARTF[G.co];if(k)memGive(k);});

kitAch([["tg_first","三個人的合照","組成第一個團體",function(){return kitS("groups")>=1;}],["tg_long","一起走很久","有一個團體超過 2 年，感情還在 70 以上",function(){var L=bizL("talent");return !!L&&L.gp.some(function(g){return g.w>=96&&g.b>=70;});}],["tg_out","剛剛好賣完","周邊商品賣光 3 次",function(){return kitS("merchOut")>=3;}],["tg_gala","最亮的那一晚","自己的藝人拿到年度創作者",function(){return kitS("galaTop")>=1;}],["tg_abr","在很遠的地方","藝人在海外出道成功",function(){return kitS("abroadArt")>=1;}],["tg_staff","原來是你","同事變成藝人",function(){return kitS("artStaff")>=1;}],
  ["fo_col","兩個牌子","聯名商品大賣 3 次",function(){return kitS("collab")>=3;}],["fm_docu","我們自己的故事","把公司發生過的事拍成紀錄片",function(){return kitS("docu")>=1;}]]);
