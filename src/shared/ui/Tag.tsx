import type { ReactNode } from 'react';
import { Icon } from '@shared/ui/Icon';

export type Tone = 'brand' | 'ok' | 'bad' | 'warn' | 'neutral';

export function Tag({ tone = 'brand', children }: { tone?: Tone; children: ReactNode }) {
  return <span className={`tag tag--${tone}`}>{children}</span>;
}

/** 已核實／未核實: whether the record passed human review. */
export function VerifiedTag({ verified }: { verified: boolean }) {
  return verified ? (
    <span className="tag tag--ok">
      <Icon name="check" size={12} />
      已核實
    </span>
  ) : (
    <span className="tag tag--warn">未核實</span>
  );
}

interface ChipProps {
  children: ReactNode;
  onClick?(): void;
  /** Set for filter chips; omitted for suggestion chips. */
  pressed?: boolean;
}

export function Chip({ children, onClick, pressed }: ChipProps) {
  const isFilter = pressed !== undefined;
  return (
    <button type="button" className={isFilter ? 'chip chip--filter' : 'chip'} aria-pressed={pressed} onClick={onClick}>
      {children}
    </button>
  );
}
