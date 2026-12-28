"use strict";
/* ================= 醫院科別系統：專科家具像素圖 =================
   房間的顏色和地板；家具的圖都在場景素材裡（js/pixel-set.js）。 */
(function(){
  var HUE=["blue","red","pink","gold","green","purple","leaf","grey","orange"];
  HOSP_ROOM_KEYS.forEach(function(id){
    PX.HUE[id]=HUE[HOSP_ROOM[id].sys];
    PX.FLOOR[id]=["tile",HUE[HOSP_ROOM[id].sys]];
  });
  HOSP_FURN_RAW.forEach(function(a){
    PX.gear("hosp_",a[0]);
  });
})();
