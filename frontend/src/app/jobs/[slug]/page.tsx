'use client';
import { useParams, useRouter } from 'next/navigation';
import type { PublicJob } from '../../page';
import React, { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import { getApiBaseUrl } from '@/lib/env';
import { Alert, Button, Text, Textarea } from '@mantine/core';
import { motion } from 'motion/react';
import { CircleAlert, Plane } from 'lucide-react';
import Image from 'next/image';
import classes from './slug.module.css';
import Link from 'next/link';
import { getAccessRole, getAccessToken } from '@/lib/auth/tokens';

export type JobDetails = PublicJob & {
  companyName: string;
  logoUrl?: string;
  description: string;
};

export default function JobPage() {
  const { slug } = useParams();
  const [job, setJobs] = useState<JobDetails | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [coverLetter, setCoverLetter] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [applying, setApplying] = useState(false);
  const [applyError, setApplyError] = useState<string | null>(null);
  const [applied, setApplied] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const router = useRouter();
  const cityCode =
    job?.location?.city?.trim().slice(0, 3).toUpperCase() || '---';
  const countryCode =
    job?.location?.country?.trim().slice(0, 3).toUpperCase() || '---';
  const formatLabel = (value: string) => {
    const formatted = value.replaceAll('_', ' ').toLowerCase();

    return formatted.charAt(0).toUpperCase() + formatted.slice(1);
  };
  const handleJobDetails = useCallback(async () => {
    try {
      const { data } = await axios.get(`${getApiBaseUrl()}/jobs/${slug}`);
      setJobs(data);
      setError(null);
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 404) {
        setError('job does not exist');
        return;
      }

      setError('Could not load job details.');
    }
  }, [slug]);

  useEffect(() => {
    if (typeof slug !== 'string') {
      return;
    }

    void Promise.resolve().then(handleJobDetails);
  }, [slug, handleJobDetails]);
  async function handleApply() {
    const token = getAccessToken();
    setToken(token);
    if (!token) {
      router.push('/Login');
      return;
    }
    if (!job || !file) {
      return;
    }
    if (file.type !== 'application/pdf' || file.size > 5 * 1024 * 1024) {
      setApplyError('Choose a PDF of 5 MB or less.');
      return;
    }
    setApplying(true);
    const data = new FormData();
    data.append('file', file);
    if (coverLetter.trim()) {
      data.append('coverLetter', coverLetter.trim());
    }
    try {
      await axios.post(
        `${getApiBaseUrl()}/applications/jobs/${job._id}`,
        data,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      setApplied(true);
      setApplyError(null);
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        const message = error.response.data?.message ?? error.message;
        setApplyError(Array.isArray(message) ? message[0] : message);
        return;
      }
      setApplyError('Could not send the application.');
    } finally {
      setApplying(false);
    }
  }
  return (
    <div className={classes.page}>
      <Link className={classes.back} href="/">
        <span className={classes.backArrow}>←</span>
        ALL DEPARTURES
      </Link>
      {error && (
        <motion.div
          className={classes.error}
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
        >
          <Alert
            color="red"
            variant="light"
            radius="md"
            icon={<CircleAlert size={18} />}
            title="We couldn't find a job that matches you"
            withCloseButton
            onClose={() => setError(null)}
          >
            {error}
          </Alert>
        </motion.div>
      )}
      {!error && !job && <div className={classes.loading}>Loading</div>}
      {job && (
        <div className={classes.pass}>
          <div className={classes.passHeader}>
            <div className={classes.companyBlock}>
              {job.logoUrl ? (
                <Image
                  src={job.logoUrl}
                  alt={job.companyName}
                  width={64}
                  height={64}
                  className={classes.logo}
                  unoptimized
                />
              ) : (
                <div className={classes.logoFallback}>
                  {job.companyName?.charAt(0).toUpperCase()}
                </div>
              )}
              <div className={classes.company}>{job.companyName}</div>
            </div>
            <span className={classes.passLabel}>BOARDING PASS</span>
          </div>
          {job.isFeatured && (
            <div className={classes.priority}>PRIORITY BOARDING</div>
          )}
          <div className={classes.body}>
            <div className={classes.route}>
              <div>
                <div className={classes.code}>{cityCode}</div>
                <div className={classes.codeLabel}>
                  {job.location?.city || 'Unknown city'}
                </div>
              </div>
              <div className={classes.flightPath}>
                <Plane size={18} className={classes.plane} />
              </div>
              <div>
                <div className={classes.code}>{countryCode}</div>
                <div className={classes.codeLabel}>
                  {job.location?.country || 'Unknown country'}
                </div>
              </div>
            </div>
            <h1 className={classes.jobTitle}>{job.title}</h1>
            <div className={classes.infoGrid}>
              <div className={classes.infoCell}>
                <span className={classes.infoLabel}>Type</span>
                <span className={classes.infoValue}>
                  {job.employmentType ? formatLabel(job.employmentType) : '—'}
                </span>
              </div>
              <div className={classes.infoCell}>
                <span className={classes.infoLabel}>Workplace</span>
                <span className={classes.infoValue}>
                  {job.workPlaceTypeEnum
                    ? formatLabel(job.workPlaceTypeEnum)
                    : '—'}
                </span>
              </div>
              <div className={classes.infoCell}>
                <span className={classes.infoLabel}>Level</span>
                <span className={classes.infoValue}>
                  {job.experienceLevel ? formatLabel(job.experienceLevel) : '—'}
                </span>
              </div>
              <div className={classes.infoCell}>
                <span className={classes.infoLabel}>Category</span>
                <span className={classes.infoValue}>{job.category || '—'}</span>
              </div>
              <div className={classes.infoCell}>
                <span className={classes.infoLabel}>City</span>
                <span className={classes.infoValue}>
                  {job.location?.city || '—'}
                </span>
              </div>
              <div className={classes.infoCell}>
                <span className={classes.infoLabel}>Country</span>
                <span className={classes.infoValue}>
                  {job.location?.country || '—'}
                </span>
              </div>
            </div>
            <p className={classes.sectionLabel}>ABOUT THE ROLE</p>
            <p className={classes.description}>{job.description}</p>
            <p className={classes.sectionLabel}>SKILLS</p>
            <div className={classes.chips}>
              {(job.skills ?? []).map((skill) => (
                <span className={classes.chip} key={skill}>
                  {skill}
                </span>
              ))}
            </div>
            {getAccessRole() === 'candidate' ? (
              applied ? (
                <>
                  <p className={classes.sent}>Application sent </p>
                  <Link
                    className={classes.sentLink}
                    href="/candidate/applications"
                  >
                    View applications
                  </Link>
                </>
              ) : (
                <form
                  className={classes.apply}
                  onSubmit={(event) => {
                    event.preventDefault();
                    void handleApply();
                  }}
                >
                  <Textarea
                    classNames={{
                      input: classes.field,
                      label: classes.fieldLabel,
                    }}
                    label="Cover letter"
                    placeholder="Type your message..."
                    autosize
                    minRows={4}
                    maxLength={5000}
                    value={coverLetter}
                    onChange={(event) =>
                      setCoverLetter(event.currentTarget.value)
                    }
                  />
                  <input
                    className={classes.file}
                    type="file"
                    accept="application/pdf"
                    onChange={(event) =>
                      setFile(event.currentTarget.files?.[0] ?? null)
                    }
                  />
                  <Button
                    className={classes.applyButton}
                    type="submit"
                    loading={applying}
                    disabled={!file}
                  >
                    Apply
                  </Button>
                  {applyError && <Text c="red">{applyError}</Text>}
                </form>
              )
            ) : getAccessRole() === null ? (
              <Button
                className={classes.applyButton}
                onClick={() => router.push('/Login')}
              >
                Log in to apply
              </Button>
            ) : null}
          </div>

          <div className={classes.stub}>
            <div>
              <div className={classes.stubLabel}>SALARY</div>
              {job.salary?.isPublic && (
                <p className={classes.salary}>
                  {job.salary.min != null && job.salary.max != null
                    ? `${job.salary.currency ?? ''}${job.salary.min}–${job.salary.currency ?? ''}${job.salary.max}`
                    : job.salary.min != null
                      ? `${job.salary.currency ?? ''}${job.salary.min}`
                      : job.salary.max != null
                        ? `${job.salary.currency ?? ''}${job.salary.max}`
                        : ''}
                  {job.salary.period ? ` / ${job.salary.period}` : ''}
                </p>
              )}
              {job.salary?.isPublic === false && (
                <p className={`${classes.salary} ${classes.undisclosed}`}>
                  Salary not listed.
                </p>
              )}
            </div>
            <div className={classes.barcode}></div>
            <div className={classes.ticketNo}>{job.slug}</div>
          </div>
        </div>
      )}
    </div>
  );
}
