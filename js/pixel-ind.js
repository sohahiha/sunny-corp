"use strict";
/* ================= 像素畫面：旅宿、餐飲、農場的房間、家具、作物、制服 =================
   畫法和 pixel-furn.js、pixel-new4.js 一樣：全部程式畫、沒有圖檔，光從左上來、描邊 PX.EDGE、一格 32 像素。
   會隨營業改變的有兩種：客房的床（鋪好、睡人、還沒打掃）和田裡的作物（種下到成熟），變了就在 staticKey 記一筆，場景會重畫。 */
Object.assign(PX.HUE,{ihall:"gold",guest:"blue",linen:"green",laundry:"blue",bfroom:"orange",fixroom:"grey",gift:"pink",spa:"green",banq:"purple",
  kitch:"grey",dining:"orange",bbar:"wood",fcold:"blue",washr:"green",takeo:"gold",waita:"wood",rdkit:"purple",ckit:"grey",
  nursr:"leaf",ghouse:"green",barn:"wood",packr:"orange",coldw:"blue",stall:"gold",agtour:"leaf",procs:"orange"});
Object.assign(PX.FLOOR,{ihall:["marble"],guest:["oak"],linen:["tile","green"],laundry:["tile","blue"],bfroom:["check","orange"],fixroom:["concrete"],gift:["oak"],spa:["eco"],banq:["carpet","red2"],
  kitch:["tile","grey"],dining:["walnut"],bbar:["check","gold"],fcold:["tile","blue"],washr:["tile","green"],takeo:["check","gold"],waita:["oak"],rdkit:["tile","purple"],ckit:["tile","grey"],
  nursr:["check","green"],ghouse:["concrete"],barn:["concrete"],packr:["concrete"],coldw:["tile","blue"],stall:["oak"],agtour:["eco"],procs:["tile","orange"]});
Object.assign(PX.ART,{
  tool:"m 2 2 3 2,m 1 4 2 3,m 5 4 2 3,m 2 6 5 2,m 5 7 3 3,k 7 9 3 3,k 9 11 3 3,k 11 13 3 2,d 2 2 2 1,y 11 2 3 3,y 9 5 3 2,Y 13 4 1 2",
  moon:"y 6 1 5 2,y 4 3 5 2,y 3 5 5 6,y 4 11 5 2,y 6 13 6 1,y 9 11 4 2,Y 4 9 3 3,Y 6 12 4 1,w 12 3 1 3,w 11 4 3 1",
  drop:"B 7 1 2 3,B 6 4 4 2,B 5 6 6 2,B 4 8 8 4,B 5 12 6 2,b 6 6 1 4,b 5 8 1 3,w 5 9 1 1",
  gift:"r 2 6 12 8,R 2 13 12 1,y 7 5 2 9,r 1 4 14 3,y 7 4 2 3,y 4 1 3 2,y 9 1 3 2,y 6 3 4 1",
  map:"g 1 3 4 11,w 5 2 5 11,g 10 3 5 11,G 1 13 4 1,d 5 12 5 1,G 10 13 5 1,r 6 5 1 1,r 7 6 1 1,r 8 7 1 1,r 11 6 2 2,B 2 7 2 3"
});
Object.assign(PX.ALIAS,{calendar:"cal"});
(function(){var ok=PX.svg;PX.svg=function(k,a){return ok(PX.ART[k]?k:PX.ALIAS[k]&&PX.ART[PX.ALIAS[k]]?PX.ALIAS[k]:"star",a);};})();

