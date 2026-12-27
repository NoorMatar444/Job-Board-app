'use client';
import { NestErrorBody } from '@/lib/api';
import { getAccessRole, getAccessToken } from '@/lib/auth/tokens';
import { getApiBaseUrl } from '@/lib/env';
import { useNotifications } from '@/providers/notification-provider';
import { Alert, Anchor, Select } from '@mantine/core';
import axios from 'axios';
import { CircleAlert } from 'lucide-react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useCallback, useEffect, useState } from 'react';
import classes from './applications.module.css';
type MyApplication = {
  _id: string;
  status: string;
  coverLetter?: string;
  resumeUrl: string;
  job: { _id: string; title: string; slug: string; status: string } | null;
};
function Applications() {
  const params = useSearchParams();
  const status = params.get('status') ?? '';
  const [applications, setApplications] = useState<MyApplication[]>([]);
  const [error, setError] = useState<string[] | null>(null);
  const { lastNotification } = useNotifications();
  function formatLabel(value: string) {
    const formatted = value.replaceAll('_', ' ').toLowerCase();
    return formatted.charAt(0).toUpperCase() + formatted.slice(1);
  }

  const router = useRouter();
  const load = useCallback(async () => {
    const token = getAccessToken();
    if (token === null) {
      router.replace('/Login');
      return;
    }
    if (getAccessRole() !== 'candidate') {
      router.replace('/');
      return;
    }
    try {
      const { data } = await axios.get(`${getApiBaseUrl()}/applications/me`, {
        headers: { Authorization: `Bearer ${token}` },
        params:
          status === 'pending' ||
          status === 'reviewing' ||
          status === 'accepted' ||
          status === 'rejected'
            ? { status }
            : {},
      });
      setApplications(data);
      setError(null);
    } catch (error) {
      if (axios.isAxiosError<NestErrorBody>(error) && error.response) {
        const message = error.response.data?.message ?? error.message;
        setError(Array.isArray(message) ? message : [message]);
      } else {
        setError([
          'Could not reach the server. Check your connection and try again.',
        ]);
      }
    }
  }, [status, router]);
  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void load();
    }, 0);
    return () => window.clearTimeout(timeoutId);
  }, [load]);
  useEffect(() => {
    if (!lastNotification) return;
    if (
      lastNotification.type === 'application_status_changed' ||
      lastNotification.type === 'job_closed'
    ) {
      const timeoutId = window.setTimeout(() => {
        void load();
      }, 0);
      return () => window.clearTimeout(timeoutId);
    }
  }, [lastNotification, load]);
  
  return (
    <div className={classes.page}>
      <Select
        className={classes.filter}
        classNames={{ input: classes.field }}
        placeholder="Any"
        clearable
        data={[
          {
            value: 'pending',
            label: 'pending',
          },
          {
            value: 'reviewing',
            label: 'reviewing',
          },
          {
            value: 'accepted',
            label: 'accepted',
          },
          {
            value: 'rejected',
            label: 'rejected',
          },
        ]}
        value={status || null}
        onChange={(value) =>
          router.push(
            value
              ? `/candidate/applications?status=${value}`
              : '/candidate/applications',
          )
        }
      />
      <div className={classes.list}>
        {applications.map((item) => (
          <div key={item._id} className={classes.row}>
            {item.job && (
              <Link className={classes.title} href={`/jobs/${item.job.slug}`}>
                {item.job.title}
              </Link>
            )}
            <Link
              className={`${classes.badge} ${classes[item.status]}`}
              href={`/candidate/applications/${item._id}`}
            >
              {formatLabel(item.status)}
            </Link>
            <Anchor className={classes.resume} href={item.resumeUrl}>
              Resume
            </Anchor>
          </div>
        ))}
      </div>

      {error ? (
        <Alert
          color="red"
          variant="light"
          radius="md"
          icon={<CircleAlert size={18} />}
          title="Something went wrong"
          withCloseButton
          onClose={() => setError(null)}
        >
          {error.map((message, index) => (
            <div key={`${message}-${index}`}>{message}</div>
          ))}
        </Alert>
      ) : (
        applications.length === 0 && (
          <div className={classes.empty}>No applications yet</div>
        )
      )}
    </div>
  );
}

export default function ApplicationsPage() {
  return (
    <Suspense fallback={null}>
      <Applications />
    </Suspense>
  );
}
