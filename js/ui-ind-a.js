"use strict";
/* ================= 介面：建造工程、物流快遞、玩具工廠的分頁 =================
   TABX 格式見 ui-inn.js。載入順序要在 ui-inn.js 之後（TABX 已存在），由協調者安排。
   prod/lab/market 是真實畫面：讀 BZ 既有狀態、按鈕用既有 ACT；其餘分頁改名改圖示。 */
TABX.build={proj:{n:"工程案",ic:"hammer"},prod:{n:"工程類型",ic:"land"},lab:{n:"工法與設備",ic:"gear"},market:{n:"營造市場",ic:"chart"},office:{n:"工程行場地",ic:"office"},war:{n:"競標",ic:"swords"},world:{n:"海外工程",ic:"globe"},corp:{n:"建設集團",ic:"tree"},story:{n:"工程故事",ic:"book"}};
TABX.ship={proj:{n:"貨運訂單",ic:"proj"},prod:{n:"配送服務",ic:"truck"},lab:{n:"物流技術",ic:"gear"},market:{n:"物流市場",ic:"chart"},office:{n:"配送站",ic:"office"},war:{n:"搶合約",ic:"swords"},world:{n:"跨境物流",ic:"globe"},corp:{n:"物流集團",ic:"tree"},story:{n:"配送故事",ic:"book"}};
TABX.toy={proj:{n:"玩具訂單",ic:"proj"},prod:{n:"玩具產品線",ic:"toybear"},lab:{n:"玩具研發",ic:"flask"},market:{n:"玩具市場",ic:"chart"},office:{n:"廠房",ic:"office"},war:{n:"通路競爭",ic:"swords"},world:{n:"外銷",ic:"globe"},corp:{n:"玩具集團",ic:"tree"},story:{n:"玩具故事",ic:"book"}};
function a2Wait(L){return !L?card("還沒開始",sub("先從總覽開始這個事業。")):L.open?"":card("還沒開張",sub("先到總覽把需要的空間蓋好，按「開張」。開張之後，這裡就能用了。"));}
function a2Rooms(list){
  return card("專屬空間",list.map(function(t){
    var R=ROOMS[t],n=roomsOf(t).length;
    return item(R.name,R.desc,n?"<b>"+n+" 間</b><br><small>效果 "+Math.round(roomLvSum(t)*100)+"%</small>":"<small>還沒有</small>");
  }).join("")+sub("到「場地」蓋這些空間。空間效果越好，產能、準時率或品質就越好一點。"));
}
function a2Go(t,tab){return '<div class="btnrow">'+btn(t,"sv",tab,"sm")+'</div>';}

