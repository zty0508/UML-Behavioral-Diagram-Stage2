# 4.8 Operation Call

Developer C · ghip/c-operation-call · 基準 d406b14 · READY WITH LIMITATIONS

在 PA 編輯器使用 tests/activity/operationCase.cjs 的 source 和 context。context.operationLibrary 放入 Group C v1 LibraryExample.json，interactions 的 operationCall 以 librarySiteId 指定 S1 或 S2。由 usage 查 I1、OP1 和 B2，Inspector 可選取相容的接收者及修改實參與回傳值。改派只影響本圖。未連結的舊呼叫沿用既有欄位。

修改 src/activity/semanticOperation.ts、semanticIntegration.ts、semanticData.ts、public/activity-lib/editor.js、tests/activity/operationCase.cjs、operationCatalog.test.js 和 tests/browser/activity-phase3.cjs。

- Vitest 專項 18/18，完整 1638/1638。包含拒絕錯誤目標、簽章、角色、型別和位置，序列化後重開及兩種排版。
- Chrome --phase3 通過，涵蓋接收者切換、Undo/Redo、Smart/Structured 與 SVG。預設回歸 33 組通過，含 60/60 排版。
- TypeScript 與 production build 通過，有 bundle 大小警告。日誌在 %TEMP%/c48-*.log。

限制與下一步：operationLibrary 為 AD 自訂快照入口。每個 interaction 定義指定一個位置，尚未自動分辨同名 token 的不同位置。僅核對共享簽章文字與操作、擁有者，不推導實參型別。待確認共享專案連結方式，補同名多位置及此案例跨瀏覽器工作階段重開驗證。未改共同矩陣。
