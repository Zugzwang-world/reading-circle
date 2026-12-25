// Four passages from the Meditations of Marcus Aurelius, translated by George Long
// (printed as The Thoughts of the Emperor M. Aurelius Antoninus, 1862).
// Free to use in India: Marcus Aurelius died in 180 and Long in 1879, more than 60 years ago.
// Text taken from Project Gutenberg eBook #15877: https://www.gutenberg.org/ebooks/15877
// Words in [brackets] are Long's own additions, as printed.
import type { Book } from '../engine/types.js'

export const meditations: Book = {
  id: "meditations",
  title: "Meditations",
  author: "Marcus Aurelius",
  translator: "George Long",
  year: "1862",
  kind: "selfhelp",
  part: true,
  language: "en-IN",
  hook: "Notes an emperor wrote to himself",
  blurb: "A Roman emperor talks himself through difficult people, bad luck and getting out of bed. Four passages from the twelve books of his private notes.",
  credit: { text: "From The Thoughts of Marcus Aurelius Antoninus, translated by George Long", source: "Project Gutenberg eBook #15877", url: "https://www.gutenberg.org/ebooks/15877", licence: "Public domain" },
  teller: "man",
  names: ["Marcus Aurelius", "George Long"],
  sections: [
    {
      id: "s1", number: 1, title: "Before you meet anyone", minutes: 1,
      ask: { question: "Why do difficult people behave as they do, according to Marcus Aurelius?", expected: "They do not know what is good and what is evil.", proofLineId: "p1.l2" },
      moment: {
        tries: [
          { id: "t1", text: "Before tomorrow's first message, name the person who may test your patience.", lineId: "p1.l1" },
          { id: "t2", text: "Think of one thing that person may not know, and say it to yourself once.", lineId: "p1.l2" },
          { id: "t3", text: "Do one small job together with someone who annoys you.", lineId: "p1.l4" },
        ],
      },
      paragraphs: [
        { id: "p1", lines: [
          { id: "p1.l1", text: "Begin the morning by saying to thyself, I shall meet with the busybody, the ungrateful, arrogant, deceitful, envious, unsocial." },
          { id: "p1.l2", text: "All these things happen to them by reason of their ignorance of what is good and evil." },
          { id: "p1.l3", text: "But I who have seen the nature of the good that it is beautiful, and of the bad that it is ugly, and the nature of him who does wrong, that it is akin to me; not [only] of the same blood or seed, but that it participates in [the same] intelligence and [the same] portion of the divinity, I can neither be injured by any of them, for no one can fix on me what is ugly, nor can I be angry with my kinsman, nor hate him." },
          { id: "p1.l4", text: "For we are made for co-operation, like feet, like hands, like eyelids, like the rows of the upper and lower teeth." },
          { id: "p1.l5", text: "To act against one another, then, is contrary to nature; and it is acting against one another to be vexed and to turn away." },
        ] },
      ],
    },
    {
      id: "s2", number: 2, title: "A place to go back to", minutes: 1,
      ask: { question: "Where does Marcus Aurelius say a person finds the most quiet?", expected: "In their own soul.", proofLineId: "p1.l3" },
      moment: {
        tries: [
          { id: "t1", text: "Sit for three minutes where you are, eyes closed, and go nowhere.", lineId: "p1.l2" },
          { id: "t2", text: "Choose one short sentence to come back to when the day gets loud.", lineId: "p1.l4" },
          { id: "t3", text: "Put one thing in order that has been bothering you.", lineId: "p1.l3" },
        ],
      },
      paragraphs: [
        { id: "p1", lines: [
          { id: "p1.l1", text: "Men seek retreats for themselves, houses in the country, sea-shores, and mountains; and thou too art wont to desire such things very much." },
          { id: "p1.l2", text: "But this is altogether a mark of the most common sort of men, for it is in thy power whenever thou shalt choose to retire into thyself." },
          { id: "p1.l3", text: "For nowhere either with more quiet or more freedom from trouble does a man retire than into his own soul, particularly when he has within him such thoughts that by looking into them he is immediately in perfect tranquillity; and I affirm that tranquillity is nothing else than the good ordering of the mind." },
          { id: "p1.l4", text: "Constantly then give to thyself this retreat, and renew thyself; and let thy principles be brief and fundamental, which, as soon as thou shalt recur to them, will be sufficient to cleanse the soul completely, and to send thee back free from all discontent with the things to which thou returnest." },
        ] },
      ],
    },
    {
      id: "s3", number: 3, title: "The rock and the waves", minutes: 2,
      ask: { question: "What does Marcus Aurelius tell himself to be like when trouble keeps coming?", expected: "A headland that stands firm while the waves break against it.", proofLineId: "p1.l1" },
      moment: {
        tries: [
          { id: "t1", text: "Write down one thing that went wrong this week, and one thing it did not touch.", lineId: "p2.l8" },
          { id: "t2", text: "When something goes wrong tomorrow, wait one minute before you say so.", lineId: "p1.l1" },
          { id: "t3", text: "Tell someone about a hard day you came through.", lineId: "p2.l2" },
        ],
      },
      paragraphs: [
        { id: "p1", lines: [
          { id: "p1.l1", text: "Be like the promontory against which the waves continually break, but it stands firm and tames the fury of the water around it." },
        ] },
        { id: "p2", lines: [
          { id: "p2.l1", text: "Unhappy am I because this has happened to me?" },
          { id: "p2.l2", text: "Not so, but happy am I, though this has happened to me, because I continue free from pain, neither crushed by the present nor fearing the future." },
          { id: "p2.l3", text: "For such a thing as this might have happened to every man; but every man would not have continued free from pain on such an occasion." },
          { id: "p2.l4", text: "Why then is that rather a misfortune than this a good fortune?" },
          { id: "p2.l5", text: "And dost thou in all cases call that a man's misfortune which is not a deviation from man's nature?" },
          { id: "p2.l6", text: "And does a thing seem to thee to be a deviation from man's nature, when it is not contrary to the will of man's nature?" },
          { id: "p2.l7", text: "Well, thou knowest the will of nature." },
          { id: "p2.l8", text: "Will then this which has happened prevent thee from being just, magnanimous, temperate, prudent, secure against inconsiderate opinions and falsehood; will it prevent thee from having modesty, freedom, and everything else, by the presence of which man's nature obtains all that is its own?" },
          { id: "p2.l9", text: "Remember too on every occasion which leads thee to vexation to apply this principle; not that this is a misfortune, but that to bear it nobly is good fortune." },
        ] },
      ],
    },
    {
      id: "s4", number: 4, title: "Getting out of bed", minutes: 2,
      ask: { question: "What should you tell yourself when you do not want to get up?", expected: "That you are rising to do the work of a human being.", proofLineId: "p1.l1" },
      moment: {
        tries: [
          { id: "t1", text: "Tonight, decide the first thing you will do when you get up.", lineId: "p1.l1" },
          { id: "t2", text: "Watch one bird or ant at work for a full minute.", lineId: "p1.l4" },
          { id: "t3", text: "Give fifteen minutes to the craft you love, before anything else.", lineId: "p1.l9" },
        ],
      },
      paragraphs: [
        { id: "p1", lines: [
          { id: "p1.l1", text: "In the morning when thou risest unwillingly, let this thought be present,--I am rising to the work of a human being." },
          { id: "p1.l2", text: "Why then am I dissatisfied if I am going to do the things for which I exist and for which I was brought into the world?" },
          { id: "p1.l3", text: "Or have I been made for this, to lie in the bed-clothes and keep myself warm?--But this is more pleasant.--Dost thou exist then to take thy pleasure, and not at all for action or exertion?" },
          { id: "p1.l4", text: "Dost thou not see the little plants, the little birds, the ants, the spiders, the bees working together to put in order their several parts of the universe?" },
          { id: "p1.l5", text: "And art thou unwilling to do the work of a human being, and dost thou not make haste to do that which, is according to thy nature?" },
          { id: "p1.l6", text: "But it is necessary to take rest also.--It is necessary." },
          { id: "p1.l7", text: "However, Nature has fixed bounds to this too: she has fixed bounds to eating and drinking, and yet thou goest beyond these bounds, beyond what is sufficient; yet in thy acts it is not so, but thou stoppest short of what thou canst do." },
          { id: "p1.l8", text: "So thou lovest not thyself, for if thou didst, thou wouldst love thy nature and her will." },
          { id: "p1.l9", text: "But those who love their several arts exhaust themselves in working at them unwashed and without food; but thou valuest thy own nature less than the turner values the turning art, or the dancer the dancing art, or the lover of money values his money, or the vain-glorious man his little glory." },
          { id: "p1.l10", text: "And such men, when they have a violent affection to a thing, choose neither to eat nor to sleep rather than to perfect the things which they care for." },
          { id: "p1.l11", text: "But are the acts which concern society more vile in thy eyes and less worthy of thy labor?" },
        ] },
      ],
    },
  ],
}
