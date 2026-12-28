import type { Clause, ClauseDocument } from '@features/clauses/domain/clauseModels';
import { routes } from '@shared/navigation/routes';
import { BookmarkButton } from '@shared/ui/Actions';
import { ButtonLink, IconButton } from '@shared/ui/Button';
import { ClauseBlock } from '@shared/ui/Content';
import { copyText } from '@shared/ui/copyText';
import { highlight } from '@shared/ui/highlight';
import { Tag } from '@shared/ui/Tag';
import { useToast } from '@shared/ui/Toast';

interface ArticleProps {
  document: ClauseDocument;
  clause: Clause;
  keyword: string;
  focused: boolean;
}

/** One clause: official text, its page, and the actions (bookmark, copy citation, ask AI). */
export function ClauseArticle({ document, clause, keyword, focused }: ArticleProps) {
  const toast = useToast();
  const citation = `${document.productName} 版本 ${document.versionLabel}・${clause.code}〈${clause.title}〉・第 ${clause.pageNumber} 頁`;

  return (
    <article id={clause.id} className="clause" data-focused={focused || undefined} aria-labelledby={`${clause.id}-title`}>
      <header className="clause__head">
        <h3 className="clause__title" id={`${clause.id}-title`}>
          {highlight(`${clause.code} ${clause.title}`, keyword)}
        </h3>
        <Tag>第 {clause.pageNumber} 頁</Tag>
      </header>
      {document.licenseRestricted ? (
        <p className="muted small">受授權限制，不顯示本條全文。請依頁碼查閱原始文件。</p>
      ) : (
        <ClauseBlock>{highlight(clause.text, keyword)}</ClauseBlock>
      )}
      <div className="clause__actions">
        <ButtonLink
          variant="secondary"
          size="sm"
          icon="chat"
          to={routes.assistant(`請解釋「${document.productName}」${clause.code}〈${clause.title}〉的意思`)}
        >
          AI 解釋
        </ButtonLink>
        <IconButton
          icon="copy"
          label={`複製引用：${clause.code}`}
          onClick={async () => toast((await copyText(citation)) ? '已複製引用' : '無法複製，請手動選取')}
        />
        <BookmarkButton
          target={{
            kind: 'clause',
            refId: `${document.documentId}#${clause.id}`,
            title: `${clause.code} ${clause.title}`,
            subtitle: `${document.productName} · 版本 ${document.versionLabel} · 第 ${clause.pageNumber} 頁`,
            route: routes.clauses(document.documentId, clause.id),
          }}
        />
      </div>
    </article>
  );
}
