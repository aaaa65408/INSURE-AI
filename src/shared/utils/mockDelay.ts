const IS_TEST = import.meta.env.MODE === 'test';
const DEFAULT_MS = 320;

/** Simulated latency for mock repositories, cancellable like a real request. */
export function mockDelay(signal?: AbortSignal, ms: number = DEFAULT_MS): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException('Aborted', 'AbortError'));
      return;
    }
    const timer = setTimeout(resolve, IS_TEST ? 0 : ms);
    signal?.addEventListener(
      'abort',
      () => {
        clearTimeout(timer);
        reject(new DOMException('Aborted', 'AbortError'));
      },
      { once: true },
    );
  });
}
