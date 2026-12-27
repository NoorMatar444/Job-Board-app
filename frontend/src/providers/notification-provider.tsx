'use client';
import {
  normalizeNotification,
  type AppNotification,
} from '@/lib/notifications';
import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { usePathname } from 'next/navigation';
import type { Socket } from 'socket.io-client';
import { getAccessToken } from '@/lib/auth/tokens';
import axios from 'axios';
import { getApiBaseUrl } from '@/lib/env';
import { connectNotificationSocket } from '@/lib/socket';
import { notifications } from '@mantine/notifications';

export type NotificationContextValue = {
  items: AppNotification[];
  unreadCount: number;
  lastNotification: AppNotification | null;
  markAsRead: (id: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
};
const NotificationContext = createContext<NotificationContextValue | null>(
  null,
);
export function useNotifications() {
  const value = useContext(NotificationContext);
  if (value === null) {
    throw new Error(
      'useNotifications must be used inside NotificationProvider',
    );
  }
  return value;
}
export default function NotificationProvider({
  children,
}: {
  children: ReactNode;
}) {
  const pathname = usePathname();
  const socketRef = useRef<Socket | null>(null); // keep the live socket without causing a re-render.
  const [items, setItems] = useState<AppNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [lastNotification, setLastNotification] =
    useState<AppNotification | null>(null);
  const resetInbox = useCallback(() => {
    setItems([]);
    setUnreadCount(0);
    setLastNotification(null);
  }, []);
  const loadInbox = useCallback(async () => {
    const token = getAccessToken();
    if (!token) {
      resetInbox();
      return;
    }
    const [list, count] = await Promise.all([
      axios.get<AppNotification[]>(`${getApiBaseUrl()}/notifications/me`, {
        headers: { Authorization: `Bearer ${token}` },
      }),
      axios.get<number>(`${getApiBaseUrl()}/notifications/me/unread-count`, {
        headers: { Authorization: `Bearer ${token}` },
      }),
    ]);
    setItems(
      Array.isArray(list.data) ? list.data.map(normalizeNotification) : [],
    );
    setUnreadCount(typeof count.data === 'number' ? count.data : 0);
  }, [resetInbox]);
  const markAsRead = useCallback(async (id: string) => {
    const token = getAccessToken();
    if (!token) {
      return;
    }
    await axios.patch(
      `${getApiBaseUrl()}/notifications/me/${id}/read`,
      {},
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );
    setItems((current) =>
      current.map((item) =>
        item._id === id ? { ...item, isRead: true } : item,
      ),
    );
  }, []);
  const markAllAsRead = useCallback(async () => {
    const token = getAccessToken();
    if (!token) {
      return;
    }
    await axios.patch(
      `${getApiBaseUrl()}/notifications/me/read-all`,
      {},
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );
    setItems((current) => current.map((item) => ({ ...item, isRead: true })));
    setUnreadCount(0);
  }, []);
  useEffect(() => {
    const token = getAccessToken();
    if (!token) {
      // That is logout, and also the first visit while logged out.
      socketRef.current?.disconnect();
      socketRef.current = null;
      queueMicrotask(resetInbox);
      return;
    }
    let cancelled = false;
    async function start() {
      try {
        await loadInbox();
      } catch {
        /* inbox can stay empty; still try the socket */
      }
      if (cancelled) {
        return;
      }
      socketRef.current?.disconnect();
      const socket = connectNotificationSocket();
      if (socket === null) {
        return;
      }
      socketRef.current = socket;
      socket.on('notification', (payload: AppNotification) => {
        const next = normalizeNotification(payload);
        setItems((current) => {
          if (current.some((item) => item._id === next._id)) return current;
          return [next, ...current];
        });
        setLastNotification(next);
        notifications.show({
          title: next.title,
          message: next.message,
          color: 'brand',
        });
      });
      socket.on('unread-count', (payload: { count: number }) => {
        setUnreadCount(payload.count);
      });
      socket.on('notification-read', (payload: { notificationId: string }) => {
        setItems((current) =>
          current.map((item) =>
            item._id === payload.notificationId
              ? { ...item, isRead: true }
              : item,
          ),
        );
      });
    }

    void start();

    return () => {
      cancelled = true;
      socketRef.current?.off('notification');
      socketRef.current?.off('unread-count');
      socketRef.current?.off('notification-read');
      socketRef.current?.disconnect();
      socketRef.current = null;
    };
  }, [pathname, loadInbox, resetInbox]);
  const value = useMemo(
    () => ({
      items,
      unreadCount,
      lastNotification,
      markAsRead,
      markAllAsRead,
    }),
    [items, unreadCount, lastNotification, markAsRead, markAllAsRead],
  );

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
}
