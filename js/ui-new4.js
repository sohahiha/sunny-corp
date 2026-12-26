"use strict";
/* ================= 四種新公司的操作畫面：農場、物流、寵物醫院、太空 =================
   規則在 sys-farm.js、sys-ship.js、sys-vet.js、sys-orbit.js，這裡只畫畫面、接按鈕。 */
Object.assign(OUT_NAME,{gro:"農務",dlv:"配送",med:"醫療",aer:"航太"});
Object.assign(OUT_COLOR,{gro:"#9cc26a",dlv:"#e8a868",med:"#7cc6be",aer:"#969fdb"});
Object.assign(PX.ROLE_HUE,{farmer:"leaf",drv:"orange",vetd:"green",rkt:"purple"});
Object.assign(PX.ALIAS,{gro:"sprout",dlv:"truck",med:"paw",aer:"rocket"});
Object.assign(PX.ART,{
  sprout:"G 7 6 2 6,g 2 3 5 3,g 3 2 3 1,G 4 5 4 2,g 9 1 5 3,g 10 4 3 1,G 8 4 3 2,N 2 12 12 2,n 3 11 10 1,N 4 14 8 1",
  truck:"o 1 4 9 7,y 1 4 9 1,w 3 6 5 3,B 10 6 5 5,b 11 7 3 2,k 1 11 14 1,k 3 11 3 3,k 10 11 3 3,m 4 12 1 1,m 11 12 1 1",
  paw:"n 5 8 6 5,n 4 10 8 3,N 5 13 6 1,n 2 5 3 3,n 5 2 3 4,n 9 2 3 4,n 12 5 2 3,H 6 9 4 3",
  rocket:"r 7 1 2 2,w 6 3 4 8,m 9 3 1 8,B 7 5 2 2,r 4 8 2 4,r 10 8 2 4,k 6 11 4 1,o 6 12 4 2,y 7 12 2 3"
});
PX.HEAD.unshift([/^農場/,"sprout"],[/^物流/,"truck"],[/^寵物醫院/,"paw"],[/^太空/,"rocket"]);
function n4Opt(A,f){return A.map(function(x,i){return [i,x.n,f?f(x,i):x.d];});}
function n4Say(L,t){return L.say?'<p class="advice">'+(t||"")+esc(L.say)+'</p>':"";}

