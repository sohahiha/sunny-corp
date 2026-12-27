"use strict";
/* ================= 介面擴充：這個月的帳、紅黃綠燈、各行業的新設定 =================
   規則在 sys-real.js 和各行業的檔案，這裡只畫畫面、接按鈕。realCard 由 ui-biz.js 的事業頁呼叫。 */
var RLT={g:"順利",y:"注意",r:"在賠錢"};
function lamp(c,t){return '<span class="rl rl-'+c+'"><i></i>'+(t||RLT[c])+'</span>';}
function bizLamp(k){var L=bizL(k),a=accRows(L.ac),b=accRows(L.acl),n=a.inc.length+a.out.length>1?a.net:b.net;return n<0?"r":accWhy(k)&&BZ[k].why&&BZ[k].why(L)?"y":"g";}
function accLine(x,mx){return '<div class="ac-l"><span>'+x[0]+'</span><i style="width:'+Math.max(2,Math.round(Math.abs(x[1])/mx*100))+'%" class="'+(x[1]>=0?"in":"out")+'"></i><b class="'+(x[1]>=0?"good-t":"bad-t")+'">'+(x[1]>=0?"+":"−")+bzM(Math.abs(x[1]))+'</b></div>';}
/* 這個月的帳：先看前三大花費，其他的收起來 */
function realCard(k,L){
  var last=UI.bzAc==="last",a=accRows(last?L.acl:L.ac),mx=Math.max(1,Math.abs((a.inc[0]||[0,0])[1]),Math.abs((a.out[0]||[0,0])[1])),all=UI.bzAll,o=all?a.out:a.out.slice(0,3),i=all?a.inc:a.inc.slice(0,2),rest=a.inc.length+a.out.length-o.length-i.length,w=accWhy(k);
  return card("這個月的帳",'<div class="ac-top">'+lamp(bizLamp(k))+'<div class="chip-row"><button class="'+(last?"":"on")+'" data-act="bzAc" data-v="now">這個月</button><button class="'+(last?"on":"")+'" data-act="bzAc" data-v="last">上個月</button></div></div>'+
    (a.inc.length||a.out.length?i.map(function(x){return accLine(x,mx);}).join("")+o.map(function(x){return accLine(x,mx);}).join("")+'<div class="ac-l ac-sum"><span>'+(a.net<0?"目前賠":"目前賺")+'</span><i></i><b class="'+(a.net<0?"bad-t":"good-t")+'">'+bzM(Math.abs(a.net))+'</b></div>'+(rest>0||all?'<div class="btnrow">'+btn(all?"收起來":"看全部（還有 "+rest+" 項）","bzAll","","ghost sm")+'</div>':""):sub(last?"上個月還沒有帳。":"這個月還沒有進出帳。"))+
    (w&&!last?'<p class="advice">'+w+'</p>':"")+(realRamp()<1?sub(G.biz.r0?"新的花費正在慢慢加上來，現在算到 "+pct(realRamp())+"。":"剛開張的第一個月，還不用付店租、廣告這些現實的花費。"):""));
}
act("bzAc",function(v){UI.bzAc=v;return "";});act("bzAll",function(){UI.bzAll=!UI.bzAll;return "";});
function bzTog(name,desc,a,v,on){return item(name,desc,'<button class="btn sm '+(on?"":"ghost")+'" data-act="'+a+'" data-v="'+v+'" aria-pressed="'+(on?"true":"false")+'">'+(on?"開":"關")+'</button>');}