/* ================= 家具 ================= */
(function(){
  var ST=[PX.PAL.grey[0],PX.PAL.grey[1],PX.PAL.grey[2],PX.PAL.grey[4]];      // 不鏽鋼
  function plate(p,x,y,N,c){p(x,y,8,4,N[0]);p(x,y+3,8,1,N[2]);p(x+2,y,4,2,c);}
  function sign(p,N,B,W,c,lo){p(8,36,4,20,W[3]);p(50,36,4,20,W[3]);p(8,36,1,20,W[2]);p(50,36,1,20,W[2]);p(1,5,60,33,W[4]);p(1,5,60,2,W[2]);p(4,8,54,27,c);p(4,8,54,2,W[0]);p(4,33,54,2,lo);p(5,55,10,2,W[4]);p(47,55,10,2,W[4]);}
  Object.assign(PX.FI,{
    /* ---------- 旅宿 ---------- */
    recdesk:[62,48,function(p,N,B,W){                                // 深色木櫃台：螢幕、呼叫鈴、小花瓶
      PX.block(p,1,17,60,11,19,PX.DARKW);p(3,19,56,1,"#b57a48");p(4,31,54,2,B.gold[2]);[7,25,43].forEach(function(x){p(x,35,12,9,PX.DARKW[0]);p(x,35,12,1,"#b57a48");p(x,43,12,1,PX.DARKW[3]);});p(28,37,6,5,B.gold[2]);p(30,38,2,3,B.gold[0]);
      p(6,6,17,13,N[5]);p(6,6,17,1,N[3]);p(8,8,13,8,N[6]);p(12,19,5,2,N[4]);p(9,10,5,1,N[4]);
      p(33,20,9,2,N[4]);p(34,16,7,4,B.gold[2]);p(34,16,2,3,B.gold[0]);p(37,14,1,2,B.gold[3]);
      p(50,13,5,9,B.blue[1]);p(50,13,1,9,N[0]);p(52,7,1,7,B.leaf[3]);p(49,4,4,4,B.pink[2]);p(53,6,4,4,B.red[0]);p(50,5,2,2,B.gold[1]);p(44,22,5,3,N[0]);p(44,24,5,1,N[2]);}],
    gbath:[30,62,function(p,N,B){                                    // 上面淋浴間，下面馬桶
      p(1,1,28,32,"#cfe6ee");for(var j=0;j<4;j++)for(var i=0;i<4;i++)p(2+i*7,2+j*8,6,7,(i+j)%2?"#e2f1f6":"#d6ebf2");p(1,1,28,2,N[3]);
      p(13,4,2,7,N[3]);p(9,10,9,3,N[4]);p(9,10,9,1,N[2]);[10,13,16].forEach(function(x,i){p(x,14+i%2,1,3,B.blue[2]);p(x,19-i%2,1,3,B.blue[2]);p(x+1,24,1,3,B.blue[2]);});p(22,8,4,6,B.green[1]);p(22,8,4,1,B.green[0]);p(5,30,20,3,N[2]);p(12,31,6,1,N[4]);
      p(1,3,2,31,N[0]);p(27,3,2,31,B.blue[1]);
      p(8,36,14,8,N[1]);p(8,36,14,2,N[0]);p(20,36,2,8,N[2]);p(12,34,5,2,N[3]);p(7,44,16,11,N[0]);p(9,46,12,7,N[2]);p(10,47,10,5,B.blue[0]);p(9,55,12,5,N[1]);p(9,58,12,2,N[3]);p(25,46,4,4,N[0]);p(25,49,4,1,N[2]);}],
    tvset:[30,46,function(p,N,B,W){p(1,2,28,21,N[6]);p(1,2,28,1,N[4]);p(3,4,24,16,B.blue[3]);p(3,4,24,5,B.blue[2]);p(3,15,24,5,B.leaf[2]);p(3,15,24,1,B.leaf[1]);p(19,6,4,4,B.gold[1]);p(8,11,8,5,N[0]);p(10,9,4,3,B.red[0]);p(12,23,6,3,N[5]);PX.block(p,1,26,28,6,12,PX.DESKW);p(5,34,8,6,W[3]);p(17,34,8,6,W[3]);p(8,36,2,1,W[0]);p(20,36,2,1,W[0]);}],
    gdesk:[30,44,function(p,N,B,W){p(6,5,7,8,B.gold[1]);p(5,8,9,5,B.gold[1]);p(5,12,9,1,B.gold[3]);p(9,13,2,6,W[4]);PX.block(p,1,17,28,9,4,PX.DESKW);p(7,19,5,2,W[3]);p(16,18,9,6,N[0]);p(17,20,6,1,N[3]);p(17,22,4,1,N[3]);p(2,30,3,12,W[4]);p(25,30,3,12,W[4]);p(8,30,14,9,B.blue[2]);p(8,30,14,2,B.blue[1]);p(9,39,2,4,W[4]);p(19,39,2,4,W[4]);}],
    mcart:[60,48,function(p,N,B,W){                                  // 房務推車：毛巾、床單、清潔劑、髒布袋
      p(3,12,36,30,N[2]);p(3,12,36,2,N[0]);p(3,12,2,30,N[1]);p(37,12,2,30,N[4]);p(5,24,32,2,N[4]);p(5,37,32,2,N[4]);
      [[6,16,B.blue[1]],[6,19,N[0]],[6,21,B.green[1]]].forEach(function(q){p(q[0],q[1],14,3,q[2]);p(q[0],q[1]+2,14,1,N[3]);});[[22,16],[22,19],[22,21]].forEach(function(q){p(q[0],q[1],13,3,N[0]);p(q[0],q[1]+2,13,1,N[3]);});
      p(6,29,13,8,N[0]);p(6,29,13,1,N[1]);p(6,32,13,1,N[3]);p(21,30,14,7,B.pink[1]);p(21,30,14,1,B.pink[0]);p(21,33,14,1,B.pink[2]);
      p(7,4,5,8,B.blue[2]);p(7,4,1,8,B.blue[1]);p(8,2,5,2,N[0]);p(12,3,2,2,N[4]);p(15,5,5,7,B.gold[2]);p(16,3,3,2,N[0]);p(23,6,4,6,B.red[0]);p(24,4,2,2,N[0]);p(30,3,1,9,W[3]);p(28,1,6,3,B.orange[2]);
      p(41,14,16,3,N[4]);p(42,17,14,23,B.leaf[1]);p(42,17,3,23,"#c6e6a2");p(53,17,3,23,B.leaf[2]);p(43,12,8,3,N[0]);p(49,11,6,4,N[1]);p(47,25,5,7,B.leaf[3]);p(56,8,2,9,N[4]);p(6,42,5,5,N[6]);p(31,42,5,5,N[6]);p(50,42,5,5,N[6]);p(7,43,2,2,N[3]);p(32,43,2,2,N[3]);p(51,43,2,2,N[3]);}],
    linensh:[62,58,function(p,N,B,W){                                // 疊好的床單、毛巾、枕頭
      p(1,1,60,55,W[3]);p(1,1,60,3,W[1]);p(1,1,2,55,W[2]);p(59,1,2,55,W[4]);[4,21,38].forEach(function(y){p(4,y,54,15,W[4]);p(3,y+15,56,2,W[1]);});
      function pile(x,y,w,l){l.forEach(function(c,i){p(x,y-4-i*4,w,4,c);p(x,y-1-i*4,w,1,N[3]);p(x+w-2,y-4-i*4,1,3,N[2]);});}
      pile(6,19,15,[N[0],B.blue[0],N[0]]);pile(24,19,14,[B.green[0],B.green[1],B.green[0]]);pile(41,19,15,[N[0],N[1],N[0]]);pile(6,36,14,[B.pink[0],B.pink[1],B.pink[0]]);pile(41,36,15,[B.blue[1],B.blue[0],B.blue[1]]);
      p(23,26,15,10,N[0]);p(23,26,15,2,N[1]);p(23,34,15,2,N[2]);p(25,23,12,4,N[0]);pile(6,53,16,[N[0],N[1],N[0]]);p(26,44,12,9,W[2]);p(26,44,12,1,W[0]);p(28,42,8,3,B.gold[1]);pile(42,53,14,[B.gold[0],B.gold[1],B.gold[0]]);}],
    washm:[30,48,function(p,N,B){PX.block(p,1,3,28,8,34,PX.WHITE);p(3,13,24,6,N[2]);p(5,14,8,4,N[5]);p(6,15,5,1,B.leaf[1]);p(16,14,4,4,N[4]);p(17,14,2,2,N[0]);p(22,15,2,2,B.red[0]);p(7,22,16,17,N[4]);p(5,24,20,13,N[4]);p(8,24,14,13,B.blue[3]);p(9,26,12,9,B.blue[2]);p(9,30,12,5,B.blue[1]);p(11,28,4,3,N[0]);p(15,31,5,3,B.pink[1]);p(10,25,3,2,N[0]);p(3,44,4,2,N[5]);p(23,44,4,2,N[5]);}],
    bfbar:[62,50,function(p,N,B,W){                                  // 早餐台：吐司、水果、保溫鍋、果汁
      PX.block(p,1,19,60,12,17,PX.DESKW);p(1,33,60,12,N[0]);for(var i=0;i<10;i++)p(3+i*6,33,3,12,B.orange[1]);p(1,45,60,3,W[3]);
      p(4,13,14,9,W[2]);p(4,13,14,1,W[1]);[5,9,13].forEach(function(x){p(x,8,4,8,"#dcae70");p(x+1,9,2,6,B.gold[0]);});
      p(21,18,14,4,N[3]);p(20,14,16,5,N[2]);p(20,14,16,1,N[0]);p(26,11,4,3,N[4]);p(23,24,10,3,B.gold[1]);p(25,24,3,2,B.orange[2]);
      p(39,9,6,13,B.orange[1]);p(39,9,1,13,N[0]);p(39,12,6,10,B.orange[2]);p(38,7,8,2,N[3]);p(48,17,11,5,N[0]);p(48,21,11,1,N[3]);p(49,13,4,5,B.red[0]);p(53,14,4,4,B.leaf[1]);p(51,11,4,4,B.gold[2]);p(5,24,8,3,N[0]);p(44,25,12,2,N[0]);}],
    wbench:[62,54,function(p,N,B,W){                                 // 維修台：工具牆、水龍頭零件、油漆
      p(1,1,60,25,B.green[1]);p(1,1,60,2,B.green[0]);p(3,4,56,20,B.green[2]);[6,14,22,30,38,46,54].forEach(function(x){p(x,5,1,1,B.green[3]);p(x,13,1,1,B.green[3]);});
      p(6,7,3,12,N[3]);p(5,5,5,4,N[2]);p(6,5,3,2,B.green[2]);p(14,6,2,7,N[2]);p(13,13,4,6,B.orange[2]);p(21,9,12,2,N[2]);p(31,7,5,7,W[3]);p(21,11,10,1,N[4]);p(40,6,6,3,N[4]);p(42,9,2,10,W[2]);p(50,6,7,7,B.gold[2]);p(52,8,3,3,B.green[2]);p(50,16,8,4,B.red[0]);
      PX.block(p,1,25,60,12,13,PX.DESKW);p(5,27,6,6,N[3]);p(8,24,8,3,N[2]);p(14,27,3,3,N[2]);p(5,27,2,6,N[1]);p(23,26,9,8,N[2]);p(23,26,9,2,B.blue[2]);p(24,28,2,6,B.blue[1]);p(39,29,14,2,N[4]);p(41,27,4,2,B.red[0]);p(4,40,25,9,N[5]);p(4,40,25,1,N[3]);p(13,43,7,2,N[2]);p(33,40,24,9,B.red[0]);p(33,40,24,1,"#ec7a6c");p(42,43,7,2,N[2]);p(2,50,4,3,W[4]);p(56,50,4,3,W[4]);}],
    locker:[30,58,function(p,N,B,W){                                 // 更衣櫃：三格門、名牌、上面放一個包包
      p(8,1,13,7,B.orange[2]);p(8,1,13,2,B.orange[1]);p(12,0,5,2,B.orange[3]);p(1,8,28,4,N[1]);p(1,8,28,1,N[0]);p(1,12,28,43,B.blue[2]);p(26,12,3,43,B.blue[3]);
      [2,10,18].forEach(function(x,i){p(x,14,7,38,B.blue[1]);p(x,14,7,1,N[0]);p(x+6,15,1,37,B.blue[3]);p(x+1,17,4,1,B.blue[3]);p(x+1,19,4,1,B.blue[3]);p(x+1,21,4,1,B.blue[3]);p(x+1,25,4,3,N[0]);p(x+1,26,3,1,[B.red[0],B.leaf[2],B.gold[2]][i]);p(x+4,33,1,4,N[5]);});
      p(2,55,4,2,N[6]);p(24,55,4,2,N[6]);p(2,40,3,11,B.red[0]);p(2,40,3,1,B.pink[1]);}],
    aircon:[30,60,function(p,N,B){                                   // 直立冷氣：出風口、藍色風、溫度燈
      p(6,4,18,53,N[1]);p(6,4,18,2,N[0]);p(6,4,2,53,N[0]);p(21,6,3,51,N[3]);p(9,8,11,14,N[3]);for(var i=0;i<4;i++){p(9,9+i*3,11,2,N[5]);p(9,9+i*3,11,1,N[4]);}
      p(10,26,9,6,N[6]);p(12,27,2,4,B.blue[0]);p(15,27,2,4,B.blue[0]);p(11,35,2,2,B.leaf[2]);p(15,35,2,2,B.orange[2]);p(9,48,11,1,N[3]);p(9,51,11,1,N[3]);p(5,57,20,2,N[4]);
      p(1,10,3,1,B.blue[1]);p(0,14,4,1,B.blue[0]);p(1,18,3,1,B.blue[1]);p(26,10,3,1,B.blue[1]);p(26,14,4,1,B.blue[0]);p(26,18,3,1,B.blue[1]);}],
    keyrack:[30,50,function(p,N,B,W){p(1,1,28,34,W[3]);p(1,1,28,2,W[1]);p(1,1,2,34,W[2]);for(var j=0;j<3;j++)for(var i=0;i<4;i++){var x=4+i*6,y=5+j*10;p(x,y,5,8,W[4]);if((i*3+j*5)%4){p(x+2,y+1,1,2,B.gold[1]);p(x+1,y+3,3,4,[B.red[0],B.blue[2],B.green[2]][j]);p(x+2,y+5,1,1,N[0]);}}PX.block(p,1,35,28,4,9,PX.DARKW);p(12,42,6,2,B.gold[2]);}],
    lugg:[30,54,function(p,N,B){                                     // 金色行李車
      p(3,6,2,36,B.gold[2]);p(25,6,2,36,B.gold[2]);p(3,6,1,36,B.gold[0]);p(5,3,20,2,B.gold[2]);p(5,3,20,1,B.gold[0]);p(3,4,3,3,B.gold[2]);p(24,4,3,3,B.gold[2]);p(14,1,3,3,B.gold[1]);
      p(6,24,18,17,B.blue[2]);p(6,24,18,2,B.blue[1]);p(12,21,6,3,N[4]);p(9,26,2,15,B.blue[3]);p(19,26,2,15,B.blue[3]);p(8,13,13,9,B.orange[2]);p(8,13,13,2,B.orange[1]);p(12,11,5,2,N[4]);p(13,17,3,3,B.gold[1]);
      p(1,41,28,5,B.red[0]);p(1,41,28,1,"#ec7a6c");p(1,45,28,2,B.gold[3]);p(4,47,5,5,N[6]);p(21,47,5,5,N[6]);p(5,48,2,2,N[3]);p(22,48,2,2,N[3]);}],
    souvsh:[62,56,function(p,N,B,W){                                 // 伴手禮：糕餅盒、娃娃、明信片
      p(1,1,60,53,W[2]);p(1,1,60,3,W[0]);p(59,1,2,53,W[4]);[5,21,37].forEach(function(y){p(4,y,54,14,W[3]);p(3,y+14,56,2,W[0]);});
      [[5,B.red[0]],[17,B.gold[2]],[29,B.green[2]]].forEach(function(q){p(q[0],10,10,9,q[1]);p(q[0],10,10,1,N[0]);p(q[0]+4,10,2,9,N[0]);p(q[0]+3,8,4,2,B.gold[1]);});p(43,8,5,11,B.blue[1]);p(44,6,3,2,N[4]);p(51,8,5,11,B.pink[2]);p(52,6,3,2,N[4]);
      [[8,B.wood?"#c78f54":""],[24,N[1]],[41,"#e8b68e"]].forEach(function(q,i){p(q[0],27,9,8,q[1]);p(q[0]+1,23,7,6,q[1]);p(q[0],22,2,2,q[1]);p(q[0]+7,22,2,2,q[1]);p(q[0]+2,25,1,1,N[7]);p(q[0]+6,25,1,1,N[7]);p(q[0]+3,29,3,3,[B.red[0],B.blue[2],B.leaf[2]][i]);});
      for(var i=0;i<6;i++){p(6+i*9,42,7,9,N[0]);p(7+i*9,43,5,4,[B.blue[1],B.leaf[1],B.orange[1],B.pink[1],B.gold[1],B.purple[1]][i]);p(7+i*9,48,4,1,N[3]);}}],
    onsen:[124,92,function(p,N,B,W){                                 // 石頭圍起來的溫泉池
      var r=PX.rng(77),i,S=["#c9c7c4","#a5a29e","#8b8884","#6d6a68"];p(12,10,100,72,B.green[3]);p(14,14,96,64,"#4fa3a8");p(14,14,96,12,"#3c8a92");for(i=0;i<22;i++)p(18+Math.floor(r()*80),20+Math.floor(r()*52),6+Math.floor(r()*8),1,i%3?"#7cc6c4":"#c8ecec");
      function st(x,y,w,h){p(x,y,w,h,S[1]);p(x+1,y,w-2,2,S[0]);p(x,y+2,2,h-4,S[0]);p(x+1,y+h-3,w-1,3,S[3]);p(x+w-2,y+2,2,h-3,S[2]);}
      for(i=0;i<7;i++)st(4+i*17,3+(i%2)*2,16,14);for(i=0;i<4;i++){st(1+(i%2)*2,17+i*16,14,15);st(108-(i%2)*2,17+i*16,14,15);}for(i=0;i<7;i++)st(4+i*17,74+(i%2)*2,17,15);
      p(50,1,22,6,W[2]);p(50,1,22,1,W[0]);p(53,6,4,13,W[3]);p(55,17,3,7,"#c8ecec");p(54,24,6,2,N[0]);p(26,44,9,5,W[2]);p(26,44,9,1,W[0]);p(26,48,9,1,W[4]);p(29,42,4,3,N[0]);p(82,54,7,5,B.gold[2]);p(88,53,4,4,B.gold[2]);p(91,54,2,1,B.orange[2]);p(89,54,1,1,N[7]);}],
    innsign:[62,58,function(p,N,B,W){sign(p,N,B,W,B.blue[3],B.blue[4]);p(11,16,4,12,N[0]);p(11,22,38,6,N[0]);p(16,18,8,5,B.blue[1]);p(26,18,23,5,B.gold[2]);p(47,22,3,8,N[0]);p(11,28,3,3,N[0]);p(41,11,6,2,B.gold[1]);p(40,12,3,4,B.gold[1]);p(42,15,6,2,B.gold[1]);p(31,12,1,3,N[0]);p(30,13,3,1,N[0]);p(20,12,2,2,N[0]);p(1,1,3,8,B.red[0]);p(58,1,3,8,B.red[0]);p(1,9,3,1,B.gold[2]);p(58,9,3,1,B.gold[2]);}],
    parkc:[62,94,function(p,N){p(1,1,60,92,"#8b8d96");var r=PX.rng(9);for(var i=0;i<60;i++)p(3+Math.floor(r()*55),3+Math.floor(r()*86),2,1,i%2?"#9a9ca5":"#7c7e88");p(1,1,3,92,N[0]);p(58,1,3,92,N[0]);p(1,1,60,3,N[0]);p(25,68,3,16,N[0]);p(25,68,10,3,N[0]);p(33,70,3,6,N[0]);p(25,75,10,3,N[0]);}],
    /* ---------- 餐飲 ---------- */
    cstove:[62,58,function(p,N,B,W){                                 // 快炒爐：抽油煙機、兩口鍋、火
      p(6,1,50,8,N[2]);p(6,1,50,2,N[0]);p(3,9,56,5,N[3]);p(3,9,56,1,N[1]);p(3,13,56,1,N[5]);p(24,5,3,2,B.red[0]);p(29,5,3,2,B.leaf[2]);
      p(1,14,60,14,"#e9eef2");for(var i=0;i<8;i++)p(1+i*8,14,1,14,N[2]);p(1,20,60,1,N[2]);
      PX.block(p,1,28,60,12,16,ST);[[6,0],[34,1]].forEach(function(q){var x=q[0];p(x+4,34,14,4,B.orange[2]);p(x+6,35,10,2,B.gold[1]);p(x,26,22,4,N[6]);p(x+2,30,18,4,N[5]);p(x+5,34,12,2,N[6]);p(x+21,25,7,2,W[4]);p(x+2,25,18,3,q[1]?B.leaf[2]:B.orange[1]);p(x+5,24,4,2,q[1]?B.leaf[1]:B.gold[1]);p(x+11,24,4,2,B.red[0]);});
      [7,14,37,44].forEach(function(x){p(x,43,5,4,N[5]);p(x+2,43,1,2,N[0]);});p(4,50,54,4,N[4]);p(4,50,54,1,N[5]);p(3,56,5,1,N[6]);p(54,56,5,1,N[6]);}],
    prept:[62,46,function(p,N,B,W){                                  // 備料台：砧板、菜刀、番茄、蔥
      PX.block(p,1,14,60,13,15,ST);p(4,16,24,9,W[1]);p(4,16,24,1,W[0]);p(4,24,24,1,W[3]);p(7,15,9,6,B.leaf[2]);p(8,14,6,2,B.leaf[1]);p(18,17,8,2,N[3]);p(18,19,8,3,N[1]);p(25,17,4,2,W[4]);p(8,22,2,1,B.leaf[1]);p(12,22,2,1,B.leaf[1]);
      [[33,16],[39,17],[36,12]].forEach(function(q){p(q[0],q[1],6,6,B.red[0]);p(q[0]+1,q[1]+1,2,1,"#f2a597");p(q[0]+2,q[1]-1,2,1,B.leaf[3]);});p(48,8,10,14,N[2]);p(48,8,10,2,N[0]);p(50,3,2,7,B.leaf[2]);p(53,2,2,8,B.leaf[1]);p(56,5,1,5,B.leaf[2]);p(48,21,10,1,N[4]);
      p(4,33,54,2,N[4]);p(7,35,12,7,B.blue[1]);p(7,35,12,1,N[0]);p(23,36,14,6,W[2]);p(23,36,14,1,W[0]);p(42,35,13,7,N[0]);p(42,35,13,1,N[3]);}],
    ovenb:[30,56,function(p,N,B,W){PX.block(p,1,3,28,7,43,ST);p(4,12,22,5,N[5]);p(6,13,6,2,B.red[0]);p(15,13,2,2,N[0]);p(19,13,2,2,N[0]);[19,36].forEach(function(y,i){p(4,y,22,14,N[4]);p(4,y,22,2,N[1]);p(6,y+3,18,9,"#5b2f22");p(6,y+8,18,4,i?B.orange[3]:B.orange[2]);p(9,y+6,5,4,"#dcae70");p(16,y+6,5,4,"#dcae70");p(9,y+6,5,1,B.gold[0]);p(16,y+6,5,1,B.gold[0]);});p(3,53,4,2,N[6]);p(23,53,4,2,N[6]);}],
    tbl2:[30,30,function(p,N,B,W){p(13,20,4,7,W[4]);p(8,26,14,2,W[4]);PX.block(p,1,3,28,14,4,PX.DESKW);p(4,5,8,6,N[0]);p(5,6,6,3,B.orange[2]);p(6,6,3,1,B.leaf[1]);p(18,9,8,6,N[0]);p(19,10,6,3,B.gold[1]);p(21,10,2,2,B.red[0]);p(14,5,3,4,B.red[0]);p(14,5,3,1,N[0]);p(20,5,4,3,B.blue[1]);}],
    wstat:[30,48,function(p,N,B,W){PX.block(p,1,16,28,10,20,PX.DARKW);p(3,29,11,14,PX.DARKW[1]);p(16,29,11,14,PX.DARKW[1]);p(11,35,2,2,B.gold[2]);p(17,35,2,2,B.gold[2]);p(4,9,7,10,B.blue[1]);p(4,9,2,10,N[0]);p(5,6,5,3,N[3]);[0,3,6].forEach(function(y){p(14,17-y,12,2,N[0]);p(14,18-y,12,1,N[3]);});p(18,5,2,6,N[3]);p(21,4,2,7,N[2]);p(24,6,1,5,N[3]);}],
    barct:[62,52,function(p,N,B,W){                                  // 吧台：收銀機、果汁杯、水龍頭
      PX.block(p,1,20,60,11,19,PX.DESKW);p(1,36,60,2,B.orange[2]);for(var i=0;i<7;i++){p(3+i*8,39,6,9,W[2]);p(3+i*8,39,6,1,W[1]);p(8+i*8,39,1,9,W[3]);}
      p(4,8,17,15,N[4]);p(4,8,17,2,N[2]);p(6,10,13,5,B.leaf[3]);p(8,12,6,1,B.leaf[1]);for(i=0;i<4;i++)p(7+i*3,17,2,2,N[0]);p(5,21,15,2,N[5]);
      [[27,B.orange[2]],[34,B.pink[2]],[41,B.leaf[2]]].forEach(function(q){p(q[0],12,5,10,N[0]);p(q[0],14,5,8,q[1]);p(q[0],14,1,8,N[0]);p(q[0]+3,8,1,5,B.red[0]);});p(50,7,3,16,N[3]);p(50,7,1,16,N[1]);p(48,9,7,3,N[2]);p(46,6,3,5,B.red[0]);p(54,6,3,5,B.gold[2]);p(47,22,10,2,N[4]);}],
    menub:[30,54,function(p,N,B,W){p(4,40,3,13,W[4]);p(23,40,3,13,W[4]);p(1,1,28,42,W[3]);p(1,1,28,2,W[1]);p(4,4,22,36,"#2c4038");p(4,4,22,1,"#1d2c26");p(8,7,14,2,B.gold[1]);[[12,B.orange[1]],[19,B.leaf[1]],[26,B.pink[1]],[33,B.blue[1]]].forEach(function(q,i){p(6,q[0],4,4,q[1]);p(12,q[0],8-i%2*2,1,N[0]);p(12,q[0]+2,5,1,N[3]);p(22,q[0]+1,3,1,B.gold[1]);});}],
    ckdesk:[62,52,function(p,N,B,W){                                 // 點貨台：磅秤、夾板、箱子
      PX.block(p,1,22,60,12,15,PX.DESKW);p(4,17,16,8,N[4]);p(4,17,16,1,N[2]);p(6,14,12,3,N[1]);p(7,19,7,3,B.leaf[1]);p(9,7,8,7,W[1]);p(9,7,8,1,W[0]);p(10,5,3,3,B.leaf[2]);p(14,4,3,4,B.orange[2]);
      p(26,24,11,8,W[3]);p(27,25,9,7,N[0]);p(29,23,5,2,N[3]);p(28,27,6,1,N[4]);p(28,29,4,1,N[4]);p(43,11,15,15,W[2]);p(43,11,15,2,W[0]);p(43,18,15,1,W[4]);p(56,11,2,15,W[3]);p(46,20,6,3,N[0]);p(5,38,23,10,"#dcae70");p(5,38,23,1,W[1]);p(33,38,23,10,"#dcae70");p(33,38,23,1,W[1]);p(14,42,5,1,W[4]);p(42,42,5,1,W[4]);p(3,48,4,3,W[4]);p(55,48,4,3,W[4]);}],
    coldcab:[30,60,function(p,N,B){p(1,1,28,8,N[1]);p(1,1,28,2,N[0]);p(4,4,9,3,B.blue[2]);p(5,5,4,1,N[0]);p(1,9,28,48,N[2]);p(26,9,3,48,N[4]);p(4,11,21,43,"#bfe0ee");p(4,11,21,1,N[4]);[23,35,47].forEach(function(y){p(4,y,21,2,N[0]);p(4,y+1,21,1,N[3]);});
      [[6,16,B.leaf[2]],[12,17,B.red[0]],[18,15,B.leaf[1]],[6,28,B.orange[2]],[13,27,N[0]],[19,29,B.pink[1]],[6,40,B.gold[2]],[12,41,B.leaf[2]],[18,39,B.red[0]],[6,49,B.blue[2]],[13,49,B.orange[1]],[19,49,B.leaf[1]]].forEach(function(q){p(q[0],q[1],5,q[1]>45?5:(q[1]<25?23-q[1]:q[1]<35?35-q[1]:47-q[1]),q[2]);p(q[0],q[1],5,1,N[0]);});p(6,12,1,40,N[0]);p(8,12,1,20,N[0]);p(23,28,2,10,N[4]);p(3,57,4,2,N[6]);p(23,57,4,2,N[6]);}],
    sinkw:[62,56,function(p,N,B){                                    // 雙槽洗碗台：泡泡、疊好的盤子
      p(1,3,60,22,"#d8f1df");for(var i=0;i<8;i++)p(1+i*8,3,1,22,B.green[1]);p(1,3,60,1,B.green[2]);p(1,13,60,1,B.green[1]);PX.block(p,1,25,60,13,15,ST);[[4,0],[24,1]].forEach(function(q){p(q[0],27,17,8,N[4]);p(q[0]+1,28,15,6,q[1]?B.blue[1]:B.blue[2]);});
      p(21,15,3,12,N[3]);p(21,15,1,12,N[1]);p(12,13,20,3,N[2]);p(12,13,20,1,N[0]);p(12,16,2,3,N[3]);p(30,16,2,3,N[3]);p(5,24,6,5,N[0]);p(10,22,6,6,N[0]);p(8,20,4,4,B.blue[0]);p(16,25,4,3,N[0]);p(7,25,2,2,B.blue[1]);
      for(i=0;i<6;i++){p(45,29-i*3,13,3,N[0]);p(45,31-i*3,13,1,N[3]);}p(4,42,25,10,N[2]);p(4,42,25,1,N[4]);p(33,42,25,10,N[2]);p(33,42,25,1,N[4]);p(26,46,2,3,N[5]);p(35,46,2,3,N[5]);p(3,54,5,1,N[6]);p(54,54,5,1,N[6]);}],
    pickw:[62,54,function(p,N,B,W){                                  // 取餐口：紙袋、號碼牌、雨棚
      PX.block(p,1,24,60,10,18,PX.DESKW);p(1,38,60,12,B.red[0]);for(var i=0;i<8;i++)p(4+i*8,38,4,12,N[0]);p(1,50,60,2,W[4]);
      [[4,0],[19,1]].forEach(function(q){p(q[0],12,12,16,W[2]);p(q[0],12,12,2,W[0]);p(q[0]+10,12,2,16,W[3]);p(q[0]+3,8,6,4,W[3]);p(q[0]+4,9,4,3,W[0]);p(q[0]+3,17,6,6,q[1]?B.leaf[2]:B.orange[2]);p(q[0]+5,19,2,2,N[0]);});
      p(36,21,11,7,N[0]);p(36,21,11,1,N[2]);p(38,23,7,3,B.red[0]);p(50,10,9,18,N[5]);p(50,10,9,1,N[3]);p(51,12,7,9,B.blue[3]);p(52,14,5,1,B.leaf[1]);p(52,17,4,1,B.gold[1]);p(53,24,3,2,N[3]);}],
    foodsign:[62,58,function(p,N,B,W){sign(p,N,B,W,B.red[0],B.red[1]);p(16,22,30,4,N[0]);p(18,26,26,5,N[0]);p(22,31,18,2,N[2]);p(18,26,26,1,N[2]);p(20,18,22,4,B.gold[1]);p(24,17,5,3,B.leaf[2]);p(33,16,5,4,B.orange[2]);p(38,10,2,9,W[2]);p(42,9,2,9,W[2]);[22,28].forEach(function(x){p(x,11,1,3,N[0]);p(x+1,13,1,2,N[0]);});p(1,1,60,5,B.gold[2]);for(var i=0;i<8;i++)p(1+i*8,1,4,6,N[0]);}],
    /* ---------- 農場 ---------- */
    seedt:[62,56,function(p,N,B,W){                                  // 育苗桌：三盤小苗、澆水壺、溫度計
      p(1,1,60,22,"#d9ebf7");p(1,1,60,2,N[3]);[1,20,40,59].forEach(function(x){p(x,1,2,24,N[3]);});p(1,12,60,1,N[2]);p(5,4,8,1,N[0]);p(24,5,9,1,N[0]);PX.block(p,1,25,60,14,13,PX.DESKW);
      [4,20,36].forEach(function(x,k){p(x,27,14,8,N[5]);p(x+1,28,12,6,"#5d4030");for(var j=0;j<2;j++)for(var i=0;i<4;i++){var h=2+(i+j+k)%3+k;p(x+2+i*3,29+j*3-h,1,h,B.leaf[3]);p(x+1+i*3,28+j*3-h,3,2,B.leaf[k===2?1:2]);}});
      p(52,24,8,9,B.blue[2]);p(52,24,8,2,B.blue[1]);p(49,26,3,2,B.blue[2]);p(47,24,2,3,B.blue[1]);p(54,21,5,3,B.blue[3]);p(4,42,22,8,"#dcae70");p(4,42,22,1,W[1]);p(12,45,6,1,W[4]);p(34,41,10,10,B.orange[3]);p(34,41,10,2,B.orange[2]);p(47,42,9,9,B.orange[3]);p(47,42,9,2,B.orange[2]);p(2,52,4,3,W[4]);p(56,52,4,3,W[4]);}],
    toolrk:[62,58,function(p,N,B,W){                                 // 農具架：鋤頭、耙子、鏟子、草帽
      p(1,4,60,50,W[3]);p(1,4,60,2,W[1]);for(var i=0;i<6;i++)p(1+i*10,6,1,46,W[4]);p(1,14,60,3,W[1]);p(1,16,60,1,W[4]);
      p(8,10,2,38,W[2]);p(4,8,10,4,N[3]);p(4,8,10,1,N[1]);p(21,9,2,38,W[2]);p(16,40,12,3,N[4]);[16,20,24,27].forEach(function(x){p(x,43,1,5,N[4]);});p(34,8,2,28,W[2]);p(31,35,8,11,N[3]);p(31,35,8,1,N[1]);p(33,45,4,2,N[3]);p(31,7,8,2,W[2]);
      p(43,20,16,4,B.gold[2]);p(46,16,10,5,B.gold[1]);p(46,20,10,1,B.red[0]);p(45,30,12,13,B.blue[2]);p(45,30,12,2,B.blue[1]);p(48,27,6,3,N[4]);p(57,32,3,2,N[3]);p(2,53,5,3,W[4]);p(55,53,5,3,W[4]);}],
    tractor:[94,62,function(p,N,B,W){                                // 紅色拖拉機，側面
      p(16,3,30,3,B.red[1]);p(14,5,34,3,B.red[0]);p(14,5,34,1,"#ec7a6c");p(17,8,3,18,N[5]);p(42,8,3,18,N[5]);p(20,9,22,14,B.blue[0]);p(20,9,8,14,N[0]);p(30,17,7,7,N[6]);p(37,18,2,8,N[5]);
      p(12,24,38,18,B.red[0]);p(12,24,38,2,"#ec7a6c");p(48,24,38,15,B.red[0]);p(48,24,38,2,"#ec7a6c");p(48,36,38,3,B.red[1]);p(84,26,5,11,N[3]);p(85,27,1,9,N[5]);p(87,27,1,9,N[5]);p(66,10,4,14,N[5]);p(65,9,6,2,N[4]);p(54,29,16,2,N[0]);p(54,33,12,1,B.gold[2]);p(80,28,3,3,B.gold[1]);
      function wh(x,y,r){for(var j=-r;j<=r;j++){var w=Math.round(Math.sqrt(r*r-j*j));p(x-w,y+j,w*2+1,1,N[6]);}for(j=-r+4;j<=r-4;j++){w=Math.round(Math.sqrt((r-4)*(r-4)-j*j));p(x-w,y+j,w*2+1,1,B.gold[2]);}p(x-2,y-2,5,5,B.gold[3]);p(x-1,y-1,2,2,B.gold[0]);for(j=0;j<8;j++){var a=j*.785;p(Math.round(x+Math.cos(a)*(r-1))-1,Math.round(y+Math.sin(a)*(r-1))-1,3,3,N[5]);}}
      wh(24,43,16);wh(74,48,11);}],
    sprnk:[26,36,function(p,N,B){p(12,16,3,16,N[3]);p(12,16,1,16,N[1]);p(8,31,11,3,N[4]);p(9,13,9,4,B.blue[2]);p(9,13,9,1,B.blue[1]);p(7,14,3,2,N[2]);p(17,14,3,2,N[2]);[[4,10],[2,14],[6,6],[20,10],[23,14],[19,6],[12,7],[13,3]].forEach(function(q){p(q[0],q[1],2,2,B.blue[1]);});}],
    packt:[62,52,function(p,N,B,W){                                  // 包裝台：輸送帶、分好的蔬果箱
      PX.block(p,1,18,60,13,18,[N[2],N[4],N[4],N[5]]);for(var i=0;i<10;i++)p(3+i*6,20,1,9,N[5]);p(1,18,60,1,N[1]);
      [[4,B.red[0],"#f2a597"],[24,B.leaf[2],B.leaf[1]],[44,B.orange[2],B.orange[1]]].forEach(function(q){p(q[0],15,15,11,W[2]);p(q[0],15,15,1,W[0]);p(q[0],20,15,1,W[3]);p(q[0],25,15,1,W[4]);[0,5,10].forEach(function(d){p(q[0]+d,10,5,5,q[1]);p(q[0]+d+1,10,2,1,q[2]);});p(q[0]+3,7,5,4,q[1]);p(q[0]+8,7,5,4,q[1]);});
      p(6,37,10,5,B.gold[2]);p(22,37,4,4,B.red[0]);p(29,37,4,4,B.leaf[2]);p(3,48,5,3,N[6]);p(54,48,5,3,N[6]);p(8,45,46,1,N[5]);}],
    stallt:[62,66,function(p,N,B,W){                                 // 菜攤：條紋布棚、斜放的蔬果籃
      p(3,8,3,52,W[3]);p(56,8,3,52,W[3]);for(var i=0;i<6;i++){p(1+i*10,1,10,9,i%2?N[0]:B.leaf[2]);p(1+i*10,9,10,3,i%2?N[2]:B.leaf[3]);p(3+i*10,12,6,1,i%2?N[2]:B.leaf[3]);}
      PX.block(p,1,37,60,11,16,PX.DESKW);[[3,B.red[0],"#f2a597"],[18,B.gold[2],B.gold[0]],[33,B.leaf[2],B.leaf[1]],[47,B.orange[2],B.orange[1]]].forEach(function(q){p(q[0],38,12,8,W[3]);p(q[0],38,12,1,W[1]);[0,4,8].forEach(function(d){p(q[0]+d,35,4,5,q[1]);p(q[0]+d,35,2,1,q[2]);p(q[0]+d+1,40,4,3,q[1]);});});
      p(19,51,24,10,N[0]);p(19,51,24,1,N[2]);p(22,54,18,1,B.red[0]);p(24,57,14,1,N[4]);p(3,62,5,2,W[4]);p(54,62,5,2,W[4]);}],
    farmsign:[62,58,function(p,N,B,W){sign(p,N,B,W,W[1],W[2]);p(8,27,46,6,B.leaf[2]);p(8,27,46,1,B.leaf[1]);[12,22,32,42].forEach(function(x){p(x,29,6,1,B.leaf[3]);});p(14,14,18,13,B.red[0]);p(12,13,22,3,B.red[1]);p(16,11,14,2,B.red[1]);p(20,19,6,8,N[0]);p(22,19,1,8,B.red[0]);p(43,17,3,10,W[3]);p(38,11,13,9,B.leaf[2]);p(40,9,8,3,B.leaf[1]);p(1,2,60,4,B.leaf[3]);}],
    scarec:[30,60,function(p,N,B,W){p(14,28,3,30,W[3]);p(2,25,26,3,W[2]);p(8,25,14,16,B.red[0]);p(8,25,3,16,"#ec7a6c");p(11,25,1,16,B.blue[2]);p(17,25,1,16,B.blue[2]);p(8,31,14,1,B.blue[2]);p(1,23,5,6,B.gold[1]);p(24,23,5,6,B.gold[1]);p(10,41,3,5,B.gold[1]);p(17,41,3,5,B.gold[1]);p(9,13,12,12,W[1]);p(9,13,3,12,W[0]);p(12,17,2,2,N[7]);p(17,17,2,2,N[7]);p(12,21,7,1,W[4]);p(14,19,2,2,B.orange[2]);p(4,11,22,3,B.gold[2]);p(8,5,14,7,B.gold[2]);p(8,5,14,2,B.gold[1]);p(8,10,14,1,B.red[0]);p(22,3,6,6,N[6]);p(27,5,3,2,B.gold[2]);}],
    tourt:[62,60,function(p,N,B,W){PX.block(p,2,20,58,18,8,PX.DESKW);p(5,46,4,11,W[4]);p(53,46,4,11,W[4]);p(8,23,13,8,"#5d4030");p(8,23,13,1,N[5]);[10,14,18].forEach(function(x){p(x,18,1,6,B.leaf[3]);p(x-1,17,3,2,B.leaf[1]);});p(26,22,8,9,B.red[0]);p(26,22,8,2,"#ec7a6c");p(24,20,12,2,N[3]);p(39,24,8,6,N[0]);p(40,25,6,3,B.pink[1]);p(50,21,6,10,B.blue[2]);p(50,21,6,2,B.blue[1]);p(8,42,46,3,B.leaf[1]);p(12,1,38,13,N[0]);p(12,1,38,2,B.leaf[2]);p(16,5,20,2,B.orange[2]);p(16,9,28,1,N[3]);p(14,14,2,6,W[3]);p(46,14,2,6,W[3]);}],
    juicer:[62,58,function(p,N,B){PX.block(p,1,30,60,8,18,ST);p(4,4,22,27,N[1]);p(4,4,22,2,N[0]);p(23,4,3,27,N[3]);p(7,9,14,15,B.orange[1]);p(7,14,14,10,B.orange[2]);p(7,9,2,15,N[0]);p(9,1,12,4,N[4]);p(26,20,12,3,N[3]);p(35,23,3,7,N[3]);p(36,30,1,3,B.orange[2]);
      [[41,B.red[0]],[48,B.orange[2]],[55,B.purple[2]]].forEach(function(q){p(q[0],22,5,11,q[1]);p(q[0],22,1,11,N[0]);p(q[0],19,5,3,N[3]);p(q[0],26,5,3,N[0]);});p(6,42,12,8,N[5]);p(8,44,4,2,B.red[0]);p(13,44,3,2,B.leaf[1]);p(24,42,32,8,N[2]);p(24,42,32,1,N[4]);p(3,56,5,1,N[6]);p(54,56,5,1,N[6]);}]
  });
  ["recdesk","gbath","tvset","gdesk","mcart","linensh","washm","bfbar","wbench","keyrack","locker","aircon","lugg","souvsh","onsen","innsign","cstove","prept","ovenb","wstat","barct","menub","ckdesk","coldcab","sinkw","pickw","foodsign","seedt","toolrk","tractor","sprnk","packt","stallt","farmsign","scarec","tourt","juicer"].forEach(function(k){PX.ONE[k]="fi:"+k;});
  /* 靠牆的工作台：圖在上面那一格，人站在下面那一格 */
  ["mcart","wbench","cstove","ckdesk","sinkw","seedt","toolrk","packt"].forEach(function(k){PX.SETS[k]=function(){return [[PX.fi(k),32,30]];};});
  PX.SETS.wstat=function(){return [[PX.fi("wstat"),16,30]];};
})();
/* 服務站的人站在後面那一格的前方，面向客人 */
PX.SETS.table2=function(it,T){return [[PX.seat("orange"),16,22],[PX.fi("tbl2"),16,48],[PX.seat("orange",1),16,62]];};
PX.SETS.parkc=function(it){var o=[[PX.fi("parkc"),32,95,0,.4]],L=v2L("inn"),n=PX.nth("parkc",it);if(L&&L.oc&&n<ihIn(L).length*.6)o.push([PX.carUp(n),32,84,0,84]);return o;};
/* 旅館、餐廳、農場的公司名字掛在門口的招牌上，不擋住大廳 */
PX.signAt=function(){if(!v2co())return null;var it=SP.fl[1].B.items.filter(function(i){return /^(inn|food|farm)sign$/.test(i.t);})[0];return it?[it.x*32+32,it.y*32-22]:null;};
/* 這是第幾件同樣的東西 */
PX.nth=function(id,it){var n=0;SP.fl[1]&&SP.fl[1].B.items.some(function(q){if(q.t!==id)return false;if(q.id===it.id)return true;n++;return false;});return n;};
PX.carUp=function(n){var h=["red","blue","gold","green"][n%4];return PX.asset("carup_"+h,44,72,function(p){var N=PX.PAL.grey,R=PX.PAL[h],a=R[h==="red"?0:2],b=h==="red"?"#ec7a6c":R[1],d=h==="red"?R[1]:R[3];
  p(3,12,4,12,N[6]);p(37,12,4,12,N[6]);p(3,48,4,12,N[6]);p(37,48,4,12,N[6]);p(5,2,34,66,a);p(5,2,3,66,b);p(36,2,3,66,d);p(8,1,28,2,b);p(9,18,26,10,N[5]);p(11,19,22,8,PX.PAL.blue[1]);p(12,20,6,2,N[0]);p(9,28,26,20,a);p(9,28,26,1,b);p(9,48,26,8,N[5]);p(11,49,22,5,PX.PAL.blue[2]);p(5,64,34,4,d);p(8,3,6,3,PX.PAL.gold[0]);p(30,3,6,3,PX.PAL.gold[0]);p(7,65,6,2,PX.PAL.red[0]);p(31,65,6,2,PX.PAL.red[0]);p(17,65,10,2,N[0]);});};

