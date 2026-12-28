"use strict";
/* ================= 再四種新公司的操作畫面：房屋仲介、音樂唱片、旅行社、玩具工廠 =================
   規則在 sys-house.js、sys-music.js、sys-tour.js、sys-toy.js，這裡只畫畫面、接按鈕。 */
Object.assign(OUT_NAME,{hse:"帶看",tune:"音樂",trip:"帶團",toyw:"玩具"});
Object.assign(OUT_COLOR,{hse:"#dba277",tune:"#d387ab",trip:"#74b6d4",toyw:"#e0b453"});
Object.assign(PX.ROLE_HUE,{hagt:"orange",muse:"pink",guide:"blue",toym:"gold"});
Object.assign(PX.ALIAS,{hse:"key",tune:"note",trip:"flag",toyw:"toybear"});
Object.assign(PX.ART,{
  key:"y 2 3 6 7,y 1 4 8 5,N 4 5 2 3,y 9 6 6 2,o 9 7 6 1,o 11 8 2 2,o 14 8 1 3,H 2 4 1 3",
  note:"p 5 2 2 10,p 13 1 2 9,p 5 1 10 3,P 5 4 10 1,p 2 10 5 4,p 10 9 5 4,H 3 11 1 1,H 11 10 1 1",
  toybear:"n 2 1 4 4,n 10 1 4 4,N 3 2 2 2,N 11 2 2 2,n 3 3 10 8,N 5 6 1 2,N 10 6 1 2,w 6 8 4 3,N 7 8 2 1,n 4 11 8 4,w 6 12 4 3"
});
PX.HEAD.unshift([/^房屋仲介/,"key"],[/^音樂唱片/,"note"],[/^旅行社/,"flag"],[/^玩具工廠/,"toybear"]);
function n8Sel(a,id,opts,cur,label){return sel(a,opts.map(function(o){return [id+":"+o[0],o[1]];}),id+":"+cur,label);}
function n8Act(name,fn,ok,snd){act(name,function(v){return fn.apply(null,String(v).split(":"));},ok,snd);}
function n8Tag(t,c){return '<span class="n8-tag'+(c?" "+c:"")+'">'+t+'</span>';}