/* ---------- 餐飲 ---------- */
function foodMoney(L){
  var m=mkOf("food"),l=L.shops.slice().sort(function(a,b){return (a.nt||0)-(b.nt||0);});
  return card("餐飲每家店的狀況",sub("食材行情 "+Math.round(m*100)+"%・食材佔營業額 "+pct(foodRatio(L)*m*FPREP[L.prep][2]))+bzHead("每天要準備多少")+bzPick("fdPrep","",FPREP.map(function(p,i){return [i,p[0],p[3]];}),L.prep)+
    (l.length?longList("fdS",l,function(s){var i=L.shops.indexOf(s),b=s.b||1,c=!s.a||s.nt>=0?(s.why||b<.9?"y":"g"):"r",d=s.le-G.day;return '<div class="item"><span class="who"><b>'+esc(s.n)+"・"+FSHOP[s.t].name+'</b><small>'+lamp(c,c==="g"?"生意 "+pct(b):s.why||"生意 "+pct(b))+(s.a?"・上週"+(s.nt<0?"賠 ":"賺 ")+fmtMoney(Math.abs(s.nt)):"・剛開幕")+(FREAL[s.t].rent?"・租約剩 "+Math.max(0,Math.ceil(d/28))+" 個月":"")+'</small></span><span class="price">'+btn("收掉","fdClose",i,"ghost sm")+'</span></div>';},6):sub("還沒有店。"))+
    sub("剛開幕會很熱鬧，四週後掉下來，再慢慢養熟。租約沒到期就收，要賠房東店租。"));
}
function foodInfo(L,t){var e=foodEven(t);return "・每月約 "+fmtMoney(shopNet(L,{t:t,b:1,rt:1}))+"<br><span>生意要有 "+pct(e)+" 才會打平"+(e>.85?'<span class="bad-t">（很難賺）</span>':"")+'</span>';}
act("fdPrep",foodPrep);
ACT.fdClose=function(i){var s=bizL("food").shops[+i];if(!s)return;var f=closeFee(s);confirmBox("收掉「"+s.n+"」？","拿回 "+fmtMoney(shopCost(s.t)*.2)+(f?"。租約還沒到期，要賠房東 "+fmtMoney(f):"")+"。",function(){foodClose(+i);memoClear();toast("收掉一家店");UI.render();});};

/* ---------- 電商 ---------- */
function shopMore(L){
  if(L.st!=="plan"&&L.st!=="sell")return "";var c=shopAdCost(L,L.ad);
  return card("選物訂價和廣告",L.goods.map(function(g,i){var u=shopUnit(L,g);return bzHead(g.n+"（"+SKIND[g.k].name+"・每賣一件大約"+(u<0?"賠":"賺")+" $"+Math.abs(Math.round(u))+"）")+bzPick("shPr",i+":",SPR.map(function(p,j){return [j,p[0],"賣出 ×"+p[2]];}),g.pr);}).join("")+
    bzHead("廣告（這個月的廣告行情 "+Math.round(adsPx()*100)+"%）")+bzPick("shAd","",SAD.map(function(a,i){return [i,a[0],a[1]?"約 "+fmtMoney(shopAdCost(L,i)):"賣出 ×"+a[2]];}),L.ad)+
    sub("賣價以 $100 計。每一件還要付平台抽成 8%、運費 $6，賣掉之前每週還有倉庫錢；被退貨要再花 $12 整理，七成能再賣。衣服最常退貨，家電壓的錢最多。"));
}
act("shPr",function(v){var a=v.split(":");return shopPrice(+a[0],a[1]);});act("shAd",shopAd);

/* ---------- 教育 ---------- */
function eduMore(L,s,n){
  var st=+bf("est",0),N=eduStars(),sz=eduSize(L,n),d=Math.round(eduCome(L,s,L.how,st)),ev=eduEven({s:s,n:n,star:st,how:L.how});
  return bzHead("怎麼招生")+bzPick("edHow","",EHOW.map(function(h,i){return [i,h[0],h[1]];}),L.how)+
    bzTog("請名師來教","學費多 "+pct(eduStarM(s)-1)+"・要有能力 "+EREAL.starSk+" 以上的現場人員（現在 "+N+" 位）・名師可能被挖角","bfs","est:"+(st?0:1),st)+
    '<div class="spec-detail">大約會來 <b>'+Math.min(sz,d)+'</b> 人，坐到 <b>'+ev+'</b> 人才會打平。'+(Math.min(sz,d)<ev?'<br><span class="con">很可能會賠錢，換一門課看看。</span>':"")+'</div>';
}
function eduTag(L,k){var p=eduPop(L,k);return p>=1.15?" ♥":p<=.85?"（冷門）":"";}
act("edHow",eduHow);

