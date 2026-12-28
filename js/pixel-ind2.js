"use strict";
/* ================= 新行業專屬家具像素圖（建造/物流/玩具/電競/資安/教育/醫院/太空） =================
   房間的牆面色（PX.HUE）和地板（PX.FLOOR）；家具的圖都在場景素材裡（js/pixel-set.js）。 */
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
  ["build","ship","toy","esport","cyber","edu","vet","space"].forEach(function(k){
    if(!CFG[k])return;
    CFG[k].furniture.forEach(function(x){
      if(PX.SETS[x.id])return;
      PX.gear("ind2_",x.id);
    });
  });
  /* 招牌上掛公司名字（比照旅宿/餐飲/農場） */
  var _signAt=PX.signAt;
  PX.signAt=function(){var s=_signAt&&_signAt();if(s)return s;if(!v2co())return null;
    var it=SP.fl[1].B.items.filter(function(i){return /sign$/.test(i.t);})[0];return it?[it.x*32+32,it.y*32-22]:null;};
})();
