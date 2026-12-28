// The first stop. In five seconds: what it is, who it is for, and the app doing it.
import { Asleep } from '../parts/Asleep'
import { AppAsk, AppFound, AppPage } from '../parts/app'
import { Phone, Screen, Tap } from '../parts/Phone'
import { useT, useWide } from '../play/Journey'
import { during, on } from '../play/time'
import './start.css'

export default function Start() {
  const t = useT(), wide = useWide(), p = t - 2.6
  return (
    <>
      <div className="wd start-w">
        <h1 className="h1">{['Get to the', 'last page.'].map((l, i) => <span key={l} className="up" style={{ opacity: on(t, 1.1 + i * 0.16, 0.7), translate: `0 ${(1 - on(t, 1.1 + i * 0.16, 0.9)) * 1.6}rem` }}>{l}</span>)}</h1>
        <p className="sub" style={{ opacity: on(t, 1.6) }}>{wide ? 'A reading app that asks you one question after every few pages. Answer out loud, in your own language, and it shows you the exact line.' : 'A reading app that asks you one question out loud, and shows you the line that answers it.'}</p>
        <div className="act" style={{ opacity: on(t, 1.9) }}><a className="btn" href="#read">Open a book</a><a className="btn btn-2" href="#judges">Judges start here</a></div>
        {wide && <Asleep style={{ opacity: on(t, 2.4) }} />}
      </div>
      <div className="pic start-p" style={{ opacity: on(t, 2, 0.8), translate: `0 ${(1 - on(t, 2, 1)) * 5}rem` }}>
        <Phone w={wide ? 22.5 : 16.6} tall={wide ? 780 : 560} label="The app: a page of Tagore, one question asked aloud, an answer spoken back, and the line of the book that proves it.">
          <Screen><AppPage t={p} /></Screen>
          <Screen show={on(p, 4.6, 0.45)}><AppAsk t={p - 4.7} /></Screen>
          <Screen show={on(p, 10.6, 0.35)}><AppFound t={p - 10.8} /></Screen>
          <Tap x={12.2} y={wide ? 35 : 27} at={(p - 6.7) / 0.8} />
        </Phone>
        {wide && ['It asks.', 'You answer.', 'It shows you the line.'].map((w, i) => <p key={w} className="start-c" style={{ opacity: during(p, [4.8, 7.2, 12][i], [7, 10.6, 99][i], 0.5) }}>{w}</p>)}
      </div>
      {!wide && <Asleep className="start-a" style={{ opacity: on(t, 2.8) }} />}
    </>
  )
}
