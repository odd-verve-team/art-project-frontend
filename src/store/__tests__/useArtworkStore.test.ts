import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { Artwork, ArtworkDetail, ArtworksResponse } from '@/types/artwork';
import { DEFAULT_FILTERS } from '@/constants/gallery';

vi.mock('@/services/api', () => ({
  artworksApi: {
    getAll: vi.fn(),
    getById: vi.fn(),
    search: vi.fn(),
  },
}));

import { artworksApi } from '@/services/api';
import { useArtworkStore } from '@/store/useArtworkStore';

const sampleArtwork: Artwork = {
  id: 1,
  title: 'Shadow of Stillness',
  image_url: 'https://example.com/art.jpg',
  image_width: 80,
  image_height: 100,
  painting_width: 80,
  painting_height: 100,
  price: '1200.00',
  artist: {
    id: 10,
    first_name: 'Mary',
    last_name: 'Jayn',
    avatar_url: null,
  },
  description: 'Test description',
  category: 'landscape',
  status: 'approved',
  is_featured: true,
  created_at: '2026-10-12T14:30:00Z',
  year: 2025,
  medium: 'oil',
};

const sampleArtworkDetail: ArtworkDetail = {
  ...sampleArtwork,
  artist: {
    ...sampleArtwork.artist,
    bio: 'Contemporary artist bio',
    art_categories: ['landscape', 'modern'],
  },
};

describe('useArtworkStore', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useArtworkStore.setState({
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
    });
  });

  it('loads and appends gallery artworks without touching featured or detail errors', async () => {
    const page1: ArtworksResponse = {
      data: [sampleArtwork],
      meta: { total: 2, page: 1, limit: 1, totalPages: 2 },
    };
    const page2: ArtworksResponse = {
      data: [{ ...sampleArtwork, id: 2, title: 'Echoes' }],
      meta: { total: 2, page: 2, limit: 1, totalPages: 2 },
    };

    vi.mocked(artworksApi.getAll)
      .mockResolvedValueOnce(page1)
      .mockResolvedValueOnce(page2);

    await useArtworkStore.getState().fetchGalleryArtworks({ page: 1 }, false);
    expect(useArtworkStore.getState().galleryArtworks).toHaveLength(1);
    expect(useArtworkStore.getState().isGalleryLoading).toBe(false);

    await useArtworkStore.getState().fetchGalleryArtworks({ page: 2 }, true);
    expect(useArtworkStore.getState().galleryArtworks).toHaveLength(2);
    expect(useArtworkStore.getState().galleryError).toBeNull();
  });

  it('isolates featured errors from gallery state', async () => {
    useArtworkStore.setState({ galleryArtworks: [sampleArtwork] });
    vi.mocked(artworksApi.getAll).mockRejectedValueOnce(
      new Error('Featured endpoint failed'),
    );

    await useArtworkStore.getState().fetchFeaturedArtworks();

    const state = useArtworkStore.getState();
    expect(state.featuredError).toBe('Featured endpoint failed');
    expect(state.isFeaturedLoading).toBe(false);
    expect(state.galleryError).toBeNull();
    expect(state.galleryArtworks).toHaveLength(1);
  });

  it('loads full ArtworkDetail including author bio and categories', async () => {
    vi.mocked(artworksApi.getById).mockResolvedValueOnce(sampleArtworkDetail);

    await useArtworkStore.getState().fetchArtworkById(1);

    const state = useArtworkStore.getState();
    expect(state.currentArtwork).toEqual(sampleArtworkDetail);
    expect(state.currentArtwork?.artist.bio).toBe('Contemporary artist bio');
    expect(state.isDetailLoading).toBe(false);
    expect(state.detailError).toBeNull();
  });
});
