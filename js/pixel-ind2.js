"use strict";
/* ================= 新行業專屬家具像素圖（建造/物流/玩具/電競/資安/教育/醫院/太空） =================
   沿用目前像素風：深棕描邊（PX.asset 自動描邊）、接觸陰影、程式繪製不用圖檔。
   每件家具依形狀分類畫出可辨識的樣子，顏色用該行業色票：
   招牌、救護車、床、輸送帶/平台、螢幕牆/看板、櫃架、工作台（有座位）、課桌椅、
   攝影機/燈、鋼琴、吊車、燃料槽、倒數鐘、太空衣架，其餘設備畫機身加行業色細節。
   房間的牆面色（PX.HUE）和地板（PX.FLOOR）也在這裡補齊，含旅宿員工休息室。 */
Object.assign(PX.HUE,{staffrm:"green",
  matstore:"wood",toolrm:"orange",safetrm:"red",designrm:"purple",showrm:"gold",machrm:"blue",prefab:"leaf",
  sortrm:"orange",dockrm:"blue",coldrm:"blue",retrm:"pink",maintrm:"grey",drivrm:"purple",chargerm:"leaf",hubrm:"orange",
  linerm:"pink",finstore:"gold",moldrm:"grey",qcroom:"blue",toyhos:"green",toyshow:"pink",rawstore:"wood",iprm:"purple",
  estrain:"purple",eslive:"pink",esdata:"blue",esdorm:"blue",escare:"green",esgymr:"orange",esfan:"pink",eshq:"purple",
  socroom:"blue",warroom:"red",forlab:"purple",trainr:"gold",cyduty:"green",redroom:"red",thiroom:"purple",srvroom:"grey",
  clsroom:"leaf",frontd:"gold",studyrm:"blue",tchroom:"orange",matroom:"blue",libcorner:"wood",recroom:"pink",examr:"gold",
  hpwait:"gold",hppharm:"blue",hplab:"purple",hpward:"green",hpstation:"green",hper:"red",hpop:"blue",hpicu:"grey",
  hpimg:"purple",hprehabr:"orange",hpster:"green",hpwaste:"grey",hpcheck:"gold",hpmoon:"pink",hpspec:"purple",
  scctlr:"purple",scstore:"grey",scpay:"green",sctest:"orange",sclab:"blue",scsatrm:"purple",screc:"gold"});
Object.assign(PX.FLOOR,{staffrm:["tile","green"],
  matstore:["cement"],toolrm:["cement"],safetrm:["tile","red"],designrm:["oak"],showrm:["marble"],machrm:["cement"],prefab:["cement"],
  sortrm:["cement"],dockrm:["cement"],coldrm:["tile","blue"],retrm:["tile","orange"],maintrm:["cement"],drivrm:["carpet","purple"],chargerm:["cement"],hubrm:["cement"],
  linerm:["cement"],finstore:["cement"],moldrm:["cement"],qcroom:["tile","blue"],toyhos:["check","green"],toyshow:["carpet","pink"],rawstore:["cement"],iprm:["oak"],
  estrain:["carpet","purple"],eslive:["carpet","pink"],esdata:["tile","blue"],esdorm:["oak"],escare:["carpet","green"],esgymr:["tile","orange"],esfan:["carpet","pink"],eshq:["marble"],
  socroom:["tile","blue"],warroom:["tile","red"],forlab:["tile","purple"],trainr:["oak"],cyduty:["carpet","green"],redroom:["tile","red"],thiroom:["tile","purple"],srvroom:["cement"],
  clsroom:["oak"],frontd:["marble"],studyrm:["oak"],tchroom:["oak"],matroom:["oak"],libcorner:["walnut"],recroom:["carpet","pink"],examr:["oak"],
  hpwait:["tile","gold"],hppharm:["tile","blue"],hplab:["tile","purple"],hpward:["tile","green"],hpstation:["tile","green"],hper:["tile","red"],hpop:["tile","blue"],hpicu:["tile","grey"],
  hpimg:["tile","purple"],hprehabr:["oak"],hpster:["tile","green"],hpwaste:["cement"],hpcheck:["marble"],hpmoon:["carpet","pink"],hpspec:["marble"],
  scctlr:["tile","purple"],scstore:["cement"],scpay:["tile","green"],sctest:["cement"],sclab:["tile","blue"],scsatrm:["tile","purple"],screc:["cement"]});
