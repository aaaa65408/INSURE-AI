import { useState, type FormEvent } from 'react';
import type { PremiumConditions } from '@features/compare/domain/comparisonModels';
import { Button } from '@shared/ui/Button';
import { Field } from '@shared/ui/Field';

interface PremiumFormProps {
  value: PremiumConditions | null;
  onChange(value: PremiumConditions | null): void;
}

const PAYMENT: Record<PremiumConditions['paymentMode'], string> = { annual: '年繳', semiannual: '半年繳', quarterly: '季繳', monthly: '月繳' };

/** 保費 is looked up only for stated conditions. Without verified rates nothing is shown. */
export function PremiumForm({ value, onChange }: PremiumFormProps) {
  const [age, setAge] = useState(value ? String(value.age) : '');
  const [gender, setGender] = useState<PremiumConditions['gender']>(value?.gender ?? 'female');
  const [occupationClass, setOccupationClass] = useState(value?.occupationClass ?? 1);
  const [paymentMode, setPaymentMode] = useState<PremiumConditions['paymentMode']>(value?.paymentMode ?? 'annual');
  const [error, setError] = useState<string | null>(null);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const parsed = Number(age);
    if (!age || !Number.isInteger(parsed) || parsed < 0 || parsed > 100) {
      setError('請輸入 0 到 100 的投保年齡。');
      return;
    }
    setError(null);
    onChange({ age: parsed, gender, occupationClass, paymentMode });
  };

  return (
    <form className="stack stack--sm" onSubmit={submit} noValidate>
      <div className="field-grid">
        <Field label="投保年齡" error={error}>
          {(props) => <input {...props} className="input" inputMode="numeric" value={age} onChange={(event) => setAge(event.target.value)} />}
        </Field>
        <Field label="性別">
          {(props) => (
            <select {...props} className="select" value={gender} onChange={(event) => setGender(event.target.value as PremiumConditions['gender'])}>
              <option value="female">女性</option>
              <option value="male">男性</option>
            </select>
          )}
        </Field>
        <Field label="職業類別">
          {(props) => (
            <select {...props} className="select" value={occupationClass} onChange={(event) => setOccupationClass(Number(event.target.value))}>
              {[1, 2, 3, 4, 5, 6].map((level) => (
                <option key={level} value={level}>
                  第 {level} 類
                </option>
              ))}
            </select>
          )}
        </Field>
        <Field label="繳費方式">
          {(props) => (
            <select {...props} className="select" value={paymentMode} onChange={(event) => setPaymentMode(event.target.value as PremiumConditions['paymentMode'])}>
              {(Object.keys(PAYMENT) as PremiumConditions['paymentMode'][]).map((mode) => (
                <option key={mode} value={mode}>
                  {PAYMENT[mode]}
                </option>
              ))}
            </select>
          )}
        </Field>
      </div>
      <div className="row">
        <Button type="submit" variant="secondary" size="sm">
          {value ? '更新投保條件' : '套用投保條件'}
        </Button>
        {value && (
          <Button variant="ghost" size="sm" onClick={() => onChange(null)}>
            清除
          </Button>
        )}
      </div>
    </form>
  );
}
