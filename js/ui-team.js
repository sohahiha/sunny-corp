"use strict";
/* ================= 六個行業補上的玩法：畫面（規則在 sys-team.js） ================= */

/* ================= 網紅 ================= */
function tgPick(L){return arrOf(UI.tgp).filter(function(i){var a=artOf(i);return a&&!a.off&&!tgIn(L,i);});}
function groupCard(L){
  if(L.lv<3)return card("網紅團體",sub("事業 3 級以後，可以讓 3 到 5 位藝人組成一個團。"));var h=L.gp.map(function(g){
    var l=tgArt(g);return '<div class="proj"><div class="proj-head"><b>'+g.n+'</b><span class="tag">'+tgVibe(l)+' 種個性</span><span class="price">'+(g.l?"上週演出 "+fmtMoney(g.l):"第 "+(g.w+1)+" 週")+'</span></div>'+sub(l.map(function(a){return esc(a.name)+"（"+TVIBE[a.g]+"）";}).join("、"))+pline("感情",g.b)+
      (leadOf("talent")?sub("這週："+TGDO[g.do].name+"（負責人安排）"):bzHead("這週一起做什麼")+bzPick("tgSet",g.id+":",Object.keys(TGDO).map(function(k){return [k,TGDO[k].name,TGDO[k].d];}),g.do))+'<div class="btnrow">'+btn("解散","tgEnd",g.id,"ghost sm")+'</div></div>';}).join("");
  if(L.gp.length<TGCAP[L.lv]){var fr=L.art.filter(function(a){return !tgIn(L,a.id)&&!a.off;}),P=tgPick(L),e=tgBlock(L,P);
    h+=bzHead("組一個新團（選 3 到 5 位）")+(fr.length>=3?'<div class="chip-row">'+fr.map(function(a){return '<button type="button" class="'+(P.indexOf(a.id)>=0?"on":"")+'" data-act="tgTog" data-v="'+a.id+'">'+esc(a.name)+'<small>'+TPER[a.g].name+"・"+TVIBE[a.g]+'</small></button>';}).join("")+'</div>'+sub(P.length?"目前選了 "+P.length+" 位，有 "+tgVibe(P.map(artOf))+" 種個性。種類越多，越合得來。":"個性不一樣的人，反而更合得來。")+'<div class="btnrow">'+btn("成團","tgMake","","sm",!!e,e)+'</div>':sub("還沒有 3 位有空的藝人。"));}
  return card("網紅團體（"+L.gp.length+"/"+TGCAP[L.lv]+"）",h+sub("粉絲少的人會被帶起來。感情太低會吵架；其中一位特別紅，可能會想單飛。"));
}
ACT.tgTog=function(id){var L=bizL("talent"),P=tgPick(L),i=P.indexOf(+id);if(i>=0)P.splice(i,1);else if(P.length<5)P.push(+id);UI.tgp=P;sfx("click");UI.render();};
act("tgMake",function(){var e=tgMake(tgPick(bizL("talent")));if(!e)UI.tgp=[];return e;},"新團體成立！","fanfare");act("tgSet",function(v){var a=v.split(":");return tgSet(a[0],a[1]);});
ACT.tgEnd=function(id){var g=tgOf(id);if(!g)return;confirmBox("解散「"+g.n+"」？","大家會各自發展，藝人還是公司的。",function(){tgEnd(bizL("talent"),g,"辦了最後一場演出，解散了");memoClear();UI.render();});};
function goodsCard(L){
  if(L.lv<3)return "";var D=L.gd,h;
  if(D){var a0=artOf(D.a);h='<div class="proj"><div class="proj-head"><b>'+(a0?esc(a0.name):"")+"・"+TGD[D.k][0]+'</b><span class="price">剩 '+D.l+"／"+D.q+' 件</span></div>'+bar(D.q-D.l,D.q,"var(--bar-info)")+sub("賣了 "+D.w+"／"+TGWK+" 週・一件 "+fmtMoney(TGD[D.k][2])+"・當初預測會賣 "+D.e+" 件")+'</div>';}
  else{var l=L.art.filter(function(a){return !tgdBlock(L,a);}),a=l.filter(function(x){return x.id===+bf("gda",0);})[0]||l[0],k=bf("gdk","badge"),q=+bf("gdq",1);if(!TGD[k])k="badge";
    if(!a)h=sub("現在沒有人可以出周邊。要有 5,000 位粉絲，而且 4 個月內沒有出過。");else{var E=tgdEst(a,k),n=Math.round(E*TGQ[q][1]/10)*10;
      h='<div class="frow">'+sel("bfs",l.map(function(x){return ["gda:"+x.id,x.name+"（"+fanStr(x)+"）"];}),"gda:"+a.id,"哪一位")+'</div>'+bzHead("做什麼")+bzPick("bfs","gdk:",Object.keys(TGD).map(function(x){var T=TGD[x];return [x,T[0]+(T[4].indexOf(a.g)>=0?" ♥":""),"成本 "+T[1]+"・賣 "+T[2]+"・約 "+tgdEst(a,x)+" 件"];}),k)+bzHead("做多少")+bzPick("bfs","gdq:",TGQ.map(function(x,i){return [i,x[0],Math.round(E*x[1]/10)*10+" 件"];}),q)+
        '<div class="btnrow">'+btn("開始製作 "+fmtMoney(n*TGD[k][1]),"tgdGo",a.id+":"+k+":"+q,"sm",G.money<n*TGD[k][1])+'</div>'+sub("♥ 是跟他的人設很搭的東西。預測不一定準。剩下的會用成本的三成多賣掉。");}}
  return card("網紅的自有周邊",h+(L.gdh.length?bzHead("以前賣過的")+L.gdh.slice(0,4).map(function(x){return item(esc(x.n)+"・"+TGD[x.k][0],"做了 "+x.q+" 件・剩 "+x.l+" 件",money(x.v));}).join(""):""));
}
act("tgdGo",function(v){var a=v.split(":");return tgdMake(a[0],a[1],+a[2]);},"工廠開始做了","deal");
function galaCard(L){
  if(L.lv<4)return "";return card("網紅年度盛典",(L.gl?'<p class="advice">12 月 20 日舉行：'+TGALA[L.gl.s][0]+"。口條最好的藝人會當主持人，感情最好的團體會壓軸。</p>":sub("每年 11 月會問你要不要辦，12 月 20 日舉行。要有 3 位以上的藝人。"))+L.glh.slice(0,3).map(function(h){return bzHead("第 "+h.y+" 年")+h.a.map(function(x){return tmLine(x[0],esc(x[1])+(x[2]?" ★":""));}).join("");}).join(""));
}
function tmLine(a,b){return '<div class="tm-line"><small>'+a+'</small><b>'+b+'</b></div>';}
function abroadArtCard(L){
  if(L.lv<5)return "";var h=L.ov.map(function(o){var a=artOf(o.a);return a?'<div class="proj"><div class="proj-head"><b>'+esc(a.name)+" 在"+TOUT[o.c][0]+'</b><span class="price">'+o.w+"／"+TOWK+' 週</span></div>'+bar(o.w,TOWK,"var(--bar-info)")+sub("當地的反應："+(o.w<2?"才剛到，還不知道":o.s/o.w>=1.3?"非常好":o.s/o.w>=1.1?"不錯":o.s/o.w>=.8?"普通":"有點冷"))+'</div>':"";}).join(""),c=bf("ovc","jp"),l=L.art.filter(function(a){return a.fans>=2e5&&!a.off&&!L.ov.some(function(o){return o.a===a.id;});}),a=l.filter(function(x){return x.id===+bf("ova",0);})[0]||l[0];if(!TOUT[c])c="jp";
  if(L.ov.length<2)h+=a?'<div class="frow">'+sel("bfs",l.map(function(x){return ["ova:"+x.id,x.name+"（"+TPER[x.g].name+"）"];}),"ova:"+a.id,"哪一位")+'</div>'+bzPick("bfs","ovc:",Object.keys(TOUT).map(function(k){return [k,TOUT[k][0],TOUT[k][1].map(function(g){return TPER[g].name;}).join("、")];}),c)+sub(TOUT[c][3])+'<div class="btnrow">'+btn("出發 "+fmtMoney(tovCost()),"tovGo",a.id+":"+c,"sm",!!tovBlock(L,a),tovBlock(L,a))+'</div>':sub("要有 20 萬粉絲的藝人，才有國外的公司會回信。");
  return card("網紅的海外出道",h+(L.ovm>1?sub("現在每月從海外收到大約 "+fmtMoney(L.ovm)+"。"):"")+sub("每個國家喜歡的人設不一樣。去 12 週，人設對了就會紅，之後每月都有收入。"));
}
act("tovGo",function(v){var a=v.split(":");return tovGo(a[0],a[1]);},"飛機起飛了","fanfare");
function staffArtCard(L){
  var e=tstfBlock(L),x=L.art.filter(function(a){return a.sid;})[0];return card("從員工裡發掘網紅",x?sub(esc(x.name)+" 是公司的同事，也是藝人。他工作的時間少一半，離職的話，頻道也會一起走。"):(e?sub(e+"。"):tstfList(L).map(function(q){return item(esc(q.s.name),ROLES[q.s.role].name+"・內容力大約 "+q.v,btn("問問看","tstfGo",q.s.id,"ghost sm"));}).join("")+sub("他很信任公司，也不用簽約金。但是他平常的工作只能做一半。")));
}
act("tstfGo",tstfGo,"他說：「我試試看。」","good");
var _tmTalent=UIB.talent;UIB.talent=function(L){return _tmTalent(L)+groupCard(L)+goodsCard(L)+abroadArtCard(L)+galaCard(L)+staffArtCard(L);};

