export const APP_ROLES = ["agent", "reviewer", "admin"] as const;
export type AppRole = (typeof APP_ROLES)[number];

export function hasRequiredRole(
  assignedRoles: readonly string[],
  allowedRoles: readonly AppRole[]
): boolean {
  return allowedRoles.some((role) => assignedRoles.includes(role));
}
