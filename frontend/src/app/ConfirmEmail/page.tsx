'use client';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
  confirmEmailSchema,
  confirmEmailSchemaType,
} from '../schema/confirmEmail.schema';
import { zodResolver } from '@hookform/resolvers/zod';
import axios from 'axios';
import { Alert, TextInput, Title } from '@mantine/core';
import { AtSign, BriefcaseBusiness } from 'lucide-react';
import { Button } from '@/components/ui/button';
import classes from './confirmEmail.module.css';
import { motion } from 'motion/react';
import { useRouter } from 'next/navigation';
import { getApiBaseUrl } from '@/lib/env';
import type { NestErrorBody } from '@/lib/api';

export default function ConfirmEmail() {
  const router = useRouter();
  const [formError, setFormError] = useState<string[] | null>(null);
  const form = useForm<confirmEmailSchemaType>({
    defaultValues: {
      email: '',
      otp: '',
    },
    resolver: zodResolver(confirmEmailSchema),
  });
  async function handleConfirm(values: confirmEmailSchemaType) {
    setFormError(null);
    try {
      await axios.post(`${getApiBaseUrl()}/auth/confirmEmail`, values);
      router.replace('/Login');
    } catch (error) {
      if (axios.isAxiosError<NestErrorBody>(error) && error.response) {
        const message = error.response.data?.message ?? error.message;
        setFormError(Array.isArray(message) ? message : [message]);
        return;
      }
      setFormError([
        'Could not reach the server. Check your connection and try again.',
      ]);
    }
  }

  return (
    <div className={classes.shell}>
      <aside className={classes.aside}>
        <span className={`${classes.blob} ${classes.blobOne}`}></span>
        <span className={`${classes.blob} ${classes.blobTwo}`}></span>
        <span className={`${classes.blob} ${classes.blobThree}`}></span>
        <span className={classes.grid}></span>
        <div className={classes.logo}>
          <span className={classes.logoMark}>
            <BriefcaseBusiness size={20} color="#fff" />
          </span>
          Gulf Job Board
        </div>
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          <h1 className={classes.headline}>
            Confirm your <span className={classes.headlineAccent}>email</span>
          </h1>
          <p className={classes.lead}>
            We sent a six-digit code to your inbox.
          </p>
        </motion.div>
      </aside>
      <main className={classes.main}>
        <div className={classes.formWrap}>
          <div className={classes.mobileLogo}>
            <div className={classes.logo}>
              <span className={classes.logoMark}>
                <BriefcaseBusiness size={20} color="#fff" />
              </span>
              Gulf Job Board
            </div>
          </div>
          <motion.div
            key="form"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          >
            <Title order={2} fz={32} lts={-0.8}>
              Confirm your account
            </Title>
            <form
              className={classes.form}
              onSubmit={form.handleSubmit(handleConfirm)}
            >
              <Controller
                name="email"
                control={form.control}
                render={({ field, fieldState }) => (
                  <TextInput
                    {...field}
                    type="email"
                    label="Email"
                    placeholder="noor@gmail.com"
                    autoComplete="email"
                    leftSection={<AtSign size={18} />}
                    error={fieldState.error?.message}
                  />
                )}
              />
              <Controller
                name="otp"
                control={form.control}
                render={({ field, fieldState }) => (
                  <div className={classes.otp}>
                    <TextInput
                      {...field}
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      label="OTP"
                      placeholder="please enter your otp"
                      autoComplete="one-time-code"
                      error={fieldState.error?.message}
                    />
                  </div>
                )}
              />
              {formError && (
                <Alert
                  color="red"
                  variant="light"
                  title="Could not confirm email"
                  withCloseButton
                  onClose={() => setFormError(null)}
                >
                  {formError.map((message) => (
                    <div key={message}>{message}</div>
                  ))}
                </Alert>
              )}
              <Button
                className={classes.submit}
                type="submit"
                disabled={form.formState.isSubmitting}
              >
                Confirm Email
              </Button>
            </form>
          </motion.div>
        </div>
      </main>
    </div>
  );
}