/* ================= 房屋仲介 ================= */
function hsWant(b){return n8Tag(b.kn>0?"想要："+HSTAG[b.w1]:"想要：？",b.kn>0?"g":"")+n8Tag(b.kn>1?"想要："+HSTAG[b.w2]:"還想要：？",b.kn>1?"g":"")+n8Tag(b.kn>2?"不要："+HSTAG[b.no]:"絕對不要：？",b.kn>2?"r":"");}
UIB.realty=function(L){
  var on=L.b.filter(function(b){return b.go;}).length,rc=hsRentCost(L),tc=hsTalkCost();
  var h=card("房屋仲介",'<div class="statline">'+stat2("帶看",on+"/"+hsSlots(L))+stat2("房子",L.h.length+"/"+HSCAP[L.lv])+stat2("房市",pct(L.mk))+'</div>'+pline("評價",L.rv)+n4Say(L)+
    '<div class="btnrow">'+btn("幫我配對","hsAuto","","sm",!L.b.length||!L.h.length)+'</div>'+sub("星期四帶客人去看。每一次沒有看上，你都會多知道他一件事。"));
  h+=card("房屋仲介的客人",L.b.length?L.b.map(function(b){
    var B=HSBUY[b.b],g=hsOf(L,b.go),o=g?hsOdds(L,b,g):null;
    return '<div class="proj"><div class="proj-head"><b>'+B[0]+'</b><span class="price">'+(b.pt<=1.5?'<span class="bad-t">快要走了</span>':"再等 "+Math.ceil(b.pt)+" 週")+'</span></div>'+sub(B[1])+'<div class="n8-tags">'+hsWant(b)+n8Tag(B[5]>=1.02?"預算多一點":B[5]<=.95?"預算很緊":"預算普通")+'</div>'+
      '<div class="frow"><span>帶他去看</span>'+n8Sel("hsGo",b.id,[[0,"先不要帶看"]].concat(L.h.map(function(h){return [h.id,HSNAME[h.n]+"（"+Math.round(hsOdds(L,b,h).p*100)+"%"+(b.kn<3?"？":"")+"）"];})),b.go,"帶他去看哪一間")+'</div>'+
      (g?pline("把握",o.p*100,pct(o.p)+(o.un?"？":""))+(o.un?sub("還有 "+o.un+" 件事不知道，真正的機會可能差很多。"):sub("他要的你都知道了，這個數字很準。")):"")+
      (b.kn<3?'<div class="btnrow">'+btn(b.ch?"這週聊過了":"請他喝咖啡 "+fmtMoney(tc),"hsTalk",b.id,"ghost sm",b.ch||G.money<tc)+'</div>':"")+'</div>';
  }).join(""):sub("現在沒有客人在找房子，過幾天就會有人走進來。"));
  h+=card("房屋仲介手上的房子",L.h.length?longList("hsH",L.h,function(x){return '<div class="item"><span class="who"><b>'+HSNAME[x.n]+'</b><small class="n8-tags">'+x.t.map(function(t){return n8Tag(HSTAG[t]);}).join("")+(x.f>=0?n8Tag(HSFLAW[x.f][0],"r"):"")+'</small></span><span class="price">'+(x.p>=1.04?"偏貴":x.p<=.96?"便宜":"行情價")+'<br><small>服務費 '+fmtMoney(hsGet(L,x))+'</small></span></div>';},8):sub("手上沒有房子，服務費收少一點，屋主比較願意交給你。"));
  h+=card("房屋仲介的服務費",bzPick("hsFee","",HSFEE.map(function(x,i){return [i,x.n,x.d];}),L.cr));
  h+=card("房屋仲介的代管租屋",L.lv<2?sub("事業 2 級，可以幫房東管理租屋，每個月收固定的費用。"):'<div class="statline">'+stat2("代管",L.rn+"/"+HSRENT[L.lv]+" 間")+stat2("一個月約",fmtMoney(L.rn*24*4*HSVAL[L.lv]*opsMul()))+'</div><div class="btnrow">'+btn("找一位新房東 "+fmtMoney(rc),"hsRentAdd","","sm",L.rn>=HSRENT[L.lv]||G.money<rc)+'</div>'+sub("不管房市好不好，代管都有穩定的收入。偶爾會有奇怪的電話。"));
  var P=L.pre,dc=hsPreDep(L);
  h+=card("房屋仲介代銷新房子",L.lv<3?sub("事業 3 級，可以幫建商賣一整棟新房子。"):P?'<div class="proj-head"><b>'+P.n+'</b><span class="price">還有 '+P.w+' 週</span></div>'+pline("賣出",P.sold/P.tot*100,P.sold+"/"+P.tot+" 戶")+bzPick("hsPreSt","",n4Opt(HSPRE),P.st)+sub("照這樣，一週大約賣 "+Math.round(hsPreRate(L))+" 戶。賣到七成，保證金就拿得回來。"):bzPick("hsPreGo","",HSPRE.map(function(x,i){return [i,"接一個建案，"+x.n,x.d,G.money<dc];}),-1)+sub("先付保證金 "+fmtMoney(dc)+"，10 週內賣到七成就退回來。中途可以改賣法。"));
  return h;
};
n8Act("hsGo",hsGo);act("hsTalk",hsTalk);act("hsAuto",function(){return hsAuto();},"照目前知道的事配好了","good");act("hsFee",hsFee);act("hsRentAdd",hsRentAdd,"多了一間代管的房子","good");act("hsPreGo",hsPreGo,"接下一個新建案","deal");act("hsPreSt",hsPreSt);

