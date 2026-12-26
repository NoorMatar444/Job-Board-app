import * as z from 'zod';

export const jobFormSchema = z
  .object({
    title: z
      .string()
      .min(3, 'minimum length is 3 characters')
      .max(120, 'maximum length is 120 characters'),
    description: z.string().min(20, 'minimum length is 20 characters'),
    employmentType: z.enum([
      'full_time',
      'part_time',
      'contract',
      'internship',
      'freelance',
    ]),
    workPlaceTypeEnum: z.enum(['remote', 'hybrid', 'on_site']),
    category: z.string().min(1, 'minimum length is 1 character'),
    experienceLevel: z.enum(['junior', 'mid', 'senior', 'lead']),
    country: z.string().optional(),
    city: z.string().optional(),
    salaryMin: z.string().optional(),
    salaryMax: z.string().optional(),
    currency: z.string().optional(),
    period: z
      .enum(['hourly', 'monthly', 'yearly'])
      .optional()
      .or(z.literal('')),
    isPublic: z.boolean(),
    skills: z.string().optional(),
    openings: z.string(),
    expiresAt: z.string().optional(),
  })
  .superRefine((values, ctx) => {
    const openings = Number(values.openings);
    if (!Number.isInteger(openings) || openings < 1) {
      ctx.addIssue({
        code: 'custom',
        path: ['openings'],
        message: 'openings must be a whole number of 1 or more',
      });
    }

    const salaryMin = values.salaryMin?.trim() ?? '';
    const salaryMax = values.salaryMax?.trim() ?? '';
    if (salaryMin && (Number.isNaN(Number(salaryMin)) || Number(salaryMin) < 0)) {
      ctx.addIssue({
        code: 'custom',
        path: ['salaryMin'],
        message: 'minimum salary must be 0 or more',
      });
    }
    if (salaryMax && (Number.isNaN(Number(salaryMax)) || Number(salaryMax) < 0)) {
      ctx.addIssue({
        code: 'custom',
        path: ['salaryMax'],
        message: 'maximum salary must be 0 or more',
      });
    }
    if (
      salaryMin &&
      salaryMax &&
      !Number.isNaN(Number(salaryMin)) &&
      !Number.isNaN(Number(salaryMax)) &&
      Number(salaryMin) > Number(salaryMax)
    ) {
      ctx.addIssue({
        code: 'custom',
        path: ['salaryMax'],
        message: 'maximum salary must be greater than or equal to minimum salary',
      });
    }
  });

export type jobFormSchemaType = z.infer<typeof jobFormSchema>;

export const jobFormDefaultValues: jobFormSchemaType = {
  title: '',
  description: '',
  employmentType: 'full_time',
  workPlaceTypeEnum: 'on_site',
  category: '',
  experienceLevel: 'junior',
  country: '',
  city: '',
  salaryMin: '',
  salaryMax: '',
  currency: '',
  period: '',
  isPublic: true,
  skills: '',
  openings: '1',
  expiresAt: '',
};

export function toJobBody(values: jobFormSchemaType) {
  const country = values.country?.trim() ?? '';
  const city = values.city?.trim() ?? '';
  const salaryMin = values.salaryMin?.trim() ?? '';
  const salaryMax = values.salaryMax?.trim() ?? '';
  const currency = values.currency?.trim() ?? '';
  const period = values.period?.trim() ?? '';
  const skills = (values.skills ?? '')
    .split(',')
    .map((skill) => skill.trim())
    .filter(Boolean);

  return {
    title: values.title,
    description: values.description,
    employmentType: values.employmentType,
    workPlaceTypeEnum: values.workPlaceTypeEnum,
    category: values.category,
    experienceLevel: values.experienceLevel,
    openings: Number(values.openings),
    ...(country || city
      ? {
          location: {
            ...(country ? { country } : {}),
            ...(city ? { city } : {}),
          },
        }
      : {}),
    ...(salaryMin || salaryMax || currency || period
      ? {
          salary: {
            ...(salaryMin ? { min: Number(salaryMin) } : {}),
            ...(salaryMax ? { max: Number(salaryMax) } : {}),
            ...(currency ? { currency } : {}),
            ...(period ? { period } : {}),
            isPublic: values.isPublic,
          },
        }
      : {}),
    ...(skills.length ? { skills } : {}),
    ...(values.expiresAt?.trim() ? { expiresAt: values.expiresAt.trim() } : {}),
  };
}
