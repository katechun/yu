import { z } from 'zod';

export const profileSchema = z.object({
  nickname: z.string().trim().min(2, 'Nickname must be at least 2 characters').max(30, 'Nickname must be at most 30 characters')
});

export type ProfileForm = z.infer<typeof profileSchema>;

export function validateProfileForm(data: Record<string, unknown>) {
  return profileSchema.safeParse(data);
}