/* ================= 農場 ================= */
var FATR={1:'<span class="good-t">▲ 正在漲</span>',"-1":'<span class="bad-t">▼ 正在跌</span>',0:"平穩"};
UIB.farm=function(L){
  var r=faRipe(L),lc=faLandCost(L),cc=faColdCost(L),can=CROP_KEYS.filter(function(c){return CROP[c].lv<=L.lv;});
  var h=card("農場",wxRow()+'<div class="statline">'+stat2("田",L.f.length+"/"+FACAP[L.lv])+stat2("可以收",r.length+" 塊")+stat2("冷藏庫",L.stock.length+"/"+faStoreCap(L))+'</div>'+n4Say(L)+
    '<div class="btnrow">'+(r.length?btn("全部收成","faAll","","sm"):"")+btn("開墾新田 "+fmtMoney(lc),"faBuy","","ghost sm",L.f.length>=FACAP[L.lv]||G.money<lc)+(L.cold<4?btn((L.cold?"擴大冷藏庫 ":"蓋冷藏庫 ")+fmtMoney(cc),"faCold","","ghost sm",G.money<cc):"")+'</div>'+
    bzTog("熟了就自動收","不會再問你要不要等，照當天的行情賣","faAuto","",L.auto));
  h+=card("農場的田",longList("faF",L.f.map(function(f,i){return [f,i];}),function(x){
    var f=x[0],i=x[1],C=CROP[f.c],t=C?faTrend(L,f.c):0,c=n4Cost(170*faBig(L)*opsMul());
    return '<div class="proj"><div class="proj-head"><b>第 '+(i+1)+' 塊田・'+(C?C.n:f.st==="rest"?"休耕中":"空著")+'</b><span class="price">'+(f.st==="ripe"?"可以收了":f.st==="grow"?"長了 "+pct(f.g):"")+'</span></div>'+
      (C?pline("品質",f.q):"")+pline("土壤",f.so)+
      (f.st==="ripe"?sub("現在賣 "+fmtMoney(faValue(L,f))+"（"+FATR[t]+"）・熟了 "+f.rd+" 天"+(f.rd<4?"，還會更甜":"，開始變老了"))+'<div class="btnrow">'+btn("收成賣掉","faCut",i,"sm")+(L.cold?btn("放冷藏庫","faKeep",i,"ghost sm",L.stock.length>=faStoreCap(L)):"")+'</div>':"")+
      (C&&!C.in&&C.storm>.2?(f.net?sub("已經蓋上網子，不怕大雨。"):'<div class="btnrow">'+btn("蓋網子 "+fmtMoney(c),"faNet",i,"ghost sm",G.money<c)+'</div>'):"")+
      '<div class="frow"><span>下一輪種</span>'+sel("faNext",[[i+":auto","自動選最賺的"],[i+":rest","休耕，讓土壤休息"]].concat(can.map(function(k){return [i+":"+k,CROP[k].n+(faIn(k)?"":"（這個月不能種）")];})),i+":"+f.nx,"下一輪種什麼")+'</div></div>';
  },8)+sub("同一種作物種太多，土壤會累。毛豆賺得少，但是會把土壤養回來。"));
  h+=card("農場怎麼種、怎麼賣",bzHead("種法")+bzPick("faHow","",n4Opt(FAHOW),L.how)+bzHead("賣給誰")+bzPick("faCh","",FACH.map(function(x,i){return [i,x.n,x.d,i===2&&L.lv<2];}),L.ch));
  h+=card("農場的行情",can.map(function(c){var C=CROP[c];return item(C.n,C.t+"<br>"+C.d+" 天・"+(C.mo.length===12?"整年都能種":C.mo[0]+" 月起，"+(faIn(c)?"現在可以種":"現在不能種")),pct(L.px[c]||1)+"<br><small>"+FATR[faTrend(L,c)]+"</small>");}).join(""));
  if(L.stock.length)h+=card("農場的冷藏庫",longList("faS",L.stock.map(function(s,i){return [s,i];}),function(x){var s=x[0];return item(CROP[s.c].n,"品質 "+s.q+"・放了 "+(G.day-s.d)+" 天・行情 "+pct(L.px[s.c]||1),btn("賣 "+fmtMoney(faStockVal(L,s)),"faOut",x[1],"sm"));},8)+sub("放越久越不值錢。稻米和茶葉可以放很久，草莓和空心菜不行。"));
  return h;
};
act("faAll",function(){var L=bizL("farm");if(!faRipe(L).length)return "沒有可以收的田";toast(faAll(L));return "";},"","deal");
act("faBuy",faBuy,"新的田開好了","good");act("faCold",faCold,"冷藏庫蓋好了","good");act("faAuto",faAutoSet);act("faHow",faHow);act("faCh",faCh);
act("faCut",function(i){return faCut(+i);},function(){return bizL("farm").say;},"deal");act("faKeep",function(i){return faKeep(+i);},"放進冷藏庫了");act("faOut",function(i){return faOut(+i);},"賣掉了","deal");act("faNet",function(i){return faNet(+i);},"網子蓋好了");
act("faNext",function(v){var a=v.split(":");return faNext(+a[0],a[1]);});