/* ================= 音樂唱片 ================= */
function msTr(L,g){var v=L.tr[g]||1;return v>=1.12?'<span class="good-t">正在流行</span>':v<=.88?'<span class="bad-t">退流行了</span>':"平平的";}
UIB.music=function(L){
  var hc=msHearCost(),rc=msRmCost(L),l=L.d.slice().sort(function(a,b){return b.e-a.e;}),A=msAlbum(L,L.ab);
  var h=card("音樂唱片",'<div class="statline">'+stat2("歌手",L.a.length+"/"+MSCAP[L.lv])+stat2("最高名次",L.top?"第 "+L.top+" 名":"還沒有")+stat2("新歌","一週 "+msPace(L).toFixed(1)+" 首")+'</div>'+n4Say(L)+'<div class="btnrow">'+btn("加一間錄音室 "+fmtMoney(rc),"msRoom","","sm",L.st>=MSROOM[L.lv]||G.money<rc)+'</div>'+
    '<div class="n8-tags">'+MSG_K.map(function(g){return n8Tag(MSG[g].n+"・"+msTr(L,g));}).join("")+'</div>');
  h+=card("音樂唱片的試聽帶",(l.length?longList("msD",l,function(d){
    var e=msErr(d),i=L.ab.indexOf(d.id);return '<div class="proj"><div class="proj-head"><b>「'+MSNAME[d.n]+'」</b><span class="price">'+(i>=0?MSPOS[i]:"")+'</span></div>'+sub(msName(msArt(L,d.a))+"・"+MSG[d.g].n+"・"+MSTEMPO[d.t])+pline("好聽",d.e,d.k>=3?"約 "+d.e:Math.max(1,d.e-e)+"～"+Math.min(99,d.e+e))+
      '<div class="btnrow">'+btn("發單曲","msSingle",d.id,"sm",L.sgD===G.day||G.money<msProCost(L.pro))+(d.k<3?btn("放給大家聽 "+fmtMoney(hc),"msHear",d.id,"ghost sm",G.money<hc):"")+(L.lv>=2?btn(i>=0?"拿出專輯":"放進專輯","msAlSet",d.id,"ghost sm",i<0&&L.ab.length>=3):"")+btn("丟掉","msDrop",d.id,"ghost sm")+'</div></div>';
  },6):sub("試聽帶都用完了，錄音師正在錄新的。"))+sub("每放給大家聽一次，就會猜得更準。沒有人能完全猜對。")+bzHead("怎麼宣傳")+bzPick("msProSet","",MSPRO.map(function(x,i){return [i,x.n,x.d+(x.c?"・"+fmtMoney(msProCost(i)):"")];}),L.pro));
  if(L.lv>=2)h+=card("音樂唱片的新專輯",MSPOS.map(function(n,i){var d=msOf(L,L.ab[i]);return item(n,d?"「"+MSNAME[d.n]+"」・"+MSG[d.g].n+"・"+MSTEMPO[d.t]:"還沒選",d?btn("拿掉","msAlSet",d.id,"ghost sm"):"");}).join("")+(A?sub(A.why.join("，")||"三首歌放在一起，還沒有什麼特別的地方。"):sub("從試聽帶按順序選三首：第一首開場，第二首主打，第三首收尾。"))+'<div class="btnrow">'+btn("發行專輯 "+fmtMoney(msAlCost()+msProCost(L.pro)),"msAlGo","","sm",!A||G.money<msAlCost()+msProCost(L.pro))+'</div>');
  h+=card("音樂唱片的排行榜",L.o.length?longList("msO",L.o.slice().sort(function(a,b){return b.h-a.h;}),function(s){var r=msRank(s.h);return item("「"+MSNAME[s.n]+"」"+(s.al?"（專輯）":""),msName(msArt(L,s.a))+"・"+MSG[s.g].n+"・第 "+(s.w+1)+" 週・最高第 "+s.pk+" 名",r<=200?"第 "+r+" 名":"榜外");},8)+sub("掉出排行榜的歌還是有人聽，會變成老歌的播放費。"):sub("還沒有發過歌。"));
  h+=card("音樂唱片的歌手",L.a.map(function(a){
    var c=msShowCost(L,a),T=msTicket(L,a),had=L.o.some(function(s){return s.a===a.id;});
    return '<div class="proj"><div class="proj-head"><b>'+msName(a)+'</b><span class="price">'+fmtNum(Math.round(a.f))+' 位歌迷</span></div>'+sub("最會唱"+MSG[a.g].n)+pline("唱功",a.v)+pline("心情",a.m)+(L.lv>=2?sub(T.h.n+"，大約會來 "+fmtNum(T.x)+" 人，門票約 "+fmtMoney(msShowVal(L,a))+"。"):"")+
      '<div class="btnrow">'+(L.lv>=2?btn(L.cc>G.day?"舞台還在拆（"+(L.cc-G.day)+" 天）":had?"開演唱會 "+fmtMoney(c):"還沒有發過歌","msShow",a.id,"sm",L.cc>G.day||!had||G.money<c):"")+btn("結束合約","msLeave",a.id,"ghost sm",L.a.length<2)+'</div></div>';
  }).join("")+(L.cand?bzHead("這個月來試唱的人")+item(MSART[L.cand.n],"最會唱"+MSG[L.cand.g].n+"・唱功 "+Math.round(L.cand.v)+"・"+fmtNum(L.cand.f)+" 位歌迷",btn("簽約 "+fmtMoney(msSignCost(L.cand)),"msSign","","sm",L.a.length>=MSCAP[L.lv]||G.money<msSignCost(L.cand))):sub(L.a.length>=MSCAP[L.lv]?"歌手簽滿了，事業升級才能再多。":"每個月初，都會有一個人來試唱。")));
  return h;
};
act("msSingle",msSingle,function(){return bizL("music").say;},"deal");act("msHear",msHear,function(){return bizL("music").say;});act("msDrop",msDrop);act("msAlSet",msAlSet);act("msAlGo",msAlGo,function(){return bizL("music").say;},"deal");
act("msRoom",msRoom,"新錄音室可以用了","good");act("msProSet",msProSet);act("msSign",msSign,"簽約了，大家拍了一張合照","good");
ACT.msLeave=function(id){var a=msArt(bizL("music"),id);if(!a)return;confirmBox("和"+msName(a)+"結束合約？","他的試聽帶也會一起帶走，發過的歌還是你們的。",function(){var e=msLeave(id);memoClear();toast(e||"好好說了再見");UI.render();});};
ACT.msShow=function(id){var e=msShow(id);memoClear();if(e){toast(e);sfx("error");UI.render();return;}UI.render();n8Open("mslive");};
function n8Open(kind){var a=G.biz.todo.filter(function(x){return x.kind===kind;})[0];if(a)ACT.bzAsk(a.id);}

