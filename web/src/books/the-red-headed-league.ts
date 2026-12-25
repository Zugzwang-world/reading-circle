// "The Red-Headed League" by Arthur Conan Doyle (The Strand Magazine, 1891), the whole story,
// from The Adventures of Sherlock Holmes (1892).
// Free to use in India: Conan Doyle died in 1930, more than 60 years ago.
// Text taken from Project Gutenberg eBook #1661: https://www.gutenberg.org/ebooks/1661
// One slip in that file is put right: a question about manual labour ends in a full stop.
// Only the shape is here. The words are in long/the-red-headed-league-text.ts, fetched when they are wanted.
import type { Book } from '../engine/types.js'

export const redHeadedLeague: Book = {
  id: "the-red-headed-league",
  title: "The Red-Headed League",
  author: "Arthur Conan Doyle",
  year: "1891",
  kind: "novel",
  language: "en-IN",
  hook: "Good pay, for men with red hair",
  blurb: "A pawnbroker with blazing red hair brings Sherlock Holmes the story of a very strange job, open only to men with hair like his. The whole story is here.",
  credit: { text: "From The Adventures of Sherlock Holmes (1892). One punctuation slip corrected.", source: "Project Gutenberg eBook #1661", url: "https://www.gutenberg.org/ebooks/1661", licence: "Public domain" },
  teller: "man",
  names: ["Sherlock Holmes", "Holmes", "Watson", "Jabez Wilson", "Vincent Spaulding", "Duncan Ross", "Ezekiah Hopkins", "John Clay", "Merryweather", "Peter Jones", "Saxe-Coburg Square", "Pope's Court", "Fleet Street", "Baker Street", "Sarasate"],
  characters: [
    { id: "holmes", name: "Sherlock Holmes", who: "A detective who loves an odd case", called: ["Sherlock", "Holmes"] },
    { id: "watson", name: "Dr. Watson", who: "His friend, a doctor, who tells the story" },
    { id: "wilson", name: "Jabez Wilson", who: "A pawnbroker with fiery red hair", called: ["Jabez", "Wilson"] },
    { id: "spaulding", name: "Vincent Spaulding", who: "His assistant, who works for half pay", called: ["Vincent", "Spaulding"] },
    { id: "ross", name: "Duncan Ross", who: "A small man at the League's office", called: ["Duncan", "Ross"] },
    { id: "merryweather", name: "Mr. Merryweather", who: "A gloomy gentleman who misses his cards" },
    { id: "jones", name: "Peter Jones", who: "A police agent from Scotland Yard", called: ["Peter", "Jones"] },
  ],
  sections: [
    {
      id: "s1", number: 1, title: "A stout visitor", minutes: 3,
      ask: { question: "Why does Holmes ask Mr. Wilson to start his story again?", expected: "So that Watson can hear it too, and Holmes can have every detail.", proofLineId: "p12.l6" },
      moment: {
        steers: ["A second client barges in", "The landlady brings up tea", "Mr. Wilson changes his mind"],
      },
      paragraphs: [],
    },
    {
      id: "s2", number: 2, title: "Reading Mr. Wilson", minutes: 3,
      ask: { question: "How does Holmes know that Mr. Wilson has been to China?", expected: "From the fish tattooed above his wrist.", proofLineId: "p12.l1" },
      moment: {
        steers: ["Mr. Wilson tries reading Watson", "Wilson hides one small detail", "Watson spots what Holmes missed"],
      },
      paragraphs: [],
    },
    {
      id: "s3", number: 3, title: "The advertisement", minutes: 3,
      ask: { question: "How can Mr. Wilson afford to keep an assistant?", expected: "The assistant works for half wages, to learn the business.", proofLineId: "p8.l3" },
      moment: {
        steers: ["Spaulding waits outside the door", "Holmes asks to see photographs", "Watson says it's a joke"],
      },
      paragraphs: [],
    },
    {
      id: "s4", number: 4, title: "Eight weeks ago", minutes: 3,
      ask: { question: "Why did the American leave his fortune to help red-headed men?", expected: "He was red-headed himself and felt for all red-headed men.", proofLineId: "p13.l3" },
      moment: {
        steers: ["Wilson stays at home instead", "Spaulding applies in his place", "Wilson asks the neighbours first"],
      },
      paragraphs: [],
    },
    {
      id: "s5", number: 5, title: "Fleet Street", minutes: 2,
      ask: { question: "What does Mr. Wilson find when he gets to Fleet Street?", expected: "A crowd of red-haired men answering the advertisement.", proofLineId: "p2.l3" },
      moment: {
        steers: ["Another man gets the place", "Ross takes Spaulding instead", "A man's wig falls off"],
      },
      paragraphs: [],
    },
    {
      id: "s6", number: 6, title: "The little office", minutes: 3,
      ask: { question: "Why does Mr. Ross pull so hard at Mr. Wilson's hair?", expected: "To see that it is real. They have been fooled before, by wigs and paint.", proofLineId: "p5.l6" },
      moment: {
        steers: ["Wilson invents a wife", "Ross sends them both away", "A rival returns with proof"],
      },
      paragraphs: [],
    },
    {
      id: "s7", number: 7, title: "Ten to two", minutes: 3,
      ask: { question: "What would make Mr. Wilson lose his new job for good?", expected: "Leaving the office during working hours.", proofLineId: "p13.l2" },
      moment: {
        steers: ["Wilson brings his lunch along", "Ross asks for a sample", "Wilson slips home once"],
      },
      paragraphs: [],
    },
    {
      id: "s8", number: 8, title: "The letter A", minutes: 3,
      ask: { question: "What does Mr. Wilson find when he goes to work this morning?", expected: "The door shut and locked, with a card tacked to it.", proofLineId: "p5.l3" },
      moment: {
        steers: ["He waits there all day", "He goes to the police", "Ross sends a telegram"],
      },
      paragraphs: [],
    },
    {
      id: "s9", number: 9, title: "The landlord", minutes: 3,
      ask: { question: "Why does Mr. Wilson want Holmes to find these people?", expected: "To learn who they are and why they played this on him.", proofLineId: "p14.l2" },
      moment: {
        steers: ["A note arrives from Ross", "Holmes inspects his copied pages", "Spaulding bursts in looking worried"],
      },
      paragraphs: [],
    },
    {
      id: "s10", number: 10, title: "Three pipes", minutes: 3,
      ask: { question: "Why did Mr. Wilson pick Vincent Spaulding as his assistant?", expected: "He was handy and would come cheap.", proofLineId: "p8.l1" },
      moment: {
        steers: ["Watson has a patient waiting", "Wilson runs back in", "Holmes falls asleep till evening"],
      },
      paragraphs: [],
    },
    {
      id: "s11", number: 11, title: "Saxe-Coburg Square", minutes: 3,
      ask: { question: "What did Holmes want to see when he knocked at the shop?", expected: "The knees of the assistant's trousers.", proofLineId: "p10.l1" },
      moment: {
        steers: ["The assistant follows them round", "A constable moves them on", "Mr. Wilson spots them there"],
      },
      paragraphs: [],
    },
    {
      id: "s12", number: 12, title: "Violin-land", minutes: 3,
      ask: { question: "What does Holmes say is being planned at Coburg Square?", expected: "A serious crime, which they may be in time to stop.", proofLineId: "p7.l1" },
      moment: {
        steers: ["Holmes sends for Mr. Wilson", "Watson arrives far too late", "A boy brings a warning"],
      },
      paragraphs: [],
    },
    {
      id: "s13", number: 13, title: "Baker Street at ten", minutes: 3,
      ask: { question: "What does Holmes ask Watson to bring, in case of danger?", expected: "His army revolver.", proofLineId: "p2.l2" },
      moment: {
        steers: ["Merryweather goes home to cards", "Jones leads them elsewhere", "Mr. Wilson insists on joining"],
      },
      paragraphs: [],
    },
    {
      id: "s14", number: 14, title: "Two cabs", minutes: 3,
      ask: { question: "What kind of man is John Clay, according to Jones?", expected: "A very clever criminal, at the head of his trade.", proofLineId: "p3.l2" },
      moment: {
        steers: ["A watchman challenges them", "They find a crate open", "Jones drops the lantern"],
      },
      paragraphs: [],
    },
    {
      id: "s15", number: 15, title: "Among the crates", minutes: 3,
      ask: { question: "What does Mr. Merryweather say the thieves may be after?", expected: "The bank's French gold.", proofLineId: "p6.l1" },
      moment: {
        steers: ["Merryweather sneezes at wrong moment", "Footsteps come down the stairs", "Nobody comes until dawn"],
      },
      paragraphs: [],
    },
    {
      id: "s16", number: 16, title: "Waiting", minutes: 3,
      ask: { question: "How does the man get into the dark cellar?", expected: "Up through the floor, where a stone turns over and leaves a hole.", proofLineId: "p7.l2" },
      moment: {
        steers: ["Someone fires from below", "The lantern goes out", "A thief offers a bargain"],
      },
      paragraphs: [],
    },
    {
      id: "s17", number: 17, title: "The night's work", minutes: 3,
      ask: { question: "Why does Holmes say the League was set up?", expected: "To get Mr. Wilson out of the way for hours every day.", proofLineId: "p13.l1" },
      moment: {
        steers: ["Jones claims all the credit", "Mr. Wilson wants his wages", "A message comes from Jones"],
      },
      paragraphs: [],
    },
    {
      id: "s18", number: 18, title: "Every link", minutes: 3,
      ask: { question: "What did Holmes decide the assistant was doing in the cellar?", expected: "Digging a tunnel to another building.", proofLineId: "p2.l12" },
      moment: {
        steers: ["Wilson asks for another job", "Another strange client rings", "A letter comes from prison"],
      },
      paragraphs: [],
    },
  ],
}
