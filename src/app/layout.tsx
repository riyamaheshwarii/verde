import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "VERDÉ | Conscious Fashion",
  description:
    "Discover thoughtfully curated sustainable fashion with VERDÉ.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}