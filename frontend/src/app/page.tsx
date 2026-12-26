'use client';

import { getApiBaseUrl } from '@/lib/env';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useCallback, useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { jobFilterSchema, jobFilterSchemaType } from './schema/jobFilterSchema';
import { zodResolver } from '@hookform/resolvers/zod';
import axios from 'axios';
import { NestErrorBody } from '@/lib/api';
import { Alert, Button, Select, TextInput } from '@mantine/core';
import { AnimatePresence, motion } from 'motion/react';
import { CircleAlert, Heart, Plane } from 'lucide-react';
import classes from '../app/jobs.module.css';
import { getAccessRole, getAccessToken } from '@/lib/auth/tokens';
import Link from 'next/link';

export type PublicJob = {
  _id: string;
  slug: string;
  title: string;
  category: string;
  employmentType: string;
  workPlaceTypeEnum: string;
  experienceLevel: string;
  skills: string[];
  location: {
    city?: string;
    country?: string;
  };
  salary?:
    | {
        isPublic: false;
      }
    | {
        isPublic: true;
        min?: number;
        max?: number;
        currency?: string;
        period?: string;
      };
  isFeatured: boolean;
};

const formatLabel = (value: string) => {
  const formatted = value.replaceAll('_', ' ').toLowerCase();

  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
};

