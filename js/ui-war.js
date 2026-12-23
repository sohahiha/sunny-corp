"use strict";
/* ================= 介面擴充（四）：商戰 =================
   商戰分頁、可放大縮小的版圖、開戰準備、回合畫面、結算與晉級。規則都在 sys-war.js。 */
var _wtab=TABS.map(function(t){return t[0];}).indexOf("goal");
TABS.splice(_wtab<0?TABS.length:_wtab,0,["war","商戰","swords"]);
ICONS.swords=SV+'<path d="M4 4l10 10M20 4L10 14M12 16l4 4M8 16l-4 4M15 13l4 4M9 13l-4 4"/></svg>';
PX.ART.swords="n 1 1 3 2,n 3 3 2 2,n 5 5 2 2,n 7 7 2 2,n 12 1 3 2,n 11 3 2 2,n 9 5 2 2,w 2 1 1 1,w 13 1 1 1,m 9 9 2 2,m 5 9 2 2,Y 10 8 3 1,Y 11 11 1 2,Y 3 8 3 1,Y 4 11 1 2,r 12 12 3 3,r 1 12 3 3";
PX.ICONS.war=PX.ART.swords;
PX.HEAD=[[/^商戰|^挑戰|^推薦/,"swords"],[/^版圖|^地區/,"globe"],[/^防守|^監管/,"shield"],[/^晉級|^全球排名/,"up"],[/^賽季|^傳奇|^王座/,"trophy"],[/^聯盟/,"heart"],[/^戰績|^商戰紀錄/,"book"],[/^復仇|^東山/,"goal"]].concat(PX.HEAD);
CH_K.war=["商戰","swords"];
var WU={tier:0,sel:null,cam:null,m:null,s:null,p:null,conf:0};

/* ---------- 小零件 ---------- */
function wLogo(n,c,cls){return '<span class="wlogo'+(cls?" "+cls:"")+'" style="background:'+c+';color:'+textOn(c)+'" aria-hidden="true">'+esc(String(n).slice(0,1))+'</span>';}
function fLogo(f,cls){return wLogo(f.n,f.c,cls);}
function meLogo(cls){return wLogo(G.name,G.color,cls);}
/* 市占長條：我方、每位對手、其他小公司 */
function shareBar(k){
  var R=W().reg[k],l=regRank(k).slice().sort(function(a,b){return a.id==="me"?-1:b.id==="me"?1:b.sh-a.sh;}),h="",t=0;
  l.forEach(function(x){var f=x.id==="me"?null:foeById(x.id);if(x.id!=="me"&&!f)return;t+=x.sh;h+='<i style="width:'+(x.sh*100).toFixed(1)+'%;background:'+(f?f.c:G.color)+'" title="'+esc((f?f.n:G.name)+" "+pct(x.sh))+'"></i>';});
  return '<div class="wshare" role="img" aria-label="市占：'+esc(l.map(function(x){var f=x.id==="me"?null:foeById(x.id);return (f?f.n:G.name)+pct(x.sh);}).join("、"))+'">'+h+'</div>';
}
function oddsTag(o){return '<span class="wodds o'+o.i+'">'+o.word+'<small>'+o.rng+'</small></span>';}
function stTag(k){var s=regState(k);return '<span class="tag wst-'+s+'">'+WST[s]+'</span>';}
function vsRow(n,a,b,mx){mx=mx||100;return '<div class="wrow"><b>'+Math.round(a)+'</b><div class="bar r"><i style="width:'+clamp(a/mx*100,0,100).toFixed(1)+'%;background:var(--me)"></i></div><span>'+n+'</span><div class="bar"><i style="width:'+clamp(b/mx*100,0,100).toFixed(1)+'%;background:var(--foe)"></i></div><b>'+Math.round(b)+'</b></div>';}
function vsBox(f,h){return '<div class="wvs" style="--me:'+G.color+';--foe:'+f.c+'">'+h+'</div>';}
function vsHead(f,mid){return '<div class="wvs-head"><div>'+meLogo("l")+'<b>'+esc(G.name)+'</b><small>'+warTitle()+'</small></div><span>'+mid+'</span><div>'+fLogo(f,"l")+'<b>'+esc(f.n)+'</b><small>'+WPERS[f.p].name+(isNem(f)?"・宿敵":"")+'</small></div></div>';}
function reqList(l){return l.map(function(x){return '<div class="wreq'+(x[1]?" ok":"")+'"><i>'+(x[1]?"✓":"")+'</i>'+x[0]+'</div>';}).join("");}
function wact(name,fn,ok,snd){act(name,function(v,el){var e=fn(v,el);if(typeof e==="string"&&e.indexOf("ok:")===0){setTimeout(function(){toast(e.slice(3));},0);return "";}return e;},ok,snd);}

/* ================= 版圖地圖 =================
   同一張地圖從小鎮一路縮小到全球：近的時候畫台灣，遠的時候畫世界。形狀只是示意。 */
