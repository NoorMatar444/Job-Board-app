'use client';
import { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Controller, useForm, useWatch } from 'react-hook-form';
import {
  resetPasswordSchema,
  resetPasswordSchemaType,
} from '../schema/resetPassword.schema';
import { zodResolver } from '@hookform/resolvers/zod';
import axios from 'axios';
import { getApiBaseUrl } from '@/lib/env';
import { notifications } from '@mantine/notifications';
import { AnimatePresence, motion } from 'motion/react';
import {
  Alert,
  Button,
  Group,
  PasswordInput,
  Progress,
  Stack,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import classes from './resetPassword.module.css';
import {
  AtSign,
  BriefcaseBusiness,
  CircleAlert,
  KeyRound,
  Lock,
} from 'lucide-react';
import { NestErrorBody } from '@/lib/api';

const passwordChecks = [
  { label: '8+ characters', test: (v: string) => v.length >= 8 },
  {
    label: 'Upper & lower case',
    test: (v: string) => /[a-z]/.test(v) && /[A-Z]/.test(v),
  },
  { label: 'A number', test: (v: string) => /\d/.test(v) },
  { label: 'A symbol', test: (v: string) => /[^A-Za-z0-9]/.test(v) },
];

function passwordStrength(value: string) {
  const score = passwordChecks.filter((check) => check.test(value)).length;
  const levels = [
    { label: 'Too weak', color: 'red' },
    { label: 'Weak', color: 'red' },
    { label: 'Fair', color: 'orange' },
    { label: 'Good', color: 'yellow' },
    { label: 'Strong', color: 'teal' },
  ];
  return { score, ...levels[score] };
}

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

function ResetPasswordForm() {
  const [updated, setUpdated] = useState(false);
  const [FormError, setFormError] = useState<string[] | null>(null);
  const searchParams = useSearchParams();
  const emailFromUrl = searchParams.get('email') ?? '';
  const form = useForm<resetPasswordSchemaType>({
    defaultValues: {
      email: emailFromUrl,
      otp: '',
      password: '',
      confirmPassword: '',
    },
    resolver: zodResolver(resetPasswordSchema),
  });
  const password = useWatch({ control: form.control, name: 'password' }) ?? '';
  const strength = passwordStrength(password);
  async function handleResetPassword(values: resetPasswordSchemaType) {
    setFormError(null);
    const { confirmPassword, ...body } = values;
    try {
      await axios.post(`${getApiBaseUrl()}/auth/forget-password`, body);
      setUpdated(true);
      notifications.show({
        color: 'teal',
        title: 'Password Reset',
        message: 'your password reset successfully.',
      });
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
        if (messages.some((m) => /invalid otp/i.test(m))) {
          form.setError('otp', {
            message: 'That code is invalid or expired',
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
        <h1 className={classes.headline}>Reset your password</h1>
      </aside>
      <main className={classes.main}>
        <div className={classes.formWrap}>
          <div className={classes.mobileLogo}>
            <Logo />
          </div>
          <AnimatePresence mode="wait">
            {updated ? (
              <motion.div
                key="success"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              >
                <Stack align="center" gap="lg" ta="center">
                  <motion.div
                    className={classes.successIcon}
                    initial={{ scale: 0, rotate: -20 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{
                      type: 'spring',
                      stiffness: 260,
                      damping: 16,
                      delay: 0.1,
                    }}
                  >
                    <KeyRound size={34} />
                  </motion.div>
                  <div>
                    <Title order={2} fz={30} lts={-0.6}>
                      Password updated
                    </Title>
                    <Text c="dimmed" mt="xs" size="md">
                      Your password was changed. Sign in with the new one.
                    </Text>
                  </div>
                  <Button
                    component="a"
                    href="/Login"
                    variant="gradient"
                    size="md"
                  >
                    Sign in
                  </Button>
                </Stack>
              </motion.div>
            ) : (
              <motion.div
                key="form"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              >
                <form
                  onSubmit={form.handleSubmit(handleResetPassword)}
                  noValidate
                >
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
                  <Controller
                    name="otp"
                    control={form.control}
                    render={({ field, fieldState }) => (
                      <TextInput
                        {...field}
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        label="OTP"
                        placeholder="please enter your otp"
                        autoComplete="one-time-code"
                        error={fieldState.error?.message}
                        onChange={(event) =>
                          field.onChange(
                            event.currentTarget.value.replace(/\D/g, ''),
                          )
                        }
                      />
                    )}
                  />
                  <Controller
                    name="password"
                    control={form.control}
                    render={({ field, fieldState }) => (
                      <div>
                        <PasswordInput
                          {...field}
                          label="Password"
                          placeholder="At least 8 characters"
                          autoComplete="new-password"
                          leftSection={<Lock size={18} />}
                          error={fieldState.error?.message}
                        />
                        <AnimatePresence>
                          {password.length > 0 && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              style={{ overflow: 'hidden' }}
                            >
                              <Group gap={6} mt={10} grow>
                                {passwordChecks.map((_, i) => (
                                  <Progress
                                    key={i}
                                    size={5}
                                    radius="xl"
                                    color={strength.color}
                                    value={i < strength.score ? 100 : 0}
                                    transitionDuration={250}
                                  />
                                ))}
                              </Group>
                              <Group justify="space-between" mt={6}>
                                <Text size="xs" c={strength.color} fw={600}>
                                  {strength.label}
                                </Text>
                                <Text size="xs" c="dimmed">
                                  {passwordChecks
                                    .filter((check) => !check.test(password))
                                    .map((check) => check.label)
                                    .join(' · ') || 'Looks great'}
                                </Text>
                              </Group>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    )}
                  />
                  <Controller
                    name="confirmPassword"
                    control={form.control}
                    render={({ field, fieldState }) => (
                      <PasswordInput
                        {...field}
                        label="Confirm Password"
                        placeholder="please reEnter your password"
                        autoComplete="new-password"
                        leftSection={<Lock size={18} />}
                        error={fieldState.error?.message}
                      />
                    )}
                  />
                  <AnimatePresence>
                    {FormError && (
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
                          title="Could not update your password"
                          withCloseButton
                          onClose={() => setFormError(null)}
                        >
                          {FormError.map((message) => (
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
                    className={classes.submit}
                    loading={form.formState.isSubmitting}
                  >
                    Update password
                  </Button>
                  </Stack>
                </form>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}

export default function ResetPassword() {
  return (
    <Suspense fallback={null}>
      <ResetPasswordForm />
    </Suspense>
  );
}