function Jobs() {
  const [jobs, setJobs] = useState<PublicJob[]>([]);
  const [error, setError] = useState<string[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [savedIds, setSavedIds] = useState<string[]>([]);

  const router = useRouter();
  const searchParams = useSearchParams();

  function filtersFromUrl(): jobFilterSchemaType {
    return {
      keyword: searchParams.get('keyword') ?? '',
      category: searchParams.get('category') ?? '',
      city: searchParams.get('city') ?? '',
      country: searchParams.get('country') ?? '',
      skills: searchParams.get('skills') ?? '',
      employmentType: searchParams.get('employmentType') ?? '',
      workPlaceTypeEnum: searchParams.get('workPlaceTypeEnum') ?? '',
      experienceLevel: searchParams.get('experienceLevel') ?? '',
    } as jobFilterSchemaType;
  }
  const form = useForm<jobFilterSchemaType>({
    defaultValues: {
      keyword: '',
      category: '',
      city: '',
      country: '',
      skills: '',
      employmentType: '',
      workPlaceTypeEnum: '',
      experienceLevel: '',
    },
    resolver: zodResolver(jobFilterSchema),
  });

  const { control, handleSubmit, getValues, reset } = form;

  // API request
  const fetchJobs = useCallback(async (values: jobFilterSchemaType) => {
    const {
      keyword,
      category,
      city,
      country,
      skills,
      employmentType,
      workPlaceTypeEnum,
      experienceLevel,
    } = values;

    try {
      const params = {
        ...(String(keyword ?? '').trim()
          ? { keyword: String(keyword ?? '').trim() }
          : {}),
        ...(String(category ?? '').trim()
          ? { category: String(category ?? '').trim() }
          : {}),
        ...(String(city ?? '').trim()
          ? { city: String(city ?? '').trim() }
          : {}),
        ...(String(country ?? '').trim()
          ? { country: String(country ?? '').trim() }
          : {}),
        ...(String(skills ?? '').trim()
          ? { skills: String(skills ?? '').trim() }
          : {}),
        ...(employmentType ? { employmentType } : {}),
        ...(workPlaceTypeEnum ? { workPlaceTypeEnum } : {}),
        ...(experienceLevel ? { experienceLevel } : {}),
      };

      const { data } = await axios.get(`${getApiBaseUrl()}/jobs`, { params });

      setJobs(Array.isArray(data) ? data : []);
    } catch (error) {
      if (axios.isAxiosError<NestErrorBody>(error) && error.response) {
        const message = error.response.data?.message ?? error.message;

        const messages = Array.isArray(message) ? message : [message];

        setError(messages);
      } else {
        setError([
          'Could not reach the server. Check your connection and try again.',
        ]);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  // Form submission
  const jobLoads = useCallback(
    (values: jobFilterSchemaType) => {
      const params = {
        ...(values.keyword.trim() ? { keyword: values.keyword.trim() } : {}),
        ...(values.category.trim() ? { category: values.category.trim() } : {}),
        ...(values.city.trim() ? { city: values.city.trim() } : {}),
        ...(values.country.trim() ? { country: values.country.trim() } : {}),
        ...(values.skills.trim() ? { skills: values.skills.trim() } : {}),
        ...(values.employmentType
          ? { employmentType: values.employmentType }
          : {}),
        ...(values.workPlaceTypeEnum
          ? { workPlaceTypeEnum: values.workPlaceTypeEnum }
          : {}),
        ...(values.experienceLevel
          ? { experienceLevel: values.experienceLevel }
          : {}),
      };

      const query = new URLSearchParams(params).toString();
      router.push(query ? `/?${query}` : '/');
    },
    [router],
  );

  useEffect(() => {
    const values = filtersFromUrl();
    const timeoutId = window.setTimeout(() => {
      reset(values);
      setError(null);
      setLoading(true);
      void fetchJobs(values);
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [searchParams, reset, fetchJobs]);
  const [token, setToken] = useState<string | null>(null);
  useEffect(() => {
    const accessToken = getAccessToken();
    setToken(accessToken);
    if (getAccessRole() !== 'candidate' || !accessToken) {
      return;
    }
    void axios
      .get(`${getApiBaseUrl()}/saved-jobs/me`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      })
      .then(({ data }) => {
        const ids = data.flatMap((item: { job?: { _id: string } | null }) =>
          item.job ? [item.job._id] : [],
        );
        setSavedIds(ids);
      });
  }, []);
  async function toggleSave(jobId: string) {
    const accessToken = getAccessToken();
    if (!accessToken) {
      router.push('/Login');
      return;
    }
    if (savedIds.includes(jobId)) {
      await axios.delete(`${getApiBaseUrl()}/saved-jobs/jobs/${jobId}`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      setSavedIds((current) => current.filter((id) => id !== jobId));
      return;
    } else {
      try {
        await axios.post(
          `${getApiBaseUrl()}/saved-jobs/jobs/${jobId}`,
          {},
          {
            headers: { Authorization: `Bearer ${accessToken}` },
          },
        );
        setSavedIds((current) => [...current, jobId]);
      } catch (error) {
        if (axios.isAxiosError(error) && error.response?.status === 409) {
          setSavedIds((current) =>
            current.includes(jobId) ? current : [...current, jobId],
          );
        }
      }
    }
  }
  return (
    <main className={classes.page}>
      <div className={classes.inner}>
        <p className={classes.eyebrow}>Departures · Gulf</p>

        <h1 className={classes.title}>
          Where are you flying{' '}
          <span className={classes.titleAccent}>next?</span>
        </h1>
        {getAccessRole() === 'candidate' && (
          <p className={classes.nav}>
            <Link className={classes.navLink} href="/candidate/applications">
              My applications
            </Link>
            <Link className={classes.navLink} href="/candidate/saved">
              Saved
            </Link>
          </p>
        )}
        <form className={classes.console} onSubmit={handleSubmit(jobLoads)}>
          <Controller
            name="keyword"
            control={control}
            render={({ field, fieldState }) => (
              <TextInput
                {...field}
                label="Keyword"
                placeholder="Job title..."
                classNames={{
                  input: classes.field,
                  label: classes.fieldLabel,
                }}
                error={fieldState.error?.message}
              />
            )}
          />

          <Controller
            name="category"
            control={control}
            render={({ field, fieldState }) => (
              <TextInput
                {...field}
                label="Category"
                placeholder="Category..."
                classNames={{
                  input: classes.field,
                  label: classes.fieldLabel,
                }}
                error={fieldState.error?.message}
              />
            )}
          />

          <Controller
            name="city"
            control={control}
            render={({ field, fieldState }) => (
              <TextInput
                {...field}
                label="City"
                placeholder="City..."
                classNames={{
                  input: classes.field,
                  label: classes.fieldLabel,
                }}
                error={fieldState.error?.message}
              />
            )}
          />

          <Controller
            name="country"
            control={control}
            render={({ field, fieldState }) => (
              <TextInput
                {...field}
                label="Country"
                placeholder="Country..."
                classNames={{
                  input: classes.field,
                  label: classes.fieldLabel,
                }}
                error={fieldState.error?.message}
              />
            )}
          />

          <Controller
            name="skills"
            control={control}
            render={({ field, fieldState }) => (
              <TextInput
                {...field}
                label="Skills"
                placeholder="React, TypeScript..."
                classNames={{
                  input: classes.field,
                  label: classes.fieldLabel,
                }}
                error={fieldState.error?.message}
              />
            )}
          />

          <Controller
            name="employmentType"
            control={control}
            render={({ field, fieldState }) => (
              <Select
                label="Employment type"
                placeholder="Any"
                data={[
                  { value: 'full_time', label: 'Full time' },
                  { value: 'part_time', label: 'Part time' },
                  { value: 'contract', label: 'Contract' },
                  { value: 'internship', label: 'Internship' },
                  { value: 'freelance', label: 'Freelance' },
                ]}
                value={field.value || null}
                onChange={(value) => field.onChange(value ?? '')}
                classNames={{
                  input: classes.field,
                  label: classes.fieldLabel,
                }}
                error={fieldState.error?.message}
              />
            )}
          />

          <Controller
            name="workPlaceTypeEnum"
            control={control}
            render={({ field, fieldState }) => (
              <Select
                label="Workplace"
                data={[
                  { value: 'on_site', label: 'On site' },
                  { value: 'remote', label: 'Remote' },
                  { value: 'hybrid', label: 'Hybrid' },
                ]}
                value={field.value || null}
                onChange={(value) => field.onChange(value ?? '')}
                classNames={{
                  input: classes.field,
                  label: classes.fieldLabel,
                }}
                error={fieldState.error?.message}
              />
            )}
          />

          <Controller
            name="experienceLevel"
            control={control}
            render={({ field, fieldState }) => (
              <Select
                label="Experience"
                data={[
                  { value: 'junior', label: 'Junior' },
                  { value: 'mid', label: 'Mid' },
                  { value: 'senior', label: 'Senior' },
                  { value: 'lead', label: 'Lead' },
                ]}
                value={field.value || null}
                onChange={(value) => field.onChange(value ?? '')}
                classNames={{
                  input: classes.field,
                  label: classes.fieldLabel,
                }}
                error={fieldState.error?.message}
              />
            )}
          />

          <Button
            type="submit"
            className={classes.searchButton}
            loading={loading}
          >
            Search Departures
          </Button>
        </form>

        {/* Error / Loading / Empty states */}
        <AnimatePresence mode="wait">
          {error ? (
            <motion.div
              key="error"
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
            >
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
            </motion.div>
          ) : loading ? (
            <motion.div
              key="loading"
              className={classes.empty}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              Loading departures...
            </motion.div>
          ) : jobs.length === 0 ? (
            <motion.div
              key="empty"
              className={classes.empty}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              No departures match your search
            </motion.div>
          ) : null}
        </AnimatePresence>

        {/* Jobs boarding passes */}
        <div className={classes.list}>
          {jobs.map((job, index) => {
            const city = job.location?.city;
            const country = job.location?.country;

            const cityCode = city?.trim().slice(0, 3).toUpperCase() || '---';

            const countryCode =
              country?.trim().slice(0, 3).toUpperCase() || '---';

            const salary = job.salary?.isPublic ? job.salary : null;

            const min = salary?.min?.toLocaleString();
            const max = salary?.max?.toLocaleString();

            const salaryAmount = salary
              ? min && max
                ? `${min} – ${max}`
                : min
                  ? `From ${min}`
                  : max
                    ? `Up to ${max}`
                    : 'Not specified'
              : 'Undisclosed';

            return (
              <motion.div
                key={job.slug}
                className={`${classes.ticket} ${
                  job.isFeatured ? classes.featured : ''
                }`}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                onClick={() => router.push(`/jobs/${job.slug}`)}
                role="link"
                tabIndex={0}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') {
                    router.push(`/jobs/${job.slug}`);
                  }
                }}
              >
                {/* Featured stamp */}
                {job.isFeatured && (
                  <span className={classes.stamp}>PRIORITY</span>
                )}

                {/* Left ticket section */}
                <div className={classes.ticketMain}>
                  {(!token || getAccessRole() === 'candidate') && (
                      <button
                        type="button"
                        className={`${classes.heart} ${savedIds.includes(job._id) ? classes.heartSaved : ''}`}
                        onClick={(event) => {
                          event.stopPropagation();
                          void toggleSave(job._id);
                        }}
                        onKeyDown={(event) => {
                          event.stopPropagation();
                        }}
                      >
                        <Heart
                          size={18}
                          fill={
                            savedIds.includes(job._id) ? 'currentColor' : 'none'
                          }
                        />
                      </button>
                    )}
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

                  {/* Job title */}
                  <h2 className={classes.jobTitle}>{job.title}</h2>

                  {/* Job chips */}
                  <div className={classes.chips}>
                    <span className={classes.chip}>
                      {formatLabel(job.employmentType)}
                    </span>

                    <span className={classes.chip}>
                      {formatLabel(job.workPlaceTypeEnum)}
                    </span>

                    <span className={classes.chip}>
                      {formatLabel(job.experienceLevel)}
                    </span>
                  </div>

                  {/* Skills */}
                  <p className={classes.skills}>{job.skills.join(' · ')}</p>
                </div>

                {/* Right ticket stub */}
                <div className={classes.stub}>
                  <div>
                    <div className={classes.stubLabel}>SALARY</div>

                    {salary ? (
                      <div className={classes.salary}>
                        {salary.currency ? `${salary.currency} ` : ''}
                        {salaryAmount}

                        {salary.period && (
                          <small className={classes.salaryPeriod}>
                            {salary.period}
                          </small>
                        )}
                      </div>
                    ) : (
                      <div
                        className={`${classes.salary} ${classes.undisclosed}`}
                      >
                        Undisclosed
                      </div>
                    )}
                  </div>

                  <div className={classes.board}>
                    BOARD
                    <span className={classes.boardArrow}>→</span>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </main>
  );
}

export default function JobsPage() {
  return (
    <Suspense fallback={null}>
      <Jobs />
    </Suspense>
  );
}
