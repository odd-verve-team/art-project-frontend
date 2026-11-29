import { http, HttpResponse, delay } from 'msw';

import { MOCK_ARTWORKS } from '../data/artworksData';
import { MOCK_ARTISTS_DETAILS } from '../data/artistsData';
import {
  MOCK_MODERATION_ARTISTS,
  MOCK_MODERATION_ARTWORKS,
} from '../data/moderationData';

import type {
  ArtistApplication,
  ModerationArtistDecisionResponse,
  ModerationArtistsResponse,
  ModerationArtworkDecisionResponse,
  ModerationArtworksResponse,
  ModerationCounts,
  ModerationDecisionRequest,
} from '@/types/moderation';
import type { Artwork } from '@/types/artwork';

const baseURL = import.meta.env.VITE_API_BASE_URL || '';

const getMockErrorStatus = (request: Request): number | null => {
  const requestError = new URL(request.url).searchParams.get('mock_error');
  const pageError =
    typeof window !== 'undefined'
      ? new URLSearchParams(window.location.search).get('mock_error')
      : null;

  const rawError = requestError || pageError;
  if (!rawError) return null;

  return Number(rawError) || 500;
};

const getArtworkCounts = (items: Artwork[]): ModerationCounts => ({
  all: items.length,
  pending: items.filter((item) => item.status === 'pending').length,
  approved: items.filter((item) => item.status === 'approved').length,
  rejected: items.filter((item) => item.status === 'rejected').length,
});

const getArtistCounts = (items: ArtistApplication[]): ModerationCounts => ({
  all: items.length,
  pending: items.filter((item) => item.application_status === 'pending').length,
  approved: items.filter((item) => item.application_status === 'approved')
    .length,
  rejected: items.filter((item) => item.application_status === 'rejected')
    .length,
});

const sortByCreatedAt = <T extends { created_at: string }>(
  items: T[],
  sort: string | null,
): T[] => {
  return [...items].sort((a, b) => {
    const diff =
      new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
    return sort === 'date_asc' ? diff : -diff;
  });
};

const registerApprovedArtist = (application: ArtistApplication) => {
  MOCK_ARTISTS_DETAILS[application.id] = {
    id: application.id,
    first_name: application.first_name,
    last_name: application.last_name,
    bio: application.bio,
    style: application.style,
    statement: application.statement,
    image_url: application.avatar_url,
    email: application.email,
    created_at: application.created_at,
    art_categories: [...application.art_categories],
    address: {
      country: application.address.country,
      city: application.address.city,
    },
    social_media: { ...application.social_media },
    artworks: [],
  };
};

MOCK_MODERATION_ARTISTS.filter(
  (item) => item.application_status === 'approved',
).forEach(registerApprovedArtist);

