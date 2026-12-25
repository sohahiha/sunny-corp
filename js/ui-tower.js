"use strict";
/* ================= 高樓與電梯：畫面 =================
   「整棟大樓」視窗分五頁：剖面圖、電梯、往上蓋、出租、頂樓和安全。樓層按鈕在 5 樓以上會變成上下鍵。 */
var TU={tab:"see",f:1,n:1,rush:false,lift:-1,lt:"std",raf:0,find:""};
var _uKeyHq=CU.art;CU.art=function(k){return k===HQ_LOT?hqKey():_uKeyHq(k);};
function towShow(){return towOn()&&(G.floors>=TOW_BASE||G.stage>=5);}
function floorCrowd(f){return liftUn(f)||liftAm().d[f]>0||liftPm().d[f]>0?crowdTag(liftRatio(f),liftUn(f)):'<span class="tw-tag ok">現在沒有人</span>';}
function pc(v){return v>9.99?"超過 999%":Math.round(v*100)+"%";}
function crowdTag(v,un){return '<span class="tw-tag '+(un||v>1.5?"bad":v>1?"mid":"ok")+'">'+crowdWord(v,un)+(un?"":" "+pc(v))+'</span>';}

/* ---------- 辦公室面板的「樓層」 ---------- */
function towPanel(){
  var T=G.tow,J=T.job,h="",f=UI.floor||1,e=G.floors<TOW_BASE?floorBlock():"",n=G.floors;
  h+='<button class="big-btn tw-open" data-act="towOpen" data-v="see">看整棟大樓</button>';
  if(J)h+=pline("正在蓋 "+(n+1)+" 樓："+TSTEP[towStep()],(J.d/J.need)*100,"還有 "+J.n+" 層","var(--bar-info)");
  else if(n<TOW_BASE)h+=item("加蓋 "+(n+1)+" 樓",e?'<span class="bad-t">'+e+'</span>':"多一整層空樓板，房間自己隔",btn(fmtMoney(FLOORS[n+1].cost),"rentFloor","","sm",!!e));
  else if(n<TOW_MAX){var w=towWhy(1);h+=item("往上蓋 "+(n+1)+" 樓",w?'<span class="bad-t">'+w+'</span>':"可以開工了",btn("去看看","towOpen","up","sm"));}
  h+='<div class="btnrow">'+btn("電梯","towOpen","lift","ghost sm")+btn("出租","towOpen","let","ghost sm")+btn("頂樓和安全","towOpen","roof","ghost sm")+'</div>';
  h+=item("現在在 "+floorName(f),f>1&&liftTall()?floorCrowd(f):"一共 "+n+" 層樓",'<span class="tw-ud">'+btn("上一層","floor",Math.min(n,f+1),"ghost sm",f>=n)+btn("下一層","floor",Math.max(1,f-1),"ghost sm",f<=1)+'</span>');
  h=card("大樓",h+sub("每月的樓層費用 "+fmtMoney(floorRent())+(tens().length?"・租金收入大約 "+fmtMoney(towRentAll()):"")));return h+(liftTall()?tipCard():liftCard());
}
function pline0(t,v,r){return '<div class="tw-pl"><span>'+t+'</span><b>'+r+'</b></div>'+bar(clamp(v,0,100),100,"var(--bar-info)");}
function tipCard(){var t=liftTip(),w=liftWorst();return card("電梯",sub(liftAll().length+" 台客梯"+(G.lift.fr?"、1 台貨梯":"")+"・最擠的地方 ")+crowdTag(w,liftAm().un.some(function(f){return liftAm().d[f]>0;}))+(t?'<div class="tw-tip"><b>'+t.t+'</b><small>'+t.d+'</small>'+(t.act?btn(t.act[2],t.act[0],t.act[1],"sm"):"")+'</div>':sub("大家都說，今天電梯很快。")));}

