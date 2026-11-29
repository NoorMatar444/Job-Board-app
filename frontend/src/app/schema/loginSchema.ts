import * as z from 'zod';

export const loginSchema = z.object({
  email: z.email('enter a valid email'),
  password: z
    .string()
    .min(8, 'the password has to be 8 characters at least')
    .max(64, 'the password has to be 64 digits at maximum'),
});
export type loginSchemaType = z.infer<typeof loginSchema>;
