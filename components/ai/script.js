// The loggd ai demo conversation (from "loggd ai — chat flow script").
// Each step: what the user said (shown as their bubble), what the ai answers (blocks), and what they can tap next.
// Ratings, counts and match % are placeholders for the demo.

export const TOP5 = [
  { id: 'control', why: 'same universe and the same Oldest House weirdness; ranged powers instead of melee', match: 94 },
  { id: 'devil-may-cry-5', why: 'the melee combat control resonant gets compared to most', match: 91 },
  { id: 'alan-wake', why: "Remedy's shared universe, heavier on story and horror", match: 87 },
  { id: 'hi-fi-rush', why: 'stylish combo combat with a lighter tone', match: 82 },
  { id: 'prey', why: 'strange powers in a facility that bends the rules', match: 79 },
];

export const STEPS = {
  rating: {
    user: 'why is this rated a 4.2?',
    thinking: 'reading 2.8k ratings and 1.1k reviews of control resonant…',
    ai: [
      { t: 'text', v: 'most players rate it 4 or 5 stars. they love the switch to fast melee combat and how manhattan folds and rearranges itself between fights.' },
      { t: 'text', v: "the lower scores mostly say the same two things: they miss the service weapon from control, and the last few bosses spike in difficulty." },
      { t: 'source', v: 'from 2.8k ratings · 1.1k written reviews · spoilers hidden' },
    ],
    next: [{ label: 'similar games?', go: 'similar' }, { label: 'would i like this game?', go: 'likeit' }],
  },
  likeit: {
    user: 'would i like this game?',
    ai: [{ t: 'text', v: "probably. you rated elden ring and hollow knight 5 stars, and players who loved those rate resonant 4.4 on average. the late difficulty spikes are the part you'd most likely notice." }],
    next: [{ label: 'similar games?', go: 'similar' }],
  },
  start: {
    user: 'find games like control resonant',
    thinking: 'matching control resonant against your top rated and 2.8k player logs…',
    ai: [
      { t: 'text', v: 'here are 5 games that play like control resonant. i weighted them toward fast, close-up combat, since you rated elden ring and hollow knight 5 stars.' },
      { t: 'list', v: TOP5 },
      { t: 'source', v: 'from your logs + 2.8k players who logged control resonant' },
    ],
    next: [{ label: 'what are these about?', go: 'about' }, { label: 'which is shortest?', go: 'shortest' }],
  },
  get similar() { return { ...STEPS.start, user: 'similar games?' }; },
  shortest: {
    user: 'which is shortest?',
    ai: [{ t: 'text', v: 'hi-fi rush, at about 10 hours. devil may cry 5 is close behind at about 15 and has the combat closest to resonant.' }, { t: 'source', v: 'hours from player logs' }],
    next: [{ label: 'what are these about?', go: 'about' }, { label: 'i want the closest combat', go: 'pick' }],
  },
  about: {
    user: 'what are these about?',
    ai: [
      { t: 'text', v: 'quick versions, no spoilers:' },
      { t: 'bullets', v: [
        ['control', 'Jesse Faden takes over a secret agency inside a building that rearranges itself. ~12 hrs'],
        ['devil may cry 5', 'three demon hunters, three fighting styles, one ruined city. ~15 hrs'],
        ['alan wake', 'a writer searches a mountain town while his own story comes true around him. ~11 hrs'],
        ['hi-fi rush', 'every attack lands on the beat in a fight against a robot corporation. ~10 hrs'],
        ['prey', 'use alien powers against the aliens on an overrun space station. ~16 hrs'],
      ] },
      { t: 'source', v: 'hours from player logs · summaries from game pages' },
    ],
    next: [{ label: 'i want the closest combat', go: 'pick' }, { label: 'i want the best story', go: 'story' }, { label: 'surprise me', go: 'pick' }],
  },
  story: {
    user: 'i want the best story',
    ai: [{ t: 'text', v: "alan wake. it's the same Remedy universe as resonant, and players rate its story the highest of the five. if combat matters more, devil may cry 5 is the closer match." }],
    next: [{ label: 'i want the closest combat', go: 'pick' }],
  },
  pick: {
    user: "i want the one with combat closest to resonant. i've got this weekend.",
    ai: [
      { t: 'text', v: "go with devil may cry 5. it's the game previews compare resonant's melee to, and most players finish it in about 15 hours, so a weekend is realistic." },
      { t: 'game', v: 'devil-may-cry-5' },
      { t: 'text', v: 'want a quick summary here, or should i open the game page?' },
    ],
    next: [{ label: 'open the page', go: 'open', primary: true }, { label: 'quick summary', go: 'summary' }],
  },
  summary: {
    user: 'quick summary',
    ai: [{ t: 'bullets', v: [
      ['who you play', 'nero, dante and v, and each one fights differently'],
      ['how it plays', 'combos and style ranks; mashing earns a low rank'],
      ['what players love', 'the boss fights and replaying on harder modes'],
    ] }],
    next: [{ label: 'open the page', go: 'open', primary: true }],
  },
  open: {
    user: 'open the page',
    action: { navigate: '/game/devil-may-cry-5' },
    ai: [
      { t: 'divider', v: 'opened devil may cry 5' },
      { t: 'text', v: "here's devil may cry 5. scroll around, i'll stay here if you have questions." },
    ],
    // after a short wait (or reaching reviews) the ai offers the next step
    later: { delay: 4000, go: 'nudge' },
    next: [],
  },
  nudge: {
    ai: [{ t: 'text', v: 'want to see how other players logged this one? 11.2k people have rated it, and 2 of your friends have played it.' }],
    next: [{ label: 'show me', go: 'reviews', primary: true }, { label: 'not now', go: 'notnow' }],
  },
  notnow: { user: 'not now', ai: [{ t: 'text', v: "no problem. i'm here if you need me." }], next: [{ label: 'show me how players logged it', go: 'reviews' }] },
  reviews: {
    user: 'show me',
    action: { scrollTo: 'reviews' },
    ai: [
      { t: 'text', v: 'what players say, from 2,340 reviews:' },
      { t: 'bullets', v: [
        ['loved', 'the combat depth and how different the three characters feel'],
        ['mixed', "the story is thin; most say it's there to set up fights"],
        ['tip', 'players who replayed on a harder mode rated it highest'],
      ] },
      { t: 'text', v: 'most people logged it as completed in 12–18 hours. 68% rated it 4 stars or more.' },
      { t: 'source', v: 'summarised from 2,340 player reviews · spoilers hidden' },
      { t: 'text', v: 'your friend juno has a public journal for it, 6 entries.' },
    ],
    next: [{ label: "read juno's journal", go: 'juno', primary: true }, { label: 'see all reviews', go: 'allreviews' }],
  },
  allreviews: { user: 'see all reviews', action: { scrollTo: 'reviews' }, ai: [{ t: 'text', v: "they're on the page now. juno's journal is the most detailed one from your friends." }], next: [{ label: "read juno's journal", go: 'juno', primary: true }] },
  juno: {
    user: "read juno's journal",
    action: { navigate: '/u/juno/devil-may-cry-5' },
    ai: [
      { t: 'divider', v: "opened juno's journal" },
      { t: 'text', v: 'juno played it across 3 weekends and rated it 5 stars. their entries track learning one character at a time, and entry 4 is where it clicked.' },
    ],
    next: [{ label: 'would i like it as much?', go: 'match' }, { label: 'take me back to the game', go: 'back' }],
  },
  back: { user: 'take me back to the game', action: { navigate: '/game/devil-may-cry-5' }, ai: [{ t: 'divider', v: 'opened devil may cry 5' }], next: [{ label: 'would i like it as much?', go: 'match' }] },
  match: {
    user: 'would i like it as much?',
    ai: [{ t: 'text', v: 'probably. you and juno both rated hollow knight and resident evil 2 highly, and you finish games this length about as often. want me to add it to your list?' }],
    next: [{ label: 'add to wishlist', go: 'wishlist', primary: true }, { label: 'add to backlog', go: 'backlog' }],
  },
  wishlist: {
    user: 'add to wishlist',
    action: { status: ['devil-may-cry-5', 'wishlist'], navigate: '/game/devil-may-cry-5' },
    ai: [{ t: 'text', v: "added devil may cry 5 to your wishlist. i'll remind you when it's on sale." }],
    next: [{ label: 'go back to control resonant', go: 'home', primary: true }, { label: 'start over', go: 'restart' }],
  },
  backlog: {
    user: 'add to backlog',
    action: { status: ['devil-may-cry-5', 'backlog'], navigate: '/game/devil-may-cry-5' },
    ai: [{ t: 'text', v: 'added devil may cry 5 to your backlog. it’s 125 games long now.' }],
    next: [{ label: 'go back to control resonant', go: 'home', primary: true }, { label: 'start over', go: 'restart' }],
  },
  home: { user: 'go back to control resonant', action: { navigate: '/game/control-resonant' }, ai: [{ t: 'divider', v: 'opened control resonant' }], next: [{ label: 'start over', go: 'restart' }] },
};

// Prompts on the empty state
export const STARTERS = [
  { title: 'pick from my backlog', sub: '124 games waiting', icon: 'backlog', go: null },
  { title: 'find games like control resonant', sub: 'based on your top rated', icon: 'game', go: 'start' },
  { title: "log today's session", sub: 'silksong · 2 days ago', icon: 'add', go: null },
];
export const CHIPS = [{ label: 'why is this rated a 4.2?', go: 'rating' }, { label: 'similar games?', go: 'similar' }, { label: 'would i like this game?', go: 'likeit' }];
