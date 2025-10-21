import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import PhotoUploader from './PhotoUploader'
import AMapPicker, { type LocationValue } from './AMapPicker'
import type { CatchInput } from '@/api/types'

const schema = z.object({
  species: z.string().min(1, 'Species is required'),
  weightKg: z.number({ invalid_type_error: 'Weight is required' }).positive('Weight must be positive'),
  visibility: z.enum(['public', 'private']).default('public'),
  photoUrl: z.string().url().optional().or(z.literal('')).transform((v) => v || undefined),
  location: z.object({ lat: z.number(), lng: z.number(), address: z.string().optional() }).optional(),
})

type FormValues = z.infer<typeof schema>

export default function CatchForm() {
  const { register, handleSubmit, setValue, watch, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { species: '', weightKg: undefined as any, visibility: 'public', photoUrl: '' },
  })

  const photoUrl = watch('photoUrl')
  const [location, setLocation] = useState<LocationValue | undefined>(undefined)
  useEffect(() => setValue('location', location as any), [location])

  const onSubmit = async (data: FormValues) => {
    const payload: CatchInput = {
      species: data.species,
      weightKg: data.weightKg,
      visibility: data.visibility,
      photoUrl: data.photoUrl,
      location: data.location,
    }
    const { api } = await import('@/api/client')
    await api.createCatch(payload)
    alert('Catch created!')
  }

  const speciesId = 'species-input'
  const weightId = 'weight-input'

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="grid">
      <div className="card">
        <h2 style={{ marginTop: 0 }}>New Catch</h2>
        <div className="row" style={{ gap: 16, flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: 260 }}>
            <label className="label" htmlFor={speciesId}>Species</label>
            <input id={speciesId} className="input" placeholder="e.g. Largemouth bass" {...register('species')} aria-invalid={!!errors.species} />
            {errors.species && <div className="error" role="alert">{errors.species.message}</div>}

            <label className="label" htmlFor={weightId} style={{ marginTop: 8 }}>Weight (kg)</label>
            <input id={weightId} className="input" type="number" step="0.01" {...register('weightKg', { valueAsNumber: true })} aria-invalid={!!errors.weightKg} />
            {errors.weightKg && <div className="error" role="alert">{errors.weightKg.message}</div>}

            <label className="label" style={{ marginTop: 8 }}>Visibility</label>
            <select className="select" {...register('visibility')}>
              <option value="public">Public</option>
              <option value="private">Private</option>
            </select>
          </div>

          <div style={{ minWidth: 260 }}>
            <PhotoUploader value={photoUrl} onChange={(url) => setValue('photoUrl', url)} />
          </div>
        </div>
      </div>

      <AMapPicker value={location} onChange={setLocation} />

      <div>
        <button className="button" type="submit" disabled={isSubmitting}>Create Catch</button>
      </div>
    </form>
  )
}
