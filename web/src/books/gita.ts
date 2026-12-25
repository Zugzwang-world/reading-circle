// Five passages from the Bhagavadgîtâ, translated by Kâshinâth Trimbak Telang (Sacred Books of the East, volume 8, Oxford, 1882).
// Free to use in India: Telang died in 1893, more than 60 years ago.
// English from Wikisource: https://en.wikisource.org/wiki/Sacred_Books_of_the_East/Volume_8/1882/Bhagavadgîtâ_Translation
// Sections 4 and 5 are not on that page yet, so their English is from the scan of the same book: https://archive.org/details/bhagavadgtwi00tela
// There the names are spelled the way we write them now (Arjuna, not Arguna).
// Sanskrit from Sanskrit Wikisource: https://sa.wikisource.org/wiki/भगवद्गीता
// Every reading is by a named person, with its source. leansOn is our own view of which words each one rests on, not theirs.
import type { Book } from '../engine/types.js'

export const gita: Book = {
  id: "gita",
  title: "The Bhagavad Gita",
  author: "Traditionally Vyasa",
  translator: "Kashinath Trimbak Telang",
  year: "1882",
  kind: "scripture",
  language: "en-IN",
  hook: "An archer lowers his bow and asks why",
  blurb: "Before a battle, Arjuna asks Krishna what he should do. The app holds five short passages, with what readers from Shankara to Gandhi said about them. In the first three his name is spelled Arguna, as in 1882.",
  credit: { text: "From The Bhagavadgîtâ, translated by K. T. Telang (Sacred Books of the East, volume 8, 1882). Sections 4 and 5 from the Internet Archive scan.", source: "Wikisource", url: "https://en.wikisource.org/wiki/Sacred_Books_of_the_East/Volume_8/1882/Bhagavadgîtâ_Translation", licence: "Public domain" },
  names: ["Krishna", "Arjuna", "Arguna", "Kunti", "Bharata", "Pritha", "Vedas", "Bhagavad Gita", "Shankara", "Gandhi", "Gandiva", "Keshava", "Govinda", "Madhu", "Brahman"],
  characters: [
    { id: "arjuna", name: "Arjuna", who: "An archer who does not want to fight this battle" },
    { id: "krishna", name: "Krishna", who: "His charioteer, who answers him" },
  ],
  sections: [
    {
      id: "s1", number: 1, title: "The work and its fruit", minutes: 2,
      moment: {
        verse: { ref: "2.47", original: ["कर्मण्येवाधिकारस्ते मा फलेषु कदाचन ।", "मा कर्मफलहेतुर्भूर्मा ते सङ्गोऽस्त्वकर्मणि ॥"], phrases: [{ id: "f1", text: "Your business is" }, { id: "f2", text: "with action alone;" }, { id: "f3", text: "not by any means with fruit." }, { id: "f4", text: "Let not the fruit of action" }, { id: "f5", text: "be your motive (to action)." }, { id: "f6", text: "Let not your attachment" }, { id: "f7", text: "be (fixed) on inaction." }], lineIds: ["p1.l6", "p1.l7", "p1.l8"], ask: "What are you working at now whose result is not in your hands?" },
        views: [
          { id: "2.47-shankara", who: "Shankara", when: "8th century", sortYear: 800, text: "You are qualified for works alone, not for the path of knowledge. And then, while doing works, let there be no desire for the results of works under any circumstances whatever.", form: "quote", leansOn: ["f2", "f3"], source: { name: "Commentary on the Gita, translated by A. Mahadeva Sastri (Mysore, 1901)", url: "https://archive.org/details/bhagavadgitawith00maharich" } },
          { id: "2.47-thoreau", who: "Henry David Thoreau", when: "1849", sortYear: 1849, text: "He speaks of duty, but the duty of which he speaks, is it not an arbitrary one? When was it established? [...] But they who are unconcerned about the consequences of their actions, are not therefore unconcerned about their actions.", form: "quote", leansOn: ["f1", "f3"], source: { name: "A Week on the Concord and Merrimack Rivers, 'Monday'", url: "https://archive.org/details/weekonconcordme00thor" } },
          { id: "2.47-vivekananda", who: "Swami Vivekananda", when: "1896", sortYear: 1896, text: "Leave the fruits alone. Why care for results? If you wish to help a man, never think what that man's attitude should be towards you. If you want to do a great or a good work, do not trouble to think what the result will be.", form: "quote", leansOn: ["f3", "f4"], source: { name: "Karma-Yoga, 'Karma in its Effect on Character' (Complete Works, volume 1)", url: "https://en.wikisource.org/wiki/The_Complete_Works_of_Swami_Vivekananda/Volume_1/Karma-Yoga/Karma_in_its_Effect_on_Character" } },
          { id: "2.47-besant", who: "Annie Besant", when: "1906", sortYear: 1906, text: "...right action is not wrought by the wise for the immediate and apparent fruit of action; that right action ought always to be performed, even though inevitable failure waits to meet it", form: "quote", leansOn: ["f4", "f5", "f7"], source: { name: "Hints on the Study of the Bhagavad-Gita (lectures of December 1905)", url: "https://archive.org/details/dli.ministry.13963" } },
          { id: "2.47-tilak", who: "Bal Gangadhar Tilak", when: "1915", sortYear: 1915, text: "Tilak finds the whole path of action in this one verse. Its four parts complete each other: the work is yours, its fruit is not in your control, so don't work for the fruit, and don't use that as a reason to stop working.", form: "summary", leansOn: ["f2", "f3", "f5", "f7"], source: { name: "Gita Rahasya, commentary on 2.47", url: "https://jainqq.org/pagetext/Bhagvad_Gita_Rahasya_or_Karmayoga_Shastra_VOL_02/011090/327" } },
          { id: "2.47-aurobindo", who: "Sri Aurobindo", when: "1922", sortYear: 1922, text: "...nor is the right to the action and the rejection of claim to the fruit the great word of the Gita, but only a preliminary word governing the first state of the disciple when he begins ascending the hill of Yoga.", form: "quote", leansOn: ["f1", "f3"], source: { name: "Essays on the Gita, First Series, 'The Core of the Teaching' (first printed in Arya, 1916-1918)", url: "https://archive.org/details/in.ernet.dli.2015.505708" } },
          { id: "2.47-gandhi", who: "M. K. Gandhi", when: "1929", sortYear: 1929, text: "But renunciation of fruit in no way means indifference to the result. In regard to every action one must know the result that is expected to follow, the means thereto, and the capacity for it.", form: "quote", leansOn: ["f3"], source: { name: "Anasaktiyoga, introduction, in Mahadev Desai's English (The Gospel of Selfless Action)", url: "https://archive.org/details/gospelofselfless00gand" } },
        ],
      },
      paragraphs: [
        { id: "p1", lines: [
          { id: "p1.l1", text: "There is here, O descendant of Kuru! but one state of mind consisting in firm understanding." },
          { id: "p1.l2", text: "But the states of mind of those who have no firm understanding are many-branched and endless." },
          { id: "p1.l3", text: "The state of mind consisting in firm understanding regarding steady contemplation does not belong to those, O son of Prithâ! who are strongly attached to (worldly) pleasures and power, and whose minds are drawn away by that flowery talk which is full of (ordinances of) specific acts for the attainment of (those) pleasures and (that) power, and which promises birth as the fruit of acts—(that flowery talk) which those unwise ones utter, who are enamoured of Vedic words, who say there is nothing else, who are full of desires, and whose goal is heaven." },
          { id: "p1.l4", text: "The Vedas (merely) relate to the effects of the three qualities; do you, O Arguna! rise above those effects of the three qualities, and be free from the pairs of opposites, always preserve courage, be free from anxiety for new acquisitions or protection of old acquisitions, and be self-controlled." },
          { id: "p1.l5", text: "To the instructed Brâhmana, there is in all the Vedas as much utility as in a reservoir of water into which waters flow from all sides." },
          { id: "p1.l6", text: "Your business is with action alone; not by any means with fruit." },
          { id: "p1.l7", text: "Let not the fruit of action be your motive (to action)." },
          { id: "p1.l8", text: "Let not your attachment be (fixed) on inaction." },
        ] },
      ],
    },
    {
      id: "s2", number: 2, title: "How a mind comes undone", minutes: 2,
      moment: {
        verse: { ref: "2.62 and 2.63", original: ["ध्यायतो विषयान्पुंसः सङ्गस्तेषूपजायते ।", "सङ्गात्संजायते कामः कामात्क्रोधोऽभिजायते ॥", "क्रोधाद्भवति संमोहः संमोहात्स्मृतिविभ्रमः ।", "स्मृतिभ्रंशाद्बुद्धिनाशो बुद्धिनाशात्प्रणश्यति ॥"], phrases: [{ id: "f1", text: "The man who ponders over objects of sense" }, { id: "f2", text: "forms an attachment to them;" }, { id: "f3", text: "from (that) attachment is produced desire;" }, { id: "f4", text: "and from desire anger is produced;" }, { id: "f5", text: "from anger results want of discrimination;" }, { id: "f6", text: "from want of discrimination, confusion of the memory;" }, { id: "f7", text: "from confusion of the memory, loss of reason;" }, { id: "f8", text: "and in consequence of loss of reason" }, { id: "f9", text: "he is utterly ruined." }], lineIds: ["p1.l8"], ask: "Where in this chain have you once caught yourself?" },
        views: [
          { id: "2.62-shankara", who: "Shankara", when: "8th century", sortYear: 800, text: "Man is man only so long as his antah-karana is competent to discriminate between right and wrong. When it is unable to do so, the man is utterly ruined.", form: "quote", leansOn: ["f8", "f9"], source: { name: "Commentary on the Gita, translated by A. Mahadeva Sastri (Mysore, 1901)", url: "https://archive.org/details/bhagavadgitawith00maharich" } },
          { id: "2.62-ramanuja", who: "Ramanuja", when: "11th to 12th century", sortYear: 1100, text: "To him whose cravings for sense-objects linger, the effort to conquer the senses, without entering his mind into Me, is frustrated, inasmuch as (without My help), the reminiscences of past sins keep his mind preying on sense-objects.", form: "quote", leansOn: ["f1", "f2"], source: { name: "Commentary on the Gita, translated by A. Govindacharya (Madras, 1898)", url: "https://archive.org/details/gita-bhasya" } },
          { id: "2.62-arnold", who: "Edwin Arnold", when: "1885", sortYear: 1885, text: "Desire flames to fierce passion, passion breeds\nRecklessness; then the memory—all betrayed—\nLets noble purpose go, and saps the mind,\nTill purpose, mind, and man are all undone.", form: "quote", leansOn: ["f5", "f6", "f9"], source: { name: "The Song Celestial, chapter 2 (English verse)", url: "https://www.gutenberg.org/cache/epub/2388/pg2388-images.html" } },
          { id: "2.62-besant", who: "Annie Besant", when: "1906", sortYear: 1906, text: "And if desire had not a part to play in human evolution, then should we have been born into a world which was a desert, where there was no object to attract, where there was nothing to allure.", form: "quote", leansOn: ["f1", "f3"], source: { name: "Hints on the Study of the Bhagavad-Gita (lectures of December 1905)", url: "https://archive.org/details/hintsonstudybha00besagoog" } },
          { id: "2.62-gandhi", who: "M. K. Gandhi", when: "1929", sortYear: 1929, text: "Craving cannot but lead to resentment, for it is unending and unsatisfied.", form: "quote", leansOn: ["f4"], source: { name: "Anasaktiyoga, note on 2.62, in Mahadev Desai's English (The Gospel of Selfless Action)", url: "https://archive.org/details/gospelofselfless00gand" } },
        ],
      },
      paragraphs: [
        { id: "p1", lines: [
          { id: "p1.l1", text: "His mind is steady, who, being without attachments anywhere, feels no exultation and no aversion on encountering the various agreeable and disagreeable (things of this world)." },
          { id: "p1.l2", text: "A man's mind is steady, when he withdraws his senses from (all) objects of sense, as the tortoise (withdraws) its limbs from all sides." },
          { id: "p1.l3", text: "Objects of sense draw back from a person who is abstinent; not so the taste (for those objects)." },
          { id: "p1.l4", text: "But even the taste departs from him, when he has seen the Supreme." },
          { id: "p1.l5", text: "The boisterous senses, O son of Kuntî! carry away by force the mind even of a wise man, who exerts himself (for final emancipation)." },
          { id: "p1.l6", text: "Restraining them all, a man should remain engaged in devotion, making me his only resort." },
          { id: "p1.l7", text: "For his mind is steady whose senses are under his control." },
          { id: "p1.l8", text: "The man who ponders over objects of sense forms an attachment to them; from (that) attachment is produced desire; and from desire anger is produced; from anger results want of discrimination; from want of discrimination, confusion of the memory; from confusion of the memory, loss of reason; and in consequence of loss of reason he is utterly ruined." },
          { id: "p1.l9", text: "But the self-restrained man who moves among objects with senses under the control of his own self, and free from affection and aversion, obtains tranquillity." },
          { id: "p1.l10", text: "When there is tranquillity, all his miseries are destroyed, for the mind of him whose heart is tranquil soon becomes steady." },
          { id: "p1.l11", text: "He who is not self-restrained has no steadiness of mind; nor has he who is not self-restrained perseverance in the pursuit of self-knowledge; there is no tranquillity for him who does not persevere in the pursuit of self-knowledge; and whence can there be happiness for one who is not tranquil?" },
          { id: "p1.l12", text: "For the heart which follows the rambling senses leads away his judgment, as the wind leads a boat astray upon the waters." },
        ] },
      ],
    },
    {
      id: "s3", number: 3, title: "Then act as you like", minutes: 1,
      moment: {
        verse: { ref: "18.63", original: ["इति ते ज्ञानमाख्यातं गुह्याद्‌गुह्यतरं मया ।", "विमृश्यैतदशेषेण यथेच्छसि तथा कुरु ॥"], phrases: [{ id: "f1", text: "Thus have I declared to you" }, { id: "f2", text: "the knowledge" }, { id: "f3", text: "more mysterious than any mystery." }, { id: "f4", text: "Ponder over it thoroughly," }, { id: "f5", text: "and then act as you like." }], lineIds: ["p1.l10", "p1.l11"], ask: "When did someone tell you all they knew, and then leave the choice to you?" },
        views: [
          { id: "18.63-shankara", who: "Shankara", when: "8th century", sortYear: 800, text: "Shankara says what must be thought over is the whole teaching, everything taught so far. Three verses later he argues that it leads to one place: letting go of all works, because only knowledge of the Self brings the highest good.", form: "summary", leansOn: ["f2", "f4"], source: { name: "Commentary on the Gita, translated by A. Mahadeva Sastri (Mysore, 1901)", url: "https://archive.org/details/bhagavadgitawith00maharich" } },
          { id: "18.63-ramanuja", who: "Ramanuja", when: "11th to 12th century", sortYear: 1100, text: "Examine them all well and then act as may harmonize with thy wish; i.e., use thy choice and elect any of them, Karma-Yoga, Jnana-Yoga or Bhakti-Yoga.", form: "quote", leansOn: ["f4", "f5"], source: { name: "Commentary on the Gita, translated by A. Govindacharya (Madras, 1898)", url: "https://archive.org/details/gita-bhasya" } },
          { id: "18.63-tilak", who: "Bal Gangadhar Tilak", when: "1915", sortYear: 1915, text: "Tilak says the meaning of these words is very deep. They fit someone who has already understood. Once the mind is even and free of wrong desire, whatever that person freely chooses will be right. After understanding, he stresses, and not before.", form: "summary", leansOn: ["f4", "f5"], source: { name: "Gita Rahasya (Marathi, 1915), read in B. S. Sukthankar's English translation (Poona, 1936)", url: "https://jainqq.org/pagetext/Bhagvad_Gita_Rahasya_or_Karmayoga_Shastra_VOL_02/011090/635" } },
          { id: "18.63-aurobindo", who: "Sri Aurobindo", when: "1928", sortYear: 1928, text: "...our freedom only a shadow, suggestion or glimpse while we are ignorant, but when we know him and ourselves a prolongation and effective channel of his immortal freedom.", form: "quote", leansOn: ["f5"], source: { name: "Essays on the Gita, Second Series, \"The Supreme Secret\"", url: "https://search.motherandsriaurobindo.in/_StaticContent/SriAurobindoAshram/-09%20E-Library/-01%20Works%20of%20Sri%20Aurobindo/-01%20English/-03_CWSA/-19_Essays%20On%20The%20Gita/-46_The%20Supreme%20Secret.htm" } },
          { id: "18.63-vinoba", who: "Vinoba Bhave", when: "1932", sortYear: 1932, text: "Vinoba says Arjuna is given complete freedom here, and calls this unique to the Gita. Then, out of compassion, the Lord takes it back and asks Arjuna to give up his own will. For Vinoba, the fullest freedom is feeling you need none.", form: "summary", leansOn: ["f5"], source: { name: "Talks on the Gita, chapter 18, section 108", url: "https://mkgandhi.org/talksongita/chap18.php" } },
          { id: "18.63-purohit", who: "Shri Purohit Swami", when: "1935", sortYear: 1935, text: "Having thought over it, thou art free to act as thou wilt.", form: "quote", leansOn: ["f4", "f5"], source: { name: "The Geeta: The Gospel of the Lord Shri Krishna (London, 1935)", url: "https://archive.org/details/dli.ministry.13364" } },
        ],
      },
      paragraphs: [
        { id: "p1", lines: [
          { id: "p1.l1", text: "Even performing all actions, always depending on me, he, through my favour, obtains the imperishable and eternal seat." },
          { id: "p1.l2", text: "Dedicating in thought all actions to me, be constantly given up to me, (placing) your thoughts on me, through recourse to mental abstraction." },
          { id: "p1.l3", text: "(Placing) your thoughts on me, you will cross over all difficulties by my favour." },
          { id: "p1.l4", text: "But if you will not listen through egotism, you will be ruined." },
          { id: "p1.l5", text: "If entertaining egotism, you think that you may not fight, vain, indeed, is that resolution of yours." },
          { id: "p1.l6", text: "Nature will constrain you." },
          { id: "p1.l7", text: "That, O son of Kuntî! which through delusion you do not wish to do, you will do involuntarily, tied down by your own duty, flowing from your nature." },
          { id: "p1.l8", text: "The lord, O Arguna! is seated in the region of the heart of all beings, turning round all beings (as though) mounted on a machine, by his delusion." },
          { id: "p1.l9", text: "With him, O descendant of Bharata! seek shelter in every way; by his favour you will obtain the highest tranquillity, the eternal seat." },
          { id: "p1.l10", text: "Thus have I declared to you the knowledge more mysterious than any mystery." },
          { id: "p1.l11", text: "Ponder over it thoroughly, and then act as you like." },
        ] },
      ],
    },
    {
      id: "s4", number: 4, title: "Back at the start: the bow slips", minutes: 2,
      moment: {
        verse: { ref: "1.28 to 1.30", original: ["दृष्ट्वेमं स्वजनं कृष्ण युयुत्सुं समुपस्थितम् ॥", "सीदन्ति मम गात्राणि मुखं च परिशुष्यति ।", "वेपथुश्च शरीरे मे रोमहर्षश्च जायते ॥", "गाण्डीवं स्रंसते हस्तात्त्वक्चैव परिदह्यते ।", "न च शक्नोम्यवस्थातुं भ्रमतीव च मे मनः ॥"], phrases: [{ id: "f1", text: "Arjuna said: Seeing these kinsmen, O Krishna!" }, { id: "f2", text: "standing (here) desirous to engage in battle," }, { id: "f3", text: "my limbs droop down; my mouth is quite dried up;" }, { id: "f4", text: "a tremor comes on my body; and my hairs stand on end;" }, { id: "f5", text: "the Gandiva (bow) slips from my hand;" }, { id: "f6", text: "my skin burns intensely." }, { id: "f7", text: "I am unable, too, to stand up;" }, { id: "f8", text: "my mind whirls round, as it were; O Keshava!" }], lineIds: ["p2.l1", "p2.l2"], ask: "When did you last freeze at something you had prepared for all along?" },
        views: [
          { id: "1.28-judge", who: "William Q. Judge", when: "1887", sortYear: 1887, text: "Who is the sufferer from this despondency? It is our false personality [...] as distinguished from Krishna, the higher self, which is oppressed by the immediate resistance offered by all the lower part of our nature", form: "quote", leansOn: ["f3", "f8"], source: { name: "Notes on the Bhagavad-Gita, chapter 1 (first printed in his magazine The Path)", url: "https://archive.org/details/notesonbhagavad00judggoog" } },
          { id: "1.28-vivekananda", who: "Swami Vivekananda", when: "1900", sortYear: 1900, text: "He has become like an animal, like a baby, just letting his heart carry away his brain, making a fool of himself and trying to cover his weakness with the flowery names of \"love\" and so on.", form: "quote", leansOn: ["f1"], source: { name: "The Gita II, lecture in San Francisco, 28 May 1900 (Complete Works, volume 1)", url: "https://en.wikisource.org/wiki/The_Complete_Works_of_Swami_Vivekananda/Volume_1/Lectures_And_Discourses/The_Gita_II" } },
          { id: "1.28-besant", who: "Annie Besant", when: "1906", sortYear: 1906, text: "Nay, with true prevision, he saw the heavy burden of misery awaiting conqueror as well as conquered, the shadow of the coming day, when in the empty court, he would seek in vain for the faces of his beloved kinsmen, the playfellows of the dear childish days", form: "quote", leansOn: ["f1"], source: { name: "Hints on the Study of the Bhagavad-Gita (lectures of December 1905)", url: "https://archive.org/details/dli.ministry.13963" } },
          { id: "1.28-aurobindo", who: "Sri Aurobindo", when: "1922", sortYear: 1922, text: "It is the sensational, emotional and moral revolt of the man hitherto satisfied with action and its current standards who finds himself cast by them into a hideous chaos where they are in violent conflict with each other and with themselves and there is no moral standing-ground left", form: "quote", leansOn: ["f7", "f8"], source: { name: "Essays on the Gita, First Series, 'The Human Disciple' (first printed in Arya, 1916-1918)", url: "https://archive.org/details/in.ernet.dli.2015.505708" } },
          { id: "1.28-vinoba", who: "Vinoba Bhave", when: "1932", sortYear: 1932, text: "Vinoba says Arjuna had not turned against violence. These were his own people, and attachment clouded his sense of duty. He compares him to a judge who doubts the death sentence only when his own son stands in the dock.", form: "summary", leansOn: ["f1"], source: { name: "Talks on the Gita, talk 1", url: "https://www.mkgandhi.org/talksongita/chap01.php" } },
        ],
      },
      paragraphs: [
        { id: "p1", lines: [
          { id: "p1.l1", text: "There the son of Pritha saw in both armies, fathers and grandfathers, preceptors, maternal uncles, brothers, sons, grandsons, companions, fathers-in-law, as well as friends." },
          { id: "p1.l2", text: "And seeing all those kinsmen standing (there), the son of Kunti was overcome by excessive pity, and spake thus despondingly." },
        ] },
        { id: "p2", lines: [
          { id: "p2.l1", text: "Arjuna said: Seeing these kinsmen, O Krishna! standing (here) desirous to engage in battle, my limbs droop down; my mouth is quite dried up; a tremor comes on my body; and my hairs stand on end; the Gandiva (bow) slips from my hand; my skin burns intensely." },
          { id: "p2.l2", text: "I am unable, too, to stand up; my mind whirls round, as it were; O Keshava!" },
          { id: "p2.l3", text: "I see adverse omens; and I do not perceive any good (to accrue) after killing (my) kinsmen in the battle." },
          { id: "p2.l4", text: "I do not wish for victory, O Krishna! nor sovereignty, nor pleasures: what is sovereignty to us, O Govinda! what enjoyments, and even life?" },
          { id: "p2.l5", text: "Even those, for whose sake we desire sovereignty, enjoyments, and pleasures, are standing here for battle, abandoning life and wealth—preceptors, fathers, sons as well as grandfathers, maternal uncles, fathers-in-law, grandsons, brothers-in-law, as also (other) relatives." },
          { id: "p2.l6", text: "These I do not wish to kill, though they kill (me), O destroyer of Madhu! even for the sake of sovereignty over the three worlds, how much less then for this earth (alone)?" },
        ] },
      ],
    },
    {
      id: "s5", number: 5, title: "A mind like the wind", minutes: 2,
      moment: {
        verse: { ref: "6.34 and 6.35", original: ["चञ्चलं हि मनः कृष्ण प्रमाथि बलवद्‌दृढम् ।", "तस्याहं निग्रहं मन्ये वायोरिव सुदुष्करम् ॥", "असंशयं महाबाहो मनो दुर्निग्रहं चलम् ।", "अभ्यासेन तु कौन्तेय वैराग्येण च गृह्यते ॥"], phrases: [{ id: "f1", text: "For, O Krishna! the mind is fickle," }, { id: "f2", text: "boisterous, strong, and obstinate;" }, { id: "f3", text: "and I think that to restrain it" }, { id: "f4", text: "is as difficult as (to restrain) the wind." }, { id: "f5", text: "The Deity said: Doubtless, O you of mighty arms!" }, { id: "f6", text: "the mind is difficult to restrain, and fickle." }, { id: "f7", text: "Still, O son of Kunti! it may be restrained" }, { id: "f8", text: "by constant practice" }, { id: "f9", text: "and by indifference (to worldly objects)." }], lineIds: ["p1.l3", "p2.l1", "p2.l2"], ask: "What pulls your mind away fastest, and what brings it back?" },
        views: [
          { id: "6.34-shankara", who: "Shankara", when: "8th century", sortYear: 800, text: "'Practice' consists in constantly repeating the same idea or thought regarding some one object of thought. 'Indifference' means freedom from desire for any pleasures seen or unseen, attained through a constant perception of evil in them.", form: "quote", leansOn: ["f8", "f9"], source: { name: "Commentary on the Gita, translated by A. Mahadeva Sastri (Mysore, 1901)", url: "https://archive.org/details/bhagavadgitawith00maharich" } },
          { id: "6.34-hastings", who: "Warren Hastings", when: "1784", sortYear: 1784, text: "...even the most studious men of our hemisphere will find it difficult so to restrain their attention but that it will wander to some object of present sense or recollection; and even the buzzing of a fly will sometimes have the power to disturb it.", form: "quote", leansOn: ["f6"], source: { name: "Letter printed at the front of Charles Wilkins's The Bhagvat-Geeta (London, 1785)", url: "https://archive.org/details/in.ernet.dli.2015.195577" } },
          { id: "6.34-arnold", who: "Edwin Arnold", when: "1885", sortYear: 1885, text: "It were all one, I think,\nTo hold the wayward wind, as tame man's heart.\n[...]\nYet may it grow restrained by habit, Prince!\nBy wont of self-command.", form: "quote", leansOn: ["f4", "f8"], source: { name: "The Song Celestial", url: "https://www.gutenberg.org/files/2388/2388-h/2388-h.htm" } },
          { id: "6.34-vivekananda", who: "Swami Vivekananda", when: "1896", sortYear: 1896, text: "It is very hard at first to compel the mind to think of the Lord always, but with every new effort the power to do so grows stronger in us.", form: "quote", leansOn: ["f6", "f8"], source: { name: "Bhakti-Yoga, \"The Method and the Means\"", url: "https://en.wikisource.org/wiki/The_Complete_Works_of_Swami_Vivekananda/Volume_3/Bhakti-Yoga/The_Method_and_the_Means" } },
          { id: "6.34-besant", who: "Annie Besant", when: "1906", sortYear: 1906, text: "No progress is possible except by the going out of the mind, and this restless activity of the mind is necessary for evolution, necessary to carry the man on to a stage whence he can begin to work for equanimity.", form: "quote", leansOn: ["f1"], source: { name: "Hints on the Study of the Bhagavad-Gita (Benares, 1906)", url: "https://archive.org/details/dli.ministry.13963" } },
          { id: "6.34-vinoba", who: "Vinoba Bhave", when: "1932", sortYear: 1932, text: "Vinoba compares the two aids to farming. Dispassion is pulling up weeds. Practice is sowing seeds: turning good thoughts over in the mind again and again. One takes away and the other builds, and he asks for both.", form: "summary", leansOn: ["f8", "f9"], source: { name: "Talks on the Gita, chapter 6, section 31", url: "https://mkgandhi.org/talksongita/chap06.php" } },
        ],
      },
      paragraphs: [
        { id: "p1", lines: [
          { id: "p1.l1", text: "Arjuna said: I cannot see, O destroyer of Madhu!" },
          { id: "p1.l2", text: "(how) the sustained existence (is to be secured) of this devotion by means of equanimity which you have declared—in consequence of fickleness." },
          { id: "p1.l3", text: "For, O Krishna! the mind is fickle, boisterous, strong, and obstinate; and I think that to restrain it is as difficult as (to restrain) the wind." },
        ] },
        { id: "p2", lines: [
          { id: "p2.l1", text: "The Deity said: Doubtless, O you of mighty arms! the mind is difficult to restrain, and fickle." },
          { id: "p2.l2", text: "Still, O son of Kunti! it may be restrained by constant practice and by indifference (to worldly objects)." },
          { id: "p2.l3", text: "It is my belief, that devotion is hard to obtain for one who does not restrain his self." },
          { id: "p2.l4", text: "But by one who is self-restrained and assiduous, it can be obtained through (proper) expedients." },
        ] },
        { id: "p3", lines: [
          { id: "p3.l1", text: "Arjuna said: What is the end of him, O Krishna! who does not attain the consummation of his devotion, being not assiduous and having a mind shaken off from devotion, (though) full of faith?" },
          { id: "p3.l2", text: "Does he, fallen from both (paths), go to ruin like a broken cloud, being, O you of mighty arms! without support, and deluded on the path (leading) to the Brahman?" },
          { id: "p3.l3", text: "Be pleased, O Krishna! to entirely destroy this doubt of mine, for none else than you can destroy this doubt." },
        ] },
        { id: "p4", lines: [
          { id: "p4.l1", text: "The Deity said: O son of Pritha! neither in this world nor the next, is ruin for him; for, O dear friend! none who performs good (deeds) comes to an evil end." },
        ] },
      ],
    },
  ],
}
