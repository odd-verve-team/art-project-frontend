import { http, HttpResponse, delay } from 'msw';
import type { UserRole, ApplicationStatus, UserDetail } from '@/types/user';

const baseURL = import.meta.env.VITE_API_BASE_URL || '';

function resolveUserRole(email: string): {
  id: number;
  role: UserRole;
  application_status: ApplicationStatus | null;
} {
  if (email.startsWith('artist')) {
    return { id: 10, role: 'artist', application_status: 'approved' };
  }
  if (email.startsWith('admin')) {
    return { id: 99, role: 'admin', application_status: null };
  }
  if (email.startsWith('pending')) {
    return { id: 1, role: 'user', application_status: 'pending' };
  }
  if (email.startsWith('rejected')) {
    return { id: 1, role: 'user', application_status: 'rejected' };
  }
  return { id: 1, role: 'user', application_status: null };
}

let currentMockUser: UserDetail | null = null;

export const authHandlers = [
  http.post(`${baseURL}/users/code/`, async ({ request }) => {
    await delay(400);
    const body = (await request.json()) as { email?: string };

    if (!body?.email || !body.email.includes('@')) {
      return HttpResponse.json(
        { message: 'Valid email is required' },
        { status: 400 },
      );
    }

    return HttpResponse.json('Verification code sent to your email', {
      status: 200,
    });
  }),

  http.post(`${baseURL}/users/authenticate/`, async ({ request }) => {
    await delay(500);
    const body = (await request.json()) as { email?: string; code?: string };

    if (!body?.email || !body?.code) {
      return HttpResponse.json(
        { message: 'Email and code are required' },
        { status: 400 },
      );
    }

    if (body.code === '000000' || body.code.length !== 6) {
      return HttpResponse.json(
        { message: 'Invalid verification code' },
        { status: 400 },
      );
    }

    const { id, role, application_status } = resolveUserRole(body.email);
    currentMockUser = {
      id,
      email: body.email,
      role,
      application_status,
      artworks_limit: 5,
    };

    return HttpResponse.json(
      {
        tokens: {
          access_token: `mock-access-token-${Date.now()}`,
          refresh_token: `mock-refresh-token-${Date.now()}`,
        },
        user: currentMockUser,
      },
      { status: 200 },
    );
  }),

  http.get(`${baseURL}/users/me/`, async () => {
    await delay(200);
    if (!currentMockUser) {
      return HttpResponse.json(
        { detail: 'Authentication credentials were not provided.' },
        { status: 401 },
      );
    }

    return HttpResponse.json(currentMockUser, { status: 200 });
  }),

  http.post(`${baseURL}/users/refresh/`, async ({ request }) => {
    await delay(300);
    const body = (await request.json()) as { refresh_token?: string };

    if (!body?.refresh_token || body.refresh_token.includes('invalid')) {
      return HttpResponse.json(
        { message: 'Invalid or expired refresh token' },
        { status: 401 },
      );
    }

    return HttpResponse.json(
      {
        access_token: `mock-refreshed-access-token-${Date.now()}`,
        refresh_token: `mock-refreshed-refresh-token-${Date.now()}`,
      },
      { status: 200 },
    );
  }),

  http.post(`${baseURL}/users/logout/`, async () => {
    await delay(200);
    currentMockUser = null;
    return HttpResponse.json(
      { message: 'Logged out successfully' },
      { status: 200 },
    );
  }),
];
