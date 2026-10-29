import type { Platform } from '../types/release';

const PATHS: Record<Platform, string> = {
  android:
    'M6 18a1 1 0 0 0 1 1h1v3a1.5 1.5 0 0 0 3 0v-3h2v3a1.5 1.5 0 0 0 3 0v-3h1a1 1 0 0 0 1-1V9H6zM3.5 9A1.5 1.5 0 0 0 2 10.5v5a1.5 1.5 0 0 0 3 0v-5A1.5 1.5 0 0 0 3.5 9m17 0a1.5 1.5 0 0 0-1.5 1.5v5a1.5 1.5 0 0 0 3 0v-5A1.5 1.5 0 0 0 20.5 9M6.2 8a6 6 0 0 1 11.6 0zm3.3-2.2a.7.7 0 1 0 0-1.4.7.7 0 0 0 0 1.4m5 0a.7.7 0 1 0 0-1.4.7.7 0 0 0 0 1.4',
  windows:
    'M3 5.5 10.5 4.4v7.1H3zm8.5-1.2L21 3v8.5h-9.5zM3 12.5h7.5v7.1L3 18.5zm8.5 0H21V21l-9.5-1.3z',
  macos:
    'M3 4h18a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1h-7v2h3v2H7v-2h3v-2H3a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1m1 2v9h16V6z',
  linux:
    'M3 4h18a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1m1 2v12h16V6zm2.3 2.3 4 3.2-4 3.2-1.1-1.4 2.2-1.8-2.2-1.8zM12 14h6v1.8h-6z',
  ios: 'M8 2h8a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2m0 2v14h8V4zm4 15.2a1 1 0 1 0 0 2 1 1 0 0 0 0-2',
};

export function PlatformIcon({ platform }: { platform: Platform }) {
  return (
    <svg
      className="platform-icon"
      viewBox="0 0 24 24"
      width="28"
      height="28"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
    >
      <path d={PATHS[platform]} fillRule="evenodd" />
    </svg>
  );
}
