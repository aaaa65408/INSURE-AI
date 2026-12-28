import type { AssistantAnswer, QuotedClause } from '@features/assistant/domain/assistantModels';

const quote = (
  productId: string,
  productName: string,
  versionLabel: string,
  clauseNo: number,
  title: string,
  pageNumber: number,
  clauseText: string,
): QuotedClause => ({
  productName,
  documentId: `doc-${productId}-${versionLabel}`,
  clauseText,
  citation: { clauseId: `c${clauseNo}`, documentTitle: `保單條款（${versionLabel}）`, versionLabel, pageNumber, clauseCode: `第 ${clauseNo} 條 ${title}` },
});

const answered = (
  fields: Pick<AssistantAnswer, 'summary' | 'explanation' | 'supportedFacts' | 'missingFacts' | 'confidence' | 'quotedClauses'>,
  requiresHumanReview = false,
): AssistantAnswer => ({
  status: 'answered',
  ...fields,
  requiresHumanReview,
  citations: fields.quotedClauses.map((item) => item.citation),
  caveats: ['實際給付以保險公司依正式條款、批註及個別契約的審核結果為準。', '回答依示範條款產生，僅供流程展示。'],
});

export interface AnswerTopic {
  keywords: string[];
  answer: AssistantAnswer;
}

