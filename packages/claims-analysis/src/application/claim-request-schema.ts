import { z } from 'zod';

export const ClaimRequestSchema = z.object({
  productId: z.string().uuid(),
  contractStartDate: z.string().date(),
  eventDate: z.string().date(),
  claimType: z.string().trim().min(1).max(100),
  facts: z.record(z.union([z.string().max(500), z.number(), z.boolean(), z.null()])),
}).refine((value) => value.contractStartDate <= value.eventDate, {
  message: 'contractStartDate must not be later than eventDate',
});
