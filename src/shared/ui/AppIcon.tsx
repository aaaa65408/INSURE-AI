import appIconUrl from '@shared/assets/app-icon.jpg';

interface AppIconProps {
  size?: number;
  radius?: number;
  /** Empty alt when the icon sits next to the visible app or assistant name. */
  alt?: string;
}

/** The robot-cat app icon: used only as the app logo and the AI assistant avatar. */
export function AppIcon({ size = 36, radius = 10, alt = '' }: AppIconProps) {
  return (
    <img
      className="app-icon"
      src={appIconUrl}
      alt={alt}
      width={size}
      height={size}
      style={{ width: size, height: size, borderRadius: radius }}
    />
  );
}
