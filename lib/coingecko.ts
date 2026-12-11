
// Server-side only: the CoinGecko key never reaches the browser.
const BASE = process.env.COINGECKO_BASE_URL || "https://pro-api.coingecko.com/api/v3";
const KEY = process.env.COINGECKO_API_KEY || "";

export type Pool = {
  address: string; name: string; dex: string; baseToken: string;
  createdAt: string; ageHours: number; priceUsd: number; fdvUsd: number | null;
  reserveUsd: number; volume24h: number; change24h: number | null;
  buys24h: number; sells24h: number; alive: boolean;
};
export type Category = { id: string; name: string; marketCap: number; change24h: number | null; volume24h: number };

async function cg(path: string, revalidate = 120) {
  if (!KEY) throw new Error("COINGECKO_API_KEY is not set (see .env.example)");
  const res = await fetch(`${BASE}${path}`, {
    headers: { "x-cg-pro-api-key": KEY, accept: "application/json" },
    next: { revalidate },
  });
  if (!res.ok) throw new Error(`CoinGecko ${path} -> HTTP ${res.status}`);
  return res.json();
}
const num = (v: unknown) => { const n = Number(v); return Number.isFinite(n) ? n : 0; };

function toPool(d: any): Pool {
  const a = d.attributes ?? {};
  const created = a.pool_created_at ?? new Date().toISOString();
  const ageHours = Math.max(0, (Date.now() - Date.parse(created)) / 3.6e6);
  const reserveUsd = num(a.reserve_in_usd);
  const volume24h = num(a.volume_usd?.h24);
  return {
    address: a.address, name: a.name ?? "?", dex: d.relationships?.dex?.data?.id ?? "?",
    baseToken: (d.relationships?.base_token?.data?.id ?? "").replace(/^solana_/, ""),
    createdAt: created, ageHours, priceUsd: num(a.base_token_price_usd),
    fdvUsd: a.fdv_usd == null ? null : num(a.fdv_usd), reserveUsd, volume24h,
    change24h: a.price_change_percentage?.h24 == null ? null : num(a.price_change_percentage.h24),
    buys24h: num(a.transactions?.h24?.buys), sells24h: num(a.transactions?.h24?.sells),
    // "Alive" = still tradeable depth: >= $1k reserve and some 24h flow.
    alive: reserveUsd >= 1000 && volume24h > 0,
  };
}

export async function getRadar() {
  const ranges: [number, number][] = [[0, 1], [1, 24], [24, 168], [168, 87600]];
  const [new1, new2, new3, trending, categories, ...bucketPages] = await Promise.all([
    cg("/onchain/networks/solana/new_pools?page=1"),
    cg("/onchain/networks/solana/new_pools?page=2"),
    cg("/onchain/networks/solana/new_pools?page=3"),
    cg("/onchain/networks/solana/trending_pools?page=1"),
    cg("/coins/categories", 300),
    // Age-bucketed samples via megafilter (new_pools alone is all <1h old).
    ...ranges.map(([lo, hi]) => cg(`/onchain/pools/megafilter?networks=solana&page=1&pool_created_hour_min=${lo}&pool_created_hour_max=${hi}`)),
  ]);
  const pools: Pool[] = [...new1.data, ...new2.data, ...new3.data].map(toPool);
  const buckets = [
    { label: "< 1h", min: 0, max: 1 }, { label: "1–24h", min: 1, max: 24 },
    { label: "1–7d", min: 24, max: 168 }, { label: "> 7d", min: 168, max: Infinity },
  ].map((b, i) => {
    const inBucket = (bucketPages[i].data as any[]).map(toPool);
    const alive = inBucket.filter((p) => p.alive).length;
    return { ...b, total: inBucket.length, alive, pct: inBucket.length ? Math.round((alive / inBucket.length) * 100) : null };
  });
  const wanted = ["solana-ecosystem", "solana-meme-coins", "token-2022", "artificial-intelligence", "depin", "real-world-assets-rwa", "payment-solutions", "gaming", "decentralized-finance-defi"];
  const cats: Category[] = (categories as any[])
    .filter((c) => wanted.includes(c.id))
    .map((c) => ({ id: c.id, name: c.name, marketCap: num(c.market_cap), change24h: c.market_cap_change_24h == null ? null : num(c.market_cap_change_24h), volume24h: num(c.volume_24h) }))
    .sort((x, y) => (y.change24h ?? -999) - (x.change24h ?? -999));
  return {
    generatedAt: new Date().toISOString(), pools, buckets,
    trending: (trending.data as any[]).map(toPool), categories: cats,
    aliveTotal: pools.filter((p) => p.alive).length,
  };
}
