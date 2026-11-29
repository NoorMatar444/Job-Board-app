'use client';
import { Controller, useForm } from 'react-hook-form';
import {
  confirmEmailSchema,
  confirmEmailSchemaType,
} from '../schema/confirmEmail.schema';
import { zodResolver } from '@hookform/resolvers/zod';
import axios from 'axios';
import { TextInput, Title } from '@mantine/core';
import { AtSign, BriefcaseBusiness } from 'lucide-react';
import { Button } from '@/components/ui/button';
import classes from './confirmEmail.module.css';
import { motion } from 'motion/react';

export default function ConfirmEmail() {
  const form = useForm<confirmEmailSchemaType>({
    defaultValues: {
      email: '',
      otp: '',
    },
    resolver: zodResolver(confirmEmailSchema),
  });
  async function handleConfirm(values: confirmEmailSchemaType) {
    try {
      const res = await axios.post(
        `http://localhost:3000/api/auth/confirmEmail`,
        values,
      );
      console.log(res);
    } catch (error) {
      console.log(error);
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
              <Button className={classes.submit} type="submit">
                Confirm Email
              </Button>
            </form>
          </motion.div>
        </div>
      </main>
    </div>
  );
}
