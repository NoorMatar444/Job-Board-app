'use client';

import { getApiBaseUrl } from '@/lib/env';
import axios from 'axios';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Button } from '@mantine/core';
import { getAccessRole, getAccessToken } from '@/lib/auth/tokens';
import { useRouter } from 'next/navigation';
import classes from '../applications/applications.module.css';

type SavedJob = {
  _id: string;
  job: { _id: string; title: string; slug: string; status: string } | null;
};
export default function SavedJob() {
  const router = useRouter();
  const [savedJob, setSavedJob] = useState<SavedJob[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const token = getAccessToken();
    if (!token) {
      router.replace('/Login');
      return;
    }
    if (getAccessRole() !== 'candidate') {
      router.replace('/');
      return;
    }
    axios
      .get(`${getApiBaseUrl()}/saved-jobs/me`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then(({ data }) => setSavedJob(data))
      .catch(() => setError('Could not load saved jobs.'))
      .finally(() => setLoading(false));
  }, [router]);

  return (
    <div className={classes.page}>
      {loading && <p className={classes.empty}>Loading</p>}
      {!loading && savedJob.length === 0 && (
        <p className={classes.empty}>No saved jobs.</p>
      )}
      {error && <p>{error}</p>}
      <div className={classes.list}>
      {savedJob.map((item) =>
        item.job ? (
          <div key={item._id} className={classes.row}>
            <Link className={classes.title} href={`/jobs/${item.job.slug}`}>
              {item.job.title}
            </Link>
            <span className={`${classes.badge} ${classes[item.job.status]}`}>
              {item.job.status}
            </span>
            <Button
              className={classes.withdraw}
              onClick={async () => {
                const token = getAccessToken();
                try {
                  await axios.delete(
                    `${getApiBaseUrl()}/saved-jobs/jobs/${item.job?._id}`,
                    {
                      headers: { Authorization: `Bearer ${token}` },
                    },
                  );
                  // removes only the row whose _id is the one you clicked
                  setSavedJob((current) =>
                    current.filter((row) => row._id !== item._id),
                  );
                } catch (error) {
                  if (
                    axios.isAxiosError(error) &&
                    error.response?.status === 404
                  ) {
                    setError(`you have not saved this job`);
                    setSavedJob((current) =>
                      current.filter((row) => row._id !== item._id),
                    );
                    return;
                  }
                }
              }}
            >
              Unsave
            </Button>
          </div>
        ) : null,
      )}
      </div>
    </div>
  );
}
