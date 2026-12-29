import { z } from "zod";

export const qaResponseSchema = z.object({
  status: z.enum(["answered", "insufficient_evidence"]),
  summary: z.string().max(1200),
  explanation: z.string().max(6000),
  supportedFacts: z.array(z.string().max(800)).max(12),
  missingFacts: z.array(z.string().max(500)).max(12),
  caveats: z.array(z.string().max(500)).max(12),
  citations: z.array(z.object({
    clauseId: z.string().uuid(),
    documentTitle: z.string().max(300),
    versionLabel: z.string().max(120),
    pageNumber: z.number().int().positive().nullable(),
    clauseCode: z.string().max(80).nullable()
  })).max(12),
  requiresHumanReview: z.boolean(),
  confidence: z.enum(["low", "medium", "high"])
}).strict();

export type QaResponseShape = z.infer<typeof qaResponseSchema>;
