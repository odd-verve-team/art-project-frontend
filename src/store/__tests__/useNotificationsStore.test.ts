import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { NotificationItem } from '@/types/notifications';

vi.mock('@/services/api', () => ({
  notificationsApi: {
    getNotifications: vi.fn(),
    deleteNotification: vi.fn(),
  },
}));

import { notificationsApi } from '@/services/api';
import { useNotificationsStore } from '@/store/useNotificationsStore';

const sampleNotifications: NotificationItem[] = [
  {
    id: 10,
    created_at: '2026-12-10',
    title: 'Artwork Published',
    message_body: 'Your artwork is now live.',
  },
  {
    id: 11,
    created_at: '2026-12-09',
    title: 'Welcome to Odd Verve',
    message_body: 'Welcome aboard.',
  },
];

describe('useNotificationsStore', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useNotificationsStore.setState({
      notifications: [],
      isLoading: false,
      error: null,
      deletingId: null,
      deleteError: null,
    });
  });

  it('fetches notifications and resets delete errors', async () => {
    vi.mocked(notificationsApi.getNotifications).mockResolvedValueOnce(
      sampleNotifications,
    );
    useNotificationsStore.setState({ deleteError: 'Previous error' });

    await useNotificationsStore.getState().fetchNotifications();

    const state = useNotificationsStore.getState();
    expect(state.notifications).toEqual(sampleNotifications);
    expect(state.isLoading).toBe(false);
    expect(state.error).toBeNull();
    expect(state.deleteError).toBeNull();
  });

  it('optimistically deletes a notification on success', async () => {
    useNotificationsStore.setState({ notifications: sampleNotifications });
    vi.mocked(notificationsApi.deleteNotification).mockResolvedValueOnce(
      undefined,
    );

    await useNotificationsStore.getState().deleteNotification(10);

    const state = useNotificationsStore.getState();
    expect(state.notifications).toHaveLength(1);
    expect(state.notifications[0].id).toBe(11);
    expect(state.deletingId).toBeNull();
    expect(state.deleteError).toBeNull();
  });

  it('rolls back notification removal and sets deleteError on failure', async () => {
    useNotificationsStore.setState({ notifications: sampleNotifications });
    vi.mocked(notificationsApi.deleteNotification).mockRejectedValueOnce(
      new Error('Server unavailable'),
    );

    await useNotificationsStore.getState().deleteNotification(10);

    const state = useNotificationsStore.getState();
    expect(state.notifications).toEqual(sampleNotifications);
    expect(state.deletingId).toBeNull();
    expect(state.deleteError).toBe('Server unavailable');
  });
});