/** Canned answers over the sample wording. The real retrieval + LLM adapters are not connected. */
export const TOPICS: AnswerTopic[] = [
  {
    keywords: ['等待期', '等待期間'],
    answer: answered({
      summary: '示範條款中，癌症／重大傷病類商品的等待期間是 90 日，住院醫療類是 30 日。',
      explanation:
        '等待期間從契約生效日起算。等待期間內確診或發生的疾病不在保障範圍；意外傷害事故通常不受等待期間限制。不同商品、不同版本的日數可能不同，請以客戶保單的適用版本為準。',
      supportedFacts: ['晴好癌症終身險 v4.0：契約生效日起 90 日', '安心久久住院醫療 v3.2：契約生效日起 30 日'],
      missingFacts: ['客戶投保的商品與版本', '契約生效日與確診日期'],
      confidence: 'medium',
      quotedClauses: [
        quote('prd-qinghao-cancer', '晴好癌症終身險', 'v4.0', 4, '等待期間', 5, '本契約生效日起九十日為等待期間。被保險人於等待期間內經診斷確定罹患本契約所約定的疾病者，本公司不負給付責任，並無息退還已繳保險費。'),
        quote('prd-anxin-med', '安心久久住院醫療', 'v3.2', 4, '等待期間', 5, '本契約生效日起三十日為等待期間。被保險人於等待期間內發生的疾病，本公司不負給付保險金的責任；但因意外傷害事故所致者，不受等待期間的限制。'),
      ],
    }),
  },
  {
    keywords: ['實支實付', '實支'],
    answer: answered({
      summary: '實支實付是在限額內，依實際支出的醫療費用給付，健保已給付的部分不算。',
      explanation:
        '計算方式是：自費醫療費用（扣除健保給付）與保單限額相比，取較低者。若以副本或影本收據申請，示範條款約定依比例給付，因此收據正本給誰很重要。',
      supportedFacts: ['樂活實支實付附約 v1.4：每次住院醫療費用限額內給付', '健保已給付部分不在給付範圍'],
      missingFacts: ['客戶保單的各項限額', '收據是正本還是副本'],
      confidence: 'medium',
      quotedClauses: [
        quote('prd-lehuo-reimb', '樂活實支實付附約', 'v1.4', 6, '保險金的給付', 7, '本公司就被保險人住院期間實際支出的醫療費用，於保險單所載每次住院醫療費用限額內給付實支實付保險金。'),
        quote('prd-lehuo-reimb', '樂活實支實付附約', 'v1.4', 7, '給付限制', 8, '已由全民健康保險給付的部分不在給付範圍內。以副本或影本收據申請時，依約定比例給付。'),
      ],
    }),
  },
  {
    keywords: ['手術'],
    answer: answered(
      {
        summary: '要看手術是否列在條款的手術項目表，以及是否在住院期間進行；目前資料不足以判斷。',
        explanation:
          '示範條款約定，住院期間接受且列於手術項目表的手術才給付手術醫療保險金。請先確認手術的正式名稱，再到「醫療知識」核對代碼，並用「理賠分析」逐項檢查條件。',
        supportedFacts: ['安心久久住院醫療 v3.2：手術須列於手術項目表'],
        missingFacts: ['手術的正式名稱', '是否住院進行', '客戶投保的商品與版本'],
        confidence: 'low',
        quotedClauses: [
          quote('prd-anxin-med', '安心久久住院醫療', 'v3.2', 8, '手術醫療保險金', 9, '被保險人住院期間接受手術治療，且該手術列於本契約所附手術項目表者，本公司按表列倍數給付手術醫療保險金。'),
        ],
      },
      true,
    ),
  },
  {
    keywords: ['住院', '保障範圍', '理賠哪些'],
    answer: answered({
      summary: '住院醫療險在因疾病或意外、經醫師診斷必須住院時，依住院日數給付日額。',
      explanation:
        '示範條款的保障重點是「必須住院治療」並依實際住院日數給付；等待期間內的疾病、既往症、美容手術與懷孕分娩不在保障範圍。同一次住院另有給付日數上限。',
      supportedFacts: ['依實際住院日數給付住院日額', '同一次住院以 365 日為限'],
      missingFacts: ['客戶保單的住院日額', '是否有附加其他附約'],
      confidence: 'medium',
      quotedClauses: [
        quote('prd-anxin-med', '安心久久住院醫療', 'v3.2', 5, '保險範圍', 6, '被保險人於本契約有效期間內，因疾病或意外傷害事故，經醫師診斷必須住院治療者，本公司依本契約約定給付保險金。'),
        quote('prd-anxin-med', '安心久久住院醫療', 'v3.2', 12, '除外責任', 12, '被保險人因下列原因所致的住院或手術，本公司不負給付責任：一、投保前已存在的疾病。二、美容手術及外科整型。三、懷孕、流產或分娩及其併發症。'),
      ],
    }),
  },
  {
    keywords: ['除外', '不賠', '既往症'],
    answer: answered({
      summary: '示範條款的除外責任包含既往症、美容手術，以及懷孕分娩。',
      explanation: '除外責任列出不給付的情形。是否屬於「投保前已存在的疾病」需要病歷與初診日期佐證，不能只憑口述判斷。',
      supportedFacts: ['安心久久住院醫療 v3.2 第 12 條列出三類除外情形'],
      missingFacts: ['初診日期與既往病史'],
      confidence: 'medium',
      quotedClauses: [
        quote('prd-anxin-med', '安心久久住院醫療', 'v3.2', 12, '除外責任', 12, '被保險人因下列原因所致的住院或手術，本公司不負給付責任：一、投保前已存在的疾病。二、美容手術及外科整型。三、懷孕、流產或分娩及其併發症。'),
      ],
    }),
  },
];

export const INSUFFICIENT: AssistantAnswer = {
  status: 'insufficient_evidence',
  summary: '找不到可以引用的已核實條款，無法回答這個問題。',
  explanation:
    '為了避免提供沒有依據的內容，沒有條款依據時不會作答。可以改問等待期間、實支實付、手術、住院保障或除外責任，或先到「保單查詢」選定商品與版本。',
  supportedFacts: [],
  missingFacts: ['相關的商品與版本', '可引用的條款內容'],
  caveats: ['目前為示範模式，只能回答示範條款涵蓋的主題。'],
  citations: [],
  requiresHumanReview: false,
  confidence: 'low',
  quotedClauses: [],
};
