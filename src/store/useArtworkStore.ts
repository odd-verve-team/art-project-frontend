import { create } from 'zustand';

import { artworksApi, type GetArtworksParams } from '@/services/api';

import type {
  Artwork,
  ArtworkDetail,
  ArtworkSort,
  PaginationMeta,
} from '@/types/artwork';
import type { GalleryFilterState } from '@/types/gallery';
import { DEFAULT_FILTERS } from '@/constants/gallery';

interface ArtworkState {
  galleryArtworks: Artwork[];
  featuredArtworks: Artwork[];
  currentArtwork: ArtworkDetail | null;
  meta: PaginationMeta | null;
  filters: GalleryFilterState;
  sort?: ArtworkSort;
  isGalleryLoading: boolean;
  galleryError: string | null;
  isFeaturedLoading: boolean;
  featuredError: string | null;
  isDetailLoading: boolean;
  detailError: string | null;
}

const initialState: ArtworkState = {
  galleryArtworks: [],
  featuredArtworks: [],
  currentArtwork: null,
  meta: null,
  filters: DEFAULT_FILTERS,
  sort: undefined,
  isGalleryLoading: false,
  galleryError: null,
  isFeaturedLoading: false,
  featuredError: null,
  isDetailLoading: false,
  detailError: null,
};

interface ArtworkActions {
  fetchGalleryArtworks: (
    params?: GetArtworksParams,
    append?: boolean,
  ) => Promise<void>;
  fetchFeaturedArtworks: () => Promise<void>;
  fetchArtworkById: (id: number) => Promise<void>;
  clearCurrentArtwork: () => void;
  markArtworkSoldInCache: (id: number) => void;
  removeArtworkFromCache: (id: number) => void;
  setFilters: (filters: GalleryFilterState) => void;
  setSort: (sort?: ArtworkSort) => void;
  clearError: () => void;
}

let latestGalleryFetchId = 0;
let latestDetailFetchId = 0;

export const useArtworkStore = create<ArtworkState & ArtworkActions>(
  (set) => ({
    ...initialState,

    fetchGalleryArtworks: async (params, append = false) => {
      const fetchId = ++latestGalleryFetchId;
      set({ isGalleryLoading: true, galleryError: null });

      try {
        const response = await artworksApi.getAll(params);
        if (fetchId !== latestGalleryFetchId) return;

        set((state) => ({
          galleryArtworks: append
            ? [...state.galleryArtworks, ...response.data]
            : response.data,
          meta: response.meta,
        }));
      } catch (error) {
        if (fetchId !== latestGalleryFetchId) return;

        const errorMessage =
          error instanceof Error
            ? error.message
            : 'Failed to load gallery pictures';

        set((state) => ({
          galleryArtworks: append ? state.galleryArtworks : [],
          meta: append ? state.meta : null,
          galleryError: errorMessage,
        }));
      } finally {
        if (fetchId === latestGalleryFetchId) {
          set({ isGalleryLoading: false });
        }
      }
    },

    fetchFeaturedArtworks: async () => {
      set({ isFeaturedLoading: true, featuredError: null });

      try {
        const response = await artworksApi.getAll({ is_featured: true });
        set({ featuredArtworks: response.data });
      } catch (error) {
        const errorMessage =
          error instanceof Error
            ? error.message
            : 'Failed to load featured pictures';
        set({ featuredError: errorMessage });
      } finally {
        set({ isFeaturedLoading: false });
      }
    },

    fetchArtworkById: async (id) => {
      const fetchId = ++latestDetailFetchId;
      set({ isDetailLoading: true, detailError: null, currentArtwork: null });

      try {
        const artwork = await artworksApi.getById(id);
        if (fetchId !== latestDetailFetchId) return;

        set({ currentArtwork: artwork });
      } catch (error) {
        if (fetchId !== latestDetailFetchId) return;

        const errorMessage =
          error instanceof Error
            ? error.message
            : 'Failed to load artwork details';
        set({ currentArtwork: null, detailError: errorMessage });
      } finally {
        if (fetchId === latestDetailFetchId) {
          set({ isDetailLoading: false });
        }
      }
    },

    clearCurrentArtwork: () => {
      latestDetailFetchId += 1;
      set({ currentArtwork: null, detailError: null, isDetailLoading: false });
    },
    markArtworkSoldInCache: (id) =>
      set((state) => ({
        galleryArtworks: state.galleryArtworks.map((art) =>
          art.id === id ? { ...art, status: 'sold' } : art,
        ),
        featuredArtworks: state.featuredArtworks.map((art) =>
          art.id === id ? { ...art, status: 'sold' } : art,
        ),
        currentArtwork:
          state.currentArtwork?.id === id
            ? { ...state.currentArtwork, status: 'sold' }
            : state.currentArtwork,
      })),
    removeArtworkFromCache: (id) =>
      set((state) => ({
        galleryArtworks: state.galleryArtworks.filter((art) => art.id !== id),
        featuredArtworks: state.featuredArtworks.filter((art) => art.id !== id),
        currentArtwork:
          state.currentArtwork?.id === id ? null : state.currentArtwork,
      })),
    setFilters: (filters) => set({ filters }),
    setSort: (sort) => set({ sort }),
    clearError: () =>
      set({ galleryError: null, featuredError: null, detailError: null }),
  }),
);
