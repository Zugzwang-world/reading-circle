// "A Scandal in Bohemia" by Arthur Conan Doyle (The Strand Magazine, 1891), the whole story,
// from The Adventures of Sherlock Holmes (1892).
// Free to use in India: Conan Doyle died in 1930, more than 60 years ago.
// Text taken from Project Gutenberg eBook #1661: https://www.gutenberg.org/ebooks/1661
// Only the shape is here. The words are in long/scandal-in-bohemia-text.ts, fetched when they are wanted.
import type { Book } from '../engine/types.js'

export const scandalInBohemia: Book = {
  id: "scandal-in-bohemia",
  title: "A Scandal in Bohemia",
  author: "Arthur Conan Doyle",
  year: "1891",
  kind: "novel",
  language: "en-IN",
  hook: "A masked man is on the stairs",
  blurb: "An unsigned note says a masked visitor will call at a quarter to eight. What he asks brings Sherlock Holmes up against Irene Adler. The whole story is here.",
  credit: { text: "From The Adventures of Sherlock Holmes (1892)", source: "Project Gutenberg eBook #1661", url: "https://www.gutenberg.org/ebooks/1661", licence: "Public domain" },
  teller: "man",
  names: ["Sherlock Holmes", "Holmes", "Watson", "Irene Adler", "Baker Street", "Mary Jane", "Bohemia", "Trepoff", "Odessa", "Trincomalee", "Atkinson", "Egria", "Carlsbad", "Wallenstein", "Boswell", "Count Von Kramm", "Ormstein", "Prague", "Warsaw", "Briony Lodge", "Serpentine Avenue", "Godfrey Norton", "St. Monica", "Edgeware Road", "Mrs. Turner"],
  characters: [
    { id: "holmes", name: "Sherlock Holmes", who: "A detective who trusts reason and little else", called: ["Sherlock", "Holmes"] },
    { id: "watson", name: "Dr. Watson", who: "His friend, newly married, who tells the story", called: ["Watson"] },
    { id: "irene", name: "Irene Adler", who: "To Holmes, always the woman", called: ["Irene", "Adler"] },
    { id: "king", name: "The King", who: "A very tall visitor who arrives in a mask" },
    { id: "norton", name: "Godfrey Norton", who: "A lawyer of the Inner Temple", called: ["Godfrey", "Norton"] },
  ],
  sections: [
    {
      id: "s1", number: 1, title: "The woman", minutes: 3,
      ask: { question: "Why had Watson and Holmes not seen much of each other lately?", expected: "Watson had got married, and they had drifted apart.", proofLineId: "p2.l2" },
      moment: {
        steers: ["Irene Adler tells her side", "A letter comes from Odessa", "Watson walks past the old door"],
      },
      paragraphs: [],
    },
    {
      id: "s2", number: 2, title: "A light in Baker Street", minutes: 3,
      ask: { question: "Standing in the street, how can Watson tell that Holmes is working on a case again?", expected: "He sees him pacing fast, with his head down and his hands clasped behind him.", proofLineId: "p1.l4" },
      moment: {
        steers: ["Holmes gets one thing wrong", "Mary Jane speaks up for herself", "Watson tries deducing Holmes"],
      },
      paragraphs: [],
    },
    {
      id: "s3", number: 3, title: "You see, but you do not observe", minutes: 2,
      ask: { question: "How does Holmes know that Watson has been out in bad weather?", expected: "From cuts on his shoe, made by someone scraping off dried mud.", proofLineId: "p2.l2" },
      moment: {
        steers: ["Watson counts the stairs himself", "Holmes fails a test Watson sets", "The landlady has noticed more than both"],
      },
      paragraphs: [],
    },
    {
      id: "s4", number: 4, title: "The pink-tinted note", minutes: 3,
      ask: { question: "How does Holmes work out that the writer of the note is German?", expected: "From the odd order of the words in one sentence.", proofLineId: "p13.l1" },
      moment: {
        steers: ["The visitor is early", "The note is a trap", "A second note arrives, signed"],
      },
      paragraphs: [],
    },
    {
      id: "s5", number: 5, title: "The masked visitor", minutes: 3,
      ask: { question: "What does Holmes decide about the case when he sees the carriage?", expected: "That there is money in it.", proofLineId: "p2.l3" },
      moment: {
        steers: ["He takes off the mask at once", "Watson knows him from somewhere", "He asks Watson to leave the room"],
      },
      paragraphs: [],
    },
    {
      id: "s6", number: 6, title: "Both, or none", minutes: 2,
      ask: { question: "What does the visitor do when Holmes calls him your Majesty?", expected: "He tears off his mask and throws it down.", proofLineId: "p12.l2" },
      moment: {
        steers: ["Holmes turns the case down", "Someone else rings the bell", "The King asks for brandy"],
      },
      paragraphs: [],
    },
    {
      id: "s7", number: 7, title: "The index", minutes: 3,
      ask: { question: "Why can the King not just say the photograph was bought?", expected: "Because he and Irene Adler are both in it.", proofLineId: "p21.l1" },
      moment: {
        steers: ["Holmes advises telling the truth", "Watson suggests calling the police", "Holmes asks for more time"],
      },
      paragraphs: [],
    },
    {
      id: "s8", number: 8, title: "Three days", minutes: 3,
      ask: { question: "When does Irene Adler say she will send the photograph?", expected: "On the day the King's engagement is announced.", proofLineId: "p16.l1" },
      moment: {
        steers: ["Watson's wife calls him home", "The fiancée hears a rumour", "The King changes his mind"],
      },
      paragraphs: [],
    },
    {
      id: "s9", number: 9, title: "Watson waits", minutes: 3,
      ask: { question: "What does Holmes look like when he finally comes in?", expected: "A drunken-looking groom in shabby clothes.", proofLineId: "p2.l1" },
      moment: {
        steers: ["A servant catches him looking", "He climbs onto the coach-house", "Irene Adler asks his name"],
      },
      paragraphs: [],
    },
    {
      id: "s10", number: 10, title: "At the mews", minutes: 3,
      ask: { question: "How does Holmes get the stablemen to talk about Irene Adler?", expected: "He helps them rub down their horses.", proofLineId: "p1.l2" },
      moment: {
        steers: ["A quarrel breaks out inside", "The King's men break in", "Holmes knocks at the door"],
      },
      paragraphs: [],
    },
    {
      id: "s11", number: 11, title: "Twenty minutes", minutes: 3,
      ask: { question: "Where does Irene Adler tell her coachman to hurry?", expected: "To the Church of St. Monica.", proofLineId: "p3.l1" },
      moment: {
        steers: ["Holmes slips out of church", "The clergyman sees through him", "A jealous rival bursts in"],
      },
      paragraphs: [],
    },
    {
      id: "s12", number: 12, title: "The watch chain", minutes: 3,
      ask: { question: "What does Holmes find himself helping with at the church?", expected: "Irene Adler's marriage to Godfrey Norton.", proofLineId: "p1.l1" },
      moment: {
        steers: ["Watson refuses to help", "Irene Adler comes home early", "A policeman stops them outside"],
      },
      paragraphs: [],
    },
    {
      id: "s13", number: 13, title: "The signal", minutes: 3,
      ask: { question: "What must Watson do when Holmes raises his hand?", expected: "Throw something into the room and shout fire.", proofLineId: "p8.l1" },
      moment: {
        steers: ["A policeman moves them along", "Norton comes home with her", "Watson drops the smoke-rocket"],
      },
      paragraphs: [],
    },
    {
      id: "s14", number: 14, title: "Serpentine Avenue", minutes: 3,
      ask: { question: "What happens to Holmes when he rushes to protect the lady?", expected: "He cries out and falls, with blood running down his face.", proofLineId: "p14.l6" },
      moment: {
        steers: ["She sends for the police", "Watson rushes to his side", "She knows him at once"],
      },
      paragraphs: [],
    },
    {
      id: "s15", number: 15, title: "The open window", minutes: 3,
      ask: { question: "Why does Watson feel ashamed as he watches through the window?", expected: "They are plotting against her while she kindly looks after Holmes.", proofLineId: "p7.l3" },
      moment: {
        steers: ["A constable stops them", "Norton comes running after them", "The rocket starts a fire"],
      },
      paragraphs: [],
    },
    {
      id: "s16", number: 16, title: "Still in the dark", minutes: 3,
      ask: { question: "Why did Holmes want her to think the house was on fire?", expected: "So that she would rush to the thing she values most.", proofLineId: "p13.l2" },
      moment: {
        steers: ["Holmes goes back tonight", "Her coachman knocks downstairs", "Watson offers to break in"],
      },
      paragraphs: [],
    },
    {
      id: "s17", number: 17, title: "Good-night", minutes: 3,
      ask: { question: "What surprising news does Holmes give the King about Irene Adler?", expected: "That she is married.", proofLineId: "p18.l1" },
      moment: {
        steers: ["Irene Adler comes downstairs", "Her husband bars the door", "A servant calls the police"],
      },
      paragraphs: [],
    },
    {
      id: "s18", number: 18, title: "The drawing-room", minutes: 3,
      ask: { question: "Why does Irene Adler say she is keeping the photograph?", expected: "To protect herself, in case the King tries something later.", proofLineId: "p9.l5" },
      moment: {
        steers: ["The King chases her train", "Holmes follows her abroad", "Watson reads it once more"],
      },
      paragraphs: [],
    },
    {
      id: "s19", number: 19, title: "A very good morning", minutes: 2,
      ask: { question: "What reward does Holmes ask the King for?", expected: "Her photograph.", proofLineId: "p8.l1" },
      moment: {
        steers: ["A postcard arrives from abroad", "Watson asks him why", "Norton writes to Baker Street"],
      },
      paragraphs: [],
    },
  ],
}
