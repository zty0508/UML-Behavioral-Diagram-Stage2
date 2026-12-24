# Shared Library 草稿修復 · QA2-43-01 / QA2-43-02

基準為 `ghip/complete-activity-diagram` 的 `0a236f58b0ff797d3a47f6715fa97dfad8633696`。修復分支為 `ghip/julie-shared-library-draft-fix`。兩個問題在分支上通過驗收，待整合。未變更專案檔案格式或共同矩陣。

## 根因與行為

| 問題 | 修復前 | 修復後 |
|---|---|---|
| QA2-43-01（High） | App 還原專案只替換 library，未重設仍掛載的 selected 與 draft。清單是 Ship，按 Save record 卻回寫 OldDraft。 | React key 包含專案 ID、庫 ID 和成功還原的工作階段序號。即使重開同名、同 ID 舊版本也會隔離。取消開啟保留未提交編輯。 |
| QA2-43-02（Medium） | 03b9a98 在離開 Activity 時卸載 LibraryManager，未存的 UnsavedEdit 消失。 | 同一專案保留元件狀態，隱藏時不繪製面板。返回時還原選取和文字。 |

[App.tsx](../../src/App.tsx) 管理工作階段及跨頁顯示。[LibraryManager.tsx](../../src/ui/LibraryManager.tsx) 依集合與紀錄 ID 區分草稿。未改動的欄位直接讀取目前紀錄。開始編輯時保存該筆內容快照，若匯入後內容變動或紀錄消失，拒絕過期寫入並停用刪除。保留文字供比對或複製。Discard draft 僅捨棄目前這筆。正常儲存、重新命名或確認刪除只結束該筆編輯。

## 重現及回歸

在修復分支與基準分別啟動 Vite。設定 CHROME_PATH、PLAYWRIGHT_PATH 及 GHIP_ACTIVITY_URL 指向測試環境。原始 QA 工作區固定於 ddcbc69。下列指令從修復工作區執行，QA_ROOT 指向原始 QA 工作區。

```powershell
node "$env:QA_ROOT/docs/ghip/qa/round2/browser.cjs" draft tab
node tests/browser/activity-library-drafts.cjs
npm.cmd test -- tests/activity/phase5.test.js tests/activity/phase4.test.js
node tests/browser/activity-phase5.cjs
node tests/browser/activity-semantic-integration.cjs
py -3 scripts/run_checks.py
```

- 原始測試由 0/2 變為 2/2。重開後清單仍為 Ship，未顯示舊編輯器。切換至 Sequence 再返回仍為 UnsavedEdit。
- [新增 Chrome 測試](../../tests/browser/activity-library-drafts.cjs) 四組皆通過。原始 draft 案例會先儲存 OldDraft；新增案例另測真正未儲存的編輯、取消與確認重開、兩筆草稿、明確捨棄、同 ID 匯入衝突、正常改名與刪除、跨專案重用紀錄 ID。
- Phase 4/5 單元專項 26/26，涵蓋同名不同命名空間、依 ID 導航及共享資料寫入防護。
- 發布、重綁與導航的 Phase 5 Chrome 測試及主套件通過，含 60/60 排版。另以原始 browser.cjs 執行 `invalid conflict legacy`，重複 ID、刪除目標後阻止發布及舊檔隔離皆通過。
- 完整檢查通過 TypeScript、134 檔 1657/1657 及 Production Build。

## 限制

草稿只保留在當前工作階段記憶體，每個集合保留一份新增紀錄草稿及各既有紀錄的獨立草稿。Save Project 只保存已提交的紀錄，確認重新開啟將取代未儲存草稿。內容快照用於目前編輯器內的衝突檢查，無跨裝置鎖定或自動合併。QA-98-01、QA-MIX-02 不在本次範圍。