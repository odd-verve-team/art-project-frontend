import axios from 'axios';
import type { InternalAxiosRequestConfig } from 'axios';

import { useAuthStore } from '@/store/useAuthStore';

import type { UserDetail, UserProfile } from '@/types/user';
import type { ArtistDetail, ArtistProfile } from '@/types/artist';
import type {
  ArtistArtworkListItem,
  Artwork,
  ArtworkDetail,
  ArtworkSort,
  ArtworksResponse,
  FavoriteItem,
  FavoritesResponse,
} from '@/types/artwork';
import type {
  AuthCodeRequest,
  AuthVerifyRequest,
  AuthResponse,
  RefreshResponse,
  RefreshRequest,
} from '@/types/auth';
import type {
  GetModerationParams,
  ModerationArtistDecisionResponse,
  ModerationArtistsResponse,
  ModerationArtworkDecisionResponse,
  ModerationArtworksResponse,
  ModerationDecisionRequest,
} from '@/types/moderation';

import { normalizeApiError } from '@/utils/apiErrors';
import {
  getIsRefreshing,
  setIsRefreshing,
  addToQueue,
  processQueue,
} from '@/utils/tokenQueue';
import type { ContactUsRequest, NotificationItem } from '@/types/notifications';

export interface RetryConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

const baseURL = import.meta.env.VITE_API_BASE_URL;

if (!baseURL) {
  throw new Error('VITE_API_BASE_URL environment variable is required');
}

export const api = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 65000,
});

const isAuthEndpoint = (url?: string): boolean => {
  if (!url) return false;
  return (
    url.startsWith('/users/code/') ||
    url.startsWith('/users/authenticate/') ||
    url.startsWith('/users/refresh/')
  );
};

const isPublicGetRequest = (config: RetryConfig): boolean => {
  if (config.method?.toLowerCase() !== 'get' || !config.url) {
    return false;
  }

  if (
    config.url.startsWith('/artworks/') ||
    config.url.startsWith('/health/')
  ) {
    return true;
  }

  return (
    config.url.startsWith('/artists/') &&
    !config.url.startsWith('/artists/profile/') &&
    !config.url.startsWith('/artists/artworks/')
  );
};

