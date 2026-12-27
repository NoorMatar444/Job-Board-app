'use client';

import { readApiError } from '@/lib/api';
import { getAccessRole, getAccessToken } from '@/lib/auth/tokens';
import { getApiBaseUrl } from '@/lib/env';
import { Alert, Select } from '@mantine/core';
import axios from 'axios';
import { CircleAlert } from 'lucide-react';
import Link from 'next/link';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useCallback, useEffect, useState } from 'react';
import classes from '../../../employer.module.css';
import { useNotifications } from '@/providers/notification-provider';

type Applicant = {
  _id: string;
  status: string;
  coverLetter?: string;
  resumeUrl: string;
  candidate: { _id: string; userName: string; email: string } | null;
};

function formatLabel(value: string) {
  const formatted = value.replaceAll('_', ' ').toLowerCase();
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

function ApplicantsPage() {
  const router = useRouter();
  const params = useSearchParams();
  const status = params.get('status') ?? '';
  const { id } = useParams<{ id: string }>();
  const [applications, setApplications] = useState<Applicant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string[] | null>(null);
  const [actingId, setActingId] = useState<string | null>(null);
  const { lastNotification } = useNotifications();
  const loadApplicants = useCallback(async () => {
    const token = getAccessToken();
    if (!token) {
      router.replace('/Login');
      return;
    }
    if (getAccessRole() !== 'employer') {
      router.replace('/');
      return;
    }
    if (typeof id !== 'string') {
      setError(['job does not exist']);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const { data } = await axios.get<Applicant[]>(
        `${getApiBaseUrl()}/applications/jobs/${id}`,
        {
          headers: { Authorization: `Bearer ${token}` },
          params:
            status === 'pending' ||
            status === 'reviewing' ||
            status === 'accepted' ||
            status === 'rejected'
              ? { status }
              : {},
        },
      );
      setApplications(Array.isArray(data) ? data : []);
      setError(null);
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 404) {
        setApplications([]);
        setError(['job does not exist']);
        return;
      }
      setError(readApiError(error));
    } finally {
      setLoading(false);
    }
  }, [id, router, status]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void loadApplicants();
    }, 0);
    return () => window.clearTimeout(timeoutId);
  }, [loadApplicants]);
  useEffect(() => {
    if (!lastNotification || typeof id !== 'string') return;
    if (
      lastNotification.type === 'application_received' &&
      lastNotification.job === id
    ) {
      const timeoutId = window.setTimeout(() => {
        void loadApplicants();
      }, 0);
      return () => window.clearTimeout(timeoutId);
    }
  }, [id, lastNotification, loadApplicants]);
  async function changeStatus(
    nextStatus: string | null,
    applicationId: string,
  ) {
    const token = getAccessToken();
    if (!token) {
      router.replace('/Login');
      return;
    }
    if (
      !nextStatus ||
      (nextStatus !== 'reviewing' &&
        nextStatus !== 'accepted' &&
        nextStatus !== 'rejected')
    ) {
      return;
    }

    setActingId(applicationId);
    try {
      await axios.patch(
        `${getApiBaseUrl()}/applications/jobs/${id}/${applicationId}/status`,
        { status: nextStatus },
        { headers: { Authorization: `Bearer ${token}` } },
      );
      await loadApplicants();
    } catch (error) {
      setError(readApiError(error));
    } finally {
      setActingId(null);
    }
  }

  const filterValue =
    status === 'pending' ||
    status === 'reviewing' ||
    status === 'accepted' ||
    status === 'rejected'
      ? status
      : null;

  return (
    <div className={classes.page}>
      <div className={classes.inner}>
        <Link className={classes.back} href="/employer/jobs">
          ← MY JOBS
        </Link>
        <h1 className={classes.title}>Applicants</h1>
        <Select
          placeholder="Any"
          clearable
          data={[
            { value: 'pending', label: 'Pending' },
            { value: 'reviewing', label: 'Reviewing' },
            { value: 'accepted', label: 'Accepted' },
            { value: 'rejected', label: 'Rejected' },
          ]}
          value={filterValue}
          onChange={(value) =>
            router.push(
              value
                ? `/employer/jobs/${id}/applicants?status=${value}`
                : `/employer/jobs/${id}/applicants`,
            )
          }
        />
        {loading && <div className={classes.empty}>Loading</div>}
        {error && (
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
        )}
        {!loading && !error && applications.length === 0 && (
          <div className={classes.empty}>No applicants yet</div>
        )}
        {!loading && (
          <div className={classes.list}>
            {applications.map((application) => (
              <div key={application._id} className={classes.row}>
                <div className={classes.rowTop}>
                  <span className={classes.jobTitle}>
                    {application.candidate?.userName ?? 'Unknown candidate'}
                  </span>
                  <span
                    className={`${classes.badge} ${classes[application.status] ?? ''}`}
                  >
                    {formatLabel(application.status)}
                  </span>
                </div>
                {application.candidate?.email && (
                  <p className={classes.meta}>{application.candidate.email}</p>
                )}
                {application.coverLetter && (
                  <p className={classes.meta}>{application.coverLetter}</p>
                )}
                <div className={classes.actions}>
                  <a
                    href={application.resumeUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Resume
                  </a>
                </div>
                <Select
                  placeholder="Change status"
                  data={[
                    { value: 'reviewing', label: 'Reviewing' },
                    { value: 'accepted', label: 'Accepted' },
                    { value: 'rejected', label: 'Rejected' },
                  ]}
                  value={
                    application.status === 'reviewing' ||
                    application.status === 'accepted' ||
                    application.status === 'rejected'
                      ? application.status
                      : null
                  }
                  disabled={actingId === application._id}
                  onChange={(value) => {
                    void changeStatus(value, application._id);
                  }}
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function ApplicantsRoute() {
  return (
    <Suspense fallback={null}>
      <ApplicantsPage />
    </Suspense>
  );
}
