import { useState } from 'react';
import { useAuthActions } from '@features/auth/presentation/AuthSessionProvider';
import { DISCLAIMER_ITEMS } from '@features/auth/domain/disclaimer';
import { useSession } from '@shared/session/session';
import { Button } from '@shared/ui/Button';
import { Overlay } from '@shared/ui/Overlay';

/** First-use consent. It cannot be dismissed: the user agrees or signs out. */
export function DisclaimerGate() {
  const { acceptDisclaimer } = useAuthActions();
  const { signOut } = useSession();
  const [checked, setChecked] = useState(false);

  return (
    <Overlay
      open
      variant="dialog"
      title="使用前請先閱讀"
      footer={
        <>
          <Button variant="secondary" onClick={() => void signOut()}>
            不同意並登出
          </Button>
          <Button disabled={!checked} onClick={acceptDisclaimer}>
            同意並開始使用
          </Button>
        </>
      }
    >
      <ul className="bullets">
        {DISCLAIMER_ITEMS.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <label className="checkbox" style={{ marginTop: 12 }}>
        <input type="checkbox" checked={checked} onChange={(event) => setChecked(event.target.checked)} />
        <span>我已閱讀並了解以上說明</span>
      </label>
    </Overlay>
  );
}
