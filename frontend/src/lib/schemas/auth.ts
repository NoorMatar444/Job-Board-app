import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(64),
});

export type LoginFormValues = z.infer<typeof loginSchema>;

export const signupSchema = z.object({
  userName: z
    .string()
    .min(3)
    .max(30)
    .regex(/^[a-zA-Z0-9_]+$/, "Letters, numbers, and underscores only"),
  email: z.string().email(),
  password: z.string().min(8).max(64),
  phone: z
    .string()
    .regex(/^\+?[0-9]{8,15}$/, "8–15 digits, optional leading +")
    .optional()
    .or(z.literal("")),
  role: z.enum(["candidate", "employer"]).default("candidate"),
});

export type SignupFormValues = z.infer<typeof signupSchema>;

export const confirmEmailSchema = z.object({
  email: z.string().email(),
  otp: z.string().min(4).max(10),
});

export type ConfirmEmailFormValues = z.infer<typeof confirmEmailSchema>;