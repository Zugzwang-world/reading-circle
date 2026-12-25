// The Time Machine by H. G. Wells (1895), the whole book. Wells died in 1946.
// Text from Project Gutenberg eBook #35: https://www.gutenberg.org/ebooks/35
// Only the shape is here. The words are in long/time-machine-text.ts, fetched when they are wanted.
import { longBook } from './long/book.js'

export const timeMachine = longBook(
  {
    id: "time-machine",
    title: "The Time Machine",
    author: "H. G. Wells",
    year: "1895",
    kind: "novel",
    language: "en-IN",
    hook: "After dinner, he says time can be travelled",
    blurb: "Dinner is over, the fire is lit, and the host calmly says that a person could travel through time. The whole short novel is here.",
    credit: { text: "The Time Machine by H. G. Wells. Out of copyright. Text from Project Gutenberg.", source: "Project Gutenberg eBook #35", url: "https://www.gutenberg.org/ebooks/35", licence: "Public domain" },
    teller: "man",
    names: ["Time Traveller", "Weena", "Filby", "Eloi", "Morlocks", "Richmond", "Hillyer", "Blank", "Sphinx"],
    characters: [
      { id: "traveller", name: "Time Traveller", who: "The host, who tells his guests that time can be travelled", called: ["Time Traveller"] },
      { id: "weena", name: "Weena", who: "A small, gentle person of another age", called: ["Weena"] },
      { id: "morlocks", name: "Morlocks", who: "Pale creatures who shun the light", called: ["Morlock"] },
      { id: "folk", name: "The little people", who: "Small, graceful people of another age", called: ["little people", "little creature", "Eloi"] },
      { id: "filby", name: "Filby", who: "A guest with red hair who likes an argument", called: ["Filby"] },
      { id: "psychologist", name: "Psychologist", who: "A guest who studies the mind", called: ["Psychologist"] },
      { id: "doctor", name: "Medical Man", who: "A doctor among the guests", called: ["Medical Man"] },
      { id: "young", name: "Very Young Man", who: "The youngest of the guests", called: ["Very Young Man"] },
      { id: "editor", name: "Editor", who: "A newspaper editor, asked to dinner", called: ["Editor"] },
      { id: "journalist", name: "Journalist", who: "A writer for the papers, asked to dinner", called: ["Journalist"] },
    ],
  },
  // each chapter: its title, then the minutes of each of its parts
  [
    ["Introduction", [2, 2, 2, 2]],
    ["The Machine", [2, 2, 2]],
    ["The Time Traveller Returns", [3, 2, 3, 2]],
    ["Time Travelling", [3, 3, 2, 2]],
    ["In the Golden Age", [3, 3, 3]],
    ["The Sunset of Mankind", [2, 2, 2, 3, 2]],
    ["A Sudden Shock", [3, 3, 3, 3]],
    ["Explanation", [3, 3, 3, 2, 3, 3, 3, 2]],
    ["The Morlocks", [3, 3, 2, 3]],
    ["When Night Came", [3, 3, 3, 3, 1]],
    ["The Palace of Green Porcelain", [3, 2, 3, 3, 2]],
    ["In the Darkness", [3, 3, 3, 2, 1]],
    ["The Trap of the White Sphinx", [3, 3]],
    ["The Further Vision", [2, 3, 3, 2]],
    ["The Time Traveller’s Return", [2]],
    ["After the Story", [2, 3, 2]],
    ["Epilogue", [1]],
  ],
  { s1: "After dinner, an odd idea", s2: "One man, many times", s3: "Up, down, yesterday", s4: "Let's see your experiment" },
  // Both from one unsigned review, read word for word in The Spectator's own archive on 26 December 2026.
  {
    s5: [{
      id: "tm-spectator", who: "The Spectator", when: "1895", sortYear: 1895, form: "quote",
      text: "The Time-traveller of this story invents some hocus-pocus of a machine by the help of which all that belongs or is affixed to that machine may pass into the Future by pressing down one lever, and into the Past by pressing down another.",
      source: { name: "The Spectator, 13 July 1895", url: "https://archive.spectator.co.uk/article/13th-july-1895/9/in-ad-802701" },
    }],
    s23: [{
      id: "tm-spectator-ease", who: "The Spectator", when: "1895", sortYear: 1895, form: "quote",
      text: "But we have little fear that the languid, ease-loving, and serene temperament will ever paralyse the human race after the manner he supposes, even though there may be at present some temporary signs of the growth of the appetite for mere amusement.",
      source: { name: "The Spectator, 13 July 1895", url: "https://archive.spectator.co.uk/article/13th-july-1895/9/in-ad-802701" },
    }],
  },
)
