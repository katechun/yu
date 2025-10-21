import { useEffect, useState } from 'react'
import type { UserProfile } from '@/api/types'
import AvatarUpload from './AvatarUpload'
import KycSummary from './KycSummary'
import AchievementsPreview from './AchievementsPreview'

export default function ProfileDashboard() {
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let act = true
    ;(async () => {
      try {
        const { api } = await import('@/api/client')
        const p = await api.getProfile()
        if (act) setProfile(p)
      } catch (e: any) {
        setError(e.message)
      } finally {
        setLoading(false)
      }
    })()
    return () => { act = false }
  }, [])

  const update = async (patch: Partial<UserProfile>) => {
    setSaving(true)
    try {
      const { api } = await import('@/api/client')
      const next = await api.updateProfile(patch)
      setProfile(next)
    } catch (e: any) {
      setError(e.message)
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div className="helper">Loading profile...</div>
  if (error) return <div className="error" role="alert">{error}</div>
  if (!profile) return null

  const nameId = 'display-name-input'
  const bioId = 'bio-input'

  return (
    <div className="grid grid-3">
      <div className="card">
        <h2 style={{ marginTop: 0 }}>Personal Info</h2>
        <div className="row" style={{ alignItems: 'center', gap: 16 }}>
          <AvatarUpload value={profile.avatarUrl} onChange={(url) => update({ avatarUrl: url })} />
          <div style={{ flex: 1 }}>
            <label className="label" htmlFor={nameId}>Display name</label>
            <input id={nameId} className="input" value={profile.displayName} onChange={(e) => setProfile({ ...profile, displayName: e.target.value })} />
            <label className="label" htmlFor={bioId} style={{ marginTop: 8 }}>Bio</label>
            <textarea id={bioId} className="textarea" rows={3} value={profile.bio ?? ''} onChange={(e) => setProfile({ ...profile, bio: e.target.value })} />
            <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
              <button className="button" disabled={saving} onClick={() => update({ displayName: profile.displayName, bio: profile.bio })}>Save</button>
            </div>
          </div>
        </div>
      </div>
      <div className="grid" style={{ gap: 16 }}>
        <KycSummary profile={profile} />
        <AchievementsPreview profile={profile} />
      </div>
    </div>
  )
}
