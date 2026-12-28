"use strict";
/* ================= 軟體設計部門樹：部門家具像素圖 =================
   房間的顏色和地板；家具的圖都在場景素材裡（js/pixel-set.js）。 */
(function(){
  var HUE=["blue","purple","pink","green","orange"];
  SDP_ROOM_KEYS.forEach(function(id){
    PX.HUE[id]=HUE[SDP_ROOM[id].sys];
    PX.FLOOR[id]=["tile",HUE[SDP_ROOM[id].sys]];
  });
  SDP_FURN_RAW.forEach(function(a){
    PX.gear("sdp_",a[0]);
  });
})();