import type { UserProfile } from '@/api/types'

export default function AchievementsPreview({ profile }: { profile: UserProfile }) {
  const items = profile.achievements.slice(0, 6)
  return (
    <div className="card">
      <h3 style={{ marginTop: 0 }}>Achievements</h3>
      {items.length === 0 ? (
        <div className="helper">No achievements yet.</div>
      ) : (
        <div className="list">
          {items.map((a) => (
            <div key={a.id} className="list-item">
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <span role="img" aria-label="medal">{a.icon ?? '🏅'}</span>
                <div>{a.title}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