/* ---------- 床：0 鋪好、1 有人睡、2 還沒打掃 ---------- */
PX.bed2=function(dbl,st,hue){
  var w=dbl?62:30;return PX.asset("gbed_"+(dbl?"d":"s")+st+hue,w,64,function(p){
    var N=PX.PAL.grey,B=PX.PAL,W=B.wood,H=B[hue],m=w-2,L=dbl?[[6,22],[34,22]]:[[5,20]];
    p(1,1,m,11,PX.DARKW[1]);p(1,1,m,2,PX.DARKW[0]);p(1,10,m,2,PX.DARKW[3]);if(dbl)p(30,3,2,7,PX.DARKW[2]);
    p(1,12,m,47,N[0]);p(m-1,12,2,47,N[2]);p(1,59,m,3,PX.DARKW[2]);p(2,62,3,1,PX.DARKW[3]);p(m-3,62,3,1,PX.DARKW[3]);
    L.forEach(function(q,i){var y=st===2?14+i*2:13;p(q[0],y,q[1],10,N[1]);p(q[0],y,q[1],2,N[0]);p(q[0],y+8,q[1],2,N[2]);p(q[0]+q[1]-1,y+1,1,8,N[2]);});
    if(st===2){                                                    // 被子掀開、毛巾丟在床上
      p(1,34,m,23,H[1]);p(1,34,Math.round(m*.55),2,H[0]);p(Math.round(m*.3),28,Math.round(m*.62),10,H[1]);p(Math.round(m*.3),28,Math.round(m*.62),2,H[0]);p(Math.round(m*.3)+2,37,Math.round(m*.5),2,H[2]);p(4,44,Math.round(m*.4),1,H[2]);p(Math.round(m*.4),50,Math.round(m*.5),1,H[2]);p(5,26,Math.round(m*.24),6,B.gold[0]);p(5,31,Math.round(m*.24),1,B.gold[2]);p(1,55,m,4,H[2]);p(m-10,50,8,6,N[0]);p(m-10,55,8,1,N[3]);return;
    }
    p(1,26,m,32,H[1]);p(1,26,m,5,N[0]);p(1,30,m,1,H[2]);p(1,31,2,25,H[0]);p(m-1,31,2,27,H[2]);p(1,55,m,4,H[2]);p(1,44,m,6,H[2]);p(1,44,m,1,H[0]);for(var x=5;x<m-3;x+=8){p(x,36,2,2,H[0]);p(x+4,40,2,2,H[0]);}
    if(st===1)L.forEach(function(q,i){var x=q[0]+(q[1]>>1)-6;p(x,15,12,10,[B.orange[0],B.skin[0]][i]);p(x-1,13,14,5,[B.wood[4],B.grey[5]][i]);p(x-1,17,2,5,[B.wood[4],B.grey[5]][i]);p(x+3,20,2,1,N[7]);p(x+8,20,2,1,N[7]);p(x-2,27,16,16,H[0]);p(x-2,42,16,1,H[2]);});
  });
};
/* 晚上和清晨看得到客人在睡覺，早上床是亂的，房務打掃完才鋪好 */
PX.bedSt=function(k){
  var L=v2L("inn");if(!L||!L.open||!k)return 0;if(L.dk.indexOf(k)>=0)return 2;if(ihIn(L).indexOf(k)<0)return 0;
  var t=G.clock;return t<555||t>1170?1:t<660+(SP.reg[k]?SP.reg[k].box[0]%6:0)*30?2:0;
};
["sbed","dbed"].forEach(function(id){PX.SETS[id]=function(it){var F=SP.fl[curFloor()],k=F&&F.key[F.D.id[it.y*BD.W+it.x]],h=["blue","green","pink","purple"][(k&&SP.reg[k]?SP.reg[k].box[0]+SP.reg[k].box[1]*3:0)%4];return [[PX.bed2(id==="dbed",it.id===1&&it.x===1&&it.y===0?0:PX.bedSt(k),h),id==="dbed"?32:16,63]];};});