/* ---------- 活動 ---------- */
function eventMore(p){
  var dis=p.phase==="show";
  return bzHead("場地")+bzPick("evVen",p.id+":",EVEN.map(function(v,i){return [i,v[0],v[1],dis];}),p.ven==null?1:p.ven)+bzTog("買活動保險","花報酬的 2%，出狀況時賠六成","evIns",p.id,p.ins)+
    (p.perm>G.day?'<p class="advice warn">路權還在辦，剩 '+(p.perm-G.day)+' 天。在那之前開場可能會被罰。</p>':"")+(p.wait?'<p class="advice warn">因為颱風延期，'+Math.max(0,p.wait-G.day)+' 天後開場。</p>':"")+(p.tk!=null&&p.own?pline("賣票",Math.min(100,p.tk*100),pct(p.tk)):"");
}
act("evVen",function(v){var a=v.split(":");return evVenue(+a[0],+a[1]);});act("evIns",function(v){return evInsure(+v);});

/* ---------- 顧問 ---------- */
function conFeeRow(p,L){return bzHead("怎麼收費")+bzPick("conFee",(p?p.id:0)+":",CFEE.map(function(f,i){return [i,f[0],f[1]];}),p?p.pz.fee||0:L.fee);}
function conMore(L){
  return card("企業顧問陪客戶改善",(L.fol.length?L.fol.map(function(f){return '<div class="item"><span class="who"><b>'+esc(f.c)+'</b><small>第 '+f.w+"／8 週・每週 "+fmtMoney(f.f)+"・生意 "+(f.g>=0?"+":"−")+Math.abs(Math.round(f.g))+'%'+(f.say?"<br>"+f.say:"")+'</small>'+bar(f.w,8,"var(--bar-info)")+'</span></div>';}).join(""):sub("報告交出去之後，有些客戶會請你留下來陪他改。最後生意好了 12% 以上，就是成功案例。"))+
    sub("成功案例 "+L.cases+" 個，每一個讓之後的報酬 +1%（最多 +10%）")+conFeeRow(null,L)+sub("這裡選的是新案子的預設，每件案子也可以個別改。"));
}
act("conFee",function(v){var a=v.split(":");return conFee(+a[0],+a[1]);});

/* ---------- 影視 ---------- */
function castRow(L){var c=+bf("fc",1);return bzHead("卡司")+bzPick("bfs","fc:",FCAST.map(function(x,i){return [i,x.name,["成本 −5%","穩穩的","成本 +25%","不用片酬"][i],!castOk(i)];}),castOk(c)?c:1)+sub(FCAST[castOk(c)?c:1].d);}
function filmMore(L){return L.lib>0?sub("片庫裡的老片，每月還會收到 "+fmtMoney(L.lib)+"。"):"";}

/* ---------- 資安 ---------- */
function cyMore(L){
  return card("資安平常做什麼",(cyTired(L)?'<p class="advice bad">待命的人連續 '+L.dw+' 週沒有輪休，出事時容易失手。</p>':"")+CYW.map(function(w,i){return bzStep(w[0],w[1],"cyWork",i+":-10",i+":10",L.wk[i]+"%",L.wk[i]<=0,L.wk[i]>=100);}).join("")+
    '<div class="btnrow">'+btn(L.rest>0?"輪休中":"這週讓大家輪休","cyRest","","ghost sm",L.rest>0)+btn("辦一次演練 "+fmtMoney(bizUnit()),"cyDrill","","ghost sm",G.day-L.drD<336)+'</div>'+sub("演練一年一次，成功的話，下次真的出事每一步都多一成把握。"+(L.dr?"<b>（已經準備好了）</b>":""))+
    bzHead("新客戶簽哪一種約")+bzPick("cyTier","",CYL.map(function(t,i){return [i,t.name,"月費 ×"+t.m,i===2&&L.lv<3];}),L.tier)+sub(CYL[L.tier].d));
}
function cyCli(L,c){var i=L.cl.indexOf(c),k=c.sc<40?"r":c.sc<60?"y":"g";return '<div class="item"><span class="who"><b>'+esc(c.c)+'</b><small>每月 '+fmtMoney(c.f)+"・"+lamp(k,"安全 "+Math.round(c.sc)+" 分")+"・"+CYL[c.t].name+(c.wv?"・簽過切結書":"")+'</small>'+pline("放心",c.s)+(c.sc<60?'<span class="btnrow">'+btn("幫他更新 "+fmtMoney(cyFixCost(c)),"cyFix",i,"ghost sm")+(c.wv?"":btn("請他簽切結書","cyWaive",i,"ghost sm"))+'</span>':"")+'</span></div>';}
act("cyWork",function(v){var a=v.split(":");return cyWork(+a[0],+a[1]);});act("cyRest",cyRest,"大家終於可以好好睡一覺","good");act("cyDrill",cyDrill);act("cyTier",function(v){return cyTier(+v);});act("cyFix",function(v){return cyFix(+v);},"更新好了","good");act("cyWaive",function(v){return cyWaive(+v);},"他簽名了");

