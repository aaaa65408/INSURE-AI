import { useState } from 'react';
import { DISCLAIMER_ITEMS } from '@features/profile/domain/disclaimer';
import { useConsent } from '@features/profile/presentation/LocalProfileProvider';
import { Button } from '@shared/ui/Button';
import { Overlay } from '@shared/ui/Overlay';

/** First-use consent. It cannot be dismissed: the app is used only after agreeing. */
export function DisclaimerGate() {
  const { acceptDisclaimer } = useConsent();
  const [checked, setChecked] = useState(false);

  return (
    <Overlay
      open
      variant="dialog"
      title="使用前請先閱讀"
      footer={
        <Button disabled={!checked} onClick={acceptDisclaimer}>
          同意並開始使用
        </Button>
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
