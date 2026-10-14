import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import api from '../services/api';

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'ai';
  read: boolean;
  timestamp: string;
  sender?: string;
  link?: string;
}

export interface NotificationStoreState {
  notifications: NotificationItem[];
  unreadCount: number;
  loading: boolean;

  // Actions
  fetchNotifications: () => Promise<void>;
  addNotification: (notification: Omit<NotificationItem, 'id' | 'read' | 'timestamp'>) => void;
  markAsRead: (id: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  removeNotification: (id: string) => void;
  clearAll: () => void;
}

function formatRelativeTime(dateStr?: string | null): string {
  if (!dateStr) return 'Recently';
  const diff = Date.now() - new Date(dateStr).getTime();
  if (isNaN(diff)) return 'Recently';
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return 'Yesterday';
  return `${days}d ago`;
}

interface BackendNotification {
  id: string;
  email_type: string;
  subject: string;
  body: string;
  scheduled_for: string;
  sent_at: string | null;
  status: string;
  created_at: string;
  read_at?: string | null;
  is_read: boolean;
  sender: string;
}

export const useNotificationStore = create<NotificationStoreState>()(
  persist(
    (set, get) => ({
      notifications: [],
      unreadCount: 0,
      loading: false,

      fetchNotifications: async () => {
        try {
          set({ loading: true });
          const res = await api.get<BackendNotification[]>('/api/notifications');
          const serverItems = res.data || [];
          const mapped: NotificationItem[] = serverItems.map((n) => ({
            id: n.id,
            title: n.subject || 'Message from Administrator',
            message: n.body,
            type: n.email_type === 'ADMIN_MESSAGE' ? 'warning' : 'info',
            read: Boolean(n.is_read || n.read_at),
            timestamp: formatRelativeTime(n.created_at),
            sender: n.sender || 'PlacementOS Admin',
            link: '/app/suggestions',
          }));

          set({
            notifications: mapped,
            unreadCount: mapped.filter((n) => !n.read).length,
          });
        } catch {
          // Keep existing local notifications if offline
        } finally {
          set({ loading: false });
        }
      },

      addNotification: (item) =>
        set((state) => {
          const newNotif: NotificationItem = {
            ...item,
            id: `notif-${Date.now()}`,
            read: false,
            timestamp: 'Just now',
          };
          const updated = [newNotif, ...state.notifications];
          return {
            notifications: updated,
            unreadCount: updated.filter((n) => !n.read).length,
          };
        }),

      markAsRead: async (id: string) => {
        try {
          await api.patch(`/api/notifications/${id}/read`);
        } catch {
          // continue with local optimistic update
        }
        set((state) => {
          const updated = state.notifications.map((n) => (n.id === id ? { ...n, read: true } : n));
          return {
            notifications: updated,
            unreadCount: updated.filter((n) => !n.read).length,
          };
        });
      },

      markAllAsRead: async () => {
        try {
          await api.post('/api/notifications/mark-all-read');
        } catch {
          // continue with local optimistic update
        }
        set((state) => ({
          notifications: state.notifications.map((n) => ({ ...n, read: true })),
          unreadCount: 0,
        }));
      },

      removeNotification: (id) =>
        set((state) => {
          const updated = state.notifications.filter((n) => n.id !== id);
          return {
            notifications: updated,
            unreadCount: updated.filter((n) => !n.read).length,
          };
        }),

      clearAll: () =>
        set({
          notifications: [],
          unreadCount: 0,
        }),
    }),
    {
      name: 'placementos_notifications',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
