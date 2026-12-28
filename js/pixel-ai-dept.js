"use strict";
/* ================= AI 公司部門樹：部門家具像素圖 =================
   載入順序：pixel-ai.js 之後，覆蓋通用圖。沿用目前像素風：深棕描邊
   （PX.asset 自動描邊）、接觸陰影、招牌標籤、程式繪製不用圖檔。
   依部門形狀分類：白板牆（微調/RAG/產品/POC）／螢幕牆（蒐集/壓縮/整合/測試）／
   機櫃牆（管線/訓練/部署/GPU 叢集）／圖表牆（清洗/選型/監控/客戶健康）／
   盾牌牆（AI 安全）／稽核櫃（合規治理）。工作台畫桌面＋部門小物＋椅子，六大系配色。 */
(function(){
  var HUE=["green","blue","purple","pink","orange","leaf"];
  Object.assign(PX.ROLE_HUE,{deng:"green",mlops:"blue",prmpt:"purple",aipm:"pink",aiqa:"green",infra:"blue",aisec:"grey",compl:"grey",bizd:"orange",csmgr:"leaf"});
  ADP_ROOM_KEYS.forEach(function(id){
    PX.HUE[id]=HUE[ADP_ROOM[id].sys];
    PX.FLOOR[id]=["tile",HUE[ADP_ROOM[id].sys]];
  });
  var TONE=[["#d8f1df","#4fb286","#1d5248"],["#d9ebf7","#5b9fd8","#214a7d"],
    ["#e6dcf0","#9a8fd8","#4a3a7a"],["#fce0e8","#e98ab0","#7a2a4a"],
    ["#f6dcb8","#d98b3e","#7a4a1f"],["#dcf2e2","#5fae7a","#24543a"]];
  function sysOf(id){
    var dept=ADP_FURN_DEPT[id];
    return dept?ADP_DEPT[dept].sys:(ADP_FURN[id]?ADP_FURN[id].sys:0);
  }
  function spr(id,T,c){
    var CH=T.seat?T.h*32:Math.max(T.h*32,64);
    return PX.asset("adp_"+id,T.w*32,CH,function(p){
      var W=T.w*32,H=CH,N=PX.PAL.grey,WD=PX.PAL.wood,kind=ADP_FURN[id].kind,i,j;
      p(2,H-4,W-4,3,"rgba(60,40,20,.25)");                                    // 接觸陰影
      if(T.seat){                                                             // 工作台：桌面＋部門小物＋椅子
        var dy=Math.round(H*.46);
        PX.block(p,2,dy,W-4,8,H-dy-12,[WD[1],WD[2],WD[2],WD[4]]);
        p(6,dy-3,W-12,3,c[1]);                                                // 桌面部門色帶
        if(kind==="board"||kind==="shelf"){                                   // 白板小圖／文件
          p(8,dy-22,26,19,N[0]);p(10,dy-20,22,15,c[0]);
          p(13,dy-17,7,5,c[1]);p(23,dy-17,7,5,c[2]);p(18,dy-10,7,4,c[1]);
          p(16,dy-12,2,2,N[5]);p(25,dy-12,2,2,N[5]);
          p(W-24,dy-12,15,9,N[0]);p(W-22,dy-10,11,2,c[1]);p(W-22,dy-6,8,2,N[3]);
        }else if(kind==="shield"){                                            // 安全座位：鎖與盾
          p(10,dy-20,22,17,N[6]);p(12,dy-18,18,13,c[2]);
          p(18,dy-15,6,7,c[0]);p(20,dy-13,2,3,c[2]);
          p(W-26,dy-14,17,11,N[6]);p(W-24,dy-12,13,7,c[2]);p(W-22,dy-10,8,2,"#7cc6c4");
        }else{                                                                // 螢幕（程式碼／圖表／機櫃狀態）
          p(8,dy-20,24,17,N[6]);p(10,dy-18,20,13,c[2]);
          p(12,dy-15,12,2,c[0]);p(12,dy-11,15,2,"#7cc6c4");p(12,dy-7,9,2,c[0]);
          p(W-26,dy-14,17,11,N[6]);p(W-24,dy-12,13,7,c[2]);p(W-22,dy-10,8,2,c[0]);
        }
        p(Math.round(W/2)-9,H-14,18,5,c[2]);                                  // 椅子
        p(Math.round(W/2)-2,H-9,4,6,N[5]);
        return;
      }
      if(kind==="board"){                                                     // 白板牆：框框、箭頭、便利貼
        PX.block(p,3,4,W-6,8,H-14,[N[0],N[1],N[1],N[3]]);
        p(6,8,W-12,H-24,c[0]);
        for(i=0;i<3;i++)for(j=0;j<2;j++){
          var bx=10+i*Math.round((W-24)/3),by=12+j*Math.round(H*.32);
          p(bx,by,Math.round((W-24)/3)-6,Math.round(H*.22),N[0]);
          p(bx+2,by+2,Math.round((W-24)/3)-10,3,c[1]);
          p(bx+2,by+7,Math.round((W-24)/3)-14,2,N[3]);
        }
        p(Math.round(W/2)-2,Math.round(H*.42),4,8,c[2]);
        [[12,"#f2b84b"],[26,"#df6a93"],[W-24,"#7cc6c4"]].forEach(function(q){
          p(q[0],H-26,10,10,q[1]);p(q[0]+2,H-24,6,2,N[0]);});
        return;
      }
      if(kind==="server"){                                                    // 機櫃牆：節點與燈號
        PX.block(p,3,4,W-6,8,H-14,[N[4],N[5],N[5],N[7]]);
        for(i=0;i<Math.floor(W/22);i++){
          var rx=7+i*22;
          p(rx,9,18,H-24,N[6]);
          for(j=0;j<4;j++){
            p(rx+2,13+j*Math.round(H*.18),14,Math.round(H*.13),N[4]);
            p(rx+4,15+j*Math.round(H*.18),3,3,j%3?"#7cc6c4":"#f2b84b");
            p(rx+9,15+j*Math.round(H*.18),7,2,c[1]);
          }
        }
        return;
      }
      if(kind==="chart"){                                                     // 圖表牆：曲線與長條
        PX.block(p,3,4,W-6,8,H-14,[N[5],N[6],N[6],N[7]]);
        p(7,8,W-14,H-24,c[2]);
        for(i=0;i<Math.floor(W/16);i++){
          var bh=8+((i*13)%Math.max(10,H-44));
          p(11+i*16,H-18-bh,9,bh,i%3?c[1]:"#7cc6c4");
        }
        p(9,12,W-18,2,c[0]);p(9,18,Math.round((W-18)*.6),2,"#f2b84b");
        return;
      }
      if(kind==="shield"){                                                    // 威脅建模牆：盾與鎖
        PX.block(p,3,4,W-6,8,H-14,[N[4],N[5],N[5],N[7]]);
        p(7,8,W-14,H-24,c[2]);
        var cx=Math.round(W/2);
        p(cx-14,12,28,8,c[1]);p(cx-14,12,28,3,c[0]);
        p(cx-11,20,22,Math.round(H*.3),c[1]);
        p(cx-6,Math.round(H*.42),12,10,c[0]);
        p(cx-2,Math.round(H*.42)+3,4,5,c[2]);
        p(11,14,12,3,"#d94f45");p(W-23,14,12,3,"#7cc6c4");
        p(11,H-24,16,3,c[0]);p(W-27,H-24,16,3,c[0]);
        return;
      }
      if(kind==="shelf"){                                                     // 模式圖鑑櫃：書脊一排
        PX.block(p,3,4,W-6,8,H-14,[WD[2],WD[3],WD[3],WD[4]]);
        for(j=0;j<2;j++){
          var sy=10+j*Math.round(H*.4);
          for(i=0;i<Math.floor(W/11);i++)
            p(8+i*11,sy,8,Math.round(H*.3),[c[1],c[2],"#d94f45","#d9a840","#4fb286"][i%5]);
          p(5,sy+Math.round(H*.3),W-10,4,WD[3]);
        }
        return;
      }
      /* 螢幕牆：裝置與程式碼 */
      PX.block(p,3,4,W-6,8,H-14,[N[5],N[6],N[6],N[7]]);
      p(7,8,W-14,H-24,c[2]);
      for(i=0;i<3;i++){
        var mx=10+i*Math.round((W-20)/3);
        p(mx,12,Math.round((W-20)/3)-6,Math.round(H*.42),N[6]);
        p(mx+2,14,Math.round((W-20)/3)-10,Math.round(H*.42)-4,c[0]);
        p(mx+4,17,Math.round((W-20)/3)-16,2,c[1]);
        p(mx+4,22,Math.round((W-20)/3)-12,2,N[3]);
        p(mx+4,27,Math.round((W-20)/3)-18,2,c[2]);
      }
      p(10,H-24,W-20,3,c[1]);p(10,H-19,Math.round((W-20)*.6),3,"#7cc6c4");
    });
  }
  ADP_FURN_RAW.forEach(function(a){
    var id=a[0];
    PX.SETS[id]=function(it){
      var T=BD.ITEMS[id];
      return [[spr(id,T,TONE[sysOf(id)]),T.w*16,T.h*32-2]];
    };
  });
})();