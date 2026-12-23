"use strict";
/* ================= 像素畫面：擴充內容 =================
   新職位與新房間的顏色、家具、裝飾品、樓層、主題、四季與天氣。只換畫面，不碰遊戲規則。
   在 pixel-ui.js 之後載入，沿用同一份色票與畫法。 */
Object.assign(PX.ROLE_HUE,{pm:"purple",ops:"leaf",res:"blue",hrs:"orange",data:"blue",cre:"pink",sec:"grey",law:"wood",fin:"gold",hwe:"green",scm:"orange",exe:"purple"});
Object.assign(PX.HUE,{pmroom:"purple",opsroom:"leaf",gym:"leaf",library:"wood",legal:"wood",finroom:"gold",datalab:"blue",seccenter:"grey",content:"pink",uxlab:"purple",classroom:"gold",clinic:"green",nursery:"orange",showroom:"blue",garden:"leaf",solar:"blue",livestudio:"purple",
  proto:"wood",hwtest:"green",warehouse:"wood",press:"orange",innolab:"blue",museum:"wood",datacenter:"grey",board:"gold",gops:"blue"});
Object.assign(PX.FLOOR,{pmroom:["tile","purple"],opsroom:["tile","leaf"],gym:["carpet","leaf"],library:["walnut"],legal:["walnut"],finroom:["tile","gold"],datalab:["tile","blue"],seccenter:["tile","grey"],content:["tile","pink"],uxlab:["carpet","purple"],classroom:["oak"],clinic:["tile","green"],
  nursery:["check","orange"],showroom:["tile","blue"],garden:["grass"],solar:["concrete"],livestudio:["walnut"],proto:["concrete"],hwtest:["tile","green"],warehouse:["concrete"],press:["carpet","orange"],innolab:["tile","blue"],museum:["walnut"],datacenter:["rack"],board:["walnut"],gops:["carpet","blue"]});

