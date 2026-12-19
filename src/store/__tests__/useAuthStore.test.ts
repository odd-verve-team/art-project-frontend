import { describe, it, expect } from 'vitest';
import { migrateAuthState } from '@/store/useAuthStore';

describe('migrateAuthState', () => {
  it('clears legacy v1 sessions with mock access tokens', () => {
    const legacyState = {
      accessToken: 'mock-access-token-123',
      refreshToken: 'mock-refresh-token-123',
      user: {
        id: 1,
        email: 'user@example.com',
        role: 'user',
        application_status: null,
      },
      isAuthenticated: true,
    };

    expect(migrateAuthState(legacyState, 1)).toEqual({
      accessToken: null,
      refreshToken: null,
      user: null,
      isAuthenticated: false,
    });
  });

  it('clears legacy v1 sessions with non-numeric user IDs', () => {
    const legacyState = {
      accessToken: 'real-jwt-token',
      refreshToken: 'real-refresh-token',
      user: {
        id: 'user-mock-1',
        email: 'user@example.com',
        role: 'user',
        application_status: null,
      },
      isAuthenticated: true,
    };

    expect(migrateAuthState(legacyState, 1)).toEqual({
      accessToken: null,
      refreshToken: null,
      user: null,
      isAuthenticated: false,
    });
  });

  it('preserves valid numeric user sessions and defaults artworks_limit to 5', () => {
    const validState = {
      accessToken: 'real-jwt-token',
      refreshToken: 'real-refresh-token',
      user: {
        id: 7,
        email: 'artist@example.com',
        role: 'artist',
        application_status: 'approved',
      },
      isAuthenticated: true,
    };

    expect(migrateAuthState(validState, 1)).toEqual({
      ...validState,
      user: {
        ...validState.user,
        artworks_limit: 5,
      },
    });
  });

  it('returns empty state when persisted payload is invalid', () => {
    expect(migrateAuthState(null, 1)).toEqual({
      accessToken: null,
      refreshToken: null,
      user: null,
      isAuthenticated: false,
    });
  });
});
