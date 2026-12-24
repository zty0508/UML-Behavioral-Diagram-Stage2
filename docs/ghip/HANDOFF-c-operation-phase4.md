# 4.8 Operation Call · READY WITH LIMITATIONS

Developer C · ghip/c-operation-phase4 · 基準 2715dba，與 0a9509f 比對。保留 Phase 4 的 context.library、processId、S1/S2/S3 與位置解析。整合時僅取此分支的差異，避免重複引入 operationLibrary。

- src/activity/libraryBindings.ts 核對原生流程的共享操作 ID、名稱、既有簽章與必要接收者。public/activity-lib/editor.js 顯示共享目標及相容角色選單，實參和回傳值仍可單獨編輯。
- tests/activity/operationPhase4.test.js 在基準 5 失敗、2 通過，修正後 7/7。tests/browser/activity-phase3.cjs 的 --phase4 驗證 S2 切換、Undo/Redo、Smart Open 重開、兩種排版與 SVG。
- Vitest 專項 33/33，完整 1653/1653。Chrome --phase3 和 --phase4 通過，預設 33 組通過含 60/60 排版。tsc --noEmit 和 production build 通過，有 chunk 大小警告。日誌 %TEMP%/c48p-*.log。
- 尚缺正式多載解析與實參型別規則。Phase 5 4de32fc 同樣修改 editor.js 和 libraryBindings.ts 的流程導覽，尚未合併驗證。下一步在團隊選定基準重跑 Phase 4 及共用專案交換測試。
