import { authApi } from '@/services/api';
import { useAuthStore } from '@/store/useAuthStore';
import { useFavoritesStore } from '@/store/useFavoritesStore';
import { useModerationStore } from '@/store/useModerationStore';
import { useNotificationsStore } from '@/store/useNotificationsStore';
import { useProfileStore } from '@/store/useProfileStore';

let isInitialized = false;
let unsubscribe: (() => void) | null = null;
let inFlightUserSync: Promise<void> | null = null;

const hydrate = () => {
  useProfileStore.getState().fetchProfile();

  if (useAuthStore.getState().user?.role?.toLowerCase() !== 'admin') {
    useFavoritesStore.getState().fetchFavorites();
  }
};

const reset = () => {
  useProfileStore.getState().clearProfile();
  useFavoritesStore.getState().clearFavorites();
  useNotificationsStore.getState().clearNotifications();
  useModerationStore.getState().clearModeration();
};

export const syncCurrentUser = async (
  hydrateOnRoleChange = true,
): Promise<void> => {
  if (!useAuthStore.getState().isAuthenticated) {
    return;
  }

  if (inFlightUserSync) {
    return inFlightUserSync;
  }

  const startedForUserId = useAuthStore.getState().user?.id;
  const prevRole = useAuthStore.getState().user?.role;

  inFlightUserSync = (async () => {
    try {
      const freshUser = await authApi.getMe();
      const currentState = useAuthStore.getState();

      if (
        !currentState.isAuthenticated ||
        (startedForUserId !== undefined &&
          currentState.user?.id !== startedForUserId &&
          currentState.user?.id !== freshUser.id)
      ) {
        return;
      }

      currentState.setUser({
        ...freshUser,
        artworks_limit:
          typeof freshUser.artworks_limit === 'number'
            ? freshUser.artworks_limit
            : 5,
      });

      if (hydrateOnRoleChange && prevRole && prevRole !== freshUser.role) {
        hydrate();
      }
    } catch {
      // Ignore transient network errors during background user sync
    } finally {
      inFlightUserSync = null;
    }
  })();

  return inFlightUserSync;
};

export const initSessionSync = (): (() => void) => {
  if (isInitialized && unsubscribe) {
    return unsubscribe;
  }

  isInitialized = true;

  if (useAuthStore.getState().isAuthenticated) {
    void syncCurrentUser(false).finally(() => {
      if (useAuthStore.getState().isAuthenticated) {
        hydrate();
      }
    });
  }

  unsubscribe = useAuthStore.subscribe((state, prev) => {
    if (!prev.isAuthenticated && state.isAuthenticated) {
      hydrate();
    }

    if (prev.isAuthenticated && !state.isAuthenticated) {
      reset();
    }
  });

  return () => {
    if (unsubscribe) {
      unsubscribe();
      unsubscribe = null;
    }
    isInitialized = false;
  };
};
