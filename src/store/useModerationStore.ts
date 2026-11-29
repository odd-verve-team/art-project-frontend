import { create } from 'zustand';

import { moderationApi } from '@/services/api';
import { useAuthStore } from './useAuthStore';

import type { Artwork } from '@/types/artwork';
import type {
  ArtistApplication,
  GetModerationParams,
  ModerationCounts,
  ModerationDecision,
  ModerationSort,
  ModerationStatusFilter,
  ModerationTab,
} from '@/types/moderation';

interface ModerationState {
  activeTab: ModerationTab;
  statusFilter: ModerationStatusFilter;
  sort: ModerationSort;
  artworks: Artwork[];
  artistApplications: ArtistApplication[];
  artworkCounts: ModerationCounts;
  artistCounts: ModerationCounts;
  lastUpdatedAt: string | null;
  isLoading: boolean;
  submittingId: number | null;
  error: string | null;
}

interface ModerationActions {
  initModeration: () => Promise<void>;
  fetchActiveTab: () => Promise<void>;
  setActiveTab: (tab: ModerationTab) => void;
  setStatusFilter: (status: ModerationStatusFilter) => void;
  setSort: (sort: ModerationSort) => void;
  approveOrRejectArtwork: (
    id: number,
    status: ModerationDecision,
  ) => Promise<boolean>;
  approveOrRejectArtist: (
    id: number,
    status: ModerationDecision,
  ) => Promise<boolean>;
  clearModeration: () => void;
}

const EMPTY_COUNTS: ModerationCounts = {
  all: 0,
  pending: 0,
  approved: 0,
  rejected: 0,
};

const initialState: ModerationState = {
  activeTab: 'paintings',
  statusFilter: 'all',
  sort: 'date_desc',
  artworks: [],
  artistApplications: [],
  artworkCounts: { ...EMPTY_COUNTS },
  artistCounts: { ...EMPTY_COUNTS },
  lastUpdatedAt: null,
  isLoading: false,
  submittingId: null,
  error: null,
};

let latestFetchId = 0;

const computeArtworkCounts = (items: Artwork[]): ModerationCounts => ({
  all: items.length,
  pending: items.filter((item) => item.status === 'pending').length,
  approved: items.filter((item) => item.status === 'approved').length,
  rejected: items.filter((item) => item.status === 'rejected').length,
});

const computeArtistCounts = (items: ArtistApplication[]): ModerationCounts => ({
  all: items.length,
  pending: items.filter((item) => item.application_status === 'pending').length,
  approved: items.filter((item) => item.application_status === 'approved')
    .length,
  rejected: items.filter((item) => item.application_status === 'rejected')
    .length,
});

const applyDecisionToCounts = (
  prev: ModerationCounts,
  decision: ModerationDecision,
): ModerationCounts => ({
  ...prev,
  pending: Math.max(0, prev.pending - 1),
  [decision]: prev[decision] + 1,
});

const getErrorMessage = (error: unknown, fallback: string): string =>
  (error as { message?: string })?.message || fallback;

