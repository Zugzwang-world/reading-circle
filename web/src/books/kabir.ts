// Four songs from Songs of Kabîr, translated by Rabindranath Tagore, assisted by Evelyn Underhill (1915).
// Free to use in India: Kabir lived in the fifteenth century; Tagore and Underhill both died in 1941, and Kshiti Mohan Sen,
// whose printed collection they worked from, in 1960. All are more than 60 years ago.
// Text and Underhill's introduction taken from Project Gutenberg eBook #6519: https://www.gutenberg.org/ebooks/6519
// The "original" line is the first line of the Hindi song, spelled as the book prints it.
import type { Book } from '../engine/types.js'

export const kabir: Book = {
  id: "kabir",
  title: "Songs of Kabir",
  author: "Kabir",
  translator: "Rabindranath Tagore, with Evelyn Underhill",
  year: "1915",
  kind: "scripture",
  part: true,
  language: "en-IN",
  hook: "A weaver sings about what is already near",
  blurb: "Short songs by Kabir, the weaver of Benares, in Rabindranath Tagore's English. The book has a hundred; the app holds four.",
  credit: { text: "From Songs of Kabîr, translated by Rabindranath Tagore (1915)", source: "Project Gutenberg eBook #6519", url: "https://www.gutenberg.org/ebooks/6519", licence: "Public domain" },
  names: ["Kabir", "Kaaba", "Kailash", "Sadhu", "Maya", "Yoga", "Tagore"],
  sections: [
    {
      id: "s1", number: 1, title: "Where do you look for me?", minutes: 1,
      moment: {
        verse: { ref: "Song I", original: ["mo ko kahân dhûnro bande"], phrases: [{ id: "f1", text: "O servant, where dost thou seek Me?" }, { id: "f2", text: "Lo! I am beside thee." }, { id: "f3", text: "I am neither in temple nor in mosque:" }, { id: "f4", text: "I am neither in Kaaba nor in Kailash:" }, { id: "f5", text: "Neither am I in rites and ceremonies, nor in Yoga and renunciation." }, { id: "f6", text: "If thou art a true seeker, thou shalt at once see Me:" }, { id: "f7", text: "thou shalt meet Me in a moment of time." }, { id: "f8", text: "Kabîr says, \"O Sadhu! God is the breath of all breath.\"" }], lineIds: ["p1.l1", "p1.l2", "p1.l3", "p1.l4", "p1.l5", "p1.l6"], ask: "When did you last look far away for something that was close by?" },
        views: [
          { id: "underhill-1", who: "Evelyn Underhill", when: "1915", sortYear: 1915, text: "Those who sought Him needed not to go far; for He awaited discovery everywhere, more accessible to \"the washerwoman and the carpenter\" than to the self-righteous holy man.", form: "quote", leansOn: ["f2", "f3", "f4", "f7"], source: { name: "Introduction to Songs of Kabîr, 1915 (Project Gutenberg eBook #6519)", url: "https://www.gutenberg.org/ebooks/6519" } },
        ],
      },
      paragraphs: [
        { id: "p1", lines: [
          { id: "p1.l1", text: "O servant, where dost thou seek Me?" },
          { id: "p1.l2", text: "Lo! I am beside thee." },
          { id: "p1.l3", text: "I am neither in temple nor in mosque: I am neither in Kaaba nor in Kailash:" },
          { id: "p1.l4", text: "Neither am I in rites and ceremonies, nor in Yoga and renunciation." },
          { id: "p1.l5", text: "If thou art a true seeker, thou shalt at once see Me: thou shalt meet Me in a moment of time." },
          { id: "p1.l6", text: "Kabîr says, \"O Sadhu! God is the breath of all breath.\"" },
        ] },
      ],
    },
    {
      id: "s2", number: 2, title: "Letting go, and what comes back", minutes: 1,
      moment: {
        verse: { ref: "Song V", original: ["avadhû, mâyâ tajî na jây"], phrases: [{ id: "f1", text: "Tell me, Brother, how can I renounce Maya?" }, { id: "f2", text: "When I gave up the tying of ribbons, still I tied my garment about me:" }, { id: "f3", text: "When I gave up tying my garment, still I covered my body in its folds." }, { id: "f4", text: "So, when I give up passion, I see that anger remains;" }, { id: "f5", text: "And when I renounce anger, greed is with me still;" }, { id: "f6", text: "And when greed is vanquished, pride and vainglory remain;" }, { id: "f7", text: "When the mind is detached and casts Maya away, still it clings to the letter." }, { id: "f8", text: "Kabîr says, \"Listen to me, dear Sadhu! the true path is rarely found.\"" }], lineIds: ["p1.l1", "p1.l2", "p1.l3", "p1.l4", "p1.l5", "p1.l6", "p1.l7", "p1.l8"], ask: "What did you once give up, and what quietly took its place?" },
      },
      paragraphs: [
        { id: "p1", lines: [
          { id: "p1.l1", text: "Tell me, Brother, how can I renounce Maya?" },
          { id: "p1.l2", text: "When I gave up the tying of ribbons, still I tied my garment about me:" },
          { id: "p1.l3", text: "When I gave up tying my garment, still I covered my body in its folds." },
          { id: "p1.l4", text: "So, when I give up passion, I see that anger remains;" },
          { id: "p1.l5", text: "And when I renounce anger, greed is with me still;" },
          { id: "p1.l6", text: "And when greed is vanquished, pride and vainglory remain;" },
          { id: "p1.l7", text: "When the mind is detached and casts Maya away, still it clings to the letter." },
          { id: "p1.l8", text: "Kabîr says, \"Listen to me, dear Sadhu! the true path is rarely found.\"" },
        ] },
      ],
    },
    {
      id: "s3", number: 3, title: "The musk and the deer", minutes: 1,
      moment: {
        verse: { ref: "Song VI", original: ["candâ jhalkai yahi ghat mâhîn"], phrases: [{ id: "f1", text: "The flower blooms for the fruit:" }, { id: "f2", text: "when the fruit comes, the flower withers." }, { id: "f3", text: "The musk is in the deer," }, { id: "f4", text: "but it seeks it not within itself:" }, { id: "f5", text: "it wanders in quest of grass." }], lineIds: ["p3.l1", "p3.l2"], ask: "What have you gone out looking for that you may have been carrying?" },
        views: [
          { id: "underhill-2", who: "Evelyn Underhill", when: "1915", sortYear: 1915, text: "She counts this among the songs which say that God is best found here and now, in ordinary bodily life. Whoever cannot find God at home, she writes, need not hope to by going farther afield.", form: "summary", leansOn: ["f3", "f4", "f5"], source: { name: "Introduction to Songs of Kabîr, 1915 (Project Gutenberg eBook #6519)", url: "https://www.gutenberg.org/ebooks/6519" } },
        ],
      },
      paragraphs: [
        { id: "p1", lines: [
          { id: "p1.l1", text: "The moon shines in my body, but my blind eyes cannot see it:" },
          { id: "p1.l2", text: "The moon is within me, and so is the sun." },
          { id: "p1.l3", text: "The unstruck drum of Eternity is sounded within me; but my deaf ears cannot hear it." },
        ] },
        { id: "p2", lines: [
          { id: "p2.l1", text: "So long as man clamours for the I and the Mine, his works are as naught:" },
          { id: "p2.l2", text: "When all love of the I and the Mine is dead, then the work of the Lord is done." },
          { id: "p2.l3", text: "For work has no other aim than the getting of knowledge:" },
          { id: "p2.l4", text: "When that comes, then work is put away." },
        ] },
        { id: "p3", lines: [
          { id: "p3.l1", text: "The flower blooms for the fruit: when the fruit comes, the flower withers." },
          { id: "p3.l2", text: "The musk is in the deer, but it seeks it not within itself: it wanders in quest of grass." },
        ] },
      ],
    },
    {
      id: "s4", number: 4, title: "With eyes open", minutes: 1,
      moment: {
        verse: { ref: "Song XLI", original: ["santo, sahaj samâdh bhalî"], phrases: [{ id: "f1", text: "I shut not my eyes," }, { id: "f2", text: "I close not my ears," }, { id: "f3", text: "I do not mortify my body;" }, { id: "f4", text: "I see with eyes open and smile," }, { id: "f5", text: "and behold His beauty everywhere:" }], lineIds: ["p1.l2", "p1.l3"], ask: "What do you notice on an ordinary day, when you really look?" },
        views: [
          { id: "underhill-3", who: "Evelyn Underhill", when: "1915", sortYear: 1915, text: "The \"simple union\" with Divine Reality which he perpetually extolled, as alike the duty and the joy of every soul, was independent both of ritual and of bodily austerities", form: "quote", leansOn: ["f1", "f2", "f3"], source: { name: "Introduction to Songs of Kabîr, 1915 (Project Gutenberg eBook #6519)", url: "https://www.gutenberg.org/ebooks/6519" } },
        ],
      },
      paragraphs: [
        { id: "p1", lines: [
          { id: "p1.l1", text: "O sadhu! the simple union is the best. Since the day when I met with my Lord, there has been no end to the sport of our love." },
          { id: "p1.l2", text: "I shut not my eyes, I close not my ears, I do not mortify my body;" },
          { id: "p1.l3", text: "I see with eyes open and smile, and behold His beauty everywhere:" },
          { id: "p1.l4", text: "I utter His Name, and whatever I see, it reminds me of Him; whatever I do., it becomes His worship." },
          { id: "p1.l5", text: "The rising and the setting are one to me; all contradictions are solved." },
          { id: "p1.l6", text: "Wherever I go, I move round Him," },
          { id: "p1.l7", text: "All I achieve is His service:" },
          { id: "p1.l8", text: "When I lie down, I lie prostrate at His feet." },
        ] },
        { id: "p2", lines: [
          { id: "p2.l1", text: "He is the only adorable one to me: I have none other." },
          { id: "p2.l2", text: "My tongue has left off impure words, it sings His glory day and night:" },
          { id: "p2.l3", text: "Whether I rise or sit down, I can never forget Him; for the rhythm of His music beats in my ears." },
          { id: "p2.l4", text: "Kabîr says: \"My heart is frenzied, and I disclose in my soul what is hidden. I am immersed in that one great bliss which transcends all pleasure and pain.\"" },
        ] },
      ],
    },
  ],
}
