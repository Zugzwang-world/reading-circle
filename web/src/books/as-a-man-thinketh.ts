// Four pieces from As a Man Thinketh by James Allen (1903).
// Free to use in India: Allen died in 1912, more than 60 years ago.
// Text taken from Project Gutenberg eBook #4507: https://www.gutenberg.org/ebooks/4507
import type { Book } from '../engine/types.js'

export const asAManThinketh: Book = {
  id: "as-a-man-thinketh",
  title: "As a Man Thinketh",
  author: "James Allen",
  year: "1903",
  kind: "selfhelp",
  part: true,
  language: "en-IN",
  hook: "Your mind is a garden. What grows there?",
  blurb: "Four short pieces from a small book of 1903 about minding your own thoughts, with something to try after each. It says \"man\" throughout, as books did then. The full book has seven chapters.",
  credit: { text: "From As a Man Thinketh by James Allen (1903)", source: "Project Gutenberg eBook #4507", url: "https://www.gutenberg.org/ebooks/4507", licence: "Public domain" },
  names: ["James Allen", "Columbus", "Copernicus", "Buddha"],
  sections: [
    {
      id: "s1", number: 1, title: "The garden", minutes: 2,
      ask: { question: "What does Allen say happens to a mind that nobody looks after?", expected: "It still grows something, but what grows is weeds.", proofLineId: "p1.l2" },
      moment: {
        tries: [
          { id: "t1", text: "Write down one thought that kept coming back today.", lineId: "p1.l2" },
          { id: "t2", text: "Pick one worry to put down until breakfast.", lineId: "p2.l1" },
          { id: "t3", text: "Give ten minutes tonight to something you want more of.", lineId: "p2.l1" },
        ],
      },
      paragraphs: [
        { id: "p1", lines: [
          { id: "p1.l1", text: "MAN'S mind may be likened to a garden, which may be intelligently cultivated or allowed to run wild; but whether cultivated or neglected, it must, and will, bring forth." },
          { id: "p1.l2", text: "If no useful seeds are put into it, then an abundance of useless weed-seeds will fall therein, and will continue to produce their kind." },
        ] },
        { id: "p2", lines: [
          { id: "p2.l1", text: "Just as a gardener cultivates his plot, keeping it free from weeds, and growing the flowers and fruits which he requires, so may a man tend the garden of his mind, weeding out all the wrong, useless, and impure thoughts, and cultivating toward perfection the flowers and fruits of right, useful, and pure thoughts." },
          { id: "p2.l2", text: "By pursuing this process, a man sooner or later discovers that he is the master-gardener of his soul, the director of his life." },
          { id: "p2.l3", text: "He also reveals, within himself, the laws of thought, and understands, with ever-increasing accuracy, how the thought-forces and mind elements operate in the shaping of his character, circumstances, and destiny." },
        ] },
        { id: "p3", lines: [
          { id: "p3.l1", text: "Thought and character are one, and as character can only manifest and discover itself through environment and circumstance, the outer conditions of a person's life will always be found to be harmoniously related to his inner state." },
          { id: "p3.l2", text: "This does not mean that a man's circumstances at any given time are an indication of his entire character, but that those circumstances are so intimately connected with some vital thought-element within himself that, for the time being, they are indispensable to his development." },
        ] },
      ],
    },
    {
      id: "s2", number: 2, title: "One purpose", minutes: 2,
      ask: { question: "If you fail at your purpose again and again, what do you still gain?", expected: "Strength of character.", proofLineId: "p1.l6" },
      moment: {
        tries: [
          { id: "t1", text: "Say your one purpose for this month out loud, in one sentence.", lineId: "p1.l1" },
          { id: "t2", text: "Choose the dullest job on tomorrow's list and do it properly.", lineId: "p2.l1" },
          { id: "t3", text: "Go back for five minutes to something you gave up on.", lineId: "p3.l1" },
        ],
      },
      paragraphs: [
        { id: "p1", lines: [
          { id: "p1.l1", text: "A man should conceive of a legitimate purpose in his heart, and set out to accomplish it." },
          { id: "p1.l2", text: "He should make this purpose the centralizing point of his thoughts." },
          { id: "p1.l3", text: "It may take the form of a spiritual ideal, or it may be a worldly object, according to his nature at the time being; but whichever it is, he should steadily focus his thought-forces upon the object, which he has set before him." },
          { id: "p1.l4", text: "He should make this purpose his supreme duty, and should devote himself to its attainment, not allowing his thoughts to wander away into ephemeral fancies, longings, and imaginings." },
          { id: "p1.l5", text: "This is the royal road to self-control and true concentration of thought." },
          { id: "p1.l6", text: "Even if he fails again and again to accomplish his purpose (as he necessarily must until weakness is overcome), the strength of character gained will be the measure of his true success, and this will form a new starting-point for future power and triumph." },
        ] },
        { id: "p2", lines: [
          { id: "p2.l1", text: "Those who are not prepared for the apprehension of a great purpose should fix the thoughts upon the faultless performance of their duty, no matter how insignificant their task may appear." },
          { id: "p2.l2", text: "Only in this way can the thoughts be gathered and focussed, and resolution and energy be developed, which being done, there is nothing which may not be accomplished." },
        ] },
        { id: "p3", lines: [
          { id: "p3.l1", text: "The weakest soul, knowing its own weakness, and believing this truth that strength can only be developed by effort and practice, will, thus believing, at once begin to exert itself, and, adding effort to effort, patience to patience, and strength to strength, will never cease to develop, and will at last grow divinely strong." },
        ] },
        { id: "p4", lines: [
          { id: "p4.l1", text: "As the physically weak man can make himself strong by careful and patient training, so the man of weak thoughts can make them strong by exercising himself in right thinking." },
        ] },
      ],
    },
    {
      id: "s3", number: 3, title: "The dreamers", minutes: 2,
      ask: { question: "What does Allen say every great achievement was at first?", expected: "A dream.", proofLineId: "p7.l1" },
      moment: {
        tries: [
          { id: "t1", text: "Tell one person about something you hope to do.", lineId: "p4.l1" },
          { id: "t2", text: "Play the song that stirs something in you, and do nothing else while it plays.", lineId: "p4.l1" },
          { id: "t3", text: "Write the smallest first step of a big plan on a slip of paper.", lineId: "p7.l2" },
        ],
      },
      paragraphs: [
        { id: "p1", lines: [
          { id: "p1.l1", text: "THE dreamers are the saviours of the world." },
          { id: "p1.l2", text: "As the visible world is sustained by the invisible, so men, through all their trials and sins and sordid vocations, are nourished by the beautiful visions of their solitary dreamers." },
          { id: "p1.l3", text: "Humanity cannot forget its dreamers; it cannot let their ideals fade and die; it lives in them; it knows them as the realities which it shall one day see and know." },
        ] },
        { id: "p2", lines: [
          { id: "p2.l1", text: "Composer, sculptor, painter, poet, prophet, sage, these are the makers of the after-world, the architects of heaven." },
          { id: "p2.l2", text: "The world is beautiful because they have lived; without them, labouring humanity would perish." },
        ] },
        { id: "p3", lines: [
          { id: "p3.l1", text: "He who cherishes a beautiful vision, a lofty ideal in his heart, will one day realize it." },
          { id: "p3.l2", text: "Columbus cherished a vision of another world, and he discovered it; Copernicus fostered the vision of a multiplicity of worlds and a wider universe, and he revealed it; Buddha beheld the vision of a spiritual world of stainless beauty and perfect peace, and he entered into it." },
        ] },
        { id: "p4", lines: [
          { id: "p4.l1", text: "Cherish your visions; cherish your ideals; cherish the music that stirs in your heart, the beauty that forms in your mind, the loveliness that drapes your purest thoughts, for out of them will grow all delightful conditions, all, heavenly environment; of these, if you but remain true to them, your world will at last be built." },
        ] },
        { id: "p5", lines: [
          { id: "p5.l1", text: "To desire is to obtain; to aspire is to, achieve." },
          { id: "p5.l2", text: "Shall man's basest desires receive the fullest measure of gratification, and his purest aspirations starve for lack of sustenance?" },
          { id: "p5.l3", text: "Such is not the Law: such a condition of things can never obtain: \"ask and receive.\"" },
        ] },
        { id: "p6", lines: [
          { id: "p6.l1", text: "Dream lofty dreams, and as you dream, so shall you become." },
          { id: "p6.l2", text: "Your Vision is the promise of what you shall one day be; your Ideal is the prophecy of what you shall at last unveil." },
        ] },
        { id: "p7", lines: [
          { id: "p7.l1", text: "The greatest achievement was at first and for a time a dream." },
          { id: "p7.l2", text: "The oak sleeps in the acorn; the bird waits in the egg; and in the highest vision of the soul a waking angel stirs." },
          { id: "p7.l3", text: "Dreams are the seedlings of realities." },
        ] },
      ],
    },
    {
      id: "s4", number: 4, title: "Calm", minutes: 3,
      ask: { question: "Why does a trader who stays calm do better business?", expected: "People prefer to deal with someone steady.", proofLineId: "p1.l3" },
      moment: {
        tries: [
          { id: "t1", text: "Wait three slow breaths before one reply tomorrow.", lineId: "p1.l1" },
          { id: "t2", text: "Ask one person how their day went, and only listen.", lineId: "p2.l2" },
          { id: "t3", text: "Sit for two minutes with the phone in another room.", lineId: "p5.l4" },
        ],
      },
      paragraphs: [
        { id: "p1", lines: [
          { id: "p1.l1", text: "The calm man, having learned how to govern himself, knows how to adapt himself to others; and they, in turn, reverence his spiritual strength, and feel that they can learn of him and rely upon him." },
          { id: "p1.l2", text: "The more tranquil a man becomes, the greater is his success, his influence, his power for good." },
          { id: "p1.l3", text: "Even the ordinary trader will find his business prosperity increase as he develops a greater self-control and equanimity, for people will always prefer to deal with a man whose demeanour is strongly equable." },
        ] },
        { id: "p2", lines: [
          { id: "p2.l1", text: "The strong, calm man is always loved and revered." },
          { id: "p2.l2", text: "He is like a shade-giving tree in a thirsty land, or a sheltering rock in a storm." },
          { id: "p2.l3", text: "\"Who does not love a tranquil heart, a sweet-tempered, balanced life? It does not matter whether it rains or shines, or what changes come to those possessing these blessings, for they are always sweet, serene, and calm." },
          { id: "p2.l4", text: "That exquisite poise of character, which we call serenity is the last lesson of culture, the fruitage of the soul." },
          { id: "p2.l5", text: "It is precious as wisdom, more to be desired than gold--yea, than even fine gold. How insignificant mere money seeking looks in comparison with a serene life--a life that dwells in the ocean of Truth, beneath the waves, beyond the reach of tempests, in the Eternal Calm!" },
        ] },
        { id: "p3", lines: [
          { id: "p3.l1", text: "\"How many people we know who sour their lives, who ruin all that is sweet and beautiful by explosive tempers, who destroy their poise of character, and make bad blood!" },
          { id: "p3.l2", text: "It is a question whether the great majority of people do not ruin their lives and mar their happiness by lack of self-control." },
          { id: "p3.l3", text: "How few people we meet in life who are well balanced, who have that exquisite poise which is characteristic of the finished character!" },
        ] },
        { id: "p4", lines: [
          { id: "p4.l1", text: "Yes, humanity surges with uncontrolled passion, is tumultuous with ungoverned grief, is blown about by anxiety and doubt only the wise man, only he whose thoughts are controlled and purified, makes the winds and the storms of the soul obey him." },
        ] },
        { id: "p5", lines: [
          { id: "p5.l1", text: "Tempest-tossed souls, wherever ye may be, under whatsoever conditions ye may live, know this in the ocean of life the isles of Blessedness are smiling, and the sunny shore of your ideal awaits your coming." },
          { id: "p5.l2", text: "Keep your hand firmly upon the helm of thought." },
          { id: "p5.l3", text: "In the bark of your soul reclines the commanding Master; He does but sleep: wake Him." },
          { id: "p5.l4", text: "Self-control is strength; Right Thought is mastery; Calmness is power." },
          { id: "p5.l5", text: "Say unto your heart, \"Peace, be still!\"" },
        ] },
      ],
    },
  ],
}
