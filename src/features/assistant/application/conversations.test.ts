import { describe, expect, it } from 'vitest';
import { answerAsText, appendMessage, titleFor, validateQuestion } from './conversations';
import { MockAssistantRepository } from '../data/MockAssistantRepository';
import type { ChatMessage } from '../domain/assistantModels';

const message = (id: string, text: string, role: ChatMessage['role'] = 'user'): ChatMessage => ({ id, role, text, createdAt: `t-${id}` });

describe('conversations', () => {
  it('creates a conversation named after the first question and keeps the newest on top', () => {
    let list = appendMessage([], 'a', message('1', '癌症險等待期多久？'));
    list = appendMessage(list, 'b', message('2', '實支實付怎麼算？'));
    list = appendMessage(list, 'a', message('3', '那門診呢？'));
    expect(list.map((item) => item.id)).toEqual(['a', 'b']);
    expect(list[0].title).toBe('癌症險等待期多久？');
    expect(list[0].messages).toHaveLength(2);
  });

  it('shortens long titles and rejects blank questions', () => {
    expect(titleFor('這是一個非常非常非常非常非常非常非常非常非常長的問題內容')).toMatch(/…$/);
    expect(validateQuestion('   ')).toBe('請輸入問題。');
    expect(validateQuestion('等待期？')).toBeNull();
  });
});

describe('sample assistant answers', () => {
  const repository = new MockAssistantRepository();

  it('cites the page of every quoted clause', async () => {
    const answer = await repository.ask('癌症險等待期多久？');
    expect(answer.status).toBe('answered');
    expect(answer.quotedClauses.length).toBeGreaterThan(0);
    expect(answer.quotedClauses.every((quote) => typeof quote.citation.pageNumber === 'number')).toBe(true);
  });

  it('says there is not enough evidence instead of making up an answer', async () => {
    const answer = await repository.ask('明天台北會下雨嗎');
    expect(answer.status).toBe('insufficient_evidence');
    expect(answer.quotedClauses).toHaveLength(0);
    expect(answer.citations).toHaveLength(0);
  });

  it('keeps AI text and clause text labelled when copied', async () => {
    const answer = await repository.ask('實支實付怎麼算？');
    const text = answerAsText({ ...message('9', '', 'assistant'), answer });
    expect(text).toContain('【AI 解釋，非正式條款】');
    expect(text).toContain('【正式條款】');
  });
});