/* ---------- 視窗 ---------- */
function towOpenDlg(tab){
  if(!towOn())return;if(tab)TU.tab=tab;if(TU.tab==="lift"&&!liftTall()&&tab!=="lift")TU.tab="see";TU.f=clamp(TU.f||UI.floor||1,1,G.floors);
  UI.dlg("總部・"+G.floors+" 層樓",esc(G.name)+"大樓",function(){
    if(!G||!G.tow)return "";TU.f=clamp(TU.f,1,G.floors);var tip=liftTip(),h=kitTabs("towTab",[["see","整棟"],["lift","電梯",!!tip],["up","往上蓋"],["let","出租",G.tow.off.length>0&&towFree().length>0],["roof","頂樓和安全"]],TU.tab);
    return '<div class="tw-dlg">'+h+{see:towSee,lift:towLift,up:towUp,let:towLetTab,roof:towRoof}[TU.tab]()+'</div>';
  },"",true);
}
var _uDlg=UI.dlg;UI.dlg=function(){_uDlg.apply(UI,arguments);var f=UI.dlgR;UI.dlgR=function(){f();towArt();};towArt();};
function towArt(){
  var cv=$("twView");cancelAnimationFrame(TU.raf);if(!cv)return;var last=performance.now();
  function step(now){
    cv=$("twView");if(!cv||!G||!$("productOverlay").classList.contains("show"))return;var w=cv.parentNode.clientWidth;if(w>80&&!document.hidden)TV.draw(cv,Math.min(620,w),TU.f,Math.min(.05,(now-last)/1000));last=now;if(!SETTINGS.calm)TU.raf=requestAnimationFrame(step);
  }
  TU.raf=requestAnimationFrame(step);
  cv.onclick=function(e){var r=cv.getBoundingClientRect(),h=TV.hit(e.clientX-r.left,e.clientY-r.top);if(!h)return;if(h.l>=0&&liftTall()){TU.lift=h.l;TU.tab="lift";sfx("tw_ding");UI.dlgR();return;}towSel(h.f);};
  cv.onkeydown=function(e){var d={ArrowUp:1,ArrowDown:-1,PageUp:5,PageDown:-5}[e.key];if(d){e.preventDefault();towSel(clamp(TU.f+d,1,G.floors));$("twView").focus();}else if(e.key==="Enter"){ACT.towGo(TU.f);}};
}
function towSel(f){TU.f=f;sfx("click");UI.dlgR();if(window.innerWidth<=760)$("productBody").scrollTop=0;}

