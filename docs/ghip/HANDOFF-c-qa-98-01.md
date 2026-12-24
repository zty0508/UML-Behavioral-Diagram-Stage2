# 9.8 Decision Input Flow · QA-98-01

ghip/c-qa-98-01，基準 0a236f5。依 Julie 1ee164d 的 QA 報告重現兩個失敗案例。沿用 97c05e2 的防護及測試，未合併整支分支。

src/activity/semanticData.ts 拒絕重接來源、來源 Pin 或目標時同時移除 decisionInput。允許保留角色重接，也允許先清除再重接。tests/activity/decisionInputFlow.test.js 補測先清除後更換 Pin。tests/browser/activity-semantic-integration.cjs 以 --decision-flow 執行 tests/browser/activity-decision-flow.cjs。

修正前 2/4 通過，修正後專項 19/19，完整 1661/1661。Chrome 9.8 通過，涵蓋 Undo/Redo、JSON、專案重開及兩種排版。預設回歸 33 組通過，含 60/60 排版。npm run build 包含 tsc --noEmit 和 Vite，通過並有 chunk 大小警告。日誌 %TEMP%/qa98-*.log。

本機修復，待交付及整合後複驗。未變更共同矩陣。QA-MIX-02 待確認規格，未處理。