var TWP=[121.55,25.3,121.95,25.05,121.85,24.6,121.6,24.1,121.4,23.3,121.05,22.7,120.85,21.92,120.7,21.95,120.45,22.45,120.12,22.95,120.08,23.4,120.2,23.8,120.5,24.3,120.85,24.75,121.05,25.05];
var WPT={s_ea:[125,37],s_se:[106,12],s_sa:[78,21],s_oc:[135,-25],s_nw:[-117,42],s_ne:[-79,44],s_we:[7,50],s_sc:[-47,-14],k_as:[95,46],k_na:[-100,50],k_eu:[18,52],k_sa:[-60,-12],k_oc:[134,-25],k_af:[20,6],g:[20,18],x:[20,18]};
/* 每一層的鏡頭：[中心經度, 中心緯度, 寬度（度）] */
var WCAMS=[null,[121.05,23.62,4.5],[121.05,23.62,4.7],[121.05,23.62,4.9],[121.05,23.62,5.2],[118,26,72],[108,24,130],[25,18,300],[25,18,312],[25,18,312]];
function regPt(k){if(WPT[k])return WPT[k];var r=WREG[k];if(r[6]!=null)return [r[6],r[7]];var c=regCountries(k);c=c&&COUNTRIES[c[0]];return c?[c.lon,c.lat]:[20,18];}
function tierRegs(t){return t>=9?["x"]:regsAt(t);}
WU.cells=function(){
  if(WU.tw)return;WM.init();WU.tw=[];for(var y=25.35;y>21.85;y-=.07)for(var x=120;x<122.02;x+=.07)if(WM.inP(TWP,x,y))WU.tw.push([x,y]);
  WU.own={};
};
/* 每一格屬於這一層的哪個地區（算一次就記住） */
WU.owner=function(t){
  if(WU.own[t]&&WU.ownN===WREG_KEYS.length)return WU.own[t];if(WU.ownN!==WREG_KEYS.length){WU.own={};WU.ownN=WREG_KEYS.length;}var ks=tierRegs(t),tw=t<=4;
  function near(x,y,mx){var b=null,d=mx;ks.forEach(function(k){var p=regPt(k),q=Math.hypot((p[0]-x)*(tw?1:.75),p[1]-y);if(q<d){d=q;b=k;}});return b;}
  function cont(x,y){return x<-28?(y>13?"k_na":"k_sa"):y<-9&&x>108?"k_oc":x>-20&&x<43&&y<36||x>=43&&x<52&&y<12?"k_af":x<48&&y>=36?"k_eu":"k_as";}
  return WU.own[t]=(tw?WU.tw:WM.cells.map(function(c){return [WM.L+(c[0]+.5)*WM.S,WM.T-(c[1]+.5)*WM.S,c[2]];})).map(function(c){
    return t<=4?near(c[0],c[1],t===1?.2:t===2?.3:t===3?.75:9):t===5?(c[2]?(ks.filter(function(k){var q=regCountries(k);return q&&q[0]===c[2];})[0]||null):null):t===6?near(c[0],c[1],20):t===7?cont(c[0],c[1]):t===8?"g":"x";});
};
WU.colors=function(t){
  var o={};tierRegs(t).forEach(function(k){
    if(k==="x"){var q=W().king==="me"?G.color:(foeById(W().king)||{c:"#c9a13f"}).c;o[k]=mixHex(q,"#fff7e3",.8);return;}
    var l=regRank(k),x=l[0],s=regState(k);if(!x){o[k]="#d9d0b8";return;}var f=x.id==="me"?null:foeById(x.id),c=f?f.c:G.color;o[k]=mixHex(c,"#e6dcc0",s==="none"&&f?.5:clamp(.45+x.sh*.9,.55,1));});
  return o;
};
WU.paint=function(cv,cam,t,now,opt){
  WU.cells();opt=opt||{};var w=cv.clientWidth||320,h=Math.round(w*(opt.r||(t<=4?.84:.52))),d=Math.min(2,window.devicePixelRatio||1),W2=Math.round(w*d/2),H2=Math.round(h*d/2);if(cv.width!==W2||cv.height!==H2){cv.width=W2;cv.height=H2;}
  var g=cv.getContext("2d"),z=W2/cam[2],ox=W2/2-cam[0]*z,oy=H2/2+cam[1]*z,B=PX.PAL,col=WU.colors(t),own=WU.owner(t),calm=SETTINGS.calm,bl=!calm&&Math.floor(now/420)%2;
  g.imageSmoothingEnabled=false;g.fillStyle="#8fc3e6";g.fillRect(0,0,W2,H2);g.fillStyle="#a5d0ec";for(var j=4;j<H2;j+=9)for(var i=(j*7)%23;i<W2;i+=23)g.fillRect(i+(calm?0:Math.floor(now/600)%3),j,5,1);
  function cells(list,s,o,sh){var q=Math.ceil(s*z)+.5;g.fillStyle="#5b8fb5";list.forEach(function(c){var x=ox+c[0]*z,y=oy-c[1]*z;if(x>-q&&x<W2+q&&y>-q&&y<H2+q)g.fillRect(Math.floor(x-q/2),Math.floor(y-q/2)+sh,q,q);});
    list.forEach(function(c,i){var x=ox+c[0]*z,y=oy-c[1]*z;if(x<-q||x>W2+q||y<-q||y>H2+q)return;var k=o&&o[i];g.fillStyle=k&&col[k]||"#d9d0b8";g.fillRect(Math.floor(x-q/2),Math.floor(y-q/2),q,q);
      if(k&&k===WU.sel&&bl){g.fillStyle="rgba(255,255,255,.35)";g.fillRect(Math.floor(x-q/2),Math.floor(y-q/2),q,q);}});}
  if(cam[2]>12){if(!WU.wc)WU.wc=WM.cells.map(function(c){return [WM.L+(c[0]+.5)*WM.S,WM.T-(c[1]+.5)*WM.S];});cells(WU.wc,WM.S,t>4?own:null,2);}
  if(cam[2]<=40)cells(WU.tw,.07,t<=4?own:null,3);
  if(cam[2]>40){g.fillStyle="#d9d0b8";}
  // 地點標記：主導的插旗、爭奪中的閃爍
  var cur=W().cur;if(!opt.plain)tierRegs(t).forEach(function(k){
    var p=regPt(k),x=Math.round(ox+p[0]*z),y=Math.round(oy-p[1]*z),s=regState(k),hot=cur&&cur.reg===k||s==="fight";
    if(k===WU.sel){g.strokeStyle=PX.EDGE;g.lineWidth=1;g.strokeRect(x-7.5,y-7.5,15,15);g.strokeStyle="#fff";g.strokeRect(x-6.5,y-6.5,13,13);}
    g.fillStyle=PX.EDGE;g.fillRect(x-4,y-3,8,6);g.fillRect(x-3,y-4,6,8);g.fillStyle=s==="none"?"#fff7e3":hot&&bl?"#ffffff":s==="in"?B.gold[1]:hot?B.red[0]:G.color;g.fillRect(x-3,y-3,6,6);
    if(s==="lead"||s==="hold"){g.fillStyle=PX.EDGE;g.fillRect(x-1,y-15,2,12);g.fillStyle=G.color;g.fillRect(x+1,y-15,8,6);g.fillStyle="rgba(255,255,255,.5)";g.fillRect(x+1,y-15,8,1);if(s==="hold"){g.fillStyle=B.gold[2];g.fillRect(x+3,y-13,3,2);}}
    if(cur&&cur.reg===k&&bl){g.fillStyle=B.red[0];g.fillRect(x-6,y-14,3,3);g.fillRect(x+4,y-17,3,3);g.fillStyle=B.gold[1];g.fillRect(x-1,y-20,3,3);}
  });
  WU.geo={z:z,ox:ox,oy:oy,W:W2,H:H2};
};
WU.tierNow=function(){if(!WU.tier)WU.tier=clamp(W().lv,1,8);return WU.tier;};
WU.camStep=function(){
  var t=WU.tierNow(),T=WCAMS[t].slice(),sp=t===5||t===6?WU.sel&&regLv(WU.sel)===t&&regPt(WU.sel):null;if(sp){T[0]=clamp(sp[0],WM.L+T[2]*.42,WM.R-T[2]*.42);T[1]=clamp(sp[1],-22,52);}if(!WU.cam||SETTINGS.calm)WU.cam=T.slice();var c=WU.cam,m=0;c[0]+=(T[0]-c[0])*.35;c[1]+=(T[1]-c[1])*.35;var r=Math.pow(T[2]/c[2],.35);c[2]*=r;m=Math.abs(r-1)+Math.abs(T[0]-c[0])/T[2]+Math.abs(T[1]-c[1])/T[2];if(m<.004)WU.cam=T.slice();return m>=.004;
};
WU.drawMap=function(){var c=$("warMap");if(!c||!G||!G.started||!G.war)return;if(!c.onclick)c.onclick=function(e){var g=c._geo,r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*g.W,y=(e.clientY-r.top)/r.height*g.H,b=null,d=60;tierRegs(WU.tier).forEach(function(k){var p=regPt(k),q=Math.hypot(g.ox+p[0]*g.z-x,g.oy-p[1]*g.z-y);if(q<d){d=q;b=k;}});if(b){WU.sel=b;sfx("click");UI.render();}};
  WU.camStep();WU.paint(c,WU.cam,WU.tierNow(),performance.now());c._geo=WU.geo;};
setInterval(function(){if(UI.tab==="war"&&!document.hidden)WU.drawMap();},110);
var _wuRender=UI.render;UI.render=function(){_wuRender();if(UI.tab==="war")WU.drawMap();};

