# 9.6 Transformation behavior

Developer C · ghip/c-transformation-behavior · 基準 a18eff7 · 獨立分支驗收通過，尚未整合。共同矩陣未修改。

選取 Object Flow，在 Transformation 填入 Behavior ID、Source type、Result type，Apply 一次更新三欄，Clear 解除綁定。以邊 ID 保存 transformation 物件，欄位為 behaviorId、sourceType、resultType。舊檔可省略整個物件。只保存行為參照與型別，未執行轉換程式。

## 實作與驗收

- src/activity 的 semanticTransformation、semanticDocument、semanticEditing、semanticIntegration、semanticProjection、semanticPersistence、semanticData 處理驗證、交易、重開及投影。
- public/activity-lib 的 editor.js、uml-bridge.js、pad/{builder,renderer,geometry}.js 處理屬性與圖面。匯出證據見 [Smart](fresh-smart-svg.svg) 和 [Structured](fresh-structured-svg.svg)。
- tests/activity/semanticTransformation.test.js 3/3，涵蓋直接 Pin 流、資料圖、舊資料、無效輸入與控制流拒絕。完整 Vitest 107 檔 1379/1379。
- tests/browser/activity-flow-rates.cjs 初次重跑遇到雙擊延遲聚焦，已等待焦點穩定並核對輸入。最終 discrete、continuous 各兩次通過。覆蓋單獨標籤、速率共存、清除、Undo/Redo、封存、瀏覽器儲存、獨立工作階段 Project / JSON / Smart Open、兩種 Fresh Generation 和 SVG。
- Chrome 主套件 24 組 PASS，含 60/60 排版。額外 Actions、Accept Event、Call parameters 通過。npm run typecheck 和 npm run build 通過，Vite 提示部分分塊大於 500 kB。日誌在本機 TEMP/c96-*.log，最終流測試為 c96-final-1 至 4。
- 後續待整合時比對 9.5 的共用語意欄位、editor.js 與 uml-bridge.js，並重跑雙行為共存測試。本次未納入其他分支。
