import { useRef, useState } from 'react'
import type { ProgressCallback } from '@/api/client'

interface Props {
  value?: string
  onChange: (url?: string) => void
  onUpload?: (file: File, onProgress?: ProgressCallback) => Promise<{ url: string }>
  label?: string
}

export default function PhotoUploader({ value, onChange, onUpload, label = 'Catch photo' }: Props) {
  const inputRef = useRef<HTMLInputElement | null>(null)
  const [progress, setProgress] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const inputId = 'photo-input'

  const handlePick = () => inputRef.current?.click()

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setError('Please select an image file')
      return
    }
    setError(null)
    setLoading(true)
    setProgress(0)

    try {
      const upload = onUpload ?? (async (f: File, cb?: ProgressCallback) => {
        const { api } = await import('@/api/client')
        return api.uploadToStorage(f, cb)
      })
      const res = await upload(file, (p) => setProgress(p))
      onChange(res.url)
    } catch (err: any) {
      setError(err.message || 'Upload failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="uploader">
      <label className="label" htmlFor={inputId}>{label}</label>
      <div className="row" style={{ alignItems: 'center' }}>
        <div style={{ width: 120, height: 120, borderRadius: 8, overflow: 'hidden', background: '#0b3352', border: '1px dashed #214a6c' }}>
          {value ? (
            <img src={value} alt="preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#9ab7cc', fontSize: 12 }}>No photo</div>
          )}
        </div>
        <button className="button secondary" type="button" onClick={handlePick} disabled={loading}>
          {value ? 'Change' : 'Upload'}
        </button>
        <input id={inputId} ref={inputRef} type="file" accept="image/*" onChange={onFile} style={{ display: 'none' }} />
      </div>
      {loading && (
        <div style={{ marginTop: 8 }}>
          <div className="progress" aria-label="upload-progress"><div style={{ width: `${progress}%` }} /></div>
          <div className="helper">{progress}%</div>
        </div>
      )}
      {error && <div className="error" role="alert">{error}</div>}
    </div>
  )
}
