"use strict";
/* ================= 介面：行業專屬玩法（旅宿、餐飲、農場） =================
   規則在 sys-ind.js、sys-inn2.js、sys-food2.js、sys-farm2.js，這裡只畫畫面、接按鈕。
   只有 L.v2=1 的公司會走到這裡，舊存檔看到的還是原本的卡片。
   內容：開張準備、空間、證照、三個行業的經營畫面、開軟體事業線、一步一步教我蓋房間、開局說明。 */
NEW_IND.forEach(function(k){
  CFG[k].roles.forEach(function(x){if(x.hue)PX.ROLE_HUE[x.id]=x.hue;if(!x.name)return;OUT_NAME[x.out]=x.outName;OUT_COLOR[x.out]=x.color;PX.ALIAS[x.out]=x.ic;});
  CFG[k].tutorial.tips.forEach(function(x){if(!x.when)return;TIPS.push([x.id,x.t,x.x,x.when]);CFG_TIP[x.id]=k;});
});
PX.HEAD.unshift([/^開張準備/,"flag"],[/^空間・/,"hammer"],[/^證照/,"book"],[/^昨晚的客房/,"bed"],[/^昨天的兩個尖峰/,"dish"],[/^客房一覽/,"bed"],[/^早餐與訂房/,"bell"],[/^人手和價位/,"staff"],[/^分店/,"dish"],[/^軟體設計事業線/,"gear"]);
/* 說明文字要不要用新玩法的版本：開局畫面一律用新的；進行中的公司看它自己是哪一種 */
function guNew(k){return !!CFG_NEW[k]&&(!G||!!G.demo||!G.started||!!v2L(k)||$("startOverlay").classList.contains("show"));}

noSoft=function(){return !!v2co()&&!swOn();};
seatQuiet=function(){var L=v2L(v2co());return !!L&&!L.open;};
TIPS.push(["seat2","有人沒有工作的位置","每種職位要站在自己的工作台：接待在櫃台、廚師在爐台。按「排座位」會自動找位置，不夠就再蓋一間那種房間。",function(){return !!v2co()&&!seatQuiet()&&seatNeed().length>0;}]);

/* ================= 開張準備 ================= */
function indNext(k){return indSteps(k).filter(function(x){return !x.ok;})[0]||null;}
function indStepCost(x){return x.s.i?BD.ITEMS[x.s.i].cost*(x.n-x.have):indCost(x.s.r)*(x.n-x.have);}
function openCard(k){
  var L=v2L(k);if(!L||L.open)return "";var l=indSteps(k),e=indOpenBlock(k);
  return card("開張準備",sub("時間還沒開始走。先把下面的空間蓋好，再按「開張」。")+l.map(function(x,i){
    return '<div class="proj"><div class="proj-head"><b>'+(x.ok?"✓ ":(i+1)+". ")+x.s.t+(x.n>1?"（"+x.have+"/"+x.n+"）":"")+'</b><span class="price">'+(x.ok?"完成":(x.s.skip?"可以晚點做":"約 "+fmtMoney(indStepCost(x))))+'</span></div>'+
      (x.ok?"":sub(x.s.d)+'<div class="btnrow">'+btn("帶我自己蓋","indTeach",i,"sm")+btn(x.n-x.have>1?"直接幫我蓋 "+(x.n-x.have)+(x.s.i?" 塊":" 間"):"直接幫我蓋","indAuto",i,"ghost sm")+'</div>')+'</div>';}).join("")+
    '<button class="big-btn" data-act="indOpen"'+(e?" disabled":"")+'>開張</button>'+(e?sub(e+"。"):""),"hot");
}
ACT.indAuto=function(i){
  var k=v2co(),x=indSteps(k)[+i],e="",n=0;if(!x||x.ok)return;
  if(x.s.i)e=autoItem(x.s.i,x.n-x.have);else for(var j=x.have;j<x.n&&!e;j++){e=autoRoom(x.s.r);if(!e)n++;}
  memoClear();if(e){toast(e);sfx("error");}else{toast((x.s.i?BD.ITEMS[x.s.i].name:ROOMS[x.s.r].name)+"蓋好了");sfx("build");}PX.flyFit();UI.render();UI.hud();UI.tip();
};
ACT.indOpen=function(){var k=v2co(),e=indOpen(k);memoClear();if(e){toast(e);sfx("error");return;}G.paused=false;toast("開張了！第一批客人快來了");UI.tipId=null;UI.bz=k;UI.tip();ACT.sv("proj:biz");UI.hud();};
ACT.indTeach=function(i){
  var k=v2co(),x=indSteps(k)[+i];if(!x)return;sfx("click");TUT.STEP.r=x.s.i?TUT.itemSteps(x.s.i,x.n-x.have):TUT.roomSteps(x.s.r);TUT.END.r=x.s.i?"放好了！按「完成」回到遊戲。":ROOMS[x.s.r].name+"蓋好了！按「完成」回到遊戲，看下一步。";TUT.BYE.r="做得很好，看看下一步";TUT.start("r");
};
ACT.indHide=function(){UI.opHide=1;sfx("click");$("tipBox").style.display="none";$("tipBox").classList.remove("tut");toast("要再看，到「專案 → 事業」");};
/* 還沒開張時，地圖角落一直有這個小框 */
function openTip(){
  var k=v2co(),el=$("tipBox"),x=indNext(k),l=indSteps(k),n=l.filter(function(q){return q.ok;}).length,e=indOpenBlock(k),h;
  if(UI.opHide||BM.on||anyOverlay()){if(el.classList.contains("op")){el.style.display="none";el.classList.remove("op");}return;}
  h='<small class="tut-n">開張準備 '+n+" / "+l.length+'</small><b>'+(x?x.s.t:"都準備好了")+'</b><p>'+(x?x.s.d+(x.n>1?"（"+x.have+"/"+x.n+"）":""):"按「開張」，時間就會開始走。")+'</p><div class="btnrow">'+
    (e?"":btn("開張","indOpen","","sm"))+(x?btn("帶我自己蓋","indTeach",l.indexOf(l.filter(function(q){return !q.ok;})[0]),e?"sm":"ghost sm")+btn("直接幫我蓋","indAuto",l.indexOf(l.filter(function(q){return !q.ok;})[0]),"ghost sm"):"")+btn("先收起來","indHide","","ghost sm")+'</div>';
  if(UI.opHtml!==h||!el.classList.contains("op")){UI.opHtml=h;el.innerHTML=h;}el.classList.add("op");el.style.display="block";
}
var _idTip=UI.tip;UI.tip=function(){
  var L=v2L(v2co()),el=$("tipBox");if(!TUT.c&&L&&G.started&&!G.over&&!L.open){openTip();return;}
  if(el&&el.classList.contains("op")){el.classList.remove("op");el.style.display="none";UI.opHtml="";UI.tipId=null;}_idTip();
};
var _idLoad=UI.afterLoad;UI.afterLoad=function(){UI.opHide=0;UI.opHtml="";_idLoad();};
var _idToast=startToast;startToast=function(){UI.opHide=0;UI.opHtml="";UI.bz=null;return v2co()?"歡迎來到「"+G.name+"」！先蓋好需要的空間，再開張":_idToast();};

