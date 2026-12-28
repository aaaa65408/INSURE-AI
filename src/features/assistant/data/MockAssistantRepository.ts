import { INSUFFICIENT, TOPICS } from '@features/assistant/data/answerFixtures';
import type { AssistantAnswer, AssistantRepository } from '@features/assistant/domain/assistantModels';
import { mockDelay } from '@shared/utils/mockDelay';

/** Sample answers until the policy Q&A endpoint is exposed (POST /api/v1/ai/policy-qa). */
export class MockAssistantRepository implements AssistantRepository {
  async ask(question: string, signal?: AbortSignal): Promise<AssistantAnswer> {
    await mockDelay(signal, 700);
    const topic = TOPICS.find((item) => item.keywords.some((keyword) => question.includes(keyword)));
    return topic?.answer ?? INSUFFICIENT;
  }
}
