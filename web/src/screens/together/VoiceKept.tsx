// After tying, and whenever a note is opened again for its link: until when the copy of their voice is kept, and the
// way to take it back.
import { useRef, useState } from 'react'
import { myCopies, takeBack, useMyCopies } from '../../engine/my-voice'
import { dayOf, useTogether, type Note, type Sent } from '../../engine/together'
import { dayInWords, say } from '../../engine/words'
import { Button } from '../../ui/parts'

/** The last day Sarvam keeps a copy that one of these notes is said in, in words. Null when none of them has one. */
export function useKeptUntil(notes: (Sent | undefined)[]): string | null {
  useMyCopies()
  const days = notes.flatMap((n) => (n?.voice ? myCopies().filter((c) => c.noteId === n.id).map((c) => c.until) : []))
  return days.length ? dayInWords(dayOf({ day: Math.max(...days) } as Note)) : null
}

export function VoiceKept({ noteId, hearer }: { noteId: string; hearer: string }) {
  const until = useKeptUntil([useTogether((k) => k.sent.find((n) => n.id === noteId))])
  const [step, setStep] = useState<'kept' | 'asked' | 'taking' | 'failed' | 'gone'>('kept')
  const had = useRef(false)
  had.current ||= !!until
  if (!had.current || (step === 'kept' && !until)) return null

  async function take() {
    setStep('taking')
    setStep((await takeBack()).done ? 'gone' : 'failed')
  }
  return (
    <div className="VoiceKept" role="status">
      {step === 'gone' ? <p>{say('Your voice has been taken back.')}</p> : step === 'kept' ? (
        <>
          <p>{hearer ? say('{name} can hear it in your voice until {date}.', { name: hearer, date: until! }) : say('They can hear it in your voice until {date}.', { date: until! })}</p>
          <Button tone="ghost" onClick={() => setStep('asked')}>{say('Take my voice back')}</Button>
        </>
      ) : (
        <>
          <p>{step === 'failed' ? say('It did not work just now. Try again.') : say('Take it back? Your notes stay, read by the app’s voice.')}</p>
          <Button tone="quiet" disabled={step === 'taking'} onClick={() => void take()}>{step === 'failed' ? say('Try again') : say('Yes, take it back')}</Button>
          <Button tone="ghost" disabled={step === 'taking'} onClick={() => setStep('kept')}>{say('No, leave it there')}</Button>
        </>
      )}
    </div>
  )
}