/* ================= 分頁 ================= */
PANELS.war=function(){
  var v=views("war",[["now","戰況"],["foe","對手"],["rank","排名"],["def","防守"],["log","紀錄"]]),c=UI.view.war,w=W();
  return v+({foe:warFoeP,rank:warRankP,def:warDefP,log:warLogP}[c]||warNowP)(w);
};
function curCard(w){
  var b=w.cur;if(!b)return "";var f=foeById(b.foe),s=warScore(),due=b.wait>0||b.ev,l=b.log.filter(function(x){return x.m;});
  return card("商戰進行中",vsBox(f,vsHead(f,WTYPE[b.type].name+'<small>第 '+Math.min(b.rd,b.n+1)+"/"+b.rd+' 回合</small>')+tug(s,G.color,f.c))+
    sub("地點："+regName(b.reg)+"・"+(b.ev?"突發事件：「"+WEV[b.ev].t+"」等你決定":due?"這一回合等你下指令":"下一回合在 "+Math.max(1,b.next-G.day-1)+" 天後"))+(l.length?sub("上一回合：你用"+WMAIN[l[l.length-1].m].name+"，對手用"+WMAIN[l[l.length-1].o].name):"")+
    '<div class="btnrow">'+btn(due?"下指令":"看戰況","warOpen","",due?"":"ghost")+'</div>',"hot");
}
function tug(s,a,z){var t=s[0]+s[1]||1;return '<div class="wtug" role="img" aria-label="戰況 '+s[0].toFixed(0)+" 比 "+s[1].toFixed(0)+'"><i style="width:'+(s[0]/t*100).toFixed(1)+'%;background:'+a+'"></i><i style="flex:1;background:'+z+'"></i><b></b></div><div class="wtug-n"><b>'+s[0].toFixed(0)+'</b><span>'+(s[0]-s[1]>5?"明顯領先":s[0]-s[1]>1?"小幅領先":s[0]-s[1]>=-1?"不相上下":s[0]-s[1]>-5?"小幅落後":"明顯落後")+'</span><b>'+s[1].toFixed(0)+'</b></div>';}
function pendCard(w){
  var p=w.pend;if(!p)return "";var f=foeById(p.foe);
  return card("挑戰成功，選一個獎勵",sub("擊敗"+esc(f?f.n:"對手")+"（"+WGRADE[p.g].k+"）。打同一位對手或太弱的對手，獎勵會變少。")+rewBtns(p),"hot");
}
function rewBtns(p){return '<div class="wrew">'+p.opts.map(function(x){var c=rewardCost(x);return '<button class="choice" data-act="warRew" data-v="'+x+'"'+(c>G.money?" disabled":"")+'>'+WREW[x].name+(c?" "+fmtMoney(c):"")+'<small>'+WREW[x].d+'</small></button>';}).join("")+'</div>';}
function warNowP(w){
  var t=WU.tierNow(),m=warMonthly(),ks=tierRegs(t),h="";if(!WU.sel||ks.indexOf(WU.sel)<0)WU.sel=ks.filter(function(k){return w.cur&&w.cur.reg===k;})[0]||ks.filter(isLead)[0]||ks.filter(function(k){return k!=="x"&&w.reg[k].in;})[0]||ks[0];
  h+=curCard(w)+pendCard(w);
  h+=card("版圖",'<div class="wzoom">'+btn("－","warZ","1","ghost sm",t>=8,"縮小")+'<b>'+WLV[t].name+'</b>'+btn("＋","warZ","-1","ghost sm",t<=1,"放大")+'</div><canvas id="warMap" role="img" aria-label="'+WLV[t].name+'層級的版圖，下方按鈕可以選地區"></canvas>'+
    '<div class="chip-row">'+ks.map(function(k){return '<button type="button" class="'+(WU.sel===k?"on":"")+'" data-act="warSel" data-v="'+k+'">'+(isLead(k)?"⚑ ":"")+regName(k)+'</button>';}).join("")+'</div>'+regInfo(WU.sel));
  h+='<div class="statline">'+stat2("稱號",warTitle())+stat2("地位值",Math.round(w.fame))+stat2("全球排名",w.rank?"第 "+w.rank:"—")+'</div><div class="statline">'+stat2("主導地區",allLeads().length)+stat2("連勝",w.streak)+stat2("版圖月收",fmtMoney(m[0]-m[1]))+'</div>';
  if(!w.cur){
    var tg=warTargets().filter(function(x){return !x.bl;}).slice(0,3),e=warBusy();
    h+=card("推薦的對手",(e?sub(e):"")+(tg.length?tg.map(function(x){return foeRow(x);}).join(""):sub(allRegsIn()?"目前沒有可以挑戰的對手，等冷卻結束或進入新地區。":"先在地圖上選一個小鎮，按「進入市場」。"))+'<div class="btnrow">'+btn("看全部對手","sv","war:foe","ghost sm")+'</div>');
  }
  if(w.lv<9)h+=card("晉級到「"+WLV[w.lv+1].name+"」",reqList(upReq(w.lv))+sub("晉級後可以挑戰更大的市場。"));
  h+=cupCard(w)+legCard(w)+comeCard(w)+prepCard(w);
  h+=card("商戰代理",'<label class="chk"><input type="checkbox" data-auto="war"'+(G.auto.war?" checked":"")+'><span>'+AUTO.war+'<small>回合、防守和獎勵都交給主管。不會主動開戰。</small></span></label>');
  return h;
}
function allRegsIn(){return WREG_KEYS.some(function(k){return W().reg[k].in;});}
ACT.warZ=function(v){WU.tier=clamp(WU.tierNow()+(+v),1,8);sfx("click");UI.render();};
ACT.warSel=function(k){WU.sel=k;sfx("click");UI.render();};
function regInfo(k){
  var w=W();if(k==="x"){var q=foeById(w.king);return sub("世界王座："+(w.king==="me"?"就是你們":q?esc(q.n):"—"));}
  var R=w.reg[k],lv=regLv(k),T=WTRAIT[WREG[k][4]],l=regRank(k),e=regBlock(k),inc=regIncome(k),r=myRank(k),up=WREG[k][2];
  var h='<h3 class="wh3">'+regName(k)+" "+stTag(k)+'</h3>'+shareBar(k)+sub(WLV[lv].name+"層級・"+T.name+(up&&up!=="x"?"・屬於"+regName(up):"")+(adjBonus(k)?"・相鄰主導加成 +"+pct(adjBonus(k)):"")+(R.in?"<br>我們排第 "+r+"，市占 "+pct(R.me)+"・每月收 "+fmtMoney(inc[0])+"、維護 "+fmtMoney(inc[1]):""));
  h+=l.slice(0,5).map(function(x){var f=x.id==="me"?null:foeById(x.id);return '<div class="item'+(f?" link":"")+'"'+(f?' data-act="warFoe" data-v="'+f.id+":"+k+'"':"")+'>'+(f?fLogo(f):meLogo())+'<span class="who"><b>'+esc(f?f.n:G.name)+'</b><small>'+(f?WPERS[f.p].name+(f.boss&&f.r===k?"・守門對手":"")+(isNem(f)?"・宿敵":""):"我們")+'</small></span><span class="price">'+pct(x.sh)+'</span></div>';}).join("");
  h+='<div class="btnrow">'+(R.in?btn("防守設定","warDefGo",k,"ghost sm")+btn("退出市場","warLeave",k,"ghost sm danger"):btn("進入市場 "+fmtMoney(enterCostR(k)),"warEnter",k,"",!!e))+'</div>'+(!R.in&&e?sub(e,"bad-t"):"");
  return h;
}
wact("warEnter",enterReg,"進入新市場了","deal");
ACT.warLeave=function(k){confirmBox("退出"+regName(k)+"？","市占和防守都會歸零，之後要重新付錢進入。",function(){var e=leaveReg(k);if(e)toast(e);UI.render();});};
ACT.warDefGo=function(k){WU.dk=k;ACT.sv("war:def");};

/* ---------- 對手 ---------- */
function foeRow(x){
  return '<div class="proj"><div class="item link" data-act="warFoe" data-v="'+x.f.id+":"+x.reg+'">'+fLogo(x.f)+'<span class="who"><b>'+esc(x.f.n)+(x.boss?' <span class="tag">守門對手</span>':"")+(isNem(x.f)?' <span class="tag bad-tag">宿敵</span>':"")+'</b><small>'+regName(x.reg)+"・"+WPERS[x.f.p].name+"・"+relWord(x.f)+'</small></span>'+oddsTag(x.od)+'</div>'+
    sub("推薦："+WTYPE[x.type].name+"＋"+WMAIN[x.main].name+"・約 "+fmtMoney(warCost(x.reg,x.f,1))+(x.mul<.45?"・獎勵已經變少":""))+(x.bl?sub(x.bl,"warn-t"):'<div class="btnrow">'+btn("準備開戰","warPre",x.f.id+":"+x.reg+":"+x.type+":"+x.main,"sm",!!warBusy())+btn("詳細","warFoe",x.f.id+":"+x.reg,"ghost sm")+'</div>')+'</div>';
}
function warFoeP(w){
  var l=warTargets(),f=UI.wf||"all";l=l.filter(function(x){return f==="all"||f==="ok"&&!x.bl||f==="nem"&&isNem(x.f)||f==="boss"&&x.boss;});
  return card("挑戰名單",'<div class="chip-row">'+[["all","全部"],["ok","可以打"],["boss","守門"],["nem","宿敵"]].map(function(x){return '<button type="button" class="'+(f===x[0]?"on":"")+'" data-act="warF" data-v="'+x[0]+'">'+x[1]+'</button>';}).join("")+'</div>'+(l.length?longList("wfoe",l,foeRow,12):sub("這裡還沒有對手。先到「戰況」進入一個市場。")))+indCard(w)+
    card("聯盟 "+w.ally.length+"/3",(w.ally.length?w.ally.map(function(a){var q=foeById(a.foe);if(!q)return "";return item(esc(q.n),WALLY[a.t].name+"・信任 "+Math.round(a.tr)+"・還有 "+Math.max(0,a.left)+" 天",btn("結束","warAllyX",q.id,"ghost sm"),fLogo(q));}).join(""):"")+sub("跟友好的對手結盟，開戰時可以請他們支援。信任太低會被背棄。"));
}
ACT.warF=function(v){UI.wf=v;UI.render();};
wact("warAllyX",function(v){return allyEnd(+v);},"聯盟結束了");
function indCard(w){
  var cs=[];liveProducts().forEach(function(p){if(cs.indexOf(p.cat)<0)cs.push(p.cat);});if(!cs.length)return "";if(cs.indexOf(WU.cat)<0)WU.cat=cs[0];
  var l=indRank(WU.cat);return card("產業排名",'<div class="frow">'+sel("warCat",cs.map(function(c){return [c,CATS[c].name];}),WU.cat,"產業")+'</div>'+l.map(function(x,i){return item((i+1)+". "+esc(x.n),"市占 "+pct(x.s),x.me?"<small>我們</small>":x.f&&w.lv>=2?btn("產業戰","warPre",x.f+":ind:prod:up","ghost sm",!!warBusy()||!!foeBlock("ind",foeById(x.f))):"",wLogo(x.n,x.c||"#7c7467"));}).join("")+(w.lv<2?sub("到「城市」層級才能打產業戰。"):sub("產業戰會搶同類產品的使用者。")));
}
ACT.warCat=function(v){WU.cat=v;UI.render();};
ACT.warFoe=function(v){
  var a=v.split(":"),id=+a[0],k=a[1]||"";UI.mapOn=false;
  UI.dlg("對手資料",esc((foeById(id)||{n:""}).n),function(){
    var f=foeById(id);if(!f)return sub("這家公司已經不在了。");var P=WPERS[f.p],w=W(),R=k&&WREG[k]&&w.reg[k]&&w.reg[k].in,bt=R?bestType(k,f):null,od=bt?warOdds(bt[0],k,f,{bud:1,main:bt[1]}):null,bl=k?foeBlock(k,f):"",lv=clamp(f.lv,1,9),al=allyBy(id),ae=allyBlock(f),gl=globalList(),gi=gl.map(function(x){return x.id;}).indexOf(id)+1;
    var h='<div class="wfoe">'+fLogo(f,"xl")+'<div><b>'+P.name+'</b><small>'+esc(f.ceo)+"執行長・"+WLV[lv].name+"層級・全球第 "+gi+" 名・"+relWord(f)+'（'+Math.round(relOf(f))+'）</small><small>對戰紀錄：我們 '+f.w+" 勝 "+f.l+" 敗"+(f.d?" "+f.d+" 平":"")+'</small></div></div>'+
      '<div class="two-col"><div><div class="mini strong">優勢</div>'+sub(P.d)+'</div><div><div class="mini strong">弱點</div>'+sub(P.bad+"。怕「"+P.weak.map(function(s){return WSCH[s];}).join("」「")+"」")+'</div></div>';
    if(od){h+='<div class="mini strong">在'+regName(k)+'挑戰</div>'+oddsTag(od)+sub("原因："+od.why.join("；"))+vsBox(f,Object.keys(WCOMP).map(function(c){return vsRow(WCOMP[c],od.me.c[c],od.op.c[c]);}).join(""))+
      sub("推薦「"+WTYPE[bt[0]].name+"」，主打「"+WMAIN[bt[1]].name+"」・標準預算 "+fmtMoney(warCost(k,f,1))+"・"+riskWord(lv,1))+sub("贏了："+WTYPE[bt[0]].win+"・輸了："+WTYPE[bt[0]].lose)+(bl?sub(bl,"warn-t"):"");}
    h+='<div class="mini strong">情報 '+f.in+'/3</div>'+intelView(f).map(function(x){return sub("・"+x);}).join("")+'<div class="btnrow">'+btn(f.in>=3?"已經查清楚":"蒐集情報 "+fmtMoney(intelCost(f)),"warIntel",id,"ghost sm",f.in>=3||G.money<intelCost(f))+'</div>';
    if(w.rev[id])h+='<div class="mini strong">復仇任務</div>'+reqList(revTasks(f))+sub("完成越多，下次交手的加成越高。");
    h+='<div class="mini strong">聯盟</div>'+(al?sub("已經是「"+WALLY[al.t].name+"」，信任 "+Math.round(al.tr)):ae?sub(ae):'<div class="btnrow wrap">'+Object.keys(WALLY).filter(function(t){return t!=="anti"||w.lv>=5;}).map(function(t){return btn(WALLY[t].name,"warAlly",id+":"+t,"ghost sm");}).join("")+'</div>'+sub("費用 "+fmtMoney(allyCost(f))+"，為期一年。"));
    h+='<div class="mini strong">借力打力</div>'+Object.keys(WPROXY).map(function(x){var X=WPROXY[x];return item(X.name,X.d,btn(fmtMoney(proxyCost(f,x)),"warProxy",id+":"+x,"ghost sm",G.money<proxyCost(f,x)||G.day<(f.px||0)));}).join("")+(G.day<(f.px||0)?sub((f.px-G.day)+" 天後可以再用。"):"");
    return h;
  },function(){var f=foeById(id);if(!f||!k||foeBlock(k,f)||warBusy())return "";var b=k==="ind"?["prod","up"]:bestType(k,f);return btn("準備開戰","warPre",id+":"+k+":"+b[0]+":"+b[1],"");});
};
wact("warIntel",function(v){return intelBuy(+v);},"情報更新了","good");
wact("warAlly",function(v){var a=v.split(":");return allyMake(+a[0],a[1]);},"結盟成功","deal");
wact("warProxy",function(v){var a=v.split(":");return proxyGo(+a[0],a[1]);},"安排好了","good");

