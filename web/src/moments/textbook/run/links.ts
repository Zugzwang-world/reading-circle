// Everything the reader can cause in the running pictures, and the line of the chapter that says so.
// If the chapter doesn't say it, it isn't in this table, and then the picture doesn't do it.
// A line is written 'section/line', because line ids start again in every section.
export type Because = { says: string; line: string }

// on: they gave it back. off: they have just taken it away. stopped: what was already inside has been used up.
export type Link = { on: Because; off?: Because; stopped?: Because }

export const links: Record<string, Record<string, Link>> = {
  'leaf/s1': {
    sun: {
      on: { says: 'Light lands on the chlorophyll.', line: 's1/p4.l3' },
      off: { says: 'The sun is down. No light lands.', line: 's1/p1.l3' },
      stopped: { says: 'In the dark, the sugar stops.', line: 's2/p3.l5' },
    },
    stomata: {
      on: { says: 'Carbon dioxide drifts in and spreads to the cells.', line: 's1/p2.l4' },
      off: { says: 'Shut. The carbon dioxide waits outside.', line: 's1/p2.l2' },
      stopped: { says: 'No carbon dioxide is left inside, so no sugar.', line: 's1/p1.l3' },
    },
    water: {
      on: { says: 'Water climbs from the roots to the veins.', line: 's1/p3.l3' },
      off: { says: 'Tied. No water climbs to the leaf.', line: 's1/p3.l2' },
      stopped: { says: 'The water ran out, and the work stopped.', line: 's1/p1.l3' },
    },
  },
  'leaf/s2': {
    sun: {
      on: { says: 'Light lands, and the carriers fill with energy.', line: 's2/p2.l4' },
      off: { says: 'No light now. The wheel has only the carriers that are left.', line: 's2/p3.l4' },
      stopped: { says: 'The carriers ran out, and the sugar stopped.', line: 's2/p3.l5' },
    },
    water: {
      on: { says: 'Water is split, and oxygen comes off it.', line: 's2/p2.l2' },
      off: { says: 'Soon there is no water left to split, and no oxygen.', line: 's2/p2.l3' },
      stopped: { says: 'The first stage stopped, so the second one did too.', line: 's2/p1.l2' },
    },
    carbon: {
      on: { says: 'Carbon dioxide goes in, and sugar comes out.', line: 's2/p3.l1' },
      off: { says: 'Nothing to build sugar from.', line: 's2/p3.l1' },
      stopped: { says: 'The carriers wait, still full. Nothing has used them.', line: 's2/p3.l6' },
    },
  },
  'leaf/s3': {
    sun: {
      on: { says: 'In good light, oxygen leaves the leaf.', line: 's3/p3.l6' },
      off: { says: 'Night. The cells still need their sugar.', line: 's3/p2.l2' },
      stopped: { says: 'So the starch it kept is used.', line: 's3/p2.l6' },
    },
    stomata: {
      on: { says: 'What people and animals breathe out can come in again.', line: 's3/p3.l5' },
      off: { says: 'Shut. The oxygen cannot leave.', line: 's3/p1.l2' },
      stopped: { says: 'No carbon dioxide comes in, so no new sugar.', line: 's1/p1.l3' },
    },
    cells: { on: { says: 'Sugar gives the cells energy.', line: 's3/p2.l2' } },
    cellulose: { on: { says: 'Sugar is built into the walls of the plant.', line: 's3/p2.l3' } },
    starch: { on: { says: 'Sugar is stored as starch.', line: 's3/p2.l1' } },
  },
}

// What to say once it has been running for a while: how many pieces of sugar since the reader's last touch, and then what.
export const madeSoFar: Record<string, { after: number; because: Because }[]> = {
  'leaf/s1': [
    { after: 3, because: { says: 'Out of the three, the leaf makes sugar.', line: 's3/p1.l1' } },
    { after: 8, because: { says: 'The oxygen leaves by the same stomata.', line: 's3/p1.l2' } },
  ],
  'leaf/s2': [{ after: 4, because: { says: 'Used carriers go back to be filled again.', line: 's2/p3.l6' } }],
  'leaf/s3': [{ after: 6, because: { says: 'It keeps the sugar and lets most of the oxygen go.', line: 's3/p1.l1' } }],
}
