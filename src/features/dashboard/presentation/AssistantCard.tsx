import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { routes } from '@shared/navigation/routes';
import { AppIcon } from '@shared/ui/AppIcon';
import { Icon } from '@shared/ui/Icon';

const PHONE_PROMPTS = ['癌症險等待期多久？', '實支實付怎麼算？', '這個手術有理賠嗎？'];
const WIDE_PROMPTS = ['住院醫療險可以理賠哪些？', '癌症險等待期多久？', '實支實付怎麼算'];

/** AI 保險助理 entry: tinted card on phones, wide brand card with an input on tablet and desktop. */
export function AssistantCard({ wide }: { wide: boolean }) {
  const navigate = useNavigate();
  const [question, setQuestion] = useState('');
  const prompts = wide ? WIDE_PROMPTS : PHONE_PROMPTS;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    navigate(routes.assistant(question.trim() || undefined));
  };

  return (
    <section className={wide ? 'ai-card ai-card--wide' : 'ai-card'} aria-label="AI 保險助理">
      <div className="ai-card__head">
        <AppIcon size={wide ? 44 : 48} radius={wide ? 10 : 12} />
        <div>
          <h2 className="ai-card__title">AI 保險助理</h2>
          <p className="ai-card__sub">{wide ? '條款、理賠、比較，直接問我' : '直接詢問條款、保障及理賠問題'}</p>
        </div>
      </div>
      <ul className="ai-card__prompts" aria-label="常用問題">
        {prompts.map((prompt) => (
          <li key={prompt}>
            <Link className="ai-card__chip" to={routes.assistant(prompt)}>
              {prompt}
            </Link>
          </li>
        ))}
      </ul>
      {wide && (
        <form className="ai-card__ask" onSubmit={submit}>
          <input
            className="ai-card__input"
            aria-label="輸入你的保險問題"
            placeholder="輸入你的保險問題…"
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
          />
          <button type="submit" className="ai-card__send" aria-label="送出問題">
            <Icon name="send" size={15} />
          </button>
        </form>
      )}
    </section>
  );
}