/* ---------- 開戰準備 ---------- */
ACT.warPre=function(v){
  var a=v.split(":"),f=foeById(+a[0]),k=a[1];if(!f)return;var pr=warProduct(),ty=a[2]||"prod",s=warStar(ty);
  WU.p={foe:f.id,reg:k,type:ty,main:a[3]||"soc",bud:1,pid:pr?pr.id:0,sid:s?s.id:0,ally:null,mode:a[4]||(k==="ind"?"ind":""),cat:k==="ind"?WU.cat:null};preDlg();
};
function preOpt(){var p=WU.p;return {reg:p.reg,foe:p.foe,type:p.type,bud:p.bud,pid:p.pid,sid:p.sid,main:p.main,ally:p.ally,cup:p.mode==="cup"?1:0,cat:p.cat};}
function preDlg(){
  UI.mapOn=false;UI.dlg("開戰準備",esc((foeById(WU.p.foe)||{n:""}).n),function(){
    var p=WU.p,f=foeById(p.foe),w=W();if(!f)return sub("對手已經離開了。");var o=preOpt(),od=warOdds(p.type,p.reg,f,o),c=warCost(p.reg,f,p.bud,o),lv=p.reg==="ind"?clamp(w.lv,2,8):regLv(p.reg),team=warTeam(p.type,p.sid),T=WTYPE[p.type];
    var h=vsBox(f,vsHead(f,oddsTag(od)))+sub("原因："+od.why.join("；"));
    h+='<div class="mini strong">1. 商戰類型</div><div class="wgrid">'+WTYPE_KEYS.map(function(t){var e=typeBlock(t);return '<button type="button" class="choice'+(p.type===t?" on":"")+'" data-act="warSet" data-v="type:'+t+'"'+(e?" disabled":"")+'>'+icon(WTYPE[t].ic,"s")+" "+WTYPE[t].name+'<small>'+(e||WTYPE[t].d)+'</small></button>';}).join("")+'</div>'+sub("贏了："+T.win+"・輸了："+T.lose+"・適合的打法："+T.fav.map(function(s){return WSCH[s];}).join("、"));
    h+='<div class="mini strong">2. 預算</div><div class="wgrid b4">'+WBUD.map(function(B,i){var q=warCost(p.reg,f,i,o);return '<button type="button" class="choice'+(p.bud===i?" on":"")+'" data-act="warSet" data-v="bud:'+i+'"'+(q>G.money?" disabled":"")+'>'+B.name+" "+fmtMoney(q)+'<small>'+B.d+'</small></button>';}).join("")+'</div>'+sub("手上現金 "+fmtMoney(G.money)+"・"+riskWord(lv,p.bud)+"。開戰先付四成，其餘每回合付。");
    h+='<div class="mini strong">3. 出戰產品與負責人</div><div class="frow">'+sel("warPid",[[0,"公司品牌"]].concat(liveProducts().filter(function(x){return p.mode!=="ind"||x.cat===p.cat;}).sort(function(a,b){return prodPw(b)-prodPw(a);}).map(function(x){return [x.id,x.name+"（"+x.score.toFixed(1)+"）"];})),p.pid,"產品")+
      sel("warSid",warTeam(p.type).slice(0,14).map(function(t){var s=findStaff(t.id);return [s.id,s.name+"（"+ROLES[s.role].name+" "+s.skill+"）"];}).concat(team.length?[]:[[0,"沒有人選"]]),p.sid,"負責人")+'</div>'+sub("參戰部門："+T.roles.map(function(r){return ROLES[r].name;}).join("、")+(starPerk(findStaff(p.sid),p.type)?"・"+perkText(findStaff(p.sid),p.type):""));
    h+='<div class="mini strong">4. 主要策略</div>'+mainPick(p.main,"main",null,f)+'<div class="mini strong">5. 開戰前的準備</div>'+prepRows(w);
    if(w.ally.length)h+='<div class="mini strong">6. 盟友支援</div><div class="chip-row">'+[[null,"不請盟友"]].concat(w.ally.map(function(a){return [a.foe,(foeById(a.foe)||{n:""}).n];})).map(function(a){return '<button type="button" class="'+(p.ally===a[0]?"on":"")+'" data-act="warSet" data-v="ally:'+(a[0]==null?"":a[0])+'">'+esc(a[1])+'</button>';}).join("")+'</div>'+sub("費用少 15%，但戰利品要分一些給盟友。");
    h+='<div class="mini strong">雙方實力</div>'+vsBox(f,Object.keys(WCOMP).map(function(x){return vsRow(WCOMP[x],od.me.c[x],od.op.c[x]);}).join(""))+(od.me.mods.length?sub("加成："+od.me.mods.map(function(m){return esc(m[0])+(m[1]>0?" +":" −")+Math.abs(m[1]);}).join("、")):"");
    var e=startBlock();return h+(e?sub(e,"bad-t"):"");
  },function(){return btn("開戰 "+fmtMoney(warCost(WU.p.reg,foeById(WU.p.foe)||{},WU.p.bud,preOpt())),"warGo","","",!!startBlock());},true);
}
function perkText(s,ty){return esc(starPerk(s,ty).t);}
function startBlock(){var p=WU.p,f=foeById(p.foe);if(!f)return "對手已經離開了";return p.mode==="cup"?cupBlock():p.mode==="leg"?warBusy():warBlock(preOpt());}
function prepRows(w){return Object.keys(WPREP).map(function(k){var P=WPREP[k],q=w.prep.filter(function(x){return x.k===k;})[0];return item(P.name,P.d+P.v+"・"+P.days+" 天",q?"<small>"+(q.rdy?"準備好了":"還要 "+q.left+" 天")+"</small>":btn(fmtMoney(prepCost(k)),"warPrep",k,"ghost sm",G.money<prepCost(k)||w.prep.length>=4||!!w.cur));}).join("");}
function mainPick(cur,key,b,f){
  var P=WPERS[f.p],ad=b?warAdvice(b,0):null,see=b&&b.opn&&(b.see||f.in>=3&&b.n===0)?WMAIN[b.opn].s:null;
  return '<div class="wgrid">'+WMAIN_KEYS.filter(function(k){return !mainBlock(k);}).map(function(k){var M=WMAIN[k],n=b&&b.used[k]||0,tg=[];if(ad&&ad[2].indexOf(k)>=0)tg.push("主管推薦");if(P.weak.indexOf(M.s)>=0)tg.push("對手怕這招");if(P.strong.indexOf(M.s)>=0)tg.push("對手不怕");if(see&&WBEAT[M.s].indexOf(see)>=0)tg.push("克制下一招");if(n)tg.push("用過 "+n+" 次");
    return '<button type="button" class="choice'+(cur===k?" on":"")+'" data-act="warSet" data-v="'+key+":"+k+'"><b>'+M.name+'</b>'+(b?" "+fmtMoney(roundCost(b,k,null)):"")+'<small>'+M.d+'</small>'+(tg.length?'<small class="wtg">'+tg.join("・")+'</small>':"")+'</button>';}).join("")+'</div>'+lockLine();
}
function lockLine(){var l=WMAIN_KEYS.filter(mainBlock);return l.length?'<details class="more-opt"><summary>還沒解鎖的策略（'+l.length+'）</summary>'+l.map(function(k){return sub(WMAIN[k].name+"："+mainBlock(k));}).join("")+'</details>':"";}
ACT.warSet=function(v){
  var i=v.indexOf(":"),k=v.slice(0,i),x=v.slice(i+1),p=WU.p;sfx("click");
  if(k==="m")WU.m=x;else if(k==="s")WU.s=WU.s===x?null:x;else if(k==="type"){p.type=x;var s=warStar(x);p.sid=s?s.id:0;}else if(k==="bud")p.bud=+x;else if(k==="ally")p.ally=x===""?null:+x;else p[k]=x;
  if(UI.dlgR)UI.dlgR();
};
ACT.warPid=function(v){WU.p.pid=+v;if(UI.dlgR)UI.dlgR();};ACT.warSid=function(v){WU.p.sid=+v;if(UI.dlgR)UI.dlgR();};
wact("warPrep",prepAdd,"開始準備了","build");
ACT.warGo=function(){
  var p=WU.p,o=preOpt(),e=p.mode==="cup"?cupFight(o):p.mode==="leg"?legStart(o):p.mode==="ind"?indStart(o):warStart(o);memoClear();
  if(e){toast(e);sfx("error");UI.dlgR&&UI.dlgR();return;}WU.m=p.main;WU.s=null;ACT.dlgX();ACT.sv("war:now");toast("開戰了！第一回合在 "+(W().cur?W().cur.gap-1:1)+" 天後");
};