/* 第一頁：剖面圖和選中的那一層 */
function towSee(){
  return '<div class="tw-see"><div class="tw-info">'+towFloorCard(TU.f)+'</div><div class="tw-pic"><label class="tw-find">找一層樓<input type="search" id="twFind" placeholder="樓層、房間或租客的名字" value="'+esc(TU.find)+'"></label><canvas id="twView" tabindex="0" role="img" aria-label="整棟大樓的剖面圖，用上下鍵選樓層，按 Enter 過去"></canvas></div></div>';
}
function towFloorCard(f){
  var T=G.tow,t=T.ten[f],u=floorUse(f),h="",ks=floorKeys(f).filter(function(k){return G.rooms[k];});
  h+='<div class="tw-head"><b>'+esc(floorName(f))+'</b>'+btn("去這一層","towGo",f,"sm")+'</div>';
  h+='<label class="tw-find">樓層的名字<input type="text" maxlength="12" data-twname="'+f+'" placeholder="例如：研發樓層" value="'+esc(T.nm[f]||"")+'"></label>';
  if(f>1&&liftTall()){var l=[];liftAll().forEach(function(L,i){if(liftStops(L).indexOf(f)>=0)l.push(i+1);});h+='<div class="tw-row">電梯 '+floorCrowd(f)+'</div>'+sub(l.length?"停 "+l.join("、")+" 號電梯":"沒有電梯停這一層，那裡的人產出 −8%");}
  if(t){
    var F=tenFeel(f);h+=item("租客：「"+esc(t.n)+"」",TENANT[t.t].n+"・好處："+TENANT[t.t].g+"・小麻煩："+TENANT[t.t].b,fmtMoney(towRent(f))+"<small>每月</small>")+sub("還有 "+t.left+" 個月到期・心情")+bar(t.hap,100,t.hap>60?"var(--bar-good)":t.hap>30?"var(--bar-info)":"var(--bar-bad,#d2664f)")+(F.length?sub(F.map(function(x){return (x[0]>0?"喜歡：":"不喜歡：")+x[1];}).join("・")):"")+'<div class="btnrow">'+btn("請他們提早搬走","towKick",f,"ghost sm")+'</div>';
  }else if(ks.length)h+=sub(ks.map(function(k){return ROOMS[G.rooms[k].type].name;}).join("、"));
  else if(u==="own")h+=sub(f>TOW_BASE?"空樓層。每月費用只要一半，也可以租給別人。":"還沒有房間。");
  if(f>TOW_BASE&&!t)h+='<div class="mini strong">這一層要做什麼</div>'+kitGrid("towUse",Object.keys(TUSE).map(function(k){var e=k===u?"":useBlock(f,k);return [f+":"+k,"",TUSE[k],e||{own:"放辦公桌和房間",let:"每月大約 "+fmtMoney(floorCost(f)*.016),mech:"維護費 −3%，電梯少壞",ref:"疏散更快，13 樓以上要有",lobby:"可以在這裡換電梯"}[k],(k===u?"on":"")+(e?" off":"")];}),"tw-use");
  if(f>1&&!t&&!G.bd.old){
    var P=T.tpl,free=!ks.length&&["let","mech","ref"].indexOf(u)<0;h+='<div class="mini strong">照抄</div>';
    if(ks.length)h+='<div class="btnrow">'+btn("把這層存成樣板","tplSave",f,"ghost sm")+'</div>';
    if(free){var src=[];for(var g=2;g<=G.floors;g++)if(g!==f&&floorKeys(g).some(function(k){return G.rooms[k];})&&SP.rle(SP.fl[g].B.land)===SP.rle(SP.fl[f].B.land))src.push(g);
      h+=src.length?'<label class="tw-find">從哪一層抄過來<select data-twcopy="'+f+'"><option value="">選一層樓</option>'+src.map(function(g){return '<option value="'+g+'">'+esc(floorName(g))+'（'+fmtMoney(tplCost(floorTpl(g)))+'）</option>';}).join("")+'</select></label>':sub("還沒有大小一樣、而且蓋好的樓層可以抄。");}
    if(P.length)h+=P.map(function(q,i){var e=free?tplBlock(q,f):"這一層要是空的";return item("樣板："+esc(q.n),e?'<span class="bad-t">'+e+'</span>':"",(free&&!e?btn(fmtMoney(tplCost(q)),"tplPaste",i+":"+f,"sm"):"")+btn("刪掉","tplDel",i,"ghost sm"));}).join("");
  }
  return h;
}

