import { z } from "zod";

const optionalTrimmed = (max: number) =>
  z.string().trim().min(1).max(max).optional();

export const productQuerySchema = z.object({
  keyword: optionalTrimmed(80),
  categoryCode: optionalTrimmed(30),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  offset: z.coerce.number().int().min(0).default(0)
});

export type ProductQuery = z.infer<typeof productQuerySchema>;
