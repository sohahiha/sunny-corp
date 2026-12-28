"use strict";
/* ================= 像素介面：上方控制列、右側面板、彈出視窗 =================
   只換外觀：外框、圖示、進度條格子。文字、數值、順序與按鈕行為都沿用 ui.js。
   在 pixel.js 之後載入；樣式在 css/pixel-ui.css。 */
PX.UI={ink:"#22323f",paper:"#f7f9f8",line:"#c3cdd3"};

/* ---------- 九宮格外框：一格 = 2px，四角各缺一格，沒有影子 ----------
   o: fill 底色, hi 上緣亮, lo 下緣暗, edge 描邊 */
PX.nine=function(name,o){
  var n=12,m=n-1,s=document.createElement("canvas"),c=s.getContext("2d");s.width=s.height=n*2;
  function q(x,y,w,h,col){c.fillStyle=col;c.fillRect(x*2,y*2,w*2,h*2);}
  q(1,0,n-2,n,o.edge||PX.UI.ink);q(0,1,n,n-2,o.edge||PX.UI.ink);
  q(1,1,n-2,n-2,o.fill);q(1,1,n-2,1,o.hi);q(1,m-1,n-2,1,o.lo);
  document.documentElement.style.setProperty("--f-"+name,"url("+s.toDataURL()+")");
};
PX.frames=function(){
  // 按鈕：一般 / 懸停 / 按下
  function set(k,f,hi,lo,hf,edge){
    PX.nine(k,{fill:f,hi:hi,lo:lo,edge:edge});PX.nine(k+"-h",{fill:hf,hi:hi,lo:lo,edge:edge});PX.nine(k+"-d",{fill:lo,hi:lo,lo:lo,edge:edge});
  }
  set("cream","#ffffff","#ffffff","#c9d3d9","#e6eff4");
  set("green","#2f7a4c","#4c9a68","#20593a","#37895a");
  set("orange","#f0c030","#f9dc7c","#c8921a","#f7cf52");
  set("red","#fbe3df","#fdf1ef","#e2aaa2","#f6cdc6");
  set("bar","#34495a","#48606f","#283a48","#425a6d","#14202a");
  PX.nine("on",{fill:"#f0c030",hi:"#c8921a",lo:"#f9dc7c"});
  PX.nine("on-h",{fill:"#f7cf52",hi:"#c8921a",lo:"#f9dc7c"});
  PX.nine("off",{fill:"#dfe5e8",hi:"#dfe5e8",lo:"#dfe5e8",edge:"#a3b0b8"});
  PX.nine("field",{fill:"#ffffff",hi:"#d5dde2",lo:"#ffffff"});
};