/* ================= 一步一步教我蓋房間（接在 ui-tutor.js 的教學後面） ================= */
TUT.typed=function(t){return PLOT_KEYS.filter(function(k){return G.rooms[k]&&G.rooms[k].type===t;}).length;};
/* 建議的位置：跟「直接幫我蓋」用同一套找法 */
TUT.place=function(t){
  if(TUT.pl&&TUT.pk===SP.ver)return TUT.pl;var d=indRoom(t).dim,F=SP.fl[1],b=TUT.pl;TUT.pk=SP.ver;
  if(b&&TUT.left(b).length>1&&!F.D.id[b.y*BD.W+b.x])return b;var q=indSpots(d[0],d[1],1)[0];return TUT.pl=q?{x:q[1],y:q[2],w:d[0],h:d[1]}:null;
};
/* 還沒有用途、而且夠大的房間；free 是已經有門的那一間；small 是太小的那間有幾格 */
TUT.big=function(t){return floorKeys(1).filter(function(k){return !SP.reg[k].hall&&!G.rooms[k]&&!roomFit(k,t);});};
TUT.free=function(t){return TUT.big(t).filter(function(k){return SP.reg[k].r.doors.length;}).pop()||"";};
TUT.small=function(t){var k=floorKeys(1).filter(function(k){return !SP.reg[k].hall&&!G.rooms[k]&&roomFit(k,t);}).pop();return k?SP.reg[k].n:0;};
TUT.roomSteps=function(t){
  var N=ROOMS[t].name,q=RNEED[t].min;TUT.pl=null;TUT.pk="";
  return [{t:"圍出"+N,tool:"box",tn:"圍房間",d:function(){var s=TUT.small(t);return s?"剛剛那間只有 "+s+" 格，太小了。按上面的「復原」，再照亮點圍一次。":"從左上的亮點按住，拖到右下的亮點再放開。至少要 "+q[0]+" 格，蓋在別的地方也可以。";},ok:function(n,b){return TUT.big(t).length>0||TUT.typed(t)>b["t:"+t];},mark:function(){var b=TUT.place(t);return b?{rect:b}:null;}},
    {t:"裝一扇門",tool:"door",tn:"裝門",d:"點牆上閃爍的位置。客人和同事都要從門進出。",ok:function(n,b){return !!TUT.free(t)||TUT.typed(t)>b["t:"+t];},mark:function(){var e=TUT.door(TUT.big(t)[0]);return e?{edge:e}:null;}},
    {t:"設成"+N,tool:null,d:"按下面的按鈕，會把必要的家具一起擺好。也可以自己點房間，選「"+N+"」。",ok:function(n,b){return TUT.typed(t)>b["t:"+t];},mark:function(){return null;},
      go:function(){var k=TUT.free(t);return k?btn("這間當"+N+"（"+fmtMoney(roomCost(t,1)+needCost(k,t))+"）","tutUse",k+":"+t,"sm",!!canBuildRoom(k,t)):"";}}];
};
TUT.itemSteps=function(id,n){
  var T=BD.ITEMS[id],o=[];TUT.pl=null;function step(i){return {t:"放"+T.name+(n>1?"（"+(i+1)+"/"+n+"）":""),tool:id,tn:T.name,d:"點空地上閃爍的位置。"+(T.w*T.h>1?"一個是 "+T.w+"×"+T.h+" 格。":""),ok:function(x,b){return indItem(id)>b["i:"+id]+i;},mark:function(){var s=TUT.outSpot(id);return s?{item:{t:id,x:s[0],y:s[1],r:0}}:null;}};}
  for(var i=0;i<n;i++)o.push(step(i));return o;
};
TUT.outSpot=function(id){for(var y=0;y<BD.STREET;y++)for(var x=0;x<BD.W;x++)if(SP.fl[1].B.land[y*BD.W+x]&&SP.plan(1,"item",id,x,y,0).ok)return [x,y];return null;};
ACT.tutUse=function(v){var a=v.split(":");UI.autoF=true;ACT.buildRoom(a[0]+":"+a[1]);TUT.show();};
var _idNow=TUT.now;TUT.now=function(){var o=_idNow(),k=v2co();if(k){CFG[k].rooms.forEach(function(x){o["t:"+x.id]=TUT.typed(x.id);});CFG[k].tutorial.build.forEach(function(s){if(s.i)o["i:"+s.i]=indItem(s.i);});}return o;};

