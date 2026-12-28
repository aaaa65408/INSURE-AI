import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

interface SectionTitleProps {
  title: string;
  actionLabel?: string;
  actionTo?: string;
  as?: 'h2' | 'h3';
}

export function SectionTitle({ title, actionLabel, actionTo, as: Heading = 'h2' }: SectionTitleProps) {
  return (
    <div className="section-title">
      <Heading>{title}</Heading>
      {actionLabel && actionTo && (
        <Link className="section-title__action" to={actionTo} aria-label={`${title}：${actionLabel}`}>
          {actionLabel}
        </Link>
      )}
    </div>
  );
}

export function ProgressBar({ value, max, label }: { value: number; max: number; label: string }) {
  const percent = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <div className="progress" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={value}>
      <div className="progress__bar" style={{ width: `${percent}%` }} />
    </div>
  );
}

interface StepperProps {
  steps: readonly string[];
  /** 1-based index of the current step. */
  current: number;
}

export function Stepper({ steps, current }: StepperProps) {
  return (
    <div className="stepper">
      <div className="stepper__head">
        <span>
          步驟 <b>{current}/{steps.length}</b>
        </span>
        <span className="muted">{steps[current - 1]}</span>
      </div>
      <ProgressBar value={current} max={steps.length} label="步驟進度" />
      <ol className="stepper__steps">
        {steps.map((step, index) => (
          <li
            key={step}
            className="stepper__step"
            data-state={index + 1 < current ? 'done' : 'todo'}
            aria-current={index + 1 === current ? 'step' : undefined}
          >
            {index + 1}. {step}
          </li>
        ))}
      </ol>
    </div>
  );
}

export interface DefItem {
  term: string;
  value: ReactNode;
  /** True when the value is an explicit data gap such as 未知 / 查無資料 / 不適用. */
  gap?: boolean;
}

export function DefList({ items }: { items: readonly DefItem[] }) {
  return (
    <dl className="def-list">
      {items.map((item) => (
        <div key={item.term} style={{ display: 'contents' }}>
          <dt>{item.term}</dt>
          <dd className={item.gap ? 'is-gap' : undefined}>{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}
