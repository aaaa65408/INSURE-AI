import type { ReactNode } from 'react';
import { DisclaimerGate } from '@features/profile/presentation/DisclaimerGate';
import { useConsent } from '@features/profile/presentation/LocalProfileProvider';
import { useSession } from '@shared/session/session';
import { LoadingState } from '@shared/ui/States';

/** The app opens without sign-in. The only thing asked on first use is the disclaimer. */
export function EntryGate({ children }: { children: ReactNode }) {
  const { status } = useSession();
  const { disclaimerAccepted } = useConsent();

  if (status === 'loading') {
    return (
      <div className="page" style={{ paddingTop: 80 }}>
        <LoadingState label="正在啟動…" />
      </div>
    );
  }

  return (
    <>
      {children}
      {!disclaimerAccepted && <DisclaimerGate />}
    </>
  );
}