/* ================= 空間：有什麼、缺什麼、再蓋一間 ================= */
function spaceRow(k,x){
  var t=x.id,R=ROOMS[t],l=PLOT_KEYS.filter(function(q){return G.rooms[q]&&G.rooms[q].type===t;}),bad=l.filter(function(q){return G.rooms[q].build||roomMiss(q,t).length||roomShut(q);}),c=indCost(t),lock=R.stage>G.stage;
  if(lock&&!l.length)return item(R.name,R.desc,STAGES[R.stage].name,icBox(R.ic,R.tone));
  return item(R.name+(l.length?" ×"+l.length:""),R.desc+(bad.length?'<br><span class="bad-t">'+bad.length+" 間還不能用："+(G.rooms[bad[0]].build?"裝修中":roomShut(bad[0])||"缺"+missText(roomMiss(bad[0],t)))+'</span>':""),(l.length?btn("去看看","focusRoom",(bad[0]||l[l.length-1]),"ghost sm"):"")+btn("幫我蓋 "+bzM(c),"indMore",t,"sm",G.money<c),icBox(R.ic,R.tone));
}
function spaceCard(k){
  var l=CFG[k].rooms.filter(function(x){return x.name;}),it={farm:["field","tractor","sprnk"],inn:["parkc"]}[k]||[];
  return card("空間・"+CFG[k].info.name,l.map(function(x){return spaceRow(k,x);}).join("")+(it.length?bzHead("室外")+it.map(function(id){var T=BD.ITEMS[id],n=indItem(id);return item(T.name+(n?" ×"+n:""),({field:"一塊是 3×2 格，種露天作物",tractor:"田長得更快，要的農夫比較少",sprnk:"不下雨的時候，作物也長得快",parkc:"開車來的客人有地方停"})[id],btn("放一個 "+bzM(T.cost),"indPut",id,"sm",G.money<T.cost),'<span class="pic" style="width:46px">'+PX.furnImg(id,44,30)+'</span>');}).join(""):"")+
    '<div class="btnrow">'+btn("自己動手蓋","buildOn","box","ghost sm")+btn("買旁邊的地","buildOn","land","ghost sm")+'</div>'+sub("「幫我蓋」會自己找空地、圍牆、裝門、擺好必要的家具。想要更好的房間，點房間看還能加什麼。"));
}
ACT.indMore=function(t){var e=autoRoom(t);memoClear();if(e){toast(e);sfx("error");}else{toast(ROOMS[t].name+(v2L(v2co()).open?"開始裝修了，三天後可以用":"蓋好了"));sfx("build");}UI.render();UI.hud();};
ACT.indPut=function(id){var e=autoItem(id,1);memoClear();if(e){toast(e);sfx("error");}else{toast(BD.ITEMS[id].name+"放好了");sfx("build");}UI.render();UI.hud();};