/* ================= 物流 ================= */
UIB.ship=function(L){
  var park=L.v.filter(function(v){return !v.r;}),fc=lgFixCost(L);
  var h=card("物流車隊",wxRow()+'<div class="statline">'+stat2("車",L.v.length+"/"+LGCAP[L.lv])+stat2("準時率",pct(L.ot))+stat2("油價",pct(L.fu))+'</div>'+n4Say(L)+
    bzHead("什麼時候發車")+bzPick("lgPol","",n4Opt(LGPOL),L.pol)+bzHead("車子的保養")+bzPick("lgFix","",n4Opt(LGFIX,function(x){return "磨損 "+pct(x.w)+"・保養費 "+pct(x.c);}),L.fix)+
    '<div class="btnrow">'+btn("幫我排路線","lgAuto","","sm")+btn("進廠大保養 "+fmtMoney(fc),"lgServ","","ghost sm",G.money<fc||L.v.every(function(v){return v.w<12;}))+'</div>');
  h+=card("物流路線",ROUTE_KEYS.map(function(r){
    var R=ROUTE[r];if(R.lv>L.lv)return item(R.n,R.d,"事業 "+R.lv+" 級");
    var c=lgCalc(L,r),w=L.wk[r],on={};lgOn(L,r).forEach(function(v){on[v.t]=(on[v.t]||0)+1;});
    var free=VEH_KEYS.filter(function(t){return park.some(function(v){return v.t===t&&lgRun(v,r);});});
    return '<div class="proj"><div class="proj-head"><b>'+R.n+'</b><span class="price">'+(c.n?"一個月約 "+bzM(lgNet(L,r)):"沒有車")+'</span></div>'+sub(R.d+"・每天大約 "+Math.round(c.D*opsMul())+" 件，一件 $"+R.fee)+
      (c.n?pline("送得完",Math.min(100,c.x/Math.max(1,c.D)*100),pct(c.x/Math.max(1,c.D)))+pline("裝了幾成",c.ld*100,pct(c.ld))+pline("準時率",c.ot*100,pct(c.ot)):"")+(w?sub("上週送出 "+fmtNum(Math.round(w.x*opsMul()))+" 件，扣掉油錢和賠償 "+fmtMoney(w.net)):"")+
      Object.keys(on).map(function(t){return item(VEH[t].n+" ×"+on[t],"","<span>"+btn("拿下一台","lgMove",r+":"+t+":-1","ghost sm")+"</span>");}).join("")+
      (free.length?'<div class="btnrow">'+free.map(function(t){return btn("＋ "+VEH[t].n,"lgMove",r+":"+t+":1","sm");}).join("")+'</div>':"")+'</div>';
  }).join("")+(park.length?sub("停車場還有 "+park.length+" 台車沒有路線。"):""));
  h+=card("物流停車場",longList("lgV",L.v.map(function(v,i){return [v,i];}),function(x){var v=x[0];return '<div class="item"><span class="who"><b>'+VEH[v.t].n+'</b><small>'+(v.off>0?"修理中，還要 "+v.off+" 天":v.r?"跑"+ROUTE[v.r].n:"停在停車場")+"・磨損 "+Math.round(v.w)+'</small>'+bar(v.w,100,fatColor(v.w))+'</span><span class="price">'+btn("賣掉 "+fmtMoney(lgCost(v.t)*.45*(1-v.w/150)),"lgSell",x[1],"ghost sm",L.v.length<2)+'</span></div>';},8)+
    bzHead("買車")+VEH_KEYS.map(function(t){var T=VEH[t],e=lgBlock(t);return item(T.n,T.d+"<br>一天 "+T.cap+" 件・固定花費每月 "+fmtMoney(n4Cost(T.run*opsMul())),L.lv<T.lv?"事業 "+T.lv+" 級":btn(fmtMoney(lgCost(t)),"lgBuy",t,"sm",!!e,e));}).join(""));
  return h;
};
act("lgPol",lgPol);act("lgFix",lgFixSet);act("lgAuto",function(){return lgAuto();},"路線排好了","good");act("lgServ",lgService,"全部保養好了，明天上路","good");act("lgBuy",lgBuy,"新車開回來了","deal");
act("lgMove",function(v){var a=v.split(":");return lgMove(a[0],a[1],+a[2]);});
ACT.lgSell=function(i){var v=bizL("ship").v[+i];if(!v)return;confirmBox("賣掉這台"+VEH[v.t].n+"？","可以拿回 "+fmtMoney(lgCost(v.t)*.45*(1-v.w/150))+"。",function(){var e=lgSellV(+i);memoClear();toast(e||"賣掉了");UI.render();});};

