# Julie 獨立 QA 報告

候選版本為 ghip/phase5-semantic-completion，固定於 1772ce71968b1b7ec1f93ab725a6bc69650f2014。比較基準為 2715dba。未發現 Phase 5 完整驗收報告。以下所有實測針對固定候選版。使用本機 Vite 5196、Chrome Headless、獨立瀏覽器工作階段。

## QA-98-01｜9.8｜高｜語意層可在來源重接時遺失 Decision Input 角色

1. 依[執行說明](README.md)執行 `node docs/ghip/qa/phase5-1772ce7/run.cjs decision`。測試取自 C 的 `97c05e2`。
2. 生成兩個 Decision，物件 left 到第一個 Decision 的 extra 邊設 decisionInput=true。在同一筆 editData 變更改接 right 並移除 decisionInput。
3. 另一例先將 extra 綁到同一動作的 first 輸出 Pin，再同時改接 second 並移除角色。
4. 預期兩次皆拒絕交易。若先明確清除角色再改接，應允許。實際兩個負向斷言皆未拋錯。換目標的防護和正常保留角色的往返通過。參見 [單元測試摘錄](qa-unit.txt)。
5. 影響為寫入普通物件流後可能喪失決策輸入語意。一般 GUI 從 a 改到 b 仍保留 aux ID 和角色，未重現 GUI 自動清除。[semanticData.ts](../../../../src/activity/semanticData.ts) 的防護只比較 to，Phase 4 也有相同條件，不能認定是 Phase 5 新引入。建議比對 C 的 97c05e2，只移植必要防護，重測 from、sourcePin、to 及先清除再連接。

## QA-MIX-02｜6.8、8.1、8.4、8.5｜中｜跨情境限制，待確認規格

1. 使用 [mixed/before.json](mixed/before.json) 的 meta.source.context 和 iReview . C，單獨生成成功。
2. 使用下列 PA，僅設定 options.regionConditions.iCancel 為 orderExpired，單獨生成成功。
   `([interrupt[iCancel: iRecover . C]]: ([accept[iEvent: iHandle . C]]: iReview . C))`
3. 保留步驟 1 的 activityDeclaration、dataBindings，在同一 options 加入步驟 2 的 regionConditions，用步驟 2 的 PA 分別以 Smart、Structured 載入。
4. 混合使用預期保留兩種綁定，或明示不支援的組合。實際兩次皆顯示「Activity generation cannot apply the supplied layout/behavior options.」，維持前張圖。semanticIntegration.ts 對兩類 options 分別限制。這是相容性缺口，未證明單項需求失效。建議先決定是否列入交付範圍。

## 通過與限制

- Phase 5 專項 10/10，另測 C 的 9.8 案例 2/4。Chrome 的 --phase3、--phase3-extra、--phase4 與 activity-phase5.cjs 均通過。涵蓋巢狀入口、迴圈、條件、展開、中斷與例外、事件改綁、呼叫、正式共享範例匯入、改派及導航。
- mixed 由 GUI 將來源改綁 revision，開啟 Streaming，設定 weight=batchSize、probability=0、continuous 5 Hz。handler 為巢狀區域、普通接收及 catch 共存，改綁 iUpdated。兩組均驗 Undo/Redo、Save Project、新工作階段 Smart Open 和兩次 Fresh Projection。比對語意圖與節點、邊、端點及屬性。handler 僅一條 interrupt，普通 handler 仍為 control。
- 57 列依 Required result 對照 Phase 4 稽核描述、引用測試與範圍。下表為追溯索引，並非 57 次獨立驗收。僅有歷史證據的列未重新逐斷言或肉眼驗圖。9.8 的正向證據不足以排除上述缺陷。
- 不重跑完整 Vitest、60 版面、TypeScript、Build。未驗全班正式 IUT 全量資料、全組同時寫入、所有圖形遮擋或不受支援組合的往返。Phase 5 涉及共享交換、命名空間與流程導航、4.2／4.8／9.3 等呼叫與型別綁定，不能逕行升級狀態。

## 57 列證據索引

