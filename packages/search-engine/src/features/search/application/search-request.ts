import { z } from 'zod';

export const SearchRequestSchema = z.object({
  text: z.string().trim().min(1).max(500),
  companyId: z.string().uuid().optional(),
  productId: z.string().uuid().optional(),
  categoryId: z.string().uuid().optional(),
  contractStartDate: z.string().date().optional(),
  eventDate: z.string().date().optional(),
  limit: z.number().int().min(1).max(50).default(20),
}).refine((value) => !(value.contractStartDate && value.eventDate) || value.contractStartDate <= value.eventDate, {
  message: 'contractStartDate must not be later than eventDate',
});
