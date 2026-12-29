# INSURE AI — Sprint 7 OCR & Clause Parsing

本 Sprint 建立 OCR/條款解析的背景工作骨架。它不會在 Android UI 執行 OCR，也不會假裝已辨識任何保單。

## 本次內容
- Background worker 的 job claim/process/complete/fail 流程
- PDF 文字擷取與 OCR provider 介面
- 逐頁處理、頁碼保留、信心分數
- 條款章節/條號/標題候選解析器
- OCR 文字與人工核實條款分離
- 低信心頁面及條款標示待人工審核
- 重試、逾時、最大頁數/文字長度限制
- Sprint 7 migration：OCR revision、頁面狀態與條款審核欄位

## 架構原則
- Android 只建立工作並顯示狀態；不在主執行緒處理 PDF/OCR。
- API 接收請求後只建立 ingestion_jobs，不同步跑 OCR。
- Worker 從 queue 取工作，呼叫 PDF/OCR adapter。
- OCR provider 可替換；本套件不綁定單一付費供應商。
- PDF 原檔保持不變；每次重新處理建立新的 OCR revision。
- 自動解析結果預設 `is_verified=false`，不能當成正式條款。
- 每個頁面、條款候選都保留原始文件與頁碼。
- 不把完整 OCR 文字、病歷、保戶資料寫進一般應用程式日誌。

## 套用
合併 Sprint 3–6 後端專案：
1. 套用 `supabase/migrations/0003_ocr_clause_processing.sql`。
2. 合併本套件 `src/`、`tests/`。
3. 在後端註冊 `registerOcrJobRoutes`（僅建立 OCR job）。
4. 將 `src/workers/ocr-worker.ts` 部署為獨立 worker process，不與 HTTP server 共用主執行緒。
5. 實作並注入 `PdfTextExtractor` 與 `OcrProvider` 的實際供應商 adapter。
6. 設定環境變數與佇列並執行整合測試。

## 重要限制
- 這是 worker/domain 骨架，沒有包含真正的 PDF parser、OCR engine、queue provider 或雲端部署。
- `TextOnlyPdfExtractor` 僅供測試/文字層流程，不能讀取 PDF 二進位檔。
- OCR 信心分數的尺度依 provider 而異；正式接入時必須正規化至 0–1，並保留 provider 原始值。
- 本版條款 parser 只產生候選，不保證涵蓋所有保險公司格式。
- Migration 尚未在你的 Supabase 專案執行。
