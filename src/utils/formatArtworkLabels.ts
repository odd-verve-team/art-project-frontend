import { CATEGORY_OPTIONS, MEDIUM_OPTIONS } from '@/constants/gallery';

const formatFallbackLabel = (value: string): string =>
  value.replace(/_/g, ' ').trim();

export const getMediumLabel = (medium: string): string => {
  const match = MEDIUM_OPTIONS.find((option) => option.value === medium);
  return match ? match.label : formatFallbackLabel(medium);
};

export const getCategoryLabel = (category: string): string => {
  const match = CATEGORY_OPTIONS.find((option) => option.value === category);
  return match ? match.label : formatFallbackLabel(category);
};
