"use strict";
/* ================= 上市、政策、天災：像素畫面 =================
   紀念家具、抗議的人和牌子、天災的畫面。只畫不改遊戲。 */
Object.keys(BD.ITEMS).forEach(function(k){if(BD.ITEMS[k].mem)PX.ONE[k]="fi:"+k;});
/* 很奇怪的合照 */
PX.ONE.p_photo="fi:p_photo";
/* 門口的抗議：人、牌子、雨天的傘。人數跟著階段變多 */
PX.fxHigh.push(function(c,z,dt){
  if(!G||!G.pol||!G.pol.on.length||G.demo||curFloor()!==1||G.clock<510||G.clock>1140)return;var wet=G.wx==="rain"||G.wx==="storm",calm=typeof SETTINGS!=="undefined"&&SETTINGS.calm;
  G.pol.on.forEach(function(o,k){var P=PROT_BY[o.id],n=2+o.lv*2,x0=1130+k*220;for(var i=0;i<n;i++){var x=x0+i*21,y=1004+(i%2)*9,b=calm?0:Math.round(Math.sin(OFF.t*5+i)*1.5);PX.folk(c,PX.xFolk(i+o.d0%5,-1),x,y);
    if(wet){c.fillStyle=["#c0504a","#3f7fb5","#4f9a5b","#d8a94a"][i%4];c.fillRect(x-1,y-6,22,5);c.fillRect(x+3,y-9,14,3);}
    else if(i%2===0){c.fillStyle="#8a5a33";c.fillRect(x+15,y-20+b,2,26);c.fillStyle="#3b2417";c.fillRect(x-3,y-34+b,38,16);c.fillStyle="#fff6e2";c.fillRect(x-2,y-33+b,36,14);if(i%4===0){c.fillStyle="#b03a34";c.font="700 9px sans-serif";c.textAlign="center";c.textBaseline="middle";c.fillText(P.sign.slice(0,4),x+16,y-26+b);c.textAlign="left";c.textBaseline="alphabetic";}else{c.fillStyle="#b03a34";c.fillRect(x+3,y-29+b,24,2);c.fillRect(x+3,y-25+b,18,2);}}}});
});
/* 天災：紀念品 */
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
