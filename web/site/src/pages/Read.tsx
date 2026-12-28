// The real app, opened at a book. It fills the page: a phone's own layout on a phone, the wide one on a laptop.
import { useState } from 'react'
import { FRONT } from '../parts/AppFrame'
import { books } from '../data/books'
import { LIVE } from '../data/links'
import './read-page.css'
export default function Read({ rest }: { rest: string }) {
  const [id] = useState(() => rest.split('/')[0]), known = books.some((b) => b.id === id)
  const to = id === 'yours' ? '#/own/new' : known ? `#/book/${id}` : '#/'
  return (
    <main className="rd">
      <nav className="rd-top" aria-label="Back to the site"><a href="#top"><svg viewBox="0 0 34 26" aria-hidden="true"><path d="M2 20C9 20 9 6 17 6s8 14 0 14S9 20 17 20s8-2 15-2" fill="none" stroke="#f2b01e" strokeWidth="3.200" strokeLinecap="round" /></svg>Reading Circle</a><span><a href={known ? `${LIVE}#/book/${id}` : LIVE} target="_blank" rel="noreferrer">Live app</a><a className="rd-j" href="#judges">For judges</a><a href="#top">Back to the train</a></span></nav>
      <iframe src={`${FRONT}${to}`} title="Reading Circle, the app" allow="microphone; autoplay; clipboard-write; web-share" />
    </main>
  )
}
