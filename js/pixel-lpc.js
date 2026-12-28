"use strict";
/* ================= 人物（LPC 素材） =================
   地圖上每一個人都從這裡畫：身體、頭、頭髮、衣服、帽子一層一層疊起來，灰色的素材再染色。
   素材在 js/data-lpc.js（原圖 assets/lpc/people.png，作者名單 assets/lpc/CREDITS.txt）。
   外觀 o：act(idle/walk/type/sit) dir(down/up/side) f 第幾格 shirt(色系名) fit(0 素色 1 襯衫 2 背心) skin hair style suit tie wear(制服) xm(聖誕打扮)
   sex("m"/"f") old(0 年輕 1 中年 2 老人) n(固定的亂數) 沒有給的話，會從膚色和髮色推出一個固定的樣子。 */
var LPC={img:new Image(),ok:false,sheets:{},n:0,max:160};
LPC.img.onload=function(){LPC.ok=true;if(typeof UI!=="undefined"&&UI.render&&G&&G.started)UI.render();};LPC.img.src=LPCD.src;
LPC.HAIR=["#7a4c34","#54505c","#8c5a38","#e0b058","#c0683c","#48444e","#a07050","#6c6874"];
LPC.HM=["plain","halfmessy","idol","parted3","parted_side_bangs","buzzcut","natural","cowlick","curly_short"];
LPC.HF=["bob","relm_short","lob","bangs_bun","ponytail2","long_straight","half_up","shoulderl","braid","wavy"];
LPC.dye=function(h,i){return PX.PAL[h]?PX.PAL[h][i]||PX.PAL[h][1]:h;};
/* 一個人從下到上有哪些圖層：[素材, 顏色]；沒有顏色就用原色 */
LPC.layers=function(o){
  var si=Math.max(0,PX.SKINS.indexOf(o.skin)),hi=PX.HAIRS.indexOf(o.hair);if(hi<0)hi=1;
  var n=o.n!==undefined?o.n:si*7+hi*3+(o.style||0)*5+String(o.shirt).length,x=o.sex||(n%2?"f":"m"),old=o.old!==undefined?o.old:n%7===3?2:0,F=x==="f",w=o.wear||(o.suit?"suit":""),k=o.xm===undefined?-1:o.xm;
  var tone=o.tone!==undefined?o.tone:{0:0,1:1,3:0,5:2}[si]||0,hr=F?LPC.HF[n%10]:old===2&&n%3===0?"balding":LPC.HM[n%9],hc=old===2?(n%2?"#e4e4e8":"#bcbcc6"):old===1&&n%2?"#8c8890":LPC.HAIR[hi];
  var R=function(i){return LPC.dye(o.shirt,o.shirt==="orange"||o.shirt==="skin"||o.shirt==="wood"?Math.max(2,i):i);},L=[],W="#ffffff",pc=["#5a6488","#6a625c","#4c4c58","#8a7050"][n%4];
  if(hr==="halfmessy"&&(["chef","helmet","straw","scarf","cap"].indexOf(w)>=0||[0,4,5,7].indexOf(k)>=0))hr="plain";      // 翹起來的頭髮會穿出帽子
  function a(id,c){L.push([id,c]);}function b(id,c){a(id+"_"+x,c);}
  if(F&&LPCD.at["b_"+hr]!==undefined)a("b_"+hr,hc);
  if(k===1)a("horn_b","#a87848");
  a("body_"+x+tone);b("shoe",w==="chef"||w==="coat"?"#d8d8dc":n%3?"#7a5038":"#54505c");
  var skirt=F&&!o.act2&&(w==="maid"||(w===""||w==="suit"||w==="clip")&&n%3===0);
  if(skirt)a("skirt_f",w==="maid"?"#4c4a58":w==="suit"?"#565a78":pc);else b(w==="suit"||w==="vest"||w==="chef"?"formal":"pants",w==="suit"?"#565a78":w==="helmet"||w==="cap"?"#6478a0":w==="chef"?"#5c5c68":w==="coat"?"#7c8cac":pc);
  if(k===3){b("ls",R(1));b("vest","#58a860");}
  else if(k===6){b("shirt",W);b("jacket","#f09040");}
  else if(k===7){b("shirt",W);b("jacket",W);}
  else if(w==="suit"){b("shirt",W);b("tie",o.tie||R(2));b("jacket",["#7c86b4","#716d80","#8c7868"][n%3]);}
  else if(w==="chef"){b("shirt",W);b("apron",W);}
  else if(w==="maid"){b("ls","#4c4a58");b("apron",W);}
  else if(w==="vest"){b("shirt",W);b("tie","#d84848");b("vest",R(2));}
  else if(w==="apron"){b("shirt",W);b("apron",R(1));}
  else if(w==="helmet"){b("ls",R(1));b("vest","#ff9838");}
  else if(w==="straw"){b("ls",R(0));b("overall","#6c90d0");}
  else if(w==="scarf"){b("ls",R(1));b("apron","#f0e0b8");}
  else if(w==="coat"){b("shirt",R(0));b("jacket",W);}
  else if(w==="clip"){b("shirt",R(0));b("badge",o.top?"#ffd04c":W);}
  else if(w==="cap")b("polo",R(1));
  else if(w==="headset")b("ls",R(1));
  else if(o.fit===2){b("shirt",W);b("vest",R(1));}
  else b(o.fit===1?"shirt":n%4===2?"polo":"ls",R(o.fit===1?0:1));
  if(o.top&&w!=="suit"&&w!=="clip"&&w!=="chef")b("badge","#ffd04c");                         // 能力 65 以上：金色名牌
  a((old===2?F?"head_fo":"head_mo":F?"head_f":n%8===2?"head_mg":"head_m")+tone);
  if(!F&&(old===2?n%2===0:n%6===4))a(["bd_trim","bd_med","bd_mus"][n%3],hc);
  a("h_"+hr,hc);
  if(old===2?n%3!==1:n%5===1)a(["gl_half","gl_glasses"][n%2]);
  if(k===2||k===7)b("scarf","#e04848");
  if(k===0)a("hat_xmasn");else if(k===4)a("hat_xmas","#78a8e8");else if(k===5)a("hat_xmas","#68b858");else if(k===1)a("horn_f","#a87848");else if(k===7)a("hat_hood",W);
  else if(w==="chef")a("hat_band",W);else if(w==="maid")a("hat_head",W);else if(w==="headset")a("hat_head","#90b8e8");else if(w==="cap")a("hat_band2",R(2));
  else if(w==="helmet")a("hat_hard","#ffd040");else if(w==="straw")a("hat_kettle","#f0cc70");else if(w==="scarf")a("hat_band",R(2));
  return L;
};
/* 把圖層疊成一張 12×3 的動作圖，存起來重複用 */
LPC.sheet=function(o){
  var L=LPC.layers(o),key=L.join("|"),s=LPC.sheets[key],now=Date.now();if(s){s.used=now;return s;}
  if(LPC.n>=LPC.max){                                              // 圖太多時，只丟掉五秒內沒用到的；正在畫面上的留著
    for(var k in LPC.sheets)if(now-LPC.sheets[k].used>5000){delete LPC.sheets[k];LPC.n--;}
    LPC.max=Math.max(160,LPC.n+80);
  }
  var W=LPCD.w*12,H=LPCD.h*3,t=LPC.tmp||(LPC.tmp=document.createElement("canvas")),q,c;
  s=document.createElement("canvas");s.width=t.width=W;s.height=t.height=H;c=s.getContext("2d");q=t.getContext("2d");
  L.forEach(function(l){
    var i=LPCD.at[l[0]],x=i%LPCD.cols*W,y=Math.floor(i/LPCD.cols)*H;if(!l[1]){c.drawImage(LPC.img,x,y,W,H,0,0,W,H);return;}
    q.globalCompositeOperation="source-over";q.clearRect(0,0,W,H);q.drawImage(LPC.img,x,y,W,H,0,0,W,H);
    q.globalCompositeOperation="multiply";q.fillStyle=l[1];q.fillRect(0,0,W,H);q.globalCompositeOperation="destination-in";q.drawImage(LPC.img,x,y,W,H,0,0,W,H);c.drawImage(t,0,0);
  });
  s.used=now;LPC.n++;return LPC.sheets[key]=s;
};
/* 畫一個人：X,Y 是地圖上的位置（腳在 Y+10） */
PX.man=function(c,o,X,Y,flip){
  if(!LPC.ok)return;
  var s=LPC.sheet(o),w=LPCD.w,h=LPCD.h,sit=o.act==="type"||o.act==="sit",row=o.dir==="up"?0:o.dir==="down"?1:2;
  var col=o.act==="walk"?1+(o.f8!==undefined?o.f8:o.f%4*2):sit?11:9+(o.f||0)%2,y=Y+10-LPCD.foot+(sit?o.dir==="up"?1-(o.act==="type"&&o.f===1?1:0):-3:0);
  c.save();c.imageSmoothingEnabled=false;c.translate(flip?X+w-LPCD.cx:X-LPCD.cx,y);if(flip)c.scale(-1,1);c.drawImage(s,col*w,row*h,w,h,0,0,w,h);c.restore();
};
/* 大頭照：員工名單、員工資料用 */
LPC.face=function(s){
  if(!LPC.ok)return "";var m=LPC.sheet(PX.look({kind:"staff",sid:s.id,s:s}));
  if(!m.url){var t=document.createElement("canvas");t.width=t.height=28;t.getContext("2d").drawImage(m,LPCD.w*9+LPCD.cx-14,LPCD.h+3,28,28,0,0,28,28);m.url=t.toDataURL();}
  return '<img class="face" alt="" src="'+m.url+'">';
};
LPC.female=function(name){var i=GIVEN.indexOf(String(name).slice(1));return i>=0?i>=20:String(name).charCodeAt(String(name).length-1)%2===1;};
/* 躺在床上睡覺的客人：只畫頭，眼睛閉起來。x 是頭的中間 */
LPC.sleep=function(c,x,y,i){
  if(!LPC.ok)return;var m=LPC.sheet({shirt:"blue",fit:0,skin:PX.SKINS[0],hair:PX.HAIRS[i?1:0],n:i?0:20,sex:i?"m":"f",old:0,tone:0}),X=x-LPCD.cx;
  c.imageSmoothingEnabled=false;c.drawImage(m,LPCD.w*9,LPCD.h+5,LPCD.w,24,X,y-3,LPCD.w,24);
  c.fillStyle="#f9d5ba";c.fillRect(X+13,y+14,4,4);c.fillRect(X+21,y+14,4,4);c.fillStyle="#99423c";c.fillRect(X+13,y+17,4,1);c.fillRect(X+21,y+17,4,1);
};
