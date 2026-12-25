// The opening of The Home and the World by Rabindranath Tagore, translated by Surendranath Tagore (Macmillan, 1919).
// The novel is told by Bimala, Nikhil and Sandip in turn. These first six parts are all Bimala's, and each title says so.
// Free to use in India: the author died in 1941 and the translator in 1940, both more than 60 years ago.
// Text taken from Project Gutenberg eBook #7166: https://www.gutenberg.org/ebooks/7166
// Every reading is by a named person, with its source. None of them gives away what happens after the part it stands beside.
import type { Book } from '../engine/types.js'

export const homeAndTheWorld: Book = {
  id: "home-and-world",
  title: "The Home and the World",
  author: "Rabindranath Tagore",
  translator: "Surendranath Tagore",
  year: "1919",
  blurb: "Three people take turns telling what happened in one house in Bengal, a little over a hundred years ago. The app holds only the opening: the first six parts, about 2,900 of 67,000 words, all told by Bimala.",
  credit: { text: "From The Home and the World, translated by Surendranath Tagore (Macmillan, 1919)", source: "Project Gutenberg eBook #7166", url: "https://www.gutenberg.org/ebooks/7166", licence: "Public domain" },
  kind: "novel",
  part: true,
  language: "en-IN",
  hook: "He wants her to meet the world. She says no.",
  teller: "woman",
  names: ["Bimala", "Nikhil", "Sandip", "Miss Gilby", "Bara Rani", "Rani", "Rajah", "Calcutta", "Bengal", "Badshahs", "Moguls", "Pathans", "Manu", "Parashar", "Tagore"],
  characters: [
    { id: "bimala", name: "Bimala", who: "A young wife, who tells this part of the story" },
    { id: "nikhil", name: "Bimala's husband", who: "Nikhil, who comes from a Rajah's house", called: ["Nikhil", "husband"] },
    { id: "mother", name: "Bimala's mother", who: "The mother Bimala is said to resemble" },
  ],
  sections: [
    {
      id: "s1", number: 1, title: "Bimala: angry with her mirror", minutes: 3,
      ask: { question: "Why was Bimala angry with her mirror as a child?", expected: "She thought it was unfair of God to give her dark features.", proofLineId: "p3.l4" },
      moment: {
        views: [
          { id: "hw-desai", who: "Anita Desai", when: "1985", sortYear: 1985, text: "She knows how badly critics have treated the novel, and she stands up for it. What she treasures are its sudden bursts of light and colour, and its small moments of tenderness.", form: "summary", source: { name: "Introduction to the Penguin edition of The Home and the World", url: "https://journals.lib.unb.ca/index.php/IFR/article/download/14184/15266/" } },
        ],
        steers: ["He was awake all along", "The mirror answers back", "Her mother comes to stay"],
      },
      paragraphs: [
        { id: "p1", lines: [
          { id: "p1.l1", text: "Mother, today there comes back to mind the vermilion mark at the parting of your hair, the sari which you used to wear, with its wide red border, and those wonderful eyes of yours, full of depth and peace." },
          { id: "p1.l2", text: "They came at the start of my life's journey, like the first streak of dawn, giving me golden provision to carry me on my way." },
        ] },
        { id: "p2", lines: [
          { id: "p2.l1", text: "The sky which gives light is blue, and my mother's face was dark, but she had the radiance of holiness, and her beauty would put to shame all the vanity of the beautiful." },
        ] },
        { id: "p3", lines: [
          { id: "p3.l1", text: "Everyone says that I resemble my mother." },
          { id: "p3.l2", text: "In my childhood I used to resent this." },
          { id: "p3.l3", text: "It made me angry with my mirror." },
          { id: "p3.l4", text: "I thought that it was God's unfairness which was wrapped round my limbs—that my dark features were not my due, but had come to me by some misunderstanding." },
          { id: "p3.l5", text: "All that remained for me to ask of my God in reparation was, that I might grow up to be a model of what woman should be, as one reads it in some epic poem." },
        ] },
        { id: "p4", lines: [
          { id: "p4.l1", text: "When the proposal came for my marriage, an astrologer was sent, who consulted my palm and said, \"This girl has good signs." },
          { id: "p4.l2", text: "She will become an ideal wife.\"" },
        ] },
        { id: "p5", lines: [
          { id: "p5.l1", text: "And all the women who heard it said: \"No wonder, for she resembles her mother.\"" },
        ] },
        { id: "p6", lines: [
          { id: "p6.l1", text: "I was married into a Rajah's house." },
          { id: "p6.l2", text: "When I was a child, I was quite familiar with the description of the Prince of the fairy story." },
          { id: "p6.l3", text: "But my husband's face was not of a kind that one's imagination would place in fairyland." },
          { id: "p6.l4", text: "It was dark, even as mine was." },
          { id: "p6.l5", text: "The feeling of shrinking, which I had about my own lack of physical beauty, was lifted a little; at the same time a touch of regret was left lingering in my heart." },
        ] },
        { id: "p7", lines: [
          { id: "p7.l1", text: "But when the physical appearance evades the scrutiny of our senses and enters the sanctuary of our hearts, then it can forget itself." },
          { id: "p7.l2", text: "I know, from my childhood's experience, how devotion is beauty itself, in its inner aspect." },
          { id: "p7.l3", text: "When my mother arranged the different fruits, carefully peeled by her own loving hands, on the white stone plate, and gently waved her fan to drive away the flies while my father sat down to his meals, her service would lose itself in a beauty which passed beyond outward forms." },
          { id: "p7.l4", text: "Even in my infancy I could feel its power." },
          { id: "p7.l5", text: "It transcended all debates, or doubts, or calculations: it was pure music." },
        ] },
        { id: "p8", lines: [
          { id: "p8.l1", text: "I distinctly remember after my marriage, when, early in the morning, I would cautiously and silently get up and take the dust of my husband's feet without waking him, how at such moments I could feel the vermilion mark upon my forehead shining out like the morning star." },
        ] },
        { id: "p9", lines: [
          { id: "p9.l1", text: "One day, he happened to awake, and smiled as he asked me: \"What is that, Bimala?" },
          { id: "p9.l2", text: "What are you doing?\"" },
        ] },
      ],
    },
    {
      id: "s2", number: 2, title: "Bimala: the sandalwood box", minutes: 3,
      ask: { question: "Why does Bimala say she was touching her husband's feet?", expected: "Her heart had to worship in order to love.", proofLineId: "p10.l5" },
      moment: {
        steers: ["One day no letter comes", "Miss Gilby asks a hard question", "The grandmother finds the box"],
      },
      paragraphs: [
        { id: "p10", lines: [
          { id: "p10.l1", text: "I can never forget the shame of being detected by him." },
          { id: "p10.l2", text: "He might possibly have thought that I was trying to earn merit secretly." },
          { id: "p10.l3", text: "But no, no!" },
          { id: "p10.l4", text: "That had nothing to do with merit." },
          { id: "p10.l5", text: "It was my woman's heart, which must worship in order to love." },
        ] },
        { id: "p11", lines: [
          { id: "p11.l1", text: "My father-in-law's house was old in dignity from the days of the Badshahs." },
          { id: "p11.l2", text: "Some of its manners were of the Moguls and Pathans, some of its customs of Manu and Parashar." },
          { id: "p11.l3", text: "But my husband was absolutely modern." },
          { id: "p11.l4", text: "He was the first of the house to go through a college course and take his M.A. degree." },
          { id: "p11.l5", text: "His elder brother had died young, of drink, and had left no children." },
          { id: "p11.l6", text: "My husband did not drink and was not given to dissipation." },
          { id: "p11.l7", text: "So foreign to the family was this abstinence, that to many it hardly seemed decent!" },
          { id: "p11.l8", text: "Purity, they imagined, was only becoming in those on whom fortune had not smiled." },
          { id: "p11.l9", text: "It is the moon which has room for stains, not the stars." },
        ] },
        { id: "p12", lines: [
          { id: "p12.l1", text: "My husband's parents had died long ago, and his old grandmother was mistress of the house." },
          { id: "p12.l2", text: "My husband was the apple of her eye, the jewel on her bosom." },
          { id: "p12.l3", text: "And so he never met with much difficulty in overstepping any of the ancient usages." },
          { id: "p12.l4", text: "When he brought in Miss Gilby, to teach me and be my companion, he stuck to his resolve in spite of the poison secreted by all the wagging tongues at home and outside." },
        ] },
        { id: "p13", lines: [
          { id: "p13.l1", text: "My husband had then just got through his B.A. examination and was reading for his M.A. degree; so he had to stay in Calcutta to attend college." },
          { id: "p13.l2", text: "He used to write to me almost every day, a few lines only, and simple words, but his bold, round handwriting would look up into my face, oh, so tenderly!" },
          { id: "p13.l3", text: "I kept his letters in a sandalwood box and covered them every day with the flowers I gathered in the garden." },
        ] },
        { id: "p14", lines: [
          { id: "p14.l1", text: "At that time the Prince of the fairy tale had faded, like the moon in the morning light." },
          { id: "p14.l2", text: "I had the Prince of my real world enthroned in my heart." },
          { id: "p14.l3", text: "I was his queen." },
          { id: "p14.l4", text: "I had my seat by his side." },
          { id: "p14.l5", text: "But my real joy was, that my true place was at his feet." },
        ] },
        { id: "p15", lines: [
          { id: "p15.l1", text: "Since then, I have been educated, and introduced to the modern age in its own language, and therefore these words that I write seem to blush with shame in their prose setting." },
          { id: "p15.l2", text: "Except for my acquaintance with this modern standard of life, I should know, quite naturally, that just as my being born a woman was not in my own hands, so the element of devotion in woman's love is not like a hackneyed passage quoted from a romantic poem to be piously written down in round hand in a school-girl's copy-book." },
        ] },
        { id: "p16", lines: [
          { id: "p16.l1", text: "But my husband would not give me any opportunity for worship." },
          { id: "p16.l2", text: "That was his greatness." },
          { id: "p16.l3", text: "They are cowards who claim absolute devotion from their wives as their right; that is a humiliation for both." },
        ] },
        { id: "p17", lines: [
          { id: "p17.l1", text: "His love for me seemed to overflow my limits by its flood of wealth and service." },
          { id: "p17.l2", text: "But my necessity was more for giving than for receiving; for love is a vagabond, who can make his flowers bloom in the wayside dust, better than in the crystal jars kept in the drawing-room." },
        ] },
      ],
    },
    {
      id: "s3", number: 3, title: "Bimala: one hour each day", minutes: 3,
      ask: { question: "What does Bimala's husband say makes a man and wife equal in love?", expected: "They have the same claim on each other.", proofLineId: "p20.l1" },
      moment: {
        steers: ["She tells him what she needs", "One evening he does not come", "He asks for something at last"],
      },
      paragraphs: [
        { id: "p18", lines: [
          { id: "p18.l1", text: "My husband could not break completely with the old-time traditions which prevailed in our family." },
          { id: "p18.l2", text: "It was difficult, therefore, for us to meet at any hour of the day we pleased." },
          { id: "p18.l3", text: "I knew exactly the time that he could come to me, and therefore our meeting had all the care of loving preparation." },
          { id: "p18.l4", text: "It was like the rhyming of a poem; it had to come through the path of the metre." },
        ] },
        { id: "p19", lines: [
          { id: "p19.l1", text: "After finishing the day's work and taking my afternoon bath, I would do up my hair and renew my vermilion mark and put on my sari, carefully crinkled; and then, bringing back my body and mind from all distractions of household duties, I would dedicate it at this special hour, with special ceremonies, to one individual." },
          { id: "p19.l2", text: "That time, each day, with him was short; but it was infinite." },
        ] },
        { id: "p20", lines: [
          { id: "p20.l1", text: "My husband used to say, that man and wife are equal in love because of their equal claim on each other." },
          { id: "p20.l2", text: "I never argued the point with him, but my heart said that devotion never stands in the way of true equality; it only raises the level of the ground of meeting." },
          { id: "p20.l3", text: "Therefore the joy of the higher equality remains permanent; it never slides down to the vulgar level of triviality." },
        ] },
        { id: "p21", lines: [
          { id: "p21.l1", text: "My beloved, it was worthy of you that you never expected worship from me." },
          { id: "p21.l2", text: "But if you had accepted it, you would have done me a real service." },
          { id: "p21.l3", text: "You showed your love by decorating me, by educating me, by giving me what I asked for, and what I did not." },
          { id: "p21.l4", text: "I have seen what depth of love there was in your eyes when you gazed at me." },
          { id: "p21.l5", text: "I have known the secret sigh of pain you suppressed in your love for me." },
          { id: "p21.l6", text: "You loved my body as if it were a flower of paradise." },
          { id: "p21.l7", text: "You loved my whole nature as if it had been given you by some rare providence." },
        ] },
        { id: "p22", lines: [
          { id: "p22.l1", text: "Such lavish devotion made me proud to think that the wealth was all my own which drove you to my gate." },
          { id: "p22.l2", text: "But vanity such as this only checks the flow of free surrender in a woman's love." },
          { id: "p22.l3", text: "When I sit on the queen's throne and claim homage, then the claim only goes on magnifying itself; it is never satisfied." },
          { id: "p22.l4", text: "Can there be any real happiness for a woman in merely feeling that she has power over a man?" },
          { id: "p22.l5", text: "To surrender one's pride in devotion is woman's only salvation." },
        ] },
        { id: "p23", lines: [
          { id: "p23.l1", text: "It comes back to me today how, in the days of our happiness, the fires of envy sprung up all around us." },
          { id: "p23.l2", text: "That was only natural, for had I not stepped into my good fortune by a mere chance, and without deserving it?" },
          { id: "p23.l3", text: "But providence does not allow a run of luck to last for ever, unless its debt of honour be fully paid, day by day, through many a long day, and thus made secure." },
          { id: "p23.l4", text: "God may grant us gifts, but the merit of being able to take and hold them must be our own." },
          { id: "p23.l5", text: "Alas for the boons that slip through unworthy hands!" },
        ] },
      ],
    },
    {
      id: "s4", number: 4, title: "Bimala: a little less good", minutes: 3,
      ask: { question: "Bimala calls women's minds petty and crooked. What does her husband blame for it?", expected: "The pressure of society.", proofLineId: "p28.l3" },
      moment: {
        steers: ["The Bara Rani says thank you", "Bimala breaks her promise", "For once he says no"],
      },
      paragraphs: [
        { id: "p24", lines: [
          { id: "p24.l1", text: "My husband's grandmother and mother were both renowned for their beauty." },
          { id: "p24.l2", text: "And my widowed sister-in-law was also of a beauty rarely to be seen." },
          { id: "p24.l3", text: "When, in turn, fate left them desolate, the grandmother vowed she would not insist on having beauty for her remaining grandson when he married." },
          { id: "p24.l4", text: "Only the auspicious marks with which I was endowed gained me an entry into this family—otherwise, I had no claim to be here." },
        ] },
        { id: "p25", lines: [
          { id: "p25.l1", text: "In this house of luxury, but few of its ladies had received their meed of respect." },
          { id: "p25.l2", text: "They had, however, got used to the ways of the family, and managed to keep their heads above water, buoyed up by their dignity as Ranis of an ancient house, in spite of their daily tears being drowned in the foam of wine, and by the tinkle of the \"dancing girls\" anklets." },
          { id: "p25.l3", text: "Was the credit due to me that my husband did not touch liquor, nor squander his manhood in the markets of woman's flesh?" },
          { id: "p25.l4", text: "What charm did I know to soothe the wild and wandering mind of men?" },
          { id: "p25.l5", text: "It was my good luck, nothing else." },
          { id: "p25.l6", text: "For fate proved utterly callous to my sister-in-law." },
          { id: "p25.l7", text: "Her festivity died out, while yet the evening was early, leaving the light of her beauty shining in vain over empty halls—burning and burning, with no accompanying music!" },
        ] },
        { id: "p26", lines: [
          { id: "p26.l1", text: "His sister-in-law affected a contempt for my husband's modern notions." },
          { id: "p26.l2", text: "How absurd to keep the family ship, laden with all the weight of its time-honoured glory, sailing under the colours of his slip of a girl-wife alone!" },
          { id: "p26.l3", text: "Often have I felt the lash of scorn." },
          { id: "p26.l4", text: "\"A thief who had stolen a husband's love!\"" },
          { id: "p26.l5", text: "\"A sham hidden in the shamelessness of her new-fangled finery!\"" },
          { id: "p26.l6", text: "The many-coloured garments of modern fashion with which my husband loved to adorn me roused jealous wrath." },
          { id: "p26.l7", text: "\"Is not she ashamed to make a show-window of herself—and with her looks, too!\"" },
        ] },
        { id: "p27", lines: [
          { id: "p27.l1", text: "My husband was aware of all this, but his gentleness knew no bounds." },
          { id: "p27.l2", text: "He used to implore me to forgive her." },
        ] },
        { id: "p28", lines: [
          { id: "p28.l1", text: "I remember I once told him: \"Women's minds are so petty, so crooked!\"" },
          { id: "p28.l2", text: "\"Like the feet of Chinese women,\" he replied." },
          { id: "p28.l3", text: "\"Has not the pressure of society cramped them into pettiness and crookedness?" },
          { id: "p28.l4", text: "They are but pawns of the fate which gambles with them." },
          { id: "p28.l5", text: "What responsibility have they of their own?\"" },
        ] },
        { id: "p29", lines: [
          { id: "p29.l1", text: "My sister-in-law never failed to get from my husband whatever she wanted." },
          { id: "p29.l2", text: "He did not stop to consider whether her requests were right or reasonable." },
          { id: "p29.l3", text: "But what exasperated me most was that she was not grateful for this." },
          { id: "p29.l4", text: "I had promised my husband that I would not talk back at her, but this set me raging all the more, inwardly." },
          { id: "p29.l5", text: "I used to feel that goodness has a limit, which, if passed, somehow seems to make men cowardly." },
          { id: "p29.l6", text: "Shall I tell the whole truth?" },
          { id: "p29.l7", text: "I have often wished that my husband had the manliness to be a little less good." },
        ] },
        { id: "p30", lines: [
          { id: "p30.l1", text: "My sister-in-law, the Bara Rani, was still young and had no pretensions to saintliness." },
          { id: "p30.l2", text: "Rather, her talk and jest and laugh inclined to be forward." },
          { id: "p30.l3", text: "The young maids with whom she surrounded herself were also impudent to a degree." },
          { id: "p30.l4", text: "But there was none to gainsay her—for was not this the custom of the house?" },
          { id: "p30.l5", text: "It seemed to me that my good fortune in having a stainless husband was a special eyesore to her." },
          { id: "p30.l6", text: "He, however, felt more the sorrow of her lot than the defects of her character." },
        ] },
      ],
    },
    {
      id: "s5", number: 5, title: "Bimala: the fish stew argument", minutes: 3,
      ask: { question: "Why does Nikhil want Bimala to come out into the world?", expected: "Only if they meet and know each other there will their love be true.", proofLineId: "p45.l3" },
      moment: {
        views: [
          { id: "hw-sarkar", who: "Tanika Sarkar", when: "2003", sortYear: 2003, text: "The boldest thing in the book, for her, is what Nikhil tries to do with his marriage. He wants love to rest on two minds meeting, not on rules about what a wife owes her husband.", form: "summary", source: { name: "\"Many Faces of Love\", in P. K. Datta (ed.), Rabindranath Tagore's The Home and the World: A Critical Companion", url: "https://gitanjaliandbeyond.co.uk/wp-content/uploads/2018/05/Complete-MS-formatted-June-2020_compressed-1-2.pdf" } },
        ],
        steers: ["Bimala walks through the gate", "She goes, but without him", "He stops asking"],
      },
      paragraphs: [
        { id: "p31", lines: [
          { id: "p31.l1", text: "My husband was very eager to take me out of purdah." },
        ] },
        { id: "p32", lines: [
          { id: "p32.l1", text: "One day I said to him: \"What do I want with the outside world?\"" },
        ] },
        { id: "p33", lines: [
          { id: "p33.l1", text: "\"The outside world may want you,\" he replied." },
        ] },
        { id: "p34", lines: [
          { id: "p34.l1", text: "\"If the outside world has got on so long without me, it may go on for some time longer." },
          { id: "p34.l2", text: "It need not pine to death for want of me.\"" },
        ] },
        { id: "p35", lines: [
          { id: "p35.l1", text: "\"Let it perish, for all I care!" },
          { id: "p35.l2", text: "That is not troubling me." },
          { id: "p35.l3", text: "I am thinking about myself.\"" },
        ] },
        { id: "p36", lines: [
          { id: "p36.l1", text: "\"Oh, indeed." },
          { id: "p36.l2", text: "Tell me what about yourself?\"" },
        ] },
        { id: "p37", lines: [
          { id: "p37.l1", text: "My husband was silent, with a smile." },
        ] },
        { id: "p38", lines: [
          { id: "p38.l1", text: "I knew his way, and protested at once: \"No, no, you are not going to run away from me like that!" },
          { id: "p38.l2", text: "I want to have this out with you.\"" },
        ] },
        { id: "p39", lines: [
          { id: "p39.l1", text: "\"Can one ever finish a subject with words?\"" },
        ] },
        { id: "p40", lines: [
          { id: "p40.l1", text: "\"Do stop speaking in riddles." },
          { id: "p40.l2", text: "Tell me...\"" },
        ] },
        { id: "p41", lines: [
          { id: "p41.l1", text: "\"What I want is, that I should have you, and you should have me, more fully in the outside world." },
          { id: "p41.l2", text: "That is where we are still in debt to each other.\"" },
        ] },
        { id: "p42", lines: [
          { id: "p42.l1", text: "\"Is anything wanting, then, in the love we have here at home?\"" },
        ] },
        { id: "p43", lines: [
          { id: "p43.l1", text: "\"Here you are wrapped up in me." },
          { id: "p43.l2", text: "You know neither what you have, nor what you want.\"" },
        ] },
        { id: "p44", lines: [
          { id: "p44.l1", text: "\"I cannot bear to hear you talk like this.\"" },
        ] },
        { id: "p45", lines: [
          { id: "p45.l1", text: "\"I would have you come into the heart of the outer world and meet reality." },
          { id: "p45.l2", text: "Merely going on with your household duties, living all your life in the world of household conventions and the drudgery of household tasks—you were not made for that!" },
          { id: "p45.l3", text: "If we meet, and recognize each other, in the real world, then only will our love be true.\"" },
        ] },
        { id: "p46", lines: [
          { id: "p46.l1", text: "\"If there be any drawback here to our full recognition of each other, then I have nothing to say." },
          { id: "p46.l2", text: "But as for myself, I feel no want.\"" },
        ] },
        { id: "p47", lines: [
          { id: "p47.l1", text: "\"Well, even if the drawback is only on my side, why shouldn't you help to remove it?\"" },
        ] },
        { id: "p48", lines: [
          { id: "p48.l1", text: "Such discussions repeatedly occurred." },
          { id: "p48.l2", text: "One day he said: \"The greedy man who is fond of his fish stew has no compunction in cutting up the fish according to his need." },
          { id: "p48.l3", text: "But the man who loves the fish wants to enjoy it in the water; and if that is impossible he waits on the bank; and even if he comes back home without a sight of it he has the consolation of knowing that the fish is all right." },
          { id: "p48.l4", text: "Perfect gain is the best of all; but if that is impossible, then the next best gain is perfect losing.\"" },
        ] },
      ],
    },
    {
      id: "s6", number: 6, title: "Bimala: a very full cage", minutes: 2,
      ask: { question: "Why did Bimala not leave the zenana?", expected: "It did not seem important enough to hurt the grandmother for.", proofLineId: "p49.l6" },
      moment: {
        views: [
          { id: "hw-tagore-1915", who: "Rabindranath Tagore", when: "1915", sortYear: 1915, text: "The true answer is this: the purpose of writing a novel is to write a novel. In plain words, I write a story because it pleases me.", form: "quote", source: { name: "\"Tika-tippani\" (Notes and Comments), Sabuj Patra, Nov-Dec 1915: his reply to a woman reader who had written to ask what the novel was for (our English translation)", url: "https://bn.wikisource.org/wiki/%E0%A6%AA%E0%A6%BE%E0%A6%A4%E0%A6%BE:%E0%A6%B0%E0%A6%AC%E0%A7%80%E0%A6%A8%E0%A7%8D%E0%A6%A6%E0%A7%8D%E0%A6%B0-%E0%A6%B0%E0%A6%9A%E0%A6%A8%E0%A6%BE%E0%A6%AC%E0%A6%B2%E0%A7%80_(%E0%A6%85%E0%A6%B7%E0%A7%8D%E0%A6%9F%E0%A6%AE_%E0%A6%96%E0%A6%A3%E0%A7%8D%E0%A6%A1)_-_%E0%A6%AC%E0%A6%BF%E0%A6%B6%E0%A7%8D%E0%A6%AC%E0%A6%AD%E0%A6%BE%E0%A6%B0%E0%A6%A4%E0%A7%80.pdf/%E0%A7%AB%E0%A7%A9%E0%A7%AD" } },
        ],
        steers: ["The grandmother opens the door", "Bimala writes her own book", "A visitor asks to meet her"],
      },
      paragraphs: [
        { id: "p49", lines: [
          { id: "p49.l1", text: "I never liked the way my husband had of talking on this subject, but that is not the reason why I refused to leave the zenana." },
          { id: "p49.l2", text: "His grandmother was still alive." },
          { id: "p49.l3", text: "My husband had filled more than a hundred and twenty per cent of the house with the twentieth century, against her taste; but she had borne it uncomplaining." },
          { id: "p49.l4", text: "She would have borne it, likewise, if the daughter-in-law of the Rajah's house had left its seclusion." },
          { id: "p49.l5", text: "She was even prepared for this happening." },
          { id: "p49.l6", text: "But I did not consider it important enough to give her the pain of it." },
          { id: "p49.l7", text: "I have read in books that we are called \"caged birds\"." },
          { id: "p49.l8", text: "I cannot speak for others, but I had so much in this cage of mine that there was not room for it in the universe—at least that is what I then felt." },
        ] },
        { id: "p50", lines: [
          { id: "p50.l1", text: "The grandmother, in her old age, was very fond of me." },
          { id: "p50.l2", text: "At the bottom of her fondness was the thought that, with the conspiracy of favourable stars which attended me, I had been able to attract my husband's love." },
          { id: "p50.l3", text: "Were not men naturally inclined to plunge downwards?" },
          { id: "p50.l4", text: "None of the others, for all their beauty, had been able to prevent their husbands going headlong into the burning depths which consumed and destroyed them." },
          { id: "p50.l5", text: "She believed that I had been the means of extinguishing this fire, so deadly to the men of the family." },
          { id: "p50.l6", text: "So she kept me in the shelter of her bosom, and trembled if I was in the least bit unwell." },
        ] },
        { id: "p51", lines: [
          { id: "p51.l1", text: "His grandmother did not like the dresses and ornaments my husband brought from European shops to deck me with." },
          { id: "p51.l2", text: "But she reflected: \"Men will have some absurd hobby or other, which is sure to be expensive." },
          { id: "p51.l3", text: "It is no use trying to check their extravagance; one is glad enough if they stop short of ruin." },
          { id: "p51.l4", text: "If my Nikhil had not been busy dressing up his wife there is no knowing whom else he might have spent his money on!\"" },
          { id: "p51.l5", text: "So whenever any new dress of mine arrived she used to send for my husband and make merry over it." },
        ] },
        { id: "p52", lines: [
          { id: "p52.l1", text: "Thus it came about that it was her taste which changed." },
          { id: "p52.l2", text: "The influence of the modern age fell so strongly upon her, that her evenings refused to pass if I did not tell her stories out of English books." },
        ] },
      ],
    },
  ],
}
