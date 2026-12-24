"use strict";
/* ================= 像素介面：上方控制列、右側面板、彈出視窗 =================
   只換外觀：外框、圖示、進度條格子。文字、數值、順序與按鈕行為都沿用 ui.js。
   在 pixel.js 之後載入；樣式在 css/pixel-ui.css。 */
PX.UI={paper:"#fff7e3",paper2:"#f8e9c8",honey:"#fde8b4",edge:PX.EDGE,line:"#dcbb84"};

/* ---------- 九宮格外框：一格 = 2px，四角兩階切角，右下硬影 ----------
   o: fill 底色, hi 上緣亮, lo 下緣暗, edge 描邊, shade 影子, down 按下（整塊往右下移一格、影子消失） */
PX.nine=function(name,o){
  var n=12,s=document.createElement("canvas"),c=s.getContext("2d"),x,y,d=o.down?1:0,m=n-1,edge=o.edge||PX.UI.edge;
  s.width=s.height=n*2;
  function q(a,b,col){if(col){c.fillStyle=col;c.fillRect(a*2,b*2,2,2);}}
  function has(a,b){if(a<0||b<0||a>=m||b>=m)return false;var e=Math.min(a,m-1-a),f=Math.min(b,m-1-b);return e+f>=2;}
  function rim(a,b){return has(a,b)&&!(has(a-1,b)&&has(a+1,b)&&has(a,b-1)&&has(a,b+1));}
  if(!d&&o.shade)for(y=0;y<m;y++)for(x=0;x<m;x++)if(has(x,y))q(x+1,y+1,o.shade);
  for(y=0;y<m;y++)for(x=0;x<m;x++){if(!has(x,y))continue;
    q(x+d,y+d,rim(x,y)?edge:rim(x,y-1)||rim(x-1,y)&&o.ring?o.hi:rim(x,y+1)||rim(x+1,y)&&o.ring?o.lo:o.fill);}
  document.documentElement.style.setProperty("--f-"+name,"url("+s.toDataURL()+")");
};
PX.frames=function(){
  var P=PX.PAL,U=PX.UI,W=P.wood,sh=W[2];
  // 卡片與底板
  PX.nine("card",{fill:U.paper,hi:"#ffffff",lo:U.line,shade:sh,ring:1});
  PX.nine("honey",{fill:U.honey,hi:"#fff6d8",lo:"#e8c074",shade:sh,ring:1});
  PX.nine("well",{fill:U.paper2,hi:U.line,lo:"#fffaf0",edge:W[3]});
  PX.nine("mint",{fill:P.leaf[0],hi:"#f3fae6",lo:P.leaf[1],edge:P.leaf[3]});
  PX.nine("wood",{fill:W[2],hi:"#e0b57c",lo:W[3],ring:1});
  PX.nine("field",{fill:"#ffffff",hi:"#e6d4ae",lo:"#ffffff"});
  PX.nine("dark",{fill:"#5a3a24",hi:"#7d5535",lo:"#452a18",shade:"rgba(47,30,20,.45)"});
  // 按鈕：一般 / 懸停 / 按下 / 停用
  function set(k,f,hi,lo,hf){
    PX.nine(k,{fill:f,hi:hi,lo:lo,shade:sh});PX.nine(k+"-h",{fill:hf,hi:hi,lo:lo,shade:W[3]});PX.nine(k+"-d",{fill:lo,hi:U.edge,lo:lo,down:1});
  }
  set("cream",U.paper,"#ffffff",W[1],"#ffe9ae");
  set("green",P.leaf[3],P.leaf[2],"#275a30","#2f8a4a");
  set("orange","#bf5420",P.orange[2],"#8f3c14","#d0601f");
  set("red","#fbe0d6","#fff3ee","#e5a596","#f6c3b3");
  PX.nine("on",{fill:"#f39a45",hi:P.orange[1],lo:"#cf6a22",down:1});
  PX.nine("on-h",{fill:"#f8ad5e",hi:P.orange[0],lo:"#cf6a22",down:1});
  PX.nine("off",{fill:"#eadcc0",hi:"#eadcc0",lo:"#eadcc0",edge:"#b89a6c"});
  // 紙紋
  var s=document.createElement("canvas"),c=s.getContext("2d"),r=PX.rng(77),i;s.width=s.height=128;
  c.fillStyle=U.paper2;c.fillRect(0,0,128,128);
  for(i=0;i<46;i++){c.fillStyle=i%2?"#f2dfb8":"#fdf2d8";c.fillRect(Math.floor(r()*62)*2,Math.floor(r()*64)*2,i%3?2:4,2);}
  document.documentElement.style.setProperty("--f-paper","url("+s.toDataURL()+")");
};