/* 第二頁：電梯 */
function towLift(){
  if(!liftTall())return liftCard()+sub("蓋到 5 樓以後，可以裝更多電梯，也可以決定每一台停哪些樓。");
  var A=liftAll(),R=liftAm(),P=liftPm(),t=liftTip(),h="",S=G.lift,mx=liftMax(G.floors);
  if(t)h+='<div class="tw-tip"><b>'+t.t+'</b><small>'+t.d+'</small>'+(t.act?btn(t.act[2],t.act[0],t.act[1],"sm"):"")+'</div>';else h+='<div class="tw-tip good"><b>電梯都很順</b><small>最忙的時候也不用等很久</small></div>';
  h+='<div class="btnrow">'+btn("幫我分區","liftAuto","",S.man?"sm":"ghost sm")+btn("整組搬到別的位置 "+fmtMoney(coreMoveCost()),"towCore","","ghost sm")+'</div>'+sub(S.man?"現在是你自己排的。":"現在會自動分區，人變多也會重新排。");
  A.forEach(function(L,i){
    var open=TU.lift===i,T=liftT(L),r=Math.max(R.l[i],P.l[i]),X=L.down>0?LFAULT[L.x]||{n:"維修中"}:null,c=Math.round(L.c===undefined?100:L.c),b="";
    b+='<button type="button" class="tw-lh" data-act="towLiftSel" data-v="'+i+'" aria-expanded="'+open+'"><span><b>'+(i+1)+" 號電梯</b><small>"+T.n+"・"+L.lv+" 級・停 "+liftRange(L)+'</small></span>'+(X?'<span class="tw-tag bad">'+X.n+"・"+L.down+" 天</span>":crowdTag(r))+'</button>';
    if(open){
      b+='<div class="tw-lb">'+sub("早上 "+Math.round(R.load[i])+" 人要搭，可以載 "+Math.round(R.c[i])+" 人・中午 "+Math.round(P.load[i])+" 人，可以載 "+Math.round(P.c[i])+" 人")+pline0("狀況",c,c+"%")+sub(c<40?"太舊了，很容易壞。升級或改用好一點的保養。":"狀況越差越容易壞。");
      var e=liftUpBlock(i);b+='<div class="btnrow">'+(L.lv<3?btn("升到 "+(L.lv+1)+" 級 "+fmtMoney(LIFT_COST[L.lv+1]),"liftUpI",i,"sm",!!e,e):'<span class="tag">最高級</span>')+(L.fire?'<span class="tag">消防電梯</span>':btn("改成消防電梯 "+fmtMoney(LIFT_FIRE),"liftFire",i,"ghost sm"))+'</div>';
      b+='<div class="mini strong">種類</div>'+kitGrid("liftType",LTYPE_KEYS.map(function(k){return [i+":"+k,"",LTYPE[k].n,LTYPE[k].t+(LTYPE[k].c&&k!==(L.t||"std")?"・"+fmtMoney(LTYPE[k].c):""),k===(L.t||"std")?"on":""];}));
      b+='<div class="mini strong">停哪些樓</div><div class="tw-stops">';var s=liftStops(L);for(var f=1;f<=G.floors;f++)b+='<button type="button" data-act="liftStop" data-v="'+i+":"+f+'" aria-pressed="'+(s.indexOf(f)>=0)+'" class="'+(s.indexOf(f)>=0?"on":"")+'">'+f+'</button>';
      b+='</div><div class="btnrow">'+btn("每層都停","liftStop",i+":all","ghost sm")+btn("只停高樓層","liftStop",i+":hi","ghost sm")+btn("只停低樓層","liftStop",i+":lo","ghost sm")+'</div></div>';
    }
    h+='<div class="tw-lift">'+b+'</div>';
  });
  if(A.length<mx){var q=liftIf(TU.lt),sp=liftSpot(),e2=liftBuyBlock(TU.lt)||sp.why;h+=card("加一台電梯（"+A.length+"/"+mx+"）",kitGrid("towLt",LTYPE_KEYS.map(function(k){return [k,"",LTYPE[k].n,LTYPE[k].t,TU.lt===k?"on":""];}))+'<div class="tw-ba"><span>現在最擠<b>'+pc(q[0])+'</b></span><i>→</i><span>加一台以後<b>'+pc(q[1])+'</b></span></div>'+sub("會裝在樓梯旁邊，每一層都一樣。"+(sp.mv?"擋到的 "+sp.mv+" 件家具會搬走，退一部分的錢。":""))+(e2?sub(e2,"bad-t"):"")+btn("安裝 "+fmtMoney(liftNewCost(TU.lt)),"liftNew","","",!!e2));}
  else h+=sub(G.floors+" 樓的大樓最多 "+mx+" 台。蓋得更高可以再加。");
  h+=card("怎麼調度",kitGrid("liftSet",LMODE_KEYS.map(function(k){return ["mode:"+k,"",LMODE[k].n,LMODE[k].t,(S.mode||"avg")===k?"on":""];}))+kitGrid("liftSet",[["stag:"+(S.stag?0:1),"","錯開上班"+(S.stag?"：開":"：關"),"早上載客量 +15%，大家不好約早上的會，產出 −0.3%",S.stag?"on":""]]));
  h+=card("保養",kitGrid("liftSet",LSVC.map(function(v,k){return ["svc:"+k,"",v.n,v.t,(S.svc||0)===k?"on":""];}))+sub("電費和保養每月 "+fmtMoney(liftMonthly())));
  if(!S.fr){var e3=liftBuyBlock("fr");h+=card("貨梯",sub("送便當、搬家具都走這裡。蓋房間便宜一成。")+(e3?sub(e3,"bad-t"):"")+btn("安裝 "+fmtMoney(liftNewCost("fr")),"liftNew","fr","ghost",!!e3));}
  return h;
}

