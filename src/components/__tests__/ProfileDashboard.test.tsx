import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import ProfileDashboard from '../ProfileDashboard'
import type { UserProfile } from '@/api/types'

const mockProfile: UserProfile = {
  id: 'u1',
  displayName: 'Alex',
  email: 'alex@example.com',
  bio: 'Angler',
  kyc: { status: 'verified', verifiedAt: '2025-01-01' },
  achievements: [{ id: 'a1', title: 'First Catch' }],
}

vi.mock('@/api/client', () => ({
  api: {
    getProfile: vi.fn(async () => mockProfile),
    updateProfile: vi.fn(async (patch) => ({ ...mockProfile, ...patch })),
    uploadToStorage: vi.fn(async () => ({ url: 'https://example.com/avatar.png' })),
  }
}))

describe('ProfileDashboard', () => {
  it('loads and updates profile', async () => {
    const user = userEvent.setup()
    render(<ProfileDashboard />)

    expect(await screen.findByDisplayValue('Alex')).toBeInTheDocument()

    const nameInput = screen.getByLabelText(/display name/i)
    await user.clear(nameInput)
    await user.type(nameInput, 'Alexis')
    await user.click(screen.getByRole('button', { name: /save/i }))

    expect(await screen.findByDisplayValue('Alexis')).toBeInTheDocument()
  })
})
