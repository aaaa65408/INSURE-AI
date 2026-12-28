import type { CodeAssignment, MedicalConceptType, MedicalEntry, MedicalReviewStatus, PolicyMapping } from '@features/medical/domain/medicalModels';

type CodeRow = [system: string, code: string, displayName: string, status?: MedicalReviewStatus];
type MappingRow = [productId: string, productName: string, versionLabel: string, clauseNo: number, page: number, status: PolicyMapping['status'], summary: string];

export interface ConceptFixture {
  entry: Omit<MedicalEntry, 'matchedName' | 'matchType'>;
  synonyms: string[];
  colloquial: string[];
}

function concept(
  id: string,
  type: MedicalConceptType,
  name: string,
  description: string,
  status: MedicalReviewStatus,
  synonyms: string[],
  colloquial: string[],
  codes: CodeRow[],
  mappings: MappingRow[] = [],
): ConceptFixture {
  const assignments: CodeAssignment[] = codes.map(([codeSystemId, code, displayName, codeStatus = 'reviewed']) => ({
    id: `${id}-${code}`,
    conceptId: id,
    codeSystemId,
    code,
    displayName,
    status: codeStatus,
  }));
  return {
    synonyms,
    colloquial,
    entry: {
      concept: { id, type, canonicalName: name, description, status },
      codes: assignments,
      aliases: [...synonyms, ...colloquial],
      mappings: mappings.map(([productId, productName, versionLabel, clauseNo, pageNumber, mappingStatus, definitionSummary]) => ({
        conceptId: id,
        clauseId: `c${clauseNo}`,
        status: mappingStatus,
        productVersionId: `${productId}-${versionLabel}`,
        documentId: `doc-${productId}-${versionLabel}`,
        pageNumber,
        productName,
        versionLabel,
        clauseCode: `第 ${clauseNo} 條`,
        definitionSummary,
      })),
    },
  };
}

/** Sample concepts. Licensed or official medical data has not been imported yet. */
export const CONCEPTS: ConceptFixture[] = [
  concept('mc-appendicitis', 'disease', '急性闌尾炎', '闌尾的急性發炎，常需手術治療。', 'reviewed', ['闌尾炎'], ['盲腸炎'], [
    ['icd10-cm', 'K35.80', '急性闌尾炎，未明示'],
    ['icd10-cm', 'K35.2', '急性闌尾炎併廣泛性腹膜炎'],
    ['icd10-cm', 'K35.3', '急性闌尾炎併局部性腹膜炎'],
  ]),
  concept('mc-ami', 'disease', '急性心肌梗塞', '冠狀動脈阻塞造成的心肌壞死。', 'reviewed', ['心肌梗塞'], ['心臟病發作', 'AMI'], [
    ['icd10-cm', 'I21.9', '急性心肌梗塞，未明示'],
    ['icd10-cm', 'I21.4', '非 ST 段上升型心肌梗塞'],
  ], [
    ['prd-shouhu-ci', '守護一生重大傷病', 'v1.0', 2, 3, 'reviewed', '舊版定義：須同時具備典型胸痛、心電圖異常及心肌酶異常。'],
    ['prd-shouhu-ci', '守護一生重大傷病', 'v2.0', 2, 3, 'reviewed', '新版定義：須有心肌酶異常，並具備症狀或心電圖變化之一。'],
  ]),
  concept('mc-stroke', 'disease', '腦中風', '腦血管阻塞或破裂造成的神經功能缺損。', 'reviewed', ['腦血管意外'], ['中風'], [
    ['icd10-cm', 'I63.9', '腦梗塞，未明示'],
    ['icd10-cm', 'I61.9', '非外傷性腦內出血，未明示'],
  ], [['prd-shouhu-ci', '守護一生重大傷病', 'v2.0', 2, 3, 'candidate', '定義要求事故發生六個月後仍遺留神經機能障礙。']]),
  concept('mc-cataract', 'disease', '白內障', '水晶體混濁造成的視力減退。', 'reviewed', ['老年性白內障'], [], [['icd10-cm', 'H25.9', '老年性白內障，未明示']]),
  concept('mc-breast-cancer', 'disease', '乳癌', '乳房組織的惡性腫瘤。', 'pending_review', ['乳房惡性腫瘤'], [], [['icd10-cm', 'C50.919', '女性乳房惡性腫瘤，未明示部位', 'pending_review']], [
    ['prd-qinghao-cancer', '晴好癌症終身險', 'v4.0', 2, 3, 'candidate', '定義以病理組織檢查確定為惡性腫瘤為準，原位癌另有約定。'],
  ]),
  concept('mp-appendectomy', 'procedure', '闌尾切除術', '切除闌尾的手術，分為腹腔鏡與開腹。', 'reviewed', ['闌尾切除'], ['割盲腸', '盲腸切除'], [
    ['icd10-pcs', '0DTJ4ZZ', '闌尾切除，經皮內視鏡（腹腔鏡）'],
    ['icd10-pcs', '0DTJ0ZZ', '闌尾切除，開放性'],
  ], [['prd-anxin-med', '安心久久住院醫療', 'v3.2', 8, 9, 'candidate', '手術須列於條款所附手術項目表才給付。']]),
  concept('mp-cataract-surgery', 'procedure', '白內障摘除術', '摘除混濁的水晶體，通常同時植入人工水晶體。', 'reviewed', ['水晶體摘除術'], ['白內障手術'], [
    ['icd10-pcs', '08DJ3ZZ', '右眼水晶體摘除，經皮'],
    ['icd10-pcs', '08DK3ZZ', '左眼水晶體摘除，經皮'],
  ]),
];
