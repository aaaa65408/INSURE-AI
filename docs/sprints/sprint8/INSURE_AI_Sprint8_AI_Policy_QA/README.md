# INSURE AI — Sprint 8 AI Policy Clause Q&A

本 Sprint 建立「以已核實保單條款為證據」的問答骨架。它不是理賠核定器，也沒有連接任何實際 LLM 供應商。

## 本次內容
- 依保單契約日期選擇歷史版本（不以目前販售狀態代替契約版本）
- 僅檢索已核實產品、版本、條款
- LLM provider / retrieval / version resolver 皆以介面隔離
- 結構化回答：摘要、條款依據、待補資料、限制、引用、是否需要人工覆核
- 引用必須來自本次檢索結果，含文件、版本、頁碼、條號
- 證據不足時明確 abstain，不得猜測或保證理賠
- 提示詞版本化、輸入長度限制、逾時、PII 最小化與安全日誌規範
- Mock LLM 與 use case 測試

## 套用方式
1. 先完成 Sprint 3–7 的整合，不要直接覆蓋既有 `create-app.ts`。
2. 將 `src/modules/ai-policy-qa` 與 `src/shared/domain` 合併至後端。
3. 在 composition root 注入 `PolicyEvidenceRepository`、`PolicyVersionResolver`、`LlmProvider`，再註冊 `registerPolicyQaRoutes`。
4. 先使用 Mock provider 在測試環境跑通流程，再選定供應商並實作 adapter。
5. 依 `docs/INTEGRATION.md` 完成資料權限、RLS、測試及監控。

## 尚未完成 / 不可誤認
- 沒有真實 LLM API、embedding、向量資料庫或正式檢索 adapter。
- 沒有 Supabase 查詢 adapter、佇列或前端聊天 UI。
- Migration 尚未執行；此 Sprint 不要求新增資料表。
- 尚未載入任何真實保單條款；不會產生真實保險商品答案。
- 程式碼尚未在你的專案安裝依賴、編譯或執行整合測試。