/* ================= 寵物醫院 ================= */
UIB.vet=function(L){
  var c=vtCalc(L),rc=vtRmCost(L),bc=vtBedCost(L);
  var h=card("寵物醫院",'<div class="statline">'+stat2("診間",L.rm+"/"+VTCAP[L.lv])+stat2("住院",L.inp.length+"/"+L.bed)+stat2("常客",fmtNum(Math.round(L.reg)))+'</div>'+pline("評價",L.rv)+pline("候診室",Math.min(100,L.wait*70),L.wait>1.15?"太擠了":L.wait>.85?"剛好滿":"很輕鬆",fatColor(Math.min(100,L.wait*70)))+(L.say?'<p class="advice">最新評論：「'+esc(L.say)+'」</p>':"")+
    sub("這週大約有 "+Math.round(c.come)+" 隻動物要來，看得完 "+Math.round(vtCanSee(L))+" 隻。")+
    '<div class="btnrow">'+btn("加一間診間 "+fmtMoney(rc),"vtRoom","","sm",L.rm>=VTCAP[L.lv]||G.money<rc)+btn("加一個住院籠位 "+fmtMoney(bc),"vtBed","","ghost sm",L.bed>=VTBED[L.lv]||G.money<bc)+'</div>'+
    bzTog("夜間急診",L.lv<2?"事業 2 級才能開":"新客人多 15%，重病的動物比較多，獸醫師會比較累","vtNight","",L.nt)+bzHead("看診的價錢")+bzPick("vtPr","",n4Opt(VTPR,function(x){return "×"+x.m;}),L.pr));
  h+=card("寵物醫院的住院病房",(L.inp.length?L.inp.map(function(p){return '<div class="item"><span class="who"><b>「'+esc(p.n)+"」"+VTK[p.k].n+'</b><small>'+esc(p.il)+"・主人是"+esc(p.o)+"・住了 "+p.w+' 週</small>'+bar(p.hp,100,lvlColor(p.hp))+'</span></div>';}).join("")+sub("身體好到 82 就可以回家。照現在的照顧，每週大約 +"+Math.max(0,Math.round(vtHeal(L)))+"。"):sub("現在沒有動物住院，籠子裡的毯子都洗好了。"))+
    bzHead("晚上誰來照顧")+bzPick("vtCare","",VTCARE.map(function(x,i){return [i,x.n,x.c?"每隻每週 "+fmtMoney(n4Cost(x.c*opsMul())):x.d];}),L.care));
  h+=card("寵物醫院的設備",Object.keys(VTEQ).map(function(k){var E=VTEQ[k],e=vtEqBlock(k);return item(E.n,E.d,L.eq[k]?"已經有了":L.lv<E.lv?"事業 "+E.lv+" 級":btn(fmtMoney(vtEqCost(k)),"vtEq",k,"sm",!!e,e));}).join("")+sub("設備會讓診療費提高，住院的動物也好得比較快。"));
  if(L.fr.length)h+=card("寵物醫院的老朋友",L.fr.map(function(p){return item("「"+esc(p.n)+"」"+VTK[p.k].n,"主人是"+esc(p.o)+"・來過 "+p.v+" 次",p.y+" 歲");}).join(""));
  return h;
};
act("vtRoom",vtRoom,"新診間可以用了","good");act("vtBed",vtBedAdd,"多了一個住院籠位","good");act("vtNight",vtNightSet);act("vtPr",vtPrice);act("vtCare",vtCareSet);act("vtEq",vtBuyEq,"設備裝好了","good");

