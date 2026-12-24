# 5.6 Weak sequence

Developer C · ghip/c-weak-sequence · 基準 ghip/phase3-semantic-contracts ddc9551 · PARTIAL，本機測試通過。

## 操作

Activity Diagram → Process Algebra → 5.6 Weak sequence。範例為 iA seq iB seq iA seq iD，輸入以下互動定義。

    {"options":{"weakSequence":[[0,2],[1,3]]}}

每對數字表示來源和目標在原文中的動作出現序號，從 0 開始。此例只有第一到第三、第二到第四兩條相依邊。空陣列明示各運算元互相獨立。未提供資料時 AD 仍拒絕 seq。保留原文、運算元範圍、每次出現的位置及相依邊 ID。調整相依請修改 PA 對話框中的 JSON 後重新產生。Inspector 可改動作標籤，直接改接破壞相依關係會被拒絕。

[專案重開後的圖](project.json) · [Smart](smart.svg) · [Structured](structured.svg)

## 範圍與交接

- 本機 AD 選用格式，未取得 Parser 組正式資料契約。限最外層 seq，運算元支援動作或括號內嚴格動作鏈，互動定義只支援標籤。未驗證巢狀 seq 或跨組匯入。下一步確認正式相依端點識別及來源版本，再接入正式樣本驗收。
- src/activity/semanticWeakSequence.ts、semanticData.ts、semanticIntegration.ts 和 src/conversion/processCompatibility.ts 負責選用檢查、投影與驗證。public/activity-lib/editor.js 增加範例及 Inspector，並修復基準 Scenario A 重排遺失區域邊距的問題。
- tests/activity/weakSequence.test.js、tests/browser/activity-weak-sequence.cjs 和 activity-semantic-integration.cjs --weak-sequence 驗證相依、重複動作、邊界、錯誤輸入、標籤、Undo/Redo、JSON 與 Project 隔離重開、兩種重新投影與 SVG。
- 局部 24/24。完整 Vitest 133 檔 1633/1633，Chrome 主套件 33 組含 60/60 排版。TypeScript 和 Production Build 通過，Vite 分塊大小警告。日誌位於 TEMP/c56-*.log。
