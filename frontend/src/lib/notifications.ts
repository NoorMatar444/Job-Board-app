export type NotificationType =
  | 'application_received'
  | 'application_status_changed'
  | 'job_closed';

export type AppNotification = {
  _id: string;
  type: NotificationType;
  title: string;
  message: string;
  isRead: boolean;
  job?: string;
  application?: string;
  metadata?: { jobTitle?: string; status?: string };
  createdAt?: string;
};

export function notificationId(value: unknown): string | undefined {
  if (value == null || value === '') return undefined;
  if (typeof value === 'string') return value;
  if (typeof value === 'object') {
    if ('_id' in value) {
      return notificationId((value as { _id: unknown })._id);
    }
    const text = String(value);
    if (text && text !== '[object Object]') return text;
  }
  return undefined;
}

export function normalizeNotification(
  item: AppNotification & { job?: unknown; application?: unknown },
): AppNotification {
  return {
    ...item,
    _id: notificationId(item._id) ?? String(item._id),
    job: notificationId(item.job),
    application: notificationId(item.application),
  };
}

export function notificationHref(item: AppNotification): string {
  if (item.type === 'application_received' && item.job) {
    return `/employer/jobs/${item.job}/applicants`;
  }
  if (item.type === 'application_status_changed' && item.application) {
    return `/candidate/applications/${item.application}`;
  }
  if (item.type === 'job_closed') {
    return '/candidate/applications';
  }
  return '/';
}
