import { http, HttpResponse, delay } from 'msw';
import {
  mockUserProfile,
  updateMockUserProfile,
  MOCK_ARTISTS_DETAILS,
} from '../data/artistsData';
import { MOCK_ARTWORKS } from '../data/artworksData';
import { MOCK_PROFILE_ARTWORKS } from '../data/profileData';
import {
  MOCK_MODERATION_ARTWORKS,
  addArtworkToModerationQueue,
} from '../data/moderationData';
import { getMockErrorStatus } from '../utils/mockError';
import type { Artwork } from '@/types/artwork';

const baseURL = import.meta.env.VITE_API_BASE_URL || '';

let artistArtworks = [...MOCK_PROFILE_ARTWORKS];

const fileToDataUrl = async (file: File): Promise<string> => {
  const buffer = await file.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  let binary = '';

  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }

  const mimeType = file.type || 'image/jpeg';
  return `data:${mimeType};base64,${btoa(binary)}`;
};

const parseProfilePatchBody = async (
  request: Request,
): Promise<Record<string, unknown>> => {
  const contentType = request.headers.get('content-type') || '';

  if (!contentType.includes('multipart/form-data')) {
    return (await request.json()) as Record<string, unknown>;
  }

  const formData = await request.formData();
  const parsed: Record<string, unknown> = {};

  const scalarKeys = [
    'first_name',
    'last_name',
    'phone_number',
    'bio',
    'style',
    'statement',
  ];

  for (const key of scalarKeys) {
    const val = formData.get(key);
    if (typeof val === 'string') {
      parsed[key] = val;
    }
  }

  const jsonKeys = ['address', 'social_media', 'art_categories'];
  for (const key of jsonKeys) {
    const raw = formData.get(key);
    if (typeof raw === 'string' && raw.trim()) {
      try {
        parsed[key] = JSON.parse(raw);
      } catch {
        // Ignore malformed JSON in mock request
      }
    }
  }

  const avatarEntry = formData.get('avatar_url');
  if (avatarEntry instanceof File && avatarEntry.size > 0) {
    parsed.avatar_url = await fileToDataUrl(avatarEntry);
  }

  return parsed;
};

