"use strict";
/* ================= 介面擴充（十）：公司種類與「專案 → 事業」 =================
   UIB[代號](線) 回傳那條事業線自己的卡片。規則都在 sys-biz.js 之後的檔案，這裡只畫畫面、接按鈕。
   UI.bz 目前看哪一條線；UI.bf 各種表單暫時選到的值（不存檔）。 */
Object.assign(OUT_NAME,{con:"施工",tal:"經紀",mod:"模型",fld:"現場"});
Object.assign(OUT_COLOR,{con:"#d9a066",tal:"#e58fb0",mod:"#9a8fd8",fld:"#7cc0a2"});
Object.assign(PX.ROLE_HUE,{wrk:"wood",agt:"pink",mle:"purple",crew:"green",prod:"gold"});
Object.assign(PX.ALIAS,{con:"hammer",tal:"star",mod:"spark",fld:"bell"});
Object.assign(PX.ART,{
  hammer:"m 3 2 9 4,w 3 2 9 1,d 3 5 9 1,m 12 3 2 2,n 7 6 2 9,N 8 6 1 9",
  bell:"y 7 1 2 2,y 5 3 6 2,y 4 5 8 5,y 3 10 10 2,Y 5 4 2 6,o 3 11 10 1,n 7 12 2 2",
  bed:"n 1 4 2 10,n 13 8 2 6,w 3 6 5 3,c 3 9 11 3,r 7 7 7 4,R 7 7 7 1,n 1 12 14 1",
  clap:"k 2 6 12 8,w 2 3 12 3,k 4 3 2 3,k 8 3 2 3,k 12 3 2 3,d 4 8 8 1,d 4 11 6 1",
  shield:"b 3 2 10 7,b 4 9 8 2,b 5 11 6 2,b 7 13 2 1,B 3 2 5 7,B 4 9 4 2,w 7 4 2 5,w 5 6 6 2",
  dish:"w 2 10 12 2,d 3 12 10 1,o 4 6 8 4,o 5 5 6 1,y 6 7 2 1,G 9 6 2 1,m 6 1 1 3,m 9 1 1 3"
});
PX.HEAD.unshift([/^等你決定/,"bulb"],[/^公司的事業|^還能加開/,"folder"],[/^人手夠不夠/,"staff"],[/^建造/,"hammer"],[/^網紅/,"star"],[/^AI 公司/,"spark"],[/^活動/,"mega"],[/^餐飲/,"dish"],[/^選物/,"cart"],[/^企業顧問/,"brief"],[/^影視/,"clap"],[/^資安/,"shield"],[/^教育/,"book"],[/^電競/,"trophy"],[/^旅宿/,"bed"],[/^管理/,"gear"]);
UI.bz=null;UI.bf={};
var UIB={};
/* 一排可以按的小選項 */
function bzPick(actName,pre,opts,cur){return '<div class="diff bz-pick" style="grid-template-columns:repeat('+(opts.length>3?2:opts.length)+',minmax(0,1fr))">'+opts.map(function(o){return '<button type="button" class="'+(String(o[0])===String(cur)?"on":"")+'" data-act="'+actName+'" data-v="'+pre+o[0]+'"'+(o[3]?" disabled":"")+'>'+o[1]+(o[2]?'<small>'+o[2]+'</small>':"")+'</button>';}).join("")+'</div>';}
function bzHead(t){return '<div class="mini strong">'+t+'</div>';}
function bzStep(name,sub_,a,v0,v1,val,d0,d1){return '<div class="item bz-step"><span class="who"><b>'+name+'</b>'+(sub_?'<small>'+sub_+'</small>':"")+'</span><span class="price">'+btn("−",a,v0,"ghost sm",d0,"減少")+'<b>'+val+'</b>'+btn("＋",a,v1,"ghost sm",d1,"增加")+'</span></div>';}
function bzM(v){var a=Math.abs(v);return a>=1e4&&a<1e5?(v<0?"-$":"$")+(a/1e3).toFixed(1)+"K":fmtMoney(v);}      // 小格子裡用的短金額
act("bz",function(v){UI.bz=v;return "";});
ACT.bfs=function(v){var i=v.indexOf(":");UI.bf[v.slice(0,i)]=v.slice(i+1);sfx("click");UI.render();if(UI.dlgR&&$("productOverlay").classList.contains("show"))UI.dlgR();};
function bf(k,d){return UI.bf[k]==null?d:UI.bf[k];}

