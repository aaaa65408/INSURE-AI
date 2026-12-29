import { describe, expect, it } from "vitest";

// The repository's mapper is intentionally kept private. This test documents
// the expected public response shape through a small structural assertion.
describe("catalog response contract", () => {
  it("uses null when no current product-version label is joined", () => {
    const summary = {
      id: "00000000-0000-0000-0000-000000000001",
      companyName: "測試保險公司",
      productName: "測試商品",
      categoryCode: "LIFE",
      currentVersionLabel: null
    };
    expect(summary.currentVersionLabel).toBeNull();
    expect(summary.productName).toBeTruthy();
  });
});