export const useModerationStore = create<ModerationState & ModerationActions>(
  (set, get) => ({
    ...initialState,

    initModeration: async () => {
      const authUser = useAuthStore.getState().user;
      if (!authUser) {
        return;
      }

      const startedForUserId = authUser.id;
      const fetchId = ++latestFetchId;
      const { activeTab, statusFilter, sort } = get();

      const activeParams: GetModerationParams = {
        ...(statusFilter !== 'all' ? { status: statusFilter } : {}),
        sort,
      };
      const backgroundParams: GetModerationParams = { sort };

      set({ isLoading: true, error: null });

      try {
        const [artworksRes, artistsRes] = await Promise.all([
          moderationApi.getArtworks(
            activeTab === 'paintings' ? activeParams : backgroundParams,
          ),
          moderationApi.getArtistApplications(
            activeTab === 'artists' ? activeParams : backgroundParams,
          ),
        ]);

        if (
          useAuthStore.getState().user?.id !== startedForUserId ||
          fetchId !== latestFetchId
        ) {
          return;
        }

        set({
          artworks: artworksRes.data,
          artistApplications: artistsRes.data,
          artworkCounts:
            artworksRes.counts ?? computeArtworkCounts(artworksRes.data),
          artistCounts:
            artistsRes.counts ?? computeArtistCounts(artistsRes.data),
          lastUpdatedAt: new Date().toISOString(),
        });
      } catch (error) {
        if (
          useAuthStore.getState().user?.id !== startedForUserId ||
          fetchId !== latestFetchId
        ) {
          return;
        }

        set({
          error: getErrorMessage(error, 'Failed to load moderation queue'),
        });
      } finally {
        if (
          useAuthStore.getState().user?.id === startedForUserId &&
          fetchId === latestFetchId
        ) {
          set({ isLoading: false });
        }
      }
    },

    fetchActiveTab: async () => {
      const authUser = useAuthStore.getState().user;
      if (!authUser) {
        return;
      }

      const startedForUserId = authUser.id;
      const fetchId = ++latestFetchId;
      const { activeTab, statusFilter, sort } = get();

      const params: GetModerationParams = {
        ...(statusFilter !== 'all' ? { status: statusFilter } : {}),
        sort,
      };

      set({ isLoading: true, error: null });

      try {
        if (activeTab === 'paintings') {
          const response = await moderationApi.getArtworks(params);

          if (
            useAuthStore.getState().user?.id !== startedForUserId ||
            fetchId !== latestFetchId
          ) {
            return;
          }

          set((state) => ({
            artworks: response.data,
            artworkCounts:
              response.counts ??
              (statusFilter === 'all'
                ? computeArtworkCounts(response.data)
                : state.artworkCounts),
            lastUpdatedAt: new Date().toISOString(),
          }));
        } else {
          const response = await moderationApi.getArtistApplications(params);

          if (
            useAuthStore.getState().user?.id !== startedForUserId ||
            fetchId !== latestFetchId
          ) {
            return;
          }

          set((state) => ({
            artistApplications: response.data,
            artistCounts:
              response.counts ??
              (statusFilter === 'all'
                ? computeArtistCounts(response.data)
                : state.artistCounts),
            lastUpdatedAt: new Date().toISOString(),
          }));
        }
      } catch (error) {
        if (
          useAuthStore.getState().user?.id !== startedForUserId ||
          fetchId !== latestFetchId
        ) {
          return;
        }

        set({
          error: getErrorMessage(error, 'Failed to load moderation queue'),
        });
      } finally {
        if (
          useAuthStore.getState().user?.id === startedForUserId &&
          fetchId === latestFetchId
        ) {
          set({ isLoading: false });
        }
      }
    },

    setActiveTab: (tab) => {
      set({ activeTab: tab, statusFilter: 'all', error: null });
      void get().fetchActiveTab();
    },

    setStatusFilter: (status) => {
      set({ statusFilter: status, error: null });
      void get().fetchActiveTab();
    },

    setSort: (sort) => {
      set({ sort, error: null });
      void get().fetchActiveTab();
    },

    approveOrRejectArtwork: async (id, status) => {
      const authUser = useAuthStore.getState().user;
      if (!authUser) {
        return false;
      }

      const startedForUserId = authUser.id;
      set({ submittingId: id, error: null });

      try {
        const response = await moderationApi.moderateArtwork(id, { status });

        if (useAuthStore.getState().user?.id !== startedForUserId) {
          return false;
        }

        const updatedArtwork = response.data;

        set((state) => {
          const nextArtworks =
            state.statusFilter === 'all'
              ? state.artworks.map((item) =>
                  item.id === id ? updatedArtwork : item,
                )
              : state.artworks.filter((item) => item.id !== id);

          return {
            artworks: nextArtworks,
            artworkCounts:
              response.counts ??
              applyDecisionToCounts(state.artworkCounts, status),
            lastUpdatedAt: new Date().toISOString(),
          };
        });

        return true;
      } catch (error) {
        if (useAuthStore.getState().user?.id === startedForUserId) {
          set({
            error: getErrorMessage(error, 'Failed to update artwork status'),
          });
        }
        return false;
      } finally {
        if (useAuthStore.getState().user?.id === startedForUserId) {
          set({ submittingId: null });
        }
      }
    },

    approveOrRejectArtist: async (id, status) => {
      const authUser = useAuthStore.getState().user;
      if (!authUser) {
        return false;
      }

      const startedForUserId = authUser.id;
      set({ submittingId: id, error: null });

      try {
        const response = await moderationApi.moderateArtistApplication(id, {
          status,
        });

        if (useAuthStore.getState().user?.id !== startedForUserId) {
          return false;
        }

        const updatedArtist = response.data;

        set((state) => {
          const nextArtists =
            state.statusFilter === 'all'
              ? state.artistApplications.map((item) =>
                  item.id === id ? updatedArtist : item,
                )
              : state.artistApplications.filter((item) => item.id !== id);

          return {
            artistApplications: nextArtists,
            artistCounts:
              response.counts ??
              applyDecisionToCounts(state.artistCounts, status),
            lastUpdatedAt: new Date().toISOString(),
          };
        });

        return true;
      } catch (error) {
        if (useAuthStore.getState().user?.id === startedForUserId) {
          set({
            error: getErrorMessage(
              error,
              'Failed to update artist application status',
            ),
          });
        }
        return false;
      } finally {
        if (useAuthStore.getState().user?.id === startedForUserId) {
          set({ submittingId: null });
        }
      }
    },

    clearModeration: () => {
      latestFetchId += 1;
      set({
        ...initialState,
        artworkCounts: { ...EMPTY_COUNTS },
        artistCounts: { ...EMPTY_COUNTS },
      });
    },
  }),
);
