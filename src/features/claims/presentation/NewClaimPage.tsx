import { useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { newDraft } from '@features/claims/application/claimDrafts';
import { claimsStore } from '@features/claims/data/claimsContainer';
import { routes } from '@shared/navigation/routes';
import { LoadingState } from '@shared/ui/States';
import { newId } from '@shared/utils/format';

/** Creates an empty record and continues in the wizard, so nothing typed is lost. */
export function NewClaimPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const created = useRef(false);

  useEffect(() => {
    if (created.current) return;
    created.current = true;
    const draft = newDraft(newId('claim'), new Date().toISOString());
    claimsStore.set((drafts) => [draft, ...drafts]);
    const product = params.get('product');
    navigate({ pathname: routes.claim(draft.id), search: product ? `?product=${encodeURIComponent(product)}` : '' }, { replace: true });
  }, [navigate, params]);

  return (
    <div className="page">
      <LoadingState label="正在建立理賠分析…" rows={2} />
    </div>
  );
}