/* ================= 作物 =================
   PX.crop(種類, 0~4)：剛種下、發芽、長大、快好了、可以收。圖 22×34，底部是土面。 */
PX.crop=function(c,s){
  var pal=PX.leafPal;PX.leafPal=null;                             // 作物一年四季都是綠的，不跟著樹變色
  try{return PX.crop0(c,s);}finally{PX.leafPal=pal;}
};
PX.crop0=function(c,s){
  return PX.asset("crop_"+c+s,22,34,function(p){
    var B=PX.PAL,G1=B.leaf[1],G2=B.leaf[2],G3=B.leaf[3],N=B.grey,W=B.wood;
    if(s===0){p(7,30,8,3,"#7a573f");p(9,29,4,1,"#8f6a4e");p(10,28,1,1,G1);return;}
    if(s===1){p(10,27,2,6,G3);p(6,25,5,3,G2);p(11,24,5,3,G1);return;}
    var b=s===2?0:s===3?1:2;
    if(c==="corn"){var h=[14,24,29][b];p(10,33-h,2,h,G3);for(var i=0;i<b+2;i++){var y=33-h+5+i*6;p(3,y+2,7,2,G2);p(2,y+4,3,2,G2);p(12,y,7,2,G1);p(17,y+2,3,2,G2);}if(b)p(9,33-h-2>0?33-h-2:1,4,4,B.gold[2]);if(b>1){p(12,16,4,8,B.gold[2]);p(12,16,1,8,B.gold[1]);p(13,14,3,3,G1);p(6,20,4,7,B.gold[2]);p(6,20,1,7,B.gold[1]);p(6,25,4,3,G1);}return;}
    if(c==="rice"){var q=b>1?[B.gold[2],B.gold[1],B.gold[3]]:[G2,G1,G3];[3,6,9,12,15,18].forEach(function(x,i){var h=[9,14,17][b]+(i%2)*2;p(x,33-h,1,h,q[i%3]);p(x+1,33-h+3,1,h-3,q[2]);if(b){p(x-1,33-h,3,4,b>1?B.gold[1]:G1);}});return;}
    if(c==="tom"){p(10,33-[12,20,26][b],2,[12,20,26][b],W[2]);PX.leaves(p,11,[25,21,18][b],[5,7,8][b],[5,7,10][b],8+b*6,5);if(b>1)[[4,14],[13,12],[7,22],[15,20]].forEach(function(q){p(q[0],q[1],5,5,B.red[0]);p(q[0]+1,q[1]+1,1,1,"#f2a597");});else if(b)[[6,18],[13,22]].forEach(function(q){p(q[0],q[1],4,4,G1);});return;}
    if(c==="melon"){p(1,29,20,2,G3);[[2,26],[8,28],[15,26]].forEach(function(q){p(q[0],q[1],5,4,G2);p(q[0],q[1],4,1,G1);});if(b){var z=b>1?1:0;p(5-z,22-z*4,11+z*3,9+z*4,G3);p(4-z,24-z*3,13+z*3,6+z*3,G3);[6,10,14].forEach(function(x){p(x-z,22-z*3,1,9+z*3,G1);});p(6-z,23-z*3,2,2,B.leaf[0]);}return;}
    if(c==="cabb"){p(2,27,18,5,G3);p(3,[25,22,20][b],16,8,G2);if(b){p(5,[0,19,16][b],12,11,G1);p(5,[0,19,16][b],8,2,B.leaf[0]);p(10,[0,21,18][b],1,8,G2);p(7,24,8,1,G2);}else{p(5,23,4,4,G1);p(12,24,5,3,G1);}return;}
    if(c==="mush"){p(2,24,18,8,W[4]);p(2,24,18,2,W[3]);p(18,25,3,6,W[2]);[[4,3],[10,0],[15,2]].forEach(function(q){var y=24-[3,6,9][b]+q[1];p(q[0],y+2,2,24-y,W[1]);if(b)p(q[0]-2,y,6,3,b>1?"#a9643a":W[2]);if(b>1)p(q[0]-1,y,2,1,W[1]);});return;}
    if(c==="orch"){p(5,28,12,5,B.orange[3]);p(5,28,12,1,B.orange[2]);p(4,24,7,3,G3);p(11,25,7,3,G2);p(11,28-[8,16,22][b],1,[8,16,22][b],G2);if(b)[[8,8],[13,11],[6,14]].slice(0,b>1?3:1).forEach(function(q){p(q[0]-1,q[1],6,3,B.pink[2]);p(q[0]+1,q[1]-2,2,7,B.pink[1]);p(q[0]+1,q[1],2,2,B.gold[1]);});return;}
    if(c==="berry"){PX.leaves(p,11,27,8,4+b,8+b*3,9);if(b)[[3,27],[9,29],[15,27],[7,24],[13,24]].slice(0,b>1?5:2).forEach(function(q){p(q[0],q[1],4,4,b>1?B.red[0]:N[0]);p(q[0]+1,q[1]-1,2,1,G1);if(b>1)p(q[0]+1,q[1]+1,1,1,B.gold[1]);});return;}
    if(c==="tea"){PX.leaves(p,11,[27,25,23][b],[6,8,9][b],[4,6,8][b],10+b*5,13);if(b>1)[[4,17],[9,14],[14,16],[11,19]].forEach(function(q){p(q[0],q[1],3,2,B.leaf[0]);p(q[0]+1,q[1]-1,1,1,"#f0f7dc");});return;}
    if(c==="bean"){PX.leaves(p,11,[26,22,20][b],[5,7,8][b],[5,8,10][b],9+b*5,17);if(b>1)[[4,16],[9,22],[14,17],[6,25]].forEach(function(q){p(q[0],q[1],3,6,B.leaf[0]);p(q[0],q[1]+2,3,1,G1);});return;}
    if(c==="spud"){p(1,29,20,2,G3);PX.leaves(p,11,28,9,3+b,8+b*3,21);if(b)p(6,23,3,3,B.purple[1]);if(b>1){p(3,29,7,4,B.purple[2]);p(12,30,7,3,B.orange[2]);p(4,29,3,1,B.purple[1]);}return;}
    [[3,0],[8,-2],[13,0],[17,1]].forEach(function(q,i){var h=[7,12,15][b]+q[1];p(q[0]+1,33-h,1,h,B.leaf[0]);p(q[0]-1,33-h,4,5,i%2?G1:G2);p(q[0]-1,33-h+6,3,4,G2);});                     // 空心菜
  });
};
PX.cropImg=function(c,g){var s=PX.cropSt(g),k="cropimg_"+c+s;if(!PX.cache[k])PX.cache[k]=PX.crop(c,s).toDataURL();return '<img class="furn-img" alt="" src="'+PX.cache[k]+'" width="22" height="34">';};
PX.cropSt=function(g){return g>=1?4:g>=.68?3:g>=.34?2:g>=.1?1:0;};
/* 田的樣子由那一塊田現在種什麼決定 */
PX.fieldOf=function(it){var L=v2L("farm"),f=curFloor();return L&&L.f.filter(function(x){return x.i===it.id&&(x.fl||1)===f&&BD.ITEMS[it.t][x.gh?"id_":"id_"]===undefined&&(it.t==="gbed")===!!x.gh;})[0]||null;};
PX.soil=function(kind,wet){
  if(kind==="gbed")return PX.asset("gbed_box"+wet,62,34,function(p){var W=PX.PAL.wood;PX.block(p,1,4,60,16,12,PX.DESKW);p(4,6,54,12,wet?"#5d4030":"#7a573f");p(4,6,54,2,"#4d3427");for(var i=0;i<9;i++)p(7+i*6,11+(i%2)*3,3,1,"#8f6a4e");p(14,20,2,12,W[3]);p(46,20,2,12,W[3]);});
  return PX.sprite("soil_field"+wet,96,64,function(p){var r=PX.rng(33),D=wet?["#8a6146","#6f4c37","#5d4030"]:["#a87c58","#8a6146","#6f4c37"],i,j;p(3,3,90,58,D[1]);p(1,6,94,52,D[1]);for(j=0;j<3;j++){var y=6+j*18;p(3,y,90,9,D[0]);p(3,y,90,1,wet?"#a07556":"#c0946d");p(3,y+9,90,7,D[2]);for(i=0;i<14;i++)p(5+Math.floor(r()*84),y+2+Math.floor(r()*6),3,1,D[1]);}for(i=0;i<10;i++)p(4+Math.floor(r()*86),4+Math.floor(r()*55),2,2,D[2]);},"#5d4030");
};
function cropRows(it,f,xs,ys,base){
  var o=[],s=f&&f.c?f.st==="ripe"?4:PX.cropSt(f.g):-1;if(s<0){if(f&&f.st==="rest")ys.forEach(function(y,j){o.push([PX.crop("leaf",1),xs[(j*2+1)%xs.length],y,0,y-6]);});return o;}
  var S=PX.crop(f.c,s);ys.forEach(function(y){xs.forEach(function(x,i){o.push([S,x,y+(i%2),0,y-6+i*.01]);});});return o;
}
PX.SETS.field=function(it){
  var f=PX.fieldOf(it),o=[[PX.soil("field",G&&G.wx==="rain"||indItem("sprnk")>0?1:0),48,64,0,.3]].concat(cropRows(it,f,[14,31,48,65,82],[21,39,57]));
  if(f&&f.net&&f.c)o.push([PX.sprite("cropnet",96,54,function(p){var N=PX.PAL.grey;[4,48,90].forEach(function(x){p(x,8,2,44,N[3]);});for(var y=4;y<34;y+=4)p(3,y,90,1,"rgba(255,255,255,.75)");for(var x=3;x<94;x+=6)p(x,4,1,30,"rgba(255,255,255,.6)");p(3,3,90,2,N[0]);},null),48,60,0,60]);return o;
};
PX.SETS.gbed=function(it){return [[PX.soil("gbed",1),32,31]].concat(cropRows(it,PX.fieldOf(it),[10,25,40,55],[15]).map(function(q){q[4]=31.5;return q;}));};