/* ================= AI ================= */
var _tmAico=UIB.aico;UIB.aico=function(L){var h=_tmAico(L),b='<div class="btnrow">'+btn("訓練新模型","aiDlg","","sm")+'</div>';h=h.replace(sub("事業 2 級以後，可以訓練自己的模型。"),sub("現在可以拿別人公開的模型來微調，要的算力很少。事業 2 級以後，可以從頭訓練自己的。")+b);if(L.bk>0&&!L.train)h=h.replace(b,sub("上次停下來退回的算力，可以抵 "+Math.round(L.bk)+" 單位。")+b);return h;};

/* ================= 餐飲：菜單可以分類看、聯名商品 ================= */
function collabCard(L){
  if(L.lv<2)return "";var C=L.cl,h;if(C){var F=FCOL[C.i];h='<div class="proj"><div class="proj-head"><b>跟'+F[0]+'聯名</b><span class="price">賣了 '+fmtMoney(C.v)+'</span></div>'+bar(C.w,12,"var(--bar-info)")+sub("第 "+C.w+"／12 週・成本 "+fmtMoney(C.c))+'</div>';}
  else h=L.clo.length?L.clo.map(function(i){var F=FCOL[i],n=L.menu.filter(function(k){return DCAT_OF[k]===F[1];}).length;return item(F[0],F[2]+"<br>菜單上有 "+n+" 道"+DCAT[F[1]][0],btn(fmtMoney(fcoCost(L)),"fcoGo",i,"sm",!!fcoBlock(L),fcoBlock(L)));}).join(""):sub("這一季沒有人找你，下一季再看看。");
  return card("餐飲的聯名商品",h+(L.clh.length?bzHead("以前的聯名")+L.clh.slice(0,3).map(function(x){return item(FCOL[x.i][0],"",money(x.v));}).join(""):"")+sub("賣 12 週。菜單上有越多適合他的菜，賣得越好。一道都沒有的話，大概會賠錢。"));
}
act("fcoGo",fcoGo,"聯名商品上架了","deal");
var _tmFood=UIB.food;UIB.food=function(L){
  var c=bf("dcat","all"),h=_tmFood(L),i=h.indexOf('<div class="chip-row bz-menu">');if(i<0)return h+collabCard(L);
  var j=h.indexOf("</div>",i),l=Object.keys(DISH).filter(function(k){return c==="all"||(c==="on"?L.menu.indexOf(k)>=0:DCAT_OF[k]===c);}),cs=dishCats(L.menu);
  var bar1='<div class="chip-row">'+[["all","全部"],["on","菜單上的"]].concat(Object.keys(DCAT).map(function(k){return [k,DCAT[k][0]];})).map(function(q){return '<button type="button" class="'+(q[0]===c?"on":"")+'" data-act="bfs" data-v="dcat:'+q[0]+'">'+q[1]+'</button>';}).join("")+'</div>';
  return h.slice(0,i)+bar1+'<div class="chip-row bz-menu">'+l.map(function(k){var D=DISH[k];return '<button class="'+(L.menu.indexOf(k)>=0?"on":"")+'" data-act="fdDish" data-v="'+k+'">'+D[0]+(L.hot.indexOf(k)>=0?" ♥":"")+'<small>人氣'+D[1]+" 本"+D[2]+" 快"+D[3]+'</small></button>';}).join("")+h.slice(j)+sub("現在的菜單有 "+cs+" 類菜"+(cs>=3?"，夠豐富，客人比較多。":"，湊到 3 類，客人會多一點。"))+collabCard(L);
};

