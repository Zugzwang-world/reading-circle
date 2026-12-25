// "The Tiger, the Brahman, and the Jackal", collected by Flora Annie Steel in the Punjab,
// from Indian Fairy Tales, edited by Joseph Jacobs (David Nutt, 1892). The whole tale.
// Free to use in India: Jacobs died in 1916 and Steel in 1929, both more than 60 years ago.
// Text taken from Project Gutenberg eBook #7128: https://www.gutenberg.org/ebooks/7128
import type { Book } from '../engine/types.js'

export const tigerBrahman: Book = {
  id: "tiger-brahman",
  title: "The Tiger, the Brahman, and the Jackal",
  author: "Joseph Jacobs",
  year: "1892",
  kind: "children",
  language: "en-IN",
  hook: "Would you open the tiger's cage?",
  blurb: "A kind man lets a tiger out of a trap, and the tiger wants dinner. An old Indian tale to read aloud, with something to draw after each part.",
  credit: { text: "From Indian Fairy Tales, edited by Joseph Jacobs (David Nutt, 1892)", source: "Project Gutenberg eBook #7128", url: "https://www.gutenberg.org/ebooks/7128", licence: "Public domain" },
  names: ["Brahman", "pipal"],
  characters: [
    { id: "tiger", name: "The tiger", who: "Caught in a trap, and very hungry" },
    { id: "brahman", name: "The Brahman", who: "A poor, kind man who passes by" },
  ],
  sections: [
    {
      id: "s1", number: 1, title: "The tiger in the trap", minutes: 2,
      ask: { question: "Why does the Brahman refuse to open the cage at first?", expected: "He thinks the tiger will eat him.", proofLineId: "p3.l1" },
      moment: {
        draw: { ask: "Draw the tiger the moment the cage door opens." },
      },
      paragraphs: [
        { id: "p1", lines: [
          { id: "p1.l1", text: "Once upon a time, a tiger was caught in a trap." },
          { id: "p1.l2", text: "He tried in vain to get out through the bars, and rolled and bit with rage and grief when he failed." },
        ] },
        { id: "p2", lines: [
          { id: "p2.l1", text: "By chance a poor Brahman came by." },
          { id: "p2.l2", text: "\"Let me out of this cage, oh pious one!\" cried the tiger." },
        ] },
        { id: "p3", lines: [
          { id: "p3.l1", text: "\"Nay, my friend,\" replied the Brahman mildly, \"you would probably eat me if I did.\"" },
        ] },
        { id: "p4", lines: [
          { id: "p4.l1", text: "\"Not at all!\" swore the tiger with many oaths; \"on the contrary, I should be for ever grateful, and serve you as a slave!\"" },
        ] },
        { id: "p5", lines: [
          { id: "p5.l1", text: "Now when the tiger sobbed and sighed and wept and swore, the pious Brahman's heart softened, and at last he consented to open the door of the cage." },
          { id: "p5.l2", text: "Out popped the tiger, and, seizing the poor man, cried, \"What a fool you are! What is to prevent my eating you now, for after being cooped up so long I am just terribly hungry!\"" },
        ] },
        { id: "p6", lines: [
          { id: "p6.l1", text: "In vain the Brahman pleaded for his life; the most he could gain was a promise to abide by the decision of the first three things he chose to question as to the justice of the tiger's action." },
        ] },
        { id: "p7", lines: [
          { id: "p7.l1", text: "So the Brahman first asked a pipal tree what it thought of the matter, but the pipal tree replied coldly, \"What have you to complain about? Don't I give shade and shelter to every one who passes by, and don't they in return tear down my branches to feed their cattle? Don't whimper--be a man!\"" },
        ] },
        { id: "p8", lines: [
          { id: "p8.l1", text: "Then the Brahman, sad at heart, went further afield till he saw a buffalo turning a well-wheel; but he fared no better from it, for it answered, \"You are a fool to expect gratitude! Look at me! Whilst I gave milk they fed me on cotton-seed and oil-cake, but now I am dry they yoke me here, and give me refuse as fodder!\"" },
        ] },
        { id: "p9", lines: [
          { id: "p9.l1", text: "The Brahman, still more sad, asked the road to give him its opinion." },
        ] },
        { id: "p10", lines: [
          { id: "p10.l1", text: "\"My dear sir,\" said the road, \"how foolish you are to expect anything else! Here am I, useful to everybody, yet all, rich and poor, great and small, trample on me as they go past, giving me nothing but the ashes of their pipes and the husks of their grain!\"" },
        ] },
      ],
    },
    {
      id: "s2", number: 2, title: "The muddled jackal", minutes: 2,
      ask: { question: "Where does the jackal want to go before he gives a judgment?", expected: "To the place where it all happened.", proofLineId: "p4.l1" },
      moment: {
        draw: { ask: "Draw the jackal listening, with the story going in at one ear and out at the other." },
      },
      paragraphs: [
        { id: "p1", lines: [
          { id: "p1.l1", text: "On this the Brahman turned back sorrowfully, and on the way he met a jackal, who called out, \"Why, what's the matter, Mr. Brahman? You look as miserable as a fish out of water!\"" },
        ] },
        { id: "p2", lines: [
          { id: "p2.l1", text: "The Brahman told him all that had occurred." },
          { id: "p2.l2", text: "\"How very confusing!\" said the jackal, when the recital was ended; \"would you mind telling me over again, for everything has got so mixed up?\"" },
        ] },
        { id: "p3", lines: [
          { id: "p3.l1", text: "The Brahman told it all over again, but the jackal shook his head in a distracted sort of way, and still could not understand." },
        ] },
        { id: "p4", lines: [
          { id: "p4.l1", text: "\"It's very odd,\" said he, sadly, \"but it all seems to go in at one ear and out at the other! I will go to the place where it all happened, and then perhaps I shall be able to give a judgment.\"" },
        ] },
        { id: "p5", lines: [
          { id: "p5.l1", text: "So they returned to the cage, by which the tiger was waiting for the Brahman, and sharpening his teeth and claws." },
        ] },
        { id: "p6", lines: [
          { id: "p6.l1", text: "\"You've been away a long time!\" growled the savage beast, \"but now let us begin our dinner.\"" },
        ] },
        { id: "p7", lines: [
          { id: "p7.l1", text: "\"Our dinner!\" thought the wretched Brahman, as his knees knocked together with fright; \"what a remarkably delicate way of putting it!\"" },
        ] },
        { id: "p8", lines: [
          { id: "p8.l1", text: "\"Give me five minutes, my lord!\" he pleaded, \"in order that I may explain matters to the jackal here, who is somewhat slow in his wits.\"" },
        ] },
        { id: "p9", lines: [
          { id: "p9.l1", text: "The tiger consented, and the Brahman began the whole story over again, not missing a single detail, and spinning as long a yarn as possible." },
        ] },
      ],
    },
    {
      id: "s3", number: 3, title: "Back in the cage", minutes: 2,
      ask: { question: "What does the tiger do when he loses patience with the jackal?", expected: "He jumps into the cage to show him.", proofLineId: "p16.l1" },
      moment: {
        draw: { ask: "Draw who is in the cage now, and who is outside." },
      },
      paragraphs: [
        { id: "p1", lines: [
          { id: "p1.l1", text: "\"Oh, my poor brain! oh, my poor brain!\" cried the jackal, wringing its paws." },
          { id: "p1.l2", text: "\"Let me see! how did it all begin? You were in the cage, and the tiger came walking by----\"" },
        ] },
        { id: "p2", lines: [
          { id: "p2.l1", text: "\"Pooh!\" interrupted the tiger, \"what a fool you are! I was in the cage.\"" },
        ] },
        { id: "p3", lines: [
          { id: "p3.l1", text: "\"Of course!\" cried the jackal, pretending to tremble with fright; \"yes! I was in the cage--no I wasn't--dear! dear! where are my wits? Let me see--the tiger was in the Brahman, and the cage came walking by----no, that's not it, either!" },
          { id: "p3.l2", text: "Well, don't mind me, but begin your dinner, for I shall never understand!\"" },
        ] },
        { id: "p4", lines: [
          { id: "p4.l1", text: "\"Yes, you shall!\" returned the tiger, in a rage at the jackal's stupidity; \"I'll make you understand! Look here--I am the tiger----\"" },
        ] },
        { id: "p5", lines: [
          { id: "p5.l1", text: "\"Yes, my lord!\"" },
        ] },
        { id: "p6", lines: [
          { id: "p6.l1", text: "\"And that is the Brahman----\"" },
        ] },
        { id: "p7", lines: [
          { id: "p7.l1", text: "\"Yes, my lord!\"" },
        ] },
        { id: "p8", lines: [
          { id: "p8.l1", text: "\"And that is the cage----\"" },
        ] },
        { id: "p9", lines: [
          { id: "p9.l1", text: "\"Yes, my lord!\"" },
        ] },
        { id: "p10", lines: [
          { id: "p10.l1", text: "\"And I was in the cage--do you understand?\"" },
        ] },
        { id: "p11", lines: [
          { id: "p11.l1", text: "\"Yes--no---- Please, my lord----\"" },
        ] },
        { id: "p12", lines: [
          { id: "p12.l1", text: "\"Well?\" cried the tiger impatiently." },
        ] },
        { id: "p13", lines: [
          { id: "p13.l1", text: "\"Please, my lord!--how did you get in?\"" },
        ] },
        { id: "p14", lines: [
          { id: "p14.l1", text: "\"How!--why in the usual way, of course!\"" },
        ] },
        { id: "p15", lines: [
          { id: "p15.l1", text: "\"Oh, dear me!--my head is beginning to whirl again! Please don't be angry, my lord, but what is the usual way?\"" },
        ] },
        { id: "p16", lines: [
          { id: "p16.l1", text: "At this the tiger lost patience, and, jumping into the cage, cried, \"This way! Now do you understand how it was?\"" },
        ] },
        { id: "p17", lines: [
          { id: "p17.l1", text: "\"Perfectly!\" grinned the jackal, as he dexterously shut the door, \"and if you will permit me to say so, I think matters will remain as they were!\"" },
        ] },
      ],
    },
  ],
}