/* ================= 旅行社 ================= */
UIB.tour=function(L){
  var bc=tvBusPrice(L),fr=tvFree(L),lc=tvLockCost(L),ab=L.t.some(function(t){return TVP[t.p].fx;});
  var h=card("旅行社",'<div class="statline">'+stat2("遊覽車",(L.bus-fr)+"/"+L.bus)+stat2("行程",L.t.length+"/"+TVCAP[L.lv])+stat2("匯率",pct(tvFx(L)))+'</div>'+n4Say(L)+
    '<div class="btnrow">'+btn("幫我派車","tvAuto","","sm")+btn("買一台遊覽車 "+fmtMoney(bc),"tvBusBuy","","ghost sm",L.bus>=TVBUS[L.lv]||G.money<bc)+'</div>'+bzHead("人不夠的時候")+bzPick("tvMin","",n4Opt(TVMIN),L.min)+
    (L.lv>=2?item("先換好外幣",L.lk>G.day?"匯率鎖在 "+pct(L.lr)+"，還有 "+(L.lk-G.day)+" 天":"花一筆錢，三個月內國外團都用現在的匯率"+(ab?"":"（現在沒有國外團）"),L.lk>G.day?"":btn(fmtMoney(lc),"tvLock","","sm",G.money<lc)):""));
  h+=card("旅行社的行程",L.t.map(function(t){
    var P=TVP[t.p],q=tvPlan(t),Gp=TVGRP[t.g],goal=tvGoal(L,t),net=tvNet(L,t),id=t.id;
    return '<div class="proj"><div class="proj-head"><b>'+P.n+'四天</b><span class="price">'+(t.bus?"一週約 "+fmtMoney(net):"沒有派車")+'</span></div>'+sub((tvIn(t.p)?"現在是旺季":"現在是淡季，最好的月份是 "+P.mo.join("、")+" 月")+"・大約 "+Math.round(tvDem(L,t))+" 人想去"+(t.bus?"，坐得下 "+Math.round(t.bus*tvSeat(L))+" 人":""))+
      pline("評價",t.rv,Math.round(t.rv)+(Math.abs(goal-t.rv)>2?(goal>t.rv?" ▲":" ▼"):""))+(t.say?'<p class="advice">「'+t.say+'。」</p>':"")+
      '<div class="frow"><span>給誰參加</span>'+n8Sel("tvGrpSet",id,TVGRP_K.map(function(g){return [g,TVGRP[g].n];}),t.g,"給誰參加")+'</div>'+sub(Gp.n+Gp.d+"。")+
      t.s.map(function(s,i){var D=q.days[i];return '<div class="frow"><span>第 '+(i+1)+' 天</span>'+n8Sel("tvSpot",id+":"+i,P.sp.map(function(x,j){return [j,x[0]+"（"+TVKIND[x[1]]+"・好玩 "+x[2]+(x[3]<0?"・消除疲勞 "+-x[3]:"・累 "+x[3])+"）"];}),s,"第 "+(i+1)+" 天去哪裡")+'</div>'+pline("累不累",D.fat/Gp.lim*70,D.over?"太累了":D.rep?"跟昨天一樣":D.fat+"/"+Gp.lim,fatColor(Math.min(100,D.fat/Gp.lim*70)));}).join("")+
      (q.shop?sub("有 "+q.shop+" 個購物站，拿得到回扣，但是評價會掉。"):"")+bzHead("訂價")+bzPick("tvPrice",id+":",TVPR.map(function(x,i){return [i,x.n];}),t.pr)+
      '<div class="btnrow">'+btn("少一台","tvBusSet",id+":-1","ghost sm",!t.bus)+'<b>'+t.bus+' 台車</b>'+btn("多一台","tvBusSet",id+":1","sm",fr<1)+btn("領隊幫忙排","tvHelp",id,"ghost sm")+btn("收掉","tvDrop",id,"ghost sm",L.t.length<2)+'</div>'+(t.w?sub("上週："+(t.w.x?t.w.x+" 人參加，"+(t.w.net>=0?"賺 ":"賠 ")+fmtMoney(Math.abs(t.w.net)):"沒有出團")+(t.w.no?"，"+t.w.no+" 人因為人數不夠被取消":"")+"。"):"")+'</div>';
  }).join(""));
  h+=card("旅行社可以去的地方",TVP_K.map(function(p){var P=TVP[p],e=tvAddBlock(p),n=L.t.filter(function(t){return t.p===p;}).length;return item(P.n+(n?"（已經有了）":""),"最好的月份："+P.mo.join("、")+" 月"+(P.fx?"・國外":"")+"・團費 "+fmtMoney(P.p*TVVAL[L.lv]*opsMul(.7)),L.lv<P.lv?"事業 "+P.lv+" 級":btn("開新行程 "+fmtMoney(tvAddCost(p)),"tvAdd",p,"sm",!!e,e));}).join(""));
  if(L.lv>=4)h+=card("旅行社的包機",L.ch?'<div class="proj-head"><b>飛'+TVP[L.ch.p].n+'</b><span class="price">'+L.ch.w+' 週後起飛</span></div>'+pline("賣出",L.ch.sold/L.ch.seat*100,L.ch.sold+"/"+L.ch.seat+" 位")+bzTog("最後優惠","便宜 26%，賣得快很多","tvChOff","",L.ch.off):TVP_K.filter(function(p){return TVP[p].fx&&TVP[p].lv<=L.lv;}).map(function(p){var e=tvChBlock(L,p),c=tvChCost(L,p);return item("包一架飛機去"+TVP[p].n,"120 個位子・全部賣完可以收 "+fmtMoney(120*TVP[p].p*TVVAL[L.lv]*opsMul(.7))+(tvIn(p)?"":"・現在是淡季"),btn(fmtMoney(c),"tvCharter",p,"sm",!!e,e));}).join("")+sub("先把整架飛機買下來，6 週內把位子賣掉。剩下的位子，就是空著飛。"));
  return h;
};
act("tvAuto",function(){return tvAuto();},"車子派好了","good");act("tvBusBuy",tvBusBuy,"新的遊覽車開來了，還有新車的味道","deal");act("tvMin",tvMin);act("tvLock",tvLock,"匯率鎖好了","good");n8Act("tvGrpSet",tvGrpSet);n8Act("tvSpot",tvSpot);n8Act("tvPrice",tvPrice);n8Act("tvBusSet",function(id,d){return tvBusSet(id,+d);});
act("tvHelp",tvHelp,"領隊排好了，他去過四十次","good");act("tvAdd",tvAdd,"新的行程可以報名了","good");act("tvCharter",tvCharter,"飛機包下來了","deal");act("tvChOff",tvChOff);
ACT.tvDrop=function(id){var t=tvOf(bizL("tour"),id);if(!t)return;confirmBox("收掉「"+TVP[t.p].n+"四天」？","累積的評價會不見，車子會開回停車場。",function(){var e=tvDrop(id);memoClear();toast(e||"收掉了");UI.render();});};

