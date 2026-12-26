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
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import classes from '../../employer.module.css';

export default function NewJobPage() {
  const [error, setError] = useState<string[] | null>(null);
  const [saving, setSaving] = useState(false);
  const router = useRouter();
  const form = useForm<jobFormSchemaType>({
    defaultValues: jobFormDefaultValues,
    resolver: zodResolver(jobFormSchema),
  });

  useEffect(() => {
    const token = getAccessToken();
    if (!token) {
      router.replace('/Login');
      return;
    }
    if (getAccessRole() !== 'employer') {
      router.replace('/');
    }
  }, [router]);

  async function onSubmit(values: jobFormSchemaType) {
    const token = getAccessToken();
    if (!token) {
      router.replace('/Login');
      return;
    }
    setSaving(true);
    try {
      await axios.post(`${getApiBaseUrl()}/jobs`, toJobBody(values), {
        headers: { Authorization: `Bearer ${token}` },
      });
      router.push('/employer/jobs');
    } catch (error) {
      setError(readApiError(error));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className={classes.page}>
      <div className={classes.inner}>
        <Link className={classes.back} href="/employer/jobs">
          ← MY JOBS
        </Link>
        <h1 className={classes.title}>New job</h1>
        <JobForm
          form={form}
          saving={saving}
          submitLabel="Save draft"
          error={error}
          onClearError={() => setError(null)}
          onSubmit={(values) => {
            void onSubmit(values);
          }}
        />
      </div>
    </div>
  );
}
