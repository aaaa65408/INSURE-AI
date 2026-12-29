import { errorMessage } from '@shared/errors/errorMessage';

const MESSAGES: Record<string, string> = {
  EMAIL_REQUIRED: '請輸入電子郵件。',
  EMAIL_INVALID: '電子郵件格式不正確。',
  PASSWORD_REQUIRED: '請輸入密碼。',
  INVALID_CREDENTIALS: '電子郵件或密碼不正確。',
  AUTH_PROVIDER_NOT_CONFIGURED: '尚未連接資料庫，無法登入。',
  EMAIL_NOT_CONFIRMED: '這個帳號的電子郵件尚未驗證，請先完成驗證。',
  AUTH_SERVICE_UNREACHABLE: '無法連線到登入服務，請檢查網路後再試一次。',
  DISPLAY_NAME_REQUIRED: '請輸入顯示名稱。',
  DISPLAY_NAME_TOO_LONG: '顯示名稱最多 80 個字。',
};

export function authErrorMessage(error: unknown): string {
  if (error instanceof Error && MESSAGES[error.message]) return MESSAGES[error.message];
  return errorMessage(error);
}
