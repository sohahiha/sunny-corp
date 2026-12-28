"use strict";
/* ================= 資安應變部門樹：部門家具像素圖 =================
   載入順序：pixel-ind2.js 之後，覆蓋它給部門家具的通用圖。
   沿用目前像素風：深棕描邊（PX.asset 自動描邊）、接觸陰影、程式繪製不用圖檔。
   依形狀分類：監控牆（政策牆／風險熱力圖／端點狀態／流水線／雲端戰情／門禁監視）、
   機櫃主機（NGFW／弱點掃描／Fuzzing／MFA 終端／HSM／程式碼掃描）、
   測試台（AI 模型／OT 工控）、部門工作座位（螢幕＋桌面＋椅子，六大系配色）。 */
(function(){
  var HUE=["leaf","blue","red","blue","green","orange"];
  CY3_ROOM_KEYS.forEach(function(id){
    PX.HUE[id]=HUE[CY3_ROOM[id].sys];
    PX.FLOOR[id]=["tile",HUE[CY3_ROOM[id].sys]];
  });
  var TONE=[["#cfe0b8","#7a8a5a","#46543a"],["#b8c8e8","#5a7ab0","#2f4a73"],
    ["#f0c0c0","#c9584e","#7a2f2f"],["#bcd2ee","#4a7ab8","#2a4a73"],
    ["#b8e0d0","#3f8c7a","#1f4a3e"],["#f0d8a8","#c07a3a","#7a4a1f"]];
  function sysOf(id){
    var dept=CY3_FURN_DEPT[id];
    return dept?CY3_DEPT[dept].sys:1;
  }
  function spr(id,T,c){
    return PX.asset("cy3_"+id,T.w*32,T.h*32,function(p){
      var W=T.w*32,H=T.h*32,N=PX.PAL.grey,i,j;
      p(2,H-4,W-4,3,"rgba(60,40,20,.25)");                                    // 接觸陰影
      if(/wall|map$/.test(id)){                                               // 監控牆：大螢幕＋部門內容
        p(3,3,W-6,Math.round(H*.62),N[7]);p(5,5,W-10,Math.round(H*.62)-4,c[2]);
        if(id==="riskmap"){                                                   // 風險熱力圖：紅黃綠格
          var heat=["#5fae4d","#d9a840","#d94f45","#d9a840","#5fae4d","#d94f45",
                    "#d9a840","#5fae4d","#d9a840","#d94f45","#d9a840","#5fae4d"];
          for(j=0;j<3;j++)for(i=0;i<4;i++)
            p(9+i*Math.round((W-18)/4),8+j*6,Math.round((W-18)/4)-3,4,heat[j*4+i]);
        }else if(id==="cctvwall"){                                            // 門禁監視：四格畫面
          for(j=0;j<2;j++)for(i=0;i<2;i++){
            p(8+i*Math.round(W/2)-4,7+j*9,Math.round(W/2)-12,7,i+j?"#3a4a5a":"#5a7a8a");
            p(11+i*Math.round(W/2)-4,9+j*9,4,3,"#d94f45");}
        }else if(id==="pipewall"){                                            // CI/CD 流水線：節點串連
          p(10,13,W-20,3,c[0]);
          for(i=0;i<4;i++){var x=12+i*Math.round((W-24)/3);
            p(x-4,8,9,11,i===2?"#d9a840":"#5fae4d");p(x-2,11,5,2,"#ffffff");}
        }else if(id==="cloudwall"){                                           // 雲端戰情：雲＋節點
          p(Math.round(W/2)-16,7,32,9,"#ffffff");p(Math.round(W/2)-10,4,20,7,"#ffffff");
          for(i=0;i<4;i++)p(12+i*Math.round((W-24)/3),19,4,4,i?"#7cc6c4":"#d94f45");
        }else if(id==="edrwall"){                                             // 端點狀態：主機點陣
          for(j=0;j<3;j++)for(i=0;i<6;i++)
            p(10+i*Math.round((W-20)/6),8+j*6,5,4,(i+j*6)%7===3?"#d94f45":"#7cc6c4");
        }else{                                                                // 政策牆：文件行
          p(9,7,W-18,Math.round(H*.62)-8,"#fff8ec");
          for(j=0;j<3;j++)p(13,10+j*5,W-26-(j*9),2,c[1]);
          p(W-22,Math.round(H*.62)-9,8,6,"#d94f45");
        }
        p(6,Math.round(H*.68),W-12,5,c[1]);p(9,H-9,5,6,N[5]);p(W-14,H-9,5,6,N[5]);
        return;
      }
      if(id==="aimodel"||id==="ottest"){                                      // 測試台：檯面＋模型節點／PLC 面板
        var ty=Math.round(H*.55);
        PX.block(p,2,ty,W-4,8,H-ty-10,[c[0],c[1],c[1],c[2]]);
        p(6,ty-16,26,14,N[6]);p(8,ty-14,22,10,c[2]);
        if(id==="aimodel"){
          for(i=0;i<3;i++)for(j=0;j<2;j++)p(11+i*7,ty-12+j*5,3,3,j?"#c9a8e8":"#7cc6c4");
          p(14,ty-10,14,1,c[0]);p(14,ty-6,14,1,c[0]);
        }else{
          for(i=0;i<4;i++)p(11+i*5,ty-12,3,3,i===2?"#d94f45":"#5fae4d");
          p(11,ty-7,18,2,"#d9a840");
        }
        p(W-24,ty-13,17,11,"#ffffff");p(W-21,ty-10,11,2,c[1]);p(W-21,ty-6,8,2,N[3]);
        return;
      }
      if(T.seat){                                                             // 部門工作座位：雙螢幕＋桌面＋椅子
        var dy=Math.round(H*.44);
        p(6,dy-18,22,15,N[6]);p(8,dy-16,18,11,c[2]);
        p(10,dy-14,10,2,c[0]);p(10,dy-10,13,2,"#7cc6c4");p(10,dy-6,7,2,c[0]);
        p(W-24,dy-15,16,12,N[6]);p(W-22,dy-13,12,8,c[2]);p(W-20,dy-11,8,2,c[0]);
        PX.block(p,2,dy,W-4,8,H-dy-12,[c[0],c[1],c[1],c[2]]);
        p(W-20,dy-6,13,5,"#ffffff");p(W-18,dy-4,9,2,c[1]);
        p(Math.round(W/2)-7,H-11,14,7,c[2]);p(Math.round(W/2)-7,H-11,14,2,c[0]);
        return;
      }
      /* 機櫃主機：NGFW／弱點掃描／Fuzzing／MFA 終端／HSM／程式碼掃描 */
      PX.block(p,4,6,W-8,9,H-18,[N[2],N[4],N[4],N[6]]);
      for(j=0;j<3;j++){
        p(8,11+j*8,W-16,5,c[2]);
        for(i=0;i<3;i++)p(11+i*6,13+j*8,3,2,(i+j)%3?"#5fae4d":"#d94f45");
      }
      if(id==="hsmrack"){                                                     // HSM：金色鎖頭
        p(Math.round(W/2)-5,H-22,10,9,"#d9a840");p(Math.round(W/2)-2,H-19,4,4,c[2]);
        p(Math.round(W/2)-4,H-27,8,6,"#d9a840");p(Math.round(W/2)-2,H-26,4,4,N[2]);
      }else if(id==="mfaterm"){                                               // MFA：指紋＋鍵盤
        p(Math.round(W/2)-6,H-24,12,12,"#7cc6c4");
        for(i=0;i<3;i++)p(Math.round(W/2)-4+i*3,H-21,2,6,c[2]);
      }else if(id==="fuzzbox"){                                               // Fuzzing：波形
        for(i=0;i<6;i++)p(8+i*3,H-16-(i%3)*3,2,4+(i%3)*3,"#c9a8e8");
      }else if(id==="ngfw"){                                                  // NGFW：盾形標誌
        p(Math.round(W/2)-5,H-24,10,11,c[1]);p(Math.round(W/2)-2,H-21,4,5,"#ffffff");
      }
    });
  }
  CY3_FURN_RAW.forEach(function(a){
    var id=a[0];
    PX.SETS[id]=function(it){
      var T=BD.ITEMS[id];
      return [[spr(id,T,TONE[sysOf(id)]),T.w*16,T.h*32-2]];
    };
  });
})();
