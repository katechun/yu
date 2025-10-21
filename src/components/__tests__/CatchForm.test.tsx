import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import CatchForm from '../CatchForm'

vi.mock('@/api/client', () => ({
  api: {
    createCatch: vi.fn(async (input) => ({ id: '1', createdAt: new Date().toISOString(), canEdit: true, ...input })),
  }
}))

describe('CatchForm', () => {
  it('validates required fields', async () => {
    const user = userEvent.setup()
    render(<CatchForm />)

    await user.click(screen.getByRole('button', { name: /create catch/i }))

    expect(await screen.findAllByRole('alert')).toHaveLength(1)
    expect(screen.getByText(/species is required/i)).toBeInTheDocument()
  })

  it('submits valid data and shows progress on upload', async () => {
    const user = userEvent.setup()
    render(<CatchForm />)

    await user.type(screen.getByLabelText(/species/i), 'Trout')
    const weight = screen.getByLabelText(/weight/i)
    await user.clear(weight)
    await user.type(weight, '1.5')

    // Simulate upload via selecting a file
    const file = new File(['dummy'], 'photo.png', { type: 'image/png' })
    const input = screen.getByLabelText('Catch photo').parentElement!.querySelector('input[type="file"]') as HTMLInputElement
    // Mock upload function by intercepting dynamic import
    vi.doMock('@/api/client', () => ({
      api: {
        uploadToStorage: (f: File, onProgress?: (p: number) => void) => {
          return new Promise<{ url: string }>((resolve) => {
            let p = 0
            const id = setInterval(() => {
              p += 25
              onProgress?.(Math.min(p, 100))
              if (p >= 100) { clearInterval(id); resolve({ url: 'https://example.com/photo.png' }) }
            }, 5)
          })
        },
        createCatch: vi.fn(async (input) => ({ id: '1', createdAt: new Date().toISOString(), canEdit: true, ...input })),
      }
    }))

    await user.upload(input, file)
    expect(await screen.findByText(/100%/i)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /create catch/i }))
  })
})
