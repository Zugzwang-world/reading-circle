// One button in the listening bar, so the bar keeps its height. Behind it: whether to keep reading from section
// to section, and the sleep timer. While a timer runs, the button says how long is left.
import { useEffect, useRef, useState } from 'react'
import { say } from '../../engine/words'
import { choiceOf, choices, minutesLeft, type SleepChoice } from '../../listening/sleep'
import { Icon } from '../../ui/parts'
import type { Listening } from './useListening'

const named = (choice: SleepChoice) =>
  choice === 'off' ? say('Off') : choice === 'section' ? say('At the end of this section') : say('{n} min', { n: choice })

export function ListenMore({ listening }: { listening: Listening }) {
  const { sleep, keepOn } = listening
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)

  // The time left is looked at again every second.
  const [, tick] = useState(0)
  useEffect(() => {
    if (sleep.kind !== 'minutes') return
    const timer = setInterval(() => tick((n) => n + 1), 1000)
    return () => clearInterval(timer)
  }, [sleep])

  useEffect(() => {
    if (!open) return
    const outside = (e: PointerEvent) => { if (!root.current!.contains(e.target as Node)) setOpen(false) }
    const escape = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    addEventListener('pointerdown', outside)
    addEventListener('keydown', escape)
    return () => { removeEventListener('pointerdown', outside); removeEventListener('keydown', escape) }
  }, [open])

  return (
    <div className="ListenMore" ref={root}>
      <button type="button" className="ListenMore-open" aria-expanded={open} onClick={() => setOpen(!open)}>
        <Icon name="clock" size={18} />
        <span className="sr-only">{say('Keep reading and sleep timer')}</span>
        <span>{sleep.kind === 'minutes' ? say('{n} min', { n: minutesLeft(sleep) }) : sleep.kind === 'section' ? say('Section end') : say('More')}</span>
      </button>
      {open && (
        <div className="ListenPanel">
          <button type="button" role="switch" aria-checked={keepOn} className="ListenPanel-keep" onClick={() => listening.setKeepOn(!keepOn)}>
            {say('Keep reading to me')}<i aria-hidden="true" />
          </button>
          <p id="listen-sleep">{say('Sleep timer')}</p>
          <div className="ListenPanel-sleep" role="group" aria-labelledby="listen-sleep">
            {choices.map((c) => (
              <button type="button" key={c} aria-pressed={choiceOf(sleep) === c} onClick={() => { listening.setSleep(c); setOpen(false) }}>{named(c)}</button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
