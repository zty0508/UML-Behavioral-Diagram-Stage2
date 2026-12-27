# GHIP Activity Diagram 組員 C 交接摘要

2026-12-27 · 本文整理開發對話中的決策、交付版本與測試紀錄。分享範圍為專案資訊，未收錄私人對話或本機路徑。

## 接手先看

Julie Fork 的共同分支 `ghip/complete-activity-diagram` 查得為 Phase 5 `0a236f5`。較新的 `ghip/phase73-final-20261227-131102` 為 `f87b89e`，本文件以此版本比對。兩個分支進度不同，請先選定驗收基準。本文只新增文件，未合併功能。

| 項目 | 新版狀況與建議 |
|---|---|
| 9.8 QA-98-01 | [semanticData.ts](../../src/activity/semanticData.ts) 已檢查來源、來源 Pin、目標。複驗同時清除角色與重接必須被拒絕，先清除再重接須成功。 |
| 6.8、8.1、8.4、8.5 QA-MIX-02 | Phase 5 的舊補丁只改善拒絕提示。[新版測試](../../tests/activity/mixedOptions.test.js) 要求同時保留參數物件流、區域中斷與普通 accept。請勿移植舊版拒絕條件，應重跑混合案例。 |
| 4.8 Operation Call | 以共享 library、usage、site 為準。檢查錯誤簽章、相同 owner 的錯誤操作、接收者改派與重開。早期 operationLibrary 樣本僅供比對。 |
| 5.6 Weak Sequence | 先讀 [Phase 7.3 說明](phase73/README.md)。新版可處理部分本機尾呼叫，仍有限制。不可把早期自訂相依配對當成通用契約。 |

## 個人分支與歷史驗收

以下為各自版本當時的結果。本次核對 Git 與文件，未重跑 Phase 7.3。測試數量不能相加或當成共同分支的成績。

| 個人分支 | 固定提交 | 內容 | 當時單元測試 |
|---|---|---|---|
| ghip/c-qa-98-01 | [9a38ea4](https://github.com/zty0508/UML-Behavioral-Diagram-Stage2/commit/9a38ea4) | Julie 回報的來源及 Pin 重接遺失角色，修正前重現兩例 | 1661/1661 |
| ghip/c-qa-mix-02 | [b91e916](https://github.com/zty0508/UML-Behavioral-Diagram-Stage2/commit/b91e916) | Phase 5 拒絕混合輸入時保留原圖 | 1659/1659 |
| ghip/c-operation-phase4 | [dd46158](https://github.com/zty0508/UML-Behavioral-Diagram-Stage2/commit/dd46158) | 4.8 共享目標與接收者檢查，修正前重現五例 | 1653/1653 |
| ghip/c-decision-input-verification | [97c05e2](https://github.com/zty0508/UML-Behavioral-Diagram-Stage2/commit/97c05e2) | 9.8 初版重接、持久化與排版驗證 | 1624/1624 |
| ghip/c-weak-sequence | [b0d76ff](https://github.com/zty0508/UML-Behavioral-Diagram-Stage2/commit/b0d76ff) | 5.6 早期顯式相依原型，部分完成 | 1633/1633 |

以上版本各自通過 Chrome 60/60 排版、TypeScript 與 Production Build。其他歷史索引包含 4.2 `eccce19`、4.9 `6cd37b7`、6.13 `06fac6c`、9.5 `f27afe3`、9.6 `ed8784d` 及 Julie 工作接手版 `8f0a8a6`。個人提交不代表已整合。

## 下一輪複驗

1. 在獨立工作樹核對遠端網址、分支與 SHA。先讀 [Phase 7.1 稽核](phase71/PHASE71-REQUIREMENT-AUDIT.md)、[回歸步驟](phase71/PHASE71-REGRESSION.md) 和 [Phase 7.3 更新](phase73/README.md)。
2. 優先重跑 `npm test -- tests/activity/mixedOptions.test.js`。依回歸步驟啟動本機服務後，分別執行 `node tests/browser/activity-phase6.cjs --mixed` 和 `node tests/browser/activity-phase6.cjs --decision`。記錄來源版本、重開、Undo/Redo、Smart 與 Structured 結果。
3. 有失敗再比對個人補丁。正式驗收前執行完整單元、Chrome、TypeScript 和 Build。不要直接覆蓋共用檔案或修改老師的庫。

### 可直接交給下一位 Codex

請先核對 Julie Fork 的共同分支及 Phase 7.3 後續版本，以最新團隊指定基準複驗 QA-MIX-02 和 QA-98-01。先回報可重現案例、影響與相關檔案，避免重複引入舊補丁。未經授權不要提交、推送或合併。
