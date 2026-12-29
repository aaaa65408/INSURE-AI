import type { AuthUserRepository } from "./ports/auth-user-repository.js";

export class GetCurrentUser {
  constructor(private readonly repository: AuthUserRepository) {}

  execute(userId: string, email: string | null) {
    return this.repository.getCurrentUser(userId, email);
  }
}
