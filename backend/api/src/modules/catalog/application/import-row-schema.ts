import { z } from "zod";

const dateOrEmpty = z.union([
  z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  z.literal("")
]).transform((value) => value || null);

export const productImportRowSchema = z.object({
  company_code: z.string().trim().min(1).max(40),
  category_code: z.string().trim().min(1).max(40),
  product_name: z.string().trim().min(1).max(240),
  product_code: z.string().trim().max(100).optional().default(""),
  status: z.enum(["active", "discontinued", "withdrawn", "unknown"]),
  first_market_date: dateOrEmpty.optional().default(null),
  last_market_date: dateOrEmpty.optional().default(null),
  source_url: z.string().url(),
  permission_status: z.enum(["unknown", "metadata_only", "link_only", "excerpt_allowed", "redistribution_allowed", "prohibited"]),
  is_verified: z.enum(["true", "false"]).transform((value) => value === "true")
}).superRefine((row, context) => {
  if (row.first_market_date && row.last_market_date && row.last_market_date < row.first_market_date) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      message: "last_market_date must not be earlier than first_market_date",
      path: ["last_market_date"]
    });
  }
});

export type ProductImportRow = z.infer<typeof productImportRowSchema>;
