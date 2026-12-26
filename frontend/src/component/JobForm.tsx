'use client';

import {
  jobFormSchemaType,
} from '@/app/schema/jobForm.schema';
import { Alert, Checkbox, Select, Text, Textarea, TextInput } from '@mantine/core';
import { CircleAlert } from 'lucide-react';
import { Controller, UseFormReturn } from 'react-hook-form';
import classes from '@/app/employer/employer.module.css';

type JobFormProps = {
  form: UseFormReturn<jobFormSchemaType>;
  saving: boolean;
  submitLabel: string;
  error: string[] | null;
  readOnly?: boolean;
  readOnlyMessage?: string;
  onClearError: () => void;
  onSubmit: (values: jobFormSchemaType) => void;
};

export default function JobForm({
  form,
  saving,
  submitLabel,
  error,
  readOnly = false,
  readOnlyMessage,
  onClearError,
  onSubmit,
}: JobFormProps) {
  return (
    <form
      className={classes.form}
      onSubmit={form.handleSubmit(onSubmit)}
    >
      <Controller
        name="title"
        control={form.control}
        render={({ field, fieldState }) => (
          <TextInput
            {...field}
            type="text"
            label="Title"
            placeholder="please enter your title"
            disabled={readOnly}
            error={fieldState.error?.message}
          />
        )}
      />
      <Controller
        name="description"
        control={form.control}
        render={({ field, fieldState }) => (
          <Textarea
            {...field}
            label="Description"
            placeholder="please enter the description"
            minRows={4}
            disabled={readOnly}
            error={fieldState.error?.message}
          />
        )}
      />
      <Controller
        name="employmentType"
        control={form.control}
        render={({ field, fieldState }) => (
          <Select
            label="Employment type"
            data={[
              { value: 'full_time', label: 'Full time' },
              { value: 'part_time', label: 'Part time' },
              { value: 'contract', label: 'Contract' },
              { value: 'internship', label: 'Internship' },
              { value: 'freelance', label: 'Freelance' },
            ]}
            value={field.value}
            disabled={readOnly}
            onChange={(value) => {
              if (value) field.onChange(value);
            }}
            error={fieldState.error?.message}
          />
        )}
      />
      <Controller
        name="workPlaceTypeEnum"
        control={form.control}
        render={({ field, fieldState }) => (
          <Select
            label="Workplace"
            data={[
              { value: 'on_site', label: 'On site' },
              { value: 'remote', label: 'Remote' },
              { value: 'hybrid', label: 'Hybrid' },
            ]}
            value={field.value}
            disabled={readOnly}
            onChange={(value) => {
              if (value) field.onChange(value);
            }}
            error={fieldState.error?.message}
          />
        )}
      />
      <Controller
        name="experienceLevel"
        control={form.control}
        render={({ field, fieldState }) => (
          <Select
            label="Experience"
            data={[
              { value: 'junior', label: 'Junior' },
              { value: 'mid', label: 'Mid' },
              { value: 'senior', label: 'Senior' },
              { value: 'lead', label: 'Lead' },
            ]}
            value={field.value}
            disabled={readOnly}
            onChange={(value) => {
              if (value) field.onChange(value);
            }}
            error={fieldState.error?.message}
          />
        )}
      />
      <Controller
        name="period"
        control={form.control}
        render={({ field, fieldState }) => (
          <Select
            label="Salary period"
            placeholder="Any"
            clearable
            data={[
              { value: 'hourly', label: 'Hourly' },
              { value: 'monthly', label: 'Monthly' },
              { value: 'yearly', label: 'Yearly' },
            ]}
            value={field.value || null}
            disabled={readOnly}
            onChange={(value) => field.onChange(value ?? '')}
            error={fieldState.error?.message}
          />
        )}
      />
      <Controller
        name="category"
        control={form.control}
        render={({ field, fieldState }) => (
          <TextInput
            {...field}
            type="text"
            label="Category"
            placeholder="please enter the category"
            disabled={readOnly}
            error={fieldState.error?.message}
          />
        )}
      />
      <Controller
        name="country"
        control={form.control}
        render={({ field, fieldState }) => (
          <TextInput
            {...field}
            type="text"
            label="Country"
            placeholder="please enter the country"
            disabled={readOnly}
            error={fieldState.error?.message}
          />
        )}
      />
      <Controller
        name="city"
        control={form.control}
        render={({ field, fieldState }) => (
          <TextInput
            {...field}
            type="text"
            label="City"
            placeholder="please enter the city"
            disabled={readOnly}
            error={fieldState.error?.message}
          />
        )}
      />
      <Controller
        name="currency"
        control={form.control}
        render={({ field, fieldState }) => (
          <TextInput
            {...field}
            type="text"
            label="Currency"
            placeholder="USD"
            disabled={readOnly}
            error={fieldState.error?.message}
          />
        )}
      />
      <Controller
        name="skills"
        control={form.control}
        render={({ field, fieldState }) => (
          <TextInput
            {...field}
            type="text"
            label="Skills"
            placeholder="React, TypeScript"
            disabled={readOnly}
            error={fieldState.error?.message}
          />
        )}
      />
      <Controller
        name="salaryMin"
        control={form.control}
        render={({ field, fieldState }) => (
          <TextInput
            {...field}
            type="number"
            label="Minimum salary"
            placeholder="0"
            disabled={readOnly}
            error={fieldState.error?.message}
          />
        )}
      />
      <Controller
        name="salaryMax"
        control={form.control}
        render={({ field, fieldState }) => (
          <TextInput
            {...field}
            type="number"
            label="Maximum salary"
            placeholder="0"
            disabled={readOnly}
            error={fieldState.error?.message}
          />
        )}
      />
      <Controller
        name="openings"
        control={form.control}
        render={({ field, fieldState }) => (
          <TextInput
            {...field}
            type="number"
            label="Openings"
            placeholder="1"
            disabled={readOnly}
            error={fieldState.error?.message}
          />
        )}
      />
      <Controller
        name="isPublic"
        control={form.control}
        render={({ field }) => (
          <Checkbox
            label="Show salary on the public job page"
            checked={field.value}
            disabled={readOnly}
            onChange={(event) => field.onChange(event.currentTarget.checked)}
          />
        )}
      />
      <Controller
        name="expiresAt"
        control={form.control}
        render={({ field, fieldState }) => (
          <TextInput
            {...field}
            type="date"
            label="Expires at"
            disabled={readOnly}
            error={fieldState.error?.message}
          />
        )}
      />
      {readOnly ? (
        <Text className={classes.note}>
          {readOnlyMessage ?? 'This job cannot be edited.'}
        </Text>
      ) : (
        <button className={classes.primary} type="submit" disabled={saving}>
          {submitLabel}
        </button>
      )}
      {error && (
        <Alert
          color="red"
          variant="light"
          radius="md"
          icon={<CircleAlert size={18} />}
          title="Something went wrong"
          withCloseButton
          onClose={onClearError}
        >
          {error.map((message, index) => (
            <div key={`${message}-${index}`}>{message}</div>
          ))}
        </Alert>
      )}
    </form>
  );
}
