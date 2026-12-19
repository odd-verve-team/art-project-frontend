import { create } from 'zustand';

import { favoritesApi } from '@/services/api';
import { useAuthStore } from '@/store/useAuthStore';
import type { Artwork, FavoriteItem } from '@/types/artwork';

interface FavoritesState {
  favorites: FavoriteItem[];
  favoriteArtworkIds: Set<number>;
  hasLoaded: boolean;
  isLoading: boolean;
  error: string | null;
}

const initialState: FavoritesState = {
  favorites: [],
  favoriteArtworkIds: new Set(),
  hasLoaded: false,
  isLoading: false,
  error: null,
};

interface FavoritesActions {
  fetchFavorites: () => Promise<void>;
  toggleFavorite: (artwork: Artwork) => Promise<void>;
  removeFavoriteLocally: (artworkId: number) => void;
  clearFavorites: () => void;
}

export const useFavoritesStore = create<FavoritesState & FavoritesActions>((set, get) => ({
  ...initialState,

  fetchFavorites: async () => {
    const authUser = useAuthStore.getState().user;
    if (!authUser) {
      return;
    }

    const startedForUserId = authUser.id;
    set({ isLoading: true, error: null });

    try {
      const response = await favoritesApi.getFavorites();

      if (useAuthStore.getState().user?.id !== startedForUserId) {
        return;
      }

      const items = Array.isArray(response) ? response : response.data;
      set({
        favorites: items,
        favoriteArtworkIds: new Set(items.map((item) => item.artwork.id)),
        hasLoaded: true,
      });
    } catch (error) {
      const errorMessage =
        (error as { message?: string })?.message ||
        'Failed to fetch favorites';
      set({ error: errorMessage });
    } finally {
      set({ isLoading: false });
    }
  },

  toggleFavorite: async (artwork) => {
    const prevFavorites = get().favorites;
    const prevIds = get().favoriteArtworkIds;

    const isFavorite = prevIds.has(artwork.id);

    let nextFavorites: FavoriteItem[];
    const nextIds = new Set(prevIds);

    if (isFavorite) {
      nextIds.delete(artwork.id);
      nextFavorites = prevFavorites.filter(
        (item) => item.artwork.id !== artwork.id,
      );
    } else {
      nextIds.add(artwork.id);
      nextFavorites = [...prevFavorites, { profile: 0, artwork }];
    }

    set({
      favorites: nextFavorites,
      favoriteArtworkIds: nextIds,
      error: null,
    });

    try {
      if (isFavorite) {
        await favoritesApi.removeFavorite(artwork.id);
      } else {
        await favoritesApi.addFavorite(artwork.id);
      }
    } catch (error) {
      set({
        favorites: prevFavorites,
        favoriteArtworkIds: prevIds,
        error:
          (error as { message?: string })?.message ||
          'Failed to update favorite',
      });
    }
  },

  removeFavoriteLocally: (artworkId) =>
    set((state) => {
      const nextIds = new Set(state.favoriteArtworkIds);
      nextIds.delete(artworkId);
      return {
        favorites: state.favorites.filter(
          (item) => item.artwork.id !== artworkId,
        ),
        favoriteArtworkIds: nextIds,
      };
    }),

  clearFavorites: () => set(initialState),
}));
