import { useRef, useState } from 'react'
import type { ProgressCallback } from '@/api/client'

interface Props {
  value?: string
  onChange: (url?: string) => void
  label?: string
}

export default function AvatarUpload({ value, onChange, label = 'Avatar' }: Props) {
  const inputRef = useRef<HTMLInputElement | null>(null)
  const [progress, setProgress] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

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
      const cb: ProgressCallback = (p) => setProgress(p)
      const { api } = await import('@/api/client')
      const res = await api.uploadToStorage(file, cb)
      onChange(res.url)
    } catch (err: any) {
      setError(err.message || 'Upload failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="uploader" aria-label="avatar-uploader">
      <label className="label">{label}</label>
      <div className="row" style={{ alignItems: 'center' }}>
        <div style={{ width: 64, height: 64, borderRadius: 8, overflow: 'hidden', background: '#0b3352', border: '1px solid #214a6c' }}>
          {value ? (
            <img src={value} alt="avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#9ab7cc', fontSize: 12 }}>No avatar</div>
          )}
        </div>
        <button className="button secondary" type="button" onClick={handlePick} disabled={loading}>
          {value ? 'Change' : 'Upload'}
        </button>
        <input ref={inputRef} type="file" accept="image/*" onChange={onFile} style={{ display: 'none' }} />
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
