import { useEffect, useRef, useState } from 'react'
import FiltersBar, { useFilters } from '../components/FiltersBar'
import { listVoyages } from '../api/voyageApi'
import type { Voyage } from '../api/types'
import Loading from '../components/Loading'
import Empty from '../components/Empty'
import VoyageCard from '../components/VoyageCard'

export default function VoyagesList(){
  const [filters, setFilters] = useFilters()
  const [items, setItems] = useState<Voyage[]>([])
  const [hasMore, setHasMore] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const sentinelRef = useRef<HTMLDivElement | null>(null)

  useEffect(()=>{
    let mounted = true
    setLoading(true)
    setError(null)
    listVoyages(filters)
      .then(r => {
        if (!mounted) return
        setHasMore(r.hasMore)
        if (filters.page && filters.page > 1){
          setItems(prev => [...prev, ...r.items])
        } else {
          setItems(r.items)
        }
      })
      .catch(e => mounted && setError(String(e)))
      .finally(()=> mounted && setLoading(false))
    return ()=>{ mounted = false }
  }, [filters.city, filters.date, filters.target, filters.minPrice, filters.maxPrice, filters.page, filters.pageSize])

  useEffect(()=>{
    if (!sentinelRef.current) return
    const el = sentinelRef.current
    const io = new IntersectionObserver((entries)=>{
      if (entries.some(e=>e.isIntersecting)){
        if (!loading && hasMore){
          setFilters({ ...filters, page: (filters.page || 1) + 1 })
        }
      }
    })
    io.observe(el)
    return ()=> io.disconnect()
  }, [sentinelRef.current, hasMore, loading, filters])

  return (
    <div className="grid" style={{gap:12}}>
      <FiltersBar />
      {items.length === 0 && !loading && !error && <Empty message="No voyages found." />}
      {error && <div role="alert">{error}</div>}
      <div className="grid">
        {items.map(v => <VoyageCard key={v.id} voyage={v} />)}
      </div>
      {loading && <Loading/>}
      <div ref={sentinelRef} aria-hidden style={{height: 1}} />
      {!loading && hasMore && (
        <button onClick={()=> setFilters({ ...filters, page: (filters.page || 1) + 1 })}>Load more</button>
      )}
    </div>
  )
}