/* ================= 證照 ================= */
function licCard(k,L){
  return card("證照",CFG[k].licenses.map(function(x){
    var e=licBlock(x.id);return item(x.name,x.gives,L.lic[x.id]?'<span class="tag kp-good">有了</span>':L.licW[x.id]?"審查中<br><small>還有 "+Math.max(1,L.licW[x.id]-G.day)+" 天</small>":btn(fmtMoney(x.cost),"licGo",x.id,"sm",!!e,e)+(e&&e!=="資金不足"?"<br><small>"+e+"</small>":""));}).join("")+sub("付錢之後等幾天就好，沒有表要填。稽查的人偶爾會來看看。"));
}
act("licGo",licGo,"送出申請了","good");

/* ================= 旅宿 ================= */
var UI2={};
var INW={dirty:["還沒打掃完","多找一位房務人員"],full:["全部住滿","可以漲一點價，或再蓋客房"],low:["淡季","降價，或多接幾張團體訂單"],storm:["颱風天","很多人取消"],guest:["客人還不夠多","看看房價和評價"],room:["沒有客房","先蓋客房"]};
UI2.inn=function(L){
  var t=L.tn,l=innAll(),cap=innCapL(),pk=innPeak(),cl=innClean(),h;
  h=card("昨晚的客房",(t?'<div class="statline">'+stat2("賣出",t.sold+"/"+t.all+" 間")+stat2("房租收入",bzM(t.rev))+stat2("還沒打掃",t.dirty+" 間")+'</div>'+(t.ord?sub("其中 "+t.ord+" 間是團體訂單，錢在訂金和尾款裡，不算在房租收入。"):"")+'<div class="in-doors">'+innKeys().map(function(k,i){var s=ihOrdKeys().indexOf(k)>=0?"o":L.dk.indexOf(k)>=0?"d":L.oc.indexOf(k)>=0?"s":"e";return '<button type="button" class="in-room in-'+s+'" data-act="focusRoom" data-v="'+k+'" title="'+(i+1)+" 號房・"+innGrade(k).name+"・"+({d:"還沒打掃",s:"有人住",e:"空房",o:"團體訂單"})[s]+'"><i></i>'+(i+1)+'</button>';}).join("")+'</div>'+sub('<span class="in-k in-s"></span>散客　<span class="in-k in-o"></span>團體訂單　<span class="in-k in-e"></span>空房　<span class="in-k in-d"></span>還沒打掃')+'<p class="advice">'+INW[t.why][0]+"。"+INW[t.why][1]+'。</p>':sub("今晚就會有第一批客人。"))+
    pline("評價",L.rv)+pline("房間新舊",100-L.wr)+(L.say?'<p class="advice">最新評論：「'+L.say+'」</p>':"")+sub("房務一天大約可以打掃 "+cl.toFixed(1)+" 間。")+'<div class="btnrow">'+btn("整修客房 "+fmtMoney(innFixCost(L)),"innFix","",L.wr>35?"sm":"ghost sm",L.wr<8||G.money<innFixCost(L))+'</div>');
  h+=card("客房一覽",longList("inR",l,function(k){var g=innGrade(k),i=innSlot(false),off=innKeys().indexOf(k)<0;return '<div class="item link" data-act="focusRoom" data-v="'+k+'"><span class="who"><b>'+g.name+'</b><small>'+ihBeds(k)+"・"+SP.reg[k].n+" 格・效果 "+pct(roomPow(k))+(off?'・<span class="bad-t">證照不夠，還不能賣</span>':"")+'</small></span><span class="price">'+(off?"—":fmtMoney(ihNow(L,k,i))+"/晚")+'</span></div>';},6)+
    sub("現在的證照最多賣 "+(cap>900?"不限":cap)+" 間。雙人床、12 格以上放三個床位、16 格以上再加沙發，會變成更貴的房型。電視、冷氣、植物讓房價更高。"));
  h+=card("旅宿房價",(leadOf("inn")?sub("房價由負責人決定。"):["平日","週末","旺季"].map(function(n,i){return bzHead(n+(i===innSlot(G.dow===4||G.dow===5)?"（今天）":""))+bzPick("inPrice",i+":",INP.map(function(p,j){return [j,p[0],"×"+p[1]];}),L.price[i]);}).join(""))+
    bzHead("一年的人潮")+'<div class="bz-months">'+INS.map(function(v,i){return '<div class="'+(i===G.month-1?"on":"")+'"><i style="height:'+Math.round(v*26)+'px"></i><small>'+(i+1)+'</small></div>';}).join("")+'</div>'+sub("淡季降價留住客人，旺季可以賣貴一點。太貴評價會掉。"));
  h+=card("早餐與訂房",bzTog("上訂房網站","客人變多，每間抽 18%。現在有 "+pct(innDirect(L))+" 的人直接找你訂。","inSet","ota:"+(L.ota?0:1),L.ota)+bzTog("不能免費取消","比較少人臨時不來，但訂房少一成，評價 −3","inSet","cx:"+(L.cx?0:1),L.cx)+bzTog("多賣一點房間","怕有人不來，多賣 12%，團體訂單也能多收一成。全部都來的話，要賠客人","inSet","ob:"+(L.ob?0:1),L.ob)+
    (roomsOf("bfroom").length?bzHead("早餐")+bzPick("inSet","brk:",INB.map(function(b,i){return [i,b[0],i?"房價 +"+pct(b[1])+"・評價 +"+b[3]:"最省"];}),L.brk):sub("蓋好早餐餐廳，就能提供早餐。")));
  return h+branchCard(L);
};
act("innFix",innFix,"房間整修好了","good");