/* ---------- 事業頁 ---------- */
function bizTabName(){var n=G.biz.todo.length;return "事業"+(n?" "+n:"");}
function bizPanel(){return '<div class="bz-wrap">'+bizBody()+'</div>';}
function bizStory(k){return "";}      // 行業故事的進度，在 ui-saga.js
function bizBody(){
  var ks=bizKeys(),h="";if(!bizL(UI.bz))UI.bz=G.biz.main||ks[0]||null;
  if(G.biz.todo.length)h+=card("等你決定",G.biz.todo.map(function(a){var x=askText(a),d=a.until-G.day;var p=G.projects.filter(function(q){return q.id===a.ref;})[0];return item(esc(x.title),(p?esc(p.client+"・"+p.name):BIZ[a.line].name)+"<br>"+(d>0?"還有 "+d+" 天，沒處理會用第一個做法":"今天要決定"),btn("處理","bzAsk",a.id,"sm"));}).join(""));
  if(!ks.length)return h+card("公司的事業",sub("現在公司只做軟體。你可以加開別種事業，例如建造、網紅經紀、AI 公司或開餐廳，每一種都有自己的玩法。也可以完全不理它，照原本的方式玩。")+'<div class="btnrow">'+btn("看看能開什麼","bzOpenDlg","","")+'</div>');
  if(ks.length>1)h+='<div class="chip-row bz-lines">'+ks.map(function(k){return '<button class="'+(k===UI.bz?"on":"")+'" data-act="bz" data-v="'+k+'">'+BIZ[k].name+" "+bizL(k).lv+" "+lamp(bizLamp(k))+'</button>';}).join("")+'</div>';
  var k=UI.bz,L=bizL(k),B=BIZ[k],nx=BIZ_XP[L.lv],n=bizProj(k).length,off=G.offers.filter(function(o){return o.biz===k;}).length;
  h+=card(B.name,'<div class="statline">'+stat2("等級",L.lv+" 級")+stat2("上月收入",bzM(L.last))+stat2("這個月",bzM(L.inc))+'</div>'+
    (L.lv<5?pline("升級",L.xp-BIZ_XP[L.lv-1],Math.floor(L.xp-BIZ_XP[L.lv-1])+"/"+(nx-BIZ_XP[L.lv-1]),"var(--bar-mid)").replace(/<div class="bar.*?<\/div>/,bar(L.xp-BIZ_XP[L.lv-1],nx-BIZ_XP[L.lv-1],"var(--bar-mid)")):"")+
    (G.biz.goal[k]?"":'<p class="advice">第一個目標：'+B.goal+'。達成有獎金 '+fmtMoney(bizUnit()*4)+'</p>')+
    (L.lv>=5&&!L.spec?bzHead("選一個專精（選了不能換）")+Object.keys(B.spec).map(function(s){return '<button class="choice" data-act="bzSpec" data-v="'+k+":"+s+'">'+B.spec[s][0]+'<small>'+B.spec[s][1]+'</small></button>';}).join(""):L.spec?sub("專精「"+B.spec[L.spec][0]+"」："+B.spec[L.spec][1]):"")+
    sub("大家叫你們「"+B.lv[L.lv-1]+"」・手上 "+n+" 件案子・桌上還有 "+off+" 件可以接"+(L.elast?"・上月事業支出 "+fmtMoney(L.elast):""))+(off?'<div class="btnrow">'+btn("看案子","sv","proj:offer","ghost sm")+'</div>':""));
  h+=realCard(k,L)+bizStory(k)+(UIB[k]?UIB[k](L):"");
  return h+bizDutyCard(k)+bizManage(k,L);
}
ACT.bzAsk=function(id){var a=G.biz.todo.filter(function(x){return x.id===+id;})[0];if(!a){UI.render();return;}var n=G.queue.length;askShow(a);var q=G.queue.splice(n,1)[0];UI.showEvent(q.ev);};
act("bzSpec",function(v){var a=v.split(":");return setSpec(a[0],a[1]);},"選好專精了","good");
function bizDutyCard(k){
  var q=G.biz.by[k]||{},ts=Object.keys(q).filter(function(t){return q[t]>0;});if(!ts.length)return "";
  return card("人手夠不夠",ts.map(function(t){var c=G.biz.cov[t]==null?1:G.biz.cov[t];return pline(OUT_NAME[t],c*100,pct(c));}).join("")+sub("這條線每天要用掉 "+ts.map(function(t){return OUT_NAME[t]+" "+Math.round(q[t])+" 點（你有 "+Math.round(dailyOut(t))+"）";}).join("、")+"，剩下的才會拿去做案子。"+(ts.some(function(t){return G.biz.cov[t]<.7;})?'<span class="bad-t">人手不夠，成果會變差，多找一位'+ts.filter(function(t){return G.biz.cov[t]<.7;}).map(rolesOf).join("、")+'。</span>':"")));
}
function rolesOf(t){return ROLE_KEYS.filter(function(r){return ROLES[r].out===t&&!ROLES[r].support&&r!=="cre"&&r!=="hwe";}).map(function(r){return ROLES[r].name;}).join("或");}
function bizManage(k,L){
  var ld=leadOf(k),cand=G.staff.filter(function(s){return !s.site;}).sort(function(a,b){return b.skill-a.skill;}).slice(0,25);if(ld&&cand.indexOf(ld)<0)cand.unshift(ld);
  return card("管理",'<div class="frow"><span>負責人</span>'+sel("bzLead",[[k+":0","我自己管"]].concat(cand.map(function(s){return [k+":"+s.id,s.name+"（"+ROLES[s.role].name+" "+s.skill+"）"];})),k+":"+(ld?ld.id:0),"負責人")+'</div>'+
    (ld?bzPick("bzSty",k+":",Object.keys(LEAD_STY).map(function(s){return [s,LEAD_STY[s].name,"收入 "+pct(LEAD_STY[s].m)];}),L.sty)+sub(LEAD_STY[L.sty].desc+"。大部分的決定他會自己處理。"):sub("交給負責人之後，他會自動處理這條線的決定，收入會少一點，你比較輕鬆。"))+
    '<div class="btnrow">'+btn("加開事業線（"+bizKeys().length+"/"+lineCap()+"）","bzOpenDlg","",bizKeys().length<lineCap()?"sm":"ghost sm")+(G.biz.main!==k?btn("設為主業","bzMain",k,"ghost sm"):"")+btn("收掉這條線","bzClose",k,"ghost sm")+'</div>');
}
ACT.bzLead=function(v){var a=v.split(":"),e=setLead(a[0],+a[1]);if(e)toast(e);else sfx("good");UI.render();};
act("bzSty",function(v){var a=v.split(":");return setLead(a[0],undefined,a[1]);});
ACT.bzMain=function(k){confirmBox("把主業換成「"+BIZ[k].name+"」？","要付開辦費 "+fmtMoney(lineFee())+"。主業的經驗成長 +10%，一年只能換一次。",function(){var e=setMain(k);toast(e||"主業換好了");UI.render();});};
ACT.bzClose=function(k){var e=closeBlock(k);if(e){toast(e);sfx("error");return;}confirmBox("收掉「"+BIZ[k].name+"」？","店面、藝人、模型這些都會放棄。以後重新開，會保留一半的經驗。",function(){var x=closeLine(k);toast(x||"已經收掉了");UI.bz=null;UI.render();});};
ACT.bzOpenDlg=function(){UI.dlg("事業","還能加開哪些事業？",function(){
  var f=lineFee();return sub("目前 "+bizKeys().length+" 條，最多 "+lineCap()+" 條（公司階級越高越多）。開辦費 "+fmtMoney(f)+"，收掉時退三成。第三條以後，每多一條全部收入 −4%，請製作人可以抵銷。")+
    BIZ_KEYS.map(function(k){var B=BIZ[k],e=lineBlock(k),own=!!bizL(k),c=COMBO.filter(function(x){return x[0]===k||x[1]===k;}).map(function(x){return BIZ[x[0]===k?x[1]:x[0]].name;}).join("、");
      return '<div class="proj"><div class="proj-head">'+icBox(B.ic,B.tone)+'<b>'+B.name+'</b><span class="tag">'+BIZ_HARD[B.hard]+'</span><span class="price">'+(own?"已經有了":btn("開張","bzOpen",k,"sm",!!e))+'</span></div>'+sub(B.d)+sub("需要："+B.team.filter(function(r,i,a){return a.indexOf(r)===i;}).map(function(r){return ROLES[r].name;}).join("、")+(c?"・跟"+c+"搭配有加成":"")+(e&&!own?'<br><span class="bad-t">'+e+'</span>':""))+'</div>';}).join("");});};
ACT.bzOpen=function(k){var e=openLine(k);if(e){toast(e);sfx("error");return;}UI.bz=k;UI.view.proj="biz";ACT.dlgX();if(UI.tab!=="proj")UI.setTab("proj");toast("「"+BIZ[k].name+"」開張了！記得找對的人");sfx("fanfare");};

/* ---------- 專案卡上的小字 ---------- */
function bizNote(p){
  if(!p.biz||!BIZ[p.biz])return "";var t="";
  if(p.site)t="目前工序："+(p.site.ph[p.site.cur]?WPH[p.site.ph[p.site.cur].k].name:"收尾")+(p.stop>0?"・停工 "+p.stop+" 天":phMult(p,p.site.ph[p.site.cur]||p.site.ph[0],G.wx)<=0?"・今天天氣不能做":"");
  else if(p.pz)t=p.pz.ans>=0?"已經下判斷，做完就知道對不對":"真正的原因還沒找出來（還能查 "+p.pz.act+" 次）";
  else if(p.box)t=p.phase==="show"?"活動正在進行！":"做完那天就會開場";
  else if(p.stop>0)t="暫停 "+p.stop+" 天";
  return t?'<div class="sub">'+t+" "+btn("到事業頁","bzGo",p.biz,"ghost sm")+'</div>':"";
}
ACT.bzGo=function(k){UI.bz=k;ACT.sv("proj:biz");};
var _bzKind=projKind;projKind=function(p){return p.biz&&BIZ[p.biz]?'<span class="tag k-c">'+BIZ[p.biz].name+'</span>':_bzKind(p);};

/* ================= 建造 ================= */
function wxRow(){var f=G.biz.fc;return '<div class="bz-wx">'+[["今天",G.wx]].concat([["明天",f[0]],["後天",f[1]],["大後天",f[2]]],f.slice(3,3+sty("wxn",0)).map(function(w,i){return [(i+4)+" 天後",w];})).filter(function(x){return x[1];}).map(function(x){return '<div class="wx-'+x[1]+'"><small>'+x[0]+'</small><b>'+WX[x[1]]+'</b></div>';}).join("")+'</div>';}
UIB.build=function(L){
  var S=bizProj("build"),h=card("建造工地",wxRow()+pline("安全",L.safe)+'<div class="btnrow">'+btn("安全訓練 "+fmtMoney(1500*bizScale()),"wkSafe","","ghost sm",L.safe>=95)+'</div>'+
    (S.length?S.map(function(p){
      var X=p.site;return '<div class="proj"><div class="proj-head"><b>'+esc(p.client)+"・"+esc(p.name)+'</b><span class="price">'+(p.left>=0?"剩 "+p.left+" 天":'<span class="bad-t">逾期 '+(-p.left)+'</span>')+'</span></div>'+siteMore(p,L)+(p.stop>0?'<p class="advice warn">停工檢查中，還有 '+p.stop+' 天</p>':"")+
        X.ph.map(function(a,i){var m=phMult(p,a,G.wx),dn=a.d>=a.n-1e-6,on=i===X.cur&&!dn,op=phOpen(p,i);return '<button class="choice bz-ph'+(on?" on":"")+'" data-act="wkPh" data-v="'+p.id+":"+i+'"'+(dn||!op?" disabled":"")+'><span>'+WPH[a.k].name+'<small>'+(dn?"完成":!op?"要先做完拆除或地基":m<=0?"今天的天氣不能做":"今天速度 ×"+m.toFixed(2))+'</small></span>'+bar(a.d,a.n,"var(--bar-mid)")+'</button>';}).join("")+
        bzPick("wkCrew",p.id+":",WCREW.map(function(c,i){return [i,c.name,["","快 35%","快 70%"][i],i&&TPL[p.tpl].norush];}),X.crew)+
        sub("材料："+(X.mat>=0?WMAT[X.mat].name:"還沒決定")+"・計價："+WQUOTE[X.quote].name)+'<div class="btnrow">'+btn("臨時找人幫忙 "+fmtMoney(extCost()),"wkExt",p.id,"ghost sm")+'</div></div>';}).join(""):sub("現在沒有工地。到「案子」接一件工程吧。"))+sub("下雨時先排水電和裝修，別讓工人白等。趕工比較快，但是每天會消耗安全。"));
  h+=card("建造設備與報價",bzHead("新合約怎麼計價")+bzPick("wkQ","",WQUOTE.map(function(q,i){return [i,q.name,q.desc];}),L.quote)+sub("材料行情 "+Math.round((G.biz.steel||1)*100)+"%・同時最多 "+siteCapN(L)+" 個工地・保固中 "+L.war.length+" 件")+
    Object.keys(WEQ).map(function(k){var E=WEQ[k];return item(E.name,E.desc,L.eq[k]?"有了":btn(fmtMoney(E.cost),"wkEq",k,"sm",L.lv<E.lv||G.money<E.cost,L.lv<E.lv?"事業 "+E.lv+" 級":""));}).join(""));
  h+=bzLand(L);
  h+=card("建造自己的房子",L.lv<4?sub("事業 4 級以後，可以自己買地蓋房子來賣。"):(L.dev.map(function(d,i){return '<div class="proj"><div class="proj-head"><b>'+esc(d.name)+'</b><span class="price">'+(d.st==="build"?"興建中":"賣掉 "+pct(d.sold))+'</span></div>'+bar(d.st==="build"?d.f:d.sold,1,"var(--bar-info)")+(d.st==="sell"?'<div class="btnrow">'+btn("剩下的改出租","wkRent",i,"ghost sm")+'</div>':"")+'</div>';}).join("")+
    bzHead("預售多少")+bzPick("bfs","pre:",WPRE.map(function(x,i){return [i,x.name,x.cut?"售價 −"+pct(x.cut):""];}),bf("pre",1))+Object.keys(WDEV).map(function(k){var D=WDEV[k],e=devBlock(k);return item(D.name,D.desc+"・成本 "+fmtMoney(D.cost)+"・約 "+D.days+" 天"+(e?'<br><span class="bad-t">'+e+'</span>':""),btn("動工","wkDev",k,"sm",!!e));}).join("")+(L.rent?sub("租金收入每月 "+fmtMoney(L.rent)):"")));
  return h;
};
act("wkSafe",workSafe,"大家重新上了一次安全課","good");act("wkPh",function(v){var a=v.split(":");return workPhase(a[0],+a[1]);});act("wkCrew",function(v){var a=v.split(":");return workCrew(a[0],+a[1]);});
act("wkExt",function(v){return workExt(v);},"外面的師傅來幫忙了");act("wkQ",function(v){return workQuote(+v);});act("wkEq",workEq,"買好了","good");act("wkDev",function(k){return devStart(k,+bf("pre",1));},"動工了！","good");act("wkRent",function(v){return devRent(+v);},"改成出租");

/* ================= 網紅經紀 ================= */
UIB.talent=function(L){
  var h=card("網紅藝人（"+L.art.length+"/"+artCap(L)+"）",'<div class="chips world-chips"><span class="tag">'+TWIND[L.wind].name+"："+TWIND[L.wind].d+'</span><span class="tag">下一季：'+TWIND[L.next].name+'</span></div>'+
    (L.art.length?L.art.map(function(a){
      var s=artSlots(L,a),d=a.until-G.day;return '<div class="proj"><div class="proj-head">'+(a.v?icBox("chip"):"")+'<b>'+esc(a.name)+'</b><span class="tag">'+TPER[a.g].name+'</span><span class="price">'+fanStr(a)+' 粉絲<small class="'+(a.lf>=0?"good-t":"bad-t")+'">'+(a.lf>=0?"+":"−")+fmtNum(Math.abs(a.lf))+'</small></span></div>'+
        (a.off?'<p class="advice">休息中，還有 '+a.off+' 週</p>':'<div class="bz-slots">'+[0,1,2].map(function(i){return sel("taSlot",Object.keys(TSLOT).filter(function(k){return !TSLOT[k].lv||L.lv>=TSLOT[k].lv;}).map(function(k){return [a.id+":"+i+":"+k,TSLOT[k].name];}),a.id+":"+i+":"+s[i],"行程 "+(i+1));}).join("")+'</div>')+
        pline("黏著",a.st)+pline("心力",a.v?100:a.en)+pline("信任",a.tr)+sub("內容力 "+a.ta+"・口條 "+a.ml+"・公司抽 "+pct(a.cut)+"・合約剩 "+(d>0?Math.ceil(d/28)+" 個月":"到期")+"・上週幫公司賺 "+fmtMoney(a.li)+"<br>找上門的業配：「"+a.ad+"」"+(adMatch(a,a.ad)>=1.3?'<span class="good-t">（很合）</span>':adMatch(a,a.ad)<1?'<span class="bad-t">（不搭，粉絲會不開心）</span>':"（普通）"))+
        artMore(a)+(a.man?'<div class="btnrow">'+btn("交回經紀人安排","taAuto",a.id,"ghost sm")+'</div>':"")+'</div>';}).join(""):sub("還沒有藝人。先辦一次海選吧。"))+
    sub("行程平常由經紀人安排，你改了就照你的。拍片要花錢，有攝影棚會少一半。一個月接超過 4 次業配，粉絲會覺得都在賣東西。心力低於 25 很容易出事。"));
  h+=card("網紅招募",Object.keys(TCH).map(function(k){var T=TCH[k],e=scoutBlock(k);return item(T.name,T.desc+(e&&T.lv&&L.lv<T.lv?'<br><span class="bad-t">'+e+'</span>':""),btn(T.c?fmtMoney(T.c*(k==="virt"?1:bizScale())):"免費","taScout",k,"sm",!!e,e));}).join("")+
    (L.cand.length?bzHead("這次找到的人")+bzPick("bfs","cut:",[[.3,"抽 30%","信任較高"],[.4,"抽 40%","一般"],[.5,"抽 50%","信任較低"]],bf("cut",.4))+L.cand.map(function(a){return item(esc(a.name)+"・"+TPER[a.g].name,fanStr(a)+" 粉絲・內容力大約 "+a.gs+"・信任 "+Math.round(a.tr)+"・風險 "+["很低","低","中","高"][a.rk],btn(signFee(a)?fmtMoney(signFee(a)):"簽約","taSign",a.id,"sm",L.art.length>=artCap(L)));}).join(""):sub("每週可以找一次人。")));
  return h;
};
ACT.taSlot=function(v){var a=v.split(":"),e=setSlot(a[0],+a[1],a[2]);if(e)toast(e);UI.render();};
act("taAuto",autoSlot);act("taScout",scout,"有人來應徵了","good");act("taSign",function(id){return signArt(id,+bf("cut",.4),2);},"簽約成功！","deal");

/* ================= AI 公司 ================= */
UIB.aico=function(L){
  var U=aiUnits(L),n=aiNeed(L),r=aiServe(L),mk=aiMarket(),T=L.train,st=Math.round(10*Math.max(1,bizScale()));
  var h=card("AI 公司的客戶",'<div class="statline">'+stat2("上線客戶",L.live.length)+stat2("每月月費",bzM(sum(L.live,aiFee)))+stat2("測試中",L.wait.length)+'</div>'+
    (r<1?'<p class="advice bad">算力不夠，客戶會覺得變慢。把更多算力分給服務，或買機櫃。</p>':"")+
    (L.live.length?longList("ai",L.live,function(c){return '<div class="item"><span class="who"><b>'+esc(c.c)+"・"+esc(c.n)+'</b><small>每月 '+fmtMoney(aiFee(c))+"・"+(c.m?"佔 "+c.u+" 單位":"用租來的模型")+"・每季出狀況 "+pct(c.e)+'・'+AFEE[c.fm||0].name+(c.g>1.05?"・用量 ×"+c.g.toFixed(1):"")+'</small>'+pline("滿意",c.sat)+'</span></div>';},8):sub("案子做完、測試過後，客戶會每個月付費。"))+aiFmRow(L));
  h+=card("AI 公司的算力",'<div class="statline">'+stat2("全部算力",Math.round(U))+stat2("客戶要用",Math.round(n))+stat2("機櫃",L.racks+"/"+rackCap())+'</div>'+(L.heat>0?'<p class="advice warn">機房太熱，算力只剩七成（'+L.heat+' 天）</p>':"")+
    ["服務客戶","訓練模型","做研究"].map(function(t,i){return bzStep(t,["分太少客戶會抱怨","越多越快練好","每 10 單位每天 +1 研究點"][i]+"・"+Math.round(U*L.split[i]/100)+" 單位","aiSplit",i+":-10",i+":10",L.split[i]+"%",L.split[i]<=0,L.split[i]>=100);}).join("")+
    '<div class="btnrow">'+btn("買 1 櫃 "+fmtMoney(RACK.cost),"aiRack",1,"sm",L.racks>=rackCap()||G.money<RACK.cost)+(rackCap()-L.racks>=10?btn("買 10 櫃","aiRack",10,"ghost sm",G.money<RACK.cost*10):"")+'</div>'+bzStep("雲端算力","每單位每月 $"+CLOUD_FEE+"，最短租 28 天","aiCloud",-1,1,L.cloud,!L.cloud,false)+sub("一櫃 "+RACK.u+" 單位，每月電費 "+fmtMoney(RACK.fee)+"。蓋模型實驗室、機房和資料中心可以放更多。加租一次 "+st+" 單位。"));
  h+=card("AI 公司的模型",'<div class="statline">'+stat2("市場水準",mk.toFixed(1))+stat2("租來的模型",(mk-5).toFixed(1))+stat2("自家模型",L.models.length)+'</div>'+
    item("租來的模型","不用算力，但是報酬 −20%、月費只拿一半",L.use?btn("改用","aiUse",0,"ghost sm"):"使用中")+
    L.models.slice().reverse().map(function(m){return item(esc(m.n)+"・"+ASIZE[m.k].name+"・擅長"+ASP[m.sp],"能力 "+m.cap.toFixed(1)+(m.cap>mk?'<span class="good-t">　超過市場</span>':"")+"・擅長的案子 +10，其他 −10",L.use===m.id?"使用中":btn("改用","aiUse",m.id,"ghost sm"));}).join("")+
    (T?bzHead("正在訓練"+ASIZE[T.k].name+"模型（"+ASP[T.sp]+"）")+bar(T.d,T.n,"var(--bar-info)")+sub("進度 "+pct(T.d/T.n)):L.lv<2?sub("事業 2 級以後，可以訓練自己的模型。"):'<div class="btnrow">'+btn("訓練新模型","aiDlg","","sm")+'</div>')+
    (L.models.length&&!L.auto?bzHead("公司自己用 AI 助手")+sub("全公司都能用自家模型幫忙，但是大家會擔心被取代。")+'<button class="choice" data-act="aiHelp" data-v="2">先上課再用<small>花 '+fmtMoney(bizUnit()*3)+"，一個月後產出 +6%，能力 +1"+'</small></button><button class="choice" data-act="aiHelp" data-v="3">想用的人先用<small>士氣 +2，產出 +3%</small></button><button class="choice" data-act="aiHelp" data-v="1">全公司馬上用<small>產出 +6%，士氣 −8</small></button>':L.auto?sub("公司正在用 AI 助手，全公司產出 "+["","+6%","+6%","+3%"][L.auto]+"。"):"")+
    (L.lv>=4?'<div class="btnrow">'+btn(L.api?"停止開放模型":"開放別人付費使用","aiApi","","ghost sm")+'</div>':"")+(L.odd?sub("展示櫃裡有 "+L.odd+" 個練壞的怪模型。"):""));
  return h;
};
act("aiSplit",function(v){var a=v.split(":");return setSplit(+a[0],+a[1]);});act("aiRack",function(v){return buyRack(+v);},"機櫃裝好了","good");act("aiCloud",function(v){return setCloud(+v);});act("aiUse",useModel);act("aiApi",setApi);act("aiHelp",function(v){return aiHelp(+v);},"大家開始用了","good");
ACT.aiDlg=function(){UI.dlg("AI 公司","訓練新模型",function(){var L=bizL("aico"),k=bf("aik","s"),d=bf("aid","buy"),s=bf("ais","lang"),e=trainBlock(k,d),tr=aiUnits(L)*L.split[1]/100;
  return bzHead("規模")+bzPick("bfs","aik:",Object.keys(ASIZE).map(function(q){return [q,ASIZE[q].name,"市場 "+(ASIZE[q].cap>0?"+":"")+ASIZE[q].cap,L.lv<ASIZE[q].lv];}),k)+bzHead("專長")+bzPick("bfs","ais:",Object.keys(ASP).map(function(q){return [q,ASP[q],""];}),s)+
    bzHead("資料來源")+Object.keys(ADATA).map(function(q){var D=ADATA[q];return '<button class="choice'+(q===d?" on":"")+'" data-act="bfs" data-v="aid:'+q+'"'+(D.min&&L.live.length<D.min?" disabled":"")+'>'+D.name+"　"+(D.c?fmtMoney(dataCost(k,q)):"免費")+'<small>'+D.desc+"・能力 "+(D.q>0?"+":"")+D.q+'</small></button>';}).join("")+
    '<div class="spec-detail">預估能力約 <b>'+(aiMarket()+ASIZE[k].cap+clamp((roleSkill("mle")-50)*.3,-6,9)+ADATA[d].q+AI_RES.filter(done).length*2).toFixed(0)+"</b>（市場 "+aiMarket().toFixed(0)+"）。"+(tr>0?"照現在的算力大約 "+Math.ceil(ASIZE[k].ud/tr)+" 天。":"現在沒有分算力給訓練。")+(e?'<br><span class="con">'+e+'</span>':"")+'</div>';
  },function(){return '<button class="big-btn" data-act="aiGo"'+(trainBlock(bf("aik","s"),bf("aid","buy"))?" disabled":"")+'>開始訓練</button>';});};
ACT.aiGo=function(){var e=trainStart(bf("aik","s"),bf("ais","lang"),bf("aid","buy"));if(e){toast(e);sfx("error");return;}ACT.dlgX();toast("開始訓練了");sfx("good");};

/* ================= 活動展演 ================= */
UIB.event=function(L){
  var l=bizProj("event").filter(function(p){return p.box;}).concat(L.own?[L.own]:[]);
  return card("活動預算箱",wxRow()+(l.length?l.map(function(p){var n=sum(EBOX_KEYS,function(k){return p.box[k];});return '<div class="proj"><div class="proj-head"><b>'+esc(p.own?p.name:p.client+"・"+p.name)+'</b><span class="price">'+(p.phase==="show"?"進行中":p.own?(p.day-G.day)+" 天後開場":"做完就開場")+'</span></div>'+sub("場勘說要小心「"+EBOX[p.risk[0]]+"」和「"+EBOX[p.risk[1]]+"」・還有 "+(evCap(p)-n)+" 格沒分"+(p.open?"・戶外，怕下雨":""))+
      EBOX_KEYS.map(function(k){return bzStep(EBOX[k]+(p.risk.indexOf(k)>=0?" ⚠":""),"","evMove",p.id+":"+k+":-1",p.id+":"+k+":1",p.box[k],p.phase==="show"||p.box[k]<=0,p.phase==="show"||n>=evCap(p)||p.box[k]>=5);}).join("")+eventMore(p)+'</div>';}).join(""):sub("沒有正在準備的活動。接一件活動案，分配 10 格預算，開場那天撐過 5 個狀況。"))+
    sub("辦過 "+L.shows+" 場・完美落幕 "+L.perf+" 場。接到案子先收三成訂金。5 關全過，報酬 ×1.18。"))+
    card("活動自己主辦",(L.lv<3?sub("事業 3 級以後，可以自己辦活動賣票。"):Object.keys(EOWN).map(function(k){var E=EOWN[k],e=ownBlock(k);return item(E.name,"成本 "+fmtMoney(E.c*Math.sqrt(bizScale()))+"，28 天後開場。票會慢慢賣，最後一週早鳥票先進帳"+(e?'<br><span class="bad-t">'+e+'</span>':""),btn("主辦","evOwn",k,"sm",!!e));}).join("")));
};
act("evMove",function(v){var a=v.split(":");return evMove(a[0],a[1],+a[2]);});act("evOwn",ownStart,"開始籌備！","good");

/* ================= 餐飲品牌 ================= */
UIB.food=function(L){
  var c={};L.shops.forEach(function(s,i){(c[s.t]=c[s.t]||[]).push(i);});var net=sum(L.shops,function(s){return shopNet(L,s);});
  return card("餐飲店面（"+L.shops.length+"/"+FCAP[L.lv]+"）",'<div class="statline">'+stat2("每月淨利約",bzM(net))+stat2("加盟店",L.fr)+stat2("賣出幾份",fmtNum(G.stats.bowls||0))+'</div>'+pline("品質",L.q)+(L.q<50?'<p class="advice bad">品質低於 50，可能出現食安問題。</p>':"")+
    Object.keys(FSHOP).map(function(t){var T=FSHOP[t],e=foodOpenBlock(t),n=c[t]?c[t].length:0;return item(T.name+(n?" ×"+n:""),T.desc+foodInfo(L,t)+(L.lv<T.lv?'<br><span class="bad-t">事業 '+T.lv+' 級</span>':""),btn(fmtMoney(shopCost(t)),"fdOpen",t,"sm",!!e,e));}).join("")+
    '<div class="btnrow">'+btn("簽一家加盟 +"+fmtMoney(30000*opsMul(.5)),"fdFr","","ghost sm",L.lv<2||L.fr>=L.shops.length*2)+'</div>'+sub("加盟馬上收錢，但是品質掉得比較快。人越多、能力越高，品質越好。"))+
    foodMoney(L)+card("餐飲菜單",sub("選 "+FMENU[0]+" 到 "+FMENU[1]+" 道。人氣越高越好。「本」是食材成本，越高越吃錢，但是可以賣貴一點；「快」是出餐速度。這一季流行：<b>"+L.hot.map(function(k){return DISH[k][0];}).join("、")+"</b>")+'<div class="chip-row bz-menu">'+Object.keys(DISH).map(function(k){var D=DISH[k];return '<button class="'+(L.menu.indexOf(k)>=0?"on":"")+'" data-act="fdDish" data-v="'+k+'">'+D[0]+(L.hot.indexOf(k)>=0?" ♥":"")+'<small>人氣'+D[1]+" 本"+D[2]+" 快"+D[3]+'</small></button>';}).join("")+'</div>'+
      sub("菜單力 ×"+menuMul(L).toFixed(2)+"・招牌菜 "+L.sig+"/3")+'<div class="btnrow">'+btn("全公司試吃新菜 "+fmtMoney(bizUnit()*.8),"fdNew","","sm",G.day-L.newD<28)+'</div>');
};
act("fdOpen",foodOpen,"新店開幕！","fanfare");act("fdFr",foodFr,"加盟店簽約了","deal");act("fdDish",foodDish);act("fdNew",foodNew,"大家吃得很開心","good");

/* ================= 選物電商 ================= */
UIB.shop=function(L){
  var b=sum(L.goods,function(g){return g.buy;}),lf=sum(L.goods,function(g){return g.left;}),pl=L.st==="plan";
  return card("選物檔期："+(L.name||seaNow().name),(pl?sub("每種商品要進多少？預測誤差大約 ±"+Math.round(shopErr(L)*100)+"%，"+Math.max(0,L.due-G.day)+" 天內決定。"):L.st==="sell"?sub("第 "+L.wk+" 週・已經賣掉 "+pct(1-lf/Math.max(1,b))+"・收回 "+fmtMoney(L.rev)+"／成本 "+fmtMoney(L.cost)):sub("這個檔期沒有進貨，等下一檔。"))+
    L.goods.map(function(g,i){return pl?bzStep(g.n,"預測賣 "+g.est+" 件・進 "+Math.round(g.est*SQTY[g.q][1])+" 件・成本 $"+g.c+"・退貨 "+pct(g.r)+"・賣不完收回 $"+g.s,"shQty",i+":"+(g.q-1),i+":"+(g.q+1),SQTY[g.q][0],g.q<=0,g.q>=SQTY.length-1):'<div class="item"><span class="who"><b>'+g.n+'</b><small>進 '+g.buy+" 件・剩 "+g.left+' 件</small>'+bar(g.buy-g.left,Math.max(1,g.buy),"var(--bar-info)")+'</span></div>';}).join("")+
    (pl?'<div class="btnrow">'+btn("進貨 "+fmtMoney(shopCash(L)),"shBuy","","",G.money<shopCash(L))+'</div>':"")+sub("請數據分析師可以讓預測更準。"))+shopMore(L)+
    (L.hist.length?card("選物紀錄",L.hist.map(function(x){return item(x.n,"賣掉 "+pct(x.r),money(x.p));}).join("")):"");
};
act("shQty",function(v){var a=v.split(":");return shopQty(+a[0],+a[1]);});act("shBuy",shopBuy,"貨進好了","deal");

/* ================= 企業顧問 ================= */
UIB.consult=function(L){
  var l=bizProj("consult").filter(function(p){return p.pz;});
  return card("企業顧問的案子",(l.length?l.map(function(p){var Z=p.pz,P=PUZ[Z.i];return '<div class="proj"><div class="proj-head"><b>'+esc(p.client)+"："+P.t+'</b></div>'+sub("老闆說：「"+P.say+"」")+
      (Z.ans<0?conFeeRow(p,L):"")+(Z.ans<0?bzHead("去哪裡查？（還能查 "+Z.act+" 次）"):"")+PLACE.map(function(n,w){return Z.seen.indexOf(w)>=0?'<p class="advice bz-clue"><b>'+n+'</b>：'+conClue(p,w)+'</p>':Z.ans<0?'<button class="choice bz-look" data-act="conLook" data-v="'+p.id+":"+w+'"'+(Z.act<=0?" disabled":"")+'>'+n+'</button>':"";}).join("")+
      bzHead(Z.ans<0?"你認為真正的原因是？":"你的判斷")+P.c.map(function(c,i){return Z.ans<0?'<button class="choice" data-act="conAns" data-v="'+p.id+":"+i+'">'+c[0]+'</button>':Z.ans===i?sub("「"+c[0]+"」，案子做完就會知道對不對。"):"";}).join("")+'</div>';}).join(""):sub("沒有要診斷的案子。接一件顧問案，先查線索再下判斷。"))+
    sub("對了 "+L.right+" 件、錯了 "+L.wrong+" 件・目前連對 "+L.streak+" 件"))+
    conMore(L)+card("企業顧問的長期客戶",(L.stay.length?L.stay.map(function(s){return item(esc(s.c),"還有 "+s.left+" 個月",fmtMoney(s.f)+"/月");}).join(""):sub(L.lv<3?"事業 3 級以後，判斷正確的客戶可能會請你長期駐點。":"判斷正確時，有一半機率談成長期駐點。"))+
      (L.lv>=4?bzHead("年度趨勢報告")+sub("花 "+fmtMoney(bizUnit()*10)+" 出版，下一季市場會真的往你說的方向走。")+'<div class="frow">'+sel("bfs",CAT_KEYS.map(function(k){return ["rpt:"+k,CATS[k].name];}),"rpt:"+bf("rpt","tool"),"看好哪一種產品")+btn(L.rptY===G.year?"今年出過了":"出版","conRpt","","sm",L.rptY===G.year)+'</div>':""));
};
act("conLook",function(v){var a=v.split(":");return conLook(a[0],+a[1]);});act("conAns",function(v){var a=v.split(":");return conAns(a[0],+a[1]);},"判斷交出去了","good");act("conRpt",function(){return conReport(bf("rpt","tool"));},"報告上了頭條","fanfare");

/* ================= 影視動畫 ================= */
UIB.film=function(L){
  var C=L.cur,g=bf("fg",L.hot),s=bf("fs","s"),f=+bf("ff",0);
  return card("影視作品",sub("觀眾現在想看<b>"+FGEN[L.hot].name+"</b>，看膩了"+FGEN[L.cold].name+"。")+(C?'<div class="proj"><div class="proj-head"><b>《'+esc(C.name)+'》</b><span class="tag">'+FGEN[C.g].name+"・"+FSCALE[C.s].name+'</span></div>'+bar(C.d,C.n,"var(--bar-info)")+sub("進度 "+pct(C.d/C.n)+"・品質大約 "+Math.round(filmQ(C))+"・"+FCAST[C.cast==null?1:C.cast].name+(C.wait>0?'<span class="warn-t">・等檔期 '+C.wait+" 天</span>":""))+sub(filmOdds(L,C).map(function(v,i){return FRES[i][0]+" "+pct(v);}).join("・"))+'</div>':
      bzHead("題材")+'<div class="chip-row">'+Object.keys(FGEN).map(function(k){return '<button class="'+(k===g?"on":"")+'" data-act="bfs" data-v="fg:'+k+'">'+FGEN[k].name+(k===L.hot?" ♥":"")+'</button>';}).join("")+'</div>'+
      bzHead("規模")+bzPick("bfs","fs:",Object.keys(FSCALE).map(function(k){return [k,FSCALE[k].name,fmtMoney(filmCost(k)),L.lv<FSCALE[k].lv];}),s)+bzHead("錢從哪來")+bzPick("bfs","ff:",FFUND.map(function(x,i){return [i,x.name,i?"成本和收入都分一半":"賺賠都自己的"];}),f)+
      castRow(L)+'<div class="btnrow">'+btn("開拍","fmGo","","",!!filmBlock(s,f))+'</div>'+(filmBlock(s,f)?sub(filmBlock(s,f),"bad-t"):"")+sub("設計師會先做自己的片，剩下的時間才接案。品質越高，賠錢的機率越低。票房有一半要分給戲院。"))+filmMore(L))+
    (L.done.length?card("影視作品紀錄",L.done.slice(0,8).map(function(d){return item("《"+esc(d.n)+"》","第 "+d.y+" 年・"+FGEN[d.g].name+"・"+(d.w===3?"賣給串流":FRES[d.r][0]),money(d.v-d.c));}).join("")):"");
};
act("fmGo",function(){return filmStart(bf("fg",bizL("film").hot),bf("fs","s"),+bf("ff",0),+bf("fc",1));},"開拍！","fanfare");

/* ================= 資安應變 ================= */
UIB.cyber=function(L){
  var can=cyCan(L),n=L.cl.length;return card("資安待命室",'<div class="statline">'+stat2("客戶",n+"/"+CYCAP[L.lv])+stat2("顧得來",can)+stat2("每月月費",bzM(sum(L.cl,function(c){return c.f;})))+'</div>'+(n>can?'<p class="advice bad">待命的人顧不來這麼多客戶，出事時會來不及。</p>':"")+
    bzStep("待命的工程師","每人每天留 20 點，能顧 "+cyPer(L)+" 位客戶","cyOn",-1,1,L.on,L.on<=0,L.on>=Math.max(1,staffOf("eng").length))+sub("救援成功 "+L.res+" 次・失敗 "+L.miss+" 次"))+
    cyMore(L)+card("資安月費客戶",L.cl.length?longList("cy",L.cl.slice().sort(function(a,b){return a.sc-b.sc;}),function(c){return cyCli(L,c);},8):sub("做完健檢或救援案，客戶可能會簽月費合約。"));
};
act("cyOn",function(v){return cyOn(+v);});

/* ================= 教育學院 ================= */
UIB.edu=function(L){
  var s=bf("es","code"),n=+bf("en",0);return card("教育學院的班（"+eduRun(L)+"/"+ECAP[L.lv]+"）",'<div class="statline">'+stat2("畢業生",L.grad)+stat2("學費","$"+eduFee()+"/人")+stat2("開過",L.term+" 班")+'</div>'+pline("口碑",L.w)+
    (L.cls.length?L.cls.map(function(c){return '<div class="item"><span class="who"><b>'+ESUB[c.s].name+"・"+ESIZE[c.n][1]+" "+c.st+' 人'+(c.star?"・名師":c.corp?"・企業包班":"")+'</b><small>'+(c.rec?"招生中，"+c.rec+" 天後開課・坐到 "+eduEven(c)+" 人才打平":lamp(c.corp||c.st>=eduEven(c)?"g":"r",c.corp||c.st>=eduEven(c)?"有賺":"人太少"))+"・還有 "+Math.ceil((c.left+c.rec)/7)+" 週畢業・教學品質 "+Math.round(c.qn?c.qs/c.qn:eduQ(L,c))+(eduStale(L,c.s)?'<span class="warn-t">・教材舊了</span>':"")+'</small>'+bar(56-c.left,56,"var(--bar-info)")+'</span></div>';}).join(""):sub("現在沒有開班。"))+
    '<label class="chk"><input type="checkbox" data-edu="1"'+(L.auto?" checked":"")+'><i></i><span>畢業後自動再開一樣的班</span></label>')+
    card("教育學院開新班",bzHead("教什麼")+'<div class="chip-row">'+Object.keys(ESUB).map(function(k){return '<button class="'+(k===s?"on":"")+'" data-act="bfs" data-v="es:'+k+'">'+ESUB[k].name+eduTag(L,k)+'<small>'+eduDemand(L,k)+' 人想上</small></button>';}).join("")+'</div>'+bzHead("多大的班")+bzPick("bfs","en:",ESIZE.map(function(z,i){return [i,z[1],eduSize(L,i)+" 人・品質 "+["+7","+1","−7","−17"][i]];}),n)+
      eduMore(L,s,n)+(eduStale(L,s)?'<p class="advice warn">這門課的教材跟不上時代了。'+btn("更新教材 "+fmtMoney(bizUnit()),"edMat",s,"ghost sm")+'</p>':"")+'<div class="btnrow">'+btn("開班 "+fmtMoney(eduCost(Math.min(eduSize(L,n),eduDemand(L,s)))),"edOpen","","",!!eduBlock(s,n,+bf("est",0)))+'</div>'+(eduBlock(s,n,+bf("est",0))?sub(eduBlock(s,n,+bf("est",0)),"bad-t"):"")+sub("教得好口碑會變好，下一期更多人。畢業生會來應徵「"+ROLES[ESUB[s].r].name+"」，能力比一般人高。"));
};
document.addEventListener("change",function(e){if(e.target.dataset&&e.target.dataset.edu&&bizL("edu"))bizL("edu").auto=e.target.checked?1:0;});
act("edOpen",function(){return eduOpen(bf("es","code"),+bf("en",0),{star:+bf("est",0)});},"開始招生了","good");act("edMat",eduMat,"教材更新了","good");

/* ================= 電競戰隊 ================= */
UIB.esport=function(L){
  var S=L.sea,o=S?S.tb[S.wk%7]:null,top=esTop(L);
  return card("電競賽季："+ESCUP[L.tier],(S?'<div class="statline">'+stat2("排名","第 "+esRank(L)+" 名")+stat2("戰績",S.w+" 勝 "+S.l+" 敗")+stat2("週次",(S.wk+1)+"/14")+'</div>'+(S.last?sub("上一場"+S.last):"")+'<div class="spec-detail">下一場對「<b>'+o.n+'</b>」，勝率約 '+pct(esP(L,o))+(L.hint?"。研究結果：他們會用<b>"+ESTAC[L.hint].name+"</b>":"")+'</div>':sub("休賽期。每年兩季，1 月和 7 月開打。"))+
      bzHead("這週怎麼練")+bzPick("esPlan","",Object.keys(ESDO).map(function(k){return [k,ESDO[k].name,ESDO[k].desc];}),L.plan)+bzHead("主要戰術")+bzPick("esTac","",Object.keys(ESTAC).map(function(k){return [k,ESTAC[k].name,"剋"+ESTAC[ESTAC[k].beat].name+"・熟練 "+Math.round(L.prof[k])];}),L.tac)+(leadOf("esport")?sub("練習內容由負責人安排。"):""))+
    esMore(L)+card("電競選手",'<div class="statline">'+stat2("粉絲",fmtNum(L.fans))+stat2("每月贊助",bzM(esSponsor(L)))+'</div>'+L.pl.slice().sort(function(a,b){return b.sk-a.sk;}).map(function(p){return '<div class="item"><span class="who"><b>'+esc(p.n)+(top.indexOf(p)>=0?"":"（替補）")+'</b><small>實力 '+p.sk+esTag(L,p)+'</small>'+pline("狀態",p.fm)+'</span>'+(L.mk.length&&L.pl.length>6?'<span class="price">'+btn("賣 "+fmtMoney(esWorth(p)),"esSell",p.id,"ghost sm")+'</span>':"")+'</div>';}).join("")+
      '<div class="btnrow">'+btn("辦選拔 "+fmtMoney(bizUnit()*2),"esScout","","sm",G.day-L.scD<28)+'</div>'+L.cand.map(function(p){return item(esc(p.n),"實力 "+p.sk+"・潛力 "+(p.pot>=15?"很高":p.pot>=9?"不錯":"普通"),btn(fmtMoney(esSignCost(p)),"esSign",p.id,"sm",G.money<esSignCost(p)));}).join("")+sub("簽下新人，最弱的那位會退下來。"))+
    (L.hist.length?card("電競戰績",L.hist.slice(0,6).map(function(x){return item("第 "+x.y+" 年 "+ESCUP[x.t],x.w+" 勝","第 "+x.r+" 名");}).join("")):"");
};
act("esPlan",esPlan);act("esTac",esTac);act("esScout",esScout,"有新人來了","good");act("esSign",esSign,"新選手加入！","deal");

/* ================= 旅宿 ================= */
UIB.inn=function(L){
  var pk=innPeak();return card("旅宿",'<div class="statline">'+stat2("客房",L.rooms+"/"+INCAP[L.lv])+stat2("住房率",pct(L.occ))+stat2("房價",bzM(innRate(L,pk?2:0)))+'</div>'+pline("評價",L.rv)+pline("房間品質",L.q)+(L.say?'<p class="advice">最新評論：「'+L.say+'」</p>':"")+
    '<div class="btnrow">'+btn("加 1 間 "+fmtMoney(innCost()),"inAdd",1,"sm",L.rooms>=INCAP[L.lv]||G.money<innCost())+(INCAP[L.lv]-L.rooms>=5?btn("加 5 間","inAdd",5,"ghost sm",G.money<innCost()*5):"")+btn("重新裝修 "+fmtMoney(innUpCost()),"inUp","","ghost sm",L.q>=INN_Q[L.lv]||G.money<innUpCost())+'</div>')+
    innMore(L)+card("旅宿房價",(leadOf("inn")?sub("房價由負責人決定。"):["平日","週末","旺季"].map(function(n,i){return bzHead(n+(i===2&&pk||i<2&&!pk?"（現在）":""))+bzPick("inPrice",i+":",INP.map(function(p,j){return [j,p[0],"×"+p[1]];}),L.price[i]);}).join(""))+
      bzHead("一年的人潮")+'<div class="bz-months">'+INS.map(function(v,i){return '<div class="'+(i===G.month-1?"on":"")+'"><i style="height:'+Math.round(v*26)+'px"></i><small>'+(i+1)+'</small></div>';}).join("")+'</div>'+sub("淡季降價留住客人，旺季可以賣貴一點。太貴評價會掉。"));
};
act("inAdd",function(v){return innAdd(+v);},"新客房完成","good");act("inUp",innUp,"裝修好了","good");act("inPrice",function(v){var a=v.split(":");return innPrice(+a[0],+a[1]);});

/* ================= 首頁、提醒、員工轉職 ================= */
var _bzHome=PANELS.home;
PANELS.home=function(){
  var h=_bzHome(),ks=bizKeys();if(!ks.length)return h;
  var c=card("公司的事業",ks.map(function(k){var L=bizL(k);return '<div class="item link" data-act="bzGo" data-v="'+k+'">'+icBox(BIZ[k].ic,BIZ[k].tone)+'<span class="who"><b>'+BIZ[k].name+" "+L.lv+" 級</b><small>"+(G.biz.goal[k]?lamp(bizLamp(k))+"・":"")+(G.biz.goal[k]?"上月收入 "+fmtMoney(L.last):"目標："+BIZ[k].goal)+'</small></span></div>';}).join("")+(G.biz.todo.length?'<div class="btnrow">'+btn("有 "+G.biz.todo.length+" 件事等你決定","sv","proj:biz","sm")+'</div>':""));
  var i=h.indexOf('<div class="card');return i<0?h+c:h.slice(0,i)+c+h.slice(i);
};
var _bzAdv=adviceList;adviceList=function(){
  var a=_bzAdv();if(!bizKeys().length)return a;
  if(G.co!=="soft")a=a.filter(function(x){return !/^公司還沒有|^外包案只能養活/.test(x[1]);});
  var B=G.biz,low=Object.keys(B.cov).filter(function(t){return B.cov[t]<.6;});
  if(low.length)a.unshift(["warn","「"+low.map(function(t){return OUT_NAME[t];}).join("、")+"」的人手不夠，事業的成果會變差。多找一位"+low.map(rolesOf).join("、")+"。"]);
  if(!G.offers.some(function(o){return o.biz;})&&!G.projects.some(function(p){return p.biz;})&&G.day>5)a.push(["","目前沒有事業相關的案子。業務人員會帶來更多案子。"]);
  return a.slice(0,5);
};
var _bzBadge=UI.badges;UI.badges=function(){_bzBadge();var n=G.biz.todo.length;if(!n)return;var b=document.querySelector('#toolbar button[data-tab="proj"]');if(!b)return;var o=b.querySelector(".badge-n");if(o)o.remove();var s=document.createElement("span");s.className="badge-n gold";s.textContent="!";b.appendChild(s);};
var _bzStaff=staffCard;staffCard=function(s){
  if(!bizKeys().length)return _bzStaff(s);var l=openRoles().filter(function(r){return r!==s.role;});
  return _bzStaff(s)+'<div class="card insp"><h2>'+icon("book")+'<span>轉職</span></h2><div class="frow">'+sel("bfs",l.map(function(r){return ["rt:"+r,ROLES[r].name];}),"rt:"+(l.indexOf(bf("rt",""))>=0?bf("rt",""):l[0]),"要轉做什麼")+btn("轉職 "+fmtMoney(retrainCost(s)),"bzRetrain",s.id,"sm")+'</div>'+sub("上課 10 天，能力剩七成，可以轉做別的工作。")+'</div>';
};
act("bzRetrain",function(id){var s=findStaff(+id),l=openRoles().filter(function(r){return r!==s.role;}),r=bf("rt",l[0]);return retrain(+id,l.indexOf(r)>=0?r:l[0]);},"他去上課了","good");

/* ================= 創立公司：選哪一種 ================= */
var _bzStart=UI.startScreen;
UI.startScreen=function(){
  _bzStart();UI.so.co="soft";var g=$("coGrid"),D=$("coDetail");
  function info(k){return k==="soft"?CO_SOFT:BIZ[k];}
  function draw(){
    var k=UI.so.co,B=info(k),sc=UI.so.tab==="scen";$("coBox").style.display=sc?"none":"";
    g.innerHTML=CO_KEYS.map(function(q){var x=info(q);return '<button type="button" class="spec-card'+(q===k?" on":"")+'" data-co="'+q+'"><span class="ic" style="background:'+x.tone+'">'+icon(x.ic)+'</span><b>'+x.name+'</b><small>'+BIZ_HARD[x.hard]+(BIZ_EASY.indexOf(q)>=0?"・新手推薦":"")+'</small></button>';}).join("");
    D.innerHTML="<b>"+B.name+"</b>："+B.d+'<br><span class="pro">一開始有：'+B.start+(B.team?"、"+B.team.map(function(r){return ROLES[r].name;}).join("、"):"")+'</span><br>第一個目標：'+B.goal+(B.money?'<br><span class="con">起始資金 '+(B.money<0?"−":"+")+fmtMoney(Math.abs(B.money))+'</span>':"");
  }
  g.onclick=function(e){var b=e.target.closest("[data-co]");if(!b)return;UI.so.co=b.dataset.co;draw();};
  var c0=$("startPlus").onclick;$("startPlus").onclick=function(e){c0(e);draw();};draw();
};
function startToast(){return bizKeys().length?"歡迎來到 "+G.name+"！到「專案 → 事業」看看"+BIZ[G.co].name+"怎麼玩":"歡迎來到 "+G.name+"！先到「專案」接第一個案子吧";}
