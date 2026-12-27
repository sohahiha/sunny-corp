"use strict";
/* ================= 介面擴充（二）：世界地圖、市場、據點 =================
   陸地用粗略多邊形點陣化成 2.5 度一格，只是示意，不是精確國界。 */
var WM={L:-130,R:180,T:73,B:-48,S:2.5,C:4,cells:null,layer:"mine",sel:null};
WM.poly=[[-168,66,-156,71,-125,70,-95,72,-82,68,-80,60,-65,60,-56,52,-66,44,-75,38,-81,31,-80,25,-84,30,-97,27,-97,20,-88,21,-83,10,-78,8,-92,15,-105,20,-114,30,-124,40,-125,49,-135,58,-152,59,-165,60],[-55,60,-43,60,-22,70,-30,72,-55,72],
  [-78,8,-72,12,-60,9,-50,0,-35,-6,-39,-18,-48,-27,-58,-38,-66,-48,-75,-48,-71,-30,-70,-18,-80,-5],
  [-9,37,-9,43,-1,44,-4,48,2,51,8,54,8,57,12,55,20,55,24,59,30,60,22,61,25,65,18,62,17,57,12,56,5,59,6,62,15,68,28,71,42,67,60,69,75,72,105,72,140,72,178,69,178,64,163,60,156,52,155,60,140,54,135,44,128,40,129,35,126,35,124,40,118,39,122,37,120,30,114,22,108,21,109,12,105,9,100,13,103,1,98,9,94,17,88,22,80,15,77,8,73,18,67,25,57,26,50,30,55,24,59,22,52,15,43,13,35,28,36,36,27,37,24,38,20,40,13,45,18,40,15,38,9,44,3,42,-2,37],
  [-6,35,10,37,20,32,32,31,43,12,51,12,40,-5,40,-16,32,-28,20,-35,17,-30,12,-16,9,0,8,4,-8,4,-17,14,-17,21,-10,30],[-6,50,1,51,0,53,-2,56,-3,59,-6,57,-5,53],[130,31,136,34,141,35,142,43,146,44,141,46,139,38,132,35],[119.6,22,122.6,22,122.6,26,119.6,26],
  [95,6,107,-6,103,-6],[109,2,117,7,119,1,114,-4],[105,-6,116,-7,116,-9,105,-8],[131,0,141,-2,151,-10,140,-9],[119,19,123,18,127,8,124,6,120,13],[114,-22,122,-17,131,-12,136,-12,140,-17,142,-11,146,-19,153,-27,150,-37,140,-38,130,-32,116,-35],[44,-20,49,-13,50,-17,46,-25],[167,-46,173,-41,175,-35,179,-38,172,-45]];
