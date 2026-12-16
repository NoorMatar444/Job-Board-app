import * as z from 'zod';

export const jobFilterSchema = z.object({
  keyword: z.string(),
  category: z.string(),
  city: z.string(),
  country: z.string(),
  skills: z.string(),
  employmentType: z
    .enum(['full_time', 'part_Time', 'contract', 'internship', 'freelance'])
    .optional()
    .or(z.literal('')),
  workPlaceTypeEnum: z
    .enum(['on_site', 'remote', 'hybrid'])
    .optional()
    .or(z.literal('')),
  experienceLevel: z
    .enum(['junior', 'mid', 'senior', 'lead'])
    .optional()
    .or(z.literal('')),
});
export type jobFilterSchemaType = z.infer<typeof jobFilterSchema>;
