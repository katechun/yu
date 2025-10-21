import { API_BASE_URL } from './config'
import type { SeaConditions } from './types'

export async function getSeaConditions(city: string, date?: string): Promise<SeaConditions> {
  const url = new URL(`${API_BASE_URL}/sea`, window.location.origin)
  url.searchParams.set('city', city)
  if (date) url.searchParams.set('date', date)
  const res = await fetch(url.toString())
  if (!res.ok) throw new Error('Failed to fetch sea conditions')
  return res.json()
}