/* 第三頁：往上蓋 */
function towUp(){
  var T=G.tow,J=T.job,h="",n=G.floors,cap=towCap();
  h+=sub("你的公司現在最高可以蓋到 "+cap+" 樓。"+(cap<TOW_MAX&&G.stage<9?"成為"+STAGES[G.stage+1].name+"以後，可以蓋到 "+TOW_CAP[G.stage+1]+" 樓。":""));
  if(n<TOW_BASE)return h+card("先蓋到 4 樓",sub("1 到 4 樓比較寬，5 樓以上是比較瘦的塔樓。")+btn("加蓋 "+(n+1)+" 樓 "+fmtMoney(FLOORS[n+1].cost),"rentFloor","","",!!floorBlock())+(floorBlock()?sub(floorBlock(),"bad-t"):""));
  if(J){var p=((J.all-J.n)+J.d/J.need)/J.all*100;h+=card("正在蓋 "+(n+1)+" 樓",pline0(TSTEP[towStep()],p,"還有 "+J.n+" 層・大約 "+Math.ceil(J.n*J.need-J.d)+" 天")+sub("下雨會慢一點，颱風天會停工。最上面兩層的圖書館、會議室這類房間，現在會有點吵。"));}
  if(n===TOW_BASE&&!J)h+=card("塔樓的大小",kitGrid("towPlate",TPLATE_KEYS.map(function(k){var S=TPLATE[k],s=towSpot(k);return [k,"",S.n+" "+S.w+"×"+S.h,s.why||S.d+"。5 樓要 "+fmtMoney(floorCost(5,S.w*S.h)),(T.pl&&T.pl.k===k?"on":"")+(s.why?" off":"")];}))+sub("開工以後就不能改了。越高的樓電梯越多，樓梯旁邊記得留空位，可以先放盆栽和沙發。"));
  if(G.stage>=5||Object.keys(T.pre).length)h+=card("準備",TPREP_KEYS.filter(function(k){return k!=="deep"||n>=8;}).map(function(k){var Q=TPREP[k],e=prepBlock(k),d=prepDone(k);return item((d?"✓ ":"")+Q.n,Q.t+(k==="geo"&&d?"：結果是"+TGEO[T.pre.gv||2].n:"")+(d?"":"・"+Q.d+" 天")+(!d&&e&&e.indexOf("還要")===0?"・"+e:!d&&e?'<br><span class="bad-t">'+e+'</span>':""),d||T.pre[k]?"":btn(fmtMoney(towPrepCost(k)),"prepGo",k,"sm",!!e),icBox("hammer"),d?"done":"");}).join(""));
  if(!J&&n<TOW_MAX){
    TU.n=clamp(TU.n,1,Math.min(4,TOW_MAX-n));var q=T.pl?towQuote(TU.n,TU.rush):null,e=towWhy(TU.n)||(q&&G.money<q.c?"資金不足，需要 "+fmtMoney(q.c):"");
    h+=card("開工",kitGrid("towN",[1,2,3,4].filter(function(i){return n+i<=TOW_MAX;}).map(function(i){return [i,"","一次 "+i+" 層","蓋到 "+(n+i)+" 樓"+(i>1?"・便宜 "+Math.round((1-TOW_BULK[i])*100)+"%":""),TU.n===i?"on":""];}))+'<label class="chk"><input type="checkbox" data-act="towRush"'+(TU.rush?" checked":"")+'><span>趕工：快四成，貴 25%，鄰居會生氣</span></label>'+(q?'<div class="statline">'+stat2("價錢",fmtMoney(q.c))+stat2("大約",q.d+" 天")+stat2("每月多付",fmtMoney(towCells()*RENT_CELL[G.stage]*.35*.5*TU.n))+'</div>'+sub("空樓層的月費只算一半，租出去就不用付。"+(towDisc()<1?"建設公司自己蓋，便宜 "+Math.round((1-towDisc())*100)+"%。":"")):"")+(e?sub(e,"bad-t"):"")+'<button class="big-btn" data-act="towStart"'+(e?" disabled":"")+'>開始往上蓋</button>');
  }
  if(n>TOW_BASE||T.pl)h+=card("外牆",kitGrid("towSkin",TSKIN_KEYS.map(function(k){return [k,"",TSKIN[k],"",T.sk===k?"on":""];}))+(G.month===12?'<div class="mini strong">聖誕燈牆</div>'+kitGrid("towXl",["關掉"].concat(TXLIGHT).map(function(t,i){return [i,"",t,"",(T.xl||0)===i?"on":""];})):sub("十二月可以在外牆點亮聖誕燈。")));
  return h;
}