/* ================= 影視：紀錄片的題目、海報 ================= */
function posterArt(d,k){
  k=k||2;var P=FPOS[d.g]||FPOS.love,cv=document.createElement("canvas"),W=72,H=104;cv.width=W*k;cv.height=H*k;var c=cv.getContext("2d");c.scale(k,k);function p(x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h);}
  var h=0;for(var i=0;i<d.n.length;i++)h=(h*31+d.n.charCodeAt(i))%9973;p(0,0,W,H,"#3b2417");p(2,2,W-4,H-4,"#fff8ec");p(5,5,W-10,74,P[0]);p(5,56+h%8,W-10,23-h%8,P[1]);for(i=0;i<12;i++)p(7+(h*(i+3)*7)%58,8+(h*(i+5)*3)%42,1,1,P[2]);
  var A={heart:function(){[[24,24,10,8],[38,24,10,8],[22,28,28,8],[26,36,20,6],[30,42,12,5],[34,47,4,3]].forEach(function(q){p(q[0],q[1],q[2],q[3],"#d9455f");});p(26,27,4,3,"#fbd0d8");},eye:function(){p(16,32,40,2,P[2]);p(20,28,32,12,"#f3ece0");p(16,33,40,3,"#f3ece0");p(30,27,12,14,P[2]);p(34,30,4,8,"#14101f");p(31,29,3,3,"#ffffff");},smile:function(){p(22,20,28,28,"#fff3b0");p(18,25,36,18,"#fff3b0");p(27,27,4,6,P[2]);p(41,27,4,6,P[2]);p(26,38,20,3,P[2]);p(24,35,3,4,P[2]);p(45,35,3,4,P[2]);},
    bolt:function(){[[38,14,10,10],[32,22,12,8],[26,30,20,6],[34,36,10,8],[30,44,8,8],[27,52,5,5]].forEach(function(q){p(q[0],q[1],q[2],q[3],P[2]);});},cloud:function(){p(16,26,40,10,P[2]);p(24,18,18,10,P[2]);p(38,22,12,8,P[2]);p(28,30,3,3,"#5a3a22");p(41,30,3,3,"#5a3a22");p(33,34,6,2,"#e79a7e");},cam:function(){p(18,28,28,18,"#3b3f3a");p(46,32,8,10,"#3b3f3a");p(20,18,11,11,"#565c54");p(33,18,11,11,"#565c54");p(24,22,3,3,P[2]);p(37,22,3,3,P[2]);p(22,32,8,4,"#c94f4f");},
    gate:function(){p(12,20,48,5,P[2]);p(16,25,40,3,"#c94f4f");p(18,28,5,32,P[2]);p(49,28,5,32,P[2]);p(26,34,20,26,"#6b4226");p(35,34,2,26,P[2]);},star:function(){p(30,14,12,30,P[2]);p(33,8,6,8,"#e8703c");p(24,34,7,12,"#c94f4f");p(41,34,7,12,"#c94f4f");p(33,22,6,6,"#26305a");p(32,45,8,8,"#ffd76a");p(34,53,4,5,"#e8923c");},note:function(){p(28,16,3,30,P[2]);p(46,12,3,30,P[2]);p(28,14,21,5,P[2]);p(20,42,11,8,P[2]);p(38,38,11,8,P[2]);},
    bowl:function(){p(16,34,40,6,"#c94f4f");p(19,40,34,8,"#c94f4f");p(24,48,24,5,"#a83c3c");p(20,30,32,5,"#ffd76a");p(27,18,2,8,P[2]);p(35,14,2,10,P[2]);p(43,18,2,8,P[2]);p(30,28,9,4,"#6fae6a");},glass:function(){p(22,16,24,24,P[2]);p(18,20,32,16,P[2]);p(24,19,20,18,"#bfe6f8");p(21,23,26,10,"#bfe6f8");p(46,38,6,6,P[2]);p(51,43,6,6,P[2]);p(56,48,5,6,P[2]);p(27,22,5,3,"#ffffff");}};
  (A[P[3]]||A.heart)();c.fillStyle="#3b2417";c.textAlign="center";c.textBaseline="middle";var t=d.n.length>9?[d.n.slice(0,8),d.n.slice(8,16)]:[d.n];c.font="bold "+(t.length>1?7.5:9)+"px sans-serif";t.forEach(function(x,j){c.fillText(x,W/2,t.length>1?84+j*8:86,W-12);});c.font="5px sans-serif";c.fillText("第 "+d.y+" 年",W/2,98);if(d.r>=3){p(W-22,8,14,14,"#d9455f");c.fillStyle="#fff";c.font="bold 8px sans-serif";c.fillText(d.r===4?"神":"賣",W-15,15.5);}return cv;
}
var POSTC={};function posterImg(d){var k=d.g+"|"+d.n+"|"+d.y+"|"+d.r;if(!POSTC[k]){var n=Object.keys(POSTC);if(n.length>60)POSTC={};POSTC[k]=posterArt(d,2).toDataURL();}return POSTC[k];}
function docuRow(L){if(L.cur||bf("fg",L.hot)!=="docu")return "";var l=docList(L),t=bf("fdt","");return bzHead("拍什麼事？")+(l.length?l.map(function(d,i){return '<button type="button" class="choice'+(d.t===t?" on":"")+'" data-act="fdTop" data-v="'+i+'">'+esc(d.t)+'<small>第 '+d.y+" 年・"+DOCK[d.k][0]+"・品質 +"+DOCK[d.k][1]+'</small></button>';}).join(""):sub("公司還沒有可以拍的事。"))+sub("也可以都不選，拍別人的故事。每件事只能拍一次。");}
ACT.fdTop=function(i){var d=docList(bizL("film"))[+i];if(!UI.bf)UI.bf={};if(d)UI.bf.fdt=bf("fdt","")===d.t?"":d.t;sfx("click");UI.render();};
var _tmFilmU=UIB.film;UIB.film=function(L){
  var h=_tmFilmU(L),k=bzHead("規模"),i=h.indexOf(k);if(i>=0)h=h.slice(0,i)+docuRow(L)+h.slice(i);
  return h+(L.done.length?card("影視海報",'<div class="tm-posters">'+L.done.slice(0,12).map(function(d,j){return '<button type="button" data-act="fmPos" data-v="'+j+'" aria-label="'+esc(d.n)+'"><img alt="'+esc(d.n)+'" src="'+posterImg(d)+'"></button>';}).join("")+'</div>'+sub("每拍完一部，就會拿到一張可以貼在公司的海報（最多 12 張）。")):"");
};
act("fmGo",function(){return filmStart(bf("fg",bizL("film").hot),bf("fs","s"),+bf("ff",0),+bf("fc",1),bf("fdt",""));},"開拍！","fanfare");
ACT.fmPos=function(i){var d=bizL("film").done[+i];if(!d)return;UI.dlg("影視海報","《"+d.n+"》",function(){return '<div class="tm-big"><img alt="'+esc(d.n)+'" src="'+posterImg(d)+'"></div>'+sub("第 "+d.y+" 年・"+FGEN[d.g].name+"・"+(d.w===3?"賣給串流":FRES[d.r][0])+"・"+(d.v>=d.c?"賺了 ":"賠了 ")+fmtMoney(Math.abs(d.v-d.c)));});};