/* ---------- 回合畫面 ---------- */
ACT.warOpen=function(){if(!W().cur)return;UI.mapOn=false;var b0=W().cur;if(!WU.m||mainBlock(WU.m))WU.m=b0.main;
  UI.dlg("商戰・"+regName(b0.reg),"",battleHTML,battleFoot,true);};
function battleHTML(){
  var b=W().cur;if(!b)return sub("這場商戰已經結束了。");var f=foeById(b.foe),s=warScore(),due=b.wait>0,T=WTYPE[b.type],l=b.log.filter(function(x){return x.m;}),last=l[l.length-1],h;
  h=vsBox(f,vsHead(f,"第 "+Math.min(b.rd,b.n+1)+"/"+b.rd+' 回合<small>'+T.name+"・"+WBUD[b.bud].name+'</small>')+tug(s,G.color,f.c)+Object.keys(WIDX).map(function(x){return vsRow(WIDX[x],b.me[x],b.op[x],110);}).join(""));
  if(b.stages)h+='<div class="wstages">'+b.stages.map(function(x,i){return '<span class="'+(i<b.n?"ok":i===b.n?"on":"")+'">'+(i+1)+". "+x[0]+'</span>';}).join("")+'</div>';
  if(b.third){var t=foeById(b.third.id);if(t)h+=pline("第三方 "+esc(t.n),b.third.v,null,t.c)+sub("兩邊消耗越多，第三方越有利。超過雙方就會被搶走好處。");}
  h+='<div class="wsay"><b>'+esc(f.ceo)+'執行長</b>'+stable(WTALK[s[0]-s[1]>4?"down":s[0]-s[1]<-4?"up":"start"],b.n+f.id)+'</div>';
  if(l.length>1)h+=curve(l,f);
  if(last)h+='<p class="advice '+(last.g>1?"good":last.g<-1?"bad":"")+'">第 '+last.n+" 回合："+WMAIN[last.m].name+" 對 "+WMAIN[last.o].name+"，戰況 "+(last.g>=0?"+":"−")+Math.abs(last.g).toFixed(1)+(last.t.length?"。"+esc(last.t.join("；")):"")+'</p>';
  if(b.ev){var E=WEV[b.ev];return h+'<div class="wevent"><b>突發事件：'+E.t+'</b><p>'+E.d+'</p>'+E.ch.map(function(c,i){var q=c.cost?Math.round(b.pay*c.cost/100)*100:0;return '<button class="choice" data-act="warEv" data-v="'+i+'"'+(q>G.money?" disabled":"")+'>'+c.t+(q?" "+fmtMoney(q):"")+'<small>'+c.s+'</small></button>';}).join("")+'</div>';}
  if(!due)return h+sub("雙方都在準備。下一回合在 "+Math.max(1,b.next-G.day-1)+" 天後，關閉視窗讓時間前進。")+roundLog(l);
  if(b.opn&&(b.see||f.in>=3&&b.n===0))h+='<p class="advice good">情報：對手下一招是「'+WMAIN[b.opn].name+"」（"+WSCH[WMAIN[b.opn].s]+"）。用「"+WSCH_KEYS.filter(function(x){return WBEAT[x].indexOf(WMAIN[b.opn].s)>=0;}).map(function(x){return WSCH[x];}).join("」「")+'」可以克制。</p>';
  h+='<div class="mini strong">主要策略</div>'+mainPick(WU.m,"m",b,f)+'<div class="mini strong">支援策略（可以不選）</div><div class="wgrid">'+WSUP_KEYS.map(function(k){var S=WSUP[k],c=roundCost(b,WU.m,k)-roundCost(b,WU.m,null);return '<button type="button" class="choice'+(WU.s===k?" on":"")+'" data-act="warSet" data-v="s:'+k+'"><b>'+S.name+'</b> '+(c?fmtMoney(c):"免費")+'<small>'+S.d+'</small></button>';}).join("")+'</div>';
  return h+roundLog(l);
}
function stable(a,i){return a[Math.abs(i)%a.length];}
function roundLog(l){return l.length?'<details class="more-opt"><summary>每回合紀錄</summary>'+l.map(function(x){return sub("第 "+x.n+" 回合："+WMAIN[x.m].name+(x.s?"＋"+WSUP[x.s].name:"")+" 對 "+WMAIN[x.o].name+"（"+(x.g>=0?"+":"−")+Math.abs(x.g).toFixed(1)+"）"+(x.t.length?"　"+esc(x.t.join("；")):""));}).join("")+'</details>':"";}
function curve(l,f){
  var a=[50].concat(l.map(function(x){return x.a;})),z=[50].concat(l.map(function(x){return x.z;})),al=a.concat(z),mn=Math.min.apply(null,al)-2,mx=Math.max.apply(null,al)+2;
  function pts(q){return q.map(function(v,i){return (6+288*i/(q.length-1)).toFixed(1)+","+(64-58*(v-mn)/(mx-mn)).toFixed(1);}).join(" ");}
  return '<svg class="spark" viewBox="0 0 300 70" preserveAspectRatio="none" role="img" aria-label="戰況曲線，目前 '+a[a.length-1]+" 比 "+z[z.length-1]+'"><polyline points="'+pts(z)+'" fill="none" stroke="'+f.c+'" stroke-width="2" stroke-dasharray="5 3" vector-effect="non-scaling-stroke"/><polyline points="'+pts(a)+'" fill="none" stroke="'+G.color+'" stroke-width="3" vector-effect="non-scaling-stroke"/></svg>'+sub("實線是我們，虛線是對手。");
}
function battleFoot(){
  var b=W().cur;if(!b)return "";var due=b.wait>0&&!b.ev,c=WU.m&&!mainBlock(WU.m)?roundCost(b,WU.m,WU.s):0;
  return (due?btn("執行 "+fmtMoney(c),"warRnd","","",c>G.money)+btn("交給主管","warAutoR","","ghost"):"")+btn("撤退","warOut","","ghost danger");
}
function afterRound(){memoClear();if(!W().cur){ACT.dlgX();return;}WU.s=null;UI.render();if(UI.dlgR){UI.dlgR();$("productBody").scrollTop=0;}}
ACT.warRnd=function(){var b=W().cur;if(!b||!(b.wait>0))return;var e=warRound(WU.m,WU.s);if(e){toast(e);sfx("error");return;}sfx("deal");afterRound();};
ACT.warAutoR=function(){var b=W().cur;if(!b||!(b.wait>0))return;b.next=G.day+b.gap;b.wait=0;warAuto();sfx("click");afterRound();};
ACT.warEv=function(v){var r=warEvent(+v);if(r.indexOf("ok:")===0){toast(r.slice(3));sfx("good");}else if(r){toast(r);sfx("error");}afterRound();};
ACT.warOut=function(){confirmBox("要撤退嗎？","算是小輸一場，損失比打到底少。這位對手 "+WAR_BACK_GAP+" 天內不能再挑戰。",function(){warRetreat();afterRound();});};

