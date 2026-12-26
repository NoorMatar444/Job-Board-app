'use client';

import { readApiError } from '@/lib/api';
import { getAccessRole, getAccessToken } from '@/lib/auth/tokens';
import { getApiBaseUrl } from '@/lib/env';
import { Alert, SegmentedControl } from '@mantine/core';
import axios from 'axios';
import { CircleAlert } from 'lucide-react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useCallback, useEffect, useState } from 'react';
import classes from '../employer.module.css';

type MyJob = {
  _id: string;
  title: string;
  status: string;
  featuredUntil?: string;
  slug: string;
};

function isFeatured(job: MyJob) {
  return Boolean(job.featuredUntil && new Date(job.featuredUntil) > new Date());
}

function formatLabel(value: string) {
  const formatted = value.replaceAll('_', ' ').toLowerCase();
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

function EmployerJobsPage() {
  const [jobs, setJobs] = useState<MyJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string[] | null>(null);
  const [actingId, setActingId] = useState<string | null>(null);
  const params = useSearchParams();
  const status = params.get('status') ?? '';
  const router = useRouter();

  const loadJobs = useCallback(async () => {
    setLoading(true);
    const token = getAccessToken();
    if (token === null) {
      router.replace('/Login');
      return;
    }
    if (getAccessRole() !== 'employer') {
      router.replace('/');
      return;
    }
    try {
      const { data } = await axios.get(`${getApiBaseUrl()}/jobs/me`, {
        headers: { Authorization: `Bearer ${token}` },
        params:
          status === 'draft' ||
          status === 'published' ||
          status === 'closed' ||
          status === 'archived'
            ? { status }
            : {},
      });
      setJobs(Array.isArray(data) ? data : []);
      setError(null);
    } catch (error) {
      setError(readApiError(error));
    } finally {
      setLoading(false);
    }
  }, [router, status]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void loadJobs();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [loadJobs]);

  async function runAction(jobId: string, request: () => Promise<unknown>) {
    setActingId(jobId);
    try {
      await request();
      await loadJobs();
    } catch (error) {
      setError(readApiError(error));
    } finally {
      setActingId(null);
    }
  }

  function authHeaders() {
    const token = getAccessToken();
    if (token === null) {
      router.replace('/Login');
      return null;
    }
    return { Authorization: `Bearer ${token}` };
  }

  const tab =
    status === 'draft' ||
    status === 'published' ||
    status === 'closed' ||
    status === 'archived'
      ? status
      : 'all';

  return (
    <div className={classes.page}>
      <div className={classes.inner}>
        <div className={classes.header}>
          <h1 className={classes.title}>My jobs</h1>
          <Link className={classes.primary} href="/employer/jobs/new">
            New job
          </Link>
        </div>

        <SegmentedControl
          value={tab}
          data={[
            { label: 'All', value: 'all' },
            { label: 'Draft', value: 'draft' },
            { label: 'Published', value: 'published' },
            { label: 'Closed', value: 'closed' },
            { label: 'Archived', value: 'archived' },
          ]}
          onChange={(value) =>
            router.push(
              value === 'all' ? '/employer/jobs' : `/employer/jobs?status=${value}`,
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
        {!loading && !error && jobs.length === 0 && (
          <div className={classes.empty}>No jobs yet</div>
        )}

        {!loading && (
          <div className={classes.list}>
            {jobs.map((job) => (
              <div key={job._id} className={classes.row}>
                <div className={classes.rowTop}>
                  <span className={classes.jobTitle}>{job.title}</span>
                  <span className={`${classes.badge} ${classes[job.status] ?? ''}`}>
                    {formatLabel(job.status)}
                  </span>
                  {isFeatured(job) && (
                    <span className={`${classes.badge} ${classes.featured}`}>
                      Featured
                    </span>
                  )}
                </div>
                <div className={classes.actions}>
                  {(job.status === 'draft' || job.status === 'published') && (
                    <Link href={`/employer/jobs/${job._id}/edit`}>Edit</Link>
                  )}
                  <Link href={`/employer/jobs/${job._id}/applicants`}>
                    Applicants
                  </Link>
                  {job.status === 'draft' && (
                    <button
                      type="button"
                      disabled={actingId === job._id}
                      onClick={() => {
                        const headers = authHeaders();
                        if (!headers) return;
                        void runAction(job._id, () =>
                          axios.patch(
                            `${getApiBaseUrl()}/jobs/${job._id}/publish`,
                            {},
                            { headers },
                          ),
                        );
                      }}
                    >
                      Publish
                    </button>
                  )}
                  {job.status === 'published' && (
                    <button
                      type="button"
                      disabled={actingId === job._id}
                      onClick={() => {
                        const headers = authHeaders();
                        if (!headers) return;
                        void runAction(job._id, () =>
                          axios.patch(
                            `${getApiBaseUrl()}/jobs/${job._id}/close`,
                            {},
                            { headers },
                          ),
                        );
                      }}
                    >
                      Close
                    </button>
                  )}
                  {(job.status === 'draft' || job.status === 'closed') && (
                    <button
                      type="button"
                      disabled={actingId === job._id}
                      onClick={() => {
                        const headers = authHeaders();
                        if (!headers) return;
                        void runAction(job._id, () =>
                          axios.patch(
                            `${getApiBaseUrl()}/jobs/${job._id}/archive`,
                            {},
                            { headers },
                          ),
                        );
                      }}
                    >
                      Archive
                    </button>
                  )}
                  {job.status === 'published' && (
                    <button
                      type="button"
                      disabled={actingId === job._id}
                      onClick={() => {
                        const headers = authHeaders();
                        if (!headers) return;
                        void runAction(job._id, async () => {
                          const { data } = await axios.post<{ url: string }>(
                            `${getApiBaseUrl()}/jobs/${job._id}/feature`,
                            {},
                            { headers },
                          );
                          window.location.href = data.url;
                        });
                      }}
                    >
                      Feature
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function EmployerJobsRoute() {
  return (
    <Suspense fallback={null}>
      <EmployerJobsPage />
    </Suspense>
  );
}
