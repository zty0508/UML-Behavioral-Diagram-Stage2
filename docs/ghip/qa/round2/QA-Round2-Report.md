# GHIP Independent QA Round 2

**建議暫緩最終交付。** 7 組新增 Chrome 情境中 5 組通過、2 組失敗。優先處理專案重開後舊草稿可覆寫資料，再處理頁籤切換造成的草稿遺失。詳見 [Bug Report](Bugs.md) 與 [實測摘要](results.json)。

## 固定版本與差異

- 候選為 ghip/phase5-final-integration-candidate，`0a236f58b0ff797d3a47f6715fa97dfad8633696`。第一輪基準與 merge-base 均為 `1772ce71968b1b7ec1f93ab725a6bc69650f2014`。分別用獨立 worktree 與本機 Vite，測試資料為合成範例。
- B（沿用團隊作者對應）的 03b9a98 更新專案隔離、Shared Libraries 顯示及窄欄排版，9ab0ae3 加入發布前遞迴檢查，0a236f5 更新證據。後兩者間無產品或測試程式變更。
- C 的 ghip/c-operation-phase4 在 dd46158 新增 4.8 操作目標與接收者限制。與本候選共同祖先為 2715dba，未包含該提交，未測該側支。未見 A 可辨識的新提交或 Phase 6 分支。共同分支 a18eff7 未更新，候選領先 44 個提交。
- [Phase 5 稽核](../../PHASE5-requirement-audit.md) 仍為 57/68 完整驗收（83.82%）、10 項有限制、5.6 條件式受阻。[候選回歸紀錄](../../PHASE5-regression-report.md) 記載 1657/1657、Chrome 60 版、TypeScript、Build 通過。此為團隊證據，未用本輪測試更動矩陣。

## 增量實測

| 案例 | 需求或風險 | 實測結果 |
|---|---|---|
| draft | 4.3 專案隔離 | 失敗，兩版均可用舊值覆寫 P3。[截圖](draft.png) |
| tab | 4.3 編輯狀態 | 失敗，只有候選版切頁無提示遺失草稿。[切換前](tab-before.png) · [返回後](tab.png) |
| cycle | 4.3 間接循環 | Main 改派 Relay，Relay 參照 Main，發布被拒絕，專案仍保存 ref Acquire |
| conflict | 4.3 過期寫入 | 改綁 Ship 後從 Library 刪除目標，發布停用，原共享參照未改 |
| invalid | 匯入原子性 | 匯入重複 P1 被拒，重新匯出的 exchange 與 Activity 等同原資料 |
| legacy | 6.8、9.4 舊專案 | Station 匯入後開啟第一輪無 exchange 的參數專案，未混入舊庫，保留 batchSize |
| pins | 4.2、4.8、6.1～6.3 | 1080×800 長引數、兩次 Call 與一次 Operation。欄位未向右溢出。綁定、Undo/Redo、整份專案重開、Smart 與 Structured Fresh 後 invocation 一致。[截圖](pins.png) |

pins 首次自動化在頁面初始化完成前上傳，等待 n2 超時。改為等待初始圖及開啟通知後通過，未據此認定產品錯誤。衝突以同一瀏覽器內的 Library 與編輯器兩份狀態模擬，未測多台機器同步。

## 重現

從此 QA 分支根目錄安裝專案相依套件。需要 Node、Chrome、Playwright。若未安裝 Playwright，可用 npm 在專案外的暫存目錄安裝。舊檔案例透過 git show 讀取第一輪 QA 的 1ee164d，淺層 clone 需先 fetch 該分支。

```powershell
npm ci
npm run dev -- --host 127.0.0.1 --port 5197 --strictPort
```

在第二個 PowerShell 執行 [Chrome 測試](browser.cjs)。測試只操作本機頁面，下載檔案存入新建暫存目錄。每個情境使用獨立瀏覽器 context。

```powershell
$env:GHIP_ACTIVITY_URL='http://127.0.0.1:5197/'
$env:CHROME_PATH=Join-Path $env:ProgramFiles 'Google/Chrome/Application/chrome.exe'
$pw=Join-Path $env:TEMP 'ghip-round2-playwright'
npm install --prefix $pw playwright --ignore-scripts --no-audit --no-fund
$env:PLAYWRIGHT_PATH=Join-Path $pw 'node_modules/playwright'
$qa='docs/ghip/qa/round2/browser.cjs'
node $qa cycle conflict invalid legacy pins
node $qa draft tab
```

前組預期退出碼 0，後組在本候選預期為 1。對照版本另用 git worktree add --detach 建立 1772ce7，在該目錄啟動 5198 埠，再從 QA 分支將 GHIP_ACTIVITY_URL 改指該埠執行 draft tab。每個案例也可單獨執行。

## 邊界與後續

第一輪 QA-98-01、QA-MIX-02 仍 OPEN，後者範圍待確認。兩個主要判斷所在 semanticData.ts 和 semanticIntegration.ts 未改，不重測、不關閉。未重跑完整回歸、跨組正式 IUT、未變更的條件／展開／事件情境、完整命名空間與多層導航。下一輪先複驗兩種草稿生命週期，再驗 C 的 4.8 整合、共享版本衝突與舊專案往返。
