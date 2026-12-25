// Four short passages from the first two lectures. Every line is Faraday's own and keeps its number in the book;
// where the numbers jump, lines about drawings we do not have, or about other experiments, are left out.
// Each section carries a map: every arrow is one true sentence, and lineId is the line that says so.
import type { Book } from '../engine/types.js'

export const candle: Book = {
  id: "candle",
  title: "The Chemical History of a Candle",
  author: "Michael Faraday",
  year: "1861",
  kind: "textbook",
  language: "en-IN",
  hook: "One candle, and what is really going on in it",
  blurb: "A great scientist lights one candle in front of a room of children, and keeps asking what is really happening.",
  credit: { text: "The Chemical History of a Candle by Michael Faraday, edited by William Crookes. Out of copyright. Text from Project Gutenberg. Shortened: some lines are left out, none are changed.", source: "Project Gutenberg eBook #14474", url: "https://www.gutenberg.org/ebooks/14474", licence: "Public domain" },
  names: ["Faraday", "Hooke", "capillary attraction", "tallow", "vapour", "vaporous", "combustion", "flask", "wick", "carbon", "charcoal", "incandescent"],
  sections: [
    {
      id: "s1", number: 1, title: "The cup and the climb", minutes: 2,
      ask: { question: "What keeps the outside of the candle cool, so that a cup forms?", expected: "The air that rises along its sides.", proofLineId: "p10.l4" },
      moment: {
        map: { boxes: [{ id: "heat", label: "Heat of the candle", x: 22, y: 9 }, { id: "air", label: "Rising air", x: 14, y: 34 }, { id: "sides", label: "Sides of the wax", x: 15, y: 72 }, { id: "cup", label: "The cup", x: 33, y: 53 }, { id: "flame", label: "The flame", x: 57, y: 27 }, { id: "within", label: "Wax within", x: 37, y: 71 }, { id: "fuel", label: "Melted fuel", x: 84, y: 64 }, { id: "capillary", label: "Capillary attraction", x: 82, y: 89 }, { id: "wick", label: "Cotton wick", x: 60, y: 49 }], arrows: [{ id: "k1", from: "heat", to: "air", verb: "drives", lineId: "p10.l2" }, { id: "k2", from: "air", to: "sides", verb: "cools", lineId: "p10.l2" }, { id: "k3", from: "air", to: "cup", verb: "forms", lineId: "p10.l4" }, { id: "k4", from: "flame", to: "within", verb: "melts", lineId: "p10.l2" }, { id: "k5", from: "capillary", to: "fuel", verb: "carries", lineId: "p12.l5" }, { id: "k6", from: "fuel", to: "wick", verb: "climbs", lineId: "p13.l12" }, { id: "k7", from: "fuel", to: "flame", verb: "is gradually burned in", lineId: "p13.l12" }] },
      },
      paragraphs: [
        { id: "p10", lines: [
          { id: "p10.l1", text: "You see, then, in the first instance, that a beautiful cup is formed." },
          { id: "p10.l2", text: "As the air comes to the candle it moves upwards by the force of the current which the heat of the candle produces, and it so cools all the sides of the wax, tallow, or fuel, as to keep the edge much cooler than the part within; the part within melts by the flame that runs down the wick as far as it can go before it is extinguished, but the part on the outside does not melt." },
          { id: "p10.l4", text: "You see, therefore, that the cup is formed by this beautifully regular ascending current of air playing upon all sides, which keeps the exterior of the candle cool." },
        ] },
        { id: "p12", lines: [
          { id: "p12.l1", text: "But how does the flame get hold of the fuel?" },
          { id: "p12.l2", text: "There is a beautiful point about that—capillary attraction." },
          { id: "p12.l3", text: "“Capillary attraction!” you say,—“the attraction of hairs.”" },
          { id: "p12.l4", text: "Well, never mind the name: it was given in old times, before we had a good understanding of what the real power was." },
          { id: "p12.l5", text: "It is by what is called capillary attraction that the fuel is conveyed to the part where combustion goes on, and is deposited there, not in a careless way, but very beautifully in the very midst of the centre of action which takes place around it." },
        ] },
        { id: "p13", lines: [
          { id: "p13.l3", text: "When you wash your hands, you take a towel to wipe off the water; and it is by that kind of wetting, or that kind of attraction which makes the towel become wet with water, that the wick is made wet with the tallow." },
          { id: "p13.l4", text: "I have known some careless boys and girls (indeed, I have known it happen to careful people as well) who, having washed their hands and wiped them with a towel, have thrown the towel over the side of the basin, and before long it has drawn all the water out of the basin and conveyed it to the floor, because it happened to be thrown over the side in such a way as to serve the purpose of a syphon." },
          { id: "p13.l12", text: "In like manner the particles of melted tallow ascend the cotton and get to the top; other particles then follow by their mutual attraction for each other, and as they reach the flame they are gradually burned." },
        ] },
      ],
    },
    {
      id: "s2", number: 2, title: "Into the dark middle", minutes: 2,
      ask: { question: "What comes down the glass tube from the dark middle of the flame?", expected: "The wax of the candle, turned into a vapour.", proofLineId: "p2.l3" },
      moment: {
        map: { boxes: [{ id: "tube", label: "Glass tube", x: 47, y: 15 }, { id: "dark", label: "Dark middle of the flame", x: 14, y: 52 }, { id: "flask", label: "The flask", x: 62, y: 93 }, { id: "vapour", label: "The vapour", x: 62, y: 54 }, { id: "wax", label: "Wax of the candle", x: 36, y: 91 }, { id: "smell", label: "A nasty smell", x: 86, y: 72 }, { id: "second", label: "Flame at the far end", x: 80, y: 7 }], arrows: [{ id: "v1", from: "tube", to: "dark", verb: "goes into", lineId: "p1.l5" }, { id: "v2", from: "dark", to: "flask", verb: "sends something into", lineId: "p2.l1" }, { id: "v3", from: "wax", to: "vapour", verb: "is made into", lineId: "p2.l3" }, { id: "v4", from: "vapour", to: "flask", verb: "falls to the bottom of", lineId: "p2.l2" }, { id: "v5", from: "vapour", to: "smell", verb: "condenses, giving", lineId: "p2.l5" }, { id: "v6", from: "vapour", to: "tube", verb: "passes through", lineId: "p2.l18" }, { id: "v7", from: "vapour", to: "second", verb: "is lit, and becomes", lineId: "p2.l18" }] },
      },
      paragraphs: [
        { id: "p1", lines: [
          { id: "p1.l5", text: "Here is a candle: I am about to put the end of this glass tube into the middle of the flame—into that part which old Hooke has represented in the diagram as being rather dark, and which you can see at any time, if you will look at a candle carefully, without blowing it about." },
          { id: "p1.l6", text: "We will examine this dark part first." },
        ] },
        { id: "p2", lines: [
          { id: "p2.l1", text: "Now, I take this bent glass tube, and introduce one end into that part of the flame, and you see at once that something is coming from the flame, out at the other end of the tube; and if I put a flask there, and leave it for a little while, you will see that something from the middle part of the flame is gradually drawn out, and goes through the tube and into that flask, and there behaves very differently from what it does in the open air." },
          { id: "p2.l2", text: "It not only escapes from the end of the tube, but falls down to the bottom of the flask like a heavy substance, as indeed it is." },
          { id: "p2.l3", text: "We find that this is the wax of the candle made into a vaporous fluid—not a gas." },
          { id: "p2.l4", text: "(You must learn the difference between a gas and a vapour: a gas remains permanent, a vapour is something that will condense.)" },
          { id: "p2.l5", text: "If you blow out a candle, you perceive a very nasty smell, resulting from the condensation of this vapour." },
          { id: "p2.l18", text: "I will arrange another tube carefully in the flame, and I should not wonder if we were able, by a little care, to get that vapour to pass through the tube to the other extremity, where we will light it, and obtain absolutely the flame of the candle at a place distant from it." },
          { id: "p2.l19", text: "Now, look at that." },
          { id: "p2.l20", text: "Is not that a very pretty experiment?" },
          { id: "p2.l21", text: "Talk about laying on gas—why, we can actually lay on a candle!" },
          { id: "p2.l22", text: "And you see from this that there are clearly two different kinds of action—one the production of the vapour, and the other the combustion of it—both of which take place in particular parts of the candle." },
        ] },
      ],
    },
    {
      id: "s3", number: 3, title: "What makes the flame bright", minutes: 2,
      ask: { question: "What is the black substance from the bright part of the flame?", expected: "Carbon, the same as in the candle.", proofLineId: "p7.l9" },
      moment: {
        map: { boxes: [{ id: "tube", label: "Glass tube", x: 84, y: 17 }, { id: "brightest", label: "Brightest part", x: 47, y: 36 }, { id: "black", label: "Black particles", x: 84, y: 42 }, { id: "carbon", label: "Carbon", x: 84, y: 65 }, { id: "heat", label: "Heat of the flame", x: 15, y: 63 }, { id: "wax", label: "Vapour of the wax", x: 47, y: 80 }, { id: "solid", label: "Solid particles", x: 16, y: 37 }, { id: "brilliancy", label: "The flame's brilliancy", x: 17, y: 11 }, { id: "invisible", label: "Something invisible", x: 83, y: 90 }], arrows: [{ id: "g1", from: "tube", to: "brightest", verb: "dips into", lineId: "p7.l3" }, { id: "g2", from: "brightest", to: "black", verb: "gives", lineId: "p7.l2" }, { id: "g3", from: "black", to: "carbon", verb: "are", lineId: "p7.l9" }, { id: "g4", from: "solid", to: "brilliancy", verb: "cause", lineId: "p8.l2" }, { id: "g5", from: "heat", to: "wax", verb: "breaks up", lineId: "p9.l12" }, { id: "g6", from: "heat", to: "carbon", verb: "sets free", lineId: "p9.l12" }, { id: "g7", from: "carbon", to: "invisible", verb: "burns, and goes off as", lineId: "p9.l14" }] },
      },
      paragraphs: [
        { id: "p7", lines: [
          { id: "p7.l1", text: "Suppose I take a candle, and examine that part of it which appears brightest to our eyes." },
          { id: "p7.l2", text: "Why, there I get these black particles, which already you have seen many times evolved from the flame, and which I am now about to evolve in a different way." },
          { id: "p7.l3", text: "I will take this candle and clear away the gutterage, which occurs by reason of the currents of air; and if I now arrange a glass tube so as just to dip into this luminous part, as in our first experiment, only higher, you see the result." },
          { id: "p7.l4", text: "In place of having the same white vapour that you had before, you will now have a black vapour." },
          { id: "p7.l5", text: "There it goes, as black as ink." },
          { id: "p7.l6", text: "It is certainly very different from the white vapour; and when we put a light to it, we shall find that it does not burn, but that it puts the light out." },
          { id: "p7.l8", text: "But what is that black substance?" },
          { id: "p7.l9", text: "Why, it is the same carbon which exists in the candle." },
        ] },
        { id: "p8", lines: [
          { id: "p8.l2", text: "I have here taken three or four examples apart from the candle, on purpose to illustrate this point to you; because what I have to say is applicable to all substances, whether they burn or whether they do not burn,—that they are exceedingly bright if they retain their solid state, and that it is to this presence of solid particles in the candle-flame that it owes its brilliancy." },
        ] },
        { id: "p9", lines: [
          { id: "p9.l11", text: "I have here a piece of carbon or charcoal, which will burn and give us light exactly in the same manner as if it were burnt as part of a candle." },
          { id: "p9.l12", text: "The heat that is in the flame of a candle decomposes the vapour of the wax, and sets free the carbon particles—they rise up heated and glowing as this now glows, and then enter into the air." },
          { id: "p9.l13", text: "But the particles when burnt never pass off from a candle in the form of carbon." },
          { id: "p9.l14", text: "They go off into the air as a perfectly invisible substance, about which we shall know hereafter." },
        ] },
        { id: "p10", lines: [
          { id: "p10.l1", text: "Is it not beautiful to think that such a process is going on, and that such a dirty thing as charcoal can become so incandescent?" },
        ] },
      ],
    },
    {
      id: "s4", number: 4, title: "Where the candle goes", minutes: 2,
      ask: { question: "What makes a cold spoon go dim when you hold it over a candle?", expected: "Water.", proofLineId: "p15.l14" },
      moment: {
        map: { boxes: [{ id: "candle", label: "The candle", x: 72, y: 93 }, { id: "air", label: "Heated air", x: 52, y: 72 }, { id: "products", label: "Products of burning", x: 17, y: 92 }, { id: "jar", label: "Sides of the jar", x: 12, y: 62 }, { id: "light", label: "The light behind", x: 27, y: 29 }, { id: "spoon", label: "Cold spoon", x: 85, y: 43.5 }, { id: "water", label: "Water", x: 85, y: 10 }, { id: "dimness", label: "The dimness", x: 42, y: 10 }, { id: "liquid", label: "A liquid", x: 86, y: 30 }], arrows: [{ id: "d1", from: "candle", to: "air", verb: "sends up", lineId: "p14.l3" }, { id: "d2", from: "candle", to: "products", verb: "gives off", lineId: "p15.l8" }, { id: "d3", from: "products", to: "jar", verb: "cloud", lineId: "p15.l11" }, { id: "d4", from: "products", to: "light", verb: "dim", lineId: "p15.l11" }, { id: "d5", from: "candle", to: "spoon", verb: "dims", lineId: "p15.l12" }, { id: "d6", from: "spoon", to: "jar", verb: "grows dim, just like", lineId: "p15.l12" }, { id: "d7", from: "water", to: "dimness", verb: "causes", lineId: "p15.l14" }, { id: "d8", from: "water", to: "liquid", verb: "can be made into", lineId: "p15.l15" }] },
      },
      paragraphs: [
        { id: "p1", lines: [
          { id: "p1.l3", text: "And now, I have to ask your attention to the means by which we are enabled to ascertain what happens in any particular part of the flame—why it happens, what it does in happening, and where, after all, the whole candle goes to: because, as you know very well, a candle being brought before us and burned, disappears, if burned properly, without the least trace of dirt in the candlestick—and this is a very curious circumstance." },
        ] },
        { id: "p14", lines: [
          { id: "p14.l3", text: "From that candle ascends heated air, and two or three experiments will shew you the ascending current; but, in order to give you a notion of the quantity of matter which ascends in this way, I will make an experiment by which I shall try to imprison some of the products of this combustion." },
        ] },
        { id: "p15", lines: [
          { id: "p15.l8", text: "Now, there is going through this tube [placing a large glass tube over a candle] all the products of that candle, and you will presently see that the tube will become quite opaque." },
          { id: "p15.l9", text: "Suppose I take another candle, and place it under a jar, and then put a light on the other side, just to shew you what is going on." },
          { id: "p15.l10", text: "You see that the sides of the jar become cloudy, and the light begins to burn feebly." },
          { id: "p15.l11", text: "It is the products, you see, which make the light so dim, and this is the same thing which makes the sides of the jar so opaque." },
          { id: "p15.l12", text: "If you go home and take a spoon that has been in the cold air, and hold it over a candle—not so as to soot it—you will find that it becomes dim, just as that jar is dim." },
          { id: "p15.l13", text: "If you can get a silver dish, or something of that kind, you will make the experiment still better." },
          { id: "p15.l14", text: "And now, just to carry your thoughts forward to the time we shall next meet, let me tell you that it is water which causes the dimness; and when we next meet." },
          { id: "p15.l15", text: "I will shew you that we can make it, without difficulty, assume the form of a liquid." },
        ] },
      ],
    },
  ],
}
