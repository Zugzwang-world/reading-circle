// A station board, as at any Indian railway station: yellow, black letters, the name in three scripts.
import './board.css'
export const Board = ({ lines, posts, className = '' }: { lines: string[]; posts?: boolean; className?: string }) => (
  <div className={`brd ${posts ? 'brd-posts' : ''} ${className}`}><div className="brd-face">{lines.map((l, i) => <span key={i} className={i === 1 ? 'brd-en' : 'brd-in'}>{l}</span>)}</div></div>
)
