"use strict";
/* ================= 介面擴充（三）：目標、公司史、開局、設定、分享與模組 ================= */
/* ---------- 目標與結局 ---------- */
var _goal=PANELS.goal;
function endHTML(){
  var e=endingOf();
  return '<div class="score-total"><b>'+finalScore()+'</b><span>總分</span></div>'+sub("目前會走到的結局：<b>"+e.name+"</b>，"+e.d+"。")+scoreParts().map(function(x){return pline(x[0],x[1]);}).join("");
}
PANELS.goal=function(){
  var v=views("goal",[["road","目標"],["ach","成就"],["end","結局"]]),c=UI.view.goal,h=_goal(),p=h.split('<div class="card').filter(Boolean).map(function(x){return '<div class="card'+x;});
  if(c==="ach"){
    var F=UI.achF||"all",got=ACH.filter(function(a){return G.ach[a[0]];}).length;
    return v+card("成就 "+got+"/"+ACH.length,'<div class="chip-row">'+[["all","全部"],["got","已解鎖"],["no","未解鎖"]].map(function(x){return '<button class="'+(F===x[0]?"on":"")+'" data-act="achF" data-v="'+x[0]+'">'+x[1]+'</button>';}).join("")+'</div><div class="ach-grid">'+longList("ach",ACH.filter(function(a){return F==="all"||!!G.ach[a[0]]===(F==="got");}),function(a){var on=G.ach[a[0]],hid=a[3]&&!on;return '<div class="ach'+(on?" got":"")+'"><b>'+(on?"★ ":"")+(hid?"？？？":a[1])+'</b><small>'+(hid?"隱藏成就":a[2])+'</small></div>';},40)+'</div>');
  }
  if(c==="end"){
    var L=legacy();
    return v+card("公司評分（現在結算）",endHTML()+'<div class="btnrow">'+btn("年表海報","posterH","","ghost sm")+btn("公司名片","posterC","","ghost sm")+'</div>')+
      card("接班計畫",G.stage<3?sub("大型企業後，可以在員工的個人檔案裡培養接班人。"):G.heir?sub(esc(G.heir.name)+(G.heir.left>0?" 正在學習，還要 "+Math.ceil(G.heir.left/28)+" 個月。":" 已經準備好了。"))+btn("創辦人退休","retire","","",!!retireBlock()):sub("還沒有接班人。到能力 65 以上員工的個人檔案，按「培養接班」。"))+
      card("結局圖鑑 "+Object.keys(L.ends).length+"/"+ENDINGS.length,ENDINGS.map(function(e){var on=L.ends[e.id];return '<div class="ach'+(on?" got":"")+'"><b>'+(on?"★ ":"")+e.name+'</b><small>'+e.d+(on?"・達成 "+on+" 次":"")+'</small></div>';}).join(""));
  }
  var y=card("年度目標",G.yearGoals.map(function(o){var q=yearProgress(o),f=o.k==="yinc"?fmtMoney:o.k==="yscore"?function(n){return (+n).toFixed(1);}:fmtNum;return '<div class="item'+(o.done?" done":"")+'"><span class="who"><b>'+(o.done?"✓ ":"")+esc(o.t)+'</b><small>'+f(q[0])+"/"+f(q[1])+'</small>'+bar(o.done?1:q[0],o.done?1:q[1],o.done?"var(--bar-good)":"var(--bar-info)")+'</span><span class="price">'+fmtMoney(o.cash)+'</span></div>';}).join("")+sub("每年一月更新。達成會有獎金和名聲。"));
  var B=START_STYLES[G.style],bg=B?card("創辦人背景："+B.name,'<p class="good-t">'+B.pro+'</p><p class="bad-t">'+B.con+'</p>'):"";
  return v+y+p.filter(function(x){return x.indexOf("ach-grid")<0;}).join("").replace(v,"")+bg;
};
ACT.achF=function(v){UI.achF=v;UI.render();};
ACT.retire=function(){confirmBox("創辦人退休？","這一局會結算，公司交給 "+G.heir.name+"。之後可以選擇由接班人繼續經營。",function(){retireFounder();UI.render();});};

/* ---------- 公司史 ---------- */
var CH_K={stage:["里程碑","flag"],build:["建設","office"],product:["產品","prod"],deal:["合作與投資","brief"],people:["人物","staff"],world:["世界","globe"],crisis:["危機","shield"],tech:["研究","lab"]};
PANELS.story=function(){
  var v=views("story",[["book","年表"],["char","角色"],["mem","紀念"]]),c=UI.view.story;
  if(c==="char")return v+card("角色",CHAR_KEYS.map(function(k){var C=CHARS[k],r=charRel(k);return '<div class="item">'+icBox(C.ic)+'<span class="who"><b>'+C.name+'</b><small>'+C.role+"・"+C.want+'</small>'+pline("交情",r)+'<small class="'+(r>=70?"good-t":"")+'">'+(r>40?"目前幫助 "+pct(charPerk(k,1))+"：":"交情 40 以上開始幫忙：")+CHAR_PERK[k]+'</small></span></div>';}).join(""))+
    card("故事",G.chains.length?G.chains.map(function(x){return item(CHAINS[x.id].name,x.end?"已結束":"第 "+(x.st+1)+"/"+CHAINS[x.id].steps.length+" 段進行中");}).join(""):sub("有些大事會分好幾次發生，選擇會影響後面的發展。"));
  if(c==="mem")return v+card("紀念牆",G.hall&&G.hall.length?G.hall.map(function(h){return item(esc(h.name||h.n||""),(ROLES[h.role||h.r]||{name:""}).name+(h.why?"・"+esc(h.why):""));}).join(""):sub("傳奇員工退休後，名字會留在這裡。"))+
    card("校友 "+G.alumni.length,G.alumni.length?longList("al",G.alumni,function(a){return item(esc(a.name),ROLES[a.role].name+"・能力 "+a.skill+"・第 "+a.y+" 年"+(a.why?"・"+esc(a.why):""));},12):sub("還沒有離職的同事。"));
  var f=UI.chF||"all",l=G.chron.slice().reverse().filter(function(x){return f==="all"||x.k===f;});
  return v+card("公司歷史","<div class=\"chip-row\">"+[["all","全部"]].concat(Object.keys(CH_K).map(function(k){return [k,CH_K[k][0]];})).map(function(x){return '<button class="'+(f===x[0]?"on":"")+'" data-act="chF" data-v="'+x[0]+'">'+x[1]+'</button>';}).join("")+'</div>'+
    longList("chr",l,function(x){return '<div class="chron"><span>'+icon((CH_K[x.k]||CH_K.deal)[1],"s")+'</span><div><small>第 '+x.y+" 年 "+x.m+' 月</small><b>'+esc(x.t)+'</b></div></div>';},20)+'<div class="btnrow">'+btn("歷史書（文字）","bookTxt","","ghost sm")+btn("年表海報（圖片）","posterH","","ghost sm")+btn("月報表（CSV）","csv","","ghost sm",!G.hist.length)+'</div>');
};
ACT.chF=function(v){UI.chF=v;UI.render();};
ACT.bookTxt=function(){
  var y=0,t="《"+G.name+"》公司歷史書\n\n目前："+STAGES[G.stage].name+"・第 "+G.year+" 年 "+G.month+" 月・員工 "+G.staff.length+" 人・估值 "+fmtMoney(valuation())+"\n世界種子："+G.seed+"\n";
  G.chron.forEach(function(x){if(x.y!==y){y=x.y;t+="\n── 第 "+y+" 年 ──\n";}t+=x.m+" 月　"+x.t+"\n";});
  t+="\n── 九項評分 ──\n"+scoreParts().map(function(x){return x[0]+"："+Math.round(x[1]);}).join("\n")+"\n總分："+finalScore()+"\n結局："+endingOf().name+"\n";download(G.name+"-公司歷史書.txt",t);toast("歷史書存好了");
};
ACT.csv=function(){download(G.name+"-月報表.csv","\ufeff年,月,收入,支出,淨額\n"+G.hist.map(function(h){return [h.y,h.m,Math.round(h.inc),Math.round(h.exp),Math.round(h.inc-h.exp)].join(",");}).join("\n"),"text/csv;charset=utf-8");toast("報表存好了");};

