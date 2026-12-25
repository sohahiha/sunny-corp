"use strict";
/* ================= 上市、政策、天災：像素畫面 =================
   紀念家具、抗議的人和牌子、天災的畫面。只畫不改遊戲。 */
Object.assign(PX.FI,{
  /* 歪掉的鐘：架子是直的，鐘是歪的 */
  i_bell:[30,48,function(p,N,B,W){p(3,8,3,36,W[3]);p(24,8,3,36,W[3]);p(1,5,28,4,W[2]);p(1,5,28,1,W[1]);p(1,43,9,3,W[4]);p(20,43,9,3,W[4]);p(14,9,2,4,N[5]);[[13,12,6],[11,14,10],[10,17,12],[9,21,13],[8,25,15],[7,28,17]].forEach(function(q,i){p(q[0]+Math.round(i*.6),q[1],q[2],4,B.gold[2]);p(q[0]+Math.round(i*.6),q[1],3,4,B.gold[1]);p(q[0]+Math.round(i*.6)+q[2]-3,q[1],3,4,B.gold[3]);});p(9,31,18,2,B.gold[3]);p(17,33,4,4,B.gold[3]);}]
});
Object.keys(BD.ITEMS).forEach(function(k){if(BD.ITEMS[k].mem)PX.ONE[k]="fi:"+k;});
/* 很奇怪的合照 */
Object.assign(PX.FI,{p_photo:[30,46,function(p,N,B,W){p(1,6,28,24,W[3]);p(1,6,28,2,W[1]);p(4,9,22,18,"#cfe3f0");p(4,22,22,5,N[1]);[[6,B.red[0]],[11,B.blue[2]],[16,B.leaf[2]],[21,B.gold[2]]].forEach(function(q){p(q[0],16,4,7,q[1]);p(q[0],12,4,4,"#f0c9a0");p(q[0],11,4,2,W[4]);});p(9,9,9,4,N[0]);p(13,13,1,4,W[4]);p(13,30,4,12,W[3]);p(8,42,14,3,W[4]);}]});
PX.ONE.p_photo="fi:p_photo";
/* 門口的抗議：人、牌子、雨天的傘。人數跟著階段變多 */
PX.fxHigh.push(function(c,z,dt){
  if(!G||!G.pol||!G.pol.on.length||G.demo||curFloor()!==1||G.clock<510||G.clock>1140)return;var wet=G.wx==="rain"||G.wx==="storm",calm=typeof SETTINGS!=="undefined"&&SETTINGS.calm;
  G.pol.on.forEach(function(o,k){var P=PROT_BY[o.id],n=2+o.lv*2,x0=1130+k*220;for(var i=0;i<n;i++){var x=x0+i*21,y=1004+(i%2)*9,b=calm?0:Math.round(Math.sin(OFF.t*5+i)*1.5);PX.put(c,PX.xFolk(i+o.d0%5,-1),x,y);
    if(wet){c.fillStyle=["#c0504a","#3f7fb5","#4f9a5b","#d8a94a"][i%4];c.fillRect(x-1,y-6,22,5);c.fillRect(x+3,y-9,14,3);}
    else if(i%2===0){c.fillStyle="#8a5a33";c.fillRect(x+15,y-20+b,2,26);c.fillStyle="#3b2417";c.fillRect(x-3,y-34+b,38,16);c.fillStyle="#fff6e2";c.fillRect(x-2,y-33+b,36,14);if(i%4===0){c.fillStyle="#b03a34";c.font="700 9px sans-serif";c.textAlign="center";c.textBaseline="middle";c.fillText(P.sign.slice(0,4),x+16,y-26+b);c.textAlign="left";c.textBaseline="alphabetic";}else{c.fillStyle="#b03a34";c.fillRect(x+3,y-29+b,24,2);c.fillRect(x+3,y-25+b,18,2);}}}});
});
/* 天災：紀念品 */
Object.assign(PX.FI,{
  d_photo:[30,46,function(p,N,B,W){p(1,4,28,30,W[4]);p(3,6,24,26,N[0]);p(5,8,20,16,"#f0d9a8");p(5,19,20,5,B.leaf[2]);[7,11,15,19].forEach(function(x,i){p(x,14,4,8,[B.red[0],B.blue[2],B.gold[2],B.leaf[3]][i]);p(x,11,4,3,"#f0c9a0");});p(8,27,14,2,N[4]);p(13,34,4,9,W[3]);p(8,42,14,3,W[4]);}],
  d_line:[30,46,function(p,N,B,W){p(2,2,26,42,"#efe3c8");p(2,2,26,2,N[0]);p(2,24,26,20,"#cdb98f");p(2,23,26,2,"#8c6f45");p(5,28,4,2,"#b39d70");p(18,33,6,2,"#b39d70");p(9,18,12,3,N[4]);p(2,42,26,2,"#8c6f45");}]
});
PX.ONE.d_photo="fi:d_photo";PX.ONE.d_line="fi:d_line";
/* 天災的畫面：只在當天和復原的前幾天。減少動畫的設定打開時不搖晃 */
PX.fxHigh.push(function(c,z,dt){
  var C=G&&G.dis&&G.dis.cur;if(!C||C.st<2||G.demo||G.day-C.d>(C.st===2?10:9))return;var f=DIS[C.id].fx,t=OFF.t,calm=typeof SETTINGS!=="undefined"&&SETTINGS.calm,W=WORLD_W+400,H=WORLD_H+400,i;c.save();
  if(f==="flood"){c.fillStyle="rgba(84,122,150,.42)";c.fillRect(-200,940,W,H);c.fillStyle="rgba(214,232,240,.55)";for(i=0;i<26;i++){var x=(i*137+(calm?0:t*9))%W-200;c.fillRect(x,956+(i*53)%170,22+(i%3)*8,2);}}
  if(f==="dark"&&C.st===2){c.fillStyle="rgba(10,14,34,.62)";c.fillRect(-200,-200,W,H);c.fillStyle="rgba(255,226,140,.5)";for(i=0;i<7;i++){c.beginPath();c.arc(420+i*150,560+(i%3)*90,16+(calm?0:Math.sin(t*3+i)*2),0,7);c.fill();}}
  if(f==="smoke"){c.fillStyle="rgba(214,122,52,.24)";c.fillRect(-200,-200,W,H);c.fillStyle="rgba(120,96,80,.16)";for(i=0;i<9;i++){c.beginPath();c.arc((i*260+(calm?0:t*7))%W-200,120+(i*171)%900,120,0,7);c.fill();}}
  if(f==="dry"){c.fillStyle="rgba(232,190,96,.16)";c.fillRect(-200,-200,W,H);}
  if(f==="aurora"&&(G.clock>1050||G.clock<500)){for(i=0;i<5;i++){c.fillStyle=["rgba(96,220,150,.16)","rgba(120,240,190,.13)","rgba(150,130,230,.12)"][i%3];for(var j=0;j<24;j++){var q=calm?0:Math.sin(t*.6+j*.4+i)*26;c.fillRect(j*(W/24)-200,40+i*60+q,W/24+1,130);}}}
  if(f==="shake"&&G.day===C.d){c.strokeStyle="rgba(70,50,40,.55)";c.lineWidth=2;c.beginPath();for(i=0;i<5;i++){c.moveTo(300+i*210,990);c.lineTo(316+i*210,1012);c.lineTo(306+i*210,1034);c.lineTo(324+i*210,1062);}c.stroke();}
  if(f==="storm"){c.strokeStyle="rgba(220,232,240,.35)";c.lineWidth=2;c.beginPath();for(i=0;i<40;i++){var sx=(i*97+(calm?0:t*520))%W-200,sy=(i*61)%1100;c.moveTo(sx,sy);c.lineTo(sx+34,sy+7);}c.stroke();}
  c.restore();
});
