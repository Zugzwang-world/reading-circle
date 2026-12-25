// A page for looking at the cloths, the bead, the thread and the controls side by side. Development only; nothing links here.
// In the browser console: (await import('/src/thread/Gallery.tsx')).mount('cloth')
import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import type { Kind } from '../engine/types'
import { books } from '../books'
import { Button, Icon, LanguagePicker, Sheet, type IconName } from '../ui/parts'
import { icons } from '../ui/icons'
import { Bead, Cloth, Knot, ThreadPath } from './index'

const kinds: Kind[] = ['scripture', 'novel', 'textbook', 'children', 'language', 'selfhelp']
const seeds = ['gita', 'home-coming', 'kabuliwala', 'light']

function Cloths({ animate }: { animate?: boolean }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 14 }}>
      {kinds.flatMap((kind) => seeds.map((seed) => <div key={kind + seed} style={{ aspectRatio: '3 / 4' }}><Cloth seed={seed} kind={kind} animate={animate} /></div>))}
    </div>
  )
}
function Shelf() {
  return <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 14 }}>{books.map((b) => <div key={b.id} style={{ aspectRatio: '3 / 4' }}><Cloth seed={b.id} kind={b.kind} /></div>)}</div>
}
function Sizes() {
  return (
    <div style={{ display: 'grid', gap: 14 }}>
      {kinds.map((kind) => (
        <div key={kind} style={{ display: 'flex', gap: 10, alignItems: 'flex-end' }}>
          <div style={{ width: 42, height: 56 }}><Cloth seed="gita" kind={kind} /></div>
          {[0, 0.4].map((p) => <div key={p} style={{ width: 110, height: 146 }}><Cloth seed="gita" kind={kind} progress={p} /></div>)}
          <div style={{ flex: 1, height: 146 }}><Cloth seed="gita" kind={kind} /></div>
        </div>
      ))}
    </div>
  )
}
function Threads() {
  const [loose, setLoose] = useState(false)
  return (
    <div>
      <button onClick={() => setLoose(!loose)} id="loosen">slack</button>
      <svg width="360" height="330" viewBox="0 0 360 330" style={{ display: 'block' }}>
        <ThreadPath d="M10 0V320" slack={loose ? 1 : 0} />
        <ThreadPath d="M40 30H340" slack={loose ? 1 : 0} width={5} />
        <ThreadPath d="M40 70C120 20 180 130 330 70" progress={0.6} width={4} color="var(--madder)" />
        <ThreadPath d="M40 130H340" width={2} color="var(--teal)" />
        <Knot x={60} y={180} r={12} /><Knot x={130} y={180} r={12} tied={false} /><Knot x={200} y={180} r={12} tied={loose} /><Knot x={260} y={180} r={6} />
        <ThreadPath d="M40 240H340" width={3} /><Knot x={190} y={240} r={7} /><Knot x={280} y={240} r={7} />
      </svg>
      <div style={{ display: 'grid', gap: 12, justifyItems: 'start' }}>
        <Bead state="idle" /><Bead state="listening" level={0.7} size={64} /><Bead state="thinking" size={64} /><Bead state="speaking" size={64} /><Bead state="idle" size={90} />
      </div>
    </div>
  )
}
function Kit() {
  const [open, setOpen] = useState(false)
  const set = (
    <div style={{ display: 'grid', gap: 16, padding: 16 }}>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}><Button id="sheet" onClick={() => setOpen(true)}>Start reading</Button><Button tone="quiet"><Icon name="play" />Listen</Button><Button tone="ghost">Not now</Button><Button disabled>Wait</Button></div>
      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>{(Object.keys(icons) as IconName[]).map((name) => <Icon key={name} name={name} size={30} />)}</div>
      <LanguagePicker compact />
    </div>
  )
  return (
    <>
      <div>{set}</div>
      <div style={{ background: 'var(--cotton)', color: 'var(--ink)' }}>{set}<LanguagePicker /></div>
      <Sheet open={open} onClose={() => setOpen(false)} title="What stayed with you"><p>One line is enough.</p><LanguagePicker /></Sheet>
    </>
  )
}

const pages = { shelf: <Shelf />, cloth: <Cloths />, weave: <Cloths animate />, sizes: <Sizes />, thread: <Threads />, kit: <Kit /> }
export function mount(page: keyof typeof pages = 'cloth') {
  const el = document.createElement('div')
  el.style.cssText = 'position:fixed;inset:0;overflow:auto;padding:16px;background:var(--indigo-900);z-index:9'
  document.body.append(el)
  createRoot(el).render(pages[page])
}
