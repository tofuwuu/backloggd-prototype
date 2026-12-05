// Game titles are stored lowercase (the display face is lowercase). Where a label needs title case,
// rebuild it: capitalise each word, keep short joining words lowercase (unless first or after a colon),
// and keep roman numerals and known acronyms in capitals.
const SMALL = new Set(['a', 'an', 'and', 'as', 'at', 'but', 'by', 'for', 'in', 'of', 'on', 'or', 'the', 'to', 'vs']);
const UPPER = new Set(['ii', 'iii', 'iv', 'vi', 'vii', 'viii', 'ix', 'xi', 'xii', 'hd', 'dmc', 'gta', 'rpg', 'dlc', 'pc']);

export function titleCase(s = '') {
  let startOfPhrase = true;
  return s.split(/(\s+)/).map((w) => {
    if (/^\s+$/.test(w)) return w;
    const bare = w.toLowerCase().replace(/[^a-z0-9']/g, '');
    let out;
    if (UPPER.has(bare)) out = w.toUpperCase();
    else if (!startOfPhrase && SMALL.has(bare)) out = w.toLowerCase();
    else out = w.replace(/^([^a-z]*)([a-z])/i, (_, pre, c) => pre + c.toUpperCase());
    startOfPhrase = /[:–—-]$/.test(w);
    return out;
  }).join('');
}

// Geist Mono labels are sentence case: capitalise the first letter only.
export const sentence = (t = '') => String(t).charAt(0).toUpperCase() + String(t).slice(1);
