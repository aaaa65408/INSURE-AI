import { MockAssistantRepository } from '@features/assistant/data/MockAssistantRepository';
import type { AssistantRepository, Conversation } from '@features/assistant/domain/assistantModels';
import { readJson, writeJson } from '@shared/infrastructure/storage/localStore';
import { createStore } from '@shared/utils/createStore';

const KEY = 'assistant-conversations';
const MAX_CONVERSATIONS = 30;

export const assistantRepository: AssistantRepository = new MockAssistantRepository();

/** Conversation history kept on this device only. */
export const conversationStore = createStore<readonly Conversation[]>(readJson<Conversation[]>(KEY, []), (conversations) =>
  writeJson(KEY, conversations.slice(0, MAX_CONVERSATIONS)),
);
