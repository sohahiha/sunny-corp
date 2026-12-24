"use strict";
/* ================= 企業顧問、影視動畫、資安應變、電競戰隊 ================= */

/* ---------- 企業顧問：客戶說的問題，通常不是真正的問題 ----------
   p.pz：i 哪一題、c 真正的原因、act 還能查幾次、seen 查過的地方、ans 你的判斷（−1 還沒） */
function conCase(id){return G.projects.filter(function(p){return p.id===+id&&p.pz;})[0]||null;}
function conClue(p,w){return PUZ[p.pz.i].c[p.pz.c][1][w]||["他說的跟一開始一樣，沒有新線索","帳目看起來沒有特別奇怪","「不太清楚耶，你要不要問別人」","看了一整天，沒有發現","「沒有特別的感覺」"][w];}
function conLook(id,w){var p=conCase(id);if(!p||!PLACE[w])return "";if(p.pz.ans>=0)return "已經下判斷了";if(p.pz.seen.indexOf(w)>=0)return "";if(p.pz.act<=0)return "調查的時間用完了，該下判斷了";p.pz.act--;p.pz.seen.push(w);return "";}
function conAns(id,i){var p=conCase(id);if(!p||!PUZ[p.pz.i].c[i])return "";if(p.pz.ans>=0)return "已經下判斷了";p.pz.ans=i;return "";}
/* 交給顧問：查到的線索越多、能力越高，越容易猜對 */
function conAuto(p){while(p.pz.act>0&&p.pz.seen.length<PLACE.length){p.pz.act--;p.pz.seen.push([1,4,2,3,0].filter(function(w){return p.pz.seen.indexOf(w)<0;})[0]);}var h=p.pz.seen.filter(function(w){return PUZ[p.pz.i].c[p.pz.c][1][w];}).length,sk=Math.max(roleSkill("sup"),roleSkill("sal")*.9),k=clamp(.22+h*.13+sk/330,.2,.93);p.pz.ans=chance(k)?p.pz.c:pick([0,1,2,3].filter(function(i){return i!==p.pz.c;}));}
BZ.consult={
  init:function(L){L.right=0;L.wrong=0;L.streak=0;L.stay=[];L.rpt=0;L.rptY=0;L.last=-1;},
  goal:function(L){return L.right>0;},
  start:function(p,L){var i;do{i=irand(0,PUZ.length-1);}while(i===L.pz);L.pz=i;p.pz={i:i,c:irand(0,3),act:3+(roleSkill("sup")>=58?1:0)+(combo("edu","consult")?1:0),seen:[],ans:-1};bizAsk("consult","ccase",p.id,3);},
  pre:function(p,L){if(!p.pz)return;if(p.pz.ans<0)conAuto(p);var ok=p.pz.ans===p.pz.c;p.pz.ok=ok;p.pay=Math.round(p.pay*(ok?1.3+(L.spec==="truth"?.1:0):.65)/10)*10;},
  fin:function(p,L,q,pay){
    if(!p.pz)return;var P=PUZ[p.pz.i];
    if(p.pz.ok){L.right++;L.streak++;G.stats.detBest=Math.max(G.stats.detBest||0,L.streak);trustAdd(p.client,8);HOOK.log("診斷正確！真正的原因是「"+P.c[p.pz.c][0]+"」","good");
      if(chance(.4)){var n=G.offers.length;addOffer(Math.min(1,p.size));if(G.offers.length>n)G.offers[n].client=p.client;}
      if(L.lv>=3&&L.stay.length<L.lv*2&&chance(.5)){L.stay.push({c:p.client,f:Math.round(pay*.05*(L.spec==="stay"?1.4:1)/10)*10,left:12});HOOK.log("「"+p.client+"」請你們長期駐點一年","good");}
    }else{L.wrong++;L.streak=0;trustAdd(p.client,-7);HOOK.log("判斷錯了。真正的原因是「"+P.c[p.pz.c][0]+"」","bad");}
  },
  month:function(L){var v=sum(L.stay,function(s){s.left--;return s.f;});if(v)bizInc("consult",v);L.stay=L.stay.filter(function(s){return s.left>0;});},
  quarter:function(L){if(L.rpt){L.rpt=0;if(!sty("see",0))G.trendNext=null;}}
};
ASK.ccase={title:function(a){var p=conCase(a.ref);return p?PUZ[p.pz.i].t:"案子已經結束";},text:function(a){var p=conCase(a.ref);return p?"「"+p.client+"」的老闆說：「"+PUZ[p.pz.i].say+"」你可以查 "+p.pz.act+" 個地方，再決定真正的原因。判斷對了報酬 ×1.3，錯了 ×0.65。":"";},
  ch:function(a){var p=conCase(a.ref);if(!p)return [{t:"好",fn:function(){return "";}}];return [{t:"交給顧問去查",sub:"照團隊能力決定對錯",fn:function(){if(p.pz.ans<0)conAuto(p);return "顧問團隊出發了";}},{t:"我自己來查",sub:"到「專案 → 事業」調查，結案前決定就好",fn:function(){return "到「事業」頁開始調查";}}];}};
