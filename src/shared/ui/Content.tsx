import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '@shared/ui/Icon';

/** AI explanation block: visually and verbally separated from official clause text. */
export function AiBlock({ children, label = 'AI 解釋（非正式條款）' }: { children: ReactNode; label?: string }) {
  return (
    <section className="block block--ai" aria-label={label}>
      <p className="block__label">
        <Icon name="chat" size={14} />
        {label}
      </p>
      <div className="block__body">{children}</div>
    </section>
  );
}

export function ClauseBlock({ children, label = '正式保單條款原文' }: { children: ReactNode; label?: string }) {
  return (
    <section className="block block--clause" aria-label={label}>
      <p className="block__label">
        <Icon name="doc" size={14} />
        {label}
      </p>
      <div className="block__body">{children}</div>
    </section>
  );
}

export interface CitationView {
  productName?: string;
  versionLabel?: string;
  documentTitle: string;
  clauseCode?: string | null;
  /** Page of the source document; null is shown as 頁碼未知, never guessed. */
  pageNumber: number | null;
  sourceLabel?: string;
  to?: string;
}

/** Clause citation: product, version, clause, page and source. */
export function CitationCard({ productName, versionLabel, documentTitle, clauseCode, pageNumber, sourceLabel, to }: CitationView) {
  const title = [productName, versionLabel && `版本 ${versionLabel}`].filter(Boolean).join(' · ') || documentTitle;
  const meta = [productName ? documentTitle : null, clauseCode, sourceLabel && `來源：${sourceLabel}`].filter(Boolean).join(' · ');
  const body = (
    <>
      <span className="citation__page">{pageNumber === null ? '頁碼未知' : `第 ${pageNumber} 頁`}</span>
      <span className="citation__main">
        <span className="citation__title">{title}</span>
        {meta && <span className="citation__meta">{meta}</span>}
      </span>
      {to && <Icon name="chevronRight" size={16} className="muted" />}
    </>
  );
  return to ? (
    <Link className="citation" to={to}>
      {body}
    </Link>
  ) : (
    <div className="citation">{body}</div>
  );
}

export function DisclaimerBar({ children }: { children: ReactNode }) {
  return (
    <p className="disclaimer" role="note">
      <Icon name="alert" size={16} />
      <span>{children}</span>
    </p>
  );
}

type NoticeTone = 'info' | 'warn' | 'bad' | 'ok' | 'neutral';

export function Notice({ tone = 'info', children }: { tone?: NoticeTone; children: ReactNode }) {
  const icon = tone === 'ok' ? 'check' : tone === 'info' || tone === 'neutral' ? 'info' : 'alert';
  return (
    <div className={`notice notice--${tone}`}>
      <Icon name={icon} size={16} />
      <div className="grow">{children}</div>
    </div>
  );
}

/** Licence-restricted clauses: summary and source link only, never the full text. */
export function LicenseNotice({ sourceUrl }: { sourceUrl?: string | null }) {
  return (
    <Notice tone="warn">
      此文件受授權限制，僅顯示摘要與來源，不顯示條款全文。
      {sourceUrl && (
        <>
          {' '}
          <a href={sourceUrl} target="_blank" rel="noreferrer" style={{ textDecoration: 'underline' }}>
            前往原始來源
          </a>
        </>
      )}
    </Notice>
  );
}

/** Marks screens that run on sample data so nothing is mistaken for live data. */
export function MockDataNote({ text = '尚未連接正式資料來源' }: { text?: string }) {
  return (
    <p className="mock-note">
      <span className="mock-note__tag">示範資料</span>
      {text}
    </p>
  );
}

export function OfflineBanner() {
  return (
    <div className="offline-banner" role="status">
      <Icon name="wifiOff" size={16} />
      目前離線，資料可能不是最新；恢復連線後請重試。
    </div>
  );
}
