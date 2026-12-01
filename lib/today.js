// The prototype's "today". Presented on Dec 12, 2026, so every date is relative to that day.
export const TODAY = new Date(2026, 11, 12);

const DAY = 864e5;
const monthDay = (d) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }).toLowerCase();

// Date → the label the dropdown shows ("today", "yesterday", "dec 5")
export const dateLabel = (d) => {
  const diff = Math.round((TODAY - d) / DAY);
  if (diff === 0) return 'today';
  if (diff === 1) return 'yesterday';
  return monthDay(d);
};

// Label → Date (for the journal header)
export const labelToDate = (label) => {
  if (!label || label === 'today') return TODAY;
  if (label === 'yesterday') return new Date(TODAY - DAY);
  const d = new Date(`${label} ${TODAY.getFullYear()}`);
  return isNaN(d) ? TODAY : d;
};

// 12/12/2026
export const shortDate = (d) => `${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getDate()).padStart(2, '0')}/${d.getFullYear()}`;