/* 第四頁：出租 */
function towLetTab(){
  var T=G.tow,F=towFree(),h="",l=tens();if(G.floors<=TOW_BASE)return sub("5 樓以上的樓層可以租給別的公司。每個月收租金，那一層的月費也不用付。");
  h+='<div class="statline">'+stat2("租出去",l.length+" 層")+stat2("空著等租客",F.length+" 層")+stat2("每月租金",fmtMoney(towRentAll()))+'</div><label class="chk"><input type="checkbox" data-act="towAuto"'+(T.auto?" checked":"")+'><span>自動招租：每個月幫你選租金最高的</span></label>';
  var em=[];for(var f=TOW_BASE+1;f<=G.floors;f++)if(!T.ten[f]&&floorUse(f)==="own"&&!floorKeys(f).some(function(k){return G.rooms[k];}))em.push(f);
  if(em.length)h+='<div class="btnrow">'+btn("把 "+em.length+" 層空樓層都拿來出租","towLetAll","","sm")+'</div>';
  h+=card("想來租的人",T.off.length?T.off.map(function(o,i){var X=TENANT[o.t],g=F[0];return item("「"+esc(o.n)+"」"+(X.n!==o.n?"・"+X.n:""),"好處："+X.g+"<br>小麻煩："+X.b+"<br>租 "+o.y+" 年",(g?fmtMoney(towRent(g,o))+"<small>每月</small>":"")+(F.length?'<select data-twlet="'+i+'" aria-label="租哪一層"><option value="">租哪一層</option>'+F.map(function(q){return '<option value="'+q+'">'+q+' 樓</option>';}).join("")+'</select>':""),"","tw-off");}).join("")+(F.length?"":sub("要先把樓層的用途改成「出租」。")):sub(F.length?"消息放出去了，下個月會有人來看。":"先把一層樓改成「出租」，就會有人來問。"));
  if(l.length)h+=card("現在的租客",l.map(function(f){var t=T.ten[f],F2=tenFeel(+f);return item(f+" 樓「"+esc(t.n)+"」",TENANT[t.t].n+"・還有 "+t.left+" 個月・心情 "+Math.round(t.hap)+(F2.length&&t.hap<50?"<br>不喜歡："+F2.filter(function(x){return x[0]<0;}).map(function(x){return x[1];}).join("、"):""),fmtMoney(towRent(+f))+"<br>"+btn("看看","towSel",f,"ghost sm"));}).join(""));
  return h;
}

/* 第五頁：頂樓和安全 */
function towRoof(){
  var T=G.tow,m=evacMin(),h="";
  h+=card("頂樓",kitGrid("roofSet",TROOF_KEYS.map(function(k){var R=TROOF[k],e=roofBlock(k);return [k,"",R.n,R.t+"<br>"+(T.roof===k?"現在是這個":e||fmtMoney(R.c)),(T.roof===k?"on":"")+(e&&T.roof!==k?" off":"")];}),"tw-roof")+(T.roof?'<div class="btnrow">'+btn("收起來，退 "+fmtMoney(TROOF[T.roof].c*.7),"roofOff","","ghost sm")+'</div>'+sub("要再往上蓋，得先把頂樓收起來。"+(T.roof==="deck"?"觀景台每月門票大約 "+fmtMoney(roofInc())+"。":"")):sub("一次只能有一個。")));
  h+=card("全部的人走到樓下要幾分鐘",'<div class="tw-ba"><span>大約<b>'+m+' 分鐘</b></span></div>'+sub(m<=12?"很快，大家都知道要怎麼走。":m<=20?"還可以。":"有點久。設避難層、改一台消防電梯、每年辦避難演練，都會變快。")+sub("現在有 "+useCount("ref")+" 層避難層"+(refNeed(G.floors)?"，這棟樓至少要 "+refNeed(G.floors)+" 層":"")+"。13 樓和 25 樓以前，各要多一層。"));
  function row(k,n,t){var have=k==="spr"?T.spr>=G.floors&&G.floors>TOW_BASE:T[k],c=safeCost(k);return item((have?"✓ ":"")+n,t,have?"":btn(fmtMoney(c),"safeBuy",k,"sm",G.floors<=TOW_BASE||G.money<c),"",have?"done":"");}
  h+=card("安全",row("damp","減震器","很高的地方掛一顆很重的球。地震和颱風的損失，因為高樓多出來的部分少一半")+row("spr","灑水器和防煙門","失火的時候，修理費少一半。往上蓋以後，新的樓層要補裝")+row("star","避雷針上的星星","只是一顆星星。十二月會讓大家士氣 +2"));return h;
}

