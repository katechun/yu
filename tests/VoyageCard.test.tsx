import { render, screen } from '@testing-library/react'
import React from 'react'
import VoyageCard from '../src/components/VoyageCard'
import type { Voyage } from '../src/api/types'
import { MemoryRouter } from 'react-router-dom'

const sample: Voyage = {
  id: '1',
  city: 'HongKong',
  date: '2025-01-20',
  targetFish: ['tuna'],
  seatsTotal: 12,
  seatsAvailable: 4,
  tags: ['early-bird'],
  description: 'A great voyage',
  priceTiers: [{ label: 'Early Bird', price: 300 }, { label: 'Late', price: 380 }],
  captain: 'Captain H',
  boat: 'Sea Runner',
  schedule: { depart: '06:00', return: '16:00' }
}

it('renders voyage information', () => {
  render(
    <MemoryRouter>
      <VoyageCard voyage={sample} />
    </MemoryRouter>
  )
  expect(screen.getByText('HongKong · 2025-01-20')).toBeInTheDocument()
  expect(screen.getByText('early-bird')).toBeInTheDocument()
  expect(screen.getByText(/4\/12 seats/)).toBeInTheDocument()
  expect(screen.getByText('$300')).toBeInTheDocument()
})
