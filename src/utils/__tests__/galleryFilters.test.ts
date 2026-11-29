import { describe, it, expect } from 'vitest';
import { formatGalleryParams } from '@/utils/galleryFilters';
import {
  DEFAULT_FILTERS,
  DEFAULT_LIMIT,
  DEFAULT_PAGE,
  FILTER_LIMITS,
} from '@/constants/gallery';

describe('formatGalleryParams', () => {
  it('returns default pagination and status when using default filters', () => {
    expect(formatGalleryParams(DEFAULT_FILTERS)).toEqual({
      page: DEFAULT_PAGE,
      limit: DEFAULT_LIMIT,
      status: 'approved',
    });
  });

  it('falls back to all status options when status filter array is empty', () => {
    const params = formatGalleryParams({
      ...DEFAULT_FILTERS,
      status: [],
    });

    expect(params.status).toBe('approved,sold');
  });

  it('serializes multi-select arrays, numeric caps, sort, and custom pagination', () => {
    const params = formatGalleryParams(
      {
        category: ['landscape', 'pop_art'],
        medium: ['oil', 'acrylic'],
        size: ['30x40'],
        status: ['approved', 'sold'],
        maxPrice: 25000,
        maxYear: 2020,
      },
      'price_desc',
      3,
      24,
    );

    expect(params).toEqual({
      page: 3,
      limit: 24,
      sort: 'price_desc',
      category: 'landscape,pop_art',
      medium: 'oil,acrylic',
      size: '30x40',
      status: 'approved,sold',
      price_lte: 25000,
      year_lte: 2020,
    });
  });

  it('omits price_lte and year_lte when set to maximum filter limits', () => {
    const params = formatGalleryParams({
      ...DEFAULT_FILTERS,
      maxPrice: FILTER_LIMITS.MAX_PRICE,
      maxYear: FILTER_LIMITS.MAX_YEAR,
    });

    expect(params.price_lte).toBeUndefined();
    expect(params.year_lte).toBeUndefined();
  });
});
