import { useEffect, useState } from 'react'
import { api } from '@/api/client'
import type { Catch } from '@/api/types'

export default function CatchList() {
  const [items, setItems] = useState<Catch[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = async () => {
    try {
      const data = await api.listCatches()
      setItems(data)
    } catch (e: any) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const onDelete = async (id: string) => {
    if (!confirm('Delete this catch?')) return
    await api.deleteCatch(id)
    setItems((prev) => prev.filter((i) => i.id !== id))
  }

  const onToggleVisibility = async (c: Catch) => {
    const nextVis = c.visibility === 'public' ? 'private' : 'public'
    const next = await api.updateCatch(c.id, { visibility: nextVis })
    setItems((prev) => prev.map((i) => (i.id === c.id ? next : i)))
  }

  if (loading) return <div className="helper">Loading catches...</div>
  if (error) return <div className="error" role="alert">{error}</div>

  return (
    <div className="card">
      <h2 style={{ marginTop: 0 }}>My Catches</h2>
      {items.length === 0 ? (
        <div className="helper">No catches yet.</div>
      ) : (
        <div className="list">
          {items.map((c) => (
            <div key={c.id} className="list-item">
              <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                <div style={{ width: 64, height: 64, overflow: 'hidden', borderRadius: 8, background: '#0b3352', border: '1px solid #214a6c' }}>
                  {c.photoUrl ? (
                    <img src={c.photoUrl} alt={c.species} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#9ab7cc', fontSize: 12 }}>No photo</div>
                  )}
                </div>
                <div>
                  <div><strong>{c.species}</strong> <span className="helper">{c.weightKg} kg</span></div>
                  {c.location && (
                    <div className="helper">{c.location.address ?? `${c.location.lat.toFixed(4)}, ${c.location.lng.toFixed(4)}`}</div>
                  )}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <span className="badge">{c.visibility}</span>
                {c.canEdit && (
                  <>
                    <button className="button secondary" onClick={() => onToggleVisibility(c)}>Toggle</button>
                    <button className="button danger" onClick={() => onDelete(c.id)}>Delete</button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