/* ================= 太空 ================= */
UIB.space=function(L){
  var r=L.rk,R=r&&RSZ[r.k],u=scLoad(L),h;
  h=card("太空公司",wxRow()+'<div class="statline">'+stat2("成功",L.ok+"/"+L.fly)+stat2("連續成功",L.row+" 次")+stat2("自己的衛星",L.sat.length+" 顆")+'</div>'+n4Say(L)+
    (r?bzHead(R.n+(r.st==="build"?"：正在組裝":r.st==="test"?"："+SCTEST[r.tk].n+"，還有 "+r.tl+" 天":"：站在發射台上"))+(r.st==="build"?pline("組裝",r.f*100,pct(r.f)):"")+pline("成功率",scSay(L)*100,pct(scSay(L)))+(r.k==="moon"?"":pline("裝了多少",u/Math.max(1,R.cap)*100,u+"/"+R.cap,"var(--bar-info)"))+
      sub("這是大家估計的成功率。還沒找到的問題，不會算在裡面。")+
      (r.st==="ready"?'<div class="btnrow">'+btn("決定要不要發射","scNow","","")+'</div>'+(r.hold>G.day?sub("說好 "+(r.hold-G.day)+" 天後再看。"):""):""):sub("現在沒有火箭。選一種來造吧。")));
  if(r)h+=card("太空公司的測試",Object.keys(SCTEST).map(function(t){var T=SCTEST[t],d=r.t.indexOf(t)>=0,c=scTestCost(L,t);return item(T.n,"成功率 +"+T.r+"%・"+T.d+" 天・有機會找到問題"+(T.boom?"・很小的機會會炸掉":""),d?"做過了":btn(fmtMoney(c),"scTest",t,"sm",r.st!=="ready"||G.money<c));}).join("")+(r.st==="build"?sub("組裝好才能測試。"):""));
  else h+=card("太空公司要造哪一種火箭",RSZ_KEYS.map(function(k){var Q=RSZ[k],e=scBlock(k);return item(Q.n,(Q.cap?"可以載 "+Q.cap+" 單位":"成功的話，獎金 "+fmtMoney(Q.win*opsMul()))+"・目前成功率大約 "+pct(clamp(scBase(L,k)/100,.05,.98)),L.lv<Q.lv?"事業 "+Q.lv+" 級":btn("開始造 "+fmtMoney(scParts(L,k)),"scBuild",k,"sm",!!e,e));}).join("")+sub("手上要送的東西一共 "+sum(L.od,function(o){return o.w;})+" 單位。"));
  h+=card("太空公司要送的東西",(L.od.length?L.od.map(function(o,i){var d=o.due-G.day;return item(esc(o.n)+(o.on?"（已經裝上）":""),(o.own?"自己的衛星":esc(o.c)+"・運費 "+fmtMoney(o.fee)+"・"+(d<21?'<span class="bad-t">剩 '+d+" 天</span>":"剩 "+d+" 天"))+"・重量 "+o.w,r&&r.k!=="moon"?btn(o.on?"拿下來":"裝上去","scPut",i,o.on?"ghost sm":"sm"):"");}).join(""):sub("目前沒有要送的東西，過幾天就會有客戶來問。"))+(r&&r.k!=="moon"&&L.od.length?'<div class="btnrow">'+btn("幫我裝","scFill","","ghost sm")+'</div>':"")+
    bzTog("買發射保險","發射失敗時，賠運費的六成和一半的零件錢"+(r?"・這次 "+fmtMoney(scInsCost(L)):""),"scIns","",L.ins));
  h+=card("太空公司的人手",bzPick("scEff","",n4Opt(SCEFF),L.eff));
  if(L.lv>=3)h+=card("太空公司自己的衛星",Object.keys(SCOWN).map(function(k){var W=SCOWN[k],n=L.sat.filter(function(s){return s.k===k;}).length,c=scOwnCost(k);return item(W.n+(n?" ×"+n:""),W.d+"・每月最多 "+fmtMoney(W.inc*opsMul())+"・重量 "+W.w,btn(fmtMoney(c),"scOwn",k,"sm",G.money<c));}).join("")+sub("做好以後要裝上火箭送上去，可以工作四年。同一種越多，每一顆賺得越少。"));
  if(L.hist.length)h+=card("太空公司的發射紀錄",L.hist.map(function(x){return item(RSZ[x.k].n,(x.n?"載了 "+x.n+" 件":"沒有載東西")+"・"+(G.day-x.d)+" 天前",lamp(x.ok?"g":"r",x.ok?"成功":"失敗"));}).join(""));
  return h;
};
act("scTest",scTest,"開始測試了");act("scBuild",scBuild,"開始造火箭","good");act("scPut",function(i){return scPut(+i);});act("scFill",function(){return scFill();},"裝好了");act("scIns",scIns);act("scEff",scEff);act("scOwn",scOwn,"衛星做好了，等著上火箭","good");
ACT.scNow=function(){var e=scNow();memoClear();if(e){toast(e);sfx("error");UI.render();return;}var a=G.biz.todo.filter(function(x){return x.kind==="sclaun";})[0];if(a)ACT.bzAsk(a.id);};
TIPS.push(["n4farm","有田熟了","可以馬上收，也可以等價錢再好一點。先看行情是在漲還是在跌，再看這三天會不會下大雨。",function(){var L=bizL("farm");return !!L&&faRipe(L).length>0;}],
  ["n4ship","車子要有路線才會賺錢","到「物流路線」把停車場的車放上去，或按「幫我排路線」。",function(){var L=bizL("ship");return !!L&&L.v.some(function(v){return !v.r;});}],
  ["n4vet","安靜的不一定沒事","候診室滿的時候，先看每一隻的樣子。牙齦發白、喘不過氣、尿不出來，都不能等。",function(){return !!bizL("vet")&&faAsked("vttri");}],
  ["n4space","成功率不是全部","畫面上的成功率，沒有算進還沒找到的問題。多檢查一兩次，常常會有發現。",function(){var L=bizL("space");return !!L&&!!L.rk&&L.rk.st==="ready";}]);
