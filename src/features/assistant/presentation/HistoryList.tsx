import { Link } from 'react-router-dom';
import { deleteConversation } from '@features/assistant/application/conversations';
import { conversationStore } from '@features/assistant/data/assistantContainer';
import { routes } from '@shared/navigation/routes';
import { ButtonLink, IconButton } from '@shared/ui/Button';
import { useStore } from '@shared/utils/createStore';
import { formatRecentTime } from '@shared/utils/format';

interface HistoryListProps {
  activeId: string | undefined;
  /** In the drawer, links replace the history entry so Back closes the drawer cleanly. */
  inOverlay?: boolean;
}

/** 對話紀錄: drawer on phones, fixed left column on tablet landscape and desktop. */
export function HistoryList({ activeId, inOverlay = false }: HistoryListProps) {
  const conversations = useStore(conversationStore);

  return (
    <div className="history">
      <ButtonLink variant="secondary" size="sm" icon="plus" to={routes.assistant()} replace={inOverlay} state={null}>
        新對話
      </ButtonLink>
      {conversations.length === 0 ? (
        <p className="muted small">還沒有對話紀錄。問過的問題會留在這台裝置上。</p>
      ) : (
        <ul className="history__list">
          {conversations.map((conversation) => (
            <li key={conversation.id} className="history__item" data-active={conversation.id === activeId || undefined}>
              <Link
                className="history__link"
                to={`${routes.assistant()}/${conversation.id}`}
                replace={inOverlay}
                state={null}
                aria-current={conversation.id === activeId ? 'page' : undefined}
              >
                <span className="truncate">{conversation.title}</span>
                <span className="muted">{formatRecentTime(conversation.updatedAt)}</span>
              </Link>
              <IconButton
                icon="trash"
                label={`刪除對話：${conversation.title}`}
                onClick={() => conversationStore.set((list) => deleteConversation(list, conversation.id))}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