/* ---------- 海報：畫在 canvas 上，另存成圖片 ---------- */
function poster(title,subt,paint,h){
  var W=720,H=h||960,c=document.createElement("canvas"),g=c.getContext("2d"),B=PX.PAL,F='"Noto Sans TC","Microsoft JhengHei",sans-serif';c.width=W;c.height=H;
  g.fillStyle=PX.EDGE;g.fillRect(0,0,W,H);g.fillStyle=B.wood[2];g.fillRect(6,6,W-12,H-12);g.fillStyle=PX.EDGE;g.fillRect(22,22,W-44,H-44);g.fillStyle="#fbf0d6";g.fillRect(28,28,W-56,H-56);g.fillStyle=G.color;g.fillRect(28,28,W-56,118);g.fillStyle="rgba(59,36,23,.16)";g.fillRect(28,138,W-56,8);
  function tx(s,x,y,z,col,w,al,max){g.font=(w||500)+" "+z+"px "+F;g.fillStyle=col||PX.EDGE;g.textAlign=al||"left";s=String(s);if(max)while(g.measureText(s).width>max&&s.length>1)s=s.slice(0,-1);g.fillText(s,x,y);}
  var ink=textOn(G.color);tx(title,56,88,38,ink,900,"left",600);tx(subt,56,122,18,ink,500,"left",600);paint(g,tx,W,H,B);tx("白日夢想家",W-52,H-44,16,"#6b4a2e",700,"right");return c;
}
function showPoster(c,name){UI.poster=[c,name];UI.mapOn=false;UI.dlg("分享","圖片預覽",function(){return '<img class="poster" alt="'+esc(name)+'" src="'+c.toDataURL("image/png")+'">';},btn("存成圖片","posterSave","",""));}
ACT.posterSave=function(){UI.poster[0].toBlob(function(b){download(UI.poster[1]+".png",b);toast("圖片存好了");});sfx("shutter");};
function officeShot(w,h){var c=document.createElement("canvas"),s=$("game"),r=Math.max(w/s.width,h/s.height),W=w/r,H=h/r;c.width=w;c.height=h;var g=c.getContext("2d");g.drawImage(s,(s.width-W)/2,(s.height-H)/2,W,H,0,0,w,h);return c;}
ACT.posterH=function(){var l=G.chron.filter(function(x){return ["stage","build","product","tech","crisis","world"].indexOf(x.k)>=0;});if(l.length>17)l=l.filter(function(x,i){return i===0||x.k==="stage"&&x.t.indexOf("年結束")<0||(i*17/l.length|0)!==((i-1)*17/l.length|0);}).slice(-17);
  showPoster(poster(G.name+" 公司年表","第 "+G.year+" 年 "+G.month+" 月・"+STAGES[G.stage].name+"・總分 "+finalScore(),function(g,tx,W,H,B){l.forEach(function(x,i){var y=190+i*42;g.fillStyle=B.wood[1];if(i<l.length-1)g.fillRect(150,y,4,42);g.fillStyle=PX.EDGE;g.fillRect(143,y-13,18,18);g.fillStyle={stage:B.gold[2],build:B.orange[1],product:B.green[2],tech:B.blue[2],crisis:B.red[0],world:B.purple[2]}[x.k]||B.orange[2];g.fillRect(146,y-10,12,12);tx(x.y+" 年 "+x.m+" 月",130,y+3,16,"#6b4a2e",700,"right");tx(x.t,176,y+4,18,null,500,"left",W-230);});}),G.name+"-公司年表");};
ACT.posterC=function(){showPoster(poster(G.name,"公司名片・第 "+G.year+" 年",function(g,tx,W,H,B){g.imageSmoothingEnabled=false;g.fillStyle=PX.EDGE;g.fillRect(52,166,616,260);g.drawImage(officeShot(610,254),55,169);[["階級",STAGES[G.stage].name],["估值",fmtMoney(valuation())],["員工",G.staff.length+" 人"],["使用者",fmtNum(totalUsers())],["海外市場",countryCount()+" 個"],["最高評分",(G.stats.bestScore||0).toFixed(1)],["平均士氣",Math.round(avgMorale())],["總分",finalScore()]].forEach(function(x,i){var X=56+(i%4)*154,Y=470+(i/4|0)*76;tx(x[0],X,Y,15,"#6b4a2e",500);tx(x[1],X,Y+30,23,null,900,"left",146);});tx("定位："+(G.posi?POSI[G.posi].name:"還在摸索")+"　結局："+endingOf().name,56,640,18,null,700);},720),G.name+"-公司名片");};
ACT.posterP=function(id){var p=productById(+id);showPoster(poster(p.name,CATS[p.cat].name+"・"+G.name+" 出品",function(g,tx,W,H,B){var s=new Image();g.fillStyle=B.gold[1];g.fillRect(60,176,600,320);for(var i=0;i<20;i++){g.fillStyle=i%2?B.gold[2]:B.orange[1];g.fillRect(60+i*30,176,15,320);}g.fillStyle=PX.EDGE;g.fillRect(210,206,300,260);g.fillStyle="#fffaf0";g.fillRect(216,212,288,248);tx(p.score.toFixed(1),360,380,120,"#85440c",900,"center");tx("媒體評分",360,430,22,"#6b4a2e",700,"center");tx("主打"+SELLS[p.sell].name+"，給"+AUDS[p.aud]+"的"+CATS[p.cat].name,360,550,26,null,900,"center",600);tx(CATS[p.cat].desc,360,592,18,"#6b4a2e",500,"center",600);[["使用者",fmtNum(p.users)],["最高峰",fmtNum(p.peak)],["版本","v"+p.ver.toFixed(1)]].forEach(function(x,j){tx(x[0],180+j*180,680,17,"#6b4a2e",500,"center");tx(x[1],180+j*180,716,28,null,900,"center");});},800),p.name+"-海報");};
ACT.posterW=function(){WM.bk=null;var o=WM.layer;WM.layer="mine";var m=document.createElement("canvas");WM.draw(m,0);WM.layer=o;WM.bk=null;showPoster(poster(G.name+" 全球據點",countryCount()+" 個海外市場・"+G.sites.length+" 個據點",function(g,tx,W){g.imageSmoothingEnabled=false;var w=W-112,h=Math.round(w*m.height/m.width);g.fillStyle=PX.EDGE;g.fillRect(53,173,w+6,h+6);g.drawImage(m,56,176,w,h);var l=worldList().map(function(k){return COUNTRIES[k].name+" "+fmtNum(G.world[k].users)+" 人";}).concat(G.sites.map(function(t){return CITIES[t.city].name+" "+SITE_TYPES[t.type].name;}));l.slice(0,15).forEach(function(s,i){tx("・"+s,60+(i%3)*204,h+220+(i/3|0)*32,17,null,500,"left",196);});if(!l.length)tx("從台北出發，下一站是世界",W/2,h+240,22,null,700,"center");},680),G.name+"-全球據點");};
/* 拍照模式：藏起介面，只留畫面 */
ACT.photo=function(){UI.photoP=G.paused;G.paused=true;document.body.classList.add("photo");$("photoBar").style.display="flex";window.dispatchEvent(new Event("resize"));setTimeout(fitCamera,60);};
ACT.photoX=function(){document.body.classList.remove("photo");$("photoBar").style.display="none";G.paused=!!UI.photoP;window.dispatchEvent(new Event("resize"));setTimeout(fitCamera,60);UI.hud();};
ACT.photoGo=function(){var s=$("game"),c=document.createElement("canvas");c.width=s.width;c.height=s.height;c.getContext("2d").drawImage(s,0,0);c.toBlob(function(b){download(G.name+"-第"+G.year+"年"+G.month+"月.png",b);toast("照片存好了");});sfx("shutter");};

