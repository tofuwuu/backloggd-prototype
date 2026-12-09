// Game titles are stored lowercase (the display face is lowercase). Where a label needs title case,
// rebuild it: capitalise each word, keep short joining words lowercase (unless first or after a colon),
// and keep roman numerals and known acronyms in capitals.
const SMALL = new Set(['a', 'an', 'and', 'as', 'at', 'but', 'by', 'for', 'in', 'of', 'on', 'or', 'the', 'to', 'vs']);
const SPECIAL = { playstation: 'PlayStation', idarb: 'IDARB', ios: 'iOS' };
const UPPER = new Set(['ii', 'iii', 'iv', 'vi', 'vii', 'viii', 'ix', 'xi', 'xii', 'hd', 'dmc', 'gta', 'rpg', 'dlc', 'pc']);

export function titleCase(s = '') {
  let startOfPhrase = true;
  return s.split(/(\s+)/).map((w) => {
    if (/^\s+$/.test(w)) return w;
    const bare = w.toLowerCase().replace(/[^a-z0-9']/g, '');
    let out;
    if (SPECIAL[bare]) out = w.toLowerCase().replace(bare, SPECIAL[bare]);
    else if (UPPER.has(bare)) out = w.toUpperCase();
    else if (!startOfPhrase && SMALL.has(bare)) out = w.toLowerCase();
    else out = w.replace(/^([^a-z]*)([a-z])/i, (_, pre, c) => pre + c.toUpperCase());
    startOfPhrase = /[:–—-]$/.test(w);
    return out;
  }).join('');
}

// labels (tabs, dropdown values, dates, stats, chips) are all lowercase; only titled things (games, studios, platforms, brands) keep title case
export const lower = (t = '') => String(t).toLowerCase();
export const sentence = lower; // legacy name
// platform dropdown: real platform names are titles; its placeholders ('platform', 'select', 'all platforms') are labels
export const platformName = (v = '') => (/^(platform|select|all platforms)$/i.test(String(v)) ? lower(v) : titleCase(String(v)));
