import { describe, it, expect } from 'vitest';
import {
  formatE164Phone,
  parseE164Phone,
  sanitizePhoneDigits,
  validateE164Phone,
} from '@/utils/phone';

describe('phone utilities', () => {
  it('parses E.164 numbers by matching longest country dial code', () => {
    expect(parseE164Phone('+380 50 123 45 67')).toEqual({
      dialCode: '+380',
      nationalNumber: '501234567',
    });

    expect(parseE164Phone('+48501234567')).toEqual({
      dialCode: '+48',
      nationalNumber: '501234567',
    });

    expect(parseE164Phone('')).toEqual({
      dialCode: '+380',
      nationalNumber: '',
    });
  });

  it('formats clean E.164 phone numbers and enforces max 15-char length', () => {
    expect(formatE164Phone('+380', '50 123-4567')).toBe('+380501234567');
    expect(formatE164Phone('+380', '')).toBe('');

    const capped = formatE164Phone('+48', '123456789012345');
    expect(capped).toBe('+48123456789012');
    expect(capped.length).toBe(15);
  });

  it('sanitizes non-digits and validates E.164 bounds', () => {
    expect(sanitizePhoneDigits('a1b2-34', 4)).toBe('1234');
    expect(validateE164Phone('')).toBe(true);
    expect(validateE164Phone('+380501234567')).toBe(true);
    expect(validateE164Phone('+48123456789012')).toBe(true);
    expect(validateE164Phone('+481234567890123')).toBe(false);
    expect(validateE164Phone('380501234567')).toBe(false);
  });
});