/* ================= 餐飲 ================= */
function fdPeak(n,p,neck){
  var mx=Math.max(1,p.d,p.k,p.s);function r(t,v,c,b){return '<div class="fd-r'+(b?" bad-t":"")+'"><span>'+t+'</span><i style="width:'+Math.max(3,Math.round(v/mx*100))+'%;background:'+c+'"></i><b>'+v+'</b></div>';}
  return bzHead(n+"：吃到 "+p.g+" 人")+'<div class="fd-peak">'+r("想來的人",p.d,"#7fb2d8")+r("座位夠坐",p.s,"#efc160",neck==="seat"||neck==="serve")+r("廚房做得出",p.k,"#e8923c",neck==="cook")+'</div>';
}
/* 菜單：事業頁和「菜單與品牌」都用這一張 */
function fdMenuCard(L){
  var cs=dishCats(L.menu),dc=bf("dcat","all"),dl=Object.keys(DISH).filter(function(k){return dc==="all"||(dc==="on"?L.menu.indexOf(k)>=0:DCAT_OF[k]===dc);});
  return card("餐飲菜單",sub("選 "+FMENU[0]+" 到 "+FMENU[1]+" 道。人氣越高，客人越多；「本」是食材成本；「快」是出餐速度，尖峰才不會塞車。這一季流行：<b>"+L.hot.map(function(k){return DISH[k][0];}).join("、")+"</b>")+
    '<div class="chip-row">'+[["all","全部"],["on","菜單上的"]].concat(Object.keys(DCAT).map(function(k){return [k,DCAT[k][0]];})).map(function(q){return '<button type="button" class="'+(q[0]===dc?"on":"")+'" data-act="bfs" data-v="dcat:'+q[0]+'">'+q[1]+'</button>';}).join("")+'</div>'+
    '<div class="chip-row bz-menu">'+dl.map(function(k){var D=DISH[k];return '<button class="'+(L.menu.indexOf(k)>=0?"on":"")+'" data-act="fdDish" data-v="'+k+'">'+D[0]+(L.hot.indexOf(k)>=0?" ♥":"")+'<small>人氣'+D[1]+" 本"+D[2]+" 快"+D[3]+'</small></button>';}).join("")+'</div>'+
    sub("菜單力 ×"+menuMul(L).toFixed(2)+"・出餐速度 "+menuFast(L).toFixed(1)+"・現在有 "+cs+" 類菜"+(cs>=3?"":"，湊到 3 類客人會多一點")+"・試吃出的拿手菜 "+L.sig+"/3")+'<div class="btnrow">'+btn("全公司試吃新菜 "+fmtMoney(bizUnit()*.8),"fdNew","","sm",G.day-L.newD<28)+'</div>');
}
UI2.food=function(L){
  var t=L.t,h,c={};L.shops.forEach(function(s,i){(c[s.t]=c[s.t]||[]).push(i);});
  h=card("昨天的兩個尖峰",(t?'<div class="statline">'+stat2("客人",(t.lu.g+t.di.g)+" 位")+stat2("外送",t.out+" 份")+stat2("營業額",bzM(t.rev))+'</div>'+fdPeak("午餐",t.lu,t.neck)+fdPeak("晚餐",t.di,t.neck)+'<p class="advice'+(t.lost>8?" warn":"")+'">'+(t.lost>3?"有 "+t.lost+" 位客人沒吃到。":"")+"現在卡在："+FD_NECK[t.neck]+"。"+({cook:"多找一位廚師，或換出餐快的菜。",seat:"多擺幾張桌子，或讓桌子空出來更快。",serve:"多找一位服務生。",guest:"換流行的菜、辦宣傳，讓更多人知道。",prep:"多備一點料。"})[t.neck]+'</p>'+sub("出餐大約 "+t.wait+" 分鐘・一共 "+fdSeats()+" 個座位，一張椅子每個尖峰坐 "+fdTurn(L).toFixed(1)+" 輪"):sub("今天是第一天營業，明天就看得到結果。"))+
    pline("顧客評分",L.rv)+pline("味道",L.q)+'<div class="btnrow">'+btn("辦宣傳活動 "+fmtMoney(fdAdCost()),"fdAd","","ghost sm",G.day-(L.adD||-99)<14||G.money<fdAdCost())+'</div>');
  h+=card("人手和價位",bzHead("人手放在哪裡")+bzPick("fdSet","foc:",FD_FOC.map(function(x,i){return [i,x[0]];}),L.foc)+bzHead("賣多少錢")+bzPick("fdSet","pr:",FD_PRICE.map(function(x,i){return [i,x[0],"×"+x[1]];}),L.pr)+bzHead("每天要準備多少料")+bzPick("fdPrep","",FPREP.map(function(p,i){return [i,p[0],p[3]];}),L.prep)+
    (roomsOf("takeo").length?bzTog("做外送","下雨天會變多。平台抽 "+pct(ffCut(L))+"，有外送員就少抽很多","fdSet","dl:"+(L.dl?0:1),L.dl):sub("蓋外帶窗口，就能做外送。"))+sub("食材行情 "+pct(mkOf("food"))+"・每天大約有 "+pct(fdWaste(L))+" 的食材會丟掉。平均一位客人花 $"+Math.round(fdCheck(L))+"。"));
  h+=fdMenuCard(L);
  var sl=L.shops.slice().sort(function(a,b){return (a.nt||0)-(b.nt||0);});
  h+=card("分店（"+L.shops.length+"/"+Math.min(FCAP[L.lv],Math.max(L.shops.length,fd2Span()))+"）",(indLic("hyg")?"":'<p class="advice">要先有衛生管理人員，才能開分店。</p>')+sub("現在的人手管得動 "+fd2Span()+" 家。每多一位店長可以多管 2 家，每位區經理多管 7 家。")+
    (sl.length?longList("fdS",sl,function(s){var i=L.shops.indexOf(s),b=s.b||1,q=!s.a||s.nt>=0?(s.why||b<.9?"y":"g"):"r";return '<div class="item"><span class="who"><b>'+esc(s.n)+"・"+FSHOP[s.t].name+'</b><small>'+lamp(q,q==="g"?"生意 "+pct(b):s.why||"生意 "+pct(b))+(s.a?"・上週"+(s.nt<0?"賠 ":"賺 ")+fmtMoney(Math.abs(s.nt)):"・剛開幕")+'</small></span><span class="price">'+btn("收掉","fdClose",i,"ghost sm")+'</span></div>';},6):"")+
    Object.keys(FSHOP).map(function(q){var T=FSHOP[q],e=foodOpenBlock(q),n=c[q]?c[q].length:0;return item(T.name+(n?" ×"+n:""),T.desc+foodInfo(L,q)+(L.lv<T.lv?'<br><span class="bad-t">事業 '+T.lv+' 級</span>':""),btn(fmtMoney(shopCost(q)),"fdOpen",q,"sm",!!e,e));}).join("")+
    '<div class="btnrow">'+btn("簽一家加盟 +"+fmtMoney(30000*opsMul(.5)),"fdFr","","ghost sm",L.lv<2||L.fr>=L.shops.length*2)+'</div>'+sub("總店是自己蓋的，不算在分店裡。加盟馬上收錢，但是品質掉得比較快。"));
  return h+collabCard(L);
};
act("fdSet",function(v){var a=v.split(":");return fdSet(a[0],a[1]);});act("fdAd",fdAd,"宣傳開始了，這幾週客人會變多","good");

