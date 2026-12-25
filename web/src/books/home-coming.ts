// "The Home-Coming" by Rabindranath Tagore, translated by C. F. Andrews with the author's help,
// from The Hungry Stones and Other Stories (Macmillan, 1916). The whole story.
// Free to use in India: Tagore died in 1941 and Andrews in 1940, both more than 60 years ago.
// Text taken from Project Gutenberg eBook #2518, spelling slips and all: https://www.gutenberg.org/ebooks/2518
import type { Book } from '../engine/types.js'

export const homeComing: Book = {
  id: "home-coming",
  title: "The Home-Coming",
  author: "Rabindranath Tagore",
  translator: "C. F. Andrews, with the author",
  year: "1916",
  kind: "novel",
  language: "en-IN",
  hook: "The boy nobody wanted at home",
  blurb: "Phatik leads every mischief in the village, until an uncle offers to take him to the city. The whole story, in seven short sittings.",
  credit: { text: "From The Hungry Stones and Other Stories (Macmillan, 1916)", source: "Project Gutenberg eBook #2518", url: "https://www.gutenberg.org/ebooks/2518", licence: "Public domain" },
  names: ["Phatik Chakravorti", "Phatik", "Makhan", "Bishamber", "Chakravorti", "Dada", "Calcutta", "Bombay"],
  characters: [
    { id: "phatik", name: "Phatik", who: "Ringleader among the boys of the village" },
    { id: "makhan", name: "Makhan", who: "His younger brother, who will not move" },
  ],
  sections: [
    {
      id: "s1", number: 1, title: "The log", minutes: 2,
      ask: { question: "What does Phatik tell the boys to do when his brother will not get off the log?", expected: "Roll the log with Makhan still on it.", proofLineId: "p4.l4" },
      moment: {
        steers: ["Phatik says sorry", "Makhan tells their mother", "A stranger steps off a boat"],
      },
      paragraphs: [
        { id: "p1", lines: [
          { id: "p1.l1", text: "Phatik Chakravorti was ringleader among the boys of the village." },
          { id: "p1.l2", text: "A new mischief got into his head." },
          { id: "p1.l3", text: "There was a heavy log lying on the mud-flat of the river waiting to be shaped into a mast for a boat." },
          { id: "p1.l4", text: "He decided that they should all work together to shift the log by main force from its place and roll it away." },
          { id: "p1.l5", text: "The owner of the log would be angry and surprised, and they would all enjoy the fun." },
          { id: "p1.l6", text: "Every one seconded the proposal, and it was carried unanimously." },
        ] },
        { id: "p2", lines: [
          { id: "p2.l1", text: "But just as the fun was about to begin, Makhan, Phatik's younger brother, sauntered up, and sat down on the log in front of them all without a word." },
          { id: "p2.l2", text: "The boys were puzzled for a moment." },
          { id: "p2.l3", text: "He was pushed, rather timidly, by one of the boys and told to get up but he remained quite unconcerned." },
          { id: "p2.l4", text: "He appeared like a young philosopher meditating on the futility of games." },
          { id: "p2.l5", text: "Phatik was furious." },
          { id: "p2.l6", text: "\"Makhan,\" he cried, \"if you don't get down this minute I'll thrash you!\"" },
        ] },
        { id: "p3", lines: [
          { id: "p3.l1", text: "Makhan only moved to a more comfortable position." },
        ] },
        { id: "p4", lines: [
          { id: "p4.l1", text: "Now, if Phatik was to keep his regal dignity before the public, it was clear he ought to carry out his threat." },
          { id: "p4.l2", text: "But his courage failed him at the crisis." },
          { id: "p4.l3", text: "His fertile brain, however, rapidly seized upon a new manoeuvre which would discomfit his brother and afford his followers an added amusement." },
          { id: "p4.l4", text: "He gave the word of command to roll the log and Makhan over together." },
          { id: "p4.l5", text: "Makhan heard the order, and made it a point of honour to stick on." },
          { id: "p4.l6", text: "But he overlooked the fact, like those who attempt earthly fame in other matters, that there was peril in it." },
        ] },
        { id: "p5", lines: [
          { id: "p5.l1", text: "The boys began to heave at the log with all their might, calling out, \"One, two, three, go,\" At the word \"go\" the log went; and with it went Makhan's philosophy, glory and all." },
        ] },
        { id: "p6", lines: [
          { id: "p6.l1", text: "All the other boys shouted themselves hoarse with delight." },
          { id: "p6.l2", text: "But Phatik was a little frightened." },
          { id: "p6.l3", text: "He knew what was coming." },
          { id: "p6.l4", text: "And, sure enough, Makhan rose from Mother Earth blind as Fate and screaming like the Furies." },
          { id: "p6.l5", text: "He rushed at Phatik and scratched his face and beat him and kicked him, and then went crying home." },
          { id: "p6.l6", text: "The first act of the drama was over." },
        ] },
      ],
    },
    {
      id: "s2", number: 2, title: "The stranger", minutes: 3,
      ask: { question: "Who does the grey-haired stranger turn out to be?", expected: "The brother of Phatik's mother.", proofLineId: "p10.l2" },
      moment: {
        steers: ["Makhan owns up to the lie", "The uncle takes Phatik's side", "Phatik runs off to the barge"],
      },
      paragraphs: [
        { id: "p1", lines: [
          { id: "p1.l1", text: "Phatik wiped his face, and sat down on the edge of a sunken barge on the river bank, and began to chew a piece of grass." },
          { id: "p1.l2", text: "A boat came up to the landing, and a middle-aged man, with grey hair and dark moustache, stepped on shore." },
          { id: "p1.l3", text: "He saw the boy sitting there doing nothing, and asked him where the Chakravortis lived." },
          { id: "p1.l4", text: "Phatik went on chewing the grass, and said: \"Over there,\" but it was quite impossible to tell where he pointed." },
          { id: "p1.l5", text: "The stranger asked him again." },
          { id: "p1.l6", text: "He swung his legs to and fro on the side of the barge, and said; \"Go and find out,\" and continued to chew the grass as before." },
        ] },
        { id: "p2", lines: [
          { id: "p2.l1", text: "But now a servant came down from the house, and told Phatik his mother wanted him." },
          { id: "p2.l2", text: "Phatik refused to move." },
          { id: "p2.l3", text: "But the servant was the master on this occasion." },
          { id: "p2.l4", text: "He took Phatik up roughly, and carried him, kicking and struggling in impotent rage." },
        ] },
        { id: "p3", lines: [
          { id: "p3.l1", text: "When Phatik came into the house, his mother saw him." },
          { id: "p3.l2", text: "She called out angrily: \"So you have been hitting Makhan again?\"" },
        ] },
        { id: "p4", lines: [
          { id: "p4.l1", text: "Phatik answered indignantly: \"No, I haven't; who told you that?\"" },
        ] },
        { id: "p5", lines: [
          { id: "p5.l1", text: "His mother shouted: \"Don't tell lies! You have.\"" },
        ] },
        { id: "p6", lines: [
          { id: "p6.l1", text: "Phatik said suddenly: \"I tell you, I haven't. You ask Makhan!\"" },
          { id: "p6.l2", text: "But Makhan thought it best to stick to his previous statement." },
          { id: "p6.l3", text: "He said: \"Yes, mother. Phatik did hit me.\"" },
        ] },
        { id: "p7", lines: [
          { id: "p7.l1", text: "Phatik's patience was already exhausted." },
          { id: "p7.l2", text: "He could not hear this injustice." },
          { id: "p7.l3", text: "He rushed at Makban, and hammered him with blows: \"Take that\" he cried, \"and that, and that, for telling lies.\"" },
        ] },
        { id: "p8", lines: [
          { id: "p8.l1", text: "His mother took Makhan's side in a moment, and pulled Phatik away, beating him with her hands." },
          { id: "p8.l2", text: "When Phatik pushed her aside, she shouted out: \"What I you little villain! would you hit your own mother?\"" },
        ] },
        { id: "p9", lines: [
          { id: "p9.l1", text: "It was just at this critical juncture that the grey-haired stranger arrived." },
          { id: "p9.l2", text: "He asked what was the matter." },
          { id: "p9.l3", text: "Phatik looked sheepish and ashamed." },
        ] },
        { id: "p10", lines: [
          { id: "p10.l1", text: "But when his mother stepped back and looked at the stranger, her anger was changed to surprise." },
          { id: "p10.l2", text: "For she recognised her brother, and cried: \"Why, Dada! Where have you come from?\"" },
          { id: "p10.l3", text: "As she said these words, she bowed to the ground and touched his feet." },
          { id: "p10.l4", text: "Her brother had gone away soon after she had married, and he had started business in Bombay." },
          { id: "p10.l5", text: "His sister had lost her husband while he was In Bombay." },
          { id: "p10.l6", text: "Bishamber had now come back to Calcutta, and had at once made enquiries about his sister." },
          { id: "p10.l7", text: "He had then hastened to see her as soon as he found out where she was." },
        ] },
      ],
    },
    {
      id: "s3", number: 3, title: "An uncle's offer", minutes: 2,
      ask: { question: "What upsets Phatik's mother, even though she is relieved to see him go?", expected: "How eager he is to get away from home.", proofLineId: "p2.l4" },
      moment: {
        steers: ["Phatik writes to his mother", "One of the cousins wants a friend", "The aunt softens for a day"],
      },
      paragraphs: [
        { id: "p1", lines: [
          { id: "p1.l1", text: "The next few days were full of rejoicing." },
          { id: "p1.l2", text: "The brother asked after the education of the two boys." },
          { id: "p1.l3", text: "He was told by his sister that Phatik was a perpetual nuisance." },
          { id: "p1.l4", text: "He was lazy, disobedient, and wild." },
          { id: "p1.l5", text: "But Makhan was as good as gold, as quiet as a lamb, and very fond of reading, Bishamber kindly offered to take Phatik off his sister's hands, and educate him with his own children in Calcutta." },
          { id: "p1.l6", text: "The widowed mother readily agreed." },
          { id: "p1.l7", text: "When his uncle asked Phatik If he would like to go to Calcutta with him, his joy knew no bounds, and he said; \"Oh, yes, uncle!\"" },
          { id: "p1.l8", text: "In a way that made it quite clear that he meant it." },
        ] },
        { id: "p2", lines: [
          { id: "p2.l1", text: "It was an immense relief to the mother to get rid of Phatik." },
          { id: "p2.l2", text: "She had a prejudice against the boy, and no love was lost between the two brothers." },
          { id: "p2.l3", text: "She was in daily fear that he would either drown Makhan some day in the river, or break his head in a fight, or run him into some danger or other." },
          { id: "p2.l4", text: "At the same time she was somewhat distressed to see Phatik's extreme eagerness to get away." },
        ] },
        { id: "p3", lines: [
          { id: "p3.l1", text: "Phatik, as soon as all was settled, kept asking his uncle every minute when they were to start." },
          { id: "p3.l2", text: "He was on pins and needles all day long with excitement, and lay awake most of the night." },
          { id: "p3.l3", text: "He bequeathed to Makhan, in perpetuity, his fishing-rod, his big kite and his marbles." },
          { id: "p3.l4", text: "Indeed, at this time of departure his generosity towards Makhan was unbounded." },
        ] },
        { id: "p4", lines: [
          { id: "p4.l1", text: "When they reached Calcutta, Phatik made the acquaintance of his aunt for the first time." },
          { id: "p4.l2", text: "She was by no means pleased with this unnecessary addition to her family." },
          { id: "p4.l3", text: "She found her own three boys quite enough to manage without taking any one else." },
          { id: "p4.l4", text: "And to bring a village lad of fourteen into their midst was terribly upsetting." },
          { id: "p4.l5", text: "Bishamber should really have thought twice before committing such an indiscretion." },
        ] },
      ],
    },
    {
      id: "s4", number: 4, title: "Fourteen", minutes: 2,
      ask: { question: "Deep down, what does a boy of fourteen want most, according to the story?", expected: "To be noticed and loved.", proofLineId: "p2.l1" },
      moment: {
        steers: ["His aunt remembers being fourteen", "Phatik breaks something by helping", "Makhan sends the marbles back"],
      },
      paragraphs: [
        { id: "p1", lines: [
          { id: "p1.l1", text: "In this world of human affairs there is no worse nuisance than a boy at the age of fourteen." },
          { id: "p1.l2", text: "He is neither ornamental, nor useful." },
          { id: "p1.l3", text: "It is impossible to shower affection on him as on a little boy; and he is always getting in the way." },
          { id: "p1.l4", text: "If he talks with a childish lisp he is called a baby, and if he answers in a grown-up way he is called impertinent." },
          { id: "p1.l5", text: "In fact any talk at all from him is resented." },
          { id: "p1.l6", text: "Then he is at the unattractive, growing age." },
          { id: "p1.l7", text: "He grows out of his clothes with indecent haste; his voice grows hoarse and breaks and quavers; his face grows suddenly angular and unsightly." },
          { id: "p1.l8", text: "It is easy to excuse the shortcomings of early childhood, but it is hard to tolerate even unavoidable lapses in a boy of fourteen." },
          { id: "p1.l9", text: "The lad himself becomes painfully self-conscious." },
          { id: "p1.l10", text: "When he talks with elderly people he is either unduly forward, or else so unduly shy that he appears ashamed of his very existence." },
        ] },
        { id: "p2", lines: [
          { id: "p2.l1", text: "Yet it is at this very age when in his heart of hearts a young lad most craves for recognition and love; and he becomes the devoted slave of any one who shows him consideration." },
          { id: "p2.l2", text: "But none dare openly love him, for that would be regarded as undue indulgence, and therefore bad for the boy." },
          { id: "p2.l3", text: "So, what with scolding and chiding, he becomes very much like a stray dog that has lost his master." },
        ] },
        { id: "p3", lines: [
          { id: "p3.l1", text: "For a boy of fourteen his own home is the only Paradise." },
          { id: "p3.l2", text: "To live in a strange house with strange people is little short of torture, while the height of bliss is to receive the kind looks of women, and never to be slighted by them." },
        ] },
        { id: "p4", lines: [
          { id: "p4.l1", text: "It was anguish to Phatik to be the unwelcome guest in his aunt's house, despised by this elderly woman, and slighted, on every occasion." },
          { id: "p4.l2", text: "If she ever asked him to do anything for her, he would be so overjoyed that he would overdo it; and then she would tell him not to be so stupid, but to get on with his lessons." },
        ] },
      ],
    },
    {
      id: "s5", number: 5, title: "No open country", minutes: 2,
      ask: { question: "Who is on Phatik's mind most of all, day and night?", expected: "His mother.", proofLineId: "p1.l6" },
      moment: {
        steers: ["Phatik sets out for home tonight", "A kite lands on the terrace", "The teacher asks what is wrong"],
      },
      paragraphs: [
        { id: "p1", lines: [
          { id: "p1.l1", text: "The cramped atmosphere of neglect in his aunt's house oppressed Phatik so much that he felt that he could hardly breathe." },
          { id: "p1.l2", text: "He wanted to go out into the open country and fill his lungs and breathe freely." },
          { id: "p1.l3", text: "But there was no open country to go to." },
          { id: "p1.l4", text: "Surrounded on all sides by Calcutta houses and walls, he would dream night after night of his village home, and long to be back there." },
          { id: "p1.l5", text: "He remembered the glorious meadow where he used to fly his kite all day long; the broad river-banks where he would wander about the livelong day singing and shouting for joy; the narrow brook where he could go and dive and swim at any time he liked." },
          { id: "p1.l6", text: "He thought of his band of boy companions over whom he was despot; and, above all, the memory of that tyrant mother of his, who had such a prejudice against him, occupied him day and night." },
          { id: "p1.l7", text: "A kind of physical love like that of animals; a longing to be in the presence of the one who is loved; an inexpressible wistfulness during absence; a silent cry of the inmost heart for the mother, like the lowing of a calf in the twilight;-this love, which was almost an animal instinct, agitated the shy, nervous, lean, uncouth and ugly boy." },
          { id: "p1.l8", text: "No one could understand it, but it preyed upon his mind continually." },
        ] },
        { id: "p2", lines: [
          { id: "p2.l1", text: "There was no more backward boy in the whole school than Phatik." },
          { id: "p2.l2", text: "He gaped and remained silent when the teacher asked him a question, and like an overladen ass patiently suffered all the blows that came down on his back." },
          { id: "p2.l3", text: "When other boys were out at play, he stood wistfully by the window and gazed at the roofs of the distant houses." },
          { id: "p2.l4", text: "And if by chance he espied children playing on the open terrace of any roof, his heart would ache with longing." },
        ] },
        { id: "p3", lines: [
          { id: "p3.l1", text: "One day he summoned up all his courage, and asked his uncle: \"Uncle, when can I go home?\"" },
        ] },
        { id: "p4", lines: [
          { id: "p4.l1", text: "His uncle answered; \"Wait till the holidays come.\"" },
          { id: "p4.l2", text: "But the holidays would not come till November, and there was a long time still to wait." },
        ] },
      ],
    },
    {
      id: "s6", number: 6, title: "The lost lesson-book", minutes: 2,
      ask: { question: "Where was Phatik going when he was picked up and brought back?", expected: "Home.", proofLineId: "p6.l1" },
      moment: {
        steers: ["The uncle promises to take him home", "A cousin finds the lost book", "The constable tells where he found him"],
      },
      paragraphs: [
        { id: "p1", lines: [
          { id: "p1.l1", text: "One day Phatik lost his lesson-book." },
          { id: "p1.l2", text: "Even with the help of books he had found it very difficult indeed to prepare his lesson." },
          { id: "p1.l3", text: "Now it was impossible." },
          { id: "p1.l4", text: "Day after day the teacher would cane him unmercifully." },
          { id: "p1.l5", text: "His condition became so abjectly miserable that even his cousins were ashamed to own him." },
          { id: "p1.l6", text: "They began to jeer and insult him more than the other boys." },
          { id: "p1.l7", text: "He went to his aunt at last, and told her that he had lost his book." },
        ] },
        { id: "p2", lines: [
          { id: "p2.l1", text: "His aunt pursed her lips in contempt, and said: \"You great clumsy, country lout. How can I afford, with all my family, to buy you new books five times a month?\"" },
        ] },
        { id: "p3", lines: [
          { id: "p3.l1", text: "That night, on his way back from school, Phatik had a bad headache with a fit of shivering." },
          { id: "p3.l2", text: "He felt he was going to have an attack of malarial fever." },
          { id: "p3.l3", text: "His one great fear was that he would be a nuisance to his aunt." },
        ] },
        { id: "p4", lines: [
          { id: "p4.l1", text: "The next morning Phatik was nowhere to be seen." },
          { id: "p4.l2", text: "All searches in the neighbourhood proved futile." },
          { id: "p4.l3", text: "The rain had been pouring in torrents all night, and those who went out in search of the boy got drenched through to the skin." },
          { id: "p4.l4", text: "At last Bisbamber asked help from the police." },
        ] },
        { id: "p5", lines: [
          { id: "p5.l1", text: "At the end of the day a police van stopped at the door before the house." },
          { id: "p5.l2", text: "It was still raining and the streets were all flooded." },
          { id: "p5.l3", text: "Two constables brought out Phatik in their arms and placed him before Bishamber." },
          { id: "p5.l4", text: "He was wet through from head to foot, muddy all over, his face and eyes flushed red with fever, and his limbs all trembling." },
          { id: "p5.l5", text: "Bishamber carried him in his arms, and took him into the inner apartments." },
          { id: "p5.l6", text: "When his wife saw him, she exclaimed; \"What a heap of trouble this boy has given us. Hadn't you better send him home?\"" },
        ] },
        { id: "p6", lines: [
          { id: "p6.l1", text: "Phatik heard her words, and sobbed out loud: \"Uncle, I was just going home; but they dragged me back again.\"" },
        ] },
      ],
    },
    {
      id: "s7", number: 7, title: "The holidays", minutes: 2,
      ask: { question: "What does Phatik tell his mother at the very end?", expected: "That the holidays have come.", proofLineId: "p10.l1" },
      moment: {
        steers: ["Makhan comes with the kite", "The fever breaks before dawn", "His mother tells it, years later"],
      },
      paragraphs: [
        { id: "p1", lines: [
          { id: "p1.l1", text: "The fever rose very high, and all that night the boy was delirious." },
          { id: "p1.l2", text: "Bishamber brought in a doctor." },
          { id: "p1.l3", text: "Phatik opened his eyes flushed with fever, and looked up to the ceiling, and said vacantly: \"Uncle, have the holidays come yet? May I go home?\"" },
        ] },
        { id: "p2", lines: [
          { id: "p2.l1", text: "Bishamber wiped the tears from his own eyes, and took Phatik's lean and burning hands in his own, and sat by him through the night." },
          { id: "p2.l2", text: "The boy began again to mutter." },
          { id: "p2.l3", text: "At last his voice became excited: \"Mother,\" he cried, \"don't beat me like that! Mother! I am telling the truth!\"" },
        ] },
        { id: "p3", lines: [
          { id: "p3.l1", text: "The next day Phatik became conscious for a short time." },
          { id: "p3.l2", text: "He turned his eyes about the room, as if expecting some one to come." },
          { id: "p3.l3", text: "At last, with an air of disappointment, his head sank back on the pillow." },
          { id: "p3.l4", text: "He turned his face to the wall with a deep sigh." },
        ] },
        { id: "p4", lines: [
          { id: "p4.l1", text: "Bishamber knew his thoughts, and, bending down his head, whispered: \"Phatik, I have sent for your mother.\"" },
          { id: "p4.l2", text: "The day went by." },
          { id: "p4.l3", text: "The doctor said in a troubled voice that the boy's condition was very critical." },
        ] },
        { id: "p5", lines: [
          { id: "p5.l1", text: "Phatik began to cry out; \"By the mark!--three fathoms. By the mark--four fathoms. By the mark-.\"" },
          { id: "p5.l2", text: "He had heard the sailor on the river-steamer calling out the mark on the plumb-line." },
          { id: "p5.l3", text: "Now he was himself plumbing an unfathomable sea." },
        ] },
        { id: "p6", lines: [
          { id: "p6.l1", text: "Later in the day Phatik's mother burst into the room like a whirlwind, and began to toss from side to side and moan and cry in a loud voice." },
        ] },
        { id: "p7", lines: [
          { id: "p7.l1", text: "Bishamber tried to calm her agitation, but she flung herself on the bed, and cried: \"Phatik, my darling, my darling.\"" },
        ] },
        { id: "p8", lines: [
          { id: "p8.l1", text: "Phatik stopped his restless movements for a moment." },
          { id: "p8.l2", text: "His hands ceased beating up and down." },
          { id: "p8.l3", text: "He said: \"Eh?\"" },
        ] },
        { id: "p9", lines: [
          { id: "p9.l1", text: "The mother cried again: \"Phatik, my darling, my darling.\"" },
        ] },
        { id: "p10", lines: [
          { id: "p10.l1", text: "Phatik very slowly turned his head and, without seeing anybody, said: \"Mother, the holidays have come.\"" },
        ] },
      ],
    },
  ],
}