/* 4 級：年度趨勢報告，真的會影響下一季的市場 */
function conReport(cat){var L=bizL("consult"),c=bizUnit()*10;if(L.lv<4)return "事業 4 級才有人看你的報告";if(L.rptY===G.year)return "一年出版一次";if(!CATS[cat])return "選一種產品";if(G.money<c)return "資金不足";bizPay("consult",c);L.rptY=G.year;L.rpt=1;var o=CAT_KEYS.filter(function(k){return k!==cat&&(CATS[k].stage||0)<=G.stage+1;});G.trendNext={hot:cat,cold:pick(o)};G.rep=clamp(G.rep+3,0,100);chron("出版年度趨勢報告，看好「"+CATS[cat].name+"」","stage");return "";}

/* ---------- 影視動畫：先花錢，再祈禱 ---------- */
function filmCost(s){return Math.round(FSCALE[s].c*(combo("build","film")?.9:1)*(1+Math.min(3,Math.max(0,G.stage-FSCALE[s].lv))*.25)/100)*100;}
function filmBlock(s,f){var L=bizL("film"),S=FSCALE[s];if(!L||!S||!FFUND[f])return "";if(L.cur)return "先拍完手上這一部";if(L.lv<S.lv)return "事業 "+S.lv+" 級才能拍"+S.name;return G.money<filmCost(s)*FFUND[f].s*.45?"至少要準備 "+fmtMoney(filmCost(s)*FFUND[f].s*.45):"";}
var FN_A=["再見","最後的","消失的","第七個","遲到的","沒有人的","發光的","說謊的"],FN_B=["夏天","便利商店","末班車","鋼琴","月台","情書","冠軍","海邊","外星人","早餐"];
function filmName(g){if(g==="docu"&&G.chron.length>3){var t=pick(G.chron).t.replace(/[「」]/g,"");return "那一年："+t.slice(0,9);}return pick(FN_A)+pick(FN_B);}
function filmStart(g,s,f){
  var e=filmBlock(s,f);if(e)return e;if(!FGEN[g])return "選一種題材";var L=bizL("film"),S=FSCALE[s],c=filmCost(s);
  bizPay("film",c*FFUND[f].s*.4);L.cur={g:g,s:s,f:+f,c:c,n:S.p*(combo("aico","film")?.85:1)*Math.sqrt(bizScale()/BIZ_SCALE[Math.max(0,S.lv-1)]||1),d:0,qs:0,qn:0,qx:0,mid:0,up:0,name:filmName(g),day:G.day};HOOK.log("新片《"+L.cur.name+"》開拍了","good");return "";
}
function filmQ(C){return clamp((C.qn?C.qs/C.qn:45)+C.qx,5,99);}
/* 五種結果的機率 */
function filmOdds(L,C){
  var p=FRES.map(function(r){return r[1];}),q=filmQ(C),a=clamp((q-50)/10*.08+(L.hot===C.g?.06:0)-(L.cold===C.g?.05:0)+C.up+(L.spec==="hit"?.08:0),-.18,.42),b=p[0]+p[1];
  p[0]=Math.max(.02,p[0]-a*p[0]/b);p[1]=Math.max(.05,p[1]-a*p[1]/b);var left=1-p[0]-p[1],w=[.25,.15,.05*(FGEN[C.g].cold?2:1)],t=w[0]+w[1]+w[2];return [p[0],p[1],left*w[0]/t,left*w[1]/t,left*w[2]/t];
}
BZ.film={
  init:function(L){L.cur=null;L.done=[];L.run=[];L.hot=pick(Object.keys(FGEN));L.cold=pick(Object.keys(FGEN).filter(function(k){return k!==L.hot;}));L.fl=0;L.made=0;},
  fix:function(L){if(L.cur&&(!FSCALE[L.cur.s]||!FGEN[L.cur.g]))L.cur=null;L.run=L.run.filter(function(r){return r&&isFinite(r.v);});},
  goal:function(L){return L.made>0;},
  duty:function(L){return L.cur&&L.cur.d<L.cur.n?{des:L.cur.n/(FSCALE[L.cur.s].d*5/7)}:{};},
  day:function(L,wk){
    var C=L.cur;if(!C||!wk||C.d>=C.n)return;var x=Math.min(C.n-C.d,dutyGot("film","des"));C.d+=x;C.qs+=(roleSkill("des")*.9+Math.min(9,roomLvSum("editroom")*3)+Math.min(6,roomLvSum("media")*2)+4)*x;C.qn+=x;bizPay("film",C.c*FFUND[C.f].s*.6*x/C.n);
    if(!C.mid&&C.d>=C.n*.5){C.mid=1;bizAsk("film","fmid",null,4);}if(C.d>=C.n-1e-6){C.d=C.n;bizAsk("film","fprem",null,4,true);}
  },
  week:function(L){L.run=L.run.filter(function(r){var v=r.v*[.3,.2,.15,.11,.08,.07,.05,.04][8-r.left];bizInc("film",v,true);r.left--;return r.left>0;});},
  quarter:function(L){if(G.month===12||chance(.25)){var k=Object.keys(FGEN);L.hot=pick(k);L.cold=pick(k.filter(function(x){return x!==L.hot;}));newsPush("觀眾口味變了：想看"+FGEN[L.hot].name+"，看膩了"+FGEN[L.cold].name);}},
  fx:function(L,q){if(q.q&&L.cur)L.cur.qx+=q.q;},evOk:function(L){return !!L.cur;},busy:function(L){return L.cur?"還有一部片在拍":"";}
};
ASK.fmid={safe:0,rush:2,title:function(){var C=bizL("film").cur;return C?"《"+C.name+"》拍到一半":"片子拍完了";},text:function(){var C=bizL("film").cur;return C?"導演看完毛片說：「有一場戲可以更好。」目前品質大約 "+Math.round(filmQ(C))+"。":"";},ch:function(){var C=bizL("film").cur;if(!C)return [{t:"好",fn:function(){return "";}}];var c=C.c*FFUND[C.f].s*.08;return [{t:"照原本的劇本拍完",sub:"",fn:function(){return "照計畫進行";}},{t:"補拍那場戲",sub:"花 "+fmtMoney(c)+"，品質 +5",fn:function(){bizPay("film",c);C.qx+=5;return "攝影師拍完哭了";}},{t:C.f?"照投資方的意思，多加爆炸":"多加兩場追逐戲",sub:"品質 −3，但更賣座",fn:function(){C.qx-=3;C.up+=.05;return "預告片看起來很厲害";}}];}};
ASK.fprem={safe:1,rush:2,title:function(){var C=bizL("film").cur;return C?"《"+C.name+"》殺青，要怎麼上映？":"已經上映了";},text:function(){var L=bizL("film"),C=L.cur;if(!C)return "";var o=filmOdds(L,C);return "品質 "+Math.round(filmQ(C))+"。照現在看，賺錢的機率約 "+pct(o[2]+o[3]+o[4])+"，大賣的機率約 "+pct(o[3]+o[4])+"。";},
  ch:function(){var L=bizL("film"),C=L.cur;if(!C)return [{t:"好",fn:function(){return "";}}];var c=C.c*FFUND[C.f].s*.12;return [{t:"一般上映",sub:"",fn:function(){return filmOut(L,0);}},{t:"先去影展",sub:"品質 65 以上，名聲大增",fn:function(){return filmOut(L,1);}},{t:"砸錢宣傳",sub:"花 "+fmtMoney(c)+"，賺錢機率 +7%",fn:function(){bizPay("film",c);C.up+=.07;return filmOut(L,2);}}];}};
