"use strict";
/* ================= AI 公司部門樹：部門家具像素圖 =================
   房間的顏色和地板；家具的圖都在場景素材裡（js/pixel-set.js）。 */
(function(){
  var HUE=["green","blue","purple","pink","orange","leaf"];
  Object.assign(PX.ROLE_HUE,{deng:"green",mlops:"blue",prmpt:"purple",aipm:"pink",aiqa:"green",infra:"blue",aisec:"grey",compl:"grey",bizd:"orange",csmgr:"leaf"});
  ADP_ROOM_KEYS.forEach(function(id){
    PX.HUE[id]=HUE[ADP_ROOM[id].sys];
    PX.FLOOR[id]=["tile",HUE[ADP_ROOM[id].sys]];
  });
  ADP_FURN_RAW.forEach(function(a){
    PX.gear("adp_",a[0]);
  });
})();