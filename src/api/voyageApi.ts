import { API_BASE_URL } from './config'
import type { Paginated, Voyage, VoyageFilters } from './types'

function addParams(url: URL, params: Record<string, any>) {
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || v === null || v === '') continue
    url.searchParams.set(k, String(v))
  }
}

export async function listVoyages(filters: VoyageFilters): Promise<Paginated<Voyage>> {
  const url = new URL(`${API_BASE_URL}/voyages`, window.location.origin)
  addParams(url, filters)
  const res = await fetch(url.toString())
  if (!res.ok) throw new Error('Failed to fetch voyages')
  return res.json()
}

export async function getVoyage(id: string): Promise<Voyage> {
  const url = new URL(`${API_BASE_URL}/voyages/${id}`, window.location.origin)
  const res = await fetch(url.toString())
  if (!res.ok) throw new Error('Voyage not found')
  return res.json()
}
