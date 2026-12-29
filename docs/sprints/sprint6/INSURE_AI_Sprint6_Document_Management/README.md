# INSURE AI — Sprint 6 Document Management

本 Sprint 建立保單文件管理 API、受控上傳流程、文件下載簽署 URL、文件頁面分頁讀取，以及必要的資料庫權限補充 migration。

**本套件不會自動部署，也不會直接連接你的 Supabase 專案。** 需先整合 Sprint 3–5，再於開發專案執行 migration 與測試。

## 重要安全原則
- 原始保單 PDF 存在 private Storage bucket，不使用公開 bucket。
- 只有 reviewer/admin 可建立文件上傳工作及取得原始文件下載 URL。
- 只有來源權利狀態 `redistribution_allowed` 才允許把完整原始檔上傳至平台。
- `link_only`、`metadata_only`、`excerpt_allowed`、`unknown`、`prohibited` 不允許本 API 建立完整檔案上傳工作。
- API 以使用者 access token 呼叫 Supabase，RLS 仍然生效。
- Signed URL 是短效 bearer capability，不可寫入日誌或分享給無權限者。
- 原始檔不在 API request body 傳輸；Android 取得 signed upload token 後直接上傳 Storage。
- SHA-256 由後續可信任 worker 對上傳檔案重新計算，不信任客戶端自報值。

## 合併方式
1. 使用 Sprint 3 + Sprint 4 後端作為基底。
2. 合併本 Sprint `src/`、`tests/`。
3. 套用 `supabase/migrations/0002_document_access_grants.sql`。
4. 在 Sprint 4 `create-app.ts` 註冊 `registerDocumentRoutes(scope, env)`。
5. 執行 `npm test`、`npm run typecheck`、`npm run lint`。
6. 在 disposable Supabase 專案驗證 reviewer/admin/agent 的 RLS 行為。

## API
- `POST /api/v1/documents/upload-sessions`：建立文件資料列及短效 signed upload token。
- `POST /api/v1/documents/:documentId/complete`：確認物件已上傳，將狀態改為 `processing`。
- `GET /api/v1/documents/:documentId`：取得文件 metadata。
- `POST /api/v1/documents/:documentId/download-url`：取得短效 signed download URL。
- `GET /api/v1/documents/:documentId/pages?limit=20&offset=0`：分頁讀取 OCR 頁面。

所有 endpoint 都要求 Supabase access token；上傳建立、完成及下載 URL 限 reviewer/admin。

## 上傳流程
1. Reviewer/admin 呼叫 upload-sessions，提供 productVersionId、documentTitle、documentType、mimeType、fileSizeBytes、sourceId。
2. API 驗證角色、商品版本、來源權利狀態及檔案限制。
3. API 建立 `pending` 文件 metadata，產生 Storage signed upload token。
4. Android 透過 Supabase Storage SDK `uploadToSignedUrl(path, token, file)` 直接上傳。
5. Android 呼叫 complete；API 確認物件存在後將狀態設為 `processing`。
6. 後續 Sprint 的 OCR worker 下載文件、計算 SHA-256、逐頁 OCR，寫入 document_pages。

## 限制
- 本 Sprint 尚未包含 OCR、PDF 預覽元件、背景 worker、病毒掃描、檔案內容真偽驗證或正式稽核事件。
- `complete` 只確認 Storage 物件存在，不代表 PDF 內容安全、合法或 OCR 成功。
- 檔案大小上限暫定 30 MB；正式上線需依實際 PDF 與 Storage 限制壓測。
- 尚未連接真實 Supabase，不能宣稱測試已通過。
