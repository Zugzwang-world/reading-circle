// "Samira's Awful Lunch" by Bharati Jagannathan (Pratham Books, 2009). The whole story.
// Released by its publisher under CC BY 4.0, so it may be shared with credit; the licence is on the story's own credits page.
// Source: https://storyweaver.org.in/en/stories/921-samira-s-awful-lunch
// The text is unchanged. It is cut into lines and short sections, and the drawing prompts are ours. The pictures are not included.
import type { Book } from '../engine/types.js'

export const samiraLunch: Book = {
  id: "samira-lunch",
  title: "Samira's Awful Lunch",
  author: "Bharati Jagannathan",
  year: "2009",
  blurb: "Samira hates her packed lunch, so the animals around her school kindly offer her theirs. A funny story to read aloud, with something to draw after each part.",
  credit: { text: "This story: Samira's Awful Lunch is written by Bharati Jagannathan. © Pratham Books, 2009. Some rights reserved. Released under CC BY 4.0 license (https://creativecommons.org/licenses/by/4.0/). Published on StoryWeaver by Pratham Books. Changes: cut into lines and short sections; the drawing prompts are ours.", source: "StoryWeaver, Pratham Books", url: "https://storyweaver.org.in/en/stories/921-samira-s-awful-lunch", licence: "CC BY 4.0" },
  kind: "children",
  language: "en-IN",
  hook: "Ants, a crow and a cow offer her lunch",
  names: ["Samira", "Amma", "upma", "idli", "idlis", "paratha", "parathas", "brinjal", "pipal"],
  characters: [
    { id: "samira", name: "Samira", who: "She does not like what is in her tiffin box" },
    { id: "amma", name: "Amma", who: "Her mother, who packs it" },
  ],
  sections: [
    {
      id: "s1", number: 1, title: "The tiffin box", minutes: 1,
      ask: { question: "What did Samira say the noodles looked like?", expected: "Worms.", proofLineId: "p1.l3" },
      moment: {
        draw: { ask: "Draw a lunch box Samira would be happy to open. What is inside?" },
      },
      paragraphs: [
        { id: "p1", lines: [
          { id: "p1.l1", text: "Samira made a face when she opened her tiffin box and thought, ‘Who wants to eat parathas and brinjal curry? Not I.’" },
          { id: "p1.l2", text: "Last week Amma had given her noodles with capsicum and carrots." },
          { id: "p1.l3", text: "“The noodles are squiggly and they look like worms,” she said when she went back home." },
        ] },
        { id: "p2", lines: [
          { id: "p2.l1", text: "“I don’t like noodles.”" },
          { id: "p2.l2", text: "The next day, Amma made upma with peanuts and peas, but Samira ate only the peanuts in it and took the rest back home." },
          { id: "p2.l3", text: "“It was like wet sand,” she said when Amma asked her why she hadn’t eaten it." },
        ] },
        { id: "p3", lines: [
          { id: "p3.l1", text: "“Shall I give you idlis?” asked Amma." },
          { id: "p3.l2", text: "“Oh, yes ! They would be lovely to play with. I can toss and catch them. But I will not eat them—idlis taste like mud.”" },
          { id: "p3.l3", text: "So now there were parathas and brinjal curry." },
          { id: "p3.l4", text: "Ugh, ugh, ugh!" },
        ] },
      ],
    },
    {
      id: "s2", number: 2, title: "Ants, a butterfly and a flower", minutes: 2,
      ask: { question: "What did the ants offer Samira to eat?", expected: "The wing of a cockroach.", proofLineId: "p5.l2" },
      moment: {
        draw: { ask: "Draw one more animal in the garden, holding the lunch it would offer Samira." },
      },
      paragraphs: [
        { id: "p4", lines: [
          { id: "p4.l1", text: "Shutting her tiffin box with a bang, Samira went to the school courtyard." },
          { id: "p4.l2", text: "A row of ants crawling along the wall said, “Samira, why aren’t you eating your lunch like all the other children?”" },
          { id: "p4.l3", text: "Samira said, “I don’t like parathas. I don’t like vegetables. I don’t want any lunch.”" },
        ] },
        { id: "p5", lines: [
          { id: "p5.l1", text: "“Of course, one cannot eat vegetables,” the ants agreed." },
          { id: "p5.l2", text: "They offered her the wing of a cockroach that they were carefully carrying and said, “Now try this, it is really delicious.”" },
          { id: "p5.l3", text: "“Oh no! I don’t want any horrible cockroaches,” said Samira and ran away to the garden." },
        ] },
        { id: "p6", lines: [
          { id: "p6.l1", text: "Colourful flowers were blooming in the garden and butterflies were flitting from one to the other." },
          { id: "p6.l2", text: "An orange butterfly with black checks and stripes said, “Hello Samira! Why aren’t you eating your lunch like all the other children?”" },
        ] },
        { id: "p7", lines: [
          { id: "p7.l1", text: "Samira said, “I don’t like parathas. I don’t like vegetables. I don’t want any lunch.”" },
          { id: "p7.l2", text: "“Of course, one cannot eat vegetables,” the butterfly agreed." },
          { id: "p7.l3", text: "“Why don’t you drink some nectar from the flowers like us? It is really delicious.”" },
        ] },
        { id: "p8", lines: [
          { id: "p8.l1", text: "Samira put her tongue into the centre of a flower but could find nothing!" },
          { id: "p8.l2", text: "“I don’t want any nectar. And I think you are fooling me,” she cried." },
          { id: "p8.l3", text: "She ran to the big pipal tree in the lawn." },
        ] },
      ],
    },
    {
      id: "s3", number: 3, title: "Birds with big ideas", minutes: 2,
      ask: { question: "What did Samira say chewing the barley was like?", expected: "Eating pebbles.", proofLineId: "p12.l4" },
      moment: {
        draw: { ask: "Pick the crow or a sparrow, and draw the best lunch in the world for that bird." },
      },
      paragraphs: [
        { id: "p9", lines: [
          { id: "p9.l1", text: "A crow cawing above called, “Hello Samira! Why aren’t you eating your lunch like all the other children?”" },
          { id: "p9.l2", text: "Samira said, “I don’t like parathas. I don’t like vegetables. I don’t want any lunch.”" },
        ] },
        { id: "p10", lines: [
          { id: "p10.l1", text: "“Of course, one cannot eat vegetables,” the crow agreed, “Here, I’ll give you something nice,” and it dropped a half-eaten mouse for Samira." },
          { id: "p10.l2", text: "“Oh no! What a terrible thing! Keep your mouse for yourself,” screamed Samira and ran away to stand near the wall." },
        ] },
        { id: "p11", lines: [
          { id: "p11.l1", text: "Some sparrows were chirruping on the ledge of the wall and called out, “Hello Samira! Why aren’t you eating your lunch like all the other children?”" },
          { id: "p11.l2", text: "Samira said, “I don’t like parathas. I don’t like vegetables. I don’t want any lunch.”" },
        ] },
        { id: "p12", lines: [
          { id: "p12.l1", text: "“Of course, one cannot eat vegetables,” the sparrows agreed." },
          { id: "p12.l2", text: "“Here are some crunchy grains of barley — they are really nutritious.”" },
          { id: "p12.l3", text: "Samira chewed one and made a face." },
          { id: "p12.l4", text: "“This is like eating pebbles. Even upma is better.”" },
        ] },
        { id: "p13", lines: [
          { id: "p13.l1", text: "A kind sparrow at once asked her, “Would you like some soft, juicy worms instead? Just a minute…”" },
          { id: "p13.l2", text: "Just before it flew off to get her a worm, Samira said, “Worms indeed. No, thank you! I would much rather eat noodles,” and ran to the gate of the school." },
        ] },
      ],
    },
    {
      id: "s4", number: 4, title: "The cow at the gate", minutes: 1,
      ask: { question: "What did Samira do when she got back to her classroom?", expected: "She ate up her parathas and brinjal curry.", proofLineId: "p17.l2" },
      moment: {
        draw: { ask: "The cow is coming to your home for lunch. Draw what you put on its plate." },
      },
      paragraphs: [
        { id: "p14", lines: [
          { id: "p14.l1", text: "A cow was lazily chewing cud just outside and mooed when it saw Samira." },
          { id: "p14.l2", text: "“Hello!” it called, “Why aren’t you eating your lunch like all the other children?”" },
          { id: "p14.l3", text: "Samira said, “I don’t like parathas. I don’t like vegetables, especially brinjals. I don’t want any lunch.”" },
        ] },
        { id: "p15", lines: [
          { id: "p15.l1", text: "“Of course, cooked brinjals aren’t nice at all,” the cow agreed." },
          { id: "p15.l2", text: "“Let me bite off some of this grass for you — it is particularly sweet after the rains. You should eat it with the hibiscus bush next to you. You are so lucky. I wish I could get inside this gate.”" },
        ] },
        { id: "p16", lines: [
          { id: "p16.l1", text: "Samira was disgusted." },
          { id: "p16.l2", text: "She said, “I don’t want to eat any grass. Nor any bushes. Even idlis would taste better than grass. And I am glad the gate is closed because the hibiscus has pretty flowers and I don’t want you to eat them.”" },
        ] },
        { id: "p17", lines: [
          { id: "p17.l1", text: "Samira ran back to her classroom and opened her lunch box." },
          { id: "p17.l2", text: "‘How nice my parathas and brinjal curry are,’ she thought and quickly ate them up." },
        ] },
      ],
    },
  ],
}
