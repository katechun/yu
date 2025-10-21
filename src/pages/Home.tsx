import { useEffect, useState } from 'react'
import { getSeaConditions } from '../api/seaApi'
import ScoreCard from '../components/ScoreCard'
import ConditionChips from '../components/ConditionChips'
import Loading from '../components/Loading'
import { Link, useSearchParams } from 'react-router-dom'

const cities = ['HongKong', 'Shenzhen', 'Xiamen']

export default function Home(){
  const [params, setParams] = useSearchParams()
  const [city, setCity] = useState(params.get('city') || 'HongKong')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [data, setData] = useState<any>(null)

  useEffect(()=>{ setCity(params.get('city') || 'HongKong') }, [params])

  useEffect(()=>{
    let mounted = true
    setLoading(true)
    setError(null)
    getSeaConditions(city)
      .then(d => { if(mounted) setData(d) })
      .catch(e => { if(mounted) setError(String(e)) })
      .finally(()=> { if(mounted) setLoading(false) })
    return ()=> { mounted = false }
  }, [city])

  return (
    <div className="grid" style={{gap:16}}>
      <div className="card" style={{display:'flex', gap:8, alignItems:'center', justifyContent:'space-between'}}>
        <div>
          <label htmlFor="city">City</label>
          <select id="city" aria-label="City" value={city} onChange={e=> setParams({ city: e.target.value })}>
            {cities.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <Link className="primary" to={`/voyages?city=${encodeURIComponent(city)}&date=${new Date().toISOString().slice(0,10)}`}>Find voyages today</Link>
        </div>
      </div>

      {loading && <Loading/>}
      {error && <div role="alert">{error}</div>}
      {data && (
        <>
          <ScoreCard score={data.score} />
          <div className="card">
            <h2 style={{marginTop:0}}>Today's sea conditions</h2>
            <ConditionChips waveHeightM={data.waveHeightM} windKts={data.windKts} tide={data.tide} moonPhase={data.moonPhase} />
          </div>
          <div className="card">
            <h2 style={{marginTop:0}}>Quick actions</h2>
            <div className="chips">
              <Link className="badge" to={`/voyages?city=${city}&target=tuna`}>Find tuna trips</Link>
              <Link className="badge" to={`/voyages?city=${city}&target=snapper`}>Find snapper trips</Link>
              <Link className="badge" to={`/voyages?city=${city}&minPrice=0&maxPrice=400`}>Budget trips</Link>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