/* ================= 電競：20 秒的像素比賽 ================= */
var ESV=null;
function esPaint(c,R,S,t,W,H){                                    // t：0～1
  var i=Math.min(39,Math.floor(t*40)),f=t*40-i,x=S.f[i]+(S.f[i+1]-S.f[i])*f,mid=W/2+x*(W/2-58),B=PX.PAL,tick=Math.floor(t*160),j,k;function p(a,b,w,h,col){c.fillStyle=col;c.fillRect(Math.round(a),Math.round(b),w,h);}
  p(0,0,W,H,"#7fa86a");for(j=0;j<60;j++)p((j*53)%W,(j*37)%H,2,1,j%2?"#6d9659":"#93b97c");p(0,H/2-26,W,52,"#d8c08e");for(j=0;j<26;j++)p((j*29+7)%W,H/2-24+(j*17)%46,3,1,"#c4a972");for(j=0;j<7;j++){p(30+j*48,14+(j%2)*8,16,12,"#4d8c48");p(34+j*48,10+(j%2)*8,8,5,"#6aa85e");p(37+j*48,26+(j%2)*8,3,6,"#7a5230");p(20+j*48,H-30-(j%2)*6,16,12,"#4d8c48");p(24+j*48,H-34-(j%2)*6,8,5,"#6aa85e");p(27+j*48,H-18-(j%2)*6,3,6,"#7a5230");}
  [[14,"#3f7fc0","#8fc0ec",-1],[W-38,"#c94f4f","#f0a090",1]].forEach(function(q){var hit=t>.88&&(R.w?q[3]>0:q[3]<0),sh=hit?tick%2:0,y=H/2-26;p(q[0]+sh,y+10,24,34,q[1]);p(q[0]+sh,y+10,24,3,q[2]);p(q[0]+4+sh,y+2,16,10,q[1]);p(q[0]+9+sh,y-6,6,9,q[2]);p(q[0]+8+sh,y+28,8,16,"#3b2417");if(hit)for(j=0;j<5;j++)p(q[0]+(j*7+tick*3)%26,y+(j*11+tick*5)%40,4,4,["#ffd76a","#e8703c","#ffffff"][j%3]);});
  var down={0:{},1:{}};S.k.forEach(function(q){if(t*40>=q[0]&&t*40<q[0]+4)down[q[1]?0:1][q[2]]=t*40-q[0];});              // q[1] 是我們打倒對方
  function team(s,col,tac){for(k=0;k<5;k++){var o=s?1:-1,spread=tac==="rush"?18:tac==="hold"?26:34,px=mid+o*(20+(k%3)*spread*.5+Math.sin(t*50+k*2)*4),py=H/2-20+k*10+Math.sin(t*36+k)*2;if(R.w===s&&t>.97)py-=0;if(down[s?0:1][k]!==undefined){var a=down[s?0:1][k];p(px-6+a*2,py+14-a*2,4,4,"#fff8ec");p(px+3-a,py+10-a*3,3,3,"#fff8ec");p(px-1,py+16-a,5,5,"#e9dcc2");continue;}
      var win=t>.97&&(R.w?!s:s),im=PX.person({act:win?"idle":"walk",dir:win?"down":"side",f:win?tick%2:Math.floor(t*110+k)%4,shirt:col,fit:0,skin:PX.SKINS[(k+s)%PX.SKINS.length],hair:PX.HAIRS[(k*3+s)%PX.HAIRS.length],style:[0,1,3,4][k%4],suit:false});if(win)py-=tick%2*3;c.save();if(s&&!win){c.translate(Math.round(px)+12,0);c.scale(-1,1);c.drawImage(im,0,Math.round(py)-14);}else c.drawImage(im,Math.round(px)-12,Math.round(py)-14);c.restore();}}
  team(0,"blue",R.t);team(1,"red",R.u);
  if(t<.97)for(k=0;k<4;k++){var ph=(t*22+k*.27)%1,d=k%2,sx=mid+(d?1:-1)*(18-36*ph);p(sx,H/2-12+k*11,5,2,d?"#ffb08a":"#a8dcff");p(sx+(d?4:-2),H/2-12+k*11,2,2,"#ffffff");}
  p(20,6,W-40,6,"#3b2417");p(21,7,W-42,4,"#c94f4f");p(21,7,Math.round((W-42)*(x+1)/2),4,"#3f7fc0");
}
ACT.esView=function(){
  var R=bizL("esport").rp;if(!R)return;var S=esScript(R),t0=0,sp=1,at=0,W=360,H=190,said=-1;ESV={};var me=ESV;
  UI.dlg(ESCUP[R.c],"對「"+R.o+"」的比賽",function(){return '<canvas id="esCv" class="tm-es" width="'+W*2+'" height="'+H*2+'" aria-label="比賽畫面"></canvas><p class="advice" id="esSay" aria-live="polite">比賽要開始了。</p>'+sub("藍色是我們，用"+ESTAC[R.t].name+"；紅色是對手，用"+ESTAC[R.u].name+"。"+(ESTAC[R.t].beat===R.u?"戰術剛好剋制對手。":ESTAC[R.u].beat===R.t?"戰術被對手剋制。":"")+"賽前的勝率是 "+pct(R.p)+"。");},
    function(){return '<div class="btnrow">'+btn("再看一次","esAgain","","ghost")+btn("快轉","esFast","","ghost")+'</div>';});
  me.again=function(){at=0;sp=1;said=-1;};me.fast=function(){sp=sp===1?4:1;};
  function step(n){var cv=$("esCv");if(!cv||ESV!==me)return;var dt=t0?Math.min(.1,(n-t0)/1000):0;t0=n;at=Math.min(20,at+dt*sp);var c=cv.getContext("2d");c.setTransform(2,0,0,2,0,0);c.imageSmoothingEnabled=false;esPaint(c,R,S,at/20,W,H);var k=-1;S.e.forEach(function(e,i){if(at*2>=e[0])k=i;});if(k!==said){said=k;var e=S.e[k];if(e){$("esSay").textContent=(e[1]===0?"（我們）":e[1]===1?"（對手）":"")+e[2];if(k===S.e.length-1)sfx(R.w?"fanfare":"error");}}requestAnimationFrame(step);}
  requestAnimationFrame(step);
};
ACT.esAgain=function(){if(ESV&&ESV.again)ESV.again();};ACT.esFast=function(){if(ESV&&ESV.fast)ESV.fast();};
var _tmEs=UIB.esport;UIB.esport=function(L){var r=L.rp;return (r?card("電競上一場比賽",sub((r.w?"贏了":"輸給")+"「"+r.o+"」，賽前勝率 "+pct(r.p)+"。")+'<div class="btnrow">'+btn("看比賽（20 秒）","esView","","sm")+'</div>'):"")+_tmEs(L);};

