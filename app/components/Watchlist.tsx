
"use client";
import { useEffect, useState } from "react";
// Local watchlist + optional Phantom connect (read-only public key, no signing).
export default function Watchlist({ tokens }: { tokens: { name: string; address: string }[] }) {
  const [saved, setSaved] = useState<string[]>([]);
  const [wallet, setWallet] = useState<string>("");
  useEffect(() => { try { setSaved(JSON.parse(localStorage.getItem("radar-watchlist") || "[]")); } catch {} }, []);
  const toggle = (a: string) => {
    const next = saved.includes(a) ? saved.filter((x) => x !== a) : [...saved, a];
    setSaved(next); localStorage.setItem("radar-watchlist", JSON.stringify(next));
  };
  const connect = async () => {
    const sol = (window as any).solana;
    if (!sol?.isPhantom) { alert("Phantom wallet not found in this browser."); return; }
    const r = await sol.connect(); setWallet(r.publicKey.toString());
  };
  return (
    <section className="card">
      <h2>Watchlist (local)</h2>
      <button onClick={connect}>{wallet ? `Wallet ${wallet.slice(0, 4)}…${wallet.slice(-4)}` : "Connect Phantom (read-only)"}</button>
      <p className="muted">{saved.length} saved · stored only in your browser, no transaction is ever requested.</p>
      <ul>{tokens.slice(0, 10).map((t) => (
        <li key={t.address}>{t.name} <button onClick={() => toggle(t.address)}>{saved.includes(t.address) ? "★ saved" : "☆ save"}</button></li>
      ))}</ul>
    </section>
  );
}
