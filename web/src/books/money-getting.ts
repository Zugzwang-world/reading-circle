// Five pieces from The Art of Money Getting by P. T. Barnum (1880).
// Free to use in India: Barnum died in 1891, more than 60 years ago.
// Text taken from Project Gutenberg eBook #8581: https://www.gutenberg.org/ebooks/8581
import type { Book } from '../engine/types.js'

export const moneyGetting: Book = {
  id: "money-getting",
  title: "The Art of Money Getting",
  author: "P. T. Barnum",
  year: "1880",
  kind: "selfhelp",
  part: true,
  language: "en-IN",
  hook: "Easy to make, hard to keep",
  blurb: "A showman's plain talk from 1880 on spending, saving and debt. Five short pieces from a longer book. The prices are old and American, and it is his opinion, not financial advice.",
  credit: { text: "From The Art of Money Getting by P. T. Barnum (1880)", source: "Project Gutenberg eBook #8581", url: "https://www.gutenberg.org/ebooks/8581", licence: "Public domain" },
  names: ["P. T. Barnum", "Barnum", "Dr. Franklin", "Mr. Micawber", "Dickens", "Mrs. Grundy", "Mr. Beecher", "Horatio"],
  sections: [
    {
      id: "s1", number: 1, title: "As plain as the road to the mill", minutes: 2,
      ask: { question: "What does Barnum say is the most difficult thing in the world?", expected: "Keeping the money you have made.", proofLineId: "p2.l2" },
      moment: {
        tries: [
          { id: "t1", text: "Write down what came in and what went out this week. Two numbers, nothing more.", lineId: "p2.l5" },
          { id: "t2", text: "Skip one small thing you were going to buy today, and note its price.", lineId: "p2.l4" },
          { id: "t3", text: "Ask someone older how they kept money when they had little.", lineId: "p2.l2" },
        ],
      },
      paragraphs: [
        { id: "p1", lines: [
          { id: "p1.l1", text: "In the United States, where we have more land than people, it is not at all difficult for persons in good health to make money." },
          { id: "p1.l2", text: "In this comparatively new field there are so many avenues of success open, so many vocations which are not crowded, that any person of either sex who is willing, at least for the time being, to engage in any respectable occupation that offers, may find lucrative employment." },
        ] },
        { id: "p2", lines: [
          { id: "p2.l1", text: "Those who really desire to attain an independence, have only to set their minds upon it, and adopt the proper means, as they do in regard to any other object which they wish to accomplish, and the thing is easily done." },
          { id: "p2.l2", text: "But however easy it may be found to make money, I have no doubt many of my hearers will agree it is the most difficult thing in the world to keep it." },
          { id: "p2.l3", text: "The road to wealth is, as Dr. Franklin truly says, \"as plain as the road to the mill.\"" },
          { id: "p2.l4", text: "It consists simply in expending less than we earn; that seems to be a very simple problem." },
          { id: "p2.l5", text: "Mr. Micawber, one of those happy creations of the genial Dickens, puts the case in a strong light when he says that to have annual income of twenty pounds per annum, and spend twenty pounds and sixpence, is to be the most miserable of men; whereas, to have an income of only twenty pounds, and spend but nineteen pounds and sixpence is to be the happiest of mortals." },
          { id: "p2.l6", text: "Many of my readers may say, \"we understand this: this is economy, and we know economy is wealth; we know we can't eat our cake and keep it also.\"" },
          { id: "p2.l7", text: "Yet I beg to say that perhaps more cases of failure arise from mistakes on this point than almost any other." },
          { id: "p2.l8", text: "The fact is, many people think they understand economy when they really do not." },
        ] },
      ],
    },
    {
      id: "s2", number: 2, title: "Two columns", minutes: 2,
      ask: { question: "What does Barnum advise if you earn well but have nothing left at the end of the year?", expected: "Write down everything you spend.", proofLineId: "p1.l5" },
      moment: {
        tries: [
          { id: "t1", text: "List today's spending in two columns: needed, and nice to have.", lineId: "p1.l6" },
          { id: "t2", text: "Mend one thing you were about to replace.", lineId: "p1.l2" },
          { id: "t3", text: "Name one thing you bought for other people's eyes.", lineId: "p1.l8" },
        ],
      },
      paragraphs: [
        { id: "p1", lines: [
          { id: "p1.l1", text: "True economy consists in always making the income exceed the out-go." },
          { id: "p1.l2", text: "Wear the old clothes a little longer if necessary; dispense with the new pair of gloves; mend the old dress: live on plainer food if need be; so that, under all circumstances, unless some unforeseen accident occurs, there will be a margin in favor of the income." },
          { id: "p1.l3", text: "A penny here, and a dollar there, placed at interest, goes on accumulating, and in this way the desired result is attained." },
          { id: "p1.l4", text: "It requires some training, perhaps, to accomplish this economy, but when once used to it, you will find there is more satisfaction in rational saving than in irrational spending." },
          { id: "p1.l5", text: "Here is a recipe which I recommend: I have found it to work an excellent cure for extravagance, and especially for mistaken economy: When you find that you have no surplus at the end of the year, and yet have a good income, I advise you to take a few sheets of paper and form them into a book and mark down every item of expenditure." },
          { id: "p1.l6", text: "Post it every day or week in two columns, one headed \"necessaries\" or even \"comforts\", and the other headed \"luxuries,\" and you will find that the latter column will be double, treble, and frequently ten times greater than the former." },
          { id: "p1.l7", text: "The real comforts of life cost but a small portion of what most of us can earn." },
          { id: "p1.l8", text: "Dr. Franklin says \"it is the eyes of others and not our own eyes which ruin us. If all the world were blind except myself I should not care for fine clothes or furniture.\"" },
          { id: "p1.l9", text: "It is the fear of what Mrs. Grundy may say that keeps the noses of many worthy families to the grindstone." },
          { id: "p1.l10", text: "In America many persons like to repeat \"we are all free and equal,\" but it is a great mistake in more senses than one." },
        ] },
      ],
    },
    {
      id: "s3", number: 3, title: "A dead horse", minutes: 2,
      ask: { question: "What does debt rob a person of, according to Barnum?", expected: "Their self-respect.", proofLineId: "p1.l6" },
      moment: {
        tries: [
          { id: "t1", text: "Write down everyone you owe, and how much. Only the list, tonight.", lineId: "p1.l2" },
          { id: "t2", text: "Turn off pay-later on one app you use.", lineId: "p2.l4" },
          { id: "t3", text: "Wait one night before buying anything on credit.", lineId: "p2.l3" },
        ],
      },
      paragraphs: [
        { id: "p1", lines: [
          { id: "p1.l1", text: "Young men starting in life should avoid running into debt." },
          { id: "p1.l2", text: "There is scarcely anything that drags a person down like debt." },
          { id: "p1.l3", text: "It is a slavish position to get in, yet we find many a young man, hardly out of his \"teens,\" running in debt." },
          { id: "p1.l4", text: "He meets a chum and says, \"Look at this: I have got trusted for a new suit of clothes.\"" },
          { id: "p1.l5", text: "He seems to look upon the clothes as so much given to him; well, it frequently is so, but, if he succeeds in paying and then gets trusted again, he is adopting a habit which will keep him in poverty through life." },
          { id: "p1.l6", text: "Debt robs a man of his self-respect, and makes him almost despise himself." },
          { id: "p1.l7", text: "Grunting and groaning and working for what he has eaten up or worn out, and now when he is called upon to pay up, he has nothing to show for his money; this is properly termed \"working for a dead horse.\"" },
          { id: "p1.l8", text: "I do not speak of merchants buying and selling on credit, or of those who buy on credit in order to turn the purchase to a profit." },
          { id: "p1.l9", text: "The old Quaker said to his farmer son, \"John, never get trusted; but if thee gets trusted for anything, let it be for 'manure,' because that will help thee pay it back again.\"" },
        ] },
        { id: "p2", lines: [
          { id: "p2.l1", text: "Mr. Beecher advised young men to get in debt if they could to a small amount in the purchase of land, in the country districts." },
          { id: "p2.l2", text: "\"If a young man,\" he says, \"will only get in debt for some land and then get married, these two things will keep him straight, or nothing will.\"" },
          { id: "p2.l3", text: "This may be safe to a limited extent, but getting in debt for what you eat and drink and wear is to be avoided." },
          { id: "p2.l4", text: "Some families have a foolish habit of getting credit at \"the stores,\" and thus frequently purchase many things which might have been dispensed with." },
        ] },
      ],
    },
    {
      id: "s4", number: 4, title: "Servant or master", minutes: 2,
      ask: { question: "Why is the lender better off every morning when he wakes up?", expected: "The interest has grown during the night.", proofLineId: "p2.l7" },
      moment: {
        tries: [
          { id: "t1", text: "Find the interest rate on one loan or card you have.", lineId: "p2.l7" },
          { id: "t2", text: "Put your next payment date in your calendar.", lineId: "p1.l3" },
          { id: "t3", text: "Check whether your savings are earning any interest at all.", lineId: "p3.l5" },
        ],
      },
      paragraphs: [
        { id: "p1", lines: [
          { id: "p1.l1", text: "It is all very well to say; \"I have got trusted for sixty days, and if I don't have the money the creditor will think nothing about it.\"" },
          { id: "p1.l2", text: "There is no class of people in the world, who have such good memories as creditors." },
          { id: "p1.l3", text: "When the sixty days run out, you will have to pay." },
          { id: "p1.l4", text: "If you do not pay, you will break your promise, and probably resort to a falsehood." },
          { id: "p1.l5", text: "You may make some excuse or get in debt elsewhere to pay it, but that only involves you the deeper." },
        ] },
        { id: "p2", lines: [
          { id: "p2.l1", text: "A good-looking, lazy young fellow, was the apprentice boy, Horatio." },
          { id: "p2.l2", text: "His employer said, \"Horatio, did you ever see a snail?\"" },
          { id: "p2.l3", text: "\"I--think--I--have,\" he drawled out." },
          { id: "p2.l4", text: "\"You must have met him then, for I am sure you never overtook one,\" said the \"boss.\"" },
          { id: "p2.l5", text: "Your creditor will meet you or overtake you and say, \"Now, my young friend, you agreed to pay me; you have not done it, you must give me your note.\"" },
          { id: "p2.l6", text: "You give the note on interest and it commences working against you; \"it is a dead horse.\"" },
          { id: "p2.l7", text: "The creditor goes to bed at night and wakes up in the morning better off than when he retired to bed, because his interest has increased during the night, but you grow poorer while you are sleeping, for the interest is accumulating against you." },
        ] },
        { id: "p3", lines: [
          { id: "p3.l1", text: "Money is in some respects like fire; it is a very excellent servant but a terrible master." },
          { id: "p3.l2", text: "When you have it mastering you; when interest is constantly piling up against you, it will keep you down in the worst kind of slavery." },
          { id: "p3.l3", text: "But let money work for you, and you have the most devoted servant in the world." },
          { id: "p3.l4", text: "It is no \"eye-servant.\"" },
          { id: "p3.l5", text: "There is nothing animate or inanimate that will work so faithfully as money when placed at interest, well secured." },
          { id: "p3.l6", text: "It works night and day, and in wet or dry weather." },
        ] },
      ],
    },
    {
      id: "s5", number: 5, title: "With all your might", minutes: 2,
      ask: { question: "Why does one man get rich while his neighbour stays poor?", expected: "He does his business thoroughly, and the neighbour only half does it.", proofLineId: "p1.l3" },
      moment: {
        tries: [
          { id: "t1", text: "Do one put-off thing now, before you close this page.", lineId: "p1.l1" },
          { id: "t2", text: "Take one half-done job and finish it properly.", lineId: "p1.l2" },
          { id: "t3", text: "Name one thing you are waiting to turn up, and one step towards it.", lineId: "p2.l2" },
        ],
      },
      paragraphs: [
        { id: "p1", lines: [
          { id: "p1.l1", text: "Work at it, if necessary, early and late, in season and out of season, not leaving a stone unturned, and never deferring for a single hour that which can be done just as well now." },
          { id: "p1.l2", text: "The old proverb is full of truth and meaning, \"Whatever is worth doing at all, is worth doing well.\"" },
          { id: "p1.l3", text: "Many a man acquires a fortune by doing his business thoroughly, while his neighbor remains poor for life, because he only half does it." },
          { id: "p1.l4", text: "Ambition, energy, industry, perseverance, are indispensable requisites for success in business." },
        ] },
        { id: "p2", lines: [
          { id: "p2.l1", text: "Fortune always favors the brave, and never helps a man who does not help himself." },
          { id: "p2.l2", text: "It won't do to spend your time like Mr. Micawber, in waiting for something to \"turn up.\"" },
          { id: "p2.l3", text: "To such men one of two things usually \"turns up:\" the poorhouse or the jail; for idleness breeds bad habits, and clothes a man in rags." },
          { id: "p2.l4", text: "The poor spendthrift vagabond says to a rich man:" },
        ] },
        { id: "p3", lines: [
          { id: "p3.l1", text: "\"I have discovered there is enough money in the world for all of us, if it was equally divided; this must be done, and we shall all be happy together.\"" },
        ] },
        { id: "p4", lines: [
          { id: "p4.l1", text: "\"But,\" was the response, \"if everybody was like you, it would be spent in two months, and what would you do then?\"" },
        ] },
        { id: "p5", lines: [
          { id: "p5.l1", text: "\"Oh! divide again; keep dividing, of course!\"" },
        ] },
        { id: "p6", lines: [
          { id: "p6.l1", text: "I was recently reading in a London paper an account of a like philosophic pauper who was kicked out of a cheap boarding-house because he could not pay his bill, but he had a roll of papers sticking out of his coat pocket, which, upon examination, proved to be his plan for paying off the national debt of England without the aid of a penny." },
        ] },
      ],
    },
  ],
}
