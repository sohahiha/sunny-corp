"use strict";
/* ================= 股市的畫面 =================
   都在「財務」的「股市」裡：上市（或股價）、股東、董事會、買股票。規則在 sys-ipo.js */
var IU={tab:"px",rd:[],sell:.2,pr:.92,dir:[]};
ipoPage=function(v){IU.tab=v==="board"?"board":v==="hold"?"hold":"px";UI.view.money="inv";UI.showUI&&UI.showUI();UI.setTab("money");};
function ipoCard(){
  var I=G.ipo,h="";
  if(I.st===1)return ipoPrep();
  if(G.stage<3)return card("上市",sub("升級為「"+STAGES[3].name+"」以後，可以準備上市。上市能拿到一大筆錢，不過會多出股東和財報。"));
  var r=G.stage===3?ipoReqs():[],e=ipoBlock();
  h+=(G.stage===3?r.map(function(q){return '<div class="req '+(q.ok?"ok":"")+'"><span>'+(q.ok?"✓":"○")+" "+q.t+'</span><small>'+q.v+'</small></div>';}).join(""):sub("現在是一家沒有上市的公司。股份都在自己手上，不過升級費多 25%。"))+
    '<div class="btnrow">'+btn("準備上市","ipoGo","","",!!e)+(G.stage===3?btn("不上市，直接升級","ipoNo","","ghost",!!canStageUp0()):"")+'</div>'+sub(e&&e!=="條件還沒達成"?e:"準備大約 12 週。會賣掉 10～30% 的股份，換成現金。");
  return card("上市",h);
}
function ipoPrep(){
  var I=G.ipo,U=IPO_UW[I.uw],W=U?Math.round(U.days/7):12,w=Math.min(W,ipoWeek()),L=[["uw","找承銷商"],["au","查帳"],["rp","路演"],["pr","定價"],["bl","敲鐘"]],at={uw:0,au:1,rp:2,rd:2,pr:3,bl:4,go:4}[I.step],h="";
  h+='<div class="ip-steps">'+L.map(function(x,i){return '<span class="'+(i<at?"ok":i===at?"on":"")+'">'+(i<at?"✓ ":"")+x[1]+'</span>';}).join("")+'</div>'+pline("進度",w/W*100,"第 "+w+"／"+W+" 週","var(--bar-info)");
  if(U)h+=sub("承銷商："+U.n+"・手續費 "+pct(U.fee)+"・"+U.t);
  if(I.step==="rp"){
    h+='<div class="mini strong">路演要去哪裡（選 4 種）</div>'+kitGrid("ipoRd",IPO_ROADK.map(function(k){var R=IPO_ROAD[k],v=(IPOM[R.qs[0].m]()+IPOM[R.qs[1].m]())/2;return [k,"",R.n,"想聽："+R.w+"<br>"+(v>=.6?"★★★ 很有把握":v>=.4?"★★ 還可以":"★ 比較難"),IU.rd.indexOf(k)>=0?"on":""];}),"ip-2")+'<div class="btnrow">'+btn("就去這 4 種","ipoRdGo","","",IU.rd.length!==4)+'</div>';
  }
  if(I.step==="rd")h+=sub("路演：已經回答 "+I.ri+"／8 題，成績 "+I.rs.toFixed(1)+" 分。"+I.rd.map(function(k){return IPO_ROAD[k].n;}).join("、"));
  if(I.step==="pr"){
    h+='<div class="mini strong">賣出多少股份</div>'+kitGrid("ipoS",IPO_SELL.map(function(x){return [x[0],"",x[1],x[2],IU.sell===x[0]?"on":""];}),"xm-3")+'<div class="mini strong">價錢</div>'+kitGrid("ipoP",IPO_PRICE.map(function(x){return [x[0],"",x[1],x[2],IU.pr===x[0]?"on":""];}),"xm-3")+
      '<div class="statline">'+stat2("大約拿到",fmtMoney(ipoCash(IU.sell,IU.pr)))+stat2("想買的人",ipoDemand(IU.pr).toFixed(1)+" 倍")+stat2("你會剩下",pct(G.equity*(1-IU.sell)))+'</div>'+(G.equity*(1-IU.sell)<.34?'<p class="advice warn">低於 34%，比較容易被人搶走公司。</p>':"")+'<div class="btnrow">'+btn("就這樣賣","ipoPr")+'</div>';
  }
  var A=IPO_AUDK.filter(function(k){return I.au[k];});if(A.length)h+='<div class="mini strong">查帳結果</div>'+A.map(function(k){var q=I.au[k];return '<div class="req '+(q.lv===0||q.a===1?"ok":"")+'"><span>'+(q.lv===0||q.a===1?"✓":"○")+" "+IPO_AUD[k].n+'</span><small>'+(q.lv===0?"沒有問題":["還沒處理","改好了","寫進說明書","沒有說"][q.a])+'</small></div>';}).join("");
  return card("準備上市",h+'<div class="btnrow">'+btn("先不要上市了","ipoStop","","ghost sm danger")+'</div>');
}
function whyList(S,n){return S.why.length?'<ul class="feed">'+S.why.slice(0,n).map(function(w){return '<li class="'+(w.v>0?"good":w.v<0?"bad":"")+'"><small>'+dayText(w.d)+'</small>'+esc(w.t)+(w.w?' <b class="ip-w">'+(w.w>0?"+":"−")+(Math.abs(w.w)*100).toFixed(Math.abs(w.w)<.1?1:0)+'%</b>':"")+'</li>';}).join("")+'</ul>':"";}
function pxTab(){
  var S=G.stock,I=G.ipo,q=G.day-(S.act||-99)<84,ch=chg(1),h="";
  if(I.lost)h+=card("只剩職位的老闆",sub(I.lost.by+"現在有最多的股份，每季拿走 15% 的盈餘。最晚 "+Math.max(1,Math.ceil((1008-(G.day-I.lost.d))/28))+" 個月後，他會把股份賣還給你。")+pline("股東滿意",holdAvg(),Math.round(holdAvg())+"／58")+'<div class="btnrow">'+btn("現在就買回來 "+fmtMoney(lostCost()),"ipoBack","","",G.money<lostCost())+'</div>'+sub("三月的股東大會上，平均滿意度有 58，大家就會投票請你回來。"));
  if(I.raid){var c=raidCount();h+=card("有人想搶走公司",'<div class="statline">'+stat2("支持你",pct(c.me))+stat2("支持對方",pct(c.op))+stat2("開票",Math.max(1,42-(G.day-I.raid.d0))+" 天後")+'</div>'+bar(c.me*100,100,c.me>=.5?"var(--bar-good)":"var(--bar-bad)")+sub("對手："+(I.raid.know?esc(I.raid.by):"還不知道是誰")+"。把股東照顧好，票就會變多。"));}
  h+=card("股價",'<div class="statline">'+stat2("股價","$"+S.p.toFixed(2))+stat2("這一週",'<span class="'+(ch>=0?"good-t":"bad-t")+'">'+(ch>=0?"+":"−")+Math.abs(ch*100).toFixed(1)+'%</span>')+stat2("市值",fmtMoney(marketCap()))+stat2("上市價","$"+(S.ipo||S.p).toFixed(2))+'</div>'+spark(S.hist,"#2a78b8",function(x){return "$"+x.toFixed(2);})+'<div class="mini strong">為什麼會動</div>'+(whyList(S,8)||sub("還沒有大事。")));
  h+=card("財測和股利",sub("分析師猜這一季的營收是 "+fmtMoney(S.exp)+"。"+(I.gd?"你這一季的說法是「"+GUIDE[I.gd].n+"」。":"")+"季末會公布結果。")+'<div class="frow"><span>每季的說法</span>'+sel("ipoGa",[["","每次問我"]].concat(["mid","low","high"].map(function(k){return [k,"都"+GUIDE[k].n];})),I.ga||"","每季財測")+'</div><div class="frow"><span>每季股利</span>'+sel("divd",[[0,"不發"],[.1,"盈餘 10%"],[.25,"盈餘 25%"],[.5,"盈餘 50%"]],G.div,"每季股利")+'</div>');
  h+=card("買回、增資、下市",'<div class="btnrow">'+btn("買回 2% 股票 "+fmtMoney(marketCap()*.02),"buyb",".02","ghost sm",q||G.money<marketCap()*.02)+btn("增資 5%","issue",".05","ghost sm",q)+(S.p<3?btn("十股併成一股","ipoMg","","ghost sm"):"")+btn("下市 "+fmtMoney(delistCost()),"ipoOut","","ghost sm danger",G.money<delistCost()||!!I.raid||!!I.lost)+'</div>'+sub(q?"買回或增資一季只能做一次。":"下市要把別人的股份都買回來，之後就沒有股東，也沒有財報。"));
  return h;
}
function holdTab(){
  var I=G.ipo,L=[["founder",G.equity]].concat(HOLD_KEYS.map(function(k){return [k,holdOf(k)];})),C={founder:"#c9862a",emp:"#4f9a5b",long:"#3f7fb5",short:"#d08a3c",retail:"#8a6bb0",rival:"#c0504a"};
  return card("誰有公司的股份",'<div class="ip-bar" role="img" aria-label="股份比例">'+L.map(function(x){return '<i style="width:'+(x[1]*100).toFixed(1)+'%;background:'+C[x[0]]+'"></i>';}).join("")+'</div>'+(G.equity<.34?'<p class="advice warn">你的股份低於 34%，有可能被人搶走公司。</p>':"")+
    '<div class="item"><i class="ip-dot" style="background:'+C.founder+'"></i><span class="who"><b>你（創辦人）　'+pct(G.equity)+'</b><small>超過一半，投票一定會過</small></span></div>'+
    HOLD_KEYS.map(function(k){var H=HOLD[k];return '<div class="item"><i class="ip-dot" style="background:'+C[k]+'"></i><span class="who"><b>'+H.n+'　'+pct(holdOf(k))+'</b><small>喜歡：'+H.like+'<br>討厭：'+H.hate+'</small>'+(k==="rival"?"":pline("滿意",I.h[k].s))+'</span></div>';}).join("")+sub("滿意度低於 30，他們會慢慢把股票賣掉，股價也會往下掉。"))+
    card("股東大會",sub("每年三月，會有 3 個提案，最後發紀念品。")+(I.agm&&I.agm.out.length?I.agm.out.map(function(o){var P=PROPS[o[0]];return item(P.n,["支持：","折衷：","反對："][o[1]]+P[["yes","mid","no"][o[1]]][0]);}).join("")+(I.agm.g!==undefined?item("紀念品",GIFTS[I.agm.g].n):""):sub("還沒有開過。")))+
    (G.invs.length?card("上市前的投資人",G.invs.map(function(i){return '<div class="item"><span class="who"><b>'+esc(i.name)+'</b><small>'+INVT[i.type].name+"・"+INVT[i.type].desc+'</small>'+pline("滿意",i.sat)+'</span></div>';}).join("")):"");
}
function boardTab(){
  var I=G.ipo,l=dirKeys();
  if(l.length<5&&Object.keys(I.bd).length<5){
    if(!IU.dir.length)IU.dir=l.slice();return card("選 5 位董事",kitGrid("ipoDir",DIR_KEYS.map(function(k){var D=DIRS[k];return [k,"",D.n,D.p+"<br>"+D.e,IU.dir.indexOf(k)>=0?"on":""];}),"ip-2")+'<div class="btnrow">'+btn("就請這 5 位（"+IU.dir.length+"／5）","ipoDirGo","","",IU.dir.length!==5)+'</div>'+sub("大量資遣、賣子公司、大型收購、下市，都要董事投票。跟他們的交情越好，越容易過。"));
  }
  var w=14-(G.day-I.dn),V=Object.keys(I.vt).filter(function(k){return G.day-I.vt[k].d<28;});
  return card("董事會",l.map(function(k){var D=DIRS[k];return '<div class="item"><span class="who"><b>'+D.n+'</b><small>'+D.p+"・"+D.e+'<br>'+D.say[(G.month+k.length)%2]+'</small>'+pline("交情",I.bd[k])+'</span><span class="price">'+btn("一起吃飯","ipoDin",k,"ghost sm",w>0||G.money<capU())+'</span></div>';}).join("")+sub((w>0?"再 "+w+" 天才能再約。":"吃一次飯 "+fmtMoney(capU())+"，交情 +12。")+"三月的股東大會有機會換人。"))+
    card("要投票的事",Object.keys(BVOTE).map(function(k){var r=boardVote(k),o=I.vt[k];return item(BVOTE[k],V.indexOf(k)>=0?(o.ok?"剛剛通過，28 天內都可以做":"沒有通過，還要 "+(28-(G.day-o.d))+" 天"):"現在大約 "+r.y.length+" 票贊成、"+r.n.length+" 票反對",r.ok?'<small class="good-t">會過</small>':'<small class="bad-t">不會過</small>');}).join("")+sub("大量資遣是一個月超過一成的人；大型收購是超過市值的 5%。你自己有一半以上的股份，會多一票。"));
}
function buyTab(){
  if(G.stage<4)return card("買股票",sub(STAGES[4].name+"以後，可以買其他公司的股票。"));
  var used=sum(Object.keys(G.ipo.port),function(x){return G.ipo.port[x].c;}),l=rivAll().filter(function(r){return rivPub(r)||portN(r.name);}).sort(function(a,b){return portN(b.name)-portN(a.name)||b.val-a.val;});
  return card("你買的股票",'<div class="statline">'+stat2("現在值",fmtMoney(portVal()))+stat2("花了",fmtMoney(used))+stat2("還能買",fmtMoney(Math.max(0,portMax()-used)))+'</div>'+sub("最多用三成的現金。10% 開始有股利，對方也比較不會攻擊你；20% 可以每年反對一件事；51% 變成你的子公司。"))+
    card("可以買的公司",l.length?longList("port",l,function(r){var p=portN(r.name),c1=rivCap(r)*.01,g=r.grow||0;return '<div class="proj"><div class="proj-head"><b>'+esc(r.name)+'</b><span class="price">'+fmtMoney(rivCap(r))+'</span></div>'+(p?pline("持有",p*100/.51,pct1(p),"var(--bar-info)"):"")+sub((g>.004?"最近在成長":g<-.004?"最近在縮小":"最近很平穩")+"・關係 "+Math.round(r.rel||0))+'<div class="btnrow">'+btn("買 1%　"+fmtMoney(c1),"ptBuy",esc(r.name)+":.01","ghost sm",G.money<c1)+btn("買 5%","ptBuy",esc(r.name)+":.05","ghost sm",G.money<c1*5)+(p>=.34?btn("買到 51%","ptBuy",esc(r.name)+":.51","sm",G.money<rivCap(r)*(.51-p)):"")+(p?btn("全部賣掉","ptSell",esc(r.name),"ghost sm danger"):"")+(p>=.2&&r.war?btn("反對他們打價格戰","ptVeto",esc(r.name),"sm"):"")+'</div></div>';},12):sub("現在沒有上市的對手。"));
}
function pct1(v){return (v*100).toFixed(1)+"%";}
var _iInv=investPanel;investPanel=function(){
  var pub=isPub()&&G.ipo.h,T=[["px",pub?"股價":"上市",G.ipo.st===1&&(G.ipo.step==="rp"||G.ipo.step==="pr")]];if(pub)T.push(["hold","股東"],["board","董事會",dirKeys().length<5]);T.push(["buy","買股票"]);
  if(!T.some(function(x){return x[0]===IU.tab;}))IU.tab="px";
  var h=G.stage>=3||pub?kitTabs("ipoTab",T,IU.tab):"";
  if(G.stage<3&&!pub)return _iInv()+ipoCard();
  if(IU.tab==="hold")return h+holdTab();if(IU.tab==="board")return h+boardTab();if(IU.tab==="buy")return h+buyTab();
  return h+(pub?pxTab():ipoCard()+_iInv());
};
/* 「財務」的第三個分頁：大型企業以後就叫「股市」 */
var _iViews=views;views=function(tab,list){if(tab==="money"&&G.stage>=3)list=list.map(function(x){return x[0]==="inv"?["inv","股市"]:x;});return _iViews(tab,list);};
/* 辦公室的升級卡：第 4 級要選上市或不上市 */
var _iOffice=PANELS.office;PANELS.office=function(){
  var h=_iOffice();if(G.stage!==3)return h;var I=G.ipo,b='<button class="big-btn" data-act="stageUp"'+(canStageUp()?" disabled":"")+'>升級公司</button>';
  return h.replace(b,I.st===1?'<button class="big-btn" data-act="ipoSee">正在準備上市，看進度</button>':'<div class="btnrow">'+btn("準備上市","ipoGo","","",!!ipoBlock())+btn("不上市，直接升級","ipoNo","","ghost",!!canStageUp0())+'</div>'+sub("上市可以拿到一大筆錢，不過會有股東和財報。不上市的話，之後的升級費多 25%。"));
};
ACT.ipoTab=function(v){IU.tab=v;UI.render();};ACT.ipoSee=function(){ipoPage("px");};
ACT.ipoGo=function(){var e=ipoStart();if(e){toast(e);sfx("error");}else{sfx("stk_bell");ipoPage("px");kitPump();}UI.render();};
ACT.ipoNo=function(){confirmBox("不上市，直接升級？","會變成「大型集團」。股份都是你的，之後的升級費多 25%。以後還是可以改成上市。",function(){var e=ipoPrivate();if(e){toast(e);sfx("error");}UI.render();});};
ACT.ipoStop=function(){confirmBox("先不要上市了？","已經花掉的錢不會退回來。要等半年才能再試一次。",function(){ipoStop();toast("上市先喊停了");UI.render();});};
ACT.ipoRd=function(k){var i=IU.rd.indexOf(k);if(i>=0)IU.rd.splice(i,1);else if(IU.rd.length<4)IU.rd.push(k);else{toast("只能選 4 種，先取消一種");return;}UI.render();};
ACT.ipoRdGo=function(){var e=ipoRoad(IU.rd);if(!e)IU.rd=[];toast(e||"出發了，每個星期一站");sfx(e?"error":"stk_bell");UI.render();};
ACT.ipoS=function(v){IU.sell=+v;UI.render();};ACT.ipoP=function(v){IU.pr=+v;UI.render();};
ACT.ipoPr=function(){var e=ipoPrice(IU.sell,IU.pr);toast(e||"價錢定好了，下週敲鐘");sfx(e?"error":"stk_gavel");UI.render();};
ACT.ipoGa=function(v){G.ipo.ga=v;if(v&&kitHas("guide")){kitDrop("guide");guideSet(v);}UI.render();};
ACT.ipoDir=function(k){var i=IU.dir.indexOf(k);if(i>=0)IU.dir.splice(i,1);else if(IU.dir.length<5)IU.dir.push(k);else{toast("只有 5 個位子，先取消一位");return;}UI.render();};
ACT.ipoDirGo=function(){var e=dirSet(IU.dir);if(!e)IU.dir=[];toast(e||"第一屆董事會成立了");sfx(e?"error":"stk_gavel");UI.render();};
act("ipoDin",dirDinner,"吃得很開心，交情 +12","good");act("ipoMg",mergeStock,"十股變成一股");act("ipoBack",lostBuy,"買回來了","fanfare");
ACT.ipoOut=function(){confirmBox("要下市嗎？","花 "+fmtMoney(delistCost())+" 把別人的股份全部買回來。這件事要董事會投票通過。",function(){var e=delist();toast(e||"公司下市了，股份都是你的");sfx(e?"error":"deal");UI.render();});};
ACT.ptBuy=function(v){var i=v.lastIndexOf(":"),n=v.slice(0,i),q=+v.slice(i+1);if(q===.51)q=.51-portN(n);var e=portBuy(n,q);toast(e||"買到了");sfx(e?"error":"deal");UI.render();};
ACT.ptSell=function(n){var r=rivBy(n);confirmBox("全部賣掉？","大約拿回 "+fmtMoney(r?rivCap(r)*portN(n)*.99:0)+"。",function(){portSell(n,true);toast("賣掉了");sfx("deal");UI.render();});};
act("ptVeto",portVeto,"你投了反對票，他們停手了","stk_gavel");
/* 併購：多一個「用股票買」 */
var _iCorp=PANELS.corp;PANELS.corp=function(){
  var h=_iCorp();if(UI.view.corp!=="ma"||!isPub())return h;
  G.ma.forEach(function(m){var a=btn("併入公司","acq",m.id+":0","sm",G.money<m.price);h=h.replace(a,a+btn("用股票買（你的股份 −"+(G.equity*m.price/marketCap()*100).toFixed(1)+"%）","acqS",m.id+":0","ghost sm"));});return h;
};
ACT.acqS=function(v){var a=v.split(":"),m=G.ma.filter(function(x){return x.id===+a[0];})[0];if(!m)return;confirmBox("用股票買下 "+m.name+"？","不用花現金，但是你的股份會從 "+pct1(G.equity)+" 變成 "+pct1(G.equity*(1-m.price/marketCap()))+"。",function(){var e=acquireStock(+a[0],a[1]==="1");toast(e||"併購完成");sfx(e?"error":"deal");UI.render();});};
/* 敲鐘那天：灑彩帶 */
(function(){var f=HOOK.fx;HOOK.fx=function(k){if(k==="ring"){if(typeof WU!=="undefined"&&WU.boom)WU.boom(5);return;}if(f)f.apply(this,arguments);};})();
TIPS.push(["ipo2","準備上市","公司的條件夠了。要上市還是不上市，到「財務」的「股市」決定，兩條路都能走到最後。",function(){return G.stage===3&&canStageUp0()==="";}],
  ["hold","五種股東","每種股東喜歡的事不一樣。他們滿意，股價比較穩，有人想搶公司的時候也會站在你這邊。",function(){return isPub()&&!!G.ipo.h;}],
  ["raid","有人想搶公司","六個星期後開票。去拜訪股東、買回股票、公開對方的過去，都會讓支持你的票變多。",function(){return !!(G.ipo&&G.ipo.raid);}]);
(function(){var f=UI.afterLoad;UI.afterLoad=function(){f.apply(UI,arguments);IU={tab:"px",rd:[],sell:.2,pr:.92,dir:[]};};})();