/* ---------- 裝飾品與新家具 ---------- */
PX.extra=function(k){
  var N=PX.PAL.grey,B=PX.PAL,W=B.wood,D=PX.DARKW,E=PX.EDGE,i,j;
  var DEF={
    trophy:[40,50,function(p){PX.block(p,1,6,38,8,34,D);p(4,17,32,12,"#d9ebf7");p(4,31,32,11,"#d9ebf7");[9,20,31].forEach(function(x){p(x-3,19,6,5,B.gold[2]);p(x-3,19,2,4,B.gold[0]);p(x-1,24,2,2,B.gold[3]);p(x-3,26,6,2,W[4]);p(x-2,33,5,5,B.gold[2]);p(x-3,39,7,2,W[4]);});p(18,1,5,5,B.gold[2]);p(18,1,2,4,B.gold[0]);p(16,6,9,2,B.gold[3]);}],
    poster:[34,48,function(p){p(4,40,3,7,W[4]);p(27,40,3,7,W[4]);p(1,1,32,40,W[3]);p(3,3,28,36,B.purple[0]);p(6,7,22,14,B.purple[2]);p(12,9,10,10,B.gold[1]);p(14,11,2,3,E);p(18,11,2,3,E);p(6,25,22,3,B.purple[3]);p(6,30,16,2,B.purple[1]);p(6,34,12,2,B.purple[1]);}],
    model:[34,46,function(p){PX.block(p,3,22,28,8,14,PX.WHITE);p(8,3,18,20,N[5]);p(10,5,14,15,B.blue[1]);p(10,5,14,3,B.blue[2]);p(12,10,5,5,N[0]);p(18,11,5,1,N[0]);p(18,13,4,1,N[0]);p(15,20,4,2,N[3]);}],
    neon:[52,40,function(p){p(6,28,3,11,N[4]);p(43,28,3,11,N[4]);p(1,3,50,26,N[6]);p(1,3,50,2,N[4]);p(6,8,3,14,B.pink[2]);p(6,8,10,3,B.pink[2]);p(6,14,8,3,B.pink[2]);p(20,8,3,14,B.blue[2]);p(20,19,9,3,B.blue[2]);p(34,8,12,3,B.gold[2]);p(39,8,3,14,B.gold[2]);p(7,9,1,12,N[0]);p(21,9,1,12,N[0]);p(40,9,1,12,N[0]);}],
    arcade:[32,54,function(p){p(2,4,28,48,B.purple[3]);p(2,4,3,48,B.purple[2]);p(4,1,24,7,B.gold[2]);p(4,1,24,2,B.gold[1]);p(6,10,20,16,N[6]);p(8,12,16,12,B.blue[3]);p(10,14,4,3,B.leaf[1]);p(16,17,4,3,B.red[0]);p(12,21,8,2,B.gold[1]);p(3,28,26,8,B.purple[1]);p(8,29,2,5,B.red[0]);p(15,31,3,2,B.gold[2]);p(20,31,3,2,B.leaf[2]);p(8,40,16,8,B.purple[4]||N[6]);p(13,42,6,3,B.gold[3]);}],
    whiteb:[64,44,function(p){p(8,34,3,9,N[4]);p(53,34,3,9,N[4]);p(1,1,62,34,N[3]);p(3,3,58,29,N[0]);p(7,7,14,2,B.blue[2]);p(7,11,20,1,N[3]);p(7,14,16,1,N[3]);p(7,17,18,1,N[3]);p(34,7,9,8,B.gold[1]);p(46,7,9,8,B.pink[1]);p(34,18,9,8,B.leaf[1]);p(46,18,9,8,B.blue[1]);p(20,31,20,2,N[2]);}],
    xmas:[44,68,function(p){p(19,54,6,10,W[4]);[[4,38,36],[8,26,28],[12,14,20],[16,6,12]].forEach(function(q){for(i=0;i<14;i++)p(q[0]+Math.round((13-i)*.45),q[1]+i+2,q[2]-Math.round((13-i)*.9),1,i%4?B.leaf[2]:B.leaf[3]);});[[12,46],[24,42],[32,48],[16,34],[27,30],[20,22]].forEach(function(q,n){p(q[0],q[1],3,3,[B.red[0],B.gold[2],B.blue[2]][n%3]);});p(20,1,4,6,B.gold[2]);p(18,3,8,2,B.gold[2]);p(15,60,14,6,B.red[0]);}],
    lantern:[30,46,function(p){p(14,1,2,6,E);p(10,6,10,3,B.gold[3]);p(6,9,18,20,B.red[0]);p(3,12,24,14,B.red[0]);p(6,12,3,14,"#ec7a6c");p(13,10,1,18,B.red[1]);p(19,10,1,18,B.red[1]);p(10,29,10,3,B.gold[3]);p(14,32,2,12,B.gold[2]);p(12,34,1,8,B.gold[2]);p(17,34,1,8,B.gold[2]);}],
    statue:[36,60,function(p){PX.block(p,3,42,30,6,10,PX.WHITE);p(13,18,10,18,N[3]);p(13,18,3,18,N[2]);p(11,36,14,7,N[4]);p(13,6,10,11,N[2]);p(13,6,3,9,N[1]);p(8,19,5,12,N[3]);p(23,10,4,14,N[3]);p(24,4,5,7,B.gold[2]);p(15,50,6,2,B.gold[2]);}],
    tread:[48,46,function(p){p(4,30,40,10,N[5]);p(6,31,36,6,N[4]);for(i=0;i<8;i++)p(8+i*4,31,1,6,N[5]);p(2,39,44,3,N[3]);p(38,8,4,24,N[4]);p(28,4,16,8,N[5]);p(30,5,10,4,B.leaf[1]);p(26,14,14,3,N[3]);}],
    weights:[52,34,function(p){PX.block(p,1,14,50,6,12,PX.DARKW);[6,20,34].forEach(function(x,n){var c=[B.red[0],B.blue[2],B.leaf[2]][n];p(x,6,4,9,c);p(x+8,6,4,9,c);p(x+4,9,4,3,N[4]);});p(6,26,40,2,N[4]);}],
    bed:[66,40,function(p){p(1,8,64,20,N[0]);p(1,8,64,2,N[1]);p(1,26,64,6,N[2]);p(4,11,14,12,B.blue[0]);p(20,10,44,16,B.green[1]);p(20,10,44,3,B.green[0]);p(20,23,44,3,B.green[2]);p(3,32,4,6,N[4]);p(58,32,4,6,N[4]);p(1,3,3,26,N[3]);}],
    toys:[46,34,function(p){p(2,18,12,12,B.red[0]);p(2,18,12,2,B.pink[1]);p(6,22,4,5,N[0]);p(16,18,12,12,B.blue[2]);p(16,18,12,2,B.blue[1]);p(20,22,4,5,N[0]);p(9,6,12,12,B.gold[2]);p(9,6,12,2,B.gold[1]);p(13,10,4,5,N[0]);p(32,17,10,12,B.leaf[2]);p(30,20,14,7,B.leaf[2]);p(33,18,4,3,B.leaf[1]);}],
    solar:[68,44,function(p){p(12,34,4,8,N[4]);p(52,34,4,8,N[4]);p(1,4,66,30,N[3]);p(3,6,62,26,B.blue[4]);for(i=0;i<5;i++)for(j=0;j<3;j++){p(4+i*12,7+j*8,11,7,B.blue[3]);p(4+i*12,7+j*8,11,1,B.blue[2]);p(5+i*12,8+j*8,3,1,B.blue[1]);}}],
    screen:[150,58,function(p){p(1,1,148,50,N[5]);p(4,4,142,42,N[6]);p(5,5,140,40,"#1d3a5f");[[14,12,26,9],[20,21,12,14],[56,10,30,8],[62,18,16,16],[88,12,34,12],[110,28,16,9]].forEach(function(q){p(q[0],q[1],q[2],q[3],B.green[2]);p(q[0]+2,q[1],q[2]-6,2,B.green[1]);});[[26,16],[68,14],[104,18],[118,32]].forEach(function(q){p(q[0],q[1],3,3,B.gold[2]);p(q[0]+1,q[1]-2,1,2,B.gold[1]);});p(30,51,6,6,N[4]);p(114,51,6,6,N[4]);}],
    podium:[34,42,function(p){PX.block(p,1,10,32,9,21,PX.DARKW);p(12,1,2,10,N[4]);p(10,1,6,3,N[5]);p(11,24,12,9,B.gold[2]);p(11,24,12,1,B.gold[1]);}]
  }[k];
  return DEF?PX.asset("extra_"+k,DEF[0],DEF[1],DEF[2]):PX.item("table");
};
PX.decoSprite=function(s){return s==="plant0"?PX.plant(0):s==="plant1"?PX.plant(1):s==="bin"?PX.bin():s==="sofa"?PX.item("sofa","pink"):["armchair","floorlamp","rack","cooler","vending"].indexOf(s)>=0?PX.item(s):PX.extra(s);};
/* 裝飾小圖（面板用） */
PX.decoImg=function(s){var c=PX.decoSprite(s),k="url_"+s;if(!PX.cache[k])PX.cache[k]=c.toDataURL();return '<img class="deco-img" alt="" src="'+PX.cache[k]+'" width="'+c.width+'" height="'+c.height+'">';};

