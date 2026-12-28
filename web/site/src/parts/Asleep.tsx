// A slip of paper that tells a visitor, before they go there, when Sarvam does not answer in the live app. The app's own
// server knows (web/api/awake.ts): the website asks it once. With no word from it, or no server beside the website, nothing is said.
import { useEffect, useState, type CSSProperties } from 'react'
import { FRONT } from './AppFrame'
import './asleep.css'

let asked: Promise<boolean> | undefined
const ask = () => (asked ??= FRONT !== '/' ? Promise.resolve(false) : fetch('/api/awake').then((r) => r.json()).then((said) => said.awake === false).catch(() => false))

export function Asleep({ className = '', style }: { className?: string; style?: CSSProperties }) {
  const [asleep, set] = useState(false)
  useEffect(() => { let here = true; void ask().then((a) => { if (here) set(a) }); return () => { here = false } }, [])
  return asleep ? <p className={`asl ${className}`} style={style}><b>In the live app, every book opens to its last page.</b> Voice, checking and translation are off just now.</p> : null
}
