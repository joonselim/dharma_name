import type { Metadata } from "next";
import { Inter, Noto_Sans_KR } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-sans",
  weight: ["400", "500", "700", "900"],
  subsets: ["latin"],
});

const notoSansKR = Noto_Sans_KR({
  variable: "--font-hanja",
  weight: ["500", "700", "900"],
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "DHARMA NAME — Get blessed by the algorithm",
  description:
    "Drop your name. Get a two-character dharma name in classical hanja, a one-line teaching, and a card worth posting.",
  openGraph: {
    title: "DHARMA NAME",
    description:
      "Drop your name. Get a two-character dharma name in classical hanja.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${notoSansKR.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