/* ---------- 每種新房間的家具 ---------- */
PX.FURN2={
  gym:function(q){for(var i=0;i<Math.min(1+q.lv,Math.floor((q.R.w-20)/58));i++)q.add(PX.extra("tread"),q.R.x+38+i*58,q.R.y+62);q.add(PX.extra("weights"),q.mx,q.b-10);q.add(PX.plant(1),q.x1-20,q.b-6);},
  library:function(q){for(var i=0;i<Math.floor((q.R.w-8)/66);i++)q.add(PX.item("shelf"),q.R.x+38+i*66,q.R.y+46);q.add(PX.item("armchair"),q.R.x+34,q.b-10);q.add(PX.item("table"),q.mx,q.b-14);q.add(PX.item("floorlamp"),q.x1-26,q.b-10);},
  uxlab:function(q){q.add(PX.item("sofa","purple"),q.R.x+60,q.R.y+66);q.add(PX.item("table"),q.R.x+60,q.R.y+92);q.add(PX.item("camera"),q.x1-36,q.R.y+72);q.add(PX.extra("whiteb"),q.x1-50,q.b-8);},
  classroom:function(q){q.add(PX.extra("podium"),q.R.x+34,q.R.y+56);for(var j=0;j<Math.max(1,Math.floor((q.R.h-76)/44));j++){var y=q.R.y+96+j*44;q.add(PX.longTable(Math.round((q.R.w-90)/2)*2,12),q.mx+14,y);for(var n=0;n<4;n++)q.add(PX.seat("gold",1),q.R.x+72+n*((q.R.w-116)/3),y+18);}},
  clinic:function(q){q.add(PX.extra("bed"),q.R.x+44,q.R.y+58);if(q.R.w>180)q.add(PX.extra("bed"),q.R.x+124,q.R.y+58);q.add(PX.item("cabinet"),q.x1-20,q.R.y+46);q.add(PX.seat("green"),q.R.x+30,q.b-8);q.add(PX.seat("green"),q.R.x+58,q.b-8);q.add(PX.plant(1),q.x1-20,q.b-6);},
  nursery:function(q){q.add(PX.extra("toys"),q.R.x+44,q.R.y+58);q.add(PX.item("table"),q.mx+20,q.b-16);q.add(PX.seat("pink"),q.mx-10,q.b-20);q.add(PX.seat("blue"),q.mx+50,q.b-20);q.add(PX.item("rack"),q.x1-18,q.R.y+46);q.add(PX.item("armchair"),q.R.x+26,q.b-8);},
  showroom:function(q){for(var i=0;i<3;i++)q.add(PX.extra("model"),q.R.x+q.R.w*(i+1)/4,q.R.y+76);q.add(PX.extra("poster"),q.R.x+30,q.b-20);q.add(PX.extra("poster"),q.x1-30,q.b-20);q.add(PX.item("sofa","blue"),q.mx,q.b-10);q.add(PX.plant(0),q.x1-22,q.R.y+50);},
  garden:function(q){q.add(PX.item("tree2"),q.R.x+42,q.R.y+82);q.add(PX.item("bush"),q.x1-34,q.R.y+48);q.add(PX.item("hedge"),q.mx+10,q.b-8);q.add(PX.item("armchair"),q.x1-34,q.b-12);q.add(PX.item("flower","pink"),q.mx,q.R.y+56);q.add(PX.item("flower","gold"),q.mx+22,q.R.y+66);q.add(PX.item("flower"),q.mx-18,q.R.y+72);},
  solar:function(q){var c=Math.max(1,Math.floor((q.R.w-10)/76)),r=Math.max(1,Math.floor((q.R.h-20)/56));for(var j=0;j<r;j++)for(var i=0;i<c;i++)q.add(PX.extra("solar"),q.R.x+42+i*76,q.R.y+58+j*56);},
  livestudio:function(q){if(q.R.w>170)q.add(PX.item("backdrop"),q.mx,q.R.y+70);else q.add(PX.extra("neon"),q.mx,q.R.y+50);q.add(PX.item("armchair"),q.mx,q.R.y+92);q.add(PX.item("softbox"),q.R.x+24,q.b-16);q.add(PX.item("camera"),q.x1-28,q.b-10);},
  proto:function(q){q.add(PX.item("bench"),q.mx,q.R.y+50);q.add(PX.item("bench"),q.mx,q.b-14);q.add(PX.item("crate"),q.x1-22,q.b-4);},
  warehouse:function(q){for(var i=0;i<Math.floor((q.R.w-20)/68);i++)q.add(PX.item("shelf"),q.R.x+42+i*68,q.R.y+56);for(i=0;i<6;i++){q.add(PX.item(i%2?"crate":"carton"),q.R.x+36+i*((q.R.w-72)/5),q.b-14-(i%3)*18);if(q.lv>1&&i%2)q.add(PX.item("carton"),q.R.x+36+i*((q.R.w-72)/5),q.b-34-(i%3)*18);}},
  press:function(q){q.add(PX.item("backdrop"),q.mx,q.R.y+72);q.add(PX.extra("podium"),q.mx,q.R.y+96);q.add(PX.item("softbox"),q.R.x+30,q.R.y+100);q.add(PX.item("camera"),q.x1-34,q.R.y+110);for(var j=0;j<2;j++)for(var i=0;i<6;i++)q.add(PX.seat("orange",1),q.R.x+50+i*((q.R.w-100)/5),q.b-34+j*28);},
  innolab:function(q){q.add(PX.extra("whiteb"),q.R.x+50,q.R.y+58);q.add(PX.extra("whiteb"),q.x1-50,q.R.y+58);q.add(PX.item("bench"),q.mx,q.R.y+112);q.add(PX.item("sofa","blue"),q.R.x+60,q.b-10);q.add(PX.extra("model"),q.x1-44,q.b-12);q.add(PX.plant(1),q.x1-18,q.b-8);},
  museum:function(q){q.add(PX.extra("trophy"),q.R.x+36,q.R.y+60);q.add(PX.extra("statue"),q.mx,q.R.y+106);q.add(PX.extra("trophy"),q.x1-36,q.R.y+60);q.add(PX.extra("model"),q.R.x+54,q.b-14);q.add(PX.extra("poster"),q.x1-54,q.b-14);q.add(PX.plant(0),q.R.x+20,q.b-6);},
  datacenter:function(q){var n=Math.floor((q.R.w-20)/34);for(var j=0;j<Math.max(1,Math.floor((q.R.h-20)/86));j++)for(var i=0;i<n;i++)q.add(PX.server(0),q.R.x+24+i*34,q.R.y+76+j*86,{rack:i+j*3});},
  board:function(q){var w=Math.round((q.R.w-90)/2)*2,cy=q.R.y+q.R.h/2+20,n=5;for(var i=0;i<n;i++){var X=q.mx-w/2+w*(i+.5)/n;q.add(PX.seat("gold"),X,cy-14);q.add(PX.seat("gold",1),X,cy+34);}q.add(PX.longTable(w,30),q.mx,cy+18);q.add(PX.item("bosschair"),q.R.x+22,cy+16);q.add(PX.plant(0),q.x1-22,q.R.y+50);q.add(PX.plant(0),q.x1-22,q.b-6);},
  gops:function(q){q.add(PX.extra("screen"),q.mx,q.R.y+72);var w=Math.round((q.R.w-70)/2)*2;for(var j=0;j<2;j++){q.add(PX.longTable(w,16),q.mx,q.R.y+112+j*44);for(var i=0;i<5;i++)q.add(PX.seat("blue",1),q.mx-w/2+w*(i+.5)/5,q.R.y+132+j*44);}}
};
/* 新房間家具、玩家擺的裝飾、節慶布置：和人物一起依前後順序畫 */
PX.plusProps=function(add){
  floorKeys(curFloor()).forEach(function(k){
    var r=G.rooms[k];if(!r||PX.locked(k))return;var R=PX.roomRect(k),a=PX.area(k),q={add:add,R:R,x1:R.x+R.w,b:a.bot,mx:R.x+R.w/2,lv:r.build&&r.lv===0?1:r.lv};
    if(PX.FURN2[r.type])PX.FURN2[r.type](q);
    var P=[[q.x1-46,q.b-4],[R.x+58,q.b-4],[q.mx,q.b-2],[R.x+44,R.y+48],[q.x1-52,R.y+48],[q.mx+R.w*.22,q.b-2]];
    (G.decor[k]||[]).forEach(function(d,i){var D=DECO[d.id],w=P[i%P.length];if(D)add(PX.decoSprite(D.s),w[0],w[1]);});
  });
  var L=PX.roomRect("lobby");
  if(curFloor()===1&&G.month===12)add(PX.extra("xmas"),L.x+146,L.y+62);
  if(curFloor()===1&&G.month<=2)add(PX.extra("lantern"),L.x+146,L.y+44);
};
PX.plusFloor=function(c,p,wall){
  var B=PX.PAL;
  floorKeys(curFloor()).forEach(function(k){
    var r=G.rooms[k];if(!r||PX.locked(k))return;var R=PX.roomRect(k);
    if(r.type==="nursery")PX.roundRug(p,R.x+R.w*.4,R.y+R.h*.62,48,20,[B.pink[1],B.gold[1]]);
    if(r.type==="library"||r.type==="museum")PX.rug(p,R.x+R.w/2-60,R.y+R.h-62,120,46,[B.gold[2],B.red[0],B.red[1]]);
    if(r.type==="classroom")wall(PX.item("white"),R.x+R.w/2-42,R.y-16);
    if(r.type==="museum"||r.type==="board"){wall(PX.item("paint"),R.x+R.w/2-15,R.y-7);wall(PX.item("frame"),R.x+R.w/2+40,R.y-7);wall(PX.item("frame"),R.x+R.w/2-60,R.y-7);}
  });
};

