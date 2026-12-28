"use strict";
/* ================= 旅宿部門樹：部門家具像素圖 =================
   載入順序：pixel-cyber.js 之後，覆蓋通用圖。沿用目前像素風：深棕描邊
   （PX.asset 自動描邊）、接觸陰影、招牌標籤、程式繪製不用圖檔。
   依部門形狀分類：櫃檯／沙發酒廊／總機／推車／貨架／花藝／餐桌／吧檯／咖啡／
   送餐車／爐台／烤箱／冷藏／洗滌／分析牆／泳池／芳療床／親子／機櫃／工坊／
   金庫／監視牆。工作台（有座位）畫桌面＋部門小物＋椅子，八大系配色。 */
(function(){
  var HUE=["blue","green","orange","gold","blue","orange","purple","blue"];
  IDP_ROOM_KEYS.forEach(function(id){
    PX.HUE[id]=HUE[IDP_ROOM[id].sys];
    PX.FLOOR[id]=["tile",HUE[IDP_ROOM[id].sys]];
  });
  var TONE=[["#d9ebf7","#5b9fd8","#214a7d"],["#d8f1df","#4fb286","#1d5248"],
    ["#fce0c0","#e9964c","#8a4a1f"],["#f8da8a","#d9a840","#7a5a1f"],
    ["#cfe6ee","#4fb2c9","#1f5a6a"],["#f6dcb8","#d98b3e","#7a4a1f"],
    ["#e6dcf0","#9a8fd8","#4a3a7a"],["#d8e2f0","#6f8fb8","#2f4a73"]];
  function sysOf(id){
    var dept=IDP_FURN_DEPT[id];
    return dept?IDP_DEPT[dept].sys:0;
  }
  function spr(id,T,c){
    var CH=T.seat?T.h*32:Math.max(T.h*32,64);   // 1 格深的招牌家具畫成高櫃，錨點在底部
    return PX.asset("idp_"+id,T.w*32,CH,function(p){
      var W=T.w*32,H=CH,N=PX.PAL.grey,WD=PX.PAL.wood,kind=IDP_FURN[id].kind,i,j;
      p(2,H-4,W-4,3,"rgba(60,40,20,.25)");                                    // 接觸陰影
      if(T.seat){                                                             // 工作台：桌面＋部門小物＋椅子
        var dy=Math.round(H*.46);
        if(kind==="spabed"){                                                  // 芳療床：床面＋枕頭＋毛巾
          PX.block(p,3,dy-8,W-6,10,H-dy-8,[N[0],N[1],N[1],N[3]]);
          p(7,dy-13,20,8,N[0]);p(9,dy-11,16,4,c[0]);
          p(W-30,dy-4,22,6,c[1]);p(W-30,dy-4,22,2,c[0]);
          return;
        }
        if(kind==="pool"){                                                    // 救生員座椅：高腳椅＋救生圈
          p(W/2-3,dy-26,6,dy,N[4]);p(W/2-13,dy-30,26,7,c[1]);p(W/2-13,dy-30,26,2,c[0]);
          p(W/2-11,H-16,22,4,N[4]);
          p(W/2+8,dy-24,14,14,"#d94f45");p(W/2+11,dy-21,8,8,N[0]);
          p(W/2+8,dy-18,14,3,N[0]);p(W/2+13,dy-24,3,14,N[0]);
          return;
        }
        PX.block(p,2,dy,W-4,8,H-dy-12,[WD[1],WD[2],WD[2],WD[4]]);
        p(6,dy-3,W-12,3,c[1]);                                                // 桌面部門色帶
        if(kind==="chart"||kind==="server"||kind==="cctv"||kind==="phone"){   // 螢幕
          p(8,dy-20,24,17,N[6]);p(10,dy-18,20,13,c[2]);
          p(12,dy-15,12,2,c[0]);p(12,dy-11,15,2,"#7cc6c4");p(12,dy-7,9,2,c[0]);
          p(W-26,dy-14,17,11,N[6]);p(W-24,dy-12,13,7,c[2]);p(W-22,dy-10,8,2,c[0]);
        }else if(kind==="stove"||kind==="oven"){                              // 鍋具與蒸籠
          p(9,dy-12,18,10,N[4]);p(9,dy-12,18,3,N[2]);p(13,dy-16,10,4,N[5]);
          p(W-28,dy-14,19,12,WD[1]);p(W-28,dy-10,19,2,WD[3]);p(W-28,dy-6,19,2,WD[3]);
        }else if(kind==="flower"){                                            // 花瓶
          p(13,dy-10,9,10,c[2]);p(15,dy-14,5,5,c[1]);
          [[8,-20],[17,-23],[26,-19]].forEach(function(q){
            p(q[0],dy+q[1],7,7,"#df6a93");p(q[0]+2,dy+q[1]+2,3,3,"#f8da8a");});
          p(W-24,dy-8,15,8,c[0]);p(W-24,dy-8,15,2,c[1]);
        }else if(kind==="kids"){                                              // 玩具積木
          [[8,"#d94f45"],[19,"#d9a840"],[30,"#4fb286"]].forEach(function(q,i){
            p(q[0],dy-11-(i%2)*4,10,10,q[1]);p(q[0]+3,dy-8-(i%2)*4,4,4,N[0]);});
        }else{                                                                // 文件與小物
          p(9,dy-9,17,7,N[0]);p(11,dy-7,12,2,c[1]);p(11,dy-4,9,2,N[3]);
          p(W-24,dy-11,14,9,c[1]);p(W-24,dy-11,14,3,c[0]);
        }
        p(Math.round(W/2)-7,H-11,14,7,c[2]);p(Math.round(W/2)-7,H-11,14,2,c[0]); // 椅子
        return;
      }
      /* 招牌家具 */
      if(kind==="pool"){                                                      // 泳池／三溫暖：水面＋磁磚邊
        PX.block(p,2,6,W-4,10,H-16,[c[0],c[1],c[1],c[2]]);
        p(6,10,W-12,H-22,"#7cc6d9");
        for(i=0;i<Math.floor(W/18);i++)p(12+i*18,16+(i%2)*9,11,3,N[0]);
        p(6,10,W-12,3,N[0]);
        return;
      }
      if(kind==="chart"||kind==="cctv"){                                      // 分析牆／監視牆
        p(3,3,W-6,Math.round(H*.62),N[7]);p(5,5,W-10,Math.round(H*.62)-4,c[2]);
        if(kind==="cctv"){
          for(j=0;j<2;j++)for(i=0;i<2;i++){
            p(8+i*Math.round(W/2)-4,7+j*9,Math.round(W/2)-12,7,i+j?"#3a4a5a":"#5a7a8a");
            p(11+i*Math.round(W/2)-4,9+j*9,4,3,"#d94f45");}
        }else{
          for(i=0;i<5;i++){var bh=6+((i*7)%14);
            p(10+i*Math.round((W-20)/5),Math.round(H*.62)-6-bh,Math.round((W-20)/5)-5,bh,
              i===3?"#d9a840":"#7cc6c4");}
          p(9,8,W-18,2,c[0]);
        }
        p(6,Math.round(H*.68),W-12,5,c[1]);p(9,H-9,5,6,N[5]);p(W-14,H-9,5,6,N[5]);
        return;
      }
      if(kind==="server"||kind==="machine"){                                  // 機櫃／配電盤／洗燙機
        PX.block(p,4,6,W-8,9,H-18,[N[2],N[4],N[4],N[6]]);
        for(j=0;j<3;j++){
          p(8,11+j*8,W-16,5,c[2]);
          for(i=0;i<3;i++)p(11+i*6,13+j*8,3,2,(i+j)%3?"#5fae4d":"#d94f45");
        }
        if(id==="hdiron"){p(W-26,H-24,18,14,N[0]);p(W-26,H-24,18,4,c[0]);p(W-22,H-16,10,2,c[1]);}
        return;
      }
      if(kind==="shelf"||kind==="cold"||kind==="dish"){                       // 貨架／冷藏／消毒櫃
        PX.block(p,3,4,W-6,8,H-14,[WD[1],WD[2],WD[2],WD[4]]);
        for(j=0;j<3;j++){
          p(6,10+j*Math.round((H-18)/3),W-12,3,WD[3]);
          for(i=0;i<Math.floor(W/16);i++)
            p(8+i*16,4+j*Math.round((H-18)/3),11,6,
              [c[0],c[1],"#f8da8a","#d8f1df"][(i+j)%4]);
        }
        if(kind==="cold"){p(6,6,W-12,4,"#bfe3f2");p(W-14,12,4,10,N[5]);}
        return;
      }
      if(kind==="table"){                                                     // 餐桌／百匯餐台
        var ty=Math.round(H*.5);
        PX.block(p,2,ty,W-4,8,H-ty-10,[N[0],N[1],N[1],N[3]]);
        p(2,ty,W-4,3,c[1]);
        for(i=0;i<Math.floor(W/24);i++){
          p(9+i*24,ty-9,15,8,N[4]);p(11+i*24,ty-7,11,4,i%2?"#e9964c":"#7fae4e");}
        p(Math.round(W/2)-8,ty-16,16,8,c[1]);p(Math.round(W/2)-5,ty-19,10,4,c[0]);
        return;
      }
      if(kind==="bar"||kind==="coffee"){                                      // 酒牆／甜點櫃
        PX.block(p,3,4,W-6,8,H-14,[WD[2],WD[3],WD[3],WD[4]]);
        for(j=0;j<2;j++)for(i=0;i<Math.floor(W/13);i++){
          var bx=8+i*13,by=9+j*Math.round(H*.34);
          if(kind==="bar"){p(bx,by,6,13,["#7a4a2a","#4a7a4a","#8a2a3a","#d9a840"][i%4]);
            p(bx+2,by-4,2,4,N[3]);p(bx+1,by+5,4,4,N[0]);}
          else{p(bx,by+4,10,9,N[0]);p(bx+1,by+1,8,5,["#df6a93","#f8da8a","#a9744f"][i%3]);}
        }
        p(5,Math.round(H*.62),W-10,4,c[1]);
        return;
      }
      if(kind==="flower"){                                                    // 婚宴拱門／花材櫃
        p(5,8,6,H-14,c[1]);p(W-11,8,6,H-14,c[1]);p(5,5,W-10,7,c[1]);
        for(i=0;i<Math.floor(W/15);i++){
          p(8+i*15,3+(i%2)*5,8,8,i%2?"#df6a93":"#f2b84b");
          p(10+i*15,5+(i%2)*5,4,4,N[0]);}
        p(Math.round(W/2)-13,H-18,26,10,N[0]);p(Math.round(W/2)-13,H-18,26,3,c[0]);
        return;
      }
      if(kind==="lounge"){                                                    // 行政酒廊沙發
        var sy=Math.round(H*.48);
        PX.block(p,4,sy,W-8,10,H-sy-12,[c[0],c[1],c[1],c[2]]);
        p(4,sy-14,W-8,15,c[1]);p(4,sy-14,W-8,4,c[0]);
        for(i=1;i<3;i++)p(4+i*Math.round((W-8)/3),sy-12,3,22,c[2]);
        p(10,sy-9,13,9,"#f8da8a");p(W-23,sy-9,13,9,"#df6a93");
        return;
      }
      if(kind==="kids"){                                                      // 遊戲墊與桌遊櫃
        p(4,H-18,W-8,13,c[0]);p(4,H-18,W-8,4,c[1]);
        [[10,"#d94f45"],[26,"#d9a840"],[42,"#4fb286"],[58,"#5b9fd8"]].forEach(function(q){
          if(q[0]<W-14){p(q[0],H-30,12,12,q[1]);p(q[0]+4,H-26,4,4,N[0]);}});
        p(W-30,8,22,16,WD[2]);p(W-27,11,16,3,"#df6a93");p(W-27,16,16,3,"#7cc6c4");
        return;
      }
      if(kind==="safe"){                                                      // 金庫
        PX.block(p,Math.round(W/2)-17,5,34,10,H-17,[N[3],N[5],N[5],N[7]]);
        p(Math.round(W/2)-11,12,22,22,N[4]);p(Math.round(W/2)-3,19,6,6,"#d9a840");
        p(Math.round(W/2)-1,14,2,16,N[6]);p(Math.round(W/2)-8,21,16,2,N[6]);
        return;
      }
      /* 櫃檯／推車／送餐車／爐台等：檯面＋部門小物 */
      var cy=Math.round(H*.5);
      PX.block(p,2,cy,W-4,8,H-cy-10,[WD[1],WD[2],WD[2],WD[4]]);
      p(2,cy,W-4,3,c[1]);
      if(kind==="counter"){                                                   // 行李推車／板前
        p(9,cy-17,22,15,N[0]);p(9,cy-17,22,4,c[0]);p(12,cy-10,16,2,c[1]);
        p(W-30,cy-13,20,11,c[1]);p(W-30,cy-13,20,3,c[0]);
        p(12,H-9,6,6,N[6]);p(W-18,H-9,6,6,N[6]);
      }else if(kind==="tray"){                                                // 保溫送餐車
        p(8,cy-20,26,18,N[2]);p(11,cy-17,20,4,c[0]);p(11,cy-11,20,4,N[0]);
        p(W-28,cy-12,18,10,N[4]);p(W-24,cy-16,10,5,N[2]);
        p(12,H-9,6,6,N[6]);p(W-18,H-9,6,6,N[6]);
      }else if(kind==="cart"){                                                // 洗地機
        p(10,cy-16,20,14,c[1]);p(13,cy-13,14,5,c[0]);p(24,cy-24,4,10,N[5]);
        p(W-30,cy-10,20,8,N[3]);p(12,H-9,7,7,N[6]);p(W-19,H-9,7,7,N[6]);
      }else if(kind==="stove"||kind==="oven"){                                // 蒸籠／烤箱
        p(8,cy-18,24,16,N[4]);p(11,cy-15,18,10,"#2a2a33");p(13,cy-13,14,3,"#e9964c");
        p(W-30,cy-14,20,12,WD[1]);p(W-30,cy-9,20,2,WD[3]);
      }else if(kind==="spabed"){                                              // 精油櫃
        for(i=0;i<4;i++){p(10+i*13,cy-14,7,12,["#b48ad9","#7cc6c4","#f2b84b","#df6a93"][i]);
          p(12+i*13,cy-17,3,4,N[3]);}
      }else{
        p(9,cy-11,18,9,N[0]);p(11,cy-9,13,2,c[1]);
        p(W-27,cy-13,16,11,c[1]);p(W-27,cy-13,16,3,c[0]);
      }
    });
  }
  IDP_FURN_RAW.forEach(function(a){
    var id=a[0];
    PX.SETS[id]=function(it){
      var T=BD.ITEMS[id];
      return [[spr(id,T,TONE[sysOf(id)]),T.w*16,T.h*32-2]];
    };
  });
})();
