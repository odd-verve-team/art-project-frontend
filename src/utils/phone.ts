import {
  COUNTRY_DIAL_CODES,
  DEFAULT_DIAL_CODE,
  MAX_PHONE_LENGTH,
} from '@/constants/profile';

const SORTED_DIAL_CODES = [...COUNTRY_DIAL_CODES].sort(
  (a, b) => b.dialCode.length - a.dialCode.length,
);

export const sanitizePhoneDigits = (value: string, maxDigits: number): string =>
  value.replace(/\D/g, '').slice(0, Math.max(0, maxDigits));

export const parseE164Phone = (
  phone: string | null | undefined,
  fallbackDialCode: string = DEFAULT_DIAL_CODE,
): { dialCode: string; nationalNumber: string } => {
  const normalized = (phone || '').replace(/[^\d+]/g, '');
  if (!normalized) {
    return { dialCode: fallbackDialCode, nationalNumber: '' };
  }

  if (normalized.startsWith('+')) {
    const matched = SORTED_DIAL_CODES.find((item) =>
      normalized.startsWith(item.dialCode),
    );
    if (matched) {
      const maxLocalDigits = MAX_PHONE_LENGTH - matched.dialCode.length;
      return {
        dialCode: matched.dialCode,
        nationalNumber: sanitizePhoneDigits(
          normalized.slice(matched.dialCode.length),
          maxLocalDigits,
        ),
      };
    }
  }

  const maxLocalDigits = MAX_PHONE_LENGTH - fallbackDialCode.length;
  return {
    dialCode: fallbackDialCode,
    nationalNumber: sanitizePhoneDigits(normalized, maxLocalDigits),
  };
};

export const formatE164Phone = (
  dialCode: string,
  nationalNumber: string,
): string => {
  const maxLocalDigits = MAX_PHONE_LENGTH - dialCode.length;
  const cleanDigits = sanitizePhoneDigits(nationalNumber, maxLocalDigits);
  if (!cleanDigits) return '';

  return `${dialCode}${cleanDigits}`;
};

export const validateE164Phone = (phone: string): boolean => {
  if (!phone) return true;
  return /^\+[1-9]\d{5,13}$/.test(phone) && phone.length <= MAX_PHONE_LENGTH;
};
