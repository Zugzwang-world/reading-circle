// Every file's name ends in a mark that changes with its content: alice-text-BbCdprgj.js. When one is loaded under a new
// mark, the ones kept under an older mark are not needed any more.
const plain = (url: string) => /\/assets\/(.+)-[\w-]{8}(\.\w+)$/.exec(url)?.slice(1).join('')

export function olderVersions(kept: string[], loaded: string[]): string[] {
  const now = new Set(loaded)
  const names = new Set(loaded.map(plain))
  return kept.filter((url) => !now.has(url) && plain(url) !== undefined && names.has(plain(url)))
}
