import { Component, lazy, StrictMode, Suspense, useEffect, useState, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import './look.css'
import { Head, Stops } from './parts/Bar'
import { Tide } from './parts/Tide'
import { useRoute, type PageName } from './pages/route'
import { Journey } from './play/Journey'
import { scenes } from './scenes'

const names = scenes.map((s) => s.board[1])
const pages: Record<PageName, React.ComponentType<{ rest: string }>> = { read: lazy(() => import('./pages/Read')), sarvam: lazy(() => import('./pages/Sarvam')), fool: lazy(() => import('./pages/Fool')), judges: lazy(() => import('./pages/Judges')) }
class Safe extends Component<{ children: ReactNode }, { bad: boolean }> {
  state = { bad: false }
  static getDerivedStateFromError() { return { bad: true } }
  render() { return this.state.bad ? <div className="wd"><h1 className="h2">This page came undone.</h1><p className="sub"><a href="#top" onClick={() => location.reload()}>Load it again</a></p></div> : this.props.children }
}
const Ride = () => <Journey scenes={scenes}>{(d) => <><Head day={scenes[d.at].tone === 'day'} /><Stops d={d} names={names} day={scenes[d.at].tone === 'day'} /></>}</Journey>

function Site() {
  const { page, rest } = useRoute(), [shown, show] = useState(page)
  useEffect(() => { document.title = page ? `${{ read: 'Read a book', sarvam: 'What Sarvam does', fool: 'Try to fool it', judges: 'For judges' }[page]} · Reading Circle` : 'Reading Circle: get to the last page' }, [page])
  const Page = shown && pages[shown]
  return (
    <>
      <Tide to={page} onCovered={show} />
      <Safe key={shown ?? 'ride'}>{Page ? <Suspense fallback={null}><Page rest={page === shown ? rest : ''} /></Suspense> : <Ride />}</Safe>
    </>
  )
}
// The site may be updated while somebody has it open. A page they had not opened yet is then gone from the server, so the
// newest version is opened in its place, at the same stop. Not twice in a row: then something else is wrong, and it says so.
addEventListener('vite:preloadError', (e) => {
  try { const last = Number(sessionStorage.getItem('reading-circle:site-again')); if (Date.now() - last < 20_000) return; sessionStorage.setItem('reading-circle:site-again', String(Date.now())) } catch { return }
  e.preventDefault(); location.reload()
})
createRoot(document.getElementById('root')!).render(<StrictMode><Site /></StrictMode>)
