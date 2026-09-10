import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'ai';
  read: boolean;
  timestamp: string;
  link?: string;
}

export interface NotificationStoreState {
  notifications: NotificationItem[];
  unreadCount: number;

  // Actions
  addNotification: (notification: Omit<NotificationItem, 'id' | 'read' | 'timestamp'>) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  removeNotification: (id: string) => void;
  clearAll: () => void;
}

const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-1',
    title: 'Google SDE On-Campus Drive Scheduled',
    message: 'Google Day-1 placement drive registration opens in 18 days. Review your 72% readiness benchmark.',
    type: 'warning',
    read: false,
    timestamp: '10m ago',
    link: '/app/companies',
  },
  {
    id: 'notif-2',
    title: 'ATS Resume Score Updated to 86%',
    message: 'Added STAR leadership metrics to CloudScale Systems internship description.',
    type: 'success',
    read: false,
    timestamp: '2h ago',
    link: '/app/resume',
  },
  {
    id: 'notif-3',
    title: 'AI Mentor Suggestion Available',
    message: 'Your interview vocal pace shows 138 WPM with 92% clarity. Focus on eliminating edge-case filler pauses.',
    type: 'ai',
    read: true,
    timestamp: '1d ago',
    link: '/app/mentor',
  },
];

export const useNotificationStore = create<NotificationStoreState>()(
  persist(
    (set) => ({
      notifications: INITIAL_NOTIFICATIONS,
      unreadCount: INITIAL_NOTIFICATIONS.filter((n) => !n.read).length,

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

      markAsRead: (id) =>
        set((state) => {
          const updated = state.notifications.map((n) => (n.id === id ? { ...n, read: true } : n));
          return {
            notifications: updated,
            unreadCount: updated.filter((n) => !n.read).length,
          };
        }),

      markAllAsRead: () =>
        set((state) => ({
          notifications: state.notifications.map((n) => ({ ...n, read: true })),
          unreadCount: 0,
        })),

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
      name: 'career_os_notifications',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
