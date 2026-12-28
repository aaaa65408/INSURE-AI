import { useState, type FormEvent, type KeyboardEvent } from 'react';
import { validateQuestion } from '@features/assistant/application/conversations';
import { MAX_QUESTION_LENGTH } from '@features/assistant/domain/assistantModels';
import { Icon } from '@shared/ui/Icon';

interface ComposerProps {
  disabled: boolean;
  onSend(question: string): void;
}

export function Composer({ disabled, onSend }: ComposerProps) {
  const [text, setText] = useState('');
  const [error, setError] = useState<string | null>(null);

  const submit = (event?: FormEvent) => {
    event?.preventDefault();
    if (disabled) return;
    const problem = validateQuestion(text);
    setError(problem);
    if (problem) return;
    onSend(text.trim());
    setText('');
  };

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      submit();
    }
  };

  return (
    <form className="composer" onSubmit={submit}>
      {error && (
        <p className="field__error" role="alert">
          {error}
        </p>
      )}
      <div className="composer__row">
        <textarea
          className="composer__input"
          rows={1}
          aria-label="輸入你的保險問題"
          placeholder="輸入你的保險問題…"
          maxLength={MAX_QUESTION_LENGTH}
          value={text}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={onKeyDown}
        />
        <button type="submit" className="composer__send" aria-label="送出問題" disabled={disabled}>
          <Icon name="send" size={20} />
        </button>
      </div>
      <p className="composer__note">AI 回答僅供參考，不是保險公司的正式決定；請以正式條款與頁碼來源為準。</p>
    </form>
  );
}