/* ---------- 樓層、主題、四季 ---------- */
PX.SEASONS={
  spring:{grass:["#a9d67c","#8cc462","#76b150","#5f9b45","#447a38"],leaf:["#c9e59a","#93cc68","#6cb755","#4c9746","#326f3b"]},
  summer:{grass:["#a9d67c","#8cc462","#76b150","#5f9b45","#447a38"],leaf:null},
  autumn:{grass:["#d6cf86","#c2b768","#aba156","#8d8646","#6b6737"],leaf:["#f8bc8e","#f09a4e","#dd7a33","#b85a26","#7f3d1f"]},
  winter:{grass:["#ffffff","#eef3f8","#dde6ef","#bccbdb","#93a7bd"],leaf:["#ffffff","#e3edf3","#a9c7b8","#6f9f8c","#456f62"]}
};
PX.seasonOf=function(){var m=G.month||4;return m>=3&&m<=5?"spring":m>=6&&m<=8?"summer":m>=9&&m<=11?"autumn":"winter";};
PX.hall0=PX.WALLC.hall;
PX.beforeStatic=function(){
  var s=PX.seasonOf(),T=THEMES[G.theme];PX.WALLC.hall=T&&T.hall||PX.hall0;
  if(PX.season!==s){PX.season=s;PX.SC.grass=PX.SEASONS[s].grass;PX.leafPal=PX.SEASONS[s].leaf;["prop_tree","prop_tree2","prop_bush","prop_hedge"].forEach(function(k){delete PX.cache[k];});}
};
var _staticKey=staticKey;
staticKey=function(){return _staticKey()+"|"+G.name+G.color+"|"+curFloor()+"|"+G.floors+"|"+G.theme+"|"+PX.seasonOf()+(G.month===12?"x":G.month<=2?"l":"")+"|"+floorKeys(curFloor()).map(function(k){return (G.decor[k]||[]).map(function(d){return d.id;}).join(".");}).join(",");};
/* 二樓以上：窗外的地面加一層薄霧，看得出來在高處 */
var _outdoor=PX.outdoor;
PX.outdoor=function(c,p){_outdoor(c,p);if(curFloor()>1){c.fillStyle="rgba(217,235,247,"+(.3+curFloor()*.1)+")";c.fillRect(-PX.M,-PX.M,WORLD_W+PX.M*2,WORLD_H+PX.M*2);}};
/* 切換樓層：上班時間直接出現在座位上，不用全部重新走進來 */
UI.floor=1;
UI.setFloor=function(f){
  UI.floor=clamp(f,1,G.floors||1);OFF.people=[];OFF.sel=null;OFF.selP=null;OFF.pathCache={};OFF.staticKey="";syncStaffAgents();
  var end=HOURS[G.policy.hours].end;if(G.dow<5&&G.clock>WORK_START+15&&G.clock<end)OFF.people.forEach(function(p){if(p.kind!=="staff")return;var s=findStaff(p.sid),q=s&&present(s)&&(seatPos(s)||lobbyPoint());if(q){p.x=q.x*TS;p.y=q.y*TS;p.hidden=false;p.state="work";p.path=[];}});
  if(UI.floorBar)UI.floorBar();
};