WM.inP=function(P,x,y){var c=false;for(var i=0,j=P.length-2;i<P.length;j=i,i+=2)if((P[i+1]>y)!==(P[j+1]>y)&&x<(P[j]-P[i])*(y-P[i+1])/(P[j+1]-P[i+1])+P[i])c=!c;return c;};
/* 每個國家上色的半徑（度）：遊戲沒收錄的地區保持中性色 */
WM.near={tw:2.6,kr:4,jp:8,vn:5,sg:4,"in":10,au:18,us:18,ca:30,uk:6,de:6,br:18};
WM.init=function(){
  if(WM.cells)return;WM.W=Math.round((WM.R-WM.L)/WM.S);WM.H=Math.round((WM.T-WM.B)/WM.S);WM.cells=[];
  for(var j=0;j<WM.H;j++)for(var i=0;i<WM.W;i++){var x=WM.L+(i+.5)*WM.S,y=WM.T-(j+.5)*WM.S;if(!WM.poly.some(function(P){return WM.inP(P,x,y);}))continue;
    var b=null,bd=99;COUNTRY_KEYS.forEach(function(k){var C=COUNTRIES[k],d=Math.hypot((C.lon-x)*.8,C.lat-y);if(d<bd&&d<(WM.near[k]||6)){bd=d;b=k;}});WM.cells.push([i,j,b]);}
};
WM.xy=function(o){return [(o.lon-WM.L)/WM.S*WM.C,(WM.T-o.lat)/WM.S*WM.C];};
function cityOf(c,f,max){var l=CITY_KEYS.filter(function(k){return CITIES[k].c===c;}).map(function(k){return f(CITIES[k]);});return l.length?(max?Math.max:Math.min).apply(null,l):0;}
/* 各圖層：把國家算成 0～1 */
WM.LAYERS={
  mine:{name:"我的市場",hue:"green",f:function(c){var m=G.world[c];return c==="tw"?1:m?clamp(.35+m.users/2e6,.35,1):0;},t:function(c){var m=G.world[c];return c==="tw"?"總部":m?fmtNum(m.users)+" 人":"還沒進軍";}},
  size:{name:"市場規模",hue:"blue",f:function(c){return clamp(COUNTRIES[c].size/9,.08,1);},t:function(c){return "台灣的 "+COUNTRIES[c].size+" 倍";}},
  talent:{name:"人才",hue:"purple",f:function(c){return clamp((cityOf(c,function(x){return x.talent;},true)+3)/12,.05,1);},t:function(c){return "能力 "+(cityOf(c,function(x){return x.talent;},true)>=0?"+":"")+cityOf(c,function(x){return x.talent;},true);}},
  cost:{name:"成本",hue:"orange",f:function(c){return clamp(cityOf(c,function(x){return x.wage;},true)/2,.05,1);},t:function(c){return "薪資 ×"+cityOf(c,function(x){return x.wage;},true);}},
  risk:{name:"風險",hue:"red",f:function(c){return clamp((1-COUNTRIES[c].stab)*3,.05,1);},t:function(c){return "穩定度 "+pct(COUNTRIES[c].stab);}},
  comp:{name:"競爭",hue:"pink",f:function(c){return clamp((COUNTRIES[c].comp-4)/4,.05,1);},t:function(c){return "競爭 "+COUNTRIES[c].comp;}},
  sup:{name:"供應鏈",hue:"gold",f:function(c){return SUPPLIERS.some(function(s){return s.c===c;})?(supOf(G.sup.main).c===c?1:.55):0;},t:function(c){var s=SUPPLIERS.filter(function(x){return x.c===c;});return s.length?s.map(function(x){return x.name;}).join("、"):"沒有供應商";}}
};
WM.base=function(){
  WM.init();var L=WM.LAYERS[WM.layer],c=document.createElement("canvas"),g=c.getContext("2d"),q=WM.C,B=PX.PAL;c.width=WM.W*q;c.height=WM.H*q;
  g.fillStyle="#8fc3e6";g.fillRect(0,0,c.width,c.height);g.fillStyle="#a5d0ec";for(var j=0;j<WM.H;j+=3)for(var i=(j%2)*4;i<WM.W;i+=9)g.fillRect(i*q,j*q,q*2,1);
  var v={},P=L.hue==="red"?[0,"#e9aca0","#d0645a","#9a2f33"]:B[L.hue].length>3?B[L.hue]:B.purple;COUNTRY_KEYS.forEach(function(k){v[k]=L.f(k);});
  WM.cells.forEach(function(x){g.fillStyle="#5b8fb5";g.fillRect(x[0]*q,x[1]*q+2,q,q);});
  WM.cells.forEach(function(x){var a=x[2]?v[x[2]]:0;g.fillStyle=!a?"#d9d0b8":a<.25?mixHex(P[1],"#efe6cf",.45):a<.5?P[1]:a<.75?P[2]:P[3];g.fillRect(x[0]*q,x[1]*q,q,q);if((x[0]+x[1])%2===0){g.fillStyle="rgba(255,255,255,.12)";g.fillRect(x[0]*q,x[1]*q,q,1);}});
  return c;
};
WM.draw=function(cv,t){
  if(!WM.bk||WM.bkKey!==WM.layer+G.day){WM.bk=WM.base();WM.bkKey=WM.layer+G.day;}
  var g=cv.getContext("2d"),B=PX.PAL,hq=WM.xy(CITIES.taipei),s=2;if(cv.width!==WM.bk.width*s){cv.width=WM.bk.width*s;cv.height=WM.bk.height*s;}
  g.imageSmoothingEnabled=false;g.setTransform(s,0,0,s,0,0);g.drawImage(WM.bk,0,0);
  function dot(p,r,col){g.fillStyle=PX.EDGE;g.fillRect(Math.round(p[0])-r-1,Math.round(p[1])-r,2*r+2,2*r);g.fillRect(Math.round(p[0])-r,Math.round(p[1])-r-1,2*r,2*r+2);g.fillStyle=col;g.fillRect(Math.round(p[0])-r,Math.round(p[1])-r,2*r,2*r);}
  function route(p,col,ph){var n=Math.max(6,Math.round(Math.hypot(p[0]-hq[0],p[1]-hq[1])/5));for(var i=1;i<n;i++){var f=i/n;if((i+ph)%4>1)continue;g.fillStyle=col;g.fillRect(Math.round(hq[0]+(p[0]-hq[0])*f),Math.round(hq[1]+(p[1]-hq[1])*f-Math.sin(f*Math.PI)*Math.hypot(p[0]-hq[0],p[1]-hq[1])*.16),2,2);}}
  var ph=SETTINGS.calm?0:Math.floor((t||0)/220)%4;
  worldList().forEach(function(c){route(WM.xy(COUNTRIES[c]),"#ffffff",4-ph);});G.sites.forEach(function(x){route(WM.xy(CITIES[x.city]),B.gold[1],ph);});
  COUNTRY_KEYS.forEach(function(c){var m=c==="tw"||G.world[c];dot(WM.xy(COUNTRIES[c]),m?3:2,m?B.green[2]:"#fff7e3");});
  G.sites.forEach(function(x){dot(WM.xy(CITIES[x.city]),2,B.orange[2]);});dot(hq,4,B.gold[2]);
  if(G.gev&&G.gev.c&&COUNTRIES[G.gev.c]){var e=WM.xy(COUNTRIES[G.gev.c]);g.strokeStyle=B.red[0];g.lineWidth=2;g.strokeRect(e[0]-8,e[1]-8,16,16);}
  if(WM.sel){var p=WM.xy(COUNTRIES[WM.sel]);g.strokeStyle="#ffffff";g.lineWidth=2;g.strokeRect(Math.round(p[0])-7,Math.round(p[1])-7,14,14);g.strokeStyle=PX.EDGE;g.lineWidth=1;g.strokeRect(Math.round(p[0])-8.5,Math.round(p[1])-8.5,17,17);}
};
WM.pick=function(e,cv){var r=cv.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*WM.W*WM.C,y=(e.clientY-r.top)/r.height*WM.H*WM.C,b=null,d=26;COUNTRY_KEYS.forEach(function(k){var p=WM.xy(COUNTRIES[k]),q=Math.hypot(p[0]-x,p[1]-y);if(q<d){d=q;b=k;}});return b;};
function localTime(tz){var h=G.clock/60+tz-8;h=(h+48)%24;return h;}
/* 城市街景：依城市名固定長相，白天黑夜看當地時間 */
function skyline(city){
  var C=CITIES[city],K=COUNTRIES[C.c],h=localTime(K.tz),nt=h<6||h>=18.5,key="sky_"+city+nt+PX.seasonOf(),B=PX.PAL;if(PX.cache[key])return PX.cache[key];
  var c=document.createElement("canvas"),g=c.getContext("2d"),W=160,H=50,s=0;c.width=W;c.height=H;for(var i=0;i<city.length;i++)s=s*31+city.charCodeAt(i)>>>0;var r=PX.rng(s%9999+1);
  g.fillStyle=nt?"#2b3560":"#a5d5f0";g.fillRect(0,0,W,H);g.fillStyle=nt?"#fff7e3":"#ffffff";for(i=0;i<(nt?18:4);i++){var x=r()*W|0,y=r()*20|0;if(nt)g.fillRect(x,y,1,1);else{g.fillRect(x,y,14,3);g.fillRect(x+3,y-2,7,2);}}
  g.fillStyle=nt?"#f0e6b0":"#f7c948";g.fillRect(136,6,8,8);var hill=K.lat>45?B.grey[2]:B.leaf[3];g.fillStyle=nt?"#3b4570":hill;for(i=0;i<W;i+=2){var hh=8+Math.sin(i*.05+s%7)*5+Math.sin(i*.13)*2;g.fillRect(i,H-10-hh,2,hh+10);}
  for(x=2;x<W-6;){var w=8+(r()*9|0),bh=8+(r()*r()*28*(.6+C.innov)|0),hu=B[["blue","grey","orange","wood","purple","green"][(r()*6)|0]];g.fillStyle=PX.EDGE;g.fillRect(x-1,H-6-bh-1,w+2,bh+1);g.fillStyle=nt?hu[3]:hu[1];g.fillRect(x,H-6-bh,w,bh);g.fillStyle=nt?B.gold[1]:hu[3];for(var yy=H-3-bh;yy<H-8;yy+=4)for(var xx=x+2;xx<x+w-2;xx+=3)if(!nt||r()>.4)g.fillRect(xx,yy,1,2);x+=w+1+(r()*4|0);}
  g.fillStyle=nt?B.grey[5]:B.leaf[2];g.fillRect(0,H-6,W,6);return PX.cache[key]=c.toDataURL();
}

