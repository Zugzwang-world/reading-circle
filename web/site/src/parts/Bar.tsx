// The name at the top, and under the track the line's stops: where you are, where you can go, and a train that drives itself.
import type { Drive } from '../play/Journey'
import './bar.css'
export const Head = ({ day, here }: { day?: boolean; here?: string }) => (
  <header className="hd" data-day={day || undefined}>
    <a className="hd-name" href="#top"><svg viewBox="0 0 34 26" aria-hidden="true"><path d="M2 20C9 20 9 6 17 6s8 14 0 14S9 20 17 20s8-2 15-2" fill="none" stroke="#f2b01e" strokeWidth="3.200" strokeLinecap="round" /></svg>Reading Circle</a>
    <nav aria-label="Pages">{[['read', 'Read a book'], ['sarvam', 'What Sarvam does'], ['fool', 'Try to fool it'], ['judges', 'For judges']].map(([id, w]) => <a key={id} href={`#${id}`} aria-current={here === id ? 'page' : undefined}>{w}</a>)}</nav>
  </header>
)
export function Stops({ d, names, day }: { d: Drive; names: string[]; day?: boolean }) {
  const last = d.at === names.length - 1
  return (
    <div className="stp" data-day={day || undefined}>
      <button className="stp-ride" onClick={() => { if (!d.ride && last) d.go(0); d.setRide(!d.ride) }} aria-pressed={d.ride}><svg viewBox="0 0 20 20" aria-hidden="true">{d.ride ? <path d="M6 4V16M14 4V16" stroke="currentColor" strokeWidth="3.600" strokeLinecap="round" /> : <path d="M6 3.500V16.500L16.500 10Z" fill="currentColor" stroke="currentColor" strokeWidth="1.600" strokeLinejoin="round" />}</svg>{d.ride ? 'Stop here' : last ? 'Ride again' : 'Ride by itself'}</button>
      <ol>{names.map((n, i) => <li key={n} data-on={i === d.at || undefined} data-past={i < d.at || undefined}><button onClick={() => { d.setRide(false); d.go(i) }} aria-current={i === d.at ? 'step' : undefined}><i /><span>{n}</span></button></li>)}</ol>
      <button className="stp-next" onClick={() => { d.setRide(false); last ? d.go(0) : d.next() }}>{last ? 'Start over' : 'Next stop'}<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10H15M10.500 5.500L15 10L10.500 14.500" fill="none" stroke="currentColor" strokeWidth="2.400" strokeLinecap="round" strokeLinejoin="round" /></svg></button>
    </div>
  )
}
