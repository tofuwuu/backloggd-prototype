import data from '@/data/mock-data.json';

export const games = data.games;
export const options = data.options;
export const user = data.user;

const byId = Object.fromEntries(games.map((g) => [g.id, g]));
export const getGame = (id) => byId[id];
export const recentlyLogged = data.recentlyLogged.map(getGame);
export const shelf = data.shelf.gameIds.map(getGame);
export const reviewsFor = (id) => data.reviews[id] || [];
export const friendJournal = (id) => data.friendsJournals[id];
export const journal = data.journal;
