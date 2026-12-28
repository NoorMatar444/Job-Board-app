'use client';
import { useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Alert,
  Anchor,
  Avatar,
  Button,
  Divider,
  Group,
  PasswordInput,
  Progress,
  Radio,
  SimpleGrid,
  Stack,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  AtSign,
  BriefcaseBusiness,
  Building2,
  CircleAlert,
  Lock,
  MailCheck,
  Phone,
  Sparkles,
  Star,
  UserRound,
} from 'lucide-react';
import { signupSchema, signupSchemaType } from '../schema/Signup.schema';
import axios from 'axios';
import type { NestErrorBody } from '@/lib/api';
import { getApiBaseUrl } from '@/lib/env';
import { GoogleButton } from '@/components/GoogleButton';
import classes from './signup.module.css';
import Link from 'next/link';

const roles = [
  {
    value: 'candidate',
    title: 'Candidate',
    description: 'Find and apply to jobs',
    icon: UserRound,
  },
  {
    value: 'employer',
    title: 'Employer',
    description: 'Post jobs and hire talent',
    icon: Building2,
  },
] as const;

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

export default function Signup() {
  const [formError, setFormError] = useState<string[] | null>(null);
  const [registeredEmail, setRegisteredEmail] = useState<string | null>(null);
  const form = useForm<signupSchemaType>({
    defaultValues: {
      userName: '',
      email: '',
      password: '',
      phone: '',
      role: 'candidate',
    },
    resolver: zodResolver(signupSchema),
  });
  const password = useWatch({ control: form.control, name: 'password' }) ?? '';
  const strength = passwordStrength(password);

  async function handleSignup(values: signupSchemaType) {
    setFormError(null);
    const { phone, ...rest } = values;
    const body = phone ? { ...rest, phone } : rest;
    try {
      await axios.post(`${getApiBaseUrl()}/auth/signup`, body);
      setRegisteredEmail(values.email);
      notifications.show({
        color: 'teal',
        title: 'Account created',
        message: 'We sent a confirmation code to your email.',
      });
    } catch (error) {
      console.log(error);
      if (axios.isAxiosError<NestErrorBody>(error) && error.response) {
        const message = error.response.data?.message ?? error.message;
        const messages = Array.isArray(message) ? message : [message];
        if (messages.some((m) => /already exist/i.test(m))) {
          form.setError('email', {
            message: 'An account with this email already exists',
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
            Your next role in the Gulf{' '}
            <span className={classes.headlineAccent}>starts here.</span>
          </h1>
          <p className={classes.lead}>
            Join thousands of professionals and companies across the UAE, Saudi
            Arabia, Qatar, Kuwait, Bahrain and Oman.
          </p>
          <div className={classes.stats}>
            {[
              { value: '12k+', label: 'Open roles' },
              { value: '3.4k', label: 'Hiring companies' },
              { value: '48h', label: 'Avg. first reply' },
            ].map((stat, i) => (
              <motion.div
                key={stat.label}
                className={classes.stat}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 + i * 0.1, duration: 0.5 }}
              >
                <div className={classes.statValue}>{stat.value}</div>
                <div className={classes.statLabel}>{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        <motion.div
          className={classes.testimonial}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.55, duration: 0.6 }}
        >
          <Group gap={2} mb="sm">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star key={i} size={14} fill="#fbbf24" color="#fbbf24" />
            ))}
          </Group>
          <p className={classes.quote}>
            “I applied on Monday and had two interviews booked by Wednesday. The
            whole process felt effortless.”
          </p>
          <Group gap="sm">
            <Avatar radius="xl" color="brand" variant="filled">
              LA
            </Avatar>
            <div>
              <Text size="sm" fw={600} c="white">
                Layla Al-Mansouri
              </Text>
              <Text size="xs" c="rgba(226, 232, 255, 0.6)">
                Product Designer, Dubai
              </Text>
            </div>
          </Group>
        </motion.div>
      </aside>

      <main className={classes.main}>
        <div className={classes.formWrap}>
          <div className={classes.mobileLogo}>
            <Logo />
          </div>

          <AnimatePresence mode="wait">
            {registeredEmail ? (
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
                    <MailCheck size={34} />
                  </motion.div>
                  <div>
                    <Title order={2} fz={30} lts={-0.6}>
                      Check your inbox
                    </Title>
                    <Text c="dimmed" mt="xs" size="md">
                      We sent a confirmation code to{' '}
                      <Text span fw={600} c="dark">
                        {registeredEmail}
                      </Text>
                      . Enter it to activate your account.
                    </Text>
                  </div>
                  <Button
                    variant="light"
                    size="md"
                    onClick={() => {
                      setRegisteredEmail(null);
                      form.reset();
                    }}
                  >
                    Use a different email
                  </Button>
                  <Link href="/ConfirmEmail" className={classes.confirmLink}>
                    Go to Confirm Email
                  </Link>
                </Stack>
              </motion.div>
            ) : (
              <motion.div
                key="form"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              >
                <Group gap={6} mb="xs">
                  <Sparkles size={16} color="#494ef1" />
                  <Text size="sm" fw={600} c="brand.6">
                    Free forever for candidates
                  </Text>
                </Group>
                <Title order={2} fz={32} lts={-0.8}>
                  Create your account
                </Title>
                <Text c="dimmed" mt={6} mb="xl">
                  It takes less than a minute.
                </Text>

                <form onSubmit={form.handleSubmit(handleSignup)} noValidate>
                  <Stack gap="md">
                    <Controller
                      name="role"
                      control={form.control}
                      render={({ field }) => (
                        <Radio.Group
                          value={field.value ?? 'candidate'}
                          onChange={field.onChange}
                          label="I want to"
                          styles={{
                            label: { marginBottom: 8, fontWeight: 600 },
                          }}
                        >
                          <SimpleGrid cols={2} spacing="sm">
                            {roles.map((role) => (
                              <Radio.Card
                                key={role.value}
                                value={role.value}
                                className={classes.roleCard}
                              >
                                <span className={classes.roleIcon}>
                                  <role.icon size={20} />
                                </span>
                                <div>
                                  <Text fw={600} size="sm">
                                    {role.title}
                                  </Text>
                                  <Text size="xs" c="dimmed">
                                    {role.description}
                                  </Text>
                                </div>
                                <Radio.Indicator
                                  className={classes.indicator}
                                  size="xs"
                                />
                              </Radio.Card>
                            ))}
                          </SimpleGrid>
                        </Radio.Group>
                      )}
                    />

                    <Controller
                      name="userName"
                      control={form.control}
                      render={({ field, fieldState }) => (
                        <TextInput
                          {...field}
                          label="Username"
                          placeholder="noor_matar"
                          autoComplete="username"
                          leftSection={<UserRound size={18} />}
                          error={fieldState.error?.message}
                        />
                      )}
                    />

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
                      name="phone"
                      control={form.control}
                      render={({ field, fieldState }) => (
                        <TextInput
                          {...field}
                          type="tel"
                          label={
                            <>
                              Phone{' '}
                              <Text span size="xs" c="dimmed" fw={400}>
                                (optional)
                              </Text>
                            </>
                          }
                          placeholder="+971 50 123 4567"
                          autoComplete="tel"
                          leftSection={<Phone size={18} />}
                          error={fieldState.error?.message}
                          onChange={(e) =>
                            field.onChange(
                              e.currentTarget.value.replace(/[\s-]/g, ''),
                            )
                          }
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
                            title="We couldn't create your account"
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
                      Create account
                    </Button>
                  </Stack>
                </form>
                <Divider my="lg" label="or" labelPosition="center" />
                <GoogleButton label="Sign up with Google" />
                <Divider
                  my="lg"
                  label="Already a member?"
                  labelPosition="center"
                />

                <Text ta="center" size="sm" c="dimmed">
                  <Anchor href="/Login" fw={600}>
                    Sign in to your account
                  </Anchor>
                </Text>

                <Text ta="center" size="xs" c="dimmed" mt="xl">
                  By creating an account you agree to our{' '}
                  <Anchor href="#" size="xs" inherit>
                    Terms
                  </Anchor>{' '}
                  and{' '}
                  <Anchor href="#" size="xs" inherit>
                    Privacy Policy
                  </Anchor>
                  .
                </Text>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
