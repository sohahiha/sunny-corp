"use strict";
/* ================= 餐飲品牌新玩法：午餐和晚餐兩個尖峰 =================
   總店是自己蓋的廚房、用餐區、吧台；分店 L.shops 沿用舊的算法。
   L.foc 人手重心（0 平均、1 午餐、2 晚餐）、L.pr 價位、L.dl 要不要做外送、L.rv 顧客評分、L.q 味道、
   L.t 昨天的結果：lu／di 兩個尖峰各有 {d 想來的人, k 廚房做得出來, s 座位坐得下, g 實際吃到}、neck 卡在哪裡、wait 出餐幾分鐘。 */
var FD_PRICE=[["便宜",.87],["正常",1],["偏貴",1.18]],FD_FOC=[["中午和晚上一樣",1,1],["重點放中午",1.2,.8],["重點放晚上",.8,1.2]],FD_NECK={seat:"座位不夠",cook:"廚房出餐太慢",serve:"外場人手不夠",guest:"客人還不夠多",prep:"食材賣完了"};
function fdSeats(){return dayMemo("fds"+SP.ver,function(){return sum(roomsOf("dining"),function(k){var c=SP.count(k);return (c.table2||0)*2+(c.dine||0)*4+(c.dinel||0)*6;});});}
function menuFast(L){var l=L.menu.filter(function(k){return DISH[k];});return l.length?sum(l,function(k){return DISH[k][3];})/l.length:4;}
/* 廚房一個尖峰做得出幾份 */
function fdCook(L){return roomsOf("kitch").length?dailyOut("cok")*.66*(.62+menuFast(L)*.095)*(1+.05*Math.min(4,indItem("ovenb")))*(1+.12*cov("smgr")):0;}
/* 一個尖峰，一個座位可以坐幾輪 */
function fdTurn(L){return 1.35+1.05*covOf("srv")+.3*cov("dishw")*(roomsOf("washr").length?1:0)+(staffOf("cashr").length?.25:0)+.1*cov("smgr");}
/* 管得動幾家分店：自己顧 2 家，每位店長多 2 家，每位區經理多 7 家 */
function fd2Span(){return 2+staffOf("smgr").length*2+staffOf("amgr").length*7;}
function fd2Buy(){return 1-.1*cov("buyer");}
function fd2Mgr(L){return 1+.08*cov("smgr")+.08*cov("amgr")*(L.shops.length>=3?1:0)+.1*cov("fdbr");}
function fd2Q(L){
  var a=roleSkill("hchef",1),b=roleSkill("cook",4),s=a&&b?a*.6+b*.4:(a||b*.85);
  return clamp(66+(s-45)*.62+(covOf("cok")-.75)*16+Math.min(8,(roomLvSum("kitch")-1)*5)+Math.min(8,roomLvSum("rdkit")*4)-Math.max(0,L.shops.length-1)*(L.spec==="fine"?.6:1)*(indLic("fac")&&roomsOf("ckit").length?.5:1)-L.fr*(L.spec==="chain"?1.2:2.4)+L.qx,5,99);
}
/* 一天有多少人想來吃 */
function fdWant(L,wkend){
  var p=FD_PRICE[L.pr][1],w={sun:1.04,cloud:1,rain:.82,wind:.95,cold:.93,storm:.45}[G.wx]||1,h=L.menu.filter(function(k){return L.hot.indexOf(k)>=0;}).length;
  return 64*opsMul(.32)*Math.pow(L.rv/60,1.15)*(.55+menuMul(L)*.45)*w*(wkend?1.22:.94)*(1+h*.03)*Math.pow(p,-1.35)*(1+G.brand/260)*(BIZ.food.eco[G.econ.k]||1)*(1+(L.lv-1)*.07)*(roomsOf("waita").length?1.05:1)*(1+.1*cov("fdbr"))*(1+L.fm);
}
function fdCheck(L){return 13.2*opsMul(.6)*(.82+menuCost(L)*.06)*FD_PRICE[L.pr][1]*(L.spec==="fine"?1.12:1);}
function fdWaste(L){var c=dayMemo("fdw"+SP.ver,function(){return sum(roomsOf("fcold"),function(k){return SP.count(k).coldcab||0;});});return clamp([.05,.09,.15][L.prep]*(1-Math.min(.45,c*.11))*(1-.35*cov("fstore")),.015,.2);}
IN2.food={
  stat:["g","gi","st","ri","ro","r","f","ws","w","cu"],
  init:function(L){L.shops=[];L.menu=["rice","bento","bubble"];L.foc=0;L.pr=1;L.dl=1;L.rv=56;L.q=66;L.fm=0;L.t=null;L.prep=1;},
  fix:function(L){L.rv=numOr(L.rv,56,0,99);L.q=numOr(L.q,66,0,99);L.qx=numOr(L.qx,0);L.fr=numOr(L.fr,0,0);L.foc=FD_FOC[L.foc]?L.foc:0;L.pr=FD_PRICE[L.pr]?L.pr:1;L.dl=L.dl?1:0;L.fm=numOr(L.fm,0,-.5,.5);if(!isObj(L.t)||!isObj(L.t.lu)||!isObj(L.t.di))L.t=null;},
  goal:function(L){return L.shops.length>=1;},love:function(L){return L.rv;},
  duty:function(L){
    var t=L.t,g=t?t.lu.g+t.di.g+(t.out||0):40;return {cok:Math.max(12,g*.42+4),srv:Math.max(12,(g-(t?t.out||0:0))*.5+4+Math.max(0,L.shops.length-1)*1.5),brw:staffOf("barten").length?8+g*.12:0};
  },
  idle:function(L){L.t=null;},
  day:function(L){
    var wk=G.dow===4||G.dow===5,D=own(function(){return fdWant(L,wk)*rand(.88,1.12);}),F=FD_FOC[L.foc],S=fdSeats(),K=fdCook(L),T=fdTurn(L),st={},m=L.m,o=opsMul(.6),need=1.02+.06*L.prep;
    var out=roomsOf("takeo").length&&L.dl?D*.3*(G.wx==="rain"||G.wx==="storm"?1.6:1)*Math.min(1.5,.7+.3*roomLvSum("takeo"))*(1+ffE("dl")):0,hold=roomsOf("waita").length*.15+ffE("hold");
    [["lu",.48,F[1]],["di",.52,F[2]]].forEach(function(x){
      var d=D*x[1],k=K*x[2],s=S*T*(.75+.25*x[2]),od=out*x[1],use=Math.min(k,d+od),g=Math.min(d,s,k*(d/(d+od||1)),D*x[1]*need);if(hold>0&&d>s&&g>=s)g=Math.min(d,g+Math.min((d-s)*Math.min(.45,hold),s*.12,Math.max(0,k-od-g)));      // 願意等的人，等前一桌吃完再坐
      st[x[0]]={d:Math.round(d),k:Math.round(k),s:Math.round(s),g:Math.round(g),o:Math.min(od,Math.max(0,k-g)),ld:k?Math.min(2,(d+od)/k):2};
    });
    var g=st.lu.g+st.di.g,oo=st.lu.o+st.di.o,ld=(st.lu.ld+st.di.ld)/2,wait=clamp(8+13*Math.pow(ld,1.6)+(1-covOf("srv"))*9,7,55);
    var lost=st.lu.d+st.di.d-g,dk=Math.max(0,st.lu.d-st.lu.k)+Math.max(0,st.di.d-st.di.k),ds=Math.max(0,st.lu.d-st.lu.s)+Math.max(0,st.di.d-st.di.s);
    var p=fdCheck(L),dr=staffOf("barten").length?g*2.6*o*(.6+.6*covOf("brw"))*(1+ffE("drink")):0,ri=g*p+dr,ro=oo*p*.95,cu=ro*ffCut(L)*(1-.85*cov("rider"))+ro*.04*(ffSu("pack")-1),fr=foodRatio(L)*mkOf("food"),ws=fdWaste(L),fd=((ri-dr)+ro)*fr/(1-ws)+dr*.22*ffSu("dri");
    st.neck=lost<D*.06?"guest":dk>=ds?"cook":covOf("srv")<.6?"serve":"seat";st.wait=Math.round(wait);st.out=Math.round(oo);st.rev=Math.round(ri+ro);st.lost=Math.max(0,Math.round(lost));L.t=st;
    bizBook("food",[["內用",g*p],["飲料",dr],["外送",ro],["食材",-fd],["外送抽成",-cu]],null,BIZ.food.eco[G.econ.k]||1);
    m.g+=g;m.gi+=g;m.st+=S;m.ri+=ri;m.ro+=ro;m.r+=ri+ro;m.f+=fd;m.ws+=fd*ws;m.w+=indWageDay();m.cu+=cu;G.stats.bowls=(G.stats.bowls||0)+g+st.out;
    L.q+=(fd2Q(L)-L.q)*.06;L.fm*=.94;var tg=clamp(L.q*.72+9+(covOf("srv")-.6)*20-Math.max(0,wait-19)*.9-(FD_PRICE[L.pr][1]-1)*40+(roomLvSum("dining")-1)*4+(staffOf("barten").length?2:0)+(roomsOf("waita").length&&lost>4?2:0)+ffE("rv"),5,99);L.rv=clamp(L.rv+(tg-L.rv)*.04,5,99);
  },
  week:function(L){
    L.qx*=.96;if(L.shops.length||L.fr){var pl=shopPlus(L),S={rev:0,food:0,cut:0,rent:0,run:0},add=0,ck=indLic("fac")&&roomsOf("ckit").length?.88:1;
      L.shops.forEach(function(s){shopFill(L,s);var x=shopCalc(L,s,.25,rand(.9,1.1));x.net+=x.food*(1-ck);x.food*=ck;Object.keys(S).forEach(function(k){S[k]+=x[k];});if(x.net>0)add+=x.net*(pl-1);s.nt=Math.round(x.net>0?x.net*pl:x.net);s.ls=s.nt<0?s.ls+1:Math.max(0,s.ls-2);shopMood(L,s);});
      var fr=L.fr*1500*opsMul()/4*clamp(.5+L.q/145,.5,1.2);bizBook("food",[["分店營業額",S.rev],["分店食材",-S.food],["分店抽成",-S.cut],["分店店租",-S.rent],["分店店員與水電",-S.run],["專精與搭配",add],["加盟權利金",fr]],null);
      if(G.day>=L.lossD){var b=L.shops.filter(function(s){return s.ls>=8;}).sort(function(x,y){return x.nt-y.nt;})[0];if(b){L.lossD=G.day+42;bizAsk("food","floss",b.id,5);}else if(L.fr&&L.q<60&&chance(.03)){L.lossD=G.day+42;bizAsk("food","ffran",null,5);}}
    }
    if(L.rv<46&&chance((46-L.rv)*.004))bizAsk("food","fsafe",null,3);
  },
  month:function(L){bizPay("food",(fdSeats()*9+K_GAS*Math.max(1,indItem("cstove")))*opsMul(.6)*(1+ffE("gas")),"瓦斯水電");},
  why:function(L){
    var t=L.t,m=mkOf("food"),l=L.shops.filter(function(s){return s.nt<0;}).sort(function(a,b){return a.nt-b.nt;});if(!t)return "";
    if(t.lost>3)return "昨天有 "+t.lost+" 位客人沒吃到，因為"+FD_NECK[t.neck]+"。"+({cook:"多找一位廚師，或換出餐快的菜。",seat:"多擺幾張桌子。",serve:"多找一位服務生。",prep:"多備一點料。"}[t.neck]||"");
    if(l.length)return "「"+l[0].n+"」上週賠了 "+fmtMoney(-l[0].nt)+(l[0].why?"，因為"+l[0].why:"")+"。";if(m>1.1)return "食材比平常貴 "+pct(m-1)+"。";return t.neck==="guest"?"位子還有空，可以讓更多人知道你們：辦活動、換流行的菜。":"";
  },
  fx:function(L,q,f){if(q.rv)L.rv=clamp(L.rv+q.rv,0,99);if(q.fm)L.fm=clamp(L.fm+q.fm,-.5,.5);if(q.b1&&!L.shops.length)L.fm=clamp(L.fm+q.b1*.5,-.5,.5);IND_OLD.food.fx(L,q,f);},
  insp:function(L){return .4+(covOf("cok")-.5)*.25+.2*cov("dishw")+.12*cov("fstore")+(indLic("hyg")?.2:0);},
  fail:function(L){L.rv=clamp(L.rv-7,5,99);}
};
IN2.food.quarter=function(L){IND_OLD.food.quarter(L);if(!L.shops.length)HOOK.log("這一季大家想吃："+L.hot.map(function(k){return DISH[k][0];}).join("、"),"");};
var K_GAS=70;
function fdSet(k,v){var L=v2L("food");if(!L)return "";v=+v;if(k==="foc"&&FD_FOC[v])L.foc=v;if(k==="pr"&&FD_PRICE[v])L.pr=v;if(k==="dl")L.dl=v?1:0;return "";}
/* 辦一次宣傳：花錢，客人變多一陣子 */
function fdAdCost(){return Math.round(900*opsMul(.6)/100)*100;}
function fdAd(){var L=v2L("food"),c=fdAdCost();if(!L||!L.open)return "還沒開張";if(G.day-(L.adD||-99)<14)return "兩週辦一次就好";if(G.money<c)return "資金不足";bizPay("food",c,"宣傳活動");L.adD=G.day;L.fm=clamp(L.fm+.22+roleSkill("mkt")/500,-.5,.5);return "";}
