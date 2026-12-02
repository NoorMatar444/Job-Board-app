import * as z from 'zod';


export const resetPasswordSchema = z
  .object({
    email: z.email('please enter a valid email'),
    otp: z
      .string()
      .length(6, `the otp has to be 6 digits`)
      .regex(/^\d{6}$/),
    password: z
      .string()
      .min(8, 'minimum character is 8')
      .max(64, 'maximum character is 64'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'password does not match',
    path: ['confirmPassword'],
  });
export type resetPasswordSchemaType = z.infer<typeof resetPasswordSchema>;
