import { useEffect, useState } from 'react'
import { defaultStoryId, getStory, numberedLines } from './data/stories'
import { Passage } from './components/Passage'
import { QuestionCard, type QuestionState } from './components/QuestionCard'

export default function App() {
  const story = getStory(defaultStoryId)!
  const lines = numberedLines(story)
  const [state, setState] = useState<QuestionState>({ status: 'loading' })
  const [showAnswer, setShowAnswer] = useState(false)

  useEffect(() => {
    // The server asks Sarvam 105B and caches the result, so this is cheap to call on every visit.
    fetch(`/api/question?story=${encodeURIComponent(story.id)}`)
      .then(async (r) => {
        const body = await r.json().catch(() => ({}))
        if (!r.ok) throw new Error(body.error || `The server answered ${r.status}`)
        return body
      })
      .then((q) => setState({ status: 'ready', question: q }))
      .catch((err: Error) => setState({ status: 'error', message: err.message }))
  }, [story.id])

  const highlighted = showAnswer && state.status === 'ready' ? new Set(state.question.lineIds) : new Set<string>()

  return (
    <div className="page">
      <header className="masthead">
        <p className="kicker">Reading Circle · work in progress</p>
        <h1>{story.title}</h1>
        <p className="byline">
          {story.author} · translated by {story.translator} · {story.year}
        </p>
        <p className="part">{story.part}</p>
      </header>

      <main className="layout">
        <Passage story={story} lines={lines} highlighted={highlighted} />
        <aside className="aside">
          <QuestionCard
            state={state}
            lines={lines}
            showAnswer={showAnswer}
            onToggleAnswer={() => setShowAnswer((v) => !v)}
          />
        </aside>
      </main>

      <footer className="footer">
        <p>
          Text: <a href={story.source.url}>{story.source.name}</a>, from <cite>{story.collection}</cite> ({story.year}),
          in the public domain.
        </p>
        <p>Questions are written by Sarvam 105B from the passage above only.</p>
      </footer>
    </div>
  )
}