export const moderationHandlers = [
  // 1. GET /moderation/artworks/
  http.get(`${baseURL}/moderation/artworks/`, async ({ request }) => {
    const errorStatus = getMockErrorStatus(request);
    if (errorStatus) {
      return HttpResponse.json(
        { message: `Simulated error ${errorStatus}` },
        { status: errorStatus },
      );
    }

    await delay(300);

    const url = new URL(request.url);
    const status = url.searchParams.get('status');
    const sort = url.searchParams.get('sort') || 'date_desc';
    const page = Math.max(1, Number(url.searchParams.get('page')) || 1);
    const limit = Math.max(1, Number(url.searchParams.get('limit')) || 20);

    const counts = getArtworkCounts(MOCK_MODERATION_ARTWORKS);

    let filtered = [...MOCK_MODERATION_ARTWORKS];
    if (status && status !== 'all') {
      filtered = filtered.filter(
        (item) => item.status.toLowerCase() === status.toLowerCase(),
      );
    }

    const sorted = sortByCreatedAt(filtered, sort);
    const total = sorted.length;
    const totalPages = Math.ceil(total / limit) || 1;
    const offset = (page - 1) * limit;
    const paginatedData = sorted.slice(offset, offset + limit);

    const payload: ModerationArtworksResponse = {
      data: paginatedData,
      meta: { total, page, limit, totalPages },
      counts,
    };

    return HttpResponse.json(payload, { status: 200 });
  }),

  // 2. PATCH /moderation/artworks/:id/
  http.patch(
    `${baseURL}/moderation/artworks/:id/`,
    async ({ params, request }) => {
      const errorStatus = getMockErrorStatus(request);
      if (errorStatus) {
        return HttpResponse.json(
          { message: `Simulated error ${errorStatus}` },
          { status: errorStatus },
        );
      }

      await delay(350);

      const id = Number(params.id);
      const body = (await request.json()) as Partial<ModerationDecisionRequest>;

      if (body?.status !== 'approved' && body?.status !== 'rejected') {
        return HttpResponse.json(
          { message: 'Invalid status. Expected "approved" or "rejected".' },
          { status: 400 },
        );
      }

      const item = MOCK_MODERATION_ARTWORKS.find((art) => art.id === id);
      if (!item) {
        return HttpResponse.json(
          { message: 'Artwork not found in moderation queue' },
          { status: 404 },
        );
      }

      if (item.status !== 'pending') {
        return HttpResponse.json(
          { message: 'Artwork has already been moderated' },
          { status: 409 },
        );
      }

      item.status = body.status;

      if (body.status === 'approved') {
        const existingIndex = MOCK_ARTWORKS.findIndex(
          (art) => art.id === item.id,
        );
        if (existingIndex !== -1) {
          MOCK_ARTWORKS[existingIndex] = { ...item };
        } else {
          MOCK_ARTWORKS.unshift({ ...item });
        }
      }

      const payload: ModerationArtworkDecisionResponse = {
        data: { ...item },
        counts: getArtworkCounts(MOCK_MODERATION_ARTWORKS),
      };

      return HttpResponse.json(payload, { status: 200 });
    },
  ),

  // 3. GET /moderation/artist-applications/
  http.get(
    `${baseURL}/moderation/artist-applications/`,
    async ({ request }) => {
      const errorStatus = getMockErrorStatus(request);
      if (errorStatus) {
        return HttpResponse.json(
          { message: `Simulated error ${errorStatus}` },
          { status: errorStatus },
        );
      }

      await delay(300);

      const url = new URL(request.url);
      const status = url.searchParams.get('status');
      const sort = url.searchParams.get('sort') || 'date_desc';
      const page = Math.max(1, Number(url.searchParams.get('page')) || 1);
      const limit = Math.max(1, Number(url.searchParams.get('limit')) || 20);

      const counts = getArtistCounts(MOCK_MODERATION_ARTISTS);

      let filtered = [...MOCK_MODERATION_ARTISTS];
      if (status && status !== 'all') {
        filtered = filtered.filter(
          (item) =>
            item.application_status.toLowerCase() === status.toLowerCase(),
        );
      }

      const sorted = sortByCreatedAt(filtered, sort);
      const total = sorted.length;
      const totalPages = Math.ceil(total / limit) || 1;
      const offset = (page - 1) * limit;
      const paginatedData = sorted.slice(offset, offset + limit);

      const payload: ModerationArtistsResponse = {
        data: paginatedData,
        meta: { total, page, limit, totalPages },
        counts,
      };

      return HttpResponse.json(payload, { status: 200 });
    },
  ),

  // 4. PATCH /moderation/artist-applications/:id/
  http.patch(
    `${baseURL}/moderation/artist-applications/:id/`,
    async ({ params, request }) => {
      const errorStatus = getMockErrorStatus(request);
      if (errorStatus) {
        return HttpResponse.json(
          { message: `Simulated error ${errorStatus}` },
          { status: errorStatus },
        );
      }

      await delay(350);

      const id = Number(params.id);
      const body = (await request.json()) as Partial<ModerationDecisionRequest>;

      if (body?.status !== 'approved' && body?.status !== 'rejected') {
        return HttpResponse.json(
          { message: 'Invalid status. Expected "approved" or "rejected".' },
          { status: 400 },
        );
      }

      const application = MOCK_MODERATION_ARTISTS.find(
        (item) => item.id === id,
      );
      if (!application) {
        return HttpResponse.json(
          { message: 'Artist application not found' },
          { status: 404 },
        );
      }

      if (application.application_status !== 'pending') {
        return HttpResponse.json(
          { message: 'Artist application has already been moderated' },
          { status: 409 },
        );
      }

      application.application_status = body.status;

      if (body.status === 'approved') {
        registerApprovedArtist(application);
      }

      const payload: ModerationArtistDecisionResponse = {
        data: { ...application },
        counts: getArtistCounts(MOCK_MODERATION_ARTISTS),
      };

      return HttpResponse.json(payload, { status: 200 });
    },
  ),
];
