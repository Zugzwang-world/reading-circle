// The bar above the page: back to the book, the language, the text size and the voice. It steps aside while reading on.
import { useState } from 'react'
import type { Book, Section } from '../../engine/types'
import { go, routes } from '../../engine/router'
import { setSetting, useReader } from '../../engine/store'
import { Icon, LanguagePicker } from '../../ui/parts'
import { drawnIn, say } from '../../engine/words'

type Props = { book: Book; section: Section; hidden: boolean; listening: boolean; from?: number; onListen?: () => void } // from: the line the voice got to last time. onListen: not there when no voice can come

export function TopBar({ book, section, hidden, listening, from, onListen }: Props) {
  const [sizing, setSizing] = useState(false)
  const textSize = useReader((s) => s.textSize)
  const away = hidden && !sizing
  return (
    <header className={`read-bar${away ? ' read-bar-away' : ''}`}>
      <div className="read-bar-row">
        <button type="button" className="read-bar-button" aria-label={say('Back to {title}', { title: say(book.title) })} onClick={() => go(routes.book(book.id))}><Icon name="back" /></button>
        <p className="read-bar-title" lang={drawnIn(section.title, book.language)}>{say(section.title)}</p>
        <LanguagePicker compact />
        <button type="button" className="read-bar-button" aria-label={say('Text size')} aria-expanded={sizing} onClick={() => setSizing(!sizing)}><Icon name="text" /></button>
        {onListen && <button type="button" className="read-bar-button read-bar-listen" aria-label={listening ? say('Stop listening') : from ? say('Listen from line {n}', { n: from }) : say('Listen to this section')} onClick={onListen}>
          <Icon name={listening ? 'stop' : 'sound'} /><span>{listening ? say('Stop') : from ? say('Listen from line {n}', { n: from }) : say('Listen')}</span>
        </button>}
      </div>
      {sizing && (
        <div className="read-size">
          <span aria-hidden="true" className="read-size-small">A</span>
          <input
            type="range" min={0.9} max={1.4} step={0.05} value={textSize} aria-label={say('Text size')}
            aria-valuetext={say('{n} percent', { n: Math.round(textSize * 100) })}
            style={{ '--at': (textSize - 0.9) / 0.5 } as React.CSSProperties}
            onChange={(e) => setSetting({ textSize: Number(e.target.value) })}
          />
          <span aria-hidden="true" className="read-size-big">A</span>
          <button type="button" className="read-bar-button" aria-label={say('Close text size')} onClick={() => setSizing(false)}><Icon name="check" /></button>
        </div>
      )}
    </header>
  )
}
