# INSURE AI — Sprint 3 Supabase Integration

這個 Sprint 將 Sprint 2 的 Fastify API 接上 Sprint 1 的 Supabase schema。
**本套件不會自動部署、不含任何 Supabase 專案金鑰，也沒有連線到你的專案。**

## 本次實作
- 使用 `@supabase/supabase-js` 建立 server-side client
- 使用者以 Supabase access token 呼叫 API
- API 先透過 `auth.getUser(token)` 驗證 token
- 查詢使用同一個使用者 token 建立 Supabase client，讓資料庫 RLS 生效
- Catalog repository 實作保險商品搜尋，僅回傳 `is_verified = true` 的商品
- 加入設定檢查、錯誤映射、分頁與測試

## 安裝方式
將本資料夾內容合併至 Sprint 2 API 專案（同名檔案以本 Sprint 為準），再執行：

```bash
npm install
cp .env.example .env
```

填入 `.env`：
```env
PORT=3000
HOST=127.0.0.1
LOG_LEVEL=info
SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_OR_PUBLISHABLE_KEY
```

請使用 Supabase 專案的 anon/publishable key。不要使用 `service_role` key。
不要把 `.env` 提交到 GitHub，也不要把任何伺服器秘密放進 Android App。

## Supabase 資料庫前置條件
1. 在 Supabase 開發專案執行 Sprint 1 migration。
2. 執行 Sprint 1 seed。
3. 確認 migration 成功，且 `insurance_products`、`insurance_companies`、`insurance_categories` 存在。
4. 以 Supabase Auth 建立測試使用者。
5. 先匯入少量、已核實且有合法使用權的測試商品，並設定 `is_verified = true`，才能查到商品。

## 呼叫 API
```bash
curl 'http://localhost:3000/api/v1/catalog/products?limit=20&offset=0' \
  -H 'Authorization: Bearer USER_ACCESS_TOKEN'
```

未提供有效 Bearer token 時，API 回傳 401。
查詢只會顯示通過資料驗證的商品；空清單不代表資料庫故障，也可能是尚未匯入已核實商品。

## 驗證
```bash
npm test
npm run typecheck
npm run lint
```

目前無法在沒有你的 Supabase URL/key 與已部署 migration 的情況下執行真實資料庫整合測試。請勿將金鑰貼在聊天中；可自行填入本機 `.env`。

## 尚未完成／部署前必須補齊
- 針對每個 API endpoint 的角色授權與權限矩陣
- Rate limiting、CORS allowlist、稽核事件
- Supabase Auth refresh/session 管理（由 Android Auth 模組負責）
- 真實 Supabase 專案整合測試、RLS 測試
- readiness probe、監控、備份還原演練
- 產品版本與文件查詢 API