/* ================= 建造工程 ================= */
TABX.build.prod.fn=function(){
  var L=v2L("build"),v=views("prod",[["types","工程類型"],["sites","工地現況"]]),c=UI.view.prod;
  if(!L||!L.open)return v+a2Wait(L);
  if(c==="sites"){
    var S=bizProj("build");
    return v+card("工地現況",wxRow()+'<div class="statline">'+stat2("工地",S.length+"/"+siteCapN(L)+" 個")+stat2("安全",Math.round(L.safe))+stat2("保固中",L.war.length+" 件")+'</div>'+
      (S.length?S.map(function(p){var ph=p.site&&WPH[p.site.ph[p.site.cur].k];return item(p.name,(ph?"現在在做："+ph.n+"・":"")+(p.site&&p.site.rainD?"已經因為下雨停了 "+p.site.rainD+" 天":""),p.daysLeft+" 天到期");}).join(""):sub("現在沒有工地。到「工程案」接一件工程。"))+
      pline("安全值",L.safe)+'<div class="btnrow">'+btn("安全訓練 "+fmtMoney(1500*bizScale()),"wkSafe","","ghost sm",L.safe>=95)+'</div>'+
      sub("下雨天戶外工地會停。材料倉庫、工具間和預鑄工法場會讓施工快一點。")+a2Go("去接工程","proj:offer"));
  }
  return v+card("工程類型",CFG.build.goods.map(function(g){return item(g.name,g.d,"");}).join("")+
    bzHead("新合約怎麼計價")+bzPick("wkQ","",WQUOTE.map(function(q,i){return [i,q.name,q.desc];}),L.quote)+
    sub("分期計價每期收錢，總價承包最後一次收一大筆，實報實銷最穩但賺得少。"))+
    card("可以接的工程",CFG.build.contracts.map(function(x){
      return item(x.name,"需要 "+Object.keys(x.need).map(function(o){return OUT_NAME[o]||o;}).join("＋"),L.lv<x.lv?"事業 "+x.lv+" 級":"<small>可以接</small>");
    }).join("")+a2Go("去看工程案","proj:offer"));
};
TABX.build.lab.fn=function(){
  var L=v2L("build"),v=views("lab",[["eq","機具"],["space","工法空間"]]),c=UI.view.lab;
  if(!L||!L.open)return v+a2Wait(L);
  if(c==="space")return v+a2Rooms(["matstore","toolrm","safetrm","designrm","showrm","machrm","prefab"]);
  return v+card("工法與設備",Object.keys(WEQ).map(function(k){var E=WEQ[k];
      return item(E.name,E.desc,L.eq[k]?"有了":btn(fmtMoney(E.cost),"wkEq",k,"sm",L.lv<E.lv||G.money<E.cost,L.lv<E.lv?"事業 "+E.lv+" 級":""));
    }).join("")+sub("機具會讓工地快一點，卡車還能多開一個工地。預鑄工法場的效果最明顯。"))+
    card("工法進度",pline("安全值",L.safe)+pline("客戶評價",L.rv)+
      sub("工安訓練室和工安管理員讓安全值回穩；樣品展示間讓評價慢慢變好。"));
};
TABX.build.market.fn=function(){
  var L=v2L("build"),v=views("market",[["mkt","市場"],["lic","證照"]]),c=UI.view.market;
  if(!L||!L.open)return v+a2Wait(L);
  if(c==="lic")return v+licCard("build",L);
  var m=indM("build");
  return v+card("營造市場",'<div class="statline">'+stat2("材料行情",Math.round((G.biz.steel||1)*100)+"%")+stat2("客戶評價",Math.round(L.rv))+stat2("完成工程",L.built+" 件")+'</div>'+
    pline("安全值",L.safe)+sub("材料行情超過 110% 的時候接總價承包，要小心材料漲價吃掉利潤。材料倉庫可以少一點損耗。")+
    (m&&m.day?sub("這個月完成 "+m.done+" 件，其中準時 "+m.okd+" 件，下雨停工 "+m.rain+" 天。"):""))+
    card("自己開發",sub(L.dev.length?"正在自己蓋 "+L.dev.length+" 個案子。":"買地自己蓋，蓋好賣掉或出租，是後期的大錢。")+
      sub("到「工程案 → 事業」看開發案和土地。")+a2Go("去看事業","proj:biz"));
};

