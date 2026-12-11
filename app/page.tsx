
import { getRadar } from "@/lib/coingecko";
import Watchlist from "./components/Watchlist";
export const revalidate = 120;
const usd = (n: number | null) => n == null ? "—" : "$" + Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 2 }).format(n);
const pct = (n: number | null) => n == null ? "—" : `${n >= 0 ? "+" : ""}${n.toFixed(1)}%`;

export default async function Page() {
  let data: Awaited<ReturnType<typeof getRadar>> | null = null; let error = "";
  try { data = await getRadar(); } catch (e) { error = String(e); }
  if (!data) return <main><h1>Solana Long-Tail Radar</h1><p className="neg">Data unavailable: {error}</p><p className="muted">Set COINGECKO_API_KEY (see .env.example) and reload. Data by CoinGecko.</p></main>;
  const top = data.categories[0]; const bottom = data.categories[data.categories.length - 1];
  return (
    <main>
      <h1>Solana Long-Tail Radar</h1>
      <p className="muted">How fast do new Solana pools die, and where is narrative money rotating? Snapshot {new Date(data.generatedAt).toUTCString()} · Data by CoinGecko</p>
      <div className="grid">
        <section className="card">
          <h2>Survival board — newest {data.pools.length} pools</h2>
          <p><span className="big">{data.aliveTotal}/{data.pools.length}</span> still alive (≥ $1k reserve + 24h volume &gt; 0)</p>
          {data.buckets.map((b) => (
            <div key={b.label}><p>{b.label}: {b.alive}/{b.total} alive {b.pct == null ? "" : `(${b.pct}%)`}</p>
            <div className="bar"><i style={{ width: `${b.pct ?? 0}%` }} /></div></div>
          ))}
          <p className="muted">Age buckets are megafilter page-1 samples (default ranking, not a census). The newest-60 count above is the raw launchpad picture: depth, not age, is the first filter.</p>
        </section>
        <section className="card">
          <h2>Narrative rotation (24h market-cap change)</h2>
          <table><thead><tr><th>Category</th><th>Mkt cap</th><th>24h</th><th>Vol 24h</th></tr></thead>
          <tbody>{data.categories.map((c) => <tr key={c.id}><td>{c.name}</td><td>{usd(c.marketCap)}</td>
            <td className={(c.change24h ?? 0) >= 0 ? "pos" : "neg"}>{pct(c.change24h)}</td><td>{usd(c.volume24h)}</td></tr>)}</tbody></table>
          {top && bottom && <p className="muted">Rotation note: {top.name} leads at {pct(top.change24h)} while {bottom.name} lags at {pct(bottom.change24h)} — capital is favouring {top.name} over {bottom.name} in this snapshot.</p>}
        </section>
      </div>
      <div className="grid">
        <section className="card">
          <h2>New pools — drill-down</h2>
          <table><thead><tr><th>Pool</th><th>DEX</th><th>Age</th><th>Reserve</th><th>Vol 24h</th><th>24h</th><th></th></tr></thead>
          <tbody>{data.pools.slice(0, 20).map((p) => <tr key={p.address}><td>{p.name}</td><td>{p.dex}</td>
            <td>{p.ageHours < 1 ? `${Math.round(p.ageHours * 60)}m` : `${p.ageHours.toFixed(1)}h`}</td>
            <td>{usd(p.reserveUsd)}</td><td>{usd(p.volume24h)}</td>
            <td className={(p.change24h ?? 0) >= 0 ? "pos" : "neg"}>{pct(p.change24h)}</td>
            <td><a href={`https://solscan.io/token/${p.baseToken}`} target="_blank" rel="noreferrer">Solscan</a></td></tr>)}</tbody></table>
        </section>
        <section className="card">
          <h2>Trending Solana pools</h2>
          <table><thead><tr><th>Pool</th><th>Reserve</th><th>Vol 24h</th><th>Buys/Sells 24h</th></tr></thead>
          <tbody>{data.trending.slice(0, 12).map((p) => <tr key={p.address}><td>{p.name}</td><td>{usd(p.reserveUsd)}</td><td>{usd(p.volume24h)}</td><td>{p.buys24h}/{p.sells24h}</td></tr>)}</tbody></table>
        </section>
        <Watchlist tokens={data.pools.map((p) => ({ name: p.name, address: p.baseToken }))} />
      </div>
      <footer>Data by CoinGecko (onchain Solana pools + categories). Not financial advice. Built for the CoinGecko Long Tail hackathon, Analytics track.</footer>
    </main>
  );
}