/* ---------- 建造 ---------- */
function siteMore(p,L){
  var X=p.site,h=X.per>0?'<p class="advice warn">在等執照，還有 '+X.per+' 天才能動工。</p>':"",u=Object.keys(X.sub||{}).filter(function(i){return X.ph[i].d<X.ph[i].n-1e-6;});
  h+=u.map(function(i){var s=X.sub[i];return sub(WPH[X.ph[i].k].name+"包給"+WSUB[s.k].name+"師傅"+(s.w>0?"，"+s.w+" 天後進場":s.late>0?'<span class="warn-t">，今天還沒出現</span>':"，正在做"));}).join("");
  if(X.bill)h+=sub("已經收了 "+X.bill+" 期工程款。");var i=X.cur,x=X.ph[i];
  if(!X.per&&x&&x.d<x.n-1e-6&&!X.sub[i]&&phOpen(p,i))h+=bzHead("把「"+WPH[x.k].name+"」包給別人做")+'<div class="btnrow">'+WSUB.map(function(w,j){return btn(w.name+" "+fmtMoney(subPay(p,i,j)),"wkSub",p.id+":"+i+":"+j,"ghost sm",G.money<subPay(p,i,j)||!!w.need&&L.subN<w.need,w.d);}).join("")+'</div>'+sub("便宜的：品質 −5，可能晚到。熟識的：合作 3 次後才有。名師傅：品質 +6，要等一週。");
  return h;
}
function bzLand(L){
  if(L.lv<4)return "";function row(q,i,mine){return item(q.n+(q.big?"（大塊）":""),"房子收入 ×"+q.s.toFixed(2)+(q.pr?"・要先整地 "+q.pr+" 天":""),mine?btn("賣掉 "+fmtMoney(q.v*.95),"wkLandS",i,"ghost sm"):btn(fmtMoney(q.v),"wkLand",i,"sm",G.money<q.v||L.land.length>=4));}
  return card("建造土地",(L.land.length?bzHead("手上的地")+L.land.map(function(q,i){return row(q,i,1);}).join("")+sub("每月利息 "+fmtMoney(sum(L.land,function(q){return q.v;})*WLAND.int)+"，地價每季會變。"):"")+bzHead("這一季可以買的地")+(L.lot.length?L.lot.map(function(q,i){return row(q,i,0);}).join(""):sub("都賣掉了，下一季再來看。"))+sub("沒有先買地也可以動工，會自動買這一季最便宜的那塊。"));
}
act("wkSub",function(v){var a=v.split(":");return workSub(+a[0],+a[1],+a[2]);},"師傅答應了","good");act("wkLand",function(v){return landBuy(+v);},"這塊地是你的了","deal");act("wkLandS",function(v){return landSell(+v);},"土地賣掉了");

/* ---------- 網紅 ---------- */
function artMore(a){
  if(a.v||a.fans<TTEAM&&!a.br&&!a.team)return "";
  return (a.fans>=TTEAM||a.team?bzTog("專屬剪輯","每月 "+fmtMoney(teamPay(a))+"・拍片花費少四成，心力掉得慢","taTeam",a.id,a.team):"")+(a.br?sub("聯名商品正在賣，每月都有收入。"):"");
}
act("taTeam",function(v){return artTeam(+v);});

/* ---------- AI ---------- */
function aiFmRow(L){return bzHead("怎麼收費（現在的客戶也一起換）")+bzPick("aiFm","",AFEE.map(function(f,i){return [i,f.name,"",!!f.lv&&L.lv<f.lv];}),L.fm)+sub(AFEE[L.fm].d);}
act("aiFm",function(v){return aiFm(+v);});

