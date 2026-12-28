import { useEffect, useId, useRef, type ReactNode } from 'react';
import { IconButton } from '@shared/ui/Button';

interface OverlayProps {
  open: boolean;
  variant?: 'sheet' | 'drawer' | 'dialog';
  title: string;
  /** Omit to make the overlay non-dismissable (for example a required consent). */
  onClose?(): void;
  footer?: ReactNode;
  children: ReactNode;
}

/** Bottom sheet (phone) / centered panel (tablet), left drawer, or dialog. */
export function Overlay({ open, variant = 'sheet', title, onClose, footer, children }: OverlayProps) {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return undefined;
    const previous = document.activeElement as HTMLElement | null;
    panelRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose?.();
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      previous?.focus?.();
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className={`overlay overlay--${variant}`}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose?.();
      }}
    >
      <div className="overlay__panel" role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1} ref={panelRef}>
        <div className="overlay__head">
          <h2 className="overlay__title" id={titleId}>
            {title}
          </h2>
          {onClose && <IconButton icon="close" label="關閉" onClick={onClose} />}
        </div>
        <div className="overlay__body">{children}</div>
        {footer && <div className="overlay__foot">{footer}</div>}
      </div>
    </div>
  );
}
