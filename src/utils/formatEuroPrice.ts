export const formatEuroPrice = (price?: string | number | null): string => {
  if (price === null || price === undefined || price === '') return '';

  const numericPrice = typeof price === 'number' ? price : Number(price);
  if (Number.isNaN(numericPrice)) return String(price);

  const formatted = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })
    .format(numericPrice)
    .replace(/,/g, ' ');
  
  return `€ ${formatted}`;
};