/* ================= 新擺設的樣子 ================= */
PX.FI.s_wood=[30,40,function(p,N,B,W){[[2,30],[2,24],[4,18],[5,12]].forEach(function(q,i){p(q[0],q[1],26-i*2,6,W[i%2?2:1]);p(q[0],q[1],26-i*2,1,W[0]||W[1]);p(q[0],q[1]+5,26-i*2,1,W[4]);p(q[0],q[1]+1,3,4,W[3]);p(q[0]+1,q[1]+2,1,2,W[1]);});p(10,9,12,3,B.red[0]);p(12,7,3,3,N[4]);}];
PX.FI.s_light=[30,58,function(p,N,B,W){p(4,2,22,22,N[1]);p(2,6,26,14,N[1]);p(8,7,14,12,N[4]);p(6,9,18,8,N[4]);p(5,3,20,2,"#fff8d8");p(3,7,2,12,"#fff8d8");p(12,10,6,6,N[6]);p(14,24,3,24,N[5]);p(14,24,1,24,N[3]);p(6,50,4,5,N[5]);p(20,50,4,5,N[5]);p(9,46,12,4,N[5]);p(14,48,3,8,N[6]);}];
PX.FI.s_pot=[30,44,function(p,N,B,W){p(3,30,24,3,W[1]);p(4,33,3,9,W[3]);p(23,33,3,9,W[3]);p(5,17,20,12,B.red[0]);p(5,17,2,12,"#ec7a6c");p(3,19,3,3,N[5]);p(24,19,3,3,N[5]);p(4,14,22,3,N[3]);p(4,14,22,1,N[1]);p(13,11,4,3,N[6]);p(10,3,2,4,N[1]);p(16,1,2,5,N[1]);p(20,4,2,3,N[1]);}];
PX.FI.p_poster=[30,46,function(p,N,B,W){p(2,2,26,38,W[3]);p(4,4,22,34,N[0]);p(5,5,20,22,"#26305a");p(5,20,20,7,"#e8703c");p(12,10,6,10,"#ffd76a");p(10,14,10,4,"#ffd76a");p(8,8,1,1,N[0]);p(20,9,1,1,N[0]);p(7,30,16,2,N[6]);p(9,34,12,1,N[4]);p(13,40,4,4,W[4]);}];
["s_wood","s_light","s_pot","p_poster"].forEach(function(k){PX.ONE[k]="fi:"+k;});
TIPS.push(["tm_group","藝人可以組團了","個性不一樣的三個人，感情反而會更好。粉絲少的那位，會被另外兩位帶起來。",function(){var L=bizL("talent");return !!L&&L.lv>=3&&L.art.length>=3&&!L.gp.length;}],["tm_collab","有人想跟你聯名","先看菜單上有沒有適合他的菜，沒有的話先換兩道再答應。",function(){var L=bizL("food");return !!L&&L.lv>=2&&L.clo.length>0;}]);