/* ---------- 佇列：回合、結算、晉級 ---------- */
UI.QUEUE.war=function(){if(!W().cur||W().cur.auto||G.auto.war&&!W().cur.king)return false;ACT.warOpen();sfx("event");return true;};
function arrow(n,a,b,f){f=f||Math.round;var d=b-a;return '<div><span>'+n+'</span><b>'+f(b)+'</b><small class="'+(d>0?"good-t":d<0?"bad-t":"")+'">'+(Math.abs(d)<1e-6?"不變":(d>0?"+":"−")+f(Math.abs(d)))+'</small></div>';}
UI.QUEUE.wend=function(q){
  var r=q.r,g=WGRADE[r.g];if(r.win){WU.boom(r.crown?9:r.g>=4?6:3);}else WU.quiet=performance.now()+9000;
  UI.mapOn=false;UI.dlg((r.def?"防守戰":r.king?"王座戰":r.cup?"賽季":"商戰")+"結算・"+regName(r.reg),g.k+(r.win?"！":""),function(){
    var P=W().pend,h='<div class="wres '+(r.win?"win":r.g<2?"lose":"")+'">'+meLogo("l")+'<b>'+r.a.toFixed(1)+'</b><span>：</span><b>'+r.z.toFixed(1)+'</b>'+wLogo(r.fn,r.fc,"l")+'</div>'+sub(esc(r.fn)+"："+esc(r.say));
    if(r.third)h+=sub(esc(r.third)+"趁兩邊相爭時拿走了好處。","warn-t");
    if(r.sh1||r.sh0)h+='<div class="wshare big" role="img" aria-label="市占從 '+pct(r.sh0)+" 變成 "+pct(r.sh1)+'"><i class="mv" data-to="'+(r.sh1*100).toFixed(1)+'" style="width:'+(r.sh0*100).toFixed(1)+'%;background:'+G.color+'"></i><i class="mv" data-to="'+(r.fsh1*100).toFixed(1)+'" style="width:'+(r.fsh0*100).toFixed(1)+'%;background:'+r.fc+'"></i></div>'+sub("市占 "+pct(r.sh0)+" → "+pct(r.sh1)+(r.rk1?"・現在第 "+r.rk1+" 名":"")+(r.lead?"・我們主導這裡":""));
    h+='<div class="statline">'+arrow("地位值",r.fame0,r.fame1)+arrow("名聲",r.rep0,r.rep1)+arrow("知名度",r.br0,r.br1)+(r.pn?arrow("使用者",r.u0,r.u1,fmtNum):"")+'</div>'+sub("花費 "+fmtMoney(r.cost)+(r.lic?"・授權收入 "+fmtMoney(r.lic):"")+(r.star?"・負責人 "+esc(r.star)+(r.hero?"（關鍵表現）":""):"")+(r.lost?"・"+esc(r.lost)+" 被挖走了":""));
    if(r.why.length)h+='<div class="mini strong">'+(r.win?"為什麼贏":"為什麼輸")+'</div>'+r.why.map(function(x){return sub("・"+esc(x));}).join("");
    if(r.title1!==r.title0)h+='<p class="advice good">新稱號：'+r.title1+'</p>';if(r.std)h+='<p class="advice good">我們制定了「'+esc(r.std)+'」，每月有授權收入。</p>';if(r.legN)h+='<p class="advice good">傳奇獎勵：'+r.legN+'</p>';
    if(P&&r.win)h+='<div class="mini strong">選一個獎勵</div>'+rewBtns(P);
    else if(!r.win){h+=sub("這位對手加進「復仇任務」，完成準備後再打會有加成。");if(comeOk())h+='<div class="btnrow">'+btn("看看恢復方法","warBack","","ghost sm")+'</div>';}
    var t=!P&&!warBusyInc()?warTargets().filter(function(x){return x.f.id!==r.foe&&!/資金/.test(x.bl);})[0]:null;if(t)h+='<div class="mini strong">下一個目標</div>'+sub(regName(t.reg)+"的"+esc(t.f.n)+"，評估"+t.od.word+"。隊伍休整 "+Math.max(0,W().cd-G.day)+" 天後可以挑戰。");
    return h+roundLog(r.log.filter(function(x){return x.m;}));
  });
  UI.dlgAfter=function(){setTimeout(function(){document.querySelectorAll(".wshare .mv").forEach(function(i){i.style.width=i.dataset.to+"%";});},SETTINGS.calm?0:250);};UI.dlgAfter();
  return true;
};
ACT.warBack=function(){ACT.dlgX();ACT.sv("war:now");};
wact("warRew",warReward,"","deal");
UI.QUEUE.wup=function(q){
  var lv=q.lv,K=lv===10,L=WLV[K?9:lv],body='<canvas id="wupMap" aria-hidden="true"></canvas>'+(K?'<p>'+esc(G.name)+'擊敗了傳奇企業，成為全球第一。'+(G.day>336*3?"一路從小鎮走到這裡，每一步都算數。":"")+'</p>'+sub("每半年會有挑戰者來守擂。"):
    '<p>'+WLV[lv-1].title+'誕生！現在可以挑戰「'+L.name+'」層級的對手。</p>'+sub("上一層的特權："+WLV[lv-1].perk)+sub("這一層的守門對手是「"+L.boss+"」。"));
  WU.boom(K?12:7);WU.zoom={a:WCAMS[Math.max(1,(K?9:lv)-1)],b:WCAMS[K?9:lv],t:K?9:lv,t0:performance.now()};if(lv>=5&&lv<9)WU.zoom.a=WCAMS[lv===5?4:lv-1];if(K)WU.zoom.a=WCAMS[1];WU.tier=clamp(lv,1,8);WU.sel=null;
  report(K?"世界王座":"商戰晉級",K?"全球第一企業":"踏上「"+L.name+"」舞台",body,K?"坐上王座":"繼續前進","victory");return true;
};
setInterval(function(){
  var c=$("wupMap"),Z=WU.zoom;if(!c||!Z||!c.offsetParent||!G||!G.war)return;var p=SETTINGS.calm?1:clamp((performance.now()-Z.t0-500)/2600,0,1);p=p*p*(3-2*p);
  WU.paint(c,[Z.a[0]+(Z.b[0]-Z.a[0])*p,Z.a[1]+(Z.b[1]-Z.a[1])*p,Z.a[2]*Math.pow(Z.b[2]/Z.a[2],p)],p<.5&&Z.t>4?Math.min(4,Z.t-1):Z.t,performance.now(),{r:.56,plain:p<.9});
},60);

/* ---------- 排名 ---------- */
function warRankP(w){
  var l=globalList(),p=globalParts(),me=l.map(function(x){return x.id;}).indexOf("me"),f=UI.wr||"top",show=f==="top"?l.slice(0,50):f==="all"?l.slice(0,100):l.slice(Math.max(0,me-5),me+6),d=(w.rankP||me+1)-(me+1);
  function row(x){var i=l.indexOf(x),q=x.id==="me"?null:foeById(x.id);if(x.id!=="me"&&!q)return "";return '<tr class="'+(q?"":"me")+'"><td>'+(i+1)+'</td><td>'+(q?fLogo(q,"s"):meLogo("s"))+" "+esc(q?q.n:G.name)+(w.king===x.id?" ♛":"")+'</td><td>'+x.s.toFixed(1)+'</td></tr>';}
  return card("全球排名　第 "+(me+1)+" 名",sub((d>0?"比上次進步 "+d+" 名":d<0?"比上次退步 "+-d+" 名":"名次沒有變")+"・商戰稱號「"+warTitle()+"」・總分 "+globalScore().toFixed(1))+
    '<div class="chip-row">'+[["top","前 50"],["near","我附近"],["all","前 100"]].map(function(x){return '<button type="button" class="'+(f===x[0]?"on":"")+'" data-act="warR" data-v="'+x[0]+'">'+x[1]+'</button>';}).join("")+'</div><div class="tscroll wrank"><table class="lt"><tr><th>名次</th><th>公司</th><th>分數</th></tr>'+show.map(row).join("")+'</table></div>'+sub("這裡的公司都是遊戲裡的虛構公司，排名只存在這一局。"))+
    card("排名怎麼算",WGS.map(function(x){return pline(x[1]+" "+pct(x[2]),p[x[0]]);}).join(""))+
    card("進入前十的條件",reqList(top10Req()))+card("王座挑戰條件",reqList(throneReq())+(w.king==="me"?sub("你們就是世界第一。已守擂 "+(w.st.kdef||0)+" 次。"):sub("目前的世界第一是"+esc((foeById(w.king)||{n:"—"}).n)+"。王座戰有六個階段。")+(throneReq().every(function(x){return x[1];})?'<div class="btnrow">'+btn("挑戰世界第一","warPre",w.king+":x:prod:up","",!!warBusy())+'</div>':"")));
}
ACT.warR=function(v){UI.wr=v;UI.render();};