function filmOut(L,way){
  var C=L.cur,q=filmQ(C),i=wpick([0,1,2,3,4],function(x){return filmOdds(L,C)[x];}),R=FRES[i],art=L.spec==="art"?2:1,v=C.c*R[2]*rand(.92,1.08)*FFUND[C.f].s*Math.min(1.12,bizMul("film"));L.cur=null;L.made++;L.run.push({v:v,left:8});L.done.unshift({n:C.name,g:C.g,r:i,v:Math.round(v),c:Math.round(C.c*FFUND[C.f].s),y:G.year});if(L.done.length>30)L.done.pop();
  if(way===1&&q>=65)G.rep=clamp(G.rep+3*art,0,100);G.rep=clamp(G.rep+[-1,0,1,2.5,6][i]*(way===1?1.2:1)*(i>1?art:1),0,100);G.brand=clamp(G.brand+[0,.5,1.5,4,9][i]*art,0,100);bizXp("film",C.c/3600);
  if(i===0)L.fl++;else{if(i>=3&&L.fl>=3)G.stats.comeback=1;if(i>=2)L.fl=0;}if(i===4||i===0&&C.s!=="s")chron("《"+C.name+"》"+(i===4?"成為現象級作品":"票房慘賠"),"product");HOOK.log("《"+C.name+"》上映，"+R[0]+"！預計收回 "+fmtMoney(v),i>=2?"good":"bad");HOOK.sfx(i>=3?"fanfare":i>=2?"good":"error");return "《"+C.name+"》"+R[0]+"！";
}

