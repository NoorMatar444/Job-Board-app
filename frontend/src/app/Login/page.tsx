'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Alert,
  Anchor,
  Button,
  Divider,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { AtSign, BriefcaseBusiness } from 'lucide-react';
import { Controller, useForm } from 'react-hook-form';
import { loginSchema, loginSchemaType } from '../schema/loginSchema';
import { motion } from 'motion/react';
import { getApiBaseUrl } from '@/lib/env';
import type { NestErrorBody } from '@/lib/api';
import { setAuthTokens, type AuthTokens } from '@/lib/auth/tokens';
import axios from 'axios';
import { GoogleButton } from '@/components/GoogleButton';
import classes from './login.module.css';

export default function Login() {
  const router = useRouter();
  const [formError, setFormError] = useState<string[] | null>(null);
  const form = useForm<loginSchemaType>({
    defaultValues: {
      email: '',
      password: '',
    },
    resolver: zodResolver(loginSchema),
  });

  async function handleLogin(values: loginSchemaType) {
    setFormError(null);
    try {
      const { data } = await axios.post<AuthTokens>(
        `${getApiBaseUrl()}/auth/login`,
        values,
      );
      setAuthTokens(data);
      router.push('/');
    } catch (error) {
      if (axios.isAxiosError<NestErrorBody>(error) && error.response) {
        const message = error.response.data?.message ?? error.message;
        const messages = Array.isArray(message) ? message : [message];
        if (messages.some((m) => /does not exist/i.test(m))) {
          form.setError('email', {
            message:
              'No account found for this email. Confirm your email if you just signed up.',
          });
          return;
        }
        if (messages.some((m) => /password does not match/i.test(m))) {
          form.setError('password', { message: 'Password does not match' });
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
            <span className={classes.headlineAccent}>login</span>
          </h1>
          <p className={classes.lead}>please write your email and password.</p>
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
              Login to your account
            </Title>
            <form
              className={classes.form}
              onSubmit={form.handleSubmit(handleLogin)}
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
                name="password"
                control={form.control}
                render={({ field, fieldState }) => (
                  <TextInput
                    {...field}
                    type="password"
                    label="Password"
                    placeholder="please enter your password"
                    autoComplete="current-password"
                    leftSection={<AtSign size={18} />}
                    error={fieldState.error?.message}
                  />
                )}
              />
              <Anchor href="/ForgetPassword">Forgot password?</Anchor>
              {formError && (
                <Alert
                  color="red"
                  variant="light"
                  title="Could not sign in"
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
                loading={form.formState.isSubmitting}
              >
                Sign in
              </Button>
            </form>
            <Divider my="lg" label="or" labelPosition="center" />
            <GoogleButton />
            <Text ta="center" size="sm" c="dimmed" mt="lg">
              New here?{' '}
              <Anchor href="/Signup" fw={600}>
                Create an account
              </Anchor>
            </Text>
          </motion.div>
        </div>
      </main>
    </div>
  );
}
