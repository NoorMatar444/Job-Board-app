'use client';

import { getAccessToken } from '@/lib/auth/tokens';
import { getApiBaseUrl } from '@/lib/env';
import { Button, Textarea } from '@mantine/core';
import axios from 'axios';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import classes from '../applications.module.css';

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

  useEffect(() => {
    if (typeof id !== 'string') return;

    async function load() {
      const token = getAccessToken();
      if (!token) {
        router.push('/Login');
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
        }
      }
    }

    void load();
  }, [id, router]);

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
            {application.status}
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
            }}
          >
            <Textarea
              classNames={{ input: classes.field, label: classes.fieldLabel }}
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
              await axios.delete(`${getApiBaseUrl()}/applications/me/${id}`, {
                headers: { Authorization: `Bearer ${token}` },
              });
              router.push('/candidate/applications');
            }}
          >
            Withdraw application
          </Button>
        )}
      </div>
    </div>
  );
}
