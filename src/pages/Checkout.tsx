import { useSearchParams } from 'react-router-dom'

export default function Checkout(){
  const [params] = useSearchParams()
  const id = params.get('voyageId')
  return (
    <div className="card">
      <h1 style={{marginTop:0}}>Checkout (placeholder)</h1>
      <p>Proceed to book voyage ID: <strong>{id}</strong></p>
    </div>
  )
}
