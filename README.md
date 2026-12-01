# backloggd — redesign prototype

A coded prototype of a Backloggd (video game journal) redesign. Design lives in Figma; this repo turns it into something you can click through.

## What's here

| folder | what it holds |
| --- | --- |
| `styles/tokens.css` | every Figma variable as a CSS variable (`brand/lavender` → `--brand-lavender`) and every text style as a class (`title/semi-bold-24` → `.t-title-semi-bold-24`) |
| `data/mock-data.json` | the fake data the prototype runs on: games, options, a log, a journal entry, the shelf |
| `public/covers`, `public/icons` | game covers and icons exported from Figma |
| `components/` | one file per Figma component (`GameCard`, `LogButton`, `LogEntryModal`, …) |
| `app/` | the pages |

## Flow being built: log a game

home → log button → step 1 (pick a game) → step 2 (status, rating…) → write more → journal → save → game slots into your shelf

## Run it locally (optional)

```
npm install
npm run dev
```
Then open http://localhost:3000. Deploys automatically on Vercel when connected.

## Interaction rules (from the design system)

- Things you click (buttons, cards, chips, links) **glow lavender on hover**.
- Things you type into (inputs) **don't react to hover**; they get a **lavender ring on focus**.
