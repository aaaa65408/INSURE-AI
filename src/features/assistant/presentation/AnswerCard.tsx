import { answerAsText } from '@features/assistant/application/conversations';
import type { ChatMessage } from '@features/assistant/domain/assistantModels';
import { routes } from '@shared/navigation/routes';
import { BookmarkButton } from '@shared/ui/Actions';
import { Button, IconButton } from '@shared/ui/Button';
import { AiBlock, CitationCard, ClauseBlock, Notice } from '@shared/ui/Content';
import { copyText } from '@shared/ui/copyText';
import { Tag } from '@shared/ui/Tag';
import { useToast } from '@shared/ui/Toast';

const CONFIDENCE = { low: '低', medium: '中', high: '高' } as const;

interface AnswerCardProps {
  message: ChatMessage;
  conversationId: string;
  question: string;
  onRetry(message: ChatMessage): void;
}

const FactList = ({ title, items }: { title: string; items: readonly string[] }) =>
  items.length > 0 ? (
    <div>
      <p className="answer__list-title">{title}</p>
      <ul className="bullets">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  ) : null;

/** An assistant reply: the AI explanation and the official clause text are separate, labelled blocks. */
export function AnswerCard({ message, conversationId, question, onRetry }: AnswerCardProps) {
  const toast = useToast();
  const { answer } = message;

  if (message.failed || !answer) {
    return (
      <Notice tone="bad">
        <p>這個問題沒有送出成功，請檢查網路後重試。</p>
        <Button variant="secondary" size="sm" onClick={() => onRetry(message)}>
          重試
        </Button>
      </Notice>
    );
  }

  return (
    <div className="answer">
      <AiBlock>
        <p style={{ fontWeight: 700 }}>{answer.summary}</p>
        <p>{answer.explanation}</p>
      </AiBlock>

      {answer.status === 'insufficient_evidence' && <Notice tone="neutral">沒有可引用的條款，因此未提供答案。</Notice>}
      {answer.requiresHumanReview && <Notice tone="warn">這個問題需要人工確認，請勿直接作為對客戶的答覆。</Notice>}

      {answer.quotedClauses.map((quote) => (
        <div key={`${quote.documentId}-${quote.citation.clauseId}`} className="answer__quote">
          <ClauseBlock>{quote.clauseText}</ClauseBlock>
          <CitationCard
            productName={quote.productName}
            versionLabel={quote.citation.versionLabel}
            documentTitle={quote.citation.documentTitle}
            clauseCode={quote.citation.clauseCode}
            pageNumber={quote.citation.pageNumber}
            sourceLabel="示範條款"
            to={routes.clauses(quote.documentId, quote.citation.clauseId)}
          />
        </div>
      ))}

      <FactList title="依據" items={answer.supportedFacts} />
      <FactList title="還需要確認" items={answer.missingFacts} />
      <FactList title="注意事項" items={answer.caveats} />

      <div className="answer__foot">
        <Tag tone="neutral">信心：{CONFIDENCE[answer.confidence]}（僅供參考）</Tag>
        <span className="grow" />
        <IconButton
          icon="copy"
          label="複製回答"
          onClick={async () => toast((await copyText(answerAsText(message))) ? '已複製回答' : '無法複製，請手動選取')}
        />
        <BookmarkButton
          target={{
            kind: 'ai_answer',
            refId: message.id,
            title: question || answer.summary,
            subtitle: answer.summary,
            route: `${routes.assistant()}/${conversationId}`,
          }}
        />
      </div>
    </div>
  );
}
