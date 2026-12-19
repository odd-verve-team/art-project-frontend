import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { Artwork } from '@/types/artwork';
import type { ArtistApplication } from '@/types/moderation';

vi.mock('@/services/api', () => ({
  moderationApi: {
    getArtworks: vi.fn(),
    getArtistApplications: vi.fn(),
    moderateArtwork: vi.fn(),
    moderateArtistApplication: vi.fn(),
  },
}));

import { moderationApi } from '@/services/api';
import { useAuthStore } from '@/store/useAuthStore';
import { useModerationStore } from '@/store/useModerationStore';

const artworksFixture: Artwork[] = [
  {
    id: 1,
    title: 'Pending Piece',
    image_url: 'https://example.com/1.jpg',
    image_width: 600,
    image_height: 800,
    painting_width: 60,
    painting_height: 80,
    price: '1200.00',
    artist: { id: 10, first_name: 'Elena', last_name: 'Koval', avatar_url: null },
    description: 'Pending artwork',
    category: 'landscape',
    status: 'pending',
    is_featured: false,
    created_at: '2026-12-01',
    year: 2026,
    medium: 'oil',
  },
  {
    id: 2,
    title: 'Approved Piece',
    image_url: 'https://example.com/2.jpg',
    image_width: 600,
    image_height: 800,
    painting_width: 60,
    painting_height: 80,
    price: '1500.00',
    artist: { id: 10, first_name: 'Elena', last_name: 'Koval', avatar_url: null },
    description: 'Approved artwork',
    category: 'modern',
    status: 'approved',
    is_featured: false,
    created_at: '2026-12-10',
    year: 2026,
    medium: 'acrylic',
  },
];

const artistsFixture: ArtistApplication[] = [
  {
    id: 20,
    first_name: 'Mark',
    last_name: 'Sokol',
    email: 'mark@example.com',
    phone_number: '+380501112233',
    avatar_url: null,
    address: { country: 'Ukraine', city: 'Lviv', postal_code: '79000' },
    bio: 'Bio',
    statement: 'Statement',
    style: 'Abstract',
    art_categories: ['modern'],
    social_media: { instagram: null, twitter: null, telegram: null, facebook: null },
    application_status: 'pending',
    created_at: '2026-12-05',
  },
];

describe('useModerationStore in-memory filtering', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useAuthStore.setState({
      accessToken: 'jwt',
      refreshToken: 'refresh',
      user: {
        id: 99,
        email: 'admin@example.com',
        role: 'admin',
        application_status: null,
        artworks_limit: 5,
      },
      isAuthenticated: true,
    });
    useModerationStore.getState().clearModeration();
  });

  it('caches initial fetch and filters/sorts/switches tabs with zero extra API calls', async () => {
    vi.mocked(moderationApi.getArtworks).mockResolvedValueOnce({
      data: artworksFixture,
      meta: { total: 2, page: 1, limit: 50, totalPages: 1 },
      counts: { all: 2, pending: 1, approved: 1, rejected: 0 },
    });
    vi.mocked(moderationApi.getArtistApplications).mockResolvedValueOnce({
      data: artistsFixture,
      meta: { total: 1, page: 1, limit: 50, totalPages: 1 },
      counts: { all: 1, pending: 1, approved: 0, rejected: 0 },
    });

    await useModerationStore.getState().initModeration();
    expect(moderationApi.getArtworks).toHaveBeenCalledTimes(1);
    expect(moderationApi.getArtistApplications).toHaveBeenCalledTimes(1);

    // Calling initModeration again without force reuses cache
    await useModerationStore.getState().initModeration();
    expect(moderationApi.getArtworks).toHaveBeenCalledTimes(1);

    // Filter, sort, and tab switch happen synchronously in memory
    useModerationStore.getState().setStatusFilter('pending');
    expect(useModerationStore.getState().artworks.map((a) => a.id)).toEqual([1]);

    useModerationStore.getState().setStatusFilter('all');
    useModerationStore.getState().setSort('date_asc');
    expect(useModerationStore.getState().artworks.map((a) => a.id)).toEqual([1, 2]);

    useModerationStore.getState().setActiveTab('artists');
    expect(useModerationStore.getState().artistApplications.map((a) => a.id)).toEqual([20]);

    expect(moderationApi.getArtworks).toHaveBeenCalledTimes(1);
    expect(moderationApi.getArtistApplications).toHaveBeenCalledTimes(1);

    // Manual refresh forces fresh API fetch
    vi.mocked(moderationApi.getArtworks).mockResolvedValueOnce({
      data: artworksFixture,
      meta: { total: 2, page: 1, limit: 50, totalPages: 1 },
      counts: { all: 2, pending: 1, approved: 1, rejected: 0 },
    });
    vi.mocked(moderationApi.getArtistApplications).mockResolvedValueOnce({
      data: artistsFixture,
      meta: { total: 1, page: 1, limit: 50, totalPages: 1 },
      counts: { all: 1, pending: 1, approved: 0, rejected: 0 },
    });

    await useModerationStore.getState().refreshModeration();
    expect(moderationApi.getArtworks).toHaveBeenCalledTimes(2);
    expect(moderationApi.getArtistApplications).toHaveBeenCalledTimes(2);
  });

  it('updates both cached and visible queues after moderation decision', async () => {
    vi.mocked(moderationApi.getArtworks).mockResolvedValueOnce({
      data: artworksFixture,
      meta: { total: 2, page: 1, limit: 50, totalPages: 1 },
      counts: { all: 2, pending: 1, approved: 1, rejected: 0 },
    });
    vi.mocked(moderationApi.getArtistApplications).mockResolvedValueOnce({
      data: artistsFixture,
      meta: { total: 1, page: 1, limit: 50, totalPages: 1 },
      counts: { all: 1, pending: 1, approved: 0, rejected: 0 },
    });

    await useModerationStore.getState().initModeration();
    useModerationStore.getState().setStatusFilter('pending');

    vi.mocked(moderationApi.moderateArtwork).mockResolvedValueOnce({
      data: { ...artworksFixture[0], status: 'approved' },
      counts: { all: 2, pending: 0, approved: 2, rejected: 0 },
    });

    const ok = await useModerationStore
      .getState()
      .approveOrRejectArtwork(1, 'approved');
    expect(ok).toBe(true);
    expect(useModerationStore.getState().artworks).toHaveLength(0);

    useModerationStore.getState().setStatusFilter('approved');
    expect(useModerationStore.getState().artworks.map((a) => a.id)).toEqual([2, 1]);
  });
});
