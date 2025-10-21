import { render, screen } from '@testing-library/react'
import ScoreCard from '../src/components/ScoreCard'
import React from 'react'

it('renders score and label', () => {
  render(<ScoreCard score={82} />)
  expect(screen.getByLabelText('出海指数 Score')).toBeInTheDocument()
  expect(screen.getByText('82')).toBeInTheDocument()
})
