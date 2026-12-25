// The reader's own handwritten notes, instead of typing them again: a photo of them is read by Sarvam, the reader
// mends a wrong word, and the notes become what they told the app about this chapter.
// The book's own pages are never wanted here. The screen says so first, and anything that looks printed is stopped.
import { useEffect, useRef, useState } from 'react'
import { api } from '../../engine/api'
import type { HandwritingReply } from '../../engine/api-types'
import { languages } from '../../engine/languages'
import { showTrace } from '../../engine/trace'
import type { LangCode } from '../../engine/types'
import { say } from '../../engine/words'
import { Button, Icon } from '../../ui/parts'
import { play } from '../../ui/sound'
import NotesSlip from './NotesSlip'
import { preparePhoto, type Photo } from './photo'
import SewnPhoto from './SewnPhoto'
import './Notes.css'

// A phone opens its camera. A laptop has no camera to point at paper, so there the reader only picks a file.
const hasCamera = matchMedia('(pointer: coarse)').matches

type Step = 'ready' | 'printed' | 'reading' | 'notes' | 'book' | 'trouble'
type Props = { lang: LangCode; onTold: (text: string, lang: LangCode) => void; onBack: () => void }

export default function NotesPhoto({ lang: readerLang, onTold, onBack }: Props) {
  const [step, setStep] = useState<Step>('ready')
  const [lang, setLang] = useState<LangCode>(readerLang) // the language the notes are written in
  const [photo, setPhoto] = useState<Photo | null>(null)
  const [read, setRead] = useState<HandwritingReply | null>(null)
  const [trouble, setTrouble] = useState({ words: '', hint: '', again: false })
  const turn = useRef(0) // only the latest photo may answer
  const picker = useRef<HTMLInputElement>(null)
  const url = photo?.url
  useEffect(() => () => { if (url) URL.revokeObjectURL(url) }, [url])
  useEffect(() => () => { turn.current++ }, [])

  const stuck = (words: string, hint: string, again = false) => { setTrouble({ words, hint, again }); setStep('trouble') }

  async function open(file: Blob | undefined) {
    if (!file) return
    const mine = ++turn.current
    setRead(null)
    try {
      const ready = await preparePhoto(file)
      if (turn.current !== mine) return URL.revokeObjectURL(ready.url)
      setPhoto(ready)
      scrollTo({ top: 0 })
      if (ready.looksPrinted) return setStep('printed') // nothing has been sent anywhere yet
      await send(ready)
    } catch {
      if (turn.current === mine) stuck(say('I could not open that picture.'), say('A JPG or PNG works, or take a new photo.'))
    }
  }

  async function send(ready: Photo) {
    const mine = ++turn.current
    setStep('reading')
    play('pluck')
    try {
      const reply = await api.readHandwriting(ready.blob, lang)
      if (turn.current !== mine) return
      showTrace('Checked your notes', reply.trace)
      if (reply.found === 'book') { setPhoto(null); setStep('book') }
      else if (reply.found === 'notes') setRead(reply)
      else stuck(say('I could not make out any writing in this photo.'), say('Tap your notes on the camera’s screen to focus, hold still, and fill the picture with them.'))
    } catch (err) {
      if (turn.current !== mine) return
      const known = err instanceof Error && !(err instanceof TypeError) ? say(err.message) : say('I cannot reach Sarvam just now.')
      stuck(say('Your notes have not been read yet.'), `${known} ${say('The photo is still here.')}`, true)
    }
  }
  const startOver = () => { turn.current++; setPhoto(null); setRead(null); setStep('ready') }

  const input = (camera: boolean) => (
    <input ref={camera ? picker : undefined} className="sr-only" type="file" accept="image/*" capture={camera ? 'environment' : undefined} tabIndex={camera ? -1 : undefined}
      aria-label={camera ? say('Photograph my notes') : undefined} onChange={(e) => { void open(e.target.files?.[0]); e.target.value = '' }} />
  )
  const another = <Button tone="quiet" onClick={() => picker.current?.click()}>{say('Take another photo')}</Button>
  const tell = <Button tone="ghost" onClick={onBack}>{say('Tell it in my own words')}</Button>

  if (step === 'notes' && read) {
    return (
      <div className="own-step notes">
        <h1>{say('Your notes')}</h1>
        <NotesSlip read={read} onTold={onTold} />
        <div className="own-actions">{another}{tell}</div>
        {input(true)}
      </div>
    )
  }
  if (step === 'book' || step === 'printed') {
    return (
      <div className="own-step notes" role="alert">
        <h1>{say('This looks like a page from a book')}</h1>
        <p className="own-lead">
          {step === 'book'
            ? say('The book’s words belong to its writer, so I have thrown the text away. What you made of it is what I would like to hear.')
            : say('I have not sent it anywhere. The book’s words belong to its writer. What you made of it is what I would like to hear.')}
        </p>
        <div className="own-actions"><Button onClick={onBack}>{say('Tell it in my own words')}</Button>{another}</div>
        {step === 'printed' && photo && <Button tone="ghost" className="notes-mine" onClick={() => void send(photo)}>{say('No, this is my own handwriting')}</Button>}
        {input(true)}
      </div>
    )
  }
  if (photo && (step === 'reading' || step === 'trouble')) {
    return (
      <div className="own-step notes">
        <SewnPhoto photo={photo} read={!!read} still={step === 'trouble'} onSewn={() => setStep('notes')} />
        <div className="notes-say" role="status">
          <h1>{step === 'reading' ? say('Picking up your notes, line by line') : trouble.words}</h1>
          {step === 'trouble' && <p className="own-lead">{trouble.hint}</p>}
        </div>
        {step === 'trouble' && <div className="own-actions">{trouble.again && <Button onClick={() => void send(photo)}>{say('Try again')}</Button>}{another}{tell}</div>}
        {step === 'reading' && <div className="own-actions own-actions--small"><Button tone="ghost" onClick={startOver}>{say('Stop')}</Button></div>}
        {input(true)}
      </div>
    )
  }
  return (
    <div className="own-step notes">
      <h1>{say('Photograph your notes')}</h1>
      <p className="notes-rule">{say('Your own notes, in your handwriting. Please don’t photograph the book’s pages.')}</p>
      {step === 'trouble' && <p className="own-tell__note" role="alert">{trouble.words} {trouble.hint}</p>}
      <label className="notes-lang">{say('My notes are in')}
        <select value={lang} onChange={(e) => setLang(e.target.value as LangCode)}>
          {languages.map((l) => <option key={l.code} value={l.code}>{l.name}</option>)}
        </select>
      </label>
      <div className="own-actions notes-take">
        <Button onClick={() => picker.current?.click()}>{hasCamera ? say('Open the camera') : say('Choose a photo')}<Icon name="arrow" /></Button>
        {hasCamera && <label className="notes-choose">{say('Choose a photo')}{input(false)}</label>}
      </div>
      <p className="notes-promise">{say('The photo goes to Sarvam only to be read. We keep no copy, and your words are saved only on this device. Sarvam’s own reading service may hold an upload for up to 45 days.')}</p>
      <div className="own-actions own-actions--small">{tell}</div>
      {input(true)}
    </div>
  )
}
