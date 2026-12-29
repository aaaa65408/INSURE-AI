import { describe, expect, it } from "vitest";
import { SearchProducts } from "../src/modules/catalog/application/search-products.js";
import { InMemoryProductRepository } from "../src/modules/catalog/data/in-memory-product-repository.js";

describe("SearchProducts", () => {
  it("returns an empty result until verified product data is imported", async () => {
    const useCase = new SearchProducts(new InMemoryProductRepository());
    const result = await useCase.execute({ limit: 20, offset: 0 });

    expect(result.items).toEqual([]);
    expect(result.total).toBe(0);
  });
});
