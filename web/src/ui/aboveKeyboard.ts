// How far to scroll once a phone's keyboard is up, from what can be seen (top to bottom) and where things are now.
// In this order: the field must be seen, then the question, then the button. All in pixels of the page's own window.
type Places = { top: number; bottom: number; field: number; button: number; asked?: number }

const AIR = 12

export function scrollFor({ top, bottom, field, button, asked }: Places): number {
  let by = Math.max(0, button + AIR - bottom)
  if (asked !== undefined) by = Math.min(by, asked - AIR - top) // less than 0 brings a question back that had gone over the edge
  return Math.round(Math.max(by, field + AIR - bottom))
}
