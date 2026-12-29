export type ClaimCase = {
  id: string;
  ownerUserId: string;
  productId?: string;
  productVersionId?: string;
  contractStartDate?: string;
  eventDate?: string;
  claimType?: string;
  facts: Record<string, string | number | boolean | null>;
};
