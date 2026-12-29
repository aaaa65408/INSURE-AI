import { createApp } from "./bootstrap/create-app.js";
import { loadEnv } from "./shared/infrastructure/env.js";

try {
  const env = loadEnv();
  const app = createApp(env);
  await app.listen({ port: env.PORT, host: env.HOST });
} catch (error) {
  console.error("INSURE AI API startup failed:", error);
  process.exitCode = 1;
}
