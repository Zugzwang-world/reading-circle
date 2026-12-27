// Who a note is for: one person, or a circle that reads this book together. A note for one person is never passed on.
import { useId } from 'react'
import { MOST_NAME, type Circle } from '../../engine/together'
import { say } from '../../engine/words'
import { nameOf } from './PassOn'
import './ForWhom.css'

export type For = { to: 'one' } | { to: 'circle'; id: string } | { to: 'new'; name: string }
type Props = { circles: Circle[]; value: For; onPick: (f: For) => void }

export function ForWhom({ circles, value, onPick }: Props) {
  const id = useId()
  const choice = (key: string, on: boolean, words: string, small: string, pick: () => void) => (
    <label key={key}>
      <input type="radio" name={id} checked={on} onChange={pick} />
      <span><b>{words}</b> {small}</span>
    </label>
  )
  return (
    <fieldset className="ForWhom">
      <legend>{say('Who is it for?')}</legend>
      {choice('one', value.to === 'one', say('One person'), say('Only this note goes into the link.'), () => onPick({ to: 'one' }))}
      {circles.map((c) => choice(c.id, value.to === 'circle' && value.id === c.id, nameOf(c), say('Everyone in it can read this and pass it on.'), () => onPick({ to: 'circle', id: c.id })))}
      {choice('new', value.to === 'new', circles.length ? say('A new circle') : say('Everyone reading it with me'), circles.length ? say('It starts with this note, and has a link of its own.') : say('One link gathers all your notes in this book.'), () => onPick({ to: 'new', name: '' }))}
      {value.to === 'new' && <CircleName value={value.name} onChange={(name) => onPick({ to: 'new', name })} />}
    </fieldset>
  )
}

export function CircleName({ value, onChange }: { value: string; onChange: (name: string) => void }) {
  const id = useId()
  return (
    <p className="CircleName">
      <label htmlFor={id}>{say('What do you call your circle?')}</label>
      <input id={id} value={value} maxLength={MOST_NAME * 2} autoComplete="off" placeholder={say('Home, or Sunday readers')} onChange={(e) => onChange([...e.target.value].slice(0, MOST_NAME).join(''))} />
    </p>
  )
}
