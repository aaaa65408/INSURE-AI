import type { SynonymProvider } from '../domain/synonym-provider';

const DICTIONARY: Record<string, string[]> = {
  '心肌梗塞': ['急性心肌梗塞', '心肌梗死'],
  '中風': ['腦中風', '腦血管意外', '腦梗塞', '腦出血'],
  '癌症': ['惡性腫瘤', '癌'],
  '住院': ['住院醫療', '住院日額'],
  '人工關節': ['關節置換術', '人工髖關節', '人工膝關節'],
};

export class StaticSynonymProvider implements SynonymProvider {
  async expand(terms: string[]): Promise<string[]> {
    return [...new Set(terms.flatMap((term) => DICTIONARY[term] ?? []))];
  }
}
