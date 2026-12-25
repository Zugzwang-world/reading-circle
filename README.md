# Reading Circle

A reading app built on Sarvam's Indian-language models, for Sarvam's Year-End Hackathon 2026, track **Read More Books**.

Work in progress, built in public from 25 December 2026. The name may change.

## What works today

- One short story loads as numbered lines: the opening scene of Rabindranath Tagore's "The Home-Coming" (1916). Every line has a stable id (`p2.l5`: paragraph 2, line 5), so questions and positions can point at an exact line.
- Sarvam 105B reads the passage and asks one question about it. The answer comes with the line that proves it, which is marked in the story when you open the answer.
- The model sees only the passage on the page, nothing else from the book.
- The question is cached on the server and at the CDN, so visitors do not each start a new model call.

## Run it

You need Node.js 24, the Vercel CLI (`npm i -g vercel`) and a Sarvam API key (see https://docs.sarvam.ai).

```bash
cd web
npm ci
npm run dev        # the page only, at http://localhost:5173 (no /api under plain Vite)
```

To run the page with its server function:

```bash
vercel link                      # from the repo root; set the project's Root Directory to web
vercel env add SARVAM_API_KEY    # paste your key when asked
vercel dev                       # the page and /api/question, at http://localhost:3000
```

`GET /api/question?story=home-coming` returns `{ question, answer, lineIds, model }`.

## Built with

- **Sarvam 105B** (`sarvam-105b`) through Sarvam's Chat Completions API (`POST /v2/chat/completions`), JSON mode, reasoning off
- React 19, Vite 8 and TypeScript 7
- Vercel: static hosting, and a Vercel Function for the model call, run in Mumbai (`bom1`)

The Sarvam key lives only in the server function's environment. It never reaches the browser.

## Where the text comes from

"The Home-Coming" by Rabindranath Tagore, translated by C. F. Andrews with the author's help, from *The Hungry Stones and Other Stories* (Macmillan, 1916), taken from Project Gutenberg eBook #2518: https://gutenberg.org/files/2518/2518-h/2518-h.htm. The work is in the public domain.
