# INSURE AI — Sprint 4 Authentication & Authorization

此 Sprint 建立 API 端的登入驗證、個人資料讀取/更新與角色授權骨架。
**登入、註冊、信箱驗證、忘記密碼由 Android 使用 Supabase Auth SDK 直接處理**；
API 收到 access token 後驗證身份，並依資料庫 `user_roles` 判斷角色。

## 重要安全設計
- Supabase Auth 負責密碼與登入流程，INSURE AI 不自行保存密碼。
- Android 使用 Supabase anon/publishable key；此 key 可出現在客戶端，但必須搭配 RLS。
- API 每次受保護請求驗證 access token。
- 角色從 `user_roles` 查詢，不信任前端傳入的 role，也不只依賴可由客戶端控制的 user metadata。
- Sprint 1 trigger 會在新帳號建立時自動建立 `agent` 角色。
- 只有 admin 能管理 `user_roles`；一般使用者不能自行升級。
- 不要在日誌、聊天或 Git 儲存密碼、access token、refresh token 或 service_role key。

## 套用
將此套件合併到 Sprint 3 後端專案。新增依賴：
```bash
npm install
```
本 Sprint 沒有新增 npm 依賴。確認 `.env` 已設定 Sprint 3 的 Supabase URL 與 anon/publishable key。

## API
- `GET /api/v1/auth/me`：回傳目前登入者 profile 與 roles。
- `PATCH /api/v1/auth/me`：更新自己的 display name。
- `GET /api/v1/admin/access-check`：示範 admin role guard；agent/reviewer 會收到 403。

所有 API 均需 `Authorization: Bearer <access_token>`。

## Supabase 前置條件
需先套用 Sprint 1 migration。migration 內含：
- 新使用者 trigger：建立 profiles 與 agent role
- user_roles RLS：本人可讀自己的角色，只有 admin 可管理角色
- profiles RLS：本人可讀/更新自己的資料，僅開放 display_name 欄位更新

## 注意
- 此套件尚未在你的 Supabase 專案實際執行或整合測試。
- 此為最小身份/角色骨架，不是完整帳號管理系統。
- 上線前仍需 email confirmation、密碼政策、登入限速、帳號刪除/資料匯出流程、管理員多因素驗證、稽核紀錄與 RLS 測試。