/* ---------- 各種通知視窗 ---------- */
function report(k,t,body,ok,snd){$("reportBody").innerHTML='<div class="kicker">'+k+'</div><h1 id="reportTitle">'+t+'</h1>'+body+'<button class="big-btn" data-act="repOk">'+(ok||"知道了")+'</button>';openOverlay("reportOverlay");sfx(snd||"event");return true;}
UI.QUEUE.era=function(q){var e=ERAS[q.i];return report("新的時代","「"+e.name+"」時代來了",'<p>'+e.tip+'成為市場焦點。</p>'+sub("接下來看好："+e.hot.map(function(c){return CATS[c].name;}).join("、")+(e.cold.length?"。退燒："+e.cold.map(function(c){return CATS[c].name;}).join("、"):"")+"。"),"準備好了","launch");};
UI.QUEUE.earn=function(q){var S=G.stock;if(!S)return false;var d=S.p/q.p-1;return report("財報發布",q.t,'<div class="statline">'+stat2("本季營收",fmtMoney(S.q[0]))+stat2("市場預期",fmtMoney(S.q[1]))+stat2("股價","$"+S.p.toFixed(2))+'</div>'+sub("下一季分析師預期 "+fmtMoney(S.exp)+"。"),"繼續",q.r>=1.05?"good":q.r<=.93?"sad":"click");};
UI.QUEUE.scen=function(q){var S=SCENARIOS.filter(function(s){return s.id===q.id;})[0];return report("劇本結果",q.win?"完成「"+S.name+"」！":"「"+S.name+"」沒有達成",'<p>'+esc(S.goal)+'</p>'+sub(q.win?"已記在紀錄裡。公司還可以繼續經營下去。":"沒關係，公司還在，可以繼續經營。"),"繼續經營",q.win?"fanfare":"sad");};
UI.QUEUE.week=function(){
  if(!G.week)return false;
  var w=weekInfo(G.week.t),v=w.goal.f(),L=legacy(),a=L.week[w.id]||(L.week[w.id]=[]);a.push({n:G.name,v:v,t:Date.now(),me:1});a.sort(function(x,y){return y.v-x.v;});L.week[w.id]=a.slice(0,30);legacySave(L);G.week=null;
  return report("本週挑戰","成績 "+fmtNum(v)+" 分",sub("目標："+w.goal.n)+weekBoard(w.id)+'<div class="mini strong">把成績給朋友</div>'+codeBox(makeCode("WEEK",{w:w.id,n:G.name,v:v})),"繼續經營","fanfare");
};
function weekBoard(id){var a=legacy().week[id]||[];return a.length?'<table class="lt">'+a.slice(0,10).map(function(x,i){return '<tr class="'+(x.me?"me":"")+'"><td>'+(i+1)+'</td><td>'+esc(x.n)+(x.me?"":"（朋友）")+'</td><td>'+fmtNum(x.v)+'</td></tr>';}).join("")+'</table>':sub("這週還沒有成績。");}
UI.gameOver=function(){
  var k=G.over,r=legacyRecord(),T={bankrupt:["公司倒閉","撐不下去了","連續 "+debtMax()+" 個月月底都是負債，"+G.name+" 只好結束營業。"],sold:["公司出售","新的主人接手了","你把 "+G.name+" 賣了個好價錢，準備開始下一段旅程。"],retired:["創辦人退休","交棒的這一天","你把 "+G.name+" 交給了 "+(G.heir?G.heir.name:"接班人")+"。"]}[k]||["結束","旅程到這裡","謝謝你的經營。"];
  $("reportBody").innerHTML='<div class="kicker">'+T[0]+'</div><h1 id="reportTitle">'+T[1]+'</h1><p>'+esc(T[2])+"你經營了 "+Math.floor(G.day/MONTH_DAYS)+" 個月，最高做到「"+STAGES[G.stage].name+'」。</p>'+endHTML()+'<div class="btnrow">'+btn("年表海報","posterH","","ghost sm")+btn("歷史書","bookTxt","","ghost sm")+'</div>'+
    (k==="retired"?'<button class="big-btn" data-act="carryOn">由接班人繼續經營</button><button class="btn ghost" style="width:100%;margin-top:8px" data-act="newGame">重新創業</button>':'<button class="big-btn" data-act="newGame">重新創業</button><button class="btn ghost" style="width:100%;margin-top:8px" data-act="menuLoad">讀取存檔</button>');
  openOverlay("reportOverlay");G.paused=true;sfx(k==="bankrupt"?"sad":"fanfare");
};
ACT.carryOn=function(){carryOn();G.paused=false;memoClear();closeOverlay("reportOverlay");saveGame("auto");UI.render();toast("新的領導者上任了");};

/* ---------- 新手提示：第一次遇到時才出現，看過就不再出現 ---------- */
/* 共用的提示；行業自己的寫在設定檔的 tutorial.tips */
var TIPS=[["build","來蓋第一間房間","辦公室旁邊還有空地。花一分鐘，跟著做一次：拉牆、裝門、放桌子。大約要 $3,500。",function(){return !G.bd.old&&G.day>=1&&(G.projects.length>0||G.stats.contracts>0)&&PLOT_KEYS.length<2&&G.money>8000;},["帶我做","tutGo","a"]],
  ["land","可以擴建了","旁邊的空地買下來，就能蓋更多房間。要不要帶你做第一次擴建？",function(){return !G.bd.old&&G.day>=10&&PLOT_KEYS.length>1&&yardOwn().length===1&&yardOpen().some(function(q){return !yardBlock(q.id)&&G.money>yardCost(q.id)*2+monthlyWages()+rentNow();});},["帶我做","tutGo","b"]],
  ["cash","月底要發薪水","右下角會顯示離發薪日還有幾天。帳上要留得下薪水和房租。",function(){return G.dom>=18&&G.day<28;}],
  ["seat","有人沒有座位","按「建造」裡的「家具」多放幾張辦公桌。沒座位的人產出會少很多。",function(){return !v2co()&&seatedStaff().some(function(s){return !s.seat;});}],
  ["mgr","人變多了，需要主管","到「組織」幫人多的部門選一位主管。",function(){return ROLE_KEYS.some(function(r){return staffOf(r).length>=6;});}],
  ["fund","可以找投資人","「財務」的「投資人」可以用股份換資金，但要顧到他們的期待。",function(){return G.stage===1&&G.day>120;}],
  ["furn","房間缺家具","點那間房間，按「自動擺好缺的家具」就能用了。面積和加分家具會讓效果更高。",function(){return PLOT_KEYS.some(function(k){return !!roomIdle(k);});}],
  ["lay","房間放哪裡有差","合得來的房間放在隔壁會有加成。到「辦公室」的「佈局」看哪些房間適合當鄰居。",function(){return Object.keys(G.rooms).length>=3&&G.day>5;}],
  ["floor","可以加蓋樓層","到「辦公室」的「樓層」加蓋二樓，再自己隔房間。同事會從一樓走樓梯或搭電梯上去。地圖左上角會出現樓層按鈕。",function(){return !floorBlock();}],
  ["ipo","上市之後","「財務」的「股市」可以看股價和分析師預期。季末的財報會影響股價。",function(){return !!G.stock;}],
  ["world","走向海外","打開「全球」的地圖，點一個國家看看當地人喜歡什麼產品。",function(){return worldOpen()&&!countryCount();}],
  ["heir","想想以後","能力 65 以上的員工可以培養成接班人，讓公司一直走下去。",function(){return G.year>=6&&G.stage>=3&&!G.heir;}]];
