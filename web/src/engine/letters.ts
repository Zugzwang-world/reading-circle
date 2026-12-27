// Words made short enough to travel inside a link.
// Unicode puts each Indian script on a page of its own, 128 letters long, but the usual way of writing it down (UTF-8)
// names the page again with every letter, so a Hindi letter takes three bytes. Here the page is named once, and each
// letter after that takes one, as an English letter always does. A link has room for nine or more long Hindi notes this way, and
// for about four in UTF-8.

const LETTERS = 128
// The first letter of every page used here. The order is part of the link's form: add at the end, never in between.
const pages = [
  0x0900, 0x0980, 0x0a00, 0x0a80, 0x0b00, 0x0b80, 0x0c00, 0x0c80, 0x0d00, // Devanagari to Malayalam
  0x0080, 0x2000, // é and its like; dashes, curly quotes and the joiners Indian scripts use
]

/** Text of the kind JSON.stringify makes, so it holds no control characters: those are free to say "turn to page n". */
export function shorten(json: string): Uint8Array {
  const bytes: number[] = []
  let page = -1
  for (let i = 0; i < json.length; i++) {
    const code = json.charCodeAt(i)
    if (code < LETTERS) { bytes.push(code); continue }
    const at = pages.findIndex((first) => code >= first && code < first + LETTERS)
    if (at < 0) { // an emoji, or a script from elsewhere: spelt out the way JSON allows
      for (const c of `\\u${code.toString(16).padStart(4, '0')}`) bytes.push(c.charCodeAt(0))
      continue
    }
    if (at !== page) bytes.push(at + 1)
    page = at
    bytes.push(LETTERS + code - pages[at])
  }
  return Uint8Array.from(bytes)
}

/** The way back. Throws when a letter stands on no page, which only happens to a link that is not whole. */
export function lengthen(bytes: Uint8Array): string {
  let text = '', page = -1
  for (const b of bytes) {
    if (b >= LETTERS) {
      if (page < 0) throw new Error('A letter without a page')
      text += String.fromCharCode(pages[page] + b - LETTERS)
    } else if (b && b <= pages.length) page = b - 1
    else text += String.fromCharCode(b)
  }
  return text
}

// Bytes as the letters, digits, - and _ that an address can hold.
export function toAddress(bytes: Uint8Array): string {
  let text = ''
  for (const b of bytes) text += String.fromCharCode(b)
  return btoa(text).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}
export const fromAddress = (text: string) => Uint8Array.from(atob(text.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0))
