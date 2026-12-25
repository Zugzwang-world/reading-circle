// The opening, nearly half, of "Sultana's Dream" by Rokeya Sakhawat Hossain (The Indian Ladies' Magazine, Madras, 1905).
// Free to use in India: Hossain died in 1932, more than 60 years ago. She wrote it in English.
// Text taken from A Celebration of Women Writers, University of Pennsylvania:
// https://digital.library.upenn.edu/women/sultana/dream/dream.html
import type { Book } from '../engine/types.js'

export const sultanasDream: Book = {
  id: "sultanas-dream",
  title: "Sultana's Dream",
  author: "Rokeya Sakhawat Hossain",
  year: "1905",
  kind: "novel",
  part: true,
  language: "en-IN",
  hook: "A country where the men stay indoors",
  blurb: "A woman dozes off in India and finds herself in Ladyland, where women run everything and the kitchen has no smoke. The app holds the opening, nearly half of the story.",
  credit: { text: "From The Indian Ladies' Magazine, Madras, 1905", source: "A Celebration of Women Writers, University of Pennsylvania", url: "https://digital.library.upenn.edu/women/sultana/dream/dream.html", licence: "Public domain" },
  teller: "woman",
  names: ["Sultana", "Sister Sara", "Ladyland", "Darjeeling", "Calcutta", "zenana", "purdahnishin", "purdah", "choroot"],
  characters: [
    { id: "sultana", name: "Sultana", who: "She tells the dream, and is used to living behind a curtain" },
    { id: "sara", name: "Sister Sara", who: "Her guide, who looks like a friend from home" },
  ],
  sections: [
    {
      id: "s1", number: 1, title: "A walk in the morning", minutes: 3,
      ask: { question: "Why do the women in the street call the visitor mannish?", expected: "She is shy and timid, as men are there.", proofLineId: "p11.l1" },
      moment: {
        steers: ["Sultana takes off her veil", "She meets the one man out of doors", "Sister Sara asks about Calcutta"],
      },
      paragraphs: [
        { id: "p1", lines: [
          { id: "p1.l1", text: "One evening I was lounging in an easy chair in my bedroom and thinking lazily of the condition of Indian womanhood." },
          { id: "p1.l2", text: "I am not sure whether I dozed off or not." },
          { id: "p1.l3", text: "But, as far as I remember, I was wide awake." },
          { id: "p1.l4", text: "I saw the moonlit sky sparkling with thousands of diamond-like stars, very distinctly." },
        ] },
        { id: "p2", lines: [
          { id: "p2.l1", text: "All on a sudden a lady stood before me; how she came in, I do not know." },
          { id: "p2.l2", text: "I took her for my friend, Sister Sara." },
        ] },
        { id: "p3", lines: [
          { id: "p3.l1", text: "'Good morning,' said Sister Sara." },
          { id: "p3.l2", text: "I smiled inwardly as I knew it was not morning, but starry night." },
          { id: "p3.l3", text: "However, I replied to her, saying, 'How do you do?'" },
        ] },
        { id: "p4", lines: [
          { id: "p4.l1", text: "'I am all right, thank you." },
          { id: "p4.l2", text: "Will you please come out and have a look at our garden?'" },
        ] },
        { id: "p5", lines: [
          { id: "p5.l1", text: "I looked again at the moon through the open window, and thought there was no harm in going out at that time." },
          { id: "p5.l2", text: "The men-servants outside were fast asleep just then, and I could have a pleasant walk with Sister Sara." },
        ] },
        { id: "p6", lines: [
          { id: "p6.l1", text: "I used to have my walks with Sister Sara, when we were at Darjeeling." },
          { id: "p6.l2", text: "Many a time did we walk hand in hand and talk light-heartedly in the botanical gardens there." },
          { id: "p6.l3", text: "I fancied, Sister Sara had probably come to take me to some such garden and I readily accepted her offer and went out with her." },
        ] },
        { id: "p7", lines: [
          { id: "p7.l1", text: "When walking I found to my surprise that it was a fine morning." },
          { id: "p7.l2", text: "The town was fully awake and the streets alive with bustling crowds." },
          { id: "p7.l3", text: "I was feeling very shy, thinking I was walking in the street in broad daylight, but there was not a single man visible." },
        ] },
        { id: "p8", lines: [
          { id: "p8.l1", text: "Some of the passers-by made jokes at me." },
          { id: "p8.l2", text: "Though I could not understand their language, yet I felt sure they were joking." },
          { id: "p8.l3", text: "I asked my friend, 'What do they say?'" },
        ] },
        { id: "p9", lines: [
          { id: "p9.l1", text: "'The women say that you look very mannish.'" },
        ] },
        { id: "p10", lines: [
          { id: "p10.l1", text: "'Mannish?' said I, 'What do they mean by that?'" },
        ] },
        { id: "p11", lines: [
          { id: "p11.l1", text: "'They mean that you are shy and timid like men.'" },
        ] },
        { id: "p12", lines: [
          { id: "p12.l1", text: "'Shy and timid like men?'" },
          { id: "p12.l2", text: "It was really a joke." },
          { id: "p12.l3", text: "I became very nervous, when I found that my companion was not Sister Sara, but a stranger." },
          { id: "p12.l4", text: "Oh, what a fool had I been to mistake this lady for my dear old friend, Sister Sara." },
        ] },
        { id: "p13", lines: [
          { id: "p13.l1", text: "She felt my fingers tremble in her hand, as we were walking hand in hand." },
        ] },
        { id: "p14", lines: [
          { id: "p14.l1", text: "'What is the matter, dear?' she said affectionately." },
          { id: "p14.l2", text: "'I feel somewhat awkward,' I said in a rather apologizing tone, 'as being a purdahnishin woman I am not accustomed to walking about unveiled.'" },
        ] },
        { id: "p15", lines: [
          { id: "p15.l1", text: "'You need not be afraid of coming across a man here." },
          { id: "p15.l2", text: "This is Ladyland, free from sin and harm." },
          { id: "p15.l3", text: "Virtue herself reigns here.'" },
        ] },
      ],
    },
    {
      id: "s2", number: 2, title: "Where are the men?", minutes: 2,
      ask: { question: "Where are all the men in this town?", expected: "Shut indoors.", proofLineId: "p14.l2" },
      moment: {
        steers: ["A man speaks up from indoors", "Sultana argues the other side", "The women hold a vote"],
      },
      paragraphs: [
        { id: "p1", lines: [
          { id: "p1.l1", text: "By and by I was enjoying the scenery." },
          { id: "p1.l2", text: "Really it was very grand." },
          { id: "p1.l3", text: "I mistook a patch of green grass for a velvet cushion." },
          { id: "p1.l4", text: "Feeling as if I were walking on a soft carpet, I looked down and found the path covered with moss and flowers." },
        ] },
        { id: "p2", lines: [
          { id: "p2.l1", text: "'How nice it is,' said I." },
        ] },
        { id: "p3", lines: [
          { id: "p3.l1", text: "'Do you like it?' asked Sister Sara." },
          { id: "p3.l2", text: "(I continued calling her 'Sister Sara,' and she kept calling me by my name)." },
        ] },
        { id: "p4", lines: [
          { id: "p4.l1", text: "'Yes, very much; but I do not like to tread on the tender and sweet flowers.'" },
        ] },
        { id: "p5", lines: [
          { id: "p5.l1", text: "'Never mind, dear Sultana; your treading will not harm them; they are street flowers.'" },
        ] },
        { id: "p6", lines: [
          { id: "p6.l1", text: "'The whole place looks like a garden,' said I admiringly." },
          { id: "p6.l2", text: "'You have arranged every plant so skillfully.'" },
        ] },
        { id: "p7", lines: [
          { id: "p7.l1", text: "'Your Calcutta could become a nicer garden than this if only your countrymen wanted to make it so.'" },
        ] },
        { id: "p8", lines: [
          { id: "p8.l1", text: "'They would think it useless to give so much attention to horticulture, while they have so many other things to do.'" },
        ] },
        { id: "p9", lines: [
          { id: "p9.l1", text: "'They could not find a better excuse,' said she with smile." },
        ] },
        { id: "p10", lines: [
          { id: "p10.l1", text: "I became very curious to know where the men were." },
          { id: "p10.l2", text: "I met more than a hundred women while walking there, but not a single man." },
        ] },
        { id: "p11", lines: [
          { id: "p11.l1", text: "'Where are the men?'" },
          { id: "p11.l2", text: "I asked her." },
        ] },
        { id: "p12", lines: [
          { id: "p12.l1", text: "'In their proper places, where they ought to be.'" },
        ] },
        { id: "p13", lines: [
          { id: "p13.l1", text: "'Pray let me know what you mean by \"their proper places\".'" },
        ] },
        { id: "p14", lines: [
          { id: "p14.l1", text: "'O, I see my mistake, you cannot know our customs, as you were never here before." },
          { id: "p14.l2", text: "We shut our men indoors.'" },
        ] },
        { id: "p15", lines: [
          { id: "p15.l1", text: "'Just as we are kept in the zenana?'" },
        ] },
        { id: "p16", lines: [
          { id: "p16.l1", text: "'Exactly so.'" },
        ] },
        { id: "p17", lines: [
          { id: "p17.l1", text: "'How funny,' I burst into a laugh." },
          { id: "p17.l2", text: "Sister Sara laughed too." },
        ] },
        { id: "p18", lines: [
          { id: "p18.l1", text: "'But dear Sultana, how unfair it is to shut in the harmless women and let loose the men.'" },
        ] },
        { id: "p19", lines: [
          { id: "p19.l1", text: "'Why?" },
          { id: "p19.l2", text: "It is not safe for us to come out of the zenana, as we are naturally weak.'" },
        ] },
        { id: "p20", lines: [
          { id: "p20.l1", text: "'Yes, it is not safe so long as there are men about the streets, nor is it so when a wild animal enters a marketplace.'" },
        ] },
        { id: "p21", lines: [
          { id: "p21.l1", text: "'Of course not.'" },
        ] },
        { id: "p22", lines: [
          { id: "p22.l1", text: "'Suppose, some lunatics escape from the asylum and begin to do all sorts of mischief to men, horses and other creatures; in that case what will your countrymen do?'" },
        ] },
        { id: "p23", lines: [
          { id: "p23.l1", text: "'They will try to capture them and put them back into their asylum.'" },
        ] },
        { id: "p24", lines: [
          { id: "p24.l1", text: "'Thank you!" },
          { id: "p24.l2", text: "And you do not think it wise to keep sane people inside an asylum and let loose the insane?'" },
        ] },
        { id: "p25", lines: [
          { id: "p25.l1", text: "'Of course not!' said I laughing lightly." },
        ] },
      ],
    },
    {
      id: "s3", number: 3, title: "A lion is stronger than a man", minutes: 2,
      ask: { question: "Why, says Sultana, can the women of India not help being shut up?", expected: "Men are stronger than they are.", proofLineId: "p4.l1" },
      moment: {
        steers: ["Sultana wins the argument", "The frog climbs out of the well", "A letter home, never sent"],
      },
      paragraphs: [
        { id: "p1", lines: [
          { id: "p1.l1", text: "'As a matter of fact, in your country this very thing is done!" },
          { id: "p1.l2", text: "Men, who do or at least are capable of doing no end of mischief, are let loose and the innocent women, shut up in the zenana!" },
          { id: "p1.l3", text: "How can you trust those untrained men out of doors?'" },
        ] },
        { id: "p2", lines: [
          { id: "p2.l1", text: "'We have no hand or voice in the management of our social affairs." },
          { id: "p2.l2", text: "In India man is lord and master, he has taken to himself all powers and privileges and shut up the women in the zenana.'" },
        ] },
        { id: "p3", lines: [
          { id: "p3.l1", text: "'Why do you allow yourselves to be shut up?'" },
        ] },
        { id: "p4", lines: [
          { id: "p4.l1", text: "'Because it cannot be helped as they are stronger than women.'" },
        ] },
        { id: "p5", lines: [
          { id: "p5.l1", text: "'A lion is stronger than a man, but it does not enable him to dominate the human race." },
          { id: "p5.l2", text: "You have neglected the duty you owe to yourselves and you have lost your natural rights by shutting your eyes to your own interests.'" },
        ] },
        { id: "p6", lines: [
          { id: "p6.l1", text: "'But my dear Sister Sara, if we do everything by ourselves, what will the men do then?'" },
        ] },
        { id: "p7", lines: [
          { id: "p7.l1", text: "'They should not do anything, excuse me; they are fit for nothing." },
          { id: "p7.l2", text: "Only catch them and put them into the zenana.'" },
        ] },
        { id: "p8", lines: [
          { id: "p8.l1", text: "'But would it be very easy to catch and put them inside the four walls?' said I. 'And even if this were done, would all their business – political and commercial – also go with them into the zenana?'" },
        ] },
        { id: "p9", lines: [
          { id: "p9.l1", text: "Sister Sara made no reply." },
          { id: "p9.l2", text: "She only smiled sweetly." },
          { id: "p9.l3", text: "Perhaps she thought it useless to argue with one who was no better than a frog in a well." },
        ] },
      ],
    },
    {
      id: "s4", number: 4, title: "Two hours of work", minutes: 2,
      ask: { question: "How does Sister Sara say the officers waste their working day?", expected: "Smoking.", proofLineId: "p13.l2" },
      moment: {
        steers: ["Sultana spends a day in the laboratory", "A clerk from Calcutta visits", "The embroidery holds a message"],
      },
      paragraphs: [
        { id: "p1", lines: [
          { id: "p1.l1", text: "By this time we reached Sister Sara's house." },
          { id: "p1.l2", text: "It was situated in a beautiful heart-shaped garden." },
          { id: "p1.l3", text: "It was a bungalow with a corrugated iron roof." },
          { id: "p1.l4", text: "It was cooler and nicer than any of our rich buildings." },
          { id: "p1.l5", text: "I cannot describe how neat and how nicely furnished and how tastefully decorated it was." },
        ] },
        { id: "p2", lines: [
          { id: "p2.l1", text: "We sat side by side." },
          { id: "p2.l2", text: "She brought out of the parlour a piece of embroidery work and began putting on a fresh design." },
        ] },
        { id: "p3", lines: [
          { id: "p3.l1", text: "'Do you know knitting and needle work?'" },
        ] },
        { id: "p4", lines: [
          { id: "p4.l1", text: "'Yes; we have nothing else to do in our zenana.'" },
        ] },
        { id: "p5", lines: [
          { id: "p5.l1", text: "'But we do not trust our zenana members with embroidery!' she said laughing, 'as a man has not patience enough to pass thread through a needlehole even!'" },
        ] },
        { id: "p6", lines: [
          { id: "p6.l1", text: "'Have you done all this work yourself?'" },
          { id: "p6.l2", text: "I asked her pointing to the various pieces of embroidered teapoy cloths." },
        ] },
        { id: "p7", lines: [
          { id: "p7.l1", text: "'Yes.'" },
        ] },
        { id: "p8", lines: [
          { id: "p8.l1", text: "'How can you find time to do all these?" },
          { id: "p8.l2", text: "You have to do the office work as well?" },
          { id: "p8.l3", text: "Have you not?'" },
        ] },
        { id: "p9", lines: [
          { id: "p9.l1", text: "'Yes." },
          { id: "p9.l2", text: "I do not stick to the laboratory all day long." },
          { id: "p9.l3", text: "I finish my work in two hours.'" },
        ] },
        { id: "p10", lines: [
          { id: "p10.l1", text: "'In two hours!" },
          { id: "p10.l2", text: "How do you manage?" },
          { id: "p10.l3", text: "In our land the officers, – magistrates, for instance – work seven hours daily.'" },
        ] },
        { id: "p11", lines: [
          { id: "p11.l1", text: "'I have seen some of them doing their work." },
          { id: "p11.l2", text: "Do you think they work all the seven hours?'" },
        ] },
        { id: "p12", lines: [
          { id: "p12.l1", text: "'Certainly they do!'" },
        ] },
        { id: "p13", lines: [
          { id: "p13.l1", text: "' No, dear Sultana, they do not." },
          { id: "p13.l2", text: "They dawdle away their time in smoking." },
          { id: "p13.l3", text: "Some smoke two or three choroots during the office time." },
          { id: "p13.l4", text: "They talk much about their work, but do little." },
          { id: "p13.l5", text: "Suppose one choroot takes half an hour to burn off, and a man smokes twelve choroots daily; then you see, he wastes six hours every day in sheer smoking.'" },
        ] },
        { id: "p14", lines: [
          { id: "p14.l1", text: "We talked on various subjects, and I learned that they were not subject to any kind of epidemic disease, nor did they suffer from mosquito bites as we do." },
          { id: "p14.l2", text: "I was very much astonished to hear that in Ladyland no one died in youth except by rare accident." },
        ] },
      ],
    },
    {
      id: "s5", number: 5, title: "A kitchen without smoke (the app stops halfway)", minutes: 3,
      ask: { question: "What do the women of Ladyland cook with?", expected: "The heat of the sun.", proofLineId: "p4.l1" },
      moment: {
        steers: ["The men's army marches out", "The two universities join hands", "Sultana carries the sun-heat home"],
      },
      paragraphs: [
        { id: "p1", lines: [
          { id: "p1.l1", text: "'Will you care to see our kitchen?' she asked me." },
        ] },
        { id: "p2", lines: [
          { id: "p2.l1", text: "'With pleasure,' said I, and we went to see it." },
          { id: "p2.l2", text: "Of course the men had been asked to clear off when I was going there." },
          { id: "p2.l3", text: "The kitchen was situated in a beautiful vegetable garden." },
          { id: "p2.l4", text: "Every creeper, every tomato plant was itself an ornament." },
          { id: "p2.l5", text: "I found no smoke, nor any chimney either in the kitchen -- it was clean and bright; the windows were decorated with flower gardens." },
          { id: "p2.l6", text: "There was no sign of coal or fire." },
        ] },
        { id: "p3", lines: [
          { id: "p3.l1", text: "'How do you cook?'" },
          { id: "p3.l2", text: "I asked." },
        ] },
        { id: "p4", lines: [
          { id: "p4.l1", text: "'With solar heat,' she said, at the same time showing me the pipe, through which passed the concentrated sunlight and heat." },
          { id: "p4.l2", text: "And she cooked something then and there to show me the process." },
        ] },
        { id: "p5", lines: [
          { id: "p5.l1", text: "'How did you manage to gather and store up the sun-heat?'" },
          { id: "p5.l2", text: "I asked her in amazement." },
        ] },
        { id: "p6", lines: [
          { id: "p6.l1", text: "'Let me tell you a little of our past history then." },
          { id: "p6.l2", text: "Thirty years ago, when our present Queen was thirteen years old, she inherited the throne." },
          { id: "p6.l3", text: "She was Queen in name only, the Prime Minister really ruling the country." },
        ] },
        { id: "p7", lines: [
          { id: "p7.l1", text: "'Our good Queen liked science very much." },
          { id: "p7.l2", text: "She circulated an order that all the women in her country should be educated." },
          { id: "p7.l3", text: "Accordingly a number of girls' schools were founded and supported by the government." },
          { id: "p7.l4", text: "Education was spread far and wide among women." },
          { id: "p7.l5", text: "And early marriage also was stopped." },
          { id: "p7.l6", text: "No woman was to be allowed to marry before she was twenty-one." },
          { id: "p7.l7", text: "I must tell you that, before this change we had been kept in strict purdah.'" },
        ] },
        { id: "p8", lines: [
          { id: "p8.l1", text: "'How the tables are turned,' I interposed with a laugh." },
        ] },
        { id: "p9", lines: [
          { id: "p9.l1", text: "'But the seclusion is the same,' she said." },
          { id: "p9.l2", text: "'In a few years we had separate universities, where no men were admitted.'" },
        ] },
        { id: "p10", lines: [
          { id: "p10.l1", text: "'In the capital, where our Queen lives, there are two universities." },
          { id: "p10.l2", text: "One of these invented a wonderful balloon, to which they attached a number of pipes." },
          { id: "p10.l3", text: "By means of this captive balloon which they managed to keep afloat above the cloud-land, they could draw as much water from the atmosphere as they pleased." },
          { id: "p10.l4", text: "As the water was incessantly being drawn by the university people no cloud gathered and the ingenious Lady Principal stopped rain and storms thereby.'" },
        ] },
        { id: "p11", lines: [
          { id: "p11.l1", text: "'Really!" },
          { id: "p11.l2", text: "Now I understand why there is no mud here!' said I. But I could not understand how it was possible to accumulate water in the pipes." },
          { id: "p11.l3", text: "She explained to me how it was done, but I was unable to understand her, as my scientific knowledge was very limited." },
          { id: "p11.l4", text: "However, she went on, 'When the other university came to know of this, they became exceedingly jealous and tried to do something more extraordinary still." },
          { id: "p11.l5", text: "They invented an instrument by which they could collect as much sun-heat as they wanted." },
          { id: "p11.l6", text: "And they kept the heat stored up to be distributed among others as required." },
        ] },
      ],
    },
  ],
}
