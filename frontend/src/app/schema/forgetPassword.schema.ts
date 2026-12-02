import * as z from 'zod';

export const forgetPasswordSchema = z.object({
  email: z.email('please enter a valid email'),
});
export type forgetPasswordSchemaType = z.infer<typeof forgetPasswordSchema>;
