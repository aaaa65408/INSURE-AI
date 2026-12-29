/** Bump when the wording changes so every user is asked again. */
export const DISCLAIMER_VERSION = '2026-01';

export const DISCLAIMER_ITEMS: readonly string[] = [
  'AI 分析與回答僅供業務員參考，不是保險公司的正式核保或理賠決定。',
  '疾病或手術代碼不等於診斷，也不代表符合保障。',
  '條款內容以保險公司正式保單條款、批註及個別契約為準；請核對頁碼來源。',
  '商品比較只呈現條款差異，不代表任何商品較佳，也不提供未經核實的保費。',
];

export interface ConsentStore {
  hasAccepted(userId: string): boolean;
  accept(userId: string): void;
}
