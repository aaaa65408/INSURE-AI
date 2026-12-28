import { App as CapacitorApp } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';

/**
 * Android hardware back: step back through history (overlays are history entries,
 * so they close first) and leave the app only from the first screen.
 */
export function registerAndroidBackButton(): () => void {
  if (!Capacitor.isNativePlatform()) return () => undefined;
  const handle = CapacitorApp.addListener('backButton', ({ canGoBack }) => {
    if (canGoBack) window.history.back();
    else void CapacitorApp.exitApp();
  });
  return () => {
    void handle.then((listener) => listener.remove());
  };
}
