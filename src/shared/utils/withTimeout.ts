import { AppError } from '@shared/errors/AppError';

export async function withTimeout<T>(
  operation: (signal: AbortSignal) => Promise<T>,
  timeoutMs: number,
  parentSignal?: AbortSignal,
): Promise<T> {
  const controller = new AbortController();
  const abort = () => controller.abort(parentSignal?.reason);
  if (parentSignal?.aborted) abort();
  parentSignal?.addEventListener('abort', abort, { once: true });
  const timer = setTimeout(() => controller.abort('TIMEOUT'), timeoutMs);
  try {
    return await operation(controller.signal);
  } catch (error) {
    if (controller.signal.aborted && controller.signal.reason === 'TIMEOUT') {
      throw new AppError('TIMEOUT', 'Request timed out', { cause: error });
    }
    throw error;
  } finally {
    clearTimeout(timer);
    parentSignal?.removeEventListener('abort', abort);
  }
}
