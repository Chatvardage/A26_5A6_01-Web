import { useState } from 'react';
import { detectPlatform } from '../lib/detectPlatform';
import type { Platform } from '../types/release';

export function useDetectedPlatform(): Platform | null {
  const [platform] = useState<Platform | null>(() =>
    typeof navigator === 'undefined' ? null : detectPlatform(navigator),
  );
  return platform;
}
