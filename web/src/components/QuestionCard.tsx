import type { NumberedLine } from '../data/stories'

export type Question = { question: string; answer: string; lineIds: string[]; model: string }
export type QuestionState =
  | { status: 'loading' }
  | { status: 'ready'; question: Question }
  | { status: 'error'; message: string }

type Props = {
  state: QuestionState
  lines: NumberedLine[]
  showAnswer: boolean
  onToggleAnswer: () => void
}

export function QuestionCard({ state, lines, showAnswer, onToggleAnswer }: Props) {
  if (state.status === 'loading') {
    return (
      <section className="card" aria-busy="true">
        <p className="card-label">A question about this passage</p>
        <p className="card-wait">Asking Sarvam 105B…</p>
      </section>
    )
  }
  if (state.status === 'error') {
    return (
      <section className="card">
        <p className="card-label">A question about this passage</p>
        <p className="card-wait">No question yet: {state.message}</p>
      </section>
    )
  }

  const { question } = state
  const proof = lines.filter((l) => question.lineIds.includes(l.id)).map((l) => l.n)
  return (
    <section className="card">
      <p className="card-label">A question about this passage</p>
      <p className="card-question">{question.question}</p>
      <button type="button" className="card-button" onClick={onToggleAnswer} aria-expanded={showAnswer}>
        {showAnswer ? 'Hide the answer' : 'Show the answer'}
      </button>
      {showAnswer && (
        <div className="card-answer">
          <p>{question.answer}</p>
          {proof.length > 0 && <p className="card-proof">From line {proof.join(' and ')}, marked in the story.</p>}
        </div>
      )}
      <p className="card-meta">Written by {question.model} from the passage only</p>
    </section>
  )
}
