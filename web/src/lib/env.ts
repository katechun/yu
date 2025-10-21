import { z } from 'zod'

const EnvSchema = z.object({
  VITE_API_BASE_URL: z.string().min(1),
  VITE_AMAP_KEY: z.string().min(1),
  VITE_APP_NAME: z.string().min(1),
})

let cached: z.infer<typeof EnvSchema> | null = null

export function getEnv() {
  if (cached) return cached
  const raw = import.meta.env
  const parsed = EnvSchema.safeParse({
    VITE_API_BASE_URL: (raw.VITE_API_BASE_URL as string) || '',
    VITE_AMAP_KEY: (raw.VITE_AMAP_KEY as string) || '',
    VITE_APP_NAME: (raw.VITE_APP_NAME as string) || '',
  })
  if (!parsed.success) {
    // eslint-disable-next-line no-console
    console.error('Invalid environment configuration', parsed.error.flatten().fieldErrors)
    throw new Error('Invalid environment configuration')
  }
  cached = parsed.data
  return cached
}

export function ensureEnv() {
  getEnv()
}
