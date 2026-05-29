import type { Metadata } from "next";
import { Providers } from "./providers";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://proofquay.workers.dev"),
  title: "ProofQuay — incident evidence that survives the first retelling",
  description:
    "Seal a field incident packet on Walrus, then verify the returned Sui blob object through Tatum RPC.",
  openGraph: {
    title: "ProofQuay",
    description:
      "Walrus stores the incident packet. Tatum RPC proves the Sui blob object exists.",
    images: ["/og.png"],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-background text-foreground antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