cfgTips("soft",TIPS);
UI.tip=function(){
  var el=$("tipBox");if(!el)return;if(!G.started||!SETTINGS.tuto||anyOverlay()){if(!UI.tipId)el.style.display="none";return;}
  if(UI.tipId){var cur=TIPS.filter(function(t){return t[0]===UI.tipId;})[0];if(cur&&cur[3]())return;UI.tipId=null;el.style.display="none";}
  G.flags.tips=G.flags.tips||{};var t=TIPS.filter(function(x){return cfgMine(CFG_TIP[x[0]])&&!G.flags.tips[x[0]]&&!UI.seen[x[0]]&&x[3]();})[0];if(!t)return;
  UI.tipId=t[0];el.innerHTML='<b>'+t[1]+'</b><p>'+t[2]+'</p><div class="btnrow">'+(t[4]?btn(t[4][0],t[4][1],t[4][2],"sm")+btn("我自己來","tipOk","","ghost sm"):btn("知道了","tipOk","","sm")+btn("不再提示","tipOff","","ghost sm"))+'</div>';el.style.display="block";
};
UI.seen={};
ACT.tipOk=function(){if(!UI.tipId)return;G.flags.tips[UI.tipId]=1;UI.seen[UI.tipId]=1;var L=legacy();L.seen[UI.tipId]=1;legacySave(L);UI.tipId=null;$("tipBox").style.display="none";};
ACT.tipOff=function(){SETTINGS.tuto=false;saveSettings();UI.tipId=null;$("tipBox").style.display="none";toast("可以在設定裡重新打開提示");};
ACT.tipReset=function(){UI.seen={};var L=legacy();L.seen={};legacySave(L);if(G.flags)G.flags.tips={};SETTINGS.tuto=true;saveSettings();toast("教學會重新出現");UI.menu("settings");};

/* ---------- 全域搜尋 ---------- */
ACT.search=function(){if(!G.started)return;UI.mapOn=false;UI.q="";UI.dlg("搜尋","找員工、產品、客戶、國家、研究",function(){return '<label class="name-row">關鍵字<input id="qBox" type="search" autocomplete="off" value="'+esc(UI.q)+'"></label><div id="qOut"></div>';});
  var b=$("qBox");b.oninput=function(){UI.q=b.value;$("qOut").innerHTML=searchHTML(b.value.trim());};b.focus();$("qOut").innerHTML=searchHTML("");};
function searchHTML(q){
  if(!q)return sub("也可以直接輸入分頁名稱，例如「專利」「併購」。快捷鍵是 / 。");
  var o=[];function m(s){return String(s).toLowerCase().indexOf(q.toLowerCase())>=0;}function add(t,s,v){if(o.length<30)o.push('<button class="choice" data-act="goTo" data-v="'+esc(v)+'">'+esc(t)+'<small>'+esc(s)+'</small></button>');}
  [["專案","proj:run"],["案子 投標","proj:offer"],["客戶","proj:client"],["部門 主管","org:dept"],["文化 制度","org:cul"],["顧問","org:adv"],["自動化","org:auto"],["產品組合 比較","prod:mix"],["建造 房間 牆 門 辦公桌 買地 土地","office:room"],["樓層 搬動房間","office:floor"],["佈置 裝飾 主題","office:deco"],["科技樹 研究","lab:tree"],["專利","lab:pat"],["產業標準","lab:std"],["現金流 信用","money:flow"],["投資人 股市 募資 股利","money:inv"],["對手","market:rival"],["品牌 粉絲","market:brand"],["法規 隱私","market:reg"],["供應鏈 工廠 供應商","market:sup"],["世界地圖","world:map"],["海外市場","world:mk"],["據點 分公司","world:site"],["公司定位","corp:posi"],["內部創業 創投","corp:inno"],["併購","corp:ma"],["子公司","corp:sub"],["成就","goal:ach"],["結局 接班 退休","goal:end"],["年表 歷史","story:book"],["角色 故事","story:char"]].forEach(function(x){if(m(x[0]))add(x[0].split(" ").join("、"),"分頁","v|"+x[1]);});
  G.staff.forEach(function(s){if(m(s.name)||m(ROLES[s.role].name))add(s.name,ROLES[s.role].name+"・能力 "+s.skill,"s|"+s.id);});G.products.forEach(function(p){if(m(p.name)||m(CATS[p.cat].name))add(p.name,CATS[p.cat].name+"・"+p.score.toFixed(1)+" 分","v|prod:list");});
  G.clients.forEach(function(c){if(m(c.name)||m(INDS[c.ind]))add(c.name,"客戶・"+INDS[c.ind],"v|proj:client");});COUNTRY_KEYS.forEach(function(k){if(m(COUNTRIES[k].name))add(COUNTRIES[k].name,"國家","c|"+k);});CITY_KEYS.forEach(function(k){if(m(CITIES[k].name))add(CITIES[k].name,"城市・"+COUNTRIES[CITIES[k].c].name,"c|"+CITIES[k].c);});
  RES_KEYS.forEach(function(k){if(m(RESEARCH[k].name))add(RESEARCH[k].name,"研究・"+(done(k)?"已完成":RESEARCH[k].desc),"r|"+k);});PLOT_KEYS.forEach(function(k){var r=G.rooms[k];if(r&&m(ROOMS[r.type].name))add(ROOMS[r.type].name,"房間・"+floorOf(k)+" 樓","k|"+k);});G.rivals.forEach(function(r){if(m(r.name))add(r.name,"對手","v|market:rival");});
  return o.length?o.join(""):sub("找不到「"+esc(q)+"」。");
}
ACT.goTo=function(v){var i=v.indexOf("|"),k=v.slice(0,i),x=v.slice(i+1);ACT.dlgX();if(k==="v")ACT.sv(x);if(k==="s"){UI.staffView="list";UI.setTab("staff");UI.showStaff(+x);}if(k==="c")ACT.ctry(x);if(k==="r"){UI.br=RESEARCH[x].b;ACT.sv("lab:tree");}if(k==="k")ACT.focusRoom(x);};
UI.keys=function(e){
  if(document.body.classList.contains("photo")){if(e.key==="Escape")ACT.photoX();return true;}
  if(e.key==="/"&&G.started&&!anyOverlay()){e.preventDefault();ACT.search();return true;}
  if(e.key==="Escape"&&$("productOverlay").classList.contains("show")){ACT.dlgX();return true;}
  if((e.key==="["||e.key==="]")&&G.started&&!anyOverlay()){var i=TABS.map(function(t){return t[0];}).indexOf(UI.tab);UI.setTab(TABS[(i+(e.key==="]"?1:TABS.length-1))%TABS.length][0]);return true;}
  return false;
};

