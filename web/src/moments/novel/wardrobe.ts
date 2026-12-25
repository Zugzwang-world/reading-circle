// What each puppet wears. A shadow puppet is known by its outline, so age, dress and headwear do the telling.
// People in our books have a costume chosen by hand; anyone else is dressed from the words that describe them.

export type Look = {
  size: number
  child: boolean // a larger head on a smaller body
  stout: boolean
  leather: 'honey' | 'amber' | 'rust' | 'umber'
  head: 'tuft' | 'topknot' | 'cap' | 'turban' | 'bun' | 'braid' | 'veil' | 'deerstalker' | 'bowler' | 'feather'
  nose: 'straight' | 'hooked' | 'small'
  face: 'bare' | 'moustache' | 'beard' | 'pipe'
  dress: 'dhoti' | 'kurta' | 'sari' | 'coat' | 'cape' | 'gown'
  cloth: string
  sash: string
  pattern: number
}

const plum = 'color-mix(in srgb, var(--madder) 48%, var(--indigo-900))'
const dyes = ['var(--madder)', 'var(--teal)', 'var(--leaf)', 'var(--lac)', 'var(--indigo-500)', plum]
const leathers: Look['leather'][] = ['honey', 'rust', 'amber', 'umber']

const costumes: Record<string, Partial<Look>> = {
  'home-coming/phatik': { child: true, size: 0.97, head: 'tuft', nose: 'small', dress: 'dhoti' },
  'home-coming/makhan': { child: true, size: 0.76, stout: true, head: 'topknot', nose: 'small', dress: 'kurta' },
  'scandal-in-bohemia/holmes': { size: 1.07, head: 'deerstalker', nose: 'hooked', face: 'pipe', dress: 'cape', cloth: plum, sash: 'var(--walnut)' },
  'scandal-in-bohemia/watson': { size: 0.98, stout: true, head: 'bowler', face: 'moustache', dress: 'coat', cloth: 'var(--teal)', sash: 'var(--indigo-700)' },
  'scandal-in-bohemia/irene': { size: 0.95, head: 'feather', dress: 'gown', cloth: 'var(--madder)', sash: 'var(--indigo-500)' },
  'sultanas-dream/sultana': { size: 0.95, head: 'veil', dress: 'sari', cloth: 'var(--lac)', sash: 'var(--indigo-500)' },
  'sultanas-dream/sara': { size: 1.02, head: 'braid', dress: 'sari', cloth: 'var(--leaf)', sash: 'var(--madder)' },
}

function seedOf(text: string): number {
  let h = 2166136261
  for (const c of text) h = Math.imul(h ^ c.codePointAt(0)!, 16777619)
  return h >>> 0
}

function fromWords(who: string, seed: number): Partial<Look> {
  const says = (words: RegExp) => words.test(who)
  if (says(/\b(boys?|girl|child|cousin|younger brother|younger sister|son|daughter)\b/i))
    return says(/\b(girl|sister|daughter)\b/i) ? { child: true, size: 0.82, head: 'braid', nose: 'small', dress: 'sari' } : { child: true, size: 0.84, head: seed % 2 ? 'tuft' : 'cap', nose: 'small', dress: 'kurta' }
  if (says(/\b(she|her|mother|aunt|wife|sister|woman|lady|landlady|queen|widow)\b/i)) return { size: 0.97, head: says(/\b(mother|aunt|widow|old)\b/i) ? 'veil' : 'bun', dress: 'sari' }
  if (says(/\b(old|elder|grandfather|teacher)\b/i)) return { size: 0.94, head: 'turban', face: 'beard', dress: 'kurta' }
  if (says(/\b(clerk|constable|detective|doctor)\b/i)) return { head: 'cap', face: 'moustache', dress: 'coat' }
  return { head: seed % 2 ? 'turban' : 'cap', face: seed % 3 ? 'moustache' : 'beard', dress: seed % 2 ? 'kurta' : 'dhoti' }
}

// place keeps two puppets on one stage from sharing a leather or a colour; the book's name shifts both.
export function dress(bookId: string, personId: string, who: string, place: number): Look {
  const seed = seedOf(`${bookId}/${personId}`)
  return {
    size: 1, child: false, stout: false, nose: 'straight', face: 'bare', head: 'turban', dress: 'dhoti',
    leather: leathers[(seedOf(bookId) + place) % leathers.length],
    cloth: dyes[place % dyes.length],
    sash: dyes[(place + 3) % dyes.length],
    pattern: (seed + place) % 3,
    ...(costumes[`${bookId}/${personId}`] ?? fromWords(who, seed)),
  }
}
