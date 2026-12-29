import type { SupabaseClient } from "@supabase/supabase-js";
import type { AuthUserRepository } from "../application/ports/auth-user-repository.js";
import type { CurrentUserProfile } from "../domain/profile.js";
import type { AppRole } from "../domain/app-role.js";

interface ProfileRow {
  id: string;
  display_name: string | null;
}

interface RoleRow {
  role: AppRole;
}

export class SupabaseAuthUserRepository implements AuthUserRepository {
  constructor(private readonly client: SupabaseClient) {}

  async getCurrentUser(userId: string, email: string | null): Promise<CurrentUserProfile> {
    const [profileResult, roleResult] = await Promise.all([
      this.client.from("profiles").select("id,display_name").eq("id", userId).single(),
      this.client.from("user_roles").select("role").eq("user_id", userId)
    ]);

    if (profileResult.error || roleResult.error || !profileResult.data) {
      throw new Error("CURRENT_USER_LOOKUP_FAILED");
    }

    return mapProfile(profileResult.data as ProfileRow, email, roleResult.data as RoleRow[]);
  }

  async updateDisplayName(userId: string, displayName: string): Promise<CurrentUserProfile> {
    const { data, error } = await this.client
      .from("profiles")
      .update({ display_name: displayName })
      .eq("id", userId)
      .select("id,display_name")
      .single();

    if (error || !data) throw new Error("PROFILE_UPDATE_FAILED");

    const { data: roles, error: roleError } = await this.client
      .from("user_roles")
      .select("role")
      .eq("user_id", userId);

    if (roleError) throw new Error("ROLE_LOOKUP_FAILED");
    return mapProfile(data as ProfileRow, null, (roles ?? []) as RoleRow[]);
  }
}

function mapProfile(
  profile: ProfileRow,
  email: string | null,
  roles: RoleRow[]
): CurrentUserProfile {
  return {
    userId: profile.id,
    email,
    displayName: profile.display_name,
    roles: roles.map((item) => item.role)
  };
}
