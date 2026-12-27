// While a whole book's words are on their way: a bead on the thread, and a plain way to try again if they do not come.
import { useEffect, useState } from 'react'
import { openNewerVersion } from '../../engine/newer-version'
import { say } from '../../engine/words'
import { tryAgain } from '../../offline/try-again'
import { Bead, ThreadPath } from '../../thread'
import { Button } from '../../ui/parts'
import './Fetching.css'

export default function Fetching({ failed }: { failed: boolean }) {
  const [again, setAgain] = useState(false) // they pressed Try again, and that can take a while
  const gone = failed && !again
  useEffect(() => { if (failed) void openNewerVersion() }, [failed])
  return (
    <main className="fetching" data-failed={failed || undefined}>
      <svg className="fetching-thread" viewBox="0 0 24 120" aria-hidden><ThreadPath d="M12 0C5 34 19 74 12 120" /></svg>
      <Bead state={gone ? 'idle' : 'thinking'} size={44} />
      <p role="status">{gone ? say('The words of this book did not arrive. Check your connection.') : say('Fetching the words of this book')}</p>
      {gone && <Button onClick={() => { setAgain(true); void tryAgain() }}>{say('Try again')}</Button>}
      {failed && <a href="#/">{say('Back to the shelf')}</a>}
    </main>
  )
}
