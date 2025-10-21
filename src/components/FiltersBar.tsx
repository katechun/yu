import { useEffect, useId, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import type { VoyageFilters } from '../api/types'

const cities = ['HongKong', 'Shenzhen', 'Xiamen']
const targets = ['tuna','snapper','grouper','mackerel']

export function useFilters(): [VoyageFilters, (f: VoyageFilters) => void] {
  const [params, setParams] = useSearchParams()
  const filters = useMemo<VoyageFilters>(()=>({
    city: params.get('city') || undefined,
    date: params.get('date') || undefined,
    target: params.get('target') || undefined,
    minPrice: params.get('minPrice') ? Number(params.get('minPrice')) : undefined,
    maxPrice: params.get('maxPrice') ? Number(params.get('maxPrice')) : undefined,
    page: params.get('page') ? Number(params.get('page')) : 1,
    pageSize: params.get('pageSize') ? Number(params.get('pageSize')) : 10
  }), [params])

  const setFilters = (f: VoyageFilters) => {
    const next = new URLSearchParams()
    if (f.city) next.set('city', f.city)
    if (f.date) next.set('date', f.date)
    if (f.target) next.set('target', f.target)
    if (f.minPrice != null) next.set('minPrice', String(f.minPrice))
    if (f.maxPrice != null) next.set('maxPrice', String(f.maxPrice))
    if (f.page && f.page !== 1) next.set('page', String(f.page))
    if (f.pageSize && f.pageSize !== 10) next.set('pageSize', String(f.pageSize))
    setParams(next)
  }
  return [filters, setFilters]
}

type Props = { onChange?: (filters: VoyageFilters)=>void }
export default function FiltersBar({ onChange }: Props){
  const id = useId()
  const [filters, setFilters] = useFilters()
  const [local, setLocal] = useState<VoyageFilters>(filters)

  useEffect(()=>{ setLocal(filters) }, [filters])

  function apply(next: Partial<VoyageFilters>) {
    const merged = { ...local, ...next, page: 1 }
    setFilters(merged)
    onChange?.(merged)
  }

  return (
    <div className="card" role="region" aria-label="Filters">
      <div style={{display:'flex', gap:8, flexWrap:'wrap'}}>
        <label htmlFor={id+'-city'} className="sr-only">City</label>
        <select id={id+'-city'} aria-label="City" value={local.city || ''} onChange={e=>apply({ city: e.target.value || undefined })}>
          <option value="">All cities</option>
          {cities.map(c => <option key={c} value={c}>{c}</option>)}
        </select>

        <label htmlFor={id+'-date'} className="sr-only">Date</label>
        <input id={id+'-date'} aria-label="Date" type="date" value={local.date || ''} onChange={e=>apply({ date: e.target.value || undefined })} />

        <label htmlFor={id+'-target'} className="sr-only">Target fish</label>
        <select id={id+'-target'} aria-label="Target fish" value={local.target || ''} onChange={e=>apply({ target: e.target.value || undefined })}>
          <option value="">Any target</option>
          {targets.map(t => <option key={t} value={t}>{t}</option>)}
        </select>

        <input style={{width:110}} type="number" inputMode="numeric" placeholder="Min $" aria-label="Min price" value={local.minPrice ?? ''} onChange={e=>apply({ minPrice: e.target.value ? Number(e.target.value) : undefined })} />
        <input style={{width:110}} type="number" inputMode="numeric" placeholder="Max $" aria-label="Max price" value={local.maxPrice ?? ''} onChange={e=>apply({ maxPrice: e.target.value ? Number(e.target.value) : undefined })} />
      </div>
    </div>
  )
}
