export type SeaConditions = {
  city: string
  date: string
  waveHeightM: number
  windKts: number
  tide: 'rising' | 'falling' | 'slack'
  moonPhase: 'new' | 'waxing' | 'full' | 'waning'
  score: number
}

export type Voyage = {
  id: string
  city: string
  date: string
  targetFish: string[]
  seatsTotal: number
  seatsAvailable: number
  tags: string[]
  description: string
  priceTiers: Array<{ label: string; price: number }>
  captain: string
  boat: string
  schedule: { depart: string; return: string }
}

export type Paginated<T> = {
  items: T[]
  total: number
  page: number
  pageSize: number
  hasMore: boolean
}

export type VoyageFilters = {
  city?: string
  date?: string
  target?: string
  minPrice?: number
  maxPrice?: number
  page?: number
  pageSize?: number
}
