# 公開保險資料（data/）

只放**公開**資料。不得放入客戶個資、私人保單、理賠文件或任何敏感檔案。

## 共同格式

每個檔案都是：

```json
{ "schemaVersion": 1, "kind": "products", "recordKind": "official", "updatedAt": "2026-12-29", "records": [] }
```

- `recordKind`：`official`＝取自官方公開來源；`sample`＝虛構示範資料（App 會標示「示範資料」）。兩者不可混在同一個檔案。
- 日期一律 `YYYY-MM-DD`；網址一律 `https://`；不知道的欄位填 `null`，不可猜測。
- `verification`（核實狀態）：`official_source` 取自官方來源、尚未逐筆核對｜`verified` 已人工核實｜`pending_review` 待審核｜`unverified` 尚未核實｜`sample` 示範。
- `official` 的紀錄必須有 `sourceUrl`（官方資料來源網址）。

## 各資料夾欄位

| 資料夾 | kind | 欄位 |
| --- | --- | --- |
| `companies/` | `companies` | `id`、`officialCode`、`name` 保險公司名稱、`englishName`、`sector`（`life` 人身／`non_life` 財產／`reinsurance` 再保）、`address`、`phone`、`announcedDate` 公告日期、`sourceId`、`sourceUrl`、`verification`、`lastUpdated` |
| `products/` | `products` | `id`、`companyId`、`productName` 商品名稱、`productCode` 商品代碼、`categoryCode` 商品類型、`salesStatus`（`active` 銷售中／`discontinued` 停售／`unknown`）、`firstMarketDate`、`lastMarketDate`、`currentVersionLabel` 條款版本、`announcedDate` 公告日期、`effectiveDate` 生效日期、`sourceUrl` 官方資料來源網址、`officialPdfUrl` 官方 PDF 網址、`verification`、`lastUpdated` 最後更新日期 |
| `products/categories.json` | `categories` | `id`、`code`、`name`（App 使用的險種分類） |
| `historical-products/` | `historical-products` | 每個條款版本一筆：`productId`、`productVersionId`、`versionLabel`、`salesStartDate`／`salesEndDate` 銷售期間、`wordingEffectiveFrom`／`wordingEffectiveTo` 條款適用期間、`publicationDate`、`regulatoryReference` 核准／備查文號、`salesStatus`（`open`／`closed`／`suspended`／`withdrawn`／`unknown`）、`reviewStatus`（`pending_review`／`reviewed`／`conflict`／`rejected`）、`sourceUrl`、`officialPdfUrl`、`verification`、`lastUpdated`。另有 `gaps`：已知的資料缺口（`fieldKey`、`status`、`searchNotes`、`lastCheckedAt`） |
| `clauses/` | `clauses` | 每份條款文件一筆：`id`、`productId`、`productVersionId`、`title`、`documentType`、`pageCount`、`reviewed`、`licenseRestricted`、`readable`、`sourceUrl`、`officialPdfUrl`、`verification`、`lastUpdated`。只記錄文件資訊與官方 PDF 網址，不轉載條款全文 |
| `sources/` | `sources` | 官方來源登記：`id`、`name`、`organisation`、`url`、`machineReadableUrl`、`provides`、`license`、`access.method`（`automated`／`manual_required`／`not_checked`）、`access.reason`、`access.checkedAt` |
| `updates/` | `update-run` | 每次檢查的結果：`latest.json` 為最近一次，`log/日期.json` 為歷史紀錄 |

`manifest.json` 與 `public/public-data/` 由 `npm run data:manifest` 產生，請勿手動修改。

## 新增一家公司的商品

1. 從官方來源（例如保發中心「保險商品查詢」，需人工輸入驗證碼）查得資料。
2. 新增 `products/<公司>.json`、`historical-products/<公司>.json`、`clauses/<公司>.json`，`recordKind` 填 `official`，每筆填入 `sourceUrl`，核實前 `verification` 填 `pending_review`。
3. 執行 `npm run data:manifest`，再執行 `npm run data:validate`。

## 不得做的事

- 不辨識或繞過驗證碼、登入或任何存取限制；遇到限制就在 `sources/sources.json` 標為 `manual_required`。
- 不轉載受著作權保護的條款全文，只連結官方 PDF。
