import { create } from 'zustand';

import type { NotificationItem } from '@/types/notifications';
import { notificationsApi } from '@/services/api';

interface NotificationsState {
  notifications: NotificationItem[];
  isLoading: boolean;
  error: string | null;
  deletingId: number | null;
  deleteError: string | null;
}

const initialState: NotificationsState = {
  notifications: [],
  isLoading: false,
  error: null,
  deletingId: null,
  deleteError: null,
};

interface NotificationsActions {
  fetchNotifications: () => Promise<void>;
  deleteNotification: (id: number) => Promise<void>;
  clearNotifications: () => void;
}

export const useNotificationsStore = create<NotificationsState & NotificationsActions>((set, get) => ({
  ...initialState,

  fetchNotifications: async () => {
    set({ isLoading: true, error: null, deleteError: null });
    try {
      const response = await notificationsApi.getNotifications();
      set({ notifications: response });
    } catch (error) {
      const errorMessage =
        (error as { message?: string })?.message ||
        'Failed to fetch notifications';
      set({ error: errorMessage });
    } finally {
      set({ isLoading: false });
    }
  },

  deleteNotification: async (id) => {
    const prevNotifications = get().notifications;
    set({
      notifications: prevNotifications.filter((item) => item.id !== id),
      deletingId: id,
      deleteError: null,
    });

    try {
      await notificationsApi.deleteNotification(id);
    } catch (error) {
      const errorMessage =
        (error as { message?: string })?.message ||
        'Failed to delete notification';
      set({
        notifications: prevNotifications,
        deleteError: errorMessage,
      });
    } finally {
      set({ deletingId: null });
    }
  },

  clearNotifications: () => set(initialState),
}));