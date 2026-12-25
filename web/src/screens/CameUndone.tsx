// If a screen fails, or could not be fetched because the connection dropped, the reader still gets a way on.
import { Component } from 'react'
import type { ReactNode } from 'react'
import { say } from '../engine/words'
import { Button } from '../ui/parts'

export default class CameUndone extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError = () => ({ failed: true })

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <main style={{ minHeight: '100dvh', display: 'grid', placeContent: 'center', justifyItems: 'start', gap: 16, padding: 24 }}>
        <h1>{say('This page did not open')}</h1>
        <p style={{ maxWidth: '40ch' }}>{say('What is on your thread is still there. Try again, and if this comes back, check your connection.')}</p>
        <Button tone="main" onClick={() => location.reload()}>{say('Try again')}</Button>
        <a href="#/">{say('Back to the shelf')}</a>
      </main>
    )
  }
}
