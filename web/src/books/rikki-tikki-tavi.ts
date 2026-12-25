// "Rikki-Tikki-Tavi" by Rudyard Kipling, the whole story, with the verse that opens it, from The Jungle Book (1894).
// Free to use in India: Kipling died in 1936, more than 60 years ago.
// Text taken from Project Gutenberg eBook #236: https://www.gutenberg.org/ebooks/236
// One slip in that file is put right: a stray quotation mark after "It must be the head".
// Only the shape is here. The words are in long/rikki-tikki-tavi-text.ts, fetched when they are wanted.
import type { Book } from '../engine/types.js'

export const rikkiTikkiTavi: Book = {
  id: "rikki-tikki-tavi",
  title: "Rikki-Tikki-Tavi",
  author: "Rudyard Kipling",
  year: "1894",
  kind: "children",
  language: "en-IN",
  hook: "A mongoose who has to find out everything",
  blurb: "A flood washes a young mongoose into a garden where not everything in the grass is friendly. A story to read aloud, with something to draw after each part.",
  credit: { text: "From The Jungle Book (1894). One punctuation slip corrected.", source: "Project Gutenberg eBook #236", url: "https://www.gutenberg.org/ebooks/236", licence: "Public domain" },
  names: ["Rikki-tikki-tavi", "Rikki-tikki", "Teddy", "Nag", "Nagaina", "Darzee", "Chuchundra", "Karait", "Chua", "Segowlee"],
  sections: [
    {
      id: "s1", number: 1, title: "Run and find out", minutes: 3,
      ask: { question: "How does Rikki-tikki end up on the garden path?", expected: "A summer flood washes him out of his burrow.", proofLineId: "p5.l1" },
      moment: {
        draw: { ask: "Draw Rikki-tikki with his tail fluffed up like a bottle brush." },
      },
      paragraphs: [],
    },
    {
      id: "s2", number: 2, title: "Nose in the ink", minutes: 2,
      ask: { question: "Why does Teddy's father let Rikki-tikki stay with Teddy?", expected: "Teddy is safer with him than with a bloodhound to watch him.", proofLineId: "p8.l9" },
      moment: {
        draw: { ask: "Draw Rikki-tikki just after he has put his nose in the ink." },
      },
      paragraphs: [],
    },
    {
      id: "s3", number: 3, title: "Who is Nag?", minutes: 3,
      ask: { question: "Why are Darzee and his wife so unhappy?", expected: "Nag ate one of their babies.", proofLineId: "p5.l2" },
      moment: {
        draw: { ask: "Draw Darzee's nest: two big leaves stitched together, full of soft cotton." },
      },
      paragraphs: [],
    },
    {
      id: "s4", number: 4, title: "Behind you", minutes: 3,
      ask: { question: "Who was creeping up behind Rikki-tikki while Nag talked?", expected: "Nagaina, Nag's wife.", proofLineId: "p4.l2" },
      moment: {
        draw: { ask: "Draw Rikki-tikki sitting back on his tail like a little kangaroo." },
      },
      paragraphs: [],
    },
    {
      id: "s5", number: 5, title: "A voice in the dust", minutes: 3,
      ask: { question: "Why does Teddy's mother pick Rikki-tikki up and hug him?", expected: "He saved Teddy.", proofLineId: "p4.l3" },
      moment: {
        draw: { ask: "Draw Rikki-tikki rolling in a dust bath under the bushes." },
      },
      paragraphs: [],
    },
    {
      id: "s6", number: 6, title: "A walk at night", minutes: 3,
      ask: { question: "What does Rikki-tikki hear when he listens in the quiet house?", expected: "A snake's scales scratching on the brickwork.", proofLineId: "p12.l2" },
      moment: {
        draw: { ask: "Draw Chuchundra the muskrat creeping along beside the wall." },
      },
      paragraphs: [],
    },
    {
      id: "s7", number: 7, title: "In the moonlight", minutes: 3,
      ask: { question: "Why does Nagaina want the house emptied of people?", expected: "Then Rikki-tikki will have to go, and the garden will be theirs.", proofLineId: "p1.l1" },
      moment: {
        draw: { ask: "Draw the biggest water jar, the one that fills the bath." },
      },
      paragraphs: [],
    },
    {
      id: "s8", number: 8, title: "The water jar", minutes: 3,
      ask: { question: "Who woke up and helped Rikki-tikki in the fight with Nag?", expected: "The big man, Teddy's father.", proofLineId: "p2.l8" },
      moment: {
        draw: { ask: "Draw Darzee singing at the top of his voice." },
      },
      paragraphs: [],
    },
    {
      id: "s9", number: 9, title: "Stop singing, Darzee", minutes: 3,
      ask: { question: "How does Rikki-tikki plan to get Nagaina out of the way?", expected: "A bird will pretend its wing is broken, so that Nagaina chases it.", proofLineId: "p11.l2" },
      moment: {
        draw: { ask: "Draw Darzee's wife pretending that her wing is broken." },
      },
      paragraphs: [],
    },
    {
      id: "s10", number: 10, title: "Among the melons", minutes: 3,
      ask: { question: "Why does Darzee's wife call Rikki-tikki to come quickly?", expected: "Nagaina has gone to the veranda and means to kill.", proofLineId: "p6.l1" },
      moment: {
        draw: { ask: "Draw Rikki-tikki running to the house with an egg in his mouth." },
      },
      paragraphs: [],
    },
    {
      id: "s11", number: 11, title: "On the veranda", minutes: 3,
      ask: { question: "What makes Nagaina turn right away from the family?", expected: "The one egg she has left.", proofLineId: "p5.l1" },
      moment: {
        draw: { ask: "Draw the breakfast table on the veranda, with its tea-cups." },
      },
      paragraphs: [],
    },
    {
      id: "s12", number: 12, title: "Into the grass", minutes: 3,
      ask: { question: "Where does Rikki-tikki follow Nagaina at the end of the chase?", expected: "Down into her hole.", proofLineId: "p2.l6" },
      moment: {
        draw: { ask: "Draw Rikki-tikki curled up asleep in the grass." },
      },
      paragraphs: [],
    },
    {
      id: "s13", number: 13, title: "Ding-dong-tock", minutes: 2,
      ask: { question: "What does Teddy's mother say Rikki-tikki has done for them?", expected: "He saved their lives, and Teddy's.", proofLineId: "p3.l1" },
      moment: {
        draw: { ask: "Draw the birds in the garden all singing together." },
      },
      paragraphs: [],
    },
  ],
}