/* ---------- 選單：紀錄、分享、模組、設定 ---------- */
UI.VIEWS={};
function mHead(t,b){return '<div class="menu-head"><button class="btn ghost sm" data-act="menuView" data-v="'+(b||"main")+'" style="margin:0" aria-label="返回">←</button><h2>'+t+'</h2></div>';}
UI.VIEWS.cred=function(){return mHead("素材作者","settings")+sub("遊戲裡的人物、建材和家具用 Liberated Pixel Cup（LPC）的開源素材組成，並改過顏色和裁切；貓狗、食物、路牌、工地用品、螢幕圖表和介面圖示來自 OpenGameArt 與 itch.io。素材採用 OGA-BY 或 CC0 授權，改過的圖以 OGA-BY 3.0 授權釋出。")+
  '<p class="sub">'+LPCD.au.concat(SCN.au||[]).filter(function(a,i,A){return A.indexOf(a)===i;}).map(esc).join("、")+'</p><p class="sub"><a href="assets/lpc/CREDITS.txt" target="_blank" rel="noopener">人物素材的作者和來源</a>・<a href="assets/lpc/CREDITS-scene.txt" target="_blank" rel="noopener">建材、家具和圖示的作者和來源</a>・<a href="https://github.com/LiberatedPixelCup/Universal-LPC-Spritesheet-Character-Generator" target="_blank" rel="noopener">素材網站</a>・<a href="https://static.opengameart.org/OGA-BY-3.0.txt" target="_blank" rel="noopener">OGA-BY 3.0</a></p>'+sub("標題和數字的像素字型是 Cubic 11，作者 ACh-K，採用 SIL OFL 1.1 授權。")+'<p class="sub"><a href="assets/font/OFL.txt" target="_blank" rel="noopener">字型授權</a>・<a href="https://github.com/ACh-K/Cubic-11" target="_blank" rel="noopener">字型網站</a></p>';};
