"use strict";
/* ================= 資安應變部門樹：部門家具像素圖 =================
   房間的顏色和地板；家具的圖都在場景素材裡（js/pixel-set.js）。 */
(function(){
  var HUE=["leaf","blue","red","blue","green","orange"];
  CY3_ROOM_KEYS.forEach(function(id){
    PX.HUE[id]=HUE[CY3_ROOM[id].sys];
    PX.FLOOR[id]=["tile",HUE[CY3_ROOM[id].sys]];
  });
  CY3_FURN_RAW.forEach(function(a){
    PX.gear("cy3_",a[0]);
  });
})();