export const artistsHandlers = [
  http.get(`${baseURL}/users/profile/`, async ({ request }) => {
    const errorStatus = getMockErrorStatus(request);
    if (errorStatus) {
      return HttpResponse.json(
        { message: `Simulated error ${errorStatus}` },
        { status: errorStatus },
      );
    }

    await delay(300);
    return HttpResponse.json(mockUserProfile, { status: 200 });
  }),

  http.patch(`${baseURL}/users/profile/`, async ({ request }) => {
    const errorStatus = getMockErrorStatus(request);
    if (errorStatus) {
      return HttpResponse.json(
        { message: `Simulated error ${errorStatus}` },
        { status: errorStatus },
      );
    }

    await delay(400);
    const body = await parseProfilePatchBody(request);
    const updated = updateMockUserProfile(body);
    return HttpResponse.json(updated, { status: 200 });
  }),

  http.get(`${baseURL}/artists/profile/`, async ({ request }) => {
    const errorStatus = getMockErrorStatus(request);
    if (errorStatus) {
      return HttpResponse.json(
        { message: `Simulated error ${errorStatus}` },
        { status: errorStatus },
      );
    }

    await delay(300);
    const artistInfo = MOCK_ARTISTS_DETAILS[10];
    return HttpResponse.json(
      {
        ...artistInfo,
        email: mockUserProfile.email,
        phone_number: mockUserProfile.phone_number,
        avatar_url: artistInfo.image_url,
        artworks_limit: mockUserProfile.artworks_limit ?? 5,
      },
      { status: 200 },
    );
  }),

  http.patch(`${baseURL}/artists/profile/`, async ({ request }) => {
    const errorStatus = getMockErrorStatus(request);
    if (errorStatus) {
      return HttpResponse.json(
        { message: `Simulated error ${errorStatus}` },
        { status: errorStatus },
      );
    }

    await delay(400);
    const body = await parseProfilePatchBody(request);

    const artistInfo = MOCK_ARTISTS_DETAILS[10];
    if (typeof body.avatar_url === 'string') {
      artistInfo.image_url = body.avatar_url;
    }
    if (typeof body.first_name === 'string') {
      artistInfo.first_name = body.first_name;
    }
    if (typeof body.last_name === 'string') {
      artistInfo.last_name = body.last_name;
    }
    if (typeof body.bio === 'string') {
      artistInfo.bio = body.bio;
    }
    if (typeof body.style === 'string') {
      artistInfo.style = body.style;
    }
    if (typeof body.statement === 'string') {
      artistInfo.statement = body.statement;
    }
    if (Array.isArray(body.art_categories)) {
      artistInfo.art_categories = body.art_categories as string[];
    }
    if (body.social_media && typeof body.social_media === 'object') {
      artistInfo.social_media = {
        ...artistInfo.social_media,
        ...(body.social_media as typeof artistInfo.social_media),
      };
    }
    if (body.address && typeof body.address === 'object') {
      const addr = body.address as { country?: string; city?: string };
      artistInfo.address = {
        country: addr.country ?? artistInfo.address.country,
        city: addr.city ?? artistInfo.address.city,
      };
    }

    updateMockUserProfile(body);

    const updated = {
      ...artistInfo,
      email: mockUserProfile.email,
      phone_number: mockUserProfile.phone_number,
      address: mockUserProfile.address,
      avatar_url: artistInfo.image_url,
    };

    return HttpResponse.json(updated, { status: 200 });
  }),

  http.get(`${baseURL}/artists/artworks/`, async ({ request }) => {
    const errorStatus = getMockErrorStatus(request);
    if (errorStatus) {
      return HttpResponse.json(
        { message: `Simulated error ${errorStatus}` },
        { status: errorStatus },
      );
    }

    await delay(300);
    return HttpResponse.json(artistArtworks, { status: 200 });
  }),

  http.post(`${baseURL}/artists/artworks/`, async ({ request }) => {
    await delay(500);

    const limit = mockUserProfile.artworks_limit ?? 5;
    const activeCount = artistArtworks.filter(
      (art) => art.status === 'approved' || art.status === 'pending',
    ).length;

    if (activeCount >= limit) {
      return HttpResponse.json(
        {
          non_field_errors: [
            `Artwork limit reached (${activeCount}/${limit}). Mark an approved artwork as sold, delete an active submission, or contact administration to increase your limit.`,
          ],
        },
        { status: 400 },
      );
    }

    const newArt: Artwork = {
      id: Date.now(),
      title: 'New Uploaded Artwork',
      price: '1000.00',
      category: 'landscape',
      medium: 'oil',
      painting_height: 50,
      painting_width: 50,
      image_width: 1000,
      image_height: 1000,
      image_url:
        'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=800',
      status: 'pending',
      is_featured: false,
      year: 2026,
      created_at: new Date().toISOString(),
      description: 'Newly created mock artwork',
      artist: {
        id: 10,
        first_name: mockUserProfile.first_name,
        last_name: mockUserProfile.last_name,
        avatar_url: mockUserProfile.avatar_url,
      },
    };

    const contentType = request.headers.get('content-type') || '';
    if (contentType.includes('multipart/form-data')) {
      const formData = await request.formData();
      const title = formData.get('title') as string;
      if (title) newArt.title = title;
    }

    artistArtworks.unshift(newArt);
    addArtworkToModerationQueue(newArt);
    return HttpResponse.json(newArt, { status: 201 });
  }),

  http.patch(`${baseURL}/artists/artworks/:id/`, async ({ params, request }) => {
    await delay(300);
    const id = Number(params.id);
    const body = (await request.json()) as { status?: string };
    const target = artistArtworks.find((art) => art.id === id);

    if (!target) {
      return HttpResponse.json(
        { detail: 'Artwork not found.' },
        { status: 404 },
      );
    }

    if (target.status !== 'approved' || body.status !== 'sold') {
      return HttpResponse.json(
        {
          non_field_errors: [
            "Approved artworks can only be marked as 'sold'.",
          ],
        },
        { status: 400 },
      );
    }

    target.status = 'sold';

    const galleryItem = MOCK_ARTWORKS.find((art) => art.id === id);
    if (galleryItem) {
      galleryItem.status = 'sold';
    }

    return HttpResponse.json({ ...target }, { status: 200 });
  }),

  http.delete(`${baseURL}/artists/artworks/:id/`, async ({ params }) => {
    await delay(300);
    const id = Number(params.id);
    artistArtworks = artistArtworks.filter((art) => art.id !== id);

    const galleryIdx = MOCK_ARTWORKS.findIndex((art) => art.id === id);
    if (galleryIdx !== -1) {
      MOCK_ARTWORKS.splice(galleryIdx, 1);
    }

    const moderationIdx = MOCK_MODERATION_ARTWORKS.findIndex(
      (art) => art.id === id,
    );
    if (moderationIdx !== -1) {
      MOCK_MODERATION_ARTWORKS.splice(moderationIdx, 1);
    }

    return new HttpResponse(null, { status: 204 });
  }),

  http.get(`${baseURL}/artists/:id/`, async ({ params, request }) => {
    const errorStatus = getMockErrorStatus(request);
    if (errorStatus) {
      return HttpResponse.json(
        { message: `Simulated error ${errorStatus}` },
        { status: errorStatus },
      );
    }

    await delay(350);
    const id = Number(params.id);
    const artist = MOCK_ARTISTS_DETAILS[id];

    if (!artist) {
      return HttpResponse.json(
        { message: 'Artist not found' },
        { status: 404 },
      );
    }

    return HttpResponse.json(artist, { status: 200 });
  }),
];
