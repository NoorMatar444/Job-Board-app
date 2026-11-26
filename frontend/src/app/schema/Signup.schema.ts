import * as z from 'zod';

export const signupSchema = z.object({
  userName: z
    .string()
    .min(3, 'minimum length is 3 characters')
    .max(30, 'maximum length is 30 character')
    .regex(/^[a-zA-Z0-9_]+$/, 'Letters, numbers, and underscores only'),
  email: z.email('enter a valid email'),
  password: z
    .string()
    .min(8, 'minimum character is 8')
    .max(64, 'maximum character is 64'),
  phone: z
    .string()
    .regex(/^\+?[0-9]{8,15}$/, '8–15 digits, optional leading +')
    .optional()
    .or(z.literal('')),
    role: z.enum(["candidate", "employer"]).default("candidate").optional(),
});

export type signupSchemaType= z.infer<typeof signupSchema>