/* ---------- 天氣：只畫在屋外 ---------- */
PX.drops=[];
PX.weather=function(c,dt){
  if(SETTINGS.calm||SETTINGS.low||!G.started||CAM.z<.3)return;
  var w=G.wx,snow=PX.season==="winter"&&w==="cold",rain=w==="rain"||w==="storm";if(!rain&&!snow&&w!=="wind"){PX.drops=[];return;}
  var n=w==="storm"?150:w==="wind"?16:90,z=CAM.z,x0=CAM.x-VIEW.w/2/z,y0=CAM.y-VIEW.h/2/z,W=VIEW.w/z,H=VIEW.h/z,r=PX.wrng||(PX.wrng=PX.rng(99));
  while(PX.drops.length<n)PX.drops.push([r(),r(),.6+r()*.6]);PX.drops.length=n;
  c.save();c.beginPath();c.rect(x0,y0,W,H);if(!UI.campus)c.rect(30,30,1412,965);c.clip("evenodd");
  c.fillStyle=snow?"#ffffff":w==="wind"?PX.PAL.orange[1]:"rgba(91,159,216,.75)";
  PX.drops.forEach(function(d){if(!G.paused){d[1]+=dt*d[2]*(snow?.12:w==="wind"?.05:1.1);d[0]+=dt*(snow?.02:w==="wind"?.16:.06);}if(d[1]>1){d[1]=0;d[0]=r();}if(d[0]>1)d[0]-=1;var x=Math.round(x0+d[0]*W),y=Math.round(y0+d[1]*H);if(snow)c.fillRect(x,y,3,3);else if(w==="wind")c.fillRect(x,y,5,3);else c.fillRect(x,y,2,10);});
  c.restore();
};

