const raw = import.meta.env;

const DEFAULT_PUBLIC_DATA_URL = 'https://raw.githubusercontent.com/aaaa65408/INSURE-AI/main/data';

/** Public settings only. The app needs none of them to start: every value has a working default. */
export const env = {
  appName: raw.VITE_APP_NAME || 'INSURE AI',
  /** Folder of public product data on GitHub. `off` keeps the app on the copy shipped inside it. */
  publicDataUrl:
    raw.VITE_PUBLIC_DATA_URL === 'off' ? '' : (raw.VITE_PUBLIC_DATA_URL || DEFAULT_PUBLIC_DATA_URL).trim().replace(/\/+$/, ''),
} as const;