| ID | Required result | 測試 | 歷史驗收內容 | 範圍／限制 |
|---|---|---|---|---|
| 4.1 | Generate a rounded action node. Keep the interaction ID and occurrence distinct from its displayed text. | [semanticFoundation.test.js](../../../../tests/activity/semanticFoundation.test.js) | 限普通互動，未涵蓋事件。 | 加入正式 IUT 對照回歸。 |
| 4.3 | Native creates a call from ref A. Preserve the target through the editor bridge. Let users navigate and rebind it. | [phase3Contracts.test.js](../../../../tests/activity/phase3Contracts.test.js), [phase4.test.js](../../../../tests/activity/phase4.test.js) | StationLab PR1 → P2，GUI 改派 P3 與預覽，saveProcessRecord 改寫 ref 後再匯入 | 限定單一名稱空間、可解析的 AD 流程。舊圖無定義時保留原參照。反向寫入為程式 API |
| 4.4 | Reuse the send shape. Preserve the signal, payload, target and any pins. | [semanticActions.test.js](../../../../tests/activity/semanticActions.test.js) | Signal Reference、Payload、Target 及 Pin ID；改名保留 Object Flow 與速率。 | 交叉驗證外部訊號庫。 |
| 4.5 | Preserve the accepted event and its binding. Distinguish the action from a handler attached to a region. | [acceptEvent.test.js](../../../../tests/activity/acceptEvent.test.js) | 按使用位置保存事件與輸出 Pin，區分區域 Handler。 | 舊圖缺少 Handler 資訊時需來源對照。 |
| 4.6 | Reuse the hourglass. Keep the time expression and distinguish relative and absolute triggers. | [semanticActions.test.js](../../../../tests/activity/semanticActions.test.js) | 沙漏保留獨立時間運算式與相對、絕對模式。 | 維持舊 after／at 標籤相容。 |
| 4.7 | Project raise with its exception type and value pin. Let the user edit the type and binding together. | [semanticActions.test.js](../../../../tests/activity/semanticActions.test.js) | 型別與 Value Pin 同次改綁，保留 Handler。 | 持續回歸巢狀處理範圍。 |
| 4.9 | Connect names, guards, arguments, results and behavior information to the shared interaction editor. Keep usage-specific values local. | [actionParameters.test.js](../../../../tests/activity/actionParameters.test.js) | 共享名稱與 behavior、每次使用的 guard、arguments 和結果。測兩次使用與複合物件流。 | 單一入邊可由動作編輯 guard，多入邊從邊編輯。 |
| 5.1 | Generate the correct entry automatically. Preserve the entry of a nested activity. | [phase3Control.test.js](../../../../tests/activity/phase3Control.test.js) | 原生根入口和宣告 entry 的子活動自動建點建邊，拒絕重複入口，父層及動作改名後重建。 | 一般結構區域不自動當成新活動。 |
| 5.2 | Draw the circle containing an X. A terminated branch must not acquire an outgoing edge to the merge. | [semanticBranches.test.js](../../../../tests/activity/semanticBranches.test.js) | 三路選擇與平行分支的局部終止皆無出邊。 | 補迴圈混合情境。 |
| 5.3 | Use the bullseye where activityFinal governs termination. Keep other final nodes unaffected. | [semanticBranches.test.js](../../../../tests/activity/semanticBranches.test.js) | 已驗證兩種 final 的差異和既有 activityFinal 屬性。 | 補上嵌套控制流生成。 |
| 5.4 | Connect C or © to the enclosing continuation. Reuse the connector where it remains exposed. | [continuationBinding.test.js](../../../../tests/activity/continuationBinding.test.js) | 保留 C、© 的延續目標及可見接點。 | 見整合驗收。 |
| 5.5 | Connect exits to entries for ., strict and >>. Support bare actions and compound operands from the revised parser. | [strictSequence.test.js](../../../../tests/activity/strictSequence.test.js) | 支援點、strict、>>、裸動作及複合操作數。 | 見整合驗收。 |
| 5.7 | Project alt as guarded choices. Include bypass branches and preserve each operand’s guard. | [decisionBypass.test.js](../../../../tests/activity/decisionBypass.test.js) | 保留多路 Guard、旁路與目標編輯。 | 見整合驗收。 |
| 5.8 | Reconnect continuing alternatives. A merge must remain distinct from a synchronizing join. | [semanticBranches.test.js](../../../../tests/activity/semanticBranches.test.js) | Decision 目標互換後，只有延續路徑進入 Merge，與 Join 分離。 | 補迴圈混合範例。 |
| 5.9 | Generate the split and synchronization for par. Keep branch membership through edits. | [parallelBranches.test.js](../../../../tests/activity/parallelBranches.test.js) | 平行分支重排保持成員與同步。 | 見整合驗收。 |
| 5.10 | Support explicit branch targets. Retain the difference between fork and a complete par structure. | [explicitFork.test.js](../../../../tests/activity/explicitFork.test.js) | 明示 fork 的目標與分支 ID 可追蹤。 | 見整合驗收。 |
| 5.11 | Keep the specified incoming flows and shared join identity. Do not infer pairings just from drawing order. | [semanticBranches.test.js](../../../../tests/activity/semanticBranches.test.js) | 兩條具名入邊及 Join ID 在重開、重排後一致。 | 補跨 PA 修訂對照。 |
| 5.12 | Preserve join[cond] and display {joinSpec = …}. Keep named incoming edges identifiable after edits. | [semanticBranches.test.js](../../../../tests/activity/semanticBranches.test.js) | joinSpec 修改、復原、重做、具名入邊、SVG 及雙投影通過。 | 補更長條件的排版測試。 |
| 5.13 | Allow one bar to show a join followed by a fork. Preserve the two roles, join condition and outgoing flow identities. | [combinedJoinFork.test.js](../../../../tests/activity/combinedJoinFork.test.js) | 同一橫條保存 Join、Fork 與入出邊身分。 | 見整合驗收。 |
| 5.14 | Retain the test, loop back, exit, guard and optional bounds. Edit the loop as a unit. See page 5 for a structured Loop Node. | [loopControl.test.js](../../../../tests/activity/loopControl.test.js) | 回邊、出口、條件與上下限作為一組編輯。 | 見整合驗收。 |
| 6.1 | Attach each input to its action and retain its identity when the name changes. | [semanticGuiEditing.test.js](../../../../tests/activity/semanticGuiEditing.test.js) | 已驗證輸入 pin 改名及端點。批次改名視為替換。 | 補同名 pin 的 ID 選單。 |
| 6.2 | Connect each result to the designated outgoing flow. Keep unused outputs visible. | [semanticGuiEditing.test.js](../../../../tests/activity/semanticGuiEditing.test.js) | 已驗證指定輸出及未使用輸出。 | 補大量輸出時的標籤碰撞測試。 |
| 6.3 | Preserve name, direction, type and side. Keep existing connections when editing a pin. | [semanticGuiEditing.test.js](../../../../tests/activity/semanticGuiEditing.test.js) | 直接連線、型別、方向、side 與 ID 已測。 | 擴充多側 pin 的幾何測試。 |
| 6.4 | Show a typed object separately from an action. Keep shared objects identifiable across flows. | [objectStore.test.js](../../../../tests/activity/objectStore.test.js) | 具型別物件 n2 同時連接 e4、e3，編輯重建後 ID 與 Pin 不變。 | 補混合控制流案例。 |
| 6.5 | Display [state] apart from the object name and type. Make all three fields editable. | [objectStore.test.js](../../../../tests/activity/objectStore.test.js) | 逐欄編輯名稱、型別、狀態，兩種 SVG 均保留獨立狀態行。 | 外部型別相容性另驗。 |
| 6.6 | Reuse «centralBuffer». Two producers sharing one buffer must not generate two copies. | [scenarioDataRate.test.js](../../../../tests/activity/scenarioDataRate.test.js) | 兩個具名輸出 ID 共用 queue，Chrome 也另建 Buffer 並實接兩條流。 | 擴充更多來源的佈線測試。 |
| 6.7 | Preserve «datastore» and the identity of its attached flows. | [objectStore.test.js](../../../../tests/activity/objectStore.test.js) | n4 改名、改型別及狀態後保留 «datastore»、e2、e1 及端點。 | 補混合區域案例。 |
| 6.8 | Place the typed node on the activity boundary. Bind it to an input, output or other declared parameter. | [activityParameters.test.js](../../../../tests/activity/activityParameters.test.js) | 本機 v1 參數宣告，ID、方向、型別、重綁與 Streaming。 | 正式宣告交換 |
| 6.9 | Preserve direction, source and destination when rerouting. Keep control and data connections distinct. | [semanticEditing.test.js](../../../../tests/activity/semanticEditing.test.js) | 已驗證控制流重接、方向與物件流分離。 | 延伸至區域端點。 |
| 6.10 | Use objectFlows or equivalent bindings. Preserve direct pin links and paths via object nodes independently of control flow. | [scenarioDataRate.test.js](../../../../tests/activity/scenarioDataRate.test.js) | 支援直接 pin、物件中繼與邊界 ID，改接與刪除不改控制流。 | 擴充其他 legacy 複合圖。 |
| 6.11 | Bind conditions to the intended edge, including else. Keep the guard separate from the edge name. | [semanticBranches.test.js](../../../../tests/activity/semanticBranches.test.js) | 三路含 else 與名稱分開保存，拒絕重複 else。 | 補跨圖條件 ID 對照。 |
| 6.12 | Project ordinary named edges too. The native path already uses edge labels for exceptions. | [semanticPersistence.test.js](../../../../tests/activity/semanticPersistence.test.js) | 普通命名邊可編輯並重建，未擴充 parser。 | 接入上游命名邊資料。 |
| 6.13 | Keep constraints separate from names and guards. Reuse existing loop-bound labels. | [edgeConstraint.test.js](../../../../tests/activity/edgeConstraint.test.js) | 具型別上下限、一般 constraint、名稱和 guard 分別編輯，含雙版及無效界限。 | 保留舊 bounds 顯示標籤。另見 loopControl、scenarioDataRate。 |
| 6.14 | Keep the text and attachment. Shared conversion generates some wrapper notes. Preserve independent user notes too. | [wrapperNotes.test.js](../../../../tests/activity/wrapperNotes.test.js) | 共用轉換的 pre、post 與手動附著、獨立註解可一起重開專案及重建。 | 延伸至含區域或 pseudostate 的轉換。 |
| 7.1 | Generate a named container and its members. Preserve nesting, boundary pins and external links. | [structuredActivity.test.js](../../../../tests/activity/structuredActivity.test.js) | 本機資料綁定可保存巢狀成員、邊界 Pin 與內外連線，兩種排版重建通過。 | 跨組交換格式尚待確認。 |
| 7.2 | Retain setup, test, body, test position and loop variables. A back edge alone loses these distinctions. | [structuredLoop.test.js](../../../../tests/activity/structuredLoop.test.js) | Setup、Test、Body、測試位置、變數及 Pin 保存。P3 loop-loop 驗證巢狀外層改名。 | 本機 AD 綁定 |
| 7.4 | Project expansion[mode] on the region. Display and edit iterative, parallel or stream mode. | [expansionCollections.test.js](../../../../tests/activity/expansionCollections.test.js) | PA 三模式及單一本體。P3 expansion-expansion 以資料綁定建立外層，巢狀 PA 未驗。 | 巢狀 PA 映射待驗 |
| 7.6 | Generate labeled partitions and preserve membership through resizing and reordering. | [semanticPartitions.test.js](../../../../tests/activity/semanticPartitions.test.js) | 依 ID 重排及調寬，成員與流程不變。 | 補區域混合圖 |
| 7.7 | Keep group identity distinct from its printed path. Show the parent header over its children. | [semanticPartitions.test.js](../../../../tests/activity/semanticPartitions.test.js) | 保留群組身分與輸入清單順序，按父層跨欄顯示。 | 補大量群組壓力測試 |
| 7.8 | Project explicit assignments. Support more than one specified membership where the model supplies it. | [semanticPartitions.test.js](../../../../tests/activity/semanticPartitions.test.js) | 支援多重指定，主格顯示節點，其他同軸成員見 Inspector。 | 增加同軸多重標記 |
| 7.9 | Retain exclusions even when they leave the drawing unchanged. Expose excluded lanes in the editor. | [semanticPartitions.test.js](../../../../tests/activity/semanticPartitions.test.js) | 不可見排除仍保存，矛盾指派會回退。 | 串接正式限制來源 |
| 7.10 | Resolve swimlanes[object] from structural bindings. Retain the derivation when objects are renamed. | [semanticPartitions.test.js](../../../../tests/activity/semanticPartitions.test.js) | Station 的 receiverRoleId 與零件 ID 對應，純文字來源無結構保證。 | 驗證外部物件資料 |
| 7.11 | Preserve each dimension and its assignments. A single generated lane per combination is insufficient for editing. | [semanticPartitions.test.js](../../../../tests/activity/semanticPartitions.test.js) | 一或兩軸獨立調整，橫列與直欄交叉定位。 | 評估三軸投影 |
| 7.12 | Retain parents, child order and membership at each level. The editor bridge currently flattens paths. | [semanticPartitions.test.js](../../../../tests/activity/semanticPartitions.test.js) | 新增父子導覽、成員與順序驗證，拒絕循環。 | 補深層混合圖 |
| 7.13 | Bind the partition to its structural target. Display the stereotype and allow reassignment. | [semanticPartitions.test.js](../../../../tests/activity/semanticPartitions.test.js) | Station 真實零件可更名、改派及移除，初始配置來自本機對照。 | 接正式配置關聯 |
| 8.1 | Use the rounded dashed boundary. Enclose the protected nodes and keep the external handler outside. | [semanticInterrupt.test.js](../../../../tests/activity/semanticInterrupt.test.js) | 圓角虛線、顯式成員、區外 handler、移動及邊距調整、巢狀範圍均驗證。 | 靠成員外框調整區域，未驗任意交疊區域。 |
| 9.1 | Represent read, write, add, remove and clear operations with the selected structural feature, object and value pins. | [structuralLinkActions.test.js](../../../../tests/activity/structuralLinkActions.test.js) | 保留結構特徵參照與 Pin ID。Read 綁定輸出 Pin，Write／Add／Remove 綁定值輸入 Pin，Clear 綁定物件輸入 Pin。 | — |
| 9.2 | Retain create, destroy, read or clear link behavior, association and end bindings. | [structuralLinkActions.test.js](../../../../tests/activity/structuralLinkActions.test.js) | 適用雙端關聯。Create／Destroy 綁定兩個輸入端，Read 綁定一個輸入端與一個結果端，Clear 綁定關聯與物件輸入 Pin。 | — |
| 9.4 | Store the weight expression and generate its annotation. A generic constraint field can supply the text placement. | [edgeWeight.test.js](../../../../tests/activity/edgeWeight.test.js) | 控制流與物件流獨立保存 weight，產生標註並保留條件、限制與端點。 | 已驗證同一條邊的權重、機率與速率。 |
| 9.5 | Bind the selection behavior to the correct object flow or node and display its reference. | [semanticSelection.test.js](../../../../tests/activity/semanticSelection.test.js) | 物件與物件流使用本機 ID、reference，Inspector、畫布、SVG 分開顯示。 | 外部行為目錄 |
| 9.6 | Preserve the transforming behavior and source and result types. Label the affected object flow. | [semanticTransformation.test.js](../../../../tests/activity/semanticTransformation.test.js) | 保留轉換參照與型別，驗證與 Selection、Weight、Probability、Rate 和 Streaming 共存。 | 外部行為／型別 ID |
| 9.7 | Keep the decision’s input computation separate from outgoing guards. Show it beside the decision. | [semanticDecisionInput.test.js](../../../../tests/activity/semanticDecisionInput.test.js) | 運算式或參照屬於 Decision 節點，Guard 由既有出邊管理。驗證平行成員重排後的重建。 | — |
| 9.8 | Identify the additional input edge and preserve its decision input role through reconnection. | [phase3Control.test.js](../../../../tests/activity/phase3Control.test.js) | 額外物件流帶獨立角色，重接來源後 ID 和角色不變，解除及復原、重複與錯誤端點拒絕。 | 適用已有控制入邊的 decision，額外輸入由資料綁定指定。 |
| 9.9 | Display and edit streaming on each applicable parameter or pin independently of direction. | [semanticFlowRates.test.js](../../../../tests/activity/semanticFlowRates.test.js) | 活動邊界參數、Call 參數與 Pin 可分別編輯、顯示與重建。 | 跨組格式待確認。 |
| 9.10 | Preserve «continuous» and any rate or units on the specified model element. | [scenarioDataRate.test.js](../../../../tests/activity/scenarioDataRate.test.js) | Action、Call Pin 與物件流保留 continuous、值及單位。 | 活動參數另驗速率。 |
| 9.11 | Preserve «discrete» and any rate or units. Keep this separate from streaming. | [scenarioDataRate.test.js](../../../../tests/activity/scenarioDataRate.test.js) | Action、Call Pin 與物件流，discrete 與 Streaming 分開保存。 | 活動參數另驗速率。 |
| 9.12 | Attach the probability to the designated branch or outcome. Keep its value distinct from a Boolean guard and an edge weight. | [edgeProbability.test.js](../../../../tests/activity/edgeProbability.test.js), [edgeProbability.test.js](../../../../tests/activity/edgeProbability.test.js) | 保留 0 至 1 的機率及分支，與 Guard、Weight 分開。 | 跨組機率來源 |