/* ---------- 新圖示 ---------- */
Object.assign(PX.ART,{
  globe:"B 5 1 6 1,B 3 2 10 1,B 2 3 12 2,B 1 5 14 6,B 2 11 12 2,B 3 13 10 1,B 5 14 6 1,G 4 3 5 3,G 3 5 4 3,G 9 7 4 4,G 10 5 3 2,G 5 10 3 3,b 4 2 4 1,b 2 5 1 3,g 4 3 3 1,g 9 7 2 1",
  search:"m 4 1 5 1,m 2 2 2 2,m 9 2 2 2,m 1 4 2 5,m 10 4 2 5,m 2 9 2 2,m 9 9 2 2,m 4 11 5 1,b 4 2 5 9,b 3 4 7 5,w 4 3 3 2,N 11 11 2 2,N 12 12 3 3",
  leaf:"G 8 1 7 3,G 5 3 10 5,G 3 6 10 5,G 3 10 6 3,g 9 2 5 1,g 6 4 6 1,g 4 7 4 1,N 1 13 3 2,N 4 11 2 2,N 7 8 2 2,N 10 5 2 2",
  shield:"B 2 2 12 7,B 3 9 10 2,B 4 11 8 2,B 6 13 4 2,b 2 2 6 2,b 2 4 2 5,w 7 4 2 7,w 5 6 6 2",
  scroll:"c 3 1 11 12,n 3 1 11 1,n 2 2 2 2,n 1 12 11 3,Y 1 13 10 1,d 5 4 7 1,d 5 6 7 1,d 5 8 5 1,r 10 9 2 3"
});
PX.ALIAS.group="staff";
Object.assign(PX.ICONS,{org:PX.ART.crown,world:PX.ART.globe,corp:PX.ART.tree,story:PX.ART.book});
ROOMS.garden.ic="leaf";
PX.HEAD=[[/^升級為|^公司階級/,"up"],[/^部門|^組織/,"tree"],[/^公司文化/,"heart"],[/^管理制度|^自動化/,"gear"],[/^顧問/,"bulb"],[/^客戶|^招標/,"brief"],[/^樓層|^搬動/,"office"],[/^佈置|^主題|^辦公室分數/,"sofa"],[/^世界地圖|^海外|^進軍/,"globe"],[/^據點/,"flag"],
  [/^品牌/,"star"],[/^對手/,"crown"],[/^法規|^資安|^隱私/,"shield"],[/^景氣|^時代|^全球/,"wind"],[/^供應/,"cart"],[/^專利|^產業標準/,"scroll"],[/^現金流|^財務健康/,"market"],[/^投資人|^股市|^股票/,"coin"],[/^子公司|^集團/,"tree"],[/^內部創業|^投資新創/,"spark"],[/^併購/,"cart"],[/^公司定位/,"flag"],
  [/^公司歷史|^紀念/,"book"],[/^角色/,"staff"],[/^年度目標|^劇本|^本週/,"goal"],[/^公司評分|^結局/,"trophy"],[/^校友/,"mail"],[/^產品組合/,"market"],[/^搜尋|^比較|^釘選/,"search"],[/^接班/,"crown"],[/^上架|^平台/,"cloud"]].concat(PX.HEAD);
