import type { Metadata } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/roboto-mono";
import "./globals.css";
import { Providers } from "./providers";

export const metadata: Metadata = {
  title: "NEPSE Bazaar",
  description: "Practise NEPSE stock trading with virtual money.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}