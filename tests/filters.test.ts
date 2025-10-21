import { describe, it, expect } from 'vitest'
import { parseFiltersFromQuery, serializeFiltersToQuery } from '../src/utils/filters'

describe('filters serialization', () => {
  it('serializes and parses back', () => {
    const f = { city: 'HongKong', date: '2025-01-20', target: 'tuna', minPrice: 100, maxPrice: 500, page: 2, pageSize: 20 }
    const q = serializeFiltersToQuery(f)
    const parsed = parseFiltersFromQuery(q)
    expect(parsed).toEqual(f)
  })

  it('omits default page and pageSize', () => {
    const f = { city: 'Shenzhen', page: 1, pageSize: 10 }
    const q = serializeFiltersToQuery(f)
    expect(q).toBe('city=Shenzhen')
  })
})