function codeBox(c){return '<textarea class="code" readonly rows="3" aria-label="分享碼">'+c+'</textarea><div class="btnrow">'+btn("複製","copyCode","","sm")+'</div>';}
ACT.copyCode=function(v,el){var t=el.closest(".btnrow").previousElementSibling;t.select();var ok=false;try{ok=document.execCommand("copy");}catch(e){}if(!ok&&navigator.clipboard)navigator.clipboard.writeText(t.value);toast("複製好了");};
var _menu=UI.menu;
UI.menu=function(v){
  _menu(v);v=v||"main";var b=$("menuBody");
  if(v==="main"){var l=b.querySelector(".menu-list");if(l)l.insertAdjacentHTML("beforeend",'<button class="menu-btn" data-act="menuView" data-v="rec">紀錄與排行</button><button class="menu-btn" data-act="menuView" data-v="share">分享與參訪</button><button class="menu-btn" data-act="menuView" data-v="mods">模組與文字包</button>');}
  if(v==="settings")b.insertAdjacentHTML("beforeend",'<div class="mini strong">文字大小</div><div class="diff seg4">'+[[.9,"小"],[1,"標準"],[1.15,"大"],[1.3,"特大"]].map(function(x){return '<button type="button" class="'+(SETTINGS.font===x[0]?"on":"")+'" data-act="font" data-v="'+x[0]+'">'+x[1]+'</button>';}).join("")+'</div>'+
    [["cb","色盲友善配色","好壞改用藍色與橘色，並加上符號"],["hc","加強對比","文字更深、框線更清楚"],["calm","減少動畫","停止天氣、航線與轉場動畫"],["low","低效能模式","畫面更新變慢，省電、舊電腦較順"],["cues","音效文字提示","有音效時同時顯示文字"],["tuto","新手提示","第一次遇到新功能時提醒"]].map(function(x){return '<label class="chk"><input type="checkbox" data-opt="'+x[0]+'"'+(SETTINGS[x[0]]?" checked":"")+'><span>'+x[1]+'<small>'+x[2]+'</small></span></label>';}).join("")+'<div class="btnrow">'+btn("重看教學","tipReset","","ghost sm")+btn("素材作者","menuView","cred","ghost sm")+'</div>');
  if(v==="help")b.insertAdjacentHTML("beforeend",sub("更多快捷鍵：/ 搜尋、[ 和 ] 切換分頁、Esc 關閉視窗、Tab 在按鈕之間移動。")+sub("上市之後還有五個階級。到「組織」顧好主管與文化，到「全球」進軍海外，到「集團」做併購與子公司，最後可以培養接班人、交棒給下一代。"));
  if(v==="save"&&G.started)b.insertAdjacentHTML("beforeend",sub("世界種子："+(G.seed||"—")+"・存檔版本 "+SAVE_VER));
};
document.addEventListener("change",function(e){var k=e.target.dataset&&e.target.dataset.opt;if(k){SETTINGS[k]=e.target.checked;saveSettings();UI.applySettings();}});
ACT.font=function(v){SETTINGS.font=+v;saveSettings();UI.applySettings();UI.menu("settings");};
UI.applySettings=function(){var c=document.body.classList;c.toggle("cb",SETTINGS.cb);c.toggle("hc",SETTINGS.hc);c.toggle("calm",SETTINGS.calm);document.documentElement.style.setProperty("--fz",SETTINGS.font);};
var CUE={good:"♪ 好消息",error:"✕ 不能這樣做",build:"♪ 施工",event:"♪ 有事件",cash:"♪ 入帳",launch:"♪ 上市",fanfare:"♪ 慶祝",sad:"♪ 壞消息",deal:"♪ 成交",alarm:"！警報"};
UI.cue=function(n){if(!SETTINGS.cues||!CUE[n])return;var e=$("cueBox");e.textContent=CUE[n];e.classList.add("show");clearTimeout(UI.cueT);UI.cueT=setTimeout(function(){e.classList.remove("show");},1500);};
UI.VIEWS.rec=function(){
  var L=legacy(),w=weekInfo(),f=UI.recF||"all",b=L.best.filter(function(r){return f==="all"?!r.mod&&!r.cust:f==="mod"?r.mod||r.cust:r.mode===f&&!r.mod&&!r.cust;});
  return mHead("紀錄與排行")+'<div class="statline">'+stat2("完成局數",L.n)+stat2("結局",Object.keys(L.ends).length+"/"+ENDINGS.length)+stat2("劇本",Object.keys(L.scen).length+"/"+SCENARIOS.length)+'</div><div class="mini strong">本機排行</div>'+
    '<div class="chip-row">'+[["all","全部"]].concat(Object.keys(MODES).filter(function(k){return k!=="sandbox";}).map(function(k){return [k,MODES[k].name];}),[["mod","模組／自訂"]]).map(function(x){return '<button class="'+(f===x[0]?"on":"")+'" data-act="recF" data-v="'+x[0]+'">'+x[1]+'</button>';}).join("")+'</div>'+
    (b.length?'<div class="tscroll"><table class="lt"><tr><th></th><th>公司</th><th>結局</th><th>條件</th><th>總分</th></tr>'+b.slice(0,12).map(function(r,i){var e=ENDINGS.filter(function(x){return x.id===r.e;})[0];return '<tr><td>'+(i+1)+'</td><td>'+esc(r.n)+'<small> 第 '+r.y+' 年</small></td><td>'+(e?e.name:"")+'</td><td>'+(MODES[r.mode]||MODES.normal).name+"・"+((DIFFS[r.diff]||{}).name||"標準")+'</td><td>'+r.s+'</td></tr>';}).join("")+'</table></div>':sub("公司結束或退休後，成績會記在這裡。"))+
    '<div class="mini strong">本週挑戰：'+w.goal.n+'</div>'+sub("同一週每個人拿到相同的種子、背景（"+START_STYLES[w.style].name+"）和主題（"+SEASONS.filter(function(s){return s.id===w.season;})[0].name+"），玩 "+w.years+" 年比成績。")+weekBoard(w.id)+'<div class="btnrow">'+btn("開始本週挑戰","weekGo","","")+'</div>'+
    (L.hall.length?'<div class="mini strong">傳奇員工</div>'+sub(L.hall.slice(0,8).map(function(h){return esc(h.n)+"（"+(ROLES[h.r]||{name:""}).name+" "+h.s+"）";}).join("、")):"")+sub("排行只存在這台電腦。想跟朋友比，用「分享與參訪」交換分享碼。");
};
ACT.recF=function(v){UI.recF=v;UI.menu("rec");};
ACT.weekGo=function(){function go(){var w=weekInfo();closeOverlay("menuOverlay");newGame({name:"挑戰者",color:"sky",style:w.style,diff:"normal",seed:w.seed+1,season:w.season});G.week={t:Date.now()};afterLoad();G.paused=false;autosave();toast("本週挑戰開始："+w.goal.n);}if(G.started&&!G.over)confirmBox("開始本週挑戰？","目前這家公司會離開，請先存到存檔欄位。自動存檔會被新的一局取代。",go);else go();};
UI.VIEWS.share=function(st){
  var L=legacy();
  return mHead("分享與參訪")+(st?'<div class="mini strong">我的公司名片</div>'+codeBox(makeCode("CARD",companyCard())):sub("開始一局之後，這裡會有你的公司名片。"))+'<div class="mini strong">貼上朋友的分享碼</div><textarea id="codeIn" class="code" rows="3" placeholder="SUNNY-…" aria-label="貼上分享碼"></textarea><div class="btnrow">'+btn("讀取","codeGo","","")+'</div>'+
    '<div class="mini strong">參訪過的公司 '+L.cards.length+'</div>'+(L.cards.map(function(c,i){return item(esc(c.name),"第 "+c.year+" 年・"+STAGES[c.stage].name+"・總分 "+c.score,btn("參訪","visit",i,"ghost sm")+btn("刪除","cardDel",i,"ghost sm"));}).join("")||sub("還沒有。"))+sub("分享碼只包含公司名稱、數字、產品和房間配置，不含任何個人資料。");
};
function cleanCard(c){
  if(!c||typeof c.name!=="string"||!STAGES[c.stage])return null;function n(v,a,b){v=+v;return isFinite(v)?clamp(v,a,b):0;}
  return {name:c.name.slice(0,6),color:/^#[0-9a-f]{6}$/i.test(c.color)?c.color:"#f0b840",year:n(c.year,1,999),month:n(c.month,1,12),stage:c.stage,mode:MODES[c.mode]?c.mode:"normal",staff:n(c.staff,0,9999),val:n(c.val,0,1e15),users:n(c.users,0,1e12),best:n(c.best,0,10),score:n(c.score,0,9999),mor:n(c.mor,0,100),countries:n(c.countries,0,99),posi:POSI[c.posi]?c.posi:null,
    products:(Array.isArray(c.products)?c.products:[]).slice(0,6).filter(function(p){return p&&CATS[p[1]];}).map(function(p){return [String(p[0]).slice(0,12),p[1],n(p[2],0,10),n(p[3],0,1e12)];}),rooms:(Array.isArray(c.rooms)?c.rooms:[]).map(function(r){
      if(!r||!ROOMS[r[1]])return null;var P=OLD_PLOTS[r[0]],b=P?[P.x,P.y,P.w,P.h]:[n(r[3],0,BD.W),n(r[4],0,BD.H),n(r[5],0,BD.W),n(r[6],0,BD.H)];      // 以前的名片只有位置代號
      return b[2]>0&&b[3]>0?[String(r[0]).slice(0,6),r[1],n(r[2],1,3)].concat(b):null;}).filter(Boolean).slice(0,20)};
}
ACT.codeGo=function(){
  var r=readCode($("codeIn").value),L=legacy();if(!r){toast("分享碼不完整或被改過");sfx("error");return;}
  if(r.kind==="CARD"){var c=cleanCard(r.data);if(!c){toast("名片內容不正確");return;}L.cards=[c].concat(L.cards.filter(function(x){return x.name!==c.name;})).slice(0,20);legacySave(L);toast("收到「"+c.name+"」的名片");ACT.visit(0);return;}
  if(r.kind==="WEEK"){var d=r.data;if(!d||!isFinite(d.v)||!isFinite(d.w)||typeof d.n!=="string"){toast("成績內容不正確");return;}var a=L.week[d.w]||(L.week[d.w]=[]);a.push({n:d.n.slice(0,6),v:+d.v});a.sort(function(x,y){return y.v-x.v;});legacySave(L);toast("朋友的成績加進排行了");UI.menu("rec");return;}
  if(r.kind==="MOD"){var e=modCheck(r.data);if(e.length){toast(e[0]);return;}modAdd(r.data);UI.menu("mods");return;}
  toast("看不懂這種分享碼");
};
ACT.cardDel=function(i){var L=legacy();L.cards.splice(+i,1);legacySave(L);UI.menu("share");};
/* 名片上的一樓：換成占畫面的百分比，只看有房間的範圍 */
function cardMap(l){
  if(!l.length)return [];var x=1e9,y=1e9,X=0,Y=0;l.forEach(function(r){x=Math.min(x,r[3]);y=Math.min(y,r[4]);X=Math.max(X,r[3]+r[5]);Y=Math.max(Y,r[4]+r[6]);});
  var s=Math.max((X-x+2)/46,(Y-y+2)/32),ox=(46-(X-x)/s)/2,oy=(32-(Y-y)/s)/2;
  return l.map(function(r){return [r[0],r[1],r[2],(ox+(r[3]-x)/s)/46*100,(oy+(r[4]-y)/s)/32*100,r[5]/s/46*100,r[6]/s/32*100];});
}
ACT.visit=function(i){
  var c=legacy().cards[+i];if(!c)return;closeOverlay("menuOverlay");UI.mapOn=false;
  UI.dlg("參訪",esc(c.name),function(){
    var L=cardMap(c.rooms),map=L.map(function(r){var T=ROOMS[r[1]];return '<div style="left:'+r[3]+'%;top:'+r[4]+'%;width:'+r[5]+'%;height:'+r[6]+'%;background:'+T.tone+'">'+T.name+(r[1]==="boss"||r[1]==="open"?"":" "+r[2])+'</div>';}).join("");
    return '<div class="statline">'+stat2("階級",STAGES[c.stage].name)+stat2("估值",fmtMoney(c.val))+stat2("員工",c.staff)+stat2("總分",c.score)+'</div>'+(G.started?cmpTable([c.name,G.name],[["估值",function(x){return fmtMoney(x.val);}],["使用者",function(x){return fmtNum(x.users);}],["最高評分",function(x){return (+x.best).toFixed(1);}],["士氣",function(x){return x.mor;}],["海外市場",function(x){return x.countries;}]],[c,companyCard()]):"")+'<div class="mini strong">一樓配置</div><div class="visit-map">'+map+'</div><div class="mini strong">產品</div>'+(c.products.map(function(p){return item(esc(p[0]),CATS[p[1]].name+"・"+fmtNum(p[3])+" 人",scoreBadge(p[2]));}).join("")||sub("沒有上線的產品。"))+
      (G.started&&!G.over?'<div class="mini strong">合作</div>'+item("合作專案","把這家公司當客戶，帶來一個案子。每家公司一年一次",btn("邀請","coop",i,"sm",(G.flags["cp_"+c.name]||-999)>G.day-336)):"");
  });
};
act("coop",function(i){var c=legacy().cards[+i];G.flags["cp_"+c.name]=G.day;addOffer(Math.min(2,Math.max(0,G.stage)));var o=G.offers[G.offers.length-1];o.client=c.name;o.bid=0;G.research.rp+=10;return "";},"合作案送到「案子」了","deal");

