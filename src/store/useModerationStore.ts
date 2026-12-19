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
  allArtworks: Artwork[];
  allArtistApplications: ArtistApplication[];
  artworksHasMore: boolean;
  artistsHasMore: boolean;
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
  initModeration: (force?: boolean) => Promise<void>;
  refreshModeration: () => Promise<void>;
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
  allArtworks: [],
  allArtistApplications: [],
  artworksHasMore: false,
  artistsHasMore: false,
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

const compareByDateAndId = <T extends { id: number; created_at: string }>(
  a: T,
  b: T,
  sort: ModerationSort,
): number => {
  const timeA = new Date(a.created_at).getTime();
  const timeB = new Date(b.created_at).getTime();
  const dateDiff =
    Number.isNaN(timeA) || Number.isNaN(timeB)
      ? a.created_at.localeCompare(b.created_at)
      : timeA - timeB;

  if (dateDiff !== 0) {
    return sort === 'date_asc' ? dateDiff : -dateDiff;
  }

  return sort === 'date_asc' ? a.id - b.id : b.id - a.id;
};

const deriveVisibleArtworks = (
  items: Artwork[],
  statusFilter: ModerationStatusFilter,
  sort: ModerationSort,
): Artwork[] => {
  const filtered =
    statusFilter === 'all'
      ? items
      : items.filter((item) => item.status === statusFilter);
  return [...filtered].sort((a, b) => compareByDateAndId(a, b, sort));
};

const deriveVisibleArtists = (
  items: ArtistApplication[],
  statusFilter: ModerationStatusFilter,
  sort: ModerationSort,
): ArtistApplication[] => {
  const filtered =
    statusFilter === 'all'
      ? items
      : items.filter((item) => item.application_status === statusFilter);
  return [...filtered].sort((a, b) => compareByDateAndId(a, b, sort));
};

const getErrorMessage = (error: unknown, fallback: string): string =>
  (error as { message?: string })?.message || fallback;

export const useModerationStore = create<ModerationState & ModerationActions>(
  (set, get) => ({
    ...initialState,

    initModeration: async (force = false) => {
      const authUser = useAuthStore.getState().user;
      if (!authUser) {
        return;
      }

      if (!force && get().lastUpdatedAt !== null) {
        return;
      }

      const startedForUserId = authUser.id;
      const fetchId = ++latestFetchId;
      const { statusFilter, sort } = get();
      const baseParams: GetModerationParams = { sort: 'date_desc' };

      set({ isLoading: true, error: null });

      try {
        const [artworksRes, artistsRes] = await Promise.all([
          moderationApi.getArtworks(baseParams),
          moderationApi.getArtistApplications(baseParams),
        ]);

        if (
          useAuthStore.getState().user?.id !== startedForUserId ||
          fetchId !== latestFetchId
        ) {
          return;
        }

        const allArtworks = artworksRes.data;
        const allArtistApplications = artistsRes.data;
        const artworksHasMore = artworksRes.meta.total > allArtworks.length;
        const artistsHasMore =
          artistsRes.meta.total > allArtistApplications.length;

        set({
          allArtworks,
          allArtistApplications,
          artworksHasMore,
          artistsHasMore,
          artworks: deriveVisibleArtworks(allArtworks, statusFilter, sort),
          artistApplications: deriveVisibleArtists(
            allArtistApplications,
            statusFilter,
            sort,
          ),
          artworkCounts:
            artworksRes.counts ?? computeArtworkCounts(allArtworks),
          artistCounts:
            artistsRes.counts ?? computeArtistCounts(allArtistApplications),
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

    refreshModeration: async () => {
      await get().initModeration(true);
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
      const nextStatus: ModerationStatusFilter = 'all';
      const state = get();
      const hasMore =
        tab === 'paintings' ? state.artworksHasMore : state.artistsHasMore;

      set({
        activeTab: tab,
        statusFilter: nextStatus,
        error: null,
        ...(tab === 'paintings'
          ? {
              artworks: deriveVisibleArtworks(
                state.allArtworks,
                nextStatus,
                state.sort,
              ),
            }
          : {
              artistApplications: deriveVisibleArtists(
                state.allArtistApplications,
                nextStatus,
                state.sort,
              ),
            }),
      });

      if (hasMore) {
        void get().fetchActiveTab();
      }
    },

    setStatusFilter: (status) => {
      const state = get();
      const hasMore =
        state.activeTab === 'paintings'
          ? state.artworksHasMore
          : state.artistsHasMore;

      set({
        statusFilter: status,
        error: null,
        ...(state.activeTab === 'paintings'
          ? {
              artworks: deriveVisibleArtworks(
                state.allArtworks,
                status,
                state.sort,
              ),
            }
          : {
              artistApplications: deriveVisibleArtists(
                state.allArtistApplications,
                status,
                state.sort,
              ),
            }),
      });

      if (hasMore) {
        void get().fetchActiveTab();
      }
    },

    setSort: (sort) => {
      const state = get();
      const hasMore =
        state.activeTab === 'paintings'
          ? state.artworksHasMore
          : state.artistsHasMore;

      set({
        sort,
        error: null,
        ...(state.activeTab === 'paintings'
          ? {
              artworks: deriveVisibleArtworks(
                state.allArtworks,
                state.statusFilter,
                sort,
              ),
            }
          : {
              artistApplications: deriveVisibleArtists(
                state.allArtistApplications,
                state.statusFilter,
                sort,
              ),
            }),
      });

      if (hasMore) {
        void get().fetchActiveTab();
      }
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
          const nextAllArtworks = state.allArtworks.map((item) =>
            item.id === id ? updatedArtwork : item,
          );
          const nextArtworks = state.artworksHasMore
            ? state.statusFilter === 'all'
              ? state.artworks.map((item) =>
                  item.id === id ? updatedArtwork : item,
                )
              : state.artworks.filter((item) => item.id !== id)
            : deriveVisibleArtworks(
                nextAllArtworks,
                state.statusFilter,
                state.sort,
              );

          return {
            allArtworks: nextAllArtworks,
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
          const nextAllArtists = state.allArtistApplications.map((item) =>
            item.id === id ? updatedArtist : item,
          );
          const nextArtists = state.artistsHasMore
            ? state.statusFilter === 'all'
              ? state.artistApplications.map((item) =>
                  item.id === id ? updatedArtist : item,
                )
              : state.artistApplications.filter((item) => item.id !== id)
            : deriveVisibleArtists(
                nextAllArtists,
                state.statusFilter,
                state.sort,
              );

          return {
            allArtistApplications: nextAllArtists,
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
