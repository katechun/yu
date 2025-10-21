type Props = { message?: string }
export default function Empty({ message = 'No results found.' }: Props){
  return <div role="status" aria-live="polite" style={{opacity:0.8}}>{message}</div>
}