/* ---------- 防守 ---------- */
function warDefP(w){
  var ks=WREG_KEYS.filter(function(k){return k!=="x"&&w.reg[k].in;}).sort(function(a,b){return isLead(b)-isLead(a)||regLv(b)-regLv(a);}),k=ks.indexOf(WU.dk)>=0?WU.dk:ks[0];if(!k)return card("防守",sub("進入市場之後，可以在這裡安排防守。"));WU.dk=k;
  var R=w.reg[k],t=threatOf(k),od=t&&!typeBlock("prod")?warOdds("prod",k,t,{def:1,bud:1}):null;
  return (w.inc?card("商戰警報",sub(esc((foeById(w.inc.foe)||{n:"對手"}).n)+"要來爭奪"+regName(w.inc.reg)+"，還有 "+w.inc.left+" 天可以回應。","bad-t")+'<div class="btnrow">'+btn("決定怎麼做","warInc","","")+'</div>',"hot"):"")+
    card("防守設定",'<div class="frow">'+sel("warDk",ks.map(function(x){return [x,(isLead(x)?"⚑ ":"")+regName(x)+"（防守 "+defSum(x)+"）"];}),k,"地區")+'</div>'+shareBar(k)+sub(stTag(k)+" 市占 "+pct(R.me)+(t?"・最大威脅 "+esc(t.n):""))+(od?sub("如果他們現在來攻：我們"+od.word):"")+
      Object.keys(WDEF).map(function(x){var v=R.def[x]||0;return item(WDEF[x].name+" "+"●".repeat(v)+"○".repeat(3-v),"守擂時加"+WCOMP[WDEF[x].c]+"，也減少市占流失",(v?btn("−","warDefOff",k+":"+x,"ghost sm"):"")+(v<3?btn(fmtMoney(defCost(k,v+1)),"warDefUp",k+":"+x,"ghost sm",G.money<defCost(k,v+1)):""));}).join("")+sub("每一級每月會增加一點維護費。沒有防守的主導地區會慢慢被侵蝕。"))+
    card("監管注意",pline("監管注意",w.anti,Math.round(w.anti)+"/100",w.anti>55?"var(--bar-bad)":w.anti>30?"var(--bar-mid)":"var(--bar-good)")+sub("常用獨家合作、收購，或在大市場市占太高，會讓主管機關更注意你們。超過 55 可能被調查。"));
}
ACT.warDk=function(v){WU.dk=v;UI.render();};
wact("warDefUp",function(v){var a=v.split(":");return defUp(a[0],a[1]);},"防守加強了","build");wact("warDefOff",function(v){var a=v.split(":");return defOff(a[0],a[1]);},"降低一級");
ACT.warInc=function(){if(!W().inc)return;if(!G.queue.some(function(q){return q.type==="event"&&q.ev&&q.ev.war;}))UI.showEvent(incEvent());};

/* ---------- 賽季、傳奇、東山再起、準備 ---------- */
function cupCard(w){
  var c=w.cup;if(!c)return "";var C=WCUP[c.id],F=WFMT[c.fm],f=foeById(c.foes[c.i]),e=cupBlock();
  return card("賽季："+C.name,sub(C.d+"<br>"+F.name+"："+F.d+(c.cat?"（"+CATS[c.cat].name+"）":"")+(c.reg?"（"+regName(c.reg)+"）":""))+(c.join?'<div class="wstages">'+c.foes.map(function(x,i){return '<span class="'+(i<c.i?"ok":i===c.i?"on":"")+'">'+esc((foeById(x)||{n:"新對手"}).n)+'</span>';}).join("")+'</div>'+sub("戰績 "+c.w+" 勝"+(c.fm==="pt"?"・"+c.pt+" 分":"")+"・剩 "+c.left+" 天")+(f?'<div class="btnrow">'+btn("下一場："+esc(f.n),"warPre",f.id+":"+(c.reg||f.r)+":prod:up:cup","",!!e)+'</div>':"")+(e?sub(e):""):
    '<div class="btnrow">'+btn("報名 "+fmtMoney(c.fee),"warCup","","",G.money<c.fee)+'</div>'+sub("還有 "+c.left+" 天可以報名。")));
}
wact("warCup",cupJoin,"報名成功","good");
function legCard(w){var L=w.leg;if(!L)return "";var f=foeById(L.foe);if(!f)return "";var od=warOdds("prod",f.r,f,{bud:1,main:"up"});return card("傳奇對手："+esc(f.n),'<div class="item">'+fLogo(f)+'<span class="who"><b>'+WLEG[L.id].d+'</b><small>獎勵：'+WLEG[L.id].rw+'</small></span>'+oddsTag(od)+'</div>'+sub("還會停留 "+L.left+" 天。")+'<div class="btnrow">'+btn("準備挑戰","warPre",f.id+":"+f.r+":prod:up:leg","",!!warBusy())+btn("查情報","warFoe",f.id+":","ghost")+'</div>');}
function comeCard(w){
  if(w.come&&w.come.until>G.day)return card("東山再起",sub("「"+WCOME[w.come.k].name+"」進行中，還有 "+(w.come.until-G.day)+" 天。"));if(!comeOk())return "";
  return card("東山再起",sub("最近不太順利，選一條路重新開始。")+Object.keys(WCOME).map(function(k){return item(WCOME[k].name,WCOME[k].d,btn("就這樣做","warCome",k,"ghost sm"));}).join(""));
}
wact("warCome",comeGo,"重新出發！","good");
function prepCard(w){return w.cur?"":card("挑戰前的準備",'<details class="more-opt"><summary>已安排 '+w.prep.length+'/4 項</summary>'+prepRows(w)+sub("準備好之後 56 天內有效，下一場自動用掉。")+'</details>');}

/* ---------- 紀錄 ---------- */
function warLogP(w){
  var s=w.st,S=styleOf(),nem=w.foes.filter(isNem),rv=Object.keys(w.rev).map(function(i){return foeById(+i);}).filter(Boolean);
  return card("戰績",'<div class="statline">'+stat2("勝",s.win||0)+stat2("敗",s.lose||0)+stat2("最長連勝",w.best)+'</div><div class="statline">'+stat2("以弱勝強",s.upset||0)+stat2("守擂",s.def||0)+stat2("賽季冠軍",s.cup||0)+'</div>'+sub(S?"商戰風格：「"+WSTYLE[S]+"」。用拿手打法時有加成，但對手也會開始防備。":"打滿 9 回合、常用同一派策略，就會形成自己的商戰風格。"))+
    (rv.length?card("復仇任務",rv.map(function(f){var t=revTasks(f);return '<div class="item link" data-act="warFoe" data-v="'+f.id+":"+f.r+'">'+fLogo(f)+'<span class="who"><b>'+esc(f.n)+'</b><small>'+regName(w.rev[f.id].r)+"・準備 "+t.filter(function(x){return x[1];}).length+"/"+t.length+'</small></span></div>';}).join("")):"")+
    (nem.length?card("對手：宿敵",nem.map(function(f){return '<div class="item link" data-act="warFoe" data-v="'+f.id+":"+f.r+'">'+fLogo(f)+'<span class="who"><b>'+esc(f.n)+'</b><small>'+f.w+" 勝 "+f.l+' 敗</small></span></div>';}).join("")):"")+
    card("商戰紀錄",w.hist.length?longList("whist",w.hist.slice().reverse(),function(x){var g=WGRADE[x.g];return '<div class="item"><span class="wg '+g.c+'">'+g.k+'</span><span class="who"><b>'+(x.d?"守 ":"")+regName(x.r)+" 對 "+esc(x.f)+'</b><small>第 '+x.y+" 年 "+x.m+" 月・"+WTYPE[x.t].name+"・關鍵"+WMAIN[x.k].name+(x.e?"・"+x.e:"")+'</small></span><span class="price">'+(x.fm>=0?"+":"−")+Math.abs(x.fm)+'</span></div>';},15)+'<div class="btnrow">'+btn("戰績海報","posterWar","","ghost sm")+'</div>':sub("還沒有打過商戰。"));
}
ACT.posterWar=function(){var w=W();showPoster(poster(G.name+" 商戰戰績",warTitle()+"・全球第 "+w.rank+" 名・地位值 "+Math.round(w.fame),function(g,tx,PW,H,B){
  var m=document.createElement("canvas");Object.defineProperty(m,"clientWidth",{value:608});var s=WU.sel;WU.sel=null;WU.paint(m,WCAMS[Math.min(8,w.lv)].slice(),Math.min(8,w.lv),0,{r:.6});WU.sel=s;g.imageSmoothingEnabled=false;g.fillStyle=PX.EDGE;g.fillRect(53,167,614,370);g.drawImage(m,56,170,608,364);
  [["戰績",(w.st.win||0)+" 勝 "+(w.st.lose||0)+" 敗"],["最長連勝",w.best+" 場"],["主導地區",allLeads().length+" 個"],["以弱勝強",(w.st.upset||0)+" 次"],["守擂",(w.st.def||0)+" 次"],["賽季冠軍",(w.st.cup||0)+" 座"],["風格",styleOf()?WSTYLE[styleOf()]:"還在摸索"]].forEach(function(x,i){tx(x[0],90,585+i*42,22,B.wood[3]);tx(x[1],260,585+i*42,24,PX.EDGE);});}),G.name+"-商戰戰績");};