/* ---------- 資安應變：待命的人不能做別的事 ---------- */
var CYCAP=[0,8,18,36,70,130];
function cyFee(){var L=bizL("cyber");return Math.round(1500*rand(.8,1.25)*opsMul()*(1+(L.lv-1)*.12)/50)*50;}
function cyPer(L){return 5+(L.spec==="fast"?2:0)+(combo("aico","cyber")?1:0)+Math.min(2,Math.floor(roomLvSum("seccenter")));}
function cyCan(L){return Math.floor(L.on*cyPer(L)*Math.min(1,.25+covOf("tech")*.8));}
function cySign(L,name){if(L.cl.length>=CYCAP[L.lv]||L.cl.some(function(c){return c.c===name;}))return false;L.cl.push({c:name,f:cyFee(),s:70,d:G.day});HOOK.log("「"+name+"」簽下月費合約，每月 "+fmtMoney(L.cl[L.cl.length-1].f),"good");return true;}
BZ.cyber={
  init:function(L,start){L.cl=[];L.on=1;L.res=0;L.miss=0;if(start)for(var i=0;i<2;i++)L.cl.push({c:clientName(0),f:1500,s:72,d:0});},
  fix:function(L){L.cl=L.cl.filter(function(c){return c&&isFinite(c.f);});},
  goal:function(L){return L.res>0;},
  duty:function(L){return L.on?{tech:L.on*20}:{};},
  fin:function(p,L,q){var t=TPL[p.tpl];if(q>=p.minQ&&chance((t.sign||.2)*(L.cl.length<cyCan(L)+2?1:.4)))cySign(L,p.client);},
  week:function(L){
    var can=cyCan(L),n=L.cl.length,over=n>can,pop=false,hot=(gevOn()?1.4:1)*(L.spec==="deep"?.65:1)*(G.war&&G.war.cur?1.15:1);
    if(n<can&&chance(.1+Math.min(.25,staffOf("sal").length*.05)+G.rep/600))cySign(L,clientName(G.stage>=2&&chance(.4)?2:0));
    L.cl.slice().forEach(function(c){
      c.s=clamp(c.s+((over?42:74)-c.s)*.12,0,100);if(c.s<38&&chance(.25)){L.cl.splice(L.cl.indexOf(c),1);HOOK.log("「"+c.c+"」不續約了，說找不到人","bad");return;}
      if(!chance(.026*hot))return;if(!pop&&(!leadOf("cyber"))){pop=true;bizAsk("cyber","cinc",{c:c.c,f:c.f,r:0,ok:0,t:0,k:irand(0,CYT.length-1)},2);}else cyDone(L,c.c,chance(cyOdds(L,1)+.1)?chance(.4)?3:2:1,c.f);
    });
  },
  month:function(L){var v=sum(L.cl,function(c){return c.f*(c.s>=55?1:.8);});if(v)bizInc("cyber",v);}
};
function cyOdds(L,slow){return clamp((slow?.74:.55)+(roleSkill("eng")-48)/190+(L.cl.length>cyCan(L)?-.2:.03)+cov("sec")*.08,.1,.97);}
function cyTime(L){return 5+(roleSkill("eng")>=62?1:0)-(L.cl.length>cyCan(L)?1:0);}
ASK.cinc={safe:0,rush:1,title:function(a){return "出事了："+CYT[a.ref.k];},text:function(a){var L=bizL("cyber"),r=a.ref;return "「"+r.c+"」打來求救。第 "+(r.r+1)+" 步："+CYQ[r.r].t+"。已經花了 "+r.t+" 小時，"+cyTime(L)+" 小時內要處理完。"+(L.cl.length>cyCan(L)?"待命的人不夠，大家手忙腳亂。":"");},
  ch:function(a){var L=bizL("cyber"),r=a.ref,Q=CYQ[r.r];return [["b",1],["a",0]].map(function(x){var o=Q[x[0]];return {t:o[0]+"（"+o[2]+" 小時）",sub:"成功率 "+pct(cyOdds(L,x[1])),fn:function(){
    var ok=chance(cyOdds(L,x[1]));r.t+=o[2];if(ok)r.ok++;if(r.t>cyTime(L)){cyDone(L,r.c,Math.min(1,r.ok),r.f);return "時間超過了，損失擴大";}if(r.r<2){r.r++;bizAsk("cyber","cinc",r,1,true);return ok?"順利！下一步":"沒成功，再想辦法";}cyDone(L,r.c,r.ok,r.f);return r.ok>=2?"客戶說：「還好有你們。」":"沒有完全救回來";}};});}};
