import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { getVoyage } from '../api/voyageApi'
import type { Voyage } from '../api/types'
import Loading from '../components/Loading'

export default function VoyageDetail(){
  const { id } = useParams<{ id: string }>()
  const nav = useNavigate()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [data, setData] = useState<Voyage | null>(null)

  useEffect(()=>{
    if (!id) return
    let mounted = true
    setLoading(true)
    getVoyage(id)
      .then(v => { if(mounted) setData(v) })
      .catch(e => { if(mounted) setError(String(e)) })
      .finally(()=> { if(mounted) setLoading(false) })
    return ()=> { mounted = false }
  }, [id])

  if (loading) return <Loading/>
  if (error) return <div role="alert">{error}</div>
  if (!data) return <div role="alert">Not found</div>

  const minPrice = Math.min(...data.priceTiers.map(p=>p.price))

  return (
    <article className="grid" style={{gap:12}} aria-labelledby="title">
      <h1 id="title" style={{marginBottom:4}}>{data.city} · {data.date} · {data.targetFish.join(', ')}</h1>
      <div className="card">
        <h2 style={{marginTop:0}}>Schedule</h2>
        <p>Depart: {data.schedule.depart} · Return: {data.schedule.return}</p>
      </div>
      <div className="grid columns-2">
        <div className="card">
          <h2 style={{marginTop:0}}>Captain</h2>
          <p>{data.captain}</p>
        </div>
        <div className="card">
          <h2 style={{marginTop:0}}>Boat</h2>
          <p>{data.boat}</p>
        </div>
      </div>
      <div className="card">
        <h2 style={{marginTop:0}}>Price tiers</h2>
        <ul>
          {data.priceTiers.map((t, idx)=> (
            <li key={idx}><strong>{t.label}:</strong> ${t.price}</li>
          ))}
        </ul>
        <p><strong>Seats:</strong> {data.seatsAvailable}/{data.seatsTotal}</p>
      </div>
      <div className="card">
        <h2 style={{marginTop:0}}>About this voyage</h2>
        <p>{data.description}</p>
      </div>
      <div>
        <button className="primary" onClick={()=> nav(`/checkout?voyageId=${data.id}`)} aria-label={`Book voyage starting from $${minPrice}`}>Book from ${minPrice}</button>
      </div>
    </article>
  )
}