api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken;

  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  if (config.data instanceof FormData && config.headers) {
    config.headers.delete('Content-Type');
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config as RetryConfig;

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !isAuthEndpoint(originalRequest.url)
    ) {
      if (getIsRefreshing()) {
        return new Promise<string>((resolve, reject) => {
          addToQueue(resolve, reject);
        })
          .then((token) => {
            if (originalRequest.headers) {
              originalRequest.headers.Authorization = `Bearer ${token}`;
            }
            return api(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      setIsRefreshing(true);

      const refreshToken = useAuthStore.getState().refreshToken;

      if (!refreshToken) {
        setIsRefreshing(false);
        useAuthStore.getState().clearTokens();
        if (isPublicGetRequest(originalRequest)) {
          originalRequest.headers?.delete('Authorization');
          return api(originalRequest);
        }
        return Promise.reject(normalizeApiError(error));
      }

      try {
        const { data } = await axios.post<{
          access_token: string;
          refresh_token?: string;
        }>(`${baseURL}/users/refresh/`, { refresh_token: refreshToken });

        useAuthStore.getState().updateTokens(data);
        processQueue(null, data.access_token);

        if (originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${data.access_token}`;
        }

        return api(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        useAuthStore.getState().clearTokens();
        if (isPublicGetRequest(originalRequest)) {
          originalRequest.headers?.delete('Authorization');
          return api(originalRequest);
        }
        return Promise.reject(normalizeApiError(refreshError));
      } finally {
        setIsRefreshing(false);
      }
    }

    const normalizedError = normalizeApiError(error);
    return Promise.reject(normalizedError);
  },
);

export interface GetArtworksParams {
  is_featured?: boolean;
  status?: string;
  price_lte?: number;
  year_lte?: number;
  category?: string;
  medium?: string;
  size?: string;
  sort?: ArtworkSort;
  page?: number;
  limit?: number;
}

export const healthApi = {
  ping: async (): Promise<void> => {
    await api.get('/health/');
  },
};

export const authApi = {
  sendCode: async (data: AuthCodeRequest): Promise<string> => {
    const response = await api.post('/users/code/', data);
    return response.data;
  },

  verifyCode: async (data: AuthVerifyRequest): Promise<AuthResponse> => {
    const response = await api.post('/users/authenticate/', data);
    return response.data;
  },

  getMe: async (): Promise<UserDetail> => {
    const response = await api.get('/users/me/');
    return response.data;
  },

  refresh: async (data: RefreshRequest): Promise<RefreshResponse> => {
    const response = await api.post('/users/refresh/', data);
    return response.data;
  },

  logout: async (): Promise<void> => {
    await api.post('/users/logout/');
  },
};

export const profileApi = {
  getProfile: async (): Promise<UserProfile> => {
    const response = await api.get('/users/profile/');
    return response.data;
  },

  updateProfile: async (
    data: FormData | Partial<ArtistProfile>,
  ): Promise<UserProfile> => {
    const response = await api.patch('/users/profile/', data);
    return response.data;
  },
};

export const artistsApi = {
  getProfile: async (): Promise<ArtistProfile> => {
    const response = await api.get('/artists/profile/');
    return response.data;
  },

  updateProfile: async (
    data: FormData | Partial<ArtistProfile>,
  ): Promise<ArtistProfile> => {
    const response = await api.patch('/artists/profile/', data);
    return response.data;
  },

  getArtworks: async (): Promise<ArtistArtworkListItem[]> => {
    const response = await api.get('/artists/artworks/');
    return response.data;
  },

  createArtwork: async (data: FormData): Promise<Artwork> => {
    const response = await api.post<Artwork>('/artists/artworks/', data);
    return response.data;
  },

  markArtworkAsSold: async (id: number): Promise<Artwork> => {
    const response = await api.patch<Artwork>(`/artists/artworks/${id}/`, {
      status: 'sold',
    });
    return response.data;
  },

  deleteArtwork: async (id: number): Promise<void> => {
    await api.delete(`/artists/artworks/${id}/`);
  },

  getArtistById: async (id: number): Promise<ArtistDetail> => {
    const response = await api.get(`/artists/${id}/`);
    return response.data;
  },
};

export const artworksApi = {
  getAll: async (params?: GetArtworksParams): Promise<ArtworksResponse> => {
    const response = await api.get('/artworks/', { params });
    return response.data;
  },

  getById: async (id: number): Promise<ArtworkDetail> => {
    const response = await api.get(`/artworks/${id}/`);
    return response.data;
  },

  search: async (text: string, limit?: number): Promise<Artwork[]> => {
    const response = await api.get('/artworks/search/', {
      params: { text, ...(limit ? { limit } : {}) },
    });
    return response.data;
  },
};

export const favoritesApi = {
  getFavorites: async (): Promise<FavoritesResponse> => {
    const response = await api.get('/favorites/');
    return response.data;
  },

  addFavorite: async (artworkId: number): Promise<FavoriteItem> => {
    const response = await api.post('/favorites/', { artwork: artworkId });
    return response.data;
  },

  removeFavorite: async (artworkId: number): Promise<void> => {
    await api.delete(`/favorites/${artworkId}/`);
  },
};

export const notificationsApi = {
  getNotifications: async (): Promise<NotificationItem[]> => {
    const response = await api.get('/notifications/');
    return response.data;
  },

  buyArtwork: async (artworkId: number, message?: string): Promise<void> => {
    const trimmedMessage = message?.trim();
    await api.post('/notifications/buy-artwork/', {
      artwork: artworkId,
      ...(trimmedMessage ? { message: trimmedMessage } : {}),
    });
  },

  becomeArtist: async (): Promise<void> => {
    await api.post('/notifications/become-artist/');
  },

  deleteNotification: async (id: number): Promise<void> => {
    await api.delete(`/notifications/${id}/`);
  },

  sendContactMessage: async (data: ContactUsRequest): Promise<void> => {
    await api.post('/notifications/contact/', data);
  },
};

export const moderationApi = {
  getArtworks: async (
    params?: GetModerationParams,
  ): Promise<ModerationArtworksResponse> => {
    const response = await api.get('/moderation/artworks/', { params });
    return response.data;
  },

  moderateArtwork: async (
    id: number,
    data: ModerationDecisionRequest,
  ): Promise<ModerationArtworkDecisionResponse> => {
    const response = await api.patch(`/moderation/artworks/${id}/`, data);
    return response.data;
  },

  getArtistApplications: async (
    params?: GetModerationParams,
  ): Promise<ModerationArtistsResponse> => {
    const response = await api.get('/moderation/artist-applications/', {
      params,
    });
    return response.data;
  },

  moderateArtistApplication: async (
    id: number,
    data: ModerationDecisionRequest,
  ): Promise<ModerationArtistDecisionResponse> => {
    const response = await api.patch(
      `/moderation/artist-applications/${id}/`,
      data,
    );
    return response.data;
  },
};