function cyDone(L,name,ok,f){
  var c=L.cl.filter(function(x){return x.c===name;})[0];if(ok>=2){L.res++;G.stats.rescue=(G.stats.rescue||0)+1;if(c)c.s=clamp(c.s+12,0,100);G.rep=clamp(G.rep+(ok===3?1.1:.5),0,100);trustAdd(name,5);bizInc("cyber",f*(ok===3?1.2:.6),true);HOOK.log("準時救援「"+name+"」"+(ok===3?"，零損失":""),"good");}
  else{L.miss++;G.rep=clamp(G.rep-1,0,100);if(c){c.s-=30;if(chance(.4)){L.cl=L.cl.filter(function(x){return x!==c;});HOOK.log("「"+name+"」損失慘重，解約了","bad");return;}}HOOK.log("「"+name+"」沒有救回來","bad");}
}
function cyOn(d){var L=bizL("cyber"),n=staffOf("eng").length;if(L.on+d<0)return "";if(L.on+d>Math.max(1,n))return "沒有那麼多工程師";L.on+=d;return "";}

/* ---------- 電競戰隊：一整季的比賽，贏的是平常 ---------- */
var ESN_A=["小","阿","夜","風","零","烈"],ESN_B=["刀","狐","影","炎","鯨","雀","Zero","Kai","泡麵","豆漿"];
function newPlayer(sk,has){var n,i=0,u=(has||[]).map(function(p){return p.n;});do{n=pick(ESN_A)+pick(ESN_B);}while(u.indexOf(n)>=0&&i++<9);return {id:G.nextId++,n:n,sk:Math.round(clamp(sk+gauss()*5,20,95)),fm:60,pot:irand(4,20)};}
function esWeek(){return Math.ceil(((G.month-1)*28+G.dom)/7);}
function esTop(L){return L.pl.slice().sort(function(a,b){return b.sk+b.fm*.35-a.sk-a.fm*.35;}).slice(0,5);}
function esPow(L){var l=esTop(L);return l.length<5?20:sum(l,function(p){return p.sk*.78+p.fm*.25;})/5+L.prof[L.tac]*.09+Math.min(6,roomLvSum("esroom")*3)+(covOf("tal")-.7)*6;}
function esP(L,o,tac,add){var t=tac||L.tac,m=ESTAC[t].beat===o.tac?6:ESTAC[o.tac].beat===t?-6:0;return clamp(1/(1+Math.exp(-(esPow(L)+m+(add||0)-o.s)/6.5)),.04,.96);}
function esSponsor(L){return (1400*Math.pow(L.tier,1.7)*opsMul(.6)+effFans(L.fans)*.035)*(L.spec==="fans"?1.25:1);}
BZ.esport={
  init:function(L){L.pl=[];for(var i=0;i<7;i++)L.pl.push(newPlayer(i<5?48:40,L.pl));L.plan="base";L.tac="rush";L.prof={rush:30,hold:25,late:20};L.fans=2500;L.tier=1;L.sea=null;L.hist=[];L.cand=[];L.scD=-99;L.done=0;L.hint=null;},
  fix:function(L){L.pl=L.pl.filter(function(p){return p&&isFinite(p.sk);});if(!ESDO[L.plan])L.plan="base";if(!ESTAC[L.tac])L.tac="rush";L.tier=clamp(Math.floor(L.tier)||1,1,5);if(L.sea&&(!Array.isArray(L.sea.tb)||!L.sea.tb.length))L.sea=null;},
  goal:function(L){return L.hist.some(function(h){return h.r<8;});},
  duty:function(L){return {tal:9+L.tier*2};},
  week:function(L){
    var w=esWeek(),cv=.4+.6*covOf("tal"),ag=1+(roleSkill("agt")-45)/160,x=(L.spec==="skill"?1.3:1)*cv*ag*(1+Math.min(.3,roomLvSum("esroom")*.1)),pl=L.plan;L.hint=null;
    if(leadOf("esport"))pl=L.plan=sum(L.pl,function(p){return p.fm;})/L.pl.length<48?"rest":w%3===0?"tac":L.sea&&w%3===1?"scout":"base";
    L.pl.forEach(function(p){var cap=62+L.lv*5+p.pot;if(pl==="base"&&chance(.62*x)&&p.sk<cap)p.sk++;p.fm=clamp(p.fm+(pl==="rest"?17:pl==="base"?-5:pl==="stream"?-2:-3)+gauss()*4+(60-p.fm)*.12,5,100);});
    if(pl==="tac")L.prof[L.tac]=clamp(L.prof[L.tac]+9*x,0,100);Object.keys(L.prof).forEach(function(k){L.prof[k]=Math.max(10,L.prof[k]-.8);});if(pl==="stream"){L.fans=Math.round(L.fans*(1+.035*(combo("talent","esport")?1.3:1))+120);bizInc("esport",effFans(L.fans)*.02+150,true);}
    if(!L.sea&&(w>=3&&w<=4||w>=27&&w<=28)){var b=41+L.tier*7;L.sea={wk:0,w:0,l:0,tb:ESTEAM.map(function(n){return {n:n,s:b+rand(-7,8),w:0,tac:pick(Object.keys(ESTAC))};})};HOOK.log(ESCUP[L.tier]+"開打！賽季有 14 週","");}
    else if(L.sea){var o=L.sea.tb[L.sea.wk%7];if(L.sea.wk===13&&!L.sea.ask){L.sea.ask=1;bizAsk("esport","efinal",null,2);return;}esMatch(L,o,null,0);}
    if(L.sea){var nx=L.sea.tb[L.sea.wk%7];nx.tac=pick(Object.keys(ESTAC));if(pl==="scout")L.hint=nx.tac;}
  },
  month:function(L){bizInc("esport",esSponsor(L));bizPay("esport",sum(L.pl,function(p){return p.sk*9;})*(1+(L.tier-1)*.5));},
  fx:function(L,q){if(q.fo)L.pl.forEach(function(p){p.fm=clamp(p.fm+q.fo,0,100);});if(q.fan)L.fans=Math.round(L.fans*(1+q.fan));},busy:function(L){return L.sea?"賽季還在進行":"";}
};
function esMatch(L,o,tac,add){
  var S=L.sea,win=chance(esP(L,o,tac,add));if(win){S.w++;L.fans=Math.round(L.fans*(1+.012*(combo("talent","esport")?1.3:1))+60);}else{S.l++;o.w++;}
  L.pl.forEach(function(p){p.fm=clamp(p.fm+(win?3:-4),5,100);});S.tb.forEach(function(t){if(t!==o&&chance(clamp(.5+(t.s-(41+L.tier*7))*.03,.15,.85)))t.w++;});S.last=(win?"贏了":"輸給")+o.n;S.wk++;if(S.wk>=14)esEnd(L);return win;
}
function esRank(L){var w=L.sea.w;return 1+L.sea.tb.filter(function(t){return t.w>w;}).length;}
function esEnd(L){
  var r=esRank(L),t=L.tier,pz=[0,5000,14000,45000,140000,420000][t]*[1,.6,.38,.22,.1,.05,0,0][r-1];L.hist.unshift({y:G.year,t:t,r:r,w:L.sea.w});if(L.hist.length>20)L.hist.pop();L.sea=null;L.done++;if(pz)bizInc("esport",pz,true);bizXp("esport",6*t*(1.4-r*.1));
  L.fans=Math.round(L.fans*(r===1?1.5:r<=3?1.2:1.03));G.rep=clamp(G.rep+(r===1?3+t:r<=3?1.2:r===8?-.8:0),0,100);G.brand=clamp(G.brand+(r===1?2+t:0),0,100);if(r===1){if(t>=3)G.stats.cups=(G.stats.cups||0)+1;chron("戰隊拿下"+ESCUP[t]+"冠軍","stage");HOOK.sfx("fanfare");}
  if(r<=2&&t<L.lv&&t<5)L.tier++;else if(r===8&&t>1)L.tier--;HOOK.log(ESCUP[t]+"結束，第 "+r+" 名"+(pz?"，獎金 "+fmtMoney(pz):"")+(L.tier>t?"，下一季升上"+ESCUP[L.tier]:L.tier<t?"，降級了":""),r<=3?"good":r>=7?"bad":"");
}
ASK.efinal={title:function(){var L=bizL("esport");return L.sea?"賽季最後一戰，目前第 "+esRank(L)+" 名":"賽季結束了";},text:function(){var L=bizL("esport");if(!L.sea)return "";var o=L.sea.tb[L.sea.wk%7];return "決勝局打到第三十分鐘，對手「"+o.n+"」正在用"+ESTAC[o.tac].name+"。教練問你，要不要喊暫停？";},
  auto:function(){return 1;},ch:function(){var L=bizL("esport");if(!L.sea)return [{t:"好",fn:function(){return "";}}];var o=L.sea.tb[L.sea.wk%7],best=Object.keys(ESTAC).filter(function(k){return ESTAC[k].beat===o.tac;})[0];function m(w){return w?"贏了！全場站起來鼓掌":"差一點點。大家抱在一起";}
    return [{t:"相信他們，照原本的打",sub:"勝率 "+pct(esP(L,o)),fn:function(){return m(esMatch(L,o,null,0));}},{t:"喊暫停，改用"+ESTAC[best].name,sub:"勝率 "+pct(esP(L,o,best,(L.prof[best]-L.prof[L.tac])*.09)),fn:function(){return m(esMatch(L,o,best,(L.prof[best]-L.prof[L.tac])*.09));}},{t:"換上替補，出奇招",sub:"勝率約三成五，贏了粉絲大增",fn:function(){var w=esMatch(L,o,null,-3);if(w)L.fans=Math.round(L.fans*1.25);return w?"替補逆轉了！網路上全是他的名字":"他低著頭，隊長拍了拍他的背";}}];}};
