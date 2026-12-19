const DATE_ONLY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

const parseDateOnly = (
  dateString: string,
): { year: string; month: string; day: string } | null => {
  const match = DATE_ONLY_PATTERN.exec(dateString.trim());
  if (!match) return null;
  return { year: match[1], month: match[2], day: match[3] };
};

export const formatDate = (dateString?: string | null): string => {
  if (!dateString) return '';

  const parts = parseDateOnly(dateString);
  if (parts) {
    return `${parts.day}.${parts.month}.${parts.year}`;
  }

  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return dateString;

  return date.toLocaleDateString('uk-UA', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
};

export const formatSlashDate = (dateString?: string | null): string => {
  if (!dateString) return '';

  const parts = parseDateOnly(dateString);
  if (parts) {
    return `${parts.day}/${parts.month}/${parts.year}`;
  }

  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return dateString;

  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
};

export const formatSlashDateTime = (dateString?: string | null): string => {
  if (!dateString) return '';

  const parts = parseDateOnly(dateString);
  if (parts) {
    return `${parts.day}/${parts.month}/${parts.year}`;
  }

  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return dateString;

  const datePart = formatSlashDate(dateString);
  const timePart = date.toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  return `${datePart}, ${timePart}`;
};
