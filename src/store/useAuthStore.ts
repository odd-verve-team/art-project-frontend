import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { authApi } from '@/services/api';

import type { UserDetail } from '@/types/user';
import type { AuthTokens } from '@/types/auth';

interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
  user: UserDetail | null;
  isAuthenticated: boolean;
}

const initialState: AuthState = {
  accessToken: null,
  refreshToken: null,
  user: null,
  isAuthenticated: false,
};

interface AuthActions {
  setTokens: (tokens: AuthTokens, user: UserDetail) => void;
  updateTokens: (tokens: { access_token: string; refresh_token?: string }) => void;
  setUser: (user: UserDetail) => void;
  clearTokens: () => void;
  logout: () => Promise<void>;
}

export const migrateAuthState = (
  persistedState: unknown,
  version: number,
): AuthState => {
  if (!persistedState || typeof persistedState !== 'object') {
    return { ...initialState };
  }

  const state = persistedState as Partial<AuthState>;
  const user = state.user;
  const hasMockToken =
    typeof state.accessToken === 'string' &&
    state.accessToken.startsWith('mock-');
  const hasInvalidUserId = user !== null && user !== undefined && typeof user.id !== 'number';

  if (version < 2 && (hasMockToken || hasInvalidUserId)) {
    return { ...initialState };
  }

  const normalizedUser: UserDetail | null =
    user && typeof user.id === 'number'
      ? {
          ...user,
          artworks_limit:
            typeof user.artworks_limit === 'number' ? user.artworks_limit : 5,
        }
      : null;

  return {
    accessToken: state.accessToken ?? null,
    refreshToken: state.refreshToken ?? null,
    user: normalizedUser,
    isAuthenticated: Boolean(state.isAuthenticated && normalizedUser),
  };
};

export const useAuthStore = create<AuthState & AuthActions>()(
  persist(
    (set) => ({
      ...initialState,

      setTokens: (tokens, user) => {
        set({
          accessToken: tokens.access_token,
          refreshToken: tokens.refresh_token,
          user,
          isAuthenticated: true,
        });
      },

      updateTokens: (tokens) => {
        set((state) => ({
          accessToken: tokens.access_token,
          refreshToken: tokens.refresh_token
            ? tokens.refresh_token
            : state.refreshToken,
        }));
      },

      setUser: (user) => {
        set({ user });
      },

      clearTokens: () => {
        set(initialState);
      },

      logout: async () => {
        try {
          await authApi.logout();
        } catch {
          // Ignore logout request failure and clear local session
        } finally {
          set(initialState);
        }
      },
    }),
    {
      name: 'auth-storage',
      version: 2,
      migrate: migrateAuthState,
    },
  ),
);
