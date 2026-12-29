import Fastify from "fastify";
import { registerErrorHandler } from "../shared/presentation/error-handler.js";
import { registerHealthRoute } from "../modules/health/presentation/health-route.js";
import { registerCatalogRoutes } from "../modules/catalog/presentation/catalog-route.js";
import { registerCatalogReadRoutes } from "../modules/catalog/presentation/catalog-read-route.js";
import { registerAuthRoutes } from "../modules/auth/index.js";
import { registerDocumentRoutes } from "../modules/documents/presentation/document-route.js";
import { registerOcrJobRoutes } from "../modules/ocr/presentation/ocr-job-route.js";
import type { AppEnv } from "../shared/infrastructure/env.js";

export function createApp(env: AppEnv) {
  const app = Fastify({
    logger: { level: env.LOG_LEVEL },
    bodyLimit: 1_048_576,
    requestTimeout: 15_000
  });

  registerErrorHandler(app);
  app.register(registerHealthRoute);
  app.register(async (scope) => {
    await registerCatalogRoutes(scope, env);
    await registerCatalogReadRoutes(scope, env);
    await registerAuthRoutes(scope, env);
    await registerDocumentRoutes(scope, env);
    await registerOcrJobRoutes(scope, env);
  });

  return app;
}
