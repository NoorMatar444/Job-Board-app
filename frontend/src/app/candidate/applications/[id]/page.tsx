'use client';

import { getAccessRole, getAccessToken } from '@/lib/auth/tokens';
import { getApiBaseUrl } from '@/lib/env';
import { Button, Textarea } from '@mantine/core';
import axios from 'axios';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import classes from '../applications.module.css';
import type { NestErrorBody } from '@/lib/api';
import { useNotifications } from '@/providers/notification-provider';

function formatLabel(value: string) {
  const formatted = value.replaceAll('_', ' ').toLowerCase();
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

function readError(error: unknown, fallback: string) {
  if (axios.isAxiosError<NestErrorBody>(error) && error.response) {
    const message = error.response.data?.message ?? error.message;
    return Array.isArray(message) ? message.join(' ') : message;
  }
  return fallback;
}

type MyApplication = {
  _id: string;
  status: string;
  coverLetter?: string;
  resumeUrl: string;
  job: { _id: string; title: string; slug: string; status: string } | null;
};
export default function Application() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [application, setApplication] = useState<MyApplication>();
  const [file, setFile] = useState<File | null>(null);
  const [coverLetter, setCoverLetter] = useState('');
  const { id } = useParams();
  const { lastNotification } = useNotifications();

  const load = useCallback(async () => {
    const token = getAccessToken();
    if (!token) {
      router.push('/Login');
      return;
    }
    if (getAccessRole() !== 'candidate') {
      router.replace('/');
      return;
    }
    try {
      const { data } = await axios.get(
        `${getApiBaseUrl()}/applications/me/${id}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      setApplication(data);
      setCoverLetter(data.coverLetter ?? '');
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 404) {
        setError(`application does not exist`);
        return;
      }
      setError(readError(error, 'Could not load the application.'));
    }
  }, [id, router]);
  useEffect(() => {
    if (typeof id !== 'string') return;
    const timeoutId = window.setTimeout(() => {
      void load();
    }, 0);
    return () => window.clearTimeout(timeoutId);
  }, [id, load]);
  useEffect(() => {
    if (!lastNotification || typeof id !== 'string') return;
    if (
      lastNotification.application === id &&
      (lastNotification.type === 'application_status_changed' ||
        lastNotification.type === 'job_closed')
    ) {
      const timeoutId = window.setTimeout(() => {
        void load();
      }, 0);
      return () => window.clearTimeout(timeoutId);
    }
  }, [id, lastNotification, load]);
  const canEdit = application?.status === 'pending';
  async function handleReplace() {
    const token = getAccessToken();
    if (!token) {
      router.push('/Login');
      return;
    }
    if (
      !file ||
      file.type !== 'application/pdf' ||
      file.size > 5 * 1024 * 1024
    ) {
      setError('choose a pdf of 5 MB or less');
      return;
    }
    const formData = new FormData();
    formData.append('file', file);
    try {
      await axios.patch(
        `${getApiBaseUrl()}/applications/me/${id}/resume`,
        formData,
        { headers: { Authorization: `Bearer ${token}` } },
      );
      const { data } = await axios.get(
        `${getApiBaseUrl()}/applications/me/${id}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      setApplication(data);
      setError(null);
    } catch (error) {
      setError(readError(error, 'Could not replace the resume.'));
    }
  }
  const token = getAccessToken();
  return (
    <div className={classes.page}>
      <Link className={classes.back} href="/candidate/applications">
        ← MY APPLICATIONS
      </Link>

      <div className={classes.card}>
        {error && <p>{error}</p>}
        {application?.job && (
          <Link
            className={classes.jobTitle}
            href={`/jobs/${application.job.slug}`}
          >
            {application.job.title}
          </Link>
        )}
        {application && (
          <span className={`${classes.badge} ${classes[application.status]}`}>
            {formatLabel(application.status)}
          </span>
        )}
        {application?.coverLetter && (
          <p className={classes.letter}>{application.coverLetter}</p>
        )}
        {application && (
          <a className={classes.resume} href={application.resumeUrl}>
            Resume
          </a>
        )}

        {canEdit && (
          <form
            className={classes.apply}
            onSubmit={async (event) => {
              event.preventDefault();
              if (!token) {
                router.push('/Login');
                return;
              }
              try {
                await axios.patch(
                  `${getApiBaseUrl()}/applications/me/${id}`,
                  { coverLetter },
                  {
                    headers: { Authorization: `Bearer ${token}` },
                  },
                );
                const { data } = await axios.get(
                  `${getApiBaseUrl()}/applications/me/${id}`,
                  {
                    headers: { Authorization: `Bearer ${token}` },
                  },
                );
                setApplication(data);
                setCoverLetter(data.coverLetter ?? '');
                setError(null);
              } catch (error) {
                setError(readError(error, 'Could not save the cover letter.'));
              }
            }}
          >
            <Textarea
              classNames={{
                input: classes.cardField,
                label: classes.fieldLabel,
              }}
              value={coverLetter}
              onChange={(event) => setCoverLetter(event.target.value)}
            ></Textarea>
            <button className={classes.applyButton} type="submit">
              Save
            </button>
          </form>
        )}
        {canEdit && (
          <>
            <div className={classes.actions}>
              <input
                type="file"
                accept="application/pdf"
                onChange={(event) => setFile(event.target.files?.[0] ?? null)}
              />
              <button
                className={classes.applyButton}
                type="button"
                onClick={() => void handleReplace()}
              >
                Replace resume
              </button>
            </div>
          </>
        )}
        {canEdit && (
          <Button
            className={classes.withdraw}
            onClick={async () => {
              const token = getAccessToken();
              if (!token) {
                router.push('/Login');
                return;
              }
              try {
                await axios.delete(`${getApiBaseUrl()}/applications/me/${id}`, {
                  headers: { Authorization: `Bearer ${token}` },
                });
                router.push('/candidate/applications');
              } catch (error) {
                setError(
                  readError(error, 'Could not withdraw the application.'),
                );
              }
            }}
          >
            Withdraw application
          </Button>
        )}
      </div>
    </div>
  );
}
