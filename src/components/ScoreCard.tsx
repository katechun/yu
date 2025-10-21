type Props = { score: number }
export default function ScoreCard({ score }: Props){
  const color = score >= 75 ? '#22c55e' : score >= 50 ? '#f59e0b' : '#ef4444'
  return (
    <div className="card" role="figure" aria-label="出海指数 Score">
      <div style={{display:'flex',alignItems:'center',gap:12,justifyContent:'space-between'}}>
        <div>
          <div style={{fontSize:14, opacity:0.7}}>出海指数</div>
          <div style={{fontSize:28,fontWeight:700}} aria-live="polite" aria-atomic="true">{score}</div>
        </div>
        <div aria-hidden>
          <svg width="72" height="72" viewBox="0 0 36 36">
            <path d="M18 2 a 16 16 0 1 1 0 32 a 16 16 0 1 1 0 -32" fill="none" stroke="#eee" strokeWidth="4" />
            <path d="M18 2 a 16 16 0 1 1 0 32" fill="none" stroke={color} strokeWidth="4" strokeDasharray={`${Math.max(3, score/100*100)}, 100`} />
          </svg>
        </div>
      </div>
    </div>
  )
}
