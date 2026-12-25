// Alice's Adventures in Wonderland by Lewis Carroll (1865), the whole book. Carroll died in 1898.
// Text from Project Gutenberg eBook #11: https://www.gutenberg.org/ebooks/11
// Only the shape is here. The words are in long/alice-text.ts, fetched when they are wanted.
import { longBook } from './long/book.js'

export const alice = longBook(
  {
    id: "alice",
    title: "Alice's Adventures in Wonderland",
    author: "Lewis Carroll",
    year: "1865",
    kind: "novel",
    language: "en-IN",
    hook: "She follows a rabbit with a watch",
    blurb: "A bored girl follows a rabbit with a watch, and nothing behaves itself again. The whole book is here, in twelve short chapters.",
    credit: { text: "Alice's Adventures in Wonderland by Lewis Carroll. Out of copyright. Text from Project Gutenberg.", source: "Project Gutenberg eBook #11", url: "https://www.gutenberg.org/ebooks/11", licence: "Public domain" },
    names: ["Alice", "Dinah", "White Rabbit", "Mouse", "Dodo", "Caterpillar", "Duchess", "Cheshire Cat", "Hatter", "March Hare", "Dormouse", "Queen", "King", "Gryphon", "Mock Turtle", "Mary Ann", "Wonderland"],
    characters: [
      { id: "alice", name: "Alice", who: "A curious girl who talks to herself" },
      { id: "rabbit", name: "White Rabbit", who: "A rabbit in a waistcoat, in a great hurry", called: ["White Rabbit", "the Rabbit"] },
      { id: "queen", name: "Queen", who: "A queen that others take care not to cross", called: ["the Queen"] },
      { id: "hatter", name: "Hatter", who: "A hatmaker who is said to be mad", called: ["Hatter"] },
      { id: "hare", name: "March Hare", who: "A hare who is said to be mad", called: ["March Hare"] },
      { id: "cat", name: "Cheshire Cat", who: "A cat with a very wide grin", called: ["Cheshire Cat", "Cheshire-Cat", "Cheshire Puss", "the Cat"] },
      { id: "duchess", name: "Duchess", who: "A great lady the White Rabbit dreads keeping waiting", called: ["Duchess"] },
      { id: "caterpillar", name: "Caterpillar", who: "A caterpillar who is in no hurry at all", called: ["Caterpillar"] },
      { id: "mouse", name: "Mouse", who: "A mouse who is easily offended", called: ["the Mouse", "Mouse dear"] },
      { id: "turtle", name: "Mock Turtle", who: "A sorrowful creature with a long history", called: ["Mock Turtle"] },
    ],
  },
  // each chapter: its title, then the minutes of each of its parts
  [
    ["Down the Rabbit-Hole", [3, 3, 3, 3]],
    ["The Pool of Tears", [3, 2, 3, 2]],
    ["A Caucus-Race and a Long Tale", [2, 2, 2, 2]],
    ["The Rabbit Sends in a Little Bill", [3, 2, 3, 3, 3]],
    ["Advice from a Caterpillar", [3, 3, 3, 3]],
    ["Pig and Pepper", [2, 3, 3, 3, 3]],
    ["A Mad Tea-Party", [2, 2, 2, 2, 3]],
    ["The Queen’s Croquet-Ground", [2, 2, 2, 2, 3]],
    ["The Mock Turtle’s Story", [2, 2, 2, 2, 3]],
    ["The Lobster Quadrille", [2, 2, 2, 3]],
    ["Who Stole the Tarts?", [2, 2, 2, 3]],
    ["Alice’s Evidence", [2, 2, 2, 3]],
  ],
  { s1: "The Rabbit Who Was Late", s2: "Down, Down, Down", s3: "The Tiny Golden Key", s4: "Which Way? Which Way?" },
  // Both from one unsigned notice, read word for word in The Spectator's own archive on 26 December 2026.
  {
    s1: [{
      id: "alice-spectator", who: "The Spectator", when: "1865", sortYear: 1865, form: "quote",
      text: "This is the book for little folks, and big folks who take it home to their little folks will find themselves reading more than they intended, and laughing more than they had any right to expect.",
      source: { name: "The Spectator, 23 December 1865, a few weeks after the book came out", url: "https://archive.spectator.co.uk/article/23rd-december-1865/19/alices-adventures-in-wonderland-by-lewis-carroll-w" },
    }],
    s27: [{
      id: "alice-spectator-hatter", who: "The Spectator", when: "1865", sortYear: 1865, form: "quote",
      text: "Mr. Carroll's story is very funny, but we wish that he had left out the hatter…",
      source: { name: "The Spectator, 23 December 1865", url: "https://archive.spectator.co.uk/article/23rd-december-1865/19/alices-adventures-in-wonderland-by-lewis-carroll-w" },
    }],
  },
)