/* ================= 農場 ================= */
UI2.farm=function(L){
  var r=faRipe(L),can=CROP_KEYS.filter(function(c){return CROP[c].lv<=L.lv;}),cap=faStoreCap(L),h;
  h=card("農場的今天",wxRow()+'<div class="statline">'+stat2("田和植床",L.f.length+" 塊")+stat2("可以收",r.length+" 塊")+stat2("冷藏",L.stock.length+"/"+cap)+'</div>'+n4Say(L)+(r.length?'<div class="btnrow">'+btn("全部收成","faAll","","sm")+'</div>':"")+bzTog("熟了就自動收","不會再問你要不要等，照當天的行情賣","faAuto","",L.auto)+sub("採收之後大約有 "+pct(farmLoss())+" 會壞掉。採收工人、包裝場、冷藏倉庫都能讓它變少。"));
  h+=card("農場的田",(L.f.length?"":sub("還沒有田。到「建造」在空地放農田，或在溫室放植床。"))+longList("faF",L.f.map(function(f,i){return [f,i];}),function(x){
    var f=x[0],i=x[1],C=CROP[f.c],t=C?faTrend(L,f.c):0,c=n4Cost(170*faBig(L)*opsMul()),o=can.filter(function(k){return f.gh||!CROP[k].in;});
    return '<div class="proj"><div class="proj-head"><span class="fa-pic">'+(C?PX.cropImg(f.c,f.st==="ripe"?1:f.g):"")+'</span><b>'+(f.gh?"溫室植床":"農田")+" "+(i+1)+"・"+(C?C.n:f.st==="rest"?"休耕中":"空著")+'</b><span class="price">'+(f.st==="ripe"?"可以收了":f.st==="grow"?"長了 "+pct(f.g):"")+'</span></div>'+
      (f.st==="grow"?bar(f.g,1,"var(--bar-mid)"):"")+(C?pline("品質",f.q):"")+pline("土壤",f.so)+
      (f.st==="ripe"?sub("現在賣 "+fmtMoney(faValue(L,f))+"（"+FATR[t]+"）・熟了 "+f.rd+" 天"+(f.rd<4?"，還會更甜":"，開始變老了"))+'<div class="btnrow">'+btn("收成賣掉","faCut",i,"sm")+(cap?btn("放冷藏倉庫","faKeep",i,"ghost sm",L.stock.length>=cap):"")+'</div>':"")+
      (C&&!f.gh&&!C.in&&C.storm>.2?(f.net?sub("已經蓋上網子，不怕大雨。"):'<div class="btnrow">'+btn("蓋網子 "+fmtMoney(c),"faNet",i,"ghost sm",G.money<c)+'</div>'):"")+
      '<div class="frow"><span>下一輪種</span>'+sel("faNext",[[i+":auto","自動選最賺的"],[i+":rest","休耕，讓土壤休息"]].concat(o.map(function(k){return [i+":"+k,CROP[k].n+(f.gh||faIn(k)?"":"（這個月不能種）")];})),i+":"+f.nx,"下一輪種什麼")+'</div></div>';
  },6)+sub("同一種作物種太多，土壤會累。毛豆賺得少，但是會把土壤養回來。溫室裡一年四季都能種。"));
  h+=card("農場怎麼種、怎麼賣",bzHead("種法")+bzPick("faHow","",FAHOW.map(function(x,i){return [i,x.n,i===2&&!indLic("org")?x.d+"。有機驗證還沒拿到，先照一般價賣":x.d];}),L.how)+bzHead("賣給誰")+bzPick("faCh","",FACH.map(function(x,i){return [i,x.n,i===2&&!roomsOf("stall").length?"先蓋直銷攤位":x.d,i===2&&!roomsOf("stall").length];}),L.ch));
  h+=card("農場的行情",(fmGlut(L)<.995?'<p class="advice">一次出太多貨，價錢被壓低 '+pct(1-fmGlut(L))+'。冷藏倉庫、直銷攤位、農產銷售人員可以讓你賣得更多。</p>':"")+can.map(function(c){var C=CROP[c];return item(C.n,C.t+"<br>"+C.d+" 天・"+(C.mo.length===12?"整年都能種":C.mo[0]+" 月起，"+(faIn(c)?"現在可以種":"現在只能種在溫室")),pct(L.px[c]||1)+"<br><small>"+FATR[faTrend(L,c)]+"</small>",'<span class="fa-pic">'+PX.cropImg(c,1)+'</span>');}).join(""));
  if(L.stock.length)h+=card("農場的冷藏倉庫",longList("faS",L.stock.map(function(s,i){return [s,i];}),function(x){var s=x[0];return item(CROP[s.c].n,"品質 "+Math.round(s.q)+"・放了 "+(G.day-s.d)+" 天・行情 "+pct(L.px[s.c]||1),btn("賣 "+fmtMoney(faStockVal(L,s)),"faOut",x[1],"sm"));},8)+sub("放越久越不值錢。稻米和茶葉可以放很久，草莓和空心菜不行。"));
  return h;
};
NEW_IND.forEach(function(k){var old=UIB[k];UIB[k]=function(L){return L.v2?(L.open?(UI2[k]?UI2[k](L):old(L))+spaceCard(k)+licCard(k,L):spaceCard(k)):old(L);};});
var _idBody=bizBody;bizBody=function(){var h=_idBody(),k=v2co();return k&&UI.bz===k?openCard(k)+h:h;};
var _idHome=PANELS.home;PANELS.home=function(){return openCard(v2co())+_idHome();};

