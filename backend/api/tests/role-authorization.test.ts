import { describe, expect, it } from "vitest";
import { hasRequiredRole } from "../src/modules/auth/domain/app-role.js";

describe("role authorization", () => {
  it("allows reviewer or admin for staff-only capabilities", () => {
    expect(hasRequiredRole(["reviewer"], ["reviewer", "admin"])).toBe(true);
    expect(hasRequiredRole(["admin"], ["reviewer", "admin"])).toBe(true);
  });

  it("does not allow agent to access staff-only capabilities", () => {
    expect(hasRequiredRole(["agent"], ["reviewer", "admin"])).toBe(false);
  });

  it("does not trust unknown role strings", () => {
    expect(hasRequiredRole(["superuser"], ["admin"])).toBe(false);
  });
});