/* ---------- 按鈕 ---------- */
ACT.towOpen=function(v){sfx("tw_door");TU.f=UI.floor||1;towOpenDlg(v||"see");};
ACT.towTab=function(v){TU.tab=v;sfx("click");UI.dlgR();$("productBody").scrollTop=0;};
ACT.towSel=function(f){TU.tab="see";towSel(+f);};
ACT.towGo=function(f){ACT.dlgX();ACT.floor(f);};
ACT.towLiftSel=function(i){TU.lift=TU.lift===+i?-1:+i;sfx("tw_ding");UI.dlgR();};
ACT.towLt=function(t){TU.lt=t;sfx("click");UI.dlgR();};ACT.towN=function(n){TU.n=+n;sfx("click");UI.dlgR();};ACT.towRush=function(){TU.rush=!TU.rush;UI.dlgR();};
ACT.towCore=function(){ACT.dlgX();ACT.coreMove();};
act("towPlate",towPlate,"大小選好了");act("prepGo",prepGo,"開始準備了","build");act("towStart",function(){return towStart(TU.n,TU.rush);},"開工！吊車來了","tw_crane");
act("towUse",function(v){v=v.split(":");return floorUse(+v[0])===v[1]?"":useSet(v[0],v[1]);},"用途改好了");act("towSkin",function(v){if(TSKIN[v])G.tow.sk=v;return "";},"外牆換好了","build");act("towXl",function(v){G.tow.xl=+v;return "";},"燈牆換好了","xm_bell");
act("towAuto",function(){G.tow.auto=G.tow.auto?0:1;return "";});act("towLetAll",function(){for(var f=TOW_BASE+1;f<=G.floors;f++)if(!G.tow.ten[f]&&floorUse(f)==="own"&&!floorKeys(f).some(function(k){return G.rooms[k];}))useSet(f,"let");return "";},"開始招租了");
act("roofSet",function(k){return G.tow.roof===k?"":roofSet(k);},function(k){return TROOF[k].n+"蓋好了";},"fanfare");act("roofOff",roofOff,"頂樓收起來了");act("safeBuy",safeBuy,"裝好了","build");
act("liftAuto",liftAuto,"分區排好了","tw_ding");act("liftUpI",function(i){return liftUpOne(+i);},"電梯升級好了","build");act("liftFire",function(i){return liftFire(+i);},"消防電梯準備好了","build");
act("liftType",function(v){v=v.split(":");return (liftAll()[+v[0]].t||"std")===v[1]?"":liftType(+v[0],v[1]);},"換好了","tw_door");act("liftSet",function(v){v=v.split(":");return liftSet(v[0],v[1]);});
act("liftNew",function(v){return liftAdd(v==="fr"?"fr":TU.lt);},"師傅開始安裝了","build");
act("liftStop",function(v){
  v=v.split(":");var i=+v[0],L=liftAll()[i],s=liftStops(L).slice(),n=G.floors,m=Math.ceil(n/2),a=[],f;if(v[1]==="all"||v[1]==="hi"||v[1]==="lo"){for(f=1;f<=n;f++)if(f===1||v[1]==="all"||(v[1]==="hi"?f>m:f<=m))a.push(f);s=a;}else{f=+v[1];var j=s.indexOf(f);if(j>=0)s.splice(j,1);else s.push(f);}return liftSetStops(i,s);
});
ACT.towKick=function(f){confirmBox("請「"+G.tow.ten[f].n+"」提早搬走？","要賠三個月的租金，一共 "+fmtMoney(towRent(+f)*3)+"。",function(){var e=towKick(f);toast(e||"他們開始打包了");UI.render();if(UI.dlgR&&$("productOverlay").classList.contains("show"))UI.dlgR();});};
act("tplSave",function(f){return tplSave(+f);},"存成樣板了");act("tplPaste",function(v){v=v.split(":");return tplPaste(G.tow.tpl[+v[0]],+v[1]);},"照著樣板蓋好了","build");act("tplDel",function(i){G.tow.tpl.splice(+i,1);return "";});
document.addEventListener("change",function(e){
  var d=e.target.dataset;if(!d||!G||!G.tow)return;function end(m,s){toast(m);sfx(s);memoClear();UI.render();if(UI.dlgR&&$("productOverlay").classList.contains("show"))UI.dlgR();}
  if(d.twname){nameFloor(+d.twname,e.target.value);end("名字改好了","click");}else if(d.twlet&&e.target.value){var x=towLet(+d.twlet,+e.target.value);end(x||"簽好約了",x?"error":"money");}else if(d.twcopy&&e.target.value){var y=tplPaste(floorTpl(+e.target.value),+d.twcopy);end(y||"照著蓋好了",y?"error":"build");}
});
document.addEventListener("input",function(e){
  if(e.target.id!=="twFind"||!G)return;var s=TU.find=e.target.value.trim(),f=0;if(s){for(var i=1;i<=G.floors&&!f;i++){var t=G.tow.ten[i];if(String(i)===s.replace(/[樓fF]/g,"")||(G.tow.nm[i]||"").indexOf(s)>=0||t&&(t.n.indexOf(s)>=0||TENANT[t.t].n.indexOf(s)>=0)||floorKeys(i).some(function(k){return G.rooms[k]&&ROOMS[G.rooms[k].type].name.indexOf(s)>=0;}))f=i;}}
  if(f&&f!==TU.f){TU.f=f;document.querySelector(".tw-info").innerHTML=towFloorCard(f);if(SETTINGS.calm)towArt();}
});

