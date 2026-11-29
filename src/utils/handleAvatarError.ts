import type { SyntheticEvent } from 'react';
import { DEFAULT_AVATAR, FALLBACK_AVATAR_DATA_URI } from '@/constants/common';

export const handleAvatarError = (e: SyntheticEvent<HTMLImageElement>) => {
  const img = e.currentTarget;

  if (img.dataset.fallbackStage === 'final') {
    img.onerror = null;
    return;
  }

  if (img.dataset.fallbackStage !== 'default' && img.src !== DEFAULT_AVATAR) {
    img.dataset.fallbackStage = 'default';
    img.src = DEFAULT_AVATAR;
    return;
  }

  img.dataset.fallbackStage = 'final';
  img.onerror = null;
  img.src = FALLBACK_AVATAR_DATA_URI;
};
