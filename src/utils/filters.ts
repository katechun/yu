import type { VoyageFilters } from '../api/types'

export function serializeFiltersToQuery(f: VoyageFilters): string {
  const p = new URLSearchParams()
  if (f.city) p.set('city', f.city)
  if (f.date) p.set('date', f.date)
  if (f.target) p.set('target', f.target)
  if (f.minPrice != null) p.set('minPrice', String(f.minPrice))
  if (f.maxPrice != null) p.set('maxPrice', String(f.maxPrice))
  if (f.page && f.page !== 1) p.set('page', String(f.page))
  if (f.pageSize && f.pageSize !== 10) p.set('pageSize', String(f.pageSize))
  return p.toString()
}

export function parseFiltersFromQuery(query: string): VoyageFilters {
  const p = new URLSearchParams(query)
  const f: VoyageFilters = {}
  if (p.get('city')) f.city = p.get('city') || undefined
  if (p.get('date')) f.date = p.get('date') || undefined
  if (p.get('target')) f.target = p.get('target') || undefined
  if (p.get('minPrice')) f.minPrice = Number(p.get('minPrice'))
  if (p.get('maxPrice')) f.maxPrice = Number(p.get('maxPrice'))
  if (p.get('page')) f.page = Number(p.get('page'))
  if (p.get('pageSize')) f.pageSize = Number(p.get('pageSize'))
  return f
}