/* ---------- 地圖左上角的樓層按鈕：5 樓以上變成上下鍵 ---------- */
var _tBar=UI.floorBar;UI.floorBar=function(){
  var el=$("floorCtl");if(!el||!G||!G.started||G.floors<5||!G.tow)return _tBar();var f=UI.floor||1,n=G.floors,cp=typeof campOn==="function"&&campOn();
  function b(a,v,t,l,c,d){return '<button data-act="'+a+'" data-v="'+v+'" aria-label="'+l+'" class="'+(c||"")+'"'+(d?" disabled":"")+'>'+t+'</button>';}
  var h=(cp?b("campus","","園區","看園區","camp-b"+(UI.campus?" on":"")):"")+b("floor",Math.min(n,f+1),"▲","上一層","",f>=n)+b("towOpen","see",f+"F",f+" 樓，看整棟大樓",UI.campus?"":"on")+b("floor",Math.max(1,f-1),"▼","下一層","",f<=1)+b("towOpen","see","整棟","看整棟大樓","camp-b");
  el.style.display="";if(el.dataset.h!==h){el.dataset.h=h;el.innerHTML=h;}
};
ACT.floor=function(f){var o=UI.floor||1;f=+f;UI.setFloor(f);sfx(G.floors<5||o===f?"click":Math.abs(o-f)>7?"tw_fast":"tw_ding");UI.render();};
var _tKeys=UI.keys;UI.keys=function(e){
  if((e.key==="PageUp"||e.key==="PageDown")&&G&&G.started&&G.floors>1&&!anyOverlay()&&!UI.campus){var f=clamp((UI.floor||1)+(e.key==="PageUp"?1:-1),1,G.floors);if(f!==UI.floor)ACT.floor(f);return true;}return _tKeys(e);
};
TIPS.push(["tower","可以往上蓋了","你的公司可以蓋 5 樓以上了。到「辦公室 → 樓層」看整棟大樓，先做地質調查。",function(){return towOn()&&G.stage>=5&&G.floors>=TOW_BASE;}],
  ["lifts","電梯有點擠","到「辦公室 → 樓層 → 電梯」，最上面會告訴你現在最值得做的一件事。",function(){return liftTall()&&liftWorst()>1;}],
  ["lease","空樓層可以出租","把 5 樓以上的空樓層改成「出租」，每個月會有租金，樓層月費也不用付。",function(){return towTall();}]);
/* 出租、設備層、避難層：點地圖就看這一層的資料 */
var _tRoomCard=roomCard;roomCard=function(k){var R=SP.reg[k],u=R&&R.f>TOW_BASE&&G.tow?floorUse(R.f):"own";return ["let","mech","ref"].indexOf(u)>=0?'<div class="card insp">'+towFloorCard(R.f)+'</div>':_tRoomCard(k);};
