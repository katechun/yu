import { z } from 'zod';

const numberFromInput = (min?: number, max?: number) =>
  z
    .preprocess((val) => {
      if (val === '' || val === null || typeof val === 'undefined') return undefined;
      const n = typeof val === 'string' ? Number(val) : (val as number);
      return Number.isNaN(n) ? undefined : n;
    }, z.number({ invalid_type_error: 'Must be a number' }))
    .refine((n) => (typeof n === 'number' ? (!min || n >= min) && (!max || n <= max) : true), {
      message: `Must be between ${min ?? '-∞'} and ${max ?? '∞'}`
    })
    .optional();

export const catchSchema = z.object({
  species: z.string().min(1, 'Species is required'),
  weight: numberFromInput(0.01, 1000),
  length: numberFromInput(0.01, 500),
  time: z.string().min(1, 'Time is required'),
  location: z.string().min(1, 'Location is required'),
  notes: z.string().max(1000).optional(),
  // photos: optional, but ensure any provided are images
  photos: z
    .array(
      z.any().refine((f) => f && typeof f.type === 'string' && f.type.startsWith('image/'), {
        message: 'Only image files are allowed'
      })
    )
    .optional()
});

export type CatchForm = z.infer<typeof catchSchema>;

export function validateCatchForm(data: Record<string, unknown>) {
  return catchSchema.safeParse(data);
}
