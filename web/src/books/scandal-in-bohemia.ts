// The opening of "A Scandal in Bohemia" by Arthur Conan Doyle (The Strand Magazine, 1891),
// from The Adventures of Sherlock Holmes (1892). It stops where the visitor is asked his name.
// Free to use in India: Conan Doyle died in 1930, more than 60 years ago.
// Text taken from Project Gutenberg eBook #1661: https://www.gutenberg.org/ebooks/1661
import type { Book } from '../engine/types.js'

export const scandalInBohemia: Book = {
  id: "scandal-in-bohemia",
  title: "A Scandal in Bohemia",
  author: "Arthur Conan Doyle",
  year: "1891",
  kind: "novel",
  part: true,
  language: "en-IN",
  hook: "A masked man is on the stairs",
  blurb: "An unsigned note says a masked visitor will call at a quarter to eight. The app holds the opening of the story, up to the moment he walks in.",
  credit: { text: "From The Adventures of Sherlock Holmes (1892)", source: "Project Gutenberg eBook #1661", url: "https://www.gutenberg.org/ebooks/1661", licence: "Public domain" },
  teller: "man",
  names: ["Sherlock Holmes", "Holmes", "Watson", "Irene Adler", "Baker Street", "Mary Jane", "Bohemia", "Trepoff", "Odessa", "Trincomalee", "Atkinson", "Egria", "Carlsbad", "Wallenstein", "Boswell"],
  characters: [
    { id: "holmes", name: "Sherlock Holmes", who: "A detective who trusts reason and little else" },
    { id: "watson", name: "Dr. Watson", who: "His friend, newly married, who tells the story" },
    { id: "irene", name: "Irene Adler", who: "To Holmes, always the woman" },
  ],
  sections: [
    {
      id: "s1", number: 1, title: "The woman", minutes: 3,
      ask: { question: "Why had Watson and Holmes not seen much of each other lately?", expected: "Watson had got married, and they had drifted apart.", proofLineId: "p2.l2" },
      moment: {
        steers: ["Irene Adler tells her side", "A letter comes from Odessa", "Watson walks past the old door"],
      },
      paragraphs: [
        { id: "p1", lines: [
          { id: "p1.l1", text: "To Sherlock Holmes she is always the woman." },
          { id: "p1.l2", text: "I have seldom heard him mention her under any other name." },
          { id: "p1.l3", text: "In his eyes she eclipses and predominates the whole of her sex." },
          { id: "p1.l4", text: "It was not that he felt any emotion akin to love for Irene Adler." },
          { id: "p1.l5", text: "All emotions, and that one particularly, were abhorrent to his cold, precise but admirably balanced mind." },
          { id: "p1.l6", text: "He was, I take it, the most perfect reasoning and observing machine that the world has seen, but as a lover he would have placed himself in a false position." },
          { id: "p1.l7", text: "He never spoke of the softer passions, save with a gibe and a sneer." },
          { id: "p1.l8", text: "They were admirable things for the observer—excellent for drawing the veil from men’s motives and actions." },
          { id: "p1.l9", text: "But for the trained reasoner to admit such intrusions into his own delicate and finely adjusted temperament was to introduce a distracting factor which might throw a doubt upon all his mental results." },
          { id: "p1.l10", text: "Grit in a sensitive instrument, or a crack in one of his own high-power lenses, would not be more disturbing than a strong emotion in a nature such as his." },
          { id: "p1.l11", text: "And yet there was but one woman to him, and that woman was the late Irene Adler, of dubious and questionable memory." },
        ] },
        { id: "p2", lines: [
          { id: "p2.l1", text: "I had seen little of Holmes lately." },
          { id: "p2.l2", text: "My marriage had drifted us away from each other." },
          { id: "p2.l3", text: "My own complete happiness, and the home-centred interests which rise up around the man who first finds himself master of his own establishment, were sufficient to absorb all my attention, while Holmes, who loathed every form of society with his whole Bohemian soul, remained in our lodgings in Baker Street, buried among his old books, and alternating from week to week between cocaine and ambition, the drowsiness of the drug, and the fierce energy of his own keen nature." },
          { id: "p2.l4", text: "He was still, as ever, deeply attracted by the study of crime, and occupied his immense faculties and extraordinary powers of observation in following out those clues, and clearing up those mysteries which had been abandoned as hopeless by the official police." },
          { id: "p2.l5", text: "From time to time I heard some vague account of his doings: of his summons to Odessa in the case of the Trepoff murder, of his clearing up of the singular tragedy of the Atkinson brothers at Trincomalee, and finally of the mission which he had accomplished so delicately and successfully for the reigning family of Holland." },
          { id: "p2.l6", text: "Beyond these signs of his activity, however, which I merely shared with all the readers of the daily press, I knew little of my former friend and companion." },
        ] },
      ],
    },
    {
      id: "s2", number: 2, title: "A light in Baker Street", minutes: 3,
      ask: { question: "Standing in the street, how can Watson tell that Holmes is working on a case again?", expected: "He sees him pacing fast, with his head down and his hands clasped behind him.", proofLineId: "p1.l4" },
      moment: {
        steers: ["Holmes gets one thing wrong", "Mary Jane speaks up for herself", "Watson tries deducing Holmes"],
      },
      paragraphs: [
        { id: "p1", lines: [
          { id: "p1.l1", text: "One night—it was on the twentieth of March, 1888—I was returning from a journey to a patient (for I had now returned to civil practice), when my way led me through Baker Street." },
          { id: "p1.l2", text: "As I passed the well-remembered door, which must always be associated in my mind with my wooing, and with the dark incidents of the Study in Scarlet, I was seized with a keen desire to see Holmes again, and to know how he was employing his extraordinary powers." },
          { id: "p1.l3", text: "His rooms were brilliantly lit, and, even as I looked up, I saw his tall, spare figure pass twice in a dark silhouette against the blind." },
          { id: "p1.l4", text: "He was pacing the room swiftly, eagerly, with his head sunk upon his chest and his hands clasped behind him." },
          { id: "p1.l5", text: "To me, who knew his every mood and habit, his attitude and manner told their own story." },
          { id: "p1.l6", text: "He was at work again." },
          { id: "p1.l7", text: "He had risen out of his drug-created dreams and was hot upon the scent of some new problem." },
          { id: "p1.l8", text: "I rang the bell and was shown up to the chamber which had formerly been in part my own." },
        ] },
        { id: "p2", lines: [
          { id: "p2.l1", text: "His manner was not effusive." },
          { id: "p2.l2", text: "It seldom was; but he was glad, I think, to see me." },
          { id: "p2.l3", text: "With hardly a word spoken, but with a kindly eye, he waved me to an armchair, threw across his case of cigars, and indicated a spirit case and a gasogene in the corner." },
          { id: "p2.l4", text: "Then he stood before the fire and looked me over in his singular introspective fashion." },
        ] },
        { id: "p3", lines: [
          { id: "p3.l1", text: "“Wedlock suits you,” he remarked." },
          { id: "p3.l2", text: "“I think, Watson, that you have put on seven and a half pounds since I saw you.”" },
        ] },
        { id: "p4", lines: [
          { id: "p4.l1", text: "“Seven!” I answered." },
        ] },
        { id: "p5", lines: [
          { id: "p5.l1", text: "“Indeed, I should have thought a little more. Just a trifle more, I fancy, Watson. And in practice again, I observe." },
          { id: "p5.l2", text: "You did not tell me that you intended to go into harness.”" },
        ] },
        { id: "p6", lines: [
          { id: "p6.l1", text: "“Then, how do you know?”" },
        ] },
        { id: "p7", lines: [
          { id: "p7.l1", text: "“I see it, I deduce it. How do I know that you have been getting yourself very wet lately, and that you have a most clumsy and careless servant girl?”" },
        ] },
        { id: "p8", lines: [
          { id: "p8.l1", text: "“My dear Holmes,” said I, “this is too much. You would certainly have been burned, had you lived a few centuries ago." },
          { id: "p8.l2", text: "It is true that I had a country walk on Thursday and came home in a dreadful mess, but as I have changed my clothes I can’t imagine how you deduce it." },
          { id: "p8.l3", text: "As to Mary Jane, she is incorrigible, and my wife has given her notice, but there, again, I fail to see how you work it out.”" },
        ] },
      ],
    },
    {
      id: "s3", number: 3, title: "You see, but you do not observe", minutes: 2,
      ask: { question: "How does Holmes know that Watson has been out in bad weather?", expected: "From cuts on his shoe, made by someone scraping off dried mud.", proofLineId: "p2.l2" },
      moment: {
        steers: ["Watson counts the stairs himself", "Holmes fails a test Watson sets", "The landlady has noticed more than both"],
      },
      paragraphs: [
        { id: "p1", lines: [
          { id: "p1.l1", text: "He chuckled to himself and rubbed his long, nervous hands together." },
        ] },
        { id: "p2", lines: [
          { id: "p2.l1", text: "“It is simplicity itself,” said he; “my eyes tell me that on the inside of your left shoe, just where the firelight strikes it, the leather is scored by six almost parallel cuts." },
          { id: "p2.l2", text: "Obviously they have been caused by someone who has very carelessly scraped round the edges of the sole in order to remove crusted mud from it." },
          { id: "p2.l3", text: "Hence, you see, my double deduction that you had been out in vile weather, and that you had a particularly malignant boot-slitting specimen of the London slavey." },
          { id: "p2.l4", text: "As to your practice, if a gentleman walks into my rooms smelling of iodoform, with a black mark of nitrate of silver upon his right forefinger, and a bulge on the right side of his top-hat to show where he has secreted his stethoscope, I must be dull, indeed, if I do not pronounce him to be an active member of the medical profession.”" },
        ] },
        { id: "p3", lines: [
          { id: "p3.l1", text: "I could not help laughing at the ease with which he explained his process of deduction." },
          { id: "p3.l2", text: "“When I hear you give your reasons,” I remarked, “the thing always appears to me to be so ridiculously simple that I could easily do it myself, though at each successive instance of your reasoning I am baffled until you explain your process." },
          { id: "p3.l3", text: "And yet I believe that my eyes are as good as yours.”" },
        ] },
        { id: "p4", lines: [
          { id: "p4.l1", text: "“Quite so,” he answered, lighting a cigarette, and throwing himself down into an armchair." },
          { id: "p4.l2", text: "“You see, but you do not observe. The distinction is clear. For example, you have frequently seen the steps which lead up from the hall to this room.”" },
        ] },
        { id: "p5", lines: [
          { id: "p5.l1", text: "“Frequently.”" },
        ] },
        { id: "p6", lines: [
          { id: "p6.l1", text: "“How often?”" },
        ] },
        { id: "p7", lines: [
          { id: "p7.l1", text: "“Well, some hundreds of times.”" },
        ] },
        { id: "p8", lines: [
          { id: "p8.l1", text: "“Then how many are there?”" },
        ] },
        { id: "p9", lines: [
          { id: "p9.l1", text: "“How many? I don’t know.”" },
        ] },
        { id: "p10", lines: [
          { id: "p10.l1", text: "“Quite so! You have not observed. And yet you have seen. That is just my point. Now, I know that there are seventeen steps, because I have both seen and observed." },
          { id: "p10.l2", text: "By the way, since you are interested in these little problems, and since you are good enough to chronicle one or two of my trifling experiences, you may be interested in this.”" },
          { id: "p10.l3", text: "He threw over a sheet of thick, pink-tinted notepaper which had been lying open upon the table." },
          { id: "p10.l4", text: "“It came by the last post,” said he." },
          { id: "p10.l5", text: "“Read it aloud.”" },
        ] },
      ],
    },
    {
      id: "s4", number: 4, title: "The pink-tinted note", minutes: 3,
      ask: { question: "How does Holmes work out that the writer of the note is German?", expected: "From the odd order of the words in one sentence.", proofLineId: "p13.l1" },
      moment: {
        steers: ["The visitor is early", "The note is a trap", "A second note arrives, signed"],
      },
      paragraphs: [
        { id: "p1", lines: [
          { id: "p1.l1", text: "The note was undated, and without either signature or address." },
        ] },
        { id: "p2", lines: [
          { id: "p2.l1", text: "“There will call upon you to-night, at a quarter to eight o’clock,” it said, “a gentleman who desires to consult you upon a matter of the very deepest moment. Your recent services to one of the royal houses of Europe have shown that you are one who may safely be trusted with matters which are of an importance which can hardly be exaggerated." },
          { id: "p2.l2", text: "This account of you we have from all quarters received. Be in your chamber then at that hour, and do not take it amiss if your visitor wear a mask.”" },
        ] },
        { id: "p3", lines: [
          { id: "p3.l1", text: "“This is indeed a mystery,” I remarked." },
          { id: "p3.l2", text: "“What do you imagine that it means?”" },
        ] },
        { id: "p4", lines: [
          { id: "p4.l1", text: "“I have no data yet. It is a capital mistake to theorise before one has data. Insensibly one begins to twist facts to suit theories, instead of theories to suit facts." },
          { id: "p4.l2", text: "But the note itself. What do you deduce from it?”" },
        ] },
        { id: "p5", lines: [
          { id: "p5.l1", text: "I carefully examined the writing, and the paper upon which it was written." },
        ] },
        { id: "p6", lines: [
          { id: "p6.l1", text: "“The man who wrote it was presumably well to do,” I remarked, endeavouring to imitate my companion’s processes." },
          { id: "p6.l2", text: "“Such paper could not be bought under half a crown a packet. It is peculiarly strong and stiff.”" },
        ] },
        { id: "p7", lines: [
          { id: "p7.l1", text: "“Peculiar—that is the very word,” said Holmes." },
          { id: "p7.l2", text: "“It is not an English paper at all. Hold it up to the light.”" },
        ] },
        { id: "p8", lines: [
          { id: "p8.l1", text: "I did so, and saw a large “E” with a small “g,” a “P,” and a large “G” with a small “t” woven into the texture of the paper." },
        ] },
        { id: "p9", lines: [
          { id: "p9.l1", text: "“What do you make of that?” asked Holmes." },
        ] },
        { id: "p10", lines: [
          { id: "p10.l1", text: "“The name of the maker, no doubt; or his monogram, rather.”" },
        ] },
        { id: "p11", lines: [
          { id: "p11.l1", text: "“Not at all. The ‘G’ with the small ‘t’ stands for ‘Gesellschaft,’ which is the German for ‘Company.’" },
          { id: "p11.l2", text: "It is a customary contraction like our ‘Co.’ ‘P,’ of course, stands for ‘Papier.’ Now for the ‘Eg.’" },
          { id: "p11.l3", text: "Let us glance at our Continental Gazetteer.”" },
          { id: "p11.l4", text: "He took down a heavy brown volume from his shelves." },
          { id: "p11.l5", text: "“Eglow, Eglonitz—here we are, Egria. It is in a German-speaking country—in Bohemia, not far from Carlsbad." },
          { id: "p11.l6", text: "‘Remarkable as being the scene of the death of Wallenstein, and for its numerous glass-factories and paper-mills.’" },
          { id: "p11.l7", text: "Ha, ha, my boy, what do you make of that?”" },
          { id: "p11.l8", text: "His eyes sparkled, and he sent up a great blue triumphant cloud from his cigarette." },
        ] },
        { id: "p12", lines: [
          { id: "p12.l1", text: "“The paper was made in Bohemia,” I said." },
        ] },
        { id: "p13", lines: [
          { id: "p13.l1", text: "“Precisely. And the man who wrote the note is a German. Do you note the peculiar construction of the sentence—‘This account of you we have from all quarters received.’" },
          { id: "p13.l2", text: "A Frenchman or Russian could not have written that. It is the German who is so uncourteous to his verbs." },
          { id: "p13.l3", text: "It only remains, therefore, to discover what is wanted by this German who writes upon Bohemian paper and prefers wearing a mask to showing his face." },
          { id: "p13.l4", text: "And here he comes, if I am not mistaken, to resolve all our doubts.”" },
        ] },
      ],
    },
    {
      id: "s5", number: 5, title: "The masked visitor (the opening ends here)", minutes: 3,
      ask: { question: "What does Holmes decide about the case when he sees the carriage?", expected: "That there is money in it.", proofLineId: "p2.l3" },
      moment: {
        steers: ["He takes off the mask at once", "Watson knows him from somewhere", "He asks Watson to leave the room"],
      },
      paragraphs: [
        { id: "p1", lines: [
          { id: "p1.l1", text: "As he spoke there was the sharp sound of horses’ hoofs and grating wheels against the curb, followed by a sharp pull at the bell." },
          { id: "p1.l2", text: "Holmes whistled." },
        ] },
        { id: "p2", lines: [
          { id: "p2.l1", text: "“A pair, by the sound,” said he." },
          { id: "p2.l2", text: "“Yes,” he continued, glancing out of the window." },
          { id: "p2.l3", text: "“A nice little brougham and a pair of beauties. A hundred and fifty guineas apiece. There’s money in this case, Watson, if there is nothing else.”" },
        ] },
        { id: "p3", lines: [
          { id: "p3.l1", text: "“I think that I had better go, Holmes.”" },
        ] },
        { id: "p4", lines: [
          { id: "p4.l1", text: "“Not a bit, Doctor. Stay where you are. I am lost without my Boswell. And this promises to be interesting. It would be a pity to miss it.”" },
        ] },
        { id: "p5", lines: [
          { id: "p5.l1", text: "“But your client—”" },
        ] },
        { id: "p6", lines: [
          { id: "p6.l1", text: "“Never mind him. I may want your help, and so may he. Here he comes. Sit down in that armchair, Doctor, and give us your best attention.”" },
        ] },
        { id: "p7", lines: [
          { id: "p7.l1", text: "A slow and heavy step, which had been heard upon the stairs and in the passage, paused immediately outside the door." },
          { id: "p7.l2", text: "Then there was a loud and authoritative tap." },
        ] },
        { id: "p8", lines: [
          { id: "p8.l1", text: "“Come in!” said Holmes." },
        ] },
        { id: "p9", lines: [
          { id: "p9.l1", text: "A man entered who could hardly have been less than six feet six inches in height, with the chest and limbs of a Hercules." },
          { id: "p9.l2", text: "His dress was rich with a richness which would, in England, be looked upon as akin to bad taste." },
          { id: "p9.l3", text: "Heavy bands of astrakhan were slashed across the sleeves and fronts of his double-breasted coat, while the deep blue cloak which was thrown over his shoulders was lined with flame-coloured silk and secured at the neck with a brooch which consisted of a single flaming beryl." },
          { id: "p9.l4", text: "Boots which extended halfway up his calves, and which were trimmed at the tops with rich brown fur, completed the impression of barbaric opulence which was suggested by his whole appearance." },
          { id: "p9.l5", text: "He carried a broad-brimmed hat in his hand, while he wore across the upper part of his face, extending down past the cheekbones, a black vizard mask, which he had apparently adjusted that very moment, for his hand was still raised to it as he entered." },
          { id: "p9.l6", text: "From the lower part of the face he appeared to be a man of strong character, with a thick, hanging lip, and a long, straight chin suggestive of resolution pushed to the length of obstinacy." },
        ] },
        { id: "p10", lines: [
          { id: "p10.l1", text: "“You had my note?” he asked with a deep harsh voice and a strongly marked German accent." },
          { id: "p10.l2", text: "“I told you that I would call.”" },
          { id: "p10.l3", text: "He looked from one to the other of us, as if uncertain which to address." },
        ] },
        { id: "p11", lines: [
          { id: "p11.l1", text: "“Pray take a seat,” said Holmes." },
          { id: "p11.l2", text: "“This is my friend and colleague, Dr. Watson, who is occasionally good enough to help me in my cases. Whom have I the honour to address?”" },
        ] },
      ],
    },
  ],
}
