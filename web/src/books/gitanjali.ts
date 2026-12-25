// Four songs from Gitanjali (Song Offerings), put into English prose by Rabindranath Tagore himself (1912).
// Free to use in India: Tagore died in 1941 and W. B. Yeats, who wrote the introduction, in 1939, both more than 60 years ago.
// Text and introduction taken from Project Gutenberg eBook #7164: https://www.gutenberg.org/ebooks/7164
// The Bengali beside each verse is Tagore's own, from Bengali Wikisource: https://bn.wikisource.org/wiki/গীতাঞ্জলি_(১৯১৩) poems ১২০ and ৩,
// https://bn.wikisource.org/wiki/নৈবেদ্য_(রবীন্দ্রনাথ_ঠাকুর)/৭২ and https://bn.wikisource.org/wiki/গীতিমাল্য_(রবীন্দ্রনাথ_ঠাকুর)/২৬
import type { Book } from '../engine/types.js'

export const gitanjali: Book = {
  id: "gitanjali",
  title: "Gitanjali",
  author: "Rabindranath Tagore",
  translator: "Rabindranath Tagore",
  year: "1912",
  kind: "scripture",
  part: true,
  language: "en-IN",
  hook: "Where the mind is without fear",
  blurb: "Song offerings that Tagore put into English himself, with a few lines of his Bengali beside them. The book has a hundred and three; the app holds four.",
  credit: { text: "From Gitanjali (Song Offerings) by Rabindranath Tagore (1912)", source: "Project Gutenberg eBook #7164", url: "https://www.gutenberg.org/ebooks/7164", licence: "Public domain" },
  names: ["Rabindranath Tagore", "Gitanjali", "Yeats"],
  sections: [
    {
      id: "s1", number: 1, title: "Where the tiller is", minutes: 1,
      moment: {
        verse: { ref: "Song 11", original: ["তিনি গেছেন যেথায় মাটি ভেঙে", "করচে চাষা চাষ,-"], phrases: [{ id: "f1", text: "He is there where the tiller is tilling the hard ground" }, { id: "f2", text: "and where the pathmaker is breaking stones." }, { id: "f3", text: "He is with them in sun and in shower," }, { id: "f4", text: "and his garment is covered with dust." }], lineIds: ["p2.l1", "p2.l2"], ask: "Whose work today did you walk past without looking?" },
      },
      paragraphs: [
        { id: "p1", lines: [
          { id: "p1.l1", text: "Leave this chanting and singing and telling of beads!" },
          { id: "p1.l2", text: "Whom dost thou worship in this lonely dark corner of a temple with doors all shut?" },
          { id: "p1.l3", text: "Open thine eyes and see thy God is not before thee!" },
        ] },
        { id: "p2", lines: [
          { id: "p2.l1", text: "He is there where the tiller is tilling the hard ground and where the pathmaker is breaking stones." },
          { id: "p2.l2", text: "He is with them in sun and in shower, and his garment is covered with dust." },
          { id: "p2.l3", text: "Put of thy holy mantle and even like him come down on the dusty soil!" },
        ] },
        { id: "p3", lines: [
          { id: "p3.l1", text: "Deliverance?" },
          { id: "p3.l2", text: "Where is this deliverance to be found?" },
          { id: "p3.l3", text: "Our master himself has joyfully taken upon him the bonds of creation; he is bound with us all for ever." },
        ] },
        { id: "p4", lines: [
          { id: "p4.l1", text: "Come out of thy meditations and leave aside thy flowers and incense!" },
          { id: "p4.l2", text: "What harm is there if thy clothes become tattered and stained?" },
          { id: "p4.l3", text: "Meet him and stand by him in toil and in sweat of thy brow." },
        ] },
      ],
    },
    {
      id: "s2", number: 2, title: "Without fear", minutes: 1,
      moment: {
        verse: { ref: "Song 35", original: ["চিত্ত যেথা ভয়শূন্য, উচ্চ যেথা শির,", "জ্ঞান যেথা মুক্ত, যেথা গৃহের প্রাচীর"], phrases: [{ id: "f1", text: "Where the mind is without fear and the head is held high;" }, { id: "f2", text: "Where knowledge is free;" }, { id: "f3", text: "Where the world has not been broken up into fragments by narrow domestic walls;" }, { id: "f4", text: "Where words come out from the depth of truth;" }, { id: "f5", text: "Where tireless striving stretches its arms towards perfection;" }, { id: "f6", text: "Where the clear stream of reason has not lost its way into the dreary desert sand of dead habit;" }, { id: "f7", text: "Where the mind is led forward by thee into ever-widening thought and action—" }, { id: "f8", text: "Into that heaven of freedom, my Father, let my country awake." }], lineIds: ["p1.l1", "p2.l1", "p3.l1", "p4.l1", "p5.l1", "p6.l1", "p7.l1", "p8.l1"], ask: "Which of these lines would you most like to be true where you live?" },
      },
      paragraphs: [
        { id: "p1", lines: [
          { id: "p1.l1", text: "Where the mind is without fear and the head is held high;" },
        ] },
        { id: "p2", lines: [
          { id: "p2.l1", text: "Where knowledge is free;" },
        ] },
        { id: "p3", lines: [
          { id: "p3.l1", text: "Where the world has not been broken up into fragments by narrow domestic walls;" },
        ] },
        { id: "p4", lines: [
          { id: "p4.l1", text: "Where words come out from the depth of truth;" },
        ] },
        { id: "p5", lines: [
          { id: "p5.l1", text: "Where tireless striving stretches its arms towards perfection;" },
        ] },
        { id: "p6", lines: [
          { id: "p6.l1", text: "Where the clear stream of reason has not lost its way into the dreary desert sand of dead habit;" },
        ] },
        { id: "p7", lines: [
          { id: "p7.l1", text: "Where the mind is led forward by thee into ever-widening thought and action—" },
        ] },
        { id: "p8", lines: [
          { id: "p8.l1", text: "Into that heaven of freedom, my Father, let my country awake." },
        ] },
      ],
    },
    {
      id: "s3", number: 3, title: "No door is shut", minutes: 1,
      moment: {
        verse: { ref: "Song 63", original: ["কত অজানারে জানাইলে তুমি,", "কত ঘরে দিলে ঠাঁই,", "দূরকে করিলে নিকট, বন্ধু,", "পরকে করিলে ভাই।"], phrases: [{ id: "f1", text: "Thou hast made me known to friends whom I knew not." }, { id: "f2", text: "Thou hast given me seats in homes not my own." }, { id: "f3", text: "Thou hast brought the distant near" }, { id: "f4", text: "and made a brother of the stranger." }], lineIds: ["p1.l1", "p1.l2", "p1.l3"], ask: "Who was once a stranger to you, and is not now?" },
      },
      paragraphs: [
        { id: "p1", lines: [
          { id: "p1.l1", text: "Thou hast made me known to friends whom I knew not." },
          { id: "p1.l2", text: "Thou hast given me seats in homes not my own." },
          { id: "p1.l3", text: "Thou hast brought the distant near and made a brother of the stranger." },
        ] },
        { id: "p2", lines: [
          { id: "p2.l1", text: "I am uneasy at heart when I have to leave my accustomed shelter; I forget that there abides the old in the new, and that there also thou abidest." },
        ] },
        { id: "p3", lines: [
          { id: "p3.l1", text: "Through birth and death, in this world or in others, wherever thou leadest me it is thou, the same, the one companion of my endless life who ever linkest my heart with bonds of joy to the unfamiliar." },
        ] },
        { id: "p4", lines: [
          { id: "p4.l1", text: "When one knows thee, then alien there is none, then no door is shut." },
          { id: "p4.l2", text: "Oh, grant me my prayer that I may never lose the bliss of the touch of the one in the play of many." },
        ] },
      ],
    },
    {
      id: "s4", number: 4, title: "The keys of my door", minutes: 1,
      moment: {
        verse: { ref: "Song 93", original: ["ফিরায়ে দিনু দ্বারের চাবি,", "রাখি না আর ঘরের দাবি,"], phrases: [{ id: "f1", text: "Here I give back the keys of my door—" }, { id: "f2", text: "and I give up all claims to my house." }, { id: "f3", text: "I only ask for last kind words from you." }, { id: "f4", text: "We were neighbours for long," }, { id: "f5", text: "but I received more than I could give." }], lineIds: ["p2.l1", "p2.l2", "p3.l1"], ask: "Where have you received more than you could give?" },
        views: [
          { id: "yeats-1", who: "W. B. Yeats", when: "1912", sortYear: 1912, text: "We would, if we might, find, as in this book, words full of courtesy.", form: "quote", leansOn: ["f1", "f2", "f3"], source: { name: "Introduction to Gitanjali, September 1912 (Project Gutenberg eBook #7164)", url: "https://www.gutenberg.org/ebooks/7164" } },
        ],
      },
      paragraphs: [
        { id: "p1", lines: [
          { id: "p1.l1", text: "I have got my leave." },
          { id: "p1.l2", text: "Bid me farewell, my brothers!" },
          { id: "p1.l3", text: "I bow to you all and take my departure." },
        ] },
        { id: "p2", lines: [
          { id: "p2.l1", text: "Here I give back the keys of my door—and I give up all claims to my house." },
          { id: "p2.l2", text: "I only ask for last kind words from you." },
        ] },
        { id: "p3", lines: [
          { id: "p3.l1", text: "We were neighbours for long, but I received more than I could give." },
          { id: "p3.l2", text: "Now the day has dawned and the lamp that lit my dark corner is out." },
          { id: "p3.l3", text: "A summons has come and I am ready for my journey." },
        ] },
      ],
    },
  ],
}
