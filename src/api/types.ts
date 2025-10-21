export type KycStatus = 'unverified' | 'pending' | 'verified'

export interface UserProfile {
  id: string
  displayName: string
  email: string
  phone?: string
  bio?: string
  avatarUrl?: string
  kyc: {
    status: KycStatus
    submittedAt?: string
    verifiedAt?: string
  }
  achievements: Array<{ id: string; title: string; icon?: string }>
}

export interface CatchVisibility {
  visibility: 'public' | 'private'
}

export interface CatchInput extends CatchVisibility {
  species: string
  weightKg: number
  photoUrl?: string
  location?: {
    lat: number
    lng: number
    address?: string
  }
}

export interface Catch extends CatchInput {
  id: string
  createdAt: string
  canEdit: boolean
}
