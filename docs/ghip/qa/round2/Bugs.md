# 第二輪缺陷紀錄

測試版本 `0a236f58b0ff797d3a47f6715fa97dfad8633696`，對照版本 `1772ce7`。兩項都涉及 4.3 Process reference 所用的共用流程編輯器及專案資料隔離，屬產品工作流程缺陷，未直接變更 4.3 驗收狀態。[操作指令與版本](QA-Round2-Report.md) · [兩版結果與 P3 資料摘錄](results.json)

## QA2-43-01 · High · 既有缺陷，重開專案仍可寫入舊版本

1. 開 Activity Diagram → Shared Libraries → Preview Station example → Commit import。
2. New record 建立 `{"id":"P3","name":"Ship","expression":"iShip . C","references":[]}`。Save record 後收起面板，Save Project 存為 B。
3. 再開面板，將同一筆 P3 的 name 改為 OldDraft，Save record，收起面板。用 Open File (Smart) 重開 B。
4. 展開 Shared Libraries，不重新選取任何項目，檢查 Record JSON，按 Save record，再匯出專案。

**預期**　重開應清空草稿或重新以 B 的 Ship 填值；未編輯 B 時不應回寫先前版本。

**實際**　[清單顯示 Ship，編輯器仍是 OldDraft](draft.png)。按 Save record 後匯出的 P3 變為 OldDraft。沒有按下儲存時未觀察到自動覆寫。兩個版本均失敗。

**建議**　檢查 [App.tsx](../../../../src/App.tsx) 的 prepare 還原流程與 [LibraryManager.tsx](../../../../src/ui/LibraryManager.tsx) 的 selected、draft、save。專案成功開啟時使先前草稿失效，寫入前比對專案版本及原始紀錄。匯入失敗應保留原狀。複驗指令為 draft。

## QA2-43-02 · Medium · 新回歸，切換頁籤無提示遺失未存編輯

1. 同上建立 P3 並 Save record。
2. 在 Record JSON 將 name 改為 UnsavedEdit，不按 Save record。
3. 切到 Sequence Diagram，再回 Activity Diagram，展開 Shared Libraries。

**預期**　同一專案內暫時切換檢視應保留未存編輯，或先詢問是否捨棄。

**實際**　[切換前](tab-before.png)有草稿，[切回後](tab.png)編輯區消失，未見確認提示。已儲存的 Ship 仍在。對照版保留 UnsavedEdit，候選版兩次均遺失。

**建議**　檢查 [App.tsx](../../../../src/App.tsx) 由 03b9a98 加入的條件掛載與 [LibraryManager.tsx](../../../../src/ui/LibraryManager.tsx) 的元件內狀態。可按專案身分保存草稿，同一專案切頁保留，跨專案則重設。複驗指令為 tab，應與 draft 一同測試。
