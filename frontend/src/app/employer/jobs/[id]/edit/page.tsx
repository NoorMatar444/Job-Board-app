'use client';

import JobForm from '@/component/JobForm';
import {
  jobFormDefaultValues,
  jobFormSchema,
  jobFormSchemaType,
  toJobBody,
} from '@/app/schema/jobForm.schema';
import { readApiError } from '@/lib/api';
import { getAccessRole, getAccessToken } from '@/lib/auth/tokens';
import { getApiBaseUrl } from '@/lib/env';
import { zodResolver } from '@hookform/resolvers/zod';
import axios from 'axios';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import classes from '../../../employer.module.css';

type EmployerJob = {
  _id: string;
  title: string;
  description: string;
  employmentType: jobFormSchemaType['employmentType'];
  workPlaceTypeEnum: jobFormSchemaType['workPlaceTypeEnum'];
  category: string;
  experienceLevel: jobFormSchemaType['experienceLevel'];
  location?: { country?: string; city?: string };
  salary?: {
    min?: number;
    max?: number;
    currency?: string;
    period?: jobFormSchemaType['period'];
    isPublic?: boolean;
  };
  skills?: string[];
  openings?: number;
  expiresAt?: string;
  status: string;
};

export default function EditJobPage() {
  const { id } = useParams<{ id: string }>();
  const [job, setJob] = useState<EmployerJob | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string[] | null>(null);
  const [saving, setSaving] = useState(false);
  const router = useRouter();
  const form = useForm<jobFormSchemaType>({
    defaultValues: jobFormDefaultValues,
    resolver: zodResolver(jobFormSchema),
  });

  useEffect(() => {
    async function loadJob() {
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
        const { data } = await axios.get<EmployerJob>(
          `${getApiBaseUrl()}/jobs/me/${id}`,
          { headers: { Authorization: `Bearer ${token}` } },
        );

        setJob(data);
        setError(null);
        form.reset({
          title: data.title,
          description: data.description,
          employmentType: data.employmentType,
          workPlaceTypeEnum: data.workPlaceTypeEnum,
          category: data.category,
          experienceLevel: data.experienceLevel,
          country: data.location?.country ?? '',
          city: data.location?.city ?? '',
          salaryMin: data.salary?.min != null ? String(data.salary.min) : '',
          salaryMax: data.salary?.max != null ? String(data.salary.max) : '',
          currency: data.salary?.currency ?? '',
          period: data.salary?.period ?? '',
          isPublic: data.salary?.isPublic ?? true,
          skills: data.skills?.join(', ') ?? '',
          openings: String(data.openings ?? 1),
          expiresAt: data.expiresAt ? data.expiresAt.slice(0, 10) : '',
        });
      } catch (error) {
        if (axios.isAxiosError(error) && error.response?.status === 404) {
          setJob(null);
          setError(['job does not exist']);
          return;
        }
        setError(readApiError(error));
      } finally {
        setLoading(false);
      }
    }

    void loadJob();
  }, [form, id, router]);

  async function onSubmit(values: jobFormSchemaType) {
    if (job?.status === 'closed' || job?.status === 'archived') {
      return;
    }
    const token = getAccessToken();
    if (!token) {
      router.replace('/Login');
      return;
    }
    setSaving(true);
    try {
      await axios.patch(`${getApiBaseUrl()}/jobs/${id}`, toJobBody(values), {
        headers: { Authorization: `Bearer ${token}` },
      });
      router.push('/employer/jobs');
    } catch (error) {
      setError(readApiError(error));
    } finally {
      setSaving(false);
    }
  }

  const readOnly = job?.status === 'closed' || job?.status === 'archived';

  return (
    <div className={classes.page}>
      <div className={classes.inner}>
        <Link className={classes.back} href="/employer/jobs">
          ← MY JOBS
        </Link>
        <h1 className={classes.title}>Edit job</h1>
        {loading && <div className={classes.empty}>Loading</div>}
        {!loading && error?.includes('job does not exist') && (
          <div className={classes.empty}>
            <p>job does not exist</p>
            <Link className={classes.primary} href="/employer/jobs">
              My jobs
            </Link>
          </div>
        )}
        {!loading && job && (
          <JobForm
            form={form}
            saving={saving}
            submitLabel="Save changes"
            error={error}
            readOnly={readOnly}
            readOnlyMessage="Closed and archived jobs cannot be edited."
            onClearError={() => setError(null)}
            onSubmit={(values) => {
              void onSubmit(values);
            }}
          />
        )}
      </div>
    </div>
  );
}
