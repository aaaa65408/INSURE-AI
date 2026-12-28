import { useBookmarks, type BookmarkTarget } from '@shared/ports/bookmarks';
import { useCompareTray, type CompareCandidate } from '@shared/ports/compareTray';
import { Button, IconButton } from '@shared/ui/Button';
import { useToast } from '@shared/ui/Toast';

/** Gold star: the only place gold is used in the product. */
export function BookmarkButton({ target, variant = 'plain' }: { target: BookmarkTarget; variant?: 'plain' | 'outlined' }) {
  const bookmarks = useBookmarks();
  const toast = useToast();
  const on = bookmarks.isBookmarked(target.kind, target.refId);
  return (
    <IconButton
      icon="star"
      filled={on}
      variant={variant}
      className={on ? 'icon-btn--on' : undefined}
      label={on ? `取消收藏：${target.title}` : `加入收藏：${target.title}`}
      aria-pressed={on}
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        toast(bookmarks.toggle(target) ? '已加入收藏' : '已取消收藏');
      }}
    />
  );
}

export function AddToCompareButton({ candidate, size = 'md' }: { candidate: CompareCandidate; size?: 'md' | 'sm' }) {
  const tray = useCompareTray();
  const toast = useToast();
  const inTray = tray.has(candidate.productId);
  return (
    <Button
      variant="secondary"
      size={size}
      icon={inTray ? 'check' : 'scale'}
      aria-pressed={inTray}
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        if (inTray) {
          tray.remove(candidate.productId);
          toast('已從比較籃移除');
          return;
        }
        const result = tray.add(candidate);
        toast(result === 'full' ? '比較籃已滿，請先移除一項商品' : '已加入比較籃');
      }}
    >
      {inTray ? '已加入比較' : '加入比較'}
    </Button>
  );
}
