'use client';
import { useRouter } from 'next/navigation';
import { useNotifications } from '@/providers/notification-provider';
import { useEffect, useRef, useState } from 'react';
import classes from './notificationBell.module.css';
import { Bell } from 'lucide-react';
import { notificationHref } from '@/lib/notifications';

export default function NotificationBell() {
  const router = useRouter();
  const { items, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    function handleMouseDown(event: MouseEvent) {
      if (
        wrapRef.current &&
        event.target instanceof Node &&
        !wrapRef.current.contains(event.target)
      ) {
        setOpen(false);
      }
    }

    document.addEventListener('mousedown', handleMouseDown);

    return () => {
      document.removeEventListener('mousedown', handleMouseDown);
    };
  }, []);

  async function openItem(id: string, href: string) {
    const item = items.find((row) => row._id === id);
    if (item && !item.isRead) {
      await markAsRead(id);
    }
    setOpen(false);
    router.push(href);
  }
  return (
    <div className={classes.wrap} ref={wrapRef}>
      <button
        type="button"
        className={classes.button}
        aria-label="Notifications"
        onClick={() => setOpen((current) => !current)}
      >
        <Bell size={18}></Bell>
        {unreadCount > 0 && (
          <span className={classes.badge}>
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>
      {open && (
        <div className={classes.dropdown}>
          <div className={classes.header}>
            <span>Notifications</span>
            {unreadCount > 0 && (
              <button
                type="button"
                className={classes.markAll}
                onClick={() => void markAllAsRead()}
              >
                Mark all read
              </button>
            )}
          </div>
          {items.length === 0 ? (
            <div className={classes.empty}>No notifications yet</div>
          ) : (
            items.map((item) => (
              <button
                type="button"
                key={item._id}
                className={`${classes.item} ${item.isRead ? '' : classes.unread}`}
                onClick={() => void openItem(item._id, notificationHref(item))}
              >
                <span className={classes.title}>{item.title}</span>
                <span className={classes.message}>{item.message}</span>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}