function esPlan(k){if(ESDO[k])bizL("esport").plan=k;return "";}
function esTac(k){if(ESTAC[k])bizL("esport").tac=k;return "";}
function esScout(){var L=bizL("esport"),c=bizUnit()*2;if(G.day-L.scD<28)return "一個月只能辦一次選拔";if(G.money<c)return "資金不足";bizPay("esport",c);L.scD=G.day;L.cand=[];for(var i=0;i<3;i++)L.cand.push(newPlayer(46+L.tier*5+roleSkill("agt")/9,L.pl.concat(L.cand)));return "";}
function esSignCost(p){return Math.round(Math.pow(p.sk/45,3)*1500*(1+(bizL("esport").tier-1)*.6)/100)*100;}
function esSign(id){var L=bizL("esport"),p=L.cand.filter(function(x){return x.id===+id;})[0];if(!p)return "";if(G.money<esSignCost(p))return "資金不足";bizPay("esport",esSignCost(p));var w=L.pl.slice().sort(function(a,b){return a.sk+a.pot*.4-b.sk-b.pot*.4;})[0];L.pl[L.pl.indexOf(w)]=p;L.cand=L.cand.filter(function(x){return x!==p;});HOOK.log(p.n+" 加入戰隊，"+w.n+" 退下來了","good");return "";}
