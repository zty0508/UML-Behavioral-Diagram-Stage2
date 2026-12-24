# 5.1 Initial Node 驗收

基底為第二輪整合 `872c4c8`。原有產生器已自動建立頂層 Initial Node。子活動以 `entryNode` 指向範圍內的入口成員。這次補驗多層入口，不新增節點或更動資料格式。

## 重現方法

1. 執行 `npm test -- tests/activity/semanticBranches.test.js tests/activity/hierarchy.test.js tests/activity/loopControl.test.js`。兩種排版的 Decision、Fork／Join、Loop 案例在生成和重新投影後都只有一個起點，無流入邊，唯一控制流指向 Decision 或迴圈 Merge。
2. 啟動本機專案於 `http://127.0.0.1:5187/`，設定環境變數 `CHROME_PATH` 指向 Chrome。執行 `node tests/browser/activity-semantic-integration.cjs --initial-node`。
3. [Chrome 專項](../../tests/browser/activity-initial-node.cjs) 生成 `([activityFinal]: iStart . iOuter . iMiddle . iInner . 0)`，依序以 iOuter、iMiddle、iInner 建立三層子活動。各層由前一動作經唯一外部控制流進入，分別包含 4、3、2 個成員，均包含同一個 Activity Final。
4. 復原後剩兩層，重做後恢復三層。Save Project 後在隔離工作階段重開，再執行 Smart、Structured Fresh Projection。核對入口、父子 ID、成員集合、控制流與唯一終點。可比對測試輸出目錄的 entry-redo、entry-reopen、entry-smart、entry-structured JSON。

## 結果

5.1 VERIFIED。相關單元測試 50/50，含兩個新增的入口案例。Chrome 專項通過。完整檢查 `py -3 scripts/run_checks.py` 通過 TypeScript、124 檔 1542 項測試及正式建置。Chrome 主套件（不帶參數）通過 60/60 排版，未回報執行期例外。
