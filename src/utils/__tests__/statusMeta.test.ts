import { describe, it, expect } from 'vitest';
import { getArtworkStatusMeta } from '@/utils/getArtworkStatusMeta';
import { getModerationStatusMeta } from '@/utils/getModerationStatusMeta';

describe('getArtworkStatusMeta', () => {
  it('maps artwork statuses case-insensitively', () => {
    expect(getArtworkStatusMeta('pending')).toEqual({
      bg: 'bg-[#000000]/15',
      label: 'MODERATION',
      icon: '◷',
    });
    expect(getArtworkStatusMeta('REJECTED')).toEqual({
      bg: 'bg-[#FF0000]/15',
      label: 'REJECTED',
      icon: '✕',
    });
    expect(getArtworkStatusMeta('sold')).toEqual({
      bg: 'bg-[#22c55e]/15',
      label: 'SOLD',
      icon: '●',
    });
    expect(getArtworkStatusMeta('approved')).toEqual({
      bg: 'bg-transparent',
      label: 'APPROVED',
      icon: '✓',
    });
  });

  it('falls back to APPROVED metadata for unknown statuses', () => {
    expect(getArtworkStatusMeta('unknown')).toEqual({
      bg: 'bg-transparent',
      label: 'APPROVED',
      icon: '✓',
    });
  });
});

describe('getModerationStatusMeta', () => {
  it('maps moderation statuses case-insensitively', () => {
    expect(getModerationStatusMeta('approved')).toEqual({
      bg: 'bg-[#22c55e]/15',
      label: 'APPROVED',
      icon: '✓',
    });
    expect(getModerationStatusMeta('REJECTED')).toEqual({
      bg: 'bg-[#FF0000]/15',
      label: 'REJECTED',
      icon: '✕',
    });
    expect(getModerationStatusMeta('pending')).toEqual({
      bg: 'bg-transparent',
      label: 'NEW',
      icon: '•',
    });
  });

  it('falls back to NEW metadata for unknown moderation statuses', () => {
    expect(getModerationStatusMeta('other')).toEqual({
      bg: 'bg-transparent',
      label: 'NEW',
      icon: '•',
    });
  });
});