/* ================= 玩具工廠 ================= */
UIB.toy=function(L){
  var P=tyPlan(L),st=sum(L.t,function(t){return t.st;}),S=tyStore(L),d=L.d;
  var h=card("玩具工廠",'<div class="statline">'+stat2("在賣",L.t.length+"/"+TYTOY[L.lv]+" 款")+stat2("一週做",fmtNum(P.n)+" 個")+stat2("一共賣出",fmtNum(L.sum))+'</div>'+n4Say(L)+pline("倉庫",st/S*100,fmtNum(st)+"/"+fmtNum(S),fatColor(st/S*100))+sub("這個月的買氣是平常的 "+pct(TYSEA[G.month])+"。"+(G.month>=8&&G.month<=10?"再過不久就是聖誕節，可以開始存貨了。":G.month===2||G.month===3?"四月是兒童節。":"")));
  h+=card("玩具工廠的設計桌",d?'<div class="proj-head"><b>'+TYT[d.t]+TYK[d.k].n+"・"+TYF[d.f]+'</b><span class="price">試玩 '+d.rd+' 次</span></div><div class="frow"><span>主題</span>'+sel("tySet",TYT_K.map(function(t){return ["t:"+t,TYT[t]];}),"t:"+d.t,"主題")+'</div><div class="frow"><span>特色</span>'+sel("tySet",TYF_K.map(function(f){return ["f:"+f,TYF[f]];}),"f:"+d.f,"特色")+'</div>'+
      (d.say?'<p class="advice">'+d.say+(/[。！？」]$/.test(d.say)?"":"。")+'</p>'+sub({t:"好像是主題不適合這種玩具。",f:"好像是特色不太對。",s:"零件不夠安全，已經改好了。再試一次看看。",ok:"小朋友捨不得還回來。",so:"還可以，也許還有更好的搭配。"}[d.wh]):sub(d.rd?"改過了，還不知道小朋友喜不喜歡。":"先找幾個小朋友來玩玩看，再決定要不要做。"))+
      '<div class="btnrow">'+btn("請小朋友試玩 "+fmtMoney(tyTestCost(L)),"tyTest","","sm",G.money<tyTestCost(L))+btn("開始生產 "+fmtMoney(tyToolCost(L,d.k)),"tyGo","",d.ok?"sm":"ghost sm",G.money<tyToolCost(L,d.k))+btn("不做了","tyCancel","","ghost sm")+'</div>':
    TYK_K.map(function(k){var K=TYK[k];return item(K.n,K.d+"・一個大約賣 "+fmtMoney(tyPrice(L,{k:k}))+"・開模具 "+fmtMoney(tyToolCost(L,k)),L.lv<K.lv?"事業 "+K.lv+" 級":btn("設計","tyDesign",k,"sm",L.t.length>=TYTOY[L.lv]));}).join("")+(L.t.length>=TYTOY[L.lv]?sub("同時最多賣 "+TYTOY[L.lv]+" 款，先停掉一款。"):""));
  h+=card("玩具工廠的產線",TYST.map(function(s,i){var c=tyLnCost(L,i);return '<div class="proj"><div class="proj-head"><b>'+(i+1)+". "+s.n+(P.btl===i?' <span class="bad-t">卡在這裡</span>':"")+'</b><span class="price">'+L.mac[i]+"/"+TYLN[L.lv]+' 台</span></div>'+pline("忙不忙",P.use[i]*100,pct(P.use[i]))+'<div class="btnrow">'+btn("加一台機器 "+fmtMoney(c),"tyLn",i,"sm",L.mac[i]>=TYLN[L.lv]||G.money<c)+'</div></div>';}).join("")+sub("玩具要走完三站才算做好，最慢的那一站決定全部。")+bzHead("檢查")+bzPick("tyQc","",n4Opt(TYQC),L.qc)+sub("現在大約每 1,000 個有 "+Math.round(tyBadRate(L)*1000)+" 個是壞的。"));
  h+=card("玩具工廠在賣的玩具",longList("tyT",L.t,function(t){
    return '<div class="proj"><div class="proj-head"><b>'+tyName(t)+(t.cls?" ★經典":"")+'</b><span class="price">賣了 '+fmtNum(t.sold)+' 個</span></div>'+sub(TYF[t.f]+"・上週賣 "+fmtNum(t.wk)+" 個・庫存 "+fmtNum(t.st)+" 個・每週再做 "+fmtNum(P.x[t.id]||0)+" 個")+pline("好玩",t.fun)+pline("安全",t.sf)+
      bzPick("tyPr",t.id+":",[[0,"停產"],[1,"少做"],[2,"一般"],[3,"多做"]],t.pr)+'<div class="btnrow">'+btn("不賣了","tyStop",t.id,"ghost sm",L.t.length<2)+'</div></div>';
  },6));
  if(L.lv>=3)h+=card("玩具工廠的盲盒",bzHead("抽到隱藏版的機會")+bzPick("tyBox","",n4Opt(TYBOX),L.box)+sub("只影響盲盒公仔。越難抽，賣得越多，名聲也越危險。"));
  h+=card("玩具工廠的玩具醫院",bzTog("幫大家修舊玩具","每週花一點錢。名聲和社會形象會慢慢變好，玩具也比較不會過時","tyHos","",L.hos)+(G.stats.tyFix?sub("已經治好 "+fmtNum(G.stats.tyFix)+" 個玩具。"):""));
  return h;
};
act("tyDesign",tyDesign);n8Act("tySet",tySet);act("tyTest",tyTest);act("tyGo",tyGo,function(){return bizL("toy").say;},"deal");act("tyCancel",tyCancel);act("tyLn",tyLn,"新機器裝好了","good");act("tyQc",tyQc);n8Act("tyPr",tyPr);act("tyBox",tyBox);act("tyHos",tyHos);
ACT.tyStop=function(id){var t=tyOf(bizL("toy"),id);if(!t)return;confirmBox("不賣「"+tyName(t)+"」了？",t.st?"倉庫裡的 "+fmtNum(t.st)+" 個會便宜賣掉。":"以後要賣，要重新設計。",function(){var e=tyStop(id);memoClear();toast(e||"停賣了。有人偷偷留了一個");UI.render();});};
TIPS.push(["n8realty","先聽他說什麼","每組客人說的話裡，都藏著一個他最想要的東西。看不出來，就請他喝咖啡。",function(){var L=bizL("realty");return !!L&&L.b.length>0;}],
  ["n8music","沒有人知道哪首會紅","試聽帶上的分數是大家猜的。多放幾次給大家聽，會猜得比較準。",function(){var L=bizL("music");return !!L&&L.d.length>2;}],
  ["n8tour","不要排太滿","每天玩完會累，累過頭，再好玩的地方也不好玩。中間放一個可以休息的景點。",function(){return !!bizL("tour");}],
  ["n8toy","請小朋友試玩","主題和特色都要適合這種玩具。小朋友不會說原因，但是他們說的話是線索。",function(){var L=bizL("toy");return !!L&&!!L.d;}]);
