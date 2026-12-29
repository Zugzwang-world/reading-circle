import circle from './circle.json' with { type: 'json' }
// The guided view's chapters: what each is called, where the app opens for it, and about how long it takes.
export type ChapterId = 'shelf' | 'read' | 'say' | 'weak' | 'theatre' | 'child' | 'leaf' | 'verse' | 'circle' | 'host' | 'back'
export interface Chapter { id: ChapterId; /** on its knot */ station: string; title: string; /** the first line under it */ first: string; /** about how long, in seconds */ dur: number; short?: boolean; /** where the app opens */ hash: string; light: number; day?: boolean }
export const chapters: Chapter[] = [
  { id: 'shelf', station: 'Pick a book', title: '23 books on one thread.', first: 'Tagore, the Gita, Sherlock Holmes, how a leaf makes its food.', dur: 19, hash: '#/', light: 0.2 },
  { id: 'read', station: 'Read it', title: 'Read it in your language.', first: 'English or any of ten Indian languages, by eye or by ear.', dur: 31, hash: '#/read/home-coming/s1?stage=read', light: 0.6 },
  { id: 'say', station: 'Say it back', title: 'Say it back, the way you talk.', first: 'One question about the page you just read.', dur: 28, short: true, hash: '#/read/home-coming/s1?stage=say', light: 1 },
  { id: 'weak', station: 'A lazy answer', title: 'Now a lazy answer.', first: '“Bas masti ke liye.” Just for fun.', dur: 26, hash: '#/read/home-coming/s1?stage=say', light: 1.5 },
  { id: 'theatre', station: 'Your turn', title: 'Take the story somewhere.', first: 'Tagore stops. You go on.', dur: 26, short: true, hash: '#/read/home-coming/s1?stage=see', light: 2 },
  { id: 'child', station: 'A child draws', title: 'A child draws. It gets up and walks.', first: 'You hold the phone. Bulbul reads the page aloud.', dur: 34, hash: '#/read/samira-lunch/s2?stage=read', light: 2.3 },
  { id: 'leaf', station: 'A science page', title: 'A wrong answer redraws the page.', first: '“Oxygen comes from carbon dioxide.” It does not.', dur: 28, hash: '#/read/leaf/s2?stage=say', light: 2.6 },
  { id: 'verse', station: 'A verse', title: 'A verse has no wrong answer.', first: 'So nobody is marked. You say what it says to you.', dur: 23, hash: '#/read/gita/s2?stage=see', light: 2.8 },
  { id: 'circle', station: 'Read together', title: 'One link. Four languages. No spoilers.', first: 'Everyone’s notes on a book travel in the link itself. No account.', dur: 38, hash: circle.hash, light: 3 },
  { id: 'host', station: 'The host', title: 'Where you differ, the host begins.', first: 'At the end of a book, out loud, for two minutes at most.', dur: 24, hash: '#/', light: 3.3 },
  { id: 'back', station: 'Three days later', title: 'Come back after three days.', first: 'You stopped in the middle of a scene.', dur: 18, hash: '#/read/scandal-in-bohemia/s5?stage=read', light: 3.7, day: true },
]
/** What the two windows say to each other. */
export type Out = { rc: 1; is: 'ready' } | { rc: 1; is: 'tell'; text: string } | { rc: 1; is: 'model'; steps: ModelStep[]; recorded: string } | { rc: 1; is: 'done' } | { rc: 1; is: 'lost'; why: string } | { rc: 1; is: 'took' } | { rc: 1; is: 'key'; key: string } | /** a line for the guide to say */ { rc: 1; is: 'say'; id: string } | /** tell me when the guide is quiet */ { rc: 1; is: 'hush' }
export type In = { rc: 1; do: 'hello' | 'play' | 'pause' | 'stop' | 'sound' | 'quiet' | 'person'; on?: boolean }
export interface ModelStep { product: string; model: string; did: string; ms: number }
