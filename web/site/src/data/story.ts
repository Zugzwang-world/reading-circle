// The one book and the one reader the website follows. The book's words are copied from the app's own file of Tagore's
// "The Home-Coming" (Project Gutenberg 2518). Meera is invented, and every page that shows her says so.
export const home = {
  title: 'The Home-Coming', by: 'Rabindranath Tagore', section: 'The log', of: 'Section 1 of 7',
  page: [
    'Phatik Chakravorti was ringleader among the boys of the village. A new mischief got into his head. There was a heavy log lying on the mud-flat of the river waiting to be shaped into a mast for a boat. He decided that they should all work together to shift the log by main force from its place and roll it away.',
    'But just as the fun was about to begin, Makhan, Phatik’s younger brother, sauntered up, and sat down on the log in front of them all without a word. The boys were puzzled for a moment. He was pushed, rather timidly, by one of the boys and told to get up but he remained quite unconcerned.',
  ],
  question: 'What does Phatik tell the boys to do when his brother will not get off the log?',
  before: 'His fertile brain, however, rapidly seized upon a new manoeuvre…',
  line: 'He gave the word of command to roll the log and Makhan over together.',
  after: 'Makhan heard the order, and made it a point of honour to stick on.',
  /** What a reader may say, and what the app then says. The three verdicts are the app's own words. */
  answers: [
    { id: 'right', said: 'Roll the log, with his brother still on it!', verdict: 'Yes. The book bears you out.' },
    { id: 'not', said: 'He told them to go home.', verdict: 'Not quite. Look at this line again.' },
    { id: 'unsure', said: 'Something with the log, I think?', verdict: 'I’m not sure about this one. You compare it with the line.' },
  ],
} as const
