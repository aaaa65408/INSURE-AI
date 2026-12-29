export interface SynonymProvider {
  expand(terms: string[]): Promise<string[]>;
}
