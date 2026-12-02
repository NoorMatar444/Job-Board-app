'use client';
import { useRouter } from 'next/navigation';
import React, { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
  forgetPasswordSchema,
  forgetPasswordSchemaType,
} from '../schema/forgetPassword.schema';
import { zodResolver } from '@hookform/resolvers/zod';
import axios from 'axios';
import { getApiBaseUrl } from '@/lib/env';
import { notifications } from '@mantine/notifications';
import { NestErrorBody } from '@/lib/api';
import {
  ArrowRight,
  AtSign,
  BriefcaseBusiness,
  CircleAlert,
} from 'lucide-react';
import classes from './forgetPassword.module.css';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Alert,
  Anchor,
  Button,
  Divider,
  Stack,
  Text,
  TextInput,
  Title,
} from '@mantine/core';

function Logo() {
  return (
    <div className={classes.logo}>
      <span className={classes.logoMark}>
        <BriefcaseBusiness size={20} color="#fff" />
      </span>
      Gulf Job Board
    </div>
  );
}

export default function ForgetPassword() {
  const [formError, setFormError] = useState<string[] | null>(null);
  const router = useRouter();
  const form = useForm<forgetPasswordSchemaType>({
    defaultValues: {
      email: '',
    },
    resolver: zodResolver(forgetPasswordSchema),
  });

  async function handleForgetPassword(values: forgetPasswordSchemaType) {
    setFormError(null);
    try {
      await axios.post(
        `${getApiBaseUrl()}/auth/send-forget-password-otp`,
        values,
      );

      notifications.show({
        color: 'teal',
        title: 'Forget Password Confirmed',
        message: 'forget password otp sent to your email',
      });
      router.push(`/ResetPassword?email=${encodeURIComponent(values.email)}`);
    } catch (error) {
      console.log(error);
      if (axios.isAxiosError<NestErrorBody>(error) && error.response) {
        const message = error.response.data?.message ?? error.message;
        const messages = Array.isArray(message) ? message : [message];
        if (messages.some((m) => /does not exist/i.test(m))) {
          form.setError('email', {
            message: 'No account found for this email',
          });
          return;
        }
        setFormError(messages);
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
        <span className={`${classes.blob} ${classes.blobOne}`} />
        <span className={`${classes.blob} ${classes.blobTwo}`} />
        <span className={`${classes.blob} ${classes.blobThree}`} />
        <span className={classes.grid} />

        <Logo />

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          <h1 className={classes.headline}>
            <span className={classes.headlineAccent}>forget password</span>
          </h1>
          <p className={classes.lead}>
            please enter your email so we could send an otp to you
          </p>
        </motion.div>
      </aside>
      <main className={classes.main}>
        <div className={classes.formWrap}>
          <div className={classes.mobileLogo}>
            <Logo />
          </div>

          <Title>Forget Password form</Title>
          <Text c="dimmed" mt="xs" size="md">
            please fill up this form
          </Text>
          <form onSubmit={form.handleSubmit(handleForgetPassword)} noValidate>
            <Stack gap="md">
              <Controller
                name="email"
                control={form.control}
                render={({ field, fieldState }) => (
                  <TextInput
                    {...field}
                    type="email"
                    label="Email"
                    placeholder="you@company.com"
                    autoComplete="email"
                    leftSection={<AtSign size={18} />}
                    error={fieldState.error?.message}
                  />
                )}
              />
              <AnimatePresence>
                {formError && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                  >
                    <Alert
                      color="red"
                      variant="light"
                      radius="md"
                      icon={<CircleAlert size={18} />}
                      title="We couldn't sent the otp"
                      withCloseButton
                      onClose={() => setFormError(null)}
                    >
                      {formError.map((message) => (
                        <div key={message}>{message}</div>
                      ))}
                    </Alert>
                  </motion.div>
                )}
              </AnimatePresence>

              <Button
                type="submit"
                variant="gradient"
                fullWidth
                radius="md"
                mt="xs"
                className={classes.submit}
                loading={form.formState.isSubmitting}
                rightSection={<ArrowRight size={18} />}
              >
                Forget Password
              </Button>
            </Stack>
          </form>

          <Divider my="lg" label="Already a member?" labelPosition="center" />

          <Text ta="center" size="sm" c="dimmed">
            <Anchor href="/Login" fw={600}>
              Sign in to your account
            </Anchor>
          </Text>
        </div>
      </main>
    </div>
  );
}
