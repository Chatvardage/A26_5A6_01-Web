import type { Platform } from '../types/release';

export interface NavigatorLike {
  userAgent?: string;
  maxTouchPoints?: number;
  userAgentData?: { platform?: string };
}

const fromHintPlatform = (hint: string): Platform | null => {
  switch (hint.toLowerCase()) {
    case 'android':
      return 'android';
    case 'windows':
      return 'windows';
    case 'macos':
      return 'macos';
    case 'linux':
    case 'chrome os':
      return 'linux';
    default:
      return null;
  }
};

export function detectPlatform(nav: NavigatorLike | undefined): Platform | null {
  if (!nav) return null;
  const userAgent = nav.userAgent ?? '';

  if (/iPhone|iPod|iPad/i.test(userAgent)) return 'ios';
  if (/Macintosh/i.test(userAgent) && (nav.maxTouchPoints ?? 0) > 1) return 'ios';

  const hint = nav.userAgentData?.platform;
  if (hint) {
    const detected = fromHintPlatform(hint);
    if (detected) return detected;
  }

  if (/Android/i.test(userAgent)) return 'android';
  if (/Windows/i.test(userAgent)) return 'windows';
  if (/Macintosh|Mac OS X/i.test(userAgent)) return 'macos';
  if (/Linux|X11|CrOS/i.test(userAgent)) return 'linux';
  return null;
}
