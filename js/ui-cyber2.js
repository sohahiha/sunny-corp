"use strict";
/* ================= 介面：資安應變新玩法分頁 =================
   規則在 sys-cyber2.js，資料在 data-cyber2.js。分頁入口掛在 ui-ind-c.js 的 views 清單。 */

/* ---------- 告警與值班 ---------- */
function cy2SocPage(L){
  var X=cy2(L),al=X.al||cy2Alerts(L),sh=CY2_SHIFT[X.shift];
  var h=card("告警分級（今天）",'<div class="statline">'+stat2("告警總量",al.total+" 件")+stat2("誤報",al.fp+" 件（"+pct(al.rate)+"）")+stat2("要處理",al.act+" 件")+'</div>'+
    '<div class="statline">'+stat2("P1 緊急",al.p1+" 件")+stat2("P2 高",al.p2+" 件")+stat2("處理量能",al.cap+" 件")+'</div>'+
    (al.back>0?'<p class="advice warn">積壓 '+al.back+' 件告警沒人看。加派待命、買情資降誤報，或推出自家監控平台。</p>'
      :sub("告警量隨客戶數成長；SOC 能力、情資訂閱、監控平台與監控牆都會降低誤報率。")));
  h+=card("值班排班",bzPick("cy2Shift","",CY2_SHIFT.map(function(s,i){
      return [i,s.n,s.d+"・每月津貼 "+fmtMoney(s.cost*bizUnit())+(cyStaff()<s.need?"・要 "+s.need+" 位 SOC 人手":"")];}),X.shift)+
    pline("夜班疲勞",X.night)+
    sub("現在 "+sh.n+"，待命 "+L.on+" 人、SOC 人手 "+cyStaff()+" 人。"
      +(roomsOf("cyduty").length?"有值班休息室，疲勞退得比較快。":"蓋值班休息室，夜班比較不會累垮。")
      +(staffOf("ciso").length?"資安長有在排班。":"事業 3 級找資安長，排班與法規都穩。")));
  return h;
}
act("cy2Shift",cy2SetShift);

/* ---------- 攻擊與對手 ---------- */
function cy2AtkPage(L){
  var X=cy2(L),g=cy2Gang(L),h="";
  if(X.rep.length)h+=card("法規通報（逾期罰款）",X.rep.map(function(r,i){
    return item("「"+esc(r.c)+"」的"+CY2_ATK[r.atk].n,
      "重大事件要在時限內通報主管機關（資安法／個資法）。還剩 "+Math.max(0,r.due-G.day)+" 天",
      btn("通報 "+fmtMoney(bizUnit()*.2),"cy2Rep",i,"sm"),icBox("scroll","#fde8e0"));
  }).join(""));
  h+=card("駭客組織對手",g?
    '<div class="statline">'+stat2("組織",g.n)+stat2("擅長",CY2_ATK[g.fav].n)+stat2("已被擊退",X.gangN+" 個")+'</div>'+
    pline("對方氣勢",X.gang.hp/80*100,Math.round(X.gang.hp)+"")+
    sub(g.d+"。擋下他們的攻擊、報警、暗網追來源、紅隊演練都能壓低氣勢；歸零就配合警方圍剿。")
    :sub(X.gangN?"上一個組織已被圍剿。事業做大、客戶變多，下一個遲早會來。":"事業 2 級、客戶 5 家以後，會有具名駭客集團專打你們的客戶。"));
  h+=card("六種攻擊與對策",CY2_ATK_KEYS.map(function(k){var A=CY2_ATK[k],st=X.atk[k];
    return item(A.n+"（嚴重度 "+A.sev+(A.leak?"・會外洩個資":"")+"）",
      A.d+"<br>步驟："+A.steps.map(function(s){return s[0];}).join(" → ")+
      "<br>好處理的人："+ROLES[A.role].name+"・空間："+ROOMS[A.room].name+(roomsOf(A.room).length?" ✓":"（還沒有）")+
      (X.warn&&X.warn.atk===k&&X.warn.until>=G.day?"<br><span class=\"good-t\">情資已提前預警，正在加強防護</span>":""),
      st.n?("遇到 "+st.n+" 次<br>擋下 "+st.win+" 次"):"還沒遇到",icBox(A.ic,"#eef2fb"));
  }).join(""));
  h+=card("勒索談判紀錄",'<div class="statline">'+stat2("不付靠備份",X.ransom.no+" 次")+stat2("報警通報",X.ransom.pol+" 次")+stat2("付贖金",X.ransom.paid+" 次")+'</div>'+
    sub("付贖金最快，但對方知道付錢有用，之後更容易被盯上；備份完整（備援機房＋備份服務＋客戶成熟度）就不必付。"));
  if(X.log.length)h+=card("最近的資安大事",X.log.map(function(s){return item(esc(s),"","");}).join(""));
  return h;
}
act("cy2Rep",cy2ReportGo,"通報好了","good");

