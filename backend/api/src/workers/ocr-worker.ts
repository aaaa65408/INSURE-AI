/**
 * Worker composition root placeholder.
 * Inject production implementations of OcrJobRepository, DocumentFileReader,
 * PdfTextExtractor, and OcrProvider from infrastructure adapters.
 *
 * Keep this process separate from the Fastify HTTP server. The queue provider,
 * worker lease/heartbeat and graceful shutdown are deployment-specific.
 */
export interface OcrWorkerDependencies {
  processOne(workerId: string): Promise<boolean>;
}

export async function runOcrWorker(
  dependencies: OcrWorkerDependencies,
  workerId: string,
  idleDelayMs = 1500
): Promise<void> {
  while (!isShuttingDown) {
    const processed = await dependencies.processOne(workerId);
    if (!processed) await new Promise((resolve) => setTimeout(resolve, idleDelayMs));
  }
}

let isShuttingDown = false;
export function requestWorkerShutdown(): void {
  isShuttingDown = true;
}
