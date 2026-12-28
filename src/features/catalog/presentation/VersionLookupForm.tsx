import { useEffect, useRef, useState, type FormEvent } from 'react';
import { catalogService } from '@features/catalog/data/catalogContainer';
import type { VersionResolution } from '@features/catalog/domain/historicalVersion';
import { errorMessage, isAbortError } from '@shared/errors/errorMessage';
import { DATE_BASIS_LABEL, type DateBasis } from '@shared/ports/versionPicker';
import { Button } from '@shared/ui/Button';
import { Field } from '@shared/ui/Field';
import { todayIso } from '@shared/utils/format';

export interface LookupResult {
  resolution: VersionResolution;
  basis: DateBasis;
  date: string;
}

interface LookupFormProps {
  productId: string;
  onResult(result: LookupResult | null): void;
}

/** 契約起始日 or 事故日期 -> applicable wording version. */
export function VersionLookupForm({ productId, onResult }: LookupFormProps) {
  const [basis, setBasis] = useState<DateBasis>('contract_start');
  const [date, setDate] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const controller = useRef<AbortController | null>(null);

  // A new product invalidates the previous lookup.
  useEffect(() => {
    controller.current?.abort();
    setError(null);
    setBusy(false);
    onResult(null);
    // onResult identity is not part of the reset condition.
  }, [productId]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!date) {
      setError(`請輸入${DATE_BASIS_LABEL[basis]}。`);
      return;
    }
    controller.current?.abort();
    const current = new AbortController();
    controller.current = current;
    setBusy(true);
    setError(null);
    try {
      const resolution = await catalogService.findApplicableVersion(productId, basis, date, current.signal);
      onResult({ resolution, basis, date });
    } catch (cause) {
      if (isAbortError(cause)) return;
      setError(errorMessage(cause));
      onResult(null);
    } finally {
      if (!current.signal.aborted) setBusy(false);
    }
  };

  return (
    <form className="lookup-form" onSubmit={submit} noValidate>
      <Field label="日期依據">
        {(props) => (
          <select {...props} className="select" value={basis} onChange={(event) => setBasis(event.target.value as DateBasis)}>
            <option value="contract_start">{DATE_BASIS_LABEL.contract_start}</option>
            <option value="event">{DATE_BASIS_LABEL.event}</option>
          </select>
        )}
      </Field>
      <Field label={DATE_BASIS_LABEL[basis]} error={error}>
        {(props) => (
          <input {...props} className="input" type="date" max={todayIso()} value={date} onChange={(event) => setDate(event.target.value)} />
        )}
      </Field>
      <Button type="submit" variant="secondary" icon="calendar" disabled={busy}>
        {busy ? '查找中…' : '找適用版本'}
      </Button>
    </form>
  );
}