/* ---------- 資安產品 ---------- */
function cy2ProdPage(L){
  var X=cy2(L);
  var h=card("資安產品線（與月費並行）",'<div class="statline">'+stat2("上月產品收入",fmtMoney(X.prodRev))+stat2("月費客戶",L.cl.length+" 家")+stat2("產品種類",CY2_PROD_KEYS.filter(function(k){return X.prod[k].lv;}).length+"／3")+'</div>'+
    sub("產品收入＝客戶數 × 採用率 × 平均月費 × 產品比例。採用率看滿意度與客戶成功經理，慢慢往上限爬；重大事件沒擋下來，採用率會掉。"));
  h+=CY2_PROD_KEYS.map(function(k){var P=CY2_PROD[k],p=X.prod[k],e=cy2ProdBlock(L,k);
    return card(P.n+(p.lv?" "+p.lv+".0":""),sub(P.d)+
      (p.lv?pline("客戶採用率",p.ad*100,pct(p.ad))+
        '<div class="statline">'+stat2("上月收入",fmtMoney(p.rev))+stat2("支援成本",fmtMoney(p.lv*bizUnit()*.055)+"/月")+'</div>':"")+
      '<div class="btnrow">'+(p.lv>=3?'<span class="price">最高版本</span>':
        btn((p.lv?"升級到 "+(p.lv+1)+".0 ":"推出 ")+fmtMoney(P.up[p.lv]*bizUnit()),"cy2Prod",k,"sm",!!e,e))+
      '<span class="price">要'+ROOMS[P.room].name+(roomsOf(P.room).length?" ✓":"（還沒有）")+'</span></div>');
  }).join("");
  return h;
}
act("cy2Prod",cy2ProdUp,"上線了","good");

/* ---------- 紅隊與演習 ---------- */
function cy2RedPage(L){
  var X=cy2(L),e=cy2RedBlock(L);
  var h=card("紅隊演練賽季",'<div class="statline">'+stat2("辦過",X.red.seasons+" 季")+stat2("累計漏洞",X.red.total+" 個")+stat2("翻車",X.red.flip+" 次")+'</div>'+
    sub("每季對客戶做一次紅隊演練：找到的漏洞越多，客戶滿意度與安全分數漲越多，還可能加購防護。滲透測試師能力低、沒有紅隊演練場，容易翻車把正式系統弄掛。")+
    '<div class="btnrow">'+btn("辦一季紅隊演練 "+fmtMoney(bizUnit()*.7),"cy2Red","","sm",!!e,e)+
    '<span class="price">滲透測試師 '+staffOf("pent").length+' 人・紅隊演練場 '+roomsOf("redroom").length+' 間</span></div>');
  h+=card("年度資安演習與評比",'<div class="statline">'+stat2("參加過",X.exam.n+" 次")+stat2("最佳名次",X.exam.best?("第 "+X.exam.best+" 名"):"—")+stat2("今年",X.exam.y===G.year?(X.exam.rank?"第 "+X.exam.rank+" 名":"不參加"):"9 月報名")+'</div>'+
    sub("每年 9 月全國演習邀請（事業 2 級、客戶 4 家以上）。名次看團隊能力、紅隊／情資／鑑識空間、情資等級與客戶成熟度；前十名有獎金、政府案與人才自己找上門。"));
  return h;
}
act("cy2Red",cy2Red,"演練結束，報告寄出去了","good");

/* ---------- 情資與法規 ---------- */
function cy2IntelPage(L){
  var X=cy2(L);
  var h=card("威脅情資訂閱",bzPick("cy2Intel","",CY2_INTEL.map(function(t,i){
      var lock=(t.room&&!roomsOf(t.room).length)||(t.role&&!staffOf(t.role).length);
      return [i,t.n,t.d+"・每月 "+fmtMoney(t.cost*bizUnit()*(1+L.cl.length/30)),lock];}),X.intel)+
    sub("現在每月情資費 "+fmtMoney(cy2IntelCost(L))+"。"
      +(X.warn&&X.warn.until>=G.day?"情資預警中：「"+CY2_ATK[X.warn.atk].n+"」特別多，已先幫客戶加強。":"還沒有進行中的預警。")));
  h+=card("暗網監控",'<div class="statline">'+stat2("發現外洩",X.dark.n+" 次")+stat2("處理完成",X.dark.ok+" 次")+stat2("監控狀態",CY2_INTEL[X.intel].dark?"開著":"沒開")+'</div>'+
    sub(CY2_INTEL[X.intel].dark?"進階情資會盯暗網論壇與贓物市場，客戶資料被賣會先知道，可以通知、追來源或驗證真偽。"
      :"訂閱「進階情資＋暗網監控」才會盯暗網。沒有監控，客戶資料被賣了你們是最後知道的。"));
  h+=card("法規通報",'<div class="statline">'+stat2("準時通報",X.repOk+" 件")+stat2("遲報被罰",X.repLate+" 件")+stat2("待通報",X.rep.length+" 件")+'</div>'+
    sub("重大事件（嚴重度 3 或個資外洩）要在時限內通報主管機關，個資外洩也要通知受影響的人。稽核師或資安長在，時限多一天、罰款比較輕。待通報的在「資安服務 → 攻擊與對手」處理。"));
  return h;
}
act("cy2Intel",cy2SetIntel);

/* ---------- 客戶成熟度（掛在月費客戶頁每一家底下） ---------- */
function cy2MatLine(L,c,i){
  var e=cy2MatBlock(L,c),up=c.matUp>G.day;
  return pline("資安成熟度",((c.mat||0)+1)*25,CY2_MAT[c.mat||0].n)+
    '<div class="btnrow">'+(up?'<span class="price">輔導升級到'+CY2_MAT[(c.mat||0)+1].n+'中，還有 '+(c.matUp-G.day)+' 天</span>'
      :(c.mat||0)>=3?'<span class="price">零信任，最高等級</span>'
      :btn("輔導升級到"+CY2_MAT[(c.mat||0)+1].n+" "+fmtMoney(c.f*.55),"cy2Mat",i,"ghost sm",!!e,e))+
    '<span class="price">備份就緒度 '+cy2Bak(L,c)+'／2</span></div>';
}
act("cy2Mat",cy2MatUp,"開始輔導","good");
