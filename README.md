# Judgement Score Taker

A zero-login, offline-ready mobile web app for tracking scores during tabletop sessions of **Judgement** (also known as *Kachufool* or *Oh Hell*).

## Features

- **Classic `N → 1` Judgement Flow:** Automatically calculates `floor(52 / players)` rounds, rotates the starting bidder each round, cycles trump suits (`♠ ♥ ♣ ♦`), and enforces the last-bidder hook rule (total bids cannot equal hands dealt).
- **Session Persistence:** Active games — including mid-round bids and partial outcome selections — persist automatically in `localStorage` with a **Resume Game** banner on Setup if you accidentally refresh or close the tab.
- **Recent Player Groups:** Saves your recent player rosters locally for one-tap setup on future game nights.
- **Offline PWA Support:** Installable Progressive Web App with a Network-First Service Worker so it works reliably on flights, trains, or spotty Wi-Fi while still picking up new deploys when online.
- **Tie-Aware Recap & Shareable Summary:** Competition ranking (`T#1`), co-winner handling, round-by-round `bid (✓/✗)` scorecard table, cumulative score progression chart, and one-tap copyable summary for group chats.

## Scoring

- **Exact prediction:** `10 + predicted hands`
- **Missed prediction:** `0`

## Tech Stack

- [Next.js](https://nextjs.org/) (App Router) + React 19 + TypeScript
- [Tailwind CSS v4](https://tailwindcss.com/) + [Lucide Icons](https://lucide.dev/)

## Local Development

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

```bash
pnpm build
```