/* ---------- 電競 ---------- */
function esMore(L){
  return card("電競教練和贊助",(L.req?'<p class="advice">贊助商希望：'+EREQ[L.req].name+(L.req==="film"?"（"+Math.min(3,L.str)+"/3）":"")+'</p>':"")+sub("贊助現在是平常的 "+pct(L.spm)+"・選手薪水是平常的 "+pct(L.wm))+bzHead("請教練（每月 "+fmtMoney(esCoachPay(L))+"）")+
    bzPick("esCoach","",Object.keys(ECOA).map(function(k){return [k,ECOA[k].name,ECOA[k].d];}),L.coach)+(L.coach?sub("再按一次就是不續約。"):"")+
    (L.mk.length?bzHead("轉會市場（這兩週）")+L.mk.map(function(p){return item(esc(p.n)+"・"+p.age+" 歲","實力 "+p.sk,btn(fmtMoney(p.pr),"esBuy",p.id,"sm",G.money<p.pr||L.pl.length>=9));}).join(""):sub("1 月和 7 月開賽前兩週，可以買賣選手。")));
}
function esTag(L,p){return "・"+p.age+" 歲"+(p.inj>0?'<span class="bad-t">・手受傷，休息 '+p.inj+' 週</span>':"");}
act("esCoach",esCoach);act("esBuy",function(v){return esBuy(+v);},"新選手加入！","deal");act("esSell",function(v){return esSell(+v);},"他說會回來看大家");

/* ---------- 旅宿 ---------- */
function innMore(L){
  var s=innShare(L);return card("旅宿的客人從哪來",(L.reno>0?'<p class="advice warn">裝修中，還有 '+L.reno+' 週，三分之一的房間不能住。</p>':"")+
    bzTog("上訂房網站","現在有 "+pct(s)+" 的客人從那裡來，抽 15%。關掉會少很多客人。","inSet","ota:"+(L.ota?0:1),L.ota)+bzTog("接旅行團","填滿平日的空房，房價八折，評價 −2","inSet","grp:"+(L.grp?0:1),L.grp)+
    bzTog("不能免費取消","比較少人臨時不來，但訂房少一成，評價 −3","inSet","cx:"+(L.cx?0:1),L.cx)+bzTog("多賣一點房間","怕有人不來，多賣 6%。客滿時可能會有人沒房間住","inSet","ob:"+(L.ob?0:1),L.ob)+
    bzHead("早餐")+bzPick("inSet","brk:",INB.map(function(b,i){return [i,b[0],i?"房價 +"+pct(b[1])+"・評價 +"+b[3]:"最省"];}),L.brk)+sub((bizL("food")?"自己有餐飲線，早餐食材便宜 25%。":"")+"評價越好，直接找你訂的人越多，就不用被抽成。"));
}
act("inSet",function(v){var a=v.split(":");return innSet(a[0],+a[1]);});

/* ---------- 第一次遇到的提示 ---------- */
TIPS.push(["real1","先看這個月的帳","「專案 → 事業」有「這個月的帳」：錢從哪裡來、花到哪裡去，一眼就看得到。",function(){return bizKeys().length>0&&realRamp()>0;}],
  ["real2","有一家店在賠錢","賠錢不一定是壞事，剛開的店要養。但是連續賠很多週，就可以考慮辦活動或收掉。",function(){var L=bizL("food");return !!L&&L.shops.some(function(s){return s.nt<0&&s.ls>=2;});}],
  ["real3","商品可以改價錢","賣得慢就打折或加廣告，賣得快就漲價。每一樣都可以分開改。",function(){var L=bizL("shop");return !!L&&L.st==="sell"&&L.wk>=2&&realRamp()>0;}],
  ["real4","先招生，再開課","新班要招生兩週才會上課。人太少會賠錢，可以合班或取消。",function(){var L=bizL("edu");return !!L&&L.cls.some(function(c){return c.rec>0;});}],
  ["real5","工序可以包給別人","人手不夠時，把一道工序包給下包商。便宜的不一定準時。",function(){return !!bizL("build")&&bizProj("build").some(function(p){return p.site&&p.size>=1;});}],
  ["real6","有客戶說「再等等」","有些尾款會晚一點才收到。拖第二次的時候，你可以決定要慢慢催、打折還是請法務。",function(){return G.recv.some(function(r){return r.n;});}]);
