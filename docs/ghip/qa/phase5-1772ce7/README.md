# Phase 5 獨立 QA · Julie

**QA-98-01（High）**　9.8 已確認存在語意驗證缺陷。建議 C 比對並移植 `97c05e2` 的必要防護，涵蓋來源與來源 Pin。一般 GUI 重接仍保留角色。

**QA-MIX-02（Medium）**　Activity Parameter 與事件處理同圖生成屬於跨功能相容性限制。請 B 確認需求範圍，再決定是否支援此組合。

[完整 Bug Report 與 57 項證據索引](QA-Bug-Report.md) · [9.8 測試原始碼](decision.spec.txt) · [單元測試摘錄](qa-unit.txt) · [GUI 重現紀錄](gui-results.txt)

基準為 `ghip/phase5-semantic-completion` 的 `1772ce71968b1b7ec1f93ab725a6bc69650f2014`。請在包含本目錄的 QA 分支根目錄執行。使用專案 Node 環境，首次安裝相依套件可用 `npm ci`。以下為 PowerShell 指令。

## 重現

先執行語意層回歸測試。此項不需要瀏覽器。

```powershell
$qa = 'docs/ghip/qa/phase5-1772ce7'
node "$qa/run.cjs" decision
```

另開終端執行 `npm run dev -- --host 127.0.0.1 --port 5196 --strictPort`，回到原終端設定 Chrome 路徑後逐項執行。

```powershell
$env:GHIP_ACTIVITY_URL = 'http://127.0.0.1:5196/'
$env:CHROME_PATH = Join-Path $env:ProgramFiles 'Google/Chrome/Application/chrome.exe'
node "$qa/run.cjs" combined
node "$qa/run.cjs" mixed
node "$qa/run.cjs" handler
```

| 指令 | 基準結果 | 判讀 |
|---|---|---|
| decision | 退出碼 1，2/4 通過 | from、sourcePin 兩個負向斷言失敗。修復後應 4/4 通過 |
| combined | 退出碼 1 | 兩個單獨案例成功，組合在 Smart、Structured 均遭拒。測試以支援組合為假設，產品範圍待確認 |
| mixed | 退出碼 0 | 參數、Streaming、Weight、Probability、Rate 同圖往返成功 |
| handler | 退出碼 0 | 巢狀普通接收、中斷及例外同圖往返成功 |

[執行器](run.cjs) 使用專案現有的 Vitest 與 Chrome 測試工具，在 tests 下建立唯一命名的暫時測試副本，結束後清除。已知失敗案例不加入預設測試套件。若切換產品版本，請保留本目錄並核對測試工具相容性。

## 證據

| 情境 | 原始資料 | 重開 | Smart | Structured |
|---|---|---|---|---|
| 一般重接成功，供 9.8 對照 | [重接](decision/reconnected.json) | — | [JSON](decision/decision-input-smart.json) | [JSON](decision/decision-input-structured.json) |
| 參數與邊屬性 | [專案](mixed/behavioral-diagrams.project.json) | [圖](mixed/mixed-reopen.png) | [圖](mixed/mixed-smart.png) | [圖](mixed/mixed-structured.png) |
| 巢狀事件 | [專案](handler/behavioral-diagrams.project.json) | [圖](handler/handler-reopen.png) | [圖](handler/handler-smart.png) | [圖](handler/handler-structured.png) |

截圖與專案是成功對照組。失敗的組合未產生圖，請見 GUI 紀錄。原輪 Chrome 日誌摘錄見 [Phase 3](qa-phase3.txt)、[Phase 3 Extra](qa-phase3-extra.txt)、[Phase 4](qa-phase4.txt)。若需複驗，執行 `node tests/browser/activity-semantic-integration.cjs` 並分別加上 `--phase3`、`--phase3-extra`、`--phase4`。
