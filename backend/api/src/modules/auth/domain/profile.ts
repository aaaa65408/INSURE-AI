import type { AppRole } from "./app-role.js";

export interface CurrentUserProfile {
  readonly userId: string;
  readonly email: string | null;
  readonly displayName: string | null;
  readonly roles: readonly AppRole[];
}
