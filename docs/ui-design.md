# 全站視覺設計

使用者指定以 Balenciaga（巴黎世家）及 CHANEL 的品牌網頁手法重作整體風格。原始參考：https://www.balenciaga.com/en-us 、https://www.chanel.com/us/ （2026-12-03 檢視）。

CARBON 為原創平台字標。採用置中字標、水平細線導覽、滿版真實建築攝影、黑白對比與段落留白；沒有使用參考品牌商標、商品圖或文案。各功能頁使用一致字級與平面表格，改善事項以編號列呈現，係數、方法、研究與對話框同步重製。舊 sidebar 與覆蓋樣式層已移除。

技能：UI/UX Pro Max 的整體搜尋最初傳回 Liquid Glass，與使用者指定參考不符，未採用；改以明確 style domain 查詢 Minimalism & Swiss Style，採用黑白、0圓角、細格線、可見焦點與 200ms 操作回饋。實際編排以使用者參考為準。

動態：照片縮放 4 秒一次、首頁文字 0.9 秒一次、頁面標題 0.45 秒、對話框 0.23 秒；僅 transform/opacity，不播放數字計數。prefers-reduced-motion: reduce 全部停用。導航底線 0.22 秒。

可用性：手機六個導覽分成兩行，各44px高；寬表格在標記為 region 且可鍵盤聚焦的容器內捲動；手機表單單欄與16px輸入文字；原生 dialog、明確 label、可見focus ring。CSS使用黑白與文字狀態，不以顏色單獨表意。攝影為裝飾背景，資料另以文字提供；攝影署名在頁尾及 assets/README.md。

資料契約：core.js、schema:1、localStorage key esg-course-carbon-v1 不變，既有數據維持相容。未計算不得當0；示範資料明示；本機覆核非第三方查證。


課程審查改善沿用同一視覺系統：新增五步文字流程、23項辨識表、成果與檢核、計算明細，均為黑白平面內容。六個主導覽中以成果與檢核取代研究；研究在方法頁作延伸閱讀。手機表格維持可聚焦的水平捲動容器。自訂儲存錯誤會保留輸入並聚焦role=alert錯誤訊息。新增內容不增加持續動畫。
