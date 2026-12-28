import { useEffect, useMemo, useRef } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { conversationStore } from '@features/assistant/data/assistantContainer';
import { QUICK_PROMPTS } from '@features/assistant/domain/assistantModels';
import { AnswerCard } from '@features/assistant/presentation/AnswerCard';
import { Composer } from '@features/assistant/presentation/Composer';
import { HistoryList } from '@features/assistant/presentation/HistoryList';
import { useChat } from '@features/assistant/presentation/useChat';
import { useOverlayRoute } from '@shared/hooks/useOverlayRoute';
import { routes } from '@shared/navigation/routes';
import { AppIcon } from '@shared/ui/AppIcon';
import { Button } from '@shared/ui/Button';
import { MockDataNote } from '@shared/ui/Content';
import { Overlay } from '@shared/ui/Overlay';
import { Chip } from '@shared/ui/Tag';
import { useStore } from '@shared/utils/createStore';
import { newId } from '@shared/utils/format';
import '@features/assistant/presentation/assistant.css';

/** AI 助理: chat with clause citations; history in a drawer (phone) or a fixed column (wide). */
export function AssistantPage() {
  const { conversationId } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const history = useOverlayRoute('assistant-history');
  const draftId = useMemo(() => newId('chat'), [conversationId === undefined]);
  const activeId = conversationId ?? draftId;
  const conversation = useStore(conversationStore).find((item) => item.id === activeId);
  const { pending, send, retry } = useChat(activeId);
  const thread = useRef<HTMLDivElement>(null);
  const asked = useRef<string | null>(null);
  const messages = conversation?.messages ?? [];

  const ask = (question: string) => {
    send(question);
    if (!conversationId) navigate(`${routes.assistant()}/${activeId}`, { replace: true });
  };

  // A question passed in the link (home shortcuts, "AI 解釋") starts the conversation right away.
  const linked = params.get('q');
  useEffect(() => {
    if (!linked || asked.current === linked) return;
    asked.current = linked;
    ask(linked);
  }, [linked]);

  useEffect(() => {
    thread.current?.scrollTo({ top: thread.current.scrollHeight });
  }, [messages.length, pending]);

  return (
    <div className="chat">
      <aside className="chat__history" aria-label="對話紀錄">
        <h2 className="chat__history-title">對話紀錄</h2>
        <HistoryList activeId={conversationId} />
      </aside>

      <section className="chat__main" aria-label="對話">
        <div className="chat__bar">
          <span className="chat__bar-history">
            <Button variant="secondary" size="sm" icon="history" onClick={history.show}>
              對話紀錄
            </Button>
          </span>
          <MockDataNote text="示範回答，尚未連接正式 AI 問答服務" />
        </div>

        <div className="chat__thread" ref={thread} role="log" aria-live="polite" aria-label="對話內容">
          {messages.length === 0 && !pending ? (
            <div className="chat__welcome">
              <AppIcon size={64} radius={16} alt="AI 保險助理" />
              <h2>AI 保險助理</h2>
              <p className="muted">詢問條款、保障及理賠問題。回答會附上條款原文與頁碼來源。</p>
              <div className="chip-row" style={{ justifyContent: 'center' }}>
                {QUICK_PROMPTS.map((prompt) => (
                  <Chip key={prompt} onClick={() => ask(prompt)}>
                    {prompt}
                  </Chip>
                ))}
              </div>
            </div>
          ) : (
            messages.map((message, index) =>
              message.role === 'user' ? (
                <p key={message.id} className="bubble bubble--user">
                  {message.text}
                </p>
              ) : (
                <div key={message.id} className="bubble-row">
                  <AppIcon size={32} radius={8} alt="AI 保險助理" />
                  <AnswerCard message={message} conversationId={activeId} question={messages[index - 1]?.text ?? ''} onRetry={retry} />
                </div>
              ),
            )
          )}
          {pending && (
            <div className="bubble-row" role="status">
              <AppIcon size={32} radius={8} />
              <p className="bubble bubble--pending">正在查找條款依據…</p>
            </div>
          )}
        </div>

        {messages.length > 0 && (
          <div className="chip-row chip-row--scroll chat__prompts" aria-label="常用問題">
            {QUICK_PROMPTS.map((prompt) => (
              <Chip key={prompt} onClick={() => !pending && ask(prompt)}>
                {prompt}
              </Chip>
            ))}
          </div>
        )}
        <Composer disabled={pending} onSend={ask} />
      </section>

      <Overlay open={history.open} variant="drawer" title="對話紀錄" onClose={history.hide}>
        <HistoryList activeId={conversationId} inOverlay />
      </Overlay>
    </div>
  );
}
