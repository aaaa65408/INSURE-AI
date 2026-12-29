import type { AuthUserRepository } from "./ports/auth-user-repository.js";

export class UpdateDisplayName {
  constructor(private readonly repository: AuthUserRepository) {}

  execute(userId: string, displayName: string) {
    return this.repository.updateDisplayName(userId, displayName);
  }
}