/* ---------- 圖示：現成素材 js/data-icon.js（tools/icon-pack.py 產生），這裡只負責上色 ---------- */
PX.ALIAS={people:"staff",money:"money",flask:"lab",box:"prod",project:"proj",chart:"market",target:"goal",logo:"sun",tech:"gear",des:"pen",mkt:"mega",sup:"headset",sal:"brief"};
/* 圖示是一張 16×16 的圖，做成 SVG。上色的格子如果下面就是外框，用深一點的顏色，看起來有厚度 */
PX.svg=function(k,attr){
  k=ICN[k]?k:ICN[PX.ALIAS[k]]?PX.ALIAS[k]:"star";var key="svg_"+k;
  if(!PX.cache[key]){
    var o=ICN[k],ink=PX.UI.ink,lo=PX.tone(o[0]).lo,g=[],out="",x,y,w,c;
    for(y=0;y<16;y++){var v=parseInt(o[1].substr(y*8,8),16);g[y]=[];for(x=15;x>=0;x--){g[y][x]=v%4;v=Math.floor(v/4);}}
    function col(x,y){return g[y][x]===1?ink:g[y][x]===2?y<15&&g[y+1][x]!==2&&y>7?lo:o[0]:"";}
    for(y=0;y<16;y++)for(x=0;x<16;x+=w){w=1;c=col(x,y);while(x+w<16&&col(x+w,y)===c)w++;if(c)out+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="1" fill="'+c+'"/>';}
    PX.cache[key]=out;
  }
  return '<svg '+(attr||"")+' viewBox="-1 -1 18 18" shape-rendering="crispEdges" aria-hidden="true">'+PX.cache[key]+'</svg>';
};
PX.ui=function(k,cls){return PX.svg(k,'class="px-i'+(cls?" "+cls:"")+'"');};
/* 單色小符號（控制列用）：每列一個字串，做成 CSS 變數 */
PX.glyph=function(name,rows,col){
  var r="";rows.forEach(function(l,y){for(var x=0;x<l.length;x++)if(l[x]!==" ")r+='<rect x="'+x+'" y="'+y+'" width="1" height="1" fill="'+(l[x]==="g"?PX.PAL.leaf[2]:col)+'"/>';});
  document.documentElement.style.setProperty("--g-"+name,'url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+rows[0].length+' '+rows.length+'" shape-rendering="crispEdges">'+r+'</svg>')+'")');
};
PX.glyphs=function(){
  var e="#e8eef2",d=PX.UI.ink;
  PX.glyph("pause",["        "," ##  ## "," ##  ## "," ##  ## "," ##  ## "," ##  ## "," ##  ## ","        "],e);
  PX.glyph("play",[" ##     "," ####   "," ##### "+" "," #######"," #######"," ###### "," ####   "," ##     "],d);
  PX.glyph("skip",["#   #   ","##  ##  ","### ### ","########","########","### ### ","##  ##  ","#   #   "],d);
  PX.glyph("sound",["   ##   # ","  #g# #  #"," #gg#  # #","##gg#  # #","##gg#  # #"," #gg#  # #","  #g# #  #","   ##   # "],e);
  PX.glyph("mute",["   ##     ","  # #     "," #  # #  #","##  #  ## ","##  #  ## "," #  # #  #","  # #     ","   ##     "],e);
  PX.glyph("menu",["        ","########","        ","########","        ","########","        ","        "],e);
  PX.glyph("add",["        ","   ##   ","   ##   "," ###### "," ###### ","   ##   ","   ##   ","        "],"#f3f8fc");
};

/* ---------- 區塊標題 → 圖示 ---------- */
PX.HEAD=[[/^今天|^這個月/,"cal"],[/^進行中的專案/,"folder"],[/^經營建議/,"bulb"],[/^季度任務/,"goal"],[/^最近消息/,"mail"],[/^外包案/,"brief"],
  [/^產品總覽|^上架中|^各類產品/,"prod"],[/^已下架/,"folder"],[/^團隊/,"staff"],[/^應徵者/,"card"],[/^上班時間/,"clock"],[/^員工福利/,"heart"],
  [/^升級為/,"up"],[/^上市集團/,"crown"],[/^房間/,"office"],[/^研發/,"lab"],[/^科技樹/,"tree"],[/^每月收支/,"market"],[/^上個月帳目|^公司紀錄/,"book"],
  [/^銀行/,"bank"],[/^股份/,"coin"],[/^市場風向/,"wind"],[/^業界估值|^成就/,"trophy"],[/^業界新聞/,"news"],[/^上市之路/,"flag"]];
card=function(title,body,extra){
  var h=PX.HEAD.filter(function(q){return q[0].test(title);})[0],k=h?h[1]:"star";
  return '<div class="card'+(extra?" "+extra:"")+(k==="goal"?" goal-card":"")+'"><h2>'+PX.ui(k)+'<span>'+title+'</span></h2>'+body+'</div>';
};

/* ---------- 分段進度條 ----------
   目標是 2～10 的整數時，一格就是 1；其餘固定 12 格。亮滿的格子＝已完成，淺色格＝這一格還沒滿。 */
PX.BAR={good:"leaf",mid:"gold",bad:"red",info:"blue"};
bar=function(v,max,color){
  var m=/--bar-(\w+)/.exec(color||"--bar-info"),t,R;
  if(m){R=PX.PAL[PX.BAR[m[1]]];t=m[1]==="bad"?{hi:"#f0968b",b:R[0],lo:R[1]}:{hi:R[1],b:R[2],lo:R[3]};}else t=PX.tone(color);
  var n=max>=2&&max<=10&&max%1===0&&v%1===0?max:12,f=clamp(v/max,0,1)*n+1e-6,on=Math.floor(f),h="";
  for(var i=0;i<n;i++)h+=i<on?'<i class="f"></i>':i===on&&f-on>.02?'<i class="h"></i>':"<i></i>";
  return '<div class="bar seg-bar" style="--c:'+t.b+';--h:'+t.hi+';--l:'+t.lo+'">'+h+'</div>';
};

/* ---------- 掛上去 ---------- */
(function(){
  var init0=UI.init,hud0=UI.hud,home0=PANELS.home;
  PANELS.home=function(){
    return home0().replace(/(<span class="tag" style="[^"]*">)(技術|設計|行銷|服務|業績|施工|經紀|模型|現場) /g,function(_,a,n){
      var k=Object.keys(OUT_NAME).filter(function(q){return OUT_NAME[q]===n;})[0];return a+PX.ui(PX.ALIAS[k])+n+" ";})
      .replace(/<span class="price">/g,'<span class="price">'+PX.ui("coin","s"))
      .replace("一切順利！</p>","一切順利！"+PX.ui("check","s")+"</p>");
  };
  UI.hud=function(){
    hud0();if(!G)return;
    var m=$("brandMark");m.innerHTML=PX.ui("sun");
    $("btnSound").classList.toggle("mute",!G.sound);$("btnSkip").classList.toggle("on",!!MAIN.skip);
  };
  UI.init=function(){PX.frames();PX.glyphs();init0();document.body.classList.add("px-ui");};
})();
