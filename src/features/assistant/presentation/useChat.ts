import { useCallback, useState } from 'react';
import { appendMessage, removeMessage } from '@features/assistant/application/conversations';
import { assistantRepository, conversationStore } from '@features/assistant/data/assistantContainer';
import type { ChatMessage } from '@features/assistant/domain/assistantModels';
import { newId } from '@shared/utils/format';

const message = (role: ChatMessage['role'], text: string, extra: Partial<ChatMessage> = {}): ChatMessage => ({
  id: newId('msg'),
  role,
  text,
  createdAt: new Date().toISOString(),
  ...extra,
});

/**
 * Sends questions for one conversation and stores both sides of the exchange.
 * A request keeps running if the user leaves the screen: the answer belongs to the
 * stored conversation, so it is there when they come back.
 */
export function useChat(conversationId: string) {
  const [pendingIds, setPendingIds] = useState<readonly string[]>([]);

  const request = useCallback(
    async (question: string) => {
      setPendingIds((ids) => [...ids, conversationId]);
      try {
        const answer = await assistantRepository.ask(question);
        conversationStore.set((list) => appendMessage(list, conversationId, message('assistant', answer.summary, { answer })));
      } catch {
        conversationStore.set((list) => appendMessage(list, conversationId, message('assistant', question, { failed: true })));
      } finally {
        setPendingIds((ids) => {
          const index = ids.indexOf(conversationId);
          return index === -1 ? ids : [...ids.slice(0, index), ...ids.slice(index + 1)];
        });
      }
    },
    [conversationId],
  );

  const send = useCallback(
    (question: string) => {
      conversationStore.set((list) => appendMessage(list, conversationId, message('user', question)));
      void request(question);
    },
    [conversationId, request],
  );

  /** Retries the question behind a failed answer. */
  const retry = useCallback(
    (failed: ChatMessage) => {
      conversationStore.set((list) => removeMessage(list, conversationId, failed.id));
      void request(failed.text);
    },
    [conversationId, request],
  );

  return { pending: pendingIds.includes(conversationId), send, retry };
}