/* ================= 辦公室的反應 ================= */
/* 勝利時撒彩帶、員工歡呼；開戰時會議室有人討論；輸了安靜一下 */
WU.boom=function(n){WU.conf=performance.now()+n*1000;WU.bits=null;};
var _wuWeather=PX.weather;PX.weather=function(c,dt){
  _wuWeather(c,dt);var left=WU.conf-performance.now();if(left<=0||SETTINGS.calm||!G.started)return;
  var z=CAM.z,x0=CAM.x-VIEW.w/2/z,y0=CAM.y-VIEW.h/2/z,cw=VIEW.w/z,ch=VIEW.h/z,cs=[PX.PAL.red[0],PX.PAL.gold[1],PX.PAL.leaf[1],PX.PAL.blue[1],PX.PAL.pink[1],G.color],n=SETTINGS.low?30:110;
  if(!WU.bits){WU.bits=[];for(var i=0;i<n;i++)WU.bits.push([Math.random(),Math.random()*-1,.35+Math.random()*.5,i%6,Math.random()*6]);}
  WU.bits.forEach(function(b){b[1]+=dt*b[2];if(b[1]>1&&left>2500){b[1]=-.05;b[0]=Math.random();}c.fillStyle=cs[b[3]];var s=Math.sin(performance.now()/160+b[4]);c.fillRect(x0+(b[0]+s*.008)*cw,y0+b[1]*ch,Math.max(2,Math.abs(s)*7)/Math.min(1.4,z),5/Math.min(1.4,z));});
};
var _wuSched=staffSchedule;staffSchedule=function(p,s,gm){
  var b=G.war&&G.war.cur,t=G.clock;
  if(b&&G.dow<5&&t>640&&t<700&&!p.sit&&p.state==="warmeet"){if(!p.path.length)p.bubble=chance(.5)?"talk":"idea";return;}
  if(p.state==="warmeet"){p.state="work";p.bubble=null;}
  _wuSched(p,s,gm);
  if(b&&G.dow<5&&t>640&&t<655&&present(s)&&WTYPE[b.type].roles.indexOf(s.role)>=0&&!p.path.length&&p.state!=="home"&&p.state!=="leaving"&&s.id%3===0){
    var ks=viewRooms("meeting"),pt=ks.length?roomPoints(ks[0]):[];if(pt.length&&goTo(p,pick(pt).x,pick(pt).y)){p.sit=false;p.state="warmeet";}
  }
  if(WU.conf>performance.now()&&!p.path.length)p.bubble=s.id%2?"!":"idea";else if(WU.quiet>performance.now()&&!p.path.length)p.bubble="z";
};

/* ================= 接到其他畫面 ================= */
var _wuBadges=UI.badges;UI.badges=function(){
  _wuBadges();if(!G||!G.war)return;var w=G.war,b=document.querySelector('#toolbar button[data-tab="war"]');if(!b)return;var o=b.querySelector(".badge-n");if(o)o.remove();
  if(w.cur&&(w.cur.wait||w.cur.ev)||w.pend||w.inc||w.cup&&!w.cup.join){var s=document.createElement("span");s.className="badge-n";s.textContent="!";b.appendChild(s);}
};
var _wuTick=UI.tick;UI.tick=function(){if(UI.tab==="war"&&!UI.busy()&&Date.now()-UI.lastRender>1500&&!anyOverlay()){UI.hud();UI.render();return;}_wuTick();};
var _wuAdv=ACT.advGo;ACT.advGo=function(t){if(t==="war")ACT.sv("war:now");else _wuAdv(t);};
TIPS.push(["war1","可以挑戰小鎮的對手了","打開「商戰」，在地圖選一個小鎮進入市場，再挑一位勝算高的對手。",function(){return G.war&&G.day>30&&!G.war.cur&&!(G.war.st.n>0)&&(liveProducts().length>0||G.stats.contracts>=3)&&G.money>6000;}],
  ["war2","每一回合都可以換策略","看對手的弱點和上一招，選能克制的策略。同一招連續用，效果會變差。",function(){return !!(G.war&&G.war.cur&&G.war.cur.wait);}],
  ["war3","打下來的市場要守","到「商戰」的「防守」安排在地團隊或客服，市占比較不會流失。",function(){return !!G.war&&allLeads().length>0&&!allLeads().some(function(k){return k!=="x"&&defSum(k)>0;});}]);
var _wuSearch=searchHTML;searchHTML=function(q){
  if(!q)return _wuSearch(q);var l=q.toLowerCase(),o="";
  function add(t,s,v){o+='<button class="choice" data-act="goTo" data-v="'+esc(v)+'">'+esc(t)+'<small>'+esc(s)+'</small></button>';}
  [["商戰 戰況 版圖 地圖","war:now"],["商戰對手 聯盟 產業戰","war:foe"],["全球排名 王座","war:rank"],["防守 監管注意","war:def"],["商戰紀錄 宿敵 復仇","war:log"]].forEach(function(x){if(x[0].indexOf(q)>=0)add(x[0].split(" ").join("・"),"分頁","v|"+x[1]);});
  if(G.war){WREG_KEYS.forEach(function(k){if(k!=="x"&&regName(k).indexOf(q)>=0)add(regName(k),"地區・"+WST[regState(k)],"w|"+k);});W().foes.filter(function(f){return f.n.toLowerCase().indexOf(l)>=0;}).slice(0,8).forEach(function(f){add(f.n,"商戰對手・"+regName(f.r),"f|"+f.id+":"+f.r);});}
  var r=_wuSearch(q);return o?o+(r.indexOf("找不到")>=0?"":r):r;
};
var _wuGo=ACT.goTo;ACT.goTo=function(v){var k=v.charAt(0),x=v.slice(2);if(v.charAt(1)==="|"&&k==="w"){ACT.dlgX();WU.tier=clamp(regLv(x),1,8);WU.sel=x;ACT.sv("war:now");}else if(v.charAt(1)==="|"&&k==="f"){ACT.dlgX();ACT.warFoe(x);}else _wuGo(v);};
var _wuVisit=ACT.visit;ACT.visit=function(i){
  _wuVisit(i);var c=legacy().cards[+i],r0=UI.dlgR;if(!c||!r0||!c.wc)return;
  var add=function(){r0();if(!G.started||G.over||!G.war)return;$("productBody").insertAdjacentHTML("beforeend",'<div class="mini strong">商戰</div>'+item(esc(c.wt||"無名小公司"),"地位值 "+(c.wf||0)+"・"+(c.ww||0)+" 勝。照名片當時的實力變成對手",btn("加入對手名單","warShadow",i,"sm")));};UI.dlgR=add;add();
};
wact("warShadow",function(i){return shadowAdd(legacy().cards[+i]);},"朋友的公司出現在商戰裡了","good");
var _wuDeco=ACT.decoDlg;ACT.decoDlg=function(k){_wuDeco(k);var r0=UI.dlgR,f=function(){r0();document.querySelectorAll('#productBody [data-act="decoAdd"]').forEach(function(b){var id=b.dataset.v.split(":")[1];if(!decoOk(id)){b.disabled=true;b.insertAdjacentHTML("beforeend","<small>"+DECO[id].how+"</small>");}});};UI.dlgR=f;f();};
Object.assign(CUE,{horn:"♪ 商戰開打",victory:"♪ 晉級"});
/* 朋友名片裡的商戰資料：逐項檢查後才保留 */
var _wuClean=cleanCard;cleanCard=function(c){
  var o=_wuClean(c);if(!o)return o;function n(v,a,b){v=+v;return isFinite(v)?clamp(v,a,b):a;}
  if(Array.isArray(c.wc)&&c.wc.length===7&&c.wc.every(function(x){return typeof x==="number"&&isFinite(x);})){o.wc=c.wc.map(function(x){return clamp(x,0,99);});o.wt=String(c.wt||"").slice(0,12);o.wf=Math.round(n(c.wf,0,99999));o.ww=Math.round(n(c.ww,0,99999));o.wl=Math.round(n(c.wl,1,9));o.wr=Math.round(n(c.wr,0,999));}
  return o;
};
