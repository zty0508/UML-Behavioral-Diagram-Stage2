# 4.2 Call Behavior Action

Developer C · ghip/c-call-behavior · 基準 a18eff7 · 獨立驗收通過，未合併。

保留 rake 與 ref。行為 ID、Pin ID、方向及 parameterId 共同識別對應。輸入和輸出從 context.interactions 取得，優先採用明示 parameterId，未提供時採用原始宣告名稱。Pin 改名不改參數 ID。未宣告參數時允許自行填寫，外部 Library ID 未核對。4.3 導航與目標選擇器另行處理。

修改 editor、builder、uml-bridge、semanticCallBehavior、semanticActions、semanticDocument、semanticEditing、semanticIntegration、semanticData 與相關測試。見 [Structured 存檔](actions-structured.json)。

- Vitest 107 檔 1380/1380，含 callBehavior.test.js 4 項，涵蓋錯誤方向、重複綁定、舊檔及 Expansion Pin。
- Chrome activity-semantic-integration.cjs --actions --call-behavior 驗證 rake、解除與重綁、改名、Undo/Redo、隔離重開、Smart 和 Structured。主套件 24 組及排版 60/60 通過。Actions、Accept Event、Call parameters 通過。Discrete 初次有焦點競爭，沿用 4.9 的輸入等待和斷言後兩種速率都通過。
- TypeScript 和 Production Build 通過，Vite 有分塊大小警告。完整日誌在 TEMP/c42-*.log。
- 合併前須在整合版本再驗共用 Pin、參數與 Object Flow 相容性。