/* ---------- 模組與文字包 ---------- */
var MOD_KEY="sunnycorp-mods",LANG_KEY="sunnycorp-lang";
function modList(){try{var a=JSON.parse(localStorage.getItem(MOD_KEY)||"[]");return Array.isArray(a)?a.filter(function(m){return m&&!modCheck(m.d).length;}):[];}catch(e){return [];}}
function modStore(a){try{localStorage.setItem(MOD_KEY,JSON.stringify(a));}catch(e){toast("瀏覽器空間不足");}}
function modAdd(d){var a=modList().filter(function(m){return m.d.name!==d.name;});if(a.length>=8){toast("最多 8 個模組");return;}a.push({on:true,d:d});modStore(a);toast("模組「"+d.name+"」加入了，下一局生效");}
UI.VIEWS.mods=function(st){
  return mHead("模組與文字包")+sub("模組可以新增產品、客戶、科技、對手和事件。模組只有資料，不會執行程式；用了模組的成績會分開排行。")+
    modList().map(function(m,i){return '<div class="item"><label class="chk who"><input type="checkbox" data-mod="'+i+'"'+(m.on?" checked":"")+'><span>'+esc(m.d.name)+'<small>'+esc(String(m.d.desc||"").slice(0,60))+"・作者 "+esc(String(m.d.author||"不明").slice(0,20))+'</small></span></label><span class="price">'+btn("編輯","modEd",i,"ghost sm")+btn("刪除","modDel",i,"ghost sm")+'</span></div>';}).join("")+'<div class="btnrow">'+btn("新增模組","modEd","new","")+'</div>'+(st&&G.mods.length?sub("這一局使用："+G.mods.map(function(m){return esc(m.name);}).join("、")):"")+
    '<div class="mini strong">文字包</div>'+sub("匯出後可以改寫職位、房間、產品、科技等名稱與說明，做成其他語言或風格，再貼回來。")+'<div class="btnrow">'+btn("匯出文字範本","langOut","","ghost sm")+btn("貼上文字包","langIn","","ghost sm")+btn("恢復原文","langX","","ghost sm",!localStorage.getItem(LANG_KEY))+'</div>';
};
document.addEventListener("change",function(e){var i=e.target.dataset&&e.target.dataset.mod;if(i!=null){var a=modList();a[+i].on=e.target.checked;modStore(a);toast("下一局生效");}});
ACT.modDel=function(i){var a=modList(),n=a[+i].d.name;confirmBox("刪除模組「"+n+"」？","已經在用它的存檔不受影響。",function(){a.splice(+i,1);modStore(a);UI.menu("mods");});};
function editor(title,note,val,ok,extra){
  closeOverlay("menuOverlay");UI.mapOn=false;UI.edVal=val;
  UI.dlg("編輯",title,function(){return sub(note)+(extra||"")+'<textarea id="edBox" class="code big" spellcheck="false" aria-label="內容">'+esc(UI.edVal)+'</textarea><div id="edMsg"></div>';},function(){return btn("檢查並儲存","edOk","","");});
  UI.edOk=ok;UI.dlgR=null;
}
ACT.edOk=function(){var t=$("edBox").value,d,e=[];try{d=JSON.parse(t);}catch(x){e=["格式錯誤："+x.message];}if(!e.length)e=UI.edOk(d)||[];$("edMsg").innerHTML=e.map(function(x){return '<p class="advice bad">'+esc(x)+'</p>';}).join("");sfx(e.length?"error":"good");};
var MOD_ADD={products:["產品","products"],events:["事件","events"],rivals:["對手","rivals"],techs:["科技","techs"],clients:["客戶","clients"]};
ACT.modEd=function(i){
  var d=i==="new"?MOD_TPL:modList()[+i].d;
  editor(i==="new"?"新增模組":"編輯「"+esc(d.name)+"」","直接修改下面的內容。按「加一筆」會用範本補上，存檔時會檢查數值範圍。",JSON.stringify(d,null,2),function(v){var e=modCheck(v);if(e.length)return e;modAdd(v);closeOverlay("productOverlay");UI.menu("mods");return [];},'<div class="btnrow">'+Object.keys(MOD_ADD).map(function(k){return btn("加一筆"+MOD_ADD[k][0],"modRow",k,"ghost sm");}).join("")+btn("產生分享碼","modCode","","ghost sm")+'</div>');
};
ACT.modRow=function(k){var b=$("edBox");try{var d=JSON.parse(b.value);d[k]=(d[k]||[]).concat([MOD_TPL[k][0]]);b.value=JSON.stringify(d,null,2);b.scrollTop=b.scrollHeight;}catch(e){toast("內容格式錯誤，先修好再加");}};
ACT.modCode=function(){try{var d=JSON.parse($("edBox").value),e=modCheck(d);if(e.length){toast(e[0]);return;}$("edMsg").innerHTML=codeBox(makeCode("MOD",d));}catch(x){toast("內容格式錯誤");}};
/* 文字包：只換資料表裡的 name / desc 這類文字 */
var LANG_T={roles:"ROLES",rooms:"ROOMS",products:"CATS",research:"RESEARCH",traits:"TRAITS",countries:"COUNTRIES",cities:"CITIES",programs:"PROGRAMS",positions:"POSI",regs:"REGS",econ:"ECON",deco:"DECO",themes:"THEMES"},LANG_F=["name","short","desc","type","good","bad"],LANG_0=null;
function langGet(){var o={};Object.keys(LANG_T).forEach(function(t){var T=window[LANG_T[t]];o[t]={};Object.keys(T).forEach(function(k){if(T[k].mod)return;var x={};LANG_F.forEach(function(f){if(typeof T[k][f]==="string")x[f]=T[k][f];});o[t][k]=x;});});return o;}
function langSet(o){var n=0;Object.keys(LANG_T).forEach(function(t){var T=window[LANG_T[t]];if(!o||!o[t]||typeof o[t]!=="object")return;Object.keys(o[t]).forEach(function(k){if(!Object.prototype.hasOwnProperty.call(T,k)||!o[t][k])return;LANG_F.forEach(function(f){var v=o[t][k][f];if(typeof v==="string"&&v&&v.length<=160&&typeof T[k][f]==="string"){T[k][f]=esc(v).replace(/&amp;/g,"&");n++;}});});});return n;}
ACT.langOut=function(){download("白日夢想家-文字範本.json",JSON.stringify(LANG_0,null,1),"application/json");toast("範本存好了");};
ACT.langIn=function(){editor("貼上文字包","貼上改寫過的 JSON。沒寫到的項目會維持原文。","{}",function(v){if(!v||typeof v!=="object")return ["內容不是文字包"];langSet(LANG_0);var n=langSet(v);if(!n)return ["沒有找到可以套用的文字"];try{localStorage.setItem(LANG_KEY,JSON.stringify(v));}catch(e){return ["瀏覽器空間不足"];}closeOverlay("productOverlay");toast("套用了 "+n+" 個文字");UI.menu("mods");UI.render();return [];});};
ACT.langX=function(){langSet(LANG_0);localStorage.removeItem(LANG_KEY);toast("已恢復原文");UI.menu("mods");UI.render();};

