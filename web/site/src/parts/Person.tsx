// Somebody who tried this stop: their clip in a sewn frame, and their own two sentences beside it.
import { useEffect, useRef, useState } from 'react'
import { theirs, type Person } from '../data/people'
import './person.css'

/** @param on whether the clip should be playing now. onOver is called once: at its end, or if it cannot be played. */
export function Clip({ p, on, sound, onOver, onWatch }: { p: Person; on: boolean; sound: boolean; onOver: () => void; onWatch: (open: boolean) => void }) {
  const film = useRef<HTMLVideoElement>(null), all = useRef<HTMLDialogElement>(null), [silent, setSilent] = useState(false)
  useEffect(() => {
    const v = film.current; if (!v) return
    if (!on) return v.pause()
    v.muted = !sound
    // a phone may refuse the sound without a tap on this very film: then it plays silently, and says how to hear it
    v.play().catch(() => { if (v.paused && !v.muted) { v.muted = true; setSilent(true); return v.play() } }).catch(onOver)
  }, [on])
  useEffect(() => { if (film.current) film.current.muted = !sound || silent }, [sound, silent])
  // The subtitles stand above the button that opens the whole clip, not under it.
  useEffect(() => {
    const v = film.current, t = v?.querySelector('track'); if (!v || !t) return
    const place = () => { for (const cue of [...(t.track.cues ?? [])] as VTTCue[]) { cue.snapToLines = false; cue.line = 70 } }
    place(); t.addEventListener('load', place); v.addEventListener('playing', place)
    return () => { t.removeEventListener('load', place); v.removeEventListener('playing', place) }
  }, [])
  return (
    <figure className="ps">
      <video ref={film} src={theirs(p.clip!)} poster={p.poster && theirs(p.poster)} playsInline preload="auto" onEnded={onOver} onError={onOver} aria-label={p.name ? `${p.name} talks about it` : 'A reader talks about it'}>
        {p.words && <track kind="subtitles" src={theirs(p.words)} srcLang="en" default />}
      </video>
      {silent && sound && <button className="ps-hear" onClick={() => setSilent(false)}>Tap for sound</button>}
      {p.whole && <>
        <button className="ps-all" onClick={() => { onWatch(true); all.current?.showModal(); void all.current?.querySelector('video')?.play().catch(() => {}) }}>Watch all of it</button>
        <dialog ref={all} className="ps-whole" aria-label="All of the clip" onClose={() => { all.current?.querySelector('video')?.pause(); onWatch(false) }} onClick={(e) => { if (e.target === e.currentTarget) all.current?.close() }}>
          <video src={theirs(p.whole)} controls playsInline preload="none" /><form method="dialog"><button className="btn">Close</button></form>
        </dialog>
      </>}
    </figure>
  )
}
export function Quotes({ p }: { p: Person }) {
  const [main, more] = p.liked ? [p.liked, p.better] : [p.better ?? '', undefined], long = main.length > 70 ? 'long' : undefined
  return (
    <div className="ps-said">
      {!p.liked && main && <small className="ps-label">What could be better</small>}
      {main && <blockquote className="h2" data-long={long}><p>“{main}”</p></blockquote>}
      {more && <blockquote className="ps-better"><small>What could be better</small><p>“{more}”</p></blockquote>}
      {p.name && <p className="ps-name">{p.name}</p>}
    </div>
  )
}
