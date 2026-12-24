# 9.8 Decision input flow

Developer C · ghip/c-decision-input-verification · 基準 ghip/phase3-control-specialized 52bf65d · 本機驗收通過。

原分支已實作附加輸入角色與 Inspector。新增測試發現從來源重接時可同時遺失角色。src/activity/semanticData.ts 現在檢查來源、來源 Pin、目標，仍可先清除角色再重接。另修正 public/activity-lib/editor.js 的 Scenario A 回歸，Fresh Projection 按同一 interruptible region ID 保留圖面 padding。

[跨工作階段重開](project.json) · [Smart](smart.svg) · [Structured](structured.svg)

- tests/activity/decisionInputFlow.test.js 與 phase3Control 15/15。完整 Vitest 132 檔 1624/1624。
- tests/browser/activity-semantic-integration.cjs --decision-flow 執行 activity-decision-flow.cjs。兩個 Decision 之間重接、改來源、Undo/Redo、JSON、Save Project 隔離重開、Smart/Structured 與 SVG 均通過。另通過 --decision-input-behavior、--phase3。
- 首輪 Chrome Scenario A 邊距失敗，修復後完整主套件 33 組 PASS，含 60/60 排版。TypeScript 與 Build 通過，Vite 有分塊大小警告。日誌在 TEMP/c98-*.log。
- 待整合負責人比對 phase3-semantic-contracts 後續變更。未合併其他分支或修改共用矩陣。
