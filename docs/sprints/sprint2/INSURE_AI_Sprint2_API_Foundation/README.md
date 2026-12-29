# INSURE AI — Sprint 2 API Foundation

本套件建立 Sprint 2 的後端 API 骨架，採用 **模組化單體（Modular Monolith）+ 嚴格分層**。
它是可供本機開發的起始骨架，不代表已部署至雲端或已連接 Supabase。

## 技術選擇
- Node.js + TypeScript
- Fastify HTTP adapter
- Zod request validation
- Vitest tests
- Supabase PostgreSQL 由 repository adapter 在後續 Sprint 接入

## 目錄
- `src/bootstrap/`：啟動與組裝
- `src/shared/`：跨模組共用的錯誤、HTTP 型別
- `src/modules/catalog/`：保險商品目錄模組範例
- `src/modules/health/`：健康檢查模組
- `tests/`：應用層測試
- `docs/`：API 與依賴規則

## 本機啟動
```bash
npm install
npm run dev
```
預設 `http://localhost:3000/health`

## 驗證
```bash
npm test
npm run typecheck
npm run lint
```

## 重要限制
- 商品查詢目前使用記憶體 repository，重啟後資料不保留。
- 尚未連接 Supabase、登入驗證、OCR、AI、向量搜尋或正式保險商品資料。
- `/catalog/products` 目前回傳空清單，避免虛構商品。
- 尚未加入正式授權策略；部署前必須完成 JWT 驗證、角色授權、Rate Limit、CORS、稽核紀錄與 RLS 整合測試。
- 不可將 Supabase `service_role` key 放進 Android App 或前端環境變數。