/* 作物長大、客房的床變了，場景就重畫 */
var _iKey=staticKey;staticKey=function(){
  var k=v2co(),L=k&&v2L(k);if(!L||k==="food")return _iKey();
  return _iKey()+"|"+(k==="farm"?(G.wx==="rain"?"r":"")+L.f.map(function(f){return (f.c||f.st||"-")+(f.c?f.st==="ripe"?4:PX.cropSt(f.g):"")+(f.net?"n":"");}).join(","):k==="inn"?innKeys().map(PX.bedSt).join("")+ihIn(L).length:"");
};

/* ================= 制服 =================
   在原本的人物上加帽子、圍裙、背心。帽子會超出頭頂，所以圖往上多 8 像素（drawPerson 會對齊腳）。 */
PX.wearOf=function(s){var k=v2co(),x=k&&indRole(s.role);return x&&x.wear||"";};
var _iLook=PX.look;PX.look=function(p){
  if(p.lk)return Object.assign({},p.lk);var o=_iLook(p),s=p.kind==="staff"?findStaff(p.sid):null,w=s&&PX.wearOf(s);
  if(w){o.wear=w;o.top=s.skill>=65?1:0;o.suit=w==="suit";if(["chef","maid","coat"].indexOf(w)>=0)o.fit=1;else if(o.fit===2)o.fit=0;if(o.style===5)o.style=0;}
  return o;
};
var _iPerson=PX.person;PX.person=function(o){
  var w=o.wear;if(!w)return _iPerson(o);
  var b=_iPerson(o);return PX.sprite("w"+w+(o.top||0)+"_"+o.act+"_"+o.dir+"_"+o.f+"|"+[o.shirt,o.fit,o.skin,o.hair,o.style,o.suit?1:0].join("|"),24,40,function(p0,c){
    var N=PX.PAL.grey,B=PX.PAL,O=PX.OUT,W=B.wood,type=o.act==="type",d=(o.act==="walk"&&o.f%2===1)||(o.act==="idle"&&o.f===1)?1:0,dn=o.dir==="down",up=o.dir==="up",sd=!dn&&!up,R=B[o.shirt]||B.blue;
    c.drawImage(b,0,8);function h(x,y,a,e,col){p0(x,8+y+d,a,e,col);}                 // 頭和身體一起上下 1 像素
    function hat(x,y,a,e,col){p0(x-1,8+y+d,a+2,e,O);p0(x,7+y+d,a,e+2,O);p0(x,8+y+d,a,e,col);}
    function body(col,lo,x,a){if(sd){h(12,16,4,7,col);h(12,22,4,1,lo);}else if(dn){h(x===undefined?8:x,17,a||8,6,col);h(x===undefined?8:x,22,a||8,1,lo);}}
    function ties(col){if(up){h(7,20,10,1,col);h(11,19,2,4,col);}}
    if(w==="chef"){hat(6,-5,12,6,N[0]);hat(5,-4,14,3,N[0]);hat(7,0,10,3,N[1]);h(6,-5,12,6,N[0]);h(5,-4,14,3,N[0]);h(7,-4,1,4,N[2]);h(11,-5,1,5,N[2]);h(15,-4,1,4,N[2]);h(7,0,10,3,N[1]);h(7,2,10,1,N[2]);body(N[0],N[2]);if(dn){h(9,17,1,1,N[4]);h(9,19,1,1,N[4]);h(13,17,1,1,N[4]);h(13,19,1,1,N[4]);h(9,15,6,2,B.red[0]);}if(up){h(7,16,10,7,N[0]);h(9,15,6,1,B.red[0]);}}
    if(w==="maid"){body(N[0],N[2],8,8);if(dn){h(8,16,2,2,N[0]);h(14,16,2,2,N[0]);}ties(N[0]);h(sd?7:7,2,sd?9:10,2,N[0]);h(sd?8:8,1,sd?6:8,1,N[0]);h(sd?9:10,2,2,1,R[2]);}
    if(w==="vest"){if(up)h(7,17,10,6,R[3]);else if(dn){h(7,16,3,7,R[3]);h(14,16,3,7,R[3]);h(10,17,4,6,N[0]);h(10,16,4,2,B.red[0]);h(11,16,2,1,B.gold[1]);h(8,19,2,1,B.gold[1]);}else{h(8,16,7,7,R[3]);h(14,17,2,3,N[0]);}}
    if(w==="apron"){body(R[0],R[1],8,8);if(dn){h(8,16,1,2,R[0]);h(15,16,1,2,R[0]);h(10,20,4,2,R[1]);}ties(R[0]);}
    if(w==="headset"){if(up)h(6,3,12,1,N[5]);else h(sd?8:7,1,sd?7:10,1,N[5]);if(!sd){h(4,9,2,4,N[5]);h(18,9,2,4,N[5]);}else h(10,9,3,4,N[5]);if(dn){h(5,13,1,2,N[5]);h(6,14,3,1,N[5]);}if(sd){h(12,13,4,1,N[5]);}}
    if(w==="cap"){hat(6,1,12,4,R[2]);h(6,1,12,4,R[2]);h(8,1,6,1,R[1]);if(dn){h(5,5,14,2,R[3]||R[2]);h(10,2,4,2,N[0]);}if(sd)h(13,5,7,2,R[3]||R[2]);}
    if(w==="helmet"){hat(6,0,12,5,B.gold[2]);h(6,0,12,5,B.gold[2]);h(7,0,5,1,B.gold[0]);h(5,5,14,1,B.gold[3]);h(10,0,4,5,B.red[0]);if(dn)h(6,6,12,3,B.blue[1]);if(sd)h(13,6,5,3,B.blue[1]);if(up){h(5,16,14,8,B.orange[2]);h(5,16,14,2,B.orange[1]);h(8,19,8,3,N[0]);}}
    if(w==="straw"){hat(7,-1,10,5,B.gold[1]);hat(2,4,20,2,B.gold[2]);h(7,-1,10,5,B.gold[1]);h(7,-1,4,1,B.gold[0]);h(7,3,10,1,B.red[0]);h(2,4,20,2,B.gold[2]);h(3,4,12,1,B.gold[1]);if(!up){h(sd?12:9,16,1,7,B.blue[3]);h(sd?14:14,16,1,7,B.blue[3]);if(dn)h(9,20,6,3,B.blue[2]);}else{h(9,16,1,7,B.blue[3]);h(14,16,1,7,B.blue[3]);}}
    if(w==="scarf"){h(6,2,12,4,R[2]);h(7,1,10,1,R[2]);h(5,4,2,6,R[2]);if(!sd)h(17,4,2,6,R[2]);h(8,3,1,1,N[0]);h(12,2,1,1,N[0]);h(15,4,1,1,N[0]);if(up){h(6,4,12,7,R[2]);h(10,11,4,3,R[3]);h(9,6,1,1,N[0]);h(13,8,1,1,N[0]);}body(R[0],R[1],8,8);}
    if(w==="coat"){if(up)h(6,16,12,8,N[0]);else if(dn){h(6,16,4,8,N[0]);h(14,16,4,8,N[0]);h(9,17,1,6,N[2]);h(14,17,1,6,N[2]);h(15,18,2,2,B.leaf[2]);}else h(8,16,6,8,N[0]);h(6,24,sd?9:12,2,N[1]);}
    if(w==="clip"){if(dn&&!type){h(13,18,6,6,W[3]);h(14,19,4,4,N[0]);h(15,17,2,1,N[4]);}if(sd){h(14,18,4,6,W[3]);h(15,19,3,4,N[0]);}if(dn)h(8,17,3,2,B.gold[2]);}
    if(o.top&&dn&&w!=="suit")h(15,18,1,2,B.gold[2]);                        // 能力 65 以上：金色名牌
  },null);
};
/* 站在工作台前面的人不坐下；房務人員出門會推車 */
PX.stands=function(p){if(p.kind!=="staff"||!p.sit||p.state!=="work")return false;var s=findStaff(p.sid),q=s&&s.seat&&(SP.slots[s.seat.k]||[])[s.seat.i];return !!(q&&q.it&&BD.ITEMS[q.it.t].stand);};
PX.cartS=function(){return PX.asset("hk_cart",24,28,function(p){var N=PX.PAL.grey,B=PX.PAL;p(2,8,16,14,N[2]);p(2,8,16,1,N[0]);p(2,8,1,14,N[1]);p(17,8,1,14,N[4]);p(4,5,12,3,N[0]);p(4,3,9,2,B.blue[1]);p(4,11,12,3,B.green[1]);p(4,16,12,3,N[0]);p(18,6,4,14,B.leaf[1]);p(18,6,4,1,B.leaf[0]);p(3,23,3,3,N[6]);p(14,23,3,3,N[6]);p(14,1,2,4,B.red[0]);});};
var _iDraw=drawPerson;drawPerson=function(c,p){
  if(PX.stands(p)){                                                // 工作時偶爾左右看、手有動作
    var o=PX.look(p),X=Math.round(p.x),Y=Math.round(p.y),t=OFF.t+(p.sid||0)*.7,S;o.dir=p.face===0?"up":"down";o.act=p.face===0&&Math.sin(t*.8)>-.3?"walk":"idle";o.f=o.act==="walk"?[0,1,2,1][Math.floor(t*3)%4]:Math.floor(t*1.4)%2;if(o.act==="walk")o.f=o.f===1?1:o.f;
    c.imageSmoothingEnabled=false;c.fillStyle=PX.SHADE;c.fillRect(X-7,Y+7,14,3);S=PX.person(o);PX.put(c,S,X-12,Y+10-S.height,false);
    if(p===OFF.selP)PX.icons.push(function(){PX.corners(c,X-15,Y-25,30,37,7,2,PX.PAL.gold[2]);});if(p.bubble&&CAM.z>.55)PX.icons.push(function(){PX.put(c,PX.bubble(p.bubble),X+6,Y-38);});return;
  }
  if(p.job==="cart"&&!p.sit){var m=PX.mem.get(p),f=m&&m.flip;PX.put(c,PX.cartS(),Math.round(p.x)+(f?-32:9),Math.round(p.y)-17,!!f);}
  _iDraw(c,p);
};

