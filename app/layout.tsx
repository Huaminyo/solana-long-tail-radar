
import "./globals.css";
export const metadata = { title: "Solana Long-Tail Radar", description: "Launchpad survival + narrative rotation on Solana. Data by CoinGecko." };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
