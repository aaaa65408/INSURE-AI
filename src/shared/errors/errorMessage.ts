import { AppError, type AppErrorCode } from '@shared/errors/AppError';

const FALLBACK: Record<AppErrorCode, string> = {
  NETWORK: '無法連線，請檢查網路後再試一次。',
  TIMEOUT: '連線逾時，請再試一次。',
  UNAUTHORIZED: '登入狀態已失效，請重新登入。',
  FORBIDDEN: '您的帳號沒有使用此功能的權限。',
  NOT_FOUND: '找不到這筆資料。',
  CONFLICT: '目前狀態無法完成此操作，請稍後再試。',
  VALIDATION: '輸入的內容格式不正確。',
  UNKNOWN: '發生未預期的問題，請再試一次。',
};

export function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError';
}

export function toAppError(error: unknown): AppError {
  if (error instanceof AppError) return error;
  if (error instanceof TypeError) return new AppError('NETWORK', FALLBACK.NETWORK, { cause: error });
  return new AppError('UNKNOWN', FALLBACK.UNKNOWN, { cause: error });
}

/** Text safe to show to the user; never exposes raw technical errors. */
export function errorMessage(error: unknown): string {
  const appError = toAppError(error);
  const hasOwnText = /[\u4e00-\u9fff]/.test(appError.message);
  return hasOwnText ? appError.message : FALLBACK[appError.code];
}