/* ================= 物流快遞 ================= */
TABX.ship.prod.fn=function(){
  var L=v2L("ship"),v=views("prod",[["routes","路線"],["pol","發車方式"]]),c=UI.view.prod;
  if(!L||!L.open)return v+a2Wait(L);
  if(c==="pol"){
    var park=L.v.filter(function(x){return !x.r;}),fc=lgFixCost(L);
    return v+card("發車方式",bzHead("什麼時候發車")+bzPick("lgPol","",n4Opt(LGPOL),L.pol)+
      bzHead("車子的保養")+bzPick("lgFix","",n4Opt(LGFIX,function(x){return "磨損 "+pct(x.w)+"・保養費 "+pct(x.c);}),L.fix)+
      '<div class="btnrow">'+btn("幫我排路線","lgAuto","","sm")+btn("進廠大保養 "+fmtMoney(fc),"lgServ","","ghost sm",G.money<fc||L.v.every(function(x){return x.w<12;}))+'</div>'+
      sub(park.length?"停車場還有 "+park.length+" 台車沒有路線，閒著也在花錢。":"每台車都有路線了。"));
  }
  return v+card("配送服務",wxRow()+'<div class="statline">'+stat2("車",L.v.length+"/"+LGCAP[L.lv])+stat2("準時率",pct(L.ot))+stat2("累計送達",fmtNum(Math.round(L.tot2))+" 件")+'</div>'+
    lgOpen(L).map(function(r){
      var R=ROUTE[r],cc=lgCalc(L,r);
      return item(R.n,R.d+"・每天大約 "+Math.round(cc.D*opsMul())+" 件，一件 $"+R.fee+(cc.n?"・送得完 "+pct(cc.x/Math.max(1,cc.D))+"・準時 "+pct(cc.ot):""),
        cc.n?"一個月約 "+bzM(lgNet(L,r)):"<small>沒有車</small>");
    }).join("")+sub("分揀區、月台、轉運倉儲和調度員，會讓準時率好一點。")+a2Go("去排車和路線","proj:biz"));
};
TABX.ship.lab.fn=function(){
  var L=v2L("ship"),v=views("lab",[["veh","買車"],["space","站內空間"]]),c=UI.view.lab;
  if(!L||!L.open)return v+a2Wait(L);
  if(c==="space")return v+a2Rooms(["sortrm","dockrm","coldrm","retrm","maintrm","drivrm","chargerm","hubrm"]);
  return v+card("物流技術",bzHead("買車")+VEH_KEYS.map(function(t){
      var T=VEH[t],e=lgBlock(t);
      return item(T.n,T.d+"<br>一天 "+T.cap+" 件・固定花費每月 "+fmtMoney(n4Cost(T.run*opsMul())),
        L.lv<T.lv?"事業 "+T.lv+" 級":btn(fmtMoney(lgCost(t)),"lgBuy",t,"sm",!!e,e));
    }).join("")+sub("冷藏車才能跑生鮮路線，電動貨車幾乎不用油錢，聯結車一天送最多。"))+
    card("車況",L.v.map(function(x){return pline(VEH[x.t].n+(x.r?"・"+ROUTE[x.r].n:"・停車場"),x.w,"磨損 "+Math.round(x.w));}).join("")+
      sub("車輛維修角和維修員會讓磨損慢慢回復，充電站讓電動車更省。"));
};
TABX.ship.market.fn=function(){
  var L=v2L("ship"),v=views("market",[["mkt","市場"],["lic","證照"]]),c=UI.view.market;
  if(!L||!L.open)return v+a2Wait(L);
  if(c==="lic")return v+licCard("ship",L);
  var m=indM("ship"),s=lgSeason();
  return v+card("物流市場",'<div class="statline">'+stat2("準時率",pct(L.ot))+stat2("油價",pct(L.fu))+stat2("客戶評價",Math.round(L.rv))+'</div>'+
    pline("準時率",L.ot*100,pct(L.ot))+
    sub(s>1.2?"現在是旺季，包裹特別多。先準備車和人手，爆量最傷準時率。":s<.9?"現在是淡季，包裹比較少。可以把車送去保養，或接企業合約。":"現在包裹量跟平常差不多。")+
    (m&&m.day?sub("這個月送出 "+fmtNum(Math.round(m.x))+" 件，閒置車輛平均每天 "+(m.idle/Math.max(1,m.day)).toFixed(1)+" 台。"):""))+
    card("路線名氣",lgOpen(L).map(function(r){return pline(ROUTE[r].n,clamp((L.nm[r]||1)*50,0,100),"名氣 "+Math.round((L.nm[r]||1)*100)+"%");}).join("")+
      sub("準時，名氣就長，包裹變多；遲到，客人慢慢走。"));
};

