import { MAX_QUESTION_LENGTH, type ChatMessage, type Conversation } from '@features/assistant/domain/assistantModels';

const TITLE_MAX = 24;

export function validateQuestion(text: string): string | null {
  const question = text.trim();
  if (!question) return '請輸入問題。';
  if (question.length > MAX_QUESTION_LENGTH) return `問題最多 ${MAX_QUESTION_LENGTH} 個字。`;
  return null;
}

export const titleFor = (question: string): string => {
  const text = question.trim().replace(/\s+/g, ' ');
  return text.length > TITLE_MAX ? `${text.slice(0, TITLE_MAX)}…` : text;
};

/** Adds a message; a new conversation is created (and named after the first question) when needed. */
export function appendMessage(conversations: readonly Conversation[], conversationId: string, message: ChatMessage): Conversation[] {
  const existing = conversations.find((item) => item.id === conversationId);
  const updated: Conversation = existing
    ? { ...existing, messages: [...existing.messages, message], updatedAt: message.createdAt }
    : { id: conversationId, title: titleFor(message.text), messages: [message], updatedAt: message.createdAt };
  return [updated, ...conversations.filter((item) => item.id !== conversationId)];
}

/** Drops a failed assistant message so the question can be asked again. */
export function removeMessage(conversations: readonly Conversation[], conversationId: string, messageId: string): Conversation[] {
  return conversations.map((item) =>
    item.id === conversationId ? { ...item, messages: item.messages.filter((message) => message.id !== messageId) } : item,
  );
}

export const deleteConversation = (conversations: readonly Conversation[], conversationId: string): Conversation[] =>
  conversations.filter((item) => item.id !== conversationId);

/** Plain text of an answer for the clipboard, keeping AI text and clause text labelled. */
export function answerAsText(message: ChatMessage): string {
  const answer = message.answer;
  if (!answer) return message.text;
  const clauses = answer.quotedClauses.map(
    (quote) =>
      `【正式條款】${quote.productName} 版本 ${quote.citation.versionLabel} ${quote.citation.clauseCode ?? ''}（第 ${quote.citation.pageNumber ?? '?'} 頁）\n${quote.clauseText}`,
  );
  return [`【AI 解釋，非正式條款】${answer.summary}\n${answer.explanation}`, ...clauses].join('\n\n');
}
