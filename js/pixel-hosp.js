"use strict";
/* ================= 醫院科別系統：專科家具像素圖 =================
   載入順序：pixel-ind2.js 之後，覆蓋它給新家具的通用圖。
   沿用目前像素風：深棕描邊（PX.asset 自動描邊）、接觸陰影、程式繪製不用圖檔。
   依設備形狀分類：掃描環（心導管、直線加速器、PET、質子、手術機器人、近視雷射）、
   床椅（產檯、保溫箱、牙科診療椅、針灸床、睡眠監測床、化療椅、美容床）、
   機身加螢幕（內視鏡、超音波、呼吸器、培養箱、定序儀等）、櫃架、工作台、沙發。 */
(function(){
  var HUE=["blue","red","pink","gold","green","purple","leaf","grey","orange"];
  HOSP_ROOM_KEYS.forEach(function(id){
    PX.HUE[id]=HUE[HOSP_ROOM[id].sys];
    PX.FLOOR[id]=["tile",HUE[HOSP_ROOM[id].sys]];
  });
  var TONE=["#5b9fd8","#c9584e","#df6a93","#d9a840","#5fb08a","#9469c4","#5fae4d","#8a93a5","#e97b34"];
  var DEPT_SYS={};
  HOSP_KEYS.forEach(function(id){DEPT_SYS[HOSP_DEPT[id].room]=HOSP_DEPT[id].sys;});
  function sysOf(id){
    var found=0;
    HOSP_ROOM_KEYS.forEach(function(r){
      var q=HOSP_ROOM[r];
      if((q.need+" "+q.plus).split(" ").some(function(t){return t.split(/[:*]/)[0]===id;}))found=q.sys;
    });
    return found;
  }
  function spr(id,T,c){
    return PX.asset("hosp_"+id,T.w*32,T.h*32,function(p){
      var W=T.w*32,H=T.h*32,N=PX.PAL.grey;
      p(2,H-4,W-4,3,"rgba(60,40,20,.25)");                                    // 接觸陰影
      if(/cath|linac|pet|nuc|proton|robot|laser$/.test(id)){                  // 掃描環＋檢查床
        p(6,4,W-24,H-18,N[2]);p(10,8,W-32,H-26,N[6]);p(14,12,W-40,H-34,"#b8d8e8");
        p(Math.round(W/2)-14,Math.round(H/2)-3,28,5,c);
        p(8,H-16,W-16,7,"#ffffff");p(8,H-16,W-16,2,c);p(12,H-9,5,5,N[5]);p(W-17,H-9,5,5,N[5]);
        p(W-16,10,10,16,N[6]);p(W-14,13,6,4,"#7cc6c4");p(W-14,19,4,3,c);return;
      }
      if(/incub/.test(id)){                                                    // 新生兒保溫箱
        p(4,10,W-8,H-24,"#d9ebf7");p(7,13,W-14,H-32,"#ffffff");
        p(14,H-26,16,7,"#f5b6c9");p(17,H-29,7,5,"#e8b68e");
        p(4,H-14,W-8,6,c);p(8,H-8,5,5,N[5]);p(W-13,H-8,5,5,N[5]);return;
      }
      if(/deliv|dentchair|acu|sleep|chemochair|aesth/.test(id)){             // 產檯/診療椅/針灸床/監測床/化療椅/美容床
        p(3,Math.round(H*.38),W-6,9,c);p(3,Math.round(H*.38),W-6,3,"#ffffff");
        p(5,Math.round(H*.38)-9,Math.round(W*.42),10,"#ffffff");p(7,Math.round(H*.38)-7,Math.round(W*.3),4,"#f0f0f0");
        p(5,H-12,5,8,N[5]);p(W-10,H-12,5,8,N[5]);
        if(id==="hpm_dentchair"){p(W-16,4,11,13,N[6]);p(W-14,6,7,4,"#fff3b0");p(W-12,17,3,H-30,N[5]);}
        if(id==="hpm_sleep"||id==="hpm_chemochair"){p(W-14,6,10,12,N[6]);p(W-12,8,6,3,"#7cc6c4");p(W-12,13,4,2,c);}
        if(id==="hpm_deliv"){p(6,6,4,H-20,N[5]);p(W-10,6,4,H-20,N[5]);}
        return;
      }
      if(/herbcab|nutri/.test(id)){                                            // 中藥櫃/食物模型櫃
        p(3,4,W-6,H-10,"#9c6838");p(3,4,W-6,4,"#cc9a5e");
        for(var y=13;y<H-10;y+=11)for(var x=7;x<W-12;x+=13){p(x,y,9,7,"#f7e6c8");p(x+3,y+2,3,3,c);}
        return;
      }
      if(/couch/.test(id)){                                                    // 諮商沙發
        p(3,Math.round(H*.34),W-6,Math.round(H*.42),c);p(3,Math.round(H*.34),W-6,4,"#ffffff");
        p(3,Math.round(H*.34),7,Math.round(H*.5),c);p(W-10,Math.round(H*.34),7,Math.round(H*.5),c);
        p(12,Math.round(H*.52),W-24,3,"rgba(60,40,20,.25)");p(6,H-8,4,4,N[5]);p(W-10,H-8,4,4,N[5]);return;
      }
      if(/path|dentlab|kidtable|entunit|slit/.test(id)){                      // 工作台＋工具/儀器
        var ty=Math.round(H*.46);
        PX.block(p,2,ty,W-4,8,H-ty-12,["#f7e6c8","#cc9a5e","#cc9a5e","#9c6838"]);
        p(8,ty-14,18,13,N[6]);p(10,ty-12,14,8,"#2b6a64");p(12,ty-10,8,2,"#7cc6c4");p(12,ty-6,10,2,c);
        p(W-20,ty-7,13,6,"#ffffff");p(W-18,ty-5,9,2,c);
        p(Math.round(W/2)-7,H-11,14,7,c);p(Math.round(W/2)-7,H-11,14,2,"#ffffff");return;
      }
      /* 其餘設備：機身＋螢幕＋行業色細節（洗腎機、內視鏡、超音波、呼吸器、培養箱、定序儀、腦波、肺功能、麻醉機、器官保存箱、急救推車、皮膚雷射） */
      PX.block(p,3,Math.round(H*.34),W-6,9,H-Math.round(H*.34)-13,["#eceef3","#c5cad6","#c5cad6","#8c92a6"]);
      p(7,Math.round(H*.34)-15,Math.round(W*.52),15,N[6]);
      p(9,Math.round(H*.34)-13,Math.round(W*.52)-4,9,"#2b6a64");
      p(11,Math.round(H*.34)-11,Math.max(4,Math.round(W*.3)),2,"#7cc6c4");
      p(11,Math.round(H*.34)-7,Math.max(3,Math.round(W*.22)),2,c);
      p(W-18,Math.round(H*.34)-10,11,9,"#ffffff");p(W-16,Math.round(H*.34)-8,7,2,c);p(W-16,Math.round(H*.34)-4,5,2,N[3]);
      if(id==="hpm_dial"){p(9,Math.round(H*.34)+12,10,12,"#d94f45");p(11,Math.round(H*.34)+14,6,3,"#ffffff");}
      if(id==="hpm_trauma"){p(Math.round(W/2)-2,Math.round(H*.34)+11,5,13,"#d94f45");p(Math.round(W/2)-6,Math.round(H*.34)+15,13,5,"#d94f45");}
    });
  }
  HOSP_FURN_RAW.forEach(function(a){
    var id=a[0];
    PX.SETS[id]=function(it){
      var T=BD.ITEMS[id];
      return [[spr(id,T,TONE[sysOf(id)]),T.w*16,T.h*32-2]];
    };
  });
})();