/* ---------- 開局：模式、劇本、規則 ---------- */
var _start=UI.startScreen;
UI.startScreen=function(){
  UI.so={tab:"free",mode:"normal",scen:null,season:null,leg:true,seed:"",money:0,stage:0,tech:false,era:0,econ:"grow",rv:"n",ev:"n",debt:"n"};_start();
  $("startPlus").onclick=function(e){var b=e.target.closest("[data-so]");if(!b||b.disabled)return;var a=b.dataset.so.split(":"),v=a[1];UI.so[a[0]]=v==="null"?null:v==="true"?true:v==="false"?false:v;soDraw();};
  $("startPlus").onchange=function(e){var k=e.target.dataset.si;if(k)UI.so[k]=e.target.value;};
  soDraw();
  $("btnStart").onclick=function(){
    var o=UI.so,on=function(id,k){var x=$(id).querySelector(".on");return x?x.dataset[k]:null;},L=legacy(),mods=modList().filter(function(m){return m.on;}).map(function(m){return m.d;}),nm=($("corpName").value||"").trim()||"白日夢想家";
    var opt={name:nm,color:on("colorRow","color"),style:on("styleGrid","style"),diff:on("diffRow","diff"),mode:o.tab==="scen"?"normal":o.mode,scen:o.tab==="scen"?o.scen:null,season:o.season,mods:mods,legacy:o.leg&&L.n?{n:L.n}:null};
    if(o.tab==="scen"&&!o.scen){toast("先選一個劇本");return;}
    if(o.tab!=="scen")opt.co=o.co;
    if(/^\d{1,10}$/.test(o.seed))opt.seed=+o.seed%2000000000||1;
    if(o.tab==="free"){if(o.mode==="sandbox")opt.sand={money:+o.money||0,stage:+o.stage,tech:o.tech,era:+o.era,econ:o.econ,fl:+o.fl||0};var c={};if(o.rv==="l")c.rival=-.3;if(o.rv==="h")c.rival=.35;if(o.ev==="l")c.ev=.5;if(o.ev==="h")c.ev=1.7;if(o.debt==="l")c.debt=6;if(Object.keys(c).length)opt.cust=c;}
    unloadMods();loadMods(mods);newGame(opt);closeOverlay("startOverlay");afterLoad();startMusic();G.paused=!!v2co();autosave();toast(startToast());
  };
};
function soDraw(){
  var o=UI.so,L=legacy();function b(k,v,t,s,dis){return '<button type="button" class="'+(String(o[k])===String(v)?"on":"")+'" data-so="'+k+":"+v+'"'+(dis?" disabled":"")+'>'+t+(s?'<small>'+s+'</small>':"")+'</button>';}
  function s2(k,l,lab){return '<label class="frow"><span>'+lab+'</span><select class="psel" data-si="'+k+'">'+l.map(function(x){return '<option value="'+x[0]+'"'+(String(o[k])===String(x[0])?" selected":"")+'>'+x[1]+'</option>';}).join("")+'</select></label>';}
  $("startPlus").innerHTML='<div class="mini strong">玩法</div><div class="diff seg2">'+b("tab","free","自由經營","選模式與規則")+b("tab","scen","劇本",SCENARIOS.length+" 個有目標的開局")+'</div>'+
    (o.tab==="scen"?'<div class="scen-list">'+SCENARIOS.map(function(s){return b("scen",s.id,(L.scen[s.id]?"★ ":"")+s.name,s.d+"<br>目標："+s.goal);}).join("")+'</div>':
      '<div class="diff modes">'+Object.keys(MODES).map(function(k){return b("mode",k,MODES[k].name,MODES[k].desc);}).join("")+'</div>'+(o.mode==="sandbox"?'<div class="mini strong">沙盒設定</div>'+s2("money",[[0,"預設"],[1e6,"$1M"],[1e7,"$10M"],[1e8,"$100M"]],"資金")+s2("stage",STAGES.map(function(s,i){return [i,s.name];}),"公司階級")+s2("fl",[[0,"預設"],[8,"8 樓"],[12,"12 樓"],[20,"20 樓"],[30,"30 樓"]],"總部幾樓")+s2("era",ERAS.map(function(e,i){return [i,e.name];}),"時代")+s2("econ",Object.keys(ECON).map(function(k){return [k,ECON[k].name];}),"景氣")+'<div class="diff seg2">'+b("tech",false,"從頭研究")+b("tech",true,"科技全開")+'</div>':""))+
    '<details class="more-opt"'+(o.open?" open":"")+'><summary>更多設定</summary>'+(o.tab==="free"?s2("rv",[["l","較弱"],["n","一般"],["h","較強"]],"對手強度")+s2("ev",[["l","較少"],["n","一般"],["h","較多"]],"事件頻率")+s2("debt",[["n","照模式"],["l","可以撐 6 個月"]],"負債寬限"):"")+
      s2("season",[["null","沒有"]].concat(SEASONS.map(function(s){return [s.id,s.name+"："+s.d];})),"主題季")+'<label class="frow"><span>世界種子</span><input class="psel" data-si="seed" inputmode="numeric" maxlength="10" placeholder="空白為隨機" value="'+esc(o.seed)+'"></label>'+
      (L.n?'<div class="diff seg2">'+b("leg",true,"帶著傳承","第 "+(L.n+1)+" 次創業")+b("leg",false,"從零開始")+'</div>':"")+(modList().some(function(m){return m.on;})?sub("會使用模組："+modList().filter(function(m){return m.on;}).map(function(m){return esc(m.d.name);}).join("、")):"")+'</details>';
  var d=$("startPlus").querySelector("details");d.ontoggle=function(){o.open=d.open;};if(o.season==="null")o.season=null;
}

/* ---------- 掛上去 ---------- */
(function(){
  var init0=UI.init,hud0=UI.hud,mg0=UI.showMonth;
  UI.init=function(){init0();LANG_0=langGet();try{var l=JSON.parse(localStorage.getItem(LANG_KEY)||"null");if(l)langSet(l);}catch(e){}UI.seen=legacy().seen;UI.applySettings();$("btnFind").innerHTML=icon("search","s");$("btnFind").setAttribute("aria-label","搜尋");};
  UI.hud=function(){hud0();if(!G)return;UI.floorBar();UI.tip();var d=$("dayLabel");if(G.started&&WX[G.wx])d.title=WX[G.wx];$("btnFind").disabled=!G.started;};
  UI.showMonth=function(){memoClear();return mg0();};
  /* 畫面動畫用自己的亂數，不影響公司的隨機事件：同種子同操作會有同樣結果 */
  var d0=drawOffice,vs=12345;drawOffice=function(dt,gm){var s=_seed;_seed=vs;try{d0(dt,gm);}finally{vs=_seed;_seed=s;}};
  UI.afterLoad=function(){UI.more={};UI.cmp=[];UI.swap=null;UI.tipId=null;UI.mapOn=false;UI.dlgR=null;$("tipBox").style.display="none";if(document.body.classList.contains("photo"))ACT.photoX();};
})();