/* ================= 現場的作息：週末輪班、客人、下田、打掃 ================= */
function onSite(s){var L=v2L(v2co());return !!L&&!!L.open&&!!indRole(s.role)&&indRole(s.role).layer!=="mgmt"&&!!ROLES[s.role].ind||!!L&&!!L.open&&s.role==="farmer";}
var _iOff=offToday;offToday=function(s){return onSite(s)?(s.id+G.dow)%7===0||(s.id+G.dow)%7===3:_iOff(s);};
var _iEnd=endOf;endOf=function(s,e){return onSite(s)&&v2co()!=="farm"?Math.max(e,1235):_iEnd(s,e);};
var _iLunch=noLunch;noLunch=function(s){return onSite(s)&&v2co()!=="farm"||_iLunch(s);};
/* 去別的地方工作一下：房務去客房、農夫和採收工人下田、服務生走到桌邊 */
var _iJob=jobSpot;jobSpot=function(p,s){
  var k=v2co(),L=k&&v2L(k),q;if(!L||!L.open||p.f!==1)return _iJob(p,s);
  if(k==="inn"&&s.role==="maid"){var l=innKeys().filter(function(r){return floorOf(r)===1&&PX.bedSt(r)===2;});if(!l.length)l=innKeys().filter(function(r){return floorOf(r)===1;});q=roomSpot(l);if(q)p.job="cart";return q;}
  if(k==="inn"&&s.role==="fixer")return roomSpot(innKeys().filter(function(r){return floorOf(r)===1;}));
  if(k==="farm"&&["farmer","picker","agron"].indexOf(s.role)>=0){var F=SP.fl[1].B.items.filter(function(i){return i.t==="field";});if(!F.length)return roomSpot(roomsOn("ghouse",1));var i=F[Math.floor(Math.random()*F.length)];q=here(i.x+.4+Math.random()*2.2,i.y+.5+Math.random()*1.2,1);return q<0?null:spotOf(q);}
  if(k==="food"&&s.role==="waiter")return roomSpot(roomsOn("dining",1));
  return _iJob(p,s);
};
function onOpen(k){var L=v2L(k);return !!L&&!!L.open;}
function dinnerTime(){return v2co()==="food"&&onOpen("food")&&G.dow<5&&G.clock>720&&G.clock<1215;}      // 晚餐尖峰照正常速度走（main.js 會看）
function guestLook(){var r=Math.random,h=["blue","pink","gold","green","orange","purple","leaf"];return {shirt:h[Math.floor(r()*7)],fit:Math.floor(r()*3),skin:PX.SKINS[Math.floor(r()*6)],hair:PX.HAIRS[Math.floor(r()*8)],style:Math.floor(r()*5),suit:false};}
function guestNew(at,st){var h=at||streetSpot(),p={kind:"guest",f:1,x:h.x*TS,y:h.y*TS,path:[],hidden:false,state:st,walk:0,shirt:"#5b9fd8",skin:SKIN[0],hair:HAIR[0],lk:guestLook(),until:0};if(at&&at.n!==undefined)p.at=at.n;return p;}
function guestSpawn(dt,gm){
  var k=v2co(),L=k&&v2L(k);if(!L||!L.open||indShut(k)||curFloor()>1||!G.started)return;
  var t=G.clock,all=OFF.people.filter(function(p){return p.kind==="guest";}),n=all.length,go=Math.random()<dt*Math.min(6,gm*3),p,q;if(!go)return;
  if(k==="food"){
    var pk=t>690&&t<810?"lu":t>1050&&t<1210?"di":"",r=L.t?Math.min(1,L.t[pk||"lu"].g/Math.max(1,fdSeats()*2.4)):.6,cap=Math.min(22,Math.ceil(fdSeats()*(pk?r:.18)));
    if(t<600||t>1215||n>=cap||G.wx==="storm"&&Math.random()<.6)return;p=guestNew(null,"in");p.until=0;q=sitSpot(roomsOn("dining",1))||roomSpot(roomsOn("waita",1));if(q&&goTo(p,q))OFF.people.push(p);return;
  }
  if(k==="inn"){
    if(t>540&&t<680){if(n<Math.min(6,ihIn(L).length)&&L.gm!==G.day){q=roomSpot(ihIn(L).filter(function(r){return SP.reg[r]&&floorOf(r)===1;}));if(q){p=guestNew(q,"out");OFF.people.push(p);goTo(p,streetSpot());}}return;}
    if(t>880&&t<1180&&n<Math.min(7,Math.max(1,ihIn(L).length))){p=guestNew(null,"in");p.inn=1;if(goTo(p,roomSpot(roomsOn("ihall",1))))OFF.people.push(p);}return;
  }
  if(t<600||t>1050)return;var tour=G.dow>=5&&roomsOn("agtour",1).length,st=roomsOn("stall",1);if(!tour&&(L.ch!==2||!st.length)||n>=(tour?7:3))return;
  p=guestNew(null,"in");if(goTo(p,roomSpot(tour?roomsOn("agtour",1):st)))OFF.people.push(p);
}
function guestStep(p){
  p.sit=false;var t=G.clock;
  if(p.state==="in"&&!enRoute(p)){p.state="stay";p.until=t+(p.inn?8+Math.random()*10:v2co()==="food"?35+Math.random()*35:15+Math.random()*25);p.bubble=p.inn?null:"talk";}
  if(p.state==="stay"){sitDown(p);if(t>p.until||t>1240){p.bubble=null;var L=v2L("inn");if(p.inn&&L){p.inn=0;var q=roomSpot(innKeys().filter(function(r){return floorOf(r)===1;}));if(q&&goTo(p,q)){p.state="room";return;}}p.state="out";goTo(p,streetSpot());}return;}
  if(p.state==="room"&&!enRoute(p)||p.state==="out"&&!enRoute(p))p.dead=true;
}
var _iPeople=updatePeople;updatePeople=function(dt,gm){
  if(gm>0&&v2co()){guestSpawn(dt,gm);OFF.people.forEach(function(p){if(p.kind==="guest")guestStep(p);});}
  _iPeople(dt,gm);
};
/* 熟了的田上面有一個小籃子 */
PX.ripeB=function(){return PX.sprite("status_ripe",20,20,function(p){var N=PX.PAL.grey,B=PX.PAL,W=B.wood;p(2,1,16,12,N[0]);p(1,2,18,10,N[0]);p(2,12,16,1,N[2]);p(8,13,4,2,N[0]);p(9,15,2,2,N[0]);p(5,6,10,5,W[2]);p(5,6,10,1,W[1]);p(5,10,10,1,W[4]);p(6,3,3,3,B.red[0]);p(9,3,3,3,B.leaf[2]);p(12,4,2,2,B.orange[2]);});};
PX.fxHigh.push(function(c,z){
  var L=v2L(v2co());if(!L||v2co()!=="farm"||z<.45||PX.mute)return;var F=SP.fl[curFloor()];if(!F)return;
  L.f.forEach(function(f,i){if(f.st!=="ripe"||(f.fl||1)!==curFloor())return;var it=BD.find(F.B,f.i);if(!it)return;var w=BD.ITEMS[it.t].w*32,y=SETTINGS.calm?0:Math.round(Math.sin(OFF.t*2.4+i)*2);PX.put(c,PX.ripeB(),it.x*32+w/2-10,it.y*32-10+y);});
});
