import { z } from 'zod';

const Dimension = z.enum([
  'insured_event','diagnosis_definition','procedure_definition','benefit_type',
  'benefit_amount','waiting_period','survival_period','exclusion',
  'required_evidence','renewal_limit','deductible','premium',
]);

export const ComparisonRequestSchema = z.object({
  selections: z.array(z.object({
    productId: z.string().uuid(),
    productVersionId: z.string().uuid(),
  })).min(2).max(5),
  dimensions: z.array(Dimension).min(1).max(12),
}).refine((value) => new Set(value.selections.map((item) => item.productVersionId)).size === value.selections.length, {
  message: 'Duplicate product versions are not allowed',
});
