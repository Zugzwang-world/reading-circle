// The Cabuliwallah by Rabindranath Tagore, the whole story, from The Hungry Stones and Other Stories (Macmillan, 1916).
// Free to use in India: Tagore died in 1941. The book says several people translated its stories and does not say who did this one;
// a translation with no named translator is free 60 years after it was published.
// Text taken from Project Gutenberg eBook #2518: https://www.gutenberg.org/ebooks/2518
// Three slips in that file are put right: "she English" is "the English", "Ali" is "Ah" and "little band" is "little hand".
import type { Book } from '../engine/types.js'

export const cabuliwallah: Book = {
  id: "cabuliwallah",
  title: "The Cabuliwallah",
  author: "Rabindranath Tagore",
  year: "1916",
  blurb: "Mini is five and never stops talking. A tall fruit seller from Kabul becomes her friend, and her mother fears the worst. The whole story is here.",
  credit: { text: "From The Hungry Stones and Other Stories (Macmillan, 1916). The book does not name this story's translator.", source: "Project Gutenberg eBook #2518", url: "https://www.gutenberg.org/ebooks/2518", licence: "Public domain" },
  kind: "novel",
  language: "en-IN",
  hook: "She is sure he keeps children in his bag",
  teller: "man",
  names: ["Mini", "Rahmun", "Cabuliwallah", "Cabul", "Calcutta", "Bhola", "Ramdayal", "Protrap Singh", "Kanchanlata", "Abdurrahman", "Rampuri", "Durga", "Kailas", "Bhairavi", "Parbati", "Puja", "Afghanistan"],
  characters: [
    { id: "mini", name: "Mini", who: "A girl of five who is never quiet" },
    { id: "cabuliwallah", name: "The Cabuliwallah", who: "A fruit seller from Kabul, with a big bag", called: ["Cabuliwallah", "Rahmun"] },
    { id: "father", name: "Mini's father", who: "A writer, who tells the story" },
  ],
  sections: [
    {
      id: "s1", number: 1, title: "What's in the bag?", minutes: 3,
      ask: { question: "Why does Mini's father have her brought out to meet the Cabuliwallah?", expected: "He wants her to lose her false fear of him.", proofLineId: "p10.l1" },
      moment: {
        steers: ["Mini looks inside the bag", "He leaves one almond behind", "The hero of the novel walks in"],
      },
      paragraphs: [
        { id: "p1", lines: [
          { id: "p1.l1", text: "My five years' old daughter Mini cannot live without chattering." },
          { id: "p1.l2", text: "I really believe that in all her life she has not wasted a minute in silence." },
          { id: "p1.l3", text: "Her mother is often vexed at this, and would stop her prattle, but I would not." },
          { id: "p1.l4", text: "To see Mini quiet is unnatural, and I cannot bear it long." },
          { id: "p1.l5", text: "And so my own talk with her is always lively." },
        ] },
        { id: "p2", lines: [
          { id: "p2.l1", text: "One morning, for instance, when I was in the midst of the seventeenth chapter of my new novel, my little Mini stole into the room, and putting her hand into mine, said: \"Father!" },
          { id: "p2.l2", text: "Ramdayal the door-keeper calls a crow a krow!" },
          { id: "p2.l3", text: "He doesn't know anything, does he?\"" },
        ] },
        { id: "p3", lines: [
          { id: "p3.l1", text: "Before I could explain to her the differences of language in this world, she was embarked on the full tide of another subject." },
          { id: "p3.l2", text: "\"What do you think, Father?" },
          { id: "p3.l3", text: "Bhola says there is an elephant in the clouds, blowing water out of his trunk, and that is why it rains!\"" },
        ] },
        { id: "p4", lines: [
          { id: "p4.l1", text: "And then, darting off anew, while I sat still making ready some reply to this last saying, \"Father! what relation is Mother to you?\"" },
        ] },
        { id: "p5", lines: [
          { id: "p5.l1", text: "\"My dear little sister in the law!\"" },
          { id: "p5.l2", text: "I murmured involuntarily to myself, but with a grave face contrived to answer: \"Go and play with Bhola, Mini!" },
          { id: "p5.l3", text: "I am busy!\"" },
        ] },
        { id: "p6", lines: [
          { id: "p6.l1", text: "The window of my room overlooks the road." },
          { id: "p6.l2", text: "The child had seated herself at my feet near my table, and was playing softly, drumming on her knees." },
          { id: "p6.l3", text: "I was hard at work on my seventeenth chapter, where Protrap Singh, the hero, had just caught Kanchanlata, the heroine, in his arms, and was about to escape with her by the third story window of the castle, when all of a sudden Mini left her play, and ran to the window, crying, \"A Cabuliwallah! a Cabuliwallah!\"" },
          { id: "p6.l4", text: "Sure enough in the street below was a Cabuliwallah, passing slowly along." },
          { id: "p6.l5", text: "He wore the loose soiled clothing of his people, with a tall turban; there was a bag on his back, and he carried boxes of grapes in his hand." },
        ] },
        { id: "p7", lines: [
          { id: "p7.l1", text: "I cannot tell what were my daughter's feelings at the sight of this man, but she began to call him loudly." },
          { id: "p7.l2", text: "\"Ah!\"" },
          { id: "p7.l3", text: "I thought, \"he will come in, and my seventeenth chapter will never be finished!\"" },
          { id: "p7.l4", text: "At which exact moment the Cabuliwallah turned, and looked up at the child." },
          { id: "p7.l5", text: "When she saw this, overcome by terror, she fled to her mother's protection, and disappeared." },
          { id: "p7.l6", text: "She had a blind belief that inside the bag, which the big man carried, there were perhaps two or three other children like herself." },
          { id: "p7.l7", text: "The pedlar meanwhile entered my doorway, and greeted me with a smiling face." },
        ] },
        { id: "p8", lines: [
          { id: "p8.l1", text: "So precarious was the position of my hero and my heroine, that my first impulse was to stop and buy something, since the man had been called." },
          { id: "p8.l2", text: "I made some small purchases, and a conversation began about Abdurrahman, the Russians, the English, and the Frontier Policy." },
        ] },
        { id: "p9", lines: [
          { id: "p9.l1", text: "As he was about to leave, he asked: \"And where is the little girl, sir?\"" },
        ] },
        { id: "p10", lines: [
          { id: "p10.l1", text: "And I, thinking that Mini must get rid of her false fear, had her brought out." },
        ] },
        { id: "p11", lines: [
          { id: "p11.l1", text: "She stood by my chair, and looked at the Cabuliwallah and his bag." },
          { id: "p11.l2", text: "He offered her nuts and raisins, but she would not be tempted, and only clung the closer to me, with all her doubts increased." },
        ] },
        { id: "p12", lines: [
          { id: "p12.l1", text: "This was their first meeting." },
        ] },
      ],
    },
    {
      id: "s2", number: 2, title: "The eight-anna problem", minutes: 3,
      ask: { question: "What did the Cabuliwallah do with the coin he was paid for the almonds?", expected: "He gave it to Mini.", proofLineId: "p14.l2" },
      moment: {
        steers: ["The elephant gets out", "Mini's mother hides the almonds", "Mini asks the way to Kabul"],
      },
      paragraphs: [
        { id: "p13", lines: [
          { id: "p13.l1", text: "One morning, however, not many days later, as I was leaving the house, I was startled to find Mini, seated on a bench near the door, laughing and talking, with the great Cabuliwallah at her feet." },
          { id: "p13.l2", text: "In all her life, it appeared; my small daughter had never found so patient a listener, save her father." },
          { id: "p13.l3", text: "And already the corner of her little sari was stuffed with almonds and raisins, the gift of her visitor, \"Why did you give her those?\"" },
          { id: "p13.l4", text: "I said, and taking out an eight-anna bit, I handed it to him." },
          { id: "p13.l5", text: "The man accepted the money without demur, and slipped it into his pocket." },
        ] },
        { id: "p14", lines: [
          { id: "p14.l1", text: "Alas, on my return an hour later, I found the unfortunate coin had made twice its own worth of trouble!" },
          { id: "p14.l2", text: "For the Cabuliwallah had given it to Mini, and her mother catching sight of the bright round object, had pounced on the child with: \"Where did you get that eight-anna bit?\"" },
        ] },
        { id: "p15", lines: [
          { id: "p15.l1", text: "\"The Cabuliwallah gave it me,\" said Mini cheerfully." },
        ] },
        { id: "p16", lines: [
          { id: "p16.l1", text: "\"The Cabuliwallah gave it you!\" cried her mother much shocked." },
          { id: "p16.l2", text: "\"Oh, Mini! how could you take it from him?\"" },
        ] },
        { id: "p17", lines: [
          { id: "p17.l1", text: "I, entering at the moment, saved her from impending disaster, and proceeded to make my own inquiries." },
        ] },
        { id: "p18", lines: [
          { id: "p18.l1", text: "It was not the first or second time, I found, that the two had met." },
          { id: "p18.l2", text: "The Cabuliwallah had overcome the child's first terror by a judicious bribery of nuts and almonds, and the two were now great friends." },
        ] },
        { id: "p19", lines: [
          { id: "p19.l1", text: "They had many quaint jokes, which afforded them much amusement." },
          { id: "p19.l2", text: "Seated in front of him, looking down on his gigantic frame in all her tiny dignity, Mini would ripple her face with laughter, and begin: \"O Cabuliwallah, Cabuliwallah, what have you got in your bag?\"" },
        ] },
        { id: "p20", lines: [
          { id: "p20.l1", text: "And he would reply, in the nasal accents of the mountaineer: \"An elephant!\"" },
          { id: "p20.l2", text: "Not much cause for merriment, perhaps; but how they both enjoyed the witticism!" },
          { id: "p20.l3", text: "And for me, this child's talk with a grown-up man had always in it something strangely fascinating." },
        ] },
        { id: "p21", lines: [
          { id: "p21.l1", text: "Then the Cabuliwallah, not to be behindhand, would take his turn: \"Well, little one, and when are you going to the father-in-law's house?\"" },
        ] },
        { id: "p22", lines: [
          { id: "p22.l1", text: "Now most small Bengali maidens have heard long ago about the father-in-law's house; but we, being a little new-fangled, had kept these things from our child, and Mini at this question must have been a trifle bewildered." },
          { id: "p22.l2", text: "But she would not show it, and with ready tact replied: \"Are you going there?\"" },
        ] },
        { id: "p23", lines: [
          { id: "p23.l1", text: "Amongst men of the Cabuliwallah's class, however, it is well known that the words father-in-law's house have a double meaning." },
          { id: "p23.l2", text: "It is a euphemism for jail, the place where we are well cared for, at no expense to ourselves." },
          { id: "p23.l3", text: "In this sense would the sturdy pedlar take my daughter's question." },
          { id: "p23.l4", text: "\"Ah,\" he would say, shaking his fist at an invisible policeman, \"I will thrash my father-in-law!\"" },
          { id: "p23.l5", text: "Hearing this, and picturing the poor discomfited relative, Mini would go off into peals of laughter, in which her formidable friend would join." },
        ] },
      ],
    },
    {
      id: "s3", number: 3, title: "Thieves, tigers, caterpillars", minutes: 2,
      ask: { question: "Why does Mini's father let the visits go on?", expected: "Her mother's fear was not about anything definite, so stopping them did not seem right.", proofLineId: "p30.l3" },
      moment: {
        steers: ["Mini's mother follows him home", "He talks about his mountains", "A camel stops in the lane"],
      },
      paragraphs: [
        { id: "p24", lines: [
          { id: "p24.l1", text: "These were autumn mornings, the very time of year when kings of old went forth to conquest; and I, never stirring from my little corner in Calcutta, would let my mind wander over the whole world." },
          { id: "p24.l2", text: "At the very name of another country, my heart would go out to it, and at the sight of a foreigner in the streets, I would fall to weaving a network of dreams,—the mountains, the glens, and the forests of his distant home, with his cottage in its setting, and the free and independent life of far-away wilds." },
          { id: "p24.l3", text: "Perhaps the scenes of travel conjure themselves up before me, and pass and repass in my imagination all the more vividly, because I lead such a vegetable existence, that a call to travel would fall upon me like a thunderbolt." },
          { id: "p24.l4", text: "In the presence of this Cabuliwallah, I was immediately transported to the foot of arid mountain peaks, with narrow little defiles twisting in and out amongst their towering heights." },
          { id: "p24.l5", text: "I could see the string of camels bearing the merchandise, and the company of turbaned merchants, carrying some of their queer old firearms, and some of their spears, journeying downward towards the plains." },
          { id: "p24.l6", text: "I could see—but at some such point Mini's mother would intervene, imploring me to \"beware of that man.\"" },
        ] },
        { id: "p25", lines: [
          { id: "p25.l1", text: "Mini's mother is unfortunately a very timid lady." },
          { id: "p25.l2", text: "Whenever she hears a noise in the street, or sees people coming towards the house, she always jumps to the conclusion that they are either thieves, or drunkards, or snakes, or tigers, or malaria or cockroaches, or caterpillars, or an English sailor." },
          { id: "p25.l3", text: "Even after all these years of experience, she is not able to overcome her terror." },
          { id: "p25.l4", text: "So she was full of doubts about the Cabuliwallah, and used to beg me to keep a watchful eye on him." },
        ] },
        { id: "p26", lines: [
          { id: "p26.l1", text: "I tried to laugh her fear gently away, but then she would turn round on me seriously, and ask me solemn questions." },
        ] },
        { id: "p27", lines: [
          { id: "p27.l1", text: "Were children never kidnapped?" },
        ] },
        { id: "p28", lines: [
          { id: "p28.l1", text: "Was it, then, not true that there was slavery in Cabul?" },
        ] },
        { id: "p29", lines: [
          { id: "p29.l1", text: "Was it so very absurd that this big man should be able to carry off a tiny child?" },
        ] },
        { id: "p30", lines: [
          { id: "p30.l1", text: "I urged that, though not impossible, it was highly improbable." },
          { id: "p30.l2", text: "But this was not enough, and her dread persisted." },
          { id: "p30.l3", text: "As it was indefinite, however, it did not seem right to forbid the man the house, and the intimacy went on unchecked." },
        ] },
      ],
    },
    {
      id: "s4", number: 4, title: "A noise in the street", minutes: 3,
      ask: { question: "What started the quarrel between Rahmun and the neighbour?", expected: "The neighbour owed him for a shawl and lied about buying it.", proofLineId: "p33.l8" },
      moment: {
        steers: ["Mini waits at the window", "Her father goes to visit him", "The neighbour tells his side"],
      },
      paragraphs: [
        { id: "p31", lines: [
          { id: "p31.l1", text: "Once a year in the middle of January Rahmun, the Cabuliwallah, was in the habit of returning to his country, and as the time approached he would be very busy, going from house to house collecting his debts." },
          { id: "p31.l2", text: "This year, however, he could always find time to come and see Mini." },
          { id: "p31.l3", text: "It would have seemed to an outsider that there was some conspiracy between the two, for when he could not come in the morning, he would appear in the evening." },
        ] },
        { id: "p32", lines: [
          { id: "p32.l1", text: "Even to me it was a little startling now and then, in the corner of a dark room, suddenly to surprise this tall, loose-garmented, much bebagged man; but when Mini would run in smiling, with her, \"O!" },
          { id: "p32.l2", text: "Cabuliwallah!" },
          { id: "p32.l3", text: "Cabuliwallah!\" and the two friends, so far apart in age, would subside into their old laughter and their old jokes, I felt reassured." },
        ] },
        { id: "p33", lines: [
          { id: "p33.l1", text: "One morning, a few days before he had made up his mind to go, I was correcting my proof sheets in my study." },
          { id: "p33.l2", text: "It was chilly weather." },
          { id: "p33.l3", text: "Through the window the rays of the sun touched my feet, and the slight warmth was very welcome." },
          { id: "p33.l4", text: "It was almost eight o'clock, and the early pedestrians were returning home, with their heads covered." },
          { id: "p33.l5", text: "All at once, I heard an uproar in the street, and, looking out, saw Rahmun being led away bound between two policemen, and behind them a crowd of curious boys." },
          { id: "p33.l6", text: "There were blood-stains on the clothes of the Cabuliwallah, and one of the policemen carried a knife." },
          { id: "p33.l7", text: "Hurrying out, I stopped them, and enquired what it all meant." },
          { id: "p33.l8", text: "Partly from one, partly from another, I gathered that a certain neighbour had owed the pedlar something for a Rampuri shawl, but had falsely denied having bought it, and that in the course of the quarrel, Rahmun had struck him." },
          { id: "p33.l9", text: "Now in the heat of his excitement, the prisoner began calling his enemy all sorts of names, when suddenly in a verandah of my house appeared my little Mini, with her usual exclamation: \"O Cabuliwallah!" },
          { id: "p33.l10", text: "Cabuliwallah!\"" },
          { id: "p33.l11", text: "Rahmun's face lighted up as he turned to her." },
          { id: "p33.l12", text: "He had no bag under his arm today, so she could not discuss the elephant with him." },
          { id: "p33.l13", text: "She at once therefore proceeded to the next question: \"Are you going to the father-in-law's house?\" Rahmun laughed and said: \"Just where I am going, little one!\"" },
          { id: "p33.l14", text: "Then seeing that the reply did not amuse the child, he held up his fettered hands." },
          { id: "p33.l15", text: "\"Ah,\" he said, \"I would have thrashed that old father-in-law, but my hands are bound!\"" },
        ] },
        { id: "p34", lines: [
          { id: "p34.l1", text: "On a charge of murderous assault, Rahmun was sentenced to some years' imprisonment." },
        ] },
        { id: "p35", lines: [
          { id: "p35.l1", text: "Time passed away, and he was not remembered." },
          { id: "p35.l2", text: "The accustomed work in the accustomed place was ours, and the thought of the once-free mountaineer spending his years in prison seldom or never occurred to us." },
          { id: "p35.l3", text: "Even my light-hearted Mini, I am ashamed to say, forgot her old friend." },
          { id: "p35.l4", text: "New companions filled her life." },
          { id: "p35.l5", text: "As she grew older, she spent more of her time with girls." },
          { id: "p35.l6", text: "So much time indeed did she spend with them that she came no more, as she used to do, to her father's room." },
          { id: "p35.l7", text: "I was scarcely on speaking terms with her." },
        ] },
      ],
    },
    {
      id: "s5", number: 5, title: "Come another day", minutes: 3,
      ask: { question: "Where has Rahmun just come from when he walks into the study?", expected: "From jail. He was let out the evening before.", proofLineId: "p40.l1" },
      moment: {
        steers: ["Mini hears a voice she knows", "Her father opens the parcel", "He asks Rahmun to sit down"],
      },
      paragraphs: [
        { id: "p36", lines: [
          { id: "p36.l1", text: "Years had passed away." },
          { id: "p36.l2", text: "It was once more autumn and we had made arrangements for our Mini's marriage." },
          { id: "p36.l3", text: "It was to take place during the Puja Holidays." },
          { id: "p36.l4", text: "With Durga returning to Kailas, the light of our home also was to depart to her husband's house, and leave her father's in the shadow." },
        ] },
        { id: "p37", lines: [
          { id: "p37.l1", text: "The morning was bright." },
          { id: "p37.l2", text: "After the rains, there was a sense of ablution in the air, and the sun-rays looked like pure gold." },
          { id: "p37.l3", text: "So bright were they that they gave a beautiful radiance even to the sordid brick walls of our Calcutta lanes." },
          { id: "p37.l4", text: "Since early dawn to-day the wedding-pipes had been sounding, and at each beat my own heart throbbed." },
          { id: "p37.l5", text: "The wail of the tune, Bhairavi, seemed to intensify my pain at the approaching separation." },
          { id: "p37.l6", text: "My Mini was to be married to-night." },
        ] },
        { id: "p38", lines: [
          { id: "p38.l1", text: "From early morning noise and bustle had pervaded the house." },
          { id: "p38.l2", text: "In the courtyard the canopy had to be slung on its bamboo poles; the chandeliers with their tinkling sound must be hung in each room and verandah." },
          { id: "p38.l3", text: "There was no end of hurry and excitement." },
          { id: "p38.l4", text: "I was sitting in my study, looking through the accounts, when some one entered, saluting respectfully, and stood before me." },
          { id: "p38.l5", text: "It was Rahmun the Cabuliwallah." },
          { id: "p38.l6", text: "At first I did not recognise him." },
          { id: "p38.l7", text: "He had no bag, nor the long hair, nor the same vigour that he used to have." },
          { id: "p38.l8", text: "But he smiled, and I knew him again." },
        ] },
        { id: "p39", lines: [
          { id: "p39.l1", text: "\"When did you come, Rahmun?\"" },
          { id: "p39.l2", text: "I asked him." },
        ] },
        { id: "p40", lines: [
          { id: "p40.l1", text: "\"Last evening,\" he said, \"I was released from jail.\"" },
        ] },
        { id: "p41", lines: [
          { id: "p41.l1", text: "The words struck harsh upon my ears." },
          { id: "p41.l2", text: "I had never before talked with one who had wounded his fellow, and my heart shrank within itself, when I realised this, for I felt that the day would have been better-omened had he not turned up." },
        ] },
        { id: "p42", lines: [
          { id: "p42.l1", text: "\"There are ceremonies going on,\" I said, \"and I am busy." },
          { id: "p42.l2", text: "Could you perhaps come another day?\"" },
        ] },
        { id: "p43", lines: [
          { id: "p43.l1", text: "At once he turned to go; but as he reached the door he hesitated, and said: \"May I not see the little one, sir, for a moment?\"" },
          { id: "p43.l2", text: "It was his belief that Mini was still the same." },
          { id: "p43.l3", text: "He had pictured her running to him as she used, calling \"O Cabuliwallah!" },
          { id: "p43.l4", text: "Cabuliwallah!\"" },
          { id: "p43.l5", text: "He had imagined too that they would laugh and talk together, just as of old." },
          { id: "p43.l6", text: "In fact, in memory of former days he had brought, carefully wrapped up in paper, a few almonds and raisins and grapes, obtained somehow from a countryman, for his own little fund was dispersed." },
        ] },
        { id: "p44", lines: [
          { id: "p44.l1", text: "I said again: \"There is a ceremony in the house, and you will not be able to see any one to-day.\"" },
        ] },
        { id: "p45", lines: [
          { id: "p45.l1", text: "The man's face fell." },
          { id: "p45.l2", text: "He looked wistfully at me for a moment, said \"Good morning,\" and went out." },
          { id: "p45.l3", text: "I felt a little sorry, and would have called him back, but I found he was returning of his own accord." },
          { id: "p45.l4", text: "He came close up to me holding out his offerings and said: \"I brought these few things, sir, for the little one." },
          { id: "p45.l5", text: "Will you give them to her?\"" },
        ] },
      ],
    },
    {
      id: "s6", number: 6, title: "A small piece of paper", minutes: 3,
      ask: { question: "What is on the piece of paper Rahmun has carried for years?", expected: "The print of his little daughter's hand.", proofLineId: "p48.l4" },
      moment: {
        steers: ["Rahmun reaches his own door", "Mini keeps the raisins", "The father finishes his novel"],
      },
      paragraphs: [
        { id: "p46", lines: [
          { id: "p46.l1", text: "I took them and was going to pay him, but he caught my hand and said: \"You are very kind, sir!" },
          { id: "p46.l2", text: "Keep me in your recollection." },
          { id: "p46.l3", text: "Do not offer me money!—You have a little girl, I too have one like her in my own home." },
          { id: "p46.l4", text: "I think of her, and bring fruits to your child, not to make a profit for myself.\"" },
        ] },
        { id: "p47", lines: [
          { id: "p47.l1", text: "Saying this, he put his hand inside his big loose robe, and brought out a small and dirty piece of paper." },
          { id: "p47.l2", text: "With great care he unfolded this, and smoothed it out with both hands on my table." },
          { id: "p47.l3", text: "It bore the impression of a little hand." },
          { id: "p47.l4", text: "Not a photograph." },
          { id: "p47.l5", text: "Not a drawing." },
          { id: "p47.l6", text: "The impression of an ink-smeared hand laid flat on the paper." },
          { id: "p47.l7", text: "This touch of his own little daughter had been always on his heart, as he had come year after year to Calcutta, to sell his wares in the streets." },
        ] },
        { id: "p48", lines: [
          { id: "p48.l1", text: "Tears came to my eyes." },
          { id: "p48.l2", text: "I forgot that he was a poor Cabuli fruit-seller, while I was—but no, what was I more than he?" },
          { id: "p48.l3", text: "He also was a father." },
          { id: "p48.l4", text: "That impression of the hand of his little Parbati in her distant mountain home reminded me of my own little Mini." },
        ] },
        { id: "p49", lines: [
          { id: "p49.l1", text: "I sent for Mini immediately from the inner apartment." },
          { id: "p49.l2", text: "Many difficulties were raised, but I would not listen." },
          { id: "p49.l3", text: "Clad in the red silk of her wedding-day, with the sandal paste on her forehead, and adorned as a young bride, Mini came, and stood bashfully before me." },
        ] },
        { id: "p50", lines: [
          { id: "p50.l1", text: "The Cabuliwallah looked a little staggered at the apparition." },
          { id: "p50.l2", text: "He could not revive their old friendship." },
          { id: "p50.l3", text: "At last he smiled and said: \"Little one, are you going to your father-in-law's house?\"" },
        ] },
        { id: "p51", lines: [
          { id: "p51.l1", text: "But Mini now understood the meaning of the word \"father-in-law,\" and she could not reply to him as of old." },
          { id: "p51.l2", text: "She flushed up at the question, and stood before him with her bride-like face turned down." },
        ] },
        { id: "p52", lines: [
          { id: "p52.l1", text: "I remembered the day when the Cabuliwallah and my Mini had first met, and I felt sad." },
          { id: "p52.l2", text: "When she had gone, Rahmun heaved a deep sigh, and sat down on the floor." },
          { id: "p52.l3", text: "The idea had suddenly come to him that his daughter too must have grown in this long time, and that he would have to make friends with her anew." },
          { id: "p52.l4", text: "Assuredly he would not find her, as he used to know her." },
          { id: "p52.l5", text: "And besides, what might not have happened to her in these eight years?" },
        ] },
        { id: "p53", lines: [
          { id: "p53.l1", text: "The marriage-pipes sounded, and the mild autumn sun streamed round us." },
          { id: "p53.l2", text: "But Rahmun sat in the little Calcutta lane, and saw before him the barren mountains of Afghanistan." },
        ] },
        { id: "p54", lines: [
          { id: "p54.l1", text: "I took out a bank-note, and gave it to him, saying: \"Go back to your own daughter, Rahmun, in your own country, and may the happiness of your meeting bring good fortune to my child!\"" },
        ] },
        { id: "p55", lines: [
          { id: "p55.l1", text: "Having made this present, I had to curtail some of the festivities." },
          { id: "p55.l2", text: "I could not have the electric lights I had intended, nor the military band, and the ladies of the house were despondent at it." },
          { id: "p55.l3", text: "But to me the wedding feast was all the brighter for the thought that in a distant land a long-lost father met again with his only child." },
        ] },
      ],
    },
  ],
}
