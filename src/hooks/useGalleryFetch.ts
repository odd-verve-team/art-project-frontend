import { useCallback, useEffect, useRef } from 'react';

import { useArtworkStore } from '@/store/useArtworkStore';
import { formatGalleryParams } from '@/utils/galleryFilters';
import { DEFAULT_PAGE } from '@/constants/gallery';

/**
 * Synchronizes gallery artworks with active store filters, sort order, and pagination.
 * Preserves cached gallery results across route transitions until filters or sort change.
 */
export const useGalleryFetch = () => {
  const galleryArtworks = useArtworkStore((state) => state.galleryArtworks);
  const fetchGalleryArtworks = useArtworkStore(
    (state) => state.fetchGalleryArtworks,
  );
  const filters = useArtworkStore((state) => state.filters);
  const sort = useArtworkStore((state) => state.sort);
  const meta = useArtworkStore((state) => state.meta);
  const isLoading = useArtworkStore((state) => state.isGalleryLoading);
  const error = useArtworkStore((state) => state.galleryError);

  const isFirstRender = useRef(true);
  const prevFilters = useRef(filters);
  const prevSort = useRef(sort);
  const initialCount = useRef(galleryArtworks.length);

  useEffect(() => {
    const isFilterChanged =
      prevFilters.current !== filters || prevSort.current !== sort;

    if (isFirstRender.current) {
      isFirstRender.current = false;
      if (initialCount.current > 0) return;
    } else if (!isFilterChanged) {
      return;
    }

    prevFilters.current = filters;
    prevSort.current = sort;

    const params = formatGalleryParams(filters, sort, DEFAULT_PAGE);
    void fetchGalleryArtworks(params, false);
  }, [filters, sort, fetchGalleryArtworks]);

  const loadMore = useCallback(() => {
    if (!meta || meta.page >= meta.totalPages || isLoading) return;

    const params = formatGalleryParams(filters, sort, meta.page + 1);
    void fetchGalleryArtworks(params, true);
  }, [meta, isLoading, filters, sort, fetchGalleryArtworks]);

  const retry = useCallback(() => {
    const params = formatGalleryParams(filters, sort, DEFAULT_PAGE);
    void fetchGalleryArtworks(params, false);
  }, [filters, sort, fetchGalleryArtworks]);

  return {
    galleryArtworks,
    filters,
    sort,
    meta,
    isLoading,
    error,
    loadMore,
    retry,
  };
};
