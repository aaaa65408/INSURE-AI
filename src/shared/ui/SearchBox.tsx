import { useEffect, useState, type FormEvent } from 'react';
import { Icon } from '@shared/ui/Icon';

interface SearchBoxProps {
  label: string;
  placeholder: string;
  initialValue?: string;
  autoFocus?: boolean;
  showIcon?: boolean;
  onSubmit(text: string): void;
  /** Called on every keystroke for live filtering. */
  onChange?(text: string): void;
}

export function SearchBox({ label, placeholder, initialValue = '', autoFocus, showIcon = true, onSubmit, onChange }: SearchBoxProps) {
  const [text, setText] = useState(initialValue);

  useEffect(() => setText(initialValue), [initialValue]);

  const update = (value: string) => {
    setText(value);
    onChange?.(value);
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    onSubmit(text.trim());
  };

  return (
    <form className="search-box" role="search" onSubmit={submit}>
      {showIcon && <Icon name="search" size={18} />}
      <input
        className="search-box__input"
        type="search"
        enterKeyHint="search"
        aria-label={label}
        placeholder={placeholder}
        value={text}
        autoFocus={autoFocus}
        onChange={(event) => update(event.target.value)}
      />
      {text && (
        <button type="button" className="search-box__clear" aria-label="清除搜尋文字" onClick={() => update('')}>
          <Icon name="close" size={16} />
        </button>
      )}
    </form>
  );
}
