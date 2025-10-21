type Props = {
  waveHeightM: number
  windKts: number
  tide: 'rising'|'falling'|'slack'
  moonPhase: 'new'|'waxing'|'full'|'waning'
}

function labelMoon(phase: Props['moonPhase']){
  switch(phase){
    case 'new': return 'New Moon'
    case 'waxing': return 'Waxing'
    case 'full': return 'Full Moon'
    case 'waning': return 'Waning'
  }
}

export default function ConditionChips({ waveHeightM, windKts, tide, moonPhase }: Props){
  return (
    <div className="chips" role="list" aria-label="Sea conditions">
      <span className="chip" role="listitem" aria-label={`Wave height ${waveHeightM} meters`}>🌊 {waveHeightM} m</span>
      <span className="chip" role="listitem" aria-label={`Wind ${windKts} knots`}>💨 {windKts} kts</span>
      <span className="chip" role="listitem" aria-label={`Tide ${tide}`}>🌊 Tide: {tide}</span>
      <span className="chip" role="listitem" aria-label={`Moon phase ${labelMoon(moonPhase)}`}>🌕 {labelMoon(moonPhase)}</span>
    </div>
  )
}
