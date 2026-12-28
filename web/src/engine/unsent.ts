// Words typed or spoken and not yet sent, so that closing by accident loses nothing. In memory only: they are gone when
// the app is closed, and when the reader starts over.
const all: Map<string, unknown>[] = []

export function unsent<T>(): Map<string, T> {
  const words = new Map<string, T>()
  all.push(words)
  return words
}
export const forgetUnsent = () => all.forEach((words) => words.clear())
