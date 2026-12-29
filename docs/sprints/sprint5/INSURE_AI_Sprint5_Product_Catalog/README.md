# INSURE AI — Sprint 5 Product Catalog

本 Sprint 擴充保險商品資料中心的唯讀 API 與匯入資料規格。
它接續 Sprint 3/4 的後端骨架，使用 Supabase 使用者 Token，讓 RLS 決定可讀資料。

## 本次內容
- 保險公司清單
- 險種分類清單
- 已核實商品搜尋與商品詳細資料
- 已核實商品的歷史版本清單
- 商品匯入 CSV 範本與欄位規格
- 匯入資料驗證器（只驗證，不寫入資料庫）
- 資料來源、授權狀態、銷售期間與契約條款期間的資料治理規則

## API
所有 `/api/v1/catalog/*` 路徑均需登入：
- `GET /api/v1/catalog/companies`
- `GET /api/v1/catalog/categories`
- `GET /api/v1/catalog/products`
- `GET /api/v1/catalog/products/:productId`
- `GET /api/v1/catalog/products/:productId/versions`

## 套用方式
將本資料夾的 `src/`、`tests/`、`docs/`、`data-templates/` 合併到 Sprint 3 + Sprint 4 的 API 專案。
請勿用本套件覆蓋 Sprint 4 的 `create-app.ts`；請依 `docs/INTEGRATION.md` 合併註冊路由。
Sprint 5 沒有新增 npm 依賴。

## 執行
```bash
npm test
npm run typecheck
npm run lint
```

## 資料匯入重要限制
本 Sprint 的 CSV 是資料格式範本，不是已取得授權的真實商品資料。
不會自動爬取或大量複製保險公司文件。每筆商品與版本應保留來源 URL、
授權狀態、核實人員、核實時間、原始文件雜湊與適用日期。
`unknown` 或 `metadata_only` 權利狀態不得當成允許重新散布原文。
正式匯入/審核 API、背景工作佇列及大量匯入交易會在後續 Sprint 實作。
