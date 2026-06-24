# Spotlight (web)

The **website** build of Spotlight — find live events near you (concerts, sports,
comedy, theater and more), aggregated from **Ticketmaster** and **SeatGeek** on an
interactive **Mapbox** map. Same engine as the mobile-style build, redesigned as a
full-width desktop site: a top nav + filter bar, a split **list + live map** layout,
and centered modals (no phone mockup frame).

## Features

- **Live events** of every kind, merged & de-duplicated across Ticketmaster + SeatGeek.
- **Split view** — a scrollable results grid beside a live Mapbox map; hovering a card
  highlights its pin, clicking a pin selects the card, "Search this area" after you pan.
- **Filter bar** — location search, date presets / custom range, and category chips
  (All · Music · Sports · Comedy · Arts · Film).
- **Search** artists / teams / shows (whole run on the map), venues, and places.
- **Favorites** page, **light/dark** mode, direct **Ticketmaster/SeatGeek** ticket links.
- **Accounts** (Supabase Auth, optional) sync favorites across devices — runs fine as a guest.

## Setup

```bash
npm install
cp .env.example .env   # fill in your keys
npm run dev            # open the printed URL
```

Keys (all free): `VITE_MAPBOX_TOKEN` (the map, a `pk.` token from
https://account.mapbox.com/access-tokens), `TM_KEY`
(https://developer.ticketmaster.com), `SEATGEEK_CLIENT_ID`
(https://seatgeek.com/account/develop). `VITE_SUPABASE_*` are optional (accounts +
favorite sync). The TM/SeatGeek keys are read by the Vite proxy at startup, so
restart `npm run dev` after adding them.

## Stack

React 18 · Vite · Tailwind CSS v4 · Motion · Mapbox GL JS · Supabase