/* ================= 玩具工廠 ================= */
TABX.toy.prod.fn=function(){
  var L=v2L("toy"),v=views("prod",[["line","產品線"],["new","設計新玩具"]]),c=UI.view.prod;
  if(!L||!L.open)return v+a2Wait(L);
  if(c==="new"){
    return v+card("設計新玩具",TYK_K.map(function(k){var K=TYK[k];
        return item(K.n,K.d+"・一個大約賣 "+fmtMoney(tyPrice(L,{k:k})),
          L.lv<K.lv?"事業 "+K.lv+" 級":btn("設計","tyDesign",k,"sm",L.t.length>=TYTOY[L.lv]));
      }).join("")+(L.t.length>=TYTOY[L.lv]?sub("同時最多賣 "+TYTOY[L.lv]+" 款，先停掉一款。"):"")+
      sub("選種類之後，到「玩具訂單 → 事業」選主題和特色，請小朋友試玩。")+a2Go("去設計桌","proj:biz"));
  }
  return v+card("玩具產品線",L.t.map(function(t){
      return '<div class="proj"><div class="proj-head"><b>'+tyName(t)+(t.cls?' <span class="tag kp-good">經典款</span>':"")+'</b><span class="price">庫存 '+fmtNum(t.st)+'・上週賣 '+fmtNum(t.wk)+'</span></div>'+
        pline("好玩",t.fun)+pline("安全",t.sf)+
        sub("一個賣 "+fmtMoney(tyPrice(L,t))+"・總共賣了 "+fmtNum(t.sold)+" 個")+
        bzPick("tyPr",t.id+":",[[0,"停產"],[1,"少做"],[2,"一般"],[3,"多做"]],t.pr)+'</div>';
    }).join("")+sub("產線區、模具間和原料倉會讓產量多一點；成品倉滿了產線會停。"));
};
TABX.toy.lab.fn=function(){
  var L=v2L("toy"),v=views("lab",[["line","產線"],["space","廠內空間"]]),c=UI.view.lab;
  if(!L||!L.open)return v+a2Wait(L);
  if(c==="space")return v+a2Rooms(["linerm","finstore","moldrm","qcroom","toyhos","toyshow","rawstore","iprm"]);
  var P=tyPlan(L);
  return v+card("玩具研發",TYST.map(function(s,i){var cost=tyLnCost(L,i);
      return item((i+1)+". "+s.n+(P.btl===i?"（卡在這裡）":""),"忙碌程度 "+pct(P.use[i]),
        L.mac[i]+"/"+TYLN[L.lv]+" 台 "+btn("加一台 "+fmtMoney(cost),"tyLn",i,"sm",L.mac[i]>=TYLN[L.lv]||G.money<cost));
    }).join("")+bzHead("檢查")+bzPick("tyQc","",n4Opt(TYQC),L.qc)+
    sub("現在大約每 1,000 個有 "+Math.round(tyBadRate(L)*1000)+" 個是壞的。品檢室和品檢員會讓壞玩具再少一點。"))+
    (L.lv>=3?card("盲盒",bzHead("抽到隱藏版的機會")+bzPick("tyBox","",n4Opt(TYBOX),L.box)+sub("只影響盲盒公仔。越難抽，賣得越多，名聲也越危險。")):"")+
    card("玩具醫院",sub(L.hos?"開著，正在幫大家修舊玩具。口碑和評價會慢慢變好。":"還沒開。開了之後，名聲和社會形象會慢慢變好。")+
      '<div class="btnrow">'+btn(L.hos?"關掉玩具醫院":"開玩具醫院","tyHos","","sm")+'</div>');
};
TABX.toy.market.fn=function(){
  var L=v2L("toy"),v=views("market",[["mkt","市場"],["lic","證照"]]),c=UI.view.market;
  if(!L||!L.open)return v+a2Wait(L);
  if(c==="lic")return v+licCard("toy",L);
  var m=indM("toy"),stock=sum(L.t,function(t){return t.st;});
  return v+card("玩具市場",'<div class="statline">'+stat2("家長評價",Math.round(L.rv))+stat2("庫存",fmtNum(stock)+"/"+fmtNum(tyStore(L)))+stat2("賣最多的一款",fmtNum(L.top)+" 個")+'</div>'+
    bzHead("一年買氣")+'<div class="bz-months">'+TYSEA.map(function(x,i){return '<div class="'+(i===G.month-1?"on":"")+'"><i style="height:'+Math.round(x*18)+'px"></i><small>'+(i+1)+'</small></div>';}).join("")+'</div>'+
    sub("十二月買氣是平常的兩倍，兒童節也不錯。秋天先把貨做起來放，成品倉要夠大。")+
    (m&&m.day?sub("這個月賣出 "+fmtNum(Math.round(m.sold))+" 個。"):""))+
    card("經典款",L.t.filter(function(t){return t.cls;}).length?L.t.filter(function(t){return t.cls;}).map(function(t){return item(tyName(t),"賣了 "+fmtNum(t.sold)+" 個，還在賣","好玩 "+Math.round(t.fun));}).join(""):sub("還沒有經典款。一款玩具賣很久還在賣，就會變成經典款，不容易過時。"));
};
