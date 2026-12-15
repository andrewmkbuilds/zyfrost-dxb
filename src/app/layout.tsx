import type { Metadata, Viewport } from "next";
import { Onest } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";

const onest = Onest({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-onest",
  display: "swap",
});

const ibm3270 = localFont({
  src: "./fonts/3270-Regular.woff",
  weight: "400",
  style: "normal",
  variable: "--font-ibm3270",
  display: "swap",
});

export const metadata: Metadata = {
  title: "ZYFROST — Frozen Division | Visual Campaign Archive",
  description:
    "ZYFROST.DXB — Streetwear Mfg. Est. 2000, Frozen Division. Interactive digital fashion campaign and orbital pendant archive.",
  openGraph: {
    title: "ZYFROST — Frozen Division",
    description:
      "Interactive digital fashion campaign showcasing the signature ZYFROST orbital pendant and Frozen Division identity.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#050505",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${onest.variable} ${ibm3270.variable} dark`}>
      <body className="bg-[#050505] text-[#f4f6fa] antialiased selection:bg-[#b7d5ff]/25 selection:text-white">
        {children}
      </body>
    </html>
  );
}