/* ---------- 圖示：16×16，格式同 PX.ICONS，另外自動加 1px 深棕描邊 ---------- */
Object.assign(PX.ICON_COL,{K:PX.PAL.grey[5],h:PX.PAL.pink[2],H:PX.PAL.pink[1],e:PX.EDGE,t:PX.PAL.wood[1]});
PX.ART=Object.assign({},PX.ICONS,{
  sun:"y 7 0 2 3,y 7 13 2 3,y 0 7 3 2,y 13 7 3 2,y 2 2 2 2,y 12 2 2 2,y 2 12 2 2,y 12 12 2 2,o 5 4 6 8,o 4 5 8 6,y 5 5 6 6,Y 5 5 3 2",
  cal:"w 1 3 14 12,r 1 3 14 4,R 1 6 14 1,K 4 1 2 4,K 10 1 2 4,o 3 9 2 2,m 7 9 2 2,m 11 9 2 2,m 3 12 2 2,m 7 12 2 2,m 11 12 2 2",
  folder:"n 1 3 6 3,y 1 5 14 9,Y 1 6 14 2,y 2 8 13 5,n 1 13 14 1,Y 2 4 4 1",
  bulb:"y 5 1 6 1,y 4 2 8 6,y 5 8 6 2,Y 5 2 3 4,w 5 3 2 2,o 7 6 2 4,m 6 10 4 1,d 6 11 4 1,m 6 12 4 1,d 7 13 2 1",
  mail:"w 1 3 14 11,m 1 13 14 1,r 1 3 2 2,r 3 5 2 2,r 5 7 2 2,r 7 8 2 2,r 9 7 2 2,r 11 5 2 2,r 13 3 2 2",
  brief:"N 5 2 6 1,N 5 3 1 2,N 10 3 1 2,n 1 5 14 9,t 1 5 14 1,N 1 9 14 1,N 1 13 14 1,y 7 8 2 3",
  clock:"n 5 1 6 1,n 3 2 10 1,n 2 3 12 2,n 1 5 14 6,n 2 11 12 2,n 3 13 10 1,n 5 14 6 1,w 5 3 6 1,w 4 4 8 1,w 3 5 10 6,w 4 11 8 1,w 5 12 6 1,k 7 4 2 5,k 9 7 3 2",
  heart:"r 2 3 4 1,r 10 3 4 1,r 1 4 14 4,r 2 8 12 2,r 4 10 8 2,r 6 12 4 1,r 7 13 2 1,H 3 4 2 2,R 11 8 3 1,R 9 10 3 1",
  up:"G 7 1 2 1,G 6 2 4 1,G 5 3 6 1,G 4 4 8 1,G 3 5 10 1,G 2 6 12 2,G 5 8 6 6,g 7 2 1 1,g 6 3 1 1,g 5 4 2 1,g 4 5 2 1,g 3 6 2 1,g 5 8 2 6",
  crown:"y 1 4 2 9,y 13 4 2 9,y 7 2 2 11,y 3 7 2 6,y 11 7 2 6,y 5 5 2 8,y 9 5 2 8,Y 2 8 12 1,n 1 12 14 2,r 7 9 2 2,B 4 9 1 2,B 11 9 1 2",
  land:"G 1 4 14 9,g 1 4 14 2,g 3 8 3 1,g 9 7 3 1,g 5 11 3 1,n 1 13 14 1,N 1 14 14 1,N 11 2 1 5,c 8 1 6 3",
  tree:"B 6 1 4 4,b 6 1 4 1,d 7 5 2 3,d 3 7 10 1,d 3 8 1 2,d 12 8 1 2,G 1 10 5 4,g 1 10 5 1,o 10 10 5 4,Y 10 10 5 1",
  bank:"m 7 1 2 1,m 5 2 6 1,m 3 3 10 1,m 1 4 14 2,w 2 6 3 6,w 7 6 2 6,w 11 6 3 6,d 4 6 1 6,d 8 6 1 6,d 13 6 1 6,m 1 12 14 2,d 1 14 14 1",
  trophy:"y 4 1 8 6,y 5 7 6 2,y 1 2 3 1,y 1 3 1 3,y 2 6 2 1,y 12 2 3 1,y 14 3 1 3,y 12 6 2 1,Y 5 2 2 5,n 7 9 2 3,N 4 12 8 3,n 4 12 8 1",
  news:"w 1 2 12 12,m 13 5 2 9,k 3 4 8 2,B 3 7 4 4,d 8 7 3 1,d 8 9 3 1,d 8 11 3 1,d 3 12 8 1",
  flag:"N 3 1 2 14,r 5 2 9 7,R 5 8 9 1,H 5 2 9 1,w 8 4 3 3",
  book:"B 2 1 12 13,b 2 1 12 1,K 2 1 2 13,w 6 3 6 4,d 7 4 4 1,w 3 13 11 1,B 2 14 12 1,y 10 8 2 5",
  card:"w 1 3 14 11,b 1 3 14 2,m 1 13 14 1,s 3 6 4 3,B 3 9 4 3,d 9 7 4 1,d 9 9 4 1,d 9 11 3 1",
  star:"y 7 1 2 3,y 6 4 4 2,y 1 6 14 2,y 2 8 12 1,y 3 9 10 2,y 3 11 4 2,y 9 11 4 2,y 2 13 3 1,y 11 13 3 1,Y 7 3 1 3,Y 3 6 5 1",
  wind:"N 2 1 2 14,o 4 2 3 6,w 7 3 3 5,o 10 3 3 4,o 13 4 1 2,Y 4 2 3 1,n 1 14 4 1",
  gear:"w 7 1 2 14,w 1 7 14 2,w 3 3 2 2,w 11 3 2 2,w 3 11 2 2,w 11 11 2 2,w 5 4 6 8,w 4 5 8 6,m 5 11 6 1,m 11 5 1 6,m 7 14 2 1,m 14 7 1 2,m 12 12 1 1,B 6 7 4 2,B 7 6 2 4",
  pen:"H 12 1 2 1,h 11 2 4 2,m 9 3 3 3,k 8 4 3 3,k 7 5 3 3,k 6 6 3 3,k 5 7 3 3,k 4 8 3 3,K 9 4 1 1,K 7 6 1 1,K 5 8 1 1,s 3 10 3 2,s 2 12 2 1,k 1 13 2 2",
  code:"K 1 2 14 10,B 2 3 12 8,w 4 5 2 1,w 3 6 2 2,w 4 8 2 1,w 10 5 2 1,w 11 6 2 2,w 10 8 2 1,Y 8 4 1 2,Y 7 6 1 3,m 6 12 4 1,d 4 13 8 1",
  mega:"o 1 6 3 5,o 4 5 3 7,o 7 4 3 9,o 10 2 2 13,Y 4 5 3 1,Y 7 4 3 1,w 12 1 2 14,N 4 12 3 3",
  headset:"K 4 1 8 2,K 2 3 3 3,K 11 3 3 3,G 1 6 4 6,G 11 6 4 6,g 1 6 2 4,g 11 6 2 4,K 12 12 2 2,K 8 13 5 2,r 7 13 2 2",
  desk:"K 4 1 9 6,B 5 2 7 4,d 8 7 1 1,n 1 8 14 3,t 1 8 14 1,N 2 11 2 4,N 12 11 2 4",
  meeting:"n 3 5 10 6,t 3 5 10 1,N 3 10 10 1,P 3 1 3 3,P 10 1 3 3,P 3 12 3 3,P 10 12 3 3,w 5 7 2 2,w 9 7 2 2",
  coffee:"w 2 6 9 8,m 2 13 9 1,w 11 7 3 1,w 13 8 1 3,w 11 11 3 1,N 3 6 7 2,m 4 1 1 4,m 8 1 1 4,o 4 9 5 2",
  sofa:"G 3 3 10 6,g 3 3 10 1,G 1 6 3 7,G 12 6 3 7,g 1 6 3 1,g 12 6 3 1,g 4 9 8 2,G 4 11 8 2,N 2 13 2 2,N 12 13 2 2",
  server:"d 2 1 12 6,d 2 9 12 6,m 2 1 12 1,m 2 9 12 1,g 4 4 2 1,o 7 4 1 1,K 10 3 3 2,g 4 12 2 1,o 7 12 1 1,K 10 11 3 2",
  camera:"K 5 2 6 2,K 1 4 14 10,d 1 4 14 2,w 6 6 4 6,w 5 7 6 4,B 6 7 4 4,b 6 7 2 2,r 12 7 2 1",
  food:"m 7 2 2 2,m 5 4 6 1,m 3 5 10 2,m 2 7 12 4,w 4 6 4 2,d 1 11 14 2,n 2 13 12 1",
  phone:"K 4 1 8 14,b 5 3 6 9,B 5 8 6 4,w 6 4 2 2,m 7 13 2 1",
  game:"P 3 4 10 3,P 1 6 14 5,P 1 11 4 3,P 11 11 4 3,p 3 4 10 1,w 4 6 1 3,w 3 7 3 1,y 11 6 1 1,r 12 8 1 1",
  cart:"N 1 2 3 1,N 3 3 1 7,B 4 4 11 4,b 4 4 11 1,B 5 8 9 2,N 4 11 10 1,K 5 13 2 2,K 11 13 2 2",
  chat:"w 1 2 14 9,w 3 11 4 3,m 1 10 14 1,B 4 6 2 2,B 7 6 2 2,B 10 6 2 2",
  cloud:"b 5 3 6 3,b 3 5 10 3,b 1 7 14 5,b 2 12 12 1,w 5 4 4 2,w 3 7 3 2,B 2 11 12 1",
  chip:"d 4 1 2 14,d 7 1 2 14,d 10 1 2 14,d 1 4 14 2,d 1 7 14 2,d 1 10 14 2,G 3 3 10 10,g 3 3 10 1,K 6 6 4 4",
  spark:"p 6 1 2 12,p 1 6 12 2,p 4 4 6 6,w 6 5 2 4,w 5 6 4 2,y 12 10 2 5,y 11 12 4 1",
  lock:"d 5 1 6 2,d 4 2 2 6,d 10 2 2 6,y 2 7 12 8,Y 2 7 12 1,n 2 14 12 1,k 7 9 2 4",
  plus:"n 6 1 4 14,n 1 6 14 4",
  coin:"y 5 1 6 1,y 3 2 10 2,y 2 4 12 8,y 3 12 10 2,y 5 14 6 1,Y 5 2 5 1,Y 3 4 2 6,n 11 4 2 8,n 6 13 6 1,o 7 4 2 8,Y 9 5 1 6",
  check:"G 12 3 3 3,G 10 5 3 3,G 8 7 3 3,G 6 9 3 3,G 4 9 3 3,G 2 7 3 3,g 12 3 2 1,g 2 7 2 1"
});
PX.ALIAS={people:"staff",money:"money",flask:"lab",box:"prod",project:"proj",chart:"market",target:"goal",logo:"sun",tech:"gear",des:"pen",mkt:"mega",sup:"headset",sal:"brief"};
/* 合併成一段 SVG。viewBox 18×18：四周各留 1 格給描邊 */
PX.svg=function(k,attr){
  var key="svg_"+k;
  if(!PX.cache[key]){
    var g={},out="";
    PX.ART[k].split(",").forEach(function(q){q=q.split(" ");var x=+q[1],y=+q[2];for(var j=0;j<+q[4];j++)for(var i=0;i<+q[3];i++)g[(x+i)+","+(y+j)]=PX.ICON_COL[q[0]];});
    for(var y=-1;y<17;y++)for(var x=-1;x<17;x++){
      var c=g[x+","+y]||(g[(x-1)+","+y]||g[(x+1)+","+y]||g[x+","+(y-1)]||g[x+","+(y+1)]?PX.EDGE:"");if(!c)continue;
      var w=1;while(x+w<17&&(g[(x+w)+","+y]||(g[(x+w-1)+","+y]||g[(x+w+1)+","+y]||g[(x+w)+","+(y-1)]||g[(x+w)+","+(y+1)]?PX.EDGE:""))===c)w++;
      out+='<rect x="'+(x+1)+'" y="'+(y+1)+'" width="'+w+'" height="1" fill="'+c+'"/>';x+=w-1;}
    PX.cache[key]=out;
  }
  return '<svg '+(attr||"")+' viewBox="0 0 18 18" shape-rendering="crispEdges" aria-hidden="true">'+PX.cache[key]+'</svg>';
};
PX.ui=function(k,cls){return PX.svg(k,'class="px-i'+(cls?" "+cls:"")+'"');};
/* 單色小符號（控制列用）：每列一個字串，做成 CSS 變數 */
PX.glyph=function(name,rows,col){
  var r="";rows.forEach(function(l,y){for(var x=0;x<l.length;x++)if(l[x]!==" ")r+='<rect x="'+x+'" y="'+y+'" width="1" height="1" fill="'+(l[x]==="g"?PX.PAL.leaf[2]:col)+'"/>';});
  document.documentElement.style.setProperty("--g-"+name,'url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+rows[0].length+' '+rows.length+'" shape-rendering="crispEdges">'+r+'</svg>')+'")');
};
PX.glyphs=function(){
  var e=PX.EDGE;
  PX.glyph("pause",["        "," ##  ## "," ##  ## "," ##  ## "," ##  ## "," ##  ## "," ##  ## ","        "],e);
  PX.glyph("play",[" ##     "," ####   "," ##### "+" "," #######"," #######"," ###### "," ####   "," ##     "],e);
  PX.glyph("skip",["#   #   ","##  ##  ","### ### ","########","########","### ### ","##  ##  ","#   #   "],"#fff7e3");
  PX.glyph("sound",["   ##   # ","  #g# #  #"," #gg#  # #","##gg#  # #","##gg#  # #"," #gg#  # #","  #g# #  #","   ##   # "],e);
  PX.glyph("mute",["   ##     ","  # #     "," #  # #  #","##  #  ## ","##  #  ## "," #  # #  #","  # #     ","   ##     "],e);
  PX.glyph("menu",["        ","########","        ","########","        ","########","        ","        "],e);
  PX.glyph("add",["        ","   ##   ","   ##   "," ###### "," ###### ","   ##   ","   ##   ","        "],"#fff7e3");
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
  var init0=UI.init,hud0=UI.hud,icon0=icon,home0=PANELS.home;
  icon=function(k,cls){var a=PX.ALIAS[k]||k,h=PX.ART[a]?PX.ui(a):icon0(k,cls);return cls&&PX.ART[a]?h.replace('class="px-i"','class="px-i '+cls+'"'):h;};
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