(function(){
  var TONE={build:["#e8c48a","#c4955a","#8a5a2b"],ship:["#a8c8e8","#5f8fc0","#2f5a8c"],toy:["#f6cfdb","#df6a93","#a03a5e"],
    esport:["#d9d0f2","#8d6fc0","#4a3577"],cyber:["#b8d8d0","#3f8c7a","#1f4a3e"],edu:["#fbeab8","#d9a840","#8c6a1f"],
    vet:["#cbe9e2","#5fb0a8","#2b6a64"],space:["#d3d8e6","#6f7fb0","#333a5e"]};
  function spr(id,T,c){
    return PX.asset("ind2_"+id,T.w*32,T.h*32,function(p){
      var W=T.w*32,H=T.h*32,N=PX.PAL.grey,i;
      p(2,H-4,W-4,3,"rgba(60,40,20,.25)");                                    // 接觸陰影
      if(/sign$/.test(id)){                                                    // 招牌：木牌＋行業色帶
        p(W/2-3,H-16,6,14,"#8a5a2b");p(2,4,W-4,20,"#fff8ec");p(2,4,W-4,3,c[1]);p(2,21,W-4,3,c[2]);
        p(6,11,W-12,3,c[1]);p(6,16,Math.round((W-12)*.6),2,c[0]);return;
      }
      if(id==="hpamb"){                                                        // 救護車
        p(4,H-34,W-8,22,"#ffffff");p(4,H-34,W-8,4,"#e8e8e8");p(W-26,H-30,18,12,"#b8d8e8");
        p(10,H-26,16,5,"#d94f4f");p(15,H-31,6,15,"#d94f4f");
        p(12,H-12,10,10,N[6]);p(W-24,H-12,10,10,N[6]);p(15,H-9,4,4,N[2]);p(W-21,H-9,4,4,N[2]);return;
      }
      if(/bed|bunk|hpexam/.test(id)){                                          // 病床/診療床/宿舍床/值班床
        p(3,6,W-6,10,c[2]);p(3,16,W-6,H-24,"#ffffff");p(6,18,Math.max(8,Math.round(W*.4)),8,"#f0f0f0");
        p(3,Math.round(H*.55),W-6,Math.round(H*.3),c[0]);p(3,Math.round(H*.55),W-6,3,c[1]);
        if(id==="hpicub"||id==="hpopbed"){p(W-14,2,10,12,N[6]);p(W-12,4,6,3,"#7cc6c4");p(W-12,8,4,2,c[1]);}
        p(5,H-8,4,5,N[5]);p(W-9,H-8,4,5,N[5]);return;
      }
      if(/belt|carlift|docklev|scaff|boardpile|esstage|screcp/.test(id)){     // 輸送帶/升降台/鷹架/舞台/平台
        var y0=Math.round(H*.45);
        p(3,y0,W-6,8,c[2]);p(3,y0,W-6,3,c[0]);
        for(i=0;i<Math.floor(W/12);i++)p(7+i*12,y0+3,5,3,N[6]);
        p(6,y0+8,5,H-y0-12,N[5]);p(W-11,y0+8,5,H-y0-12,N[5]);
        if(id==="belt"||id==="docklev"){p(8,y0-10,14,10,"#dcae70");p(8,y0-10,14,2,"#f0d0a0");p(W-24,y0-8,12,8,c[0]);}
        if(id==="scaff"){p(6,4,4,y0-4,c[1]);p(W-10,4,4,y0-4,c[1]);p(6,10,W-12,3,c[0]);}
        if(id==="esstage"){p(6,y0-16,W-12,14,c[2]);p(10,y0-12,8,6,c[0]);p(W-18,y0-12,8,6,"#ffffff");}
        return;
      }
      if(/scr|wall|board|award/.test(id)){                                     // 螢幕牆/看板/公布欄
        p(3,4,W-6,Math.round(H*.55),N[7]);p(5,6,W-10,Math.round(H*.55)-4,c[2]);
        for(i=0;i<3;i++)p(8+i*Math.round(W/3),10,Math.max(4,Math.round(W/4)),3,c[0]);
        p(6,Math.round(H*.62),W-12,6,c[1]);p(8,H-12,5,8,N[5]);p(W-13,H-12,5,8,N[5]);return;
      }
      if(/rack|shelf|cab|locker|cubby|showcase|evid|edtoy|hpmeds|pile|crate|store/.test(id)){   // 櫃架類
        p(3,4,W-6,H-10,c[1]);p(3,4,W-6,4,c[0]);
        for(var y=14;y<H-12;y+=14){p(5,y,W-10,3,c[2]);p(7,y-7,10,6,c[0]);if(W>40)p(W-19,y-7,10,6,"#ffffff");}
        return;
      }
      if(id==="clsdesk"||id==="cyseat"||id==="esmind"){                        // 課桌椅/學員座位/諮商椅
        PX.block(p,3,Math.round(H*.4),W-6,7,H-Math.round(H*.4)-11,[c[0],c[1],c[1],c[2]]);
        p(6,Math.round(H*.4)-6,10,5,"#ffffff");p(W-14,H-12,8,8,c[2]);p(W-14,H-12,8,2,c[0]);return;
      }
      if(id==="escam"||id==="esring"||id==="hplamp"){                          // 攝影機/環形燈/無影燈：燈頭＋支架
        p(W/2-2,14,4,H-20,N[5]);p(W/2-8,H-8,16,3,N[5]);
        if(id==="esring"){p(6,3,20,4,c[0]);p(6,3,4,16,c[0]);p(22,3,4,16,c[0]);p(6,15,20,4,c[0]);p(13,8,6,6,c[2]);}
        else{p(7,4,18,12,N[6]);p(10,7,8,6,id==="hplamp"?"#fff3b0":"#b8d8e8");p(20,6,3,3,"#d94f4f");}
        return;
      }
      if(id==="edpiano"){                                                      // 鋼琴
        p(3,6,W-6,H-14,N[7]);p(3,6,W-6,3,c[1]);p(6,H-16,W-12,6,"#ffffff");
        for(i=0;i<8;i++)p(8+i*6,H-16,3,4,N[7]);p(6,H-8,4,5,N[5]);p(W-10,H-8,4,5,N[5]);return;
      }
      if(id==="sccrane"){                                                      // 吊車：塔身＋吊臂＋吊鉤
        p(8,8,6,H-14,c[1]);p(8,8,W-16,5,c[1]);p(W-14,13,2,16,N[5]);p(W-19,29,12,8,c[0]);
        p(4,H-8,16,4,N[5]);p(10,20,3,3,c[2]);return;
      }
      if(id==="scfuel"||id==="charger"||id==="coldunit"||id==="hpsterb"){     // 燃料槽/充電樁/冷藏機組/滅菌鍋
        p(5,6,W-10,H-14,c[1]);p(5,6,W-10,4,c[0]);p(9,14,W-18,8,N[6]);p(11,16,Math.max(4,W-26),3,c[0]);
        p(W/2-3,H-10,6,4,N[5]);return;
      }
      if(id==="scclock"){                                                      // 倒數鐘
        p(4,4,W-8,H-12,N[7]);p(7,8,W-14,10,c[2]);p(10,11,4,4,"#ffffff");p(17,11,4,4,c[0]);p(10,H-12,12,3,c[1]);return;
      }
      if(id==="scsuit"){                                                       // 太空衣架
        p(6,4,20,3,c[1]);p(10,7,12,12,"#ffffff");p(12,9,8,6,"#b8d8e8");p(9,19,14,8,c[0]);p(11,H-8,4,5,N[5]);p(19,H-8,4,5,N[5]);return;
      }
      if(id==="scsatm"){                                                       // 衛星模型
        p(11,10,10,12,c[1]);p(2,13,8,6,c[2]);p(22,13,8,6,c[2]);p(13,4,6,6,c[0]);p(13,H-8,6,5,N[5]);return;
      }
      if(T.seat){                                                              // 工作台：桌面＋螢幕/文件＋椅子
        var ty=Math.round(H*.42);
        p(7,ty-16,20,14,N[6]);p(9,ty-14,16,9,c[2]);p(11,ty-12,8,2,c[0]);p(11,ty-8,11,2,c[0]);
        PX.block(p,2,ty,W-4,9,H-ty-13,[c[0],c[1],c[1],c[2]]);
        p(W-18,ty-7,12,6,"#ffffff");p(W-16,ty-5,8,2,c[1]);
        p(Math.round(W/2)-7,H-11,14,7,c[2]);p(Math.round(W/2)-7,H-11,14,2,c[0]);return;
      }
      /* 其餘設備：機身＋行業色細節 */
      PX.block(p,2,Math.round(H*.35),W-4,10,H-Math.round(H*.35)-14,[c[0],c[1],c[1],c[2]]);
      p(6,Math.round(H*.35)-12,Math.round(W*.45),12,c[2]);p(8,Math.round(H*.35)-10,Math.round(W*.45)-4,4,c[0]);
      p(W-20,Math.round(H*.35)-8,12,8,"#ffffff");p(W-18,Math.round(H*.35)-6,8,2,c[1]);
    });
  }
  ["build","ship","toy","esport","cyber","edu","vet","space"].forEach(function(k){
    if(!CFG[k])return;
    CFG[k].furniture.forEach(function(x){
      if(PX.SETS[x.id])return;
      PX.SETS[x.id]=function(it){var T=BD.ITEMS[x.id];return [[spr(x.id,T,TONE[k]),T.w*16,T.h*32-2]];};
    });
  });
  /* 招牌上掛公司名字（比照旅宿/餐飲/農場） */
  var _signAt=PX.signAt;
  PX.signAt=function(){var s=_signAt&&_signAt();if(s)return s;if(!v2co())return null;
    var it=SP.fl[1].B.items.filter(function(i){return /sign$/.test(i.t);})[0];return it?[it.x*32+32,it.y*32-22]:null;};
})();
