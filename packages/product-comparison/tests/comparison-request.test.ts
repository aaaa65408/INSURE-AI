import { describe, expect, it } from 'vitest';
import { ComparisonRequestSchema } from '../src/application/comparison-request';

describe('ComparisonRequestSchema', () => {
  it('requires at least two distinct product versions', () => {
    const parsed = ComparisonRequestSchema.safeParse({
      selections: [
        { productId: '00000000-0000-4000-8000-000000000001', productVersionId: '00000000-0000-4000-8000-000000000003' },
        { productId: '00000000-0000-4000-8000-000000000002', productVersionId: '00000000-0000-4000-8000-000000000003' },
      ],
      dimensions: ['waiting_period'],
    });
    expect(parsed.success).toBe(false);
  });
});
