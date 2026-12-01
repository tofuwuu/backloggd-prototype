// Placeholder journal entries the editor "types" when you click into it.
// Paragraphs are separated by a blank line.
const SCRIPTS = {
  'hollow-knight-silksong': {
    title: 'moss mother, attempt #9',
    body: `nine tries. hornet moves so much faster than the knight did, and i kept playing her like she was slow and getting punished for it.

what finally worked was staying aggressive and dashing under the second mother instead of jumping over her. the music when the fight ends is so good i just stood there for a minute.

next up: wherever that bell is ringing from.`,
  },
  'resident-evil-2': {
    title: 'the police station finally clicked',
    body: `mr. x found me in the library and i panicked straight into a dead end. twice.

third run through i stopped sprinting everywhere, mapped the safe rooms in my head, and suddenly the whole station made sense. every locked door i passed an hour ago is a shortcut now.

saving my last flash grenade for whatever is waiting in the basement.`,
  },
  'control-resonant': {
    title: 'the city keeps folding in on itself',
    body: `played way longer than i meant to. every street i turned down rearranged itself behind me, and i stopped trying to fight it.

the combat is louder than the first game, in a good way. throwing a bus through a wall never gets old.

still no idea what the resonance is, but i love not knowing yet.`,
  },
  'devil-may-cry-5': {
    title: 'first s rank on mission 2',
    body: `switched to nero's overture breaker and everything opened up. charge, launch, keep the combo going.

i've been button mashing for two hours and only now feel like i'm actually playing it. the style meter going from d to s is the best feeling in this game.

v next. no idea how a guy with a book is supposed to fight.`,
  },
};

export function entryScript(game, draft) {
  if (SCRIPTS[game.id]) return SCRIPTS[game.id];
  const hrs = Number(draft?.hours) || 1;
  return {
    title: `${hrs} ${hrs === 1 ? 'hour' : 'hours'} that flew by`,
    body: `sat down for a quick session of ${game.title} and looked up ${hrs} ${hrs === 1 ? 'hour' : 'hours'} later.

it's starting to click. the stuff that felt clumsy at the start feels natural now, and i'm finally making my own choices instead of following the game around.

writing this down so future me remembers where i left off.`,
  };
}
