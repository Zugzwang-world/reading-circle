// What each puppet wears. A shadow puppet is known by its outline, so age, dress and headwear do the telling.
// People in our books have a costume chosen by hand; anyone else is dressed from the words that describe them.

export type Look = {
  size: number
  child: boolean // a larger head on a smaller body
  stout: boolean
  leather: 'honey' | 'amber' | 'rust' | 'umber'
  hair?: string // a dye, for the few whose hair is not black
  earring?: boolean // shown even over a coat collar, where the story needs it seen
  head: 'tuft' | 'topknot' | 'cap' | 'turban' | 'bun' | 'braid' | 'veil' | 'deerstalker' | 'bowler' | 'feather'
    | 'ears-long' | 'ears-pointed' | 'ears-round' // the animals of a story, who walk and talk like people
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

// Holmes and Watson come into two of our books, and must look the same in both.
const holmes: Partial<Look> = { size: 1.07, head: 'deerstalker', nose: 'hooked', face: 'pipe', dress: 'cape', cloth: plum, sash: 'var(--walnut)', leather: 'umber' }
const watson: Partial<Look> = { size: 0.98, stout: true, head: 'bowler', face: 'moustache', dress: 'coat', cloth: 'var(--teal)', sash: 'var(--indigo-700)', leather: 'honey' }
const fiery = 'color-mix(in srgb, var(--madder) 62%, var(--turmeric))' // the red of the Red-headed League

const costumes: Record<string, Partial<Look>> = {
  'home-coming/phatik': { child: true, size: 0.97, head: 'tuft', nose: 'small', dress: 'dhoti' },
  'home-coming/makhan': { child: true, size: 0.76, stout: true, head: 'topknot', nose: 'small', dress: 'kurta' },
  'scandal-in-bohemia/holmes': holmes,
  'scandal-in-bohemia/watson': watson,
  'scandal-in-bohemia/irene': { size: 0.95, head: 'feather', dress: 'gown', cloth: 'var(--madder)', sash: 'var(--indigo-500)' },
  // very tall and broad, in a deep blue cloak over a flame-coloured coat
  'scandal-in-bohemia/king': { size: 1.13, stout: true, head: 'cap', dress: 'cape', cloth: 'var(--madder)', sash: 'var(--indigo-500)', leather: 'rust' },
  'scandal-in-bohemia/norton': { size: 1.03, head: 'tuft', nose: 'hooked', face: 'moustache', dress: 'coat', cloth: 'var(--leaf)', sash: 'var(--walnut)', leather: 'amber' },
  'the-red-headed-league/holmes': holmes,
  'the-red-headed-league/watson': watson,
  'the-red-headed-league/wilson': { size: 0.98, stout: true, head: 'tuft', hair: fiery, dress: 'coat', cloth: 'var(--walnut)', sash: 'var(--indigo-500)', leather: 'rust' },
  // small, stout, smooth-faced, with ears pierced for earrings
  'the-red-headed-league/spaulding': { size: 0.9, stout: true, head: 'cap', nose: 'small', earring: true, dress: 'coat', cloth: 'var(--leaf)', sash: 'var(--walnut)', leather: 'amber' },
  'the-red-headed-league/ross': { size: 0.82, head: 'tuft', hair: fiery, nose: 'small', dress: 'coat', cloth: 'var(--teal)', sash: 'var(--walnut)', leather: 'amber' },
  'the-red-headed-league/merryweather': { size: 1.08, head: 'bowler', nose: 'hooked', dress: 'coat', cloth: 'var(--indigo-800)', sash: 'var(--indigo-950)', leather: 'honey' },
  'the-red-headed-league/jones': { size: 1.02, stout: true, head: 'cap', face: 'moustache', dress: 'coat', cloth: 'var(--indigo-500)', sash: 'var(--indigo-800)', leather: 'amber' },
  'sultanas-dream/sultana': { size: 0.95, head: 'veil', dress: 'sari', cloth: 'var(--lac)', sash: 'var(--indigo-500)' },
  'sultanas-dream/sara': { size: 1.02, head: 'braid', dress: 'sari', cloth: 'var(--leaf)', sash: 'var(--madder)' },
  'alice/alice': { child: true, size: 0.86, head: 'braid', nose: 'small', dress: 'gown', cloth: 'var(--teal)', sash: 'var(--indigo-500)' },
  'alice/rabbit': { size: 0.8, head: 'ears-long', nose: 'small', dress: 'coat', cloth: 'var(--madder)', sash: 'var(--cotton-deep)' },
  'alice/queen': { size: 1.08, stout: true, head: 'feather', nose: 'hooked', dress: 'gown', cloth: 'var(--lac)', sash: 'var(--indigo-500)' },
  'alice/hatter': { size: 1, head: 'turban', nose: 'hooked', dress: 'coat', cloth: 'var(--leaf)', sash: 'var(--madder)' },
  'alice/hare': { size: 0.9, head: 'ears-long', nose: 'small', face: 'moustache', dress: 'coat', cloth: 'var(--indigo-500)', sash: 'var(--lac)' },
  'alice/cat': { size: 0.84, head: 'ears-pointed', nose: 'small', face: 'moustache', dress: 'cape', cloth: 'var(--walnut)', sash: 'var(--lac)' },
  'alice/duchess': { size: 0.98, stout: true, head: 'veil', nose: 'hooked', dress: 'gown', cloth: 'var(--madder)', sash: 'var(--leaf)' },
  'alice/caterpillar': { size: 0.92, stout: true, head: 'turban', face: 'pipe', dress: 'kurta', cloth: 'var(--leaf)', sash: 'var(--teal)' },
  'alice/mouse': { child: true, size: 0.7, head: 'ears-round', nose: 'small', face: 'moustache', dress: 'kurta', cloth: 'var(--walnut)' },
  'alice/turtle': { size: 0.9, stout: true, head: 'cap', nose: 'hooked', dress: 'cape', cloth: 'var(--teal)', sash: 'var(--walnut)' },
  'time-machine/traveller': { size: 1.05, head: 'tuft', face: 'bare', dress: 'coat', cloth: 'var(--indigo-500)', sash: 'var(--walnut)' },
  'time-machine/weena': { child: true, size: 0.76, head: 'braid', nose: 'small', dress: 'gown', cloth: 'var(--lac)', sash: 'var(--leaf)' },
  'time-machine/morlocks': { child: true, size: 0.8, head: 'tuft', nose: 'hooked', dress: 'dhoti', cloth: 'var(--indigo-500)', sash: 'var(--walnut)' },
  'time-machine/folk': { child: true, size: 0.84, head: 'topknot', nose: 'small', dress: 'kurta', cloth: 'var(--teal)', sash: 'var(--lac)' },
  'time-machine/filby': { size: 0.98, head: 'tuft', face: 'beard', dress: 'coat', cloth: 'var(--leaf)' },
  'time-machine/psychologist': { size: 1, head: 'cap', face: 'beard', dress: 'coat', cloth: 'var(--madder)' },
  'time-machine/doctor': { size: 0.96, stout: true, head: 'bowler', face: 'moustache', dress: 'coat', cloth: 'var(--teal)' },
  'pride-and-prejudice/elizabeth': { size: 0.97, head: 'bun', nose: 'small', dress: 'gown', cloth: 'var(--leaf)', sash: 'var(--madder)' },
  'pride-and-prejudice/jane': { size: 0.99, head: 'braid', nose: 'small', dress: 'gown', cloth: 'var(--indigo-500)', sash: 'var(--lac)' },
  'pride-and-prejudice/darcy': { size: 1.1, head: 'tuft', nose: 'hooked', dress: 'coat', cloth: 'var(--indigo-500)', sash: 'var(--walnut)' },
  'pride-and-prejudice/bingley': { size: 1.03, head: 'tuft', dress: 'coat', cloth: 'var(--teal)', sash: 'var(--lac)' },
  'pride-and-prejudice/mrs-bennet': { size: 0.94, stout: true, head: 'veil', dress: 'gown', cloth: 'var(--madder)', sash: 'var(--indigo-500)' },
  'pride-and-prejudice/mr-bennet': { size: 1, head: 'cap', face: 'moustache', dress: 'coat', cloth: 'var(--walnut)', sash: 'var(--teal)' },
  'pride-and-prejudice/lydia': { size: 0.9, head: 'feather', nose: 'small', dress: 'gown', cloth: 'var(--lac)', sash: 'var(--leaf)' },
  'pride-and-prejudice/charlotte': { size: 0.95, head: 'bun', dress: 'gown', cloth: 'var(--teal)', sash: 'var(--walnut)' },
  'pride-and-prejudice/collins': { size: 1.02, stout: true, head: 'bowler', nose: 'small', dress: 'cape', cloth: 'var(--walnut)', sash: 'var(--indigo-500)' },
  'pride-and-prejudice/wickham': { size: 1.05, head: 'cap', face: 'moustache', dress: 'coat', cloth: 'var(--madder)', sash: 'var(--leaf)' },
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
