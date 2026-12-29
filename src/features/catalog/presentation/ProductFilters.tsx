import type { CatalogFilters } from '@features/catalog/application/CatalogService';
import type { SalesState } from '@features/catalog/domain/catalogModels';
import { Field } from '@shared/ui/Field';
import { Chip } from '@shared/ui/Tag';

export interface FilterValues {
  categoryCode: string;
  companyName: string;
  status: SalesState | 'all';
}

interface ProductFiltersProps {
  options: CatalogFilters | null;
  values: FilterValues;
  onChange(patch: Partial<FilterValues>): void;
}

const STATUS_OPTIONS: { id: FilterValues['status']; label: string }[] = [
  { id: 'all', label: '全部商品' },
  { id: 'active', label: '銷售中' },
  { id: 'discontinued', label: '已停售／歷史商品' },
];

export function ProductFilters({ options, values, onChange }: ProductFiltersProps) {
  return (
    <div className="stack stack--sm">
      <div className="chip-row chip-row--scroll" role="group" aria-label="險種分類">
        <Chip pressed={values.categoryCode === ''} onClick={() => onChange({ categoryCode: '' })}>
          全部險種
        </Chip>
        {options?.categories.map((category) => (
          <Chip
            key={category.id}
            pressed={values.categoryCode === category.code}
            onClick={() => onChange({ categoryCode: values.categoryCode === category.code ? '' : category.code })}
          >
            {category.name}
          </Chip>
        ))}
      </div>
      <div className="field-grid">
        <Field label="保險公司">
          {(props) => (
            <select {...props} className="select" value={values.companyName} onChange={(event) => onChange({ companyName: event.target.value })}>
              <option value="">全部公司</option>
              {options?.companies.map((company) => (
                <option key={company.id} value={company.name}>
                  {company.sample ? `${company.name}（示範）` : company.name}
                </option>
              ))}
            </select>
          )}
        </Field>
        <Field label="銷售狀態">
          {(props) => (
            <select
              {...props}
              className="select"
              value={values.status}
              onChange={(event) => onChange({ status: event.target.value as FilterValues['status'] })}
            >
              {STATUS_OPTIONS.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.label}
                </option>
              ))}
            </select>
          )}
        </Field>
      </div>
    </div>
  );
}
