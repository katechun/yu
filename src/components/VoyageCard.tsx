import type { Voyage } from '../api/types'
import { Link } from 'react-router-dom'

type Props = { voyage: Voyage }

export default function VoyageCard({ voyage }: Props){
  const minPrice = Math.min(...voyage.priceTiers.map(p=>p.price))
  return (
    <article className="card" aria-labelledby={`voyage-${voyage.id}-title`}>
      <div style={{display:'flex', justifyContent:'space-between', gap:12, alignItems:'center'}}>
        <div>
          <h3 id={`voyage-${voyage.id}-title`} style={{margin:'4px 0'}}>{voyage.city} · {voyage.date}</h3>
          <div className="chips" aria-label="Tags">
            <span className="badge">{voyage.seatsAvailable}/{voyage.seatsTotal} seats</span>
            {voyage.tags.map((t, idx) => (
              <span key={idx} className="badge">{t}</span>
            ))}
            {voyage.targetFish.map((t, idx)=> (
              <span key={idx} className="badge">🎣 {t}</span>
            ))}
          </div>
        </div>
        <div style={{textAlign:'right'}}>
          <div style={{fontSize:12, opacity:0.7}}>from</div>
          <div style={{fontSize:22, fontWeight:700}}>${minPrice}</div>
        </div>
      </div>
      <p style={{marginTop:8}}>{voyage.description}</p>
      <div style={{marginTop:8}}>
        <Link to={`/voyages/${voyage.id}`} className="primary" role="button" aria-label={`View details for voyage ${voyage.id}`}>View</Link>
      </div>
    </article>
  )
}
