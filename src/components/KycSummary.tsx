import type { UserProfile } from '@/api/types'

export default function KycSummary({ profile }: { profile: UserProfile }) {
  const k = profile.kyc
  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h3 style={{ margin: 0 }}>KYC</h3>
        <span className="badge">{k.status}</span>
      </div>
      <div className="helper">{k.status === 'verified' ? `Verified on ${k.verifiedAt}` : k.status === 'pending' ? `Submitted on ${k.submittedAt}` : 'You have not completed KYC.'}</div>
    </div>
  )
}
