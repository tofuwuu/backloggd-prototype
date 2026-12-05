// The loggd ai demo conversation (from "loggd ai — chat flow script").
// Each step: what the user said (shown as their bubble), what the ai answers (blocks), and what they can tap next.
// Ratings, counts and match % are placeholders for the demo.
// The ai writes in sentence case with proper game names; only Funnel Display
// (chips, buttons, the user's bubbles) is lowercase.

export const TOP5 = [
  { id: 'control', why: 'Same universe and the same Oldest House weirdness, with ranged powers instead of melee.', match: 94 },
  { id: 'devil-may-cry-5', why: 'The melee combat Control Resonant gets compared to most.', match: 91 },
  { id: 'alan-wake', why: "Remedy's shared universe, heavier on story and horror.", match: 87 },
  { id: 'hi-fi-rush', why: 'Stylish combo combat with a lighter tone.', match: 82 },
  { id: 'prey', why: 'Strange powers in a facility that bends the rules.', match: 79 },
];

export const STEPS = {
  backlog: {
    user: 'pick from my backlog',
    thinking: 'Looking through the 124 games in your backlog…',
    ai: [
      { t: 'text', v: "Three from your backlog that fit what you've been playing. Hi-Fi Rush is the quickest, if you want something you can finish this week." },
      { t: 'list', v: [
        { id: 'hi-fi-rush', why: 'Stylish combo combat, about 10 hours. The closest in feel to Control Resonant.', match: 88 },
        { id: 'resident-evil-4', why: "You loved Resident Evil 2's pacing. This one leans more into action.", match: 85 },
        { id: 'prey', why: 'Strange powers and a station that rewards poking around, like the Oldest House.', match: 80 },
      ] },
      { t: 'source', v: 'From your backlog · weighted by your top rated and recent logs' },
    ],
    next: [{ label: 'find games like control resonant', go: 'start' }],
  },
  session: {
    user: "log today's session",
    ai: [{ t: 'text', v: 'Opening a log for Hollow Knight: Silksong, your last session was 2 days ago.' }],
    action: { log: 'hollow-knight-silksong' },
  },
  rating: {
    user: 'why is this rated a 4.2?',
    thinking: 'Reading 7.1k ratings and 1.1k reviews of Control Resonant…',
    ai: [
      { t: 'text', v: 'Most players rate it 4 or 5 stars. They love the switch to fast melee combat and how Manhattan folds and rearranges itself between fights.' },
      { t: 'text', v: "The lower scores mostly say the same two things: they miss the Service Weapon from Control, and the last few bosses spike in difficulty." },
      { t: 'source', v: 'From 7.1k ratings · 1.1k written reviews · spoilers hidden' },
    ],
    next: [{ label: 'similar games?', go: 'similar' }, { label: 'would i like this game?', go: 'likeit' }],
  },
  likeit: {
    user: 'would i like this game?',
    ai: [{ t: 'text', v: "Probably. You rated Elden Ring and Hollow Knight 5 stars, and players who loved those rate Resonant 4.4 on average. The late difficulty spikes are the part you'd most likely notice." }],
    next: [{ label: 'similar games?', go: 'similar' }],
  },
  start: {
    user: 'find games like control resonant',
    thinking: 'Matching Control Resonant against your top rated and 7.1k player logs…',
    ai: [
      { t: 'text', v: 'Here are 5 games that play like Control Resonant. I weighted them toward fast, close-up combat, since you rated Elden Ring and Hollow Knight 5 stars.' },
      { t: 'list', v: TOP5 },
      { t: 'source', v: 'From your logs + 7.1k players who logged Control Resonant' },
    ],
    next: [{ label: 'what are these about?', go: 'about' }, { label: 'which is shortest?', go: 'shortest' }],
  },
  get similar() { return { ...STEPS.start, user: 'similar games?' }; },
  shortest: {
    user: 'which is shortest?',
    ai: [{ t: 'text', v: 'Hi-Fi Rush, at about 10 hours. Devil May Cry 5 is close behind at about 15 and has the combat closest to Resonant.' }, { t: 'source', v: 'Hours from player logs' }],
    next: [{ label: 'what are these about?', go: 'about' }, { label: 'i want the closest combat', go: 'pick' }],
  },
  about: {
    user: 'what are these about?',
    ai: [
      { t: 'text', v: 'Quick versions, no spoilers:' },
      { t: 'bullets', v: [
        ['Control', 'Jesse takes over a secret agency inside a building that rearranges itself. ~12 hrs'],
        ['Devil May Cry 5', 'Three demon hunters, three fighting styles, one ruined city. ~15 hrs'],
        ['Alan Wake', 'A writer searches a mountain town while his own story comes true around him. ~11 hrs'],
        ['Hi-Fi Rush', 'Every attack lands on the beat in a fight against a robot corporation. ~10 hrs'],
        ['Prey', 'Use alien powers against the aliens on an overrun space station. ~16 hrs'],
      ] },
      { t: 'source', v: 'Hours from player logs · summaries from game pages' },
    ],
    next: [{ label: 'i want the closest combat', go: 'pick' }, { label: 'i want the best story', go: 'story' }, { label: 'surprise me', go: 'pick' }],
  },
  story: {
    user: 'i want the best story',
    ai: [{ t: 'text', v: "Alan Wake. It's the same Remedy universe as Resonant, and players rate its story the highest of the five. If combat matters more, Devil May Cry 5 is the closer match." }],
    next: [{ label: 'i want the closest combat', go: 'pick' }],
  },
  pick: {
    user: "i want the one with combat closest to resonant. i've got this weekend.",
    ai: [
      { t: 'text', v: "Go with Devil May Cry 5. It's the game previews compare Resonant's melee to, and most players finish it in about 15 hours, so a weekend is realistic." },
      { t: 'game', v: 'devil-may-cry-5' },
      { t: 'text', v: 'Want a quick summary here, or should I open the game page?' },
    ],
    next: [{ label: 'open the page', go: 'open', primary: true }, { label: 'quick summary', go: 'summary' }],
  },
  summary: {
    user: 'quick summary',
    ai: [{ t: 'bullets', v: [
      ['Who you play', 'Nero, Dante and V, and each one fights differently'],
      ['How it plays', 'Combos and style ranks; mashing earns a low rank'],
      ['What players love', 'The boss fights and replaying on harder modes'],
    ] }],
    next: [{ label: 'open the page', go: 'open', primary: true }],
  },
  open: {
    user: 'open the page',
    action: { navigate: '/game/devil-may-cry-5' },
    ai: [
      { t: 'divider', v: 'Opened Devil May Cry 5' },
      { t: 'text', v: "Here's Devil May Cry 5. Scroll around, I'll stay here if you have questions." },
    ],
    // after a short wait (or reaching reviews) the ai offers the next step
    later: { delay: 4000, go: 'nudge' },
    next: [],
  },
  nudge: {
    ai: [{ t: 'text', v: 'Want to see how other players logged this one? 11.2k people have rated it, and 2 of your friends have played it.' }],
    next: [{ label: 'show me', go: 'reviews', primary: true }, { label: 'not now', go: 'notnow' }],
  },
  notnow: { user: 'not now', ai: [{ t: 'text', v: "No problem. I'm here if you need me." }], next: [{ label: 'show me how players logged it', go: 'reviews' }] },
  reviews: {
    user: 'show me',
    action: { scrollTo: 'reviews' },
    ai: [
      { t: 'text', v: 'What players say, from 2,340 reviews:' },
      { t: 'bullets', v: [
        ['Loved', 'The combat depth and how different the three characters feel'],
        ['Mixed', "The story is thin; most say it's there to set up fights"],
        ['Tip', 'Players who replayed on a harder mode rated it highest'],
      ] },
      { t: 'text', v: 'Most people logged it as completed in 12–18 hours. 68% rated it 4 stars or more.' },
      { t: 'source', v: 'Summarised from 2,340 player reviews · spoilers hidden' },
      { t: 'text', v: 'Your friend Juno has a public journal for it, 6 entries.' },
    ],
    next: [{ label: "read juno's journal", go: 'juno', primary: true }, { label: 'see all reviews', go: 'allreviews' }],
  },
  allreviews: { user: 'see all reviews', action: { scrollTo: 'reviews' }, ai: [{ t: 'text', v: "They're on the page now. Juno's journal is the most detailed one from your friends." }], next: [{ label: "read juno's journal", go: 'juno', primary: true }] },
  juno: {
    user: "read juno's journal",
    action: { navigate: '/u/juno/devil-may-cry-5' },
    ai: [
      { t: 'divider', v: "Opened Juno's journal" },
      { t: 'text', v: 'Juno played it across 3 weekends and rated it 5 stars. Their entries track learning one character at a time, and entry 4 is where it clicked.' },
    ],
    next: [{ label: 'would i like it as much?', go: 'match' }, { label: 'take me back to the game', go: 'back' }],
  },
  back: { user: 'take me back to the game', action: { navigate: '/game/devil-may-cry-5' }, ai: [{ t: 'divider', v: 'Opened Devil May Cry 5' }], next: [{ label: 'would i like it as much?', go: 'match' }] },
  match: {
    user: 'would i like it as much?',
    ai: [{ t: 'text', v: 'Probably. You and Juno both rated Hollow Knight and Resident Evil 2 highly, and you finish games this length about as often. Want me to add it to your list?' }],
    next: [{ label: 'add to wishlist', go: 'wishlist', primary: true }, { label: 'add to backlog', go: 'backlog' }],
  },
  wishlist: {
    user: 'add to wishlist',
    action: { status: ['devil-may-cry-5', 'wishlist'], navigate: '/game/devil-may-cry-5' },
    ai: [{ t: 'text', v: "Added Devil May Cry 5 to your wishlist. I'll remind you when it's on sale." }],
    next: [{ label: 'go back to control resonant', go: 'home', primary: true }, { label: 'start over', go: 'restart' }],
  },
  backlog: {
    user: 'add to backlog',
    action: { status: ['devil-may-cry-5', 'backlog'], navigate: '/game/devil-may-cry-5' },
    ai: [{ t: 'text', v: 'Added Devil May Cry 5 to your backlog. It’s 125 games long now.' }],
    next: [{ label: 'go back to control resonant', go: 'home', primary: true }, { label: 'start over', go: 'restart' }],
  },
  home: { user: 'go back to control resonant', action: { navigate: '/game/control-resonant' }, ai: [{ t: 'divider', v: 'Opened Control Resonant' }], next: [{ label: 'start over', go: 'restart' }] },
};

// Prompts on the empty state
export const STARTERS = [
  { title: 'pick from my backlog', sub: '124 games waiting', icon: 'backlog', go: 'backlog' },
  { title: 'find games like control resonant', sub: 'based on your top rated', icon: 'game', go: 'start' },
  { title: "log today's session", sub: 'silksong · 2 days ago', icon: 'add', go: 'session' },
];
export const CHIPS = [{ label: 'why is this rated a 4.2?', go: 'rating' }, { label: 'similar games?', go: 'similar' }, { label: 'would i like this game?', go: 'likeit' }];
