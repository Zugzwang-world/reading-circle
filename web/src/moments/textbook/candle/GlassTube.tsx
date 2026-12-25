// A bent glass tube: two pale edges, clear between them, and a shine along one side.
export function GlassTube({ d }: { d: string }) {
  return <g className="candle-tube"><path d={d} className="candle-tube-edge" /><path d={d} className="candle-tube-hollow" /><path d={d} className="candle-tube-shine" transform="translate(-2 -2.4)" /></g>
}
