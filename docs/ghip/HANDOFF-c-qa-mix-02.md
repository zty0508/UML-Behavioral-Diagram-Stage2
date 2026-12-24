# QA-MIX-02 · 6.8、8.1、8.4、8.5

ghip/c-qa-mix-02 基於 Phase 5 0a236f5。依 Julie 1ee164d 的 mixed/before.json 擷取輸入。Chrome 已重現原先籠統的 options 錯誤。採用 QA 報告允許的明示限制方案，混合生成仍待規格確認。

src/activity/semanticIntegration.ts 保留 UNSUPPORTED_CONTEXT，列出與 regionConditions 衝突的 activityDeclaration 或 dataBindings，提示分開生成。兩條投影路徑各自管理資料，移除檢查可能略過參數。

tests/activity/mixedHandlerParameters.json、mixedHandlerParameters.test.js 與 tests/browser/activity-semantic-integration.cjs 提供重現。--mixed-parameters 在 Smart、Structured 下各從參數圖及處理區域圖嘗試混合載入，比對失敗前後來源、圖元及語意資料。

專項 36/36，完整 1659/1659。Chrome 專項及預設 33 組通過，含 60/60 排版。npm run build 內含 tsc --noEmit 及 Vite，通過且有 chunk 大小警告。日誌 %TEMP%/mix02-*.log。

待團隊確認是否要求同圖支援，再決定是否擴充儲存及重建格式。未更動共同矩陣。整合 9.8 時注意兩支皆在瀏覽器測試入口加入獨立旗標。