/* ---------- 分頁 ---------- */
PANELS.world=function(){
  var v=views("world",[["map","地圖"],["mk","市場"],["site","據點"]]),c=UI.view.world,l=worldList(),tot=G.fin.last.overseas||0;
  if(c==="site")return v+sitePanel();
  if(c==="mk")return v+card("海外市場",l.length?l.sort(function(a,b){return G.world[b].last-G.world[a].last;}).map(function(k){var m=G.world[k];return '<div class="item link" data-act="ctry" data-v="'+k+'"><span class="who"><b>'+COUNTRIES[k].name+'</b><small>'+ENTRY[m.mode].name+(m.wait>0?"・準備中 "+m.wait+" 天":"・"+fmtNum(m.users)+" 人")+'</small>'+pline("在地化",m.loc)+'</span><span class="price">'+fmtMoney(m.last)+'<br><small>上月</small></span></div>';}).join(""):sub("還沒有海外市場。"))+
    card("進軍新市場",(worldOpen()?"":sub(STAGES[5].name+"後才能進軍海外，可以先看看每個國家的特色。"))+COUNTRY_KEYS.filter(function(k){return k!=="tw"&&!G.world[k];}).map(function(k){return '<div class="item link" data-act="ctry" data-v="'+k+'"><span class="who"><b>'+COUNTRIES[k].name+'</b><small>規模 ×'+COUNTRIES[k].size+"・喜歡"+Object.keys(COUNTRIES[k].pref).filter(function(x){return COUNTRIES[k].pref[x]>1;}).slice(0,3).map(function(x){return CATS[x].name;}).join("、")+'</small></span></div>';}).join(""));
  return v+card("世界地圖",'<button class="mapbtn" data-act="map" aria-label="打開大地圖"><canvas id="miniMap"></canvas></button><div class="statline">'+stat2("海外市場",l.length)+stat2("據點",G.sites.length)+stat2("海外收入",pct(overseasShare()))+'</div><div class="btnrow">'+btn("打開大地圖","map","","")+btn("據點海報","posterW","","ghost")+'</div>')+
    card("全球營運",item("時區覆蓋 "+sunCover()+"/3",sunCover()>=3?"亞太、歐非、美洲接力，產出 +3%、客服 +10%":"在亞太、歐非、美洲都有據點，就能全天接力")+item("海外收入","上個月所有國家加總",fmtMoney(tot))+(worldOpen()?"":sub("升級為「"+STAGES[5].name+"」後可以進軍海外、開分公司。")));
};
ACT.map=function(){WM.sel=WM.sel||"jp";ctryDlg();};
ACT.ctry=function(k){if(k!=="tw"||UI.mapOn)WM.sel=k;ctryDlg();};
function ctryDlg(){
  if(UI.mapOn&&UI.dlgR){UI.dlgR();return;}
  UI.dlg("全球","世界地圖",function(){
    return '<div class="chip-row">'+Object.keys(WM.LAYERS).map(function(k){return '<button type="button" class="'+(WM.layer===k?"on":"")+'" data-act="layer" data-v="'+k+'">'+WM.LAYERS[k].name+'</button>';}).join("")+'</div><canvas id="bigMap" role="img" aria-label="世界地圖，下方清單可以選國家"></canvas>'+
      '<div class="chip-row ctry-row">'+COUNTRY_KEYS.map(function(k){return '<button type="button" class="'+(WM.sel===k?"on":"")+'" data-act="ctry" data-v="'+k+'">'+(G.world[k]?"● ":"")+COUNTRIES[k].name+'</button>';}).join("")+'</div>'+ctryInfo(WM.sel);
  },"",true);
  UI.mapOn=true;UI.dlgAfter=function(){var c=$("bigMap");if(!c)return;c.onclick=function(e){var k=WM.pick(e,c);if(k){WM.sel=k;UI.dlgR();}};WM.draw(c,0);};UI.dlgAfter();
}
ACT.layer=function(k){WM.layer=k;UI.dlgR();};
function ctryInfo(k){
  var K=COUNTRIES[k],m=G.world[k],L=WM.LAYERS[WM.layer],h=localTime(K.tz),cs=CITY_KEYS.filter(function(x){return CITIES[x].c===k;}),pf=Object.keys(K.pref);
  var o='<h2 class="dlg-h2">'+K.name+'<small>當地 '+fmtClock(h*60)+"・"+L.name+"："+L.t(k)+'</small></h2>'+(cs.length?'<img class="sky" alt="" src="'+skyline(cs[0])+'">':"")+
    sub("市場是台灣的 "+K.size+" 倍・競爭 "+K.comp+"・稅率 "+pct(K.tax)+"・穩定度 "+pct(K.stab)+"・匯率波動"+(K.fxv>.04?"大":K.fxv>.02?"中":"小")+"<br>常用付款："+K.pay+(pf.length?"<br>喜歡："+pf.filter(function(x){return K.pref[x]>1;}).map(function(x){return CATS[x].name;}).join("、")+(pf.some(function(x){return K.pref[x]<1;})?"；較冷門："+pf.filter(function(x){return K.pref[x]<1;}).map(function(x){return CATS[x].name;}).join("、"):""):""));
  if(k==="tw")return o+sub("這裡是公司的家鄉，本地收入算在「產品收入」。");
  if(m){
    o+='<div class="statline">'+stat2("使用者",fmtNum(m.users))+stat2("上月收入",fmtMoney(m.last))+stat2("目標",m.wait>0?"準備中":fmtNum(marketTarget(k).u))+'</div>'+pline("在地化",m.loc)+pline("當地品牌",m.brand)+sub("進入方式："+ENTRY[m.mode].name+"・每月支出 "+fmtMoney(ENTRY[m.mode].mon*(.6+K.size*.2))+"・匯率 "+(m.fx>=1?"+":"−")+Math.abs((m.fx-1)*100).toFixed(1)+"%")+
      '<div class="btnrow">'+btn(m.loc>=100?"在地化完成":"加強在地化 "+fmtMoney(locCost(k)),"loc",k,"sm",m.loc>=100||G.money<locCost(k))+pinBtn("c:"+k)+btn("退出市場","exitC",k,"ghost sm danger")+'</div><div class="mini strong">換一種經營方式</div>';
  }else o+='<div class="mini strong">怎麼進軍</div>';
  return o+Object.keys(ENTRY).filter(function(e){return !m||m.mode!==e;}).map(function(e){var E=ENTRY[e],b=entryBlock(k,e);return item(E.name,E.desc+"・每月 "+fmtMoney(E.mon*(.6+K.size*.2))+"・"+E.days+" 天"+(b?'<br><span class="bad-t">'+b+'</span>':""),btn(fmtMoney(entryCost(k,e)),"enter",k+":"+e,"sm",!!b));}).join("")+
    (cs.length?'<div class="mini strong">城市</div>'+cs.map(cityRow).join(""):"");
}
act("loc",localize,"在地化進度 +20","good");act("enter",function(v){var a=v.split(":");return enterMarket(a[0],a[1]);},"開始籌備了","deal");
ACT.exitC=function(k){confirmBox("退出"+COUNTRIES[k].name+"？","要付一些收尾費用，之後要重新進軍。",function(){exitMarket(k);UI.render();if(UI.dlgR)UI.dlgR();});};
/* 這個城市擅長的職位；旅宿只列自己請得到的 */
function cityGood(C){var l=C.clus.roles.filter(function(r){return !wdKey()||openRoles().indexOf(r)>=0;});return l.length?"・擅長"+l.map(function(r){return ROLES[r].name;}).join("、"):"";}
function cityRow(k){
  var C=CITIES[k],e=siteBlock(k);
  return '<div class="item"><span class="who"><b>'+C.name+' <span class="tag">'+C.type+'</span></b><small>人才 '+(C.talent>=0?"+":"")+C.talent+"・薪資 ×"+C.wage+"・租金 ×"+C.rent+cityGood(C)+"・"+C.fest+(e?'<br><span class="bad-t">'+e+'</span>':"")+'</small></span><span class="price">'+(k==="taipei"?"<small>總部</small>":btn("開據點 "+fmtMoney(siteCost(k)),"siteDlg",k,"sm",!!e))+'</span></div>';
}
ACT.siteDlg=function(k){UI.mapOn=false;UI.dlg("城市據點","在"+CITIES[k].name+"開哪種辦公室？",function(){var e=siteBlock(k);return '<img class="sky" alt="" src="'+skyline(k)+'">'+(e?sub(e,"bad-t"):sub("費用 "+fmtMoney(siteCost(k))+"，21 天後啟用。"))+Object.keys(SITE_TYPES).filter(function(t){return !wdKey()||IHSITE.indexOf(t)>=0;}).map(function(t){return item(SITE_TYPES[t].name,SITE_TYPES[t].desc,btn("選這個","openSite",k+":"+t,"sm",!!e));}).join("");});};
act("openSite",function(v){var a=v.split(":"),e=openSite(a[0],a[1]);if(!e){ACT.dlgX();UI.view.world="site";}return e;},"據點開始籌備","build");
function sitePanel(){
  return card("據點 "+G.sites.length+"/9",G.sites.length?G.sites.map(function(t){
    var C=CITIES[t.city],n=siteStaff(t.id),h=localTime(COUNTRIES[C.c].tz);
    return '<div class="proj"><img class="sky" alt="" src="'+skyline(t.city)+'"><div class="proj-head"><b>'+C.name+"・"+SITE_TYPES[t.type].name+" Lv"+t.lv+'</b></div>'+sub((t.build?"籌備中，還要 "+t.build+" 天":"員工 "+n.length+"/"+siteCap(t)+"・每月 "+fmtMoney(siteMonthly(t))+"・當地 "+fmtClock(h*60))+"<br>"+SITE_TYPES[t.type].desc)+
      (t.build?"":'<div class="btnrow">'+btn("自動派人","fillS",t.id,"sm",n.length>=siteCap(t))+btn("擴編","siteUp",t.id,"ghost sm",t.lv>=4)+btn("關閉","closeS",t.id,"ghost sm danger")+'</div>')+(n.length?sub("在這裡："+n.slice(0,12).map(function(s){return esc(s.name);}).join("、")+(n.length>12?" 等 "+n.length+" 人":"")):"")+'</div>';}).join(""):sub("還沒有分公司。"+STAGES[5].name+"可以在台灣其他城市開，"+STAGES[6].name+"可以到海外開。"))+
    card("開新據點",CITY_KEYS.filter(function(k){return k!=="taipei"&&!G.sites.some(function(t){return t.city===k;});}).map(cityRow).join(""));
}
ACT.fillS=function(v){var n=fillSite(+v);memoClear();toast(n?n+" 位同事出發了":"沒有適合外派的人");sfx(n?"good":"error");UI.render();};act("siteUp",function(v){return siteUp(+v);},"據點擴編了","build");
ACT.closeS=function(v){var t=siteById(+v);confirmBox("關閉"+CITIES[t.city].name+"據點？","員工會調回總部，士氣會下降。",function(){closeSite(+v);UI.render();});};
/* 地圖動畫：只在看得到時畫 */
setInterval(function(){if(!G||!G.started)return;var b=$("bigMap"),m=$("miniMap"),t=performance.now();if(b&&UI.mapOn)WM.draw(b,t);else if(m&&UI.tab==="world")WM.draw(m,t);},220);
