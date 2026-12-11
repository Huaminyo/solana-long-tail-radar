
# Solana Long-Tail Radar

Launchpad survival + narrative rotation dashboard for Solana long-tail tokens.
Built 11–15 Dec 2026 for the CoinGecko **Long Tail** hackathon (Superteam Earn), **Analytics** track.

## What it shows
- **Survival board** — newest 60 Solana pools bucketed by age (<1h / 1–24h / 1–7d / >7d);
  a pool counts as "alive" with ≥ $1k reserve and 24h volume > 0.
- **Narrative rotation** — category market cap + 24h change ranking (Solana ecosystem/meme,
  Token-2022, AI, DePIN, RWA, payments, gaming, DeFi) with a grounded rotation note.
- **Token drill-down** — pool, DEX, age, reserve, volume, 24h change, Solscan link.
- **Trending pools** and a local **watchlist** with optional read-only Phantom connect.

## Setup
```bash
npm install
cp .env.example .env.local   # put your CoinGecko Analyst/Pro key in COINGECKO_API_KEY
npm run dev                  # http://localhost:3000
npm run build && npm start   # production
```

## How CoinGecko API is used
Server-side only (`lib/coingecko.ts`, key from env, never sent to the browser), cached 120–300s:
- `GET /onchain/networks/solana/new_pools` (pages 1–3) — survival board + drill-down
- `GET /onchain/networks/solana/trending_pools` — trending panel
- `GET /onchain/pools/megafilter?networks=solana&pool_created_hour_min/max` — age-bucketed survival samples (page 1 per bucket, default ranking — a sample, not a census)
- `GET /coins/categories` — narrative rotation
Base URL `https://pro-api.coingecko.com/api/v3`, header `x-cg-pro-api-key`.
Attribution: "Data by CoinGecko" in the header, footer, and metadata.

## How Solana is used
All pool data is Solana onchain data (network `solana`, DEX + base-token mints),
drill-down links to Solscan token pages, and the watchlist can connect a Phantom
wallet read-only (public key only — no signing, no transactions).

## Screenshots
![Survival board + narrative rotation](docs/shot-1-survival-narrative.png)
![Drill-down + trending + watchlist](docs/shot-2-drilldown-trending.png)
![Full dashboard](docs/shot-3-full-dashboard.png)

Demo video (72s): `docs/demo.mp4`. Live: https://solana-long-tail-radar-xi.vercel.app

Not financial advice.
