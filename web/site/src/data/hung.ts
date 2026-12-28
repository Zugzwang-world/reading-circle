// The seventeen books that are in the app today, in the app's own order, and the one you bring. Facts from the app's book files.
import type { Cloth } from '../art/covers'

export type Hung = {
  id: string; title: string; lang?: string
  /** one of the cloths in art/covers.tsx, or one painted in art/more-cloth.ts */
  cloth: string
  /** whose label position the title uses */
  label: Cloth
  /** colour of the boards' edges and back */
  dye: string
  /** what the room turns when this book is in front */
  room: string
  hook: string; by: string
  /** the back: who wrote it, how much the app holds, on what licence */
  who: string; holds: string; licence: string
}
export const hung: Hung[] = [
  { id: 'gita', title: 'The Bhagavad Gita', cloth: 'kanjivaram', label: 'kanjivaram', dye: '#1b2050', room: '#6e1b26', hook: 'The bow slips from an archer’s hand', by: 'Traditionally Vyasa',
    who: 'By tradition, Vyasa. K. T. Telang put it into English in 1882.', holds: '5 short passages of a much longer book.', licence: 'Public domain, from Wikisource and an Internet Archive scan.' },
  { id: 'home-coming', title: 'The Home-Coming', cloth: 'jamdani', label: 'jamdani', dye: '#efeadf', room: '#232a63', hook: 'The boy nobody wanted at home', by: 'Rabindranath Tagore',
    who: 'Rabindranath Tagore wrote it. C. F. Andrews translated it with him.', holds: '7 short sections, the whole story.', licence: 'Public domain, from Project Gutenberg.' },
  { id: 'leaf', title: 'How a Leaf Makes Its Food', cloth: 'ajrakh', label: 'ajrakh', dye: '#254a4a', room: '#1f4a2f', hook: 'Light, air and water, turned into sugar', by: 'A short science chapter',
    who: 'We wrote this one for the app. It is ordinary school biology.', holds: '3 short sections, the whole chapter.', licence: 'Written for this app.' },
  { id: 'candle', title: 'The Chemical History of a Candle', cloth: 'lamp', label: 'ajrakh', dye: '#231a20', room: '#4a2c14', hook: 'One candle, and what is really going on in it', by: 'Michael Faraday',
    who: 'Michael Faraday lit one candle in front of a room of children. Printed in 1861, edited by William Crookes.', holds: '4 short passages from the first two lectures. Some lines are left out, none are changed.', licence: 'Public domain, from Project Gutenberg.' },
  { id: 'samira-lunch', title: 'Samira’s Awful Lunch', cloth: 'phulkari', label: 'phulkari', dye: '#d2447a', room: '#a52a5b', hook: 'Ants, a crow and a cow offer her lunch', by: 'Bharati Jagannathan',
    who: 'Bharati Jagannathan wrote it, for Pratham Books.', holds: '4 short sections, the whole story.', licence: 'CC BY 4.0, from StoryWeaver by Pratham Books.' },
  { id: 'samira-lunch-hindi', title: 'यह भी कोई खाना है!', lang: 'hi', cloth: 'madras', label: 'khadi', dye: '#3f7a4e', room: '#27583a', hook: 'Everyday Hindi, and a very fussy eater', by: 'Bharati Jagannathan, told in Hindi by Ritu Singh',
    who: 'Bharati Jagannathan wrote it. Ritu Singh tells it in Hindi.', holds: '4 short sections, all in Hindi.', licence: 'CC BY 4.0, from StoryWeaver by Pratham Books.' },
  { id: 'as-a-man-thinketh', title: 'As a Man Thinketh', cloth: 'khadi', label: 'khadi', dye: '#e9e2d2', room: '#3a3d55', hook: 'Your mind is a garden. What grows there?', by: 'James Allen',
    who: 'James Allen wrote it in 1903.', holds: '4 short sections. The full book has seven chapters.', licence: 'Public domain, from Project Gutenberg.' },
  { id: 'home-and-world', title: 'The Home and the World', cloth: 'violetjamdani', label: 'jamdani', dye: '#4b2b60', room: '#3b2150', hook: 'He wants her to meet the world. She says no.', by: 'Rabindranath Tagore',
    who: 'Rabindranath Tagore wrote it. Surendranath Tagore translated it, 1919.', holds: 'only the opening: the first 6 parts, about 2,900 of 67,000 words, all told by Bimala.', licence: 'Public domain, from Project Gutenberg.' },
  { id: 'cabuliwallah', title: 'The Cabuliwallah', cloth: 'chapan', label: 'khadi', dye: '#155660', room: '#10454e', hook: 'She is sure he keeps children in his bag', by: 'Rabindranath Tagore',
    who: 'Rabindranath Tagore wrote it. The 1916 book it comes from does not name this story’s translator.', holds: '6 short sections, the whole story.', licence: 'Public domain, from Project Gutenberg.' },
  { id: 'tiger-brahman', title: 'The Tiger, the Brahman, and the Jackal', cloth: 'bandhani', label: 'khadi', dye: '#b9571f', room: '#7a2c1f', hook: 'Would you open the tiger’s cage?', by: 'An old tale, edited by Joseph Jacobs',
    who: 'An old tale from the Punjab. Flora Annie Steel collected it, Joseph Jacobs put it in his 1892 book.', holds: '3 short sections, the whole tale.', licence: 'Public domain, from Project Gutenberg.' },
  { id: 'scandal-in-bohemia', title: 'A Scandal in Bohemia', cloth: 'ikat', label: 'ikat', dye: '#4a5185', room: '#1a1c2c', hook: 'A masked man is on the stairs', by: 'Arthur Conan Doyle',
    who: 'Arthur Conan Doyle wrote it in 1891.', holds: '5 short sections, up to the moment the visitor walks in.', licence: 'Public domain, from Project Gutenberg.' },
  { id: 'sultanas-dream', title: 'Sultana’s Dream', cloth: 'kantha', label: 'kantha', dye: '#a92e36', room: '#6e1b26', hook: 'A country where the men stay indoors', by: 'Rokeya Sakhawat Hossain',
    who: 'Rokeya Sakhawat Hossain wrote it, in English, in 1905.', holds: '5 short sections, nearly half of the story.', licence: 'Public domain, from A Celebration of Women Writers.' },
  { id: 'idgah', title: 'Idgah', cloth: 'banarasi', label: 'kanjivaram', dye: '#2c5a3a', room: '#1f4a2f', hook: 'Three paise in his pocket, and a whole fair', by: 'Premchand, in his own Hindi',
    who: 'Premchand wrote it in Hindi, in 1933: ईदगाह.', holds: '4 short sections: the opening, up to the edge of the city.', licence: 'Public domain, from Hindi Wikisource.' },
  { id: 'money-getting', title: 'The Art of Money Getting', cloth: 'leheriya', label: 'khadi', dye: '#d2901a', room: '#5b431b', hook: 'Easy to make, hard to keep', by: 'P. T. Barnum',
    who: 'P. T. Barnum, the showman, wrote it in 1880. It is his opinion, not advice.', holds: '5 short sections of a longer book.', licence: 'Public domain, from Project Gutenberg.' },
  { id: 'kabir', title: 'Songs of Kabir', cloth: 'neelkhadi', label: 'khadi', dye: '#2c3576', room: '#14183a', hook: 'A weaver sings about what is already near', by: 'Kabir',
    who: 'Kabir, a weaver, sang them. Tagore put them into English in 1915, with Evelyn Underhill.', holds: '4 songs. The book has a hundred.', licence: 'Public domain, from Project Gutenberg.' },
  { id: 'gitanjali', title: 'Gitanjali', cloth: 'whitekantha', label: 'kantha', dye: '#e6dfd0', room: '#7c2148', hook: 'Where the mind is without fear', by: 'Rabindranath Tagore',
    who: 'Rabindranath Tagore wrote it, and put it into English himself in 1912.', holds: '4 songs. The book has a hundred and three.', licence: 'Public domain, from Project Gutenberg.' },
  { id: 'meditations', title: 'Meditations', cloth: 'redajrakh', label: 'ajrakh', dye: '#8f2a33', room: '#3f1420', hook: 'Notes an emperor wrote to himself', by: 'Marcus Aurelius',
    who: 'Marcus Aurelius wrote it. George Long translated it in 1862.', holds: '4 short sections from twelve small books.', licence: 'Public domain, from Project Gutenberg.' },
  { id: 'yours', title: 'Yours', cloth: 'blank', label: 'blank', dye: '#e2dac8', room: '#f5f3ec', hook: 'Bring your own copy. The app hasn’t read it, and says so.', by: 'Any book you are reading',
    who: 'You tell the app what you just read, out loud or typed.', holds: 'It holds none of the pages, so it asks only about what you tell it.', licence: 'The book stays yours.' },
]
