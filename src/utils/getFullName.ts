export const getFullName = (
  firstName: string | null | undefined,
  lastName: string | null | undefined,
  fallback = 'Unknown artist',
): string => {
  const name = [firstName?.trim(), lastName?.trim()].filter(Boolean).join(' ');

  return name || fallback;
};

export const parseFullName = (
  rawName: string,
): { first_name: string; last_name: string } | null => {
  const normalized = rawName.trim().replace(/\s+/g, ' ');
  if (!normalized) return null;

  const parts = normalized.split(' ');
  if (parts.length < 2) return null;

  return {
    first_name: parts[0],
    last_name: parts.slice(1).join(' '),
  };
};
