// game names in activity lines always carry their release year, e.g. "Hollow Knight (2017)"
export const withYear = (title, year) => (!title || !year || /\(\d{4}\)\s*$/.test(title) ? title : `${title} (${year})`);