/* ================= 軟體設計事業線：新行業要另外開 ================= */
function swCard(){var e=swBlock();return card("軟體設計事業線",sub("你們現在專心做"+BIZ[coK()].name+"。想接軟體案、做自己的產品，要先開軟體設計事業線，再找工程師和設計師。")+'<div class="btnrow">'+btn("開軟體事業線 "+fmtMoney(lineFee()),"swOpen","","",!!e,e)+'</div>'+(e?sub(e+"。"):""));}
act("swOpen",swOpen,"軟體設計事業線開張了","fanfare");
var _idProd=PANELS.prod;PANELS.prod=function(){return swOn()?_idProd():swCard();};
var _idOpenDlg=ACT.bzOpenDlg;ACT.bzOpenDlg=function(){_idOpenDlg();if(!coK()||swOn())return;var f0=UI.dlgR,b=function(){var el=$("productBody")||document.querySelector("#productOverlay .sheet-body");if(!el||el.querySelector(".sw-row"))return;var h=el.querySelector("h1,h2.title"),t='<div class="sw-row">'+swCard()+'</div>';if(h)h.insertAdjacentHTML("afterend",t);else el.insertAdjacentHTML("afterbegin",t);};b();UI.dlgR=function(){f0();b();};};

/* ================= 開局畫面、玩法說明 ================= */
var _idGu=guInfo;guInfo=function(k){return guNew(k)?coInfo(k):_idGu(k);};
var _idPlay=GU_FN.play;GU_FN.play=function(k){
  if(!guNew(k))return _idPlay(k);var g=CFG[k].tutorial.guide,B=coInfo(k);
  return card("一輪怎麼玩",'<div class="steps">'+g.flow.map(function(t,i){return '<div class="step"><span class="n">'+(i+1)+'</span><span>'+t+'</span></div>';}).join("")+'</div>'+sub("一開始有："+B.start+"、"+B.team.map(function(r){return ROLES[r].name;}).join("、")+"。<br>第一個目標："+B.goal+"。"))+
    card("要蓋的空間",CFG[k].rooms.filter(function(x){return x.name;}).map(function(x){return item(x.name,x.desc,x.layer==="core"?'<span class="tag k-c">一定要有</span>':x.stage?STAGES[x.stage].name:"",icBox(x.ic,x.tone));}).join(""))+
    card("這一行的職位",CFG[k].roles.filter(function(x){return x.name||x.id==="farmer";}).map(function(x){var R=ROLES[x.id];return item(R.name,R.desc,x.layer==="core"?"核心":R.when||"");}).join(""))+
    card("可以玩的",g.l.map(function(x){return item(x[0],x[1],guTag(x[2]||1));}).join(""))+card("證照",CFG[k].licenses.map(function(x){return item(x.name,x.gives,x.cost?fmtMoney(x.cost)+"<br><small>"+x.days+" 天</small>":"開局就有");}).join(""))+card("小提醒",g.tip.map(function(t){return '<p class="advice">'+t+'</p>';}).join(""));
};
var _idJob=GU_FN.job;GU_FN.job=function(k){
  var all=CONTRACT_TYPES,n=guNew(k),h;CONTRACT_TYPES=all.filter(function(t){return t.biz!==k||!!t.v2===n;});try{h=_idJob(k);}finally{CONTRACT_TYPES=all;}
  return n?h.replace("軟體案也都能接。","軟體案要先開軟體設計事業線才能接。"):h;
};
var _idGrow=GU_FN.grow;GU_FN.grow=function(k){return guNew(k)?_idGrow(k).replace(/<div class="card"><h2>[^]*?專用的房間[^]*?<\/h2>[^]*?(?=<div class="card">|$)/,""):_idGrow(k);};

/* 沒做軟體的旅宿、餐飲、農場：共用畫面上的「外包案」改叫「訂單」。玩家自己取的名字（輸入框）不動 */
function indWords(el){
  if(!el||!v2co()||swOn()||wdKey())return;var w=document.createTreeWalker(el,4),n;
  while((n=w.nextNode()))if(n.nodeValue.indexOf("外包")>=0)n.nodeValue=n.nodeValue.replace(/上市的產品，或完成/g,"完成").replace(/完成 5 個外包案，或有一款評分 5 以上的產品/g,"完成 5 個訂單").replace(/外包案邀約/g,"訂單邀約").replace(/外包案/g,"訂單").replace(/^外包$/,"訂單").replace(/外包收入/g,"訂單收入");
}
