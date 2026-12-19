import { describe, it, expect } from 'vitest';
import {
  formatDate,
  formatSlashDate,
  formatSlashDateTime,
} from '@/utils/formatDate';

describe('formatDate helpers', () => {
  it('formats YYYY-MM-DD strings without UTC timezone shifting or fake times', () => {
    expect(formatDate('2026-12-19')).toBe('19.12.2026');
    expect(formatSlashDate('2026-12-19')).toBe('19/12/2026');
    expect(formatSlashDateTime('2026-12-19')).toBe('19/12/2026');
  });

  it('returns empty strings for nullish or empty input', () => {
    expect(formatDate(null)).toBe('');
    expect(formatSlashDate(undefined)).toBe('');
    expect(formatSlashDateTime('')).toBe('');
  });

  it('preserves full ISO timestamp formatting with time component', () => {
    const formatted = formatSlashDateTime('2026-11-26T14:32:00Z');
    expect(formatted).toMatch(/^\d{2}\/\d{2}\/2026, \d{2}:\d{2}$/);
  });

  it('returns raw invalid date strings unchanged', () => {
    expect(formatDate('not-a-date')).toBe('not-a-date');
    expect(formatSlashDate('invalid')).toBe('invalid');
  });
});
