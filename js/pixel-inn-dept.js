"use strict";
/* ================= 旅宿部門樹：部門家具像素圖 =================
   房間的顏色和地板；家具的圖都在場景素材裡（js/pixel-set.js）。 */
(function(){
  var HUE=["blue","green","orange","gold","blue","orange","purple","blue"];
  IDP_ROOM_KEYS.forEach(function(id){
    PX.HUE[id]=HUE[IDP_ROOM[id].sys];
    PX.FLOOR[id]=["tile",HUE[IDP_ROOM[id].sys]];
  });
  IDP_FURN_RAW.forEach(function(a){
    PX.gear("idp_",a[0]);
  });
})();
