# Integration

Use Sprint 4 `create-app.ts` as the base and add:
```ts
import { registerDocumentRoutes } from "../modules/documents/index.js";
// inside the existing Fastify plugin:
await registerDocumentRoutes(scope, env);
```
Do not replace the existing catalog/auth route registrations.
The document module imports only shared auth/client/env abstractions and its own module files.
