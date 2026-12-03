# 碳盤查作業平台

ESG 永續課程期末成果，第3項「建構碳盤查作業平台」。以AI資料中心作為虛構示範情境。

網站： https://iu-sys.github.io/esg-carbon-platform/

## 介面更新

2026-12-03 全站重新設計。參考 [CHANEL](https://www.chanel.com/us/) 與 [Balenciaga](https://www.balenciaga.com/en-us) 官網的攝影主導、置中字標、水平導覽、黑白留白和細線手法，建立原創 CARBON 介面。首頁以真實建築攝影呈現年度總量，其後為三範疇、品質缺口、最近活動和組織邊界；其餘五頁與表單同步重製。有限次照片進場、頁面與對話框過場支援 reduced-motion，沒有持續播放動畫。

採用 [UI/UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) 的 Minimalism & Swiss Style 與可及性建議。`styles.css` 是唯一樣式來源；已移除舊的 ui-refinement.css 覆蓋層。系統字型，無外部框架或執行時 CDN 依賴。攝影資產已存於 assets，來源與授權見 assets/README.md。

導覽支援 `#overview`、`#records`、`#actions`、`#settings`、`#research`、`#method`、`#report` 直達與瀏覽器返回。詳細決策見 docs/ui-design.md。舊 localStorage key 與資料 schema 保留。

## 課堂審查改善（2026-12-03）

選題聚焦三擇一中的第3項。模擬教師審查與對照表見 [docs/course-review.md](docs/course-review.md)，不代表老師正式評分。

新增排放源辨識與納入／排除理由、單筆計算明細、資料品質篩選、缺口轉改善事項，以及可下載／列印的完整HTML成果報告。主流程為設定邊界→辨識來源→輸入活動→檢核→改善→成果輸出。「方法與導覽」附5分鐘展示路線，五家公司研究保留為延伸閱讀。

23項辨識是組織場址的教學檢核表，非完整設備清冊或完整率。組織、年度、地區、控制法或場址變更後，原判斷會顯示待重新評估，原理由仍保留。舊schema1與localStorage key不變；舊備份可讀，不會自動猜測排放源類型或補造評估。

## 已實作功能

- 組織、年度、地區、場址與組織邊界設定。
- 活動數據新增、編輯、刪除、搜尋及範疇篩選。
- 活動數據乘適用係數，自動分列範疇一、二、三與 tCO₂e。
- kWh/MWh、kg/t單位換算；年度、地區、範疇、來源及單位檢核。
- 缺值保留為未計算，與真實0區分；疑似重複憑證提示。
- 係數新增與版本管理；範疇三類別、供應商及分攤依據記錄。
- 改善事項、負責人、期限及狀態追蹤。
- CSV清冊、JSON完整備份與還原、列印摘要。
- 五家公司供應鏈公開揭露比較與50筆研究證據，作為平台設計背景。
- 桌面與行動版面；虛構示範資料與空白盤查起始模式。

## 使用方式

初次開啟載入虛構示範：總量49.850 tCO₂e，另有1筆缺係數未計算。組織與活動資料不代表任何樣本公司實績。

新增2025年用電10,000kWh、選取2025臺灣產業盤查電力係數0.466 kgCO₂e/kWh，應增加4.660 tCO₂e。示範時請選「模擬示範數據」。

資料只儲存在目前瀏覽器的localStorage，不會上傳GitHub，也不會跨裝置同步。請定期下載JSON；CSV不能取代完整備份。換網站或裝置時應先備份再匯入。

## 本機執行與測試

不需安裝套件；有Node.js時執行：

```sh
node preview.cjs
node --test tests/core.test.cjs tests/report.test.cjs
```

預覽：http://127.0.0.1:4173/ 。也可直接開啟index.html，但file://的儲存支援依瀏覽器設定而異。

## GitHub Pages

Settings → Pages → Deploy from a branch → main → /(root)。`.nojekyll`保留純靜態部署，HTML使用相對資產路徑。

## 方法與限制

這是課堂展示工具，不代表完整組織盤查、第三方查證或法定申報。沒有多人協作、憑證附件上傳、雲端資料庫或範疇二市場/地點雙軌報告。

股權比例及供應商分攤須先自行計算，再輸入已分攤活動量。已覆核僅是本機工作標記。範疇三只彙總已輸入類別，其他類別仍待評估。

供應鏈比較是研究者自訂0至2分公開揭露編碼，並非官方ESG評等。公司研究查閱截止2026-12-01；平台驗證日期2026-12-03。

預載電力係數來源：[經濟部114年度電力排碳係數公告](https://www.moea.gov.tw/Mns/Populace/news/News.aspx?kind=1&menu_id=40&news_id=122891)。其餘預載係數為課堂人工示範，不可直接用於正式盤查。方法與公司官方來源保留在平台內。
