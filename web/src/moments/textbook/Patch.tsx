// A piece of dyed cloth sewn onto the scene: the shape, and a running stitch just inside its edge.
export function Patch({ d, dye, stitch = 'pale', edge = 6 }: { d: string; dye: string; stitch?: 'pale' | 'dark' | 'none'; edge?: number }) {
  return (
    <g className={`textbook-patch textbook-patch--${dye}`}>
      <path d={d} className="textbook-patch-cloth" strokeWidth={edge} />
      {stitch !== 'none' && <path d={d} className={`textbook-patch-stitch textbook-patch-stitch--${stitch}`} />}
    </g>
  )
}
export const pill = (x: number, y: number, w: number, h: number, r = Math.min(w, h) / 2) =>
  `M${x + r} ${y}H${x + w - r}A${r} ${r} 0 0 1 ${x + w} ${y + r}V${y + h - r}A${r} ${r} 0 0 1 ${x + w - r} ${y + h}H${x + r}A${r} ${r} 0 0 1 ${x} ${y + h - r}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`
export const oval = (cx: number, cy: number, rx: number, ry: number) =>
  `M${cx - rx} ${cy}A${rx} ${ry} 0 0 1 ${cx + rx} ${cy}A${rx} ${ry} 0 0 1 ${cx - rx} ${cy}Z`
export const drop = (x: number, y: number, s = 1) => `M${x} ${y - 9 * s}C${x + 7 * s} ${y} ${x + 6 * s} ${y + 7 * s} ${x} ${y + 7 * s}C${x - 6 * s} ${y + 7 * s} ${x - 7 * s} ${y} ${x} ${y - 9 * s}Z`
