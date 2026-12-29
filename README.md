# Reading Circle

Pick any book. A companion stays with you from the first page to the last, gets you to say something about it, and starts you on the next one.

![Five screens of the app hung on one yellow thread: the shelf with the Bhagavad Gita in front; a verse of the Gita whose stressed words have grown, above Shankara's reading of it from the 8th century; a leaf making sugar while the sun is dragged by hand; two shadow puppets under the question whose side you are on; and a drawn tiger that got up and walks](web/pictures/five-screens.webp)

**Open it: https://reading-circle-rose.vercel.app** Nothing to install and no account. It changes as we build. When Sarvam cannot answer, the shelf says so, you are asked to type instead of speak, and every book still opens to its last page.

**Or look first: https://reading-circle-rose.vercel.app/site/** A ride through fifteen stops. The [view for judges](https://reading-circle-rose.vercel.app/site/#judges) is a guided tour of the real app in about five and a half minutes: a guide talks you through ten stops, with replies Sarvam really gave, and after each stop you can try it yourself, open another book, or go on. It ends on [one page of numbers](https://reading-circle-rose.vercel.app/site/#judges/numbers): what a section costs, what is there today, and the plans.

Built on Sarvam's Indian-language models for Sarvam's Year-End Hackathon 2026, track **Read More Books**. Work in progress, built in public from 25 December 2026. The name may change.

## One loop for every book

Every book is cut into short sections, and the whole loop closes at the end of each one:

1. **Read** a few hundred words, by eye or by ear, in your language.
2. **Say** what you remember, by voice or typing. The app checks it against the text and shows you the exact line.
3. **See** something new that opens because you answered. It depends on the kind of book.
4. **Keep** one line that stayed with you.
5. **Go on** to the next section, or the next book, for a reason that comes from what you said.

At the end of a book you talk it over: three short turns that start from something you said while reading, each set beside another line of the book. It ends on your own words, the first and the last, with one line of the book beside them.

| Kind of book | What opens |
| --- | --- |
| Scripture | One verse, many readers. Say what it says to you, and the words you lean on grow. Then see how real people, with names, dates and sources, read the same verse. The app never says what a verse means or who is right |
| Novel | A shadow theatre. Pick whose side you are on, then steer what happens next. It is labelled as written by you and Sarvam, not by the author. Beside a few pages of the long novels you can read what a real reader wrote about them at the time, or not long after, word for word and with the source |
| Textbook | A picture of exactly what you did not understand, which you then run by hand: drag the sun and the leaf slows, or lead vapour out of a candle flame and light it at the far end |
| Children's story | The child draws what they saw while an adult holds the phone. Then the drawing gets up and walks into the story. It is never sent or stored, and is gone when the app closes unless an adult saves it |
| Hindi story, in Hindi | A line opened word by word, then what it means to someone who grew up with it. A word the app is not sure of says so. When Sarvam cannot answer, some lines still open from a reply it gave earlier, and the app says from which day |
| Self-help and money | Try one small thing, then come back and say what happened |

Reading something the app does not hold? Bring your own copy. The app says it hasn't read it, and asks only about what you tell it, or about a photo of your own handwritten notes. The shelf then offers that book first, and it goes all the way to the end: each chapter opens on the story so far in your own words, a new answer stands beside something you said before, and after the last chapter come a cloth to keep, a talk and the next book. It asks for no photo of the book's own pages. When it recognises one, which it does not always manage, it throws the words away.

## While you read, together or with your hands full

- **A note for someone, at a line.** Leave a note at one line of a book and send the link. It opens only when they get to that line, first in your words and then in their language, and they can answer. Three Sarvam models each translate it, and a fourth compares each one with your words and throws out those that change the meaning, such as one that loses a "not".
- **A circle on one link.** Name a circle, "Home" say, and one link carries the notes all of you left in a book. Whoever opens it reads at their own pace: a note stays folded until they have read its line, and until then the app shows only who wrote it and in which section. They leave notes of their own and pass on a new link, which has everybody's in it. The app never shows how far anyone else has read. There is no server in between, so the link is all there is: it takes up to 24 notes, fewer when they are long, and says which had to stay behind. Folding is a courtesy, not a lock, and anyone who has the link can read what is in it. Nobody to try it with yet? Tap "Read it with others" on the first page of any book on the shelf and open the sample circle: five notes on *The Home-Coming* that we wrote ourselves. Tried in test browsers, not yet between real phones.
- **Listening on.** Tap once and a section is read to you, line by line. Switch on "Keep reading to me" and the voice goes on from section to section. There is a sleep timer, four speeds, play and pause on the lock screen, and next time it starts at the line where it stopped. Sections you only heard wait for your words, and the app says how many. If the voice fails, it stops and says so: it never turns pages in silence. Not yet tried on a real phone.
- **Hands-free.** The phone reads a section to you, asks its question, listens until you stop talking, and answers aloud. Scripture is never marked there either, and a children's story never opens the microphone. If the voice or the microphone fails, it says why, and a second try starts where it stopped.
- **One line, eleven languages.** Open the list of languages and hear them before you choose: a line of "The Home-Coming", carried into ten languages by Sarvam Translate and spoken in all eleven by Bulbul. Tap a bead, or let the voice run along the thread. Saaras listened to each recording and wrote down the same sentence: two spell the boy's name a little differently, and the Kannada came back in English letters. These are recordings from 25 December and play even when Sarvam cannot answer. Two languages are read by a neighbour's voice, and the app says which.
- **A hard word.** Tap a word on the page and Sarvam says, in your language, what it means in that very line, or what the whole expression means when the word belongs to one. Prism compares the meaning with the line, and when two tries do not pass, the app says it is not sure. Keep a word and it meets you again at the end of the section, and then on another day: the next one, and after that 3, 7 and 21 days on, inside the line where you found it. You say what it means, see the meaning you kept, and decide for yourself whether you had it. The app remembers only when to ask again, not what you answered. Not in scripture, where the words are left to you. So far we have tried it on only ten hard words.
- **Read on tomorrow.** Stop after a section and pick a time: the app makes a small calendar file on the device, for the next section once, or a section a day with the date on which you reach the last page. The entry holds a link back into the book and rings when the app is closed. No account, no push service, and nobody is told: the file never leaves the device. The Mac's own calendar reads it, in English and in Hindi; not yet tried on a real phone.
- **Without a connection.** Open the app once, give it a few seconds, and it opens again on a train: the fifteen shorter books to their last page, and each of the eight longer ones once you have opened it there. You are asked a question that was written with the book (scripture has none), your answer is kept, and you compare it with the line yourself. A page you have already read in your language is still in your language, and 19 lines of two Hindi stories open word by word in English, with a loop beside each to show which. The voice, the marking and everything else Sarvam does wait for the connection. On a connection that is there and hardly moves, the app opens with what it has kept after five seconds; a question still takes as long as the connection does, and a button lets you go on without it. The very first time there is nothing kept yet: the page then says at once that the app is on its way, and if a piece of it is lost, tries once more by itself and then says so. Tried in test browsers, not yet on a real phone.
- **English or Hindi.** The app itself speaks both, and the pages and the voice go into 11 languages. The Hindi has not been read through by a native reader yet.

## Built, and being tested

Two more parts are written and in this repository. Each stays switched off in the live app until it has run on Sarvam from start to finish and passed. The first, in your own voice, did that on 29 December 2026 and is open in the live app since that evening. The second, the host, held its first two talks on Sarvam the same evening, in English and in Hindi, on our own computer; it is not switched on in the live app yet. Both were tried on the app's own screens with made-up voices, at phone size in a test browser, not on a real phone.

- **In your own voice.** Say a note out loud at a line. Dictate tidies it: the false starts fall away, and you can see every word it left out. If you say yes, Sarvam makes a copy of your voice, and your friend hears the note in their own language, said by you. Only a translation that Prism has compared with your words may be spoken like that, and it is always marked as an AI voice. The copy belongs to that note. It is deleted within 14 days, or as soon as you take it back or start over.
- **The host.** If friends have left notes in a book, a host talks it over with you out loud when you finish. An agent of ours in Sarvam Cowork reads the book with your circle's notes and prepares three questions, beginning where two of you saw the same line differently. Then a voice made with Voice Agents asks them, listens and answers, for two minutes at most. It says that it is an AI, and is told never to say what the book means or who is right. What you said comes back as writing that you can put right, and leave at the line as a note for the others.

| Sarvam product | What it is there for | Where | So far |
| --- | --- | --- | --- |
| **Dictate** | Turns what you say for a note into what you meant to say, and keeps the raw words beside it | `web/lib/tidy.ts`, `web/api/tidy.ts` | Ran on Sarvam from the app's own code on 29 December 2026: a spoken Hindi note written down in 1.7 seconds |
| **Voice cloning** (Content Studio) | Copies the writer's voice, with their yes, and says their note in any of 11 languages | `web/lib/voices.ts`, `web/api/voice.ts`, `web/api/voices-clean.ts` | Ran on Sarvam from the app's own code on 29 December 2026, with a made-up voice: the copy was made in 3 seconds, said the note in Hindi and in Tamil, and was deleted. The same evening it passed in the live app |
| **Cowork** | Reads the finished book with the circle's notes and prepares the host's three questions. Every question is checked in code and by Prism | `web/lib/cowork.ts`, `web/api/host-ready.ts` | Ran on Sarvam from the app's own code on 29 December 2026, on the sample circle's five notes: three questions in 14 seconds in English and 20 in Hindi, all of which passed the checks. In Tamil it took 32 seconds, and Sarvam 105B wrote in place of what was thrown out |
| **Voice Agents** | The host's side of the talk: hears you, thinks and speaks, straight between your browser and Sarvam | `web/api/host-open.ts`, `web/src/stages/done/host/liveTalk.ts` | Ran on Sarvam from the app's own screens on 29 December 2026, with a made-up voice as the reader: a talk of 109 seconds in English, which the host ended by itself after three questions and three answers, and one of 100 seconds in Hindi, in which the reader spoke over the host and it stopped to listen |

To try them with your own keys: `VITE_NEW_PARTS=voice,host` when you build and for the functions, `SARVAM_API_KEY` for Dictate, voice cloning and Cowork, and `SARVAM_COWORK_AGENT`, `SARVAM_HOST_AGENT` and `SARVAM_VOICE_AGENTS_KEY` for the host.

## The thread

In Sanskrit a *sutra* is a thread, and one runs through the whole app. It follows you down the page, loops the line that proves an answer, and ties a knot when you say something. It goes slack when you drift off, and you pick it up when you come back. A finished book is a cloth woven from your own words.

![Three screens on the same thread: a page of The Home-Coming with the thread beside its first line; the sample circle, whose five notes stay folded until their line is read; and the cloth of a finished book, with a band for each section that was read](web/pictures/the-thread.webp)

Behind the books is a window onto a land made of cloth, and its light says how far you are. It is night when you open a book, a little lighter after every section, and morning when you finish it. A section ends at the next stop, with its name on a yellow station board.

## What Sarvam does

| Model | What it does here | Functions in `web/api` |
| --- | --- | --- |
| **Sarvam 105B** | Writes: the question about your pages, the recap when you come back, a reply to the line you keep, the next turn of a story and, for the three novels, what could happen next, what a line means to someone who grew up with it, what a word means where it stands, the reason for the next book, a short talk about the whole book | `question` `recap` `reflect` `continue` `steers` `gloss` `word` `discuss` `next` `own` |
| **Sarvam Prism** | Decides, in about a second: is the answer in the lines, does your answer agree with the text, which words of a verse does your view lean on, which part of a picture clears up your mix-up, should a sentence 105B wrote be thrown away, which of three replies stays closest to what you said, is this photo your notes or a book's page | `mark` `lean` `diagram` `handwriting` and a check inside most of the others |
| **Saaras v4** | Writes down what you say, helped by the names in the book. While you speak, its realtime service sends the words back as you say them; if that line drops, the recording is sent whole instead | `live` `listen` |
| **Bulbul v4 Flash** | Reads lines, questions and recaps aloud in 11 languages | `speak` |
| **Sarvam Translate** | Carries the pages into your language, line by line, so every line keeps its id. Prism then compares each line with the original, and 105B writes the ones that say something else again. A line Prism still doubts gets a dotted underline on the page | `translate` |
| **Mayura** | Carries your own words, the companion's, and a note from someone else into another language in a spoken tone. Understands Hindi and the other languages typed in English letters | `carry` `reflect` `own` `discuss` |
| **Sarvam Vision** (Document AI) | Reads a photo of your own handwritten notes. So far tried only on pictures made with a handwriting-style font, not on real handwriting | `handwriting` |
| **EmbeddingGemma** (Google's open model, served by Sarvam) | Finds the books closest to what you said | `next` |

Every section also carries a question written ahead of time, with its answer tied to a line, except in the three books of scripture. If Sarvam's own question fails its check or does not come, the reader gets that one, and the app says which it was.

Tap **What Sarvam did** in the app to see each step of your own reading: what went in, what came back, how long it took, and what a check threw away.

Some things we measured while building, on 25 and 26 December 2026:

- **Marking.** On 218 answers made to be hard, in English, Hindi, Hindi typed in Latin letters, Tamil, Bengali and Telugu, the app never called a wrong answer right (0 of 83) and never told someone who had understood that they were wrong (0 of 98). It recognised 80 of those 98 and said "I'm not sure" on 35 of the 218. When Prism's first verdict is divided it gets two plainer questions, and both must pass. The labels were set before the test by an AI, not by a teacher or a native speaker, and we chose the limit for the second look on these same answers, so expect a little worse on others.
- **Diagrams.** When 105B drew a diagram freely, 11 of 20 were good enough. So the facts are now a fixed map, each arrow checked against its line of the text, and Prism chooses which part clears up your mix-up. On our first ten test answers it picked the right part every time. On twelve new ones, each run twice, it showed every part we had marked as needed in 20 of 24, and at least one of them in 23.
- **Pages in another language.** On 22 pages of 15 books, into eleven languages, 568 lines, Prism sent back 42, and 40 of those came from pages translated out of Hindi. For 41 of them it then preferred the line 105B wrote. In Premchand's "Idgah", a man with stiff shoes was "running to the tailor's house to get them mended"; now he runs to the oilman's, for oil, as the book says. We have not had a native reader check the pages. Names are spelt one way everywhere, from a table 105B proposed and we corrected.
- **Word by word.** On 24 lines of Hindi, our first version showed a wrong meaning somewhere on 14. The present one does on 6, and says it is not sure about 13 of 255 words. We tuned it on those same lines, so expect it to do somewhat worse on others. An AI judged this too, not a native reader.
- **JSON.** 105B follows JSON mode with one worked example far better than a strict schema on a long passage, so that is how every call is made, and every reply is checked before you see it.

## Run it

You need Node.js 24 and a Sarvam API key (https://docs.sarvam.ai).

```bash
cd web
npm ci
echo "SARVAM_API_KEY=your-key" > .env    # this file is ignored by git
npm start                                # builds it and serves it on http://localhost:5280
```

The key stays in the server process and never reaches the browser. Without a key you can still read every book.

Replies that are the same for every reader, such as a translated page, its voice or a question about it, are kept in `web/.replies` on your own computer, so no page is paid for twice. What a reader says or writes is never kept there. The server prints about what each call cost (`web/lib/cost.ts`), and `web/.replies/spent.log` adds it up.

While changing it, use `npm run dev` (http://localhost:5173), which runs the page and its functions together. `npm run build` checks the types and builds the page. `npm test` checks the shelf, the marking, the translated pages, a book you bring, being read to, opening without a connection, the daily limit and what we promise about your words, against a stand-in for Sarvam: it needs no key and costs nothing, and says nothing about how good Sarvam's answers are. With `npm run dev` running, `node scripts/check-api.ts` and `node scripts/check-moments.ts` call each function once and print how long it took.

### Online

The page online is open to anyone, so it has a purse. All visitors together can use ₹300 of Sarvam a day, and one visitor a third of that. Every paid call asks the purse first (`web/lib/limits.ts`), live speech too. When it is empty the app behaves as it does without credits, until the next day in India. Set `SARVAM_RUPEES_A_DAY` for another sum. Replies that are the same for every reader are kept for two weeks, so a page is paid for once there too, and another site's page cannot call the functions.

## How it is put together

| Folder | What is in it |
| --- | --- |
| `web/src/books` | The shelf. One file per book: sections, paragraphs, and lines with ids that never change |
| `web/src/books/long` | The words of the three novels and five of the stories, one file each, fetched when a reader opens that book, so the first load stays light. Their files in `web/src/books` keep only the shape. The server loads them all (`web/lib/long-books.ts`) |
| `web/src/engine` | The shapes, the reader's state (kept in the browser), the router, and the typed calls to the server |
| `web/src/kept` | Replies and recordings Sarvam gave earlier, picked out by us, each with its day and the steps behind it. Sarvam is always asked first; these stand in when it cannot answer. `node scripts/keep.ts` adds more, and `npm test` fails when the words they were made from have changed |
| `web/src/stages` | Read, say, keep, done |
| `web/src/moments` | The special moment for each kind of book |
| `web/src/land` | The land outside the window: its light, and the WebGL shader that draws it as cloth, with no picture to load |
| `web/src/listening` | The voice that reads to you: it lives outside the page, so it can go on when a section ends |
| `web/src/offline`, `web/public/sw.js` | Opening without a connection: the page keeps its own files, and a small worker hands them back when the network cannot, or takes too long |
| `web/src/handsfree` | The hands-free mode: what it says, when it listens, and the few words it obeys |
| `web/src/thread`, `web/src/ui` | The thread, the woven cloths, buttons, sounds, notices |
| `web/api`, `web/lib` | One small function per thing Sarvam does, and the shared call to Sarvam |
| `web/site` | The website: the ride, the judges' view, and `build.mjs`, which puts both beside the app under `/site/` |

**Stack:** React 19, Vite 8, TypeScript 7, Motion 15 for animation, `ws` for live speech, `@sarvam/voice-agents-sdk` for the host's talk, Vercel Functions for the server side and Vercel's Runtime Cache (`@vercel/functions`) for the day's count and the kept replies. Type: Anek (Ek Type), Literata (TypeTogether) and, on the website, Tiro Devanagari (Tiro Typeworks), all under the SIL Open Font License.

## What stays on your device

Everything you say, keep and finish is stored in your browser only. There is no account and no database. Your answers and recordings go to Sarvam's API to be understood, and the app does not store them anywhere else. While you speak, the sound goes there as you say it, so your words can appear on the screen. In a children's book the microphone is never opened.

- A child's drawing is never sent and never stored.
- So that it opens without a connection, the app also keeps its own files in your browser, and the pages of a book you have read in another language. "Start over" in My thread deletes those pages with everything you said, your notes and the notes left for you.
- To share the day's budget fairly, the page online counts what each visitor has used: a scrambled form of the internet address, new each day, beside a sum in rupees. It is forgotten after two days. Nothing about what you read or said is in it. Vercel, which hosts the page, keeps its usual request logs.
- A note for someone travels inside the link itself, and so do all the notes of a circle. Whoever has the link can read them, and no server keeps them. A note you left for one person is never put into a circle's link. Sarvam sees the words of a note only when it is translated or read aloud.
- A photo of your notes goes to Sarvam to be read. We keep no copy. Sarvam's documentation says its own service may hold an upload for up to 45 days.

## Where the texts come from

Every text is in the public domain, openly licensed, or written for this app, and each book shows its own credit line.

| Book | Author | Kind | Sections | Licence | Source |
| --- | --- | --- | --- | --- | --- |
| The Bhagavad Gita | Traditionally Vyasa, tr. Kashinath Trimbak Telang | Scripture | 5 | Public domain | [Wikisource](https://en.wikisource.org/wiki/Sacred_Books_of_the_East/Volume_8/1882/Bhagavadgîtâ_Translation) |
| The Home-Coming | Rabindranath Tagore, tr. C. F. Andrews, with the author | Novel | 7 | Public domain | [Project Gutenberg eBook #2518](https://www.gutenberg.org/ebooks/2518) |
| How a Leaf Makes Its Food | Reading Circle | Textbook | 3 | Written for this app | `web/src/books/leaf.ts` |
| The Chemical History of a Candle | Michael Faraday, ed. William Crookes | Textbook | 4 | Public domain | [Project Gutenberg eBook #14474](https://www.gutenberg.org/ebooks/14474) |
| Samira's Awful Lunch | Bharati Jagannathan | Children's | 4 | CC BY 4.0 | [StoryWeaver, Pratham Books](https://storyweaver.org.in/en/stories/921-samira-s-awful-lunch) |
| यह भी कोई खाना है! | Bharati Jagannathan, tr. Ritu Singh | Hindi story | 4 | CC BY 4.0 | [StoryWeaver, Pratham Books](https://storyweaver.org.in/en/stories/922-yeh-bhi-koi-khana-hai) |
| As a Man Thinketh | James Allen | Self-help | 4 | Public domain | [Project Gutenberg eBook #4507](https://www.gutenberg.org/ebooks/4507) |
| The Home and the World | Rabindranath Tagore, tr. Surendranath Tagore | Novel | 6 | Public domain | [Project Gutenberg eBook #7166](https://www.gutenberg.org/ebooks/7166) |
| The Cabuliwallah | Rabindranath Tagore, translator not named in the book | Novel | 6 | Public domain | [Project Gutenberg eBook #2518](https://www.gutenberg.org/ebooks/2518) |
| The Tiger, the Brahman, and the Jackal | Joseph Jacobs | Children's | 3 | Public domain | [Project Gutenberg eBook #7128](https://www.gutenberg.org/ebooks/7128) |
| A Scandal in Bohemia | Arthur Conan Doyle | Novel | 19 | Public domain | [Project Gutenberg eBook #1661](https://www.gutenberg.org/ebooks/1661) |
| Sultana's Dream | Rokeya Sakhawat Hossain | Novel | 5 | Public domain | [A Celebration of Women Writers, University of Pennsylvania](https://digital.library.upenn.edu/women/sultana/dream/dream.html) |
| Idgah | Premchand | Hindi story | 12 | CC BY-SA 4.0 | [Hindi Wikisource](https://hi.wikisource.org/wiki/मानसरोवर_१/ईदगाह) |
| The Art of Money Getting | P. T. Barnum | Self-help | 5 | Public domain | [Project Gutenberg eBook #8581](https://www.gutenberg.org/ebooks/8581) |
| Songs of Kabir | Kabir, tr. Rabindranath Tagore, with Evelyn Underhill | Scripture | 4 | Public domain | [Project Gutenberg eBook #6519](https://www.gutenberg.org/ebooks/6519) |
| Gitanjali | Rabindranath Tagore, tr. Rabindranath Tagore | Scripture | 4 | Public domain | [Project Gutenberg eBook #7164](https://www.gutenberg.org/ebooks/7164) |
| Meditations | Marcus Aurelius, tr. George Long | Self-help | 4 | Public domain | [Project Gutenberg eBook #15877](https://www.gutenberg.org/ebooks/15877) |
| Poos ki Raat | Premchand | Hindi story | 5 | CC BY-SA 4.0 | [Hindi Wikisource](https://hi.wikisource.org/wiki/मानसरोवर_१/पूस_की_रात) |
| The Red-Headed League | Arthur Conan Doyle | Novel | 18 | Public domain | [Project Gutenberg eBook #1661](https://www.gutenberg.org/ebooks/1661) |
| Rikki-Tikki-Tavi | Rudyard Kipling | Children's | 13 | Public domain | [Project Gutenberg eBook #236](https://www.gutenberg.org/ebooks/236) |
| Alice's Adventures in Wonderland | Lewis Carroll | Novel | 53, in 12 chapters | Public domain | [Project Gutenberg eBook #11](https://www.gutenberg.org/ebooks/11) |
| The Time Machine | H. G. Wells | Novel | 65, in 17 chapters | Public domain | [Project Gutenberg eBook #35](https://www.gutenberg.org/ebooks/35) |
| Pride and Prejudice | Jane Austen | Novel | 253, in 61 chapters | Public domain | [Project Gutenberg eBook #1342](https://www.gutenberg.org/ebooks/1342) |

Eight are parts of a longer book: the Gita, As a Man Thinketh, The Home and the World, Sultana's Dream, The Art of Money Getting, Songs of Kabir, Gitanjali and Meditations. For those the app holds the sections listed, not the whole work, and says so when you reach the end of them. The candle is shortened: some lines are left out, none are changed. The readings of the Gita's verses carry a name, a date and a link each. A summary in our words is labelled as a summary.
